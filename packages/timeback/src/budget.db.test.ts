/**
 * The index descents of Timeback's calls whose cost grows with a document's refs or a call's keys,
 * held per ref and per key, so a regression of any of lane SLA-MEASURE's gaps fails here (lane
 * TIMEBACK-PERF). Each count is grizzle's `measure`: what PostgreSQL did to each relation in the
 * call's transaction, COMMIT's checks included, rolled back. The documents are the SLA harness's
 * (`#timeback/sla/documents.ts`), admitted by pantry as a publish admits them: items of two images
 * each, and two tests of {@link fewRefs} and {@link moreRefs} of those items, so a count's growth
 * per ref is the difference of the two calls' over the difference of their refs.
 *
 * - **`testItemsOf`** (F5): a ratchet, its descents a ref of each relation. Its bound is one a
 *   relation a ref (`replyOf`'s one-relation ranges, one probe of each item's latest change), but
 *   its items' slot reads stay joined until grizzle reads an attachment child without `SELECT
 *   DISTINCT` (docs/grizzle-findings.md, row 72).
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
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import metadataLogin from "#migrations/qti/served/timeback_metadata_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { packageNameOf } from "#timeback/package-name.ts";
import {
  createParamsOf,
  loadInputOf,
  publishedOf,
  testQtiOf,
  timebackFactsOf,
} from "#timeback/sla/documents.ts";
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
 * The descents a `testItemsOf` call makes a ref of each relation it reads, at this pin: each ref's
 * item's latest change once (F5), its JSON's `rawXml` slot once, and its XML's slot reads joined
 * to their fills and the package's media (rows 70 and 72): for an item of two images, three ranges
 * of the XML's slots, the media fills probed two times two. A ratchet: lower each entry to 1 when
 * testItemsOf reads `replyOf`'s ranges.
 */
const testItemsPerRef: Readonly<Record<string, number>> = {
  /**
   * `CurrentChange`'s stored rows.
   */
  __stored_2t5q6mixyv: 1,
  body_content: 1,
  content: 1,
  content_json: 1,
  json_slot: 1,
  media: 1,
  version_document: 1,
  xml_slot: 3,
  xml_slot_media: 4,
};

/**
 * Each item's shape: a small text with two images, so each of its texts holds two media slots.
 */
const itemShape = { bytes: 4096, kind: "item", media: 2, stimulusRefs: 0 } as const;

/**
 * The descents a `createTestPublished` call makes a ref, at this pin (measured 2026-12-11, grizzle
 * `79943d0c`), of every relation together: each new row's own index searches and law checks.
 */
const publishTestPerRef = 32;

/**
 * Of {@link publishTestPerRef}, the descents a ref makes of the one parent row every ref of the
 * test shares: each containment's foreign-key check of its target, once an inserted row
 * (docs/grizzle-findings.md, row 71; lane SLA-MEASURE's F3). The bound is none a ref: lower each
 * to 0 when a pin checks a containment once a distinct key.
 */
const publishTestParentsPerRef: Readonly<Record<string, number>> = {
  content: 1,
  content_json: 2,
  document: 2,
  package_bundle: 2,
};

/**
 * The descents an `itemsMetadataWrite` call makes a key, at this pin, of every relation together,
 * each key's metadata holding one string.
 */
const metadataPerKey = 31;

/**
 * Of {@link metadataPerKey}, the descents a key makes of the one revision floor: "Above the
 * floor"'s foreign-key check, once a change (row 71; lane SLA-MEASURE's F4). The bound is none a
 * key: lower it to 0 when a pin checks a containment once a distinct key.
 */
const metadataParentsPerKey: Readonly<Record<string, number>> = { revision_floor: 1 };

/**
 * Each relation's index descents in a measured call, by its table's name.
 *
 * @param measure - The call's measure.
 * @returns The descents of each relation it touched.
 */
const descentsOf = (measure: gRuntime.CallMeasure): ReadonlyMap<string, number> =>
  new Map(
    measure.tables.map((table) => [
      table.table.split(".").at(-1) ?? table.table,
      table.indexes.reduce((sum, index) => sum + index.searches, 0),
    ]),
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

describe("Timeback's calls per ref and per key", () => {
  it.live("hold their index descents at this pin's counts a ref and a key", () =>
    Effect.gen(function* budgets() {
      const { connection } = yield* fileConnections("budget");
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
      let nextPackage = 0;
      const nextName = () => packageNameOf(nextPackage++);

      const items: readonly Published[] = yield* Effect.forEach(
        Array.from({ length: moreRefs + moreKeys + fewKeys }, (_, k) => k),
        (k) => publishedOf(`${run}-item-${String(k)}`, nextName(), itemShape),
      );
      const refItems = items.slice(0, moreRefs);
      const metadataItems = items.slice(moreRefs);
      const tests = yield* Effect.forEach([fewRefs, moreRefs], (refs, k) =>
        publishedOf(`${run}-test-${String(k)}`, nextName(), {
          itemRefs: refItems.slice(0, refs).map((item) => item.identifier),
          kind: "test",
        }),
      );

      yield* Effect.provide(
        Effect.gen(function* fill() {
          const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
          yield* db.workload.floorWrite.once({ facts: {}, params: { floor: 0n } });
          const loaded = yield* db.workload.loadItemPublished.once(loadInputOf(items));
          assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
        }),
        loader,
        { local: true },
      );

      const [publishFew, publishMore] = yield* Effect.provide(
        Effect.gen(function* writes() {
          const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
          const publishOf = (test: Published) => ({
            facts: { insert: { ...testQtiOf(test), ...timebackFactsOf([test]) } },
            params: createParamsOf(test),
          });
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

      const [metadataFew, metadataMore] = yield* Effect.provide(
        Effect.gen(function* bulkMetadata() {
          const db = yield* gRuntime.Db.open(metadataLogin.roles.metadata, {});
          const metadataOf = (batch: readonly Published[]) => ({
            facts: {
              insert: {
                DocumentMetadata: batch.map((item) => ({
                  identifier: item.identifier,
                  kind: "item" as const,
                  seq: 1n,
                  value: '{"level":"x"}',
                })),
                MetadataString: batch.map((item) => ({
                  depth: 1n,
                  identifier: item.identifier,
                  kind: "item" as const,
                  path: "level",
                  seq: 1n,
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

          return [few, more] as const;
        }),
        metadata,
        { local: true },
      );

      const [testItemsFew, testItemsMore, replyOfTest] = yield* Effect.provide(
        Effect.gen(function* reads() {
          const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
          const [smaller, larger] = tests;
          const inputOf = (test: Published | undefined) =>
            ({ facts: {}, params: { identifier: test?.identifier ?? "" } }) as const;
          const [answer] = [...(yield* db.workload.testItemsOf.once(inputOf(larger)))];
          assert.strictEqual(answer?.refs.length, moreRefs, "each live item ref, with its item");

          return [
            yield* db.workload.testItemsOf.measure(inputOf(smaller)),
            yield* db.workload.testItemsOf.measure(inputOf(larger)),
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
      for (const [relation, descents] of descentsOf(replyOfTest)) {
        assert.isAtMost(descents, 1, `replyAt of a test, ${relation}: one descent`);
      }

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
      yield* Console.log(
        JSON.stringify({
          metadataSlopes: Object.fromEntries(metadataSlopes),
          publishSlopes: Object.fromEntries(publishSlopes),
          replyOfTest: Object.fromEntries(descentsOf(replyOfTest)),
          testItemsSlopes: Object.fromEntries(testItemsSlopes),
        }),
      );
      for (const [relation, slope] of testItemsSlopes) {
        assert.isAtMost(slope, testItemsPerRef[relation] ?? 0, `testItemsOf, ${relation}: a ref`);
      }
      const total = (slopes: ReadonlyMap<string, number>) =>
        [...slopes.values()].reduce((sum, slope) => sum + slope, 0);
      assert.isAtMost(total(publishSlopes), publishTestPerRef, "createTestPublished: a ref");
      for (const [relation, bound] of Object.entries(publishTestParentsPerRef)) {
        assert.isAtMost(
          publishSlopes.get(relation) ?? 0,
          bound,
          `createTestPublished, ${relation}: the shared parent's probes a ref`,
        );
      }
      assert.isAtMost(total(metadataSlopes), metadataPerKey, "itemsMetadataWrite: a key");
      for (const [relation, bound] of Object.entries(metadataParentsPerKey)) {
        assert.isAtMost(
          metadataSlopes.get(relation) ?? 0,
          bound,
          `itemsMetadataWrite, ${relation}: the floor's probes a key`,
        );
      }
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
