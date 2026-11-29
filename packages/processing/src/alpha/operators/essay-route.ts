/**
 * The external essay graders' operators: the `qti-custom-operator`s live essay items write to have
 * an essay scored by a grader outside qti-pie, each recorded, never computed (D8). The evaluator
 * calls no grader: the essay's score is graded elsewhere and handed in by the operator's place as
 * an input, and where none is recorded the run demands one and its result is Pending (D7), the
 * path `rubric-score` takes.
 *
 * Each `definition` these items write is an external grader's endpoint, which this public
 * repository must not hold, so each entry is keyed by the SHA-256 of its URI (`OperatorKey`'s
 * `sha256`) and named generically; the name is what every message and demand carries. Four
 * families:
 *
 * - `alpha-essay-submit` and `alpha-essay-ai-grading`: no operands; the grader's score, a float, set
 *   straight into SCORE.
 * - `alpha-essay-ap-grade` (two endpoints) and `alpha-essay-cs-autograde`: no operands; the grader's
 *   reply, a record (its `SCORE`, and its feedback as `feedback` and `FEEDBACK`), set into an
 *   outcome the item's rules read the score from.
 *
 * An operator with no operands states no maximum: the item's SCORE declaration bounds its score
 * (its `normal-maximum`, read by the scoring law), which the caller hands in as a reply's maximum.
 * A reply whose score is not finite, is negative or exceeds that bound is a decline, no input.
 *
 * @module
 */
import { declineOf, recordedOperator } from "#processing/operator.ts";
import type { RecordedAnswer, RecordedReply } from "#processing/operator.ts";
import { recordOf, single, textValue } from "#processing/value.ts";

/**
 * A grader whose score is a float.
 */
const floatScore = { base: "float", cardinality: "single" } as const;

/**
 * A grader whose reply is a record.
 */
const recordReply = { cardinality: "record" } as const;

/**
 * A float grader's reply: its score, or its decline.
 *
 * @param reply - The reply.
 * @returns The recorded value, or the decline.
 */
const floatAnswer = (reply: RecordedReply): RecordedAnswer =>
  declineOf(reply) ?? { kind: "reply", value: single("float", reply.score) };

/**
 * A record grader's reply: a record of its `SCORE` and, where it wrote any, its feedback under both
 * names the live items read (ALPHA's check of all nine, 2026-11-29): `feedback`, and `FEEDBACK`,
 * which an item reads where `feedback` is NULL. A reply carries one feedback text, so both fields
 * hold it, and an item reading either finds it; where it wrote none, neither is set. Or its
 * decline.
 *
 * @param reply - The reply.
 * @returns The recorded value, or the decline.
 */
const recordAnswer = (reply: RecordedReply): RecordedAnswer => {
  const declined = declineOf(reply);
  if (declined !== undefined) {
    return declined;
  }

  const written = textValue("string", reply.feedback);

  return {
    kind: "reply",
    value: recordOf([
      { name: "SCORE", value: single("float", reply.score) },
      ...(written.kind === "single"
        ? [
            { name: "FEEDBACK", value: written },
            { name: "feedback", value: written },
          ]
        : []),
    ]),
  };
};

/**
 * The submit grader's entry.
 */
export const essaySubmitOperator = recordedOperator({
  key: {
    digest: "e05e746c4cb9e967830b3bf1bfaf9592cc74600127854b3ce9d0fd1dab3e7cb4",
    kind: "sha256",
    name: "alpha-essay-submit",
  },
  maximum: undefined,
  operands: [],
  reply: floatAnswer,
  result: floatScore,
});

/**
 * The AI grading grader's entry.
 */
export const essayAiGradingOperator = recordedOperator({
  key: {
    digest: "3650bdc5324dcbfd65e5255bdb138a58a5e2fc9ce606797eea778d1795556d38",
    kind: "sha256",
    name: "alpha-essay-ai-grading",
  },
  maximum: undefined,
  operands: [],
  reply: floatAnswer,
  result: floatScore,
});

/**
 * The AP grader's first endpoint's entry.
 */
export const essayApGradeOperator = recordedOperator({
  key: {
    digest: "87dc23d9c7480b88b6d1d171ee1760c4394dc0f34bc1cb0e806f33747bee2e2f",
    kind: "sha256",
    name: "alpha-essay-ap-grade",
  },
  maximum: undefined,
  operands: [],
  reply: recordAnswer,
  result: recordReply,
});

/**
 * The AP grader's second endpoint's entry.
 */
export const essayApGradeRubricOperator = recordedOperator({
  key: {
    digest: "84b844920e586a23a5c18ee600e0790772cb9a79673a996e32cfb4251bb1b1c2",
    kind: "sha256",
    name: "alpha-essay-ap-grade",
  },
  maximum: undefined,
  operands: [],
  reply: recordAnswer,
  result: recordReply,
});

/**
 * The CS autograder's entry.
 */
export const essayCsAutogradeOperator = recordedOperator({
  key: {
    digest: "ccfdb781ce53aace78f226fc1835c85d0908b39435563997d5af72e8b18cfe6b",
    kind: "sha256",
    name: "alpha-essay-cs-autograde",
  },
  maximum: undefined,
  operands: [],
  reply: recordAnswer,
  result: recordReply,
});
