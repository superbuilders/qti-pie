/**
 * The counted work of one of the result suite's reads: PostgreSQL's own count, which no load
 * moves. The read's statement as its login's served file holds it (the planning budget's reading,
 * `@qti-pie/plan-budget/served.ts`), run under EXPLAIN ANALYZE as every grizzle session plans it,
 * generically (`plan_cache_mode` at `force_generic_plan`, each login role's fixed default), in a
 * read-only transaction rolled back; and of it the rows every scan of a relation reads, over all
 * its loops: those it returns and those its filter or its index's recheck drops, a keyed probe's
 * one row among them. Rows, not pages: a probe's pages grow with its index's depth, the bound's
 * own log factor, where its rows do not. And a write's whole transaction, its COMMIT's law checks
 * and stored upkeep among them, by PostgreSQL's cumulative counts of the rows and index entries
 * each scan of every table read, of a copy vacuumed just before it, apart by what bounds them
 * (`callTuplesOf`, {@link Reads}). And, by the copy's catalog, each clock's guard with the heads it
 * reads and the advice it is installed under (`clockGuardsOf`), which fixes the guard's probe of
 * each head whatever the head's statistics.
 *
 * The served statement runs under plain EXPLAIN ANALYZE, not grizzle's own
 * `db.workload.<read>.explainAnalyze`, because the rows a scan drops are the count's and grizzle's
 * executed plan does not keep them: its ExecutedPlan holds each node's actual rows, loops, times
 * and buffers (grizzle `adapter/types/db.ts:317-326`, `adapter/explain/plan.ts:202-220`), never its
 * "Rows Removed by Filter" nor its "Rows Removed by Index Recheck", so a scan that reads many rows
 * and keeps one would count as one there.
 *
 * @module
 */
import path from "node:path";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert } from "@effect/vitest";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { actionsOf } from "@qti-pie/plan-budget/served.ts";
import { ConfigProvider, Effect, Schema } from "effect";
import type { Client, QueryResultRow } from "pg";
import {
  resultDatabaseOf,
  resultMigrations,
  resultSettingsOf,
} from "#ledger/test/result-database.ts";
import { runDatabase } from "#ledger/test/result-suite.ts";

/**
 * A node of PostgreSQL's EXPLAIN (ANALYZE, FORMAT JSON), as far as the count reads it: the relation
 * a scan names, what it returned a loop and how many loops it ran, and its children.
 */
export interface PlanNode {
  readonly "Node Type": string;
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
  "Node Type": Schema.String,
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
 * The rows a node reads itself, over all its loops: a scan of a relation's, the rows it returned
 * and the rows it read and dropped, by its filter (a join clause a parameterized loop applies to
 * its inner scan among them) or its index's recheck, each a row read however few it keeps; and a
 * bitmap index scan's, which names no relation, the entries it read into its bitmap, every one of
 * them, however few rows the bitmap's AND keeps for the heap scan above it.
 *
 * @param node - A plan's node.
 * @returns The rows it reads.
 */
const ownRows = (node: PlanNode): number => {
  if (node["Node Type"] === "Bitmap Index Scan") {
    return node["Actual Rows"] * node["Actual Loops"];
  }

  return node["Relation Name"] === undefined
    ? 0
    : (node["Actual Rows"] +
        (node["Rows Removed by Filter"] ?? 0) +
        (node["Rows Removed by Index Recheck"] ?? 0)) *
        node["Actual Loops"];
};

/**
 * The rows every scan under `node` read, over all its loops ({@link ownRows}).
 *
 * @param node - A plan's node.
 * @returns The rows its scans and its descendants' read.
 */
export const scannedRows = (node: PlanNode): number =>
  ownRows(node) + (node.Plans ?? []).reduce((sum, child) => sum + scannedRows(child), 0);

/**
 * A read as the result suite's served file holds it: its one statement, and the plan advice grizzle
 * serves it under.
 *
 * @param read - The read's name in the suite's workload.
 * @returns Its text and its advice.
 */
const servedRead = (read: string) =>
  Effect.map(
    actionsOf(path.join(resultMigrations, "qti"), "result_suite", [], new Map()),
    (actions): { readonly sql: string; readonly advice: string } => {
      const action = actions.find(({ action: name }) => name.endsWith(`.${read}`));
      const [step, ...more] = action?.steps ?? [];

      assert.isTrue(step?.kind === "plan" && more.length === 0, `${read} is one planned statement`);
      const advice = step?.kind === "plan" ? step.advice : undefined;

      assert.isDefined(advice, `${read} is served under its own advice`);

      return { advice, sql: step?.sql ?? "" };
    },
  );

/**
 * `use` with a migration client of a test file's copy of the result database, connected first and
 * ended once `use` is done, whatever its outcome.
 *
 * @param file - The test file's copy (`#ledger/test/result-suite.ts` suiteLayerOf).
 * @param use - What runs with the client.
 * @returns What `use` returns.
 */
const onCopyClient = <A, E, R>(file: string, use: (client: Client) => Effect.Effect<A, E, R>) =>
  Effect.acquireUseRelease(
    migrationClientOf(`${resultDatabaseOf(runDatabase)}_${file}`).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, runDatabase)),
        ),
      ),
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    use,
    (client) => Effect.promise(() => client.end()),
  );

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
  onCopyClient(file, (client) =>
    Effect.flatMap(servedRead(read), (served) =>
      Effect.promise(async () => {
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
      }),
    ).pipe(
      Effect.flatMap(Schema.decodeUnknownEffect(Schema.Tuple([ExplainRow]))),
      Effect.map(([row]) => scannedRows(row["QUERY PLAN"][0].Plan)),
    ),
  );

/**
 * The SQL condition that the table `relid` names is one of grizzle's own bookkeeping of a kind,
 * known by the comment its identity gives it (grizzle `core/identity.ts:1692, 1720, 2582`,
 * published as `COMMENT ON TABLE`).
 *
 * @param relid - The column naming the table's oid.
 * @param kind - The comment's first words as SQL text: `head table of` for a clock's head, `the
 *   rule judge''s log of` for the rule judge's log.
 * @returns The SQL condition.
 */
const commented = (relid: string, kind: string) =>
  `coalesce(obj_description(${relid}, 'pg_class') LIKE '${kind} %', false)`;

/**
 * The SQL condition that a clock's head is the table `relid` names.
 *
 * @param relid - The column naming the table's oid.
 * @returns The SQL condition.
 */
const head = (relid: string) => commented(relid, "head table of");

/**
 * The SQL condition that the rule judge's log is the table `relid` names.
 *
 * @param relid - The column naming the table's oid.
 * @returns The SQL condition.
 */
const judgeLog = (relid: string) => commented(relid, "the rule judge''s log of");

/**
 * The SQL condition that the table `relid` names is one of the rule judge's rows tables, one a
 * judged table, which holds that table's sides of each capture (grizzle `95ce51b1`).
 *
 * @param relid - The column naming the table's oid.
 * @returns The SQL condition.
 */
const judgeRows = (relid: string) => commented(relid, "the rule judge''s rows of");

/**
 * The SQL condition that the index `indexrelid` names is the windows' primary key,
 * `ledger.presence` at `(child, stage, n)`.
 *
 * @param indexrelid - The column naming the index's oid.
 * @returns The SQL condition.
 */
const windowsKey = (indexrelid: string) =>
  `${indexrelid} IN (SELECT indexrelid FROM pg_index WHERE indrelid = 'ledger.presence'::regclass AND indisprimary)`;

/**
 * A clock's guard as a copy's catalog holds it, with a clock's head it reads: the guard's
 * function, the plan advice it is installed under (its function's `pg_plan_advice.advice`
 * setting, empty where it sets none), the head's table and the head's indexes, each by its
 * schema-qualified name as plan advice names an index (`INDEX_SCAN(r4@r3 qti.…_pk_…)`), each part
 * quoted where an identifier needs it (`quote_ident`).
 */
const GuardRow = Schema.Struct({
  advice: Schema.String,
  clocked: Schema.String,
  guard: Schema.String,
  head: Schema.String,
  indexes: Schema.Array(Schema.String),
  kind: Schema.Literals(["insert", "move"]),
});

/**
 * Each clock's guard on a test file's copy of the result database with each clock's head it reads
 * ({@link GuardRow}), by the copy's catalog: a guard is a function grizzle comments `clock guard of
 * …`, the guard of a clocked relation's insert (`kind` `insert`), or `clock move guard of …`, the
 * guard of an update of its clock or its key (`move`), each followed by the clocked relation's name
 * (`clocked`; grizzle `core/identity.ts:1760, 1770`), a head a table it comments `head table of …`
 * ({@link head}, `core/identity.ts:1692, 1720`), and a guard reads each head its body names
 * exactly, by the schema-qualified name it renders every table by, each part always quoted
 * (`"qti"."__learner_head_…"`, grizzle `physical/ddl/clocked.ts:116-187`), so no head whose name
 * begins or ends another's is taken for it. What each guard is installed to run and under which
 * advice, which no statistics and no load move: the plan PostgreSQL picks for a probe no advice
 * fixes follows the head's statistics, its advice does not.
 *
 * @param file - The test file's copy (`#ledger/test/result-suite.ts` suiteLayerOf).
 * @returns The guards, each with each head it reads, by the guard's name and then the head's.
 */
export const clockGuardsOf = (file: string) =>
  onCopyClient(file, (client) =>
    Effect.promise(() =>
      client.query<QueryResultRow>(
        `SELECT p.oid::regprocedure::text AS guard,
                CASE WHEN obj_description(p.oid, 'pg_proc') LIKE 'clock move guard of %' THEN 'move' ELSE 'insert' END AS kind,
                regexp_replace(obj_description(p.oid, 'pg_proc'), '^clock (move )?guard of ', '') AS clocked,
                coalesce((SELECT substr(setting, strpos(setting, '=') + 1)
                            FROM unnest(p.proconfig) AS setting
                           WHERE split_part(setting, '=', 1) = 'pg_plan_advice.advice'), '') AS advice,
                h.oid::regclass::text AS head,
                array(SELECT quote_ident(ns.nspname) || '.' || quote_ident(i.relname)
                        FROM pg_index x
                        JOIN pg_class i ON i.oid = x.indexrelid
                        JOIN pg_namespace ns ON ns.oid = i.relnamespace
                       WHERE x.indrelid = h.oid ORDER BY 1) AS indexes
           FROM pg_proc p
           JOIN pg_class h ON h.relkind = 'r' AND ${head("h.oid")}
           JOIN pg_namespace hn ON hn.oid = h.relnamespace
            AND strpos(p.prosrc, '"' || replace(hn.nspname, '"', '""') || '"."' || replace(h.relname, '"', '""') || '"') > 0
          WHERE coalesce(obj_description(p.oid, 'pg_proc') LIKE 'clock guard of %'
                      OR obj_description(p.oid, 'pg_proc') LIKE 'clock move guard of %', false)
          ORDER BY guard, head`,
      ),
    ).pipe(Effect.flatMap(({ rows }) => Schema.decodeUnknownEffect(Schema.Array(GuardRow))(rows))),
  );

/**
 * The tuples one call reads of every table of the copy, apart by what bounds them
 * (`callTuplesOf`):
 *
 * - `windows`, the entries of the windows' primary key ({@link windowsKey}). Advised plans read it by
 *   key, and "Windows in turn"'s probe of a moved window, run at every sign that moves one, reads
 *   none of it: one descent of `Presence`'s index led by the probe's equalities, `(child, stage,
 *   prior, prior_k, prior_end, n)`, where it ranged `n` past the sitting's equalities on the key,
 *   reading every window of the sitting past the first, until grizzle `b83d37ac`
 *   (`docs/grizzle-findings.md`, "A judge's read that ranges a key column beside its equalities
 *   lands on the key"). So a comparison holds them to the first history's count
 *   (`src/results.db.test.ts` holdWindowsTurn). An index scan of the key fetches a heap row only
 *   for an entry it read, and counted here, so `windows` held bounds every walk of `Presence` by
 *   its key, its heap rows among them. Of a vacuumed copy (`callTuplesOf`) the key holds one entry
 *   a window, and a call's own update of a window adds a second at the window's key, which a later
 *   scan in the call reads, only where it does not land in place (HOT,
 *   `src/backend/access/heap/README.HOT`): the window's updated field, `during`, and the `end` and
 *   `from` generated of it, are in none of `Presence`'s indexes (its primary key `(child, stage,
 *   n)`, `(child, stage, k, began)` and `(child, stage, prior, prior_k, prior_end, n)`), so whether
 *   an update lands in place follows the room its page holds, which each comparison, `rest`'s too,
 *   rests on alike at either history: the same at every run of a fixed history, and moved by a
 *   change of `Presence`'s row width or of its indexes, which measures the budgets' counts again
 *   (`src/results.db.test.ts` holdMinimumBudget, holdWindowsTurn).
 * - `log`, the rule judge's log: its probes (`idx_scan`, one at each descent of its B-tree,
 *   `_bt_first`'s `pgstat_count_index_scan`, PostgreSQL 19 `src/backend/access/nbtree/nbtsearch.c`)
 *   and the versions the call wrote of it (`versions`, each insert and each update, in place or
 *   not, `n_tup_ins + n_tup_upd`), each of the call's own captures, which follow its writes, never
 *   the history (grizzle `physical/ddl/rules.ts:3825-3874`). The entries its probes read follow the
 *   room its pages hold for an update in place as well, so they are held under a bound of the
 *   call's own at every call and compared at none (`callTuplesOf`).
 * - `rest`, every other table's and index's, the stored derived relations' and the clocks' heads'
 *   among them, which only advised plans read: each clocked relation's guard probes its clock's
 *   head at the key and instant its rows hold (grizzle `physical/ddl/clocked.ts:116-187`) under
 *   advice of its own that names the head's primary key since grizzle `672526a2`
 *   (`docs/grizzle-findings.md`, "A clocked relation's guard probes its head unadvised"), so the
 *   head's reads follow the call alone, as every other advised read's do, whatever the head's
 *   statistics; that advice is read off the copy's catalog (`src/results.db.test.ts`
 *   holdHeadAdvice, {@link clockGuardsOf}).
 */
export type Reads = Readonly<{
  log: Readonly<{ probes: bigint; versions: bigint }>;
  rest: bigint;
  windows: bigint;
}>;

/**
 * PostgreSQL's cumulative counts of a copy, as the measurer reads them: the {@link Reads} parts,
 * and of the rule judge's log the rows its sequential scans read (`logWhole`), the entries its
 * index scans read (`logEntries`), those scans (`logProbes`), the versions written of it
 * (`logVersions`) and those written into its index (`logWritten`, each insert's and each update's
 * but a HOT one's, which adds no entry, `n_tup_hot_upd`; `src/backend/access/heap/README.HOT`).
 * Each a sum's text, decoded once here.
 */
const CountsRow = Schema.Struct({
  logEntries: Schema.BigIntFromString,
  logProbes: Schema.BigIntFromString,
  logVersions: Schema.BigIntFromString,
  logWhole: Schema.BigIntFromString,
  logWritten: Schema.BigIntFromString,
  rest: Schema.BigIntFromString,
  windows: Schema.BigIntFromString,
});

/**
 * The counts every scan of every table of a test file's copy of the result database has made, by
 * PostgreSQL's cumulative statistics ({@link CountsRow}): `seq_tup_read`, each row a sequential
 * scan read (`pg_stat_user_tables`), and `idx_tup_read`, each entry an index scan read, a plain
 * one's, an index-only one's and a bitmap one's alike (`pg_stat_user_indexes`). Not
 * `idx_tup_fetch`, the heap rows index scans fetched: each is the row of an entry its scan read and
 * counted already, and an index-only scan fetches one only off a page the visibility map does not
 * hold all-visible (PostgreSQL 19, `src/backend/executor/nodeIndexonlyscan.c:165-173`), which
 * follows the copy's last VACUUM and the writes since, not the call's work. Every table, so no read
 * a call's COMMIT makes is left out. A read by `ctid` reaches neither: a TID scan fetches its row
 * by `heap_fetch` (`src/backend/access/heap/heapam.c`), which counts nothing.
 *
 * @param client - A migration client of the copy.
 * @returns The counts' one row.
 */
const countsOf = async (client: Client) => {
  await client.query("SELECT pg_stat_clear_snapshot()");
  const read = (where: string) =>
    `(SELECT coalesce(sum(seq_tup_read), 0) FROM pg_stat_user_tables WHERE ${where})`;
  const entries = (where: string) =>
    `(SELECT coalesce(sum(idx_tup_read), 0) FROM pg_stat_user_indexes WHERE ${where})`;
  const { rows } = await client.query<QueryResultRow>(
    `SELECT
       (${read(`NOT ${judgeLog("relid")}`)}
         + ${entries(`NOT ${judgeLog("relid")} AND NOT ${windowsKey("indexrelid")}`)})::text AS "rest",
       ${entries(windowsKey("indexrelid"))}::text AS "windows",
       ${read(judgeLog("relid"))}::text AS "logWhole",
       ${entries(judgeLog("relid"))}::text AS "logEntries",
       (SELECT coalesce(sum(idx_scan), 0) FROM pg_stat_user_indexes
         WHERE ${judgeLog("relid")})::text AS "logProbes",
       (SELECT coalesce(sum(n_tup_ins + n_tup_upd), 0) FROM pg_stat_user_tables
         WHERE ${judgeLog("relid")})::text AS "logVersions",
       (SELECT coalesce(sum(n_tup_ins + n_tup_upd - n_tup_hot_upd), 0) FROM pg_stat_user_tables
         WHERE ${judgeLog("relid")})::text AS "logWritten"`,
  );

  return rows;
};

/**
 * The tables of the copy {@link judgeLog} takes for the rule judge's log, those {@link judgeRows}
 * takes for its rows tables, and its unlogged tables, each by its name: grizzle keeps one log an
 * installation and one rows table a judged table, each an UNLOGGED table (grizzle
 * `core/identity.ts` ruleLog and ruleRows, `sql/ast.ts` CreateJudgeLog), so the log and the rows
 * tables are together the unlogged tables, and a comment grizzle words otherwise leaves one of them
 * out and fails the measurement, never counting the log's reads as `rest`'s. The rows tables'
 * reads are `rest`'s: each capture writes and the judge reads only the call's own sides.
 *
 * @param client - A migration client of the copy.
 * @returns Both, each sorted.
 */
const judgeLogsOf = async (client: Client) => {
  const { rows } = await client.query<QueryResultRow>(
    `SELECT coalesce(array_agg(c.oid::regclass::text ORDER BY 1) FILTER (WHERE ${judgeLog("c.oid")}), '{}') AS "commented",
            coalesce(array_agg(c.oid::regclass::text ORDER BY 1) FILTER (WHERE ${judgeRows("c.oid")}), '{}') AS "rows",
            coalesce(array_agg(c.oid::regclass::text ORDER BY 1) FILTER (WHERE c.relpersistence = 'u'), '{}') AS "unlogged"
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE c.relkind = 'r' AND n.nspname NOT IN ('pg_catalog', 'information_schema')`,
  );

  return rows;
};

/**
 * The row {@link judgeLogsOf} reads, decoded once here.
 */
const JudgeLogsRow = Schema.Struct({
  commented: Schema.Array(Schema.String),
  rows: Schema.Array(Schema.String),
  unlogged: Schema.Array(Schema.String),
});

/**
 * The backends of the copy other than the client's own that can add to the counts
 * {@link countsOf} sums, each by its pid and its type (`pg_stat_activity`): client backends and
 * their parallel workers. Those counts are a table's and an index's `tuples_returned`, which only
 * a scan's executor-side reads bump (PostgreSQL 19, `src/include/pgstat.h:723-727, 738-742`): a
 * heap scan's next tuple (`src/backend/access/heap/heapam.c:1471, 1499, 1647`), a sample's
 * (`heapam_handler.c:2300`) and an index scan's entries, one at a time or a bitmap's at once
 * (`src/backend/access/index/indexam.c:632, 758`); an index's scans, which only a scan's descent
 * bumps; and a table's inserts and updates, which only a write bumps. Neither an ANALYZE nor a
 * VACUUM reaches one on a user table, an autovacuum worker's or the measurer's own: ANALYZE
 * samples through `table_scan_analyze_next_tuple` (`src/backend/commands/analyze.c:1343`;
 * `heapam_scan_analyze_next_tuple`, `heapam_handler.c:990`, counts nothing), and VACUUM reads the
 * heap and each index by its read stream and bulk-delete callbacks
 * (`src/backend/access/heap/vacuumlazy.c`, `src/backend/access/nbtree/nbtree.c`, neither calling
 * a `pgstat_count_*` scan counter), its `heap_getnext` scans in
 * `src/backend/commands/vacuum.c:1050, 1898` being of `pg_class` and `pg_database`, catalogs
 * `pg_stat_user_tables` leaves out. So an autovacuum worker may run on the copy mid-measurement
 * and add nothing to the count.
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
 * Vacuums every table of the copy, every index of each among them however few dead entries it
 * holds (`INDEX_CLEANUP ON`, where the default may bypass them, PostgreSQL 19
 * `src/backend/access/heap/vacuumlazy.c:731-735, 2422-2423`), on the measurer's own backend
 * (`PARALLEL 0`), and counts the dead rows they hold after it: those it found dead and could not
 * remove, a snapshot still seeing them or a page it could not lock, which a VACUUM reports as a
 * table's `n_dead_tup` (`vacuumlazy.c:980-983`,
 * `src/backend/utils/activity/pgstat_relation.c:240`).
 *
 * @param client - A migration client of the copy.
 * @returns The dead rows left.
 */
const vacuumed = async (client: Client) => {
  const { rows: tables } = await client.query<QueryResultRow>(
    "SELECT string_agg(format('%I.%I', schemaname, relname), ', ') AS tables FROM pg_stat_user_tables",
  );
  await client.query(`VACUUM (INDEX_CLEANUP ON, PARALLEL 0) ${String(tables[0]?.["tables"])}`);
  await client.query("SELECT pg_stat_clear_snapshot()");
  const { rows } = await client.query<QueryResultRow>(
    "SELECT coalesce(sum(n_dead_tup), 0)::text AS dead FROM pg_stat_user_tables",
  );

  return BigInt(String(rows[0]?.["dead"] ?? "0"));
};

/**
 * The tuples one call reads ({@link Reads}), its COMMIT's law checks and stored upkeep among them,
 * exactly, by construction: no other session that can add to the counts is on the copy before the
 * call or after it, which the measurer asserts (`aloneOn`), so every count between its two reads is
 * the call's; and `call` runs on a session of its own (`#ledger/test/result-clock.ts`
 * onOwnSession, `#ledger/test/result-suite.ts` onSuiteSession), whose pool's release waits for its
 * backend to exit, and a backend's exit reports every statistic its transactions kept
 * (`pgstat_shutdown_hook`, a forced flush, a before_shmem_exit callback, run before the
 * on_shmem_exit one that takes it out of `pg_stat_activity`). Every earlier call of the file's copy
 * ran on such a session too, so nothing of it is pending.
 *
 * And of the copy as a VACUUM leaves it ({@link vacuumed}), which the measurer, alone on it, runs
 * just before the call and asserts left no dead row: an index scan counts each entry it reads
 * before it learns whether the entry's row is visible (PostgreSQL 19
 * `src/backend/access/index/indexam.c:599-632`, `index_getnext_tid`), and each earlier call's
 * updates and refused writes leave their dead versions' entries in an index until a scan marks
 * them dead or a VACUUM removes them, so of a copy a longer history wrote the same call would read
 * more of them than of one a shorter history wrote. Of a vacuumed copy an index holds the entries
 * of live rows alone, however long the history that wrote it. The VACUUM bumps no count the
 * measurer sums ({@link backendsOf}).
 *
 * The rule judge's log is counted under a bound of its own, asserted at every call: no row of it
 * read whole, and its entries read at most its probes times the versions the call wrote into it.
 * The judge reads its log by `ctid` and by its slot's arbiter, the UNIQUE (`__xact`, `__moved`)
 * each capture upserts its transaction's slot through (grizzle `physical/ddl/rules.ts:3344-3355,
 * 3825-3874`), never whole (its one statement over many rows, its closing DELETE, is advised to a
 * TID scan, `TID_SCAN`); each probe is one descent at its slot's key, the call's own transaction's
 * id (`pg_current_xact_id()`, which no transaction shares), so it reads only the entries of its own
 * slot's versions, each one the call's own insert or update of the log wrote, `logWritten` at
 * most. A bound of the call's own captures, which no history moves; the count under it moves with
 * the room the log's pages hold for an update in place (HOT), so it bounds every call and compares
 * none, and the probes and the versions written, which no page room moves, are returned for the
 * comparisons ({@link Reads}, `log`).
 *
 * A comparison of two such counts is stable however statistics move between them, an
 * autovacuum's ANALYZE and the measurer's VACUUM among them: every statement grizzle emits, a
 * law's probe and a stored relation's upkeep among them, runs under the plan its proof fixed,
 * carried as plan advice that PostgreSQL 19's `pg_plan_advice` enforces and every grizzle
 * transaction checks is loaded (grizzle `docs/operations.md:21-23`, `docs/schema.md:688-689`), a
 * clock's guard's probe of its head among them ({@link Reads}, `rest`); and the one check of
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
  onCopyClient(file, (client) =>
    Effect.gen(function* measured() {
      const counts = (rows: readonly QueryResultRow[]) =>
        Schema.decodeUnknownEffect(Schema.Tuple([CountsRow]))(rows).pipe(
          Effect.map(([row]) => row),
        );
      const [logs] = yield* Schema.decodeUnknownEffect(Schema.Tuple([JudgeLogsRow]))(
        yield* Effect.promise(() => judgeLogsOf(client)),
      );
      assert.strictEqual(
        logs.commented.length,
        1,
        "the measurer finds the installation's one rule judge's log by its comment",
      );
      assertThat(
        logs.unlogged,
        setOf([...logs.commented, ...logs.rows]),
        "the tables the measurer counts as the rule judge's log and rows tables are the copy's unlogged tables",
      );
      yield* Effect.promise(() => aloneOn(client, "before"));
      assert.strictEqual(
        yield* Effect.promise(() => vacuumed(client)),
        0n,
        "the VACUUM before the measured call leaves no dead row",
      );
      const before = yield* counts(yield* Effect.promise(() => countsOf(client)));
      yield* call;
      yield* Effect.promise(() => aloneOn(client, "after"));
      const after = yield* counts(yield* Effect.promise(() => countsOf(client)));
      const logProbes = after.logProbes - before.logProbes;
      const logWritten = after.logWritten - before.logWritten;
      const logEntries = after.logEntries - before.logEntries;

      assert.strictEqual(
        after.logWhole - before.logWhole,
        0n,
        "the call reads no row of the rule judge's log whole",
      );
      assert.isAtMost(
        Number(logEntries),
        Number(logProbes * logWritten),
        `the call's ${String(logProbes)} probes of the rule judge's log read ${String(logEntries)} entries, each at most its own slot's versions, of the ${String(logWritten)} the call wrote`,
      );

      return {
        log: {
          probes: logProbes,
          versions: after.logVersions - before.logVersions,
        },
        rest: after.rest - before.rest,
        windows: after.windows - before.windows,
      } satisfies Reads;
    }),
  );
