/**
 * The ceiling's calibration: the planner memory whose cold planning reaches the 100 ms bar of
 * backend CPU, fitted from the first check's own records on a cluster no other client uses.
 *
 * Each action of every measured composition is measured several times, each time in a fresh
 * backend; an action's CPU is the least of its runs, the one the machine's other jobs disturbed
 * least (its memory is the same every time, which the calibration checks). Over the actions no
 * watchdog stopped, the cold planning CPU an action spends is fitted by least squares as a power of
 * the planner memory its cold plans use, both summed over the action, so the fit is of the very
 * sums the verdict reads: a line in log CPU on log memory. A line in CPU on memory fits worse
 * (r2 0.78 against 0.97 in the first calibration, 2026-11-23): a small action's cold CPU is mostly
 * its catalog's loading, a large one's its planner's allocations, and the power holds both. The
 * ceiling is the memory at which the power reaches the bar. The record keeps the corpus, the fit,
 * its residuals and the machine's load, so the ceiling is re-derived, never set by hand.
 *
 * @module
 */
import { Array as Arr, Option, Order, Record as Rec, Result, Schema } from "effect";
import { lineOf } from "#plan-budget/fit.ts";
import { sumsOf } from "#plan-budget/memory.ts";
import type { MemoryRecord } from "#plan-budget/memory.ts";

/**
 * One action's point of the fit: its cold planner memory and the least cold CPU of its runs.
 */
const CalibrationPoint = Schema.Struct({
  action: Schema.String,
  coldCpuMs: Schema.Number,
  coldKb: Schema.Number,
  runs: Schema.Number,
});

/**
 * One action's point of the fit.
 */
type CalibrationPoint = typeof CalibrationPoint.Type;

/**
 * The calibration's record: its corpus, the fitted power, how well it fits, and the ceiling it
 * gives.
 */
export const Calibration = Schema.Struct({
  budgetMs: Schema.Number,
  /**
   * The memory at which the power reaches the bar, in kilobytes.
   */
  ceilingKb: Schema.Number,
  /**
   * Where and how the runs were made: the cluster, that no other client used it, the slice the runs
   * ran in, and the machine.
   */
  conditions: Schema.String,
  /**
   * The power's exponent: cold CPU = msAtOneMb × megabytes^exponent.
   */
  exponent: Schema.Number,
  loads: Schema.Struct({ least: Schema.Number, most: Schema.Number }),
  /**
   * The power's factor: the cold CPU of an action whose cold plans use one megabyte, in
   * milliseconds.
   */
  msAtOneMb: Schema.Number,
  points: Schema.Array(CalibrationPoint),
  /**
   * The fit's coefficient of determination, in log CPU.
   */
  r2: Schema.Number,
  /**
   * The residuals' quantiles (5 %, 50 %, 95 %), as factors of measured over fitted CPU.
   */
  residualFactor: Schema.Struct({ p05: Schema.Number, p50: Schema.Number, p95: Schema.Number }),
  /**
   * Actions whose memory differed between runs, which an exact count never does.
   */
  unequalMemory: Schema.Array(Schema.String),
});

/**
 * The calibration's record.
 */
export type Calibration = typeof Calibration.Type;

/**
 * Records no power can be fitted over: fewer than two actions of distinct cold planner memory, each
 * of some memory and some CPU, ended complete (`points`), so no one line is the least; or every
 * such action's cold CPU the same (`spread`), so the fit explains no spread and its r2 is
 * undefined.
 */
export class CalibrationRefused extends Schema.TaggedError<CalibrationRefused>()(
  "CalibrationRefused",
  {
    detail: Schema.String,
    rule: Schema.Literals(["points", "spread"]),
  },
) {
  /**
   * What the records hold, and what repairs it.
   */
  override get message(): string {
    return `The ceiling cannot be calibrated from these records (${this.rule}): ${this.detail}. Calibrate from the records of first checks over compositions whose actions plan in more than one size, each run to its end.`;
  }
}

/**
 * Kilobytes in a megabyte, as EXPLAIN's MEMORY counts them.
 */
const kbPerMb = 1024;

/**
 * A quantile of sorted values, by the nearest rank.
 *
 * @param sorted - The values, ascending.
 * @param q - The quantile, from 0 to 1.
 * @returns The value at that rank.
 */
const quantile = (sorted: Arr.NonEmptyReadonlyArray<number>, q: number): number =>
  Arr.lastNonEmpty(Arr.splitAtNonEmpty(sorted, Math.round(q * (sorted.length - 1)) + 1)[0]);

/**
 * The calibration of the first check's records, grouped by action.
 *
 * @param records - The records of every run, each run one full run of the first check.
 * @param budgetMs - The bar.
 * @param conditions - Where and how the runs were made.
 * @returns The calibration; refused where the records hold no power to fit.
 */
const calibrationOfSome = (
  records: Arr.NonEmptyReadonlyArray<MemoryRecord>,
  budgetMs: number,
  conditions: string,
): Result.Result<Calibration, CalibrationRefused> => {
  const byAction = Rec.toEntries(
    Arr.groupBy(
      records.flatMap(({ action, measured }) =>
        measured.end.kind === "complete" && measured.plans.length > 0
          ? [{ action, ...sumsOf(measured) }]
          : [],
      ),
      ({ action }) => action,
    ),
  );
  const points = byAction.map(([action, runs]): CalibrationPoint => ({
    action,
    coldCpuMs: Arr.min(
      Arr.map(runs, ({ coldCpuMs }) => coldCpuMs),
      Order.Number,
    ),
    coldKb: Arr.min(
      Arr.map(runs, ({ coldKb }) => coldKb),
      Order.Number,
    ),
    runs: runs.length,
  }));
  const logs = points
    .filter(({ coldCpuMs, coldKb }) => coldKb > 0 && coldCpuMs > 0)
    .map(({ coldCpuMs, coldKb }) => ({ x: Math.log(coldKb / kbPerMb), y: Math.log(coldCpuMs) }));

  return Option.match(lineOf(logs), {
    onNone: () =>
      Result.fail(
        new CalibrationRefused({
          detail: `${String(logs.length)} of ${String(points.length)} actions ended complete with some cold memory and CPU, fewer than two of them of distinct memory`,
          rule: "points",
        }),
      ),
    onSome: ({ intercept, residuals, slope }) => {
      const meanY = logs.reduce((sum, { y }) => sum + y, 0) / logs.length;
      const ssRes = residuals.reduce((sum, r) => sum + r ** 2, 0);
      const ssTot = logs.reduce((sum, { y }) => sum + (y - meanY) ** 2, 0);
      const sorted = Arr.sort(residuals, Order.Number);
      const loads = Arr.map(records, ({ load }) => load);

      return ssTot === 0
        ? Result.fail(
            new CalibrationRefused({
              detail: `every one of the ${String(logs.length)} fitted actions spent ${Math.exp(meanY).toFixed(3)} ms of cold CPU`,
              rule: "spread",
            }),
          )
        : Result.succeed({
            budgetMs,
            ceilingKb: Math.floor(Math.exp((Math.log(budgetMs) - intercept) / slope) * kbPerMb),
            conditions,
            exponent: slope,
            loads: { least: Arr.min(loads, Order.Number), most: Arr.max(loads, Order.Number) },
            msAtOneMb: Math.exp(intercept),
            points: points.toSorted((a, b) => a.coldKb - b.coldKb),
            r2: 1 - ssRes / ssTot,
            residualFactor: {
              p05: Math.exp(quantile(sorted, 0.05)),
              p50: Math.exp(quantile(sorted, 0.5)),
              p95: Math.exp(quantile(sorted, 0.95)),
            },
            unequalMemory: byAction.flatMap(([action, runs]) =>
              new Set(runs.map(({ coldKb }) => coldKb)).size > 1 ? [action] : [],
            ),
          });
    },
  });
};

/**
 * The calibration of the first check's records, grouped by action: for each action its cold
 * planner memory and the least cold CPU of its runs, and the power fitted over them.
 *
 * @param records - The records of every run, each run one full run of the first check.
 * @param budgetMs - The bar.
 * @param conditions - Where and how the runs were made.
 * @returns The calibration; refused where the records hold no power to fit.
 */
export const calibrationOf = (
  records: readonly MemoryRecord[],
  budgetMs: number,
  conditions: string,
): Result.Result<Calibration, CalibrationRefused> =>
  Arr.match(records, {
    onEmpty: () =>
      Result.fail(new CalibrationRefused({ detail: "the records hold none", rule: "points" })),
    onNonEmpty: (some) => calibrationOfSome(some, budgetMs, conditions),
  });
