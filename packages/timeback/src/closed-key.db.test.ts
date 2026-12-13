/**
 * "Closed key current" (`#timeback/schema.ts`, lane LIVE-COUNT) as the installation holds it, and
 * the lists it leaves as they were. A key closes by `closeKeysWrite` (the done gate's close of a
 * key it verified) or by its create; from then on every live entry of it is its current change,
 * judged in the key's unit at COMMIT. The oracle is the law's statement and PS-1280's T0 load of
 * 2026-12-13, whose final withdrawals were skipped: each deleted key's latest change stayed a
 * revision-less history row, counted by the list's total and served by no read.
 *
 * - A history loaded one call a change is legal before its key closes, and the key is open:
 *   `openKeysOf` lists exactly the keys no write closed. An open key whose latest change is a
 *   revision-less live version is listed and counted alike, its read by key serving nothing, so the
 *   done gate serves no store whose open keys are not empty (a hard gate, the coordinator's ruling
 *   of 2026-12-13); a closed key is listed exactly where its read by key serves it.
 * - Closing a key whose latest live change has no revision is refused; a key loaded whole closes, and
 *   a close run again changes nothing.
 * - A revision-less live change at a closed key is refused at COMMIT.
 * - A history call and the close of its key, raced on two sessions, take turns at the key's unit: one
 *   commits and the other is refused, never both.
 * - A list's count binds its listing and reads `LiveEntry` alone, as today: no probe of
 *   `CurrentChange`, `KeyClosed` or the law's relation.
 * - The migration that adds the law runs its full violation query, if any, once, inside its refusal
 *   window: its bound is the closed keys, O(|KeyClosed|), none at that migration, never the live
 *   entries (6.35M on PS-1280). The query walks the relation the law's rule matches first, so
 *   `ClosedWithoutCurrent` matches `KeyClosed` first; the generated SQL is held to it, each judge
 *   of the law to a write's delta, so a reorder of the rule (a sort, a refactor) fails here rather
 *   than walking every live entry at a crossing.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { regex } from "arkregex";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Effect, FileSystem, Formatter, Layer, Path, Result } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * A table a statement reads, by its schema and name as a migration's SQL quotes them.
 */
const fromTable = regex('FROM "([a-z_0-9]+)"\\."([a-z_0-9]+)"', "gu");

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * Every relation a `loadWrite` call states, empty.
 */
const emptyLoad = {
  BodyContent: [],
  BodySlot: [],
  ChangeRevision: [],
  ChoiceRename: [],
  ContentJson: [],
  ContentRawXml: [],
  DocumentChange: [],
  DocumentKey: [],
  DocumentMetadata: [],
  DocumentOwner: [],
  DocumentVersion: [],
  GapRename: [],
  JsonSlot: [],
  JsonSlotMedia: [],
  MediaFile: [],
  MetadataFacet: [],
  MetadataString: [],
  RawXmlBytes: [],
  RepairedRevision: [],
  ResponseRename: [],
  ResponseShape: [],
  ResponseValueShift: [],
  SourceBytes: [],
  SourceSlot: [],
  TestTool: [],
  TestTools: [],
  TitleBytes: [],
  VersionDocument: [],
  VersionInteraction: [],
  VersionItemCount: [],
  VersionItemType: [],
  VersionJson: [],
  VersionListing: [],
  VersionPrompt: [],
  VersionRawXml: [],
  VersionRepair: [],
  VersionTestMode: [],
} as const;

/**
 * The laws a refusal names, each by its catalog name: the loader's login is over the top level, so
 * a refusal from a level above it cannot arise, and fails the case.
 *
 * @param refused - The refusal.
 * @returns The laws' names.
 */
const lawsOf = (refused: g.BrokenLaws) =>
  refused.kind === "above" || refused.kind === "missing"
    ? assert.fail(`a refusal that names none of the store's laws: ${Formatter.format(refused)}`)
    : refused.laws.map(({ law }) => law.entry.name);

/**
 * An executed plan's nodes, depth first.
 *
 * @param plan - The plan's root.
 * @returns Its nodes.
 */
const nodesOf = (plan: gRuntime.ExecutedPlan): readonly gRuntime.ExecutedPlan[] => [
  plan,
  ...plan.children.flatMap(nodesOf),
];

/**
 * The relations a plan reads, by their declared names.
 *
 * @param plan - The plan.
 * @returns Each relation it reads, once.
 */
const relationsOf = (plan: gRuntime.ExecutedPlan) => [
  ...new Set(
    nodesOf(plan).flatMap((node) =>
      node.on.kind === "index" || node.on.kind === "relation" ? [node.on.relation] : [],
    ),
  ),
];

describe("Closed key current", () => {
  it.live(
    "holds a closed key's live entry to its current change, leaves an open key's history legal, and races a history call against the close",
    () =>
      Effect.gen(function* closedKeyCurrent() {
        const { connection } = yield* fileConnections("closed_key");
        const run = `c${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 2, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const scan = gRuntime.DbLayer.make({
          ...connection,
          login: scanLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const template = yield* publishedOf(`${run}-template`, {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const inputOf = (name: string, whole: boolean) => {
          const input = loadInputOf([rekeyed(template, `${run}-${name}`)]);
          return whole
            ? input
            : { ...input, facts: { insert: { ...input.facts.insert, ChangeRevision: [] } } };
        };
        const closeOf = (...names: readonly string[]) => ({
          facts: {
            insert: {
              KeyClosed: names.map((name) => ({
                identifier: `${run}-${name}`,
                kind: "item" as const,
              })),
            },
          },
          params: {},
        });
        const unrevisedNextOf = (input: ReturnType<typeof inputOf>) => {
          const [change] = input.facts.insert.DocumentChange;
          const [key] = input.facts.insert.DocumentKey;
          assert.isDefined(change, "the key's change 0");
          assert.isDefined(key, "the key's key");
          return {
            facts: {
              insert: {
                ...emptyLoad,
                DocumentChange: [
                  {
                    ...change,
                    seq: 1n,
                    updatedAt: documentTime(change.updatedAt + 1_000n),
                  },
                ],
                DocumentKey: [key],
              },
            },
            params: {},
          };
        };
        const whole = inputOf("whole", true);
        const open = inputOf("open", false);
        const raced = inputOf("raced", true);
        const measured = inputOf("measured", true);

        yield* Effect.provide(
          Effect.gen(function* write() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* Effect.forEach([whole, open, raced, measured], (input) =>
              db.workload.loadItemPublished.once(input),
            );
            assert.isTrue(
              loaded.every((outcome) => outcome._tag === "accepted"),
              "a key's history before its close is legal",
            );

            const closeOpen = yield* Effect.flip(db.workload.closeKeysWrite.once(closeOf("open")));
            assert.deepStrictEqual(
              closeOpen._tag === "refused" ? lawsOf(closeOpen.refused) : [],
              ["Closed key current"],
              "a key whose latest live change has no revision does not close",
            );
            const closed = yield* db.workload.closeKeysWrite.once(closeOf("whole"));
            assert.strictEqual(closed._tag, "accepted", "a key loaded whole closes");
            const again = yield* db.workload.closeKeysWrite.once(closeOf("whole"));
            assert.strictEqual(again._tag, "unchanged", "a close run again changes nothing");

            const later = yield* Effect.flip(db.workload.loadWrite.once(unrevisedNextOf(whole)));
            assert.deepStrictEqual(
              later._tag === "refused" ? lawsOf(later.refused) : [],
              ["Closed key current"],
              "a revision-less live change at a closed key is refused at COMMIT",
            );

            const [history, close] = yield* Effect.all(
              [
                Effect.result(db.workload.loadWrite.once(unrevisedNextOf(raced))),
                Effect.result(db.workload.closeKeysWrite.once(closeOf("raced"))),
              ],
              { concurrency: 2 },
            );
            const outcomes = [
              {
                failure: Result.isFailure(history) ? history.failure : undefined,
                ok: Result.isSuccess(history) && history.success._tag === "accepted",
              },
              {
                failure: Result.isFailure(close) ? close.failure : undefined,
                ok: Result.isSuccess(close) && close.success._tag === "accepted",
              },
            ];
            const committed = outcomes.filter((outcome) => outcome.ok);
            assert.lengthOf(
              committed,
              1,
              `the history call and the close take turns at the key's unit: one commits (${Formatter.format(history)}, ${Formatter.format(close)})`,
            );
            const refusals = outcomes.flatMap(({ failure }) =>
              failure === undefined
                ? []
                : [failure._tag === "refused" ? lawsOf(failure.refused) : []],
            );
            assert.deepStrictEqual(
              refusals,
              [["Closed key current"]],
              "the other is refused by the law",
            );

            const closeReads = yield* db.workload.closeKeysWrite.measure(closeOf("measured"));
            const historyReads = yield* db.workload.loadWrite.measure(unrevisedNextOf(open));
            assert.deepStrictEqual(
              [...closeReads.tables, ...historyReads.tables].filter((table) => table.scans > 0),
              [],
              "a close and a history call each judge the law at their key alone: no table is scanned, LiveEntry's among them",
            );

            const params = { kind: "item" } as const;
            const opened = [
              ...(yield* db.workload.openKeysOf.once({
                facts: {},
                params,
                window: { anchor: { kind: "start" }, size: 10 },
              })),
            ].map((row) => row.identifier);
            const closeWon = Result.isSuccess(close) && close.success._tag === "accepted";
            assertThat(
              opened,
              setOf([`${run}-open`, `${run}-measured`, ...(closeWon ? [] : [`${run}-raced`])]),
              "the open keys are exactly the keys no write closed (a measured call commits nothing)",
            );
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const params = { kind: "item" } as const;
            const window = { anchor: { kind: "start" }, size: 10 } as const;

            assert.lengthOf(
              [
                ...(yield* db.workload.itemReplyOf.once({
                  facts: {},
                  params: { identifier: `${run}-open` },
                })),
              ],
              0,
              "an open key whose latest change has no revision serves no read by key",
            );
            const listed = [
              ...(yield* db.workload.listIdentifierAsc.once({ facts: {}, params, window })),
            ].map((row) => row.identifier);
            const [count] = [...(yield* scanDb.workload.liveCountOf.once({ facts: {}, params }))];
            assert.strictEqual(
              count?.live,
              BigInt(listed.length),
              "the count is the rows the pages yield",
            );
            const served = [
              ...(yield* db.workload.itemReplyOf.once({
                facts: {},
                params: { identifier: `${run}-whole` },
              })),
            ];
            assert.lengthOf(served, 1, "the closed key is served by a read by key");
            assert.include(
              listed,
              `${run}-whole`,
              "and listed: a closed key is listed exactly where it is served",
            );

            const plans = {
              listIdentifierAsc: (yield* db.workload.listIdentifierAsc.explainAnalyze({
                facts: {},
                params,
                window,
              })).plan,
              liveCountOf: (yield* scanDb.workload.liveCountOf.explainAnalyze({
                facts: {},
                params,
              })).plan,
            };
            for (const [member, plan] of Object.entries(plans)) {
              assert.deepStrictEqual(
                relationsOf(plan),
                ["LiveEntry"],
                `${member}: reads LiveEntry alone, as before the law`,
              );
            }
          }),
          Layer.merge(reader, scan),
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.effect("the law's validation walks the closed keys, never the live entries", () =>
    Effect.gen(function* violationQuery() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const migrations = path.resolve(import.meta.dirname, "..", "migrations", "qti");
      const folders = yield* fs.readDirectory(migrations);
      const marker =
        "-- The full violation query of law __closed_without_current_in_current_change_";
      const files = yield* Effect.forEach(folders, (folder) =>
        Effect.map(
          Effect.orElseSucceed(fs.readDirectory(path.join(migrations, folder)), () => []),
          (names) =>
            names
              .filter((name) => name.endsWith(".sql"))
              .map((name) => path.join(migrations, folder, name)),
        ),
      );
      const texts = yield* Effect.forEach(files.flat(), (file) => fs.readFileString(file));
      const firstTableOf = (statement: string) =>
        [...statement.matchAll(fromTable)].map(
          ([, schema, table]) => `${String(schema)}.${String(table)}`,
        )[0];
      const validations = texts.flatMap((text) =>
        text
          .split(marker)
          .slice(1)
          .map((rest) => rest.split("END")[0] ?? ""),
      );
      assert.deepStrictEqual(
        validations.map(firstTableOf).filter((table) => table !== "timeback_stored.key_closed"),
        [],
        "every full violation query of the law walks KeyClosed first, O(|KeyClosed|), never LiveEntry's table",
      );
      const judge =
        'CREATE OR REPLACE FUNCTION "__grizzle_qti"."__judge_closed_without_current_in_current_change_';
      const judges = texts.flatMap((text) =>
        text
          .split(judge)
          .slice(1)
          .map((rest) => rest.split("$$")[1] ?? ""),
      );
      assert.isAbove(judges.length, 0, "the law's judges are installed");
      assert.deepStrictEqual(
        judges.map(firstTableOf).filter((table) => table !== "pg_catalog.unnest"),
        [],
        "each judge of the law reads a write's delta first, never a whole relation",
      );
    }).pipe(Effect.provide(NodeServices.layer)),
  );
});
