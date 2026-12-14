/**
 * A call read as a student action's: its answer passes, its failure is the action's, naming the
 * call and stating the failure, and its defect or interruption passes as it is, no call refused.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Exit, Formatter } from "effect";
import type { Cause } from "effect";
import type { StudentCallFailed } from "#plan-budget/actions.ts";
import { read } from "#plan-budget/calls.ts";

/**
 * What the call's failure states.
 */
const refusal = "the login refused the call";

/**
 * What the call's defect is.
 */
const defect = "the call's own bug";

describe("a call read as a student action's", () => {
  it.effect(
    "answers its answer, fails as the action's where it fails, and passes a defect or an interruption as it is",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a call that answers, fails, dies or is interrupted",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"answered" | "died" | "failed" | "interrupted">([
              "answered",
              "died",
              "failed",
              "interrupted",
            ] as const),
            generator: (source) => ({
              ended: source.draw(element(["answered", "died", "failed", "interrupted"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "Effect's error model: mapError maps a failure of the error channel, and a defect or an interruption, which no caller recovers from as an error, passes it untouched",
            },
            suite: "plan-budget/call-read",
          },
          ({ ended }, c) =>
            Effect.gen(function* callRead() {
              c.note(ended);
              const called = ((): Effect.Effect<string, string> => {
                switch (ended) {
                  case "answered": {
                    return Effect.succeed("answer");
                  }
                  case "died": {
                    return Effect.die(defect);
                  }
                  case "failed": {
                    return Effect.fail(refusal);
                  }
                  case "interrupted": {
                    return Effect.interrupt;
                  }
                }
              })();
              const exit = yield* Effect.exit(read("grizzle_answer", called));
              const reasonOf = (reason: Cause.Reason<StudentCallFailed>): string => {
                switch (reason._tag) {
                  case "Die": {
                    return `died: ${String(reason.defect)}`;
                  }
                  case "Fail": {
                    assert.include(reason.error.outcome, refusal);

                    return `failed as the action's: ${reason.error.call}`;
                  }
                  case "Interrupt": {
                    return "interrupted";
                  }
                }
              };
              const reasons = Exit.match(exit, {
                onFailure: (cause) => cause.reasons.map(reasonOf),
                onSuccess: (value) => [`answered: ${value}`],
              });

              assert.deepStrictEqual(reasons, [
                {
                  answered: "answered: answer",
                  died: `died: ${defect}`,
                  failed: "failed as the action's: grizzle_answer",
                  interrupted: "interrupted",
                }[ended],
              ]);
            }),
        ),
      ),
  );
});
