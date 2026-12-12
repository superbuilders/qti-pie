/**
 * The lists of one index range a page (`facetMembers` of `#timeback/facet-lists.ts`, lane
 * TIMEBACK-PERF, L1b) over a kind of many live keys of which few match: a facet value's list and a
 * range on the list's own sort field list exactly the live keys an oracle computed from the loaded
 * rows finds, in the sort's order, and each window reads one range: every table it reads, at most
 * one descent of its index and one probe a row it keeps (a window of `size` rows: at most `size +
 * 1` descents and twice as many rows, the range's entries, the one past the window its stop, and a
 * probe's each), and no sequential scan. A filter of more than one clause (`#timeback/filters.ts`)
 * reads every live key of its kind once and probes it once a clause it is sent, whatever else the
 * program could read: each of its rules reads nothing unless the call sends a clause of its field
 * (an uncorrelated `EXISTS`, PostgreSQL's one-time filter). So each table an `AND` page, an `OR`
 * page and an `AND` count read is held to `live + size + 1 + clauses · live` descents and twice
 * that in rows (an entry and a heap fetch each), and no scan; a rule that reads a key for a field
 * the call did not send, or twice for one clause, fails. Measured at 300 live items, a page of 4
 * and two clauses: the `AND` page `LiveEntry` 602 descents and 1,500 rows (7,506 and 7,805 before
 * the rules were gated and each failure read its key once), `version_item_type` 300; its count
 * `LiveEntry` 302 descents; the `OR` page, which stops at its window, 10; a facet window 5 descents
 * and 8 rows of `LiveFacet`; a `createdAt` range window 4 descents and 6 rows of `LiveEntry`. A
 * kind's unfiltered count (`liveCountOf`) is one range of its live keys, as TimeBack's was, until
 * grizzle's native striped count (row 75) keeps it in O(1): held to one descent and a row each of
 * the kind's live keys (and the one past them), no scan; measured at 300 live items, `LiveEntry`
 * 1 descent and 600 rows (each key's entry and its heap fetch). Every production store is analysed,
 * where the generic plan's estimate of `kind = $1` (PostgreSQL's `var_eq_non_const` in
 * `selfuncs.c`) comes from statistics alone and, unfenced, scans every kind's rows; grizzle
 * NO-ADVICE-LAW-2's kind-count fence plans the count as the kind's index range in every statistics
 * state. So the count is held, over a store of {@link testCount} tests beside the items (kinds in
 * skew, `kind = $1` never all of LiveEntry), analysed with no page all-visible and again vacuumed,
 * to one Index (Only) Scan of a LiveEntry index `kind` leads, one search returning exactly the
 * kind's live keys as the loader recorded loading them, and no sequential scan.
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
import { Console, Effect, Layer } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, loadTestInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The live items the store holds, how many of them are of the matching type, and a page's size.
 */
const itemCount = 300;
const matchingEvery = 60;
const pageSize = 4;

/**
 * The live tests loaded beside the items for the kind's count, so the store's kinds are in skew
 * and `kind = $1` selects one of several values, never all of LiveEntry.
 */
const testCount = 12;

/**
 * The all-visible pages PostgreSQL's statistics count of LiveEntry's table, the one its kind-led
 * indexes are on: 0 until a VACUUM sets its visibility map.
 */
const liveEntryVisibility = `SELECT DISTINCT t.relallvisible FROM pg_index i JOIN pg_class x ON x.oid = i.indexrelid JOIN pg_class t ON t.oid = i.indrelid WHERE starts_with(x.relname, '__live_entry_ix_kind_')`;

/**
 * The step of the loaded items' `updatedAt` through the kind (coprime to {@link itemCount}, so
 * every item has its own): item k's is `k · updatedStride mod itemCount` milliseconds past the
 * epoch, so a window of `updatedAt` holds keys spread through the identifier order.
 */
const updatedStride = 37;

/**
 * The exporter's window, in milliseconds from the epoch: m of the kind's n live keys, about every
 * n/m-th in identifier order.
 */
const updatedWindow = 60;

/**
 * A plan node and its children, as EXPLAIN reports them.
 */
interface PlanNode {
  readonly children: readonly PlanNode[];
  readonly node: string;
  readonly on: { readonly kind: string; readonly index?: { readonly name: string } };
}

/**
 * A plan's spine, each node and the first of its children down to a leaf: its node type and the
 * index it reads, where it reads one.
 *
 * @param plan - The plan.
 * @returns The spine, root first.
 */
const spineOf = (plan: PlanNode): readonly string[] => {
  const [first] = plan.children;
  const here = plan.on.index === undefined ? plan.node : `${plan.node} ${plan.on.index.name}`;

  return first === undefined ? [here] : [here, ...spineOf(first)];
};

/**
 * The exporter's walk as grizzle's PAGED-WALK lowers it: the fenced (`OFFSET 0`) inner query walks
 * LiveEntry's `(kind, identifier, at)` index from the page's anchor in identifier order, the outer
 * filters the `updatedAt` window and takes the page, so no window is ranged and sorted. Its plan is
 * held after `ANALYZE`. Four states PostgreSQL may still sort in, a cost and not a fault, the rows
 * unchanged (grizzle's stated exceptions): a table never analysed below about 300k rows, skewed
 * prefix statistics, `pg_class` counting 0 rows, and `effective_cache_size` below the table.
 */
const walkSpine = [
  "Limit",
  "Subquery Scan",
  "Index Scan __live_entry_ix_kind_identifier_at_g4rkv4jflj",
] as const;

/**
 * Every node of a plan, its own type first.
 *
 * @param plan - The plan.
 * @returns Its nodes' types.
 */
const nodesOf = (plan: PlanNode): readonly string[] => [
  plan.node,
  ...plan.children.flatMap((child) => nodesOf(child)),
];

/**
 * A node of a plan EXPLAIN ANALYZE ran: what it reads, the rows it returned and the index searches
 * it began.
 */
interface ExecutedNode {
  readonly actual: { readonly rows: number; readonly searches: number };
  readonly children: readonly ExecutedNode[];
  readonly node: string;
  readonly on:
    | { readonly kind: "none" }
    | { readonly kind: "relation"; readonly relation: string }
    | {
        readonly index: { readonly name: string };
        readonly kind: "index";
        readonly relation: string;
      }
    | { readonly kind: "function" };
}

/**
 * The nodes of a plan that read a relation, an index or a function, root first.
 *
 * @param plan - The executed plan.
 * @returns Each node that reads.
 */
const leavesOf = (plan: ExecutedNode): readonly ExecutedNode[] => [
  ...(plan.on.kind === "none" ? [] : [plan]),
  ...plan.children.flatMap((child) => leavesOf(child)),
];

/**
 * The first microsecond of the loaded times.
 */
const epoch = 1_700_000_000_000_000n;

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
 * A narrow exporter window: two of the kind's live keys, both in one day, so the day-stream
 * merge's term is one stream (d = 1).
 */
const narrowWindow = { before: epoch + 2000n, from: epoch, kind: "item" } as const;

/**
 * A file database of {@link itemCount} live items, loaded and analysed: each row's identifier
 * (`<run>-NNN`, in identifier order), type, and times, its `updatedAt` stepped by
 * {@link updatedStride}; and the reader's layer over it.
 */
const loadedStore = Effect.gen(function* loadedStore() {
  const { connection } = yield* fileConnections("facets");
  const run = `g${randomBytes(4).toString("hex")}`;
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
  const rows = Array.from({ length: itemCount }, (_, k) => ({
    createdAt: epoch + BigInt(k) * 1000n,
    identifier: `${run}-${String(k).padStart(3, "0")}`,
    type: k % matchingEvery === 0 ? "text-entry" : "choice",
    updatedAt: epoch + BigInt((k * updatedStride) % itemCount) * 1000n,
  }));
  const items = rows.map((row) => {
    const item = rekeyed(template, row.identifier);

    return {
      ...item,
      timeback: {
        ...item.timeback,
        VersionItemType: item.timeback.VersionItemType.map((one) => ({
          ...one,
          itemType: row.type,
        })),
      },
    };
  });
  const input = loadInputOf(items);

  yield* Effect.provide(
    Effect.gen(function* fill() {
      const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
      const outcome = yield* db.workload.loadItemPublished.once({
        ...input,
        facts: {
          insert: {
            ...input.facts.insert,
            DocumentChange: input.facts.insert.DocumentChange.map((change, k) => ({
              ...change,
              createdAt: documentTime(rows[k]?.createdAt ?? epoch),
              updatedAt: documentTime(rows[k]?.updatedAt ?? epoch),
            })),
          },
        },
      });
      assert.strictEqual(outcome._tag, "accepted", "the items are loaded");
    }),
    loader,
    { local: true },
  );

  const maintained = (statement: string) =>
    Effect.acquireUseRelease(
      Effect.flatMap(migrationClientOf(connection.database), (client) =>
        Effect.as(
          Effect.tryPromise(() => client.connect()),
          client,
        ),
      ),
      (client) => Effect.tryPromise(() => client.query<Record<string, unknown>>(statement)),
      (client) => Effect.promise(() => client.end()),
    );

  return { analyzed: maintained("ANALYZE"), loader, maintained, reader, rows, run, scan };
});

describe("a list of one index range a page", () => {
  it.live(
    "lists a facet value's keys and a range of its sort field by one range, and a filter by one pass a rule",
    () =>
      Effect.gen(function* facets() {
        const { reader, rows, run, scan } = yield* loadedStore;

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const params = { facet: "type", kind: "item", value: "text-entry" } as const;
            const window = { anchor: { kind: "start" }, size: pageSize } as const;
            const matching = rows
              .filter((row) => row.type === "text-entry")
              .map((row) => row.identifier);

            const faceted = yield* db.workload.facetCreatedAtAsc.once({
              facts: {},
              params,
              window,
            });
            assert.deepStrictEqual(
              [...faceted].map((row) => row.identifier),
              matching.slice(0, pageSize),
              "a facet value's first page, oldest first",
            );
            const [facetCount] = [
              ...(yield* scanDb.workload.facetCountOf.once({ facts: {}, params })),
            ];
            assert.strictEqual(facetCount?.found, BigInt(matching.length), "the facet's count");

            const from = 100;
            const before = 103;
            const range = {
              before: epoch + BigInt(before) * 1000n,
              from: epoch + BigInt(from) * 1000n,
              kind: "item",
            } as const;
            const ranged = yield* db.workload.rangeCreatedAtAsc.once({
              facts: {},
              params: range,
              window: { anchor: { kind: "start" }, size: pageSize },
            });
            assert.deepStrictEqual(
              [...ranged].map((row) => row.identifier),
              rows.slice(from, before).map((row) => row.identifier),
              "a range on createdAt, in createdAt's order",
            );

            const windowReads = [
              ...readsOf(
                yield* db.workload.facetCreatedAtAsc.measure({ facts: {}, params, window }),
              ),
              ...readsOf(yield* db.workload.facetTitleAsc.measure({ facts: {}, params, window })),
              ...readsOf(
                yield* db.workload.rangeCreatedAtAsc.measure({ facts: {}, params: range, window }),
              ),
            ];
            assert.isAbove(windowReads.length, 0, "the windows read a table");
            assert.deepStrictEqual(
              windowReads.filter(
                (one) =>
                  one.scans > 0 || one.descents > pageSize + 1 || one.rows > 2 * (pageSize + 1),
              ),
              [],
              "a window reads one range: a descent and a probe a row, no scan",
            );

            const [live] = [
              ...(yield* scanDb.workload.liveCountOf.once({ facts: {}, params: { kind: "item" } })),
            ];
            assert.strictEqual(live?.live, BigInt(itemCount), "the kind's live count");
            const countReads = readsOf(
              yield* scanDb.workload.liveCountOf.measure({ facts: {}, params: { kind: "item" } }),
            );
            yield* Console.log(JSON.stringify({ countReads }));
            assert.isAbove(countReads.length, 0, "the count reads a table");
            assert.deepStrictEqual(
              countReads.filter(
                (one) => one.scans > 0 || one.descents > 1 || one.rows > 2 * itemCount + 1,
              ),
              [],
              "a kind's live count is one range of its live keys: one descent, a row each, no scan",
            );

            const filterParams = {
              kind: "item",
              textAll: [
                { field: "type", op: "eq", value: "text-entry" },
                { field: "identifier", op: "ge", value: `${run}-100` },
              ],
            } as const;
            const filtered = [
              ...(yield* scanDb.workload.filterIdentifierAsc.once({
                facts: {},
                params: filterParams,
                window,
              })),
            ];
            assert.deepStrictEqual(
              filtered.map((row) => row.identifier),
              matching.filter((identifier) => identifier >= `${run}-100`).slice(0, pageSize),
              "a filter of two clauses, by identifier",
            );
            const orParams = {
              kind: "item",
              textAny: [
                { field: "type", op: "eq", value: "text-entry" },
                { field: "identifier", op: "lt", value: `${run}-010` },
              ],
            } as const;
            const ored = [
              ...(yield* scanDb.workload.filterIdentifierAsc.once({
                facts: {},
                params: orParams,
                window,
              })),
            ];
            assert.deepStrictEqual(
              ored.map((row) => row.identifier),
              rows
                .filter((row) => row.type === "text-entry" || row.identifier < `${run}-010`)
                .map((row) => row.identifier)
                .slice(0, pageSize),
              "a filter of two alternatives, by identifier",
            );
            const [filterCount] = [
              ...(yield* scanDb.workload.filterCountOf.once({ facts: {}, params: filterParams })),
            ];
            assert.strictEqual(
              filterCount?.found,
              BigInt(matching.filter((identifier) => identifier >= `${run}-100`).length),
              "a filter's count",
            );

            const clauses = filterParams.textAll.length;
            const bound = itemCount + pageSize + 1 + clauses * itemCount;
            const scans = {
              and: readsOf(
                yield* scanDb.workload.filterIdentifierAsc.measure({
                  facts: {},
                  params: filterParams,
                  window,
                }),
              ),
              count: readsOf(
                yield* scanDb.workload.filterCountOf.measure({ facts: {}, params: filterParams }),
              ),
              or: readsOf(
                yield* scanDb.workload.filterIdentifierAsc.measure({
                  facts: {},
                  params: orParams,
                  window,
                }),
              ),
            };
            yield* Console.log(JSON.stringify(scans));
            for (const [junction, reads] of Object.entries(scans)) {
              assert.deepStrictEqual(
                reads.filter(
                  (one) => one.scans > 0 || one.descents > bound || one.rows > 2 * bound,
                ),
                [],
                `${junction}: a filter reads each live key of the kind once and probes it once a clause`,
              );
            }
          }),
          Layer.merge(reader, scan),
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live(
    "walks the exporter's updatedAt window in identifier order from the page's anchor (grizzle's PAGED-WALK fence): rows the oracle's, wide and narrow; analysed, a limit over the window's filter over one index walk, no sort; one descent and at most k·n/m + k entries a page",
    () =>
      Effect.gen(function* exporterWalk() {
        const { analyzed, rows, scan } = yield* loadedStore;

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const window = { anchor: { kind: "start" }, size: pageSize } as const;

            const walked = {
              before: epoch + BigInt(updatedWindow) * 1000n,
              from: epoch,
              kind: "item",
            } as const;
            const walkedPage = yield* db.workload.updatedWindowIdentifierAsc.once({
              facts: {},
              params: walked,
              window,
            });
            assert.deepStrictEqual(
              [...walkedPage].map((row) => row.identifier),
              rows
                .filter((row) => row.updatedAt < walked.before)
                .map((row) => row.identifier)
                .slice(0, pageSize),
              "the exporter's page: the updatedAt window's live keys in identifier order",
            );
            const narrowPage = yield* db.workload.updatedWindowIdentifierAsc.once({
              facts: {},
              params: narrowWindow,
              window,
            });
            assert.deepStrictEqual(
              [...narrowPage].map((row) => row.identifier),
              rows
                .filter(
                  (row) =>
                    row.updatedAt >= narrowWindow.from && row.updatedAt < narrowWindow.before,
                )
                .map((row) => row.identifier)
                .slice(0, pageSize),
              "a narrow window's page: its live keys in identifier order",
            );
            yield* analyzed;
            const plan = yield* db.workload.updatedWindowIdentifierAsc.explainAnalyze({
              facts: {},
              params: walked,
              window,
            });
            assert.deepStrictEqual(
              spineOf(plan.plan).slice(0, walkSpine.length),
              [...walkSpine],
              "the exporter's page, analysed: a limit over the window's filter over the identifier index's walk",
            );
            assert.deepStrictEqual(
              nodesOf(plan.plan).filter((node) => node.includes("Sort")),
              [],
              "the exporter's page sorts nothing: no window is ranged and sorted",
            );
            const walk = yield* db.workload.updatedWindowIdentifierAsc.measure({
              facts: {},
              params: walked,
              window,
            });
            const entryBound = pageSize * Math.ceil(itemCount / updatedWindow) + pageSize;
            yield* Console.log(JSON.stringify({ entryBound, walk: readsOf(walk) }));
            assert.deepStrictEqual(
              walk.tables
                .map((table) => ({
                  descents: table.indexes.reduce((sum, index) => sum + index.searches, 0),
                  entries: table.indexes.reduce((sum, index) => sum + index.entries, 0),
                  scans: table.scans,
                  table: table.table,
                }))
                .filter((one) => one.scans > 0 || one.descents > 1 || one.entries > entryBound),
              [],
              "the exporter's page walks the identifier order from its anchor: one descent, at most k·n/m + k entries, no scan",
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live.fails(
    "walks at most k entries and 2 a day's stream a page of a narrow window, whatever the kind's size (known red: the fence walks about n entries a page of a narrow window until the bounded per-day merge on (kind, updated_day, identifier) lands after Sunday, QTI-service's ruling 2026-12-12)",
    () =>
      Effect.gen(function* narrowWalk() {
        const { analyzed, scan } = yield* loadedStore;
        const streams = 1;
        const entryBound = pageSize + 2 * streams;
        yield* analyzed;
        const walk = yield* Effect.provide(
          Effect.gen(function* measure() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});

            return yield* db.workload.updatedWindowIdentifierAsc.measure({
              facts: {},
              params: narrowWindow,
              window: { anchor: { kind: "start" }, size: pageSize },
            });
          }),
          scan,
          { local: true },
        );
        yield* Console.log(JSON.stringify({ entryBound, narrowWalk: readsOf(walk) }));
        assert.deepStrictEqual(
          walk.tables
            .map((table) => ({
              entries: table.indexes.reduce((sum, index) => sum + index.entries, 0),
              table: table.table,
            }))
            .filter((one) => one.entries > entryBound),
          [],
          "a page of a narrow window walks k entries and 2 a day's stream, whatever the kind's size",
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live(
    "counts a kind's live keys by one range of LiveEntry's kind-led index in every statistics state, analysed with no page all-visible and vacuumed, over kinds in skew (grizzle NO-ADVICE-LAW-2's kind-count fence): no scan, one descent, a row each",
    () =>
      Effect.gen(function* analysedLiveCount() {
        const { loader, maintained, rows, run, scan } = yield* loadedStore;
        const tests = yield* Effect.forEach(
          Array.from({ length: testCount }, (_, k) => `${run}-t${String(k).padStart(2, "0")}`),
          (identifier) =>
            publishedOf(identifier, { itemRefs: [rows[0]?.identifier ?? ""], kind: "test" }),
        );
        yield* Effect.provide(
          Effect.gen(function* fillTests() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            for (const test of tests) {
              const outcome = yield* db.workload.loadTestPublished.once(loadTestInputOf(test));
              assert.strictEqual(outcome._tag, "accepted", `${test.identifier}: loaded`);
            }
          }),
          loader,
          { local: true },
        );
        const loaded = [
          ["item", rows.length],
          ["test", tests.length],
        ] as const;

        const countsIn = (state: string) =>
          Effect.provide(
            Effect.gen(function* measure() {
              const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
              for (const [kind, keys] of loaded) {
                const params = { kind } as const;
                const [counted] = [...(yield* db.workload.liveCountOf.once({ facts: {}, params }))];
                assert.strictEqual(counted?.live, BigInt(keys), `${state}: ${kind}'s live count`);
                const plan = yield* db.workload.liveCountOf.explainAnalyze({ facts: {}, params });
                const reads = readsOf(
                  yield* db.workload.liveCountOf.measure({ facts: {}, params }),
                );
                const leaves = leavesOf(plan.plan);
                yield* Console.log(JSON.stringify({ kind, leaves, reads, state }));
                assert.deepStrictEqual(
                  leaves.map((leaf) => ({
                    kindLed:
                      leaf.on.kind === "index" &&
                      leaf.on.relation === "LiveEntry" &&
                      leaf.on.index.name.startsWith("__live_entry_ix_kind_"),
                    node: leaf.node.replace("Index Only Scan", "Index Scan"),
                    rows: leaf.actual.rows,
                    searches: leaf.actual.searches,
                  })),
                  [{ kindLed: true, node: "Index Scan", rows: keys, searches: 1 }],
                  `${state}: ${kind}'s count reads one range of LiveEntry's kind-led index, its live keys, no scan`,
                );
                assert.deepStrictEqual(
                  reads.filter(
                    (one) => one.scans > 0 || one.descents > 1 || one.rows > 2 * keys + 1,
                  ),
                  [],
                  `${state}: ${kind}'s count is one descent and a row each of its live keys, no scan`,
                );
              }
            }),
            scan,
            { local: true },
          );

        yield* maintained("ANALYZE");
        assert.deepStrictEqual(
          (yield* maintained(liveEntryVisibility)).rows,
          [{ relallvisible: 0 }],
          "analysed with no vacuum: no page of LiveEntry is all-visible",
        );
        yield* countsIn("ANALYZE");
        yield* maintained("VACUUM ANALYZE");
        const [vacuumed] = (yield* maintained(liveEntryVisibility)).rows;
        assert.isAbove(
          Number(vacuumed?.["relallvisible"]),
          0,
          "vacuumed: LiveEntry's pages are all-visible",
        );
        yield* countsIn("VACUUM ANALYZE");
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
