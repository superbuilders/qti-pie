/**
 * What a TypeScript grade of a sitting reads (G5 §3, step 1): one served statement, keyed by the
 * call's sitting, its `child` and `stage` parameters, which an application serves clocked
 * (`clocked(submitInputs, { readAt: "micros" })`), so the read's instant is the database's and the
 * grade's `duration` is graded against it (D4).
 *
 * The sitting's row: its key, its test, its decision's seed, the instant its first candidate
 * session began and the read's instant. Attached to it, each keyed by the sitting:
 *
 * - `members`: its test's members, each by its item document, its item ref's identifier and place;
 * - `closing`: the members its end would submit now (`#ledger/sitting-queries.ts` closeReadsOf, the
 *   close rule the write holds its attempts to), by item document;
 * - `saves`: each item session's latest save with its values (`#ledger/saved-rows.ts`);
 * - `attempts`: each item session's latest attempt as it stands, processed or not, with its values
 *   (`#ledger/attempt-rows.ts`): a member's prior, and a carried member's outcomes;
 * - `counts`: each item session's attempts `numAttempts` counts;
 * - `durations`: each item session's presented time;
 * - `contexts`: the sitting's context values;
 * - `pending`: each attempt of it waiting on a demand, an individual part's answer the end finds
 *   pending, with what a rebuild of its grade reads (`pendingRowsOf`).
 *
 * A delivered test holds no templated item ("Delivered shape"), so no member's take set a value,
 * and the read reads none.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { attemptRowsOf } from "#ledger/attempt-rows.ts";
import { savedRowsOf } from "#ledger/saved-rows.ts";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import { sittingProgramsOf } from "#ledger/sitting-programs.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { LearnerId, SittingKey } from "#ledger/keys.ts";
import { closeReadsOf } from "#ledger/sitting-queries.ts";

/**
 * A text field as a parent row carries it to the reads attached to it.
 */
type TestTerm = g.Term<string, unknown, g.InputOrigin, "text", unknown, g.Facts, unknown>;

/**
 * The reads a grade attaches under a sitting's row, keyed by the sitting, and an application's own
 * sitting read attaches to open a member as the grade takes it (`#ledger/grading/open.ts`
 * openSittingItem: `membersOf` and `contextsOf`).
 *
 * @param delivery - The Delivery level.
 * @returns Each attached read: the test's members, the members closing now, every item session's
 *   attempt count and presented time, and the context values.
 */
export const sittingReadsOf = (delivery: DeliveryLevel) => {
  const { CountedAttempt, ItemDuration, SessionContext, TestMember, TestSession, ValidatedMember } =
    delivery.relations;
  const { closing } = closeReadsOf(delivery);

  const membersOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { package: pkg, path: test } = g.v(TestSession, "memberTest");
      const { document, item, start } = g.v(TestMember, "member");

      return r
        .match(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .match(TestMember, { document, item, package: pkg, path: test, start })
        .find({ item, path: document, start });
    });

  const sittingAt = g.query(delivery).rule((r) =>
    r.find({
      child: r.param("child", TestSession.fields.child),
      stage: r.param("stage", TestSession.fields.stage),
    }),
  );

  const closingOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const now = closing.bind({
        sittings: sittingAt.bind({ child: sitting.child, stage: sitting.stage }),
      });
      const { path } = g.v(now, "closing");

      return r.match(now, { child: sitting.child, path, stage: sitting.stage }).find({ path });
    });

  const countsOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { package: pkg, path, at } = g.v(CountedAttempt, "counted");

      return r
        .match(CountedAttempt, {
          at,
          child: sitting.child,
          package: pkg,
          path,
          stage: sitting.stage,
        })
        .find({ count: r.count(), path });
    });

  const durationsOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { package: pkg, path, micros } = g.v(ItemDuration, "duration");

      return r
        .match(ItemDuration, {
          child: sitting.child,
          micros,
          package: pkg,
          path,
          stage: sitting.stage,
        })
        .find({ micros, path });
    });

  const contextsOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { identifier, value } = g.v(SessionContext, "context");

      return r
        .match(SessionContext, { child: sitting.child, identifier, stage: sitting.stage, value })
        .find({ identifier, value });
    });

  const validatedOf = (sitting: SittingTerms & Readonly<{ package: TestTerm; test: TestTerm }>) =>
    g.query(delivery).rule((r) => {
      const { item } = g.v(ValidatedMember, "validatedMember");

      return r
        .match(ValidatedMember, { item, package: sitting.package, path: sitting.test })
        .find({ item });
    });

  return {
    closingOf,
    contextsOf,
    countsOf,
    durationsOf,
    membersOf,
    sittingAt,
    validatedOf,
  } as const;
};

/**
 * The rows a rebuild of a sitting's grades reads, attached under a row that carries the sitting's
 * key: before its end, each attempt of it waiting on a demand (`ApplicationDemand`, not processed:
 * an individual part's answer); once it has ended, each attempt its end's grade read as pending
 * (`EndPending`, completed since or not), both `atEnd` false, and each attempt its end wrote
 * (`atEnd` true, processed or not: the members its end's grade closed); each by its key, with what
 * its grade read (`read`: `GradedRead`, its read's instant, presented time and input's digest), the
 * processed attempt it followed (`prior`, with that attempt's values), the save it submitted
 * (`save`, with the save's values) or its default submission (`defaulted`), its own values (an
 * answer's responses as graded), the attempts `numAttempts` counted before it (`count`) and the
 * replies recorded of its applications (`evaluations`), each with its instant, the feedback
 * recorded with each (`feedbacks`), and each application's maximum its grade stored with its
 * operator's `definition`, as its document stores it (`maximums`).
 *
 * @param delivery - The Delivery level.
 * @returns The attachment, an `"array"` one.
 */
const pendingRowsOf = (delivery: DeliveryLevel) => {
  const {
    ApplicationDemand,
    ApplicationMaximum,
    Attribute,
    CountedAttempt,
    DefaultSubmission,
    EndPending,
    GradedOn,
    GradedRead,
    OperatorEvaluation,
    OperatorFeedback,
    ProcessedAttempt,
    ResponseSnapshot,
    SubmittedSave,
    TestEnd,
  } = delivery.relations;
  const { attempt } = attemptRowsOf(delivery);

  return (sitting: SittingTerms) =>
    g
      .query(delivery)
      .rule((r) => {
        const { at, child, package: pkg, path, stage } = g.v(ApplicationDemand, "pending");

        return r
          .match(ApplicationDemand, { at, child, package: pkg, path, stage })
          .where(
            r.eq(child, sitting.child),
            r.eq(stage, sitting.stage),
            r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
            r.not(TestEnd, { child, stage }),
          )
          .find({
            at,
            atEnd: g.Type.literal(g.pg.boolean, false),
            child,
            package: pkg,
            path,
            stage,
          });
      })
      .rule((r) => {
        const { at, child, package: pkg, path, stage } = g.v(EndPending, "endPending");

        return r
          .match(EndPending, { at, child, package: pkg, path, stage })
          .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
          .find({
            at,
            atEnd: g.Type.literal(g.pg.boolean, false),
            child,
            package: pkg,
            path,
            stage,
          });
      })
      .rule((r) => {
        const { at, child, stage } = g.v(TestEnd, "ending");
        const { package: pkg, path } = g.v(ResponseSnapshot, "endAttempt");

        return r
          .match(TestEnd, { at, child, stage })
          .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
          .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
          .find({
            at,
            atEnd: g.Type.literal(g.pg.boolean, true),
            child,
            package: pkg,
            path,
            stage,
          });
      })
      .attach(
        "read",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { duration, inputDigest, readAt } = g.v(GradedRead, "pendingRead");

            return r
              .match(GradedRead, {
                at: pending.at,
                child: pending.child,
                duration,
                inputDigest,
                package: pending.package,
                path: pending.path,
                readAt,
                stage: pending.stage,
              })
              .find({ duration, inputDigest, readAt });
          }),
        "option",
      )
      .attach(
        "prior",
        (pending) =>
          g
            .query(delivery)
            .rule((r) => {
              const { prior } = g.v(GradedOn, "pendingPrior");

              return r
                .match(GradedOn, {
                  at: pending.at,
                  child: pending.child,
                  package: pending.package,
                  path: pending.path,
                  prior,
                  stage: pending.stage,
                })
                .find({
                  at: prior,
                  child: pending.child,
                  package: pending.package,
                  path: pending.path,
                  stage: pending.stage,
                });
            })
            .attach("processed", attempt.processed, "option")
            .attach("single", attempt.single, "array")
            .attach("multiple", attempt.multiple, "array")
            .attach("ordered", attempt.ordered, "array")
            .attach("record", attempt.record, "array"),
        "option",
      )
      .attach(
        "save",
        (pending) =>
          g
            .query(delivery)
            .rule((r) => {
              const { saved } = g.v(SubmittedSave, "pendingSave");

              return r
                .match(SubmittedSave, {
                  at: pending.at,
                  child: pending.child,
                  package: pending.package,
                  path: pending.path,
                  saved,
                  stage: pending.stage,
                })
                .find({
                  at: saved,
                  child: pending.child,
                  package: pending.package,
                  path: pending.path,
                  stage: pending.stage,
                });
            })
            .attach("single", attempt.single, "array")
            .attach("multiple", attempt.multiple, "array")
            .attach("ordered", attempt.ordered, "array")
            .attach("record", attempt.record, "array"),
        "option",
      )
      .attach(
        "defaulted",
        (pending) =>
          g.query(delivery).rule((r) =>
            r
              .match(DefaultSubmission, {
                at: pending.at,
                child: pending.child,
                package: pending.package,
                path: pending.path,
                stage: pending.stage,
              })
              .find({ defaulted: g.Type.literal(g.pg.boolean, true) }),
          ),
        "array",
      )
      .attach("single", attempt.single, "array")
      .attach("multiple", attempt.multiple, "array")
      .attach("ordered", attempt.ordered, "array")
      .attach("record", attempt.record, "array")
      .attach(
        "count",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { at } = g.v(CountedAttempt, "countedBefore");

            return r
              .match(CountedAttempt, {
                at,
                child: pending.child,
                package: pending.package,
                path: pending.path,
                stage: pending.stage,
              })
              .where(r.lt(at, pending.at))
              .find({ count: r.count() });
          }),
        "array",
      )
      .attach(
        "evaluations",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { evaluated, operator, score } = g.v(OperatorEvaluation, "pendingReply");

            return r
              .match(OperatorEvaluation, {
                at: pending.at,
                child: pending.child,
                evaluated,
                operator,
                package: pending.package,
                path: pending.path,
                score,
                stage: pending.stage,
              })
              .find({ evaluated, operator, score });
          }),
        "array",
      )
      .attach(
        "feedbacks",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { evaluated, feedback, operator } = g.v(OperatorFeedback, "pendingFeedback");

            return r
              .match(OperatorFeedback, {
                at: pending.at,
                child: pending.child,
                evaluated,
                feedback,
                operator,
                package: pending.package,
                path: pending.path,
                stage: pending.stage,
              })
              .find({ evaluated, feedback, operator });
          }),
        "array",
      )
      .attach(
        "maximums",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { maximum, operator } = g.v(ApplicationMaximum, "pendingMaximum");
            const { value: definition } = g.v(Attribute, "pendingDefinition");

            return r
              .match(ApplicationMaximum, {
                at: pending.at,
                child: pending.child,
                maximum,
                operator,
                package: pending.package,
                path: pending.path,
                stage: pending.stage,
              })
              .match(Attribute, {
                kind: "qti-custom-operator",
                name: "definition",
                package: pending.package,
                path: pending.path,
                start: operator,
                value: definition,
              })
              .find({ definition, maximum, operator });
          }),
        "array",
      );
};

/**
 * The submit read over a Delivery level.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`, and its `readAt`.
 */
export const submitInputsOf = (delivery: DeliveryLevel) => {
  const { TestSession, TestVisit } = delivery.relations;
  const saved = savedRowsOf(delivery);
  const attempts = attemptRowsOf(delivery);
  const { closingOf, contextsOf, countsOf, durationsOf, membersOf, validatedOf } =
    sittingReadsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(TestSession, "submitTest");
      const { at: started } = g.v(TestVisit, "firstVisit");

      return r
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestVisit, { at: started, child, k: 0n, stage })
        .find({
          child,
          package: pkg,
          readAt: r.param("readAt", g.pg.bigint),
          seed,
          stage,
          started,
          test,
        });
    })
    .attach("members", membersOf, "array")
    .attach("closing", closingOf, "array")
    .attach("saves", saved, "array")
    .attach("attempts", attempts.sitting, "array")
    .attach("counts", countsOf, "array")
    .attach("durations", durationsOf, "array")
    .attach("contexts", contextsOf, "array")
    .attach("pending", pendingRowsOf(delivery), "array")
    .attach("validated", validatedOf, "array");
};

/**
 * The answer read over a Delivery level: one item session's, the one an answer to the call's `item`
 * in the call's sitting is given in (`#ledger/sitting-programs.ts` responseTarget, so a
 * session that takes no other attempt reads no row and its answer writes nothing). Its row: the
 * sitting's key, its test and decision seed, the session's item document, its item ref and its
 * place, and the read's instant. Attached to it: the test's members, whose programs the test's
 * compiles from, `validated` (a row where its ref's `validate-responses` in force is true,
 * `ValidatedMember`), the session's `attempts` (its latest attempt, at most one row), its `count`
 * and its `duration`, and the sitting's `contexts`.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`, its `item` and its `readAt`.
 */
export const answerInputsOf = (delivery: DeliveryLevel) => {
  const { CountedAttempt, ItemDuration, Named, TestMember, TestSession, ValidatedMember } =
    delivery.relations;
  const attempts = attemptRowsOf(delivery);
  const { responseTarget } = sittingProgramsOf(delivery);
  const { contextsOf, membersOf, sittingAt } = sittingReadsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const target = responseTarget.bind({
        item: r.param("item", Named.fields.identifier),
        sittings: sittingAt.bind({
          child: r.param("child", LearnerId),
          stage: r.param("stage", SittingKey),
        }),
      });
      const { child, stage, package: pkg, path } = g.v(target, "answered");
      const { path: test, seed } = g.v(TestSession, "answerTest");
      const { item, start } = g.v(TestMember, "answeredMember");

      return r
        .match(target, { child, package: pkg, path, stage })
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestMember, { document: path, item, package: pkg, path: test, start })
        .where(r.eq(item, r.param("item", Named.fields.identifier)))
        .find({
          child,
          item,
          package: pkg,
          path,
          readAt: r.param("readAt", g.pg.bigint),
          seed,
          stage,
          start,
          test,
        });
    })
    .attach("members", membersOf, "array")
    .attach(
      "validated",
      (member) =>
        g.query(delivery).rule((r) =>
          r
            .match(ValidatedMember, {
              item: member.item,
              package: member.package,
              path: member.test,
              start: member.start,
            })
            .find({ validated: g.Type.literal(g.pg.boolean, true) }),
        ),
      "array",
    )
    .attach("attempts", attempts.session, "array")
    .attach(
      "count",
      (session) =>
        g.query(delivery).rule((r) => {
          const { at } = g.v(CountedAttempt, "counted");

          return r
            .match(CountedAttempt, {
              at,
              child: session.child,
              package: session.package,
              path: session.path,
              stage: session.stage,
            })
            .find({ count: r.count() });
        }),
      "array",
    )
    .attach(
      "duration",
      (session) =>
        g.query(delivery).rule((r) => {
          const { micros } = g.v(ItemDuration, "duration");

          return r
            .match(ItemDuration, {
              child: session.child,
              micros,
              package: session.package,
              path: session.path,
              stage: session.stage,
            })
            .find({ micros });
        }),
      "array",
    )
    .attach("contexts", contextsOf, "array");
};

/**
 * The completion read over a Delivery level: a sitting whose recorded replies may complete a
 * pending grade, as its grades read it (`#ledger/grading/completion.ts`). Its row: the sitting's
 * key, its test and decision seed and the instant its first candidate session began. Attached: the
 * test's members, the context values, the attempts a rebuild regrades (`pending`, with what each's
 * grade read), and, where the sitting has ended, its end's read (`ended`: `EndRead`), each item
 * session's presented time its end's grade read (`endDurations`), each item session's latest
 * attempt processed before the end with its values and the attempts counted up to it (`carried`),
 * and the members whose
 * `validate-responses` in force is true (`validated`, by item ref).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`.
 */
export const evaluationInputsOf = (delivery: DeliveryLevel) => {
  const {
    CountedAttempt,
    EndDuration,
    EndRead,
    ProcessedAttempt,
    TestEnd,
    TestSession,
    TestVisit,
  } = delivery.relations;
  const { attempt } = attemptRowsOf(delivery);
  const { contextsOf, membersOf, validatedOf } = sittingReadsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(TestSession, "completedTest");
      const { at: started } = g.v(TestVisit, "completedVisit");

      return r
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestVisit, { at: started, child, k: 0n, stage })
        .find({ child, package: pkg, seed, stage, started, test });
    })
    .attach("members", membersOf, "array")
    .attach("contexts", contextsOf, "array")
    .attach("pending", pendingRowsOf(delivery), "array")
    .attach(
      "ended",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const { inputDigest, readAt } = g.v(EndRead, "endRead");
          const { by } = g.v(TestEnd, "endedBy");

          return r
            .match(EndRead, { child: sitting.child, inputDigest, readAt, stage: sitting.stage })
            .match(TestEnd, { by, child: sitting.child, stage: sitting.stage })
            .find({ by, inputDigest, readAt });
        }),
      "option",
    )
    .attach(
      "endDurations",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const { micros, path } = g.v(EndDuration, "endDuration");

          return r
            .match(EndDuration, { child: sitting.child, micros, path, stage: sitting.stage })
            .find({ micros, path });
        }),
      "array",
    )
    .attach(
      "carried",
      (sitting) =>
        g
          .query(delivery)
          .rule((r) => {
            const { at, child, package: pkg, path, stage } = g.v(ProcessedAttempt, "carried");
            const { at: end } = g.v(TestEnd, "carriedEnd");

            return r
              .match(TestEnd, { at: end, child, stage })
              .match(ProcessedAttempt, { at, child, package: pkg, path, stage })
              .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage), r.lt(at, end))
              .find({ at: r.max(at), child, package: pkg, path, stage });
          })
          .attach("processed", attempt.processed, "option")
          .attach("single", attempt.single, "array")
          .attach("multiple", attempt.multiple, "array")
          .attach("ordered", attempt.ordered, "array")
          .attach("record", attempt.record, "array")
          .attach(
            "count",
            (carried) =>
              g.query(delivery).rule((r) => {
                const { at } = g.v(CountedAttempt, "countedCarried");

                return r
                  .match(CountedAttempt, {
                    at,
                    child: carried.child,
                    package: carried.package,
                    path: carried.path,
                    stage: carried.stage,
                  })
                  .where(r.le(at, carried.at))
                  .find({ count: r.count() });
              }),
            "array",
          ),
      "array",
    )
    .attach("validated", validatedOf, "array");
};
