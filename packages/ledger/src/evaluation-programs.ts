/**
 * The rows the evaluator's write `record` (`#ledger/evaluation-programs.schema.ts` evaluationProgramsOf) takes of a
 * grader's replies, built on the host: each reply's cell, its feedback as the ledger stores it, and the rows of a list
 * of replies ({@link evaluationRowsOf}). The write itself is the schema module's, re-exported here.
 *
 * @module
 */
import type * as gRun from "@bjornpagen/grizzle/run";
import type { RecordedReply } from "@qti-pie/processing";
import type { GraderReplyValue } from "#ledger/evaluations.ts";
export * from "#ledger/evaluation-programs.schema.ts";

/**
 * A grader's reply to a `rubric-score` demand, processing's `RecordedReply` of the two kinds it
 * takes: a level for each criterion, or a zero-check.
 */
export type RubricReply = Exclude<RecordedReply, { readonly kind: "score" }>;

/**
 * A reply as its evaluation's cell holds it: its kind, and a zero-check's check.
 *
 * @param reply - The reply.
 * @returns Its cell's value.
 */
export const cellOf = (reply: RubricReply): GraderReplyValue =>
  reply.kind === "levels" ? { tag: "levels" } : { check: reply.check, tag: "zero-check" };

/**
 * A reply's feedback as the ledger stores it: its text in NFC (UAX #15), the form every text column
 * holds, whatever form the grader wrote it in, or none where it wrote none, since an empty string
 * is QTI's NULL. The one reading of a reply's feedback every write of one goes through.
 *
 * @param reply - The reply.
 * @returns The feedback, or `undefined`.
 */
export const feedbackOf = (reply: { readonly feedback: string }): string | undefined => {
  const feedback = reply.feedback.normalize("NFC");

  return feedback === "" ? undefined : feedback;
};

/**
 * The rows `record` takes of an evaluator's replies, each reply's application, the grader version
 * whose prompt it sent and the SHA-256 of its request: each reply's evaluation, a levels reply's
 * levels, and each reply's feedback where it wrote any, so a reply's rows are written whole or
 * not at all.
 *
 * @param replies - The replies, each with its application as `record`'s headings name one: the
 *   attempt's key, its instant, and the operator's place.
 * @returns The rows, by `record`'s parameter.
 */
export const evaluationRowsOf = <const A extends object>(
  replies: readonly {
    readonly application: A;
    readonly grader: string;
    readonly reply: RubricReply;
    readonly request: gRun.Sha256;
  }[],
) => ({
  feedbacks: replies.flatMap(({ application, reply }) => {
    const feedback = feedbackOf(reply);

    return feedback === undefined ? [] : [{ ...application, feedback }];
  }),
  levels: replies.flatMap(({ application, reply }) =>
    reply.kind === "levels"
      ? reply.levels.map(({ criterion, level }) => ({
          ...application,
          criterion,
          level: BigInt(level),
        }))
      : [],
  ),
  replies: replies.map(({ application, grader, reply, request }) => ({
    ...application,
    grader,
    reply: cellOf(reply),
    request,
  })),
});
