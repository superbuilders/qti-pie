/**
 * What a CAT 1.0 step reads of a sitting (`#ledger/cat-step.ts`): one served statement keyed by the
 * call's sitting, read beside the answer or the start that may call an engine, the engines'
 * identifiers taken ({@link catLuidOf}), read once an engine returned one, and the registrations
 * the sitting's sessions found their engine holds no more ({@link catUnknownSectionsOf}), read
 * after the step's write, each of which the application retires.
 *
 * - {@link catInputsOf}, over the call's `child` and `stage`: a sitting taken, its row where its test
 *   has an adaptive section, with its key, its test and its decision's seed. A sitting of a test
 *   with none has no row, so its answers and its start call no engine and read nothing more.
 * - {@link catOpenInputsOf}, over the take's parameters (`child`, `stage`, `package`, `path` and
 *   `seed`, `#ledger/sitting-queries.ts` takenHeading): a sitting its call takes in the write it
 *   starts it in (metis's open: its pin, the take and the start in one write, SERVE D46), read
 *   before that write, so it holds no test session yet. Its row is the one {@link catInputsOf}
 *   would read just after the take: the test's rows, the ranks drawn from `seed` as the take draws
 *   them, and none of the sitting's own, which the take writes none of before a start; a sitting
 *   that holds a test session already has none.
 *
 * Each is clocked (`readAt`, the database's instant as it read), the instant a step stamps a test's
 * end at where it ends the sitting after its last adaptive section (`#ledger/cat-step.ts`
 * CatFinish).
 *
 * Attached to the row, each keyed by the sitting, the test's read through the row's own package and
 * document, as it holds them:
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
 *   member of one with its rank in the sitting (`#ledger/ordering.ts` orderingRank of the row's
 *   seed, as the take draws it);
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
 *   (`#ledger/grading/reads.ts` endReadsOf, as an end's read; reading `cat-maximal-report`); and
 *   `graded`, each item session's latest attempt by its item with the instant of the read its grade
 *   was computed from (`GradedRead`), the datestamp a report gives the item it closed (reading
 *   `cat-datestamps`);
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
import { endReadsOf, sittingReadsOf } from "#ledger/grading/reads.ts";
import {
  OutcomeBaseType,
  OutcomeInterpretation,
  OutcomeLongInterpretation,
  OutcomeMasteryValue,
  OutcomeNormalMaximum,
  OutcomeNormalMinimum,
} from "#ledger/cat-sessions.ts";
import { anyText, LearnerId, SittingKey } from "#ledger/keys.ts";
import type { DecisionSeed } from "#ledger/keys.ts";
import { orderingRank } from "#ledger/ordering.ts";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import { takenHeading } from "#ledger/sitting-queries.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.ts";

/**
 * The prior data an application gives a section's request (IM §7.1.7 `priorData`; reading
 * `cat-pnp-demographics-prior`), the `catPriorDataOf` relation parameter's heading: by the sitting,
 * the adaptive section's place and the pair's place `k`, from 1, its `key` and `value`.
 */
export const catPriorDataHeading = {
  child: LearnerId,
  k: g.natural,
  key: anyText,
  section: g.natural,
  stage: SittingKey,
  value: anyText,
} as const;

/**
 * The CAT read's row as it carries it to its attachments: the sitting's key, its test's package and
 * document, and its decision's seed.
 */
type CatSittingTerms = SittingTerms &
  Readonly<{
    package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
    seed: g.TermOf<typeof DecisionSeed, unknown, g.InputOrigin>;
    test: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
  }>;

/**
 * A natural number as a parent row carries it to the reads attached to it, an input of theirs.
 */
type NaturalTerm = g.TermOf<typeof g.natural, unknown, g.InputOrigin>;

/**
 * A reported outcome's key as a parent row carries it, each field an input ({@link NaturalTerm}):
 * its session's sitting and section's place, its submission and its number.
 */
type ReportedTerms = Readonly<{
  child: g.TermOf<typeof LearnerId, unknown, g.InputOrigin>;
  o: NaturalTerm;
  s: NaturalTerm;
  section: NaturalTerm;
  stage: g.TermOf<typeof SittingKey, unknown, g.InputOrigin>;
}>;

/**
 * The reads of what an engine gave a reported outcome.
 *
 * - Attached under a row that carries the outcome's key ({@link ReportedTerms}): its views, and its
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
 */
const reportedReadsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const keyOf = (at: ReportedTerms) => ({
    child: at.child,
    o: at.o,
    s: at.s,
    section: at.section,
    stage: at.stage,
  });

  return {
    baseTypes: g
      .query("baseTypes", delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ statedBaseTypeOutcome: f.CatOutcome }).statedBaseTypeOutcome;
        const { baseType } = r.vars({ statedBaseType: f.CatOutcomeBaseType }).statedBaseType;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeBaseType, { baseType, child, o, s, section, stage })
          .project({
            attribute: OutcomeBaseType.make("stated", { baseType }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ unstatedBaseTypeOutcome: f.CatOutcome }).unstatedBaseTypeOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeBaseType, { child, o, s, section, stage }))
          .project({ attribute: OutcomeBaseType.make("unstated", {}), child, o, s, section, stage });
      }),
    fields: (at: ReportedTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { field, v } = r.vars({ reportedField: f.CatOutcomeValueField }).reportedField;

        return r.atom(f.CatOutcomeValueField, { ...keyOf(at), field, v }).project({ field, v });
      }),
    interpretations: g
      .query("interpretations", delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ statedInterpretationOutcome: f.CatOutcome }).statedInterpretationOutcome;
        const { text } = r.vars({ statedInterpretation: f.CatOutcomeInterpretation }).statedInterpretation;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeInterpretation, { child, o, s, section, stage, text })
          .project({
            attribute: OutcomeInterpretation.make("stated", { text }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ unstatedInterpretationOutcome: f.CatOutcome }).unstatedInterpretationOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeInterpretation, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeInterpretation.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    longInterpretations: g
      .query("longInterpretations", delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ statedLongInterpretationOutcome: f.CatOutcome }).statedLongInterpretationOutcome;
        const { uri } = r.vars({ statedLongInterpretation: f.CatOutcomeLongInterpretation }).statedLongInterpretation;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeLongInterpretation, { child, o, s, section, stage, uri })
          .project({
            attribute: OutcomeLongInterpretation.make("stated", { uri }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ unstatedLongInterpretationOutcome: f.CatOutcome }).unstatedLongInterpretationOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeLongInterpretation, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeLongInterpretation.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    masteryValues: g
      .query("masteryValues", delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ statedMasteryValueOutcome: f.CatOutcome }).statedMasteryValueOutcome;
        const { value } = r.vars({ statedMasteryValue: f.CatOutcomeMasteryValue }).statedMasteryValue;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeMasteryValue, { child, o, s, section, stage, value })
          .project({
            attribute: OutcomeMasteryValue.make("stated", { value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ unstatedMasteryValueOutcome: f.CatOutcome }).unstatedMasteryValueOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeMasteryValue, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeMasteryValue.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    normalMaximums: g
      .query("normalMaximums", delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ statedNormalMaximumOutcome: f.CatOutcome }).statedNormalMaximumOutcome;
        const { value } = r.vars({ statedNormalMaximum: f.CatOutcomeNormalMaximum }).statedNormalMaximum;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeNormalMaximum, { child, o, s, section, stage, value })
          .project({
            attribute: OutcomeNormalMaximum.make("stated", { value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ unstatedNormalMaximumOutcome: f.CatOutcome }).unstatedNormalMaximumOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeNormalMaximum, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeNormalMaximum.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    normalMinimums: g
      .query("normalMinimums", delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ statedNormalMinimumOutcome: f.CatOutcome }).statedNormalMinimumOutcome;
        const { value } = r.vars({ statedNormalMinimum: f.CatOutcomeNormalMinimum }).statedNormalMinimum;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .atom(f.CatOutcomeNormalMinimum, { child, o, s, section, stage, value })
          .project({
            attribute: OutcomeNormalMinimum.make("stated", { value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = r.vars({ unstatedNormalMinimumOutcome: f.CatOutcome }).unstatedNormalMinimumOutcome;

        return r
          .atom(f.CatOutcome, { child, o, s, section, stage })
          .select(r.antijoin(f.CatOutcomeNormalMinimum, { child, o, s, section, stage }))
          .project({
            attribute: OutcomeNormalMinimum.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    values: (at: ReportedTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { v, value } = r.vars({ reportedValue: f.CatOutcomeValue }).reportedValue;

        return r.atom(f.CatOutcomeValue, { ...keyOf(at), v, value }).project({ v, value });
      }),
    views: (at: ReportedTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { view } = r.vars({ reportedView: f.CatOutcomeView }).reportedView;

        return r.atom(f.CatOutcomeView, { ...keyOf(at), view }).project({ view });
      }),
  } as const;
};

/**
 * The CAT read's attachments, each a read of the row it is attached to ({@link CatSittingTerms}).
 *
 * @param delivery - The Delivery level.
 * @returns The attachments, by name.
 */
const catAttachmentsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const reads = sittingReadsOf(delivery);
  const ended = endReadsOf(delivery);
  const reported = reportedReadsOf(delivery);

  return {
    adaptive: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { section } = r.vars({ catAdaptive: f.AdaptiveSection }).catAdaptive;

        return r
          .atom(f.AdaptiveSection, { package: sitting.package, path: sitting.test, section })
          .project({ section });
      }),
    attempts: ended.attempts,
    contexts: reads.contextsOf,
    counts: reads.countsOf,
    durations: reads.durationsOf,
    ends: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { by, s, section } = r.vars({ catEnded: f.CatSessionEnd }).catEnded;

        return r
          .atom(f.CatSessionEnd, { by, child: sitting.child, s, section, stage: sitting.stage })
          .project({ by, s, section });
      }),
    graded: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    incidents: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { i, section } = r.vars({ catMet: f.CatSessionIncident }).catMet;

        return r
          .atom(f.CatSessionIncident, { child: sitting.child, i, section, stage: sitting.stage })
          .project({ i, section });
      }),
    keptItems: (sitting: CatSittingTerms) =>
      __v1_query_attach__awaits_nest_child_read(/* v1: g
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
          } = g.v(f.CatItemOutcomeLatest, "catKeptItem");
          const { cardinality, identifier } = g.v(f.CatOutcome, "catKeptItemOutcome");
          const { attribute: baseType } = g.v(reported.baseTypes, "catKeptItemBaseType");
          const { attribute: interpretation } = g.v(
            reported.interpretations,
            "catKeptItemInterpretation",
          );
          const { attribute: longInterpretation } = g.v(
            reported.longInterpretations,
            "catKeptItemLongInterpretation",
          );
          const { attribute: masteryValue } = g.v(
            reported.masteryValues,
            "catKeptItemMasteryValue",
          );
          const { attribute: normalMaximum } = g.v(
            reported.normalMaximums,
            "catKeptItemNormalMaximum",
          );
          const { attribute: normalMinimum } = g.v(
            reported.normalMinimums,
            "catKeptItemNormalMinimum",
          );

          return r
            .match(f.CatItemOutcomeLatest, {
              child,
              o,
              package: pkg,
              path,
              s,
              section,
              stage,
              target,
            })
            .match(f.CatOutcome, { cardinality, child, identifier, o, s, section, stage })
            .match(reported.baseTypes, { attribute: baseType, child, o, s, section, stage })
            .match(reported.interpretations, {
              attribute: interpretation,
              child,
              o,
              s,
              section,
              stage,
            })
            .match(reported.longInterpretations, {
              attribute: longInterpretation,
              child,
              o,
              s,
              section,
              stage,
            })
            .match(reported.masteryValues, { attribute: masteryValue, child, o, s, section, stage })
            .match(reported.normalMaximums, {
              attribute: normalMaximum,
              child,
              o,
              s,
              section,
              stage,
            })
            .match(reported.normalMinimums, {
              attribute: normalMinimum,
              child,
              o,
              s,
              section,
              stage,
            })
            .where(g.Logic.eq(child, sitting.child), g.Logic.eq(stage, sitting.stage))
            .find({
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
        .attach("views", reported.views, "array")
        .attach("values", reported.values, "array")
        .attach("fields", reported.fields, "array") */),
    keptTest: (sitting: CatSittingTerms) =>
      __v1_query_attach__awaits_nest_child_read(/* v1: g
        .query(delivery)
        .rule((r) => {
          const { child, o, s, section, stage, target } = g.v(
            f.CatTestOutcomeLatest,
            "catKeptTest",
          );
          const { engine } = g.v(f.CatSession, "catKeptTestSession");
          const { cardinality, identifier } = g.v(f.CatOutcome, "catKeptTestOutcome");
          const { attribute: baseType } = g.v(reported.baseTypes, "catKeptTestBaseType");
          const { attribute: interpretation } = g.v(
            reported.interpretations,
            "catKeptTestInterpretation",
          );
          const { attribute: longInterpretation } = g.v(
            reported.longInterpretations,
            "catKeptTestLongInterpretation",
          );
          const { attribute: masteryValue } = g.v(
            reported.masteryValues,
            "catKeptTestMasteryValue",
          );
          const { attribute: normalMaximum } = g.v(
            reported.normalMaximums,
            "catKeptTestNormalMaximum",
          );
          const { attribute: normalMinimum } = g.v(
            reported.normalMinimums,
            "catKeptTestNormalMinimum",
          );

          return r
            .match(f.CatTestOutcomeLatest, { child, o, s, section, stage, target })
            .match(f.CatSession, { child, engine, section, stage })
            .match(f.CatOutcome, { cardinality, child, identifier, o, s, section, stage })
            .match(reported.baseTypes, { attribute: baseType, child, o, s, section, stage })
            .match(reported.interpretations, {
              attribute: interpretation,
              child,
              o,
              s,
              section,
              stage,
            })
            .match(reported.longInterpretations, {
              attribute: longInterpretation,
              child,
              o,
              s,
              section,
              stage,
            })
            .match(reported.masteryValues, { attribute: masteryValue, child, o, s, section, stage })
            .match(reported.normalMaximums, {
              attribute: normalMaximum,
              child,
              o,
              s,
              section,
              stage,
            })
            .match(reported.normalMinimums, {
              attribute: normalMinimum,
              child,
              o,
              s,
              section,
              stage,
            })
            .where(g.Logic.eq(child, sitting.child), g.Logic.eq(stage, sitting.stage))
            .find({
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
        .attach("views", reported.views, "array")
        .attach("values", reported.values, "array")
        .attach("fields", reported.fields, "array") */),
    linear: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { start } = r.vars({ catLinearPart: f.TestPart }).catLinearPart;

        return r
          .atom(f.TestPart, {
            navigation: f.NavigationMode.handle("linear"),
            package: sitting.package,
            path: sitting.test,
            start,
            submission: f.SubmissionMode.handle("individual"),
          })
          .project({ start });
      }),
    members: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { document, item, itemPackage, part, section, start } = r.vars({ catMember: f.TestMember }).catMember;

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
    partEnds: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { part } = r.vars({ catPartEnded: f.PartEnd }).catPartEnded;

        return r
          .atom(f.PartEnd, { child: sitting.child, part, stage: sitting.stage })
          .project({ part });
      }),
    parts: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { part, start } = r.vars({ catPart: f.TestPart }).catPart;

        return r
          .atom(f.TestPart, { package: sitting.package, part, path: sitting.test, start })
          .project({ part, start });
      }),
    pending: ended.pending,
    places: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    priorData: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).params({ catPriorDataOf: g.relationParam(catPriorDataHeading) }).rule((r, p) => {
        const provided = p.catPriorDataOf;
        const { k, key, section, value } = r.vars({ catProvided: provided }).catProvided;

        return r
          .atom(provided, { child: sitting.child, k, key, section, stage: sitting.stage, value })
          .project({ k, key, section, value });
      }),
    ranks: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { document, item, itemPackage, section } = r.vars({ catRanked: f.TestMember }).catRanked;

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
            rank: orderingRank.call({
              decision: sitting.seed,
              identifier: item,
              package: sitting.package,
            }),
          });
      }),
    registrations: (sitting: CatSittingTerms) =>
      g
        .query(__v1_query_name__awaits_query_name(), delivery)
        .rule((r) => {
          const { n, section } = r.vars({ catRequestedOn: f.CatSessionRequest }).catRequestedOn;
          const { engine, identifier } = r.vars({ catRequestedSection: f.CatSection }).catRequestedSection;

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
          const { engine, identifier } = r.vars({ catUsableSection: f.CatSection }).catUsableSection;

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
    reported: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { package: pkg, path, section } = r.vars({ catReported: f.CatSubmissionAttempt }).catReported;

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
    requests: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { section } = r.vars({ catRequested: f.CatSessionRequest }).catRequested;

        return r
          .atom(f.CatSessionRequest, { child: sitting.child, section, stage: sitting.stage })
          .project({ section });
      }),
    sessions: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    shuffled: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { section } = r.vars({ catShuffled: f.SectionShuffle }).catShuffled;

        return r
          .atom(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .project({ section });
      }),
    stageItems: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    stageLengths: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    stages: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { s, section } = r.vars({ catArrived: f.CatStage }).catArrived;

        return r
          .atom(f.CatStage, { child: sitting.child, s, section, stage: sitting.stage })
          .project({ s, section });
      }),
    started: (at: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { at: started } = r.vars({ catStarted: f.TestVisit }).catStarted;

        return r
          .atom(f.TestVisit, { at: started, child: at.child, k: 0n, stage: at.stage })
          .project({ at: started });
      }),
    states: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    submissions: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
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
    unlimited: (sitting: CatSittingTerms) =>
      g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
        const { start } = r.vars({ catUnlimited: f.UnlimitedMember }).catUnlimited;

        return r
          .atom(f.UnlimitedMember, { package: sitting.package, path: sitting.test, start })
          .project({ start });
      }),
    usable: (sitting: CatSittingTerms) =>
      g
        .query(__v1_query_name__awaits_query_name(), delivery)
        .rule((r) => {
          const { n, section } = r.vars({ catStillRequested: f.CatSessionRequest }).catStillRequested;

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
};

/**
 * The CAT step's read of a sitting taken ({@link catInputsOf} in the module's terms).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`.
 */
export const catInputsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const a = catAttachmentsOf(delivery);

  return __v1_query_attach__awaits_nest_child_read(/* v1: g
    .query(delivery)
    .rule((r) => {
      const child = g.param("child", LearnerId);
      const stage = g.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(f.TestSession, "catTest");
      const { section } = g.v(f.AdaptiveSection, "catTestAdaptive");

      return r
        .match(f.TestSession, { child, package: pkg, path: test, seed, stage })
        .match(f.AdaptiveSection, { package: pkg, path: test, section })
        .find({ child, package: pkg, readAt: g.param("readAt", g.int8), seed, stage, test });
    })
    .attach("members", a.members, "array")
    .attach("parts", a.parts, "array")
    .attach("partEnds", a.partEnds, "array")
    .attach("linear", a.linear, "array")
    .attach("unlimited", a.unlimited, "array")
    .attach("adaptive", a.adaptive, "array")
    .attach("shuffled", a.shuffled, "array")
    .attach("ranks", a.ranks, "array")
    .attach("places", a.places, "array")
    .attach("registrations", a.registrations, "array")
    .attach("usable", a.usable, "array")
    .attach("requests", a.requests, "array")
    .attach("sessions", a.sessions, "array")
    .attach("ends", a.ends, "array")
    .attach("stages", a.stages, "array")
    .attach("stageItems", a.stageItems, "array")
    .attach("stageLengths", a.stageLengths, "array")
    .attach("states", a.states, "array")
    .attach("submissions", a.submissions, "array")
    .attach("reported", a.reported, "array")
    .attach("incidents", a.incidents, "array")
    .attach("priorData", a.priorData, "array")
    .attach("attempts", a.attempts, "array")
    .attach("graded", a.graded, "array")
    .attach("counts", a.counts, "array")
    .attach("durations", a.durations, "array")
    .attach("keptTest", a.keptTest, "array")
    .attach("keptItems", a.keptItems, "array")
    .attach("contexts", a.contexts, "array")
    .attach("pending", a.pending, "array")
    .attach("started", a.started, "array") */);
};

/**
 * The CAT step's read of a sitting its call takes in the write that starts it
 * ({@link catOpenInputsOf} in the module's terms): the take's sitting, its test and its seed, as
 * parameters, where the test has an adaptive section and the sitting holds no test session.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `child`, `stage`, `package`, `path` and `seed`.
 */
export const catOpenInputsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const a = catAttachmentsOf(delivery);

  return __v1_query_attach__awaits_nest_child_read(/* v1: g
    .query(delivery)
    .rule((r) => {
      const child = g.param("child", takenHeading.child);
      const stage = g.param("stage", takenHeading.stage);
      const pkg = g.param("package", takenHeading.package);
      const test = g.param("path", takenHeading.path);
      const seed = g.param("seed", takenHeading.seed);
      const { section } = g.v(f.AdaptiveSection, "catOpenAdaptive");

      return r
        .match(f.AdaptiveSection, { package: pkg, path: test, section })
        .where(r.not(f.TestSession, { child, stage }))
        .find({ child, package: pkg, readAt: g.param("readAt", g.int8), seed, stage, test });
    })
    .attach("members", a.members, "array")
    .attach("parts", a.parts, "array")
    .attach("partEnds", a.partEnds, "array")
    .attach("linear", a.linear, "array")
    .attach("unlimited", a.unlimited, "array")
    .attach("adaptive", a.adaptive, "array")
    .attach("shuffled", a.shuffled, "array")
    .attach("ranks", a.ranks, "array")
    .attach("places", a.places, "array")
    .attach("registrations", a.registrations, "array")
    .attach("usable", a.usable, "array")
    .attach("requests", a.requests, "array")
    .attach("sessions", a.sessions, "array")
    .attach("ends", a.ends, "array")
    .attach("stages", a.stages, "array")
    .attach("stageItems", a.stageItems, "array")
    .attach("stageLengths", a.stageLengths, "array")
    .attach("states", a.states, "array")
    .attach("submissions", a.submissions, "array")
    .attach("reported", a.reported, "array")
    .attach("incidents", a.incidents, "array")
    .attach("priorData", a.priorData, "array")
    .attach("attempts", a.attempts, "array")
    .attach("graded", a.graded, "array")
    .attach("counts", a.counts, "array")
    .attach("durations", a.durations, "array")
    .attach("keptTest", a.keptTest, "array")
    .attach("keptItems", a.keptItems, "array")
    .attach("contexts", a.contexts, "array")
    .attach("pending", a.pending, "array")
    .attach("started", a.started, "array") */);
};

/**
 * Whether an engine has returned an identifier before, for a section or a session (reading
 * `cat-luid`): the registration (`CatSection`) or the candidate session (`CatSession`) of the
 * call's `engine` that holds the call's `identifier`, a row each.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `engine` and `identifier`.
 */
export const catLuidOf = (delivery: DeliveryLevel) => {
  const { CatSection, CatSession } = delivery.relations;

  return g
    .query(__v1_query_name__awaits_query_name(), delivery).params({ engine: CatSession.fields.engine, identifier: CatSession.fields.identifier })
    .rule((r, p) => {
      const { child } = r.vars({ luidSession: CatSession }).luidSession;

      return r.atom(CatSession, { child, engine: p.engine, identifier: p.identifier }).project({ identifier: p.identifier });
    })
    .rule((r, p) => {
      const { n } = r.vars({ luidSection: CatSection }).luidSection;

      return r.atom(CatSection, { engine: p.engine, identifier: p.identifier, n }).project({ identifier: p.identifier });
    });
};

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
 * ends `unknown` (docs/cat/engine-seam.md, "Outcomes").
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `child` and `stage`.
 */
export const catUnknownSectionsOf = (delivery: DeliveryLevel) => {
  const { CatSection, CatSectionEnd, CatSession, CatSessionEnd, CatSessionRequest, TestSession } =
    delivery.relations;

  return g.query(__v1_query_name__awaits_query_name(), delivery).params({ child: CatSessionEnd.fields.child, stage: CatSessionEnd.fields.stage }).rule((r, p) => {
    const { section } = r.vars({ unknownEnded: CatSessionEnd }).unknownEnded;
    const { n } = r.vars({ unknownRequest: CatSessionRequest }).unknownRequest;
    const { package: testPackage, path } = r.vars({ unknownTest: TestSession }).unknownTest;
    const { engine, identifier } = r.vars({ unknownSection: CatSection }).unknownSection;

    return r
      .atom(CatSessionEnd, { by: "section", child: p.child, section, stage: p.stage })
      .atom(CatSessionRequest, { child: p.child, n, section, stage: p.stage })
      .select(r.antijoin(CatSession, { child: p.child, section, stage: p.stage }))
      .atom(TestSession, { child: p.child, package: testPackage, path, stage: p.stage })
      .atom(CatSection, { engine, identifier, n, path, section, testPackage })
      .select(r.antijoin(CatSectionEnd, { n, path, section, testPackage }))
      .project({ engine, identifier, n, path, section, testPackage });
  });
};
