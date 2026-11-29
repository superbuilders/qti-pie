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
 * name here. The table's reach is a numerator below one thousand and a denominator to a hundred,
 * where every denominator is one word ("twenty-firsts", "hundredths") and every numerator words of
 * its own before it, so no two fractions share a name: past a hundred, "three hundred twentieths"
 * would be 3 over 120 and 300 over 20 at once, and "one hundred first" 1 over 101 and 100 over
 * 1's first. A fraction past the reach has no name here.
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
 * The largest numerator the table names, one less than a thousand.
 */
const largestNumerator = 999;

/**
 * The largest denominator the table names, a hundred, the largest whose ordinal is one word.
 */
const largestDenominator = 100;

/**
 * Give a whole number's cardinal, from zero to {@link largestNumerator}, its words as a list: "one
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
 * Give a denominator's name, one word, singular or plural: 2 "half" or "halves"; 100 "hundredth",
 * never "one hundredth", as 21 over 100 is "twenty-one hundredths"; each other its ordinal, plural
 * with `s`.
 *
 * @param denominator The denominator, 2 to {@link largestDenominator}.
 * @param plural Whether the numerator is other than one.
 * @returns Its word.
 */
const denominatorWord = (denominator: number, plural: boolean): string => {
  if (denominator === 2) {
    return plural ? "halves" : "half";
  }

  const ordinal =
    denominator === largestDenominator
      ? "hundredth"
      : ordinalOf(cardinalWords(denominator).join(" "));

  return plural ? `${ordinal}s` : ordinal;
};

/**
 * Name a common fraction: its numerator's cardinal, then its denominator's ordinal, one word,
 * plural but after one ("three fourths", "one half", "zero thirds"); none for a denominator below
 * 2 or past {@link largestDenominator}, or a numerator past {@link largestNumerator}.
 *
 * @param numerator The numerator, a whole number as `mn` digits read.
 * @param denominator The denominator, a whole number as `mn` digits read.
 * @returns The name, undefined where the table names none.
 */
export const fractionName = (numerator: number, denominator: number): string | undefined =>
  numerator <= largestNumerator && denominator >= 2 && denominator <= largestDenominator
    ? [...cardinalWords(numerator), denominatorWord(denominator, numerator !== 1)].join(" ")
    : undefined;

/**
 * Name a mixed number: its whole number's cardinal, "and", then its fraction's name ("two and three
 * fourths", "one and one half"), as one says it and its recording says it; none where the table
 * names no such fraction, or the whole number is past {@link largestNumerator}. No fraction's name
 * holds "and", so a mixed number's name is no fraction's.
 *
 * @param whole The whole number, as `mn` digits read.
 * @param numerator The fraction's numerator.
 * @param denominator The fraction's denominator.
 * @returns The name, undefined where the table names none.
 */
export const mixedName = (
  whole: number,
  numerator: number,
  denominator: number,
): string | undefined => {
  const fraction = fractionName(numerator, denominator);

  return fraction === undefined || whole > largestNumerator
    ? undefined
    : [...cardinalWords(whole), "and", fraction].join(" ");
};

/**
 * Give a whole number's cardinal, zero to {@link largestNumerator}, its words joined by a space:
 * "zero", "twenty-one", "one hundred five".
 *
 * @param n The number.
 * @returns The words, undefined past the table's reach.
 */
export const cardinalName = (n: number): string | undefined =>
  n <= largestNumerator ? cardinalWords(n).join(" ") : undefined;

/**
 * Give a whole number's ordinal, one to {@link largestNumerator}, its words joined by a space:
 * "first", "fourth", "twenty-first", "one hundredth", as a power or a root names its order ("to
 * the fourth power", "the fifth root").
 *
 * @param n The number.
 * @returns The words, undefined for zero or past the table's reach.
 */
export const ordinalName = (n: number): string | undefined => {
  if (n < 1 || n > largestNumerator) {
    return undefined;
  }

  const words = cardinalWords(n);

  return [...words.slice(0, -1), ordinalOf(words.at(-1) ?? "")].join(" ");
};
