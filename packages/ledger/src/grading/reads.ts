/**
 * What a TypeScript grade of a sitting's part ends reads (G5 §3, step 1): one served statement,
 * keyed by the call's sitting, its `child` and `stage` parameters, which an application serves
 * clocked (`clocked(endInputs, { readAt: "micros" })`), so the read's instant is the database's
 * and the grade's `duration` is graded against it (D4). Two reads, one a way a part ends: an end
 * through the part the call's `part` names ({@link endInputsOf}), and a move to the member its
 * `item` names, which ends every part it leaves ({@link moveInputsOf}).
 *
 * The sitting's row: its key, its test, its decision's seed, the instant its first candidate
 * session began and the read's instant. Attached to it, each keyed by the sitting:
 *
 * - `members`: its test's members, each by its item document, its item ref's identifier and place;
 * - `unselected`: the pool items of its test's adaptive sections it never placed, by item document:
 *   items no engine of its selected, which are no members of the sitting (reading
 *   `cat-selected-presented`), so its grade reads nothing of them;
 * - `parts`: its test's parts, each by its identifier and place;
 * - `ending`: the parts the end or the move would end now, each unended, by place;
 * - `closing`: the members their ends would submit now (`#ledger/sitting-queries.ts` closeReadsOf,
 *   the close rule the write holds its attempts to), by item document;
 * - `saves`: each item session's latest save with its values (`#ledger/saved-rows.ts`);
 * - `attempts`: each item session's latest attempt as it stands, processed or not, with its values
 *   (`#ledger/attempt-rows.ts`) and the save it submitted or its default submission: a member's
 *   prior, and a carried member's outcomes and responses;
 * - `counts`: each item session's attempts `numAttempts` counts;
 * - `durations`: each item session's presented time;
 * - `contexts`: the sitting's context values;
 * - `fedTest` and `fedItems`: each variable a CAT 1.0 engine fed, the test's by its identifier and an
 *   item's by its document and identifier, at its latest feed's values (`CatTestOutcomeLatest`,
 *   `CatItemOutcomeLatest`), the value each processing run starts it at (reading
 *   `cat-engine-value-in-force`);
 * - `pending`: each attempt of it a rebuild of a pending grade reads, with what its grade read
 *   (`pendingRowsOf`).
 *
 * A delivered test holds no templated item ("Delivered shape"), so no member's take set a value,
 * and the read reads none.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { attemptRowsOf, processingOf } from "#ledger/attempt-rows.ts";
import { PriorGrade, Submission } from "#ledger/ledger.ts";
import type { AttemptKey as AttemptTerms, SessionTerms } from "#ledger/attempt-rows.ts";
import { savedRowsOf } from "#ledger/saved-rows.ts";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import { sittingProgramsOf } from "#ledger/sitting-programs.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { LearnerId, SittingKey } from "#ledger/keys.ts";
import { closeReadsOf } from "#ledger/sitting-queries.ts";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";

/**
 * The reads a grade attaches under a sitting's row, keyed by the sitting, and an application's own
 * sitting read attaches to open a member as the grade takes it (`#ledger/grading/open.ts`
 * openSittingItem: `membersOf` and `contextsOf`).
 *
 * @param delivery - The Delivery level.
 * @returns Each attached read: the test's members and parts, every item session's attempt count
 *   and presented time, the context values, and the variables CAT 1.0 engines fed, the test's and
 *   its items', each at its latest feed's values.
 */
export const sittingReadsOf = (delivery: DeliveryLevel) => {
  const {
    AdaptivePoolItem,
    CatItemOutcomeLatest,
    CatOutcomeValue,
    CatOutcomeValueField,
    CatTestOutcomeLatest,
    CountedAttempt,
    ItemDuration,
    MemberPlace,
    SessionContext,
    TestMember,
    TestPart,
    TestSession,
  } = delivery.relations;

  const membersOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { package: pkg, path: test } = g.v(TestSession, "memberTest");
      const { document, item, itemPackage, start } = g.v(TestMember, "member");

      return r
        .match(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .match(TestMember, { document, item, itemPackage, package: pkg, path: test, start })
        .find({ item, package: itemPackage, path: document, start });
    });

  /**
   * Each pool item of an adaptive section of the sitting's test (`AdaptivePoolItem`) the sitting
   * never placed (`MemberPlace`), by its item document: one its engine never selected, which no
   * write presented, so it is no member of the sitting and holds no item session.
   */
  const unselectedOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { package: pkg, path: test } = g.v(TestSession, "unselectedTest");
      const { document, itemPackage } = g.v(AdaptivePoolItem, "unselected");

      return r
        .match(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .match(AdaptivePoolItem, { document, itemPackage, package: pkg, path: test })
        .where(
          r.not(MemberPlace, {
            child: sitting.child,
            package: itemPackage,
            path: document,
            stage: sitting.stage,
          }),
        )
        .find({ package: itemPackage, path: document });
    });

  const sittingAt = g.query(delivery).rule((r) =>
    r.find({
      child: r.param("child", TestSession.fields.child),
      stage: r.param("stage", TestSession.fields.stage),
    }),
  );

  const partsOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { package: pkg, path: test } = g.v(TestSession, "partTest");
      const { part, start } = g.v(TestPart, "testPart");

      return r
        .match(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .match(TestPart, { package: pkg, part, path: test, start })
        .find({ part, start });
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
        .find({ count: r.count(), package: pkg, path });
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
        .find({ micros, package: pkg, path });
    });

  const contextsOf = (sitting: SittingTerms) =>
    g.query(delivery).rule((r) => {
      const { identifier, value } = g.v(SessionContext, "context");

      return r
        .match(SessionContext, { child: sitting.child, identifier, stage: sitting.stage, value })
        .find({ identifier, value });
    });

  /**
   * Each test variable a CAT 1.0 engine fed the sitting (`CatTestOutcomeLatest`), by its
   * identifier (`target`), with its latest feed's values, each by its place `v` from 0
   * (`CatOutcomeValue`), and their record fields (`CatOutcomeValueField`): its value in force
   * (reading `cat-engine-value-in-force`).
   */
  const fedTestOf = (sitting: SittingTerms) =>
    g
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage, target } = g.v(CatTestOutcomeLatest, "fedTest");

        return r
          .match(CatTestOutcomeLatest, { child, o, s, section, stage, target })
          .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
          .find({ child, o, s, section, stage, target });
      })
      .attach(
        "values",
        (fed) =>
          g.query(delivery).rule((r) => {
            const { v, value } = g.v(CatOutcomeValue, "fedTestValue");

            return r
              .match(CatOutcomeValue, {
                child: fed.child,
                o: fed.o,
                s: fed.s,
                section: fed.section,
                stage: fed.stage,
                v,
                value,
              })
              .find({ v, value });
          }),
        "array",
      )
      .attach(
        "fields",
        (fed) =>
          g.query(delivery).rule((r) => {
            const { field, v } = g.v(CatOutcomeValueField, "fedTestField");

            return r
              .match(CatOutcomeValueField, {
                child: fed.child,
                field,
                o: fed.o,
                s: fed.s,
                section: fed.section,
                stage: fed.stage,
                v,
              })
              .find({ field, v });
          }),
        "array",
      );

  /**
   * Each item variable a CAT 1.0 engine fed the sitting (`CatItemOutcomeLatest`), by its item's
   * document (`path`) and its identifier (`target`), with its latest feed's values and their record
   * fields, as {@link fedTestOf} reads a test variable's.
   */
  const fedItemsOf = (sitting: SittingTerms) =>
    g
      .query(delivery)
      .rule((r) => {
        const {
          child,
          o,
          package: pkg,
          path,
          s,
          section,
          stage,
          target,
        } = g.v(CatItemOutcomeLatest, "fedItem");

        return r
          .match(CatItemOutcomeLatest, { child, o, package: pkg, path, s, section, stage, target })
          .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
          .find({ child, o, package: pkg, path, s, section, stage, target });
      })
      .attach(
        "values",
        (fed) =>
          g.query(delivery).rule((r) => {
            const { v, value } = g.v(CatOutcomeValue, "fedItemValue");

            return r
              .match(CatOutcomeValue, {
                child: fed.child,
                o: fed.o,
                s: fed.s,
                section: fed.section,
                stage: fed.stage,
                v,
                value,
              })
              .find({ v, value });
          }),
        "array",
      )
      .attach(
        "fields",
        (fed) =>
          g.query(delivery).rule((r) => {
            const { field, v } = g.v(CatOutcomeValueField, "fedItemField");

            return r
              .match(CatOutcomeValueField, {
                child: fed.child,
                field,
                o: fed.o,
                s: fed.s,
                section: fed.section,
                stage: fed.stage,
                v,
              })
              .find({ field, v });
          }),
        "array",
      );

  return {
    contextsOf,
    countsOf,
    durationsOf,
    fedItemsOf,
    fedTestOf,
    membersOf,
    partsOf,
    sittingAt,
    unselectedOf,
  } as const;
};

/**
 * An attempt's key as a match states it.
 *
 * @param attempt - The attempt's key, its parent row's terms.
 * @returns Its fields.
 */
const keyOf = (attempt: AttemptTerms) => ({
  at: attempt.at,
  child: attempt.child,
  package: attempt.package,
  path: attempt.path,
  stage: attempt.stage,
});

/**
 * What an attempt submitted, what its responses were as its grade read them, since an attempt a
 * part's end writes copies none of its save's values: `state`, one row an attempt, by its key, a
 * {@link Submission} (`#ledger/ledger.ts`) its three rules make, `save` with the instant of the save
 * it submitted (`SubmittedSave`), `default` where it is a default submission (`DefaultSubmission`),
 * `posted` where it is neither, its own snapshot holding the responses posted with it; a read
 * matches it at the attempt's key and puts it in its head. `saved` reads the submitted save's
 * values by cardinality, each a set to attach under a row that carries the attempt's key, empty
 * where it submitted no save.
 *
 * @param delivery - The Delivery level.
 * @returns The state's read and the saved values' reads.
 */
const submissionOf = (delivery: DeliveryLevel) => {
  const {
    DefaultSubmission,
    ResponseSnapshot,
    SnapshotMultiple,
    SnapshotOrdered,
    SnapshotRecord,
    SnapshotSingle,
    SubmittedSave,
  } = delivery.relations;

  const state = g
    .query(delivery)
    .rule((r) => {
      const { at, child, package: pkg, path, saved, stage } = g.v(SubmittedSave, "savedAttempt");

      return r.match(SubmittedSave, { at, child, package: pkg, path, saved, stage }).find({
        at,
        child,
        package: pkg,
        path,
        stage,
        state: Submission.make("save", { at: saved }),
      });
    })
    .rule((r) => {
      const { at, child, package: pkg, path, stage } = g.v(DefaultSubmission, "defaultAttempt");

      return r
        .match(DefaultSubmission, { at, child, package: pkg, path, stage })
        .find({ at, child, package: pkg, path, stage, state: Submission.make("default", {}) });
    })
    .rule((r) => {
      const { at, child, package: pkg, path, stage } = g.v(ResponseSnapshot, "postedAttempt");

      return r
        .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .where(
          r.not(SubmittedSave, { at, child, package: pkg, path, stage }),
          r.not(DefaultSubmission, { at, child, package: pkg, path, stage }),
        )
        .find({ at, child, package: pkg, path, stage, state: Submission.make("posted", {}) });
    });

  const savedValues = {
    multiple: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { saved } = g.v(SubmittedSave, "savedMultipleOf");
        const { count, value, variable } = g.v(SnapshotMultiple, "savedMultiple");

        return r
          .match(SubmittedSave, { ...keyOf(attempt), saved })
          .match(SnapshotMultiple, { ...keyOf(attempt), at: saved, count, value, variable })
          .find({ count, value, variable });
      }),
    ordered: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { saved } = g.v(SubmittedSave, "savedOrderedOf");
        const { place, value, variable } = g.v(SnapshotOrdered, "savedOrdered");

        return r
          .match(SubmittedSave, { ...keyOf(attempt), saved })
          .match(SnapshotOrdered, { ...keyOf(attempt), at: saved, place, value, variable })
          .find({ place, value, variable });
      }),
    record: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { saved } = g.v(SubmittedSave, "savedRecordOf");
        const { field, value, variable } = g.v(SnapshotRecord, "savedRecord");

        return r
          .match(SubmittedSave, { ...keyOf(attempt), saved })
          .match(SnapshotRecord, { ...keyOf(attempt), at: saved, field, value, variable })
          .find({ field, value, variable });
      }),
    single: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { saved } = g.v(SubmittedSave, "savedSingleOf");
        const { value, variable } = g.v(SnapshotSingle, "savedSingle");

        return r
          .match(SubmittedSave, { ...keyOf(attempt), saved })
          .match(SnapshotSingle, { ...keyOf(attempt), at: saved, value, variable })
          .find({ value, variable });
      }),
  } as const;

  return { saved: savedValues, state } as const;
};

/**
 * The processed attempt an attempt's grade followed: `state`, one row a graded attempt, by its
 * key, a {@link PriorGrade} (`#ledger/ledger.ts`) its two rules make, `first` where `GradedFirst`
 * holds its key, `after` with the predecessor's instant and its completion status where `GradedOn`
 * does ("One prior an attempt"); a read matches it at the attempt's key and puts it in its head.
 * `values` reads the predecessor's values by cardinality, each a set to attach under a row that
 * carries the attempt's key, empty for a first.
 *
 * @param delivery - The Delivery level.
 * @returns The state's read and the predecessor's values' reads.
 */
const priorOf = (delivery: DeliveryLevel) => {
  const {
    GradedFirst,
    GradedOn,
    ProcessedAttempt,
    SnapshotMultiple,
    SnapshotOrdered,
    SnapshotRecord,
    SnapshotSingle,
  } = delivery.relations;

  const state = g
    .query(delivery)
    .rule((r) => {
      const { at, child, package: pkg, path, stage } = g.v(GradedFirst, "firstGraded");

      return r
        .match(GradedFirst, { at, child, package: pkg, path, stage })
        .find({ at, child, package: pkg, path, stage, state: PriorGrade.make("first", {}) });
    })
    .rule((r) => {
      const { at, child, package: pkg, path, prior, stage } = g.v(GradedOn, "laterGraded");
      const { completionStatus } = g.v(ProcessedAttempt, "priorProcessed");

      return r
        .match(GradedOn, { at, child, package: pkg, path, prior, stage })
        .match(ProcessedAttempt, { at: prior, child, completionStatus, package: pkg, path, stage })
        .find({
          at,
          child,
          package: pkg,
          path,
          stage,
          state: PriorGrade.make("after", { at: prior, completionStatus }),
        });
    });

  const values = {
    multiple: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { prior } = g.v(GradedOn, "priorMultipleOf");
        const { count, value, variable } = g.v(SnapshotMultiple, "priorMultiple");

        return r
          .match(GradedOn, { ...keyOf(attempt), prior })
          .match(SnapshotMultiple, { ...keyOf(attempt), at: prior, count, value, variable })
          .find({ count, value, variable });
      }),
    ordered: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { prior } = g.v(GradedOn, "priorOrderedOf");
        const { place, value, variable } = g.v(SnapshotOrdered, "priorOrdered");

        return r
          .match(GradedOn, { ...keyOf(attempt), prior })
          .match(SnapshotOrdered, { ...keyOf(attempt), at: prior, place, value, variable })
          .find({ place, value, variable });
      }),
    record: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { prior } = g.v(GradedOn, "priorRecordOf");
        const { field, value, variable } = g.v(SnapshotRecord, "priorRecord");

        return r
          .match(GradedOn, { ...keyOf(attempt), prior })
          .match(SnapshotRecord, { ...keyOf(attempt), at: prior, field, value, variable })
          .find({ field, value, variable });
      }),
    single: (attempt: AttemptTerms) =>
      g.query(delivery).rule((r) => {
        const { prior } = g.v(GradedOn, "priorSingleOf");
        const { value, variable } = g.v(SnapshotSingle, "priorSingle");

        return r
          .match(GradedOn, { ...keyOf(attempt), prior })
          .match(SnapshotSingle, { ...keyOf(attempt), at: prior, value, variable })
          .find({ value, variable });
      }),
  } as const;

  return { state, values } as const;
};

/**
 * The rows a rebuild of a sitting's grades reads, attached under a row that carries the sitting's
 * key, each attempt once: each attempt of it waiting on a demand (`ApplicationDemand`, not
 * processed: an individual part's answer, or a member a part's end closed); each attempt processed
 * since that a part's end wrote (an attempt at the instant of its own part's end, `PartEnd`) or
 * read as pending (`EndPending`). Each by its key, with the end of its own part at its instant
 * (`ends`, the part's place: an attempt that end wrote, or the answer whose move ended it), the
 * ends that read it as pending (`pendingIn`, each the part's place), where its processing stands
 * (`processing`, `#ledger/attempt-rows.ts` processingOf, in the head) and the applications its
 * grade demanded (`demands`, kept once it completes),
 * what its grade read (its `GradedRead`, matched at its key, every graded attempt holding one,
 * "Graded on a read": its read's instant `readAt`, presented time `duration` and input's digest
 * `inputDigest`, which tells the grade it was of: its answer's, or a part's end's, by that end's
 * `EndRead`), the processed attempt it followed or none (`prior`, in the head, {@link priorOf},
 * with that attempt's values attached as `priorSingle` and its kin), what it submitted
 * (`submission`, in the head, {@link submissionOf}, a save's values attached as `savedSingle` and
 * its kin), its own
 * values (an answer's responses as graded), the attempts `numAttempts` counted before it (`count`)
 * and the replies recorded of its applications (`evaluations`), each with its instant, the
 * feedback recorded with each (`feedbacks`), the operators a decline was recorded of (`declines`),
 * and each application's maximum its grade stored with its operator's `definition`, as its
 * document stores it (`maximums`).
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
    EndPending,
    GradedRead,
    OperatorDecline,
    OperatorEvaluation,
    OperatorFeedback,
    PartEnd,
    ProcessedAttempt,
    ResponseSnapshot,
    TestMember,
    TestSession,
  } = delivery.relations;
  const { attempt } = attemptRowsOf(delivery);
  const processing = processingOf(delivery);
  const submission = submissionOf(delivery);
  const priors = priorOf(delivery);

  return (sitting: SittingTerms) =>
    g
      .query(delivery)
      .rule((r) => {
        const { at, child, package: pkg, path, stage } = g.v(ApplicationDemand, "pending");
        const { duration, inputDigest, readAt } = g.v(GradedRead, "pendingRead");
        const { state: processed } = g.v(processing, "pendingProcessing");
        const { state: submitted } = g.v(submission.state, "pendingSubmission");
        const { state: prior } = g.v(priors.state, "pendingPrior");

        return r
          .match(ApplicationDemand, { at, child, package: pkg, path, stage })
          .match(GradedRead, {
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            readAt,
            stage,
          })
          .match(processing, { at, child, package: pkg, path, stage, state: processed })
          .match(submission.state, { at, child, package: pkg, path, stage, state: submitted })
          .match(priors.state, { at, child, package: pkg, path, stage, state: prior })
          .where(
            r.eq(child, sitting.child),
            r.eq(stage, sitting.stage),
            r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          )
          .find({
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            prior,
            processing: processed,
            readAt,
            stage,
            submission: submitted,
          });
      })
      .rule((r) => {
        const { at, child, stage, part } = g.v(PartEnd, "ending");
        const { package: pkg, path } = g.v(ResponseSnapshot, "endAttempt");
        const { package: testPackage, path: test } = g.v(TestSession, "endTest");
        const { duration, inputDigest, readAt } = g.v(GradedRead, "endRead");
        const { state: processed } = g.v(processing, "endProcessing");
        const { state: submitted } = g.v(submission.state, "endSubmission");
        const { state: prior } = g.v(priors.state, "endPrior");

        return r
          .match(PartEnd, { at, child, part, stage })
          .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
          .match(TestSession, { child, package: testPackage, path: test, stage })
          .match(TestMember, {
            document: path,
            itemPackage: pkg,
            package: testPackage,
            part,
            path: test,
          })
          .match(ProcessedAttempt, { at, child, package: pkg, path, stage })
          .match(GradedRead, {
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            readAt,
            stage,
          })
          .match(processing, { at, child, package: pkg, path, stage, state: processed })
          .match(submission.state, { at, child, package: pkg, path, stage, state: submitted })
          .match(priors.state, { at, child, package: pkg, path, stage, state: prior })
          .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
          .find({
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            prior,
            processing: processed,
            readAt,
            stage,
            submission: submitted,
          });
      })
      .rule((r) => {
        const { at, child, package: pkg, path, stage } = g.v(EndPending, "endPending");
        const { duration, inputDigest, readAt } = g.v(GradedRead, "endPendingRead");
        const { state: processed } = g.v(processing, "endPendingProcessing");
        const { state: submitted } = g.v(submission.state, "endPendingSubmission");
        const { state: prior } = g.v(priors.state, "endPendingPrior");

        return r
          .match(EndPending, { at, child, package: pkg, path, stage })
          .match(ProcessedAttempt, { at, child, package: pkg, path, stage })
          .match(GradedRead, {
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            readAt,
            stage,
          })
          .match(processing, { at, child, package: pkg, path, stage, state: processed })
          .match(submission.state, { at, child, package: pkg, path, stage, state: submitted })
          .match(priors.state, { at, child, package: pkg, path, stage, state: prior })
          .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
          .find({
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            prior,
            processing: processed,
            readAt,
            stage,
            submission: submitted,
          });
      })
      .attach(
        "ends",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { part } = g.v(PartEnd, "ownEnd");
            const { package: testPackage, path: test } = g.v(TestSession, "ownTest");

            return r
              .match(PartEnd, {
                at: pending.at,
                child: pending.child,
                part,
                stage: pending.stage,
              })
              .match(TestSession, {
                child: pending.child,
                package: testPackage,
                path: test,
                stage: pending.stage,
              })
              .match(TestMember, {
                document: pending.path,
                itemPackage: pending.package,
                package: testPackage,
                part,
                path: test,
              })
              .find({ part });
          }),
        "array",
      )
      .attach(
        "pendingIn",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { part } = g.v(EndPending, "pendingEnd");

            return r
              .match(EndPending, {
                at: pending.at,
                child: pending.child,
                package: pending.package,
                part,
                path: pending.path,
                stage: pending.stage,
              })
              .find({ part });
          }),
        "array",
      )
      .attach("demands", attempt.demands, "array")
      .attach("priorSingle", priors.values.single, "array")
      .attach("priorMultiple", priors.values.multiple, "array")
      .attach("priorOrdered", priors.values.ordered, "array")
      .attach("priorRecord", priors.values.record, "array")
      .attach("savedSingle", submission.saved.single, "array")
      .attach("savedMultiple", submission.saved.multiple, "array")
      .attach("savedOrdered", submission.saved.ordered, "array")
      .attach("savedRecord", submission.saved.record, "array")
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
        "declines",
        (pending) =>
          g.query(delivery).rule((r) => {
            const { operator } = g.v(OperatorDecline, "pendingDecline");

            return r
              .match(OperatorDecline, {
                at: pending.at,
                child: pending.child,
                operator,
                package: pending.package,
                path: pending.path,
                stage: pending.stage,
              })
              .find({ operator });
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
 * The reads an end's read attaches beside its parts: the members, the save, attempt, count,
 * duration, context and pending rows of the sitting its row carries, which the CAT read attaches
 * too, for the run of the test's outcome processing a submission's report carries
 * (`#ledger/cat-reads.ts`), each member's latest attempt with where its processing stands and
 * what it submitted in its head (`processing`, `submission`) and its own and its submitted
 * save's values attached.
 *
 * @param delivery - The Delivery level.
 * @returns Each attachment's read, by its name.
 */
export const endReadsOf = (delivery: DeliveryLevel) => {
  const { LatestAttempt } = delivery.relations;
  const { closing } = closeReadsOf(delivery);
  const { attempt } = attemptRowsOf(delivery);
  const processing = processingOf(delivery);
  const submission = submissionOf(delivery);
  const {
    contextsOf,
    countsOf,
    durationsOf,
    fedItemsOf,
    fedTestOf,
    membersOf,
    partsOf,
    sittingAt,
    unselectedOf,
  } = sittingReadsOf(delivery);

  return {
    attempts: (sitting: SittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "endLatest");
          const { state: processed } = g.v(processing, "endLatestProcessing");
          const { state: submitted } = g.v(submission.state, "endLatestSubmission");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .match(processing, { at, child, package: pkg, path, stage, state: processed })
            .match(submission.state, { at, child, package: pkg, path, stage, state: submitted })
            .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
            .find({
              at,
              child,
              package: pkg,
              path,
              processing: processed,
              stage,
              submission: submitted,
            });
        })
        .attach("single", attempt.single, "array")
        .attach("multiple", attempt.multiple, "array")
        .attach("ordered", attempt.ordered, "array")
        .attach("record", attempt.record, "array")
        .attach("savedSingle", submission.saved.single, "array")
        .attach("savedMultiple", submission.saved.multiple, "array")
        .attach("savedOrdered", submission.saved.ordered, "array")
        .attach("savedRecord", submission.saved.record, "array"),
    closing,
    contextsOf,
    countsOf,
    durationsOf,
    fedItemsOf,
    fedTestOf,
    membersOf,
    partsOf,
    pending: pendingRowsOf(delivery),
    saved: savedRowsOf(delivery),
    sittingAt,
    unselectedOf,
  } as const;
};

/**
 * The parts an end through the part `through` names (its `qti-test-part` identifier) would end in
 * the sitting `child` and `stage` name, by their places: every part of its test up to and
 * including that one that has not ended (`#ledger/sitting-programs.ts` endPart's).
 *
 * @param delivery - The Delivery level.
 * @returns The query, over the parameters `child`, `stage` and `through`.
 */
const partsThroughOf = (delivery: DeliveryLevel) => {
  const { PartEnd, TestPart, TestSession } = delivery.relations;

  return g.query(delivery).rule((r) => {
    const child = r.param("child", LearnerId);
    const stage = r.param("stage", SittingKey);
    const { package: pkg, path: test } = g.v(TestSession, "endingTest");
    const { start: through } = g.v(TestPart, "endingThrough");
    const { start: part } = g.v(TestPart, "endingPart");

    return r
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestPart, {
        package: pkg,
        part: r.param("through", QtiIdentifier),
        path: test,
        start: through,
      })
      .match(TestPart, { package: pkg, path: test, start: part })
      .where(r.le(part, through), r.not(PartEnd, { child, part, stage }))
      .find({ child, part, stage });
  });
};

/**
 * The parts a move to the member whose item ref `next` names would end in the sitting `child` and
 * `stage` name, by their places: every part of its test before that member's part that has not
 * ended (`#ledger/sitting-programs.ts` crossedParts).
 *
 * @param delivery - The Delivery level.
 * @returns The query, over the parameters `child`, `stage` and `next`.
 */
const partsBeforeOf = (delivery: DeliveryLevel) => {
  const { PartEnd, TestMember, TestPart, TestSession } = delivery.relations;

  return g.query(delivery).rule((r) => {
    const child = r.param("child", LearnerId);
    const stage = r.param("stage", SittingKey);
    const { package: pkg, path: test } = g.v(TestSession, "crossingTest");
    const { part: to } = g.v(TestMember, "crossingTo");
    const { start: part } = g.v(TestPart, "crossedPart");

    return r
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestMember, {
        item: r.param("next", QtiIdentifier),
        package: pkg,
        part: to,
        path: test,
      })
      .match(TestPart, { package: pkg, path: test, start: part })
      .where(r.lt(part, to), r.not(PartEnd, { child, part, stage }))
      .find({ child, part, stage });
  });
};

/**
 * Whether a move to the member whose item ref the call's `item` names ends a part in the sitting
 * `child` and `stage` name: the parts it would end (`#ledger/sitting-programs.ts` crossedParts),
 * by place, read first, so a move that ends none reads nothing more (its graded write is the move
 * alone): one key probe of the sitting's test and of the member's item ref, and one of each
 * earlier part's end.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `child`, `stage` and `item`.
 */
export const moveEndingOf = (delivery: DeliveryLevel) => {
  const before = partsBeforeOf(delivery);

  return g.query(delivery).rule((r) => {
    const ending = before.bind({
      child: r.param("child", LearnerId),
      next: r.param("item", QtiIdentifier),
      stage: r.param("stage", SittingKey),
    });
    const { child, part, stage } = g.v(ending, "crossing");

    return r.match(ending, { child, part, stage }).find({ part });
  });
};

/**
 * Whether an answer or a skip of the member whose item ref the call's `item` names, moving on to
 * the member `next` names, ends a part in the sitting `child` and `stage` name: the parts the move
 * would end, by place ({@link moveEndingOf}), where the member answered is of an individual part,
 * as the answer's move ends them (`#ledger/sitting-programs.ts` answerAttempt); none where it is of
 * a simultaneous part, whose answer is no submission and whose move ends no part (Table 5.159.5,
 * "Submitted together" refusing its attempt alone).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `child`, `stage`, `item` and `next`.
 */
export const answerEndingOf = (delivery: DeliveryLevel) => {
  const { SubmissionMode, TestMember, TestPart, TestSession } = delivery.relations;
  const before = partsBeforeOf(delivery);

  return g.query(delivery).rule((r) => {
    const child = r.param("child", LearnerId);
    const stage = r.param("stage", SittingKey);
    const ending = before.bind({ child, next: r.param("next", QtiIdentifier), stage });
    const { part } = g.v(ending, "crossing");
    const { package: pkg, path: test } = g.v(TestSession, "answeredTest");
    const { part: answered } = g.v(TestMember, "answeredMember");

    return r
      .match(ending, { child, part, stage })
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestMember, {
        item: r.param("item", QtiIdentifier),
        package: pkg,
        part: answered,
        path: test,
      })
      .match(TestPart, {
        package: pkg,
        path: test,
        start: answered,
        submission: SubmissionMode.handle("individual"),
      })
      .find({ part });
  });
};

/**
 * An end's read over a Delivery level: the call's sitting as the grade of an end through the part
 * the call's `part` names reads it, its `ending` the parts that end would end
 * (`#ledger/sitting-programs.ts` endPart).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`, its `part` and its `readAt`.
 */
export const endInputsOf = (delivery: DeliveryLevel) => {
  const { TestSession, TestVisit } = delivery.relations;
  const reads = endReadsOf(delivery);
  const through = partsThroughOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(TestSession, "endTest");
      const { at: started } = g.v(TestVisit, "firstVisit");

      return r
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestVisit, { at: started, child, k: 0n, stage })
        .find({
          child,
          package: pkg,
          readAt: r.param("readAt", g.int8),
          seed,
          stage,
          started,
          test,
          through: r.param("part", QtiIdentifier),
        });
    })
    .attach("members", reads.membersOf, "array")
    .attach("unselected", reads.unselectedOf, "array")
    .attach("parts", reads.partsOf, "array")
    .attach(
      "ending",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const ending = through.bind({
            child: sitting.child,
            stage: sitting.stage,
            through: sitting.through,
          });
          const { part } = g.v(ending, "ending");

          return r
            .match(ending, { child: sitting.child, part, stage: sitting.stage })
            .find({ part });
        }),
      "array",
    )
    .attach(
      "closing",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const now = reads.closing.bind({
            parts: through.bind({
              child: sitting.child,
              stage: sitting.stage,
              through: sitting.through,
            }),
            sittings: reads.sittingAt.bind({ child: sitting.child, stage: sitting.stage }),
          });
          const { package: pkg, path } = g.v(now, "closing");

          return r
            .match(now, { child: sitting.child, package: pkg, path, stage: sitting.stage })
            .find({ package: pkg, path });
        }),
      "array",
    )
    .attach("saves", reads.saved, "array")
    .attach("attempts", reads.attempts, "array")
    .attach("counts", reads.countsOf, "array")
    .attach("durations", reads.durationsOf, "array")
    .attach("contexts", reads.contextsOf, "array")
    .attach("fedTest", reads.fedTestOf, "array")
    .attach("fedItems", reads.fedItemsOf, "array")
    .attach("pending", reads.pending, "array");
};

/**
 * A move's read over a Delivery level: the call's sitting as the grade of a move to the member
 * whose item ref the call's `item` names reads it, its `ending` the parts the move would end, every
 * unended part before the member's (`#ledger/sitting-programs.ts` crossedParts): a presentation's
 * (`presentGraded`), and an answer's or a skip's with its `next` (`#ledger/grading/answer.ts`).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`, its `item` and its `readAt`.
 */
export const moveInputsOf = (delivery: DeliveryLevel) => {
  const { TestSession, TestVisit } = delivery.relations;
  const reads = endReadsOf(delivery);
  const before = partsBeforeOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(TestSession, "moveTest");
      const { at: started } = g.v(TestVisit, "moveVisit");

      return r
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestVisit, { at: started, child, k: 0n, stage })
        .find({
          child,
          next: r.param("item", QtiIdentifier),
          package: pkg,
          readAt: r.param("readAt", g.int8),
          seed,
          stage,
          started,
          test,
        });
    })
    .attach("members", reads.membersOf, "array")
    .attach("unselected", reads.unselectedOf, "array")
    .attach("parts", reads.partsOf, "array")
    .attach(
      "ending",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const ending = before.bind({
            child: sitting.child,
            next: sitting.next,
            stage: sitting.stage,
          });
          const { part } = g.v(ending, "ending");

          return r
            .match(ending, { child: sitting.child, part, stage: sitting.stage })
            .find({ part });
        }),
      "array",
    )
    .attach(
      "closing",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const now = reads.closing.bind({
            parts: before.bind({ child: sitting.child, next: sitting.next, stage: sitting.stage }),
            sittings: reads.sittingAt.bind({ child: sitting.child, stage: sitting.stage }),
          });
          const { package: pkg, path } = g.v(now, "closing");

          return r
            .match(now, { child: sitting.child, package: pkg, path, stage: sitting.stage })
            .find({ package: pkg, path });
        }),
      "array",
    )
    .attach("saves", reads.saved, "array")
    .attach("attempts", reads.attempts, "array")
    .attach("counts", reads.countsOf, "array")
    .attach("durations", reads.durationsOf, "array")
    .attach("contexts", reads.contextsOf, "array")
    .attach("fedTest", reads.fedTestOf, "array")
    .attach("fedItems", reads.fedItemsOf, "array")
    .attach("pending", reads.pending, "array");
};

/**
 * The reads an answer read attaches under an item session's row, by its key: its attempts
 * `numAttempts` counts (`countOf`, one row) and its presented time (`durationOf`), a member's and
 * an item stage's session alike.
 *
 * @param delivery - The Delivery level.
 * @returns The two attachments' reads.
 */
const sessionReadsOf = (delivery: DeliveryLevel) => {
  const { CountedAttempt, ItemDuration } = delivery.relations;

  return {
    countOf: (session: SessionTerms) =>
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
    durationOf: (session: SessionTerms) =>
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
  } as const;
};

/**
 * The answer read over a Delivery level: one item session's, the one an answer to the call's `item`
 * in the call's sitting is given in (`#ledger/sitting-programs.ts` responseTarget, so a
 * session that takes no other attempt reads no row and its answer writes nothing). Its row: the
 * sitting's key, its test and decision seed, the session's item document, its item ref and its
 * place, and the read's instant. Attached to it: the test's members, whose programs the test's
 * compiles from (whose item refs state each member's `validate-responses`), the session's
 * `attempts` (its latest attempt, at most one row), its `count`
 * and its `duration`, and the sitting's `contexts`.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`, its `item` and its `readAt`.
 */
export const answerInputsOf = (delivery: DeliveryLevel) => {
  const { TestMember, TestSession } = delivery.relations;
  const attempts = attemptRowsOf(delivery);
  const session = sessionReadsOf(delivery);
  const { responseTarget } = sittingProgramsOf(delivery);
  const { contextsOf, membersOf, sittingAt } = sittingReadsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const target = responseTarget.bind({
        item: r.param("item", QtiIdentifier),
        sittings: sittingAt.bind({
          child: r.param("child", LearnerId),
          stage: r.param("stage", SittingKey),
        }),
      });
      const { child, stage, package: pkg, path } = g.v(target, "answered");
      const { package: testPackage, path: test, seed } = g.v(TestSession, "answerTest");
      const { item, start } = g.v(TestMember, "answeredMember");

      return r
        .match(target, { child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, seed, stage })
        .match(TestMember, {
          document: path,
          item,
          itemPackage: pkg,
          package: testPackage,
          path: test,
          start,
        })
        .where(r.eq(item, r.param("item", QtiIdentifier)))
        .find({
          child,
          item,
          package: pkg,
          path,
          readAt: r.param("readAt", g.int8),
          seed,
          stage,
          start,
          test,
          testPackage,
        });
    })
    .attach("members", membersOf, "array")
    .attach("attempts", attempts.session, "array")
    .attach("count", session.countOf, "array")
    .attach("duration", session.durationOf, "array")
    .attach("contexts", contextsOf, "array");
};

/**
 * The item-stage answer read over a Delivery level: the item session of the call's `package` and
 * `path` in the call's sitting, `child` and `stage`, that is an item stage (`ItemStage`) and takes
 * another attempt (`ItemSessionOpen`, under the stage's `StageControl`), so a session that takes no
 * other attempt reads no row and its answer writes nothing (`#ledger/grading/writes.ts`
 * itemAnswerGradedOf). Its row: the stage's key, the item's package and document, the stage's
 * decision seed and the read's instant. Attached to it, as the sitting answer read attaches them
 * ({@link answerInputsOf}): the session's `attempts` (its latest attempt, at most one row), its
 * `count` and its `duration`, and the stage's `contexts`.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `child`, `stage`, `package`, `path` and `readAt`.
 */
export const itemAnswerInputsOf = (delivery: DeliveryLevel) => {
  const { ItemSessionOpen, ItemStage } = delivery.relations;
  const attempts = attemptRowsOf(delivery);
  const session = sessionReadsOf(delivery);
  const { contextsOf } = sittingReadsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const pkg = r.param("package", ItemStage.fields.package);
      const path = r.param("path", ItemStage.fields.path);
      const { seed } = g.v(ItemStage, "answeredStage");

      return r
        .match(ItemStage, { child, package: pkg, path, seed, stage })
        .match(ItemSessionOpen, { child, package: pkg, path, stage })
        .find({ child, package: pkg, path, readAt: r.param("readAt", g.int8), seed, stage });
    })
    .attach("attempts", attempts.session, "array")
    .attach("count", session.countOf, "array")
    .attach("duration", session.durationOf, "array")
    .attach("contexts", contextsOf, "array");
};

/**
 * The completion read over a Delivery level: a sitting whose recorded replies may complete a
 * pending grade, as its grades read it (`#ledger/grading/completion.ts`). Its row: the sitting's
 * key, its test and decision seed and the instant its first candidate session began. Attached: the
 * test's members and the pool items the sitting never placed (`unselected`), its parts, the context
 * values, the variables CAT 1.0 engines fed (`fedTest`, `fedItems`), the attempts a rebuild
 * regrades (`pending`, with what each's grade read), each part's end's read (`ends`: `EndRead`,
 * with the end's instant), and, where the sitting has ended, each item session's presented time its
 * end's grade read (`endDurations`) and each item session's latest processed attempt, at or before
 * the sitting's end since no attempt follows it ("Ended part never saved"), with its values, its
 * submission and the attempts counted up to it (`carried`).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`.
 */
export const evaluationInputsOf = (delivery: DeliveryLevel) => {
  const {
    CountedAttempt,
    EndDuration,
    EndRead,
    LatestProcessed,
    PartEnd,
    ProcessedAttempt,
    TestSession,
    TestVisit,
  } = delivery.relations;
  const { attempt } = attemptRowsOf(delivery);
  const submission = submissionOf(delivery);
  const { contextsOf, fedItemsOf, fedTestOf, membersOf, partsOf, unselectedOf } =
    sittingReadsOf(delivery);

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
    .attach("unselected", unselectedOf, "array")
    .attach("parts", partsOf, "array")
    .attach("contexts", contextsOf, "array")
    .attach("fedTest", fedTestOf, "array")
    .attach("fedItems", fedItemsOf, "array")
    .attach("pending", pendingRowsOf(delivery), "array")
    .attach(
      "ends",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const { inputDigest, part, readAt } = g.v(EndRead, "endRead");
          const { at } = g.v(PartEnd, "readEnd");

          return r
            .match(EndRead, {
              child: sitting.child,
              inputDigest,
              part,
              readAt,
              stage: sitting.stage,
            })
            .match(PartEnd, { at, child: sitting.child, part, stage: sitting.stage })
            .find({ at, inputDigest, part, readAt });
        }),
      "array",
    )
    .attach(
      "endDurations",
      (sitting) =>
        g.query(delivery).rule((r) => {
          const { micros, package: pkg, path } = g.v(EndDuration, "endDuration");

          return r
            .match(EndDuration, {
              child: sitting.child,
              micros,
              package: pkg,
              path,
              stage: sitting.stage,
            })
            .find({ micros, package: pkg, path });
        }),
      "array",
    )
    .attach(
      "carried",
      (sitting) =>
        g
          .query(delivery)
          .rule((r) => {
            const { at, child, package: pkg, path, stage } = g.v(LatestProcessed, "carried");
            const { completionStatus } = g.v(ProcessedAttempt, "carriedProcessed");
            const { state: submitted } = g.v(submission.state, "carriedSubmission");

            return r
              .match(LatestProcessed, { at, child, package: pkg, path, stage })
              .match(ProcessedAttempt, { at, child, completionStatus, package: pkg, path, stage })
              .match(submission.state, { at, child, package: pkg, path, stage, state: submitted })
              .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
              .find({
                at,
                child,
                completionStatus,
                package: pkg,
                path,
                stage,
                submission: submitted,
              });
          })
          .attach("savedSingle", submission.saved.single, "array")
          .attach("savedMultiple", submission.saved.multiple, "array")
          .attach("savedOrdered", submission.saved.ordered, "array")
          .attach("savedRecord", submission.saved.record, "array")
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
    );
};
