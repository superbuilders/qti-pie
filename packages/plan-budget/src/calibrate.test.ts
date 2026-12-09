/**
 * The ceiling's calibration, held to its record and to the least-squares line it fits: the records
 * of calibration.json's corpus calibrate to calibration.json (its floating sums to within 1e-12,
 * the order its points are summed in moving their last digits), however the runs' records are
 * arranged; a corpus in which an action's memory differs between runs, or with no growing power
 * to fit, is refused by the rule it breaks; and every power fitted is the line a second, textbook
 * implementation of least squares fits.
 *
 * @module
 */
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { Calibration, calibrationOf } from "#plan-budget/calibrate.ts";
import type { MemoryRecord } from "#plan-budget/memory.ts";
import type { ActionPlans } from "#plan-budget/plans.ts";
import { storedIn } from "#plan-budget/store.ts";

/**
 * Kilobytes in a megabyte, as EXPLAIN's MEMORY counts them.
 */
const kbPerMb = 1024;

/**
 * A first check's record of an action whose one planned step used `coldKb` and `coldCpuMs` cold,
 * ended as `end`.
 *
 * @param action - The action.
 * @param cold - Its cold memory and CPU.
 * @param end - How its measurement ended.
 * @param load - The machine's load.
 * @returns The record.
 */
const recordOf = (
  action: string,
  cold: { readonly coldCpuMs: number; readonly coldKb: number },
  end: ActionPlans["end"],
  load: number,
): MemoryRecord => ({
  action,
  budgetMs: 100,
  ceilingKb: 55_332,
  judges: 0,
  load,
  measured: {
    end,
    plans: [
      {
        bytes: 100,
        cold: {
          allocatedKb: cold.coldKb,
          cost: 1,
          cpuMs: cold.coldCpuMs,
          ms: cold.coldCpuMs,
          usedKb: cold.coldKb,
        },
        name: "s0",
        source: "statement",
        step: 0,
        warm: { allocatedKb: 8, cost: 1, cpuMs: 0.1, ms: 0.1, usedKb: 8 },
      },
    ],
    wallMs: cold.coldCpuMs,
  },
  run: 0,
  statements: 1,
});

/**
 * Each way a step can stop an action's measurement.
 */
const stops = {
  overBudget: {
    bytes: 100,
    kind: "overBudget",
    name: "s1",
    planning: "cold",
    source: "statement",
    step: 1,
  },
  refused: {
    bytes: 100,
    detail: "ERROR: out of memory",
    kind: "refused",
    name: "s1",
    planning: "cold",
    source: "judge",
    step: 1,
  },
} as const satisfies Record<string, ActionPlans["end"]>;

describe("the ceiling's calibration", () => {
  it.effect(
    "of calibration.json's corpus is calibration.json, whether the runs' records come round by round or action by action",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "calibration.json's 55 actions, each run as many times as the file records, their records in rounds or grouped by action",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"action" | "round">(["action", "round"] as const),
            generator: (source) => ({
              arranged: source.draw(element(["action", "round"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "calibration.json, the calibration the first implementation fitted on 2026-11-23",
            },
            suite: "plan-budget/calibration-record",
          },
          ({ arranged }, c) =>
            Effect.gen(function* calibrationRecord() {
              const recorded = yield* storedIn(
                Calibration,
                path.join(import.meta.dirname, "..", "calibration.json"),
              );
              const rounds = recorded.points.reduce((most, { runs }) => Math.max(most, runs), 0);
              const runsOf = (round: number) =>
                recorded.points.flatMap((point) => (round < point.runs ? [{ point, round }] : []));
              const runs =
                arranged === "round"
                  ? Array.from({ length: rounds }, (_, round) => runsOf(round)).flat()
                  : recorded.points.flatMap((point) =>
                      Array.from({ length: point.runs }, (_, round) => ({ point, round })),
                    );
              const records = runs.map(({ point, round }, at) =>
                recordOf(
                  point.action,
                  point,
                  { kind: "complete" },
                  at === 0 ? recorded.loads.least : at === 1 ? recorded.loads.most : 220 + round,
                ),
              );

              c.note(arranged);
              const { exponent, msAtOneMb, r2, residualFactor, ...counted } =
                yield* Effect.fromResult(
                  calibrationOf(records, recorded.budgetMs, recorded.conditions),
                );
              const {
                exponent: recordedExponent,
                msAtOneMb: recordedMsAtOneMb,
                r2: recordedR2,
                residualFactor: recordedFactor,
                ...recordedCounted
              } = recorded;

              assert.deepStrictEqual(counted, recordedCounted);
              assert.closeTo(exponent, recordedExponent, 1e-12);
              assert.closeTo(msAtOneMb, recordedMsAtOneMb, 1e-12);
              assert.closeTo(r2, recordedR2, 1e-12);
              assert.closeTo(residualFactor.p05, recordedFactor.p05, 1e-12);
              assert.closeTo(residualFactor.p50, recordedFactor.p50, 1e-12);
              assert.closeTo(residualFactor.p95, recordedFactor.p95, 1e-12);
            }),
        ),
      ),
  );

  it.effect(
    "is refused where an action's memory differs between runs or no growing power can be fitted, and is otherwise the textbook least-squares power",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "up to four actions, each run once or twice, complete or stopped, of equal or distinct cold memory and CPU",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"fitted" | "growth" | "points" | "spread" | "unequal">([
              "fitted",
              "growth",
              "points",
              "spread",
              "unequal",
            ] as const),
            generator: (source) => ({
              runs: source.draw(
                element([
                  [],
                  [{ action: "a", coldCpuMs: 10, coldKb: 2048, end: "complete" }],
                  [
                    { action: "a", coldCpuMs: 10, coldKb: 2048, end: "complete" },
                    { action: "b", coldCpuMs: 30, coldKb: 2048, end: "complete" },
                  ],
                  [
                    { action: "a", coldCpuMs: 10, coldKb: 2048, end: "overBudget" },
                    { action: "b", coldCpuMs: 30, coldKb: 8192, end: "refused" },
                  ],
                  [
                    { action: "a", coldCpuMs: 10, coldKb: 2048, end: "complete" },
                    { action: "b", coldCpuMs: 30, coldKb: 8192, end: "refused" },
                  ],
                  [
                    { action: "a", coldCpuMs: 10, coldKb: 2048, end: "complete" },
                    { action: "b", coldCpuMs: 10, coldKb: 8192, end: "complete" },
                  ],
                  [
                    { action: "a", coldCpuMs: 7.65, coldKb: 1024, end: "complete" },
                    { action: "b", coldCpuMs: 30, coldKb: 8192, end: "complete" },
                  ],
                  [
                    { action: "a", coldCpuMs: 9, coldKb: 1024, end: "complete" },
                    { action: "a", coldCpuMs: 7.65, coldKb: 1024, end: "complete" },
                    { action: "b", coldCpuMs: 30, coldKb: 8192, end: "complete" },
                  ],
                  [
                    { action: "a", coldCpuMs: 10, coldKb: 2048, end: "complete" },
                    { action: "a", coldCpuMs: 10, coldKb: 4096, end: "complete" },
                    { action: "b", coldCpuMs: 30, coldKb: 8192, end: "complete" },
                  ],
                  [
                    { action: "a", coldCpuMs: 30, coldKb: 1024, end: "complete" },
                    { action: "b", coldCpuMs: 10, coldKb: 8192, end: "complete" },
                  ],
                  [
                    { action: "a", coldCpuMs: 2, coldKb: 64, end: "complete" },
                    { action: "b", coldCpuMs: 12, coldKb: 3000, end: "complete" },
                    { action: "c", coldCpuMs: 40, coldKb: 20_000, end: "overBudget" },
                    { action: "d", coldCpuMs: 90, coldKb: 50_000, end: "complete" },
                  ],
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "least squares by its normal equations over each action's memory and least CPU: slope (nΣxy − ΣxΣy) / (nΣx² − (Σx)²), defined where two x differ; r2 where two y differ; a ceiling where the slope is positive",
            },
            suite: "plan-budget/calibration-fit",
          },
          ({ runs }, c) =>
            Effect.sync(() => {
              const records = runs.map((run) =>
                recordOf(
                  run.action,
                  run,
                  run.end === "complete" ? { kind: "complete" } : stops[run.end],
                  1,
                ),
              );
              const complete = runs.filter(({ end }) => end === "complete");
              const actions = [...new Set(complete.map(({ action }) => action))];
              const runsOf = (action: string) => complete.filter((run) => run.action === action);
              const unequal = actions.filter(
                (action) => new Set(runsOf(action).map(({ coldKb }) => coldKb)).size > 1,
              );
              const logs = actions.map((action) => ({
                x: Math.log(
                  runsOf(action).reduce(
                    (least, { coldKb }) => Math.min(least, coldKb),
                    Number.POSITIVE_INFINITY,
                  ) / kbPerMb,
                ),
                y: Math.log(
                  runsOf(action).reduce(
                    (least, { coldCpuMs }) => Math.min(least, coldCpuMs),
                    Number.POSITIVE_INFINITY,
                  ),
                ),
              }));
              const n = logs.length;
              const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
              const sx = sum(logs.map(({ x }) => x));
              const sy = sum(logs.map(({ y }) => y));
              const slope =
                (n * sum(logs.map(({ x, y }) => x * y)) - sx * sy) /
                (n * sum(logs.map(({ x }) => x * x)) - sx * sx);
              const calibrated = calibrationOf(records, 100, "the test's");

              if (Result.isSuccess(calibrated)) {
                c.note("fitted");
                assert.deepStrictEqual(unequal, []);
                assert.isAbove(slope, 0);
                assert.closeTo(calibrated.success.exponent, slope, 1e-9);
                assert.closeTo(Math.log(calibrated.success.msAtOneMb), (sy - slope * sx) / n, 1e-9);

                return;
              }

              const { rule } = calibrated.failure;

              c.note(rule);
              switch (rule) {
                case "unequal": {
                  assert.isNotEmpty(unequal);

                  return;
                }
                case "points": {
                  assert.deepStrictEqual(unequal, []);
                  assert.isBelow(new Set(logs.map(({ x }) => x)).size, 2);

                  return;
                }
                case "spread": {
                  assert.deepStrictEqual(unequal, []);
                  assert.isBelow(new Set(logs.map(({ y }) => y)).size, 2);

                  return;
                }
                case "growth": {
                  assert.deepStrictEqual(unequal, []);
                  assert.isAtMost(slope, 0);

                  return;
                }
              }
            }),
        ),
      ),
  );
});
