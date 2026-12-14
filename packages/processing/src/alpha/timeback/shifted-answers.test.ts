/**
 * The shifted reading of a recorded answer (`shiftedAnswers`) against integer arithmetic: over
 * every posted value and nonzero offset of a set of thousandths, written plain, signed or padded
 * with zeros, a shifted response's value is the decimal of the two integers' sum, and every other
 * response and every text that is no decimal is kept as written.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { regex } from "arkregex";
import { shiftedAnswers } from "#processing/alpha/timeback/shifted-answers.ts";

/**
 * A number of thousandths as the canonical decimal text of its value: no trailing fraction zeros,
 * no point where none remain.
 *
 * @param value - The thousandths.
 * @returns The text.
 */
const canonicalOf = (value: number): string => {
  const digits = String(Math.abs(value)).padStart(4, "0");
  const fraction = digits.slice(-3).replace(regex("0+$"), "");

  return `${value < 0 ? "-" : ""}${digits.slice(0, -3)}${fraction === "" ? "" : `.${fraction}`}`;
};

/**
 * A number of thousandths as a decimal text of three fraction digits, as a player may post it.
 *
 * @param value - The thousandths.
 * @returns The text.
 */
const thousandthsOf = (value: number): string => {
  const digits = String(Math.abs(value)).padStart(4, "0");

  return `${value < 0 ? "-" : ""}${digits.slice(0, -3)}.${digits.slice(-3)}`;
};

describe("shiftedAnswers", () => {
  it.effect(
    "adds a shifted response's offset to a posted decimal exactly, and keeps the rest",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every posted value and nonzero offset of a set of thousandths, each written plain, signed and zero-padded, single and listed",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"negative" | "positive" | "zero">([
              "negative",
              "positive",
              "zero",
            ]),
            generator: (source) => ({
              listed: source.draw(element([false, true] as const)),
              offset: source.draw(element([-2500, -1, 500, 1500, 3000] as const)),
              posted: source.draw(element([-15_000, -1500, -1, 0, 1, 1500, 2500, 12_345] as const)),
              written: source.draw(element(["plain", "signed", "padded"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the decimal of the integer sum of thousandths",
            },
            suite: "processing/shifted-answers",
          },
          ({ listed, offset, posted, written }, c) =>
            Effect.sync(() => {
              const sum = posted + offset;
              c.note(sum < 0 ? "negative" : sum === 0 ? "zero" : "positive");
              const text =
                written === "plain"
                  ? thousandthsOf(posted)
                  : written === "signed"
                    ? posted < 0
                      ? thousandthsOf(posted)
                      : `+${thousandthsOf(posted)}`
                    : `${thousandthsOf(posted)}000`;
              const shifts = [{ offset: thousandthsOf(offset), response: "SLIDER" }];
              const answer = shiftedAnswers(shifts, {
                OTHER: "1.5",
                SLIDER: listed ? [text, "about three"] : text,
              });

              assert.deepStrictEqual(
                answer["SLIDER"],
                listed ? [canonicalOf(sum), "about three"] : canonicalOf(sum),
              );
              assert.strictEqual(answer["OTHER"], "1.5", "an unshifted response is kept");
            }),
        ),
      ),
  );
});
