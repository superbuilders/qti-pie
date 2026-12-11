/**
 * `read-number` and `read-integer` (composable-operators.md §2.1 P4): the one reading of a number a
 * child types, TimeBack's old service's `canonicalNumeric` (beyond-qti-2 0f3d7b96,
 * `values.ts:294-315`), which DR-F2 `typed-number-reading` read a posted number response by
 * (DEV-RULINGS §2) and which the converter now writes into the content
 * (`#processing/alpha/timeback/typed-number.ts`, `#processing/alpha/timeback/string-number.ts`).
 * One module, two registry entries, since a registry entry's result type is fixed: `read-number`
 * gives a single float, `read-integer` a single integer.
 *
 * The text is first the old service's compared text (`comparedText`: zero-width characters deleted
 * anywhere, each run of white space, the no-break space among it, one space and trimmed, every dash
 * and the minus sign `-`); then, where the whole of it is a whole number in thousands groups with
 * any fraction after it (`1,000`, `-21,952.5`), its commas dropped. Then:
 *
 * - `read-number`: a decimal numeral with an optional exponent (`[+-]?(digits[.digits?]|.digits)`,
 *   `e` or `E` and a signed exponent), its value the nearest double, ties to even (ECMAScript's
 *   StringToNumber, which Node rounds correctly at any length); none where the value is no finite
 *   double (`1e400`, as the old service's `Number.isFinite` read it), or where the text is no such
 *   numeral (`INF`, `NaN`, `0x10`, a word, a space inside).
 * - `read-integer`: digits with an optional sign and an all-zero fraction (`12`, `12.0`, `12.`), its
 *   value inside xs:int (-2147483648 to 2147483647); none for a fraction that is not all zeros, an
 *   exponent, a point with no digit before it (`.0`), or a value outside xs:int. `-0` is 0.
 *
 * A text of white space or empty math boxes alone reads as none, as any other text no number is:
 * the posted answer's blankness is `normalize-text`'s to read, never this one's.
 *
 * @module
 */
import { regex } from "arkregex";
import { comparedText } from "#processing/alpha/compared-text.ts";
import { alphaDefinitionPrefix, inlineOperator } from "#processing/operator.ts";
import { nullOf, single } from "#processing/value.ts";
import type { Single } from "#processing/value.ts";

/**
 * A whole number written in thousands groups, with any fraction after it.
 */
const groupedDigits = regex("^[+-]?\\d{1,3}(?:,\\d{3})+(?=(?:\\.\\d*)?$)", "u");

/**
 * A comma.
 */
const comma = regex(",", "g");

/**
 * An integer numeral, an all-zero fraction allowed: its sign and its digits without leading zeros.
 */
const integerNumeral = regex("^([+-]?)0*(0|[1-9]\\d*)(?:\\.0*)?$", "u");

/**
 * A decimal numeral, an exponent allowed.
 */
const decimalNumeral = regex("^[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?$", "u");

/**
 * The text a number is read from: the compared text, a whole thousands grouping without its commas.
 *
 * @param text - The text as typed.
 * @returns It, ready to read.
 */
const numberText = (text: string): string => {
  const normal = comparedText(text);

  return groupedDigits.test(normal) ? normal.replace(comma, "") : normal;
};

/**
 * Whether an integer numeral is inside xs:int (-2147483648 to 2147483647), read by its digits.
 *
 * @param sign - Its sign.
 * @param digits - Its digits, without leading zeros.
 * @returns Whether it is.
 */
const withinInt = (sign: string, digits: string): boolean =>
  digits.length < 10 ||
  (digits.length === 10 && digits <= (sign === "-" ? "2147483648" : "2147483647"));

/**
 * A text's number, as `read-number` reads it.
 *
 * @param text - The text as typed.
 * @returns Its finite binary64 value, or none where the text is no decimal numeral or its value no
 *   finite double.
 */
export const readNumber = (text: string): number | undefined => {
  const read = numberText(text);
  if (!decimalNumeral.test(read)) {
    return undefined;
  }

  const value = Number(read);

  return Number.isFinite(value) ? value : undefined;
};

/**
 * A text's integer, as `read-integer` reads it.
 *
 * @param text - The text as typed.
 * @returns Its value, or none where the text is no integer numeral (an all-zero fraction allowed)
 *   inside xs:int.
 */
export const readInteger = (text: string): bigint | undefined => {
  const match = integerNumeral.exec(numberText(text));
  const sign = match?.[1] ?? "";
  const digits = match?.[2];

  return digits === undefined || !withinInt(sign, digits)
    ? undefined
    : BigInt(sign === "-" ? `-${digits}` : digits);
};

/**
 * A text's number of a base type: {@link readInteger}'s for an integer, {@link readNumber}'s for a
 * float.
 *
 * @param base - The base type.
 * @param text - The text as typed.
 * @returns The value, or `undefined` where the text is no number of the base type.
 */
export const typedNumber = (base: "float" | "integer", text: string): Single | undefined => {
  if (base === "integer") {
    const value = readInteger(text);

    return value === undefined ? undefined : single("integer", value);
  }

  const value = readNumber(text);

  return value === undefined ? undefined : single("float", value);
};

/**
 * The `read-number` operator's registry entry.
 */
export const readNumberOperator = inlineOperator({
  apply: ([text]) => {
    const value = readNumber(text.value);

    return value === undefined
      ? nullOf({ base: "float", cardinality: "single" })
      : single("float", value);
  },
  definition: `${alphaDefinitionPrefix}read-number`,
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "float", cardinality: "single" },
});

/**
 * The `read-integer` operator's registry entry.
 */
export const readIntegerOperator = inlineOperator({
  apply: ([text]) => {
    const value = readInteger(text.value);

    return value === undefined
      ? nullOf({ base: "integer", cardinality: "single" })
      : single("integer", value);
  },
  definition: `${alphaDefinitionPrefix}read-integer`,
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "integer", cardinality: "single" },
});
