/**
 * A Slider's range (`#plate/interactions/slider.ts`, `rangeOf`): a slider moves between at least
 * two values, so one whose scale holds one value or none, its upper bound not above its lower or
 * its steps reaching nothing above the lower bound, offers the child no answer to set: it has no
 * range, and the module reads it as the notice naming its `upper-bound`, in place of a slider whose
 * scale has no span.
 *
 * Over every Slider of a few bounds and steps under both base types. The oracle counts the values
 * the slider can hold by brute force, from the information model's reading of its attributes
 * (5.134): under an `integer` binding the lower bound rounds down, the upper bound up and a slider
 * with no `step` steps by 1; under a `float` binding the bounds are as written and a slider with no
 * `step` moves on a continuous scale, every value between its bounds; a slider with a `step` holds
 * each value from its lower bound by that step that does not pass its upper bound.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { rangeOf } from "#plate/interactions/slider.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * The lower bounds a case writes.
 */
const lowers = ["-1", "0", "0.5"] as const;

/**
 * The upper bounds a case writes.
 */
const uppers = ["-1", "0", "0.5", "1", "2"] as const;

/**
 * The steps a case writes, `none` for no `step`.
 */
const steps = ["none", "0.5", "1", "3"] as const;

/**
 * One case: a Slider's bound base type, its bounds and its step, as written.
 */
interface Case {
  readonly baseType: "float" | "integer";
  readonly lower: (typeof lowers)[number];
  readonly step: (typeof steps)[number];
  readonly upper: (typeof uppers)[number];
}

/**
 * Draw one case.
 *
 * @param source The source drawn from.
 * @returns The case.
 */
const cases: Gen<Case> = (source) => ({
  baseType: source.draw(element(["integer", "float"] as const)),
  lower: source.draw(element(lowers)),
  step: source.draw(element(steps)),
  upper: source.draw(element(uppers)),
});

/**
 * How many cases the box holds: 2 base types by 3 lower bounds by 5 upper bounds by 4 steps.
 */
const CASES = 2 * 3 * 5 * 4;

/**
 * Count, by brute force, whether a case's slider holds more than one value (the module comment's
 * reading of 5.134).
 *
 * @param slider The case.
 * @returns Whether it holds two values or more.
 */
const movesOf = (slider: Case): boolean => {
  const integer = slider.baseType === "integer";
  const lower = integer ? Math.floor(Number(slider.lower)) : Number(slider.lower);
  const upper = integer ? Math.ceil(Number(slider.upper)) : Number(slider.upper);
  const step = slider.step === "none" ? (integer ? 1 : 0) : Number(slider.step);

  if (step === 0) {
    return upper > lower;
  }

  let held = 0;

  for (let value = lower; value <= upper; value += step) {
    held += 1;
  }

  return held >= 2;
};

describe("a Slider's range", () => {
  it.effect(
    `is none exactly when the slider holds one value or none: ${String(CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(cases, CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every Slider bound to an integer or a float response, of a lower bound of -1, 0 or 0.5, an upper bound of -1, 0, 0.5, 1 or 2, and no step or a step of 0.5, 1 or 3",
              caseHang,
              coverage: requiredInSpace<"moves" | "still">(["moves", "still"]),
              generator: cases,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI 3.0 information model 5.134: the values a slider holds, its bounds rounded outward under an integer binding, its steps from the lower bound, a float slider with no step continuous; counted by brute force",
              },
              suite: "plate/interactions/slider-range",
            },
            (slider, c) =>
              Effect.sync(() => {
                const moves = movesOf(slider);
                const range = rangeOf(slider.baseType, {
                  lower: Number(slider.lower),
                  step: slider.step === "none" ? Option.none() : Option.some(Number(slider.step)),
                  upper: Number(slider.upper),
                });

                c.note(moves ? "moves" : "still");
                assert.strictEqual(Option.isSome(range), moves);
              }),
          ),
        ),
      ),
  );
});
