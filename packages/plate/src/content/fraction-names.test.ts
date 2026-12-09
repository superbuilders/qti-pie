/**
 * The names of common fractions, as a formula's assistive name says them (`formulaText` in
 * `#plate/content/text.ts`): each read back by a reader of English number words written here, from
 * the words alone, which knows nothing of the table that wrote them.
 *
 * - FN1, injective over the whole table: every fraction of numerator 0 to 999 and denominator 2 to
 *   100, written as MathML's `mfrac` of two `mn`, is said in words alone, no digit among them, and
 *   its words read back to the same numerator and denominator, singular after one and plural after
 *   any other, the denominator its last word. A name that reads back to its own fraction alone is
 *   the name of no other, so no two fractions of the table share one.
 * - FN2, the edge of the table: past it, a numerator of 1000 or a denominator of 0, 1 or 101, the
 *   fraction keeps its tokens, and so do one of no whole number and one drawn with no line, a
 *   binomial (`linethickness` 0, with or without a unit; MathML 3 §3.3.2.2), while a line of any
 *   other thickness is a fraction; an operand alone in an `mrow` is read as itself; and the
 *   recordings' own names: 3 over 4 is "three fourths", 1 over 2 "one half", 2 over 3 "two
 *   thirds".
 * - FN4, a mixed number: every whole number 0 to 999 written as an `mn` right before a fraction, with
 *   no operator between, is said "<whole> and <fraction>", read back to its whole number, and one
 *   with an `mo` between keeps its digits and its operator.
 * - FN5, rows alone: a whole number then a fraction as the two children of each row element is a
 *   mixed number, and as the two operands of each positional schema (`msup`, `mfrac`, `mroot`, a
 *   script) is no mixed number, its 2 said apart: 2 raised to the three fourths power, the three
 *   fourths root of 2.
 * - FN6, a token's whitespace: an `mn` sheds the space, tab, line feed and carriage return at its
 *   ends, MathML's whitespace, and nothing else, so one padded with a no-break space is no whole
 *   number and keeps its tokens (MathML 3 §2.1.7).
 *
 * Kills: a mixed number formed among a schema's operands fails FN5 at `mfrac`; saying a mixed
 * number's whole number by its digits beside its fraction ("2 three fourths")
 * fails FN4; saying a fraction by its tokens, "3 4", fails FN1 at its first case; a misspelt ten
 * ("fourty") fails FN1 at its numerator 40; a table past its reach (1000) or one without the `mrow`
 * read or the line's thickness read fails FN2.
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { dictionary, word as wordOf } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element, int } from "@bjornpagen/testing/gen";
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
 * A formula of one fraction, `mfrac` of two operands, as the MathML module reads it.
 *
 * @param numerator The numerator.
 * @param denominator The denominator.
 * @param attributes The `mfrac`'s attributes.
 * @returns The `math` element.
 */
const fractionOf = (
  numerator: MathChild<never>,
  denominator: MathChild<never>,
  attributes: readonly { readonly name: string; readonly value: string }[],
) => ({
  attributes: [],
  children: [
    {
      attributes,
      children: [numerator, denominator],
      kind: "element",
      local: "mfrac",
    } satisfies MathChild<never>,
  ],
});

/**
 * A formula of one fraction of two `mn`.
 *
 * @param numerator The numerator's text.
 * @param denominator The denominator's text.
 * @returns The `math` element.
 */
const fraction = (numerator: string, denominator: string) =>
  fractionOf(mn(numerator), mn(denominator), []);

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
  ["forty", 40],
  ["fifty", 50],
  ["sixty", 60],
  ["seventy", 70],
  ["eighty", 80],
  ["ninety", 90],
]);

/**
 * Read one word of a cardinal below a hundred: a unit or a teen, a ten, or a ten and a unit joined
 * by a hyphen.
 *
 * @param word The word.
 * @returns Its value, undefined for a word that is none.
 */
const belowHundred = (word: string): number | undefined => {
  const at = small.indexOf(word);

  if (at !== -1) {
    return at;
  }

  const [ten = "", unit, ...rest] = word.split("-");
  const tensValue = decades.get(ten);

  if (tensValue === undefined || rest.length > 0) {
    return undefined;
  }

  if (unit === undefined) {
    return tensValue;
  }

  const unitValue = small.indexOf(unit);

  return unitValue < 1 || unitValue > 9 ? undefined : tensValue + unitValue;
};

/**
 * Read a cardinal below a thousand: a number below a hundred, or a unit and "hundred", then a
 * number below a hundred other than zero, or nothing.
 *
 * @param words The words.
 * @returns Its value, undefined for words that are none.
 */
const cardinal = (words: readonly string[]): number | undefined => {
  if (words.length === 1) {
    return belowHundred(words[0] ?? "");
  }

  const [unit = "", hundred, ...rest] = words;
  const hundreds = small.indexOf(unit);

  if (hundred !== "hundred" || hundreds < 1 || hundreds > 9 || rest.length > 1) {
    return undefined;
  }

  if (rest.length === 0) {
    return hundreds * 100;
  }

  const tail = belowHundred(rest[0] ?? "");

  return tail === undefined || tail === 0 ? undefined : hundreds * 100 + tail;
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
  ["hundredth", "hundred"],
]);

/**
 * Read a denominator's word: its singular, an irregular ordinal, a ten's `ieth` or a cardinal with
 * `th`, and whether it was plural.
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
  const irregular = ordinals.get(last);
  const base =
    irregular ??
    (last.endsWith("ieth") ? `${last.slice(0, -4)}y` : undefined) ??
    (last.endsWith("th") ? last.slice(0, -2) : undefined);
  if (base === undefined) {
    return undefined;
  }

  const value = base === "hundred" && head === "" ? 100 : belowHundred(`${head}${base}`);

  return value === undefined ? undefined : { plural, value };
};

/**
 * Every denominator of the table, each case checking every numerator of the table over it.
 */
const denominators = int(2, 100);

/**
 * The cases of {@link denominators}.
 */
const DENOMINATORS = 99;

/**
 * An `mfrac`'s `linethickness`, as the MathML module reads an attribute.
 */
interface Thickness {
  readonly name: "linethickness";
  readonly value: string;
}

/**
 * The number a length writes before its unit, none for a named thickness.
 */
const lengthNumber = regex("^[0-9.]+", "u");

/**
 * Each `linethickness` of the box: none, each of MathML 3's named thicknesses, and zero (bare, with
 * a point and with a leading point), one half, one, and three that end in zero but are none (10,
 * 2.0, 1.50), in each unit of MathML's lengths and bare.
 */
const thicknesses: Gen<readonly Thickness[]> = (source) => {
  const kind = element(["none", "named", "length"] as const)(source);

  if (kind === "none") {
    return [];
  }

  const value =
    kind === "named"
      ? element(["thin", "medium", "thick"])(source)
      : `${element(["0", "0.0", ".0", "0.5", "1", "10", "2.0", "1.50"])(source)}${element(["", "em", "ex", "px", "in", "cm", "mm", "pt", "pc", "%"])(source)}`;

  return [{ name: "linethickness", value }];
};

/**
 * The cases of {@link thicknesses}: none, three named, and eight numbers by ten units.
 */
const THICKNESSES = 1 + 3 + 8 * 10;

/**
 * Every whole number the table names before a fraction, 0 to 999.
 */
const wholes: Gen<readonly [number, "blank" | "none"]> = (source) => [
  int(0, 999)(source),
  element(["none", "blank"] as const)(source),
];

/**
 * The cases of {@link wholes}: every whole number, with nothing and with blank text between it and
 * its fraction.
 */
const WHOLES = 1000 * 2;

/**
 * A formula of a whole number, what stands between, and a fraction, as the MathML module reads
 * it: an `mn`, the children between, then 3 over 4.
 *
 * @param whole The whole number's text.
 * @param between The children between it and the fraction.
 * @returns The `math` element.
 */
const mixedOf = (whole: string, between: readonly MathChild<never>[]) => ({
  attributes: [],
  children: [mn(whole), ...between, ...fraction("3", "4").children],
});

/**
 * The elements whose children are a row's terms, by MathML 3 §3.1.3.1: `mrow`, the elements that
 * infer one, and the `math` element itself.
 */
const rows: ReadonlySet<string> = new Set([
  "math",
  "menclose",
  "merror",
  "mpadded",
  "mphantom",
  "mrow",
  "msqrt",
  "mstyle",
  "mtd",
]);

/**
 * Each schema a whole number and a fraction may stand in as its two children: every row element,
 * and every MathML 3 schema whose children are positional operands.
 */
const schemata = wordOf(
  dictionary([
    "math",
    "menclose",
    "merror",
    "mpadded",
    "mphantom",
    "mrow",
    "msqrt",
    "mstyle",
    "mtd",
    "mfrac",
    "mmultiscripts",
    "mover",
    "mroot",
    "msub",
    "msubsup",
    "msup",
    "munder",
    "munderover",
  ]),
);

/**
 * What a row element says of 2 then three fourths as its children, a mixed number: a square root's
 * radicand of two terms said between "the square root of" and "end root"
 * (`#plate/content/script-names.ts`), every other row's bare.
 *
 * @param schema The row element.
 * @returns Its words.
 */
const rowSaid = (schema: string): string =>
  schema === "msqrt"
    ? "the square root of two and three fourths end root"
    : "two and three fourths";

/**
 * What each positional schema says of 2 then three fourths as its two operands, its 2 said apart:
 * a script's or a root's spoken structure where its schema takes two operands
 * (`#plate/content/script-names.ts`), its tokens in order where it takes other than two.
 */
const operandsSaid: ReadonlyMap<string, string> = new Map(
  Object.entries({
    mfrac: "2 three fourths",
    mmultiscripts: "2 three fourths",
    mover: "2 with three fourths above",
    mroot: "the three fourths root of 2",
    msub: "2 sub three fourths",
    msubsup: "2 three fourths",
    msup: "2 raised to the three fourths power",
    munder: "2 with three fourths below",
    munderover: "2 three fourths",
  } satisfies Record<string, string>),
);

/**
 * The cases of {@link schemata}: nine row elements and nine positional schemata.
 */
const SCHEMATA = 18;

/**
 * Every numerator of the table, 0 to 999.
 */
const numerators = Array.from({ length: 1000 }, (_, at) => at);

describe("the names of common fractions", () => {
  it.effect(
    `FN1: every fraction of the table is said in words that read back to it alone: ${String(DENOMINATORS)} denominators by 1000 numerators`,
    (ctx) =>
      Effect.andThen(
        boxHolds(denominators, DENOMINATORS),
        searched(
          ctx,
          exhaust(
            {
              box: "every mfrac of two mn, numerator 0 to 999 and denominator 2 to 100, the whole table",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: denominators,
              literal: (denominator) => `n/${String(denominator)}`,
              oracle: {
                kind: "specification",
                name: "English's reading of a common fraction, its numerator's cardinal and its denominator's ordinal, plural after any numerator but one, as the forms' recordings say it, read back by a parser of number words",
              },
              suite: "plate/content/fraction-names",
            },
            (denominator) =>
              Effect.sync(() => {
                for (const numerator of numerators) {
                  const said = formulaText(fraction(String(numerator), String(denominator)));
                  const words = said.split(" ");

                  assert.notMatch(said, regex("[0-9]", "u"), `said by its digits: ${said}`);
                  assert.strictEqual(cardinal(words.slice(0, -1)), numerator, said);
                  assert.deepStrictEqual(
                    denominatorOf(words.at(-1) ?? ""),
                    {
                      plural: numerator !== 1,
                      value: denominator,
                    },
                    said,
                  );
                }
              }),
          ),
        ),
      ),
  );

  it("FN2: past the table and a fraction of no whole number keep their tokens; an operand in an mrow is read", () => {
    assert.strictEqual(formulaText(fraction("3", "4")), "three fourths");
    assert.strictEqual(formulaText(fraction("1", "2")), "one half");
    assert.strictEqual(formulaText(fraction("2", "3")), "two thirds");
    assert.strictEqual(formulaText(fraction("1000", "4")), "1000 4");
    assert.strictEqual(formulaText(fraction("3", "101")), "3 101");
    assert.strictEqual(formulaText(fraction("3", "1")), "3 1");
    assert.strictEqual(formulaText(fraction("3", "0")), "3 0");
    assert.strictEqual(formulaText(fraction("x", "4")), "x 4");
    assert.strictEqual(formulaText(fraction("1.5", "4")), "1.5 4");

    const row: MathChild<never> = {
      attributes: [],
      children: [mn("3")],
      kind: "element",
      local: "mrow",
    };

    assert.strictEqual(formulaText(fractionOf(row, mn("4"), [])), "three fourths");
  });

  it.effect(
    `FN3: an mfrac of each line thickness of the box: a fraction where its line is drawn, a binomial where it is none: ${String(THICKNESSES)}`,
    (ctx) =>
      Effect.andThen(
        boxHolds(thicknesses, THICKNESSES),
        searched(
          ctx,
          exhaust(
            {
              box: "linethickness written as each named thickness, as zero, one half, one, 10, 2.0 and 1.50 in each unit MathML lengths take and bare, and as none",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: thicknesses,
              literal: (written) => written.map(({ value }) => value).join("") || "(none)",
              oracle: {
                kind: "specification",
                name: "MathML 3 §3.3.2.2: linethickness is a length or thin, medium or thick, and an mfrac of thickness zero draws no line, a binomial or a stacked pair, which is no fraction",
              },
              suite: "plate/content/fraction-names-thickness",
            },
            (written) =>
              Effect.sync(() => {
                const said = formulaText(fractionOf(mn("5"), mn("2"), written));
                const number = written.flatMap(({ value }) => lengthNumber.exec(value) ?? []);
                const drawn = number.every((digits) => Number(digits) !== 0);

                assert.strictEqual(said, drawn ? "five halves" : "5 2", JSON.stringify(written));
              }),
          ),
        ),
      ),
  );

  it.effect(
    `FN4: a whole number right before a fraction is a mixed number, said with "and": ${String(WHOLES)}`,
    (ctx) =>
      Effect.andThen(
        boxHolds(wholes, WHOLES),
        searched(
          ctx,
          exhaust(
            {
              box: "every mn of 0 to 999 right before an mfrac of 3 over 4, with nothing and with blank text between",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: wholes,
              literal: ([whole, between]) => `${String(whole)} 3/4 (${between})`,
              oracle: {
                kind: "specification",
                name: "English's reading of a mixed number, its whole number's cardinal, \"and\", then its fraction's name, so a listener tells two and three fourths from 2 times three fourths",
              },
              suite: "plate/content/fraction-names-mixed",
            },
            ([whole, between]) =>
              Effect.sync(() => {
                const said = formulaText(
                  mixedOf(String(whole), between === "none" ? [] : [{ kind: "text", text: " " }]),
                );
                const [words = "", fractionPart] = said.split(" and ");

                assert.notMatch(said, regex("[0-9]", "u"), `said by its digits: ${said}`);
                assert.strictEqual(cardinal(words.split(" ")), whole, said);
                assert.strictEqual(fractionPart, "three fourths", said);

                const operator: MathChild<never> = {
                  attributes: [],
                  children: [{ kind: "text", text: "+" }],
                  kind: "element",
                  local: "mo",
                };

                assert.strictEqual(
                  formulaText(mixedOf(String(whole), [operator])),
                  `${String(whole)} + three fourths`,
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `FN5: a mixed number forms among a row's terms alone, never among a schema's operands: ${String(SCHEMATA)}`,
    (ctx) =>
      Effect.andThen(
        boxHolds(schemata, SCHEMATA),
        searched(
          ctx,
          exhaust(
            {
              box: "an mn of 2 then an mfrac of 3 over 4 as the two children of each row element and each positional schema of MathML 3, and as the math element's own",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: schemata,
              literal: (schema) => schema,
              oracle: {
                kind: "specification",
                name: "MathML 3 §3.1.3: an mrow and the elements that infer one lay their children out as a row of terms, where 2 then three fourths is a mixed number; msup, msub, msubsup, munder, mover, munderover, mmultiscripts, mroot and mfrac take positional operands, a base and its script, a radicand and its index, a numerator and its denominator, which no reader joins",
              },
              suite: "plate/content/fraction-names-rows",
            },
            (schema) =>
              Effect.sync(() => {
                const terms = [mn("2"), ...fraction("3", "4").children];
                const said = formulaText(
                  schema === "math"
                    ? { attributes: [], children: terms }
                    : {
                        attributes: [],
                        children: [
                          { attributes: [], children: terms, kind: "element", local: schema },
                        ],
                      },
                );

                assert.strictEqual(
                  said,
                  rows.has(schema) ? rowSaid(schema) : operandsSaid.get(schema),
                  schema,
                );
              }),
          ),
        ),
      ),
  );

  it("FN6: an mn sheds MathML's whitespace at its ends and nothing else, so a no-break space keeps its tokens", () => {
    assert.strictEqual(formulaText(fraction(" \t3\r\n", "\n4 ")), "three fourths");
    assert.strictEqual(formulaText(fraction("\u00A03", "4")), "\u00A03 4");
    assert.strictEqual(formulaText(fraction("3", "4\u2003")), "3 4\u2003");
  });
});
