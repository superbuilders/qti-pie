/**
 * The writes that record what a recorded application of an attempt took (`rubric-score`'s), as a
 * builder over the delivery level (`#ledger/delivery.ts`), which an application binds over its own
 * role (edullm's evaluator login, metis's den step): `record` { child, replies, levels, feedbacks,
 * declines }, the registered `rubric-score` evaluator's facts (a worker's step that sends a request
 * and decodes the reply, spec/custom-operators.md §9 #7): the one learner the call records for,
 * `child`, stated once as a scalar parameter, so the write borrows one key of the Learner unit,
 * which is no bulk unit (grizzle F-BORROW), and four relation parameters of any number of rows,
 * each row one application of an attempt of that learner:
 *
 * - `replies` { package, path, stage, at, operator, grader, request, reply }: a replied evaluation
 *   and its reply (`OperatorEvaluation`, its `reply` a `GraderReply`: a levels reply, or the
 *   zero-check the grader found failed; a reply that names a criterion its version lacks, misses
 *   one, or judges one past its top is the worker's decoding's decline, never clamped, and the
 *   Delivery level's laws refuse it at the write);
 * - `levels` { package, path, stage, at, operator, criterion, level }: each criterion's level of a
 *   levels reply the call records (`OperatorLevel`), one a criterion of the application's rubric
 *   version;
 * - `feedbacks` { package, path, stage, at, operator, feedback }: the model's feedback of a reply the
 *   call records, one row per reply that has one; an empty feedback is QTI's NULL and has no row;
 * - `declines` { package, path, stage, at, operator, grader, request, reason }: a declined
 *   evaluation, with why (`OperatorDecline`): never a grade's input, so its application stays
 *   pending and the evaluator asks again (2026-11-26: an all-declined essay stays Pending).
 *
 * Each row names its attempt by its key but the learner, its instant `at` as the bigint a read gave
 * it, and its application by its operator's place in the item's document. The database stamps
 * `evaluated` and reads the operator's `class` from the content (`RecordedApplication`), so neither
 * is a field. `grader` is the worker's own: the grader version whose prompt it rendered and sent. A
 * row records only a pending application (`PendingApplication`: demanded, no reply, its attempt not
 * processed): a redelivered reply finds nothing and records nothing. The grade the replies complete
 * is the graded evaluation write's (`#ledger/grading/writes.ts` evaluationGradedOf), which
 * sequences its TypeScript completion after `record`, in the same statement.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { Sha256 } from "@bjornpagen/grizzle/run";
import type { RecordedReply } from "@qti-pie/processing";
import type { GraderReplyValue } from "#ledger/evaluations.ts";
import { LearnerId } from "#ledger/keys.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";

/**
 * The relations the evaluator's write records, by name and by the mode a role writes each by: each
 * application's reply, a levels reply's levels, a reply's feedback and each decline (`record`),
 * each closed, so a role's insert list names it.
 */
export const evaluationWrites = {
  OperatorDecline: "insert",
  OperatorEvaluation: "insert",
  OperatorFeedback: "insert",
  OperatorLevel: "insert",
} as const;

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
    readonly request: Sha256;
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

/**
 * The evaluator's write over a delivery level, `record`: a transition, which the installation
 * serves as its update program (`g.updateProgram`) or composes with its own. An evaluation and a
 * decline stamp `evaluated`, their clock; a level and a feedback carry the same instant, the call's
 * (`g.transactionTimestamp`). A row names its attempt by the microseconds a read gave its instant
 * (`g.epochMicros`).
 *
 * @param delivery The delivery level, the installation's composition of qti-pie's levels.
 * @returns The transition, over its four row lists.
 */
export const evaluationProgramsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;

  /**
   * An application of an attempt as a row names it: the attempt's key, its instant the bigint a
   * read gave it, and the operator's place in the item's document.
   */
  const application = {
    at: g.int8,
    operator: f.OperatorEvaluation.heading.operator,
    package: f.ResponseSnapshot.heading.package,
    path: f.ResponseSnapshot.heading.path,
    stage: f.ResponseSnapshot.heading.stage,
  } as const;
  const replyHeading = {
    ...application,
    grader: f.OperatorEvaluation.heading.grader,
    reply: f.OperatorEvaluation.heading.reply,
    request: f.OperatorEvaluation.heading.request,
  } as const;
  const levelHeading = {
    ...application,
    criterion: f.OperatorLevel.heading.criterion,
    level: f.OperatorLevel.heading.level,
  } as const;
  const feedbackHeading = {
    ...application,
    feedback: f.OperatorFeedback.heading.feedback,
  } as const;
  const declineHeading = {
    ...application,
    grader: f.OperatorEvaluation.heading.grader,
    reason: f.OperatorDecline.heading.reason,
    request: f.OperatorEvaluation.heading.request,
  } as const;

  /**
   * The call's replies whose application is pending, each at its attempt's instant and with its
   * recorded class: the one guard the evaluation header and the reply read.
   */
  const pendingReplies = g.query("pendingReplies", delivery.layer).params({ replies: g.relationParam(replyHeading), child: LearnerId }).rule((r, p) => {
    const replies = p.replies;
    const {
      at: named,
      grader,
      operator,
      package: pkg,
      path,
      request,
      reply,
      stage,
    } = r.vars({ reply: replies }).reply;
    const { at } = r.vars({ pendingReply: f.PendingApplication }).pendingReply;
    const { class: operatorClass } = r.vars({ repliedApplication: f.RecordedApplication }).repliedApplication;

    return r
      .atom(replies, {
        at: named,
        grader,
        operator,
        package: pkg,
        path,
        reply,
        request,
        stage,
      })
      .atom(f.PendingApplication, { at, child: p.child, operator, package: pkg, path, stage })
      .atom(f.RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
      .select(g.eq(g.epochMicros(at), named))
      .project({
        at,
        child: p.child,
        class: operatorClass,
        grader,
        operator,
        package: pkg,
        path,
        reply,
        request,
        stage,
      });
  });

  /**
   * The call's declines whose application is pending, each at its attempt's instant and with its
   * recorded class: the one guard the evaluation header and the decline read.
   */
  const pendingDeclines = g.query("pendingDeclines", delivery.layer).params({ declines: g.relationParam(declineHeading), child: LearnerId }).rule((r, p) => {
    const declines = p.declines;
    const {
      at: named,
      grader,
      operator,
      package: pkg,
      path,
      reason,
      request,
      stage,
    } = r.vars({ decline: declines }).decline;
    const { at } = r.vars({ pendingDecline: f.PendingApplication }).pendingDecline;
    const { class: operatorClass } = r.vars({ declinedApplication: f.RecordedApplication }).declinedApplication;

    return r
      .atom(declines, {
        at: named,
        grader,
        operator,
        package: pkg,
        path,
        reason,
        request,
        stage,
      })
      .atom(f.PendingApplication, { at, child: p.child, operator, package: pkg, path, stage })
      .atom(f.RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
      .select(g.eq(g.epochMicros(at), named))
      .project({
        at,
        child: p.child,
        class: operatorClass,
        grader,
        operator,
        package: pkg,
        path,
        reason,
        request,
        stage,
      });
  });

  const record = g.transition(delivery.layer).params({ child: LearnerId, replies: g.relationParam(replyHeading), levels: g.relationParam(levelHeading), feedbacks: g.relationParam(feedbackHeading), declines: g.relationParam(declineHeading) }).changes((u, p) => [u.insert(f.OperatorEvaluation,
      (r, p) => {
        const replied = pendingReplies.bind({
          child: p.child,
          replies: p.replies,
        });
        const {
          at,
          child,
          class: operatorClass,
          grader,
          operator,
          package: pkg,
          path,
          reply,
          request,
          stage,
        } = r.vars({ repliedEvaluation: replied }).repliedEvaluation;

        return r
          .atom(replied, {
            at,
            child,
            class: operatorClass,
            grader,
            operator,
            package: pkg,
            path,
            reply,
            request,
            stage,
          })
          .project({
            at,
            child,
            class: operatorClass,
            grader,
            operator,
            package: pkg,
            path,
            reply,
            request,
            stage,
          });
      },
    ), u.insert(f.OperatorLevel,
      (r, p) => {
        const levels = p.levels;
        const {
          at: named,
          criterion,
          level,
          operator,
          package: pkg,
          path,
          stage,
        } = r.vars({ level: levels }).level;
        const { at } = r.vars({ pendingLevel: f.PendingApplication }).pendingLevel;

        return r
          .atom(levels, {
            at: named,
            criterion,
            level,
            operator,
            package: pkg,
            path,
            stage,
          })
          .atom(f.PendingApplication, { at, child: p.child, operator, package: pkg, path, stage })
          .select(g.eq(g.epochMicros(at), named))
          .project({
            at,
            child: p.child,
            criterion,
            evaluated: g.transactionTimestamp,
            level,
            operator,
            package: pkg,
            path,
            stage,
          });
      },
    ), u.insert(f.OperatorFeedback,
      (r, p) => {
        const feedbacks = p.feedbacks;
        const {
          at: named,
          feedback,
          operator,
          package: pkg,
          path,
          stage,
        } = r.vars({ feedback: feedbacks }).feedback;
        const { at } = r.vars({ pendingFeedback: f.PendingApplication }).pendingFeedback;

        return r
          .atom(feedbacks, { at: named, feedback, operator, package: pkg, path, stage })
          .atom(f.PendingApplication, { at, child: p.child, operator, package: pkg, path, stage })
          .select(g.eq(g.epochMicros(at), named))
          .project({
            at,
            child: p.child,
            evaluated: g.transactionTimestamp,
            feedback,
            operator,
            package: pkg,
            path,
            stage,
          });
      },
    ), u.insert(f.OperatorDecline,
      (r, p) => {
        const declined = pendingDeclines.bind({
          child: p.child,
          declines: p.declines,
        });
        const {
          at,
          child,
          class: operatorClass,
          grader,
          operator,
          package: pkg,
          path,
          reason,
          request,
          stage,
        } = r.vars({ declinedEvaluation: declined }).declinedEvaluation;

        return r
          .atom(declined, {
            at,
            child,
            class: operatorClass,
            grader,
            operator,
            package: pkg,
            path,
            reason,
            request,
            stage,
          })
          .project({
            at,
            child,
            class: operatorClass,
            grader,
            operator,
            package: pkg,
            path,
            reason,
            request,
            stage,
          });
      },
    )]);

  return { record } as const;
};
