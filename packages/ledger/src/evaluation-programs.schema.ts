/**
 * The writes that record what a recorded application of an attempt took (`rubric-score`'s), as a
 * builder over the delivery level (`#ledger/delivery.ts`), which an application binds over its own
 * role (edullm's evaluator login, metis's den step): `record` { replies, levels, feedbacks,
 * declines }, the registered `rubric-score` evaluator's facts (a worker's step that sends a request
 * and decodes the reply, spec/custom-operators.md §9 #7), four relation parameters of any number of
 * rows, each row one application of an attempt of the session's own learner. No parameter names the
 * learner: every program here joins the learner the session's claim maps to
 * (`#ledger/ledger.schema.ts` learnerPinOf), so the call records for that one learner and no caller
 * can name another:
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
 * is the graded evaluation write's (`#ledger/grading/writes.schema.ts` evaluationGradedOf), which
 * sequences its TypeScript completion after `record`, in the same statement.
 *
 * @module
 */
import { learnerPinOf } from "#ledger/ledger.schema.ts";
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";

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
 * The evaluator's write over a delivery level, `record`: a transition, which the installation
 * serves as its update program (`g.updateProgram`) or composes with its own. An evaluation and a
 * decline stamp `evaluated`, their clock; a level and a feedback carry the same instant, the call's
 * (`g.transactionTimestamp`). A row names its attempt by the microseconds a read gave its instant
 * (`g.epochMicros`).
 *
 * @param delivery The delivery level, the installation's composition of qti-pie's levels.
 * @returns The transition, over its four row lists.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const evaluationProgramsOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  /**
   * The session's learner, pinned: every program here reads and writes that learner's rows alone.
   */
  const pin = learnerPinOf(delivery.learner);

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
  const pendingReplies = g
    .query("pendingReplies", delivery.layer)
    .params({ replies: g.relationParam(replyHeading) })
    .rule((r, p) => {
      const replies = p.replies;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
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
      const { class: operatorClass } = r.vars({
        repliedApplication: f.RecordedApplication,
      }).repliedApplication;

      return r
        .atom(pin.mapping, bindings)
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
        .atom(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
        .atom(f.RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .select(g.eq(at, named))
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
    });

  /**
   * The call's declines whose application is pending, each at its attempt's instant and with its
   * recorded class: the one guard the evaluation header and the decline read.
   */
  const pendingDeclines = g
    .query("pendingDeclines", delivery.layer)
    .params({ declines: g.relationParam(declineHeading) })
    .rule((r, p) => {
      const declines = p.declines;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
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
      const { class: operatorClass } = r.vars({
        declinedApplication: f.RecordedApplication,
      }).declinedApplication;

      return r
        .atom(pin.mapping, bindings)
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
        .atom(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
        .atom(f.RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .select(g.eq(at, named))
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
    });

  const record = g
    .transition(delivery.layer)
    .params({
      declines: g.relationParam(declineHeading),
      feedbacks: g.relationParam(feedbackHeading),
      levels: g.relationParam(levelHeading),
      replies: g.relationParam(replyHeading),
    })
    .changes((u) => [
      u.insert(f.OperatorEvaluation, (r, p) => {
        const replied = pendingReplies.bind({ replies: p.replies });
        const {
          at,
          class: operatorClass,
          grader,
          operator,
          package: pkg,
          path,
          reply,
          request,
          stage,
        } = r.vars({ repliedEvaluation: replied }).repliedEvaluation;
        const { bindings, child } = pin.of(r.vars({ repliedLearner: pin.mapping }).repliedLearner);

        return r
          .atom(pin.mapping, bindings)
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
      }),
      u.insert(f.OperatorLevel, (r, p) => {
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
        const { bindings, child } = pin.of(r.vars({ levelLearner: pin.mapping }).levelLearner);

        return r
          .atom(pin.mapping, bindings)
          .atom(levels, {
            at: named,
            criterion,
            level,
            operator,
            package: pkg,
            path,
            stage,
          })
          .atom(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
          .select(g.eq(at, named))
          .project({
            at,
            child,
            criterion,
            evaluated: g.transactionTimestamp,
            level,
            operator,
            package: pkg,
            path,
            stage,
          });
      }),
      u.insert(f.OperatorFeedback, (r, p) => {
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
        const { bindings, child } = pin.of(
          r.vars({ feedbackLearner: pin.mapping }).feedbackLearner,
        );

        return r
          .atom(pin.mapping, bindings)
          .atom(feedbacks, { at: named, feedback, operator, package: pkg, path, stage })
          .atom(f.PendingApplication, { at, child, operator, package: pkg, path, stage })
          .select(g.eq(at, named))
          .project({
            at,
            child,
            evaluated: g.transactionTimestamp,
            feedback,
            operator,
            package: pkg,
            path,
            stage,
          });
      }),
      u.insert(f.OperatorDecline, (r, p) => {
        const declined = pendingDeclines.bind({ declines: p.declines });
        const {
          at,
          class: operatorClass,
          grader,
          operator,
          package: pkg,
          path,
          reason,
          request,
          stage,
        } = r.vars({ declinedEvaluation: declined }).declinedEvaluation;
        const { bindings, child } = pin.of(
          r.vars({ declinedLearner: pin.mapping }).declinedLearner,
        );

        return r
          .atom(pin.mapping, bindings)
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
      }),
    ]);

  const built = { record } as const;

  return declaring(built, [pendingReplies, pendingDeclines]);
});
