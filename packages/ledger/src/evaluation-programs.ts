/**
 * The writes that record what a recorded application of an attempt took (`rubric-score`'s), as a
 * builder over the delivery level (`#ledger/delivery.ts`), which an application binds over its own
 * role (edullm's evaluator login, metis's den step): `record` { replies, feedbacks, declines }, the
 * registered `rubric-score` evaluator's facts (a worker's step that sends a request and decodes the
 * reply, spec/custom-operators.md §9 #7), three relation parameters of any number of rows, each row
 * one application of an attempt:
 *
 * - `replies` { child, package, path, stage, at, operator, grader, request, score }: a replied
 *   evaluation and its `score` (`OperatorEvaluation`, whose score's contract, "Reply score", holds
 *   it at least 0 and finite; a reply past the maximum is the worker's decoding's decline, never
 *   clamped);
 * - `feedbacks` { child, package, path, stage, at, operator, feedback }: the model's feedback of a
 *   reply the call records, one row per reply that has one; an empty feedback is QTI's NULL and has
 *   no row;
 * - `declines` { child, package, path, stage, at, operator, grader, request, reason }: a declined
 *   evaluation, with why (`OperatorDecline`): never a grade's input, so its application stays
 *   pending and the evaluator asks again (2026-11-26: an all-declined essay stays Pending).
 *
 * Each row names its attempt by its key, its instant `at` as the bigint a read gave it, and its
 * application by its operator's place in the item's document. The database stamps `evaluated` and
 * reads the operator's `class` from the content (`RecordedApplication`), so neither is a field.
 * `grader` is the worker's own: the grader version whose prompt it rendered and sent. A row records
 * only a pending application (`PendingApplication`: demanded, no reply, its attempt not processed):
 * a redelivered reply finds nothing and records nothing. The grade the replies complete is the
 * graded evaluation write's (`#ledger/grading/writes.ts` evaluationGradedOf), which sequences its
 * TypeScript completion after `record`, in the same statement.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { LearnerId } from "#ledger/keys.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";

/**
 * The relations the evaluator's write records, by name and by the mode a role writes each by: each
 * application's reply, a reply's feedback and each decline (`record`), each closed, so a role's
 * insert list names it.
 */
export const evaluationWrites = {
  OperatorDecline: "insert",
  OperatorEvaluation: "insert",
  OperatorFeedback: "insert",
} as const;

/**
 * The evaluator's write over a delivery level, `record`.
 *
 * @param delivery The delivery level, the installation's composition of qti-pie's levels.
 * @returns The write, over its three row lists.
 */
export const evaluationProgramsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;

  /**
   * An application of an attempt as a row names it: the attempt's key, its instant the bigint a
   * read gave it, and the operator's place in the item's document.
   */
  const application = {
    at: g.int8,
    child: LearnerId,
    operator: f.OperatorEvaluation.fields.operator,
    package: f.ResponseSnapshot.fields.package,
    path: f.ResponseSnapshot.fields.path,
    stage: f.ResponseSnapshot.fields.stage,
  } as const;
  const replyHeading = {
    ...application,
    grader: f.OperatorEvaluation.fields.grader,
    request: f.OperatorEvaluation.fields.request,
    score: f.OperatorEvaluation.fields.score,
  } as const;
  const feedbackHeading = {
    ...application,
    feedback: f.OperatorFeedback.fields.feedback,
  } as const;
  const declineHeading = {
    ...application,
    grader: f.OperatorEvaluation.fields.grader,
    reason: f.OperatorDecline.fields.reason,
    request: f.OperatorEvaluation.fields.request,
  } as const;

  /**
   * The call's replies whose application is pending, each at its attempt's instant and with its
   * recorded class: the one guard the evaluation header and the reply read.
   */
  const pendingReplies = g.query(delivery).rule((r) => {
    const replies = r.relation("replies", replyHeading);
    const {
      at: named,
      child,
      grader,
      operator,
      package: pkg,
      path,
      request,
      score,
      stage,
    } = g.v(replies, "reply");
    const { at } = g.v(f.PendingApplication, "pendingReply");
    const { class: operatorClass } = g.v(f.RecordedApplication, "repliedApplication");

    return r
      .match(replies, {
        at: named,
        child,
        grader,
        operator,
        package: pkg,
        path,
        request,
        score,
        stage,
      })
      .match(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
      .match(f.RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
      .where(r.eq(g.Type.base(at), named))
      .find({
        at,
        child,
        class: operatorClass,
        grader,
        operator,
        package: pkg,
        path,
        request,
        score,
        stage,
      });
  });

  /**
   * The call's declines whose application is pending, each at its attempt's instant and with its
   * recorded class: the one guard the evaluation header and the decline read.
   */
  const pendingDeclines = g.query(delivery).rule((r) => {
    const declines = r.relation("declines", declineHeading);
    const {
      at: named,
      child,
      grader,
      operator,
      package: pkg,
      path,
      reason,
      request,
      stage,
    } = g.v(declines, "decline");
    const { at } = g.v(f.PendingApplication, "pendingDecline");
    const { class: operatorClass } = g.v(f.RecordedApplication, "declinedApplication");

    return r
      .match(declines, {
        at: named,
        child,
        grader,
        operator,
        package: pkg,
        path,
        reason,
        request,
        stage,
      })
      .match(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
      .match(f.RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
      .where(r.eq(g.Type.base(at), named))
      .find({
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
  });

  const record = g.ChangeSet.empty(delivery)
    .insert(
      f.OperatorEvaluation,
      g.query(delivery).rule((r) => {
        const replied = pendingReplies.bind({ replies: r.relation("replies", replyHeading) });
        const {
          at,
          child,
          class: operatorClass,
          grader,
          operator,
          package: pkg,
          path,
          request,
          score,
          stage,
        } = g.v(replied, "repliedEvaluation");

        return r
          .match(replied, {
            at,
            child,
            class: operatorClass,
            grader,
            operator,
            package: pkg,
            path,
            request,
            score,
            stage,
          })
          .find({
            at,
            child,
            class: operatorClass,
            grader,
            operator,
            package: pkg,
            path,
            request,
            score,
            stage,
          });
      }),
    )
    .insert(
      f.OperatorFeedback,
      g.query(delivery).rule((r) => {
        const feedbacks = r.relation("feedbacks", feedbackHeading);
        const {
          at: named,
          child,
          feedback,
          operator,
          package: pkg,
          path,
          stage,
        } = g.v(feedbacks, "feedback");
        const { at } = g.v(f.PendingApplication, "pendingFeedback");

        return r
          .match(feedbacks, { at: named, child, feedback, operator, package: pkg, path, stage })
          .match(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
          .where(r.eq(g.Type.base(at), named))
          .find({ at, child, feedback, operator, package: pkg, path, stage });
      }),
    )
    .insert(
      f.OperatorDecline,
      g.query(delivery).rule((r) => {
        const declined = pendingDeclines.bind({ declines: r.relation("declines", declineHeading) });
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
        } = g.v(declined, "declinedEvaluation");

        return r
          .match(declined, {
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
          .find({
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
      }),
    );

  return { record } as const;
};
