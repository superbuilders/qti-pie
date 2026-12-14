/**
 * An action's steps measured on its session: each planned step under the plan advice its call's
 * transaction is planned under, set before its plans, cold then warm, and the first planning the
 * watchdog stops or PostgreSQL refuses ending the action at its step and planning, and a cold
 * planning that answered past what was left of the bar ending it there too.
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
 * An action's steps: SET CONSTRAINTS IMMEDIATE run where it stands, and three statements, each
 * under its call's advice, one of them under none.
 */
const steps = [
  {
    bytes: 29,
    kind: "run",
    name: "grizzle_i",
    sent: "immediate",
    sql: "SET CONSTRAINTS ALL IMMEDIATE",
  },
  {
    advice: "SEQ_SCAN(a)",
    bytes: 8,
    kind: "plan",
    name: "grizzle_a",
    sent: "read",
    sql: "SELECT 1",
  },
  { advice: "", bytes: 8, kind: "plan", name: "grizzle_c", sent: "check", sql: "SELECT 2" },
  {
    advice: "INDEX_SCAN(b b_key)",
    bytes: 8,
    kind: "plan",
    name: "grizzle_b",
    sent: "write",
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
    "plan each step under its own advice, set before its plans, cold then warm, and end at the first planning stopped, refused or past the bar, cold kept apart from warm",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a run step and three statements, each cold planning of 10 or 45 ms of CPU, every planning answered, or one stopped or refused, cold or warm",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<
              "complete" | "past the bar" | "stopped cold" | "stopped warm"
            >(["complete", "past the bar", "stopped cold", "stopped warm"] as const),
            generator: (source) => ({
              at: source.draw(element([1, 2, 3] as const)),
              coldMs: source.draw(element([10, 45] as const)),
              ended: source.draw(element(["complete", "overBudget", "refused"] as const)),
              planning: source.draw(element(["cold", "warm"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "plans.ts's header: each planned step's advice set local to the transaction before it is planned cold, then warm, the action failing at the step where its cold planning has run longer on a CPU than the bar, or the watchdog stops or PostgreSQL refuses a planning",
            },
            suite: "plan-budget/steps-measured",
          },
          ({ at, coldMs, ended, planning }, c) =>
            Effect.gen(function* measuredSteps() {
              const calls: (readonly (number | string)[])[] = [];
              const planned = new Set<string>();
              const answered = (sql: string): Answer => {
                const step = steps.findIndex((each) => each.sql === sql);
                const plannedAs = planned.has(sql) ? "warm" : "cold";

                planned.add(sql);

                const answer = {
                  kind: "planned",
                  planning: planningOf(plannedAs === "cold" ? coldMs : 1),
                } as const;

                if (step !== at || plannedAs !== planning) {
                  return answer;
                }

                switch (ended) {
                  case "complete": {
                    return answer;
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
              let spentMs = 0;
              let end = "complete";

              for (const [step, each] of steps.entries()) {
                if (each.kind === "run") {
                  expected.calls.push(["run", each.sql, step]);
                  continue;
                }

                const stops = step === at && ended !== "complete";

                expected.calls.push(
                  ["advise", each.advice],
                  ["plan", each.sql, budgetMs - spentMs],
                );

                if (stops && planning === "cold") {
                  c.note("stopped cold");
                  end = `${ended} at ${String(step)}, cold`;
                  break;
                }

                spentMs += coldMs;

                if (spentMs > budgetMs) {
                  c.note("past the bar");
                  end = `overBudget at ${String(step)}, cold`;
                  break;
                }

                expected.calls.push(["plan", each.sql, budgetMs]);

                if (stops) {
                  c.note("stopped warm");
                  end = `${ended} at ${String(step)}, warm`;
                  break;
                }

                expected.plans.push(step);
              }

              if (end === "complete") {
                c.note("complete");
              }

              assert.deepStrictEqual(
                {
                  calls,
                  end:
                    measured.end.kind === "complete"
                      ? "complete"
                      : `${measured.end.kind} at ${String(measured.end.step)}, ${measured.end.planning}`,
                  plans: measured.plans.map(({ step }) => step),
                },
                { ...expected, end },
              );
            }),
        ),
      ),
  );
});
