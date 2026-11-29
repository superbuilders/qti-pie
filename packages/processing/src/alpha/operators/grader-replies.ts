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
import type { RecordField, Value } from "#processing/value.ts";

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
 * feedback the grader gave (its own text, else Correct or Incorrect as the service's threshold
 * reads its score), which the reply's feedback carries (`summaryOf`'s `graderFeedback`); none where
 * it gave no score.
 */
export interface GraderReply {
  readonly answer: Evaluation;
  readonly feedback: string | undefined;
  /**
   * The old service's verdict of the grader's score (`external-api-score.ts:188-205`,
   * `frq-grader-score.ts`, `context.ts`'s `scoredBy`): the score as sent, the scale it is on, and
   * whether it passes, at 70 of 100 or 0.7 of 1; none where the grader gave no score.
   */
  readonly verdict: GraderVerdict | undefined;
}

/**
 * The old service's verdict of an outside grader's score.
 */
export interface GraderVerdict {
  readonly correct: boolean;
  readonly scale: number;
  readonly score: number;
}

/**
 * The feedback of a grader that gave no score: none.
 */
const noFeedback: string | undefined = undefined;

/**
 * The verdict of a grader that gave no score: none.
 */
const noVerdict: GraderVerdict | undefined = undefined;

/**
 * The verdict the service gives a score: correct at 70 of a score in
 * (1, 100], or at 0.7 of any other, else Incorrect (`external-api-score.ts`); the free-response
 * grader's at 70 (`frq-grader-score.ts`).
 *
 * @param score - The grader's score.
 * @param hundred - Whether the score is on a scale of 100 whatever its value (the free-response
 *   grader's).
 * @returns The verdict.
 */
const verdictOf = (score: number, hundred: boolean): GraderVerdict => {
  const scale = hundred || (score > 1 && score <= 100) ? 100 : 1;

  return {
    correct: scale === 100 ? score >= 70 : score >= 0.7,
    scale,
    score: Number.isFinite(score) ? score : 0,
  };
};

/**
 * A score as the item's rules read it: the grader's score held to [0, the grader's own scale] (its
 * contract's, `graderScale`). A score within its grader's contract is unchanged; an 85 from a
 * grader out of 1 is 1, so no reply puts SCORE past an item's maximum (a `score-bound` failure,
 * which the service answers 422) where the old service let the verdict stand. Held, not rescaled:
 * every rule TimeBack's items write on such a SCORE compares it with 1 or less (`SCORE >= 1` on
 * the 0-1 graders), and a held score passes each exactly where the old service's raw one did. The
 * verdict, the reply's score and its full marks stay the grader's own (`timeBackSummary`).
 *
 * @param verdict - The old service's verdict of the score.
 * @param scale - The grader's scale.
 * @returns The score the rules read.
 */
export const onScale = (verdict: GraderVerdict, scale: number): number =>
  Math.min(Math.max(verdict.score, 0), scale);

/**
 * The feedback a verdict carries where the grader gave none: Correct or Incorrect.
 *
 * @param verdict - The verdict.
 * @returns The feedback.
 */
const verdictFeedback = (verdict: GraderVerdict): string =>
  verdict.correct ? "Correct" : "Incorrect";

/**
 * The answer an outside grader's operator takes: its score as its demanded type has it, held to
 * the grader's own scale ({@link onScale}), so the item's rules read a score within the grader's
 * contract whatever number it sent.
 *
 * @param demand - The operator's demand.
 * @param score - The grader's score, 0 where it gave none.
 * @param feedback - Its feedback, none where it gave no score.
 * @param verdict - The old service's verdict of its score, none where it gave none.
 * @returns The answer, the feedback and the verdict.
 */
const answered = (
  demand: Demand,
  score: number,
  feedback: string | undefined,
  verdict: GraderVerdict | undefined,
): GraderReply => {
  const scored = single(
    "float",
    verdict === undefined ? score : onScale(verdict, graderScale(demand.operator)),
  );
  if (demand.result.cardinality !== "record") {
    return { answer: { kind: "answered", value: scored }, feedback, verdict };
  }

  const text = feedback === undefined ? undefined : textValue("string", feedback);
  const fields: RecordField[] = [{ name: "SCORE", value: scored }];
  if (text?.kind === "single") {
    fields.push({ name: "FEEDBACK", value: text }, { name: "feedback", value: text });
  }

  const value: Value = recordOf(fields);

  return { answer: { kind: "answered", value }, feedback, verdict };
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
    return answered(demand, 0, noFeedback, noVerdict);
  }

  const feedback = present(member(outcomes, "FEEDBACK")) ?? present(member(outcomes, "feedback"));

  // A score that is no JSON number is read as the old service read it, through ECMAScript's
  // Number (external-api-score.ts:186, "A score that is not a number compares as JavaScript
  // compares it with a number"): "0.85" is 0.85, "85" 85, true 1, "" and false 0, "abc" and an
  // object NaN, which passes no threshold. verdictOf carries a score that is not finite as 0.
  const verdict = verdictOf(Number(score), false);

  return answered(
    demand,
    verdict.score,
    typeof feedback === "string" && feedback !== "" ? feedback : verdictFeedback(verdict),
    verdict,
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
    return answered(demand, 0, noFeedback, noVerdict);
  }

  const outcomes = member(reply, "outcomes");
  const rationales =
    Array.isArray(outcomes) && outcomes.length > 0 && outcomes.every((each) => isObject(each))
      ? outcomes.map((each: Readonly<Record<string, unknown>>) =>
          rationaleText(member(each, "rationale")),
        )
      : undefined;

  const verdict = verdictOf(score, true);

  return answered(demand, score, rationales?.join("\n") ?? verdictFeedback(verdict), verdict);
};
