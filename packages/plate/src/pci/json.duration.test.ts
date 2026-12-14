/**
 * The Appendix C JSON binding's durations (`#plate/pci/json.ts`, J1), their sign: a negative
 * duration is written with its minus sign before the `P`, and read so, never inside the time part.
 *
 * The oracle is the lexical space of XML Schema's `xs:duration`, which QTI's `duration` is and
 * which ISO 8601's extended form shares, transcribed here: `-?P` then the date and time parts, so
 * `-PT5S` is five seconds before and `PT-5S` is no duration (XML Schema 1.1 Part 2, 3.3.6.1: "The
 * lexical representation ... is ... a minus sign, if present ... followed by 'P'").
 *
 * @module
 * @see https://www.w3.org/TR/xmlschema11-2/#duration
 */
import { assert, describe, it } from "@effect/vitest";
import { Result } from "effect";
import { single } from "@qti-pie/processing/value.ts";
import { fromPciJson, toPciJson } from "#plate/pci/json.ts";

/**
 * Read a `base` duration, the seconds it names or the refusal's reason.
 *
 * @param written The duration as JSON writes it.
 * @returns The seconds, or the reason it is refused.
 */
const secondsOf = (written: string): number | string =>
  Result.match(
    fromPciJson({ base: { duration: written } }, { baseType: "duration", cardinality: "single" }),
    {
      onFailure: (refused) => refused.reason,
      onSuccess: (value) =>
        value.kind === "single" && value.base === "duration" ? value.value : "not a duration",
    },
  );

describe("a PCI duration's sign", () => {
  it("is written before the P", () => {
    assert.deepStrictEqual(
      [-5, -0.5, 5, Number.NEGATIVE_INFINITY].map((seconds) =>
        toPciJson(single("duration", seconds)),
      ),
      [
        { base: { duration: "-PT5S" } },
        { base: { duration: "-PT0.5S" } },
        { base: { duration: "PT5S" } },
        { base: { duration: "-PTINFS" } },
      ],
    );
  });

  it("is read before the P, in the seconds form and the day-time form, and refused inside the time part", () => {
    assert.deepStrictEqual(
      ["-PT5S", "-PT0.5S", "-P1D", "-P1DT1H", "-P2W", "PT5S", "PT-5S", "P-1D", "-P1Y"].map(
        secondsOf,
      ),
      [-5, -0.5, -86_400, -90_000, -1_209_600, 5, "malformed", "malformed", "duration-calendar"],
    );
  });
});
