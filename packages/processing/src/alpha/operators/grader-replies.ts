/**
 * The outside graders' replies, decoded where they arrive: the JSON body of a grader's 2xx answer,
 * or none (a failed fetch, a non-2xx answer, a body that is no JSON), read into the answer the host
 * hands in at the operator's place, by the rules of TimeBack's QTI service (beyond-qti-2
 * 0f3d7b96, `external-api-score.ts`, `frq-grader-score.ts`, `context.ts`'s `scoredBy`): the
 * grader's score, or where the operator's answer is a record, `SCORE` its score and `feedback` and
 * `FEEDBACK` its feedback (the grader's own, else Correct or Incorrect as the service's threshold
 * reads its score); and where the grader gave no score, 0 (a record of `SCORE` 0 alone), so the
 * item's own rules grade the attempt, as the service grades one. The answer is always in: an
 * outside grader never leaves an attempt unscored.
 *
 * This module is the parsing boundary of a reply: the package is effect-free and loads no Schema,
 * so each decoder takes the parsed JSON as it came and reads it member by member, as plate's
 * Appendix C reader of a PCI's JSON does; oxlint.config.ts lifts the rules against `unknown` and
 * `typeof` for both, this module's reason being this paragraph.
 *
 * @module
 */
import { graderScale } from "#processing/alpha/operators/outside-graders.ts";
import type { Demand, Evaluation } from "#processing/run.ts";
import { recordOf, single, textValue } from "#processing/value.ts";
import type { RecordField } from "#processing/value.ts";

/**
 * Whether a value is a JSON object: not NULL, no array.
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * A JSON object's own member.
 *
 * @param object - The object.
 * @param name - The member's name.
 * @returns Its value, `undefined` where it has none.
 */
const member = (object: Readonly<Record<string, unknown>>, name: string): unknown =>
  Object.hasOwn(object, name) ? object[name] : undefined;

/**
 * A member's value where it is neither absent nor JSON's null.
 *
 * @param value - The value.
 * @returns It, or `undefined`.
 */
const present = (value: unknown): unknown => (value === null ? undefined : value);

/**
 * What a grader's reply gives: the answer the host hands in at the operator's place, and the
 * feedback text the grader wrote, which the reply's feedback carries where FEEDBACK holds none
 * (`summaryOf`'s `graderFeedback`); none where it wrote none. The reply's score, full marks and
 * correctness are the item's own, from the SCORE its rules leave (`summaryOf`), never the grader's.
 */
export interface GraderReply {
  readonly answer: Evaluation;
  readonly feedback: string | undefined;
}

/**
 * The score of a grader that gave none.
 */
const noScore: number | undefined = undefined;

/**
 * The text of a grader that wrote none.
 */
const noFeedback: string | undefined = undefined;

/**
 * Whether the old service's threshold passes a grader's score: 70 of a score in (1, 100] or of the
 * free-response grader's, else 0.7 (`external-api-score.ts:188-191`, `frq-grader-score.ts`). It
 * reaches only the Correct or Incorrect a record answer carries for the item's rules to read where
 * the grader wrote no feedback, as the old service wrote it there (`context.ts`, `scoredBy`).
 *
 * @param score - The grader's score, as `Number` reads it.
 * @param hundred - Whether the score is out of 100 whatever its value (the free-response grader's).
 * @returns Whether it passes.
 */
const passes = (score: number, hundred: boolean): boolean =>
  hundred || (score > 1 && score <= 100) ? score >= 70 : score >= 0.7;

/**
 * A score as the item's rules read it: the grader's score held to [0, the grader's own scale] (its
 * contract's, `graderScale`), NaN as 0. A score within its grader's contract is unchanged; an 85
 * from a grader out of 1 is 1, so no reply puts SCORE past what the item's rules scale it to (a
 * `score-bound` failure, which the service answers 422). Held, not rescaled: every rule TimeBack's
 * items write on such a SCORE compares it with 1 or less (`SCORE >= 1`, `SCORE > 0`), and a held
 * score passes each exactly where the old service's raw one did.
 *
 * @param score - The grader's score, as `Number` reads it.
 * @param scale - The grader's scale.
 * @returns The score the rules read.
 */
export const onScale = (score: number, scale: number): number =>
  Number.isNaN(score) ? 0 : Math.min(Math.max(score, 0), scale);

/**
 * The answer an outside grader's operator takes: its score held to the grader's own scale
 * ({@link onScale}) as its demanded type has it, and where that is a record, its `FEEDBACK` and
 * `feedback` the grader's text, else Correct or Incorrect by the old service's threshold.
 *
 * @param demand - The operator's demand.
 * @param score - The grader's score as `Number` reads it, none where it gave none.
 * @param feedback - The grader's own text, none where it wrote none.
 * @param hundred - Whether the score is out of 100 whatever its value (the free-response grader's).
 * @returns The answer and the grader's text.
 */
const answered = (
  demand: Demand,
  score: number | undefined,
  feedback: string | undefined,
  hundred: boolean,
): GraderReply => {
  const scored = single(
    "float",
    score === undefined ? 0 : onScale(score, graderScale(demand.operator)),
  );
  if (demand.result.cardinality !== "record") {
    return { answer: { kind: "answered", value: scored }, feedback };
  }

  const said =
    score === undefined
      ? undefined
      : (feedback ?? (passes(score, hundred) ? "Correct" : "Incorrect"));
  const text = said === undefined ? undefined : textValue("string", said);
  const fields: RecordField[] = [{ name: "SCORE", value: scored }];
  if (text?.kind === "single") {
    fields.push({ name: "FEEDBACK", value: text }, { name: "feedback", value: text });
  }

  return { answer: { kind: "answered", value: recordOf(fields) }, feedback };
};

/**
 * Decode an ExternalApiScore grader's reply: its `outcomes` object's score, the member named for
 * the outcome the operator sets, else `SCORE`, else `score`, a finite number; its feedback
 * `FEEDBACK` else `feedback` where it is non-empty text.
 *
 * @param reply - The parsed body of the grader's 2xx answer, or `undefined` where there is none.
 * @param demand - The operator's demand.
 * @returns The answer to hand in at the demand's place, and the grader's feedback for the reply.
 */
export const externalApiReply = (reply: unknown, demand: Demand): GraderReply => {
  const outcomes = isObject(reply) ? member(reply, "outcomes") : undefined;
  const named = demand.site.outcome;
  const score = isObject(outcomes)
    ? (present(named === undefined ? undefined : member(outcomes, named)) ??
      present(member(outcomes, "SCORE")) ??
      present(member(outcomes, "score")))
    : undefined;
  if (score === undefined || !isObject(outcomes)) {
    return answered(demand, noScore, noFeedback, false);
  }

  const feedback = present(member(outcomes, "FEEDBACK")) ?? present(member(outcomes, "feedback"));

  // A score that is no JSON number is read as the old service read it, through ECMAScript's
  // Number (external-api-score.ts:186, "A score that is not a number compares as JavaScript
  // compares it with a number"): "0.85" is 0.85, "85" 85, true 1, "" and false 0, "abc" and an
  // object NaN.
  return answered(
    demand,
    Number(score),
    typeof feedback === "string" && feedback !== "" ? feedback : noFeedback,
    false,
  );
};

/**
 * A rationale's line: a text as written, a number or a boolean as ECMAScript's `String` writes it,
 * anything else empty.
 *
 * @param rationale - The rationale, as the reply holds it.
 * @returns Its line.
 */
const rationaleText = (rationale: unknown): string => {
  switch (typeof rationale) {
    case "string": {
      return rationale;
    }
    case "number":
    case "boolean": {
      return String(rationale);
    }
    case "bigint":
    case "function":
    case "object":
    case "symbol":
    case "undefined": {
      return "";
    }
  }
};

/**
 * Decode the free-response grader's reply: its `score`, a finite number; its feedback the
 * `rationale` of each member of its `outcomes`, one a line, where `outcomes` is a non-empty array
 * of objects (a rationale that is no text, number or boolean an empty line).
 *
 * @param reply - The parsed body of the grader's 2xx answer, or `undefined` where there is none.
 * @param demand - The operator's demand.
 * @returns The answer to hand in at the demand's place, and the grader's feedback for the reply.
 */
export const frqGraderReply = (reply: unknown, demand: Demand): GraderReply => {
  const score = isObject(reply) ? member(reply, "score") : undefined;
  if (typeof score !== "number" || !Number.isFinite(score) || !isObject(reply)) {
    return answered(demand, noScore, noFeedback, true);
  }

  const outcomes = member(reply, "outcomes");
  const rationales =
    Array.isArray(outcomes) && outcomes.length > 0 && outcomes.every((each) => isObject(each))
      ? outcomes.map((each: Readonly<Record<string, unknown>>) =>
          rationaleText(member(each, "rationale")),
        )
      : undefined;

  return answered(demand, score, rationales?.join("\n"), true);
};
