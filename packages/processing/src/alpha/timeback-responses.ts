/**
 * TimeBack's posted responses, bound to an item's declarations: the binding TimeBack's QTI service
 * runs before grading. It reads no text as the old service read it: those readings are the
 * content's (DR-F1 `text-entry-normalise`, `#processing/alpha/timeback/text-entry.ts`, and DR-F2
 * `typed-number-reading`, `#processing/alpha/timeback/typed-number.ts`, each written into the item
 * by the tree's converters), so a typed number's text that is no number is refused by the item's
 * own rules (score 0, incorrect), never here.
 *
 * Several different texts for a single response refuse the answer (`overfull`): never NULL, since a
 * NULL may score full marks under a rule that negates a match. The old service bound the list and
 * its `qti-match` credited it when ANY of the texts was the key (beyond-qti-2 0f3d7b96
 * `comparison.ts:163-177`), so a child who marks every choice of a one-answer question got full
 * marks: not reproduced (reading `timeback-overfull`, docs/spec-readings.md). Texts that read as
 * the same answer are one answer, by the reading the item's content applies to them
 * (`normalize-text` for a text-entry's string, `read-integer` or `read-number` for a converted
 * number box; QTI-service keeps it until a replay counts the answers refusing them would change);
 * beside a choice the response's interaction offers, a posted identifier it does not offer is no
 * answer (TimeBack's client posts other items' choice identifiers beside the child's). A refused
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
import { comparedText } from "#processing/alpha/compared-text.ts";
import { normalizeText } from "#processing/alpha/operators/normalize-text.ts";
import { readInteger, readNumber } from "#processing/alpha/operators/read-number.ts";
import type { Interaction } from "#processing/compile/body.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { nullOf, sameSingle } from "#processing/value.ts";
import type { BaseType, Single, Value } from "#processing/value.ts";

/**
 * Why a posted response refuses the answer: several different texts for a single response.
 */
export interface RefusedResponse {
  readonly code: "overfull";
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
 * A compared text (`comparedText`, so zero-width characters already deleted) posted for nothing:
 * blank, or empty math boxes (U+25A2) and spaces alone.
 */
const noAnswer = regex("^[\\s\\u25A2]*$", "u");

/**
 * A plain numeral: sign, digits, point, exponent; never INF or NaN.
 */
const numeral = regex("^\\s*[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?\\s*$", "u");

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
 * How a response's posted texts are read to tell one answer from two: a string response a
 * text-entry or extended-text interaction binds, by `normalize-text` (DR-F1, the reading its
 * content applies); one such interaction marks as typing a number (`plate-typed-integer`,
 * `plate-typed-float`, DR-F2's converted responses), by `read-integer` or `read-number`; any other,
 * by its base type's lexical form. A text the reading gives nothing for is told apart from every
 * other text.
 *
 * @param item - The item.
 * @param response - The response.
 * @param base - Its base type.
 * @returns The reading.
 */
const answerReading = (
  item: CompiledItem,
  response: string,
  base: BaseType,
): ((text: string) => bigint | number | string | Single | undefined) => {
  const typed = item.interactions.filter(
    (interaction: Interaction) =>
      interaction.response === response &&
      (interaction.kind === "text-entry" || interaction.kind === "extended-text"),
  );
  if (base !== "string" || typed.length === 0) {
    return (text) => {
      const read = readTexts(base, [text]);

      return read?.length === 1 ? read[0] : undefined;
    };
  }

  const classes = new Set(typed.flatMap((interaction) => interaction.classes));
  if (classes.has("plate-typed-integer")) {
    return readInteger;
  }

  return classes.has("plate-typed-float") ? readNumber : normalizeText;
};

/**
 * Whether two readings of posted texts are one answer.
 *
 * @param left - One reading.
 * @param right - The other.
 * @returns Whether they are.
 */
const sameReading = (
  left: bigint | number | string | Single,
  right: bigint | number | string | Single,
): boolean =>
  typeof left === "object" && typeof right === "object" ? sameSingle(left, right) : left === right;

/**
 * A single response's texts as its answers. Where several texts are posted and some name a choice
 * the response's interaction offers, the others are dropped: no child clicked a choice the item
 * does not show (TimeBack's client posts other items' choice identifiers beside the child's). Then
 * one text where every text reads as the same answer ({@link answerReading}: the same answer
 * posted again, or spelt again, `12` and `12.0`, `cat` and `cat `), else each distinct text.
 *
 * @param reading - How the response's texts are read.
 * @param offered - The choice identifiers its interactions offer.
 * @param texts - Its texts.
 * @returns The texts, one where they are one answer.
 */
const answersOf = (
  reading: (text: string) => bigint | number | string | Single | undefined,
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

  const value = reading(first);

  return value !== undefined &&
    rest.every((text) => {
      const other = reading(text);

      return other !== undefined && sameReading(value, other);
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
 * @returns The values; or, where a single response is posted several different texts
 *   (`overfull`), the refusal: score 0, incorrect, never graded.
 */
export const timeBackResponses = (
  item: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): TimeBackResponses => {
  const values = new Map<string, Value>();
  const refused: RefusedResponse[] = [];
  for (const declaration of item.declarations.values()) {
    if (declaration.role !== "response") {
      continue;
    }

    const { identifier, type } = declaration;
    values.set(identifier, nullOf(type));

    const given = postedTexts(posted, identifier).filter(
      (text) => !noAnswer.test(comparedText(text)),
    );
    const texts =
      type.cardinality === "single"
        ? answersOf(
            answerReading(item, identifier, type.base),
            offeredChoices(item, identifier),
            given,
          )
        : given;
    if (type.cardinality === "record" || texts.length === 0) {
      continue;
    }

    if (type.cardinality === "single" && texts.length > 1) {
      refused.push({ code: "overfull", response: identifier });
      continue;
    }

    const read = readTexts(type.base, texts);
    if (read !== undefined && read.length > 0) {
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
