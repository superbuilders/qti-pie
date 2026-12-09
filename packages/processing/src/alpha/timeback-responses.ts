/**
 * TimeBack's posted responses, bound to an item's declarations: the binding TimeBack's QTI service
 * runs before grading, with two dated fallbacks (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`) that read what a child types as the old service read it (beyond-qti-2
 * 0f3d7b96), until the content's own declarations carry the leniency:
 *
 * - DR-F1 `text-entry-normalise` (DEV-RULINGS §1): a string response bound to a text-entry or
 *   extended-text interaction is read after the old service's `normalizeTextForComparison`
 *   (`normalize-text.ts:18-40`) and, where the whole text looks like arithmetic, its
 *   `normalizeArithmeticExpressionForComparison` (`normalize-text.ts:85-110`). The core's
 *   comparison stays exact; only the response side is read so.
 * - DR-F2 `typed-number-reading` (DEV-RULINGS §2): an integer or float response's text is read as the
 *   old service's `canonicalNumeric` (`values.ts:294-315`): a whole thousands grouping loses its
 *   commas, an integer with an all-zero fraction is that integer. A text that is no such number
 *   refuses the answer (`typed-number`), never binds NULL: a NULL may score full marks under a rule
 *   that negates a match.
 *
 * Several different texts for a single response refuse the answer (`overfull`), as a typed number's
 * non-number does: never NULL, for the same reason. The old service bound the list and its
 * `qti-match` credited it when ANY of the texts was the key (beyond-qti-2 0f3d7b96
 * `comparison.ts:163-177`), so a child who marks every choice of a one-answer question got full
 * marks: not reproduced (reading `timeback-overfull`, docs/spec-readings.md). Texts that all read
 * the same value (`12` and `12.0`, a text entry's `cat` and `cat `) are one answer; beside a choice
 * the response's interaction offers, a posted identifier it does not offer is no answer (TimeBack's
 * client posts other items' choice identifiers beside the child's). A refused
 * answer carries no values, so no host can grade it.
 *
 * Everything else is the binding the service ran before (AlphaTest's typed box): a blank text, or
 * empty math boxes (U+25A2) alone, is no value; a record response is not posted; a duration takes
 * a plain numeral; any other base type is read by its lexical form, a text outside it leaving the
 * response NULL.
 *
 * @module
 */
import { regex } from "arkregex";
import { slotsOf, slotted } from "#processing/alpha/timeback/gap-capacity.ts";
import type { Interaction } from "#processing/compile/body.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { nullOf, sameSingle } from "#processing/value.ts";
import type { BaseType, Single, Value } from "#processing/value.ts";

/**
 * Why a posted response refuses the answer: several different texts for a single response, or a
 * number response's text that is no number.
 */
export interface RefusedResponse {
  readonly code: "overfull" | "typed-number";
  readonly response: string;
}

/**
 * An answer's responses, or its refusal. A refused answer earns no credit and is never graded (the
 * reply: score 0, incorrect, full marks the item's `maximum`), so it carries no values to grade.
 */
export type TimeBackResponses =
  | {
      readonly kind: "refused";
      /**
       * Each response that refuses the answer, and why.
       */
      readonly refused: readonly [RefusedResponse, ...RefusedResponse[]];
    }
  | {
      readonly kind: "responses";
      /**
       * Every declared response's value, by identifier; NULL where it was not posted or gave no
       * value.
       */
      readonly values: ReadonlyMap<string, Value>;
    };

/**
 * A text posted for nothing: blank, or empty math boxes (U+25A2) and spaces alone.
 */
const noAnswer = regex("^[\\s\\u25A2]*$", "u");

/**
 * A plain numeral: sign, digits, point, exponent; never INF or NaN.
 */
const numeral = regex("^\\s*[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?\\s*$", "u");

/**
 * Zero-width characters: ZWSP, BOM, ZWNJ, ZWJ.
 */
const zeroWidth = regex("[\\u200B\\uFEFF\\u200C\\u200D]", "g");

/**
 * A run of ECMAScript white space, the no-break space among it.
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
 * The divide sign.
 */
const divideSign = regex("÷", "g");

/**
 * The times signs: `×` and `·`.
 */
const timesSigns = regex("[\\u00D7\\u00B7]", "g");

/**
 * A whole number written in thousands groups, with any fraction after it.
 */
const groupedDigits = regex("^[+-]?\\d{1,3}(?:,\\d{3})+(?=(?:\\.\\d*)?$)", "u");

/**
 * An integer numeral, an all-zero fraction allowed: its sign and its digits without leading zeros.
 */
const integerNumeral = regex("^([+-]?)0*(0|[1-9]\\d*)(?:\\.0*)?$", "u");

/**
 * A decimal numeral, an exponent allowed.
 */
const decimalNumeral = regex("^[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?$", "u");

/**
 * A text as the old service compares it (`normalizeTextForComparison`): zero-width characters
 * deleted, every white-space run one space and trimmed, curly quotes straight, dashes as `-`.
 *
 * @param text - The text.
 * @returns It, normalised.
 */
const comparedText = (text: string): string =>
  text
    .replace(zeroWidth, "")
    .replace(whiteRun, " ")
    .trim()
    .replace(singleQuotes, "'")
    .replace(doubleQuotes, '"')
    .replace(dashes, "-");

/**
 * DR-F1: a text-entry's text as the old service compared it: normalised, and where the whole text
 * looks like arithmetic (a digit, a sign, and nothing but digits, white space, brackets, signs,
 * points and commas), the spaces around its brackets and signs deleted, the commas of each whole
 * thousands group dropped, `×` and `·` written `*` and `÷` written `/` (`x` itself never
 * rewritten).
 *
 * @param text - The text as posted.
 * @returns It, as the old service read it.
 */
export const textEntryNormal = (text: string): string => {
  const normal = comparedText(text);
  if (!(anyDigit.test(normal) && anySign.test(normal) && arithmeticOnly.test(normal))) {
    return normal;
  }

  return normal
    .replace(spacedSign, "$1")
    .replace(groupInExpression, (group) => group.replace(comma, ""))
    .replace(divideSign, "/")
    .replace(timesSigns, "*");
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
 * DR-F2: a number response's text as the old service read it (`canonicalNumeric`): normalised, a
 * whole thousands grouping without its commas; an integer `[+-]?digits` with an all-zero fraction,
 * inside xs:int; a float a decimal numeral whose value is finite (`1e400` is none, as the old
 * service's `Number.isFinite` read it). None where the text is no such number.
 *
 * @param base - The response's base type: integer or float.
 * @param text - The text as posted.
 * @returns The value, or `undefined` where the text is no number of the base type.
 */
export const typedNumber = (base: "float" | "integer", text: string): Single | undefined => {
  const normal = comparedText(text);
  const ungrouped = groupedDigits.test(normal) ? normal.replace(comma, "") : normal;
  if (base === "integer") {
    const match = integerNumeral.exec(ungrouped);
    const sign = match?.[1] ?? "";
    const digits = match?.[2];
    if (digits === undefined || !withinInt(sign, digits)) {
      return undefined;
    }

    const read = readValue("integer", sign === "-" && digits !== "0" ? `-${digits}` : digits);

    return read.kind === "read" && read.value.kind === "single" ? read.value : undefined;
  }

  if (!decimalNumeral.test(ungrouped)) {
    return undefined;
  }

  const read = readValue("float", ungrouped);

  return read.kind === "read" &&
    read.value.kind === "single" &&
    read.value.base === "float" &&
    Number.isFinite(read.value.value)
    ? read.value
    : undefined;
};

/**
 * Texts read in a base type, as the service read them before: a duration a plain numeral; any other
 * base type by its lexical form; none where one is no value of it.
 *
 * @param base - The base type.
 * @param texts - The texts.
 * @returns The values, or `undefined` where one is no value of the base type.
 */
const readTexts = (base: BaseType, texts: readonly string[]): readonly Single[] | undefined => {
  const read: Single[] = [];
  for (const text of texts) {
    const one = base === "duration" && !numeral.test(text) ? undefined : readValue(base, text);
    if (one?.kind !== "read") {
      return undefined;
    }

    if (one.value.kind === "single") {
      read.push(one.value);
    }
  }

  return read;
};

/**
 * One response's values from its texts: DR-F1's reading for a string response bound to a text-entry
 * or extended-text interaction, DR-F2's for an integer or float response, the lexical form for any
 * other.
 *
 * @param base - The response's base type.
 * @param typed - Whether it is bound to a text-entry or extended-text interaction.
 * @param texts - Its texts.
 * @returns The values; `typed-number` where a number's text is no number; `undefined` where a text
 *   is no value of the base type.
 */
const valuesOf = (
  base: BaseType,
  typed: boolean,
  texts: readonly string[],
): readonly Single[] | "typed-number" | undefined => {
  if (base === "integer" || base === "float") {
    const read: Single[] = [];
    for (const text of texts) {
      const value = typedNumber(base, text);
      if (value === undefined) {
        return "typed-number";
      }

      read.push(value);
    }

    return read;
  }

  return readTexts(base, base === "string" && typed ? texts.map(textEntryNormal) : texts);
};

/**
 * The choice identifiers the interactions binding a response offer the child: none where no
 * choice, hotspot, hot-text or inline-choice interaction binds it.
 *
 * @param item - The item.
 * @param response - The response.
 * @returns The identifiers.
 */
const offeredChoices = (item: CompiledItem, response: string): ReadonlySet<string> =>
  new Set(
    item.interactions.flatMap((interaction: Interaction) =>
      interaction.response === response &&
      (interaction.kind === "choice" ||
        interaction.kind === "hotspot" ||
        interaction.kind === "hottext" ||
        interaction.kind === "inline-choice")
        ? interaction.choices.map((choice) => choice.identifier)
        : [],
    ),
  );

/**
 * A single response's texts as its answers. Where several texts are posted and some name a choice
 * the response's interaction offers, the others are dropped: no child clicked a choice the item
 * does not show (TimeBack's client posts other items' choice identifiers beside the child's). Then
 * one text where every text reads the same value (the same answer posted again), else each
 * distinct text.
 *
 * @param base - The response's base type.
 * @param typed - Whether it is bound to a text-entry or extended-text interaction.
 * @param offered - The choice identifiers its interactions offer.
 * @param texts - Its texts.
 * @returns The texts, one where they are one answer.
 */
const answersOf = (
  base: BaseType,
  typed: boolean,
  offered: ReadonlySet<string>,
  texts: readonly string[],
): readonly string[] => {
  const unique = [...new Set(texts)];
  const named = unique.filter((text) => offered.has(text));
  const distinct = unique.length > 1 && named.length > 0 ? named : unique;
  const [first, ...rest] = distinct;
  if (first === undefined || rest.length === 0) {
    return distinct;
  }

  const one = (text: string): Single | undefined => {
    const read = valuesOf(base, typed, [text]);

    return read === undefined || read === "typed-number" || read.length !== 1 ? undefined : read[0];
  };
  const value = one(first);

  return value !== undefined &&
    rest.every((text) => {
      const other = one(text);

      return other !== undefined && sameSingle(value, other);
    })
    ? [first]
    : distinct;
};

/**
 * The texts posted for a response: none where it was not posted, one where a text was, each where
 * a list was.
 *
 * @param posted - Each response's text, or texts, by identifier.
 * @param identifier - The response.
 * @returns Its texts.
 */
const postedTexts = (
  posted: Readonly<Record<string, string | readonly string[]>>,
  identifier: string,
): readonly string[] => {
  const given = Object.hasOwn(posted, identifier) ? posted[identifier] : undefined;

  return given === undefined ? [] : [given].flat();
};

/**
 * Bind an answer's posted texts to an item's responses, TimeBack's way: every declared response by
 * identifier, NULL where not posted or giving no value.
 *
 * @param item - The item.
 * @param posted - Each response's text, or texts, by identifier.
 * @returns The values; or, where a single response is posted several different texts (`overfull`)
 *   or a number's text is no number (`typed-number`), the refusal: score 0, incorrect, never
 *   graded.
 */
export const timeBackResponses = (
  item: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): TimeBackResponses => {
  const typedResponses = new Set(
    item.interactions
      .filter(
        (interaction: Interaction) =>
          interaction.kind === "text-entry" || interaction.kind === "extended-text",
      )
      .map((interaction) => interaction.response),
  );
  const gapSlots = new Map(
    item.interactions.flatMap((interaction: Interaction) =>
      interaction.kind === "gap-match"
        ? [[interaction.response, slotsOf(interaction.gaps.map((gap) => gap.identifier))] as const]
        : [],
    ),
  );
  const values = new Map<string, Value>();
  const refused: RefusedResponse[] = [];
  for (const declaration of item.declarations.values()) {
    if (declaration.role !== "response") {
      continue;
    }

    const { identifier, type } = declaration;
    values.set(identifier, nullOf(type));

    const given = postedTexts(posted, identifier).filter((text) => !noAnswer.test(text));
    const texts =
      type.cardinality === "single"
        ? answersOf(
            type.base,
            typedResponses.has(identifier),
            offeredChoices(item, identifier),
            given,
          )
        : slotted(given, gapSlots.get(identifier) ?? new Map());
    if (type.cardinality === "record" || texts.length === 0) {
      continue;
    }

    if (type.cardinality === "single" && texts.length > 1) {
      refused.push({ code: "overfull", response: identifier });
      continue;
    }

    const read = valuesOf(type.base, typedResponses.has(identifier), texts);
    if (read === "typed-number") {
      refused.push({ code: "typed-number", response: identifier });
    } else if (read !== undefined && read.length > 0) {
      const [first] = read;
      values.set(
        identifier,
        type.cardinality === "single" || first === undefined
          ? (first ?? nullOf(type))
          : containerOfSingles(type.cardinality, type.base, read),
      );
    }
  }

  const [first, ...rest] = refused;

  return first === undefined
    ? { kind: "responses", values }
    : { kind: "refused", refused: [first, ...rest] };
};
