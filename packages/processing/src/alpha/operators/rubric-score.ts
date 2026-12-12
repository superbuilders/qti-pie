/**
 * `rubric-score(response, family, version, given)` (composable-operators.md §2.4, the rubric
 * design of 2026-12-09): an essay's judgment against a rubric version by the AI grader, the one
 * value no standard expression computes. The version, named by its `family` and `version`, is
 * resolved when the item is compiled (`#processing/rubric.ts`): its criteria, how their levels
 * combine, its caps and its model, published beside the package, so the model an essay is graded
 * by is pinned with the rubric it is graded against. A reference to a version the compile does
 * not hold, or one whose parts do not fit, refuses the document.
 *
 * Its value is a record: each criterion's level, an integer field named by the criterion; `score`,
 * the version's arithmetic over those levels after its caps (`#processing/rubric.ts` scoreOf),
 * computed here, never by a grader; `zero-check`, where a zero-check failed, every level then 0
 * and the score 0; and `feedback`, where the grader wrote any. The item sets the record into an
 * outcome once and SCORE from its `score` once (the rubric law, `#processing/compile/document.ts`).
 *
 * The zero-checks are of two kinds (the design's "checks that can only give 0"):
 *
 * - Settled here, with no request, from the operands alone ({@link rubricSettle}): `blank`, a NULL
 *   response or one that is no answer as `normalize-text` reads a typed text (zero-width characters
 *   deleted, white space alone or empty math boxes, U+25A2, alone), or that has nothing left once
 *   so read, its markup's tags read out (`markup-text`) and its white space normalised
 *   (`normalize-space`): the one reading of blank, which TimeBack's old service applied to an essay
 *   (its binding's `normalize-text`, then the item's own guard, `markup-text` and
 *   `normalize-space`), so an essay item needs no blank guard of its own; and `repeat`, a response
 *   that, its markup's tags read out and its white space normalised, is the `given` sentence
 *   exactly, so read too (a punctuation fix is no repeat);
 * - Judged by the grader: `refusal`, `copied` and `wrong-sentence` (`#processing/operator.ts`
 *   graderChecks).
 *
 * Its value is otherwise recorded, never computed (D8): the evaluator never calls a model. The
 * shell asks for the grader's judgment, records its reply, and hands it in by the operator's place;
 * where none is recorded the run demands one and its result is Pending. A reply is a level for each
 * of the version's criteria, each once and within 0 and its top, or a grader's zero-check; any
 * other (a criterion missing, unknown or twice, a level outside its range, which is never clamped,
 * a score) is a decline, no verdict and no input (Bjorn's ruling of 2026-11-26): its demand stays
 * open and the grader is asked again, so an essay whose replies decline waits, never scores 0, and
 * no human ever grades it (D9). {@link rubricReply} is the one way a reply becomes the input.
 *
 * @module
 */
import { markupText } from "#processing/alpha/operators/markup-text.ts";
import { normalizeSpace } from "#processing/alpha/operators/normalize-space.ts";
import { normalizeText } from "#processing/alpha/operators/normalize-text.ts";
import { invariant } from "#processing/invariant.ts";
import { alphaDefinitionPrefix, recordedOperator } from "#processing/operator.ts";
import type { GraderCheck, RecordedAnswer, RecordedReply, Settled } from "#processing/operator.ts";
import { scoreOf } from "#processing/rubric.ts";
import type { Rubric } from "#processing/rubric.ts";
import { recordOf, single, textValue } from "#processing/value.ts";
import type { RecordField, Value } from "#processing/value.ts";

/**
 * Every zero-check, settled here or judged by the grader, in the order a later one appends.
 */
export const zeroChecks = [
  "blank",
  "repeat",
  "refusal",
  "copied",
  "wrong-sentence",
  "off-prompt",
] as const;

/**
 * A zero-check.
 */
export type ZeroCheck = (typeof zeroChecks)[number];

/**
 * A family operand: the identifier of the rubric family; none for NULL or any other value, which
 * publication refuses.
 *
 * @param value - The literal as written.
 * @returns The family, or none.
 */
const familyLiteral = (value: Value): string | undefined =>
  value.kind === "single" && value.base === "identifier" ? value.value : undefined;

/**
 * A version operand: the rubric version's number within its family, an integer of 1 or more; none
 * for NULL or any other value, which publication refuses.
 *
 * @param value - The literal as written.
 * @returns The version, or none.
 */
const versionLiteral = (value: Value): bigint | undefined =>
  value.kind === "single" && value.base === "integer" && value.value >= 1n
    ? value.value
    : undefined;

/**
 * A given operand: the sentence the question gives, which a response typed back scores 0, or none
 * where the question gives none (a `qti-null`); undefined for another type, which publication
 * refuses. Generated at publication from the question's typed part, never hand-written.
 *
 * @param value - The literal as written.
 * @returns The sentence, or none.
 */
const givenLiteral = (
  value: Value,
): { readonly kind: "given"; readonly text: string } | { readonly kind: "none" } | undefined => {
  if (value.kind === "null") {
    return { kind: "none" };
  }

  return value.kind === "single" && value.base === "string"
    ? { kind: "given", text: value.value }
    : undefined;
};

/**
 * A text as the zero-checks compare it: its markup's tags read out and its white space normalised.
 *
 * @param text - The text.
 * @returns It, so read.
 */
const readText = (text: string): string => normalizeSpace(markupText(text));

/**
 * Whether an essay is blank: no answer as `normalize-text` reads it, or nothing left once its
 * reading's markup is read out and its white space normalised ({@link readText}), as TimeBack's old
 * service read an essay before it graded one (its binding, then the item's guard).
 *
 * @param text - The essay as posted.
 * @returns Whether it is blank.
 */
const isBlank = (text: string): boolean => {
  const normal = normalizeText(text);

  return normal === undefined || readText(normal) === "";
};

/**
 * The record a version's judgment is: each criterion's level, the score they give, the zero-check
 * that failed where one did, and the feedback where written.
 *
 * @param rubric - The version.
 * @param levels - Each criterion's level.
 * @param check - The zero-check that failed, if any.
 * @param feedback - The feedback, empty where none.
 * @returns The record.
 */
const judgmentOf = (
  rubric: Rubric,
  levels: ReadonlyMap<string, number>,
  check: ZeroCheck | undefined,
  feedback: string,
): Value => {
  const written = textValue("string", feedback);
  const failed = textValue("identifier", check ?? "");
  const fields: RecordField[] = [
    ...rubric.criteria.map(({ criterion }) => ({
      name: criterion,
      value: single("integer", BigInt(levels.get(criterion) ?? 0)),
    })),
    { name: "score", value: single("float", check === undefined ? scoreOf(rubric, levels) : 0) },
    ...(failed.kind === "single" ? [{ name: "zero-check", value: failed }] : []),
    ...(written.kind === "single" ? [{ name: "feedback", value: written }] : []),
  ];

  return recordOf(fields);
};

/**
 * The record of a zero-check that failed: every level 0, the score 0.
 *
 * @param rubric - The version.
 * @param check - The zero-check.
 * @param feedback - The feedback, empty where none.
 * @returns The record.
 */
export const zeroCheckOf = (rubric: Rubric, check: ZeroCheck, feedback: string): Value =>
  judgmentOf(rubric, new Map(), check, feedback);

/**
 * The zero-checks settled with no request: a NULL or blank response ({@link isBlank}), `blank`; one
 * that is the given sentence typed back, `repeat`; else the grader is asked.
 *
 * @param rubric - The version.
 * @param operands - The operands' values, the given sentence's as written.
 * @returns The value settled, or that the grader is asked.
 */
export const rubricSettle = (rubric: Rubric, operands: readonly Value[]): Settled => {
  const [response, , , given] = operands;
  const text = response?.kind === "single" && response.base === "string" ? response.value : "";
  if (isBlank(text)) {
    return { kind: "settled", value: zeroCheckOf(rubric, "blank", "") };
  }

  const read = readText(text);
  const sentence = given === undefined ? undefined : givenLiteral(given);

  return sentence?.kind === "given" && read === readText(sentence.text)
    ? { kind: "settled", value: zeroCheckOf(rubric, "repeat", "") }
    : { kind: "ask" };
};

/**
 * A grader's reply as the operator's recorded value: a level for each of the version's criteria,
 * each once and a whole number within 0 and its top, its record; a grader's zero-check, its record;
 * or the decline any other reply is.
 *
 * @param rubric - The version the demand grades against.
 * @param reply - The grader's reply.
 * @returns The recorded value, or the decline.
 */
export const rubricReply = (rubric: Rubric, reply: RecordedReply): RecordedAnswer => {
  switch (reply.kind) {
    case "score": {
      return { kind: "decline", reason: "kind" };
    }
    case "zero-check": {
      const check: GraderCheck = reply.check;

      return { kind: "reply", value: zeroCheckOf(rubric, check, reply.feedback) };
    }
    case "levels": {
      const levels = new Map(reply.levels.map(({ criterion, level }) => [criterion, level]));
      const named =
        levels.size === reply.levels.length &&
        levels.size === rubric.criteria.length &&
        rubric.criteria.every(({ criterion }) => levels.has(criterion));
      if (!named) {
        return { kind: "decline", reason: "criteria" };
      }

      if (reply.levels.some(({ level }) => !Number.isFinite(level))) {
        return { kind: "decline", reason: "not-finite" };
      }

      const within = rubric.criteria.every(({ criterion, top }) => {
        const level = levels.get(criterion) ?? Number.NaN;

        return Number.isSafeInteger(level) && level >= 0 && level <= top;
      });

      return within
        ? { kind: "reply", value: judgmentOf(rubric, levels, undefined, reply.feedback) }
        : { kind: "decline", reason: "out-of-range" };
    }
  }
};

/**
 * The `rubric-score` operator's registry entry: the essay, the rubric version it is graded against
 * (its family, an identifier, and its version, an integer, each a literal, operands 1 and 2), the
 * sentence the question gives (a string literal, or `qti-null`). Its grader is asked once: one
 * reply grades the essay, and repeat-try variance is calibration's, at authoring, never the
 * grade's.
 */
export const rubricScoreOperator = recordedOperator({
  essay: { at: 0, kind: "operand" },
  handoff: false,
  key: { definition: `${alphaDefinitionPrefix}rubric-score`, kind: "uri" },
  operands: [
    { form: "expression", name: "response", type: { base: "string", cardinality: "single" } },
    {
      form: "literal",
      name: "family",
      parse: (value: Value) => familyLiteral(value),
      type: { base: "identifier", cardinality: "single" },
    },
    {
      form: "literal",
      name: "version",
      parse: (value: Value) => versionLiteral(value),
      type: { base: "integer", cardinality: "single" },
    },
    {
      form: "literal",
      name: "given",
      parse: (value: Value) => givenLiteral(value),
      type: { base: "string", cardinality: "single" },
    },
  ],
  reply: (demand, reply) => {
    invariant(demand.rubric !== undefined, "a rubric-score demand carries its rubric version");

    return rubricReply(demand.rubric, reply);
  },
  result: { cardinality: "record" },
  rubric: { family: 1, version: 2 },
  settle: (operands, rubric) => {
    invariant(rubric !== undefined, "a rubric-score call is compiled against its rubric version");

    return rubricSettle(rubric, operands);
  },
});
