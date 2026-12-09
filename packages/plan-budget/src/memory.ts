/**
 * The first check over a whole composition: every action of every login its migrations serve,
 * measured by {@link measurePlans} in a fresh backend each, and judged by the planner-memory
 * ceiling.
 *
 * An action's record keeps what was measured and the settings it was judged by, and nothing
 * derived from them: its cold sums and its verdict are read from its plans and its end wherever
 * they are wanted ({@link sumsOf}, {@link memoryVerdictOf}), so no record holds a verdict its
 * plans do not.
 *
 * @module
 */
import { Array as Arr, Effect, Option, Schema } from "effect";
import { loadNow } from "#plan-budget/backend.ts";
import type { WatchFailed } from "#plan-budget/backend.ts";
import { ActionPlans, installedActions, measurePlans } from "#plan-budget/plans.ts";
import type { Connections, MeasureFailed } from "#plan-budget/plans.ts";
import type { DeltaUncreated, ServedAction, ServedUnreadable } from "#plan-budget/served.ts";
import { storeLine } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * Kilobytes in a megabyte, as EXPLAIN's MEMORY counts them.
 */
const kbPerMb = 1024;

/**
 * One action's record under the first check: the action, the bar and ceiling it was judged by, its
 * statements, judge blocks and run steps, the machine's load, and its measurement.
 */
export const MemoryRecord = Schema.Struct({
  action: Schema.String,
  budgetMs: Schema.Number,
  ceilingKb: Schema.Number,
  judges: Schema.Number,
  load: Schema.Number,
  measured: ActionPlans,
  run: Schema.Number,
  statements: Schema.Number,
});

/**
 * One action's record under the first check.
 */
export type MemoryRecord = typeof MemoryRecord.Type;

/**
 * An action's verdict under the first check: within the ceiling, over it by its plans' memory, or
 * ended by the watchdog's cancellation or PostgreSQL's refusal at a step.
 */
type MemoryVerdict = "memory" | "overBudget" | "pass" | "refused";

/**
 * What a run of the first check reads: the composition's migrations and the logins it measures, the
 * bar its watchdog holds each action's cold planning to, the ceiling, and where it writes each
 * action's record, if anywhere.
 */
interface MemoryRun {
  readonly migrations: string;
  readonly logins: readonly string[];
  readonly budgetMs: number;
  readonly ceilingKb: number;
  readonly out: Option.Option<string>;
}

/**
 * An action's cold plans' sums, as the verdict and its lines read them: memory, CPU and planning
 * time summed over the cold plans, the most memory one cold plan used, and the warm plans' time.
 */
interface ColdSums {
  readonly coldKb: number;
  readonly peakKb: number;
  readonly coldCpuMs: number;
  readonly coldMs: number;
  readonly warmMs: number;
}

/**
 * An action's sums over its planned steps.
 *
 * @param measured - Its measurement.
 * @returns The sums.
 */
export const sumsOf = (measured: ActionPlans): ColdSums => ({
  coldCpuMs: measured.plans.reduce((sum, { cold }) => sum + cold.cpuMs, 0),
  coldKb: measured.plans.reduce((sum, { cold }) => sum + cold.usedKb, 0),
  coldMs: measured.plans.reduce((sum, { cold }) => sum + cold.ms, 0),
  peakKb: Arr.reduce(measured.plans, 0, (most, { cold }) => Math.max(most, cold.usedKb)),
  warmMs: measured.plans.reduce((sum, { warm }) => sum + warm.ms, 0),
});

/**
 * An action's verdict from its record: its end where a step stopped it, else whether its cold
 * plans' memory passes the ceiling.
 *
 * @param record - The action's record.
 * @returns The verdict.
 */
export const memoryVerdictOf = (record: MemoryRecord): MemoryVerdict => {
  switch (record.measured.end.kind) {
    case "overBudget":
    case "refused": {
      return record.measured.end.kind;
    }
    case "complete": {
      return sumsOf(record.measured).coldKb > record.ceilingKb ? "memory" : "pass";
    }
  }
};

/**
 * What stopped an action at a step, as a reader is told it: its cold planning past the bar, the
 * step's warm planning past it alone, or PostgreSQL's refusal of either.
 *
 * @param record - The action's record.
 * @param end - Its end, at a step.
 * @returns The stop's detail.
 */
export const stopDetailOf = (
  record: MemoryRecord,
  end: Exclude<ActionPlans["end"], { readonly kind: "complete" }>,
): string => {
  switch (end.kind) {
    case "overBudget": {
      return `${plannedAs(end.planning)} passed ${String(record.budgetMs)} ms of CPU`;
    }
    case "refused": {
      return `${plannedAs(end.planning)} was refused: ${end.detail}`;
    }
  }
};

/**
 * The planning a stop names, as a reader is told it.
 *
 * @param planning - The step's cold or warm planning.
 * @returns The action's cold planning, or the step's warm one.
 */
const plannedAs = (
  planning: Exclude<ActionPlans["end"], { readonly kind: "complete" }>["planning"],
): string => {
  switch (planning) {
    case "cold": {
      return "the action's cold planning";
    }
    case "warm": {
      return "the step's warm planning";
    }
  }
};

/**
 * One action's record from its measurement.
 *
 * @param served - The action.
 * @param measured - Its measurement.
 * @param run - The run's settings.
 * @param load - The machine's load at its record.
 * @returns Its record.
 */
const memoryRecordOf = (
  served: ServedAction,
  measured: ActionPlans,
  run: MemoryRun,
  load: number,
): MemoryRecord => ({
  action: served.action,
  budgetMs: run.budgetMs,
  ceilingKb: run.ceilingKb,
  judges: served.steps.filter(({ kind, source }) => source === "judge" && kind === "plan").length,
  load,
  measured,
  run: served.steps.filter(({ kind }) => kind === "run").length,
  statements: served.steps.filter(({ source }) => source === "statement").length,
});

/**
 * One line of the run's text output for an action.
 *
 * @param record - The action's record.
 * @returns The line.
 */
const memoryLineOf = (record: MemoryRecord): string => {
  const sums = sumsOf(record.measured);
  const { end } = record.measured;
  const stop =
    end.kind === "complete"
      ? ""
      : ` ${end.kind === "overBudget" ? "OVER" : "REFUSED"} at step ${String(end.step)}, ${end.planning} (${end.source} ${end.name.slice(0, 24)}, ${String(end.bytes)} bytes)${end.kind === "refused" ? `: ${end.detail.slice(0, 160)}` : ""}`;

  return `${memoryVerdictOf(record) === "pass" ? "pass" : "FAIL"} ${record.action}: cold planner ${(sums.coldKb / kbPerMb).toFixed(1)} MB of ${(record.ceilingKb / kbPerMb).toFixed(1)} (peak ${(sums.peakKb / kbPerMb).toFixed(1)}), cold CPU ${sums.coldCpuMs.toFixed(1)} ms, cold ${sums.coldMs.toFixed(1)} ms, warm ${sums.warmMs.toFixed(1)} ms; ${String(record.statements)} statements, ${String(record.judges)} judge blocks${stop}`;
};

/**
 * Why an action fails the first check, for the backlog.
 *
 * @param record - The failing action's record.
 * @returns The reason.
 */
export const memoryReasonOf = (record: MemoryRecord): string => {
  const sums = sumsOf(record.measured);
  const { end } = record.measured;

  switch (end.kind) {
    case "overBudget": {
      return `${plannedAs(end.planning)} passed ${String(record.budgetMs)} ms of CPU at step ${String(end.step)} of ${String(record.statements)} statements and ${String(record.judges)} judge blocks, a ${end.source === "judge" ? `judge block (${end.name})` : `statement (${end.name})`} of ${end.bytes.toLocaleString("en-US")} bytes; ${(sums.coldKb / kbPerMb).toFixed(1)} MB of cold planner memory in the ${String(record.measured.plans.length)} steps before it`;
    }
    case "refused": {
      return `PostgreSQL refused the ${end.planning} planning of step ${String(end.step)}, a ${end.source} of ${end.bytes.toLocaleString("en-US")} bytes: ${end.detail.slice(0, 200)}`;
    }
    case "complete": {
      return `cold planner memory ${(sums.coldKb / kbPerMb).toFixed(1)} MB over the ${(record.ceilingKb / kbPerMb).toFixed(1)} MB ceiling (peak statement ${(sums.peakKb / kbPerMb).toFixed(1)} MB; cold CPU ${sums.coldCpuMs.toFixed(0)} ms) over ${String(record.statements)} statements and ${String(record.judges)} judge blocks`;
    }
  }
};

/**
 * Every action of the run's logins, measured one after another, each in a fresh backend, its record
 * appended to the run's output as it is made.
 *
 * @param connections - The measurement's connections.
 * @param run - The run's settings.
 * @returns The records.
 */
export const measureMemory = (
  connections: Connections,
  run: MemoryRun,
): Effect.Effect<
  readonly MemoryRecord[],
  DeltaUncreated | MeasureFailed | ServedUnreadable | StoreFailed | WatchFailed
> =>
  Effect.gen(function* measureMemoryOf() {
    const served = yield* installedActions(connections, run.migrations, run.logins);
    const records: MemoryRecord[] = [];

    for (const action of served) {
      const record = memoryRecordOf(
        action,
        yield* measurePlans(connections, action, run.budgetMs),
        run,
        yield* loadNow,
      );

      records.push(record);
      yield* Effect.logInfo(memoryLineOf(record));
      yield* Option.match(run.out, {
        onNone: () => Effect.void,
        onSome: (out) => storeLine(MemoryRecord, out, record),
      });
    }

    return records;
  });
