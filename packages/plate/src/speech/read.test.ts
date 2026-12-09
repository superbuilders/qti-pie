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
import { Array as Arr, Duration, Effect } from "effect";
import { growthFactor, growthLimit, growthRatio } from "@qti-pie/crust/test/growth.ts";
import { PAUSE_RULES, unheldMarksOf } from "#plate/speech/pause.ts";
import {
  PAUSES,
  STATED_CLOSE,
  STATED_OPEN,
  SUPERSCRIPT_LETTERS,
  chainsOf,
  documentOf,
  isSayable,
  read,
  unmarkedOf,
} from "#plate/speech/read.ts";
import type { Read } from "#plate/speech/read.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * Read a text as a document of its own, its facts its own ({@link documentOf}).
 *
 * @param text The text.
 * @returns Its reading.
 */
const readAlone = (text: string): Read => read(text, documentOf([text]));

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
 * The value each scale word closes its group of three digits with.
 */
const SCALE_VALUES: ReadonlyMap<string, number> = new Map([
  ["thousand", 1000],
  ["million", 1_000_000],
  ["billion", 1_000_000_000],
]);

/**
 * Read number words back, the rule written apart from the code: each word's value added to its
 * group, a "hundred" multiplying what came before it in its group, a "thousand", "million" or
 * "billion" closing the group at its scale; an unknown word reads as no number.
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
    } else if (SCALE_VALUES.has(word)) {
      total += current * (SCALE_VALUES.get(word) ?? Number.NaN);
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
  const said = readAlone(text);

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
  ["million", "millionth"],
  ["billion", "billionth"],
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
 * @param n A whole number from 1 to 999,999, or a power of ten below a trillion.
 * @returns Its ordinal's words.
 */
const englishOrdinal = (n: number): string => {
  const parts = saidWords(`${n}`).split(WORD_BREAK);
  const last = parts.at(-1) ?? "";

  return `${parts.slice(0, -1).join("")}${ENGLISH_ORDINALS.get(last) ?? "?"}`;
};

/**
 * The situations of the fraction box: one part, several, halves, a whole said "over one", a
 * denominator with no part's name said "over" its number, and a fraction refused.
 */
const fractionSituations = [
  "one part",
  "several parts",
  "halves",
  "over one",
  "over its number",
  "refused",
] as const;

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
  if (denominator === 1) {
    return "over one";
  }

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
 * The powers of ten above a thousand the fraction box draws, to the largest below a trillion.
 */
const POWERS = Array.from({ length: 8 }, (_, k) => 10 ** (k + 4));

/**
 * Draw a case of the fraction box: each of {@link NUMERATORS} over every denominator from 0 to
 * 1,001 and over each of {@link POWERS}.
 */
const fractionCase: Gen<FractionCase> = (source) => ({
  denominator: source.draw(
    element([0, ...Array.from({ length: 1001 }, (_, d) => d + 1), ...POWERS]),
  ),
  numerator: source.draw(element(NUMERATORS)),
});

/**
 * How many cases {@link fractionCase} draws.
 */
const FRACTION_CASES = NUMERATORS.length * (1002 + POWERS.length);

/**
 * Give the power of ten a denominator is, by its digits apart from the code.
 *
 * @param denominator The denominator.
 * @returns How many zeros follow its one, or none where it is no power of ten.
 */
const powerOf = (denominator: number): number | undefined => {
  const written = `${denominator}`;

  return written === `1${"0".repeat(written.length - 1)}` ? written.length - 1 : undefined;
};

/**
 * Tell whether a fraction's denominator has no part's name the reading says, the rule written
 * apart: above a hundred, any but a power of ten from a thousand whose part's words start with no
 * "hundred" (10⁵, 10⁸, 10¹¹ sound as a numerator's hundred). Such a fraction is said "over" its
 * denominator's number.
 *
 * @param denominator The denominator.
 * @returns Whether it does.
 */
const namesNoPart = (denominator: number): boolean => {
  const power = powerOf(denominator);

  return denominator > 100 && (power === undefined || power % 3 === 2);
};

/**
 * Tell whether a fraction is refused, the rule written apart: a denominator of 0; a part "ten-…"
 * (10⁴, 10⁷, 10¹⁰) after a numerator of whole hundreds, which sounds as a numerator's ten.
 *
 * @param numerator The numerator.
 * @param denominator The denominator.
 * @returns Whether it is.
 */
const isRefusedFraction = (numerator: number, denominator: number): boolean => {
  const power = powerOf(denominator);

  return (
    denominator === 0 ||
    (power !== undefined && power % 3 === 1 && power > 1 && numerator % 100 === 0)
  );
};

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
 * blank's, the signs said (plus or minus among them), the grouping symbols and a stacked
 * fraction's braces, the roots (the cube's and the fourth's among them), the absolute value's
 * bars, the segment's bar, the symbols said (a copyright's and a trademark's among them), theta
 * and infinity, the arrow, primes and quotation marks, the
 * dashes, a bullet, an ellipsis and a zero-width space a voice pauses at, a sentence's marks, the
 * cent's and the dollar's signs, the fraction's slash, the superscript digits and minus, the
 * non-breaking hyphen, and the format characters (Unicode's Cf) that show nothing.
 */
const ALPHABET = regex.as(
  "^(?:[A-Za-z0-9_□☐▢+−×÷=<>≤≥≠±–\\-()\\[\\]{}√∛∜|∣‾∠△π%°&©®™θ∞→∼~′'’‘“”Ω\"—•…\\u200b.,?!;:¢$\\/⁰¹²³⁴⁵⁶⁷⁸⁹⁻‑]|\\s|\\p{Cf})$",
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
  const said = readAlone(text);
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
  assert.deepStrictEqual(readAlone(text), { character, ok: false, shown: text }, text);
};

/**
 * Give what a voice hears for a text read in a document with other texts ({@link documentOf}).
 *
 * @param text The text.
 * @param others The document's other texts.
 * @returns The script, or "refused" and what the refusal names.
 */
const heardBeside = (text: string, ...others: readonly string[]): string => {
  const said = read(text, documentOf([text, ...others]));

  return said.ok ? said.script : `refused ${said.character}`;
};

/**
 * Give what a voice hears for a text: its script, or "refused" and what its refusal names.
 *
 * @param text The text.
 * @returns The script, or the refusal.
 */
const heard = (text: string): string => {
  const said = readAlone(text);

  return said.ok ? said.script : `refused ${said.character}`;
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

                  const said = readAlone(`${n}`);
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
                      readAlone(`${thousands},${`${rest}`.padStart(3, "0")}`),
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

  it("refuses a number of a trillion or more", () => {
    refuses("1,000,000,000,000", "1000000000000");
    refuses("2500000000000", "2500000000000");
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
    `is said as its numerator's words and its denominator's ordinal, plural unless the numerator is one, a denominator of 2 a half, of 1 "over one", a power of ten's part hyphenated, "over" its denominator's number where that names no part a voice hears as one (above a hundred but a power of ten that sounds as no other number), and refused where its denominator is 0 or its part sounds as its numerator's: ${String(FRACTION_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(fractionCase, FRACTION_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "the numerators 1, 2, 3, 11, 21, 100 and 999 over every denominator from 0 to 1,001 and every power of ten from 10⁴ to 10¹¹",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<FractionSituation>(fractionSituations),
              generator: fractionCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English fractions: “three eighths”, “one half”, “three halves”, “three hundredths”, “three ten-thousandths”, “two over one”, a round denominator's leading “one” unsaid; a denominator whose part a voice may hear two ways (“3/120” as “300/20”, “3/100000” as “300/1000”) said over its number (“three over one hundred twenty”)",
              },
              suite: "plate/speech/read/fractions",
            },
            ({ denominator, numerator }, c) =>
              Effect.sync(() => {
                const shown = `${numerator}/${denominator}`;
                if (isRefusedFraction(numerator, denominator)) {
                  c.note("refused");
                  refuses(shown, shown);

                  return;
                }

                const whole = saidWords(`${numerator}`);
                const capital = `${whole.charAt(0).toUpperCase()}${whole.slice(1)}`;
                if (denominator === 1) {
                  c.note("over one");
                  says(shown, `${capital} over one.`);

                  return;
                }

                if (namesNoPart(denominator)) {
                  c.note("over its number");
                  says(shown, `${capital} over ${saidWords(`${denominator}`)}.`);

                  return;
                }

                const part =
                  denominator === 2
                    ? "half"
                    : englishOrdinal(denominator)
                        .replace(regex("^one ", "u"), "")
                        .replaceAll(" ", "-");
                const parts = part === "half" ? "halves" : `${part}s`;
                c.note(fractionSituationOf(numerator, denominator));

                const words = `${whole} ${numerator === 1 ? part : parts}`;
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
                const said = readAlone(`7 ${character} 2`);
                const inAlphabet: boolean = ALPHABET.test(character);
                if (inAlphabet) {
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
                name: "every script holds letters, spaces, apostrophes, hyphens, a sentence's marks and years prose writes alone, starts with a letter or such a year and ends with a sentence's end, and joins no more words with a hyphen than the text does (a number's tens and ones aside); a refusal names its text",
              },
              suite: "plate/speech/read/sayable",
            },
            (text, c) =>
              Effect.sync(() => {
                const said = readAlone(text);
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

/**
 * The billions a large number is drawn with.
 */
const BILLIONS = [0, 1, 21, 999] as const;

/**
 * The rests below a million a large number ends with.
 */
const RESTS = [0, 1, 21, 120_005, 999_999] as const;

/**
 * Draw a number of the large-number box: every millions group 0 to 999 with each of
 * {@link BILLIONS} and each of {@link RESTS}.
 */
const largeCase: Gen<number> = (source) =>
  source.draw(element(BILLIONS)) * 1_000_000_000 +
  source.draw(int(0, 999)) * 1_000_000 +
  source.draw(element(RESTS));

/**
 * How many numbers {@link largeCase} draws.
 */
const LARGE_CASES = BILLIONS.length * 1000 * RESTS.length;

/**
 * Write a whole number with its thousands set off by commas, the rule written apart.
 *
 * @param n A whole number.
 * @returns It, grouped.
 */
const grouped = (n: number): string => {
  const digits = `${n}`;
  const head = digits.length % 3 === 0 ? 3 : digits.length % 3;
  const groups = Array.from({ length: (digits.length - head) / 3 }, (_, k) =>
    digits.slice(head + 3 * k, head + 3 * k + 3),
  );

  return [digits.slice(0, head), ...groups].join(",");
};

/**
 * The units read after a number, each written and said for one and for several, the rule written
 * apart: metric and customary lengths, masses, volumes and times, and speed.
 */
const UNIT_READINGS = [
  ["cm", "centimeter", "centimeters"],
  ["mm", "millimeter", "millimeters"],
  ["m", "meter", "meters"],
  ["km", "kilometer", "kilometers"],
  ["ft", "foot", "feet"],
  ["yd", "yard", "yards"],
  ["mi", "mile", "miles"],
  ["lb", "pound", "pounds"],
  ["oz", "ounce", "ounces"],
  ["g", "gram", "grams"],
  ["kg", "kilogram", "kilograms"],
  ["mL", "milliliter", "milliliters"],
  ["L", "liter", "liters"],
  ["gal", "gallon", "gallons"],
  ["qt", "quart", "quarts"],
  ["min", "minute", "minutes"],
  ["s", "second", "seconds"],
  ["h", "hour", "hours"],
  ["hr", "hour", "hours"],
  ["mph", "mile per hour", "miles per hour"],
] as const;

/**
 * The units a rate is counted per, each written and said.
 */
const PER_UNITS = [
  ["s", "second"],
  ["h", "hour"],
  ["min", "minute"],
  ["mL", "milliliter"],
] as const;

/**
 * The counts a unit follows, each written and said, one among them.
 */
const COUNTS = [
  ["1", "one", true],
  ["5", "five", false],
  ["2.5", "two point five", false],
] as const;

/**
 * A case of the unit box: a count and a unit, alone or counted per another unit.
 */
interface UnitCase {
  readonly count: (typeof COUNTS)[number];
  readonly unit: (typeof UNIT_READINGS)[number];
  readonly per: (typeof PER_UNITS)[number] | undefined;
}

/**
 * Draw a case of the unit box: every count with every unit, alone and per each of
 * {@link PER_UNITS}.
 */
const unitCase: Gen<UnitCase> = (source) => ({
  count: source.draw(element(COUNTS)),
  per: source.draw(element([undefined, ...PER_UNITS] as const)),
  unit: source.draw(element(UNIT_READINGS)),
});

/**
 * How many cases {@link unitCase} draws.
 */
const UNIT_CASES = COUNTS.length * UNIT_READINGS.length * (1 + PER_UNITS.length);

/**
 * The decades of the decade box, from the 1100s to the 2090s, by their first year.
 */
const decadeCase: Gen<number> = map(int(110, 209), (tens) => tens * 10);

describe("a large number, a unit and a decade", () => {
  it.effect(
    `say every number below a trillion with its millions and billions by their scale: ${String(LARGE_CASES)} numbers`,
    (ctx) =>
      Effect.andThen(
        boxHolds(largeCase, LARGE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every millions group 0 to 999 with billions 0, 1, 21, 999 and rests 0, 1, 21, 120,005, 999,999, plain and grouped",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"millions" | "billions">(["millions", "billions"]),
              generator: largeCase,
              literal: String,
              oracle: {
                kind: "specification",
                name: "American English number words: each group of three digits said and closed by its scale, thousand, million, billion, a group of none unsaid",
              },
              suite: "plate/speech/read/large-numbers",
            },
            (n, c) =>
              Effect.sync(() => {
                c.note(n >= 1_000_000_000 ? "billions" : "millions");
                const said = readAlone(`${n}`);
                assert.isTrue(said.ok, `${n} is said`);
                const { script } = said;
                assert.strictEqual(valueOf(wordsOf(script)), n, `${script} reads back as ${n}`);
                assert.deepStrictEqual(
                  readAlone(grouped(n)),
                  said,
                  `${grouped(n)} with its commas`,
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `say a unit after a count in full, singular after one, and a rate by “per”: ${String(UNIT_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(unitCase, UNIT_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "the counts 1, 5 and 2.5 with 20 units, alone and per second, hour, minute and milliliter",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"alone" | "per">(["alone", "per"]),
              generator: unitCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English measures: a unit's word in full after its count, singular after one (“1 cm” one centimeter), a rate the counted unit “per” the unit (“5 ft/s” five feet per second)",
              },
              suite: "plate/speech/read/units",
            },
            ({ count, per, unit }, c) =>
              Effect.sync(() => {
                const [written, words, one] = count;
                const [abbreviation, single, several] = unit;
                const counted = one ? single : several;
                if (per === undefined) {
                  c.note("alone");
                  says(`It is ${written} ${abbreviation}.`, `It is ${words} ${counted}.`);
                } else {
                  c.note("per");
                  const [perWritten, perSaid] = per;
                  says(
                    `It is ${written} ${abbreviation}/${perWritten}.`,
                    `It is ${words} ${counted} per ${perSaid}.`,
                  );
                }
              }),
          ),
        ),
      ),
  );

  it.effect(
    "says every decade from the 1100s to the 2090s as its first year made plural: 100 decades",
    (ctx) =>
      Effect.andThen(
        boxHolds(decadeCase, 100),
        searched(
          ctx,
          exhaust(
            {
              box: "every decade 1100s to 2090s",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"decade">(["decade"]),
              generator: decadeCase,
              literal: String,
              oracle: {
                kind: "specification",
                name: "English decades: the first year's words with the last made plural (“the 1990s” the nineteen nineties, “the 1900s” the nineteen hundreds)",
              },
              suite: "plate/speech/read/decades",
            },
            (year, c) =>
              Effect.sync(() => {
                c.note("decade");
                const yearSaid = readAlone(`In the year ${year}`);
                assert.isTrue(yearSaid.ok, `${year} is said as a year`);
                const words = yearSaid.script.slice("In the year ".length, -1);
                const plural = words.endsWith("y") ? `${words.slice(0, -1)}ies` : `${words}s`;
                says(`In the ${year}s`, `In the ${plural}.`);
              }),
          ),
        ),
      ),
  );
});

/**
 * The units squared or cubed alone, each written and said in the plural.
 */
const MEASURED_ALONE = [
  ["cm", "centimeters"],
  ["mm", "millimeters"],
  ["km", "kilometers"],
  ["ft", "feet"],
  ["yd", "yards"],
  ["mi", "miles"],
] as const;

/**
 * A case of the unit-alone box: a unit of {@link UNIT_READINGS} of two letters or more, alone,
 * squared, cubed or counted per a unit of {@link PER_UNITS}.
 */
type AloneCase =
  | Readonly<{ kind: "unit"; unit: (typeof UNIT_READINGS)[number] }>
  | Readonly<{ kind: "power"; unit: (typeof MEASURED_ALONE)[number]; power: "²" | "³" }>
  | Readonly<{
      kind: "rate";
      unit: (typeof UNIT_READINGS)[number];
      per: (typeof PER_UNITS)[number];
    }>;

/**
 * Draw a case of the unit-alone box: every unit alone, every measure squared and cubed, every unit
 * per each of {@link PER_UNITS}.
 */
const aloneCase: Gen<AloneCase> = (source) => {
  const kind = source.draw(element(["unit", "power", "rate"] as const));
  if (kind === "unit") {
    return { kind, unit: source.draw(element(UNIT_READINGS)) };
  }

  if (kind === "power") {
    return {
      kind,
      power: source.draw(element(["²", "³"] as const)),
      unit: source.draw(element(MEASURED_ALONE)),
    };
  }

  return { kind, per: source.draw(element(PER_UNITS)), unit: source.draw(element(UNIT_READINGS)) };
};

/**
 * How many cases {@link aloneCase} draws.
 */
const ALONE_CASES =
  UNIT_READINGS.length + MEASURED_ALONE.length * 2 + UNIT_READINGS.length * PER_UNITS.length;

/**
 * Every full-width form of an ASCII character, U+FF01 to U+FF5E.
 */
const fullWidthCase: Gen<number> = int(0xff_01, 0xff_5e);

describe("a unit alone and a full-width form", () => {
  it.effect(
    `say a text that is a unit's abbreviation of two letters or more alone by its plural name, squared, cubed or per another: ${String(ALONE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(aloneCase, ALONE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "20 units alone, 6 measures squared and cubed, 20 units per second, hour, minute and milliliter",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"unit" | "power" | "rate">(["unit", "power", "rate"]),
              generator: aloneCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "English measures: a choice naming a unit is the unit's plural name (“cm” centimeters, “ft²” square feet, “km/h” kilometers per hour); a letter alone is a letter",
              },
              suite: "plate/speech/read/unit-alone",
            },
            (drawn, c) =>
              Effect.sync(() => {
                c.note(drawn.kind);
                if (drawn.kind === "power") {
                  const [written, words] = drawn.unit;
                  const scale = drawn.power === "²" ? "Square" : "Cubic";
                  says(`${written}${drawn.power}`, `${scale} ${words}.`);
                  return;
                }

                const [written, , several] = drawn.unit;
                const named = `${several.charAt(0).toUpperCase()}${several.slice(1)}`;
                if (drawn.kind === "rate") {
                  const [perWritten, perSaid] = drawn.per;
                  says(`${written}/${perWritten}`, `${named} per ${perSaid}.`);
                } else if (written.length > 1) {
                  says(written, `${named}.`);
                } else {
                  says(written, `${written.toUpperCase()}.`);
                }
              }),
          ),
        ),
      ),
  );

  it.effect("reads every full-width form exactly as its ASCII character: 94 characters", (ctx) =>
    Effect.andThen(
      boxHolds(fullWidthCase, 0xff_5e - 0xff_01 + 1),
      searched(
        ctx,
        exhaust(
          {
            box: "every full-width form U+FF01 to U+FF5E, between two numerals",
            caseHang,
            concurrency: availableParallelism(),
            coverage: requiredInSpace<"said" | "refused">(["said", "refused"]),
            generator: fullWidthCase,
            literal: String,
            oracle: {
              kind: "universal",
              name: "Unicode's compatibility decomposition (NFKC): a full-width form is its ASCII character",
            },
            suite: "plate/speech/read/full-width",
          },
          (code, c) =>
            Effect.sync(() => {
              const wide = readAlone(`7 ${String.fromCodePoint(code)} 2`);
              const narrow = readAlone(`7 ${String.fromCodePoint(code - 0xfe_e0)} 2`);
              c.note(narrow.ok ? "said" : "refused");
              assert.deepStrictEqual<unknown>(
                wide.ok ? wide.script : wide.character,
                narrow.ok ? narrow.script : narrow.character,
                String.fromCodePoint(code),
              );
            }),
        ),
      ),
    ),
  );
});

/**
 * Every numeral the "s" box writes: 0 to 99, a hundred and a thousand.
 */
const pluralCase: Gen<number> = (source) =>
  source.draw(element([true, false] as const))
    ? source.draw(int(0, 99))
    : source.draw(element([100, 1000] as const));

/**
 * Make number words plural by English's rule, written apart: the last word's "y" to "ies", "x" with
 * "es", else with "s".
 *
 * @param words The words.
 * @returns Them, plural.
 */
const englishPlural = (words: string): string => {
  if (words.endsWith("y")) {
    return `${words.slice(0, -1)}ies`;
  }

  return words.endsWith("x") ? `${words}es` : `${words}s`;
};

describe("an “s” after a numeral", () => {
  it.effect(
    "is refused written straight against it (a plural, the variable or seconds), is seconds spaced, and a decade of tens after an apostrophe: 102 numerals",
    (ctx) =>
      Effect.andThen(
        boxHolds(pluralCase, 102),
        searched(
          ctx,
          exhaust(
            {
              box: "every numeral 0 to 99, 100 and 1000, with “s” written against it, spaced, and after an apostrophe",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"refused" | "decade">(["refused", "decade"]),
              generator: pluralCase,
              literal: String,
              oracle: {
                kind: "specification",
                name: "English: “4s” may be fours, four S or four seconds, and no rule tells which; a spaced “s” after a number is seconds; “the '80s” is the eighties",
              },
              suite: "plate/speech/read/plurals",
            },
            (n, c) =>
              Effect.sync(() => {
                refuses(`Count by ${n}s.`, `${n}s`);
                says(
                  `Wait ${n} s.`,
                  `Wait ${saidWords(`${n}`)} ${n === 1 ? "second" : "seconds"}.`,
                );
                if (n >= 10 && n < 100 && n % 10 === 0) {
                  c.note("decade");
                  says(`In the '${n}s`, `In the ${englishPlural(saidWords(`${n}`))}.`);
                } else {
                  c.note("refused");
                  refuses(`In the '${n}s`, `${n}s`);
                }
              }),
          ),
        ),
      ),
  );
});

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

  it("refuses a number opening its sentence before a capitalized word or written against a word, which may number a paragraph or count a noun, but says one a quotation opens in its phrase", () => {
    refuses("4 Later we ran.", "4");
    refuses("We hid. 4 Later we ran.", "4");
    refuses("2 Which is greater?", "2");
    refuses("12 Apples", "12");
    refuses("4 “We will go,” Kit said.", "4");
    refuses("1Mr. Pell ran.", "1Mr");
    refuses("3Then the road bent.", "3Then");
    refuses("8I swam far.", "8I");
    refuses("6 I’d go.", "6");
    refuses("6I’d go.", "6");
    says("“12 Ships and $5,000” by Ann Lee.", "Twelve Ships and five thousand dollars by Ann Lee.");
    says("He said “12 Ships” twice.", "He said twelve Ships twice.");
    says("1. Mr. Pell ran.", "One. Mr. Pell ran.");
    says("12 Feet of rope.", "Twelve Feet of rope.");
    says("4x is even.", "Four X is even.");
  });

  it("says signs on numbers and dashes by where they stand", () => {
    says("−6 −2 3 8", "Negative six, negative two, three, eight.");
    says("numbered 2−9", "Numbered two to nine.");
    says("the years 1990−1995", "The years nineteen ninety to nineteen ninety-five.");
    refuses("4 −2", "−");
    refuses("12 500", " ");
  });

  it("refuses a spaced sign beside a fraction, and a list a root or a group stands against, which may multiply its number", () => {
    says("−6 −2 3 8", "Negative six, negative two, three, eight.");
    refuses("9/7 −0.5", "−");
    refuses("1/2 −1/4 3/4", "−");
    refuses("−6 −2 3 √(5)", "−");
    refuses("− 7/5 −0.61 8 √(2)", "−");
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
    says("a $20 ticket", "A twenty dollar ticket.");
    refuses("$2.5", "$2.5");
    refuses("$20 ticket", "$20");
    refuses("¢", "¢");
  });

  it("says a decimal written with no whole part as its point and digits, as the same decimal after a zero says them, and keeps a stop before a number set apart a stop", () => {
    const parts = Array.from({ length: 40 }, (_, k) =>
      String(k * 37 + 1).padStart((k % 3) + 1, "0"),
    );

    assert.deepStrictEqual(
      parts.flatMap((digits) => [heard(`.${digits}`), heard(`Take .${digits} of it.`)]),
      parts.flatMap((digits) => [
        heard(`0.${digits}`).replace("Zero point", "Point"),
        heard(`Take 0.${digits} of it.`).replace("zero point", "point"),
      ]),
    );
    says(".25", "Point two five.");
    says("−.5", "Negative point five.");
    says("x = .5", "X equals point five.");
    says("[.4, 3]", "Open bracket, point four, three, close bracket.");
    says("Is .5 < 1?", "Is point five less than one?");
    says("Add 3. 5 more.", "Add three. Five more.");
    says("Add 3.5 more.", "Add three point five more.");
  });

  it("refuses a decimal with no whole part beside another operand on either side with only a space between, which may be one number's digits written apart or a list's next member, and reads one a comma, a sign or a group sets apart", () => {
    refuses("−6 .5 3 8", ".5");
    refuses("6 .5 3 8", ".5");
    refuses("Order 4 .5 6 from least.", ".5");
    refuses("Order 0.4 .5 .45 from least.", ".5");
    refuses("Order .4 .5 .45", ".4");
    refuses("Find 2.5 .5", ".5");
    refuses("The numbers 2 .5 and 7", ".5");
    refuses("Use 1 .25 here.", ".25");
    refuses("Values: 2 .5 7", ".5");
    refuses("The data are 4 .25 and 9.", ".25");
    refuses("Is 4 .5 or 45?", ".5");
    says("1, .5, 2", "One, point five, two.");
    refuses("−2 −.5 3 8", ".5");
    refuses("Order −.5 2 3", ".5");
    refuses("Order 0 −.5 1", ".5");
    refuses("Order −1 −.5 0", ".5");
    refuses("−.5 −.25 0 1", ".25");
    refuses("Find 2² .5", ".5");
    refuses("x .5", ".5");
    refuses("50% .5", ".5");
    refuses("3x .5", ".5");
    refuses("𝑎 .5", ".5");
    refuses(".5 π", ".5");
    says("Take a .5 cup.", "Take a point five cup.");
    refuses("Take .5 a day.", "a");
    refuses(".5y = 2", "y");
    says("Add .5 % more.", "Add point five percent more.");
    says("x = .5", "X equals point five.");
    says("(.5, 2)", "Open parenthesis, point five, two, close parenthesis.");
    says("It is .5.", "It is point five.");
    says("Order −2 −.25 −1", "Order negative two, negative point two five, negative one.");
    says(
      "Order .4, .5, .45 from least.",
      "Order point four, point five, point four five from least.",
    );
    says("−6, .5, 3, 8", "Negative six, point five, three, eight.");
    says("Find 3 − .5.", "Find three minus point five.");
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

  it("holds the superscript letters to Unicode's: each small letter a to z, its modifier letter", () => {
    const charted: readonly (readonly [string, number])[] = [
      ["MODIFIER LETTER SMALL A", 0x1d_43],
      ["MODIFIER LETTER SMALL B", 0x1d_47],
      ["MODIFIER LETTER SMALL C", 0x1d_9c],
      ["MODIFIER LETTER SMALL D", 0x1d_48],
      ["MODIFIER LETTER SMALL E", 0x1d_49],
      ["MODIFIER LETTER SMALL F", 0x1d_a0],
      ["MODIFIER LETTER SMALL G", 0x1d_4d],
      ["MODIFIER LETTER SMALL H", 0x2_b0],
      ["SUPERSCRIPT LATIN SMALL LETTER I", 0x20_71],
      ["MODIFIER LETTER SMALL J", 0x2_b2],
      ["MODIFIER LETTER SMALL K", 0x1d_4f],
      ["MODIFIER LETTER SMALL L", 0x2_e1],
      ["MODIFIER LETTER SMALL M", 0x1d_50],
      ["SUPERSCRIPT LATIN SMALL LETTER N", 0x20_7f],
      ["MODIFIER LETTER SMALL O", 0x1d_52],
      ["MODIFIER LETTER SMALL P", 0x1d_56],
      ["MODIFIER LETTER SMALL Q", 0x1_07_a5],
      ["MODIFIER LETTER SMALL R", 0x2_b3],
      ["MODIFIER LETTER SMALL S", 0x2_e2],
      ["MODIFIER LETTER SMALL T", 0x1d_57],
      ["MODIFIER LETTER SMALL U", 0x1d_58],
      ["MODIFIER LETTER SMALL V", 0x1d_5b],
      ["MODIFIER LETTER SMALL W", 0x2_b7],
      ["MODIFIER LETTER SMALL X", 0x2_e3],
      ["MODIFIER LETTER SMALL Y", 0x2_b8],
      ["MODIFIER LETTER SMALL Z", 0x1d_bb],
    ];

    assert.deepStrictEqual(
      [...SUPERSCRIPT_LETTERS],
      charted.map(([name, point]) => [String.fromCodePoint(point), name.at(-1)?.toLowerCase()]),
    );
    for (const [raised, letter] of SUPERSCRIPT_LETTERS) {
      assert.strictEqual(raised.normalize("NFKC"), letter);
    }
  });

  it("says a group raised to each superscript letter its sentence defines as a variable, and refuses it elsewhere", () => {
    for (const [raised, letter] of SUPERSCRIPT_LETTERS) {
      const named = letter.toUpperCase();
      says(
        `f(${letter}) = (1/3)${raised}`,
        `F of ${named} equals, open parenthesis, one third, close parenthesis, to the ${named} power.`,
      );
      refuses(`y = (1/3)${raised}`, raised);
      refuses(`Find f(${letter}) for (1/3)${raised}.`, raised);
      refuses(`f(${letter}) = 2. Find (1/3)${raised}.`, raised);
      refuses(`If f(${letter}) = 2, see (my note)${raised} here.`, raised);
      refuses(`f(${named}) = (1/3)${raised}`, raised);
    }
    says(
      "f(n) = 4(1/3)ⁿ",
      "F of N equals four, open parenthesis, one third, close parenthesis, to the N power.",
    );
    refuses("(a + b)ᵏ", "ᵏ");
    refuses("2ˣ", "ˣ");
    refuses("(2)ˣʸ", "ˣ");
    refuses("Shade (A ∪ B)ᶜ now.", "ᶜ");
    refuses("m∠A = (2x + 10)ᵒ", "ᵒ");
    refuses("h(y) = 7, and (n)ᵃ", "ᵃ");
    refuses("P(C) = 0.4. Find (A ∪ B)ᶜ.", "ᶜ");
    refuses("P(A) = 0.3, so (n = 25)ᵃ", "ᵃ");
    refuses("f(c) = 1. Shade (A ∪ B)ᶜ.", "ᶜ");
    refuses("f(a) = 2. See (note)ᵃ here.", "ᵃ");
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
    says("length (cm)", "Length, C M.");
    says("50%", "Fifty percent.");
    says("30° F", "Thirty degrees Fahrenheit.");
    says("5 s", "Five seconds.");
    refuses("3 kg box", "kg");
    refuses("4 in. Then add 2.", "in");
    refuses("Draw cm here.", "cm");
  });

  it("says nothing for a unit's abbreviation that glosses the unit's own words before it, its stop no sentence's end, and glosses nothing by any other abbreviation", () => {
    says("Mark yards (yd.), then feet.", "Mark yards, then feet.");
    says("Lengths are in centimeters (cm).", "Lengths are in centimeters.");
    says("Widths are in feet (ft.) and yards (yd.).", "Widths are in feet and yards.");
    says("The tank holds 9 gallons (gal.) of water.", "The tank holds nine gallons of water.");
    says("Volume is in liters (L).", "Volume is in liters.");
    says("Rates use miles per hour (mph).", "Rates use miles per hour.");
    says("Ask Doctor (Dr.) Vane.", "Ask Doctor, Dr. Vane.");
    says("Mark furlongs (fur.), then rods.", "Mark furlongs, fur. then rods.");
    refuses("Ask Doctor (DR) Vane.", "DR");
    refuses("The total (TT) is 5.", "TT");
    refuses("Add one tablespoon (Tbsp.) of salt.", "Tbsp");
    refuses("Area is in square feet (sq. ft.).", "sq");
    says("A unit (in.) is shown.", "A unit, I N, is shown.");
    says("Let the radius (r) be 4.", "Let the radius, R, be four.");
    says("He ran (Run.) Then sat.", "He ran, Run. Then sat.");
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

  it("says a small raised number glued before a root as a power only after a letter or a bracket, a five to nine alone there as the root's index, and refuses one after a digit or any other alone, a root's index there", () => {
    const radicands = Array.from({ length: 8 }, (_, k) => k + 2);

    assert.deepStrictEqual(
      radicands.flatMap((n) => [
        heard(`x² √${String(n)}`),
        heard(`x³√${String(n)}`),
        heard(`7ab²√(${String(n)}b)`),
        heard(`(x + 1)²√${String(n)}`),
        heard(`${String(n)}²√5`),
        heard(`${String(n)}³√x`),
        heard(`What is ${String(n)}⁴√16?`),
        heard(`Find ²√${String(n)}.`),
        heard(`⁵√(${String(n)}n)`),
        heard(`${String(n)}⁵√(x)`),
        heard(`¹²√${String(n)}`),
      ]),
      radicands.flatMap((n) => [
        `X squared times the square root of ${saidWords(`${n}`)}.`,
        `X cubed times the square root of ${saidWords(`${n}`)}.`,
        `Seven A B squared times the square root of ${saidWords(`${n}`)} B.`,
        `Open parenthesis, X plus one, close parenthesis, squared times the square root of ${saidWords(`${n}`)}.`,
        "refused ²",
        "refused ³",
        "refused ⁴",
        "refused ²",
        `The fifth root of ${saidWords(`${n}`)} N.`,
        "refused ⁵",
        "refused ¹",
      ]),
    );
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
      "What is the value of the 3 in 3,628?",
      "What is the value of the three in three six two eight?",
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

  it("says a span of years in parentheses after a given name and a surname as years, its parentheses as pauses, and any other range there as a count's", () => {
    says(
      "Mira Holt (1815–1852) wrote notes.",
      "Mira Holt, eighteen fifteen to eighteen fifty-two, wrote notes.",
    );
    says(
      "The poet Mira Holt (1815–1852) wrote notes.",
      "The poet Mira Holt, eighteen fifteen to eighteen fifty-two, wrote notes.",
    );
    says(
      "Mira Holt (1815–1990) wrote notes.",
      "Mira Holt, open parenthesis, one thousand eight hundred fifteen to one thousand nine hundred ninety, close parenthesis, wrote notes.",
    );
    says(
      "Mira Holt (1852–1815) wrote notes.",
      "Mira Holt, open parenthesis, one thousand eight hundred fifty-two to one thousand eight hundred fifteen, close parenthesis, wrote notes.",
    );
    says(
      "In Vell (1500–1600), art grew.",
      "In Vell, open parenthesis, one thousand five hundred to one thousand six hundred, close parenthesis, art grew.",
    );
    says(
      "The Oru (1368–1644) ruled the coast.",
      "The Oru, open parenthesis, one thousand three hundred sixty-eight to one thousand six hundred forty-four, close parenthesis, ruled the coast.",
    );
    says(
      "Shift B (1500–1600) is short.",
      "Shift B, open parenthesis, one thousand five hundred to one thousand six hundred, close parenthesis, is short.",
    );
    says(
      "The lab is open Monday (1100–1200) only.",
      "The lab is open Monday, open parenthesis, one thousand one hundred to one thousand two hundred, close parenthesis, only.",
    );
    says(
      "Team Red (1200–1500) won.",
      "Team Red, open parenthesis, one thousand two hundred to one thousand five hundred, close parenthesis, won.",
    );
    says(
      "Pages (1250–1300) are torn.",
      "Pages, open parenthesis, one thousand two hundred fifty to one thousand three hundred, close parenthesis, are torn.",
    );
    says(
      "Exit Q (1200–1300)",
      "Exit Q, open parenthesis, one thousand two hundred to one thousand three hundred, close parenthesis.",
    );
    says(
      "Group B (1500–1800)",
      "Group B, open parenthesis, one thousand five hundred to one thousand eight hundred, close parenthesis.",
    );
    says(
      "Room Nine (1200–1250) is shut.",
      "Room Nine, open parenthesis, one thousand two hundred to one thousand two hundred fifty, close parenthesis, is shut.",
    );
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

  it("says a word of the closed list in capitals in lower case, and refuses any other run of capitals, a Roman numeral's shape, one in a formula, against a digit or set apart after a number", () => {
    refuses("The TV is on.", "TV");
    refuses("Press HOLD to start.", "HOLD");
    refuses("Tap QUEUE to start.", "QUEUE");
    refuses("By SSA, they match.", "SSA");
    refuses("Is AAA a rule?", "AAA");
    refuses("Flip twice: HH or TT?", "HH");
    refuses("ABCDEFG is a heptagon.", "ABCDEFG");
    refuses("Buy a AAA battery.", "AAA");
    says("Tick ALL that fit.", "Tick all that fit.");
    says("x AND y", "X and Y.");
    refuses("the sum of squared errors (SSE) column", "SSE");
    refuses("Wear PPE in the lab.", "PPE");
    refuses("The CDC gave advice.", "CDC");
    refuses("We saw the NCAA game.", "NCAA");
    refuses("They banned DDT long ago.", "DDT");
    refuses("Open the WWW site.", "WWW");
    says("R&D costs", "R and D costs.");
    says("In triangle PQR, tick ALL that fit.", "In triangle P Q R, tick all that fit.");
    refuses("I AM here.", "AM");
    refuses("Choose 1 NOT 2.", "NOT");
    refuses("The car went 5 KM.", "KM");
    refuses("Drive at 60 MPH for 2 hours.", "MPH");
    refuses("The box weighs 10 KG.", "KG");
    refuses("Use 3 CM of tape.", "CM");
    refuses("Wait 5 MINUTES here.", "MINUTES");
    refuses("KM : MN = 2 : 3", "KM");
    refuses("(XY)² = 9", "XY");
    refuses("f(AB) = 2", "AB");
    refuses("2(AB) = 6", "AB");
    refuses("AB(x) = 2", "AB");
    refuses("CO2 is a gas.", "CO");
    refuses("x = 2 AB.", "AB");
    refuses("Triangle PQR is drawn beside STU. Is ST longer?", "STU");
    refuses("Mark K, M and N on the page. Draw KM and KN.", "KM");
    refuses("Doors open at 7 AM daily.", "AM");
    refuses("The PM spoke.", "PM");
    refuses("The XIV rows fit.", "XIV");
    refuses("Ode IV is short.", "IV");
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

  it("says a hyphen-minus written against two numbers as minus in a chain another sign of operation goes on, and as “to” in a label opening a text", () => {
    says("71+16-9=n", "Seventy-one plus sixteen minus nine equals N.");
    says("9-4×2", "Nine minus four times two.");
    refuses("5-3=2", "-");
    says("P3-6: Sort the Cards", "P three to six: Sort the Cards.");
    refuses("P6-3: Sort the Cards", "-");
    refuses("Sort P3-6: the Cards", "-");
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
    says("Drive 3mph.", "Drive three miles per hour.");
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

  it("refuses a hyphen set apart from a word, never gluing it on: a minus, a compound's hyphen and a word part's are one shape there", () => {
    refuses("It is -ab.", "-");
    refuses("Cut a 3 -inch strip.", "-");
    says("Cut a 3-inch strip.", "Cut a three-inch strip.");
    refuses("Mark the q -axis.", "-");
    refuses("List the p - and q -values.", "-");
    refuses("She took a 6− week course.", "−");
    refuses("Subtract: 30 -eight", "-");
    refuses("Find 9 -twelve.", "-");
    refuses("The answer is 10 -three.", "-");
    refuses("Total = 40 -items", "-");
    refuses("P = 100 -price", "-");
    refuses("Area = 64 -side", "-");
    refuses("Let n = 7 -rows.", "-");
    refuses("Total = 50 -discount.", "-");
    refuses("Use 20 -price here.", "-");
    refuses("y = 1 -beta x", "-");
    refuses("Add -ful to hope.", "-");
    says("Add the suffix -ship to friend.", "Add the suffix ship to friend.");
  });

  it("joins a coordinate's letter to its axis noun across a hyphen set apart from the letter, after a word or a mark alone", () => {
    says("Where does the plane meet the z -axis?", "Where does the plane meet the z-axis?");
    says("Each z -value is odd.", "Each z-value is odd.");
    says("Rise = 4, z -intercept = 6", "Rise equals four, z-intercept equals six.");
    refuses("Let k = z -intercept.", "-");
    refuses("Let z -ful be odd.", "-");
    refuses("Mark the x -range.", "-");
    refuses("Name the y -label.", "-");
    refuses("Each x −value is odd.", "−");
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

  it("says a whole number written with a leading zero digit by digit, and zero alone and a decimal as before", () => {
    says("007", "Zero zero seven.");
    says("Go to Room 042.", "Go to Room zero four two.");
    says("0101 in binary is 5.", "Zero one zero one in binary is five.");
    says("0", "Zero.");
    says("0.05", "Zero point zero five.");
    says("0.5", "Zero point five.");
  });

  it("reads “in” after a number as the word only before a determiner or “all”", () => {
    refuses("Kim is 4 ft 2 in tall.", "in");
    refuses("A 4 in by 6 in card.", "in");
    says("Put 2 in the box.", "Put two in the box.");
    says("There are 3 in all.", "There are three in all.");
    says("It is 2 in.", "It is two inches.");
  });

  it("says the answer words in capitals and refuses every other run", () => {
    says("TRUE or FALSE?", "True or false?");
    says("Answer YES or NO.", "Answer yes or no.");
    says("TALKALOT is on the shelf.", "Talkalot is on the shelf.");
    says("Tap MEMORY again.", "Tap memory again.");
    says("Tap SELECT, then go.", "Tap select, then go.");
    says("Find the ANNUAL rate.", "Find the annual rate.");
    refuses("Tap MEMORY2 now.", "MEMORY");
    refuses("Mark NO2.", "NO");
    refuses("Mark 3YES.", "YES");
    refuses("Is it OK?", "OK");
  });

  it("pauses at an ellipsis, saying nothing, and drops format characters", () => {
    says("Choose…", "Choose.");
    says("Then…?", "Then?");
    refuses("Wait… then add 2.", "…");
    refuses("Count 1, 2, …, 10.", "…");
    refuses("1 + 2 + … + 10", "…");
    refuses("Pages 1…5", "…");
    says("co\u00ADoperate", "Cooperate.");
    says("7\u2060 + 2", "Seven plus two.");
  });

  it("refuses “pt” after a number, points or pints", () => {
    refuses("It is 2 pt.", "pt");
  });

  it("refuses a unit with no number before it in a text that holds more than it", () => {
    refuses("a gal", "gal");
    refuses("Find the mph.", "mph");
    refuses("Speed ft/s", "ft/s");
  });

  it("reads “in” after a grouped number as the word before any word but a dimension", () => {
    says(
      "Write 47,615 in expanded form.",
      "Write forty-seven thousand six hundred fifteen in expanded form.",
    );
    refuses("It is 2,000 in tall.", "in");
    refuses("Kim is 2 in tall.", "in");
  });

  it("refuses a decade not of a year's tens", () => {
    refuses("the 1995s", "1995s");
    refuses("the 0990s", "0990s");
  });

  it("says a word written with a hyphen at its end as a prefix, the word", () => {
    says("The prefix re- means again.", "The prefix re means again.");
    says("pre-, post-", "Pre, post.");
    says("Add “un-” to it.", "Add un to it.");
    says("It starts with dis-.", "It starts with dis.");
    says("The prefix re– means again.", "The prefix re means again.");
    says("trans- (across)", "Trans, across.");
    says("a well-known rule", "A well-known rule.");
  });

  it("refuses a power written flat after a unit", () => {
    refuses("It is 5 cm2.", "cm");
    refuses("It is 9.8 m/s2.", "m/s");
    refuses("It is 9.8 m/s 2.", "m/s");
    refuses("It is 5 m2.", "m");
    says("It is 5 m².", "It is five square meters.");
    refuses("the 200s", "200s");
  });

  it("refuses a sign standing as an entry of its own", () => {
    refuses("+, -, x, ÷", "-");
    refuses("-", "-");
    refuses("Pick one: 1, −, 3", "−");
    refuses("+, –, x", "–");
    says("+", "Plus.");
    refuses("( - )", "-");
    refuses("[+, -]", "-");
    refuses("+; -; x", "-");
    says("Find 7 − 2.", "Find seven minus two.");
  });

  it("never drops a dash unsaid, a text's last one said as its stop", () => {
    refuses("– 3", "–");
    says("It most nearly means—", "It most nearly means.");
    says("x – 3", "X minus three.");
    says("pages 4–9", "Pages four to nine.");
    says("He waited — then left.", "He waited, then left.");
  });

  it("refuses a text of marks alone at the marks it shows, and a text that shows nothing naming no character", () => {
    refuses("", "");
    refuses(" ", "");
    refuses(".", ".");
    refuses("“”", "“”");
    refuses("?!", "?!");
    refuses("?", "?");
  });

  it("says a word a direction shouts in capitals as the word in lower case reads", () => {
    const words =
      "NOT ALL BOTH EACH EVERY BEST LEAST MOST ONLY EXCEPT NEVER ALWAYS ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN CORRECT INCORRECT".split(
        " ",
      );

    assert.deepStrictEqual(
      words.map((word) => heard(`Pick ${word} of these.`)),
      words.map((word) => heard(`Pick ${word.toLowerCase()} of these.`)),
    );
  });

  it("refuses every run of capitals no word list holds, with a vowel or none", () => {
    const letters = "BCDFJMVXYAEIHZ".split("");
    const pairs = letters.flatMap((first) => letters.map((second) => `${first}${second}`));
    const triples = pairs.flatMap((pair) => letters.map((last) => `${pair}${last}`));
    const runs = [...pairs, ...triples, ...pairs.map((run) => `${run}É`)];

    assert.deepStrictEqual(
      runs.map((run) => heard(`We saw the ${run} sign.`)),
      runs.map((run) => `refused ${run}`),
    );
  });

  it("says a word part a hyphen starts after “suffix” or “ending” as the part alone, and refuses the hyphen anywhere else", () => {
    const parts = ["ship", "hood", "ward", "ish", "s", "y"];
    const leads = ["suffix", "Suffix", "ending", "endings"];
    const said = (part: string): string => (part.length === 1 ? part.toUpperCase() : part);
    const words = parts.filter((part) => part.length > 1);

    assert.deepStrictEqual(
      [
        ...leads.flatMap((lead) => parts.map((part) => heard(`The ${lead} -${part} counts.`))),
        ...words.map((part) => heard(`Add -${part} here.`)),
      ],
      [
        ...leads.flatMap((lead) => parts.map((part) => `The ${lead} ${said(part)} counts.`)),
        ...words.map(() => "refused -"),
      ],
    );
  });

  it("says a file's name by its stem, “dot” and its extension's letters, and refuses any other shape", () => {
    const stems = ["ka", "lo", "mi"].flatMap((first) =>
      ["ven", "dor", "pel"].map((second) => `${first}${second}`),
    );
    const extensions = ["png", "jpg", "gif", "pdf", "txt"];
    const names = stems.flatMap((stem) => extensions.map((extension) => ({ extension, stem })));

    assert.deepStrictEqual(
      [
        ...names.map(({ extension, stem }) => heard(`Open ${stem}.${extension} now.`)),
        ...stems.flatMap((stem) => [
          heard(`Open my_${stem}.png now.`),
          heard(`Open ${stem}.png's tab.`),
          heard(`Open -${stem}.png now.`),
          heard(`Open ${stem}.zzz now.`),
          heard(`Open ${stem.slice(0, 2)}.png now.`),
          heard(`Open ${stem.charAt(0)}${stem.slice(1).toUpperCase()}.png now.`),
        ]),
      ],
      [
        ...names.map(
          ({ extension, stem }) =>
            `Open ${stem} dot ${extension.toUpperCase().split("").join(" ")} now.`,
        ),
        ...stems.flatMap(() => [
          "refused .",
          "refused .",
          "refused .",
          "refused .",
          "refused .",
          "refused .",
        ]),
      ],
    );
  });

  it("says a word holding Latin letters with diacritics as written, and refuses it in capitals or split", () => {
    const words = ["é", "ü", "ñ", "ø", "å"].flatMap((letter) =>
      ["b", "m", "t"].map((start) => `${start}${letter}rel`),
    );

    assert.deepStrictEqual(
      [
        ...words.map((word) => heard(`We said ${word} twice.`)),
        ...words.map((word) => heard(`We said ${word.toUpperCase()} twice.`)),
        ...words.map((word) => heard(`We said ${word.slice(0, 2)}​${word.slice(2)} twice.`)),
      ],
      [
        ...words.map((word) => `We said ${word} twice.`),
        ...words.map((word) => `refused ${word.toUpperCase()}`),
        ...words.map(() => "refused ​"),
      ],
    );
  });

  it("says a copyright's sign once and its years as years, and leaves a trademark's mark unsaid", () => {
    const years = Array.from({ length: 20 }, (_, k) => 1961 + k);
    const year = (y: number): string => `nineteen ${saidWords(`${y % 100}`)}`;
    const upper = (words: string): string => `${words.charAt(0).toUpperCase()}${words.slice(1)}`;

    assert.deepStrictEqual(
      years.flatMap((y) => [
        heard(`© ${String(y)} by Acme.`),
        heard(`Copyright © ${String(y)} Acme`),
        heard(`© Copyright ${String(y)} Acme`),
        heard(`© ${String(y)}–${String(y + 1)}`),
        heard(`Copyright ${String(y)}`),
        heard(`© ${String(y)}, ${String(y + 1)}, and ${String(y + 2)}`),
        heard(`© ${String(y)} Copyright`),
        heard(`© ${String(y)} ©`),
        heard(`© ${String(y)} Copyright ${String(y + 1)}`),
        heard(`© ${String(y)}—${String(y + 1)}; ${String(y + 2)}`),
        heard(`Copyright © ${String(y % 10)}`),
        heard(`© ${String(y)}, ${String(y % 100)}`),
        heard(`© ${String(y)} (rev. ${String(y + 1)})`),
        heard(`© ${String(y)} renewed ${String(y + 30)}`),
        heard(`Zed® and Kel™ ${String(y)}`),
        heard(`© ${String(y)} ${String((y % 9) + 1)}M Company`),
        heard(`© ${String(y)} by Acme, Inc., and ${String(y + 1)}`),
        heard(`© ${String(y)} Area ${String(y % 90)} Productions`),
        heard(`© ${String(y)} Acme. ${String(y % 90)} apples are red.`),
      ]),
      years.flatMap((y) => [
        `Copyright ${year(y)} by Acme.`,
        `Copyright ${year(y)}, Acme.`,
        `Copyright ${year(y)}, Acme.`,
        `Copyright ${year(y)} to ${year(y + 1)}.`,
        `Copyright ${String(y)}.`,
        `Copyright ${year(y)}, ${year(y + 1)}, and ${year(y + 2)}.`,
        `Copyright ${year(y)}.`,
        `Copyright ${year(y)}.`,
        `Copyright ${year(y)}, ${year(y + 1)}.`,
        `Copyright ${year(y)} to ${year(y + 1)}; ${year(y + 2)}.`,
        `refused ${String(y % 10)}`,
        "refused ,",
        `refused ${String(y)}`,
        `refused ${String(y + 30)}`,
        `Zed and Kel ${saidWords(`${y}`)}.`,
        `refused ${String((y % 9) + 1)}M`,
        `refused ${String(y + 1)}`,
        `refused ${String(y % 90)}`,
        `Copyright ${year(y)}, Acme. ${upper(saidWords(`${y % 90}`))} apples are red.`,
      ]),
    );
  });

  it("refuses a hyphen glued between a number and a capital, or a lone small letter away from mathematics, a name's or a label's and no minus, a subtraction with nothing mathematical beside it refused too", () => {
    const numbers = Array.from({ length: 9 }, (_, k) => k + 1);

    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heard(`Which is NOT a ${String(n)}-D shape?`),
        heard(`Which is NOT a K-${String(n)} school?`),
        heard(`The ${String(n)}-H Club met.`),
        heard(`Do Part ${String(n)}-b next.`),
        heard(`Draw a ${String(n)}-d net.`),
        heard(`Read Step ${String(n)}-c: wait.`),
        heard(`Simplify ${String(n)}-a.`),
        heard(`Solve ${String(n)}-x = 1.`),
        heard(`Let y = ${String(n)}-x.`),
        heard(`Find (${String(n)}-x).`),
      ]),
      numbers.flatMap((n) => [
        "refused -",
        "refused -",
        "refused -",
        "refused -",
        "refused -",
        "refused -",
        "refused -",
        `Solve ${saidWords(`${n}`)} minus X equals one.`,
        `Let Y equals ${saidWords(`${n}`)} minus X.`,
        `Find, open parenthesis, ${saidWords(`${n}`)} minus X, close parenthesis.`,
      ]),
    );
  });

  it("says a number before a run of capitals naming points written against it as its coefficient, no sentence's end, refuses one set apart but in the givens' shape, keeps givens one to a line apart, and says a colon set apart between two such runs as a ratio's", () => {
    const numbers = Array.from({ length: 9 }, (_, k) => k + 1);
    const breaks = [" ", "\n", "\n\n"];

    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heard(`In △PQR, PQ = ${String(n)}QR.`),
        heard(`In △PQR, ${String(n)}PQ = QR.`),
        heard(`In △PQR, QR = ${String(n)}.5PQ.`),
        heard(`In △PQR, PQ = ${String(n)} QR.`),
        heard(`In △PQR, PQ = ${String(n)}/2 QR, so QR = 2.`),
        ...breaks.map((gap) => heard(`In △PQR, PQ = ${String(n)}${gap}QR = ${String(n + 1)}.`)),
        ...breaks.map((gap) => heard(`In △PQR, PQ = ${String(n)}${gap}QR is longer.`)),
        heard(`In △PQR, PQ = ${String(n)} QR + RP.`),
        heard(`In △PQR, PQ = ${String(n)} QR − RP.`),
        heard(`In △PQR, PQ = ${String(n)} QR².`),
        heard(`In △PQR, (PQ = ${String(n)} QR)`),
        heard(`In △PQR, PQ = ${String(n)} QR and RP = 6.`),
        heard(`In △PQR, PQ = ${String(n)} QR, so RP = 6.`),
        heard(`In △PQR, ${String(n)} PQ = QR.`),
        heard(`△PQR ∼ △STU. PQ = ${String(n)} ST + 1.`),
        heard(`△PQR ∼ △STU, so PQ = ${String(n)} ST − 1.`),
        heard(`If △PQR ∼ △STU, then PQ = ${String(n)} ST + 1.`),
        heard(`△PQR ∼ △STU. PQ² = ${String(n)} ST².`),
        heard(`x ∼ 3. ${String(n)} PQ = 6.`),
        heard(`In △PQR, PQ : QR = ${String(n)} : 1.`),
        heard(`In △PQR, PQ: QR = ${String(n)} : 1.`),
        heard(`We ran ${String(n)} laps. It fizzed.`),
      ]),
      numbers.flatMap((n) => {
        const said = saidWords(`${n}`);
        const next = saidWords(`${n + 1}`);

        return [
          `In triangle P Q R, P Q equals ${said} Q R.`,
          `In triangle P Q R, ${said} P Q equals Q R.`,
          `In triangle P Q R, Q R equals ${said} point five P Q.`,
          "refused QR",
          "refused QR",
          ...breaks.map(() => `In triangle P Q R, P Q equals ${said}. Q R equals ${next}.`),
          ...breaks.map(() => "refused QR"),
          ...Array.from({ length: 6 }, () => "refused QR"),
          "refused PQ",
          ...Array.from({ length: 4 }, () => "refused ST"),
          "refused PQ",
          `In triangle P Q R, P Q to Q R equals ${said} to one.`,
          `In triangle P Q R, P Q: Q R equals ${said} to one.`,
          `We ran ${said} laps. It fizzed.`,
        ];
      }),
    );
  });

  it("reads a run of capitals that spells a shouted word as a name where it is glued to a digit or the text names its letters, and refuses the givens' shape in a text with a tilde", () => {
    const numbers = Array.from({ length: 9 }, (_, k) => k + 1);
    const figures = [
      { figure: "MNO", name: "NO" },
      { figure: "TEN", name: "TEN" },
      { figure: "ONE", name: "ONE" },
    ];
    const cases = figures.flatMap((figure) => numbers.map((n) => ({ ...figure, n })));
    const spelled = (text: string): string => text.split("").join(" ");

    assert.deepStrictEqual(
      cases.flatMap(({ figure, n, name }) => [
        heard(`△${figure} ∼ △PQR. QR = ${String(n)}${name}.`),
        heard(`△${figure} ∼ △PQR. QR = ${String(n)}${name} + 1.`),
        heard(`In △${figure}, QR = ${String(n)}${name}.`),
        heard(`△${figure} ∼ △PQR. QR = ${String(n)} ${name}.`),
        heard(`△${figure} ∼ △PQR. QR = ${String(n)} ${name} + 1.`),
        heard(`If △${figure} ∼ △PQR, then QR = ${String(n)} ${name}².`),
        heard(`△${figure} ∼ △PQR. ${String(n)} ${name} = QR.`),
        heard(`In △${figure}, QR = ${String(n)} ${name}.`),
        heard(`△${figure} ∼ △PQR. PQ : ${figure.slice(0, 2)} = QR : ${name}.`),
        heard(`△${figure} ∼ △PQR. ${name} : QR = ${String(n)} : 2.`),
        heard(`△${figure} ∼ △PQR. PQ = ${String(n)} QR = ${String(n + 1)}.`),
        heard(`△${figure} ∼ △PQR, so PQ = ${String(n)} QR = ${String(n + 1)}.`),
        heard(`In △PQR, PQ = ${String(n)} QR = ${String(n + 1)}.`),
        heard(`Choose ${String(n)} NOT ${String(n + 1)}.`),
      ]),
      cases.flatMap(({ figure, n, name }) => {
        const said = saidWords(`${n}`);
        const next = saidWords(`${n + 1}`);
        const similar = `Triangle ${spelled(figure)} is similar to triangle P Q R.`;

        return [
          `${similar} Q R equals ${said} ${spelled(name)}.`,
          `${similar} Q R equals ${said} ${spelled(name)} plus one.`,
          `In triangle ${spelled(figure)}, Q R equals ${said} ${spelled(name)}.`,
          `refused ${name}`,
          `refused ${name}`,
          `refused ${name}`,
          `refused ${name}`,
          `refused ${name}`,
          `${similar} P Q to ${spelled(figure.slice(0, 2))} equals Q R to ${spelled(name)}.`,
          `${similar} ${spelled(name)} to Q R equals ${said} to two.`,
          "refused QR",
          "refused QR",
          `In triangle P Q R, P Q equals ${said}. Q R equals ${next}.`,
          "refused NOT",
        ];
      }),
    );
  });

  it("refuses a number set apart before a word starting with a capital in a text holding a tilde, but its unit, and keeps main's sentence end elsewhere", () => {
    const numbers = Array.from({ length: 9 }, (_, k) => k + 1);
    const openers = ["△ABC ∼ △DEF.", "x ∼ 3.", "If △ABC ∼ △DEF, then"];
    const rests = [
      { rest: "NO + 1.", word: "NO" },
      { rest: "TEN + 1.", word: "TEN" },
      { rest: "ONE.", word: "ONE" },
      { rest: "AND BC = 3.", word: "AND" },
      { rest: "NOT 4.", word: "NOT" },
      { rest: "Dx + 1.", word: "Dx" },
      { rest: "Ab.", word: "Ab" },
      { rest: "Find x.", word: "Find" },
    ];
    const cases = openers.flatMap((opener) =>
      rests.flatMap((rest) => numbers.map((n) => ({ ...rest, n, opener }))),
    );

    assert.deepStrictEqual(
      [
        ...cases.map(({ n, opener, rest }) => heard(`${opener} AB = ${String(n)} ${rest}`)),
        ...numbers.map((n) => heard(`Choose ${String(n)} NOT ${String(n + 1)}.`)),
        ...numbers.map((n) => heard(`We ran ${String(n)} Find laps.`)),
        ...numbers.map((n) => heard(`x ∼ ${String(n)} N.`)),
      ],
      [
        ...cases.map(({ word }) => `refused ${word}`),
        ...numbers.map(() => "refused NOT"),
        ...numbers.map((n) => `We ran ${saidWords(`${n}`)}. Find laps.`),
        ...numbers.map(
          (n) => `X is approximately ${saidWords(`${n}`)} ${n === 1 ? "newton" : "newtons"}.`,
        ),
      ],
    );
  });

  it("says a meridiem in capitals with its stop set apart", () => {
    const hours = Array.from({ length: 12 }, (_, k) => k + 1);

    assert.deepStrictEqual(
      hours.flatMap((h) => [
        heard(`By ${String(h)}:00 P.M . the bus left.`),
        heard(`By ${String(h)}:00 A.M . the bus left.`),
      ]),
      hours.flatMap((h) => [
        `By ${saidWords(`${h}`)} p.m. the bus left.`,
        `By ${saidWords(`${h}`)} a.m. the bus left.`,
      ]),
    );
  });

  it("says “sq” between a number and a unit as the unit squared reads", () => {
    const units = ["ft", "in", "yd", "m", "cm", "mi", "km", "mm"];
    const counts = Array.from({ length: 12 }, (_, k) => k + 2);
    const cases = units.flatMap((unit) => counts.map((n) => ({ n, unit })));

    assert.deepStrictEqual(
      [
        ...cases.map(({ n, unit }) => heard(`It is ${String(n)} sq ${unit}.`)),
        heard("Find sq ft."),
      ],
      [...cases.map(({ n, unit }) => heard(`It is ${String(n)} ${unit}².`)), "refused sq"],
    );
  });

  it("says a letter written against a decimal as its variable only where the text uses it alone", () => {
    const letters = "bcdkqrvw".split("");
    const decimals = ["0.7", "4.25", "91.5"];
    const cases = letters.flatMap((letter) => decimals.map((decimal) => ({ decimal, letter })));
    const said = (decimal: string): string => saidWords(decimal);

    assert.deepStrictEqual(
      cases.flatMap(({ decimal, letter }) => [
        heard(`y = ${decimal}${letter} + 5, where ${letter} is 2.`),
        heard(`${decimal}${letter}`),
      ]),
      cases.flatMap(({ decimal, letter }) => [
        `Y equals ${said(decimal)} ${letter.toUpperCase()} plus five, where ${letter.toUpperCase()} is two.`,
        `refused ${letter}`,
      ]),
    );
  });

  it("says a letter after a decimal or a grouped number as its variable where it is a term of a formula of one relation, and refuses it alone, on two relations or where a unit may stand", () => {
    const letters = "jkqz".split("");
    const decimals = ["0.386", "6.83", "83.9", "4,096"];
    const cases = letters.flatMap((letter) => decimals.map((decimal) => ({ decimal, letter })));

    assert.deepStrictEqual(
      cases.flatMap(({ decimal, letter }) => [
        heard(`${decimal}${letter} − 6 ≤ 13`),
        heard(`13 > 8 × ${decimal}${letter}`),
        heard(`9(${decimal}${letter}) > 17`),
        heard(`${decimal}${letter}³ − 1 ≥ 11`),
        heard(`${decimal}${letter}`),
        heard(`Round ${decimal}${letter}.`),
        heard(`${decimal}${letter} − 6 ≤ 13 ≤ 20`),
        heard(`It was ${decimal}${letter} − 6`),
      ]),
      cases.flatMap(({ decimal, letter }) => {
        const [number, name] = [saidWords(decimal), letter.toUpperCase()];
        const opened = `${number.charAt(0).toUpperCase()}${number.slice(1)}`;
        return [
          `${opened} ${name} minus six is less than or equal to thirteen.`,
          `Thirteen is greater than eight times ${number} ${name}.`,
          `Nine, open parenthesis, ${number} ${name}, close parenthesis, is greater than seventeen.`,
          `${opened} ${name} cubed minus one is greater than or equal to eleven.`,
          `refused ${letter}`,
          `refused ${letter}`,
          `refused ${letter}`,
          `refused ${letter}`,
        ];
      }),
    );
    says(
      "12q − 5 > 0.386 q − 1",
      "Twelve Q minus five is greater than zero point three eight six Q minus one.",
    );
    says(
      "j ≥ 0.386c − 9",
      "J is greater than or equal to zero point three eight six C minus nine.",
    );
    says("k = 6.83s", "K equals six point eight three seconds.");
    refuses("7 j − 2 j > 4 j", "j");
    refuses("7 k − 1 ≥ 6", "k");
    refuses("8 q > 13", "q");
    refuses("Tile a 9 x 7 wall.", "x");
    refuses("2.97z = 297%", "z");
    says("2.97z − 4 ≥ 3", "Two point nine seven Z minus four is greater than or equal to three.");
  });

  it("refuses a letter set apart after a number before an operation said in words, which may be a unit's symbol in prose", () => {
    refuses("The van holds 6 t plus crates.", "t");
    refuses("The barn rests 9 d minus holidays.", "d");
    refuses("Its side is 11 k plus a bit.", "k");
    refuses("Tile a 9 x 7 wall plus trim.", "x");
    refuses("Add 3 g plus salt.", "g");
  });

  it("says two small letters between a formula's signs as a product, and refuses them beside a word, as “or”, between two differing signs of one kind unless each letter stands alone, or on two relations", () => {
    says("j ≥ qz − 13", "J is greater than or equal to Q Z minus thirteen.");
    says("11 − jk − 7 ≠ 0", "Eleven minus J K minus seven is not equal to zero.");
    says(
      "k³ − qz + 9 > 1. Find q and z.",
      "K cubed minus Q Z plus nine is greater than one. Find Q and Z.",
    );
    refuses("k³ − qz + 9 > 1", "qz");
    refuses("7 − or + 3 > j", "or");
    refuses("j > or = 11", "or");
    refuses("Let o and r be sides. o − or + r ≥ 8", "or");
    refuses("j > 4 − up front", "up");
    refuses("j ≤ qz", "qz");
    refuses("qz ≥ 9", "qz");
    refuses("j < qz − 1 < 7", "qz");
    refuses("j − qz", "qz");
  });

  it("says “in” after a number before a phrase no inches precede, and refuses it before any other word", () => {
    says("Show 13 in vertex form.", "Show thirteen in vertex form.");
    refuses("Show 13 in vertex notation.", "in");
    refuses("The kite measures 8 in vertex to vertex.", "in");
    refuses("The strut is 8 in vertex to vertex.", "in");
    refuses("Each side is 3 in, measured 4 in vertex to vertex.", "in");
    refuses("A 6 in vertex angle", "in");
    refuses("The pyramid is 9 in vertex height.", "in");
    refuses("A 14 in round form holds it.", "in");
    refuses("Leave 13 in mixed form.", "in");
    refuses("The shelf is 17 in long.", "in");
    says("The wire is 13 in.", "The wire is thirteen inches.");
  });

  it("finds a text's chains of terms and signs once per text, every later query of it costing no second pass", () => {
    const pieces: Parameters<typeof chainsOf>[0] = [];
    assert.strictEqual(chainsOf(pieces), chainsOf(pieces));
  });

  it("says an arrow between two values “to”, and refuses one anywhere else", () => {
    const numbers = Array.from({ length: 20 }, (_, k) => k + 1);

    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heard(`${String(n)} → ${String(n + 1)}`),
        heard(`Start ${String(n)} → End __`),
        heard(`${String(n)} →`),
        heard(`Press → ${String(n)} times.`),
      ]),
      numbers.flatMap((n) => {
        const said = saidWords(`${n}`);

        return [
          `${said.charAt(0).toUpperCase()}${said.slice(1)} to ${saidWords(`${n + 1}`)}.`,
          `Start ${said} to End blank.`,
          "refused →",
          "refused →",
        ];
      }),
    );
  });

  it("says a group of numbers nested after an operation's sign as mathematics, and refuses one around words", () => {
    const denominators = Array.from({ length: 7 }, (_, k) => k + 3);

    assert.deepStrictEqual(
      denominators.flatMap((d) => [
        heard(`(8 × (1/${String(d)}))`),
        heard(`(pears × (1/${String(d)}))`),
      ]),
      denominators.flatMap((d) => [
        `Open parenthesis, eight times, open parenthesis, ${saidWords(`1/${d}`)}, close parenthesis, close parenthesis.`,
        "refused )",
      ]),
    );
  });

  it("says a Roman numeral from I to XXXIX as a count after a noun that numbers (one letter only where its document writes a longer numeral after the same noun) and as a rank after a name, and refuses it anywhere else, ill-formed, past XXXIX or as Roman letters after a name, a run holding D or M refused as any run off the closed list", () => {
    const digits = [
      ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"],
      ["", "X", "XX", "XXX"],
    ];
    const numbers = Array.from({ length: 39 }, (_, k) => k + 1);
    const roman = (n: number): string =>
      `${digits[1]?.[Math.floor(n / 10)] ?? ""}${digits[0]?.[n % 10] ?? ""}`;
    const suffix = (n: number): string =>
      n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");

    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heardBeside(`We saw Act ${roman(n)}.`, "Then read Act II."),
        heardBeside(`We read Chapter ${roman(n)}.`, "Then read Chapter II."),
        ...(roman(n).length > 1 ? [heard(`Then King Odo ${roman(n)} ruled.`)] : []),
      ]),
      numbers.flatMap((n) => [
        heard(`We saw Act ${String(n)}.`),
        heard(`We read Chapter ${String(n)}.`),
        ...(roman(n).length > 1
          ? [heard(`Then King Odo the ${String(n)}${suffix(n)} ruled.`)]
          : []),
      ]),
    );
    says("After World War II, towns grew.", "After World War two, towns grew.");
    says("Plot it in Quadrant III.", "Plot it in Quadrant three.");
    refuses("Ode IV is short.", "IV");
    refuses("Read War II now.", "II");
    refuses("Read Act IIII now.", "IIII");
    refuses("Read Act VX now.", "VX");
    refuses("Read Act XL now.", "XL");
    refuses("Ask Jo Ames MD now.", "MD");
    refuses("Read the IC list.", "IC");
    refuses("Read the LIV list.", "LIV");
    refuses("Read the MIX list.", "MIX");
    refuses("Read the DC list.", "DC");
    refuses("Show your ID card.", "ID");
    refuses("Burn a CD now.", "CD");
    refuses("Then NASA II flew.", "NASA");
    says("Then Odo V ruled.", "Then Odo V ruled.");
    says("Choose Option II.", "Choose Option two.");
    says("See Table IV.", "See Table four.");
    says("Use Method II to solve.", "Use Method two to solve.");
    says("Only Statement II is true.", "Only Statement two is true.");
    says("In Figure II, the line is shown.", "In Figure two, the line is shown.");
    says("King Odo IV ruled.", "King Odo the fourth ruled.");
    says("Then Pope IX spoke.", "Then Pope the ninth spoke.");
    refuses("Then Odo IV ruled.", "IV");
    refuses("Then Brother Odo IV ruled.", "IV");
    refuses("See Table I.", "I");
    refuses("Unit X covers fractions.", "X");
    refuses("Level V is hard.", "V");
    says("Plot it in Quadrant I.", "Plot it in Quadrant one.");
    says("Plot it in Quadrant IV.", "Plot it in Quadrant four.");
    says("Plot it in Quadrant V.", "Plot it in Quadrant V.");
    says("Quadrant X", "Quadrant X.");
    refuses("Plot it in Quadrant VI.", "VI");
    assert.deepStrictEqual(
      [
        heardBeside("See Table I.", "See Table II."),
        heardBeside("Sing in Grade V.", "Grade VI pupils sat."),
        heardBeside("Grade V pupils sang.", "Grade VI pupils sat."),
        heardBeside("Book I think is best.", "Book II"),
        heardBeside("Unit X covers fractions.", "Level XI is next."),
        heardBeside("Level V is hard.", "Grade VI is easy."),
      ],
      ["See Table one.", "Sing in Grade five.", "refused V", "refused I", "refused X", "refused V"],
    );
    says("See Table II below.", "See Table two below.");
    says("Look at Figure III.", "Look at Figure three.");
    refuses("Make a Type II error.", "II");
    refuses("Answer Question II below.", "II");
    refuses("In Example II, find x.", "II");
    refuses("Try Problem IV next.", "IV");
    refuses("Read Section IV now.", "IV");
    refuses("Read Lesson IV today.", "IV");
    refuses("The Apollo XI crew flew.", "XI");
    refuses("The Class III cells grew.", "III");
    refuses("Then Hal VIII ran the mill.", "VIII");
    refuses("Sam II won.", "II");
  });

  it("refuses a run of capitals that may name points in every document but a word in capitals of a closed list and says its letters where the text names them", () => {
    const inDocument = (text: string, texts: readonly string[]): string => {
      const said = read(text, documentOf([text, ...texts]));

      return said.ok ? said.script : `refused ${said.character}`;
    };

    assert.deepStrictEqual(
      [
        inDocument("Our TV is old.", ["Pia sat down."]),
        inDocument("Write TRUE beside it.", ["Is 4 > 3?"]),
        inDocument("Pick TWO answers.", ["Pia had 3 pens."]),
        inDocument("Tick ALL that fit.", ["Pia had 3 pens."]),
        inDocument("Square ABCD is drawn.", ["Pia had 3 pens."]),
        inDocument("Draw ABCD.", ["Pia sat down."]),
        inDocument("Is ABCD a kite?", ["Look at the shape."]),
        inDocument("Connect PQ and RS.", []),
        inDocument("Fold the paper along XY.", []),
        inDocument("NP.", ["MP.", "N"]),
      ],
      [
        "refused TV",
        "Write true beside it.",
        "Pick two answers.",
        "Tick all that fit.",
        "Square A B C D is drawn.",
        "refused ABCD",
        "refused ABCD",
        "refused PQ",
        "refused XY",
        "refused NP",
      ],
    );
    says(
      "Segment JW is shaded. Pick ONE dot that is NOT on it.",
      "Segment J W is shaded. Pick one dot that is not on it.",
    );
    refuses("Find NO if N is 3.", "NO");
    refuses("Pia sat. × Then she ran.", "×");
    refuses("÷ Then rest.", "÷");
    says("Find 3 × 4.", "Find three times four.");
    says("× equals", "Times equals.");
    says("A dog sat. Pick EACH one.", "A dog sat. Pick each one.");
    refuses("Name the shape WXYZ.", "WXYZ");
    refuses("Which is bigger, AB or CD?", "AB");
    says(
      "Since 1999 should be odd, check it.",
      "Since one thousand nine hundred ninety-nine should be odd, check it.",
    );
    says(
      "Since 1999 then is odd, check it.",
      "Since one thousand nine hundred ninety-nine then is odd, check it.",
    );
    refuses("Find AB.", "AB");
    refuses("ABCD is a square.", "ABCD");
    refuses("Is AB longer than CD?", "AB");
    refuses("The product AB is defined.", "AB");
    refuses("Matrix A has 2 rows. Find AB.", "AB");
  });

  it("says “I” after a word that only opens a clause as the pronoun, after a noun that numbers as one where its document writes “II” or more after that noun, and refuses it after any other capitalized word, a Roman numeral's place", () => {
    const openers = ["Once", "Because", "While", "If", "Before", "Can", "Today", "Well", "Maybe"];
    const nouns = ["Volume", "Chapter", "Table", "Part", "Act", "Henry", "Phase", "Book"];

    assert.deepStrictEqual(
      [
        ...openers.flatMap((lead) => [
          heard(`${lead} I swam.`),
          heard(`We sat. “${lead} I swam.”`),
        ]),
        ...nouns.flatMap((noun) => [
          heard(`${noun} I holds maps.`),
          heardBeside(`${noun} I holds maps.`, `${noun} II holds trees.`),
          heardBeside(`${noun} I`, `${noun} II`),
        ]),
      ],
      [
        ...openers.flatMap((lead) => [`${lead} I swam.`, `We sat. ${lead} I swam.`]),
        ...nouns.flatMap((noun) =>
          noun === "Henry"
            ? ["refused I", "refused I", "refused I"]
            : ["refused I", "refused I", `${noun} one.`],
        ),
      ],
    );
  });

  it("drops single quotation marks around a number or a letter, never a foot's mark", () => {
    const numbers = Array.from({ length: 120 }, (_, k) => k);
    const letters = "bcqz".split("");

    assert.deepStrictEqual(
      [
        ...numbers.map((n) => heard(`Pick '${String(n)}'`)),
        ...letters.map((letter) => heard(`the letter ‘${letter}’`)),
        ...numbers.map((n) => heard(`It is ${String(n)}' long.`)),
      ],
      [
        ...numbers.map((n) => `Pick ${saidWords(`${n}`)}.`),
        ...letters.map((letter) => `The letter ${letter.toUpperCase()}.`),
        ...numbers.map(() => "refused '"),
      ],
    );
  });

  it("refuses a fraction of the widened range with letters written against it, and one over one before a unit or a letter", () => {
    const numerators = Array.from({ length: 9 }, (_, k) => k + 1);

    assert.deepStrictEqual(
      numerators.flatMap((n) => [
        heard(`${String(n)}/10000th`),
        heard(`${String(n)}/1th`),
        heard(`${String(n)}/1 h`),
        heard(`${String(n)}/1 kg`),
      ]),
      numerators.flatMap((n) => [
        `refused ${String(n)}/10000`,
        `refused ${String(n)}/1`,
        `refused ${String(n)}/1`,
        `refused ${String(n)}/1`,
      ]),
    );
  });

  it("says a fraction whose part has no name over its number, but refuses one in a mixed number, before a unit, a letter or an exponent, or with letters against it", () => {
    const denominators = [101, 137, 250, 999, 4321];

    assert.deepStrictEqual(
      denominators.flatMap((d) => [
        heard(`Take 7/${String(d)} of it.`),
        heard(`3 7/${String(d)}`),
        heard(`7/${String(d)} kg`),
        heard(`7/${String(d)} y`),
        heard(`7/${String(d)}²`),
        heard(`7/${String(d)}th`),
      ]),
      denominators.flatMap((d) => [
        `Take seven over ${saidWords(String(d))} of it.`,
        `refused 7/${String(d)}`,
        `refused 7/${String(d)}`,
        `refused 7/${String(d)}`,
        `refused 7/${String(d)}`,
        `refused 7/${String(d)}`,
      ]),
    );
  });

  it("refuses a fraction said over beside an operation's sign, where over leaves its reach unsaid, but not a negative one", () => {
    refuses("7/250 + 1", "7/250");
    refuses("1 + 7/250", "7/250");
    refuses("7/250 − 3/250", "7/250");
    refuses("2 × 9/130", "9/130");
    refuses("9/130 ÷ 2", "9/130");
    refuses("2/1 + 1", "2/1");
    refuses("4/1 × 3", "4/1");
    says("−7/250", "Negative seven over two hundred fifty.");
    says("x = 7/250", "X equals seven over two hundred fifty.");
  });

  it('says the conjunction and/or as "and or" wherever it stands, and refuses any other pair of words a slash joins', () => {
    assert.deepStrictEqual(
      [
        "and/or",
        "Bring pens and/or pencils.",
        "And/or is fine.",
        "Pick 2 and/or 5.",
        "Say yes/no.",
        "Ask him/her.",
      ].map(heard),
      [
        "And or.",
        "Bring pens and or pencils.",
        "And or is fine.",
        "Pick two and or five.",
        "refused yes/no",
        "refused him/her",
      ],
    );
  });

  it('says a minus written against the number after "and/or" as "negative", the conjunction ending no operand, and refuses a sign set apart beside it', () => {
    says("x and/or −y", "X and or negative Y.");
    says("5 and/or −3", "Five and or negative three.");
    says("x and/or √2", "X and or the square root of two.");
    refuses("x and/or − y", "and/or");
    refuses("x and/or + y", "and/or");
  });

  it("says a telephone number of North America's shapes digit by digit in its groups, and every other hyphenated run as main", () => {
    const numbers = Array.from({ length: 40 }, (_, k) => ({
      exchange: String(202 + k * 17),
      line: String(1000 + k * 211),
      region: String(230 + k),
    }));
    const digits = (group: string): string =>
      group
        .split("")
        .map((digit) => saidWords(digit))
        .join(" ");
    const said = ({ exchange, line, region }: (typeof numbers)[number]): string =>
      [region, exchange, line].map(digits).join(", ");

    assert.deepStrictEqual(
      numbers.flatMap((number) => [
        heard(`Call ${number.region}-${number.exchange}-${number.line} now.`),
        heard(`Call 1-${number.region}-${number.exchange}-${number.line} now.`),
        heard(`Call (${number.region}) ${number.exchange}-${number.line} now.`),
        heard(`Call ${number.exchange}-${number.line} now.`),
        heard(`So ${number.region}-${number.exchange}-${number.line} + 1 = 2`),
        heard(`Call 5${number.region}-${number.exchange}-${number.line} now.`),
        heard(`Call ${number.region}-${number.exchange}-${number.line}% now.`),
        heard(`Call ${number.region}-${number.exchange}-${number.line} minus 1.`),
      ]),
      numbers.flatMap((number) => [
        `Call ${said(number)} now.`,
        `Call one, ${said(number)} now.`,
        `Call ${said(number)} now.`,
        "refused -",
        `refused ${number.region}-${number.exchange}-${number.line}`,
        "refused -",
        "refused -",
        `refused ${number.region}-${number.exchange}-${number.line}`,
      ]),
    );
  });

  it("says a slash between blanks as a fraction's “over”, and a tilde only where its sentence is exactly an opener or none, relations (similarity between figures, approximation after a letter, a unit after each number) joined by “and”, and the sentence’s end or “so” or “then” and anything, refusing it anywhere else", () => {
    const numbers = Array.from({ length: 20 }, (_, k) => k + 2);
    const names = ["ABC", "PQR", "JKL"];

    assert.deepStrictEqual(
      [
        ...numbers.flatMap((n) => [
          heard(`It is __ / __ of ${String(n)} cups.`),
          heard(`It is ${String(n)} / __ of a cup.`),
          heard(`It is __, ${String(n)}, ${String(n + 1)} / __, 3, 4 of a cup.`),
          heard(`x ∼ ${String(n)}.5`),
          heard(`The mass is ∼ ${String(n)} kg.`),
          heard(`It took ${String(n)} ∼ ${String(n + 1)} hours.`),
          heard(`Is x ∼ ${String(n)}?`),
          heard(`Let x ∼ ${String(n)}.`),
          heard(`It is ${String(n)} / ${String(n + 1)} of a cup.`),
          heard(`Ann ~ Poems ${String(n)}`),
          heard(`x ∼ ${String(n)} and y ∼ ${String(n + 1)} cm.`),
          heard(`π ∼ ${String(n)}.14 is close.`),
          heard(`A ∼ ${String(n)}.`),
          heard(`x ∼ ${String(n)} cm and y ∼ ${String(n + 1)} cm.`),
          heard(`x ∼ ${String(n)}% and y ∼ ${String(n + 1)}%.`),
          heard(`x ∼ ${String(n)} m/s.`),
          heard(`x ∼ ${String(n)}, rounded, is the estimate.`),
          heard(`x ∼ ${String(n)}, so y ∼ ${String(n + 1)}.`),
          heard(`When x ∼ ${String(n)}, the curve turns.`),
          heard(`Compare ${String(n)} and π ∼ 3.14.`),
          heard(`x ∼ ${String(n)}, but y ∼ ${String(n + 1)}.`),
          heard(`x ∼ ${String(n)} and y = 4 are the solutions.`),
          heard(`x ∼ ${String(n)} and y are positive.`),
          heard(`π ∼ ${String(n)}.14, which is close, is used.`),
          heard(`x ∼ ${String(n)}, which is close.`),
          heard(`If x ∼ ${String(n)}, then y ∼ ${String(n + 1)}.`),
          heard(`x ∼ ${String(n)} then y ∼ ${String(n + 1)}.`),
          heard(`x ∼ ${String(n)}, so y ∼ ${String(n + 1)} is close.`),
        ]),
        ...names.flatMap((name) => [
          heard(`△${name} ∼ △DEF`),
          heard(`Prove triangle ${name} ∼ triangle DEF.`),
          heard(`Is △${name} ∼ △DEF?`),
          heard(`${name} ∼ DEF`),
          heard(`If △${name} ∼ △DEF, find x.`),
          heard(`△${name} ∼ △DEF, as shown, is the conclusion.`),
          heard(`Prove that △${name} ∼ △DEF.`),
          heard(`△${name} ∼ △DEF, so x = 4.`),
          heard(`△${name} ∼ △DEF and AB = 3.`),
        ]),
      ],
      [
        ...numbers.flatMap((n) => {
          const said = saidWords(`${n}`);
          const next = saidWords(`${n + 1}`);

          return [
            `It is blank over blank of ${said} cups.`,
            `It is ${said} over blank of a cup.`,
            `It is blank, ${said}, ${saidWords(`${n + 1}`)}, over, blank, three, four of a cup.`,
            `X is approximately ${said} point five.`,
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused /",
            "refused ~",
            `X is approximately ${said} and Y is approximately ${saidWords(`${n + 1}`)} centimeters.`,
            "refused ∼",
            "refused ∼",
            `X is approximately ${said} centimeters and Y is approximately ${next} centimeters.`,
            `X is approximately ${said} percent and Y is approximately ${next} percent.`,
            `X is approximately ${said} meters per second.`,
            "refused ∼",
            `X is approximately ${said}, so Y is approximately ${next}.`,
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused ∼",
            `If X is approximately ${said}, then Y is approximately ${next}.`,
            `X is approximately ${said} then Y is approximately ${next}.`,
            "refused ∼",
          ];
        }),
        ...names.flatMap((name) => {
          const letters = name.split("").join(" ");

          return [
            `Triangle ${letters} is similar to triangle D E F.`,
            `Prove triangle ${letters} is similar to triangle D E F.`,
            "refused ∼",
            "refused ∼",
            "refused ∼",
            "refused ∼",
            `Prove that triangle ${letters} is similar to triangle D E F.`,
            `Triangle ${letters} is similar to triangle D E F, so X equals four.`,
            "refused ∼",
          ];
        }),
      ],
    );
  });

  it("says a function's name before its argument as the function of it, a log's base as its base, and “sec” after a bare number as seconds", () => {
    says("sin x", "Sine of X.");
    says("cos 45°", "Cosine of forty-five degrees.");
    says("tan(x − 9)", "Tangent of the quantity X minus nine.");
    says("cos²x", "Cosine squared of X.");
    says("3 sec(x)", "Three secant of X.");
    says("Rest 4 sec.", "Rest four seconds.");
    says("Run 5 sec (q) twice.", "Run five seconds, Q, twice.");
    says("log₃ 9", "Log base three of nine.");
    says("log(x)", "Log of X.");
    says("Note log (B) weekly.", "Note log, B, weekly.");
    says("Find 3 log 10.", "Find three log of ten.");
    says("Find the row in log 8.", "Find the row in log eight.");
    says("Find Ann by log C.", "Find Ann by log C.");
    const determiners = ["One", "Some", "Any", "No", "Both", "Either", "Neither", "That"];
    assert.deepStrictEqual(
      determiners.map((determiner) => heard(`${determiner} log x feet long is here.`)),
      determiners.map((determiner) => `${determiner} log X feet long is here.`),
    );
    says("Find which tan x is less.", "Find which tangent of X is less.");
    says("ln(x + 8)", "Natural log of the quantity X plus eight.");
    says("arccos x", "Arc cosine of X.");
    says("tan θ = 1", "Tangent of theta equals one.");
  });

  it("says an interval reaching infinity in a sentence by its ends, each any operand, one in parentheses as open, and one standing alone, and refuses one with a word for an end and infinity in any other group, and says an arrow to infinity after a letter as its limit", () => {
    says(
      "The domain is (−∞, 7).",
      "The domain is the open interval from negative infinity to seven.",
    );
    says("The range is [4, ∞).", "The range is the interval from four inclusive to infinity.");
    const ends: readonly (readonly [string, string])[] = [
      ["6", "six"],
      ["−2", "negative two"],
      ["1/3", "one third"],
      ["√7", "the square root of seven"],
      ["2√7", "two times the square root of seven"],
      ["|k|", "the absolute value of K"],
      ["h(5)", "H of five"],
    ];
    assert.deepStrictEqual(
      ends.flatMap(([end]) => [
        heard(`The range is (${end}, ∞).`),
        heard(`The range is [${end}, ∞).`),
        heard(`The domain is (−∞, ${end}).`),
        heard(`The domain is (−∞, ${end}].`),
        heard(`[${end}, ∞)`),
        heard(`(${end}, ∞)`),
      ]),
      ends.flatMap(([, said]) => [
        `The range is the open interval from ${said} to infinity.`,
        `The range is the interval from ${said} inclusive to infinity.`,
        `The domain is the open interval from negative infinity to ${said}.`,
        `The domain is the interval from negative infinity to ${said} inclusive.`,
        `The interval from ${said} inclusive to infinity.`,
        `The open interval from ${said} to infinity.`,
      ]),
    );
    const words = ["see below", "the top"];
    assert.deepStrictEqual(
      words.flatMap((word) => [
        heard(`The range is (${word}, ∞).`),
        heard(`The domain is (−∞, ${word}).`),
      ]),
      words.flatMap(() => ["refused ∞", "refused ∞"]),
    );
    refuses("Let h(∞) = 0.", "∞");
    refuses("The range is (√7, ∞, 2).", "∞");
    says("x → ∞", "X approaches infinity.");
    refuses("5 → ∞", "→");
  });

  it("says a function's argument holding an operation outside a group of its own as the quantity, its close a pause, as a power's is, and refuses every group of more than one entry that would say the quantity: arguments, a power, a root, an absolute value", () => {
    says("g(t) = f(t + 4) − 6", "G of T equals F of the quantity T plus four, minus six.");
    says("Let h(t) = f(t − 9).", "Let H of T equals F of the quantity T minus nine.");
    says("h(s) = g(s − 3)²", "H of S equals G of the quantity S minus three, squared.");
    says("Find f(7t).", "Find F of seven T.");
    says("Find f(−t) + 8.", "Find F of negative T plus eight.");
    says("Find f(t) + 8.", "Find F of T plus eight.");
    says("h(f(t) + 8)", "H of the quantity F of T plus eight.");
    says("f((t − 9))", "F of open parenthesis, T minus nine, close parenthesis.");
    says("cos(t − 9)", "Cosine of the quantity T minus nine.");
    refuses("f(t, w)", ",");
    refuses("f(t, w + 4)", ",");
    refuses("f(t − 4, w)", ",");
    refuses("2^(t, t + 3)", ",");
    refuses("√(t, t + 3)", ",");
    refuses("sin(t, t + 3)", ",");
    refuses("|t, t + 3|", ",");
  });

  it("ends a letter's function of one term only where a sign, a mark, a closing group or bar, a word or the text's end follows its close, and refuses anything else there, which reads as the argument's own", () => {
    says("f(t²)", "F of T squared.");
    refuses("f(t)²", ")");
    says("f(t^(2))", "F of T to the power of two.");
    refuses("f(t)^(2)", ")");
    says("f(t½)", "F of T one half.");
    refuses("f(t)½", ")");
    says("f(t 1/2)", "F of T one half.");
    refuses("f(t)1/2", ")");
    says("f(t|t|)", "F of T times the absolute value of T.");
    refuses("f(t)|t|", ")");
    says("f(tθ)", "F of T theta.");
    refuses("f(t)θ", ")");
    says("g(t w)", "G of T W.");
    refuses("g(t)w", ")");
    says("f(3t)", "F of three T.");
    refuses("f(3)t", ")");
    refuses("f(3) t", ")");
    refuses("f(t)(t + 1)", ")");
    refuses("f(t)f(w)", ")");
    says("f(t) dt", "F of T dt.");
    refuses("f(t)%", ")");
    says("f(t) = 4", "F of T equals four.");
    says("f(t) + 4", "F of T plus four.");
    says("f(t) > 0", "F of T is greater than zero.");
    says("Let f(t) be 4.", "Let F of T be four.");
    says("|f(t)|", "The absolute value of the quantity F of T.");
    says("√f(t)", "The square root of F of T.");
    says("∫₀¹ f(t) dt", "The integral from zero to one of F of T, D T.");
    says("f⁻¹(t)", "F inverse of T.");
    says("{f(t)}/{3}", "The fraction with numerator F of T and denominator three.");
    says("Find f(3) and f(4).", "Find F of three and F of four.");
    says("f(t + 4)²", "F of the quantity T plus four, squared.");
    says("sin(t²)", "Sine of the quantity T squared.");
    says("sin(t)²", "Sine of T, squared.");
    says("√(t)²", "The square root of T, squared.");
  });

  it("says a middle dot written closed after a digit and before a letter, pi, a root or an opening group as times, and refuses it anywhere else, a British decimal point between two digits among them", () => {
    says(
      "g(t) = −7·f(t−4) + 6",
      "G of T equals negative seven times F of the quantity T minus four, plus six.",
    );
    says("6·t", "Six times T.");
    says("5·π", "Five times pi.");
    says("2·sin t", "Two times sine of T.");
    says("9·√5", "Nine times the square root of five.");
    says("4·(t + 1)", "Four times, open parenthesis, T plus one, close parenthesis.");
    says("4⋅t", "Four times T.");
    refuses("x = 0·75", "·");
    refuses("It is about 7·35.", "·");
    refuses("4·6 cm", "·");
    refuses("Cost 4·60", "·");
    refuses("4⋅6", "⋅");
    refuses("8 · 9", "·");
    refuses("t·w", "·");
    refuses("Find f(t)·6.", "·");
    refuses("Ula·Ito", "·");
  });

  it("says a bullet set apart by a space or the text's edge as a pause only where a letter or its line's edge is nearest on one side at least, and refuses any other, or one written closed between two characters, a product's dot among them", () => {
    says("• Plums\n• Figs", "Plums, Figs.");
    says("Fruits:\n• Plums\n• Figs", "Fruits: Plums, Figs.");
    says("•Plums", "Plums.");
    says("Plums • figs • kiwis", "Plums, figs, kiwis.");
    says("Item 4 • Item 5", "Item four, Item five.");
    says("Step 1 • Step 2", "Step one, Step two.");
    says("red • 3", "Red, three.");
    says("x\n• 4", "X, four.");
    says("4\n• 5", "Four, five.");
    says("Jo has 9 pens. • 2 are red.", "Jo has nine pens. two are red.");
    says("Pens: \u200b • 2 red • 7 blue", "Pens: two red, seven blue.");
    says("m=4 • n=6", "M equals four, N equals six.");
    says("• k=7   • w=9", "K equals seven, W equals nine.");
    says("x • y", "X, Y.");
    says("3 • x", "Three, X.");
    refuses("3 • 4 = 12", "•");
    refuses("Find 6 • 7.", "•");
    refuses("2 • √9", "•");
    refuses("(p+q) • 4", "•");
    refuses("C = 2 • π • r", "•");
    refuses("A = 5² • π", "•");
    refuses("2³ • 2² = 2⁵", "•");
    refuses("3 • −4 = −12", "•");
    refuses("−3 • −4 = 12", "•");
    refuses("12 • ½ = 6", "•");
    refuses("|−4| • 2", "•");
    refuses("m•n=p", "•");
    refuses("(p+q)•r", "•");
    refuses("4•(1+6)", "•");
    refuses("k²•w", "•");
    refuses("π•d", "•");
    refuses("Weigh 7•8 kilograms.", "•");
    refuses("Ula•Ito", "•");
  });

  it("pins each mark a voice pauses at to the rule that says its pause", () => {
    assert.deepStrictEqual(
      [...PAUSES],
      [
        ["—", "dash"],
        ["•", "bullet"],
      ],
    );
    for (const [mark, rule] of PAUSES) {
      assert.isTrue(Object.hasOwn(PAUSE_RULES, rule), mark);
    }
  });

  it("says a caret before a group as the power of the group, the quantity where it holds an operation outside a group of its own", () => {
    says("c^(d)", "C to the power of D.");
    says("6^((y+5))", "Six to the power of open parenthesis, Y plus five, close parenthesis.");
    says("x^(3/4)", "X to the power of three fourths.");
    says("e^(0.07t)", "E to the power of zero point zero seven T.");
    says("e^(−2t)", "E to the power of negative two T.");
    says("3^(x+2)", "Three to the power of the quantity X plus two.");
    says("w = 7 × 4^(k−1)", "W equals seven times four to the power of the quantity K minus one.");
    says(
      "9^(2y+1)=2^(y)",
      "Nine to the power of the quantity two Y plus one, equals two to the power of Y.",
    );
  });

  it("says a root's sign with its index as that root, and refuses an index written against a number", () => {
    says("⁵√y", "The fifth root of Y.");
    says("∛y", "The cube root of Y.");
    says("∜(y + 2)", "The fourth root of the quantity Y plus two.");
    refuses("3⁵√y", "⁵");
  });

  it("says a subscript after a letter as its “sub”, and one in a chemical formula as its count", () => {
    says("y₁ + y₂", "Y sub one plus Y sub two.");
    says("bₙ = bₙ₋₁ + 3", "B sub N equals B sub N minus one plus three.");
    says("y₋₁", "Y sub negative one.");
    says("CO₂", "C O two.");
  });

  it("says plus or minus, congruence, union, non-membership, theta, delta before a variable, a vector's brackets after “vector” and brackets holding numbers alone, and refuses delta before a figure's points and brackets holding names alone", () => {
    says("y ± 4", "Y plus or minus four.");
    says("△JKL ≅ △MNO", "Triangle J K L is congruent to triangle M N O.");
    says("C ∪ D", "C union D.");
    says("y ∉ {3, 4}", "Y is not an element of the set three, four.");
    says("θ", "Theta.");
    says("Δy", "Delta Y.");
    says("the vector ⟨5, 6⟩", "The vector five, six.");
    says("Find vector v = ⟨2, −3⟩.", "Find vector V equals the vector two, negative three.");
    refuses("ΔPQR", "Δ");
    says("⟨5, 6⟩", "The vector five, six.");
    refuses("⟨p, q⟩", "⟨");
  });

  it("says braces around a list as its set and around a fraction's parts as the fraction, and refuses braces around one letter", () => {
    says("{4, 7, 9}", "The set four, seven, nine.");
    says("{{π}/{7}}", "The fraction with numerator pi and denominator seven.");
    refuses("{y}", "{");
  });

  it("says a bar inside “P( )” as a probability given its condition", () => {
    says("P(C | D)", "The probability of C given D.");
    says("P(snow | wind) = 0.6", "The probability of snow given wind, equals zero point six.");
  });

  it("ends a line broken off at a comma, a semicolon, a colon or a dash with a stop, and refuses a lone “a” a line breaks off after a word", () => {
    says("often,", "Often.");
    says("over the river;", "Over the river.");
    says("It says—", "It says.");
    says("She called “wait—”", "She called wait.");
    says("Let a", "Let A.");
    says("Find the value of a", "Find the value of A.");
    says("a", "A.");
    refuses("Knit a", "a");
    refuses("Solve for a", "a");
  });

  it("refuses a poem's line number set apart before a word, says a year after “a” or “an” as a year only before a word for an event, and ends no sentence at a number after an article", () => {
    refuses("12   under the stars.", "12");
    refuses("7   Rivers run deep", "7");
    says("a 1962 survey", "A nineteen sixty-two survey.");
    says("a 1340 seat hall", "A one thousand three hundred forty seat hall.");
    says("an 1880 election", "An eighteen eighty election.");
    const nouns = ["song", "film", "report", "model"];
    assert.deepStrictEqual(
      nouns.map((noun) => heard(`a 1250 ${noun} list`)),
      nouns.map((noun) => `A one thousand two hundred fifty ${noun} list.`),
    );
    says("the 1700 seats", "The one thousand seven hundred seats.");
    says("Read a 1995 French census.", "Read a nineteen ninety-five French census.");
    says("The 12 Dutch towns grew.", "The twelve Dutch towns grew.");
  });

  it("says “m” written against an angle's sign as the angle's measure", () => {
    says("m∠W", "The measure of angle W.");
    says("m∠R = m∠T", "The measure of angle R equals the measure of angle T.");
    says("Find m∠V.", "Find the measure of angle V.");
    says("Find the m∠V.", "Find the measure of angle V.");
  });

  it("reads each row of a system on its own line as its own sentence, keeps a line break a sentence runs on across, and refuses rows a line break no longer parts", () => {
    says("p = 5\n3p − q = 2", "P equals five. Three P minus Q equals two.");
    says("q = 4p + 2\nq = p − 6", "Q equals four P plus two. Q equals P minus six.");
    says("If p = 5, 3p = 15.", "If P equals five, three P equals fifteen.");
    says("Let q = 3\nand p = 4.", "Let Q equals three\nand P equals four.");
    says("q = 2\nx − q = 1", "Q equals two. X minus Q equals one.");
    refuses("p = 7 4p − q = 12", "4");
  });

  it("marks a fraction's end in braces with a pause before what follows it", () => {
    says(
      "{−5}/{s−4}+7",
      "The fraction with numerator negative five and denominator S minus four, plus seven.",
    );
    says(
      "{6}/{s−3} < 0",
      "The fraction with numerator six and denominator S minus three, is less than zero.",
    );
    says("{s}/{3}+4", "S over three plus four.");
  });

  it("ends a formula's sentence at a group's close only before a word that opens one, keeps a pause before a name, a lone capital or after words, and adds none after a mark", () => {
    const openers =
      "A An Are Calculate Choose Compute Determine Do Does Evaluate Explain Find Graph How If In Is Let Name Next Now Select Show Simplify So Solve The Then These This Use What Which Who Why Write".split(
        " ",
      );
    const saidLower = (word: string): string => (word.length === 1 ? word : word.toLowerCase());
    const midway = new Set(["A", "An", "In", "Is", "So", "The", "This"]);
    assert.deepStrictEqual(
      [
        ...openers.map((opener) => heard(`(p + 7) ${opener} q.`)),
        ...openers.map((opener) => heard(`(p + 7) ${opener.toLowerCase()} q.`)),
      ],
      [
        ...openers.map(
          (opener) =>
            `Open parenthesis, P plus seven, close parenthesis${midway.has(opener) ? "," : "."} ${opener} Q.`,
        ),
        ...openers.map(
          (opener) => `Open parenthesis, P plus seven, close parenthesis, ${saidLower(opener)} Q.`,
        ),
      ],
    );
    const names = ["Dana", "Mr"];
    assert.deepStrictEqual(
      names.map((name) => heard(`The pair (4, 1) ${name} drew is here.`)),
      names.map(
        (name) => `The pair, open parenthesis, four, one, close parenthesis, ${name} drew is here.`,
      ),
    );
    assert.deepStrictEqual(
      [...midway].map((opener) => heard(`(p + 7) ${opener} slope is q.`)),
      [...midway].map(
        (opener) => `Open parenthesis, P plus seven, close parenthesis. ${opener} slope is Q.`,
      ),
    );
    says("Tip (3 marks) Then rest.", "Tip, three marks, Then rest.");
    says("Q(A and C) = 1", "Q, open parenthesis, A and C, close parenthesis, equals one.");
    says(
      "q = 2(p − 3) Name the slope.",
      "Q equals two, open parenthesis, P minus three, close parenthesis. Name the slope.",
    );
    says("(p + 4) I think", "Open parenthesis, P plus four, close parenthesis, I think.");
    says(
      "The fox ran (as fast as a hare!) Then it slept.",
      "The fox ran, as fast as a hare! Then it slept.",
    );
    says(
      "{p+2}/{p−5} − 3 < 0",
      "The fraction with numerator P plus two and denominator P minus five, minus three is less than zero.",
    );
  });

  it("says no noun twice where the text names a set, a vector or a root before it, and refuses a lone “a” right after a set", () => {
    says("The set is {3, 8}.", "The set is three, eight.");
    says("The vector is ⟨7, 1⟩.", "The vector is seven, one.");
    says("The cube root ∛8 is 2.", "The cube root of eight is two.");
    refuses("Is {3, 8} a subset of {3, 8, 9}?", "a");
  });

  it("refuses a congruence or a membership a question's “Is” already asks, and says one after “that”", () => {
    refuses("Is △JKL ≅ △MNO?", "≅");
    refuses("Is 9 ∉ C?", "∉");
    says("Show that △JKL ≅ △MNO.", "Show that triangle J K L is congruent to triangle M N O.");
  });

  it("says a function's name as the function only before its argument, and keeps a line break inside a sentence, a pause", () => {
    says("sin p is small", "Sine of P is small.");
    says("2 sin p", "Two sine of P.");
    says("a sine wave", "A sine wave.");
    says("She paused\nand left.", "She paused\nand left.");
    says(
      "The domain is (−∞, 4), so p < 4.",
      "The domain is the open interval from negative infinity to four, so P is less than four.",
    );
    refuses("Ca₂ forms.", "₂");
  });

  it("keeps a verse sentence's line breaks, its pronoun “I” after one, and refuses a lone “a” that may name the letter, wherever the lines break", () => {
    says("Hum a\nlooong\ntune.", "Hum a\nlooong\ntune.");
    says("The rain came\nand I ran.", "The rain came\nand I ran.");
    says("Sing it\n\nagain.", "Sing it\nagain.");
    says("Short a is in cat.", "Short A is in cat.");
    refuses("I see the long a\nsound.", "a");
    refuses("The dog a\nbone.", "a");
    refuses("Short a sound is in cat.", "a");
    refuses("The vowel a sounds long.", "a");
    refuses("The a sound is short.", "a");
    refuses("Say 'a' as in cat.", "a");
  });

  it("says a point's coordinates with a coefficient each in parentheses, and refuses a decimal one written against its letter", () => {
    says(
      "(3/4 s, 3/4 t)",
      "Open parenthesis, three fourths S, three fourths T, close parenthesis.",
    );
    says("(9p, 9q)", "Open parenthesis, nine P, nine Q, close parenthesis.");
    refuses("(1.5p, 4q)", "p");
  });

  it("says “in” after a number as the word before a phrase no inches precede, and a unit after “in” or pi by its words", () => {
    says("Count from 0 to 10 in steps of 5.", "Count from zero to ten in steps of five.");
    says("Write 0.25 in simplest form.", "Write zero point two five in simplest form.");
    says("Write 6.4 in expanded notation.", "Write six point four in expanded notation.");
    says("Sort the 6 in order.", "Sort the six in order.");
    says("Give the width, in mm.", "Give the width, in millimeters.");
    says("What is the area, in cm²?", "What is the area, in square centimeters?");
    says("5π cm²", "Five pi square centimeters.");
    says("__ π mm", "Blank pi millimeters.");
    refuses("6π in", "in");
    refuses("Find it in min.", "min");
  });

  it("says a measure describing the noun after an article as one, a measure before a capitalized word on a line run together as its sentence's end, and refuses a measure before a noun elsewhere", () => {
    says("a 3 kg box", "A three kilogram box.");
    says("the 6 cm side", "The six centimeter side.");
    says("an 8 ft pole", "An eight foot pole.");
    says("a 4 cm by 2 cm card", "A four centimeter by two centimeter card.");
    says("a 2.5 kg bag", "A two point five kilogram bag.");
    says("a rod of length 7 cm cut in half", "A rod of length seven centimeters cut in half.");
    says("Width: 3 ft Height: 2 ft", "Width: three feet. Height: two feet.");
    says("It is 4 cm Then add 2.", "It is four centimeters. Then add two.");
    refuses("the 4 cm sides", "cm");
    refuses("the 5 ft Wall", "ft");
    refuses("a 3 kg Box", "kg");
  });

  it("says a degree's sign before a turn, its direction or its centre, a verb's helper or in a triangle's angles, and refuses one before any other noun with no article", () => {
    says("a 90° clockwise turn", "A ninety degree clockwise turn.");
    says(
      "It has 120° rotational symmetry.",
      "It has one hundred twenty degree rotational symmetry.",
    );
    says("Turn it 60° about point C.", "Turn it sixty degrees about point C.");
    says("Turn it 120° clockwise.", "Turn it one hundred twenty degrees clockwise.");
    says("An angle of 40° can be drawn.", "An angle of forty degrees can be drawn.");
    says("a 40° bend", "A forty degree bend.");
    says(
      "a 25°-65°-90° triangle",
      "A twenty-five degree, sixty-five degree, ninety degree triangle.",
    );
    says(
      "Draw a 20 ° - 70 ° - 90 ° triangle.",
      "Draw a twenty degree, seventy degree, ninety degree triangle.",
    );
    refuses("30° prism", "°");
    refuses("a 90° clockwise", "°");
    refuses("a 25°-65°-90° shape", "°");
  });

  it("says dollars before a word the amount goes on before, set apart from the sign, and past cents as a decimal, the sign alone before a blank or its name, and refuses it elsewhere", () => {
    says("She paid $3 plus $1 per lap.", "She paid three dollars plus one dollar per lap.");
    says("$40 total", "Forty dollars total.");
    says("Save $20 that you earn.", "Save twenty dollars that you earn.");
    says("a $20 bus pass", "A twenty dollar bus pass.");
    says("It costs $ 12 per week.", "It costs twelve dollars per week.");
    says("$4.125", "Four point one two five dollars.");
    says("$1,000.125", "One thousand point one two five dollars.");
    says("Pay $ __ now.", "Pay blank dollars now.");
    says("Type the $ sign.", "Type the dollar sign.");
    refuses("the $20 we saved", "$20");
    refuses("the $20 spent", "$20");
    refuses("a $20 that", "$20");
    refuses("an $80 total", "$80");
    refuses("Pay $  12.", "$");
    refuses("$x", "$");
  });

  it("says a letter alone in parentheses after a letter alone and before an equals sign as a function's variable, and a letter alone opening a group before a sign or after a caret as a variable, never a unit", () => {
    says("k(m) = 9", "K, open parenthesis, M, close parenthesis, equals nine.");
    says(
      "q(m)=3^(m)",
      "Q, open parenthesis, M, close parenthesis, equals three to the power of M.",
    );
    says("(m+1)", "Open parenthesis, M plus one, close parenthesis.");
    says("length (m) = 5", "Length, M, equals five.");
  });
});

describe("geometry's and relations' signs in their closed shapes", () => {
  const numbers = Array.from({ length: 9 }, (_, k) => k + 1);

  it("says an interval whose endpoint is infinity where a union, a stretch's preposition or the whole text says it is one, and refuses it anywhere else", () => {
    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heard(`(−∞, ${String(n)})`),
        heard(`(${String(n)}, ∞) ∪ (−∞, −${String(n)}]`),
        heard(`Over (${String(n)}, ∞) the graph rises.`),
        heard(`(${String(n)}, ∞) is the answer`),
      ]),
      numbers.flatMap((n) => {
        const said = saidWords(`${n}`);

        return [
          `The open interval from negative infinity to ${said}.`,
          `The open interval from ${said} to infinity, union the interval from negative infinity to negative ${said} inclusive.`,
          `Over the open interval from ${said} to infinity, the graph rises.`,
          "refused ∞",
        ];
      }),
    );
  });

  it("says angle brackets that hold numbers alone as a vector, and refuses them around anything else", () => {
    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heard(`⟨${String(n)}, −7⟩`),
        heard(`Add ⟨1.5, ${String(n)}⟩ and ⟨0, −2⟩.`),
        heard(`w=⟨${String(n)}, 7, 8⟩`),
        heard("⟨u, w⟩"),
      ]),
      numbers.flatMap((n) => {
        const said = saidWords(`${n}`);

        return [
          `The vector ${said}, negative seven.`,
          `Add the vector one point five, ${said}, and the vector zero, negative two.`,
          `W equals the vector ${said}, seven, eight.`,
          "refused ⟨",
        ];
      }),
    );
  });

  it("says a comparison after an expression with a letter once, with its clause's “is” or its own after a word that names the expression, and keeps refusing one after numbers alone", () => {
    assert.deepStrictEqual(
      numbers.flatMap((n) => [
        heard(`The domain is w ≥ ${String(n)}.`),
        heard(`Solve the inequality 2k+${String(n)} ≤ 9.`),
        heard(`For which w is g(w)>${String(n)}?`),
        heard(`It is ${String(n)} > 2.`),
      ]),
      numbers.flatMap((n) => {
        const said = saidWords(`${n}`);

        return [
          `The domain is W greater than or equal to ${said}.`,
          `Solve the inequality two K plus ${said} is less than or equal to nine.`,
          `For which W is G of W greater than ${said}?`,
          "refused >",
        ];
      }),
    );
  });

  it("says congruences of numbered angles and of segments and angles joined by “and”, and refuses one whose clause has a verb of its own", () => {
    assert.deepStrictEqual(
      [
        ...numbers.map((n) => heard(`∠${String(n)} ≅ ∠${String(n + 1)}`)),
        heard("‾JK ≅ ‾LM and ‾MN ≅ ‾NJ"),
        heard("∠J K L ≅ ∠M N O, ∠J ≅ ∠M and ∠K ≅ ∠N."),
        heard("Name ∠J ≅ ∠K."),
      ],
      [
        ...numbers.map(
          (n) => `Angle ${saidWords(`${n}`)} is congruent to angle ${saidWords(`${n + 1}`)}.`,
        ),
        "Segment J K is congruent to segment L M and segment M N is congruent to segment N J.",
        "Angle J K L is congruent to angle M N O, angle J is congruent to angle M and angle K is congruent to angle N.",
        "refused ≅",
      ],
    );
  });

  it("says a similarity between figures named by points set apart or by blanks, and one a phrase with “with” follows, and refuses unlike figures and an approximation that phrase follows", () => {
    assert.deepStrictEqual(
      [
        heard("△F G H ∼ △S T U"),
        heard("△F G H ∼ △ __ __ __"),
        heard("△FGH ∼ △STU, with F matched to S."),
        heard("△F G ∼ △S T U"),
        heard("x ∼ 6, with care"),
      ],
      [
        "Triangle F G H is similar to triangle S T U.",
        "Triangle F G H is similar to triangle blank blank blank.",
        "Triangle F G H is similar to triangle S T U, with F matched to S.",
        "refused ∼",
        "refused ∼",
      ],
    );
  });

  it("says a prime set apart from its point and a double prime, a parallel between lines, a repeating decimal's bar, a limit's arrow, a bar between a table's rows and a triangle's criterion, and refuses each anywhere else", () => {
    assert.deepStrictEqual(
      [
        heard("Square J′K′L′ M ′ is new."),
        heard("Triangle J′′K′′L′′"),
        heard("r ∥ s"),
        heard("‾JK ∥ ‾LM"),
        heard("6 ∥ 3"),
        ...numbers.map((n) => heard(`0.${String(n)} ‾7`)),
        heard("1. ‾45"),
        heard("As w → ∞"),
        heard("g(w) → −∞"),
        heard("6 → ∞"),
        heard("w: 1, 2, 6 | z: 3, 4, 7"),
        heard("6 | z: 4"),
        heard("We proved it by SSS."),
        heard("the HL theorem"),
        heard("That one holds for AA."),
        heard("SAS is hard"),
        heard("AA cells"),
      ],
      [
        "Square J prime K prime L prime M prime is new.",
        "Triangle J double prime K double prime L double prime.",
        "R is parallel to S.",
        "Segment J K is parallel to segment L M.",
        "refused ∥",
        ...numbers.map((n) => `Zero point ${saidWords(`${n}`)} seven, with seven repeating.`),
        "refused ‾",
        "As W approaches infinity.",
        "G of W approaches negative infinity.",
        "refused →",
        "W: one, two, six; Z: three, four, seven.",
        "refused |",
        "We proved it by S S S.",
        "The H L theorem.",
        "That one holds for A A.",
        "refused SAS",
        "refused AA",
      ],
    );
  });

  it("says an angle's sign once after the noun “angle”, a transformation sentence's delta before a capital as a triangle, a unit's stop before its power as no sentence's end, a number and a unit's letter filling a factor's parentheses as refused, an arrow between two pairs as a map, a limit's arrow after its variable anywhere in a limit's text, and an arrow after “maps” as its “to”", () => {
    assert.deepStrictEqual(
      [
        heard("the obtuse angle ∠F G H"),
        heard("angles ∠1 and ∠2"),
        heard("Which reflection takes ΔK to ΔM?"),
        heard("In the rotation lab, ΔT rose."),
        heard("During the rotation, compare ΔK and ΔU."),
        heard("ΔT is the image of ΔS after a turn."),
        heard("Find Δy."),
        ...numbers.map((n) => heard(`It is ${String(n)} ft.²`)),
        ...numbers.map((n) => heard(`W=π(${String(n)} m)²`)),
        heard("(0, 0) → (3, 4)"),
        heard("The answer is w = 4 > 3."),
        heard("The walk (3 h) was long."),
        heard("(w, z) → (z, −w)"),
        heard("(w) → (z)"),
        heard("As w → ∞, the rule maps w → 2w."),
        heard("When w → 6, g(w) → ∞."),
        heard("If w → ∞, then h(w) → 1."),
        heard("As w → 6, g(w) → 7."),
        heard("The rule maps (w, z) → (w, 2z)."),
        heard("f(w, z) → (1, 2)"),
        heard("The picture shows ΔT = 4 degrees after a rotation."),
        heard("If w → z and z → k, then w → k."),
        heard("As w → ∞, g(w) → 0. Then k → 5 in the table."),
        heard("V = π(2.5 m)²"),
        heard("V = 3.14 (2 m)²"),
        heard("As (w, z) → (0, 0), g → 1."),
        heard("As w → 1/4, z → 0."),
        heard("Pick ΔK to be small, so ΔM drops."),
        heard("The turn takes ΔF to ΔG, and ΔG to ΔJ."),
        heard("Reflect ΔF onto ΔG."),
        heard("Pick ΔK equal to ΔM here."),
        heard("Which turn maps ΔF G H onto ΔJ K L?"),
        heard("When w → 1/2 w, z grows."),
      ],
      [
        "The obtuse angle F G H.",
        "Angles angle one and angle two.",
        "Which reflection takes triangle K to triangle M?",
        "In the rotation lab, delta T rose.",
        "During the rotation, compare delta K and delta U.",
        "Triangle T is the image of triangle S after a turn.",
        "Find delta Y.",
        ...numbers.map((n) => `It is ${saidWords(`${n}`)} square feet.`),
        ...numbers.map(() => "refused m"),
        "Open parenthesis, zero, zero, close parenthesis, to, open parenthesis, three, four, close parenthesis.",
        "refused >",
        "The walk, three hours, was long.",
        "Open parenthesis, W, Z, close parenthesis, maps to, open parenthesis, Z, negative W, close parenthesis.",
        "W, to, Z.",
        "As W approaches infinity, the rule maps W to two W.",
        "When W approaches six, G of W approaches infinity.",
        "If W approaches infinity, then H of W approaches one.",
        "As W approaches six, G of W approaches seven.",
        "The rule maps, open parenthesis, W, Z, close parenthesis, to, open parenthesis, W, two Z, close parenthesis.",
        "refused ,",
        "The picture shows delta T equals four degrees after a rotation.",
        "If W to Z and Z to K, then W to K.",
        "As W approaches infinity, G of W approaches zero. Then K to five in the table.",
        "refused m",
        "refused m",
        "As, open parenthesis, W, Z, close parenthesis, to, open parenthesis, zero, zero, close parenthesis, G to one.",
        "As W approaches one fourth, Z approaches zero.",
        "Pick delta K to be small, so delta M drops.",
        "The turn takes triangle F to triangle G, and triangle G to triangle J.",
        "Reflect triangle F onto triangle G.",
        "Pick delta K equal to delta M here.",
        "Which turn maps triangle F G H onto triangle J K L?",
        "When W to one half W, Z grows.",
      ],
    );
  });
});

describe("geometry's and relations' signs where their shape is not settled", () => {
  it("refuses a comparison after “of” but the solution set's, after a unit's letter, inside a group, and before words that follow it, and says one after “inequalities” and “solutions of”", () => {
    assert.deepStrictEqual(
      [
        heard("Which is true for values of w > 3?"),
        heard("What is the mean of the values of k ≤ 4?"),
        heard("The length is 5 m > 3 m."),
        heard("What is P(W > 3)?"),
        heard("What is w > 3 called?"),
        heard("Graph the inequalities 2k+1 ≤ 9 and k > 0."),
        heard("Find the solutions of t² − 4 ≤ 0."),
        heard("Name the solution set of t ≥ 8."),
      ],
      [
        "refused >",
        "refused ≤",
        "refused >",
        "refused >",
        "refused >",
        "Graph the inequalities two K plus one is less than or equal to nine and K is greater than zero.",
        "Find the solutions of T squared minus four is less than or equal to zero.",
        "Name the solution set of T is greater than or equal to eight.",
      ],
    );
  });

  it("says every arrow of a limit's text as “approaches”, a limit's written name by its grammar, and refuses an arrow after a group of anything but a function's argument and one after a label", () => {
    assert.deepStrictEqual(
      [
        heard("As w → ∞, g(w) → 0."),
        heard("g(w) → 3 as w → ∞."),
        heard("As t → 2, h(t) → −∞"),
        heard("lim t→∞ g(t)"),
        heard("(w + 1) → ∞"),
        heard("Option A → ∞"),
      ],
      [
        "As W approaches infinity, G of W approaches zero.",
        "G of W approaches three as W approaches infinity.",
        "As T approaches two, H of T approaches negative infinity.",
        "The limit as T approaches infinity of G of T.",
        "refused →",
        "refused →",
      ],
    );
  });

  it("says “on” before an interval, lines named by two capitals, more rows of a table and the other criteria's nouns, and refuses a repeating bar after a sentence's number, triangles of two or four points set apart, five points a side, a criterion inside its sentence and a parallel beside the article", () => {
    assert.deepStrictEqual(
      [
        heard("On (−∞, −5) the curve falls."),
        heard("JK ∥ LM"),
        heard("w: 1, 2 | z: 3, 4 | v: 5, 6"),
        heard("the SAS postulate"),
        heard("the AA similarity"),
        heard("the SSS congruence"),
        heard("Divide 1 by 3. ‾3 is the result."),
        heard("0.‾3 = 1/3"),
        heard("△F G ∼ △S T"),
        heard("△F G H J ∼ △S T U V"),
        heard("Quadrilateral F G H J K ∼ quadrilateral S T U V W"),
        heard("We use SAS here."),
        heard("a ∥ b"),
      ],
      [
        "On the open interval from negative infinity to negative five, the curve falls.",
        "J K is parallel to L M.",
        "W: one, two; Z: three, four; V: five, six.",
        "The S A S postulate.",
        "The A A similarity.",
        "The S S S congruence.",
        "refused ‾",
        "Zero point three, with three repeating, equals one third.",
        "refused ∼",
        "refused ∼",
        "refused ∼",
        "refused SAS",
        "refused ∥",
      ],
    );
  });

  it("refuses a capital alone after a number where a figure names points, and says a unit's elsewhere", () => {
    refuses("△ABC ∼ △DEF. AB = 2 N + 1.", "N");
    refuses("In triangle LMN, LM = 3 N.", "N");
    says("The force is 2 N.", "The force is two newtons.");
  });

  it("says each function of a pair or a list as the first is said", () => {
    says("Find sin A and cos B.", "Find sine of A and cosine of B.");
    says("Find sin A, cos B, and tan C.", "Find sine of A, cosine of B, and tangent of C.");
    says("Find sin A, and the tan coat.", "Find sine of A, and the tan coat.");
  });

  it("refuses a similarity between plural figures, whose “is” would disagree", () => {
    refuses("Triangles ABC ∼ triangles DEF.", "∼");
    says("Triangles ABC and DEF are similar.", "Triangles A B C and D E F are similar.");
  });

  it("says a ratio of three terms term by term, and keeps a time's colons refused", () => {
    says(
      "In triangle ABC, AB : BC : CA = 3 : 4 : 5.",
      "In triangle A B C, A B to B C to C A equals three to four to five.",
    );
    refuses("The time was 10:20:30.", ":");
  });

  it('says an "a" before a ratio, or between a ratio and a noun in the singular, as the article, one beside a sign or after "let" as the variable, and refuses one before a word shaped as a plural only in a text showing a letter or a ratio', () => {
    says("Paint is mixed in a 1:2:3 ratio.", "Paint is mixed in a one to two to three ratio.");
    says("Paint is mixed in a 1:2 ratio.", "Paint is mixed in a one to two ratio.");
    says("Concrete is a 1 : 2 : 4 mix.", "Concrete is a one to two to four mix.");
    says("Is 2:3:5 a simplified ratio?", "Is two to three to five a simplified ratio?");
    says("Is 2:3 a ratio?", "Is two to three a ratio?");
    says("The ratio of a to b is 2:3.", "The ratio of A to B is two to three.");
    says("c 2 = a 2 + b 2", "C two equals A two plus B two.");
    says("What is 3 + a 2?", "What is three plus A two?");
    says("Let a 2-digit number be n.", "Let A two-digit number be N.");
    says("Sam uses a cups of red paint.", "Sam uses a cups of red paint.");
    says("Apples are sold at a farmers market.", "Apples are sold at a farmers market.");
    says("Use a doubles fact to find 6 + 7.", "Use a doubles fact to find six plus seven.");
    says("The cat gave a sideways glance.", "The cat gave a sideways glance.");
    says("Gracias a todos.", "Gracias a todos.");
    says("Let a cups be red.", "Let A cups be red.");
    refuses("Mix paint in a 1:2 ratio; a cups are red.", "a");
    says("Use a hundreds chart.", "Use a hundreds chart.");
    says("Find a series of numbers.", "Find a series of numbers.");
    refuses("Let k = 6. a pears drop off the tree.", "a");
    refuses("If q = 3, a pupils sit by the door.", "a");
    refuses("When w = 4, a mugs go in the bin.", "a");
    says("She went to a girls’ school.", "She went to a girls school.");
    refuses("Mix paint in a 2:3 ratio. If a cups are red, how many are blue?", "a");
    refuses("Sand and clay are mixed in a 1:4 ratio. If a buckets are sand, what is a?", "a");
  });

  it("says a given with a negative value apart from the next, and refuses a sign set apart", () => {
    says("AB = −6 BC = 8", "A B equals negative six. B C equals eight.");
    refuses("AB = − 6 BC = 8", "BC");
  });

  it("says each interval of a union an interval's word names or infinity ends, and no pause before a small word after one but a stretch a preposition takes over", () => {
    says(
      "The domain is (a, b) ∪ (c, ∞).",
      "The domain is the open interval from A to B, union the open interval from C to infinity.",
    );
    says(
      "(−∞, 1) ∪ (6, ∞)",
      "The open interval from negative infinity to one, union the open interval from six to infinity.",
    );
    says(
      "(3, 4) ∪ (8, ∞)",
      "The open interval from three to four, union the open interval from eight to infinity.",
    );
    says(
      "(−∞, 1] ∪ [6, ∞)",
      "The interval from negative infinity to one inclusive, union the interval from six inclusive to infinity.",
    );
    says(
      "The range is [1, 2) ∪ (3, 4].",
      "The range is the interval from one inclusive to two, not including two, union the interval from three to four inclusive, not including three.",
    );
    says(
      "The interval [2, ∞) is closed.",
      "The interval from two inclusive to infinity is closed.",
    );
    says(
      "(a, b) ∪ (c, d)",
      "Open parenthesis, A, B, close parenthesis, union, open parenthesis, C, D, close parenthesis.",
    );
    says(
      "The curve falls over (2, ∞) and rises.",
      "The curve falls over the open interval from two to infinity, and rises.",
    );
  });

  it("says an endpoint a parenthesis leaves out as not included where no open interval says so, and a half-open interval's ends without a word for it", () => {
    says(
      "The curve sinks on the interval (−∞, 7).",
      "The curve sinks on the interval from negative infinity to seven, not including seven.",
    );
    says(
      "The interval (2, ∞) is open.",
      "The interval from two to infinity, not including two, is open.",
    );
    says(
      "Sketch it on [0, 4π).",
      "Sketch it on the interval from zero inclusive to four pi, not including four pi.",
    );
    says(
      "The range is (−2, 7].",
      "The range is the interval from negative two to seven inclusive, not including negative two.",
    );
    says(
      "Graph the intervals (3, 4) ∪ (6, ∞).",
      "Graph the intervals from three to four, not including three or four, union the open interval from six to infinity.",
    );
    says(
      "The domain is (−∞, ∞).",
      "The domain is the interval from negative infinity to infinity.",
    );
    says("(−∞, ∞)", "The interval from negative infinity to infinity.");
    says(
      "The interval (−3, 9) holds t.",
      "The interval from negative three to nine, not including negative three or nine, holds T.",
    );
    says(
      "Sketch the interval [2, 7].",
      "Sketch the interval from two inclusive to seven inclusive.",
    );
    says("Sketch it on [2, 7].", "Sketch it on, open bracket, two, seven, close bracket.");
    says(
      "The point (−3, 9) is high.",
      "The point, open parenthesis, negative three, nine, close parenthesis, is high.",
    );
    says("(−3, 9)", "Open parenthesis, negative three, nine, close parenthesis.");
  });

  it("says a capital after a parenthesis's close mid-sentence as the sentence going on", () => {
    says("(x + 1) A = 5", "Open parenthesis, X plus one, close parenthesis, A equals five.");
  });

  it("says a year a shape settles in a year's words, refuses four digits a year's words and a count's say otherwise fronted after “In” or “By” or ending a clause after “in”, sends other four digits before 2000 as the text writes them only where a closed shape shows them a year, says four digits anywhere else (after a word of time alone too), in a sentence of mathematics, before a noun they count or from 2000 in a count's words, and refuses a count beside a year prose writes, never beside one its own words settle", () => {
    says("The election in 1960.", "The election in nineteen sixty.");
    says("Since 1990, the city grew.", "Since one thousand nine hundred ninety, the city grew.");
    says("The town grew since 1990.", "The town grew since one thousand nine hundred ninety.");
    says(
      "Since 1024, 512, and 256 are powers of two.",
      "Since one thousand twenty-four, five hundred twelve, and two hundred fifty-six are powers of two.",
    );
    says(
      "It has risen by one since 1250.",
      "It has risen by one since one thousand two hundred fifty.",
    );
    says("Since 1024 is even, halve it.", "Since one thousand twenty-four is even, halve it.");
    says("Multiply by 1024, then add 5.", "Multiply by one thousand twenty-four, then add five.");
    says("Keep doubling until 1024.", "Keep doubling until one thousand twenty-four.");
    says("Divide by 1000.", "Divide by one thousand.");
    says("It grew by 1500.", "It grew by one thousand five hundred.");
    says(
      "Pia wrote 1499 on the slate.",
      "Pia wrote one thousand four hundred ninety-nine on the slate.",
    );
    says(
      "Which is greater, 1499 or 1500?",
      "Which is greater, one thousand four hundred ninety-nine or one thousand five hundred?",
    );
    says("The dial is at 1999.", "The dial is at one thousand nine hundred ninety-nine.");
    says("The sum is 1500.", "The sum is one thousand five hundred.");
    says("The total is 1875.", "The total is one thousand eight hundred seventy-five.");
    says("The election in 1960 was close.", "The election in 1960 was close.");
    says(
      "The bridge built in 1883 is old.",
      "The bridge built in one thousand eight hundred eighty-three is old.",
    );
    says(
      "The shop opened in 1890 and grew by 1500.",
      "The shop opened in one thousand eight hundred ninety and grew by one thousand five hundred.",
    );
    says(
      "What is the sum of the digits in 1024?",
      "What is the sum of the digits in one thousand twenty-four?",
    );
    says("The dam opened in 2005.", "The dam opened in two thousand five.");
    says("In 2005, the town grew.", "In two thousand five, the town grew.");
    says("By 2000, the town grew.", "By two thousand, the town grew.");
    refuses("The bridge opened in 1907.", "1907");
    refuses("Penned in 1970, the essay holds.", "1970");
    refuses("How many groups of 25 are in 1250?", "1250");
    refuses("It was built in 1883 and opened in 1884.", "1884");
    refuses("In 1871, the war ended.", "1871");
    refuses("“In 1866, the law passed.”", "1866");
    refuses("By 1900, the town grew.", "1900");
    refuses("In 2012, Ohio built a dam.", "2012");
    refuses("In 1871, the town had thousands of people.", "1871");
    refuses("In 1984, the eight is worth eighty.", "1984");
    refuses("In 1331, the number is a palindrome.", "1331");
    refuses("By 1250, it beeps.", "1250");
    refuses("In 1250, the number is even.", "1250");
    refuses("In 1250, Sam counted the beads.", "1250");
    refuses("In １８７１, the war ended.", "1871");
    refuses("In 1871 , the war ended.", "1871");
    refuses("“‘In 1871, the war ended.’”", "1871");
    refuses("In 1871 the war ended.", "1871");
    refuses("We met. By 1900 the town grew.", "1900");
    refuses("In 1999, what digit repeats?", "1999");
    refuses("In 1250, round off the tens.", "1250");
    refuses("By 1250, subtract 5.", "1250");
    refuses("In 1984, the 9 is in the hundreds place.", "1984");
    refuses("By 1250, the total had doubled.", "1250");
    refuses("In 1250, the 5 has what value?", "1250");
    refuses("In 1871, the war ended. Then 1871 men went home.", "1871");
    refuses("In 1871, the war ended. Name the tens digit.", "1871");
    refuses("In 1234, find the hundreds digit.", "1234");
    says(
      "The election in 1960 and the election in 1964?",
      "The election in 1960 and the election in nineteen sixty-four?",
    );
    refuses("The election in 1960, then since 1990.", "1990");
    refuses("The year 1990 saw 1500 floods.", "1500");
    refuses("The election in 1960. Add 1964 + 1.", "1964");
    refuses("In the year 2031, the club had 1300 members.", "1300");
    refuses("The years 1914 to 1918 saw a war.", "1918");
    refuses("A 1907 census showed the town had grown since 1890.", "1890");
    refuses("The summer of 1912 was dry. Add 1964 + 1.", "1964");
    says(
      "The shop sold hats since 1890. Add 1964 + 1.",
      "The shop sold hats since one thousand eight hundred ninety. Add one thousand nine hundred sixty-four plus one.",
    );
    says(
      "The year 2005 saw 1500 floods.",
      "The year two thousand five saw one thousand five hundred floods.",
    );
  });

  it("sends a year prose writes as the text writes it only where a closed shape shows a year (after a month or its day, “Copyright” or an event's noun and “in”, before an event's noun, after a season's “of”), in a sentence with no numeral, formula or word for a digit but other years, a month's day and counts before their nouns, and says four digits before a noun they may count, or a count's noun left out, as a count", () => {
    says("The 1908 Zelbin rusted.", "The one thousand nine hundred eight Zelbin rusted.");
    says("Take the half of 8 Then rest.", "Take the half of eight. Then rest.");
    says("June 12, 1907.", "June twelfth, 1907.");
    says("On May 4, 1907, the bridge opened.", "On May fourth, 1907, the bridge opened.");
    says(
      "The fairs in 1897 and 1902 were wet.",
      "The fairs in one thousand eight hundred ninety-seven and one thousand nine hundred two were wet.",
    );
    says(
      "The mill was founded in 1852 by farmers.",
      "The mill was founded in one thousand eight hundred fifty-two by farmers.",
    );
    says("The summer of 1912 was dry.", "The summer of 1912 was dry.");
    says(
      "She was born in 1888 and died young.",
      "She was born in one thousand eight hundred eighty-eight and died young.",
    );
    says(
      "From 1914 to 1918, the mill was shut.",
      "From nineteen fourteen to nineteen eighteen, the mill was shut.",
    );
    says("1911 was a busy year.", "One thousand nine hundred eleven was a busy year.");
    says(
      "The mill closed in 1906 for good.",
      "The mill closed in one thousand nine hundred six for good.",
    );
    says(
      "The town grew after 1841 (the year of the flood).",
      "The town grew after one thousand eight hundred forty-one, the year of the flood.",
    );
    says(
      "Mira Holt (1841–1897) wrote plays.",
      "Mira Holt, eighteen forty-one to eighteen ninety-seven, wrote plays.",
    );
    says(
      "The shop has sold 300 hats since 1890.",
      "The shop has sold three hundred hats since one thousand eight hundred ninety.",
    );
    says("The hall seats 1250 people.", "The hall seats one thousand two hundred fifty people.");
    says("The climb has 1340 steps.", "The climb has one thousand three hundred forty steps.");
    says("A 1340-step climb is long.", "A one thousand three hundred forty-step climb is long.");
    says(
      "The rope is 1250 cm long.",
      "The rope is one thousand two hundred fifty centimeters long.",
    );
    says(
      "The town had 1200 and then 1500 people.",
      "The town had one thousand two hundred and then one thousand five hundred people.",
    );
    says(
      "The fair drew 1800, 1400, or 120 guests.",
      "The fair drew one thousand eight hundred, one thousand four hundred, or one hundred twenty guests.",
    );
    says("In March 1907 the town grew.", "In March 1907 the town grew.");
    says(
      "They march 1907 to the coast.",
      "They march one thousand nine hundred seven to the coast.",
    );
    refuses("In 1871, 300 men marched.", "1871");
    assert.isTrue(isSayable("1911 was a busy year."));
    assert.isTrue(isSayable("From 1914 to 1918, the mill was shut."));
    assert.isFalse(isSayable("It was a1911."));
    assert.isFalse(isSayable("It was 19110."));
    assert.isFalse(isSayable("It was 2012."));
    assert.isFalse(isSayable("It was 1911's."));
    assert.isFalse(isSayable("It was 1911-12."));
    assert.isFalse(isSayable("It was 191."));
  });

  it("says a function's letter raised to the power minus one as its inverse where its argument follows or the text names it a function, a trigonometric name so raised as its arc, any other letter's power only where the text shows a quantity, and refuses the rest", () => {
    says("f⁻¹(x)", "F inverse of X.");
    says("H⁻¹(2) = 7", "H inverse of two equals seven.");
    says("3g⁻¹(t)", "Three G inverse of T.");
    says("g = f⁻¹", "G equals F inverse.");
    says("f⁻¹ = h", "F inverse equals H.");
    says("If g(x) = 9x, find g⁻¹.", "If G of X equals nine X, find G inverse.");
    says("Take the function h. Find h⁻¹.", "Take the function H. Find H inverse.");
    says("sin⁻¹ x", "Arc sine of X.");
    says("tan⁻¹(1)", "Arc tangent of one.");
    says("Find cos⁻¹ B.", "Find arc cosine of B.");
    says("Simplify 5y⁻¹.", "Simplify five Y to the negative first power.");
    says("Let m = 4. Find m⁻¹.", "Let M equals four. Find M to the negative first power.");
    says("y⁻¹ + 3 = 8", "Y to the negative first power plus three equals eight.");
    says("6⁻¹", "Six to the negative first power.");
    says(
      "(2²)⁻¹",
      "Open parenthesis, two squared, close parenthesis, to the negative first power.",
    );
    says("f⁻²(x)", "F to the negative second power, open parenthesis, X, close parenthesis.");
    refuses("Find g⁻¹.", "⁻¹");
    refuses("y = g⁻¹", "⁻¹");
    refuses("m⁻¹", "⁻¹");
    refuses("Find the matrix B⁻¹.", "⁻¹");
    refuses("Find 6⁻¹ and m⁻¹.", "⁻¹");
    refuses("Press the cos⁻¹ key.", "⁻¹");
    refuses("cos⁻² x", "⁻²");
    refuses("log⁻¹ x", "⁻¹");
    refuses("ln⁻¹(x)", "⁻¹");
  });

  it("says a comma written against a tuple's entries or between two letters alone as one written before a space, and refuses any other comma written against a letter and a comma that may set off thousands", () => {
    says("Plot (5,2).", "Plot, open parenthesis, five, two, close parenthesis.");
    says("Plot (5, 2).", "Plot, open parenthesis, five, two, close parenthesis.");
    says("Plot (m,n).", "Plot, open parenthesis, M, N, close parenthesis.");
    says("Plot (−5,2).", "Plot, open parenthesis, negative five, two, close parenthesis.");
    says("Plot (p,5).", "Plot, open parenthesis, P, five, close parenthesis.");
    says("Plot [p,q].", "Plot, open bracket, P, Q, close bracket.");
    says(
      "Points (5,2) and (m,n) are on it.",
      "Points, open parenthesis, five, two, close parenthesis, and, open parenthesis, M, N, close parenthesis, are on it.",
    );
    says("Is (5,25) on it?", "Is, open parenthesis, five, twenty-five, close parenthesis, on it?");
    says("Let p,q be numbers.", "Let P, Q be numbers.");
    says("Let p, q be numbers.", "Let P, Q be numbers.");
    says("p,q,r", "P, Q, R.");

    refuses("(1234,567)", ",");
    refuses("Use −5,2 here.", ",");
    refuses("f(5,2)", ",");
    refuses("A(5,2)", ",");
    refuses("(5,2)x", ",");
    refuses("so,x", ",");
    refuses("3,x", ",");
    refuses("9/16,250/7", ",");
  });

  it("says a ratio whose terms set off their thousands, and refuses a hyphen between a number and an ordinal's ending", () => {
    says("Mix it 1,250:3 by weight.", "Mix it one thousand two hundred fifty to three by weight.");
    says(
      "Use 4,000 : 1 : 2,500 here.",
      "Use four thousand to one to two thousand five hundred here.",
    );
    says("At 9:45 we left.", "At nine forty-five we left.");

    refuses("Find the 4-th row.", "-");
    refuses("Is the 30-ths digit odd?", "-");
    refuses("The 6 -nd seat.", "-");
    says("The 4th row.", "The fourth row.");
    says("A 4-week plan.", "A four-week plan.");
  });
});

describe("a formula read by its own notation", () => {
  it("says a chemical formula by its elements, counts, groups, charges, states and isotopes, and its arrows as a reaction's, and refuses a mass number opening a sentence or before more than one element, a word of element symbols with no mark, a shape holding a capital no element's symbol is, a variable's subscript and an arrow between no two formulas", () => {
    says("Rust holds Fe₂O₃.", "Rust holds F E two O three.");
    says("Mg(OH)₂", "M G, O H, two.");
    says("CH₄ + 2O₂ → CO₂ + 2H₂O", "C H four plus two O two yields C O two plus two H two O.");
    says("2NO₂ ⇌ N₂O₄", "Two N O two is in equilibrium with N two O four.");
    says(
      "Mg(s) + 2HBr(aq) → MgBr₂(aq) + H₂(g)",
      "M G solid plus two H B R aqueous yields M G B R two aqueous plus H two gas.",
    );
    says(
      "Cu²⁺ + 2OH⁻ → Cu(OH)₂(s)",
      "C U, two plus, plus two O H minus yields C U, O H, two solid.",
    );
    says("Count the ¹²C atoms.", "Count the C twelve atoms.");
    says("N₂O SO₂", "N two O, S O two.");
    refuses("O₂", "₂");
    refuses("¹³C fades.", "¹");
    refuses("Weigh the ¹³C₂ pair.", "¹");
    refuses("Pour KBr into H₂O.", "K");
    refuses("2KClO₃ → 2KCl + 3O₂", "→");
    refuses("Na₂CO₃ → heat", "→");
    says("(NH₄)₃PO₄", "N H four, three, P O four.");
    refuses("Mix H₂O and Q₂R₃.", "Q");
    refuses("x₂ + H₂O", "x");
  });

  it("says a sum, an integral and a limit by their bounds and bodies, and refuses a body whose end is read two ways", () => {
    says("∑ᵢ₌₁⁴ i²", "The sum from I equals one to four of I squared.");
    says("Σ_(k=2)^(7) (k−1)", "The sum from K equals two to seven of the quantity K minus one.");
    says("∫₁³ 2x dx", "The integral from one to three of two X, D X.");
    says("∫₀¹ u dv du", "The integral from zero to one of U, D V, D U.");
    says(
      "lim x→2 (x² − 4)/(x − 2)",
      "The limit as X approaches two of X squared minus four, over X minus two.",
    );
    says(
      "Σ_(k=1)^(3) (k+9)\nΣ_(k=0)^(2) (k+8)",
      "The sum from K equals one to three of the quantity K plus nine. The sum from K equals zero to two of the quantity K plus eight.",
    );
    refuses("∑ₖ₌₁³ k + 1", "∑");
  });

  it("says a sum's or a limit's bracketed body holding an operation as the quantity, pausing before a relation after it, by the rule a function's argument follows, and refuses a body of more than one entry, which the quantity would reach across, and a product's sign, which no grammar reads", () => {
    says(
      "Σ_(k=2)^(6) (3k+7)",
      "The sum from K equals two to six of the quantity three K plus seven.",
    );
    says("Σ_(k=2)^(6) (4k)", "The sum from K equals two to six of four K.");
    says("Σ_(k=2)^(6) (−k)", "The sum from K equals two to six of negative K.");
    says("Σ (k − 9)", "The sum of the quantity K minus nine.");
    says(
      "Σ_(k=2)^(6) (k+6) = 30",
      "The sum from K equals two to six of the quantity K plus six, equals thirty.",
    );
    refuses("Σ_(k=2)^(6) (k+6) + 9", "Σ");
    says(
      "lim_(t→3) (t + 8) = 11",
      "The limit as T approaches three of the quantity T plus eight, equals eleven.",
    );
    refuses("Σ (t, t + 3)", "Σ");
    refuses("Σ (4, t + 3)", "Σ");
    refuses("Σ (t + 3, 4)", "Σ");
    refuses("Σ_(t=1)^(5) (t, t + 3)", "Σ");
    refuses("lim t→4 (t, t + 3)", "lim");
    refuses("Σ (t + 3; 4)", "Σ");
    refuses("Π_(k=2)^(6) (k+6)", "Π");
    refuses("∏_(k=2)^(6) (k+6)", "∏");
  });

  it("says a matrix of atoms, a column vector, their product and matrices drawn one under another, and refuses any other bracketed rows and a matrix anything binds to", () => {
    says("[9, 7; 1, 2]", "The matrix with rows nine, seven and one, two.");
    says("[6; 8]", "The column vector six, eight.");
    says(
      "Find [9, 7; 1, 2][6; 8].",
      "Find the matrix with rows nine, seven and one, two, times the column vector six, eight.",
    );
    says("⎡9 7⎤\n⎣1 2⎦", "The matrix with rows nine, seven and one, two.");
    refuses("[9; 4, 1]", "[");
    refuses("[1, ; 2, 3]", "[");
    refuses("[(1; 2), 3; 4, 5]", "[");
    refuses("[a; b", "[");
    refuses("[We sat; we ate]", "[");
    says("[a, c; d, e]", "The matrix with rows A, C and D, E.");
    says("[6; 9] is a column.", "The column vector six, nine, is a column.");
    says(
      "The product [7, 3; 6, 4] [6; 9] is new.",
      "The product of the matrix with rows seven, three and six, four, times the column vector six, nine, is new.",
    );
    says(
      "⎡7 3⎤\n⎣6 4⎦\n⎡6⎤\n⎣9⎦",
      "The matrix with rows seven, three and six, four. The column vector six, nine.",
    );
    says("(We ran; we hid.)", "We ran; we hid.");
    refuses("[7 3; 6 4]", "[");
    refuses("[u = 1; v = 2]", "[");
    refuses("[3:5; 6:8]", "[");
    refuses("[[7, 3]; [6, 4]]", "[");
    refuses("[7%; 9%]", "[");
    refuses("[7, 3; 6, 4)", "[");
    refuses("(7, 3; 6, 4)", "(");
    refuses("{7, 3; 6, 4}", "{");
    refuses("[7, 3; 6, 4]⁻¹", "[");
    refuses("[6; 9] + [2; 5]", "[");
    refuses("[6; 9] 7", "[");
    refuses("4 [6; 9]", "[");
    refuses("Solve [u; v] = [6; 9].", "[");
    refuses("⎡7 3⎤\n⎣6 4⎦ 7", "⎡");
    refuses("[3u, 1; 6, 4]", "[");
    refuses("[u+1, 8; 5, 2]", "[");
    refuses("[1875; 2003]", "[");
    says(
      "The matrix [8, 3; 5, 2] is invertible.",
      "The matrix with rows eight, three and five, two, is invertible.",
    );
    says("The column vector [6; 9] is short.", "The column vector six, nine, is short.");
    says("Find the vector [6; 9].", "Find the vector six, nine.");
    says(
      "The matrices [8, 3; 5, 2] and [6; 9] commute.",
      "The matrices with rows eight, three and five, two, and the column vector six, nine, commute.",
    );
    says(
      "The vectors [6; 9] and [2; 7] meet.",
      "The vectors six, nine, and the column vector two, seven, meet.",
    );
    says(
      "The matrices [8, 3; 5, 2] and [7, 3; 6, 4]. And [6; 9] is new.",
      "The matrices with rows eight, three and five, two, and the matrix with rows seven, three and six, four. And the column vector six, nine, is new.",
    );
    says("The matrix [6; 9] is tall.", "The matrix the column vector six, nine, is tall.");
    says("The row vector [6; 9]", "The row vector the column vector six, nine.");
    says("The column [6; 9] is short.", "The column six, nine, is short.");
    says(
      "The matrices [8, 3; 5, 2] and then [7, 3; 6, 4]",
      "The matrices with rows eight, three and five, two, and then the matrix with rows seven, three and six, four.",
    );
    says(
      "The vector [8, 3; 5, 2] is odd.",
      "The vector the matrix with rows eight, three and five, two, is odd.",
    );
  });

  it("judges a text's full-width forms as the ASCII they are compatible with, before every rule", () => {
    refuses("r＝4 2r−s＝1", "2");
    refuses("r=4 2r−s=1", "2");
    says("ｒ＝４\n２ｒ−ｓ＝１", "R equals four. Two R minus S equals one.");
    says("[８, ３; ５, ２]", "The matrix with rows eight, three and five, two.");
  });

  it("says a function's cases drawn in a brace, each value when its condition, and refuses a case with no relation", () => {
    says(
      "g(u) = ⎧u³, u ≤ 2\n⎩4u − 1, u > 2",
      "G of U equals U cubed when U is less than or equal to two, and four U minus one when U is greater than two.",
    );
    says(
      "h(y) = ⎧2, y > 3\n⎪7, y = 3\n⎩0, y < 3.",
      "H of Y equals two when Y is greater than three, seven when Y equals three, and zero when Y is less than three.",
    );
    refuses("g(z) = ⎧z, z < 4\n⎩6, else", "⎧");
  });

  it("says physics's products after a half, halves, ohms by the number's value, changes and vectors, and refuses a letter alone after a power of ten and letters after a relation alone", () => {
    refuses("F = kx", "kx");
    refuses("Set B = all.", "all");
    says("PE = ½kx²", "P E equals one half K X squared.");
    says("½ cup", "One half cup.");
    refuses("Add 7 ½ cups.", "½");
    says("Use 9 Ω.", "Use nine ohms.");
    says("1 Ω", "One ohm.");
    says("21 Ω", "Twenty-one ohms.");
    says("Δx/Δt", "Delta X over delta T.");
    says("a⃗ = ⟨2, 5⟩ m", "Vector A equals the vector two, five, meters.");
    says("9 × 10⁵ kilograms", "Nine times ten to the fifth power kilograms.");
    refuses("A rod 4 × 10⁻² m long", "m");
    refuses("Its charge is 4.8 × 10⁻¹⁹ C.", "C");
  });

  it("says a probability of joined events, a named function's rows apart and an angle's argument whole", () => {
    says("P(C or D) = 0.2", "The probability of C or D, equals zero point two.");
    says("sin x = 0\ncos x = 1", "Sine of X equals zero. Cosine of X equals one.");
    says("tan(40°)", "Tangent of forty degrees.");
  });

  it.effect(
    "finds a text's formulas in one pass: 8 times the brackets, operators or formulas take about 8 times as long",
    () =>
      Effect.gen(function* formulaGrowth() {
        const fewer = 500;
        const growth = (text: (count: number) => string): Effect.Effect<number> =>
          growthRatio(
            () => {
              readAlone(text(fewer));
            },
            () => {
              readAlone(text(fewer * growthFactor));
            },
          );
        const growths = [
          yield* growth((count) => "[a ".repeat(count)),
          yield* growth((count) => `${"[".repeat(count)}1${"]".repeat(count)}`),
          yield* growth((count) => "∑x ".repeat(count)),
          yield* growth((count) => "∫x ".repeat(count)),
          yield* growth((count) => "lim x→1 x ".repeat(count)),
          yield* growth((count) => "[6; 9] 7 ".repeat(count)),
          yield* growth((count) => "KBr N₂O ".repeat(count)),
          yield* growth((count) => `${"f(n) = 1, ".repeat(count)}(1/3)ᵃ`),
          yield* growth((count) => `f(n) = ${"(n) ".repeat(count)}(1/3)ᵃ`),
        ];
        assert.deepStrictEqual(
          growths.filter((each) => each >= growthLimit),
          [],
          `8 times the text took ${growths.map((each) => each.toFixed(1)).join(", ")} times as long`,
        );
      }),
  );
});

/**
 * The months of the date box, each its name and its standard abbreviations.
 */
const MONTH_NAMES: readonly (readonly [string, readonly string[]])[] = [
  ["January", ["Jan"]],
  ["February", ["Feb"]],
  ["March", ["Mar"]],
  ["April", ["Apr"]],
  ["May", []],
  ["June", ["Jun"]],
  ["July", ["Jul"]],
  ["August", ["Aug"]],
  ["September", ["Sep", "Sept"]],
  ["October", ["Oct"]],
  ["November", ["Nov"]],
  ["December", ["Dec"]],
];

/**
 * The months of the date box as a text writes them, each with its name: the name, and each
 * abbreviation with its point and without.
 */
const WRITTEN_MONTHS: readonly (readonly [string, string])[] = MONTH_NAMES.flatMap(
  ([name, abbreviations]) => [
    [name, name] as const,
    ...abbreviations.flatMap((each) => [[each, name] as const, [`${each}.`, name] as const]),
  ],
);

/**
 * {@link WRITTEN_MONTHS}, as the non-empty list the date box draws from.
 */
const DATE_MONTHS: Arr.NonEmptyReadonlyArray<readonly [string, string]> =
  Arr.isReadonlyArrayNonEmpty(WRITTEN_MONTHS)
    ? WRITTEN_MONTHS
    : assert.fail("the date box writes a month");

/**
 * What the date box writes after a date: words in small letters, or a capitalized word that does
 * not start a sentence, where an item may ask for the comma after a date's year.
 */
const DATE_AFTERS = ["at dawn.", "Sam waved."] as const;

/**
 * The days of the date box: the last a month may have, the first, a day said "-second", one past
 * ten, and a day said "-third".
 */
const DATE_DAYS = [31, 1, 22, 9, 3] as const;

/**
 * The years of the date box: one of the last century, one of this.
 */
const DATE_YEARS = [1999, 2031] as const;

/**
 * The ways the date box writes a date: a month and its day alone (its year unwritten; an
 * abbreviation there is no proven month, and is said as written); month,
 * day and year with no comma or with the comma after the day; the day before the month with none or
 * with one after the month; and a weekday and its comma before a month, day and year with none.
 */
const DATE_FORMS = [
  "month day",
  "month day year",
  "month day, year",
  "day month year",
  "day month, year",
  "weekday, month day year",
] as const;

/**
 * A case of the date box.
 */
type DateCase = Readonly<{
  after: (typeof DATE_AFTERS)[number];
  day: (typeof DATE_DAYS)[number];
  form: (typeof DATE_FORMS)[number];
  month: readonly [string, string];
  year: (typeof DATE_YEARS)[number];
}>;

/**
 * Draw a case of the date box: every month, day, year, way of writing them and what follows.
 */
const dateCase: Gen<DateCase> = (source) => ({
  after: source.draw(element(DATE_AFTERS)),
  day: source.draw(element(DATE_DAYS)),
  form: source.draw(element(DATE_FORMS)),
  month: source.draw(element(DATE_MONTHS)),
  year: source.draw(element(DATE_YEARS)),
});

/**
 * How many cases {@link dateCase} draws.
 */
const DATE_CASES =
  DATE_MONTHS.length *
  DATE_DAYS.length *
  DATE_YEARS.length *
  DATE_FORMS.length *
  DATE_AFTERS.length;

/**
 * Write a date of the date box as its form says.
 *
 * @param drawn The case.
 * @returns The date as a text writes it.
 */
const dateOf = ({ day, form, month: [month], year }: DateCase): string =>
  form === "month day"
    ? `${month} ${day}`
    : form === "month day year"
      ? `${month} ${day} ${year}`
      : form === "month day, year"
        ? `${month} ${day}, ${year}`
        : form === "day month year"
          ? `${day} ${month} ${year}`
          : form === "day month, year"
            ? `${day} ${month}, ${year}`
            : `Monday, ${month} ${day} ${year}`;

describe("a date's marks", () => {
  it.effect(
    `are its text's alone: a comma between a date's day, month and year or after its year is said exactly where its text writes one, so an item that asks where a date's comma goes is not answered by its reading, and a month's abbreviation is said as its name with its day's ordinal: ${String(DATE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(dateCase, DATE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every month by its name and by each abbreviation with and without its point, the days 31, 1, 22, 9 and 3 and the years 1999 and 2031, written month day, month day year, month day, year, day month year, day month, year and weekday, month day year, in a sentence, before words in small letters or a capitalized one",
              caseHang,
              coverage: requiredInSpace<"no comma" | "a comma">(["no comma", "a comma"]),
              generator: dateCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "universal",
                name: "a reading says a comma, a semicolon, a colon or a full stop only where its text holds one, but by a named pause, which no date meets: the script's commas are the text's",
              },
              suite: "plate/speech/read/date-marks",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const text = `The kite show opens ${dateOf(drawn)} ${drawn.after}`;
                c.note(drawn.form.includes(",") ? "a comma" : "no comma");
                const said = readAlone(text);
                const script = said.ok ? said.script : `refused ${said.character}`;
                const [written, name] = drawn.month;
                if (drawn.form === "month day" && written !== name) {
                  assert.isTrue(
                    script.includes(` ${written} `) || !said.ok,
                    `“${script}”: an abbreviation with no year after its day is no proven month: said as written, or refused as main refuses it`,
                  );

                  return;
                }

                assert.deepStrictEqual(
                  [script.split(",").length, script.split(".").length],
                  [text.split(",").length, 2],
                  `“${script}” for “${text}”`,
                );
                assert.isTrue(
                  drawn.form.startsWith("day")
                    ? regex.as(`[a-z] ${name}[ ,]`, "u").test(script)
                    : regex.as(`${name} [a-z-]+(?:st|nd|rd|th)[ ,]`, "u").test(script),
                  `“${script}” says ${name} and, after it, its day's ordinal`,
                );
              }),
          ),
        ),
      ),
  );

  it("says a date as its words with the marks its text holds", () => {
    says(
      "The kite show opens July 9 2031.",
      "The kite show opens July ninth two thousand thirty-one.",
    );
    says(
      "The kite show opens July 9, 2031.",
      "The kite show opens July ninth, two thousand thirty-one.",
    );
    says("On 9 July 2031 the kites flew.", "On nine July two thousand thirty-one the kites flew.");
    says("Sept. 3 2031 was hot.", "September third two thousand thirty-one was hot.");
    says("On June 3 2031 Sam left.", "On June third two thousand thirty-one Sam left.");
    says("It ended in Dec. Then we left.", "It ended in Dec. Then we left.");
    says("Add 3 4 5.", "Add three, four, five.");
  });

  it("refuses a number right after a date's year, and a series of numbers joined with no comma, which it could say only with a mark its text does not hold", () => {
    refuses("On July 9 2031 12 kids won.", "12");
    refuses("Read pages 6 8 and 11.", "and");
    refuses("The ages were 12 15 or 18.", "or");
    says("The rows hold 3 and 8 6 and 16.", "The rows hold three and eight, six and sixteen.");
  });

  it("says a bare month abbreviation as its month only where the date is otherwise proven, and keeps a text's own end", () => {
    says("Give Jan 3 apples.", "Give Jan three apples.");
    says("Jun 4 apples were sold.", "Jun four apples were sold.");
    says("Then Jan 2 more.", "Then Jan two more.");
    says("I met Jan. 3 kids came.", "I met Jan. Three kids came.");
    says("Give Jan 3, 4 or 5 apples.", "Give Jan three, four or five apples.");
    says("Jan. 3, 2031 was cold.", "January third, two thousand thirty-one was cold.");
    says("On Jan 3 we met.", "On January third we met.");
    says("Jun 4 2031 was hot.", "June fourth two thousand thirty-one was hot.");
    says("June 3 2031", "June third two thousand thirty-one.");
    says("Jun. 3 2031", "June third two thousand thirty-one.");
    says("Sept 3 2031", "September third two thousand thirty-one.");
  });
});

/**
 * The marks the law of a reading's marks holds it to.
 */
const LAW_MARKS = [",", ";", ":", "."] as const;

/**
 * A case of the law box: a mark, and whether a script says it as its text does, leaves it out, or
 * says it once more than its text, before, between or after the text's words.
 */
type LawCase = Readonly<{
  mark: (typeof LAW_MARKS)[number];
  said: "as written" | "left out" | "added first" | "added between" | "added last";
}>;

/**
 * The ways a script of the law box says its text's mark.
 */
const LAW_SAYINGS = [
  "as written",
  "left out",
  "added first",
  "added between",
  "added last",
] as const;

/**
 * Draw a case of the law box: every mark, said every way.
 */
const lawCase: Gen<LawCase> = (source) => ({
  mark: source.draw(element(LAW_MARKS)),
  said: source.draw(element(LAW_SAYINGS)),
});

describe("the law of a reading's marks", () => {
  it.effect(
    `names each comma, semicolon, colon and full stop a script says that its text does not hold, and no other: ${String(LAW_MARKS.length * LAW_SAYINGS.length)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(lawCase, LAW_MARKS.length * LAW_SAYINGS.length),
        searched(
          ctx,
          exhaust(
            {
              box: "each of the four marks in a text of three words, said as written, left out, or added once before, between or after the words",
              caseHang,
              coverage: requiredInSpace<"held" | "unheld">(["held", "unheld"]),
              generator: lawCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "universal",
                name: "a mark the script says that the text holds, in order, is held; a mark added beyond the text's is named once",
              },
              suite: "plate/speech/read/marks-law",
            },
            ({ mark, said }, c) =>
              Effect.sync(() => {
                const text = `Red${mark} blue green`;
                const script =
                  said === "as written"
                    ? text
                    : said === "left out"
                      ? "Red blue green"
                      : said === "added first"
                        ? `${mark} ${text}`
                        : said === "added between"
                          ? `Red${mark} blue${mark} green`
                          : `${text}${mark}`;
                const added = said.startsWith("added");
                c.note(added ? "unheld" : "held");
                assert.deepStrictEqual(unheldMarksOf(text, script), added ? [mark] : [], script);
              }),
          ),
        ),
      ),
  );
});

/**
 * Write an alias as `#plate/speech/said.ts` writes a stated reading's in a part's spoken text:
 * between its marks.
 *
 * @param alias The alias.
 * @returns The run.
 */
const stated = (alias: string): string => `${STATED_OPEN}${alias}${STATED_CLOSE}`;

/**
 * Read a text holding stated readings as the walk gives it to `read`: in the document of its text
 * without the marks, whose facts every part of a document is read in (`saidOf`).
 *
 * @param text The text, its stated readings marked.
 * @returns Its reading.
 */
const readStated = (text: string): Read => read(text, documentOf([unmarkedOf(text)]));

/**
 * Hold a text holding stated readings to its script.
 *
 * @param text The text, its stated readings marked.
 * @param script The script it must be said as.
 */
const saysStated = (text: string, script: string): void => {
  assert.deepStrictEqual<unknown>(readStated(text), { ok: true, script }, text);
  assert.isTrue(isSayable(script), `“${script}” is sayable`);
};

/**
 * Hold a text holding stated readings to the reading of its text without the marks, said or
 * refused: the text's own reading, which its stated readings leave as it is.
 *
 * @param text The text, its stated readings marked.
 */
const readsAsWritten = (text: string): void => {
  assert.deepStrictEqual(readStated(text), readAlone(unmarkedOf(text)), text);
};

/**
 * Hold a text holding stated readings to its refusal without the marks ({@link readsAsWritten}),
 * at a character of other words than theirs, or of a piece cut across a run's edge.
 *
 * @param text The text, its stated readings marked.
 * @param character The character or piece it is refused at.
 */
const refusedAsWritten = (text: string, character: string): void => {
  readsAsWritten(text);
  assert.deepStrictEqual(readStated(text), { character, ok: false, shown: unmarkedOf(text) }, text);
};

/**
 * What the words before a stated reading are in the stated box ({@link statedCase}): none, words,
 * a number, a sign, a bracket, and a word written against it.
 */
const STATED_BEFORE = [
  "",
  "The ",
  "4 ",
  "Solve ",
  "however long ",
  "2 + ",
  "Segment ",
  "pre",
  "x-",
  "(",
  "Point ",
] as const;

/**
 * The aliases of the stated box ({@link statedCase}): letters, an article and its noun, a word and
 * its letters, names, an abbreviation, a word a unit is written as, a capital after a number, and
 * a hyphened word.
 */
const STATED_ALIASES = [
  "a",
  "a storm",
  "x",
  "A",
  "I am",
  "h d i",
  "Rome",
  "U.S.",
  "per",
  "Later",
  "m",
  "well-known",
] as const;

/**
 * What the words after a stated reading are in the stated box ({@link statedCase}): none, words, a
 * hyphen and a word, signs and numbers, a possessive, a unit, a digit against it, marks, and a
 * line break.
 */
const STATED_AFTER = [
  "",
  " lasts.",
  "-axis",
  "-3 = 5.",
  "-B",
  "'s",
  " cm",
  "2",
  ".",
  " - 3",
  ")",
  "\nof rope.",
] as const;

/**
 * How many cases {@link statedCase} draws.
 */
const STATED_CASES = STATED_BEFORE.length * STATED_ALIASES.length * STATED_AFTER.length;

/**
 * A case of the stated box: a stated reading, its words before it and after it.
 */
type StatedCase = Readonly<{ after: string; alias: string; before: string }>;

/**
 * Draw a case of the stated box: every alias between every pair of the words around it.
 */
const statedCase: Gen<StatedCase> = (source) => ({
  after: source.draw(element(STATED_AFTER)),
  alias: source.draw(element(STATED_ALIASES)),
  before: source.draw(element(STATED_BEFORE)),
});

/**
 * What a stated reading does to its text's reading in the stated box: nothing where the text is
 * said, nothing where it is refused but at another's words, and a script where it is refused at
 * the stated reading's own words.
 */
const statedSituations = ["kept", "refused", "lifted"] as const;

/**
 * The words around a stated reading in the stated box ({@link statedCase}) that set a number
 * beside it: a number before it, and a digit or a signed number written against it after it. A
 * run beside a number is never read again, so the box never lifts one.
 */
const STATED_BESIDE_NUMBER: ReadonlySet<string> = new Set(["4 ", "2", "-3 = 5."]);

describe("a stated reading", () => {
  it("lifts only the text's own refusal at its words, saying the alias there as `read` says it alone", () => {
    refuses("The river runs on, however long a storm lasts.", "a");
    saysStated(
      `The river runs on, however long ${stated("a storm")} lasts.`,
      "The river runs on, however long a storm lasts.",
    );
    saysStated(
      `We waited, however long ${stated("a storm")} lasted, and ${stated("a storm")} came.`,
      "We waited, however long a storm lasted, and a storm came.",
    );
    says("a", "A.");
    saysStated(
      `The river runs on, however long ${stated("a")} storm lasts.`,
      "The river runs on, however long A storm lasts.",
    );
  });

  it("keeps the text's own reading wherever it says the text: an alias where the text already speaks is not applied", () => {
    readsAsWritten(`Its ${stated("h d i")} score rose.`);
    readsAsWritten(`Add 2 + ${stated("x")} .`);
    readsAsWritten(`The ${stated("U.S.")} flag.`);
    readsAsWritten(`Mark ${stated("Rome")}, then ${stated("Ottoman")} lands.`);
    readsAsWritten(`A ${STATED_OPEN} spaced ${STATED_CLOSE} alias.`);
    readsAsWritten(`Pick ${stated("a")}.`);
    saysStated(`Pick ${stated("a")}.`, "Pick A.");
    readsAsWritten(`The ${stated("x")}-axis is flat.`);
    saysStated(`The ${stated("x")}-axis is flat.`, "The x-axis is flat.");
    readsAsWritten(`Solve ${stated("x")} -3 = 5.`);
    saysStated(`Solve ${stated("x")} -3 = 5.`, "Solve X minus three equals five.");
    readsAsWritten(`We found 5\n${stated("m")} of rope.`);
    saysStated(`We found 5\n${stated("m")} of rope.`, "We found five\nmeters of rope.");
  });

  it("refuses a text as it is refused without the marks where its refusal is at other words, or where a piece is cut across a stated reading's edge", () => {
    refusedAsWritten(`4 ${stated("Later")} we ran.`, "4");
    refusedAsWritten(`On July 9 2031 12 kids ${stated("won")}.`, "12");
    refusedAsWritten(`Segment ${stated("A")}-B is long.`, "A-B");
    refusedAsWritten(`The ${stated("x")} 's value.`, "'");
  });

  it("reads a text whose marks open no run as the text without them, and never again for its runs: a closing mark first, an opening mark not closed before the next or the text's end, and a run of no words", () => {
    readsAsWritten(`Count ${STATED_OPEN}a kite.`);
    readsAsWritten(`Count a${STATED_CLOSE} kite.`);
    readsAsWritten(`Count ${stated("a")}${STATED_CLOSE} kite.`);
    readsAsWritten(`Count ${stated("")} kites.`);
    readsAsWritten(`Count ${stated("  ")} kites.`);
    readsAsWritten(`Count ${STATED_OPEN}a ${stated("b")} kite.`);
    refusedAsWritten(`However long ${STATED_OPEN}a storm lasts.`, "a");
    refusedAsWritten(`However long a storm${STATED_CLOSE} lasts.`, "a");
    refusedAsWritten(`However long ${stated("a storm")}${STATED_CLOSE} lasts.`, "a");
    refusedAsWritten(`However long ${stated("")} a storm lasts.`, "a");
    refusedAsWritten(`However long ${STATED_OPEN}a ${stated("b")} storm lasts.`, "a");
  });

  it("never reads again a stated reading cut beside a number, its own sign or a hyphen written against it among them: the text's refusal there stands, and a run with a word or a spaced sign between it and a number is read again", () => {
    refusedAsWritten(`4 ${stated("A")} end.`, "A");
    refusedAsWritten(`Buy 5 ${stated("A")} batteries.`, "A");
    refusedAsWritten(`Solve 2 ${stated("a")} = 6.`, "a");
    refusedAsWritten(`In 1990 ${stated("A")} won.`, "A");
    refusedAsWritten(`However long ${stated("a")} 4 storms last.`, "a");
    refusedAsWritten(`However long ${stated("a storm")} -1 lasts.`, "a");
    refusedAsWritten(`The ${stated("a storm")}-3 = 5.`, "a");
    saysStated(
      `It took 4 days, however long ${stated("a storm")} lasts.`,
      "It took four days, however long a storm lasts.",
    );
    saysStated(
      `However long ${stated("a storm")} - 1 lasts.`,
      "However long a storm minus one lasts.",
    );
  });

  it.effect(
    `reads every text its stated reading is marked in as the text without the marks wherever that is said, and else as it is refused or said, never with a mark: ${String(STATED_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(statedCase, STATED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "each alias of letters, words, names, an abbreviation and a hyphened word, stated between each of the words before it and each after it",
              caseHang,
              coverage: requiredInSpace<(typeof statedSituations)[number]>(statedSituations),
              generator: statedCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "universal",
                name: "a stated reading turns the text's refusal into a script, and nothing else: the reading of the text without the marks stands wherever it says the text; where it is refused the marked text is refused alike or said, never beside a number, and no script holds a mark",
              },
              suite: "plate/speech/read/stated",
            },
            ({ after, alias, before }, c) =>
              Effect.sync(() => {
                const text = `${before}${stated(alias)}${after}`;
                const written = readAlone(unmarkedOf(text));
                const marked = readStated(text);
                if (written.ok) {
                  c.note("kept");
                  assert.deepStrictEqual(marked, written, text);
                } else if (marked.ok) {
                  c.note("lifted");
                  assert.strictEqual(unmarkedOf(marked.script), marked.script, text);
                  assert.isTrue(isSayable(marked.script), `“${marked.script}” is sayable`);
                  assert.isFalse(
                    STATED_BESIDE_NUMBER.has(before) || STATED_BESIDE_NUMBER.has(after),
                    `${text} is beside a number`,
                  );
                } else {
                  c.note("refused");
                  assert.deepStrictEqual(marked, written, text);
                }
              }),
          ),
        ),
      ),
  );
});

/**
 * The dashes a range of days is written with: the hyphen-minus a keyboard types and the en dash
 * typesetting sets.
 */
const DAY_DASHES = ["-", "–"] as const;

/**
 * A case of the box of a month's day ranges: a month, two of its days, the second later, and a
 * dash.
 */
interface DayRangeCase {
  readonly month: string;
  readonly from: number;
  readonly to: number;
  readonly dash: (typeof DAY_DASHES)[number];
}

/**
 * Draw a case of the box of a month's day ranges: every month by name ({@link MONTH_NAMES}), every
 * pair of days from 1 to 31 the second later, and each dash.
 */
const dayRangeCase: Gen<DayRangeCase> = (source) => {
  const from = source.draw(int(1, 30));

  return {
    dash: source.draw(element(DAY_DASHES)),
    from,
    month: MONTH_NAMES[source.draw(int(0, MONTH_NAMES.length - 1))]?.[0] ?? "",
    to: source.draw(int(from + 1, 31)),
  };
};

/**
 * How many cases {@link dayRangeCase} draws: twelve months, each of the 465 pairs of days from 1
 * to 31, two dashes.
 */
const DAY_RANGE_CASES = 12 * ((31 * 30) / 2) * 2;

/**
 * The United States Postal Service's two-letter code of each state and of the District of
 * Columbia, and the name it abbreviates (Publication 28, Appendix B), written here apart from the
 * reading's own table.
 */
const POSTAL_STATES = [
  ["AK", "Alaska"],
  ["AL", "Alabama"],
  ["AR", "Arkansas"],
  ["AZ", "Arizona"],
  ["CA", "California"],
  ["CO", "Colorado"],
  ["CT", "Connecticut"],
  ["DC", "District of Columbia"],
  ["DE", "Delaware"],
  ["FL", "Florida"],
  ["GA", "Georgia"],
  ["HI", "Hawaii"],
  ["IA", "Iowa"],
  ["ID", "Idaho"],
  ["IL", "Illinois"],
  ["IN", "Indiana"],
  ["KS", "Kansas"],
  ["KY", "Kentucky"],
  ["LA", "Louisiana"],
  ["MA", "Massachusetts"],
  ["MD", "Maryland"],
  ["ME", "Maine"],
  ["MI", "Michigan"],
  ["MN", "Minnesota"],
  ["MO", "Missouri"],
  ["MS", "Mississippi"],
  ["MT", "Montana"],
  ["NC", "North Carolina"],
  ["ND", "North Dakota"],
  ["NE", "Nebraska"],
  ["NH", "New Hampshire"],
  ["NJ", "New Jersey"],
  ["NM", "New Mexico"],
  ["NV", "Nevada"],
  ["NY", "New York"],
  ["OH", "Ohio"],
  ["OK", "Oklahoma"],
  ["OR", "Oregon"],
  ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"],
  ["SC", "South Carolina"],
  ["SD", "South Dakota"],
  ["TN", "Tennessee"],
  ["TX", "Texas"],
  ["UT", "Utah"],
  ["VA", "Virginia"],
  ["VT", "Vermont"],
  ["WA", "Washington"],
  ["WI", "Wisconsin"],
  ["WV", "West Virginia"],
  ["WY", "Wyoming"],
] as const;

/**
 * Draw a case of the box of state codes: each code of {@link POSTAL_STATES}.
 */
const postalStateCase: Gen<(typeof POSTAL_STATES)[number]> = (source) =>
  source.draw(element(POSTAL_STATES));

describe("a range, a gloss, a year and a place's line in prose", () => {
  it.effect(
    `says a dash between a month's day and a later day of it, either dash, as “to”, both ends by their ordinals: ${String(DAY_RANGE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(dayRangeCase, DAY_RANGE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every month by name, every pair of its days from 1 to 31 the second later, with a hyphen-minus and with an en dash",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"hyphen-minus" | "en dash">(["hyphen-minus", "en dash"]),
              generator: dayRangeCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "Chicago Manual of Style 6.78: a dash between two numbers is read “to”; an American date's day is said by its ordinal (“April sixth”), so a span of days names two days: “April sixth to tenth”",
              },
              suite: "plate/speech/read/day-ranges",
            },
            ({ dash, from, month, to }, c) =>
              Effect.sync(() => {
                c.note(dash === "-" ? "hyphen-minus" : "en dash");
                says(
                  `${month} ${from}${dash}${to}`,
                  `${month} ${englishOrdinal(from)} to ${englishOrdinal(to)}.`,
                );
              }),
          ),
        ),
      ),
  );

  it("says a dash between two numbers, the second greater, after a noun whose members a number names, singular or plural, as “to”, and refuses one that runs down", () => {
    says("Day 1-3", "Day one to three.");
    says("Day 21-40", "Day twenty-one to forty.");
    says("Days 1-3", "Days one to three.");
    says("Read chapters 2-5.", "Read chapters two to five.");
    says("Pages 4-9", "Pages four to nine.");
    says("the week of April 6-12.", "The week of April sixth to twelfth.");
    says("Rain in Asheville, April 6-10", "Rain in Asheville, April sixth to tenth.");
    refuses("Day 5-3", "-");
  });

  it("says the article opening a gloss in parentheses before a noun's words, and the variable where only a variable stands", () => {
    says("kept a log (a dated record) for each.", "Kept a log, a dated record, for each.");
    says(
      "a static charge (a charge made by rubbing).",
      "A static charge, a charge made by rubbing.",
    );
    says("the Bluegrass apiary (a bee farm)", "The Bluegrass apiary, a bee farm.");
    says("(a) red (b) blue", "A, red, B, blue.");
    says("(a + b)", "Open parenthesis, A plus B, close parenthesis.");
    says("(a is 3)", "A is three.");
  });

  it("says nothing for a rate's and a degree's abbreviation that glosses the words before it, says it after a number and in a label's parentheses after any other word, and refuses a rate a number or a label's parentheses do not show", () => {
    says(
      "It must stay shut in winds of 250 kilometers per hour (km/h).",
      "It must stay shut in winds of two hundred fifty kilometers per hour.",
    );
    says(
      "Temperature is measured in degrees Fahrenheit (°F).",
      "Temperature is measured in degrees Fahrenheit.",
    );
    says("Water froze at 0 degrees Celsius (°C).", "Water froze at zero degrees Celsius.");
    says("Speed is in feet per second (ft/s).", "Speed is in feet per second.");
    says("Average High Temperature (°F)", "Average High Temperature, degrees Fahrenheit.");
    says(
      "Stayed shut up to 275 km/h",
      "Stayed shut up to two hundred seventy-five kilometers per hour.",
    );
    says("Blew open at 1 km/h", "Blew open at one kilometer per hour.");
    says("Speed (km/h)", "Speed, kilometers per hour.");
    says("Wind speed (mi/h) at noon", "Wind speed, miles per hour, at noon.");
    refuses("Speed km/h", "km/h");
  });

  it("says “in” after a year as the preposition, a year a month dates or a name follows", () => {
    says(
      "Which statements describe August 2021 in Columbus?",
      "Which statements describe August two thousand twenty-one in Columbus?",
    );
    says("It rained in 2021 in Ohio.", "It rained in two thousand twenty-one in Ohio.");
    says("It is 4 in.", "It is four inches.");
    refuses("Cut 4 in pieces", "in");
  });

  it("says a span of years a dateline or “from” writes by its years, and keeps a count's span a count's", () => {
    says("1991-2020", "Nineteen ninety-one to twenty twenty.");
    says(
      "Average Monthly Weather for Columbus, OH, 1991-2020",
      "Average Monthly Weather for Columbus, Ohio, nineteen ninety-one to twenty twenty.",
    );
    says(
      "The months in Columbus, Ohio, from 1991 to 2020.",
      "The months in Columbus, Ohio, from nineteen ninety-one to twenty twenty.",
    );
    says(
      "from 1200 to 1300 pages",
      "From one thousand two hundred to one thousand three hundred pages.",
    );
    says("pages 1200-1300", "Pages one thousand two hundred to one thousand three hundred.");
    says("Monday, 1100-1200", "Monday, one thousand one hundred to one thousand two hundred.");
  });

  it("says a unit of place value after its count as the word, singular or plural, beside a sign", () => {
    says("1 ten = 10", "One ten equals ten.");
    says("4 tens + 1 ten = 5 tens", "Four tens plus one ten equals five tens.");
    says("__ ten + 3 ones", "Blank ten plus three ones.");
    refuses("ten = 10", "ten");
  });

  it.effect(
    `says a state's two-letter code after its city and a comma as the state's name, and refuses a code after a reply's word: ${String(POSTAL_STATES.length)} codes`,
    (ctx) =>
      Effect.andThen(
        boxHolds(postalStateCase, POSTAL_STATES.length),
        searched(
          ctx,
          exhaust(
            {
              box: "each two-letter code of the fifty states and the District of Columbia after a city's name and a comma",
              caseHang,
              coverage: requiredInSpace<"state">(["state"]),
              generator: postalStateCase,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "USPS Publication 28, Appendix B: each two-letter code abbreviates its state's name, which a reader says for it in a city's line (“Columbus, OH” “Columbus, Ohio”)",
              },
              suite: "plate/speech/read/state-codes",
            },
            ([code, name], c) =>
              Effect.sync(() => {
                c.note("state");
                says(`Columbus, ${code}`, `Columbus, ${name}.`);
              }),
          ),
        ),
      ),
  );

  it("refuses a state's code its place leaves a word", () => {
    refuses("Sure, OK.", "OK");
    refuses("Oh, OK.", "OK");
    refuses("Then, OK", "OK");
  });
});

/**
 * The name of each digit, the oracle a string of digits is said by.
 */
const DIGIT_NAMES: readonly string[] = [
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
];

/**
 * Draw a case of the box of numerals with a leading zero: the one to three digits written after
 * the zero, every string of them.
 */
const leadingZeroCase: Gen<readonly number[]> = array(int(0, 9), { max: 3, min: 1 });

/**
 * How many cases {@link leadingZeroCase} draws: a zero before every string of one, two or three
 * digits.
 */
const LEADING_ZERO_CASES = 10 + 100 + 1000;

describe("a numeral with a leading zero", () => {
  it.effect(
    `is said digit by digit, as no cardinal is written with a leading zero: ${String(LEADING_ZERO_CASES)} numerals`,
    (ctx) =>
      Effect.andThen(
        boxHolds(leadingZeroCase, LEADING_ZERO_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "a zero before every string of one to three digits",
              caseHang,
              concurrency: availableParallelism(),
              coverage: requiredInSpace<"zeros after" | "no zero after">([
                "zeros after",
                "no zero after",
              ]),
              generator: leadingZeroCase,
              literal: (drawn) => `0${drawn.join("")}`,
              oracle: {
                kind: "specification",
                name: "a leading zero is never a cardinal's digit: a numeral written with one is a string of digits, each said by its name",
              },
              suite: "plate/speech/read/leading-zero",
            },
            (digits, c) =>
              Effect.sync(() => {
                c.note(digits.includes(0) ? "zeros after" : "no zero after");
                const numeral = `0${digits.join("")}`;
                const words = [0, ...digits].map((digit) => DIGIT_NAMES[digit] ?? "?");
                const script = words.join(" ");
                says(numeral, `${script.charAt(0).toUpperCase()}${script.slice(1)}.`);
              }),
          ),
        ),
      ),
  );
});
