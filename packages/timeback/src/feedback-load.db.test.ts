/**
 * The history load of TimeBack's feedback rows, on a real cluster: generated rows (never a real
 * one: they are PII) written as the dump writes its shards, loaded by {@link loadFeedback}, and
 * read back by the loader's `feedbackRowsOf`, every row exactly, withdrawn ones included; the
 * load's answer names every row and the greatest id, which the freeze states as `feedbackOrdinal`,
 * after which a create is placed above every loaded row; and the load run again changes nothing.
 *
 * Beside it, the check of a real dump, which runs only where `TIMEBACK_FEEDBACK_DUMP` names a
 * directory of TimeBack's feedback shards: it loads them into this file's own database, reads every
 * row back against the shards, and logs the counts alone, never a row.
 *
 * @module
 */
import path from "node:path";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Config, Console, Effect, FileSystem, Option, Result } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import type { TimebackFeedbackRow } from "#timeback/feedback.ts";
import { loadFeedback, shardRowsOf } from "#timeback/feedback-load.ts";
import { generatedRows, shardOf } from "#timeback/test/feedback-shards.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";

/**
 * A directory of TimeBack's feedback shards to check a load of, from `TIMEBACK_FEEDBACK_DUMP`.
 */
const realDump = Config.option(Config.String("TIMEBACK_FEEDBACK_DUMP"));

/**
 * A row as `feedbackRowsOf` answers it, its text decoded.
 *
 * @param row - The row as TimeBack held it.
 * @returns The stored form.
 */
const storedOf = (row: TimebackFeedbackRow) => ({
  createdAt: row.createdAt,
  feedback: row.feedback,
  hasQuestion: row.questionId !== null,
  identifier: row.identifier,
  lessonId: row.lessonId,
  ordinal: row.id,
  ordinalFloor: 0n,
  type: row.type,
  updatedAt: row.updatedAt,
  userId: row.userId,
  version: row.version,
});

/**
 * The stored rows of the identifiers, their texts decoded.
 *
 * @param identifiers - The identifiers.
 * @returns The rows.
 */
const storedRows = (identifiers: ReadonlyArray<string>) =>
  Effect.gen(function* stored() {
    const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const rows = yield* db.workload.feedbackRowsOf.once({
      facts: {},
      params: { keys: [...new Set(identifiers)].map((identifier) => ({ identifier })) },
    });

    return [...rows].map((row) => ({ ...row, feedback: decoder.decode(row.feedback) }));
  });

describe("the history load of TimeBack's feedback", () => {
  it.live(
    "stores every row of the dump's shards exactly, withdrawn ones included, and names the freeze's feedback ordinal",
    () =>
      Effect.gen(function* feedbackHistory() {
        const { connection } = yield* fileConnections("feedbackload");
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const fs = yield* FileSystem.FileSystem;
        const dir = path.resolve(
          import.meta.dirname,
          "..",
          "work",
          `feedback-load-${String(process.pid)}`,
        );
        yield* fs.makeDirectory(dir, { recursive: true });
        yield* Effect.addFinalizer(() => Effect.orDie(fs.remove(dir, { recursive: true })));
        const rows = generatedRows(500);
        const files = [
          path.join(dir, "feedback-000000.jsonl.gz"),
          path.join(dir, "feedback-000001.jsonl.gz"),
        ];
        yield* fs.writeFile(files[0] ?? "", shardOf(rows.slice(0, 300)));
        yield* fs.writeFile(files[1] ?? "", shardOf(rows.slice(300)));
        const greatest = rows.reduce((top, row) => (row.id > top ? row.id : top), 0n);

        const loaded = yield* Effect.provide(
          Effect.gen(function* load() {
            const first = yield* loadFeedback(files);
            const again = yield* loadFeedback(files);
            assertThat(
              yield* storedRows(rows.map(({ identifier }) => identifier)),
              multisetOf(rows.map(storedOf)),
            );

            return { again, first };
          }).pipe(bounded),
          loader,
          { local: true },
        );
        assert.deepStrictEqual(
          loaded,
          {
            again: { calls: 2, feedbackOrdinal: greatest, rows: rows.length },
            first: { calls: 2, feedbackOrdinal: greatest, rows: rows.length },
          },
          "every row, one call a shard, the greatest id; and the same again, adding nothing",
        );

        yield* Effect.provide(
          Effect.gen(function* freeze() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const floor = yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: loaded.first.feedbackOrdinal, floor: 0n, ordinal: 0n },
            });
            assert.strictEqual(floor._tag, "accepted", "the freeze states the feedback ordinal");
          }).pipe(bounded),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* created() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const text = new TextEncoder().encode("after the load");
            const outcome = yield* db.workload.feedbackCreate.once({
              facts: { insert: { FeedbackText: [{ text }] } },
              params: {
                hasQuestion: false,
                identifier: "00000000-0000-4000-8000-ffffffffffff",
                lessonId: "lesson",
                questions: [],
                textDigest: g.Sha256.ofBytes(text),
                type: "LESSON",
                userId: "user",
              },
            });
            const [row] = outcome._tag === "accepted" ? [...outcome.reads.created] : [];
            assert.isTrue(
              (row?.ordinal ?? 0n) > greatest,
              "a create is placed after every loaded row",
            );
          }).pipe(bounded),
          writer,
          { local: true },
        );

        const dump = yield* realDump;
        if (Option.isNone(dump)) {
          return;
        }
        const shards = (yield* fs.readDirectory(dump.value))
          .filter((name) => name.endsWith(".jsonl.gz"))
          .toSorted()
          .map((name) => path.join(dump.value, name));
        const real: TimebackFeedbackRow[] = [];
        for (const file of shards) {
          for (const row of Result.getOrThrow(shardRowsOf(file, yield* fs.readFile(file)))) {
            real.push(row);
          }
        }
        const counts = yield* Effect.provide(
          Effect.gen(function* realLoad() {
            const done = yield* loadFeedback(shards);
            const stored = yield* storedRows(real.map(({ identifier }) => identifier));
            assertThat(stored, multisetOf(real.map(storedOf)));

            return { ...done, stored: stored.length };
          }).pipe(bounded),
          loader,
          { local: true },
        );
        const withdrawn = real.filter((row) => row.deletedAt !== null).length;
        yield* Console.log(
          `TimeBack's feedback dump: ${String(counts.rows)} rows loaded in ${String(counts.calls)} calls, ${String(counts.stored)} read back exactly, ${String(real.length - withdrawn)} live and ${String(withdrawn)} withdrawn, feedbackOrdinal ${String(counts.feedbackOrdinal)}`,
        );
      }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
