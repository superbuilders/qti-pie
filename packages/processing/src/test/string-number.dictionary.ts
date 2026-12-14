/**
 * The closed vocabulary `alpha/timeback/string-number.test.ts` exhausts, the domain itself, never
 * cases a person chose: STORE-DECLARE's handoff vectors (handoff/string-number-vectors.json), each
 * text with the number beyond-qti-2's `toNumberOrNull` (values.ts:170-187) read it as, none where
 * it read NaN.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * A text and the number the old service read it as, none where it read none.
 */
export interface StringNumberVector {
  readonly number: number | undefined;
  readonly text: string;
}

/**
 * The handoff's vectors, in its order: decimals padded, signed, with leading and trailing zeros
 * and points; exponents; hexadecimal, binary and octal prefixes; grouped digits; the infinities
 * spelled as ECMAScript and as XML Schema spell them; NaN; a word and a number before one; white
 * space alone and around a number; Arabic-Indic and full-width digits; and a fraction. All but the
 * empty text, which is the string's NULL before any reading (the engine's NULL law makes the
 * operator's value NULL), so `timeBackNumber` never reads it.
 */
export const stringNumberVectors = dictionary<StringNumberVector>([
  { number: 4.5, text: "4.5" },
  { number: 4.5, text: " 4.5 " },
  { number: 4.5, text: "4.50" },
  { number: 4.5, text: "04.5" },
  { number: 4.5, text: "+4.5" },
  { number: -4.5, text: "-4.5" },
  { number: 0.5, text: ".5" },
  { number: 5, text: "5." },
  { number: 1000, text: "1e3" },
  { number: 1000, text: "1E3" },
  { number: 16, text: "0x10" },
  { number: 3, text: "0b11" },
  { number: 7, text: "0o7" },
  { number: undefined, text: "1,000" },
  { number: undefined, text: "1 000" },
  { number: undefined, text: "1_000" },
  { number: Number.POSITIVE_INFINITY, text: "Infinity" },
  { number: Number.NEGATIVE_INFINITY, text: "-Infinity" },
  { number: Number.POSITIVE_INFINITY, text: "INF" },
  { number: Number.NEGATIVE_INFINITY, text: "-INF" },
  { number: undefined, text: "NaN" },
  { number: undefined, text: "abc" },
  { number: undefined, text: "4.5abc" },
  { number: 7, text: "\t7\n" },
  { number: 0, text: "   " },
  { number: undefined, text: "٣" },
  { number: undefined, text: "１２" },
  { number: undefined, text: "1/2" },
]);
