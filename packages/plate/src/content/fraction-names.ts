/**
 * The words a common fraction is said in, in English, plate's one locale: its numerator as a
 * cardinal and its denominator as an ordinal, plural but after one, "three fourths", "one half",
 * "two thirds", as a recording of the fraction says it and as a child is taught to read it. The one
 * table of fraction names: a formula's assistive name says a fraction by it (`formulaText` in
 * `#plate/content/text.ts`), and a name that says a fraction anywhere else in plate takes it from
 * here. Pure, and importing nothing, so any module may take it.
 *
 * A denominator of 4 is "fourth", never "quarter": both are English, and the recordings of the
 * forms say "fourths". A denominator of 1 or 0 names no part of a whole, so such a fraction has no
 * name here, nor one past the table's reach, below one thousand.
 *
 * @module
 */

/**
 * The cardinal of each number below twenty.
 */
const units = [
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
] as const;

/**
 * The cardinal of each ten from twenty, by its tens digit less two.
 */
const tens = [
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
] as const;

/**
 * The ordinals that are no cardinal with `th` added, by their cardinal: each other ordinal adds
 * `th`, a ten's `y` written `ie` first.
 */
const irregularOrdinals: ReadonlyMap<string, string> = new Map([
  ["one", "first"],
  ["two", "second"],
  ["three", "third"],
  ["five", "fifth"],
  ["eight", "eighth"],
  ["nine", "ninth"],
  ["twelve", "twelfth"],
]);

/**
 * The largest number the table names, one less than a thousand.
 */
const largest = 999;

/**
 * Give a whole number's cardinal, from zero to {@link largest}, its words as a list: "one
 * hundred", "twenty-one".
 *
 * @param n The number.
 * @returns Its words.
 */
const cardinalWords = (n: number): readonly string[] => {
  if (n < 20) {
    return [units[n] ?? ""];
  }

  if (n < 100) {
    const ten = tens[Math.floor(n / 10) - 2] ?? "";

    return [n % 10 === 0 ? ten : `${ten}-${units[n % 10] ?? ""}`];
  }

  const hundreds = [units[Math.floor(n / 100)] ?? "", "hundred"];

  return n % 100 === 0 ? hundreds : [...hundreds, ...cardinalWords(n % 100)];
};

/**
 * Give an ordinal of a cardinal word: its last part's ordinal, the rest as written.
 *
 * @param word The cardinal's last word, "twenty-one".
 * @returns Its ordinal, "twenty-first".
 */
const ordinalOf = (word: string): string => {
  const at = word.lastIndexOf("-");
  const head = word.slice(0, at + 1);
  const last = word.slice(at + 1);
  const irregular = irregularOrdinals.get(last);

  if (irregular !== undefined) {
    return `${head}${irregular}`;
  }

  return last.endsWith("y") ? `${head}${last.slice(0, -1)}ieth` : `${head}${last}th`;
};

/**
 * Give a denominator's name, singular or plural: 2 "half" or "halves"; each other its ordinal,
 * plural with `s`, one from 100 to 199 without its leading "one".
 *
 * @param denominator The denominator, 2 to {@link largest}.
 * @param plural Whether the numerator is other than one.
 * @returns Its words.
 */
const denominatorWords = (denominator: number, plural: boolean): readonly string[] => {
  if (denominator === 2) {
    return [plural ? "halves" : "half"];
  }

  const said = cardinalWords(denominator);
  /**
   * A hundred is said as "hundredth", never "one hundredth": 21 over 100 is "twenty-one
   * hundredths".
   */
  const words = said[0] === "one" && said[1] === "hundred" ? said.slice(1) : said;
  const ordinal = ordinalOf(words.at(-1) ?? "");

  return [...words.slice(0, -1), plural ? `${ordinal}s` : ordinal];
};

/**
 * Name a common fraction: its numerator's cardinal, then its denominator's ordinal, plural but
 * after one ("three fourths", "one half", "zero thirds"); none for a numerator or a denominator
 * that is no whole number, a denominator below 2, or either past {@link largest}.
 *
 * @param numerator The numerator.
 * @param denominator The denominator.
 * @returns The name, undefined where the table names none.
 */
export const fractionName = (numerator: number, denominator: number): string | undefined =>
  Number.isSafeInteger(numerator) &&
  Number.isSafeInteger(denominator) &&
  numerator >= 0 &&
  numerator <= largest &&
  denominator >= 2 &&
  denominator <= largest
    ? [...cardinalWords(numerator), ...denominatorWords(denominator, numerator !== 1)].join(" ")
    : undefined;
