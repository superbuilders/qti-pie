/**
 * `normalize-text`: a typed text as TimeBack's old service compared it (beyond-qti-2 0f3d7b96,
 * `normalize-text.ts`), DR-F1 `text-entry-normalise` (DEV-RULINGS §1), which TimeBack's binding
 * applied to every posted text-entry and extended-text string response and the converter now
 * writes into the content around each read of one (`#processing/alpha/timeback/text-entry.ts`).
 *
 * A text is its compared text (`comparedText`: zero-width characters deleted, each run of white
 * space one space and trimmed, curly quotes straight, dashes `-`); where the whole of that looks
 * like arithmetic (a digit, a sign, and nothing but digits, white space, brackets, signs, points
 * and commas: `normalizeArithmeticExpressionForComparison`, `normalize-text.ts:85-110`), the spaces
 * around its brackets and signs deleted, the commas of each whole thousands group dropped, `×` and
 * `·` written `*` and `÷` written `/` (`x` itself never rewritten). A text whose compared text is
 * blank, or empty math boxes (U+25A2) and spaces alone, is no answer: NULL, as the binding bound
 * it, so a blank answer is never a text a key or a negated match can read.
 *
 * The operand is a single, a multiple or an ordered string (`single-or-container`: the compile
 * refuses any other), and the value has its type: a container's texts are each read so, those that
 * are no answer dropped, NULL where none is left, as the binding read a container response's
 * posted texts.
 *
 * @module
 */
import { regex } from "arkregex";
import { comparedText, signsWritten } from "#processing/alpha/compared-text.ts";
import { alphaDefinitionPrefix, inlineOperator } from "#processing/operator.ts";
import { container, isText, nullOf, textValue } from "#processing/value.ts";
import type { ContainerCardinality, ContainerOf, Null, SingleOf, Text } from "#processing/value.ts";

/**
 * A compared text posted for nothing: blank, or empty math boxes (U+25A2) and spaces alone.
 */
const noAnswer = regex("^[\\s\\u25A2]*$", "u");

/**
 * A digit, anywhere.
 */
const anyDigit = regex("\\d", "u");

/**
 * An arithmetic sign, anywhere.
 */
const anySign = regex("[+\\-*/xX\\u00D7\\u00F7\\u00B7]", "u");

/**
 * Text of nothing but digits, white space, brackets, arithmetic signs, points and commas.
 */
const arithmeticOnly = regex("^[\\d\\s()+\\-*/xX\\u00D7\\u00F7\\u00B7.,]+$", "u");

/**
 * White space around a bracket or an arithmetic sign.
 */
const spacedSign = regex("\\s*([()+\\-*/xX\\u00D7\\u00F7\\u00B7])\\s*", "g");

/**
 * A whole thousands group inside an expression: no digit, point or comma before it, no digit or
 * comma-digit after it.
 */
const groupInExpression = regex("(?<![\\d.,])\\d{1,3}(?:,\\d{3})+(?!\\d|,\\d)", "g");

/**
 * A comma.
 */
const comma = regex(",", "g");

/**
 * A typed text as the old service compared it, blank or not: normalised, and where the whole text
 * looks like arithmetic, its signs and groups written tight.
 *
 * @param text - The text as typed.
 * @returns It, as the old service read it; empty where it was blank.
 */
export const textEntryNormal = (text: string): string => {
  const normal = comparedText(text);
  if (!(anyDigit.test(normal) && anySign.test(normal) && arithmeticOnly.test(normal))) {
    return normal;
  }

  return signsWritten(
    normal
      .replace(spacedSign, "$1")
      .replace(groupInExpression, (group) => group.replace(comma, "")),
  );
};

/**
 * A typed text as `normalize-text` reads it.
 *
 * @param text - The text as typed.
 * @returns {@link textEntryNormal} Of it, or none where it is no answer (blank, or empty math boxes
 *   and spaces alone).
 */
export const normalizeText = (text: string): Text | undefined => {
  const read = noAnswer.test(comparedText(text)) ? "" : textEntryNormal(text);

  return isText(read) ? read : undefined;
};

/**
 * `normalize-text` over a string value: each of its texts read, those that are no answer dropped.
 *
 * @param value - A present string, single or container.
 * @returns The value read, NULL of its type where no text is left.
 */
export const normalizedValue = (
  value: SingleOf<"string"> | ContainerOf<"string", ContainerCardinality>,
): Null | SingleOf<"string"> | ContainerOf<"string", ContainerCardinality> => {
  if (value.kind === "single") {
    const read = normalizeText(value.value);

    return read === undefined
      ? nullOf({ base: "string", cardinality: "single" })
      : textValue("string", read);
  }

  return container(
    value.kind,
    "string",
    value.values.flatMap((each) => normalizeText(each) ?? []),
  );
};

/**
 * The `normalize-text` operator's registry entry.
 */
export const normalizeTextOperator = inlineOperator({
  apply: ([text]) => normalizedValue(text),
  definition: `${alphaDefinitionPrefix}normalize-text`,
  operands: [
    {
      form: "expression",
      name: "text",
      type: { base: "string", cardinality: "single-or-container" },
    },
  ],
  result: { operand: 0 },
});
