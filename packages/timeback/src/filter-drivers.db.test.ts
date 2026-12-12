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
 * `LiveOwner` through an index in the page's order, runs no sort over the page's rows, runs no
 * sequential scan, and runs no CTE scan again for each key that reads more than its row: such a
 * CTE is a set read whole once a key (grizzle's CTE-DISTINCT-CORR), which no index reaches. Only a
 * node that ran counts: an arm whose clause the call did not send sits under a gate that stays
 * shut and reads nothing. So each other family's arm is run too, its clause sent beside `owner=`,
 * and held to the same plan; an arm that reads its table by a sequential scan a key under the
 * generic plan is a case that fails, named for grizzle's rule. A withdrawn key and a key whose
 * owner a later change superseded are never listed or counted as the owner's.
 *
 * What a write of an owned key costs for LiveOwner's upkeep (5 descents a key beside an ownerless
 * key's, 68 against 63) is held by one record alone, `budget.db.test.ts`'s owned-key record, a
 * slope over few and more keys: a single write's difference on this store measures the plans its
 * statistics pick, 1 to 12 across runs (lane FILTER-KEYED-2), not the write.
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
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { titleOrderOf } from "#timeback/fold.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The live items the store holds, how often one is the driven owner's, and a page's size.
 */
const itemCount = 300;
const ownedEvery = 30;
const pageSize = 3;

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
 * The `updatedAt>=` clause every owner case sends, its bound the loaded item 100's update.
 */
const since = epoch + 100n * 1000n * millisecond;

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

/**
 * The loaded item whose title a title clause bounds the owner's keys from, the middle of the
 * loaded identifiers, each its own title.
 */
const titleAt = 150;

/**
 * A loaded item: its times, its key and its owner, if it has one.
 */
interface LoadedRow {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly owner: string | undefined;
  readonly updatedAt: bigint;
}

/**
 * The store every case reads: {@link itemCount} live items loaded, every {@link ownedEvery}th
 * alice's and every other even one bob's, one owned key withdrawn and another's owner superseded,
 * then analyzed, so every case plans with the statistics a served session reads.
 */
const ownerStore = Effect.gen(function* ownerStore() {
  const { connection, database } = yield* fileConnections("filter_drivers");
  const run = `d${randomBytes(4).toString("hex")}`;
  const loader = gRuntime.DbLayer.make({
    ...connection,
    login: loaderLogin,
    pool: { instances: 1, kind: "kept" },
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
  const rows: readonly LoadedRow[] = Array.from({ length: itemCount }, (_, k) => ({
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

  return { reader, rows, scan };
});

/**
 * The owner's keys a filter keeps, as the loaded rows hold them: alice's live keys (the withdrawn
 * one and the superseded one not), updated at or after `from`, oldest created first.
 *
 * @param rows - The loaded rows.
 * @param from - The `updatedAt>=` bound.
 * @returns Their rows.
 */
const ownedMatching = (rows: readonly LoadedRow[], from: bigint) =>
  rows
    .filter(
      (row, k) =>
        row.owner === "alice" && k !== withdrawnAt && k !== supersededAt && row.updatedAt >= from,
    )
    .toSorted((a, b) => (a.createdAt < b.createdAt ? -1 : 1));

/**
 * The plan nodes an executed call ran that read a table whole or a CTE whole again for each key: a
 * sequential scan that ran, and a CTE scan run more than once that read more than one row each
 * time or whose rows a filter dropped. A node under a gate the call's clauses kept shut never runs
 * (loops 0) and reads nothing.
 *
 * @param nodes - The plan's nodes.
 * @returns The offending nodes.
 */
const wholeReadsOf = (nodes: readonly gRuntime.ExecutedPlan[]) =>
  nodes
    .filter(
      (node) =>
        node.actual.loops > 0 &&
        (node.node === "Seq Scan" ||
          (node.node === "CTE Scan" &&
            ((node.actual.loops > 1 && node.actual.rows > 1) ||
              node.actual.removed.byFilter > 0 ||
              node.actual.removed.byJoinFilter > 0))),
    )
    .map((node) => ({
      loops: node.actual.loops,
      node: node.node,
      on: node.on,
      removed: node.actual.removed,
      rows: node.actual.rows,
    }));

describe("a filter driven by its owner= clause", () => {
  it.live("lists and counts the owner's keys by one range of LiveOwner, never the kind", () =>
    Effect.gen(function* drivers() {
      const { rows, scan } = yield* ownerStore;
      yield* Effect.provide(
        Effect.gen(function* read() {
          const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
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
          const wholeReads = wholeReadsOf(nodes);
          yield* Console.log(JSON.stringify({ wholeReads }));
          assert.isTrue(
            nodes.some((node) => node.on.kind === "index" && node.on.relation === "LiveOwner"),
            "the page is driven by an index of LiveOwner, at the owner's digest",
          );
          assert.deepStrictEqual(
            wholeReads,
            [],
            "no table scanned, and no CTE read whole again for each key (CTE-DISTINCT-CORR)",
          );
          const sorts = nodes
            .filter((node) => node.node === "Sort" && node.actual.loops === 1)
            .map((node) => ({ loops: node.actual.loops, on: node.on, rows: node.actual.rows }));
          yield* Console.log(JSON.stringify({ sorts }));
          assert.deepStrictEqual(
            sorts,
            [],
            "the page reads LiveOwner's range in its own order: no sort runs over its rows (a sort a key probe runs, of at most its one row, is the probe's)",
          );
        }),
        scan,
        { local: true },
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});

/**
 * Hold one call of `filterOwnerCreatedAtAsc` beside `owner=` and `updatedAt>=` and a clause of
 * another family to the loaded rows the clause keeps, its count to theirs, and its executed plan
 * to a probe a key its arm runs, no table read whole and no CTE read whole again a key.
 *
 * @param family - The clause's family.
 * @param expected - The keys the loaded rows keep, oldest created first.
 * @param listed - The keys the page lists.
 * @param found - The keys the count counts.
 * @param plan - The page's executed plan.
 * @returns The checks, run.
 */
const checkedOwnerCase = (
  family: string,
  expected: readonly string[],
  listed: readonly string[],
  found: bigint,
  plan: gRuntime.ExecutedPlan,
) =>
  Effect.gen(function* checkOwnerCase() {
    assert.deepStrictEqual(
      listed,
      expected,
      `owner= and ${family}: the keys the loaded rows keep, oldest created first`,
    );
    assert.strictEqual(found, BigInt(expected.length), `owner= and ${family}: the count`);
    const wholeReads = wholeReadsOf(nodesOf(plan));
    yield* Console.log(JSON.stringify({ family, wholeReads }));
    assert.deepStrictEqual(
      wholeReads,
      [],
      `owner= and ${family}: its arm runs a probe a key, no table scanned, no CTE read whole again`,
    );
  });

/**
 * A whole page of the owner's keys.
 */
const wholePage = { anchor: { kind: "start" }, size: itemCount } as const;

describe("an owner= filter with a clause of another family", () => {
  it.live("metadata: keeps no key, the loaded items holding no metadata", () =>
    Effect.gen(function* metadataCase() {
      const { rows, scan } = yield* ownerStore;
      yield* Effect.provide(
        Effect.gen(function* read() {
          const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
          const params = {
            kind: "item",
            metaAll: [{ depth: 1n, op: "eq", path: "level", value: "x" }],
            owner: "alice",
            timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }],
          } as const;
          const page = yield* db.workload.filterOwnerCreatedAtAsc.once({
            facts: {},
            params,
            window: wholePage,
          });
          const [counted] = [
            ...(yield* db.workload.filterOwnerCountOf.once({ facts: {}, params })),
          ];
          const executed = yield* db.workload.filterOwnerCreatedAtAsc.explainAnalyze({
            facts: {},
            params,
            window: wholePage,
          });
          yield* checkedOwnerCase(
            "metadata",
            [],
            [...page].map((row) => row.identifier),
            counted?.found ?? 0n,
            executed.plan,
          );
          assert.isAbove(ownedMatching(rows, since).length, 0, "the owner has keys the arm tests");
        }),
        scan,
        { local: true },
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live.fails(
    "type: keeps every choice item, its arm a probe a key (red: VersionItemType is read whole a key, a sequential scan under the generic plan; grizzle NO-ADVICE-LAW-2's filter rule)",
    () =>
      Effect.gen(function* typeCase() {
        const { rows, scan } = yield* ownerStore;
        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const params = {
              kind: "item",
              owner: "alice",
              textAll: [{ field: "type", op: "eq", value: "choice" }],
              timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }],
            } as const;
            const page = yield* db.workload.filterOwnerCreatedAtAsc.once({
              facts: {},
              params,
              window: wholePage,
            });
            const [counted] = [
              ...(yield* db.workload.filterOwnerCountOf.once({ facts: {}, params })),
            ];
            const executed = yield* db.workload.filterOwnerCreatedAtAsc.explainAnalyze({
              facts: {},
              params,
              window: wholePage,
            });
            yield* checkedOwnerCase(
              "type",
              ownedMatching(rows, since).map((row) => row.identifier),
              [...page].map((row) => row.identifier),
              counted?.found ?? 0n,
              executed.plan,
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live.fails(
    "count: keeps no key, an item counting no items as a test does, its arm a probe a key (red: VersionItemCount is read by a sequential scan a key under the generic plan; grizzle NO-ADVICE-LAW-2's filter rule)",
    () =>
      Effect.gen(function* countCase() {
        const { scan } = yield* ownerStore;
        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const params = {
              countAll: [{ op: "ge", value: 0n }],
              kind: "item",
              owner: "alice",
              timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }],
            } as const;
            const page = yield* db.workload.filterOwnerCreatedAtAsc.once({
              facts: {},
              params,
              window: wholePage,
            });
            const [counted] = [
              ...(yield* db.workload.filterOwnerCountOf.once({ facts: {}, params })),
            ];
            const executed = yield* db.workload.filterOwnerCreatedAtAsc.explainAnalyze({
              facts: {},
              params,
              window: wholePage,
            });
            yield* checkedOwnerCase(
              "count",
              [],
              [...page].map((row) => row.identifier),
              counted?.found ?? 0n,
              executed.plan,
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live(
    "title: keeps the keys titled at or after the bound, each item titled its identifier",
    () =>
      Effect.gen(function* titleCase() {
        const { rows, scan } = yield* ownerStore;
        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const bound = rows[titleAt]?.identifier ?? "";
            const params = {
              kind: "item",
              owner: "alice",
              textAll: [
                { field: "title", op: "ge", value: titleOrderOf(new TextEncoder().encode(bound)) },
              ],
              timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }],
            } as const;
            const page = yield* db.workload.filterOwnerCreatedAtAsc.once({
              facts: {},
              params,
              window: wholePage,
            });
            const [counted] = [
              ...(yield* db.workload.filterOwnerCountOf.once({ facts: {}, params })),
            ];
            const executed = yield* db.workload.filterOwnerCreatedAtAsc.explainAnalyze({
              facts: {},
              params,
              window: wholePage,
            });
            yield* checkedOwnerCase(
              "title",
              ownedMatching(rows, since)
                .filter((row) => row.identifier >= bound)
                .map((row) => row.identifier),
              [...page].map((row) => row.identifier),
              counted?.found ?? 0n,
              executed.plan,
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
