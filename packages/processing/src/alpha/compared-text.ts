/**
 * A text as TimeBack's old service compared it (beyond-qti-2 0f3d7b96, `normalize-text.ts`'s
 * `normalizeTextForComparison`), read by both of Alpha's readings of what a child types: a posted
 * response's (`#processing/alpha/timeback-responses.ts`) and AlgebraicEquivalence's sides
 * (`#processing/alpha/operators/algebraic-equivalence.ts`), each writing its typed times and
 * divide signs as `*` and `/` where it reads arithmetic.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * Zero-width characters: ZWSP, BOM, ZWNJ, ZWJ.
 */
const zeroWidth = regex("[\\u200B\\uFEFF\\u200C\\u200D]", "g");

/**
 * A run of ECMAScript white space (`\s`), the no-break space among it: the old service's class,
 * kept for parity with it, where the SQL ports read `#processing/alpha/text.ts`'s `whiteSpace`
 * (which leaves out U+FEFF, here deleted first as zero-width).
 */
const whiteRun = regex("[\\s\\u00A0]+", "g");

/**
 * Curly single quotes and the modifier apostrophe.
 */
const singleQuotes = regex("[\\u2018\\u2019\\u201B\\u02BC]", "g");

/**
 * Curly double quotes.
 */
const doubleQuotes = regex("[\\u201C\\u201D\\u201F]", "g");

/**
 * Dashes, the minus sign and the soft hyphen.
 */
const dashes = regex("[\\u2010\\u2011\\u2012\\u2013\\u2014\\u2015\\u2212\\u00AD]", "g");

/**
 * The divide sign.
 */
const divideSign = regex("÷", "g");

/**
 * The times signs: `×` and `·`.
 */
const timesSigns = regex("[\\u00D7\\u00B7]", "g");

/**
 * A text as the old service compares it: zero-width characters deleted, every white-space run one
 * space and trimmed, curly quotes straight, dashes as `-`.
 *
 * @param text - The text.
 * @returns It, normalised.
 */
export const comparedText = (text: string): string =>
  text
    .replace(zeroWidth, "")
    .replace(whiteRun, " ")
    .trim()
    .replace(singleQuotes, "'")
    .replace(doubleQuotes, '"')
    .replace(dashes, "-");

/**
 * A text with its typed signs written as arithmetic writes them: `÷` as `/`, `×` and `·` as `*`.
 *
 * @param text - The text.
 * @returns It, its signs written.
 */
export const signsWritten = (text: string): string =>
  text.replace(divideSign, "/").replace(timesSigns, "*");
