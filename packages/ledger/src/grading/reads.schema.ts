/**
 * What a TypeScript grade of a sitting's part ends reads (G5 §3, step 1): one served statement,
 * built over the application's source (`SittingsSource`, `SittingPartsSource`: its served query of
 * the session's own sittings, of their parts, and the layer they are declared at), at that layer,
 * its parameters the source's queries' and then its own. No read takes the learner in any form: its
 * learner is the session's, pinned through the binding (`#ledger/ledger.schema.ts` learnerPinOf),
 * and its sitting is the source's. Its instant, `readAt`, is the database's clock at the read, its
 * transaction's (H13: the database is the clock, no caller names a time), and the grade's
 * `duration` is graded against it (D4). Two reads, one a way a part ends: an end through the part
 * the call's `part` names ({@link endInputsOf}), and a move to the member its `item` names, which
 * ends every part it leaves ({@link moveInputsOf}).
 *
 * The sitting's row: its key, its learner, its test, its decision's seed, the instant its first
 * candidate session began and the read's instant. Attached to it, each keyed by the sitting:
 *
 * - `members`: its test's members, each by its item document, its item ref's identifier and place;
 * - `unselected`: the pool items of its test's adaptive sections it never placed, by item document:
 *   items no engine of its selected, which are no members of the sitting (reading
 *   `cat-selected-presented`), so its grade reads nothing of them;
 * - `parts`: its test's parts, each by its identifier and place;
 * - `ending`: the parts the end or the move would end now, each unended, by place;
 * - `closing`: the members their ends would submit now (`#ledger/sitting-queries.ts` closingOf, the
 *   close rule the write holds its attempts to), by item document;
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
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import { attemptRowsOf, processingOf } from "#ledger/attempt-rows.schema.ts";
import { learnerPinOf, PriorGrade, Submission } from "#ledger/ledger.schema.ts";
import type { AttemptKey as AttemptTerms, SessionTerms } from "#ledger/attempt-rows.schema.ts";
import { savedRowsOf } from "#ledger/saved-rows.schema.ts";
import type { SittingTerms } from "#ledger/saved-rows.schema.ts";
import { responseTargetOf } from "#ledger/sitting-programs.schema.ts";
import type { DeliveryLevel, DeliveryRead } from "#ledger/sitting-programs.schema.ts";
import type { SittingKey } from "#ledger/keys.schema.ts";
import { closingOf, latestSavesOf } from "#ledger/sitting-queries.schema.ts";
import type { SittingPartsSource, SittingsSource } from "#ledger/sittings-query.schema.ts";
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import { SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";

/**
 * The reads a grade attaches under a sitting's row, keyed by the sitting, and an application's own
 * sitting read attaches to open a member as the grade takes it (`#ledger/grading/open.ts`
 * openSittingItem: `membersOf` and `contextsOf`).
 *
 * @param delivery - The Delivery level.
 * @returns Each attached read: the test's members and parts, every item session's attempt count
 *   and presented time, the context values, and the variables CAT 1.0 engines fed, the test's and
 *   its items', each at its latest feed's values.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const sittingReadsOf = perLevel((delivery: DeliveryLevel) => {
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

  const membersOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c.rule((r) => {
      const { package: pkg, path: test } = r.vars({ memberTest: TestSession }).memberTest;
      const { document, item, itemPackage, start } = r.vars({ member: TestMember }).member;

      return r
        .atom(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .atom(TestMember, { document, item, itemPackage, package: pkg, path: test, start })
        .project({ item, package: itemPackage, path: document, start });
    });

  /**
   * Each pool item of an adaptive section of the sitting's test (`AdaptivePoolItem`) the sitting
   * never placed (`MemberPlace`), by its item document: one its engine never selected, which no
   * write presented, so it is no member of the sitting and holds no item session.
   */
  const unselectedOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c.rule((r) => {
      const { package: pkg, path: test } = r.vars({ unselectedTest: TestSession }).unselectedTest;
      const { document, itemPackage } = r.vars({ unselected: AdaptivePoolItem }).unselected;

      return r
        .atom(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .atom(AdaptivePoolItem, { document, itemPackage, package: pkg, path: test })
        .select(
          r.antijoin(MemberPlace, {
            child: sitting.child,
            package: itemPackage,
            path: document,
            stage: sitting.stage,
          }),
        )
        .project({ package: itemPackage, path: document });
    });

  const partsOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c.rule((r) => {
      const { package: pkg, path: test } = r.vars({ partTest: TestSession }).partTest;
      const { part, start } = r.vars({ testPart: TestPart }).testPart;

      return r
        .atom(TestSession, {
          child: sitting.child,
          package: pkg,
          path: test,
          stage: sitting.stage,
        })
        .atom(TestPart, { package: pkg, part, path: test, start })
        .project({ part, start });
    });

  const countsOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c.rule((r) => {
      const { package: pkg, path, at } = r.vars({ counted: CountedAttempt }).counted;

      return r
        .atom(CountedAttempt, {
          at,
          child: sitting.child,
          package: pkg,
          path,
          stage: sitting.stage,
        })
        .project({ count: r.count(), package: pkg, path });
    });

  const durationsOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c.rule((r) => {
      const { package: pkg, path, micros } = r.vars({ duration: ItemDuration }).duration;

      return r
        .atom(ItemDuration, {
          child: sitting.child,
          micros,
          package: pkg,
          path,
          stage: sitting.stage,
        })
        .project({ micros, package: pkg, path });
    });

  const contextsOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c.rule((r) => {
      const { identifier, value } = r.vars({ context: SessionContext }).context;

      return r
        .atom(SessionContext, { child: sitting.child, identifier, stage: sitting.stage, value })
        .project({ identifier, value });
    });

  /**
   * Each test variable a CAT 1.0 engine fed the sitting (`CatTestOutcomeLatest`), by its
   * identifier (`target`), with its latest feed's values, each by its place `v` from 0
   * (`CatOutcomeValue`), and their record fields (`CatOutcomeValueField`): its value in force
   * (reading `cat-engine-value-in-force`).
   */
  const fedTestOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c
      .rule((r) => {
        const { child, o, s, section, stage, target } = r.vars({
          fedTest: CatTestOutcomeLatest,
        }).fedTest;

        return r
          .atom(CatTestOutcomeLatest, { child, o, s, section, stage, target })
          .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
          .project({ child, o, s, section, stage, target });
      })
      .nest(
        {
          values: (q, fed) =>
            q.rule((r) => {
              const { v, value } = r.vars({ fedTestValue: CatOutcomeValue }).fedTestValue;

              return r
                .atom(CatOutcomeValue, {
                  child: fed.child,
                  o: fed.o,
                  s: fed.s,
                  section: fed.section,
                  stage: fed.stage,
                  v,
                  value,
                })
                .project({ v, value });
            }),
        },
        g.many,
      )
      .nest(
        {
          fields: (q, fed) =>
            q.rule((r) => {
              const { field, v } = r.vars({ fedTestField: CatOutcomeValueField }).fedTestField;

              return r
                .atom(CatOutcomeValueField, {
                  child: fed.child,
                  field,
                  o: fed.o,
                  s: fed.s,
                  section: fed.section,
                  stage: fed.stage,
                  v,
                })
                .project({ field, v });
            }),
        },
        g.many,
      );

  /**
   * Each item variable a CAT 1.0 engine fed the sitting (`CatItemOutcomeLatest`), by its item's
   * document (`path`) and its identifier (`target`), with its latest feed's values and their record
   * fields, as {@link fedTestOf} reads a test variable's.
   */
  const fedItemsOf = (c: DeliveryRead, sitting: SittingTerms) =>
    c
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
        } = r.vars({ fedItem: CatItemOutcomeLatest }).fedItem;

        return r
          .atom(CatItemOutcomeLatest, { child, o, package: pkg, path, s, section, stage, target })
          .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
          .project({ child, o, package: pkg, path, s, section, stage, target });
      })
      .nest(
        {
          values: (q, fed) =>
            q.rule((r) => {
              const { v, value } = r.vars({ fedItemValue: CatOutcomeValue }).fedItemValue;

              return r
                .atom(CatOutcomeValue, {
                  child: fed.child,
                  o: fed.o,
                  s: fed.s,
                  section: fed.section,
                  stage: fed.stage,
                  v,
                  value,
                })
                .project({ v, value });
            }),
        },
        g.many,
      )
      .nest(
        {
          fields: (q, fed) =>
            q.rule((r) => {
              const { field, v } = r.vars({ fedItemField: CatOutcomeValueField }).fedItemField;

              return r
                .atom(CatOutcomeValueField, {
                  child: fed.child,
                  field,
                  o: fed.o,
                  s: fed.s,
                  section: fed.section,
                  stage: fed.stage,
                  v,
                })
                .project({ field, v });
            }),
        },
        g.many,
      );

  const built = {
    contextsOf,
    countsOf,
    durationsOf,
    fedItemsOf,
    fedTestOf,
    membersOf,
    partsOf,
    unselectedOf,
  } as const;

  return declaring(built, []);
});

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
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const submissionOf = perLevel((delivery: DeliveryLevel) => {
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
    .query("submissionState", delivery.layer)
    .rule((r) => {
      const {
        at,
        child,
        package: pkg,
        path,
        saved,
        stage,
      } = r.vars({ savedAttempt: SubmittedSave }).savedAttempt;

      return r.atom(SubmittedSave, { at, child, package: pkg, path, saved, stage }).project({
        at,
        child,
        package: pkg,
        path,
        stage,
        state: Submission.make.save({ at: saved }),
      });
    })
    .rule((r) => {
      const {
        at,
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ defaultAttempt: DefaultSubmission }).defaultAttempt;

      return r
        .atom(DefaultSubmission, { at, child, package: pkg, path, stage })
        .project({ at, child, package: pkg, path, stage, state: Submission.make.default({}) });
    })
    .rule((r) => {
      const {
        at,
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ postedAttempt: ResponseSnapshot }).postedAttempt;

      return r
        .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .select(
          g.and(
            r.antijoin(SubmittedSave, { at, child, package: pkg, path, stage }),
            r.antijoin(DefaultSubmission, { at, child, package: pkg, path, stage }),
          ),
        )
        .project({ at, child, package: pkg, path, stage, state: Submission.make.posted({}) });
    });

  const savedValues = {
    multiple: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { saved } = r.vars({ savedMultipleOf: SubmittedSave }).savedMultipleOf;
        const { count, value, variable } = r.vars({
          savedMultiple: SnapshotMultiple,
        }).savedMultiple;

        return r
          .atom(SubmittedSave, { ...keyOf(attempt), saved })
          .atom(SnapshotMultiple, { ...keyOf(attempt), at: saved, count, value, variable })
          .project({ count, value, variable });
      }),
    ordered: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { saved } = r.vars({ savedOrderedOf: SubmittedSave }).savedOrderedOf;
        const { place, value, variable } = r.vars({ savedOrdered: SnapshotOrdered }).savedOrdered;

        return r
          .atom(SubmittedSave, { ...keyOf(attempt), saved })
          .atom(SnapshotOrdered, { ...keyOf(attempt), at: saved, place, value, variable })
          .project({ place, value, variable });
      }),
    record: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { saved } = r.vars({ savedRecordOf: SubmittedSave }).savedRecordOf;
        const { field, value, variable } = r.vars({ savedRecord: SnapshotRecord }).savedRecord;

        return r
          .atom(SubmittedSave, { ...keyOf(attempt), saved })
          .atom(SnapshotRecord, { ...keyOf(attempt), at: saved, field, value, variable })
          .project({ field, value, variable });
      }),
    single: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { saved } = r.vars({ savedSingleOf: SubmittedSave }).savedSingleOf;
        const { value, variable } = r.vars({ savedSingle: SnapshotSingle }).savedSingle;

        return r
          .atom(SubmittedSave, { ...keyOf(attempt), saved })
          .atom(SnapshotSingle, { ...keyOf(attempt), at: saved, value, variable })
          .project({ value, variable });
      }),
  } as const;

  const built = { saved: savedValues, state } as const;

  return declaring(built, [state]);
});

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
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const priorOf = perLevel((delivery: DeliveryLevel) => {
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
    .query("priorState", delivery.layer)
    .rule((r) => {
      const {
        at,
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ firstGraded: GradedFirst }).firstGraded;

      return r
        .atom(GradedFirst, { at, child, package: pkg, path, stage })
        .project({ at, child, package: pkg, path, stage, state: PriorGrade.make.first({}) });
    })
    .rule((r) => {
      const {
        at,
        child,
        package: pkg,
        path,
        prior,
        stage,
      } = r.vars({ laterGraded: GradedOn }).laterGraded;
      const { completionStatus } = r.vars({ priorProcessed: ProcessedAttempt }).priorProcessed;

      return r
        .atom(GradedOn, { at, child, package: pkg, path, prior, stage })
        .atom(ProcessedAttempt, { at: prior, child, completionStatus, package: pkg, path, stage })
        .project({
          at,
          child,
          package: pkg,
          path,
          stage,
          state: PriorGrade.make.after({ at: prior, completionStatus }),
        });
    });

  const values = {
    multiple: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { prior } = r.vars({ priorMultipleOf: GradedOn }).priorMultipleOf;
        const { count, value, variable } = r.vars({
          priorMultiple: SnapshotMultiple,
        }).priorMultiple;

        return r
          .atom(GradedOn, { ...keyOf(attempt), prior })
          .atom(SnapshotMultiple, { ...keyOf(attempt), at: prior, count, value, variable })
          .project({ count, value, variable });
      }),
    ordered: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { prior } = r.vars({ priorOrderedOf: GradedOn }).priorOrderedOf;
        const { place, value, variable } = r.vars({ priorOrdered: SnapshotOrdered }).priorOrdered;

        return r
          .atom(GradedOn, { ...keyOf(attempt), prior })
          .atom(SnapshotOrdered, { ...keyOf(attempt), at: prior, place, value, variable })
          .project({ place, value, variable });
      }),
    record: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { prior } = r.vars({ priorRecordOf: GradedOn }).priorRecordOf;
        const { field, value, variable } = r.vars({ priorRecord: SnapshotRecord }).priorRecord;

        return r
          .atom(GradedOn, { ...keyOf(attempt), prior })
          .atom(SnapshotRecord, { ...keyOf(attempt), at: prior, field, value, variable })
          .project({ field, value, variable });
      }),
    single: (c: DeliveryRead, attempt: AttemptTerms) =>
      c.rule((r) => {
        const { prior } = r.vars({ priorSingleOf: GradedOn }).priorSingleOf;
        const { value, variable } = r.vars({ priorSingle: SnapshotSingle }).priorSingle;

        return r
          .atom(GradedOn, { ...keyOf(attempt), prior })
          .atom(SnapshotSingle, { ...keyOf(attempt), at: prior, value, variable })
          .project({ value, variable });
      }),
  } as const;

  const built = { state, values } as const;

  return declaring(built, [state]);
});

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
 * and the replies recorded of its applications (`evaluations`), each with its instant, the levels
 * a levels reply judged (`levels`), the feedback recorded with each (`feedbacks`), and the
 * operators a decline was recorded of (`declines`).
 *
 * @param delivery - The Delivery level.
 * @returns The attachment, an `"array"` one.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const pendingRowsOf = perLevel((delivery: DeliveryLevel) => {
  const {
    ApplicationDemand,
    CountedAttempt,
    EndPending,
    GradedRead,
    OperatorDecline,
    OperatorEvaluation,
    OperatorFeedback,
    OperatorLevel,
    PartEnd,
    ProcessedAttempt,
    ResponseSnapshot,
    TestMember,
    TestSession,
  } = delivery.relations;
  const { attempt } = attemptRowsOf(delivery);
  const processing = processingOf("processing", delivery);
  const submission = submissionOf(delivery);
  const priors = priorOf(delivery);

  const built = (c: DeliveryRead, sitting: SittingTerms) =>
    c
      .rule((r, p) => {
        const {
          at,
          child,
          package: pkg,
          path,
          stage,
        } = r.vars({ pending: ApplicationDemand }).pending;
        const { duration, inputDigest, readAt } = r.vars({ pendingRead: GradedRead }).pendingRead;
        const { state: processed } = r.vars({
          pendingProcessing: processing.bind({}),
        }).pendingProcessing;
        const { state: submitted } = r.vars({
          pendingSubmission: submission.state.bind({}),
        }).pendingSubmission;
        const { state: prior } = r.vars({ pendingPrior: priors.state.bind({}) }).pendingPrior;

        return r
          .atom(ApplicationDemand, { at, child, package: pkg, path, stage })
          .atom(GradedRead, {
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            readAt,
            stage,
          })
          .atom(processing.bind({}), { at, child, package: pkg, path, stage, state: processed })
          .atom(submission.state.bind({}), {
            at,
            child,
            package: pkg,
            path,
            stage,
            state: submitted,
          })
          .atom(priors.state.bind({}), { at, child, package: pkg, path, stage, state: prior })
          .select(
            g.and(
              g.eq(child, sitting.child),
              g.eq(stage, sitting.stage),
              r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }),
            ),
          )
          .project({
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
      .rule((r, p) => {
        const { at, child, stage, part } = r.vars({ ending: PartEnd }).ending;
        const { package: pkg, path } = r.vars({ endAttempt: ResponseSnapshot }).endAttempt;
        const { package: testPackage, path: test } = r.vars({ endTest: TestSession }).endTest;
        const { duration, inputDigest, readAt } = r.vars({ endRead: GradedRead }).endRead;
        const { state: processed } = r.vars({ endProcessing: processing.bind({}) }).endProcessing;
        const { state: submitted } = r.vars({
          endSubmission: submission.state.bind({}),
        }).endSubmission;
        const { state: prior } = r.vars({ endPrior: priors.state.bind({}) }).endPrior;

        return r
          .atom(PartEnd, { at, child, part, stage })
          .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
          .atom(TestSession, { child, package: testPackage, path: test, stage })
          .atom(TestMember, {
            document: path,
            itemPackage: pkg,
            package: testPackage,
            part,
            path: test,
          })
          .atom(ProcessedAttempt, { at, child, package: pkg, path, stage })
          .atom(GradedRead, {
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            readAt,
            stage,
          })
          .atom(processing.bind({}), { at, child, package: pkg, path, stage, state: processed })
          .atom(submission.state.bind({}), {
            at,
            child,
            package: pkg,
            path,
            stage,
            state: submitted,
          })
          .atom(priors.state.bind({}), { at, child, package: pkg, path, stage, state: prior })
          .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
          .project({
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
      .rule((r, p) => {
        const {
          at,
          child,
          package: pkg,
          path,
          stage,
        } = r.vars({ endPending: EndPending }).endPending;
        const { duration, inputDigest, readAt } = r.vars({
          endPendingRead: GradedRead,
        }).endPendingRead;
        const { state: processed } = r.vars({
          endPendingProcessing: processing.bind({}),
        }).endPendingProcessing;
        const { state: submitted } = r.vars({
          endPendingSubmission: submission.state.bind({}),
        }).endPendingSubmission;
        const { state: prior } = r.vars({ endPendingPrior: priors.state.bind({}) }).endPendingPrior;

        return r
          .atom(EndPending, { at, child, package: pkg, path, stage })
          .atom(ProcessedAttempt, { at, child, package: pkg, path, stage })
          .atom(GradedRead, {
            at,
            child,
            duration,
            inputDigest,
            package: pkg,
            path,
            readAt,
            stage,
          })
          .atom(processing.bind({}), { at, child, package: pkg, path, stage, state: processed })
          .atom(submission.state.bind({}), {
            at,
            child,
            package: pkg,
            path,
            stage,
            state: submitted,
          })
          .atom(priors.state.bind({}), { at, child, package: pkg, path, stage, state: prior })
          .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
          .project({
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
      .nest(
        {
          ends: (c, pending) =>
            c.rule((r, p) => {
              const { part } = r.vars({ ownEnd: PartEnd }).ownEnd;
              const { package: testPackage, path: test } = r.vars({ ownTest: TestSession }).ownTest;

              return r
                .atom(PartEnd, {
                  at: pending.at,
                  child: pending.child,
                  part,
                  stage: pending.stage,
                })
                .atom(TestSession, {
                  child: pending.child,
                  package: testPackage,
                  path: test,
                  stage: pending.stage,
                })
                .atom(TestMember, {
                  document: pending.path,
                  itemPackage: pending.package,
                  package: testPackage,
                  part,
                  path: test,
                })
                .project({ part });
            }),
          pendingIn: (c, pending) =>
            c.rule((r, p) => {
              const { part } = r.vars({ pendingEnd: EndPending }).pendingEnd;

              return r
                .atom(EndPending, {
                  at: pending.at,
                  child: pending.child,
                  package: pending.package,
                  part,
                  path: pending.path,
                  stage: pending.stage,
                })
                .project({ part });
            }),
          demands: attempt.demands,
          priorSingle: priors.values.single,
          priorMultiple: priors.values.multiple,
          priorOrdered: priors.values.ordered,
          priorRecord: priors.values.record,
          savedSingle: submission.saved.single,
          savedMultiple: submission.saved.multiple,
          savedOrdered: submission.saved.ordered,
          savedRecord: submission.saved.record,
          single: attempt.single,
          multiple: attempt.multiple,
          ordered: attempt.ordered,
          record: attempt.record,
        },
        g.many,
      )
      .nest(
        {
          count: (c, pending) =>
            c.rule((r, p) => {
              const { at } = r.vars({ countedBefore: CountedAttempt }).countedBefore;

              return r
                .atom(CountedAttempt, {
                  at,
                  child: pending.child,
                  package: pending.package,
                  path: pending.path,
                  stage: pending.stage,
                })
                .select(g.lt(at, pending.at))
                .project({ count: r.count() });
            }),
        },
        g.one,
      )
      .nest(
        {
          evaluations: (c, pending) =>
            c.rule((r, p) => {
              const { evaluated, operator, reply } = r.vars({
                pendingReply: OperatorEvaluation,
              }).pendingReply;

              return r
                .atom(OperatorEvaluation, {
                  at: pending.at,
                  child: pending.child,
                  evaluated,
                  operator,
                  package: pending.package,
                  path: pending.path,
                  reply,
                  stage: pending.stage,
                })
                .project({ evaluated, operator, reply });
            }),
          levels: (c, pending) =>
            c.rule((r, p) => {
              const { criterion, evaluated, level, operator } = r.vars({
                pendingLevel: OperatorLevel,
              }).pendingLevel;

              return r
                .atom(OperatorLevel, {
                  at: pending.at,
                  child: pending.child,
                  criterion,
                  evaluated,
                  level,
                  operator,
                  package: pending.package,
                  path: pending.path,
                  stage: pending.stage,
                })
                .project({ criterion, evaluated, level, operator });
            }),
          declines: (c, pending) =>
            c.rule((r, p) => {
              const { operator } = r.vars({ pendingDecline: OperatorDecline }).pendingDecline;

              return r
                .atom(OperatorDecline, {
                  at: pending.at,
                  child: pending.child,
                  operator,
                  package: pending.package,
                  path: pending.path,
                  stage: pending.stage,
                })
                .project({ operator });
            }),
          feedbacks: (c, pending) =>
            c.rule((r, p) => {
              const { evaluated, feedback, operator } = r.vars({
                pendingFeedback: OperatorFeedback,
              }).pendingFeedback;

              return r
                .atom(OperatorFeedback, {
                  at: pending.at,
                  child: pending.child,
                  evaluated,
                  feedback,
                  operator,
                  package: pending.package,
                  path: pending.path,
                  stage: pending.stage,
                })
                .project({ evaluated, feedback, operator });
            }),
        },
        g.many,
      );

  return declaring(built, [attemptRowsOf(delivery), processing, submission, priors]);
});

/**
 * The reads an end's read attaches beside its parts and its close (a read's own, over its source,
 * {@link closingReadsOf}): the members, the save, attempt, count, duration, context and pending rows
 * of the sitting its row carries, which the CAT read attaches too, for the run of the test's
 * outcome processing a submission's report carries (`#ledger/cat-reads.ts`), each member's latest
 * attempt with where its processing stands and what it submitted in its head (`processing`,
 * `submission`) and its own and its submitted save's values attached.
 *
 * @param delivery - The Delivery level.
 * @returns Each attachment's read, by its name.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const endReadsOf = perLevel((delivery: DeliveryLevel) => {
  const { LatestAttempt } = delivery.relations;
  const { attempt } = attemptRowsOf(delivery);
  const processing = processingOf("processing", delivery);
  const submission = submissionOf(delivery);
  const {
    contextsOf,
    countsOf,
    durationsOf,
    fedItemsOf,
    fedTestOf,
    membersOf,
    partsOf,
    unselectedOf,
  } = sittingReadsOf(delivery);

  const built = {
    attempts: (c: DeliveryRead, sitting: SittingTerms) =>
      c
        .rule((r, p) => {
          const {
            at,
            child,
            package: pkg,
            path,
            stage,
          } = r.vars({ endLatest: LatestAttempt }).endLatest;
          const { state: processed } = r.vars({
            endLatestProcessing: processing.bind({}),
          }).endLatestProcessing;
          const { state: submitted } = r.vars({
            endLatestSubmission: submission.state.bind({}),
          }).endLatestSubmission;

          return r
            .atom(LatestAttempt, { at, child, package: pkg, path, stage })
            .atom(processing.bind({}), { at, child, package: pkg, path, stage, state: processed })
            .atom(submission.state.bind({}), {
              at,
              child,
              package: pkg,
              path,
              stage,
              state: submitted,
            })
            .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
            .project({
              at,
              child,
              package: pkg,
              path,
              processing: processed,
              stage,
              submission: submitted,
            });
        })
        .nest(
          {
            single: attempt.single,
            multiple: attempt.multiple,
            ordered: attempt.ordered,
            record: attempt.record,
            savedSingle: submission.saved.single,
            savedMultiple: submission.saved.multiple,
            savedOrdered: submission.saved.ordered,
            savedRecord: submission.saved.record,
          },
          g.many,
        ),
    contextsOf,
    countsOf,
    durationsOf,
    fedItemsOf,
    fedTestOf,
    membersOf,
    partsOf,
    pending: pendingRowsOf(delivery),
    saved: savedRowsOf(delivery),
    unselectedOf,
  } as const;

  return declaring(built, [
    attemptRowsOf(delivery),
    processing,
    submission,
    sittingReadsOf(delivery),
    built.pending,
    built.saved,
  ]);
});

/**
 * The tags of a sittings query's head (`#ledger/sitting-queries.schema.ts` sittingHeading):
 * `stage`, the sitting's key.
 */
type SittingTags = { readonly stage: (typeof SittingKey)["ty"] };

/**
 * The tags of a parts query's head (`#ledger/sitting-queries.schema.ts` partHeading): the sitting's
 * key and the part's place (`TestPart.start`).
 */
type PartTags = SittingTags & { readonly part: typeof g.natural.ty };

/**
 * A query's parameter declarations.
 */
type ParamsOf<Q> = Q extends { readonly params: infer P } ? P : never;

/**
 * The parameters a source's queries take: its sittings query's, then its parts query's where it has
 * one.
 */
type SourceParams<Source> = (Source extends { readonly sittings: infer S } ? ParamsOf<S> : never) &
  (Source extends { readonly parts: infer P } ? ParamsOf<P> : unknown);

/**
 * A read built over a source, its parameters typed as it is served: the source's queries', then its
 * own. Its rules are typed over its own alone ({@link openParams}), and its source's are bound by
 * name ({@link argsFrom}).
 */
type Over<Source, R extends g.AnyQueryProgram> = Omit<R, "params"> & {
  readonly params: {
    readonly [K in keyof (SourceParams<Source> & R["params"])]: (SourceParams<Source> &
      R["params"])[K];
  };
};

/**
 * The parameters a read over a source declares: its source's queries', each of its own name, so a
 * read binds each of them with its own parameter of that name, then the read's own. They are typed
 * as declaring none, so the read's rules are typed over its own parameters alone, whatever its
 * source's are; its served type states them ({@link Over}).
 *
 * @param source - The read's source.
 * @returns The source's parameter declarations, typed as none.
 */
const openParams = (source: {
  readonly parts?: g.AnyQueryProgram;
  readonly sittings: g.AnyQueryProgram;
}): g.NoParams => ({ ...source.sittings.params, ...source.parts?.params });

/**
 * The layer a read over a source is built at, typed as the Delivery level's: the source's layer is
 * the application's, standing above the Delivery level (metis's `Sitting` layer, where its sittings
 * query is declared), so a rule over it reads every relation the Delivery level holds and is typed
 * by them.
 *
 * @param source - The read's source.
 * @returns The source's layer.
 */
const layerOf = (source: { readonly layer: object }): DeliveryLevel["layer"] =>
  source.layer as DeliveryLevel["layer"];

/**
 * A query's arguments as a read over a source binds it: each of its parameters the reading rule's
 * term of the same name. A source's queries and every read built over them share their parameters
 * by name ({@link openParams}), so a read binds each with its own, or with a row's term it puts in
 * a parameter's place (`{ ...p, next: sitting.next }`).
 *
 * @param query - The query bound.
 * @param terms - The reading rule's terms, by parameter name.
 * @returns The arguments, typed as any query's (the names are checked where each read is built: a
 *   parameter the reading program lacks is unbound, which grizzle refuses, GZ0103).
 */
const argsFrom = (query: g.AnyQueryProgram, terms: object): never =>
  Object.fromEntries(
    Object.keys(query.params).map((name) => [name, Reflect.get(terms, name)]),
  ) as never;

/**
 * A source's sittings, as a read over it reads them: its sittings query bound by name ({@link
 * argsFrom}), each row a sitting of the session's own learner, by its key alone.
 *
 * @param source - The read's source.
 * @param terms - The reading rule's terms, by parameter name.
 * @returns The bound sittings.
 */
const boundSittings = (source: { readonly sittings: g.AnyQueryProgram }, terms: object) =>
  (source.sittings as unknown as g.Bindable<g.NoParams, SittingTags>).bind(
    argsFrom(source.sittings, terms),
  );

/**
 * A source's parts, as a read over it reads them: its parts query bound by name ({@link argsFrom}),
 * each row a part of one of the session's learner's sittings, by the sitting's key and the part's
 * place.
 *
 * @param source - The read's source.
 * @param terms - The reading rule's terms, by parameter name.
 * @returns The bound parts.
 */
const boundParts = (source: { readonly parts: g.AnyQueryProgram }, terms: object) =>
  (source.parts as unknown as g.Bindable<g.NoParams, PartTags>).bind(argsFrom(source.parts, terms));

/**
 * What a source's reads have built over a Delivery level, by the source's queries and the read's
 * name.
 */
const builtOver = new WeakMap<object, WeakMap<object, WeakMap<object, Map<string, unknown>>>>();

/**
 * The read of a name over a Delivery level and a source, built once: a read is a declaration, and
 * an installation holds one of a name (GZ0104), so every later call of that name over the same
 * level and the same sittings and parts queries answers the first's read
 * (`#ledger/declaring.schema.ts` perLevelNamed, by source).
 *
 * @param delivery - The Delivery level.
 * @param source - The read's source.
 * @param name - The read's name.
 * @param build - The read's builder.
 * @returns The read.
 */
const onceOver = <R>(
  delivery: DeliveryLevel,
  source: { readonly parts?: object; readonly sittings: object },
  name: string,
  build: () => R,
): R => {
  const bySittings =
    builtOver.get(delivery) ?? new WeakMap<object, WeakMap<object, Map<string, unknown>>>();
  builtOver.set(delivery, bySittings);
  const byParts = bySittings.get(source.sittings) ?? new WeakMap<object, Map<string, unknown>>();
  bySittings.set(source.sittings, byParts);
  const partsKey = source.parts ?? builtOver;
  const byName = byParts.get(partsKey) ?? new Map<string, unknown>();
  byParts.set(partsKey, byName);
  if (byName.has(name)) {
    return byName.get(name) as R;
  }
  const made = build();
  byName.set(name, made);

  return made;
};

/**
 * The learner of a read's rule, the session's own: the binding's mapping read at the session's
 * claim (`#ledger/ledger.schema.ts` learnerPinOf), its row named for the rule.
 *
 * @param delivery - The Delivery level.
 * @param vars - The rule's `r.vars`, given the mapping under the rule's name for its row.
 * @returns The mapping, its bindings and the learner, `child`.
 */
const learnerOf = (
  delivery: DeliveryLevel,
  vars: (
    mapping: ReturnType<typeof learnerPinOf>["mapping"],
  ) => Parameters<ReturnType<typeof learnerPinOf>["of"]>[0],
) => {
  const pin = learnerPinOf(delivery.learner);

  return { mapping: pin.mapping, ...pin.of(vars(pin.mapping)) };
};

/**
 * The parts an end through the part `through` names (its `qti-test-part` identifier) would end in a
 * sitting of the source's, by their places: each of the source's parts (its parts query, of the
 * session's learner's sittings) of the sitting's test up to and including that one that has not
 * ended (`#ledger/sitting-programs.ts` endPart's).
 *
 * @param queryName - The query's name.
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over, and their layer.
 * @returns The query, over the source's parameters and `through`, its head `{ part, stage }`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const partsThroughOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  P extends g.AnyQueryProgram,
>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, queryName, () => {
    const { PartEnd, TestPart, TestSession } = delivery.relations;

    const built = g
      .query(queryName, layerOf(source))
      .params({ ...openParams(source), through: QtiIdentifier })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ throughLearner: m }).throughLearner,
        );
        const sittings = boundSittings(source, p);
        const parts = boundParts(source, p);
        const { stage } = r.vars({ throughSitting: sittings }).throughSitting;
        const { part } = r.vars({ endingPart: parts }).endingPart;
        const { package: pkg, path: test } = r.vars({ endingTest: TestSession }).endingTest;
        const { start: through } = r.vars({ endingThrough: TestPart }).endingThrough;

        return r
          .atom(mapping, bindings)
          .atom(sittings, { stage })
          .atom(parts, { part, stage })
          .atom(TestSession, { child, package: pkg, path: test, stage })
          .atom(TestPart, { package: pkg, part: p.through, path: test, start: through })
          .atom(TestPart, { package: pkg, path: test, start: part })
          .select(g.and(g.le(part, through), r.antijoin(PartEnd, { child, part, stage })))
          .project({ part, stage });
      });

    return declaring(built as Over<SittingPartsSource<N, S, P>, typeof built>, [built]);
  });

/**
 * The parts a move to the member whose item ref `next` names would end in a sitting of the
 * source's, by their places: each of the source's parts of the sitting's test before that member's
 * part that has not ended (`#ledger/sitting-programs.ts` crossedParts): the crossing, computed from
 * the read's own `next`, so the source's parts query names no member.
 *
 * @param queryName - The query's name.
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over, and their layer.
 * @returns The query, over the source's parameters and `next`, its head `{ part, stage }`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const partsBeforeOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  P extends g.AnyQueryProgram,
>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, queryName, () => {
    const { PartEnd, TestMember, TestPart, TestSession } = delivery.relations;

    const built = g
      .query(queryName, layerOf(source))
      .params({ ...openParams(source), next: QtiIdentifier })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ beforeLearner: m }).beforeLearner,
        );
        const sittings = boundSittings(source, p);
        const parts = boundParts(source, p);
        const { stage } = r.vars({ crossingSitting: sittings }).crossingSitting;
        const { part } = r.vars({ crossedPart: parts }).crossedPart;
        const { package: pkg, path: test } = r.vars({ crossingTest: TestSession }).crossingTest;
        const { part: to } = r.vars({ crossingTo: TestMember }).crossingTo;

        return r
          .atom(mapping, bindings)
          .atom(sittings, { stage })
          .atom(parts, { part, stage })
          .atom(TestSession, { child, package: pkg, path: test, stage })
          .atom(TestMember, { item: p.next, package: pkg, part: to, path: test })
          .atom(TestPart, { package: pkg, path: test, start: part })
          .select(g.and(g.lt(part, to), r.antijoin(PartEnd, { child, part, stage })))
          .project({ part, stage });
      });

    return declaring(built as Over<SittingPartsSource<N, S, P>, typeof built>, [built]);
  });

/**
 * The close a read over a source reads: the members the ends of the source's parts would submit
 * now, by the close rule (`#ledger/sitting-queries.schema.ts` closingOf, its served form, over the
 * source's latest saves), which a read restricts to the members of the parts its own end or move
 * ends ({@link partsThroughOf}, {@link partsBeforeOf}). The close rule judges each part alone (each
 * of its rules a member of one part), so its members of those parts are the ones their ends alone
 * submit, wherever the source's parts include them.
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over, and their layer.
 * @returns The close, over the source's parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const closingReadsOf = <N extends string, S extends g.AnyQueryProgram, P extends g.AnyQueryProgram>(
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, "closing", () => {
    const saves = latestSavesOf("saves", delivery, source);
    const closing = closingOf("closing", delivery, source, saves);

    return declaring({ closing }, [closing, saves]);
  });

/**
 * Whether a move to the member whose item ref the call's `item` names ends a part in a sitting of
 * the source's: the parts it would end (`#ledger/sitting-programs.ts` crossedParts,
 * {@link partsBeforeOf}), by place, read first, so a move that ends none reads nothing more (its
 * graded write is the move alone): one key probe of the sitting's test and of the member's item
 * ref, and one of each earlier part's end.
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over (the application's queries of the session's own
 *   sittings and their parts), and their layer.
 * @returns The read, served at the source's layer, over the source's parameters and the call's `item`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const moveEndingOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  P extends g.AnyQueryProgram,
>(
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, "moveEnding", () => {
    const before = partsBeforeOf("before", delivery, source);

    const built = g
      .query("moveEnding", layerOf(source))
      .params({ ...openParams(source), item: QtiIdentifier })
      .rule((r, p) => {
        const ending = before.bind(argsFrom(before, { ...p, next: p.item }));
        const { part, stage } = r.vars({ crossing: ending }).crossing;

        return r.atom(ending, { part, stage }).project({ part });
      });

    return declaring(built as Over<SittingPartsSource<N, S, P>, typeof built>, [built, before]);
  });

/**
 * Whether an answer or a skip of the member whose item ref the call's `item` names, moving on to
 * the member `next` names, ends a part in a sitting of the source's: the parts the move would end,
 * by place ({@link moveEndingOf}), where the member answered is of an individual part, as the
 * answer's move ends them (`#ledger/sitting-programs.ts` answerAttempt); none where it is of a
 * simultaneous part, whose answer is no submission and whose move ends no part (Table 5.159.5,
 * "Submitted together" refusing its attempt alone).
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over, and their layer.
 * @returns The read, served at the source's layer, over the source's parameters, the call's `next`
 *   and its `item`. It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const answerEndingOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  P extends g.AnyQueryProgram,
>(
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, "answerEnding", () => {
    const { TestMember, TestPart, TestSession } = delivery.relations;
    const before = partsBeforeOf("before", delivery, source);

    const built = g
      .query("answerEnding", layerOf(source))
      .params({ ...openParams(source), next: QtiIdentifier, item: QtiIdentifier })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ answerLearner: m }).answerLearner,
        );
        const ending = before.bind(argsFrom(before, p));
        const { part, stage } = r.vars({ crossing: ending }).crossing;
        const { package: pkg, path: test } = r.vars({ answeredTest: TestSession }).answeredTest;
        const { part: answered } = r.vars({ answeredMember: TestMember }).answeredMember;

        return r
          .atom(mapping, bindings)
          .atom(ending, { part, stage })
          .atom(TestSession, { child, package: pkg, path: test, stage })
          .atom(TestMember, { item: p.item, package: pkg, part: answered, path: test })
          .atom(TestPart, {
            package: pkg,
            path: test,
            start: answered,
            submission: SubmissionMode.value.individual,
          })
          .project({ part });
      });

    return declaring(built as Over<SittingPartsSource<N, S, P>, typeof built>, [built, before]);
  });

/**
 * An end's read over a Delivery level: a sitting of the source's as the grade of an end through the
 * part the call's `part` names reads it, its `ending` the parts that end would end
 * (`#ledger/sitting-programs.ts` endPart, {@link partsThroughOf}) and its `closing` the members
 * their ends would submit. Its learner is the session's (pinned, never a parameter), and its
 * `readAt` the database's clock at the read, its transaction's instant (H13: the database is the
 * clock), so the grade's `duration` is graded against it (D4).
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over (the application's queries of the session's own
 *   sittings and of their parts), and their layer.
 * @returns The read, served at the source's layer, over the source's parameters and the call's `part`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const endInputsOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  P extends g.AnyQueryProgram,
>(
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, "endInputs", () => {
    const { TestMember, TestSession, TestVisit } = delivery.relations;
    const reads = endReadsOf(delivery);
    const through = partsThroughOf("through", delivery, source);
    const { closing } = closingReadsOf(delivery, source);

    const built = g
      .query("endInputs", layerOf(source))
      .params({ ...openParams(source), part: QtiIdentifier })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ endLearner: m }).endLearner,
        );
        const sittings = boundSittings(source, p);
        const { stage } = r.vars({ endSitting: sittings }).endSitting;
        const { package: pkg, path: test, seed } = r.vars({ endTest: TestSession }).endTest;
        const { at: started } = r.vars({ firstVisit: TestVisit }).firstVisit;

        return r
          .atom(mapping, bindings)
          .atom(sittings, { stage })
          .atom(TestSession, { child, package: pkg, path: test, seed, stage })
          .atom(TestVisit, { at: started, child, k: 0n, stage })
          .project({
            child,
            package: pkg,
            readAt: g.epochMicros(g.transactionTimestamp),
            seed,
            stage,
            started,
            test,
            through: p.part,
          });
      })
      .nest(
        {
          members: reads.membersOf,
          unselected: reads.unselectedOf,
          parts: reads.partsOf,
          ending: (c, sitting) =>
            c.rule((r, p) => {
              const ending = through.bind(argsFrom(through, { ...p, through: sitting.through }));
              const { part } = r.vars({ ending }).ending;

              return r.atom(ending, { part, stage: sitting.stage }).project({ part });
            }),
          closing: (c, sitting) =>
            c.rule((r, p) => {
              const now = closing.bind(argsFrom(closing, p));
              const ending = through.bind(argsFrom(through, { ...p, through: sitting.through }));
              const { package: pkg, path } = r.vars({ closing: now }).closing;
              const { part } = r.vars({ closingEnd: ending }).closingEnd;

              return r
                .atom(now, { package: pkg, path, stage: sitting.stage })
                .atom(ending, { part, stage: sitting.stage })
                .atom(TestMember, {
                  document: path,
                  itemPackage: pkg,
                  package: sitting.package,
                  part,
                  path: sitting.test,
                })
                .project({ package: pkg, path });
            }),
          saves: reads.saved,
          attempts: reads.attempts,
          counts: reads.countsOf,
          durations: reads.durationsOf,
          contexts: reads.contextsOf,
          fedTest: reads.fedTestOf,
          fedItems: reads.fedItemsOf,
          pending: reads.pending,
        },
        g.many,
      );

    return declaring(built as Over<SittingPartsSource<N, S, P>, typeof built>, [
      built,
      reads,
      through,
      closingReadsOf(delivery, source),
    ]);
  });

/**
 * A move's read over a Delivery level: a sitting of the source's as the grade of a move to the
 * member whose item ref the call's `item` names reads it, its `ending` the parts the move would
 * end, every unended part before the member's (`#ledger/sitting-programs.ts` crossedParts,
 * {@link partsBeforeOf}), and its `closing` the members their ends would submit: a presentation's
 * (`presentGraded`), and an answer's or a skip's with its `next` (`#ledger/grading/answer.ts`). Its
 * learner is the session's, and its `readAt` the database's clock at the read ({@link
 * endInputsOf}).
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings and parts the read is built over, and their layer.
 * @returns The read, served at the source's layer, over the source's parameters and the call's `item`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const moveInputsOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  P extends g.AnyQueryProgram,
>(
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, P>,
) =>
  onceOver(delivery, source, "moveInputs", () => {
    const { TestMember, TestSession, TestVisit } = delivery.relations;
    const reads = endReadsOf(delivery);
    const before = partsBeforeOf("before", delivery, source);
    const { closing } = closingReadsOf(delivery, source);

    const built = g
      .query("moveInputs", layerOf(source))
      .params({ ...openParams(source), item: QtiIdentifier })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ moveLearner: m }).moveLearner,
        );
        const sittings = boundSittings(source, p);
        const { stage } = r.vars({ moveSitting: sittings }).moveSitting;
        const { package: pkg, path: test, seed } = r.vars({ moveTest: TestSession }).moveTest;
        const { at: started } = r.vars({ moveVisit: TestVisit }).moveVisit;

        return r
          .atom(mapping, bindings)
          .atom(sittings, { stage })
          .atom(TestSession, { child, package: pkg, path: test, seed, stage })
          .atom(TestVisit, { at: started, child, k: 0n, stage })
          .project({
            child,
            next: p.item,
            package: pkg,
            readAt: g.epochMicros(g.transactionTimestamp),
            seed,
            stage,
            started,
            test,
          });
      })
      .nest(
        {
          members: reads.membersOf,
          unselected: reads.unselectedOf,
          parts: reads.partsOf,
          ending: (c, sitting) =>
            c.rule((r, p) => {
              const ending = before.bind(argsFrom(before, { ...p, next: sitting.next }));
              const { part } = r.vars({ ending }).ending;

              return r.atom(ending, { part, stage: sitting.stage }).project({ part });
            }),
          closing: (c, sitting) =>
            c.rule((r, p) => {
              const now = closing.bind(argsFrom(closing, p));
              const ending = before.bind(argsFrom(before, { ...p, next: sitting.next }));
              const { package: pkg, path } = r.vars({ closing: now }).closing;
              const { part } = r.vars({ closingEnd: ending }).closingEnd;

              return r
                .atom(now, { package: pkg, path, stage: sitting.stage })
                .atom(ending, { part, stage: sitting.stage })
                .atom(TestMember, {
                  document: path,
                  itemPackage: pkg,
                  package: sitting.package,
                  part,
                  path: sitting.test,
                })
                .project({ package: pkg, path });
            }),
          saves: reads.saved,
          attempts: reads.attempts,
          counts: reads.countsOf,
          durations: reads.durationsOf,
          contexts: reads.contextsOf,
          fedTest: reads.fedTestOf,
          fedItems: reads.fedItemsOf,
          pending: reads.pending,
        },
        g.many,
      );

    return declaring(built as Over<SittingPartsSource<N, S, P>, typeof built>, [
      built,
      reads,
      before,
      closingReadsOf(delivery, source),
    ]);
  });

/**
 * The reads an answer read attaches under an item session's row, by its key: its attempts
 * `numAttempts` counts (`countOf`, one row) and its presented time (`durationOf`), a member's and
 * an item stage's session alike.
 *
 * @param delivery - The Delivery level.
 * @returns The two attachments' reads.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const sessionReadsOf = perLevel((delivery: DeliveryLevel) => {
  const { CountedAttempt, ItemDuration } = delivery.relations;

  const built = {
    countOf: (c: DeliveryRead, session: SessionTerms) =>
      c.rule((r) => {
        const { at } = r.vars({ counted: CountedAttempt }).counted;

        return r
          .atom(CountedAttempt, {
            at,
            child: session.child,
            package: session.package,
            path: session.path,
            stage: session.stage,
          })
          .project({ count: r.count() });
      }),
    durationOf: (c: DeliveryRead, session: SessionTerms) =>
      c.rule((r) => {
        const { micros } = r.vars({ duration: ItemDuration }).duration;

        return r
          .atom(ItemDuration, {
            child: session.child,
            micros,
            package: session.package,
            path: session.path,
            stage: session.stage,
          })
          .project({ micros });
      }),
  } as const;

  return declaring(built, []);
});

/**
 * The answer read over a Delivery level: one item session's, the one an answer to the call's `item`
 * in a sitting of the source's is given in (`#ledger/sitting-programs.schema.ts` responseTargetOf,
 * over the same source, so a session that takes no other attempt reads no row and its answer writes
 * nothing). Its row: the sitting's key, its test and decision seed, the session's item document,
 * its item ref and its place, and the read's instant, the database's clock at the read (H13).
 * Attached to it: the test's members, whose programs the test's compiles from (whose item refs
 * state each member's `validate-responses`), the session's `attempts` (its latest attempt, at most
 * one row), its `count` and its `duration`, and the sitting's `contexts`. Its learner is the
 * session's, pinned, never a parameter. It reads no part, so it takes a source's sittings alone (a
 * parts source is one).
 *
 * @param queryName - The read's name.
 * @param delivery - The Delivery level.
 * @param source - The sittings the read is built over (the application's query of the session's own
 *   sittings), and their layer.
 * @returns The read, served at the source's layer, over the sittings query's parameters and the
 *   call's `item`. It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const answerInputsOf = <N extends string, S extends g.AnyQueryProgram>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) =>
  onceOver(delivery, { sittings: source.sittings }, queryName, () => {
    const { TestMember, TestSession } = delivery.relations;
    const attempts = attemptRowsOf(delivery);
    const session = sessionReadsOf(delivery);
    const responseTarget = responseTargetOf(delivery, source);
    const { contextsOf, membersOf } = sittingReadsOf(delivery);

    const built = g
      .query(queryName, layerOf(source))
      .params({ ...openParams({ sittings: source.sittings }), item: QtiIdentifier })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ answerLearner: m }).answerLearner,
        );
        const target = responseTarget.bind(argsFrom(responseTarget, p));
        const { stage, package: pkg, path } = r.vars({ answered: target }).answered;
        const {
          package: testPackage,
          path: test,
          seed,
        } = r.vars({ answerTest: TestSession }).answerTest;
        const { item, start } = r.vars({ answeredMember: TestMember }).answeredMember;

        return r
          .atom(mapping, bindings)
          .atom(target, { package: pkg, path, stage })
          .atom(TestSession, { child, package: testPackage, path: test, seed, stage })
          .atom(TestMember, {
            document: path,
            item,
            itemPackage: pkg,
            package: testPackage,
            path: test,
            start,
          })
          .select(g.eq(item, p.item))
          .project({
            child,
            item,
            package: pkg,
            path,
            readAt: g.epochMicros(g.transactionTimestamp),
            seed,
            stage,
            start,
            test,
            testPackage,
          });
      })
      .nest({ members: membersOf, attempts: attempts.session }, g.many)
      .nest({ count: session.countOf }, g.one)
      .nest({ duration: session.durationOf, contexts: contextsOf }, g.many);

    return declaring(built as Over<SittingsSource<N, S>, typeof built>, [
      built,
      attempts,
      session,
      responseTarget,
      sittingReadsOf(delivery),
    ]);
  });

/**
 * The item-stage answer read over a Delivery level: the item session of the call's `package` and
 * `path` in a sitting of the source's (an item stage's key, the session's learner's), that is an
 * item stage (`ItemStage`) and takes another attempt (`ItemSessionOpen`, under the stage's
 * `StageControl`), so a session that takes no other attempt reads no row and its answer writes
 * nothing (`#ledger/grading/writes.ts` itemAnswerGradedOf). Its row: the stage's key, the item's
 * package and document, the stage's decision seed and the read's instant, the database's clock at
 * the read (H13). Attached to it, as the sitting answer read attaches them ({@link
 * answerInputsOf}): the session's `attempts` (its latest attempt, at most one row), its `count` and
 * its `duration`, and the stage's `contexts`.
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings the read is built over (the application's query of the session's own
 *   item stages), and their layer.
 * @returns The read, served at the source's layer, over the sittings query's parameters and the
 *   call's `package` and `path`. It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const itemAnswerInputsOf = <N extends string, S extends g.AnyQueryProgram>(
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) =>
  onceOver(delivery, { sittings: source.sittings }, "itemAnswerInputs", () => {
    const { ItemSessionOpen, ItemStage } = delivery.relations;
    const attempts = attemptRowsOf(delivery);
    const session = sessionReadsOf(delivery);
    const { contextsOf } = sittingReadsOf(delivery);

    const built = g
      .query("itemAnswerInputs", layerOf(source))
      .params({
        ...openParams({ sittings: source.sittings }),
        package: ItemStage.heading.package,
        path: ItemStage.heading.path,
      })
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ stageLearner: m }).stageLearner,
        );
        const sittings = boundSittings(source, p);
        const { stage } = r.vars({ answeredSitting: sittings }).answeredSitting;
        const pkg = p.package;
        const path = p.path;
        const { seed } = r.vars({ answeredStage: ItemStage }).answeredStage;

        return r
          .atom(mapping, bindings)
          .atom(sittings, { stage })
          .atom(ItemStage, { child, package: pkg, path, seed, stage })
          .atom(ItemSessionOpen, { child, package: pkg, path, stage })
          .project({
            child,
            package: pkg,
            path,
            readAt: g.epochMicros(g.transactionTimestamp),
            seed,
            stage,
          });
      })
      .nest({ attempts: attempts.session }, g.many)
      .nest({ count: session.countOf }, g.one)
      .nest({ duration: session.durationOf, contexts: contextsOf }, g.many);

    return declaring(built as Over<SittingsSource<N, S>, typeof built>, [
      built,
      attempts,
      session,
      sittingReadsOf(delivery),
    ]);
  });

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
 * submission and the attempts counted up to it (`carried`). Its learner is the session's, pinned,
 * never a parameter.
 *
 * @param delivery - The Delivery level.
 * @param source - The sittings the read is built over (the application's query of the session's own
 *   sittings), and their layer.
 * @returns The read, served at the source's layer, over the sittings query's parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const evaluationInputsOf = <N extends string, S extends g.AnyQueryProgram>(
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) =>
  onceOver(delivery, { sittings: source.sittings }, "evaluationInputs", () => {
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

    const built = g
      .query("evaluationInputs", layerOf(source))
      .params(openParams({ sittings: source.sittings }))
      .rule((r, p) => {
        const { bindings, child, mapping } = learnerOf(
          delivery,
          (m) => r.vars({ completedLearner: m }).completedLearner,
        );
        const sittings = boundSittings(source, p);
        const { stage } = r.vars({ completedSitting: sittings }).completedSitting;
        const {
          package: pkg,
          path: test,
          seed,
        } = r.vars({ completedTest: TestSession }).completedTest;
        const { at: started } = r.vars({ completedVisit: TestVisit }).completedVisit;

        return r
          .atom(mapping, bindings)
          .atom(sittings, { stage })
          .atom(TestSession, { child, package: pkg, path: test, seed, stage })
          .atom(TestVisit, { at: started, child, k: 0n, stage })
          .project({ child, package: pkg, seed, stage, started, test });
      })
      .nest(
        {
          members: membersOf,
          unselected: unselectedOf,
          parts: partsOf,
          contexts: contextsOf,
          fedTest: fedTestOf,
          fedItems: fedItemsOf,
          pending: pendingRowsOf(delivery),
          ends: (c, sitting) =>
            c.rule((r, p) => {
              const { inputDigest, part, readAt } = r.vars({ endRead: EndRead }).endRead;
              const { at } = r.vars({ readEnd: PartEnd }).readEnd;

              return r
                .atom(EndRead, {
                  child: sitting.child,
                  inputDigest,
                  part,
                  readAt,
                  stage: sitting.stage,
                })
                .atom(PartEnd, { at, child: sitting.child, part, stage: sitting.stage })
                .project({ at, inputDigest, part, readAt });
            }),
          endDurations: (c, sitting) =>
            c.rule((r, p) => {
              const {
                micros,
                package: pkg,
                path,
              } = r.vars({ endDuration: EndDuration }).endDuration;

              return r
                .atom(EndDuration, {
                  child: sitting.child,
                  micros,
                  package: pkg,
                  path,
                  stage: sitting.stage,
                })
                .project({ micros, package: pkg, path });
            }),
          carried: (c, sitting) =>
            c
              .rule((r, p) => {
                const {
                  at,
                  child,
                  package: pkg,
                  path,
                  stage,
                } = r.vars({ carried: LatestProcessed }).carried;
                const { completionStatus } = r.vars({
                  carriedProcessed: ProcessedAttempt,
                }).carriedProcessed;
                const { state: submitted } = r.vars({
                  carriedSubmission: submission.state.bind({}),
                }).carriedSubmission;

                return r
                  .atom(LatestProcessed, { at, child, package: pkg, path, stage })
                  .atom(ProcessedAttempt, {
                    at,
                    child,
                    completionStatus,
                    package: pkg,
                    path,
                    stage,
                  })
                  .atom(submission.state.bind({}), {
                    at,
                    child,
                    package: pkg,
                    path,
                    stage,
                    state: submitted,
                  })
                  .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
                  .project({
                    at,
                    child,
                    completionStatus,
                    package: pkg,
                    path,
                    stage,
                    submission: submitted,
                  });
              })
              .nest(
                {
                  savedSingle: submission.saved.single,
                  savedMultiple: submission.saved.multiple,
                  savedOrdered: submission.saved.ordered,
                  savedRecord: submission.saved.record,
                  single: attempt.single,
                  multiple: attempt.multiple,
                  ordered: attempt.ordered,
                  record: attempt.record,
                },
                g.many,
              )
              .nest(
                {
                  count: (c, carried) =>
                    c.rule((r, p) => {
                      const { at } = r.vars({ countedCarried: CountedAttempt }).countedCarried;

                      return r
                        .atom(CountedAttempt, {
                          at,
                          child: carried.child,
                          package: carried.package,
                          path: carried.path,
                          stage: carried.stage,
                        })
                        .select(g.le(at, carried.at))
                        .project({ count: r.count() });
                    }),
                },
                g.one,
              ),
        },
        g.many,
      );

    return declaring(built as Over<SittingsSource<N, S>, typeof built>, [
      built,
      attemptRowsOf(delivery),
      submission,
      sittingReadsOf(delivery),
      pendingRowsOf(delivery),
    ]);
  });
