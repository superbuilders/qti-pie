/**
 * UTF-8 as crust's chunker (`#crust/chunks.ts`) cuts a text by it: how many code units of a text
 * UTF-8 writes in a bound of bytes, whole code points alone (`unitsWithin`). A copy of grizzle v1's
 * `@bjornpagen/grizzle-text/utf8`'s `unitsWithin` and the width rule it counts by, which grizzle
 * Next's grizzle-text no longer exports, so crust owns it; a text's byte length and its bytes stay
 * grizzle-text's (`@bjornpagen/grizzle-text/utf8`). It runs wherever JavaScript does, a browser
 * included.
 */

import { isHighSurrogate, isLowSurrogate } from "@bjornpagen/grizzle-text/text";

/**
 * How many bytes UTF-8 writes one code point in: a code unit's sequence, or a surrogate pair's.
 */
type Width = 1 | 2 | 3 | 4;

/**
 * How many bytes the code point at code unit `at` of `text` takes, the one rule `utf8Length` counts
 * by and `writeUtf8` writes by: one below U+0080, two below U+0800, four for a surrogate pair,
 * which takes the unit after it too, and three for any other unit, a lone surrogate's among them,
 * the three bytes of the U+FFFD an encoder writes in its place.
 */
const widthAt = (text: string, at: number): Width => {
  const unit = text.charCodeAt(at);
  return unit < 0x80
    ? 1
    : unit < 0x800
      ? 2
      : isHighSurrogate(unit) && isLowSurrogate(text.charCodeAt(at + 1))
        ? 4
        : 3;
};

/**
 * How many code units a code point of `width` bytes takes: a surrogate pair's two, any other one.
 */
const unitsOf = (width: Width): 1 | 2 => (width === 4 ? 2 : 1);

/**
 * How many code units of a text, from its start, UTF-8 writes in at most `bytes` bytes, whole code
 * points alone (`widthAt`): the longest start of the text no longer than that, which parts no
 * surrogate pair.
 */
export const unitsWithin = (text: string, bytes: number): number => {
  let used = 0;
  let at = 0;
  while (at < text.length) {
    const width = widthAt(text, at);
    if (used + width > bytes) {
      return at;
    }
    used += width;
    at += unitsOf(width);
  }
  return at;
};
