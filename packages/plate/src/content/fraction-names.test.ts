/**
 * The names of common fractions, as a formula's assistive name says them (`formulaText` in
 * `#plate/content/text.ts`): each read back by a reader of English number words written here, from
 * the words alone, which knows nothing of the table that wrote them.
 *
 * - FN1: every fraction of numerator 0 to 20 and denominator 2 to 20, written as MathML's `mfrac` of
 *   two `mn`, is said in words alone, no digit among them, and the words read back to the same
 *   numerator and denominator, singular after one and plural after any other.
 * - FN2: the recordings' own names: 3 over 4 is "three fourths", 1 over 2 "one half", 2 over 3 "two
 *   thirds", and a fraction past the table, or of no whole number, keeps its tokens.
 *
 * Kill: saying a fraction by its tokens, "3 4", fails FN1 at its first case.
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import type { MathChild } from "#plate/content/mathml.ts";
import { formulaText } from "#plate/content/text.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * An `mn` holding a text.
 *
 * @param text The text.
 * @returns The `mn`.
 */
const mn = (text: string): MathChild<never> => ({
  attributes: [],
  children: [{ kind: "text", text }],
  kind: "element",
  local: "mn",
});

/**
 * A formula of one fraction, `mfrac` of two `mn`, as the MathML module reads it.
 *
 * @param numerator The numerator's text.
 * @param denominator The denominator's text.
 * @returns The `math` element.
 */
const fraction = (numerator: string, denominator: string) => ({
  attributes: [],
  children: [
    {
      attributes: [],
      children: [mn(numerator), mn(denominator)],
      kind: "element",
      local: "mfrac",
    } satisfies MathChild<never>,
  ],
});

/**
 * The cardinals below twenty, by value, as English writes them.
 */
const small: readonly string[] = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

/**
 * The tens, by value.
 */
const decades: ReadonlyMap<string, number> = new Map([
  ["twenty", 20],
  ["thirty", 30],
]);

/**
 * Read a cardinal of the box, below forty: one word, or a ten and a unit joined by a hyphen.
 *
 * @param word The word.
 * @returns Its value, undefined for a word that is none.
 */
const cardinal = (word: string): number | undefined => {
  const [ten, unit] = word.split("-");
  const at = small.indexOf(word);

  if (at !== -1) {
    return at;
  }

  const tensValue = decades.get(ten ?? "");
  const unitValue = small.indexOf(unit ?? "");

  return tensValue === undefined ? undefined : tensValue + (unit === undefined ? 0 : unitValue);
};

/**
 * The ordinals English does not make by adding `th` to the cardinal, by the cardinal.
 */
const ordinals: ReadonlyMap<string, string> = new Map([
  ["half", "two"],
  ["first", "one"],
  ["second", "two"],
  ["third", "three"],
  ["fifth", "five"],
  ["eighth", "eight"],
  ["ninth", "nine"],
  ["twelfth", "twelve"],
  ["twentieth", "twenty"],
]);

/**
 * Read a denominator's word: its singular, an irregular ordinal or a cardinal with `th`, and
 * whether it was plural.
 *
 * @param word The word.
 * @returns Its value and whether it was plural, undefined for a word that is none.
 */
const denominatorOf = (
  word: string,
): { readonly plural: boolean; readonly value: number } | undefined => {
  const plural = word.endsWith("s");
  const singular = word === "halves" ? "half" : word.slice(0, plural ? -1 : undefined);
  const hyphen = singular.lastIndexOf("-");
  const head = singular.slice(0, hyphen + 1);
  const last = singular.slice(hyphen + 1);
  const base = ordinals.get(last) ?? (last.endsWith("th") ? last.slice(0, -2) : undefined);
  const value = base === undefined ? undefined : cardinal(`${head}${base}`);

  return value === undefined ? undefined : { plural, value };
};

/**
 * Every fraction of the box: numerator 0 to 20, denominator 2 to 20.
 */
const fractions: Gen<readonly [number, number]> = (source) => [
  int(0, 20)(source),
  int(2, 20)(source),
];

/**
 * The cases of {@link fractions}: 21 numerators by 19 denominators.
 */
const FRACTIONS = 21 * 19;

describe("the names of common fractions", () => {
  it.effect(
    `FN1: every fraction of the box is said in words that read back: ${String(FRACTIONS)}`,
    (ctx) =>
      Effect.andThen(
        boxHolds(fractions, FRACTIONS),
        searched(
          ctx,
          exhaust(
            {
              box: "every mfrac of two mn, numerator 0 to 20 and denominator 2 to 20",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: fractions,
              literal: ([numerator, denominator]) => `${String(numerator)}/${String(denominator)}`,
              oracle: {
                kind: "specification",
                name: "English's reading of a common fraction, its numerator's cardinal and its denominator's ordinal, plural after any numerator but one, as the forms' recordings say it",
              },
              suite: "plate/content/fraction-names",
            },
            ([numerator, denominator]) =>
              Effect.sync(() => {
                const said = formulaText(fraction(String(numerator), String(denominator)));
                const words = said.split(" ");

                assert.notMatch(said, regex("[0-9]", "u"), `said by its digits: ${said}`);
                assert.strictEqual(words.length, 2, said);
                assert.strictEqual(cardinal(words[0] ?? ""), numerator, said);
                assert.deepStrictEqual(denominatorOf(words[1] ?? ""), {
                  plural: numerator !== 1,
                  value: denominator,
                });
              }),
          ),
        ),
      ),
  );

  it("FN2: the recordings' own names, and a fraction the table does not name keeps its tokens", () => {
    assert.strictEqual(formulaText(fraction("3", "4")), "three fourths");
    assert.strictEqual(formulaText(fraction("1", "2")), "one half");
    assert.strictEqual(formulaText(fraction("2", "3")), "two thirds");
    assert.strictEqual(formulaText(fraction("21", "100")), "twenty-one hundredths");
    assert.strictEqual(formulaText(fraction("1", "21")), "one twenty-first");
    assert.strictEqual(formulaText(fraction("3", "1")), "3 1");
    assert.strictEqual(formulaText(fraction("x", "4")), "x 4");
    assert.strictEqual(formulaText(fraction("1.5", "4")), "1.5 4");
  });
});
