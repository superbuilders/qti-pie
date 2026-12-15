import type { MatchFlags } from "#crust/regex/parse.ts";
import { defined } from "@bjornpagen/testing/assert";
import { regex } from "arkregex";
import { Array as Arr, Number as Num, Option, String as Str } from "effect";

/**
 * The source with each identity escape of an ASCII punctuation character, which the engine's
 * grammar reads as ARE does, that character itself (`\\-`), spelled as the hex escape ECMAScript's
 * Unicode mode reads as the same character (`\\x2D`), so the two grammars agree on every other
 * construct: each escape read whole, a letter's or a digit's left as written.
 */
const identityEscapesAsHex = (source: string): string => {
  const units = Array.from(source);
  let out = "";
  for (let i = 0; i < units.length; i += 1) {
    const unit = units[i] ?? "";
    const next = units[i + 1];
    if (unit !== "\\" || next === undefined) {
      out += unit;
      continue;
    }
    const c = Option.getOrElse(Str.codePointAt(0)(next), () => 0);
    const punctuation =
      Num.between(c, { maximum: 0x7e, minimum: 0x21 }) &&
      !Num.between(c, { maximum: 0x39, minimum: 0x30 }) &&
      !Num.between(c | 0x20, { maximum: 0x7a, minimum: 0x61 });
    out += punctuation ? `\\x${Str.padStart(2, "0")(c.toString(16))}` : `${unit}${next}`;
    i += 1;
  }
  return out;
};

/**
 * ECMAScript's own reading of the engine's patterns, the development oracle every regex property
 * holds the engine's automata to: the engine's grammar is ECMA-262's under its flags, so a
 * pattern's membership is RegExp's `test`, which shares no code with the engine's parser, NFA, DFA
 * or matcher. It appears only under test/, never beside the engine.
 */

/**
 * A class's body from `from`, just past its opening, to its closing `]`, each escape kept whole,
 * and where the `]` is.
 */
const classBody = (
  chars: ReadonlyArray<string>,
  from: number,
): { readonly body: string; readonly close: number } => {
  let body = "";
  let j = from;
  while (j < chars.length && chars[j] !== "]") {
    body += chars[j] === "\\" ? `\\${chars[j + 1] ?? ""}` : chars[j];
    j += chars[j] === "\\" ? 2 : 1;
  }
  return { body, close: j };
};

/**
 * V8 (14.6, Node 26) computes the complement of a class holding U+10FFFE without U+10FFFF, so
 * `/[^\u{10FFFE}]/u` refuses "\u{10FFFF}", against ECMA-262 (CharacterComplement is every code
 * point outside the set). The oracle therefore spells each negated class `[^X]` as
 * `(?:(?![X])[\0-\u{10FFFF}])`: a negative lookahead over the positive class, then any code point,
 * which is the specification's meaning with no complement computed by the engine.
 */
const withoutComplements = (source: string): string => {
  const chars = Arr.fromIterable(source);
  let out = "";
  let i = 0;
  while (i < chars.length) {
    const ch = defined(chars[i], "a character");
    if (ch === "\\") {
      out += ch + (chars[i + 1] ?? "");
      i += 2;
    } else if (ch === "[" && chars[i + 1] === "^") {
      const { body, close } = classBody(chars, i + 2);
      /**
       * A body that starts with ^ would negate the positive class again; escaped, it is the
       * literal.
       */
      const positive = Str.startsWith("^")(body) ? `\\${body}` : body;
      out += `(?:(?![${positive}])[\\0-\\u{10FFFF}])`;
      i = close + 1;
    } else if (ch === "[") {
      /**
       * A positive class is copied whole, so a `[^` inside it is not taken for a negated class.
       */
      const { body, close } = classBody(chars, i + 1);
      out += `[${body}]`;
      i = close + 1;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
};

/**
 * The development oracle: ECMAScript's own membership test of a pattern, compiled once, on the
 * source with its negated classes spelled without an engine complement. The search is spelled as an
 * anchored match after a lazy prefix, which accepts exactly the strings an unanchored `test` does:
 * V8 in Node 26.11 misses an unanchored match of a class that reaches the supplementary planes
 * followed by `$` under the u flag (`/[\s\S]$/u.test("\u{1F600}")` is false), which a rotating seed
 * of the membership suite found as /[^]$/u refusing U+10FFFF. The flags hold neither g nor y, so a
 * test reads no lastIndex and the one RegExp answers every value alike.
 */
export const jsMatcher = (source: string, flags: MatchFlags): ((value: string) => boolean) => {
  const compiled = regex.as(
    `^[\\s\\S]*?(?:${withoutComplements(identityEscapesAsHex(source))})`,
    flags,
  );
  return (value) => compiled.test(value);
};

/**
 * A code point's hexadecimal digits, uppercase, as the printer writes them.
 */
const hex = (c: number): string => Str.toUpperCase(c.toString(16));

/**
 * Whether a code unit is an ASCII digit or letter.
 */
const isAsciiAlnum = (c: number): boolean =>
  Num.between(c, { maximum: 0x39, minimum: 0x30 }) ||
  Num.between(c, { maximum: 0x5a, minimum: 0x41 }) ||
  Num.between(c, { maximum: 0x7a, minimum: 0x61 });

/**
 * The admitted source spelling (regex/parse.ts) of an ARE the printer (regex/print.ts toAre) wrote,
 * or undefined for any other string: the printer's inverse up to spelling, written here from the
 * printer's documented output, so the language an ARE recognizes can be analyzed again. Every
 * construct the printer emits is respelled into the admitted grammar, which reads it as the same
 * set of code points: `\A` and `\Z` are `^` and `$` (absolute without the `m` flag), and every
 * escaped character, a `\X` of printable ASCII or a fixed-width `\uXXXX` or `\UXXXXXXXX`, is the
 * `\u{H...}` escape of its code point, inside or outside a bracket expression. ASCII letters,
 * digits and space, and the printer's own syntax (`[`, `]`, `-`, `(?:`, `)`, `|` and the
 * quantifiers), pass through. Anything the printer never emits, such as a bare `.`, `^` or `$`, or
 * another escape, leaves the string unread.
 */
export const areSource = (are: string): string | undefined => {
  const syntax = new Set(["[", "]", "-", "(", "?", ":", ")", "|", "*", "+", "{", "}", ","]);
  /**
   * The printer's fixed-width uppercase hexadecimal digits at `at`.
   */
  const fixed = (at: number, width: number): number | undefined => {
    const digits = Str.slice(at, at + width)(are);
    if (digits.length !== width) {
      return undefined;
    }
    for (const d of digits) {
      if (!((d >= "0" && d <= "9") || (d >= "A" && d <= "F"))) {
        return undefined;
      }
    }
    return Number.parseInt(digits, 16);
  };
  let out = "";
  let i = 0;
  for (let at = Str.charCodeAt(are, i); Option.isSome(at); at = Str.charCodeAt(are, i)) {
    const code = at.value;
    const c = String.fromCharCode(code);
    if (c !== "\\") {
      if (!(isAsciiAlnum(code) || code === 0x20 || syntax.has(c))) {
        return undefined;
      }
      out += c;
      i++;
      continue;
    }
    /**
     * A trailing backslash escapes nothing.
     */
    const escaped = Str.charCodeAt(are, i + 1);
    if (Option.isNone(escaped)) {
      return undefined;
    }
    const next = String.fromCharCode(escaped.value);
    if (next === "A" || next === "Z") {
      out += next === "A" ? "^" : "$";
      i += 2;
      continue;
    }
    const width = next === "u" ? 4 : next === "U" ? 8 : 0;
    if (width > 0) {
      const cp = fixed(i + 2, width);
      if (cp === undefined) {
        return undefined;
      }
      out += `\\u{${hex(cp)}}`;
      i += 2 + width;
      continue;
    }
    if (isAsciiAlnum(escaped.value) || escaped.value <= 0x20 || escaped.value >= 0x7f) {
      return undefined;
    }
    out += `\\u{${hex(escaped.value)}}`;
    i += 2;
  }
  return out;
};
