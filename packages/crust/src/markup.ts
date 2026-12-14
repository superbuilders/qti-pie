/**
 * The markup the writer and the canonical form give alike: an attribute value with its recorded
 * entity references, a comment and a processing instruction.
 *
 * Canonical XML 1.0 section 2.2 escapes an attribute value's `&`, `<`, `"`, TAB, LF and CR, the
 * set the writer escapes too, so a re-read keeps the value; the canonical form writes every other
 * character as itself, the writer each one above its encoder's threshold as a reference.
 *
 * @see {@link https://www.w3.org/TR/2001/REC-xml-c14n-20010315#ProcessingModel | Canonical XML 1.0, section 2.2}
 */
import { regex } from "arkregex";
import { isXmlCharacter } from "#crust/charset.ts";
import type { Attribute, Misc } from "#crust/tree.ts";

/**
 * What a render has seen of the rules of XML 1.0 that no text can write (`refusalIn` of
 * `#crust/charset.ts`): whether anything it was handed breaks one, a character outside `Char`
 * (section 2.2) in text it escaped, or a comment or instruction its production rules out.
 */
export interface Watch {
  broken: boolean;
}

/**
 * Write the numeric character reference to a code point, in upper-case hexadecimal.
 *
 * @param codePoint - The code point.
 * @returns The reference, `&#x...;`.
 */
export const characterReference = (codePoint: number): string =>
  `&#x${codePoint.toString(16).toUpperCase()};`;

/**
 * The reference an attribute value always writes for each code unit it escapes: `&`, `<`, `"`,
 * TAB, LF and CR, the set Canonical XML 1.0 section 2.2 escapes.
 */
const attributeEscapes: ReadonlyMap<number, string> = new Map([
  [0x09, "&#x9;"],
  [0x0a, "&#xA;"],
  [0x0d, "&#xD;"],
  [0x22, "&quot;"],
  [0x26, "&amp;"],
  [0x3c, "&lt;"],
]);

/**
 * Tell whether a code unit is printable ASCII that no escaper of crust's ever rewrites, other than
 * the ones it names: U+0020 to U+007E lie inside `Char` and at or below every encoder's threshold
 * (the lowest, ASCII's, is U+007F), so a run of them is copied as it stands.
 *
 * @param unit - The code unit.
 * @returns True for U+0020 to U+007E.
 */
export const isPrintableAscii = (unit: number): boolean => unit >= 0x20 && unit < 0x7f;

/**
 * The first character an attribute value's escaper must look at: `"`, `&`, `<`, a C0 control (TAB,
 * LF and CR among them) or any code point from U+007F on, a lone surrogate included. Every other
 * character is printable ASCII, inside `Char`, at or below every encoder's threshold, and written
 * as itself, so a value's text up to the first match is copied unread.
 */
const ATTRIBUTE_ATTENTION = regex.as(String.raw`["&<\u{0}-\u{1f}\u{7f}-\u{10ffff}]`, "u");

/**
 * Escape `value` as attribute text: each code point above `threshold` as a character reference,
 * else `&`, `<`, `"`, TAB, LF and CR as references, and every other character as itself; a
 * character outside `Char` sets {@link Watch.broken}.
 *
 * One native search finds the first character that needs a look ({@link ATTRIBUTE_ATTENTION}),
 * so a value with none is returned as it stands; from there one pass over the code units skips
 * printable ASCII other than the escaped three, and copies each run between replacements as one
 * slice. A code point is read with `codePointAt`, so a surrogate pair is
 * one code point and a lone surrogate its own unit, as a string's iterator reads them.
 *
 * @param watch - What the render has seen.
 * @param value - The text.
 * @param threshold - The highest code point written as itself.
 * @returns The escaped text.
 */
const escapeAttribute = (watch: Watch, value: string, threshold: number): string => {
  const first = value.search(ATTRIBUTE_ATTENTION);
  if (first === -1) {
    return value;
  }

  let escaped = "";
  let start = 0;
  let index = first;
  while (index < value.length) {
    const unit = value.charCodeAt(index);
    if (isPrintableAscii(unit) && unit !== 0x22 && unit !== 0x26 && unit !== 0x3c) {
      index += 1;
      continue;
    }

    const point = value.codePointAt(index) ?? unit;
    const width = point > 0xff_ff ? 2 : 1;
    if (!isXmlCharacter(point)) {
      watch.broken = true;
    }

    const replacement = point > threshold ? characterReference(point) : attributeEscapes.get(unit);
    if (replacement !== undefined) {
      escaped += value.slice(start, index) + replacement;
      start = index + width;
    }

    index += width;
  }

  return start === 0 ? value : escaped + value.slice(start);
};

/**
 * Tell whether a value holds a character outside `Char`, a lone surrogate among them.
 *
 * @param value - The text.
 * @returns True when one such character is there.
 */
const holdsNonCharacter = (value: string): boolean => {
  let index = 0;
  while (index < value.length) {
    const point = value.codePointAt(index) ?? 0;
    if (!isXmlCharacter(point)) {
      return true;
    }

    index += point > 0xff_ff ? 2 : 1;
  }

  return false;
};

/**
 * Write an attribute value: each recorded entity reference as `&name;`, and the text between them
 * escaped ({@link escapeAttribute}); a character of the stored value outside `Char`, its
 * references' text included, sets {@link Watch.broken}, as `refusalIn` of `#crust/charset.ts`
 * reads the value whole. Where the value holds references, the stored value alone decides it: a
 * slice between references may cut a surrogate pair the value holds whole.
 *
 * @param watch - What the render has seen.
 * @param attribute - The attribute, its value holding each reference in its lexical form at its
 *   recorded offset.
 * @param threshold - The highest code point written as itself: a `Threshold` of
 *   `#crust/charset.ts`, or `Number.POSITIVE_INFINITY` for every one; never below U+007E, since a
 *   run of printable ASCII is copied unread.
 * @returns The value's markup, without its quotes.
 */
export const watchedAttributeValue = (
  watch: Watch,
  attribute: Attribute,
  threshold: number,
): string => {
  const { references, value } = attribute;
  if (references.length === 0) {
    return escapeAttribute(watch, value, threshold);
  }

  const broken = watch.broken || holdsNonCharacter(value);
  let rendered = "";
  let position = 0;
  for (const reference of references) {
    rendered += escapeAttribute(watch, value.slice(position, reference.offset), threshold);
    rendered += `&${reference.name};`;
    position = reference.offset + reference.name.length + 2;
  }

  rendered += escapeAttribute(watch, value.slice(position), threshold);
  watch.broken = broken;

  return rendered;
};

/**
 * Write an attribute value: each recorded entity reference as `&name;`, and the text between them
 * escaped.
 *
 * @param attribute - The attribute, its value holding each reference in its lexical form at its
 *   recorded offset.
 * @param threshold - The highest code point written as itself: a `Threshold` of
 *   `#crust/charset.ts`, or `Number.POSITIVE_INFINITY` for every one; never below U+007E, since a
 *   run of printable ASCII is copied unread.
 * @returns The value's markup, without its quotes.
 */
export const attributeValue = (attribute: Attribute, threshold: number): string =>
  watchedAttributeValue({ broken: false }, attribute, threshold);

/**
 * Write a comment or a processing instruction, an instruction's data led by one space only when it
 * has any.
 *
 * @param misc - The comment or instruction.
 * @returns Its markup.
 */
export const miscMarkup = (misc: Misc): string =>
  misc.kind === "comment"
    ? `<!--${misc.text}-->`
    : `<?${misc.target}${misc.data === "" ? "" : ` ${misc.data}`}?>`;
