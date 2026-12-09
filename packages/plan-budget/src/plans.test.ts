/**
 * An action's steps measured on its session: each planned step under the plan advice its call's
 * transaction is planned under, set before its plans, cold then warm, and the first planning the
 * watchdog stops or PostgreSQL refuses ending the action at its step.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { stepsMeasured } from "#plan-budget/plans.ts";

/**
 * The bar each action here is held to, in milliseconds of CPU.
 */
const budgetMs = 100;

/**
 * An action's steps: a stand-up run where it stands, two statements, each under its call's advice,
 * and a judge block, under none.
 */
const steps = [
  { bytes: 18, kind: "run", name: "stand-up", source: "statement", sql: "DO $$ BEGIN END $$" },
  {
    advice: "SEQ_SCAN(a)",
    bytes: 8,
    kind: "plan",
    name: "grizzle_a",
    source: "statement",
    sql: "SELECT 1",
  },
  { advice: "", bytes: 8, kind: "plan", name: "__judge_a#0", source: "judge", sql: "SELECT 2" },
  {
    advice: "INDEX_SCAN(b b_key)",
    bytes: 8,
    kind: "plan",
    name: "grizzle_b",
    source: "statement",
    sql: "SELECT 3",
  },
] as const;

/**
 * A planning as the session answers it, of `cpuMs` on the backend's CPU.
 *
 * @param cpuMs - Its CPU.
 * @returns The planning.
 */
const planningOf = (cpuMs: number) => ({ allocatedKb: 8, cost: 1, cpuMs, ms: cpuMs, usedKb: 4 });

/**
 * How the session answers a planning request: planned, stopped by the watchdog, or refused.
 */
type Answer =
  | { readonly kind: "planned"; readonly planning: ReturnType<typeof planningOf> }
  | { readonly kind: "overBudget" }
  | { readonly detail: string; readonly kind: "refused" };

describe("an action's steps, measured", () => {
  it.effect(
    "plan each step under its own advice, set before its plans, cold then warm, and end at the first planning stopped or refused",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a run step, two statements and a judge block, every planning answered, or one stopped or refused, cold or warm",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"complete" | "stopped cold" | "stopped warm">([
              "complete",
              "stopped cold",
              "stopped warm",
            ] as const),
            generator: (source) => ({
              at: source.draw(element([1, 2, 3] as const)),
              ended: source.draw(element(["complete", "overBudget", "refused"] as const)),
              planning: source.draw(element(["cold", "warm"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "plans.ts's header: each planned step's advice set local to the transaction before it is planned cold, then warm, the first planning the watchdog stops or PostgreSQL refuses ending the action at its step",
            },
            suite: "plan-budget/steps-measured",
          },
          ({ at, ended, planning }, c) =>
            Effect.gen(function* measuredSteps() {
              const calls: (readonly (number | string)[])[] = [];
              const planned = new Set<string>();
              const answered = (sql: string): Answer => {
                const step = steps.findIndex((each) => each.sql === sql);
                const plannedAs = planned.has(sql) ? "warm" : "cold";

                planned.add(sql);

                if (step !== at || plannedAs !== planning) {
                  return { kind: "planned", planning: planningOf(10) };
                }

                switch (ended) {
                  case "complete": {
                    return { kind: "planned", planning: planningOf(10) };
                  }
                  case "overBudget": {
                    return { kind: "overBudget" };
                  }
                  case "refused": {
                    return { detail: "ERROR: out of memory", kind: "refused" };
                  }
                }
              };
              const measured = yield* stepsMeasured(steps, budgetMs, {
                advise: (advice) =>
                  Effect.sync(() => {
                    calls.push(["advise", advice]);
                  }),
                plan: (sql, limitMs) =>
                  Effect.sync(() => {
                    calls.push(["plan", sql, limitMs]);

                    return answered(sql);
                  }),
                run: (sql, step) =>
                  Effect.sync(() => {
                    calls.push(["run", sql, step]);
                  }),
              });
              const expected: { calls: (readonly (number | string)[])[]; plans: number[] } = {
                calls: [],
                plans: [],
              };
              let coldMs = 0;
              let end = "complete";

              for (const [step, each] of steps.entries()) {
                if (each.kind === "run") {
                  expected.calls.push(["run", each.sql, step]);
                  continue;
                }

                const stops = step === at && ended !== "complete";

                expected.calls.push(["advise", each.advice], ["plan", each.sql, budgetMs - coldMs]);

                if (stops && planning === "cold") {
                  end = `${ended} at ${String(step)}`;
                  break;
                }

                expected.calls.push(["plan", each.sql, budgetMs]);

                if (stops) {
                  end = `${ended} at ${String(step)}`;
                  break;
                }

                coldMs += 10;
                expected.plans.push(step);
              }

              c.note(ended === "complete" ? "complete" : `stopped ${planning}`);
              assert.deepStrictEqual(
                {
                  calls,
                  end:
                    measured.end.kind === "complete"
                      ? "complete"
                      : `${measured.end.kind} at ${String(measured.end.step)}`,
                  plans: measured.plans.map(({ step }) => step),
                },
                { ...expected, end },
              );
            }),
        ),
      ),
  );
});
