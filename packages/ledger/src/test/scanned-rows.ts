/**
 * The counted work of one of the result suite's reads: PostgreSQL's own count, which no load
 * moves. The read's statement as its login's served file holds it (the planning budget's reading,
 * `@qti-pie/plan-budget/served.ts`), run under EXPLAIN ANALYZE as every grizzle session plans it,
 * generically (`plan_cache_mode` at `force_generic_plan`, each login role's fixed default), in a
 * read-only transaction rolled back; and of it the rows every scan of a relation reads, over all
 * its loops: those it returns and those its filter or its index's recheck drops, a keyed probe's
 * one row among them. Rows, not pages: a probe's pages grow with its index's depth, the bound's
 * own log factor, where its rows do not. And a write's whole transaction, its COMMIT's law checks
 * and stored upkeep among them, by PostgreSQL's cumulative counts of the tuples each scan of every
 * table read (`callTuplesOf`).
 *
 * The served statement under plain EXPLAIN ANALYZE stands in for grizzle's own
 * `db.workload.<read>.explainAnalyze`, whose decode refuses every plan that reads a stored derived
 * relation's table ("statement 0 answered rows grizzle cannot read"). When grizzle decodes those
 * plans, the count reads its ExecutedPlan and this module goes.
 *
 * @module
 */
import path from "node:path";
import { assert } from "@effect/vitest";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { actionsOf } from "@qti-pie/plan-budget/served.ts";
import { ConfigProvider, Effect, Option, Schema } from "effect";
import type { Client, QueryResultRow } from "pg";
import {
  resultDatabaseOf,
  resultMigrations,
  resultSettingsOf,
} from "#ledger/test/result-database.ts";
import { lease } from "#ledger/test/result-suite.ts";

/**
 * A node of PostgreSQL's EXPLAIN (ANALYZE, FORMAT JSON), as far as the count reads it: the relation
 * a scan names, what it returned a loop and how many loops it ran, and its children.
 */
interface PlanNode {
  readonly "Relation Name"?: string;
  readonly "Actual Rows": number;
  readonly "Actual Loops": number;
  readonly "Rows Removed by Filter"?: number;
  readonly "Rows Removed by Index Recheck"?: number;
  readonly Plans?: readonly PlanNode[];
}

/**
 * The schema of a {@link PlanNode}.
 */
const PlanNodeSchema: Schema.Codec<PlanNode> = Schema.Struct({
  "Actual Loops": Schema.Number,
  "Actual Rows": Schema.Number,
  Plans: Schema.optionalKey(
    Schema.Array(Schema.suspend((): Schema.Codec<PlanNode> => PlanNodeSchema)),
  ),
  "Relation Name": Schema.optionalKey(Schema.String),
  "Rows Removed by Filter": Schema.optionalKey(Schema.Number),
  "Rows Removed by Index Recheck": Schema.optionalKey(Schema.Number),
});

/**
 * EXPLAIN (ANALYZE, FORMAT JSON)'s one row: the plan of its one statement, outside data decoded
 * once here.
 */
const ExplainRow = Schema.Struct({
  "QUERY PLAN": Schema.Tuple([Schema.Struct({ Plan: PlanNodeSchema })]),
});

/**
 * The rows every scan of a relation under `node` read, over all its loops: the rows it returned
 * and the rows it read and dropped, by its filter (a join clause a parameterized loop applies to
 * its inner scan among them) or its index's recheck, each a row read however few it keeps.
 *
 * @param node - A plan's node.
 * @returns The rows its scans and its descendants' read.
 */
const scannedRows = (node: PlanNode): number =>
  (node["Relation Name"] === undefined
    ? 0
    : (node["Actual Rows"] +
        (node["Rows Removed by Filter"] ?? 0) +
        (node["Rows Removed by Index Recheck"] ?? 0)) *
      node["Actual Loops"]) +
  (node.Plans ?? []).reduce((sum, child) => sum + scannedRows(child), 0);

/**
 * A read as the result suite's served file holds it: its one statement, and the plan advice grizzle
 * serves it under.
 *
 * @param read - The read's name in the suite's workload.
 * @returns Its text and its advice.
 */
const servedRead = (read: string): { readonly sql: string; readonly advice: string } => {
  const action = actionsOf(path.join(resultMigrations, "qti"), "result_suite", [], new Map()).find(
    ({ action: name }) => name.endsWith(`.${read}`),
  );
  const [step, ...more] = action?.steps ?? [];

  assert.isTrue(step?.kind === "plan" && more.length === 0, `${read} is one planned statement`);
  const advice = action?.advice;

  assert.isDefined(advice, `${read} is served under its own advice`);

  return { advice, sql: step?.sql ?? "" };
};

/**
 * The rows a read of one parameter, the child, scans for `child`, on a test file's copy of the
 * result database, as a grizzle session plans it: in a transaction whose plan advice is the read's
 * own, set local to it as grizzle's read frame sets it (`set_config('pg_plan_advice.advice',
 * advice, true)` in its prologue), in a session that loaded pg_plan_advice, as grizzle's guard
 * refuses any other.
 *
 * @param file - The test file's copy (`#ledger/test/result-suite.ts` suiteLayerOf).
 * @param read - The read's name in the suite's workload.
 * @param params - Its parameters' values in its statement's order.
 * @returns The rows its scans returned.
 */
export const scannedRowsOf = (file: string, read: string, params: readonly string[]) =>
  Effect.acquireUseRelease(
    migrationClientOf(`${resultDatabaseOf(Option.getOrThrow(lease))}_${file}`).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, Option.getOrThrow(lease))),
        ),
      ),
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.promise(async () => {
        const served = servedRead(read);

        await client.query("BEGIN READ ONLY");
        await client.query("SET LOCAL plan_cache_mode = force_generic_plan");
        const advised = await client.query<QueryResultRow>(
          "SELECT EXISTS (SELECT FROM pg_get_loaded_modules() WHERE module_name = 'pg_plan_advice') AS loaded, set_config('pg_plan_advice.advice', $1, true) AS advice",
          [served.advice],
        );
        assert.deepStrictEqual(
          advised.rows,
          [{ advice: served.advice, loaded: true }],
          `${read} is planned under its advice`,
        );
        await client.query(`PREPARE scanned_rows AS ${served.sql}`);
        const explained = await client.query<QueryResultRow>(
          `EXPLAIN (ANALYZE, FORMAT JSON) EXECUTE scanned_rows(${params.map((param) => client.escapeLiteral(param)).join(", ")})`,
        );
        await client.query("ROLLBACK");

        return explained.rows;
      }).pipe(
        Effect.flatMap(Schema.decodeUnknownEffect(Schema.Tuple([ExplainRow]))),
        Effect.map(([row]) => scannedRows(row["QUERY PLAN"][0].Plan)),
      ),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * The tuples every scan of every table of a test file's copy of the result database has read, by
 * PostgreSQL's cumulative statistics: `seq_tup_read`, each row a sequential scan read, and
 * `idx_tup_fetch`, each heap row an index scan fetched, filtered or not (`pg_stat_user_tables`),
 * and `idx_tup_read`, each entry an index scan read, an index-only scan's among them
 * (`pg_stat_user_indexes`). Every table, the stored derived relations' and the learner's among
 * them, so no read a call's COMMIT makes is left out.
 *
 * @param client - A migration client of the copy.
 * @returns The count.
 */
const tuplesOf = async (client: Client) => {
  await client.query("SELECT pg_stat_clear_snapshot()");
  const { rows } = await client.query<QueryResultRow>(
    `SELECT (
       (SELECT coalesce(sum(seq_tup_read + coalesce(idx_tup_fetch, 0)), 0) FROM pg_stat_user_tables)
       + (SELECT coalesce(sum(idx_tup_read), 0) FROM pg_stat_user_indexes)
     )::text AS tuples`,
  );

  return BigInt(String(rows[0]?.["tuples"] ?? "0"));
};

/**
 * The backends of the copy other than the client's own that can add to the counts
 * {@link tuplesOf} sums, each by its pid and its type (`pg_stat_activity`): client backends and
 * their parallel workers. Those counts are a relation's `tuples_returned` and `tuples_fetched`,
 * which only a scan's executor-side reads bump (PostgreSQL 19, `src/include/pgstat.h:723-742`):
 * a heap scan's next tuple (`src/backend/access/heap/heapam.c:1471, 1499, 1647`), a sample's and
 * a bitmap's (`heapam_handler.c:2121, 2300`) and an index scan's tuple and heap fetch
 * (`src/backend/access/index/indexam.c:632, 667, 758`). An autovacuum worker reaches none of
 * them on a user table: its ANALYZE samples through `table_scan_analyze_next_tuple`
 * (`src/backend/commands/analyze.c:1343`; `heapam_scan_analyze_next_tuple`,
 * `heapam_handler.c:990`, counts nothing), and its VACUUM reads the heap and each index by its
 * read stream and bulk-delete callbacks (`src/backend/access/heap/vacuumlazy.c`,
 * `src/backend/access/nbtree/nbtree.c`, neither calling a `pgstat_count_*` scan counter), its
 * `heap_getnext` scans in `src/backend/commands/vacuum.c:1050, 1898` being of `pg_class` and
 * `pg_database`, catalogs `pg_stat_user_tables` leaves out. So an autovacuum worker may run on the
 * copy mid-measurement and add nothing to the count.
 *
 * @param client - A migration client of the copy.
 * @returns Them.
 */
const backendsOf = async (client: Client) => {
  const { rows } = await client.query<QueryResultRow>(
    `SELECT pid::text || ' ' || backend_type AS backend FROM pg_stat_activity
      WHERE datname = current_database() AND pid <> pg_backend_pid()
        AND backend_type IN ('client backend', 'parallel worker')`,
  );

  return rows.map((row) => String(row["backend"]));
};

/**
 * Asserts that no other session of the copy can add to the counts: the measurer is its one client
 * backend, with no parallel worker beside it, so no other session holds statistics it has not yet
 * reported, which would land inside a measurement whenever its idle flush fires.
 *
 * @param client - A migration client of the copy.
 * @param when - Which side of the call.
 */
const aloneOn = async (client: Client, when: string) => {
  assert.deepStrictEqual(
    await backendsOf(client),
    [],
    `${when} the measured call, the measurer is the copy's one client backend`,
  );
};

/**
 * The tuples one call reads, of every table, its COMMIT's law checks and stored upkeep among them,
 * exactly, by construction: no other session that can add to the counts is on the copy before
 * the call or after it, which the measurer asserts (`aloneOn`), so every count between its two
 * reads is the call's; and `call` runs on a session of its own (`#ledger/test/result-clock.ts`
 * onOwnSession, `#ledger/test/result-suite.ts` onSuiteSession), whose pool's release waits for
 * its backend to exit, and a backend's exit reports every statistic its transactions kept
 * (`pgstat_shutdown_hook`, a forced flush, a before_shmem_exit callback, run before the
 * on_shmem_exit one that takes it out of `pg_stat_activity`). Every earlier call of the file's
 * copy (`clock_budget`) ran on such a session too, so nothing of it is pending.
 *
 * A comparison of two such counts is stable however statistics move between them, an
 * autovacuum's ANALYZE among them: every statement grizzle emits, a law's probe and a stored
 * relation's upkeep among them, runs under the plan its proof fixed, carried as plan advice that
 * PostgreSQL 19's `pg_plan_advice` enforces and every grizzle transaction checks is loaded
 * (grizzle `docs/operations.md:21-23`, `docs/schema.md:688-689`); and the one check of
 * PostgreSQL's own a write here runs, a foreign key's at a source row's insert, is its direct
 * probe of the referenced key's index, which no planner chooses (grizzle
 * `laws/model/plan.ts:944-952`, `ri_FastPathCheck`): a containment of field terms into a
 * relation a write changes is held by grizzle's own row triggers instead, each probe advised
 * (`plan.ts:1056-1062`), so no RESTRICT query PostgreSQL plans itself runs.
 *
 * @param file - The test file's copy (`#ledger/test/result-suite.ts` suiteLayerOf).
 * @param call - The call measured, on a session of its own.
 * @returns The tuples it read.
 */
export const callTuplesOf = <A, E, R>(file: string, call: Effect.Effect<A, E, R>) =>
  Effect.acquireUseRelease(
    migrationClientOf(`${resultDatabaseOf(Option.getOrThrow(lease))}_${file}`).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, Option.getOrThrow(lease))),
        ),
      ),
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) =>
      Effect.gen(function* measured() {
        yield* Effect.promise(() => aloneOn(client, "before"));
        const before = yield* Effect.promise(() => tuplesOf(client));
        yield* call;
        yield* Effect.promise(() => aloneOn(client, "after"));

        return (yield* Effect.promise(() => tuplesOf(client))) - before;
      }),
    (client) => Effect.promise(() => client.end()),
  );
