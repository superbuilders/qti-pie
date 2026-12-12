/**
 * The driven filters of `#timeback/filters.ts` (lane FILTER-KEYED) over a kind of many live keys of
 * which few the driving clause admits: a filter that requires `owner=` lists exactly the keys an
 * oracle computed from the loaded rows finds, in the page's order and at a positioned window, and
 * counts them; and each page and count reads the owner's keys alone, never the kind's.
 *
 * The bound, from first principles: the owner's live keys are one range of `LiveOwner`'s index over
 * the page's sort, one descent and a row each, and each key read is tested at its own key, one
 * probe of `LiveEntry` a clause sent (here one, `updatedAt>=`). So every table a page or a count
 * reads is held to `1 + owned · (1 + clauses)` descents and twice that in rows (an index entry and
 * a heap fetch each, the range's stop among them), `owned` the owner's live keys, and no
 * sequential scan: a read of the kind's {@link itemCount} keys fails it. Its plan, the generic plan
 * every session serves (grizzle runs each at `force_generic_plan`) after `ANALYZE`, reads
 * `LiveOwner` through an index in the page's order, sorts nothing, scans no table, and holds no
 * CTE scanned again for each key: a CTE a filter removes rows of on each loop is a set read whole
 * once a key (grizzle's CTE-DISTINCT-CORR), which no index reaches. A withdrawn key and a key whose
 * owner a later change superseded are never listed or counted as the owner's.
 *
 * A filter no driver reads (here `owner!=` alone, which every key passes, s = 1) is answered by a
 * walk of the kind's live keys in the page's order, each tested once a clause, stopping at its
 * window: O(offset + size / s) keys, so its first page reads at most `(size + 1) · (1 + clauses)`
 * rows of `LiveEntry`, the keys walked and a probe a clause each.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import metadataLogin from "#migrations/qti/served/timeback_metadata_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The live items the store holds, how often one is the driven owner's, and a page's size.
 */
const itemCount = 300;
const ownedEvery = 30;
const pageSize = 3;

/**
 * The index descents a write of an owned key makes beyond the same write of an ownerless key:
 * LiveOwner's upkeep, its live row moved with its key's change. Measured on a metadata write,
 * which moves the key's change and so its LiveOwner row, at grizzle 8e1520b0 (lane FILTER-KEYED,
 * 2026-12-12): 5, LiveOwner's own table 3 (the old row found and deleted, the new row's key and
 * "Owner live once"), `DocumentOwner` 1 (its rule's probe of the owner at the change's `ownerSeq`)
 * and `LiveEntry` 1 (the moved row LiveOwner's upkeep reads). So a metadata write of an owned key
 * costs 68 descents against `budget.db.test.ts`'s 63 for an ownerless one (target 31).
 */
const ownedKeyUpkeep = 5;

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
  VersionRepair: [],
  VersionTestMode: [],
} as const;

/**
 * The owned keys a later change takes out of the owner's list: one withdrawn, and one whose owner
 * the change supersedes with another. Both are past the filter's `updatedAt>=` bound, so a list
 * that read a withdrawn key or a superseded owner's fact would list them.
 */
const withdrawnAt = 150;
const supersededAt = 180;

/**
 * The first microsecond of the loaded times, and a millisecond's.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * What one measured call read of each table: its sequential scans, the rows they and its index
 * scans returned, and its index descents.
 *
 * @param measure - The call's measure.
 * @returns Each table's reads.
 */
const readsOf = (measure: gRuntime.CallMeasure) =>
  measure.tables.map((table) => ({
    descents: table.indexes.reduce((sum, index) => sum + index.searches, 0),
    rows:
      table.scanned + table.fetched + table.indexes.reduce((sum, index) => sum + index.entries, 0),
    scans: table.scans,
    table: table.table,
  }));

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

describe("a filter driven by its owner= clause", () => {
  it.live("lists and counts the owner's keys by one range of LiveOwner, never the kind", () =>
    Effect.gen(function* drivers() {
      const { connection, database } = yield* fileConnections("filter_drivers");
      const run = `d${randomBytes(4).toString("hex")}`;
      const loader = gRuntime.DbLayer.make({
        ...connection,
        login: loaderLogin,
        pool: { instances: 1, kind: "kept" },
      });
      const metadataDb = gRuntime.DbLayer.make({
        ...connection,
        login: metadataLogin,
        pool: { instances: 1, kind: "kept" },
      });
      const reader = gRuntime.DbLayer.make({
        ...connection,
        login: readerLogin,
        pool: { instances: 1, kind: "kept" },
      });
      const template = yield* publishedOf(`${run}-template`, {
        bytes: 0,
        kind: "item",
        media: 0,
        stimulusRefs: 0,
      });
      const rows = Array.from({ length: itemCount }, (_, k) => ({
        createdAt: epoch + BigInt((k * 7) % itemCount) * 1000n * millisecond,
        identifier: `${run}-${String(k).padStart(3, "0")}`,
        owner: k % ownedEvery === 0 ? "alice" : k % 2 === 0 ? "bob" : undefined,
        updatedAt: epoch + BigInt(k) * 1000n * millisecond,
      }));
      const input = loadInputOf(rows.map((row) => rekeyed(template, row.identifier)));

      yield* Effect.provide(
        Effect.gen(function* fill() {
          const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
          yield* db.workload.floorWrite.once({
            facts: {},
            params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
          });
          const outcome = yield* db.workload.loadItemPublished.once({
            ...input,
            facts: {
              insert: {
                ...input.facts.insert,
                DocumentChange: input.facts.insert.DocumentChange.map((change, k) => ({
                  ...change,
                  createdAt: documentTime(rows[k]?.createdAt ?? epoch),
                  hasOwner: rows[k]?.owner !== undefined,
                  updatedAt: documentTime(rows[k]?.updatedAt ?? epoch),
                })),
                DocumentOwner: input.facts.insert.DocumentChange.flatMap((change, k) => {
                  const owner = rows[k]?.owner;

                  return owner === undefined
                    ? []
                    : [
                        {
                          identifier: change.identifier,
                          kind: change.kind,
                          owner,
                          seq: change.seq,
                        },
                      ];
                }),
              },
            },
          });
          assert.strictEqual(outcome._tag, "accepted", "the items are loaded");
          const changeAt = (k: number) => {
            const change = input.facts.insert.DocumentChange[k];
            const row = rows[k];
            if (change === undefined || row === undefined) {
              throw new Error("a loaded change a row");
            }

            return {
              ...change,
              createdAt: documentTime(row.createdAt),
              hasOwner: row.owner !== undefined,
              updatedAt: documentTime(row.updatedAt),
            };
          };
          const withdrawn = changeAt(withdrawnAt);
          const superseded = changeAt(supersededAt);
          const later = yield* db.workload.loadWrite.once({
            facts: {
              insert: {
                ...emptyLoad,
                ChangeRevision: [withdrawn, superseded].map((change) => ({
                  floor: 0n,
                  identifier: change.identifier,
                  kind: change.kind,
                  revision: 2n,
                  seq: 1n,
                  source: "timeback" as const,
                })),
                DocumentChange: [
                  {
                    ...withdrawn,
                    seq: 1n,
                    standing: "withdrawn" as const,
                    updatedAt: documentTime(withdrawn.updatedAt + millisecond),
                  },
                  {
                    ...superseded,
                    ownerSeq: 1n,
                    seq: 1n,
                    updatedAt: documentTime(superseded.updatedAt + millisecond),
                  },
                ],
                DocumentOwner: [
                  {
                    identifier: superseded.identifier,
                    kind: superseded.kind,
                    owner: "bob",
                    seq: 1n,
                  },
                ],
              },
            },
            params: {},
          });
          assert.strictEqual(
            later._tag,
            "accepted",
            "one owned key is withdrawn and another's owner superseded",
          );
        }),
        loader,
        { local: true },
      );
      const upkeep = yield* Effect.provide(
        Effect.gen(function* metadataUpkeep() {
          const db = yield* gRuntime.Db.open(metadataLogin.roles.metadata, {});
          const metadataOf = (k: number) => {
            const identifier = rows[k]?.identifier ?? "";

            return {
              facts: {
                insert: {
                  DocumentMetadata: [
                    {
                      identifier,
                      kind: "item" as const,
                      seq: 1n,
                      strings: 1n,
                      value: '{"level":"x"}',
                    },
                  ],
                  MetadataString: [
                    {
                      depth: 1n,
                      identifier,
                      kind: "item" as const,
                      path: "level",
                      place: 0n,
                      seq: 1n,
                      strings: 1n,
                      value: "x",
                    },
                  ],
                },
              },
              params: { edits: [{ identifier, read: 0n }] },
            };
          };
          const descentsOf = (measure: gRuntime.CallMeasure) =>
            new Map(readsOf(measure).map((one) => [one.table, one.descents]));
          const owned = descentsOf(
            yield* db.workload.itemsMetadataWrite.measure(metadataOf(ownedEvery)),
          );
          const unowned = descentsOf(yield* db.workload.itemsMetadataWrite.measure(metadataOf(1)));

          return [...owned]
            .map(([table, descents]) => ({ descents: descents - (unowned.get(table) ?? 0), table }))
            .filter((one) => one.descents !== 0);
        }),
        metadataDb,
        { local: true },
      );
      yield* Console.log(JSON.stringify({ upkeep }));
      assert.strictEqual(
        upkeep.reduce((sum, one) => sum + one.descents, 0),
        ownedKeyUpkeep,
        "a metadata write of an owned key costs LiveOwner's upkeep beside an ownerless key's",
      );

      yield* Effect.acquireUseRelease(
        Effect.flatMap(migrationClientOf(database), (client) =>
          Effect.as(
            Effect.promise(() => client.connect()),
            client,
          ),
        ),
        (client) => Effect.promise(() => client.query("ANALYZE")),
        (client) => Effect.promise(() => client.end()),
      );

      yield* Effect.provide(
        Effect.gen(function* read() {
          const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
          const since = epoch + 100n * 1000n * millisecond;
          const params = {
            kind: "item",
            owner: "alice",
            timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }],
          } as const;
          const owned = rows.filter(
            (row, k) => row.owner === "alice" && k !== withdrawnAt && k !== supersededAt,
          );
          const matching = owned
            .filter((row) => row.updatedAt >= since)
            .toSorted((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
            .map((row) => row.identifier);
          assert.isAbove(matching.length, pageSize, "more matching keys than a page");

          const first = yield* db.workload.filterOwnerCreatedAtAsc.once({
            facts: {},
            params,
            window: { anchor: { kind: "start" }, size: pageSize },
          });
          assert.deepStrictEqual(
            [...first].map((row) => row.identifier),
            matching.slice(0, pageSize),
            "owner= and updatedAt>=: the first page, oldest created first",
          );
          const later = yield* db.workload.filterOwnerCreatedAtAsc.once({
            facts: {},
            params,
            window: { anchor: { kind: "at", position: 1 }, size: pageSize },
          });
          assert.deepStrictEqual(
            [...later].map((row) => row.identifier),
            matching.slice(1, 1 + pageSize),
            "a positioned window: the page from the second matching key",
          );
          const [counted] = [
            ...(yield* db.workload.filterOwnerCountOf.once({ facts: {}, params })),
          ];
          assert.strictEqual(counted?.found, BigInt(matching.length), "the driven count");
          const strangerParams = { ...params, owner: "no such owner" } as const;
          const [strangerCount] = [
            ...(yield* db.workload.filterOwnerCountOf.once({ facts: {}, params: strangerParams })),
          ];
          assert.strictEqual(
            strangerCount?.found ?? 0n,
            0n,
            "an owner no stored owner can be (a space is no owner's character) lists nothing",
          );

          const window = { anchor: { kind: "start" }, size: pageSize } as const;
          const clauses = params.timeAll.length;
          const bound = 1 + owned.length * (1 + clauses);
          const measured = {
            count: readsOf(yield* db.workload.filterOwnerCountOf.measure({ facts: {}, params })),
            createdAt: readsOf(
              yield* db.workload.filterOwnerCreatedAtAsc.measure({ facts: {}, params, window }),
            ),
            identifier: readsOf(
              yield* db.workload.filterOwnerIdentifierAsc.measure({ facts: {}, params, window }),
            ),
            title: readsOf(
              yield* db.workload.filterOwnerTitleDesc.measure({ facts: {}, params, window }),
            ),
            updatedAt: readsOf(
              yield* db.workload.filterOwnerUpdatedAtDesc.measure({ facts: {}, params, window }),
            ),
          };
          yield* Console.log(JSON.stringify({ bound, measured }));
          for (const [member, reads] of Object.entries(measured)) {
            assert.isAbove(reads.length, 0, `${member}: reads a table`);
            assert.deepStrictEqual(
              reads.filter((one) => one.scans > 0 || one.descents > bound || one.rows > 2 * bound),
              [],
              `${member}: reads the owner's keys and a probe a clause each, no scan, never the kind`,
            );
          }

          const unkeyed = { kind: "item", textAllNe: [{ field: "owner", value: "zed" }] } as const;
          const walked = nodesOf(
            (yield* db.workload.filterCreatedAtAsc.explainAnalyze({
              facts: {},
              params: unkeyed,
              window,
            })).plan,
          )
            .filter(
              (node) =>
                (node.on.kind === "index" || node.on.kind === "relation") &&
                node.on.relation === "LiveEntry",
            )
            .reduce((sum, node) => sum + node.actual.rows * node.actual.loops, 0);
          const walkBound = (pageSize + 1) * (1 + unkeyed.textAllNe.length);
          yield* Console.log(JSON.stringify({ walkBound, walked }));
          assert.isAtMost(
            walked,
            walkBound,
            "an unkeyed filter every key passes walks the page's order and stops at its window: O(offset + size / s), s = 1, LiveEntry's rows a key walked and a probe a clause",
          );

          const executed = yield* db.workload.filterOwnerCreatedAtAsc.explainAnalyze({
            facts: {},
            params,
            window,
          });
          const nodes = nodesOf(executed.plan);
          const rescans = nodes
            .filter(
              (node) =>
                node.node === "Seq Scan" ||
                (node.node === "CTE Scan" && node.actual.removed.byFilter > 0),
            )
            .map((node) => ({ node: node.node, on: node.on, removed: node.actual.removed }));
          yield* Console.log(JSON.stringify({ rescans }));
          assert.isTrue(
            nodes.some((node) => node.on.kind === "index" && node.on.relation === "LiveOwner"),
            "the page is driven by an index of LiveOwner, at the owner's digest",
          );
          assert.deepStrictEqual(
            rescans,
            [],
            "no table scanned, and no CTE read whole again for each key (CTE-DISTINCT-CORR)",
          );
          assert.deepStrictEqual(
            nodes.filter((node) => node.node === "Sort").map((node) => node.node),
            [],
            "the page reads LiveOwner's range in its own order: no sort",
          );
        }),
        reader,
        { local: true },
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
