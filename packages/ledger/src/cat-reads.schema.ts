/**
 * What a CAT 1.0 step reads of a sitting (`#ledger/cat-step.ts`): one served statement keyed by the
 * call's sitting, read beside the answer or the start that may call an engine, the engines'
 * identifiers taken ({@link catLuidOf}: the session's learner's own sessions' and every
 * registration's), read once an engine returned one, and the registrations the sitting's sessions
 * found their engine holds no more ({@link catUnknownSectionsOf}), read after the step's write,
 * each of which the application retires.
 *
 * Every read's learner is the session's own, pinned through the application's binding
 * (`#ledger/ledger.schema.ts` learnerPinOf): no parameter names a learner.
 *
 * - {@link catInputsOf}, over the application's sittings query (`#ledger/sittings-query.schema.ts`):
 *   each sitting it gives, its row where its test has an adaptive section, with its key, its test
 *   and its decision's seed. A sitting of a test with none has no row, so its answers and its start
 *   call no engine and read nothing more.
 * - {@link catOpenInputsOf}, over the take's parameters (`stage`, `package`, `path` and `seed`,
 *   `#ledger/sitting-queries.schema.ts` takenHeading): a sitting its call takes in the write it
 *   starts it in (metis's open: its pin, the take and the start in one write, SERVE D46), read
 *   before that write, so it holds no test session yet. Its row is the one {@link catInputsOf}
 *   would read just after the take: the test's rows, the ranks drawn from `seed` as the take draws
 *   them, and none of the sitting's own, which the take writes none of before a start; a sitting
 *   that holds a test session already has none.
 *
 * Each row carries `readAt`, the database's instant at the read's transaction in microseconds
 * since the epoch (`g.epochMicros(g.transactionTimestamp)`), the instant a step stamps a test's
 * end at where it ends the sitting after its last adaptive section (`#ledger/cat-step.ts`
 * CatFinish).
 *
 * Nested under the row (`g.many`), each keyed by the sitting, the test's read through the row's own
 * package and document, as it holds them:
 *
 * - `members`: its test's members, each by its item document, its item ref's identifier and place,
 *   its part's and its section's places;
 * - `parts`: its test's parts, each by its identifier and place, and `partEnds`, the places of the
 *   sitting's parts ended (`PartEnd`);
 * - `linear`: the places of its test's parts that are linear and individual, the parts an adaptive
 *   section may stand in (`#ledger/delivery.ts` "Delivered shape");
 * - `unlimited`: the places of its test's item refs whose item session takes another attempt after
 *   each (`UnlimitedMember`), so an answer to one closes nothing by itself;
 * - `adaptive`: the places of its test's adaptive sections (`AdaptiveSection`);
 * - `shuffled`: the places of its test's shuffling sections (`SectionShuffle`), and `ranks`, each
 *   member of one with its rank in the sitting (`#ledger/ordering.schema.ts` orderingRank of the
 *   row's seed, as the take draws it);
 * - `places`: its members placed (`MemberPlace`), each by its item document with its place;
 * - `registrations`: each adaptive section's registration with its engine and section identifier
 *   (`CatSection`): a requested section's, the one its request names (`CatSessionRequest`), and
 *   another's, the one usable now (`CatSectionUsable`), which a request would name; and `usable`,
 *   the sections whose registration is usable still;
 * - Its candidate sessions' rows, each by its section's place: `requests`, `sessions`, `ends`,
 *   `stages`, `stageItems`, `stageLengths`, `states`, `submissions`, `reported` (each pool item a
 *   submission reported, by its item) and `incidents`;
 * - `attempts`: each item session's latest attempt as it stands, with its values
 *   (`#ledger/attempt-rows.ts`) and the save it submitted or the defaults it took; `counts` and
 *   `durations`: each item session's attempts counted and its presented time; `contexts`, the
 *   sitting's context values; `pending`, each attempt whose processing waits, with what a rebuild
 *   of its grade reads; and `started`, the instant of the sitting's first visit, none before its
 *   start: with its seed, what a run of the test's outcome processing at a submission's claim reads
 *   (`#ledger/grading/reads.schema.ts` endReadsOf, as an end's read; reading `cat-maximal-report`);
 *   and `graded`, each item session's latest attempt by its item with the instant of the read its
 *   grade was computed from (`GradedRead`), the datestamp a report gives the item it closed
 *   (reading `cat-datestamps`);
 * - `keptTest` and `keptItems`: each variable an engine fed, the test's (with the engine of the
 *   session that fed it, its owner) and its items' (by item document), at its latest feed
 *   (`CatTestOutcomeLatest`, `CatItemOutcomeLatest`): the outcome that fed it, with its name and
 *   cardinality, its base type, interpretation, long interpretation, normal range and mastery value
 *   each stated or unstated ({@link OutcomeBaseType} and its kin), its views, and its values, the
 *   value in force a report carries (reading `cat-results-reporting`);
 * - `priorData`: the prior data the application gives each section's request, the relation parameter
 *   `catPriorDataOf` ({@link catPriorDataHeading}), which an application binds to its own query of
 *   the candidate (SERVE-needs 12) or passes as rows.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import { endReadsOf, sittingReadsOf } from "#ledger/grading/reads.schema.ts";
import {
  OutcomeBaseType,
  OutcomeInterpretation,
  OutcomeLongInterpretation,
  OutcomeMasteryValue,
  OutcomeNormalMaximum,
  OutcomeNormalMinimum,
} from "#ledger/cat-sessions.schema.ts";
import { anyText, SittingKey } from "#ledger/keys.schema.ts";
import type { DecisionSeed } from "#ledger/keys.schema.ts";
import { orderingRank } from "#ledger/ordering.schema.ts";
import type { SittingTerms } from "#ledger/saved-rows.schema.ts";
import { learnerPinOf } from "#ledger/ledger.schema.ts";
import { takenHeading } from "#ledger/sitting-queries.schema.ts";
import type { SittingsSource } from "#ledger/sittings-query.schema.ts";
import type {
  DeliveryLevel,
  DeliveryNames,
  DeliveryRead,
  OuterTerm,
} from "#ledger/sitting-programs.schema.ts";
import { NavigationMode, SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.schema.ts";

/**
 * The prior data an application gives a section's request (IM §7.1.7 `priorData`; reading
 * `cat-pnp-demographics-prior`), the `catPriorDataOf` relation parameter's heading: by the
 * sitting's key `stage`, the adaptive section's place and the pair's place `k`, from 1, its `key`
 * and `value`. It names no learner: the read's learner is the session's, pinned, and a row is
 * matched to the read's sitting by its key alone.
 */
export const catPriorDataHeading = {
  k: g.natural,
  key: anyText,
  section: g.natural,
  stage: SittingKey,
  value: anyText,
} as const;

/**
 * The relation parameter every CAT read declares for its `priorData` child: the prior data the
 * application gives the sitting's requests ({@link catPriorDataHeading}).
 */
export const catPriorDataParams = { catPriorDataOf: g.relationParam(catPriorDataHeading) } as const;

/**
 * A read's start over the delivery level, declared only for its type: grizzle exports no name for
 * a nested read (`Read`), so {@link CatPriorDataRead} is read off the start's `params`.
 */
declare const deliveryRead: ReturnType<typeof g.query<DeliveryNames>>;

/**
 * A nested read under a parent that declares {@link catPriorDataParams}, as its `.nest` hands it
 * to a child: the `priorData` child reads the parent's `catPriorDataOf` through it.
 */
type CatPriorDataRead = Parameters<
  Parameters<
    ReturnType<ReturnType<typeof deliveryRead.params<typeof catPriorDataParams>>["rule"]>["nest"]
  >[0][string]
>[0];

/**
 * The CAT read's row as it carries it to the reads nested under it: the sitting's key, its test's
 * package and document, and its decision's seed.
 */
type CatSittingTerms = SittingTerms &
  Readonly<{
    package: OuterTerm<typeof PackageName>;
    seed: OuterTerm<typeof DecisionSeed>;
    test: OuterTerm<typeof EntryPath>;
  }>;

/**
 * A natural number as a parent row carries it to the reads nested under it.
 */
type NaturalTerm = OuterTerm<typeof g.natural>;

/**
 * A reported outcome's key as a parent row carries it ({@link NaturalTerm}): its session's sitting
 * and section's place, its submission and its number.
 */
type ReportedTerms = Readonly<{
  child: OuterTerm<DeliveryLevel["learner"]["type"]>;
  o: NaturalTerm;
  s: NaturalTerm;
  section: NaturalTerm;
  stage: OuterTerm<typeof SittingKey>;
}>;

/**
 * The reads of what an engine gave a reported outcome.
 *
 * - Nested under a row that carries the outcome's key ({@link ReportedTerms}): its views, and its
 *   values, each by its place `v` from 0, with the field of each a record holds.
 * - Matched in the parent row's rule at the outcome's key, each total over `CatOutcome`, one row an
 *   outcome, two rules apart by the negation of its attribute's relation: `baseTypes`
 *   ({@link OutcomeBaseType}), `interpretations` ({@link OutcomeInterpretation}),
 *   `longInterpretations` ({@link OutcomeLongInterpretation}), `normalMaximums`
 *   ({@link OutcomeNormalMaximum}), `normalMinimums` ({@link OutcomeNormalMinimum}) and
 *   `masteryValues` ({@link OutcomeMasteryValue}).
 *
 * @param delivery - The Delivery level.
 * @returns The reads, by name.
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const reportedReadsOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const keyOf = (at: ReportedTerms) => ({
    child: at.child,
    o: at.o,
    s: at.s,
    section: at.section,
    stage: at.stage,
  });

  const built = {
    baseTypes: g
      .query("baseTypes", delivery.layer)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          statedBaseTypeOutcome: f.CatOutcome,
        }).statedBaseTypeOutcome;
        const { baseType } = r.vars({ statedBaseType: f.CatOutcomeBaseType }).statedBaseType;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeBaseType, { baseType, child, o, s, section, stage })
          .project({
            attribute: OutcomeBaseType.make.stated({ baseType }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          unstatedBaseTypeOutcome: f.CatOutcome,
        }).unstatedBaseTypeOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeBaseType, { child, o, s, section, stage }))
          .project({ attribute: OutcomeBaseType.make.unstated({}), child, o, s, section, stage });
      }),
    fields: (c: DeliveryRead, at: ReportedTerms) =>
      c.rule((r) => {
        const { field, v } = r.vars({ reportedField: f.CatOutcomeValueField }).reportedField;

        return r.atom(f.CatOutcomeValueField, { ...keyOf(at), field, v }).project({ field, v });
      }),
    interpretations: g
      .query("interpretations", delivery.layer)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          statedInterpretationOutcome: f.CatOutcome,
        }).statedInterpretationOutcome;
        const { text } = r.vars({
          statedInterpretation: f.CatOutcomeInterpretation,
        }).statedInterpretation;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeInterpretation, { child, o, s, section, stage, text })
          .project({
            attribute: OutcomeInterpretation.make.stated({ text }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          unstatedInterpretationOutcome: f.CatOutcome,
        }).unstatedInterpretationOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeInterpretation, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeInterpretation.make.unstated({}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    longInterpretations: g
      .query("longInterpretations", delivery.layer)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          statedLongInterpretationOutcome: f.CatOutcome,
        }).statedLongInterpretationOutcome;
        const { uri } = r.vars({
          statedLongInterpretation: f.CatOutcomeLongInterpretation,
        }).statedLongInterpretation;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeLongInterpretation, { child, o, s, section, stage, uri })
          .project({
            attribute: OutcomeLongInterpretation.make.stated({ uri }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          unstatedLongInterpretationOutcome: f.CatOutcome,
        }).unstatedLongInterpretationOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeLongInterpretation, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeLongInterpretation.make.unstated({}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    masteryValues: g
      .query("masteryValues", delivery.layer)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          statedMasteryValueOutcome: f.CatOutcome,
        }).statedMasteryValueOutcome;
        const { value } = r.vars({
          statedMasteryValue: f.CatOutcomeMasteryValue,
        }).statedMasteryValue;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeMasteryValue, { child, o, s, section, stage, value })
          .project({
            attribute: OutcomeMasteryValue.make.stated({ value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          unstatedMasteryValueOutcome: f.CatOutcome,
        }).unstatedMasteryValueOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeMasteryValue, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeMasteryValue.make.unstated({}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    normalMaximums: g
      .query("normalMaximums", delivery.layer)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          statedNormalMaximumOutcome: f.CatOutcome,
        }).statedNormalMaximumOutcome;
        const { value } = r.vars({
          statedNormalMaximum: f.CatOutcomeNormalMaximum,
        }).statedNormalMaximum;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeNormalMaximum, { child, o, s, section, stage, value })
          .project({
            attribute: OutcomeNormalMaximum.make.stated({ value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          unstatedNormalMaximumOutcome: f.CatOutcome,
        }).unstatedNormalMaximumOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeNormalMaximum, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeNormalMaximum.make.unstated({}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    normalMinimums: g
      .query("normalMinimums", delivery.layer)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          statedNormalMinimumOutcome: f.CatOutcome,
        }).statedNormalMinimumOutcome;
        const { value } = r.vars({
          statedNormalMinimum: f.CatOutcomeNormalMinimum,
        }).statedNormalMinimum;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeNormalMinimum, { child, o, s, section, stage, value })
          .project({
            attribute: OutcomeNormalMinimum.make.stated({ value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({
          unstatedNormalMinimumOutcome: f.CatOutcome,
        }).unstatedNormalMinimumOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeNormalMinimum, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeNormalMinimum.make.unstated({}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    values: (c: DeliveryRead, at: ReportedTerms) =>
      c.rule((r) => {
        const { v, value } = r.vars({ reportedValue: f.CatOutcomeValue }).reportedValue;

        return r.atom(f.CatOutcomeValue, { ...keyOf(at), v, value }).project({ v, value });
      }),
    views: (c: DeliveryRead, at: ReportedTerms) =>
      c.rule((r) => {
        const { view } = r.vars({ reportedView: f.CatOutcomeView }).reportedView;

        return r.atom(f.CatOutcomeView, { ...keyOf(at), view }).project({ view });
      }),
  } as const;

  return declaring(built, [
    built.baseTypes,
    built.interpretations,
    built.longInterpretations,
    built.masteryValues,
    built.normalMaximums,
    built.normalMinimums,
  ]);
});

/**
 * The CAT read's nested children, each a read of the row it is nested under ({@link
 * CatSittingTerms}).
 *
 * @param delivery - The Delivery level.
 * @returns The children, by name, each nested `g.many`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const catAttachmentsOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const reads = sittingReadsOf(delivery);
  const ended = endReadsOf(delivery);
  const reported = reportedReadsOf(delivery);

  const children = {
    adaptive: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { section } = r.vars({ catAdaptive: f.AdaptiveSection }).catAdaptive;

        return r
          .atom(f.AdaptiveSection, { package: sitting.package, path: sitting.test, section })
          .project({ section });
      }),
    attempts: ended.attempts,
    contexts: reads.contextsOf,
    counts: reads.countsOf,
    durations: reads.durationsOf,
    ends: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { by, s, section } = r.vars({ catEnded: f.CatSessionEnd }).catEnded;

        return r
          .atom(f.CatSessionEnd, { by, child: sitting.child, s, section, stage: sitting.stage })
          .project({ by, s, section });
      }),
    graded: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { at, package: pkg, path } = r.vars({ catGraded: f.LatestAttempt }).catGraded;
        const { readAt } = r.vars({ catGradedRead: f.GradedRead }).catGradedRead;

        return r
          .atom(f.LatestAttempt, {
            at,
            child: sitting.child,
            package: pkg,
            path,
            stage: sitting.stage,
          })
          .atom(f.GradedRead, {
            at,
            child: sitting.child,
            package: pkg,
            path,
            readAt,
            stage: sitting.stage,
          })
          .project({ package: pkg, path, readAt });
      }),
    incidents: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { i, section } = r.vars({ catMet: f.CatSessionIncident }).catMet;

        return r
          .atom(f.CatSessionIncident, { child: sitting.child, i, section, stage: sitting.stage })
          .project({ i, section });
      }),
    keptItems: (c: DeliveryRead, sitting: CatSittingTerms) =>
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
          } = r.vars({ catKeptItem: f.CatItemOutcomeLatest }).catKeptItem;
          const { cardinality, identifier } = r.vars({
            catKeptItemOutcome: f.CatOutcome,
          }).catKeptItemOutcome;
          const baseTypes = reported.baseTypes.bind({});
          const interpretations = reported.interpretations.bind({});
          const longInterpretations = reported.longInterpretations.bind({});
          const masteryValues = reported.masteryValues.bind({});
          const normalMaximums = reported.normalMaximums.bind({});
          const normalMinimums = reported.normalMinimums.bind({});
          const { attribute: baseType } = r.vars({
            catKeptItemBaseType: baseTypes,
          }).catKeptItemBaseType;
          const { attribute: interpretation } = r.vars({
            catKeptItemInterpretation: interpretations,
          }).catKeptItemInterpretation;
          const { attribute: longInterpretation } = r.vars({
            catKeptItemLongInterpretation: longInterpretations,
          }).catKeptItemLongInterpretation;
          const { attribute: masteryValue } = r.vars({
            catKeptItemMasteryValue: masteryValues,
          }).catKeptItemMasteryValue;
          const { attribute: normalMaximum } = r.vars({
            catKeptItemNormalMaximum: normalMaximums,
          }).catKeptItemNormalMaximum;
          const { attribute: normalMinimum } = r.vars({
            catKeptItemNormalMinimum: normalMinimums,
          }).catKeptItemNormalMinimum;

          return r
            .atom(f.CatItemOutcomeLatest, {
              child,
              o,
              package: pkg,
              path,
              s,
              section,
              stage,
              target,
            })
            .atom(f.CatOutcome, { cardinality, child, identifier, o, s, section, stage })
            .atom(baseTypes, { attribute: baseType, child, o, s, section, stage })
            .atom(interpretations, { attribute: interpretation, child, o, s, section, stage })
            .atom(longInterpretations, {
              attribute: longInterpretation,
              child,
              o,
              s,
              section,
              stage,
            })
            .atom(masteryValues, { attribute: masteryValue, child, o, s, section, stage })
            .atom(normalMaximums, { attribute: normalMaximum, child, o, s, section, stage })
            .atom(normalMinimums, { attribute: normalMinimum, child, o, s, section, stage })
            .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
            .project({
              baseType,
              cardinality,
              child,
              identifier,
              interpretation,
              longInterpretation,
              masteryValue,
              normalMaximum,
              normalMinimum,
              o,
              package: pkg,
              path,
              s,
              section,
              stage,
              target,
            });
        })
        .nest({ fields: reported.fields, values: reported.values, views: reported.views }, g.many),
    keptTest: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c
        .rule((r) => {
          const { child, o, s, section, stage, target } = r.vars({
            catKeptTest: f.CatTestOutcomeLatest,
          }).catKeptTest;
          const { engine } = r.vars({ catKeptTestSession: f.CatSession }).catKeptTestSession;
          const { cardinality, identifier } = r.vars({
            catKeptTestOutcome: f.CatOutcome,
          }).catKeptTestOutcome;
          const baseTypes = reported.baseTypes.bind({});
          const interpretations = reported.interpretations.bind({});
          const longInterpretations = reported.longInterpretations.bind({});
          const masteryValues = reported.masteryValues.bind({});
          const normalMaximums = reported.normalMaximums.bind({});
          const normalMinimums = reported.normalMinimums.bind({});
          const { attribute: baseType } = r.vars({
            catKeptTestBaseType: baseTypes,
          }).catKeptTestBaseType;
          const { attribute: interpretation } = r.vars({
            catKeptTestInterpretation: interpretations,
          }).catKeptTestInterpretation;
          const { attribute: longInterpretation } = r.vars({
            catKeptTestLongInterpretation: longInterpretations,
          }).catKeptTestLongInterpretation;
          const { attribute: masteryValue } = r.vars({
            catKeptTestMasteryValue: masteryValues,
          }).catKeptTestMasteryValue;
          const { attribute: normalMaximum } = r.vars({
            catKeptTestNormalMaximum: normalMaximums,
          }).catKeptTestNormalMaximum;
          const { attribute: normalMinimum } = r.vars({
            catKeptTestNormalMinimum: normalMinimums,
          }).catKeptTestNormalMinimum;

          return r
            .atom(f.CatTestOutcomeLatest, { child, o, s, section, stage, target })
            .atom(f.CatSession, { child, engine, section, stage })
            .atom(f.CatOutcome, { cardinality, child, identifier, o, s, section, stage })
            .atom(baseTypes, { attribute: baseType, child, o, s, section, stage })
            .atom(interpretations, { attribute: interpretation, child, o, s, section, stage })
            .atom(longInterpretations, {
              attribute: longInterpretation,
              child,
              o,
              s,
              section,
              stage,
            })
            .atom(masteryValues, { attribute: masteryValue, child, o, s, section, stage })
            .atom(normalMaximums, { attribute: normalMaximum, child, o, s, section, stage })
            .atom(normalMinimums, { attribute: normalMinimum, child, o, s, section, stage })
            .select(g.and(g.eq(child, sitting.child), g.eq(stage, sitting.stage)))
            .project({
              baseType,
              cardinality,
              child,
              engine,
              identifier,
              interpretation,
              longInterpretation,
              masteryValue,
              normalMaximum,
              normalMinimum,
              o,
              s,
              section,
              stage,
              target,
            });
        })
        .nest({ fields: reported.fields, values: reported.values, views: reported.views }, g.many),
    linear: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { start } = r.vars({ catLinearPart: f.TestPart }).catLinearPart;

        return r
          .atom(f.TestPart, {
            navigation: NavigationMode.value.linear,
            package: sitting.package,
            path: sitting.test,
            start,
            submission: SubmissionMode.value.individual,
          })
          .project({ start });
      }),
    members: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { document, item, itemPackage, part, section, start } = r.vars({
          catMember: f.TestMember,
        }).catMember;

        return r
          .atom(f.TestMember, {
            document,
            item,
            itemPackage,
            package: sitting.package,
            part,
            path: sitting.test,
            section,
            start,
          })
          .project({ item, package: itemPackage, part, path: document, section, start });
      }),
    partEnds: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { part } = r.vars({ catPartEnded: f.PartEnd }).catPartEnded;

        return r
          .atom(f.PartEnd, { child: sitting.child, part, stage: sitting.stage })
          .project({ part });
      }),
    parts: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { part, start } = r.vars({ catPart: f.TestPart }).catPart;

        return r
          .atom(f.TestPart, { package: sitting.package, part, path: sitting.test, start })
          .project({ part, start });
      }),
    pending: ended.pending,
    places: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { package: pkg, path, place } = r.vars({ catPlaced: f.MemberPlace }).catPlaced;

        return r
          .atom(f.MemberPlace, {
            child: sitting.child,
            package: pkg,
            path,
            place,
            stage: sitting.stage,
          })
          .project({ package: pkg, path, place });
      }),
    priorData: (c: CatPriorDataRead, sitting: CatSittingTerms) =>
      c.rule((r, p) => {
        const provided = p.catPriorDataOf;
        const { k, key, section, value } = r.vars({ catProvided: provided }).catProvided;

        return r
          .atom(provided, { k, key, section, stage: sitting.stage, value })
          .project({ k, key, section, value });
      }),
    ranks: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { document, item, itemPackage, section } = r.vars({
          catRanked: f.TestMember,
        }).catRanked;

        return r
          .atom(f.TestMember, {
            document,
            item,
            itemPackage,
            package: sitting.package,
            path: sitting.test,
            section,
          })
          .atom(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .project({
            package: itemPackage,
            path: document,
            rank: orderingRank({
              decision: sitting.seed,
              identifier: item,
              package: sitting.package,
            }),
          });
      }),
    registrations: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c
        .rule((r) => {
          const { n, section } = r.vars({ catRequestedOn: f.CatSessionRequest }).catRequestedOn;
          const { engine, identifier } = r.vars({
            catRequestedSection: f.CatSection,
          }).catRequestedSection;

          return r
            .atom(f.CatSessionRequest, {
              child: sitting.child,
              n,
              section,
              stage: sitting.stage,
            })
            .atom(f.CatSection, {
              engine,
              identifier,
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .project({ engine, identifier, n, section });
        })
        .rule((r) => {
          const { n, section } = r.vars({ catUsableOn: f.CatSectionUsable }).catUsableOn;
          const { engine, identifier } = r.vars({
            catUsableSection: f.CatSection,
          }).catUsableSection;

          return r
            .atom(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .select(
              r.antijoin(f.CatSessionRequest, {
                child: sitting.child,
                section,
                stage: sitting.stage,
              }),
            )
            .atom(f.CatSection, {
              engine,
              identifier,
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .project({ engine, identifier, n, section });
        }),
    reported: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const {
          package: pkg,
          path,
          section,
        } = r.vars({ catReported: f.CatSubmissionAttempt }).catReported;

        return r
          .atom(f.CatSubmissionAttempt, {
            child: sitting.child,
            package: pkg,
            path,
            section,
            stage: sitting.stage,
          })
          .project({ package: pkg, path, section });
      }),
    requests: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { section } = r.vars({ catRequested: f.CatSessionRequest }).catRequested;

        return r
          .atom(f.CatSessionRequest, { child: sitting.child, section, stage: sitting.stage })
          .project({ section });
      }),
    sessions: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { engine, identifier, section } = r.vars({ catCreated: f.CatSession }).catCreated;

        return r
          .atom(f.CatSession, {
            child: sitting.child,
            engine,
            identifier,
            section,
            stage: sitting.stage,
          })
          .project({ engine, identifier, section });
      }),
    shuffled: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { section } = r.vars({ catShuffled: f.SectionShuffle }).catShuffled;

        return r
          .atom(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .project({ section });
      }),
    stageItems: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { i, item, s, section } = r.vars({ catListed: f.CatStageItem }).catListed;

        return r
          .atom(f.CatStageItem, {
            child: sitting.child,
            i,
            item,
            s,
            section,
            stage: sitting.stage,
          })
          .project({ i, item, s, section });
      }),
    stageLengths: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { length, s, section } = r.vars({ catLength: f.CatStageLength }).catLength;

        return r
          .atom(f.CatStageLength, {
            child: sitting.child,
            length,
            s,
            section,
            stage: sitting.stage,
          })
          .project({ length, s, section });
      }),
    stages: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { s, section } = r.vars({ catArrived: f.CatStage }).catArrived;

        return r
          .atom(f.CatStage, { child: sitting.child, s, section, stage: sitting.stage })
          .project({ s, section });
      }),
    started: (c: DeliveryRead, at: CatSittingTerms) =>
      c.rule((r) => {
        const { at: started } = r.vars({ catStarted: f.TestVisit }).catStarted;

        return r
          .atom(f.TestVisit, { at: started, child: at.child, k: 0n, stage: at.stage })
          .project({ at: started });
      }),
    states: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { s, section, state } = r.vars({ catHeld: f.CatSessionState }).catHeld;

        return r
          .atom(f.CatSessionState, {
            child: sitting.child,
            s,
            section,
            stage: sitting.stage,
            state,
          })
          .project({ s, section, state });
      }),
    submissions: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { s, section, takenAt } = r.vars({ catSubmitted: f.CatSubmission }).catSubmitted;

        return r
          .atom(f.CatSubmission, {
            child: sitting.child,
            s,
            section,
            stage: sitting.stage,
            takenAt,
          })
          .project({ s, section, takenAt });
      }),
    unlimited: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c.rule((r) => {
        const { start } = r.vars({ catUnlimited: f.UnlimitedMember }).catUnlimited;

        return r
          .atom(f.UnlimitedMember, { package: sitting.package, path: sitting.test, start })
          .project({ start });
      }),
    usable: (c: DeliveryRead, sitting: CatSittingTerms) =>
      c
        .rule((r) => {
          const { n, section } = r.vars({
            catStillRequested: f.CatSessionRequest,
          }).catStillRequested;

          return r
            .atom(f.CatSessionRequest, {
              child: sitting.child,
              n,
              section,
              stage: sitting.stage,
            })
            .atom(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .project({ section });
        })
        .rule((r) => {
          const { n, section } = r.vars({ catNowUsable: f.CatSectionUsable }).catNowUsable;

          return r
            .atom(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .select(
              r.antijoin(f.CatSessionRequest, {
                child: sitting.child,
                section,
                stage: sitting.stage,
              }),
            )
            .project({ section });
        }),
  } as const;

  return declaring({ children }, [reads, ended, reported]);
});

/**
 * The tags a sittings query projects: the sitting's key (`#ledger/sittings-query.schema.ts`).
 */
type SittingTags = { readonly stage: (typeof SittingKey)["ty"] };

/**
 * The CAT step's read of a sitting taken ({@link catInputsOf} in the module's terms): each sitting
 * the application's sittings query gives (metis's claim-pinned `sessionOpenSitting`), matched at
 * the session's own learner (`#ledger/ledger.schema.ts` learnerPinOf), where its test has an
 * adaptive section. No parameter names the learner or the sitting: its served parameters are the
 * sittings query's, followed by its own, the prior data ({@link catPriorDataParams}). It is built
 * at the source's layer, the application's, which stands above the delivery level and reaches both
 * the sittings query and every relation the read joins. Built again over the same level and source,
 * it is the same declaration (grizzle's identity by content), so no caller holds a build to reuse.
 *
 * @param delivery - The Delivery level.
 * @param source - The application's sittings: its layer, and its served sittings query, whose head
 *   is exactly `{ stage }`.
 * @returns The read, over the sittings query's parameters and `catPriorDataOf`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catInputsOf = <
  N extends string,
  S extends g.AnyQueryProgram & g.Bindable<never, SittingTags>,
>(
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) => {
  const f = delivery.relations;
  const attachments = catAttachmentsOf(delivery);
  const pin = learnerPinOf(delivery.learner);
  const sittings: S = source.sittings;
  /**
   * The source's layer stands above the delivery level, so its names hold the delivery level's;
   * TypeScript states no lower bound on N, so the layer is read at the delivery level's names
   * (grizzle's describe checks the reach).
   */
  const layer = source.layer as unknown as Parameters<typeof g.query<DeliveryNames>>[1];

  const built = g
    .query("catInputs", layer)
    .params({ ...(sittings.params as g.NoParams), ...catPriorDataParams })
    .rule((r, p) => {
      /**
       * The sittings query bound to the read's own parameters of the same names, which `.params`
       * declared from its own.
       */
      const terms: Readonly<Record<string, unknown>> = p;
      const own = sittings.bind(
        Object.fromEntries(
          Object.keys(sittings.params).map((name) => [name, terms[name]]),
        ) as never,
      );
      const { bindings, child } = pin.of(r.vars({ catLearner: pin.mapping }).catLearner);
      const { stage } = r.vars({ catSitting: own }).catSitting;
      const { package: pkg, path: test, seed } = r.vars({ catTest: f.TestSession }).catTest;
      const { section } = r.vars({ catTestAdaptive: f.AdaptiveSection }).catTestAdaptive;

      return r
        .atom(pin.mapping, bindings)
        .atom(own, { stage })
        .atom(f.TestSession, { child, package: pkg, path: test, seed, stage })
        .atom(f.AdaptiveSection, { package: pkg, path: test, section })
        .project({
          child,
          package: pkg,
          readAt: g.epochMicros(g.transactionTimestamp),
          seed,
          stage,
          test,
        });
    })
    .nest(attachments.children, g.many);
  /**
   * The served parameters as built: the sittings query's, then the read's own.
   */
  const served = built as typeof built & {
    readonly params: S["params"] & typeof catPriorDataParams;
  };

  return declaring(served, [served, attachments]);
};

/**
 * The CAT step's read of a sitting its call takes in the write that starts it
 * ({@link catOpenInputsOf} in the module's terms): the take's sitting, its test and its seed, as
 * parameters, where the test has an adaptive section and the session's own learner (pinned,
 * `#ledger/ledger.schema.ts` learnerPinOf) holds no test session of that key.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `stage`, `package`, `path` and `seed`, and `catPriorDataOf`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catOpenInputsOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const attachments = catAttachmentsOf(delivery);
  const pin = learnerPinOf(delivery.learner);

  const built = g
    .query("catOpenInputs", delivery.layer)
    .params({
      package: takenHeading.package,
      path: takenHeading.path,
      seed: takenHeading.seed,
      stage: takenHeading.stage,
      ...catPriorDataParams,
    })
    .rule((r, p) => {
      const { bindings, child } = pin.of(r.vars({ catOpenLearner: pin.mapping }).catOpenLearner);
      const { section } = r.vars({ catOpenAdaptive: f.AdaptiveSection }).catOpenAdaptive;

      return r
        .atom(pin.mapping, bindings)
        .atom(f.AdaptiveSection, { package: p.package, path: p.path, section })
        .select(r.antijoin(f.TestSession, { child, stage: p.stage }))
        .project({
          child,
          package: p.package,
          readAt: g.epochMicros(g.transactionTimestamp),
          seed: p.seed,
          stage: p.stage,
          test: p.path,
        });
    })
    .nest(attachments.children, g.many);

  return declaring(built, [built, attachments]);
});

/**
 * Whether an engine has returned an identifier before, for a section or a session (reading
 * `cat-luid`), as the session's learner may see it: the registration (`CatSection`, content, no
 * learner's) of the call's `engine` that holds the call's `identifier`, and the session's own
 * learner's candidate session (`CatSession`) of that engine that holds it, a row each. The read is
 * the learner's by construction, its `CatSession` atom bound to the learner the session's claim
 * maps to (`#ledger/ledger.schema.ts` learnerPinOf), which no caller names. Another learner's
 * session holding the identifier is no row here: its reuse is refused at the write, by
 * `CatSession`'s key `CatSession_engine_identifier_key` on (engine, identifier), which holds across
 * learners whatever a principal's policies admit.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `engine` and `identifier`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catLuidOf = perLevel((delivery: DeliveryLevel) => {
  const { CatSection, CatSession } = delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  const built = g
    .query("catLuid", delivery.layer)
    .params({
      engine: CatSession.heading.engine,
      identifier: CatSession.heading.identifier,
    })
    .rule((r, p) => {
      const { bindings, child } = pin.of(r.vars({ luidLearner: pin.mapping }).luidLearner);

      return r
        .atom(pin.mapping, bindings)
        .atom(CatSession, { child, engine: p.engine, identifier: p.identifier })
        .project({ identifier: p.identifier });
    })
    .rule((r, p) => {
      const { n } = r.vars({ luidSection: CatSection }).luidSection;

      return r
        .atom(CatSection, { engine: p.engine, identifier: p.identifier, n })
        .project({ identifier: p.identifier });
    });

  return declaring(built, [built]);
});

/**
 * The registrations a sitting's candidate sessions found their engine holds no more (ruling B8;
 * reading `cat-unknownobject`): each session the step ended `section` where its `createSession`
 * answered `unknownobject`, so with its request and no `CatSession` (a registration that ended
 * before the entry ends it `unavailable`, with no request, and one that ends while it lives ends
 * it `section` after its `CatSession`), by its request's registration, where that registration has
 * not ended: its test's package and document, the section's place and its number, with the engine
 * and the section identifier its `CatSection` holds. The step's write is a session's and writes no
 * registration's row; the application retires each (`#ledger/cat/registrations.ts`
 * retireSection), whose `endSection` the engine answers `unknownobject` too, so the registration
 * ends `unknown` (docs/cat/engine-seam.md, "Outcomes"). The sitting is the session's own learner's
 * (pinned, `#ledger/ledger.schema.ts` learnerPinOf) at the call's `stage`.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `stage`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catUnknownSectionsOf = perLevel((delivery: DeliveryLevel) => {
  const { CatSection, CatSectionEnd, CatSession, CatSessionEnd, CatSessionRequest, TestSession } =
    delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  const built = g
    .query("catUnknownSections", delivery.layer)
    .params({ stage: CatSessionEnd.heading.stage })
    .rule((r, p) => {
      const { bindings, child } = pin.of(r.vars({ unknownLearner: pin.mapping }).unknownLearner);
      const { section } = r.vars({ unknownEnded: CatSessionEnd }).unknownEnded;
      const { n } = r.vars({ unknownRequest: CatSessionRequest }).unknownRequest;
      const { package: testPackage, path } = r.vars({ unknownTest: TestSession }).unknownTest;
      const { engine, identifier } = r.vars({ unknownSection: CatSection }).unknownSection;

      return r
        .atom(pin.mapping, bindings)
        .atom(CatSessionEnd, { by: "section", child, section, stage: p.stage })
        .atom(CatSessionRequest, { child, n, section, stage: p.stage })
        .select(r.antijoin(CatSession, { child, section, stage: p.stage }))
        .atom(TestSession, { child, package: testPackage, path, stage: p.stage })
        .atom(CatSection, { engine, identifier, n, path, section, testPackage })
        .select(r.antijoin(CatSectionEnd, { n, path, section, testPackage }))
        .project({ engine, identifier, n, path, section, testPackage });
    });

  return declaring(built, [built]);
});
