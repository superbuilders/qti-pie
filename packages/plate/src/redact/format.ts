/**
 * The printed-value formatter: the text a `qti-printed-variable` writes for a value of the value
 * model ({@link formatPrinted}), through the layout of the attribute's `format` when it has one,
 * which the model read once (`layoutOf` in `#plate/model/print-format.ts`), and in a default form
 * when it does not, as reading `format-float-rounding` reads the information model's section 2.3.4
 * and its `PrintedVariable` (section 7.30).
 *
 * A conversion is C's (ISO 9899), on the double's exact value: a float reaches decimal digits as
 * the exact decimal it is ({@link exactDecimal}), and is rounded to the nearest, a tie to the even
 * digit ({@link rounded}), as C's correctly rounded conversions are, so `%.2f` of 2.675, whose
 * double lies below it, prints `2.67`. `power-form` rewrites every exponent a float prints in
 * ({@link powerFormed}). C's `d` prints as `i` does (reading `format-d-conversion`), a conversion
 * after the first prints as written and `%%` prints `%` (readings `printed-variable-format` and
 * `format-conversion-count` admit `%%` and any number of conversions). The points the information
 * model leaves open are reading `format-float-rounding`'s: the default form, `index` counted from
 * 1, a `base` outside 2 to 36, a negative under `o`, `x` or `X`, an infinity or NaN under an
 * integer conversion, and a float under one.
 *
 * Two size bounds hold: a value under an `oversized` layout, whose conversion passes `fieldBound`
 * (`#plate/model/print-format.ts`), or whose text would pass {@link textBound}, is not printed at
 * all, and {@link formatPrinted} says so, so its caller can fail rather than show a blank slot. A
 * caller may hold a text to a smaller bound, as `redactItem` holds each printed text to what
 * remains of its output budget, and the formatter stops building as soon as the text would pass
 * it. A duration prints as a float of its seconds, `format` applying: "Variables of base-type
 * duration are treated as floats, representing the duration in seconds" (section 7.30).
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Derived_PrintedVariable
 */
import { regex } from "arkregex";
import { Function, Option, Result } from "effect";
import { writeValue } from "@qti-pie/processing/lexical.ts";
import type { ValueSize } from "@qti-pie/processing";
import type { BaseType, Container, Single, Value, ValueType } from "@qti-pie/processing/value.ts";
import type { Writable } from "@qti-pie/processing/lexical.ts";
import { fieldBound } from "#plate/model/print-format.ts";
import type { Conversion, Layout } from "#plate/model/print-format.ts";
import { singleAt, writable } from "#plate/model/values.ts";

/**
 * The attributes of a `qti-printed-variable` that shape its text, each already resolved: a
 * variable named in `base` or `index` is the caller's to read before the call.
 *
 * - `format`: the layout of the conversion specifier and the text around it, as the model read it;
 *   none, the value prints in its default form.
 * - `base`: the radix of the `i` and `d` conversions; a base outside 2 to 36 writes base 10 (reading
 *   `format-float-rounding`).
 * - `index`: the member of an `ordered` value to print, counting from 1 (reading
 *   `format-float-rounding`); none or out of range, every member prints. The information model
 *   scopes it to `ordered`, so another cardinality ignores it.
 * - `powerForm`: when true, every exponent a float prints in, `e+n`, is written `x 10 to the power
 *   n`, with an ASCII `x` as the information model writes it, under a `format` or not (reading
 *   `format-float-rounding`).
 * - `delimiter`: the text between a container's printed members.
 *
 * A record's `mapping-indicator` has no place here: the formatter prints a {@link Value}, never a
 * record, since a record outcome or template variable is a declaration the value model holds no
 * value of (`Item.unheld`), so no printed variable reaches the formatter with one.
 */
export interface PrintOptions {
  readonly base: bigint;
  readonly delimiter: string;
  readonly format: Option.Option<Layout>;
  readonly index: Option.Option<bigint>;
  readonly powerForm: boolean;
}

/**
 * The options of a value printed as a `qti-printed-variable` that writes no attribute but its
 * `identifier` prints it: each attribute at its XSD default (`base` 10, `delimiter` `;`,
 * `power-form` false), no `format` and no `index`. A math variable's value and, with its `format`,
 * a parameter's are printed so (readings `param-variable-containers` and `math-variable`).
 */
export const plainPrinting: PrintOptions = {
  base: 10n,
  delimiter: ";",
  format: Option.none(),
  index: Option.none(),
  powerForm: false,
};

/**
 * The base types `format` applies to: QTI's numerical values, integers and floats, and a
 * duration, whose seconds print as a float's do (section 7.30).
 */
const formattedBaseTypes: ReadonlySet<BaseType> = new Set(["integer", "float", "duration"]);

/**
 * A value `format` applies to: an integer, a float or a duration.
 */
type Formatted = Extract<Single, { readonly base: "integer" | "float" | "duration" }>;

/**
 * Report whether `format` applies to a value.
 *
 * @param single The value.
 * @returns Whether its base type is one of {@link formattedBaseTypes}.
 */
const isFormatted = (single: Writable): single is Formatted => formattedBaseTypes.has(single.base);

/**
 * A converted number before it is fitted to its field width: whether it is negative, the radix
 * prefix `#` adds (`0x`, `0X`), its digits, and whether the `0` flag may pad it. C pads neither an
 * integer conversion with a precision nor an infinity or NaN with zeros.
 */
interface Field {
  readonly negative: boolean;
  readonly prefix: string;
  readonly body: string;
  readonly zeros: boolean;
}

/**
 * A decimal in scientific form, split at its exponent: the mantissa (`9.876540`) and the exponent
 * (`e+02`), so `g` can trim the mantissa's zeros before the exponent follows it.
 */
interface Scientific {
  readonly mantissa: string;
  readonly exponent: string;
}

/**
 * A non-negative decimal as significant digits and the place of the point: the value is
 * `0.digits × 10^point`. The digits hold no leading or trailing zero, and zero is `0` with point 1,
 * so `987.654` is `987654` at 3 and `0.0000987` is `987` at -4.
 */
interface Decimal {
  readonly digits: string;
  readonly point: number;
}

/**
 * The longest text the formatter writes for one value, 1,000,000 characters (UTF-16 code units, as
 * a string's length counts them), its members' texts and the delimiters between them together. A
 * value whose text would pass it is not printed: {@link formatPrinted} gives none, and `<Item>`
 * refuses the item with `OutputTooLarge` naming this bound and the printed variable rather than
 * show its slot blank. `fieldBound` (`#plate/model/print-format.ts`), the same number, holds each
 * member's conversion, but a container holds up to 1,000,000 members, so 600 members of 999,999
 * characters, or 1,000,000 members of 600, would join past an engine's longest string, and the
 * engine must not throw. A caller's smaller bound ({@link formatPrinted}'s `bound`) takes its
 * place; a larger one never does.
 */
export const textBound = fieldBound;

/**
 * The most characters an item's printed variables, `param-variable` parameters and `math-variable`
 * tokens print in all, and a test rubric's printed variables, 16,777,216 (16 MiB of ASCII),
 * counted as a string's `length` counts them (UTF-16 code units): `redactItem` stops printing once
 * their text would pass it, and `<Item>` then refuses the item with `OutputTooLarge`. It is plate's
 * one budget, which no host sets: the upload holds every item and test to it ("Printed text
 * bound", `printedTextRefusal`), so no item the upload admitted is refused by it. It is far below
 * 536,870,888, V8's longest string, the smallest of the engines' limits, so no engine is asked for
 * a string it cannot build.
 */
export const outputBudget = 16_777_216;

/**
 * Zero, as a {@link Decimal}.
 */
const zero: Decimal = { digits: "0", point: 1 };

/**
 * Write a small integer's decimal digits exactly, without `String` on a number.
 *
 * @param integer A safe integer.
 * @returns Its digits, `-` before a negative.
 */
const written = (integer: number): string => BigInt(integer).toString();

/**
 * Read the decimal a shortest decimal form names: `987.654`, `100`, `1e+21`, `1.5e-7`.
 *
 * @param text The unsigned digits, with an optional point and exponent.
 * @returns The decimal, trailing zeros removed.
 */
const decimalOf = (text: string): Decimal => {
  const [mantissa = "", exponent = "0"] = text.split("e");
  const [whole = "", fraction = ""] = mantissa.split(".");
  const all = `${whole}${fraction}`;
  const significant = all.replace(regex("^0+", "u"), "");
  const digits = significant.replace(regex("0+$", "u"), "");

  return digits === ""
    ? zero
    : {
        digits,
        point: whole.length + Number(exponent) - (all.length - significant.length),
      };
};

/**
 * Give a finite, non-negative double's exact value as a decimal. Every double is an integer over a
 * power of two, `m / 2^k`, which is `m · 5^k / 10^k`, so its decimal is finite: at most 767
 * significant digits, for the smallest subnormal. Doubling a double that is not an integer is
 * exact, so `k` is found by doubling until it is one, at most 1,074 times. `1e23` is
 * `99999999999999991611392` and `0.1` is `0.1000000000000000055511151231257827…`.
 *
 * @param x The double, finite and not negative.
 * @returns Its exact decimal.
 */
const exactDecimal = (x: number): Decimal => {
  let scaled = x;
  let bits = 0;
  while (!Number.isInteger(scaled)) {
    scaled *= 2;
    bits += 1;
  }

  const all = (BigInt(scaled) * 5n ** BigInt(bits)).toString();
  const digits = all.replace(regex("0+$", "u"), "");

  return digits === "" ? zero : { digits, point: all.length - bits };
};

/**
 * Round a decimal to a number of significant digits, to the nearest, a tie to the even digit, as
 * C's correctly rounded conversions round a double's exact value (reading `format-float-rounding`):
 * digits dropped above half a unit of the last kept raise it, a tie raises it only when it is odd,
 * and so `2.675`'s double rounds to `2.67` and 2.5 to `2`. The decimal holds no trailing zero, so a
 * tie is a dropped `5` alone.
 *
 * @param decimal The decimal.
 * @param keep How many leading digits stay. Below 0 the value rounds to zero; at 0 it rounds to
 *   zero or to one unit of the place above its first digit, a tie to zero.
 * @returns The rounded decimal; a carry past the first digit moves the point.
 */
const rounded = (decimal: Decimal, keep: number): Decimal => {
  if (keep >= decimal.digits.length) {
    return decimal;
  }

  if (keep < 0) {
    return zero;
  }

  const kept = decimal.digits.slice(0, keep);
  const dropped = decimal.digits.slice(keep);
  const odd = "13579".includes(kept.charAt(keep - 1) || "0");
  if (dropped < "5" || (dropped === "5" && !odd)) {
    const digits = kept.replace(regex("0+$", "u"), "");

    return digits === "" ? zero : { digits, point: decimal.point };
  }

  const raised = (BigInt(`0${kept}`) + 1n).toString();

  return {
    digits: raised.replace(regex("0+$", "u"), ""),
    point: decimal.point + raised.length - kept.length,
  };
};

/**
 * Write a decimal in fixed form with a number of fraction digits; the decimal is already rounded
 * to them.
 *
 * @param decimal The decimal.
 * @param precision The fraction digits to write.
 * @param point Whether to write the point when no fraction digit follows it (`#`).
 * @returns The digits, `987.654000` for `987654` at 3 with 6.
 */
const fixed = (decimal: Decimal, precision: number, point: boolean): string => {
  const { digits } = decimal;
  const whole =
    decimal.point <= 0 ? "0" : digits.slice(0, decimal.point).padEnd(decimal.point, "0");
  const fraction = `${"0".repeat(Math.max(0, Math.min(-decimal.point, precision)))}${digits.slice(
    Math.max(decimal.point, 0),
    Math.max(decimal.point + precision, 0),
  )}`.padEnd(precision, "0");

  return precision > 0 || point ? `${whole}.${fraction}` : whole;
};

/**
 * Report whether a conversion writes its letters in upper case: `E`, `G`, `R` and `X`.
 *
 * @param conversion The conversion.
 * @returns Whether its letter is upper case.
 */
const isUpper = (conversion: Conversion): boolean =>
  conversion.code === "E" ||
  conversion.code === "G" ||
  conversion.code === "R" ||
  conversion.code === "X";

/**
 * Write a decimal in scientific form, split at the exponent; the decimal is already rounded to one
 * digit more than the precision.
 *
 * @param decimal The decimal.
 * @param precision The digits to write after the point.
 * @param point Whether to write the point when no digit follows it (`#`).
 * @param upper Whether the exponent letter is `E`.
 * @returns The mantissa and the exponent, which has at least two digits.
 */
const scientific = (
  decimal: Decimal,
  precision: number,
  point: boolean,
  upper: boolean,
): Scientific => {
  const power = decimal.point - 1;
  const rest = decimal.digits.slice(1, 1 + precision).padEnd(precision, "0");

  return {
    exponent: `${upper ? "E" : "e"}${power < 0 ? "-" : "+"}${written(Math.abs(power)).padStart(2, "0")}`,
    mantissa:
      precision > 0 || point ? `${decimal.digits.charAt(0)}.${rest}` : decimal.digits.charAt(0),
  };
};

/**
 * Remove the trailing zeros of a fraction, and the point when no digit is left after it, as `g`
 * does without `#`.
 *
 * @param mantissa Digits with or without a point.
 * @returns `987` for `987.000`, `0.1` for `0.10`; digits with no point unchanged.
 */
const trimmed = (mantissa: string): string =>
  mantissa.includes(".") ? mantissa.replace(regex("\\.?0+$", "u"), "") : mantissa;

/**
 * Write a decimal under `g`, `G`, `r` or `R`: rounded to the precision in significant digits (6
 * when none is written, 1 for 0), then in fixed or scientific form, trailing zeros removed unless
 * `#` is set.
 *
 * `g` uses scientific form when the exponent X is below -4 or not below the precision P, as C does.
 * `r` uses it "only if the requested number of significant figures is less than the number of
 * digits to the left of the decimal point" (section 2.3.4), that is when P is at most X.
 *
 * @param decimal The decimal.
 * @param conversion The conversion, one of `g G r R`.
 * @returns The digits.
 */
const general = (decimal: Decimal, conversion: Conversion): string => {
  const asked = Option.getOrElse(conversion.precision, () => 6);
  const precision = asked === 0 ? 1 : asked;
  const value = rounded(decimal, precision);
  const power = value.point - 1;
  const alternate = conversion.flags.includes("#");
  const isScientific =
    conversion.code === "g" || conversion.code === "G"
      ? power < -4 || power >= precision
      : precision <= power;

  if (!isScientific) {
    const digits = fixed(value, precision - power - 1, alternate);

    return alternate ? digits : trimmed(digits);
  }

  const { exponent, mantissa } = scientific(value, precision - 1, alternate, isUpper(conversion));

  return `${alternate ? mantissa : trimmed(mantissa)}${exponent}`;
};

/**
 * A float's exponent at the end of its text, as `String` and the `e`, `g` and `r` conversions write
 * it: `e` or `E`, its sign and its digits.
 */
const exponentPattern = regex("[eE](?<sign>[+-])(?<power>[0-9]+)$", "u");

/**
 * Write a float's text with its exponent as a power of 10, as `power-form` asks: "the form "e+n" is
 * changed to "x 10 to the power n"" (section 7.30.10, reading `format-float-rounding`), the power
 * an integer with no `+` and no leading zero, so `1.5e+21` is `1.5 x 10 to the power 21`,
 * `1.234500e+04` is `1.234500 x 10 to the power 4` and `9.9E-05` is `9.9 x 10 to the power -5`. A
 * text with no exponent is as it was.
 *
 * @param text The float's text.
 * @returns The text, its exponent rewritten.
 */
const powerFormed = (text: string): string => {
  const exponent = exponentPattern.exec(text);
  if (exponent === null) {
    return text;
  }

  const { power, sign } = exponent.groups;

  return `${text.slice(0, exponent.index)} x 10 to the power ${sign === "-" ? "-" : ""}${BigInt(power).toString()}`;
};

/**
 * Convert a decimal under a floating conversion, `e E f g G r R`.
 *
 * @param negative Whether the value is negative; a float's sign bit, so `-0` and a negative that
 *   rounds to zero keep their `-`, as C writes them.
 * @param decimal The value's magnitude.
 * @param conversion The conversion.
 * @param powerForm Whether an exponent the conversion writes is written as a power of 10
 *   ({@link powerFormed}).
 * @returns The field.
 */
const floatingField = (
  negative: boolean,
  decimal: Decimal,
  conversion: Conversion,
  powerForm: boolean,
): Field => {
  const precision = Option.getOrElse(conversion.precision, () => 6);
  const alternate = conversion.flags.includes("#");
  let body: string;

  if (conversion.code === "f") {
    body = fixed(rounded(decimal, decimal.point + precision), precision, alternate);
  } else if (conversion.code === "e" || conversion.code === "E") {
    const { exponent, mantissa } = scientific(
      rounded(decimal, precision + 1),
      precision,
      alternate,
      isUpper(conversion),
    );
    body = `${mantissa}${exponent}`;
  } else {
    body = general(decimal, conversion);
  }

  return { body: powerForm ? powerFormed(body) : body, negative, prefix: "", zeros: true };
};

/**
 * Choose the radix of an integer conversion: 8 for `o`, 16 for `x` and `X`, and for `i`, which `d`
 * is read as, the base given, or 10 when it is outside 2 to 36, which have no digits to write it in
 * (reading `format-float-rounding`).
 *
 * @param conversion The conversion, one of `i o x X`.
 * @param base The resolved `base`.
 * @returns The radix.
 */
const radixOf = (conversion: Conversion, base: bigint): number => {
  if (conversion.code === "o") {
    return 8;
  }

  if (conversion.code !== "i") {
    return 16;
  }

  return base >= 2n && base <= 36n ? Number(base) : 10;
};

/**
 * Convert an integer under an integer conversion, `i o x X`: `i` in the base given, `o` in octal,
 * `x` and `X` in hexadecimal. A negative writes `-` and its magnitude's digits; under `o`, `x` and
 * `X`, which C reads as unsigned, that is reading `format-float-rounding`'s, since an unbounded
 * integer has no two's complement to write.
 *
 * The precision is the least number of digits, so `%.0i` of 0 writes none; `#` makes octal start
 * with `0` and puts `0x` or `0X` before a hexadecimal other than 0.
 *
 * @param integer The integer.
 * @param conversion The conversion.
 * @param base The radix of `i`, 10 outside 2 to 36.
 * @returns The field.
 */
const integerField = (integer: bigint, conversion: Conversion, base: bigint): Field => {
  const magnitude = integer < 0n ? -integer : integer;
  const radix = radixOf(conversion, base);
  const digits = Option.match(conversion.precision, {
    onNone: () => magnitude.toString(radix),
    onSome: (precision) =>
      precision === 0 && magnitude === 0n ? "" : magnitude.toString(radix).padStart(precision, "0"),
  });
  const alternate = conversion.flags.includes("#");
  const body = isUpper(conversion) ? digits.toUpperCase() : digits;

  return {
    body: alternate && conversion.code === "o" && !body.startsWith("0") ? `0${body}` : body,
    negative: integer < 0n,
    prefix:
      alternate && magnitude !== 0n && (conversion.code === "x" || conversion.code === "X")
        ? `0${conversion.code}`
        : "",
    zeros: Option.isNone(conversion.precision),
  };
};

/**
 * Convert an infinity or NaN, under any conversion, as C writes them under a floating one: `inf`
 * and `nan`, in upper case for `E G R X`, never padded with zeros. Under `i o x X`, where C gives
 * no value, it prints `inf`, `-inf` or `nan` the same way, upper case under `X` (reading
 * `format-float-rounding`).
 *
 * @param x The infinity or NaN.
 * @param conversion The conversion.
 * @returns The field.
 */
const nonFiniteField = (x: number, conversion: Conversion): Field => {
  const name = Number.isNaN(x) ? "nan" : "inf";

  return {
    body: isUpper(conversion) ? name.toUpperCase() : name,
    negative: x < 0,
    prefix: "",
    zeros: false,
  };
};

/**
 * Take the integer part of a finite float's exact value, truncated toward zero with its sign kept,
 * as C converts a `double` to an integer type: `1e23` is `99999999999999991611392`, its double's
 * value, and `-2.7` is `-2`.
 *
 * @param x A finite float.
 * @returns Its integer part.
 */
const truncated = (x: number): bigint => {
  const whole = BigInt(fixed(exactDecimal(Math.abs(x)), 0, false));

  return x < 0 ? -whole : whole;
};

/**
 * Convert a number under a conversion. An integer under a floating conversion writes its exact
 * decimal; a float under an integer conversion is truncated toward zero first, as C converts a
 * double to an integer type ({@link truncated}, reading `format-float-rounding`), so `%i` and
 * `%.0f` of `1e23` print the same digits. QTI says floats "should only" take the floating
 * conversions, and states neither case. A duration converts as a float of its seconds.
 *
 * @param single The integer, float or duration.
 * @param conversion The conversion.
 * @param base The radix of `i`.
 * @param powerForm Whether a floating conversion's exponent is written as a power of 10.
 * @returns The field.
 */
const fieldOf = (
  single: Formatted,
  conversion: Conversion,
  base: bigint,
  powerForm: boolean,
): Field => {
  const isInteger = "ioXx".includes(conversion.code);

  if (single.base === "integer") {
    const magnitude = single.value < 0n ? -single.value : single.value;

    return isInteger
      ? integerField(single.value, conversion, base)
      : floatingField(single.value < 0n, decimalOf(magnitude.toString()), conversion, powerForm);
  }

  const x = single.value;
  if (!Number.isFinite(x)) {
    return nonFiniteField(x, conversion);
  }

  return isInteger
    ? integerField(truncated(x), conversion, base)
    : floatingField(x < 0 || Object.is(x, -0), exactDecimal(Math.abs(x)), conversion, powerForm);
};

/**
 * Choose the sign a field writes: `-` for a negative; otherwise `+` under the `+` flag or a space
 * under the space flag, which `o x X` ignore, else none.
 *
 * @param negative Whether the number is negative.
 * @param conversion The conversion.
 * @returns The sign.
 */
const signOf = (negative: boolean, conversion: Conversion): string => {
  if (negative) {
    return "-";
  }

  if ("oXx".includes(conversion.code)) {
    return "";
  }

  if (conversion.flags.includes("+")) {
    return "+";
  }

  return conversion.flags.includes(" ") ? " " : "";
};

/**
 * Fit a field to its conversion's flags and width: its sign ({@link signOf}), then spaces before
 * it, spaces after it under `-`, or zeros between the sign and prefix and the digits under `0`.
 *
 * @param field The converted number.
 * @param conversion The conversion.
 * @returns The text.
 */
const fitted = (field: Field, conversion: Conversion): string => {
  const { flags } = conversion;
  const sign = signOf(field.negative, conversion);
  const text = `${sign}${field.prefix}${field.body}`;
  const room = conversion.width - text.length;

  if (room <= 0) {
    return text;
  }

  if (flags.includes("-")) {
    return `${text}${" ".repeat(room)}`;
  }

  return flags.includes("0") && field.zeros
    ? `${sign}${field.prefix}${"0".repeat(room)}${field.body}`
    : `${" ".repeat(room)}${text}`;
};

/**
 * Write a value in its default form, with no `format` (reading `format-float-rounding`): an integer
 * as its decimal digits; a float, and a duration's seconds, as reading `pattern-mask-numeric`
 * writes a float, its shortest decimal (`1.5`, `1e+21`), with `-0`, `INF`, `-INF` and `NaN` by
 * name; every other base type as the value model writes it.
 *
 * @param single The value.
 * @param powerForm Whether a float's or a duration's exponent `e+n` is written `x 10 to the power
 *   n`, as the information model words `power-form`.
 * @returns The text.
 */
const defaultForm = (single: Writable, powerForm: boolean): string => {
  if (single.base !== "float" && single.base !== "duration") {
    return writeValue(single);
  }

  const x = single.value;
  if (Number.isNaN(x)) {
    return "NaN";
  }

  if (!Number.isFinite(x)) {
    return x < 0 ? "-INF" : "INF";
  }

  if (Object.is(x, -0)) {
    return "-0";
  }

  const text = String(x);

  return powerForm ? powerFormed(text) : text;
};

/**
 * Build the printer of one member of a value: the default form for a value that is not an
 * integer, a float or a duration, or with no `format`; the `format`'s layout for one of those.
 * QTI applies `format` to "numerical values" only; a duration takes it as a float of its seconds
 * (section 7.30).
 *
 * @param baseType The value's base type.
 * @param options The printed variable's options.
 * @returns The printer, or none when the format's conversion is oversized, so the value is not
 *   printed.
 */
const printerOf = (
  baseType: BaseType,
  options: PrintOptions,
): Option.Option<(single: Writable) => string> => {
  const { base, powerForm } = options;
  const plain = (single: Writable): string => defaultForm(single, powerForm);
  if (!formattedBaseTypes.has(baseType)) {
    return Option.some(plain);
  }

  return Option.match(options.format, {
    onNone: () => Option.some(plain),
    onSome: (layout) => {
      switch (layout.kind) {
        case "oversized": {
          return Option.none();
        }
        case "literal": {
          return Option.some(() => layout.text);
        }
        case "conversion": {
          return Option.some((single: Writable) =>
            isFormatted(single)
              ? `${layout.before}${fitted(fieldOf(single, layout.conversion, base, powerForm), layout.conversion)}${layout.after}`
              : plain(single),
          );
        }
      }
    },
  });
};

/**
 * The members of a value a printer reads, one at a time by place from 0: the member there, or none
 * past the last. A printer reads a member only to print it, so it reads no member past the bound
 * it stops at. A file has no lexical form, so a file's members are none: a printed file prints
 * nothing.
 */
type Members = (at: number) => Writable | undefined;

/**
 * The member of a container at a place as text can write it: none past the last, and none for a
 * file, which has no lexical form.
 *
 * @param value The container.
 * @param at The place, from 0.
 * @returns The member, or `undefined`.
 */
const writableAt = (value: Container, at: number): Writable | undefined => {
  const member = singleAt(value, at);

  return member === undefined ? undefined : writable(member)[0];
};

/**
 * Pick the members of a value to print: an `ordered` value's `index`-th member, counting from 1,
 * when `index` names one; otherwise every member (reading `format-float-rounding`).
 *
 * @param value The value.
 * @param index The resolved `index`, none when absent.
 * @returns The members, none for NULL.
 */
const shownOf = (value: Value, index: Option.Option<bigint>): Members => {
  switch (value.kind) {
    case "null":
    case "record": {
      return Function.constUndefined;
    }
    case "single": {
      const [only] = writable(value);

      return (at) => (at === 0 ? only : undefined);
    }
    case "multiple":
    case "ordered": {
      return Option.match(
        index.pipe(
          Option.filter((at) => value.kind === "ordered" && at >= 1n),
          Option.flatMap((at) => Option.fromUndefinedOr(writableAt(value, Number(at - 1n)))),
        ),
        {
          onNone: (): Members => (at) => writableAt(value, at),
          onSome:
            (member): Members =>
            (at) =>
              at === 0 ? member : undefined,
        },
      );
    }
  }
};

/**
 * Join members' texts by a delimiter, printing each member only while the text so far stays within
 * a bound, so no text past it is ever built, and no member past the one that would pass it is read:
 * the member that would pass it is the last printed.
 *
 * @param members The members to print, in order.
 * @param print The printer of one member.
 * @param delimiter The text between two members.
 * @param bound The most characters the joined text may hold: the caller's, or {@link textBound}.
 * @param limit Which bound `bound` is.
 * @returns The joined text, or the bound it would pass, as soon as it would pass it.
 */
const joinedWithin = (
  members: Members,
  print: (single: Writable) => string,
  delimiter: string,
  bound: number,
  limit: Unformatted,
): Result.Result<string, Unformatted> => {
  const texts: string[] = [];
  let length = 0;
  let at = 0;
  let member = members(at);
  while (member !== undefined) {
    const text = print(member);
    length += (texts.length === 0 ? 0 : delimiter.length) + text.length;
    if (length > bound) {
      return Result.fail(limit);
    }

    texts.push(text);
    at += 1;
    member = members(at);
  }

  return Result.succeed(texts.join(delimiter));
};

/**
 * Why {@link formatPrinted} printed no text: `text`, a conversion wider than {@link textBound}
 * (an `oversized` layout) or a whole text longer than it, the most one text may hold; or `bound`,
 * a text longer than the caller's smaller bound, such as what remains of `redact`'s output budget.
 */
export type Unformatted = "bound" | "text";

/**
 * Write the text a `qti-printed-variable` shows for a value: each member printed, through `format`
 * when the value is an integer, a float or a duration and a format is given, and joined by
 * `delimiter`. NULL prints nothing, whatever the format. It never throws and never builds a text
 * past an engine's longest string: a value under an `oversized` layout, whose conversion is wider
 * than 1,000,000 characters, or whose whole text would pass {@link textBound}, 1,000,000
 * characters, is not printed, and it fails with `text`, so the caller can tell that from NULL's
 * empty text and fail rather than show a blank slot (`<Item>` throws `OutputTooLarge`, naming the
 * bound and the printed variable).
 *
 * A caller that holds the text to fewer characters passes `bound`: the text is then held to the
 * smaller of `bound` and {@link textBound}, the members are printed one by one only while the text
 * so far stays within it, and it fails as soon as it would pass it, with `bound` where the caller's
 * bound is the smaller, so no more than one member is printed past what fits. `redactItem` passes
 * what remains of its output budget. A `bound` that is not a number below {@link textBound}, `NaN`
 * included, holds the text to {@link textBound}. An `oversized` conversion fails with `text`
 * whatever `bound` is: no budget would print it.
 *
 * @example
 *   const scored = { ...plainPrinting, format: Option.some(layoutOf("Score: %.2f")) };
 *   formatPrinted(floatValue(2.675), scored, textBound); // Result.succeed("Score: 2.67")
 *   formatPrinted(orderedIntegers([10n, 20n, 30n]), plainPrinting, 5); // Result.fail("bound"): "10;20;30" is 8
 *
 * @param value The variable's value.
 * @param options The printed variable's resolved attributes.
 * @param bound The most characters the text may hold, held to {@link textBound} when larger.
 * @returns The text, empty for NULL; or the bound it would pass ({@link Unformatted}).
 */
export const formatPrinted = (
  value: Value,
  options: PrintOptions,
  bound: number,
): Result.Result<string, Unformatted> => {
  const shown = shownOf(value, options.index);
  const first = shown(0);
  if (first === undefined) {
    return Result.succeed("");
  }

  return Option.match(printerOf(first.base, options), {
    onNone: () => Result.fail("text"),
    onSome: (print) =>
      bound < textBound
        ? joinedWithin(shown, print, options.delimiter, bound, "bound")
        : joinedWithin(shown, print, options.delimiter, textBound, "text"),
  });
};

/**
 * A printed variable's attributes as {@link printedTextBound} reads them: {@link PrintOptions}
 * with `base` none where the attribute names a variable, whose value only a session holds, so the
 * bound takes the radix that writes the most digits; `index` is not read, since a container's
 * whole text bounds any one member's.
 */
export interface BoundOptions extends Omit<PrintOptions, "base" | "index"> {
  readonly base: Option.Option<bigint>;
}

/**
 * The most characters a floating conversion writes of a finite double around its precision,
 * sign included: `f` writes up to 310 integer digits (309 and a carry), the point and the
 * fraction; `r` and `R` write a value as small as 2^−1074 in fixed form, `0.` and up to 323 zeros
 * before the precision's digits, one more digit where the precision is 0; scientific forms write
 * the mantissa and at most `e-324`, or ` x 10 to the power -324` under `power-form`.
 *
 * @formatConstant IEEE 754 binary64: 309 decimal digits before the point of its largest finite
 *   value, 324 places after it of its smallest subnormal; the margin covers the sign and the point.
 */
const floatAroundPrecision = 330;

/**
 * The most characters an integer of some bits writes under a floating conversion, beyond its
 * decimal digits and the precision: the point, a sign, and a scientific form's exponent of at
 * most seven digits, ` x 10 to the power ` under `power-form`.
 *
 * @formatConstant ` x 10 to the power ` is 19 characters, an exponent of 301,030 digits' value 6.
 */
const integerAroundPrecision = 50;

/**
 * The most characters a double writes in its default form, `String`'s shortest decimal: 17
 * significant digits, a sign, `0.` and five zeros below 10^−5 before it switches to `e-`, or the
 * exponent `e-324`; `power-form` writes ` x 10 to the power -324` for `e-324`, 18 more.
 *
 * @formatConstant ECMA-262 Number::toString, which writes at most 17 significant digits of a double
 *   and uses exponential form below 10^−6 and from 10^21.
 */
const defaultDoubleText = 26;

/**
 * The extra characters `power-form` gives a double's default form: ` x 10 to the power -324` (23)
 * in place of `e-324` (5).
 *
 * @formatConstant The lengths of those two texts.
 */
const powerFormExtra = 18;

/**
 * Give the most digits a magnitude of some bits takes in a radix, held to at least 1. One digit
 * more than the ratio of the bits to the radix's bits covers the rounding of the logarithm.
 *
 * @param bits The magnitude's bits.
 * @param radix The radix, 2 to 36.
 * @returns The digits.
 */
const digitsIn = (bits: number, radix: number): number =>
  Math.max(1, Math.ceil(bits / Math.log2(radix)) + 1);

/**
 * Give the most characters a numeric member writes under a conversion, its field fitted to the
 * width and the format's text around it: an integer conversion's digits in the radix that writes
 * the most (`base` named by a variable is any of 2 to 36, so 2), a float's truncated integer of
 * at most 1024 bits under one, and a floating conversion's precision with what the member's
 * magnitude may add ({@link floatAroundPrecision}, {@link integerAroundPrecision}).
 *
 * @param base The member's base type, an integer, a float or a duration.
 * @param bits The most bits an integer member's magnitude takes.
 * @param layout The format's conversion and the text around it.
 * @param options The printed variable's attributes.
 * @returns The bound.
 */
const conversionBound = (
  base: "duration" | "float" | "integer",
  bits: number,
  layout: Extract<Layout, { readonly kind: "conversion" }>,
  options: BoundOptions,
): number => {
  const { conversion } = layout;
  const around = layout.before.length + layout.after.length;
  const precision = Option.getOrElse(conversion.precision, () => 6);
  let field: number;
  if ("ioXx".includes(conversion.code)) {
    const radix = Option.match(options.base, {
      onNone: () => (conversion.code === "i" ? 2 : radixOf(conversion, 10n)),
      onSome: (literal) => radixOf(conversion, literal),
    });
    const magnitude = base === "integer" ? bits : doubleIntegerBits;
    field =
      Math.max(
        Option.getOrElse(conversion.precision, () => 0),
        digitsIn(magnitude, radix),
      ) + 4;
  } else {
    field =
      base === "integer"
        ? digitsIn(bits, 10) + precision + integerAroundPrecision
        : precision + floatAroundPrecision;
  }

  return around + Math.max(conversion.width, field);
};

/**
 * The most bits the integer part of a finite double takes, which an integer conversion of a float
 * writes: every finite double is below 2^1024.
 *
 * @formatConstant IEEE 754 binary64's largest finite value, (2 − 2^−52) × 2^1023.
 */
const doubleIntegerBits = 1024;

/**
 * Give the most characters one member of a base type writes, whatever its value within a size.
 *
 * @param base The member's base type.
 * @param size What the value may hold.
 * @param options The printed variable's attributes.
 * @returns The bound, `Infinity` where nothing bounds it.
 */
const memberBound = (base: BaseType, size: ValueSize, options: BoundOptions): number => {
  switch (base) {
    case "boolean": {
      return "false".length;
    }
    case "identifier":
    case "string":
    case "uri": {
      return size.chars;
    }
    case "file": {
      return 0;
    }
    case "pair":
    case "directedPair": {
      return 2 * size.chars + 1;
    }
    case "point": {
      return 2 * (digitsIn(size.bits, 10) + 1) + 1;
    }
    case "duration":
    case "float":
    case "integer": {
      const plain =
        base === "integer"
          ? digitsIn(size.bits, 10) + 1
          : defaultDoubleText + (options.powerForm ? powerFormExtra : 0);

      return Option.match(options.format, {
        onNone: () => plain,
        onSome: (layout) => {
          switch (layout.kind) {
            case "oversized": {
              return Number.POSITIVE_INFINITY;
            }
            case "literal": {
              return layout.text.length;
            }
            case "conversion": {
              return conversionBound(base, size.bits, layout, options);
            }
          }
        },
      });
    }
  }
};

/**
 * Count the characters of a number of parts that each print the same most: none where each prints
 * none, however many there are. Plain multiplication gives `NaN` for unboundedly many parts that
 * each print nothing (`Infinity * 0`), and a `NaN` bound is past no budget, so a value of
 * unboundedly many empty members joined by a delimiter would pass as bounded.
 *
 * @param count How many parts, `Infinity` where nothing bounds them.
 * @param each The most characters each prints.
 * @returns The most they print together.
 */
const timesEach = (count: number, each: number): number => (each === 0 ? 0 : count * each);

/**
 * Give the most characters {@link formatPrinted} writes for any value of a type within a size,
 * through a printed variable's attributes: each member's most ({@link memberBound}) times the
 * most members, and the delimiter between each two. A bound past {@link textBound} says some
 * value of the size may print no text at all, which `<Item>` refuses with `OutputTooLarge`; one
 * at or within it says none can. It is a bound, never the text's length: no value need reach it.
 *
 * @param type The variable's declared type; a record and a file, which has no lexical form, print
 *   nothing.
 * @param size What its value may hold (`@qti-pie/processing`'s `valueSizesOf`).
 * @param options The printed variable's attributes, `base` none where a variable names it.
 * @returns The bound, in UTF-16 code units, `Infinity` where nothing bounds it.
 */
export const printedTextBound = (
  type: ValueType,
  size: ValueSize,
  options: BoundOptions,
): number => {
  if (type.cardinality === "record" || type.base === "file" || size.members === 0) {
    return 0;
  }

  const member = memberBound(type.base, size, options);

  return timesEach(size.members, member) + timesEach(size.members - 1, options.delimiter.length);
};
