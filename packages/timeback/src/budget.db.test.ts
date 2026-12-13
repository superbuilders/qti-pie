/**
 * The index descents of Timeback's calls whose cost grows with a document's refs or a call's keys,
 * held per ref and per key, so a regression of any of lane SLA-MEASURE's gaps fails here (lane
 * TIMEBACK-PERF). Each count is grizzle's `measure`: what PostgreSQL did to each relation in the
 * call's transaction, COMMIT's checks included, rolled back. The documents are the SLA harness's
 * (`#timeback/sla/documents.ts`), admitted by pantry as a publish admits them: items of two images
 * each, and two tests of {@link fewRefs} and {@link moreRefs} of those items, so a count's growth
 * per ref is the difference of the two calls' over the difference of their refs.
 *
 * - **`testItemsOf`** (F1, F5) and **`testItemListingsOf`**: at most one descent a ref of each
 *   relation they read, whatever the plan (an item GET's one-relation ranges, one probe of each
 *   item's latest change), at most eleven a ref for a whole item and five for a listing, which
 *   reads no source and no content JSON (lane READ-SPLIT, Q2).
 * - **`replyAt` of a test**: one descent a relation, however many refs the test holds: its reference
 *   slots and their targets are each one range, joined by the host.
 * - **`createTestPublished`** (F3) and **`itemsMetadataWrite`** (F4): a ratchet. Their bound is no
 *   probe of a shared parent a ref or a key, but each containment is a foreign key that PostgreSQL
 *   checks once an inserted row (docs/grizzle-findings.md, row 71): the counts a ref and a key are
 *   held at what this pin's checks cost, and fall to the bound when grizzle checks a containment
 *   once a distinct key.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Effect, Result } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import metadataLogin from "#migrations/qti/served/timeback_metadata_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import snapshot from "#migrations/qti/snapshot.json" with { type: "json" };
import { testCreateOf, loadInputOf, publishedOf } from "#timeback/sla/documents.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";

/**
 * The refs of the smaller test, and of the larger.
 */
const fewRefs = 2;
const moreRefs = 6;

/**
 * The keys of the smaller bulk metadata call, and of the larger.
 */
const fewKeys = 2;
const moreKeys = 6;

/**
 * The descents a `testItemsOf` call makes a ref of each relation it reads: one, whatever the plan.
 * Each ref reads its item's latest change, version, texts and body by their keys, and each of its
 * slot, fill, media and target families as one relation's range at its key's prefix, assembled by
 * the host (QTI-service's F1, production running no plan advice), each attachment child fenced by
 * grizzle's OFFSET 0 (docs/grizzle-findings.md, row 72), so no relation is read twice a ref.
 */
const testItemsPerRef = 1;

/**
 * The descents a `testItemsOf` call makes a ref, of every relation together: its bound from first
 * principles, one probe of each of the item's `CurrentChange`, `VersionDocument`, `VersionJson`,
 * `SourceBytes`, `ContentJson` and `BodyContent`, one of `DocumentMetadata` where it holds
 * metadata, and one range of each of `SourceSlot`, `JsonSlot`, `JsonSlotMedia` and `BodySlot`
 * where its texts hold slots (lane READ-SPLIT, Q2).
 */
const testItemsWholePerRef = 11;

/**
 * The descents a `testItemListingsOf` call makes a ref, of every relation together: its bound from
 * first principles, one probe of each of the item's `CurrentChange`, `VersionJson` and
 * `BodyContent`, one of `DocumentMetadata` where it holds metadata, and one range of `BodySlot`
 * where its body holds slots (lane READ-SPLIT, Q2).
 */
const testItemListingsPerRef = 5;

/**
 * The relations only a whole item reads: its source, its content JSON, and their slots, which a
 * listing never reads.
 */
const wholeOnly: readonly string[] = [
  "content_json",
  "json_slot",
  "json_slot_media",
  "source_bytes",
  "source_slot",
];

/**
 * Each item's shape: a small text with two images, so each of its texts holds two media slots.
 */
const itemShape = { bytes: 4096, kind: "item", media: 2, stimulusRefs: 0 } as const;

/**
 * The descents a `createTestPublished` call makes a ref, of every relation together: each new row's
 * own index searches and law checks. 28 a ref at grizzle `78ed34da` before the test's structure,
 * and its item ref's `StructureItemRef` row adds 6 (lane TIMEBACK-STRUCT, measured 2026-12-11): its
 * two index entries, its checks of `Scope`, `ReferenceTarget` and its section, and
 * `ReferenceTarget`'s check of it ("Test item ref"), each one descent.
 */
const publishTestPerRef = 34;

/**
 * Of {@link publishTestPerRef}, the descents a ref makes of the one parent row every ref of the test
 * shares: each containment's foreign-key check of its target, once an inserted row
 * (docs/grizzle-findings.md, row 71; lane SLA-MEASURE's F3). The bound is none a ref: lower each to
 * 0 when a pin checks a containment once a distinct key. `package` is 1: a ref's `ReferenceTarget`
 * row checks its package against `Package` itself, since the package's name is its bundle's digest
 * (lane PKG-NAMING), where it checked `PackageBundle`, which a version's package also checked, at 2.
 */
const publishTestParentsPerRef: Readonly<Record<string, number>> = {
  Content: 1,
  ContentJson: 2,
  Document: 2,
  Package: 1,
  StructureSection: 1,
};

/**
 * The descents an `itemsMetadataWrite` call makes a key, of every relation together, each key's
 * metadata holding one string: the target, measured at grizzle 79943d0c. Since grizzle 6f78ed2d14
 * (F-UPKEEP) every law re-derives the live ChangeStep, so a key costs 43 at qti-pie's pin
 * (47f03b72, after grizzle's key_head probe cut, 18091d50); grizzle's F-DELTA owns the fix. The
 * target is held by an `it.fails` case below until then: when a pin carries the fix, that case
 * passes, `it.fails` goes red, and the repin restores it to a plain assertion and deletes
 * {@link metadataRegressedPerKey}.
 */
const metadataPerKey = 31;

/**
 * The descents a key makes of each relation at qti-pie's pin while grizzle 6f78ed2d14's regression
 * stands, held exactly so it cannot grow before F-DELTA lands: 61 together at grizzle 47f03b72.
 * L1a's `LiveEntry` costs 12 a key of its upkeep (its stored rows, `VersionListing`, and the change
 * and key it re-derives), which the LiveEntry move after the weekend takes out of a metadata write;
 * D1's metadata strings as place rows cost 3, 2 fewer than the counted family's 5; L1b's stored
 * `LiveFacet`, kept from `LiveEntry`'s moved row, costs 5 (its own stored rows 3, `LiveEntry`'s one
 * more, and one `VersionItemType` probe of an item's rule); and the revision cut's `ChangeRevision`
 * 4 (the change it follows read, its own row, and `CurrentChange`'s join), `CurrentChange`'s own
 * stored rows one fewer (lane TIMEBACK-PERF). Each relation is counted under its declared name
 * ({@link relationOf}), a derived relation's stored table among them, whose hidden name a
 * regeneration renames, and a law's own table under its readable part (`__timeback_key_head`).
 * "Current content JSON" costs 2 (the changed `CurrentChange` row read and one probe
 * of `VersionJson`'s key, the containment's bound: one B-tree descent a changed row, lane
 * HIST-CONTENT). At L′'s from-scratch regeneration (qti-pie 27202996) a key costs 56, owned 61, at
 * grizzle e832127c and e09f6a89 alike (lane BASE-REDS, 2026-12-12): `DocumentChange` 25 where it
 * was 30, `CurrentChange`'s stored rows 2 where they were 3, and `DocumentVersion` none where it
 * was 1. Beside them, the probes of "Closed key current" ({@link closedKeyCurrentPerKey}).
 */
const metadataBeforeClosedKeyPerKey: Readonly<Record<string, number>> = {
  ChangeRevision: 4,
  CurrentChange: 2,
  DocumentChange: 25,
  DocumentKey: 4,
  DocumentMetadata: 3,
  LiveEntry: 3,
  LiveFacet: 3,
  MetadataString: 3,
  RevisionFloor: 1,
  VersionDocument: 1,
  VersionItemType: 1,
  VersionJson: 1,
  VersionListing: 3,
  __timeback_key_head: 2,
};

/**
 * The descents "Closed key current" (lane LIVE-COUNT) adds a key a write moves, its bound a probe
 * of each relation the law joins at the written key, one B-tree descent each: `KeyClosed` 2, its
 * judge over the key's moved `LiveEntry` row and its judge over the key's moved `CurrentChange` row
 * each probing the key's close, and `CurrentChange` 1, the judge over the moved live entry probing
 * the key's current change. Derived here, never re-measured, so a judge that reads more fails.
 */
const closedKeyCurrentPerKey: Readonly<Record<string, number>> = { CurrentChange: 1, KeyClosed: 2 };

/**
 * The descents a key makes of each relation at qti-pie's pin: {@link metadataBeforeClosedKeyPerKey}
 * and {@link closedKeyCurrentPerKey}, summed relation by relation.
 */
const metadataRegressedPerKey: Readonly<Record<string, number>> = Object.fromEntries(
  [
    ...new Set([
      ...Object.keys(metadataBeforeClosedKeyPerKey),
      ...Object.keys(closedKeyCurrentPerKey),
    ]),
  ]
    .toSorted()
    .map((relation) => [
      relation,
      (metadataBeforeClosedKeyPerKey[relation] ?? 0) + (closedKeyCurrentPerKey[relation] ?? 0),
    ]),
);

/**
 * The descents an owned key makes of each relation in an `itemsMetadataWrite` call, held exactly
 * beside {@link metadataRegressedPerKey}'s ownerless record: the ownerless record and LiveOwner's
 * upkeep, 5 a key, its row moved with its key's change. LiveOwner's own table 3 (the old row found
 * and deleted, the new row's key and "Owner live once"), `DocumentOwner` 1 (its rule's probe of the
 * owner at the change's `ownerSeq`) and `LiveEntry` 1 (the moved row its upkeep reads): 68 descents
 * a key against the ownerless 63, measured with LiveOwner stored (read by the reader's
 * `filterOwner*` members) at qti-pie zvqlxovy, grizzle 8e1520b0 (lane FILTER-KEYED, 2026-12-12).
 * The target, {@link metadataPerKey}, holds of both: the `it.fails` case below asserts it of each.
 */
const ownedRegressedPerKey: Readonly<Record<string, number>> = {
  ...metadataRegressedPerKey,
  DocumentOwner: 1,
  LiveEntry: (metadataRegressedPerKey["LiveEntry"] ?? 0) + 1,
  LiveOwner: 3,
};

/**
 * Of {@link metadataPerKey}, the descents a key makes of the one revision floor: "Above the
 * floor"'s foreign-key check, once a change (row 71; lane SLA-MEASURE's F4). The bound is none a
 * key: lower it to 0 when a pin checks a containment once a distinct key.
 */
const metadataParentsPerKey: Readonly<Record<string, number>> = { RevisionFloor: 1 };

/**
 * The declared relation each installed index belongs to, read from the committed snapshot through
 * grizzle's `indexesOf`, so a relation is named as its schema declares it, never by the hidden
 * table name a regeneration may rename (a derived relation's `__stored_<digest>`).
 */
const relationOfIndex: ReadonlyMap<string, string> = new Map(
  [...Result.getOrThrow(gCompile.indexesOf(snapshot))].flatMap(([relation, indexes]) =>
    [...indexes.keys()].map((index) => [index, relation] as const),
  ),
);

/**
 * The length of a hidden name's digest and the `_` before it (`__<readable part>_<digest>`).
 */
const digestSuffix = "_0123456789".length;

/**
 * The name a measured table is counted under: the declared relation its touched indexes belong to,
 * or, for a table of no declared relation (a law's own table, `__<readable part>_<digest>`), its
 * readable part, so no count is keyed by a digest.
 *
 * @param table - The table's measure.
 * @returns Its name.
 */
const relationOf = (table: gRuntime.TableMeasure): string => {
  const declared = table.indexes
    .map((index) => relationOfIndex.get(index.index))
    .find((relation) => relation !== undefined);
  if (declared !== undefined) {
    return declared;
  }
  const name = table.table.split(".").at(-1) ?? table.table;

  return name.startsWith("__") && name.at(-digestSuffix) === "_"
    ? name.slice(0, -digestSuffix)
    : name;
};

/**
 * Each relation's index descents in a measured call, by its declared name ({@link relationOf}).
 *
 * @param measure - The call's measure.
 * @returns The descents of each relation it touched.
 */
const descentsOf = (measure: gRuntime.CallMeasure): ReadonlyMap<string, number> =>
  measure.tables.reduce(
    (descents, table) =>
      new Map(descents).set(
        relationOf(table),
        (descents.get(relationOf(table)) ?? 0) +
          table.indexes.reduce((sum, index) => sum + index.searches, 0),
      ),
    new Map<string, number>(),
  );

/**
 * Each relation's growth from one measured call to a larger one, per unit of the larger's size.
 *
 * @param few - The smaller call's descents.
 * @param more - The larger call's.
 * @param units - How many more refs or keys the larger call holds.
 * @returns Each relation's descents per ref or key.
 */
const slopesOf = (
  few: ReadonlyMap<string, number>,
  more: ReadonlyMap<string, number>,
  units: number,
): ReadonlyMap<string, number> =>
  new Map(
    [...more].map(([relation, descents]) => [
      relation,
      (descents - (few.get(relation) ?? 0)) / units,
    ]),
  );

/**
 * Measure, on the file's database, each budgeted call's index descents a ref or a key: the slopes
 * of `testItemsOf`, `createTestPublished` and `itemsMetadataWrite` between two sizes of their
 * input, and one `replyAt` of a test's descents. Every count is taken with no statistics: an
 * `ANALYZE` turns these few rows' probes into sequential scans no descent counts, so the measure
 * ends by asserting that no table's changes reached autovacuum's analyze threshold, which holds by
 * the store's size (its largest, 48 changes, against a threshold of at least 50; lane
 * FILTER-KEYED-2), not by how soon the measure ends. A larger load fails there, naming the table.
 */
const measuredBudgets = Effect.gen(function* measuredBudgets() {
  const { connection, database } = yield* fileConnections("budget");
  const run = `b${randomBytes(4).toString("hex")}`;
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
  const metadata = gRuntime.DbLayer.make({
    ...connection,
    login: metadataLogin,
    pool: { instances: 1, kind: "kept" },
  });
  const reader = gRuntime.DbLayer.make({
    ...connection,
    login: readerLogin,
    pool: { instances: 1, kind: "kept" },
  });
  const items: readonly Published[] = yield* Effect.forEach(
    Array.from({ length: moreRefs + 2 * (moreKeys + fewKeys) }, (_, k) => k),
    (k) => publishedOf(`${run}-item-${String(k)}`, itemShape),
  );
  const refItems = items.slice(0, moreRefs);
  const metadataItems = items.slice(moreRefs, moreRefs + fewKeys + moreKeys);
  const ownedItems = items.slice(moreRefs + fewKeys + moreKeys);
  const ownedNames = new Set(ownedItems.map((item) => item.identifier));
  const tests = yield* Effect.forEach([fewRefs, moreRefs], (refs, k) =>
    publishedOf(`${run}-test-${String(k)}`, {
      itemRefs: refItems.slice(0, refs).map((item) => item.identifier),
      kind: "test",
    }),
  );

  yield* Effect.provide(
    Effect.gen(function* fill() {
      const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
      yield* db.workload.floorWrite.once({
        facts: {},
        params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
      });
      const input = loadInputOf(items);
      const loaded = yield* db.workload.loadItemPublished.once({
        ...input,
        facts: {
          insert: {
            ...input.facts.insert,
            DocumentChange: input.facts.insert.DocumentChange.map((change) => ({
              ...change,
              hasOwner: ownedNames.has(change.identifier),
            })),
            DocumentOwner: input.facts.insert.DocumentChange.flatMap((change) =>
              ownedNames.has(change.identifier)
                ? [{ identifier: change.identifier, kind: change.kind, owner: "owner", seq: 0n }]
                : [],
            ),
          },
        },
      });
      assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
    }),
    loader,
    { local: true },
  );

  const [publishFew, publishMore] = yield* Effect.provide(
    Effect.gen(function* writes() {
      const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
      const publishOf = (test: Published) => testCreateOf(test);
      const [fewTest, moreTest] = tests;
      if (fewTest === undefined || moreTest === undefined) {
        return yield* Effect.die(new Error("the two tests are built"));
      }
      const publishedFew = yield* db.workload.createTestPublished.measure(publishOf(fewTest));
      const publishedMore = yield* db.workload.createTestPublished.measure(publishOf(moreTest));
      yield* Effect.forEach(tests, (test) =>
        Effect.flatMap(db.workload.createTestPublished.once(publishOf(test)), (outcome) =>
          Effect.sync(() =>
            assert.strictEqual(outcome._tag, "accepted", `${test.identifier}: published`),
          ),
        ),
      );

      return [publishedFew, publishedMore] as const;
    }),
    writer,
    { local: true },
  );

  const [metadataFew, metadataMore, ownedFew, ownedMore] = yield* Effect.provide(
    Effect.gen(function* bulkMetadata() {
      const db = yield* gRuntime.Db.open(metadataLogin.roles.metadata, {});
      const metadataOf = (batch: readonly Published[]) => ({
        facts: {
          insert: {
            DocumentMetadata: batch.map((item) => ({
              identifier: item.identifier,
              kind: "item" as const,
              seq: 1n,
              strings: 1n,
              value: '{"level":"x"}',
            })),
            MetadataString: batch.map((item) => ({
              depth: 1n,
              identifier: item.identifier,
              kind: "item" as const,
              path: "level",
              place: 0n,
              seq: 1n,
              strings: 1n,
              value: "x",
            })),
          },
        },
        params: { edits: batch.map((item) => ({ identifier: item.identifier, read: 0n })) },
      });
      const few = yield* db.workload.itemsMetadataWrite.measure(
        metadataOf(metadataItems.slice(0, fewKeys)),
      );
      const more = yield* db.workload.itemsMetadataWrite.measure(
        metadataOf(metadataItems.slice(fewKeys, fewKeys + moreKeys)),
      );
      const fewOwned = yield* db.workload.itemsMetadataWrite.measure(
        metadataOf(ownedItems.slice(0, fewKeys)),
      );
      const moreOwned = yield* db.workload.itemsMetadataWrite.measure(
        metadataOf(ownedItems.slice(fewKeys, fewKeys + moreKeys)),
      );

      return [few, more, fewOwned, moreOwned] as const;
    }),
    metadata,
    { local: true },
  );

  const [testItemsFew, testItemsMore, listingsFew, listingsMore, replyOfTest] =
    yield* Effect.provide(
      Effect.gen(function* reads() {
        const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
        const [smaller, larger] = tests;
        const inputOf = (test: Published | undefined) =>
          ({ facts: {}, params: { identifier: test?.identifier ?? "" } }) as const;
        const [answer] = [...(yield* db.workload.testItemsOf.once(inputOf(larger)))];
        assert.strictEqual(answer?.refs.length, moreRefs, "each live item ref, with its item");
        const [listed] = [...(yield* db.workload.testItemListingsOf.once(inputOf(larger)))];
        const [reply] = [...(yield* db.workload.testReplyOf.once(inputOf(larger)))];
        assert.deepStrictEqual(
          [answer?.revision, listed?.revision],
          [reply?.revision, reply?.revision],
          "testItemsOf's and testItemListingsOf's test is testReplyOf's, at its revision",
        );
        assert.deepStrictEqual(
          listed?.refs.map((ref) => [ref.identifier, ref.number, ref.revision, ref.body]),
          answer?.refs.map((ref) => [ref.identifier, ref.number, ref.revision, ref.body]),
          "a listing is its whole item's identifier, version, revision and body",
        );

        return [
          yield* db.workload.testItemsOf.measure(inputOf(smaller)),
          yield* db.workload.testItemsOf.measure(inputOf(larger)),
          yield* db.workload.testItemListingsOf.measure(inputOf(smaller)),
          yield* db.workload.testItemListingsOf.measure(inputOf(larger)),
          yield* db.workload.replyAt.measure({
            facts: {},
            params: { identifier: larger?.identifier ?? "", kind: "test", number: 0n },
          }),
        ] as const;
      }),
      reader,
      { local: true },
    );

  const testItemsSlopes = slopesOf(
    descentsOf(testItemsFew),
    descentsOf(testItemsMore),
    moreRefs - fewRefs,
  );

  const listingsSlopes = slopesOf(
    descentsOf(listingsFew),
    descentsOf(listingsMore),
    moreRefs - fewRefs,
  );
  const listingsRead = [...descentsOf(listingsMore)]
    .filter(([, descents]) => descents > 0)
    .map(([relation]) => relation);

  const publishSlopes = slopesOf(
    descentsOf(publishFew),
    descentsOf(publishMore),
    moreRefs - fewRefs,
  );
  const metadataSlopes = slopesOf(
    descentsOf(metadataFew),
    descentsOf(metadataMore),
    moreKeys - fewKeys,
  );
  const ownedSlopes = slopesOf(descentsOf(ownedFew), descentsOf(ownedMore), moreKeys - fewKeys);
  const measured = {
    listingsRead,
    listingsSlopes,
    metadataSlopes,
    ownedSlopes,
    publishSlopes,
    replyOfTest,
    testItemsSlopes,
  };
  yield* Console.log(
    JSON.stringify({
      listingsSlopes: Object.fromEntries(listingsSlopes),
      metadataSlopes: Object.fromEntries(metadataSlopes),
      ownedSlopes: Object.fromEntries(ownedSlopes),
      publishSlopes: Object.fromEntries(publishSlopes),
      replyOfTest: Object.fromEntries(descentsOf(replyOfTest)),
      testItemsSlopes: Object.fromEntries(testItemsSlopes),
    }),
  );

  const analyzable = yield* Effect.acquireUseRelease(
    Effect.flatMap(migrationClientOf(database), (client) =>
      Effect.as(
        Effect.promise(() => client.connect()),
        client,
      ),
    ),
    (client) =>
      Effect.promise(() =>
        client.query<{ changes: string; table: string; threshold: string }>(
          "SELECT s.schemaname || '.' || s.relname AS table, s.n_mod_since_analyze::text AS changes, (current_setting('autovacuum_analyze_threshold')::float8 + current_setting('autovacuum_analyze_scale_factor')::float8 * greatest(c.reltuples, 0))::text AS threshold FROM pg_catalog.pg_stat_user_tables AS s JOIN pg_catalog.pg_class AS c ON c.oid = s.relid WHERE s.n_mod_since_analyze >= current_setting('autovacuum_analyze_threshold')::float8 + current_setting('autovacuum_analyze_scale_factor')::float8 * greatest(c.reltuples, 0) ORDER BY 1",
        ),
      ),
    (client) => Effect.promise(() => client.end()),
  );
  assert.deepStrictEqual(
    analyzable.rows,
    [],
    "no table the budgets read has changed enough for autovacuum to analyze it (its threshold, autovacuum_analyze_threshold + autovacuum_analyze_scale_factor of its rows), so every count is measured with no statistics, the one state each record was taken in",
  );

  return measured;
});

/**
 * The keys `replyAt` reads of a relation that holds more than one of its row's facts: `TitleBytes`,
 * the column title's digest and the source root's (`titleDigest`, `rootTitleDigest`), one key probe
 * each. Every other relation it reads is one key.
 */
const replyAtKeys: ReadonlyMap<string, number> = new Map([["TitleBytes", 2]]);

describe("Timeback's calls per ref and per key", () => {
  it.live("hold their index descents at this pin's counts a ref and a key", () =>
    Effect.gen(function* budgets() {
      const {
        listingsRead,
        listingsSlopes,
        metadataSlopes,
        ownedSlopes,
        publishSlopes,
        replyOfTest,
        testItemsSlopes,
      } = yield* measuredBudgets;
      for (const [relation, descents] of descentsOf(replyOfTest)) {
        assert.isAtMost(
          descents,
          replyAtKeys.get(relation) ?? 1,
          `replyAt of a test, ${relation}: one descent a key it reads`,
        );
      }
      for (const [relation, slope] of testItemsSlopes) {
        assert.isAtMost(slope, testItemsPerRef, `testItemsOf, ${relation}: a ref`);
      }
      for (const [relation, slope] of listingsSlopes) {
        assert.isAtMost(slope, testItemsPerRef, `testItemListingsOf, ${relation}: a ref`);
      }
      const total = (slopes: ReadonlyMap<string, number>) =>
        [...slopes.values()].reduce((sum, slope) => sum + slope, 0);
      assert.isAtMost(total(testItemsSlopes), testItemsWholePerRef, "testItemsOf: a ref");
      assert.isAtMost(total(listingsSlopes), testItemListingsPerRef, "testItemListingsOf: a ref");
      assert.deepStrictEqual(
        listingsRead.filter((relation) => wholeOnly.includes(relation)),
        [],
        "testItemListingsOf reads no item's source, content JSON or their slots",
      );
      assert.isAtMost(total(publishSlopes), publishTestPerRef, "createTestPublished: a ref");
      for (const [relation, bound] of Object.entries(publishTestParentsPerRef)) {
        assert.isAtMost(
          publishSlopes.get(relation) ?? 0,
          bound,
          `createTestPublished, ${relation}: the shared parent's probes a ref`,
        );
      }
      assert.deepStrictEqual(
        Object.fromEntries([...metadataSlopes].filter(([, slope]) => slope !== 0)),
        metadataRegressedPerKey,
        "itemsMetadataWrite: a key, each relation, while grizzle 6f78ed2d14's regression stands",
      );
      assert.deepStrictEqual(
        Object.fromEntries([...ownedSlopes].filter(([, slope]) => slope !== 0)),
        ownedRegressedPerKey,
        "itemsMetadataWrite: an owned key, each relation, LiveOwner's upkeep beside the ownerless record",
      );
      for (const [relation, bound] of Object.entries(metadataParentsPerKey)) {
        assert.isAtMost(
          metadataSlopes.get(relation) ?? 0,
          bound,
          `itemsMetadataWrite, ${relation}: the floor's probes a key`,
        );
      }
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live.fails("holds itemsMetadataWrite at its target descents a key", () =>
    Effect.gen(function* metadataTarget() {
      const { metadataSlopes, ownedSlopes } = yield* measuredBudgets;
      const total = (slopes: ReadonlyMap<string, number>) =>
        [...slopes.values()].reduce((sum, slope) => sum + slope, 0);
      assert.isAtMost(
        Math.max(total(metadataSlopes), total(ownedSlopes)),
        metadataPerKey,
        "itemsMetadataWrite: a key, ownerless or owned",
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
