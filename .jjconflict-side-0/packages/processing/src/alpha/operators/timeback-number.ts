/**
 * `timeback-number` (dated TimeBack fallback `string-number-comparison`, docs/spec-readings.md,
 * reading `dated-timeback-fallbacks`): a string read as a number the way TimeBack's old service
 * read a numeric comparison's string operand, JavaScript's `Number()` over the text, `INF` and
 * `-INF` the infinities, NaN NULL (beyond-qti-2 `values.ts:170-187`, `toNumberOrNull`). So 4.5
 * padded with spaces is 4.5, `0x10` is 16, `1e3` is 1000, `Infinity` an infinity, a text of white
 * space alone 0, and `1,000`, `abc` and `NaN` NULL; an empty text is the string's NULL, which the
 * engine's NULL law makes NULL.
 *
 * Only `alpha/timeback/string-number.ts` writes it, into TimeBack's in-memory tree, and only
 * `compileTimeBackItem` lists it: the core's registry does not, so every other compile
 * (AlphaTest's, pantry's admission) refuses it as an unknown operator. It goes with the other dated
 * fallbacks by `removeLegacyMaximumBy`. QTI 3.0.1 types a numeric comparison's operands single
 * float or integer (IM 6.9.13-6.9.18), so the core never reads a string as a number.
 *
 * @module
 */
import { alphaDefinitionPrefix, inlineOperator } from "#processing/operator.ts";
import { nullOf, single } from "#processing/value.ts";

/**
 * A text's number as the old service read it.
 *
 * @param text - The text.
 * @returns Its number, or none where `Number()` gives NaN.
 */
export const timeBackNumber = (text: string): number | undefined => {
  if (text === "INF") {
    return Number.POSITIVE_INFINITY;
  }

  if (text === "-INF") {
    return Number.NEGATIVE_INFINITY;
  }

  const number = Number(text);

  return Number.isNaN(number) ? undefined : number;
};

/**
 * The `timeback-number` operator's definition URI.
 */
export const timeBackNumberDefinition = `${alphaDefinitionPrefix}timeback-number` as const;

/**
 * The `timeback-number` operator's registry entry.
 */
export const timeBackNumberOperator = inlineOperator({
  apply: ([text]) => {
    const value = timeBackNumber(text.value);

    return value === undefined
      ? nullOf({ base: "float", cardinality: "single" })
      : single("float", value);
  },
  definition: timeBackNumberDefinition,
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "float", cardinality: "single" },
});
