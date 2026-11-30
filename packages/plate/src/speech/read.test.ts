/**
 * The reading's suites, each against an oracle written apart from it: number words read back by
 * their own rule, ordinals and fractions named by English's ordinal of each word, the characters a
 * text may hold listed here, and fixed examples of each rule family, every text invented for the
 * suite.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element, int, map } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { regex } from "arkregex";
import { Duration, Effect } from "effect";
import { isSayable, read } from "#plate/speech/read.ts";
import type { Read } from "#plate/speech/read.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case of a search here may run before it is stopped and reported.
 */
const caseHang = Duration.seconds(30);

/**
 * The value of each word a number's words are made of.
 */
const WORD_VALUES: ReadonlyMap<string, number> = new Map([
  ["eight", 8],
  ["eighteen", 18],
  ["eighty", 80],
  ["eleven", 11],
  ["fifteen", 15],
  ["fifty", 50],
  ["five", 5],
  ["forty", 40],
  ["four", 4],
  ["fourteen", 14],
  ["nine", 9],
  ["nineteen", 19],
  ["ninety", 90],
  ["one", 1],
  ["seven", 7],
  ["seventeen", 17],
  ["seventy", 70],
  ["six", 6],
  ["sixteen", 16],
  ["sixty", 60],
  ["ten", 10],
  ["thirteen", 13],
  ["thirty", 30],
  ["three", 3],
  ["twelve", 12],
  ["twenty", 20],
  ["two", 2],
  ["zero", 0],
]);

/**
 * Read number words back, the rule written apart from the code: each word's value added to its
 * thousand, a "hundred" multiplying what came before it in its thousand, a "thousand" closing the
 * thousand; an unknown word reads as no number.
 *
 * @param words The words, lower case, hyphens and spaces between them.
 * @returns The number they say.
 */
const valueOf = (words: string): number => {
  let total = 0;
  let current = 0;
  for (const word of words.replaceAll("-", " ").split(" ")) {
    if (word === "hundred") {
      current *= 100;
    } else if (word === "thousand") {
      total += current * 1000;
      current = 0;
    } else {
      current += WORD_VALUES.get(word) ?? Number.NaN;
    }
  }

  return total + current;
};

/**
 * A script's words as a number's are written: lower case, with no closing full stop.
 *
 * @param script The script.
 * @returns Its words.
 */
const wordsOf = (script: string): string => script.toLowerCase().replace(regex("\\.$", "u"), "");

/**
 * Give the words read says for a text it must say.
 *
 * @param text The text.
 * @returns Its script's words, lower case, or "" where it is refused.
 */
const saidWords = (text: string): string => {
  const said = read(text);

  return said.ok ? wordsOf(said.script) : "";
};

/**
 * Give what a refusal names, or "" where the text is said.
 *
 * @param said A reading.
 * @returns The refused character, or "".
 */
const refusalOf = (said: Read): string => (said.ok ? "" : said.character);

/**
 * Tell whether a number below a thousand has tens and ones both, which its words join with a
 * hyphen ("fifty-eight").
 *
 * @param n A whole number from 0 to 999.
 * @returns Whether its last two digits are above twenty and not a round ten.
 */
const hasTensAndOnes = (n: number): boolean => n % 100 > 20 && n % 10 !== 0;

/**
 * The situations of the number box: a number below twenty, of tens and ones, of hundreds, of
 * thousands.
 */
const numberSituations = ["below twenty", "tens and ones", "hundreds", "thousands"] as const;

/**
 * A {@link numberSituations} member.
 */
type NumberSituation = (typeof numberSituations)[number];

/**
 * Give the situation of the number box a number reaches.
 *
 * @param n A whole number below a million.
 * @returns Its situation.
 */
const numberSituationOf = (n: number): NumberSituation => {
  if (n >= 1000) {
    return "thousands";
  }

  if (n >= 100) {
    return "hundreds";
  }

  return n >= 20 ? "tens and ones" : "below twenty";
};

/**
 * The thousands of the number box, each case the thousand numbers that share them.
 */
const thousandsCase: Gen<number> = int(0, 999);

/**
 * The situations of the ordinal box: an ordinal written with its own suffix, or another's.
 */
const ordinalSituations = ["its own suffix", "another's"] as const;

/**
 * A {@link ordinalSituations} member.
 */
type OrdinalSituation = (typeof ordinalSituations)[number];

/**
 * The suffixes an ordinal is written with.
 */
const SUFFIXES = ["st", "nd", "rd", "th"] as const;

/**
 * A case of the ordinal box: a number and a suffix, its own or another's.
 */
interface OrdinalCase {
  readonly suffix: (typeof SUFFIXES)[number];
  readonly value: number;
}

/**
 * Draw a case of the ordinal box: every number from 1 to 999 with each suffix.
 */
const ordinalCase: Gen<OrdinalCase> = (source) => ({
  suffix: source.draw(element(SUFFIXES)),
  value: source.draw(int(1, 999)),
});

/**
 * How many cases {@link ordinalCase} draws.
 */
const ORDINAL_CASES = 999 * 4;

/**
 * English's ordinal of each word a cardinal can end with: the spelling an ordinal's last word is
 * held to, and whose last two letters are the suffix its numeral is written with.
 */
const ENGLISH_ORDINALS: ReadonlyMap<string, string> = new Map([
  ["eight", "eighth"],
  ["eighteen", "eighteenth"],
  ["eighty", "eightieth"],
  ["eleven", "eleventh"],
  ["fifteen", "fifteenth"],
  ["fifty", "fiftieth"],
  ["five", "fifth"],
  ["forty", "fortieth"],
  ["four", "fourth"],
  ["fourteen", "fourteenth"],
  ["hundred", "hundredth"],
  ["nine", "ninth"],
  ["nineteen", "nineteenth"],
  ["ninety", "ninetieth"],
  ["one", "first"],
  ["seven", "seventh"],
  ["seventeen", "seventeenth"],
  ["seventy", "seventieth"],
  ["six", "sixth"],
  ["sixteen", "sixteenth"],
  ["sixty", "sixtieth"],
  ["ten", "tenth"],
  ["thirteen", "thirteenth"],
  ["thirty", "thirtieth"],
  ["thousand", "thousandth"],
  ["three", "third"],
  ["twelve", "twelfth"],
  ["twenty", "twentieth"],
  ["two", "second"],
]);

/**
 * Where a number's words break: a space, or the hyphen of its tens and ones.
 */
const WORD_BREAK = regex("(?<=[ \\-])", "u");

/**
 * Give an ordinal's words by English's rule, apart from the code: the cardinal's words (held by the
 * number box) with the last made its English ordinal.
 *
 * @param n A whole number from 1 to 999,999.
 * @returns Its ordinal's words.
 */
const englishOrdinal = (n: number): string => {
  const parts = saidWords(`${n}`).split(WORD_BREAK);
  const last = parts.at(-1) ?? "";

  return `${parts.slice(0, -1).join("")}${ENGLISH_ORDINALS.get(last) ?? "?"}`;
};

/**
 * The situations of the fraction box: one part, several, halves, and a denominator with no part
 * the reading names.
 */
const fractionSituations = ["one part", "several parts", "halves", "no part named"] as const;

/**
 * A {@link fractionSituations} member.
 */
type FractionSituation = (typeof fractionSituations)[number];

/**
 * Give the situation of the fraction box a fraction of a named part reaches.
 *
 * @param numerator Its numerator.
 * @param denominator Its denominator.
 * @returns Its situation.
 */
const fractionSituationOf = (numerator: number, denominator: number): FractionSituation => {
  if (denominator === 2) {
    return "halves";
  }

  return numerator === 1 ? "one part" : "several parts";
};

/**
 * The numerators of the fraction box.
 */
const NUMERATORS = [1, 2, 3, 11, 21, 100, 999] as const;

/**
 * A case of the fraction box: a numerator and a denominator.
 */
interface FractionCase {
  readonly denominator: number;
  readonly numerator: number;
}

/**
 * Draw a case of the fraction box: each of {@link NUMERATORS} over every denominator from 0 to
 * 1,001.
 */
const fractionCase: Gen<FractionCase> = (source) => ({
  denominator: source.draw(int(0, 1001)),
  numerator: source.draw(element(NUMERATORS)),
});

/**
 * How many cases {@link fractionCase} draws.
 */
const FRACTION_CASES = NUMERATORS.length * 1002;

/**
 * The situations of the character box: a character the reading's alphabet holds, or one outside
 * it.
 */
const characterSituations = ["in the alphabet", "outside it"] as const;

/**
 * A {@link characterSituations} member.
 */
type CharacterSituation = (typeof characterSituations)[number];

/**
 * Every character from the space to the end of the enclosed alphanumerics.
 */
const characterCase: Gen<string> = map(int(0x20, 0x24_ff), (code) => String.fromCodePoint(code));

/**
 * The characters a shown text may hold, the rule written apart: letters, digits, white space, the
 * blank's, the signs said, the grouping symbols and a stacked fraction's braces, the root, the
 * absolute value's bars, the segment's bar, the symbols said, primes and quotation marks, the
 * dashes, a bullet and a zero-width space a voice pauses at, a sentence's marks, the cent's and the
 * dollar's signs, the fraction's slash, the superscript digits and minus, and the non-breaking
 * hyphen.
 */
const ALPHABET = regex(
  "^(?:[A-Za-z0-9_□☐▢+−×÷=<>≤≥≠–\\-()\\[\\]{}√|∣‾∠△π%°&′'’‘“”\"—•\\u200b.,?!;:¢$\\/⁰¹²³⁴⁵⁶⁷⁸⁹⁻‑]|\\s)$",
  "u",
);

/**
 * The situations of the sayable box: a text said, or refused.
 */
const sayableSituations = ["said", "refused"] as const;

/**
 * A {@link sayableSituations} member.
 */
type SayableSituation = (typeof sayableSituations)[number];

/**
 * The pieces the sayable box writes texts with: numbers in each form, letters and words, units,
 * signs, groups, structures, marks and asking words.
 */
const TEXT_PIECES = [
  "7",
  "12",
  "1,000",
  "3/4",
  "2.5",
  "$4",
  "x",
  "a",
  "I",
  "cm",
  "in",
  "Put",
  " ",
  "+",
  "−",
  "=",
  "__",
  "(",
  ")",
  "|",
  "√",
  "{",
  "}/{",
  "}",
  "²",
  ":",
  ".",
  "?",
  "'",
  "°",
  "tens",
  "-",
  "ab",
] as const;

/**
 * Every text of 0 to 3 of {@link TEXT_PIECES}, each piece beside each other one in every order.
 */
const textCase: Gen<string> = map(array(element(TEXT_PIECES), { max: 3, min: 0 }), (pieces) =>
  pieces.join(""),
);

/**
 * How many cases {@link textCase} draws.
 */
const TEXT_CASES = 1 + TEXT_PIECES.length + TEXT_PIECES.length ** 2 + TEXT_PIECES.length ** 3;

/**
 * Hold a text to its script.
 *
 * @param text The text.
 * @param script The script it must be said as.
 */
const says = (text: string, script: string): void => {
  const said = read(text);
  assert.deepStrictEqual<unknown>(said.ok ? said.script : said, script, text);
  assert.isTrue(isSayable(script), `“${script}” is sayable`);
};

/**
 * Hold a text to its refusal.
 *
 * @param text The text.
 * @param character What of it the refusal names.
 */
const refuses = (text: string, character: string): void => {
  assert.deepStrictEqual(read(text), { character, ok: false, shown: text }, text);
};

describe("a number's words", () => {
  it.effect(
    "say every whole number below a million, read back by their own rule, with no “and”, hyphenated exactly between tens and ones, its thousands' comma changing nothing: 1,000 cases of 1,000 numbers",
    (ctx) =>
      Effect.andThen(
        boxHolds(thousandsCase, 1000),
        searched(
          ctx,
          exhaust(
            {
              box: "every whole number from 0 to 999,999, written plain and with its thousands' comma",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<NumberSituation>(numberSituations),
              generator: thousandsCase,
              literal: String,
              oracle: {
                kind: "specification",
                name: "American English number words: no “and”, tens and ones hyphenated (“three hundred fifty-eight”), each word's value summed within its thousand",
              },
              suite: "plate/speech/read/number-words",
            },
            (thousands, c) =>
              Effect.sync(() => {
                const seen = new Set<NumberSituation>();
                for (let rest = 0; rest < 1000; rest += 1) {
                  const n = thousands * 1000 + rest;
                  seen.add(numberSituationOf(n));

                  const said = read(`${n}`);
                  assert.isTrue(said.ok, `${n} is said`);

                  const { script } = said;
                  const words = wordsOf(script);
                  assert.isTrue(script.endsWith("."), `${script} ends as a sentence`);
                  assert.isTrue(isSayable(script), `${script} is sayable`);
                  assert.strictEqual(valueOf(words), n, `${words} reads back as ${n}`);
                  assert.notInclude(` ${words} `, " and ", `${words} says no “and”`);
                  assert.strictEqual(
                    words.includes("-"),
                    hasTensAndOnes(thousands) || hasTensAndOnes(rest),
                    `${words} is hyphenated exactly between tens and ones`,
                  );
                  if (n >= 1000) {
                    assert.deepStrictEqual(
                      read(`${thousands},${`${rest}`.padStart(3, "0")}`),
                      said,
                      `${n} with its comma`,
                    );
                  }
                }
                for (const situation of seen) {
                  c.note(situation);
                }
              }),
          ),
        ),
      ),
  );

  it("refuses a number of a million or more", () => {
    refuses("1,000,000", "1000000");
    refuses("2500000", "2500000");
  });
});

describe("an ordinal", () => {
  it.effect(
    `is said as English's ordinal of its number, written with exactly the suffix that ordinal ends with, any other suffix and its own in capitals refused: ${String(ORDINAL_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(ordinalCase, ORDINAL_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every number from 1 to 999 with each of the suffixes st, nd, rd and th",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<OrdinalSituation>(ordinalSituations),
              generator: ordinalCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English ordinals: the cardinal's words with the last made ordinal (“twenty-first”), the numeral's suffix the ordinal word's last two letters",
              },
              suite: "plate/speech/read/ordinals",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const ordinal = englishOrdinal(drawn.value);
                const shown = `${drawn.value}${drawn.suffix}`;
                if (ordinal.slice(-2) === drawn.suffix) {
                  c.note("its own suffix");
                  says(shown, `${ordinal.charAt(0).toUpperCase()}${ordinal.slice(1)}.`);
                  refuses(
                    `${drawn.value}${drawn.suffix.toUpperCase()}`,
                    `${drawn.value}${drawn.suffix.toUpperCase()}`,
                  );
                } else {
                  c.note("another's");
                  refuses(shown, shown);
                }
              }),
          ),
        ),
      ),
  );
});

describe("a fraction", () => {
  it.effect(
    `is said as its numerator's words and its denominator's ordinal, plural unless the numerator is one, a denominator of 2 a half, and refused where its denominator names no part (0, 1, or above a hundred but a thousand): ${String(FRACTION_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(fractionCase, FRACTION_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "the numerators 1, 2, 3, 11, 21, 100 and 999 over every denominator from 0 to 1,001",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<FractionSituation>(fractionSituations),
              generator: fractionCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English fractions: “three eighths”, “one half”, “three halves”, “three hundredths”, a round denominator's leading “one” unsaid; a denominator a voice may hear two ways (“3/120” as “300/20”) refused",
              },
              suite: "plate/speech/read/fractions",
            },
            ({ denominator, numerator }, c) =>
              Effect.sync(() => {
                const shown = `${numerator}/${denominator}`;
                if (denominator < 2 || (denominator > 100 && denominator !== 1000)) {
                  c.note("no part named");
                  refuses(shown, shown);

                  return;
                }

                const part =
                  denominator === 2
                    ? "half"
                    : englishOrdinal(denominator).replace(regex("^one ", "u"), "");
                const parts = part === "half" ? "halves" : `${part}s`;
                c.note(fractionSituationOf(numerator, denominator));

                const words = `${saidWords(`${numerator}`)} ${numerator === 1 ? part : parts}`;
                says(shown, `${words.charAt(0).toUpperCase()}${words.slice(1)}.`);
              }),
          ),
        ),
      ),
  );
});

describe("a character", () => {
  it.effect(
    "outside the reading's alphabet, between two numbers, is refused, naming it; and every text it says is sayable: 9,440 characters",
    (ctx) =>
      Effect.andThen(
        boxHolds(characterCase, 0x24_ff - 0x20 + 1),
        searched(
          ctx,
          exhaust(
            {
              box: "every character from U+0020 to U+24FF, between two numerals",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<CharacterSituation>(characterSituations),
              generator: characterCase,
              literal: (character) => JSON.stringify(character),
              oracle: {
                kind: "specification",
                name: "the reading's rule: a script never holds a sign a voice would read its own way, so a character no rule says is refused",
              },
              suite: "plate/speech/read/characters",
            },
            (character, c) =>
              Effect.sync(() => {
                const said = read(`7 ${character} 2`);
                if (ALPHABET.test(character)) {
                  c.note("in the alphabet");
                  assert.isTrue(!said.ok || isSayable(said.script), JSON.stringify(said));
                } else {
                  c.note("outside it");
                  assert.strictEqual(refusalOf(said), character, `“${character}” is refused`);
                }
              }),
          ),
        ),
      ),
  );
});

/**
 * A hyphen of a number's words, between its tens and its ones ("twenty-one", "forty-first").
 */
const TENS_AND_ONES = regex.as(
  "(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(?:one|two|three|four|five|six|seven|eight|nine|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)",
  "giu",
);

/**
 * A hyphen in a text written against something on both sides ("2-inch"), the only one a script may
 * join two words with.
 */
const JOINED = regex("(?<=\\S)[\\-‑](?=\\S)", "gu");

/**
 * Count the hyphens a script joins words with, but the tens and ones of a number's words, the rule
 * written apart from the code.
 *
 * @param script The script.
 * @returns How many.
 */
const joinedHyphens = (script: string): number =>
  script.replaceAll(TENS_AND_ONES, "").split("-").length - 1;

/**
 * Count the hyphens a text joins with, written against something on both sides.
 *
 * @param text The text.
 * @returns How many.
 */
const textHyphens = (text: string): number => [...text.matchAll(JOINED)].length;

describe("a script", () => {
  it.effect(
    `holds only what a voice says as written, for every text of up to 3 of ${String(TEXT_PIECES.length)} pieces: ${String(TEXT_CASES)} texts`,
    (ctx) =>
      Effect.andThen(
        boxHolds(textCase, TEXT_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every text of 0 to 3 pieces over numbers in each form, letters, words, units, signs, groups, structures and marks",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<SayableSituation>(sayableSituations),
              generator: textCase,
              literal: (text) => JSON.stringify(text),
              oracle: {
                kind: "universal",
                name: "every script holds letters, spaces, apostrophes, hyphens and a sentence's marks alone, starts with a letter and ends with a sentence's end, and joins no more words with a hyphen than the text does (a number's tens and ones aside); a refusal names its text",
              },
              suite: "plate/speech/read/sayable",
            },
            (text, c) =>
              Effect.sync(() => {
                const said = read(text);
                if (said.ok) {
                  c.note("said");
                  assert.isTrue(isSayable(said.script), `${JSON.stringify(text)}: ${said.script}`);
                  assert.match(said.script, regex("[.?!]$", "u"), JSON.stringify(text));
                  assert.isAtMost(
                    joinedHyphens(said.script),
                    textHyphens(text),
                    `${JSON.stringify(text)}: ${said.script} joins no word the text sets apart`,
                  );
                } else {
                  c.note("refused");
                  assert.strictEqual(said.shown, text);
                }
              }),
          ),
        ),
      ),
  );
});

/**
 * The operands a minus sign may follow, each written and said: a number, a letter, a decimal, a
 * group, a quantity with its unit, a power, a quantity's noun, a blank and an absolute value.
 */
const MINUS_OPERANDS = [
  ["7", "Seven"],
  ["x", "X"],
  ["2.5", "Two point five"],
  ["(2 + 1)", "Open parenthesis, two plus one, close parenthesis,"],
  ["5 kg", "Five kilograms"],
  ["x²", "X squared"],
  ["apples", "Apples"],
  ["__", "Blank"],
  ["|x|", "The absolute value of X,"],
] as const;

/**
 * The places a minus sign stands where nothing before it ends an operand, each a text around the
 * signed operand (`@`) and its words around the operand's words: a text's start, an opening group,
 * an equation's sign, an operation's sign, a comma, a sentence's start, a word with the sign
 * written against the operand.
 */
const NEGATIVE_PLACES = [
  ["−@", "Negative @."],
  ["(−@ + 1)", "Open parenthesis, negative @ plus one, close parenthesis."],
  ["2 = −@", "Two equals negative @."],
  ["2 + −@", "Two plus negative @."],
  ["2, −@", "Two, negative @."],
  ["Go. −@", "Go. Negative @."],
  ["Take −@", "Take negative @."],
] as const;

/**
 * The operands a negative sign may take, each written and said.
 */
const SIGNED = [
  ["4", "four"],
  ["x", "X"],
  ["2.5", "two point five"],
] as const;

/**
 * A case of the minus box: a minus sign after an operand, or one in a place no operand ends.
 */
type MinusCase =
  | Readonly<{
      kind: "minus";
      operand: (typeof MINUS_OPERANDS)[number];
      sign: "−" | "-";
    }>
  | Readonly<{
      kind: "negative";
      place: (typeof NEGATIVE_PLACES)[number];
      signed: (typeof SIGNED)[number];
    }>;

/**
 * Draw a case of the minus box: every operand with each of U+2212 and a spaced hyphen-minus, and
 * every place no operand ends with every signed operand.
 */
const minusCase: Gen<MinusCase> = (source) =>
  source.draw(element([true, false] as const))
    ? {
        kind: "minus",
        operand: source.draw(element(MINUS_OPERANDS)),
        sign: source.draw(element(["−", "-"] as const)),
      }
    : {
        kind: "negative",
        place: source.draw(element(NEGATIVE_PLACES)),
        signed: source.draw(element(SIGNED)),
      };

/**
 * How many cases {@link minusCase} draws.
 */
const MINUS_CASES = MINUS_OPERANDS.length * 2 + NEGATIVE_PLACES.length * SIGNED.length;

/**
 * The comparisons, each written and said without its "is".
 */
const COMPARISONS = [
  ["<", "less than"],
  [">", "greater than"],
  ["≤", "less than or equal to"],
  ["≥", "greater than or equal to"],
  ["≠", "not equal to"],
] as const;

/**
 * The mathematical expressions a question asked with "Is" may compare, each written and said.
 */
const COMPARED = [
  ["3", "three"],
  ["−3", "negative three"],
  ["x", "X"],
  ["x + 1", "X plus one"],
  ["2x", "two X"],
  ["x²", "X squared"],
] as const;

/**
 * A case of the comparison box: an expression, a comparison, and whether the question opens "Is"
 * right before the expression or "Is it true that".
 */
interface ComparisonCase {
  readonly compared: (typeof COMPARED)[number];
  readonly comparison: (typeof COMPARISONS)[number];
  readonly worded: boolean;
}

/**
 * Draw a case of the comparison box: every expression, comparison and opening.
 */
const comparisonCase: Gen<ComparisonCase> = (source) => ({
  compared: source.draw(element(COMPARED)),
  comparison: source.draw(element(COMPARISONS)),
  worded: source.draw(element([true, false] as const)),
});

/**
 * How many cases {@link comparisonCase} draws.
 */
const COMPARISON_CASES = COMPARED.length * COMPARISONS.length * 2;

describe("a minus sign", () => {
  it.effect(
    `is "minus" after every operand, written U+2212 or as a spaced hyphen-minus, and "negative" wherever no operand ends before it: ${String(MINUS_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(minusCase, MINUS_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "nine operand kinds before U+2212 and a spaced hyphen-minus; seven places no operand ends before a sign, with three signed operands",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"minus" | "negative">(["minus", "negative"]),
              generator: minusCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English mathematics: a sign between two operands is the operation, minus; a sign with no operand before it is the number's own, negative",
              },
              suite: "plate/speech/read/minus",
            },
            (drawn, c) =>
              Effect.sync(() => {
                c.note(drawn.kind);
                if (drawn.kind === "minus") {
                  const [written, words] = drawn.operand;
                  says(`${written} ${drawn.sign} 4`, `${words} minus four.`);
                } else {
                  const [text, words] = drawn.place;
                  const [operand, said] = drawn.signed;
                  says(text.replace("@", operand), words.replace("@", said));
                }
              }),
          ),
        ),
      ),
  );
});

describe("a comparison", () => {
  it.effect(
    `drops its own "is" in a question that opens "Is" right before the expression it compares, and is refused after other words there: ${String(COMPARISON_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(comparisonCase, COMPARISON_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "six expressions, five comparisons, opened by “Is” or by “Is it true that”",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"dropped" | "kept">(["dropped", "kept"]),
              generator: comparisonCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English questions: “Is three greater than two?” says the comparison's “is” once, as the question's verb; after other words a voice cannot tell the question's “is” from the comparison's",
              },
              suite: "plate/speech/read/comparisons",
            },
            ({ compared, comparison, worded }, c) =>
              Effect.sync(() => {
                const [written, words] = compared;
                const [sign, said] = comparison;
                c.note(worded ? "kept" : "dropped");
                if (worded) {
                  refuses(`Is it true that ${written} ${sign} 9?`, sign);
                } else {
                  says(`Is ${written} ${sign} 9?`, `Is ${words} ${said} nine?`);
                }
              }),
          ),
        ),
      ),
  );
});

describe("each rule family", () => {
  it("says signs, the blank and an equation as a sentence", () => {
    says("12 + 7 = __", "Twelve plus seven equals blank.");
    says("9 − 4 = □", "Nine minus four equals blank.");
    says("6 × 3 = 18", "Six times three equals eighteen.");
    says("15 ÷ 5 = 3", "Fifteen divided by five equals three.");
    says("4 < 9", "Four is less than nine.");
    says("9 > 4", "Nine is greater than four.");
    says("x ≤ 3", "X is less than or equal to three.");
    says("y ≠ 2", "Y is not equal to two.");
    says("For what x does 2x = 6?", "For what X does two X equal six?");
    refuses("7 x 2 = __", "x");
    refuses("9−", "−");
  });

  it("ends a sentence at a capitalized word after a number or a blank, and capitalizes each sentence", () => {
    says(
      "9 = 4 + __ Find the missing number.",
      "Nine equals four plus blank. Find the missing number.",
    );
    says("the sum is 4. then add 2.", "The sum is four. Then add two.");
    says("Is 5 more than 3?", "Is five more than three?");
    says("Steps:", "Steps.");
  });

  it("says signs on numbers and dashes by where they stand", () => {
    says("−6 −2 3 8", "Negative six, negative two, three, eight.");
    says("numbered 2−9", "Numbered two to nine.");
    says("the years 1990−1995", "The years nineteen ninety to nineteen ninety-five.");
    refuses("4 −2", "−");
    refuses("12 500", " ");
  });

  it("says times, with a.m. and p.m.", () => {
    says("4:25", "Four twenty-five.");
    says("4:05", "Four oh five.");
    says("4:00", "Four o'clock.");
    says("It is 4:00 p.m.", "It is four p.m.");
    says("It is 11:40 a.m.", "It is eleven forty a.m.");
    says("Lunch is at 8 pm", "Lunch is at eight p.m.");
    refuses("13:30", "13:30");
    refuses("Lunch is in the p.m.", "p.m.");
  });

  it("says money", () => {
    says("$2", "Two dollars.");
    says("$1", "One dollar.");
    says("$3.40", "Three dollars and forty cents.");
    says("$0.40", "Forty cents.");
    says("$5.01", "Five dollars and one cent.");
    says("10¢", "Ten cents.");
    says("1¢", "One cent.");
    says("$1 and $20 bills", "One dollar and twenty dollar bills.");
    refuses("$2.5", "$2.5");
    refuses("a $20 ticket", "$20");
    refuses("¢", "¢");
  });

  it("says decimals, mixed numbers and powers", () => {
    says("2.07", "Two point zero seven.");
    says("0.5", "Zero point five.");
    says("3,000.5", "Three thousand point five.");
    says("Shade 2 3/4 circles.", "Shade two and three fourths circles.");
    says("x² + 3x", "X squared plus three X.");
    says("y³", "Y cubed.");
    says("x⁴", "X to the fourth power.");
    says("5 × 10³", "Five times ten to the third power.");
    says("2⁻³", "Two to the negative third power.");
    says("10²", "Ten squared.");
    says("10³", "Ten cubed.");
    says("10⁴", "Ten to the fourth power.");
    says("2 × 10³", "Two times ten to the third power.");
    says("2⁵", "Two to the fifth power.");
    says("5 m²", "Five square meters.");
  });

  it("says units in full after a number", () => {
    says("5 m", "Five meters.");
    says("1 kg", "One kilogram.");
    says("5 mL", "Five milliliters.");
    says("4 cm²", "Four square centimeters.");
    says("2 m long", "Two meters long.");
    says("20g of salt", "Twenty grams of salt.");
    says("It is 4 in.", "It is four inches.");
    says("Put 4 in the box.", "Put four in the box.");
    says("centimeters (cm)", "Centimeters, C M.");
    says("50%", "Fifty percent.");
    says("30° F", "Thirty degrees Fahrenheit.");
    refuses("5 s", "s");
    refuses("3 kg box", "kg");
    refuses("4 in. Then add 2.", "in");
    refuses("cm", "cm");
  });

  it("says grouping by what it holds", () => {
    says(
      "2 × [ (9 − 3) × 4 ]",
      "Two times, open bracket, open parenthesis, nine minus three, close parenthesis, times four, close bracket.",
    );
    says("Shelf widths (inches)", "Shelf widths, inches.");
    says("(2, 3)", "Open parenthesis, two, three, close parenthesis.");
    says("f(x) = 2x + 1", "F of X equals two X plus one.");
    says("√(x + 1)", "The square root of the quantity X plus one.");
    says("√9", "The square root of nine.");
    says("|−3|", "The absolute value of negative three.");
    says("|x − 2| + 1", "The absolute value of the quantity X minus two, plus one.");
    says("{x}/{y}", "X over Y.");
    says("{y + 1}/{4}", "The fraction with numerator Y plus one and denominator four.");
    says("4:7", "Four to seven.");
    refuses("(1, 2, 3, 4)", ")");
    refuses("( )", ")");
    refuses("6 × (2 − 1 = __", "(");
    refuses("6 × (2 − 1] = __", "]");
    refuses("{3}/{4}", "{");
  });

  it("says lone letters, coefficients and points' names", () => {
    says("Let k be 5.", "Let K be five.");
    says("y = x + 3", "Y equals X plus three.");
    says("The rule is y = 4x.", "The rule is Y equals four X.");
    says("a + b", "A plus B.");
    says("a number", "A number.");
    says("Point A is 3 units from a corner.", "Point A is three units from a corner.");
    says("triangle PQR", "Triangle P Q R.");
    says("P′Q′", "P prime Q prime.");
    says("‾PQ", "Segment P Q.");
    says("∠PQR = 90°", "Angle P Q R equals ninety degrees.");
    says("Quadrant I", "Quadrant one.");
    refuses("SUMMIT.", "SUMMIT");
    refuses("x + X", "X");
    refuses("Is a a whole number?", "a");
    refuses("Volume I", "I");
  });

  it("says a number whose digit or units the text asks about digit by digit", () => {
    says(
      "What is the value of the 4 in 4,512?",
      "What is the value of the four in four five one two?",
    );
    says(
      "Look at 271. What is the value of the 7?",
      "Look at two seven one. What is the value of the seven?",
    );
    says("How many tens are in 370?", "How many tens are in three seven zero?");
    says("Look at 60. How many tens?", "Look at six zero. How many tens?");
  });

  it("says years, days, Latin and optional endings", () => {
    says("In the year 1984, it rained.", "In the year nineteen eighty-four, it rained.");
    says("May 3", "May third.");
    says("e.g. 5", "For example five.");
    says("box(es)", "Box or boxes.");
    says("a(n) apple", "A or an apple.");
    says("a 2-inch nail", "A two-inch nail.");
    says("“Hello,” she said — twice.", "Hello, she said, twice.");
  });

  it("reads a word no table holds as a word, never as a property every object has", () => {
    says("5 constructor", "Five constructor.");
    says("4 toString", "Four toString.");
    refuses("30° constructor", "°");
  });

  it("drops the marks before the first word", () => {
    says("? Then add 2.", "Then add two.");
    says(", 7", "Seven.");
  });

  it("refuses a run of capitals that names no points, which may be an acronym", () => {
    refuses("We watched TV.", "TV");
    refuses("Is it OK?", "OK");
    refuses("Mark AB on the line.", "AB");
    refuses("QUIET:", "QUIET");
    says("Mark A on the line.", "Mark A on the line.");
    says("Draw segment PQ.", "Draw segment P Q.");
  });

  it("refuses a dash between two letters or names", () => {
    refuses("Draw segment P–Q.", "–");
    refuses("Draw P — Q.", "—");
    says("Draw P - Q.", "Draw P minus Q.");
    refuses("Draw P-Q.", "P-Q");
    says("Find p − q.", "Find P minus Q.");
  });

  it("says a hyphen-minus spaced on both sides as minus, and refuses one written against a number", () => {
    refuses("Call 555-1234.", "-");
    refuses("8-3 = __", "-");
    refuses("5-3=2", "-");
    refuses("8 -3", "-");
    says("8 - 3 = __", "Eight minus three equals blank.");
    says("12 - 7 = __", "Twelve minus seven equals blank.");
    says("x - 3", "X minus three.");
    says("8 − 3 = __", "Eight minus three equals blank.");
    says("pages 4-9", "Pages four to nine.");
  });

  it("says a comparison without a second “is” where its sentence says it", () => {
    says("Is 3 > 2?", "Is three greater than two?");
    says("Is 6 < 9?", "Is six less than nine?");
    says("Is 4 ≤ 4?", "Is four less than or equal to four?");
    says("Is 5 ≥ 7?", "Is five greater than or equal to seven?");
    says("Is 2 ≠ 3?", "Is two not equal to three?");
    says("The answer x is > 3.", "The answer X is greater than three.");
    says("So y is ≤ 9.", "So Y is less than or equal to nine.");
    refuses("Is it true that 3 > 2?", ">");
    refuses("Is the sum 7 > 5?", ">");
    refuses("It is 3 > 2.", ">");
    refuses("The sum is 3 > 2.", ">");
    says("It is 4, so 3 > 2.", "It is four, so three is greater than two.");
    says("It is 4. Is 4 < 6?", "It is four. Is four less than six?");
    says("3 > 2. Is that true?", "Three is greater than two. Is that true?");
  });

  it("says every letter written straight after a number as a variable, but a unit's", () => {
    says("Find 3xy.", "Find three X Y.");
    says("Add 2ab and 5c.", "Add two A B and five C.");
    says("A rope is 5cm long.", "A rope is five centimeters long.");
    says("Lunch is at 8am.", "Lunch is at eight a.m.");
    refuses("Drive 3mph.", "mph");
    says("Find 2abc.", "Find two A B C.");
    refuses("Buy 3apples.", "3apples");
  });

  it("refuses a run of lower-case letters beside a sign of an operation or a relation", () => {
    refuses("Let ab = 3.", "ab");
    refuses("Find x + yz.", "yz");
    refuses("sum = 7", "sum");
    says("5 apples + 3 apples", "Five apples plus three apples.");
    says("boys + girls = 10", "Boys plus girls equals ten.");
    says("area = length × width", "Area equals length times width.");
    says("rate = distance ÷ time", "Rate equals distance divided by time.");
    says("5 cm + 2 cm = 7 cm", "Five centimeters plus two centimeters equals seven centimeters.");
  });

  it("says a number's own sign after a word as negative", () => {
    says("The temperature was −5 degrees.", "The temperature was negative five degrees.");
    says("It was −5°.", "It was negative five degrees.");
  });

  it("says a sign after a quantity with its unit as an operation", () => {
    says("5 kg − 2 kg", "Five kilograms minus two kilograms.");
    says("3 cm + 4 cm", "Three centimeters plus four centimeters.");
    says("6 meters − 1 meter", "Six meters minus one meter.");
  });

  it("refuses a hyphen set apart from a word, never gluing it on", () => {
    refuses("It is -ab.", "-");
    refuses("Cut a 3 -inch strip.", "-");
    says("Cut a 3-inch strip.", "Cut a three-inch strip.");
  });

  it("refuses a comma written against numbers that groups no thousands", () => {
    refuses("3/41,000", ",");
    refuses("Add 2,5.", ",");
    refuses("4.5,250", ",");
    says("Add 2, 5.", "Add two, five.");
    says("1,250", "One thousand two hundred fifty.");
  });

  it("refuses an equation's sign in a question asked with “Is”", () => {
    refuses("Is 5 = 5?", "=");
    refuses("Is 2 + 2 = 4?", "=");
    says("It is 4. 2 + 2 = 4", "It is four. Two plus two equals four.");
  });

  it("refuses a whole number written with a leading zero", () => {
    refuses("007", "7");
    refuses("Go to Room 042.", "42");
    says("0", "Zero.");
    says("0.05", "Zero point zero five.");
  });

  it("reads “in” after a number as the word only before a determiner or “all”", () => {
    refuses("Kim is 4 ft 2 in tall.", "in");
    refuses("A 4 in by 6 in card.", "in");
    says("Put 2 in the box.", "Put two in the box.");
    says("There are 3 in all.", "There are three in all.");
    says("It is 2 in.", "It is two inches.");
  });

  it("refuses a text with nothing to say, naming no character", () => {
    refuses("", "");
    refuses(".", "");
    refuses("“”", "");
    refuses("?!", "");
  });
});
