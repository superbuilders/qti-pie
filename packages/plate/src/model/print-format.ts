/**
 * A `qti-printed-variable`'s `format`, read once, as the model builds the item, into how it lays
 * out a numeric value ({@link layoutOf}): the text around its first conversion specifier and that
 * specifier's flags, width, precision and letter (the information model's section 2.3.4 and its
 * `PrintedVariable`, section 7.30). The printer, `formatPrinted` in `#plate/redact/format.ts`,
 * takes the layout and reads no format string.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Derived_PrintedVariable
 */
import { regex } from "arkregex";
import { Option } from "effect";

/**
 * The conversion letters a value is printed under (section 2.3.4). C's `d`, which reading
 * `format-d-conversion` admits, is read as `i` ({@link codeOf}); C's `u` is not admitted.
 */
const codes = ["E", "e", "f", "G", "g", "r", "R", "i", "o", "X", "x"] as const;

/**
 * A conversion letter `format` admits.
 */
export type Code = (typeof codes)[number];

/**
 * Report whether a letter is a conversion letter `format` admits.
 *
 * @param letter One letter.
 * @returns Whether it is one of {@link codes}.
 */
const isCode = (letter: string): letter is Code => codes.some((code) => code === letter);

/**
 * Read a specifier's conversion letter as the letter it prints under: `d` as `i`, which C's
 * `printf` treats alike, so `%d` prints as `%i` would, `base` included (reading
 * `format-d-conversion`); each of {@link codes} as itself.
 *
 * @param letter The letter {@link conversionPattern} matched.
 * @returns The letter, or none for one that is no conversion letter.
 */
const codeOf = (letter: string): Option.Option<Code> => {
  if (letter === "d") {
    return Option.some("i");
  }

  return isCode(letter) ? Option.some(letter) : Option.none();
};

/**
 * One conversion specifier as written: its flags from `# 0 - space +`, its minimum field width (0
 * when none is written), its precision (none when no `.` is written; `.` alone is 0, as in C) and
 * its conversion letter. Its width and precision are each at most {@link fieldBound}.
 */
export interface Conversion {
  readonly code: Code;
  readonly flags: string;
  readonly precision: Option.Option<number>;
  readonly width: number;
}

/**
 * How a `format` lays out a numeric value: its printed text when it holds no conversion; the text
 * printed before the first conversion, that conversion and the text printed after it; or
 * `oversized` when that conversion's width or precision passes {@link fieldBound}, so a numeric
 * value under it is not printed. Printed text writes each `%%` as `%` and each later conversion as
 * written.
 */
export type Layout =
  | { readonly kind: "literal"; readonly text: string }
  | {
      readonly after: string;
      readonly before: string;
      readonly conversion: Conversion;
      readonly kind: "conversion";
    }
  | { readonly kind: "oversized" };

/**
 * The largest field width or precision a conversion may ask for, 1,000,000 characters (UTF-16
 * code units, as a string's length counts them). A format whose first conversion asks for more is
 * `oversized`: a numeric value under it is not printed, the format's literal text included, and
 * `<Item>` refuses the item with `OutputTooLarge` naming the bound and the printed variable.
 * `%1000000000i` would ask for a string longer than an engine holds (V8's longest is 2^29 − 24
 * characters), and the engine must not throw. The printer bounds the text a container's members
 * make together by the same number (`textBound` in `#plate/redact/format.ts`).
 */
export const fieldBound = 1_000_000;

/**
 * The escape `%%` and the conversion specifiers of a `format`, read left to right as C reads a
 * format string, the escape first, so the `%i` inside `%%i` is no conversion: a specifier as QTI
 * 2.3.4 writes one, `%`, flags, a width, a precision of `.` and zero or more digits, and one
 * conversion letter, or C's `d`. A `%` that starts neither is text.
 */
const conversionPattern = regex(
  "%%|%(?<flags>[#0 +-]*)(?<width>[0-9]*)(?:\\.(?<precision>[0-9]*))?(?<code>[EefGgrRidoXx])",
  "gu",
);

/**
 * Read how a `format` lays out a value, left to right: the value fills its first conversion, the
 * text around that conversion prints as written but for each `%%`, which prints `%`, and so does
 * any later conversion, so `%i of %i` of 3 prints `3 of %i` and `Score: %i%%` prints `Score: 3%`
 * (readings `printed-variable-format` and `format-conversion-count`). A format with no conversion
 * prints its text, so `100%%` prints `100%` and `%%i` prints `%i`. A first conversion whose width
 * or precision passes {@link fieldBound} makes the format `oversized`, its digits read exactly
 * however many they are.
 *
 * @param format The `format` attribute, as XSD reads an `xs:normalizedString`.
 * @returns The layout.
 */
export const layoutOf = (format: string): Layout => {
  const bound = BigInt(fieldBound);
  let text = "";
  let cursor = 0;
  let first: { readonly before: string; readonly conversion: Conversion } | undefined;
  for (const match of format.matchAll(conversionPattern)) {
    text += format.slice(cursor, match.index);
    cursor = match.index + match[0].length;
    const groups = match.groups ?? {};
    const code = codeOf(groups["code"] ?? "");
    if (match[0] === "%%") {
      text += "%";
    } else if (first !== undefined || Option.isNone(code)) {
      text += match[0];
    } else {
      const width = BigInt(`0${groups["width"] ?? ""}`);
      const precision = Option.map(Option.fromNullishOr(groups["precision"]), (digits) =>
        BigInt(`0${digits}`),
      );

      if (width > bound || Option.exists(precision, (digits) => digits > bound)) {
        return { kind: "oversized" };
      }

      first = {
        before: text,
        conversion: {
          code: code.value,
          flags: groups["flags"] ?? "",
          precision: Option.map(precision, Number),
          width: Number(width),
        },
      };
      text = "";
    }
  }

  text += format.slice(cursor);

  return first === undefined
    ? { kind: "literal", text }
    : { after: text, before: first.before, conversion: first.conversion, kind: "conversion" };
};
