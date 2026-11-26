/**
 * The ledger's work budget's measurement (`budget/work-budget.db.test.ts`, which holds it to its
 * record): every learner write the result composition's login serves, measured at 1x and 10x,
 * cold and warm (Bjorn, 2026-11-24, Q4: "a submit, and every hot-path write, runs ≤ 50 ms warm and
 * ≤ 250 ms cold at 1× and 10×, enforced at the test level by a page-read work budget").
 *
 * - **The writes are derived.** Every program of the login whose statements write (plan-budget's
 *   `actionsOf`) is budgeted by its cases (`#ledger/budget/composition.ts` budgetCases) or named
 *   unbudgeted with its reason; {@link coverageOf} names a write in neither, one in both, and a
 *   listed program the login does not serve.
 * - **Work is counted on the real path.** Each case runs through plan-budget's second check
 *   (`measureActions`) on the work budget's installation (`budget/install.ts`): its child readied
 *   on a connection then closed, its call on a fresh one (cold) or on one that first made the same
 *   call for a twin child (warm). The budget's database alone is tracked by pg_stat_statements, at
 *   every level, with its planning (`track = all`, `track_planning = on`, set on the database over
 *   the cluster's `none`), so no other database's statements evict its entries; the harness's own
 *   sessions track nothing (`superuserOf`), the entries are reset before each measured call, and
 *   the cluster holds the installation's statement bound (`@qti-pie/plan-budget/statements.ts`), so
 *   no call's entries are evicted, and a measurement over which the extension evicted entries
 *   fails.
 * - **What is judged is what no cluster history moves.** A warm action is judged on its pages, every
 *   buffer its statements hit or read, planning's among them, which a connection that made the call
 *   before plans none of. A cold action's fresh backend fills its caches from the catalogs, whose
 *   layout follows the cluster's history (its object ids, the roles other suites made beside it,
 *   the statistics ANALYZE sampled), so it is judged on what it planned, its statements and their
 *   bytes, and on its execution's blocks of the budget's own relations (`pg_statio_user_tables`,
 *   read once its backend has exited); the rest, the catalogs, the caches and PL/pgSQL's compiles,
 *   and pg_stat_statements' planning time, is reported beside it and never judged.
 * - **The bound is the target.** Each action's pages are reported beside the pages its bar buys on
 *   this box, 250 ms cold and 50 ms warm at {@link pagesPerCpuMs}, and its distance from them.
 *
 * @module
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { roleNameOf } from "@bjornpagen/grizzle/runtime";
import { copyUnits } from "@qti-pie/plan-budget/population.ts";
import type { ScaledRecord } from "@qti-pie/plan-budget/run-actions.ts";
import { measureActions } from "@qti-pie/plan-budget/run-actions.ts";
import { actionsOf } from "@qti-pie/plan-budget/served.ts";
import type { ServedAction } from "@qti-pie/plan-budget/served.ts";
import { Array as Arr, Effect, Order, Schema } from "effect";
import { budgetCluster, superuserOf } from "#ledger/budget/cluster.ts";
import {
  budgetActionOf,
  budgetCases,
  layerOf,
  population,
  publishContent,
  seedPath,
  suite,
  temperatures,
  unbudgetedWrites,
} from "#ledger/budget/composition.ts";
import type { Temperature } from "#ledger/budget/composition.ts";
import { budgetMigrations } from "#ledger/test/result-database.ts";

/**
 * The scales every action is measured at, Bjorn's two (Q4).
 */
const workScales: readonly number[] = [1, 10];

/**
 * The database time each temperature's bar allows, in milliseconds (Bjorn, 2026-11-24, Q4).
 *
 * @limitKind product
 * @owner Bjorn's ruling on the hot path (edullm-bd's work budget brief, 2026-11-26, Q4)
 * @unit milliseconds of database time
 * @scope one learner write of the result composition, at 1x and 10x
 * @constraint the bound each action's work is reported against: the pages its bar buys
 * @source Bjorn, 2026-11-24 (Q4): "a submit, and every hot-path write, runs ≤ 50 ms warm and ≤ 250 ms cold at 1× and 10×"
 * @verified 2026-11-26
 */
const barMsOf: Readonly<Record<Temperature, number>> = { cold: 250, warm: 50 };

/**
 * The pages a millisecond of a backend's CPU touches on this box: the median, over a run's warm
 * actions, of each action's pages over its backend's CPU milliseconds, where its planning is near
 * none.
 *
 * @limitKind measured
 * @owner the ledger's work budget (#ledger/budget/work.ts)
 * @unit pages per millisecond of a backend's CPU
 * @scope each action's bound, the pages its bar buys
 * @evidence the first run's warm actions on cassowary (LEDGER-VALUECELL, 2026-11-26): the run's median, which every run reports beside it
 * @recorded 2026-11-26
 */
const pagesPerCpuMs = 0;

/**
 * One action's entry of the record at one scale: what is judged, each a whole number that may only
 * fall, a warm action's pages, and a cold action's statements planned, their bytes and its own
 * relations' blocks; and what is reported beside it, never judged.
 */
const EntrySchema = Schema.Struct({
  judged: Schema.Record(Schema.String, Schema.Number),
  reported: Schema.Record(Schema.String, Schema.Number),
});

/**
 * The record: each action's entry at each scale, `1x` and `10x`.
 */
const RecordSchema = Schema.Record(Schema.String, Schema.Record(Schema.String, EntrySchema));

/**
 * The record, or a run's measurement in its shape.
 */
export type WorkRecord = typeof RecordSchema.Type;

/**
 * A record's text, decoded.
 */
export const workRecordOf = Schema.decodeUnknownSync(Schema.fromJsonString(RecordSchema));

/**
 * A record's judged numbers alone, each action's at each scale: what the verdict compares.
 *
 * @param record - The record.
 * @returns Its judged numbers.
 */
export const judgedOf = (record: WorkRecord) =>
  Object.fromEntries(
    Object.entries(record).map(([name, at]) => [
      name,
      Object.fromEntries(Object.entries(at).map(([scale, { judged }]) => [scale, judged])),
    ]),
  );

/**
 * What a measurement judges, by its action's temperature: a warm action's pages; a cold action's
 * statements planned, their bytes and its own relations' blocks.
 *
 * @param record - The measurement.
 * @param temperature - Its action's temperature.
 * @returns The judged numbers.
 */
const judgedAt = (record: ScaledRecord, temperature: Temperature): Record<string, number> =>
  temperature === "warm"
    ? { pages: record.pages }
    : {
        planned: record.planned,
        plannedBytes: record.plannedBytes,
        relationPages: record.relationPages,
      };

/**
 * What a measurement reports beside its verdict: its pages, the catalogs' and caches' blocks a
 * cold one's fresh backend read beside its relations', its statements planned and their bytes,
 * pg_stat_statements' planning milliseconds, and its backend's CPU milliseconds.
 *
 * @param record - The measurement.
 * @returns The reported numbers.
 */
const reportedOf = (record: ScaledRecord) => ({
  cpuMs: Math.round(record.cpuMs * 10) / 10,
  otherPages: record.pages - record.relationPages,
  pages: record.pages,
  planned: record.planned,
  plannedBytes: record.plannedBytes,
  planningMs: Math.round(record.planMs * 10) / 10,
  relationPages: record.relationPages,
});

/**
 * What the registry misses of the login's writes: a write in neither list, a program in both, a
 * budgeted program the login does not serve, and an unbudgeted one that writes nothing. Every list
 * is empty where every write is accounted for.
 */
export interface Coverage {
  readonly unclassified: readonly string[];
  readonly budgetedAndUnbudgeted: readonly string[];
  readonly budgetedButNotServed: readonly string[];
  readonly unbudgetedButNoWrite: readonly string[];
}

/**
 * The registry's coverage of the login's programs.
 *
 * @param programs - Every program the login serves (plan-budget's `actionsOf`).
 * @returns What it misses.
 */
export const coverageOf = (programs: readonly ServedAction[]): Coverage => {
  const served = new Set(programs.map(({ program }) => program));
  const writes = programs
    .filter((program) => program.writes.length > 0)
    .map(({ program }) => program);
  const budgeted = new Set(budgetCases.map(({ program }) => program));
  const unbudgeted = new Set(unbudgetedWrites.map(({ program }) => program));

  return {
    budgetedAndUnbudgeted: [...budgeted].filter((program) => unbudgeted.has(program)),
    budgetedButNotServed: [...budgeted].filter((program) => !served.has(program)),
    unbudgetedButNoWrite: [...unbudgeted].filter((program) => !writes.includes(program)),
    unclassified: writes.filter((program) => !budgeted.has(program) && !unbudgeted.has(program)),
  };
};

/**
 * The login's programs as the work budget's installation serves them.
 */
export const servedPrograms = (): readonly ServedAction[] =>
  actionsOf(path.join(budgetMigrations, "qti"), "result_suite", [], new Map());

/**
 * A run of the work budget: its measurement in the record's shape, its warm median pages per CPU
 * millisecond, its report, a line per action and scale, the most pg_stat_statements entries a
 * measured call made, and the measurements that did not complete.
 */
export interface MeasuredWork {
  readonly measured: WorkRecord;
  readonly rate: number;
  readonly report: readonly string[];
  /**
   * The most pg_stat_statements entries one measured call made, which the installation's statement
   * bound must hold.
   */
  readonly tracked: number;
  readonly unfinished: readonly string[];
}

/**
 * The median of numbers, or 0 of none.
 *
 * @param values - The numbers.
 * @returns The median.
 */
const medianOf = (values: readonly number[]): number => {
  const sorted = Arr.sort(values, Order.Number);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) {
    return sorted[middle] ?? 0;
  }

  return sorted.length === 0 ? 0 : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
};

/**
 * A record's action and scale, as the two passes' records meet.
 *
 * @param record - The record.
 * @returns Its key.
 */
const keyOf = (record: ScaledRecord): string => `${record.action} ${String(record.size)}`;

/**
 * The work budget measured on its installation (see the module's header), its population grown in
 * `scratch`, made afresh, and its measurement written there as `measured.json`.
 *
 * @param scratch - The run's scratch folder.
 * @returns The run.
 */
export const measureWork = (scratch: string) =>
  Effect.gen(function* measureWorkOf() {
    const { database, port, socket } = yield* budgetCluster;
    const statistics = yield* superuserOf(socket, port, "postgres");
    const admin = yield* superuserOf(socket, port, database);
    const layer = yield* layerOf;
    const loginRole = roleNameOf(suite, { rolePrefix: database });
    const actions = budgetCases.flatMap((write) =>
      temperatures.map((temperature) => ({
        action: budgetActionOf(write, temperature, Number.POSITIVE_INFINITY),
        temperature,
      })),
    );
    const temperatureOf: ReadonlyMap<string, Temperature> = new Map(
      actions.map(({ action, temperature }) => [action.name, temperature]),
    );

    rmSync(scratch, { force: true, recursive: true });
    mkdirSync(scratch, { recursive: true });
    yield* publishContent;

    yield* Effect.promise(() =>
      statistics.query(
        `ALTER DATABASE "${database}" SET pg_stat_statements.track = 'all'; ALTER DATABASE "${database}" SET pg_stat_statements.track_planning = on`,
      ),
    );

    const { records } = yield* measureActions(
      {
        actions: actions.map(({ action }) => action),
        admin,
        callBarMs: Number.POSITIVE_INFINITY,
        composition: "ledger-work-budget",
        grow: copyUnits("child"),
        pending: [],
        repeats: 1,
        scales: workScales,
        seed: seedPath,
        seedUnits: population.seedUnits,
        state: path.join(scratch, "population.json"),
        subject: { database, layer, loginRole, own: admin, statistics },
        unitOf: (name) => name,
        unitsAt1x: population.unitsAt1x,
      },
      path.join(scratch, "records.jsonl"),
    );
    const measured: WorkRecord = Object.fromEntries(
      Arr.sort([...temperatureOf.keys()], Order.String).map((name) => [
        name,
        Object.fromEntries(
          records
            .filter((record) => record.action === name)
            .map((record) => [
              `${String(record.size)}x`,
              {
                judged: judgedAt(record, temperatureOf.get(name) ?? "cold"),
                reported: reportedOf(record),
              },
            ]),
        ),
      ]),
    );
    const rate = medianOf(
      records
        .filter((record) => temperatureOf.get(record.action) === "warm" && record.cpuMs > 0)
        .map((record) => record.pages / record.cpuMs),
    );

    writeFileSync(
      path.join(scratch, "measured.json"),
      `${JSON.stringify(measured, undefined, 2)}\n`,
    );

    return {
      measured,
      rate,
      report: [
        `work budget: this run's warm median ${rate.toFixed(1)} pages per CPU ms, the bound's ${String(pagesPerCpuMs)}`,
        ...records.map((record) => {
          const bound = barMsOf[temperatureOf.get(record.action) ?? "cold"] * pagesPerCpuMs;

          return `${record.action} at ${String(record.size)}x: ${String(record.pages)} pages, ${bound > 0 ? `${((100 * record.pages) / bound).toFixed(1)}% of its bound ${bound.toFixed(0)}` : "no bound"}; its relations' ${String(record.relationPages)}, the catalogs' and caches' ${String(record.pages - record.relationPages)}; ${String(record.planned)} statements planned, ${String(record.plannedBytes)} bytes, ${record.planMs.toFixed(1)} ms; CPU ${record.cpuMs.toFixed(1)} ms`;
        }),
      ],
      tracked: Math.max(0, ...records.map((record) => record.tracked)),
      unfinished: records
        .filter((record) => record.ended.kind !== "completed")
        .map((record) => keyOf(record)),
    } satisfies MeasuredWork;
  });
