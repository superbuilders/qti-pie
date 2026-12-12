/**
 * A current version repaired by hand, loaded at the store's revision (QTI-service's ruling of
 * 2026-12-12, sub18; "Repaired at the store's revision" of `#timeback/schema.ts`): stored as its
 * version with the repaired text, its revision the store's first, `floor + 1`, never TimeBack's.
 * The oracle is the ruling's stated semantics: a GET serves the new ETag, not TimeBack's; an
 * If-Match of TimeBack's revision is 412; `?version=N` serves the repaired text; and the load is
 * refused before the floor, at any other revision, or without its revision. Its cost is held to a
 * constant of index descents a repaired key beyond a plain key's load, seven, never the store's
 * size: its mark's key, its mark's containments in its change and in its revision, its floor
 * row's join probe, insert and law index, and the floor's probe (measured 112 for 16 keys).
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Effect, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { keepsStored, putIfMatchInputOf } from "#timeback/put-input.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { loadInputOf, publishedFactsOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * TimeBack's greatest revision at the freeze, and the revision TimeBack held for the repaired key.
 */
const floor = 3_868_212n;
const timebackRevision = 3_000_001n;

/**
 * A refusal's text, its bigints written as decimals.
 *
 * @param value - The refusal.
 * @returns Its JSON text.
 */
const textOf = (value: unknown) =>
  JSON.stringify(value, (_, field: unknown) =>
    typeof field === "bigint" ? field.toString() : field,
  );

/**
 * The repaired keys of the budget's larger load.
 */
const budgetKeys = 16;

/**
 * A load of `documents`, each a current change; those `repaired` at the store's revision with
 * their mark, the rest at TimeBack's.
 *
 * @param documents - The documents.
 * @param repaired - Each one's revision as the load states it, or none for TimeBack's.
 * @param marked - Whether each repaired one carries its mark.
 * @returns The load's input.
 */
const loadOf = (
  documents: readonly Published[],
  repaired: (document: Published) => Option.Option<bigint>,
  marked: boolean,
) => {
  const input = loadInputOf(documents);

  return {
    ...input,
    facts: {
      insert: {
        ...input.facts.insert,
        ChangeRevision: input.facts.insert.ChangeRevision.map((row) => {
          const document = documents.find((one) => one.identifier === row.identifier);

          return {
            ...row,
            revision: Option.getOrElse(
              document === undefined ? Option.none() : repaired(document),
              () => timebackRevision,
            ),
          };
        }),
        RepairedRevision: marked
          ? documents.flatMap((document) =>
              Option.isNone(repaired(document))
                ? []
                : [{ identifier: document.identifier, kind: "item" as const, seq: 0n }],
            )
          : [],
      },
    },
  };
};

/**
 * A load of `document` as its key's current change after a loaded head: change 1 and version 1,
 * every row its change or version keys and every sent key restated there.
 *
 * @param input - The load's input at change 0 and version 0.
 * @param key - The key's row as its head's load stated it, stated again exactly.
 * @returns It at change 1 and version 1.
 */
const atNext = (
  input: ReturnType<typeof loadOf>,
  key: ReturnType<typeof loadOf>["facts"]["insert"]["DocumentKey"],
) => {
  const { insert } = input.facts;
  const one = { number: 1n } as const;

  return {
    ...input,
    facts: {
      insert: {
        ...insert,
        ChangeRevision: insert.ChangeRevision.map((row) => ({ ...row, seq: 1n })),
        DocumentChange: insert.DocumentChange.map((row) => ({ ...row, seq: 1n, version: 1n })),
        DocumentKey: key,
        DocumentVersion: insert.DocumentVersion.map((row) => ({ ...row, ...one, seq: 1n })),
        RepairedRevision: insert.RepairedRevision.map((row) => ({ ...row, seq: 1n })),
        VersionDocument: insert.VersionDocument.map((row) => ({ ...row, ...one, seq: 1n })),
        VersionInteraction: insert.VersionInteraction.map((row) => ({ ...row, ...one })),
        VersionItemType: insert.VersionItemType.map((row) => ({ ...row, ...one })),
        VersionJson: insert.VersionJson.map((row) => ({ ...row, ...one })),
        VersionListing: insert.VersionListing.map((row) => ({ ...row, ...one })),
      },
    },
    params: { ...input.params, sentKeys: input.params.sentKeys.map((row) => ({ ...row, ...one })) },
  };
};

describe("a repaired current version", () => {
  it.live(
    "is served at the store's first revision, never TimeBack's, and is refused at any other",
    () =>
      Effect.gen(function* repaired() {
        const { connection } = yield* fileConnections("repaired");
        const pool = { instances: 1, kind: "kept" } as const;
        const loader = gRuntime.DbLayer.make({ ...connection, login: loaderLogin, pool });
        const reader = gRuntime.DbLayer.make({ ...connection, login: readerLogin, pool });
        const writer = gRuntime.DbLayer.make({ ...connection, login: writerLogin, pool });
        const template = yield* publishedOf("template", {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const fixed = yield* publishedOf("repaired-key", {
          bytes: 512,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const plain = Array.from({ length: budgetKeys }, (_, k) =>
          rekeyed(template, `plain-${String(k)}`),
        );
        const marked = Array.from({ length: budgetKeys }, (_, k) =>
          rekeyed(template, `marked-${String(k)}`),
        );
        const early = rekeyed(template, "before-the-floor");
        const heldBackHead = rekeyed(template, "held-back");
        const heldBack = yield* publishedOf("held-back", {
          bytes: 256,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const atOther = rekeyed(template, "at-another-revision");
        const unrevised = rekeyed(template, "without-its-revision");
        const atStore = () => Option.some(floor + 1n);

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const beforeFloor = yield* Effect.flip(
              db.workload.loadItemPublished.once(loadOf([early], atStore, true)),
            );
            assert.include(
              textOf(beforeFloor),
              "epaired",
              "a repaired load before the floor is refused",
            );
            const head = loadOf([heldBackHead], () => Option.none(), false);
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once({
                ...head,
                facts: { insert: { ...head.facts.insert, ChangeRevision: [] } },
              }))._tag,
              "accepted",
              "the held-back key's history loads with the bulk load, its head a history row",
            );
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor, ordinal: 1n << 40n },
            });
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once(loadOf([fixed], atStore, true)))._tag,
              "accepted",
              "the repaired version loads at the store's first revision",
            );
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once(
                atNext(loadOf([heldBack], atStore, true), head.facts.insert.DocumentKey),
              ))._tag,
              "accepted",
              "a repaired current version held back from the bulk load loads after the floor at version 1, after its loaded head",
            );
            const otherRevision = yield* Effect.flip(
              db.workload.loadItemPublished.once(
                loadOf([atOther], () => Option.some(floor + 2n), true),
              ),
            );
            assert.include(
              textOf(otherRevision),
              "epaired",
              "a repaired version at another revision is refused",
            );
            const markOnly = loadOf([unrevised], atStore, true);
            const withoutRevision = yield* Effect.flip(
              db.workload.loadItemPublished.once({
                ...markOnly,
                facts: { insert: { ...markOnly.facts.insert, ChangeRevision: [] } },
              }),
            );
            assert.include(
              textOf(withoutRevision),
              "epaired",
              "a repaired version without its revision is refused",
            );

            const plainLoad = yield* db.workload.loadItemPublished.measure(
              loadOf(plain, () => Option.none(), false),
            );
            const markedLoad = yield* db.workload.loadItemPublished.measure(
              loadOf(marked, atStore, true),
            );
            const descents = (measure: typeof plainLoad) =>
              measure.tables
                .flatMap((table) => table.indexes)
                .reduce((sum, index) => sum + index.searches, 0);
            assert.isAtMost(
              descents(markedLoad) - descents(plainLoad),
              7 * budgetKeys,
              "a repaired key costs seven descents beyond a plain key's load: its mark's key, its mark in its change and in its revision, its floor row's join probe, insert and law index, and the floor's probe",
            );
          }),
          loader,
          { local: true },
        );

        const [current, atVersion] = yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const key = { identifier: fixed.identifier, kind: "item" as const };

            return [
              [
                ...(yield* db.workload.itemReplyOf.once({
                  facts: {},
                  params: { identifier: key.identifier },
                })),
              ],
              [
                ...(yield* db.workload.replyAt.once({
                  facts: {},
                  params: { ...key, number: 0n },
                })),
              ],
            ] as const;
          }),
          reader,
          { local: true },
        );
        assert.deepStrictEqual(
          current.map((row) => row.revision),
          [floor + 1n],
          "the ETag is the store's first revision, not TimeBack's",
        );
        assert.deepStrictEqual(
          atVersion.map((row) => [row.number, new TextDecoder().decode(row.rawXml)]),
          [[0n, new TextDecoder().decode(fixed.timeback.SourceBytes[0]?.bytes)]],
          "?version=N serves the repaired text",
        );

        const next = yield* publishedOf("repaired-key", {
          bytes: 1024,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        yield* Effect.provide(
          Effect.gen(function* write() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const put = (revision: bigint) => {
              const call = putIfMatchInputOf(
                publishedFactsOf(next),
                { admin: true, ownOnly: false },
                [revision],
                keepsStored,
              );

              return call.kind === "item" ? call.input : assert.fail("an item's PUT");
            };
            const stale = yield* Effect.flip(
              db.workload.putIfMatchItemPublished.once(put(timebackRevision)),
            );
            assert.include(
              textOf(stale),
              "No_put_at_another_revision",
              "If-Match of TimeBack's revision is 412",
            );
            assert.strictEqual(
              (yield* db.workload.putIfMatchItemPublished.once(put(floor + 1n)))._tag,
              "accepted",
              "If-Match of the store's revision writes the key's next version",
            );
          }),
          writer,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
