/**
 * The first check's verdict and table, read from a record's measurement rather than kept beside
 * it: an action ended at a step is that end's verdict, a complete one fails only where its cold
 * plans' memory passes the ceiling; and every row of the table names its step by the step's place
 * among the action's steps, a planned step's and the stopping step's alike, run steps counted.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { memoryVerdictOf } from "#plan-budget/memory.ts";
import type { MemoryRecord } from "#plan-budget/memory.ts";
import type { ActionPlans } from "#plan-budget/plans.ts";
import { planTableOf } from "#plan-budget/table.ts";

/**
 * The ceiling every record here is judged by, in kilobytes.
 */
const ceilingKb = 1000;

/**
 * A planning of a step.
 *
 * @param usedKb - Its planner memory.
 * @returns The planning.
 */
const planning = (usedKb: number) => ({ allocatedKb: usedKb, cost: 1, cpuMs: 1, ms: 1, usedKb });

/**
 * A record of an action whose planned steps stand at `planned` among its steps, each using
 * `usedKb`, ended as `end`.
 *
 * @param planned - Each planned step's place among the action's steps.
 * @param usedKb - Each planned step's cold planner memory.
 * @param end - How the measurement ended.
 * @returns The record.
 */
const recordOf = (
  planned: readonly number[],
  usedKb: number,
  end: ActionPlans["end"],
): MemoryRecord => ({
  action: "start",
  budgetMs: 100,
  ceilingKb,
  judges: 0,
  load: 1,
  measured: {
    end,
    plans: planned.map((step) => ({
      bytes: 10,
      cold: planning(usedKb),
      name: `s${String(step)}`,
      source: "statement",
      step,
      warm: planning(usedKb),
    })),
    wallMs: 1,
  },
  run: 0,
  statements: planned.length,
});

/**
 * How a measurement ends at a step.
 *
 * @param kind - Stopped by the watchdog, or refused.
 * @param step - The step's place.
 * @returns The end.
 */
const stoppedAt = (
  kind: "complete" | "overBudget" | "refused",
  step: number,
): ActionPlans["end"] => {
  switch (kind) {
    case "complete": {
      return { kind };
    }
    case "overBudget": {
      return { bytes: 10, kind, name: "stop", planning: "cold", source: "judge", step };
    }
    case "refused": {
      return {
        bytes: 10,
        detail: "ERROR:  syntax\n error",
        kind,
        name: "stop",
        planning: "warm",
        source: "judge",
        step,
      };
    }
  }
};

describe("the first check's verdict", () => {
  it.effect(
    "is a stopped action's end, and for a complete one whether its cold memory passes the ceiling",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each end, two planned steps whose summed memory is under, at or over the ceiling",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"memory" | "pass" | "stopped">([
              "memory",
              "pass",
              "stopped",
            ] as const),
            generator: (source) => ({
              end: source.draw(element(["complete", "overBudget", "refused"] as const)),
              usedKb: source.draw(element([ceilingKb / 4, ceilingKb / 2, ceilingKb] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "plans.ts's header: an action fails when its cold plans' memory, summed, passes the ceiling, or where a step stopped it",
            },
            suite: "plan-budget/memory-verdict",
          },
          ({ end, usedKb }, c) =>
            Effect.sync(() => {
              const verdict = memoryVerdictOf(recordOf([0, 1], usedKb, stoppedAt(end, 2)));

              if (end === "complete") {
                c.note(usedKb * 2 > ceilingKb ? "memory" : "pass");
                assert.deepStrictEqual(verdict, usedKb * 2 > ceilingKb ? "memory" : "pass");
              } else {
                c.note("stopped");
                assert.deepStrictEqual(verdict, end);
              }
            }),
        ),
      ),
  );
});

describe("the plan table", () => {
  it.effect(
    "names each row's step by its place among the action's steps, run steps counted, and the stop's row alike",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an action's steps as planned and run steps in a few orders, complete or stopped at the step after them",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"run first" | "stopped">(["run first", "stopped"] as const),
            generator: (source) => ({
              end: source.draw(element(["complete", "overBudget", "refused"] as const)),
              steps: source.draw(
                element([
                  ["plan", "plan"],
                  ["run", "plan"],
                  ["plan", "run", "plan"],
                  ["run", "run", "plan", "run", "plan"],
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "table.ts's header: a row for every planned step and one for the step it stopped at, each by its step",
            },
            suite: "plan-budget/table-steps",
          },
          ({ end, steps }, c) =>
            Effect.sync(() => {
              const planned = steps.flatMap((kind, at) => (kind === "plan" ? [at] : []));
              const table = planTableOf([recordOf(planned, 1, stoppedAt(end, steps.length))]);
              const rows = table.text.trimEnd().split("\n").slice(1);

              if (steps[0] === "run") {
                c.note("run first");
              }

              if (end !== "complete") {
                c.note("stopped");
              }

              assert.deepStrictEqual(
                { rows: table.rows, steps: rows.map((row) => row.split("\t")[2]) },
                {
                  rows: rows.length,
                  steps: [
                    ...planned.map(String),
                    ...(end === "complete" ? [] : [`stop at ${String(steps.length)}`]),
                  ],
                },
              );
            }),
        ),
      ),
  );
});
