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
import * as g from "@bjornpagen/grizzle";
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
import type { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";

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
    package: g.TermOf<typeof PackageName>;
    seed: g.TermOf<typeof DecisionSeed>;
    test: g.TermOf<typeof EntryPath>;
  }>;

/**
 * A natural number as a parent row carries it to the reads attached to it, an input of theirs.
 */
type NaturalTerm = g.Term<
  g.DomainOf<typeof g.natural>,
  unknown,
  g.InputOrigin,
  "int8",
  unknown,
  g.Facts,
  unknown
>;

/**
 * A reported outcome's key as a parent row carries it, each field an input ({@link NaturalTerm}):
 * its session's sitting and section's place, its submission and its number.
 */
type ReportedTerms = Readonly<{
  child: g.Term<string, unknown, g.InputOrigin, "text", unknown, g.Facts, unknown>;
  o: NaturalTerm;
  s: NaturalTerm;
  section: NaturalTerm;
  stage: g.Term<
    g.DomainOf<typeof SittingKey>,
    unknown,
    g.InputOrigin,
    "int8",
    unknown,
    g.Facts,
    unknown
  >;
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
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "statedBaseTypeOutcome");
        const { baseType } = g.v(f.CatOutcomeBaseType, "statedBaseType");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .match(f.CatOutcomeBaseType, { baseType, child, o, s, section, stage })
          .find({
            attribute: OutcomeBaseType.make("stated", { baseType }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "unstatedBaseTypeOutcome");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .where(r.not(f.CatOutcomeBaseType, { child, o, s, section, stage }))
          .find({ attribute: OutcomeBaseType.make("unstated", {}), child, o, s, section, stage });
      }),
    fields: (at: ReportedTerms) =>
      g.query(delivery).rule((r) => {
        const { field, v } = g.v(f.CatOutcomeValueField, "reportedField");

        return r.match(f.CatOutcomeValueField, { ...keyOf(at), field, v }).find({ field, v });
      }),
    interpretations: g
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "statedInterpretationOutcome");
        const { text } = g.v(f.CatOutcomeInterpretation, "statedInterpretation");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .match(f.CatOutcomeInterpretation, { child, o, s, section, stage, text })
          .find({
            attribute: OutcomeInterpretation.make("stated", { text }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "unstatedInterpretationOutcome");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .where(r.not(f.CatOutcomeInterpretation, { child, o, s, section, stage }))
          .find({
            attribute: OutcomeInterpretation.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    longInterpretations: g
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(
          f.CatOutcome,
          "statedLongInterpretationOutcome",
        );
        const { uri } = g.v(f.CatOutcomeLongInterpretation, "statedLongInterpretation");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .match(f.CatOutcomeLongInterpretation, { child, o, s, section, stage, uri })
          .find({
            attribute: OutcomeLongInterpretation.make("stated", { uri }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(
          f.CatOutcome,
          "unstatedLongInterpretationOutcome",
        );

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .where(r.not(f.CatOutcomeLongInterpretation, { child, o, s, section, stage }))
          .find({
            attribute: OutcomeLongInterpretation.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    masteryValues: g
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "statedMasteryValueOutcome");
        const { value } = g.v(f.CatOutcomeMasteryValue, "statedMasteryValue");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .match(f.CatOutcomeMasteryValue, { child, o, s, section, stage, value })
          .find({
            attribute: OutcomeMasteryValue.make("stated", { value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "unstatedMasteryValueOutcome");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .where(r.not(f.CatOutcomeMasteryValue, { child, o, s, section, stage }))
          .find({
            attribute: OutcomeMasteryValue.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    normalMaximums: g
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "statedNormalMaximumOutcome");
        const { value } = g.v(f.CatOutcomeNormalMaximum, "statedNormalMaximum");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .match(f.CatOutcomeNormalMaximum, { child, o, s, section, stage, value })
          .find({
            attribute: OutcomeNormalMaximum.make("stated", { value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "unstatedNormalMaximumOutcome");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .where(r.not(f.CatOutcomeNormalMaximum, { child, o, s, section, stage }))
          .find({
            attribute: OutcomeNormalMaximum.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    normalMinimums: g
      .query(delivery)
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "statedNormalMinimumOutcome");
        const { value } = g.v(f.CatOutcomeNormalMinimum, "statedNormalMinimum");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .match(f.CatOutcomeNormalMinimum, { child, o, s, section, stage, value })
          .find({
            attribute: OutcomeNormalMinimum.make("stated", { value }),
            child,
            o,
            s,
            section,
            stage,
          });
      })
      .rule((r) => {
        const { child, o, s, section, stage } = g.v(f.CatOutcome, "unstatedNormalMinimumOutcome");

        return r
          .match(f.CatOutcome, { child, o, s, section, stage })
          .where(r.not(f.CatOutcomeNormalMinimum, { child, o, s, section, stage }))
          .find({
            attribute: OutcomeNormalMinimum.make("unstated", {}),
            child,
            o,
            s,
            section,
            stage,
          });
      }),
    values: (at: ReportedTerms) =>
      g.query(delivery).rule((r) => {
        const { v, value } = g.v(f.CatOutcomeValue, "reportedValue");

        return r.match(f.CatOutcomeValue, { ...keyOf(at), v, value }).find({ v, value });
      }),
    views: (at: ReportedTerms) =>
      g.query(delivery).rule((r) => {
        const { view } = g.v(f.CatOutcomeView, "reportedView");

        return r.match(f.CatOutcomeView, { ...keyOf(at), view }).find({ view });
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
      g.query(delivery).rule((r) => {
        const { section } = g.v(f.AdaptiveSection, "catAdaptive");

        return r
          .match(f.AdaptiveSection, { package: sitting.package, path: sitting.test, section })
          .find({ section });
      }),
    attempts: ended.attempts,
    contexts: reads.contextsOf,
    counts: reads.countsOf,
    durations: reads.durationsOf,
    ends: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { by, s, section } = g.v(f.CatSessionEnd, "catEnded");

        return r
          .match(f.CatSessionEnd, { by, child: sitting.child, s, section, stage: sitting.stage })
          .find({ by, s, section });
      }),
    graded: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { at, package: pkg, path } = g.v(f.LatestAttempt, "catGraded");
        const { readAt } = g.v(f.GradedRead, "catGradedRead");

        return r
          .match(f.LatestAttempt, {
            at,
            child: sitting.child,
            package: pkg,
            path,
            stage: sitting.stage,
          })
          .match(f.GradedRead, {
            at,
            child: sitting.child,
            package: pkg,
            path,
            readAt,
            stage: sitting.stage,
          })
          .find({ package: pkg, path, readAt });
      }),
    incidents: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { i, section } = g.v(f.CatSessionIncident, "catMet");

        return r
          .match(f.CatSessionIncident, { child: sitting.child, i, section, stage: sitting.stage })
          .find({ i, section });
      }),
    keptItems: (sitting: CatSittingTerms) =>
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
            .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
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
        .attach("fields", reported.fields, "array"),
    keptTest: (sitting: CatSittingTerms) =>
      g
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
            .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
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
        .attach("fields", reported.fields, "array"),
    linear: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { start } = g.v(f.TestPart, "catLinearPart");

        return r
          .match(f.TestPart, {
            navigation: f.NavigationMode.handle("linear"),
            package: sitting.package,
            path: sitting.test,
            start,
            submission: f.SubmissionMode.handle("individual"),
          })
          .find({ start });
      }),
    members: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { document, item, itemPackage, part, section, start } = g.v(
          f.TestMember,
          "catMember",
        );

        return r
          .match(f.TestMember, {
            document,
            item,
            itemPackage,
            package: sitting.package,
            part,
            path: sitting.test,
            section,
            start,
          })
          .find({ item, package: itemPackage, part, path: document, section, start });
      }),
    partEnds: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { part } = g.v(f.PartEnd, "catPartEnded");

        return r
          .match(f.PartEnd, { child: sitting.child, part, stage: sitting.stage })
          .find({ part });
      }),
    parts: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { part, start } = g.v(f.TestPart, "catPart");

        return r
          .match(f.TestPart, { package: sitting.package, part, path: sitting.test, start })
          .find({ part, start });
      }),
    pending: ended.pending,
    places: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { package: pkg, path, place } = g.v(f.MemberPlace, "catPlaced");

        return r
          .match(f.MemberPlace, {
            child: sitting.child,
            package: pkg,
            path,
            place,
            stage: sitting.stage,
          })
          .find({ package: pkg, path, place });
      }),
    priorData: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const provided = r.relation("catPriorDataOf", catPriorDataHeading);
        const { k, key, section, value } = g.v(provided, "catProvided");

        return r
          .match(provided, { child: sitting.child, k, key, section, stage: sitting.stage, value })
          .find({ k, key, section, value });
      }),
    ranks: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { document, item, itemPackage, section } = g.v(f.TestMember, "catRanked");

        return r
          .match(f.TestMember, {
            document,
            item,
            itemPackage,
            package: sitting.package,
            path: sitting.test,
            section,
          })
          .match(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .find({
            package: itemPackage,
            path: document,
            rank: g.Fn.call(orderingRank, {
              decision: g.Type.base(sitting.seed),
              identifier: item,
              package: sitting.package,
            }),
          });
      }),
    registrations: (sitting: CatSittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { n, section } = g.v(f.CatSessionRequest, "catRequestedOn");
          const { engine, identifier } = g.v(f.CatSection, "catRequestedSection");

          return r
            .match(f.CatSessionRequest, {
              child: sitting.child,
              n,
              section,
              stage: sitting.stage,
            })
            .match(f.CatSection, {
              engine,
              identifier,
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .find({ engine, identifier, n, section });
        })
        .rule((r) => {
          const { n, section } = g.v(f.CatSectionUsable, "catUsableOn");
          const { engine, identifier } = g.v(f.CatSection, "catUsableSection");

          return r
            .match(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .where(
              r.not(f.CatSessionRequest, {
                child: sitting.child,
                section,
                stage: sitting.stage,
              }),
            )
            .match(f.CatSection, {
              engine,
              identifier,
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .find({ engine, identifier, n, section });
        }),
    reported: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { package: pkg, path, section } = g.v(f.CatSubmissionAttempt, "catReported");

        return r
          .match(f.CatSubmissionAttempt, {
            child: sitting.child,
            package: pkg,
            path,
            section,
            stage: sitting.stage,
          })
          .find({ package: pkg, path, section });
      }),
    requests: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { section } = g.v(f.CatSessionRequest, "catRequested");

        return r
          .match(f.CatSessionRequest, { child: sitting.child, section, stage: sitting.stage })
          .find({ section });
      }),
    sessions: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { engine, identifier, section } = g.v(f.CatSession, "catCreated");

        return r
          .match(f.CatSession, {
            child: sitting.child,
            engine,
            identifier,
            section,
            stage: sitting.stage,
          })
          .find({ engine, identifier, section });
      }),
    shuffled: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { section } = g.v(f.SectionShuffle, "catShuffled");

        return r
          .match(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .find({ section });
      }),
    stageItems: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { i, item, s, section } = g.v(f.CatStageItem, "catListed");

        return r
          .match(f.CatStageItem, {
            child: sitting.child,
            i,
            item,
            s,
            section,
            stage: sitting.stage,
          })
          .find({ i, item, s, section });
      }),
    stageLengths: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { length, s, section } = g.v(f.CatStageLength, "catLength");

        return r
          .match(f.CatStageLength, {
            child: sitting.child,
            length,
            s,
            section,
            stage: sitting.stage,
          })
          .find({ length, s, section });
      }),
    stages: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { s, section } = g.v(f.CatStage, "catArrived");

        return r
          .match(f.CatStage, { child: sitting.child, s, section, stage: sitting.stage })
          .find({ s, section });
      }),
    started: (at: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { at: started } = g.v(f.TestVisit, "catStarted");

        return r
          .match(f.TestVisit, { at: started, child: at.child, k: 0n, stage: at.stage })
          .find({ at: started });
      }),
    states: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { s, section, state } = g.v(f.CatSessionState, "catHeld");

        return r
          .match(f.CatSessionState, {
            child: sitting.child,
            s,
            section,
            stage: sitting.stage,
            state,
          })
          .find({ s, section, state });
      }),
    submissions: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { s, section, takenAt } = g.v(f.CatSubmission, "catSubmitted");

        return r
          .match(f.CatSubmission, {
            child: sitting.child,
            s,
            section,
            stage: sitting.stage,
            takenAt,
          })
          .find({ s, section, takenAt });
      }),
    unlimited: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { start } = g.v(f.UnlimitedMember, "catUnlimited");

        return r
          .match(f.UnlimitedMember, { package: sitting.package, path: sitting.test, start })
          .find({ start });
      }),
    usable: (sitting: CatSittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { n, section } = g.v(f.CatSessionRequest, "catStillRequested");

          return r
            .match(f.CatSessionRequest, {
              child: sitting.child,
              n,
              section,
              stage: sitting.stage,
            })
            .match(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .find({ section });
        })
        .rule((r) => {
          const { n, section } = g.v(f.CatSectionUsable, "catNowUsable");

          return r
            .match(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .where(
              r.not(f.CatSessionRequest, {
                child: sitting.child,
                section,
                stage: sitting.stage,
              }),
            )
            .find({ section });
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

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(f.TestSession, "catTest");
      const { section } = g.v(f.AdaptiveSection, "catTestAdaptive");

      return r
        .match(f.TestSession, { child, package: pkg, path: test, seed, stage })
        .match(f.AdaptiveSection, { package: pkg, path: test, section })
        .find({ child, package: pkg, readAt: r.param("readAt", g.int8), seed, stage, test });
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
    .attach("started", a.started, "array");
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

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", takenHeading.child);
      const stage = r.param("stage", takenHeading.stage);
      const pkg = r.param("package", takenHeading.package);
      const test = r.param("path", takenHeading.path);
      const seed = r.param("seed", takenHeading.seed);
      const { section } = g.v(f.AdaptiveSection, "catOpenAdaptive");

      return r
        .match(f.AdaptiveSection, { package: pkg, path: test, section })
        .where(r.not(f.TestSession, { child, stage }))
        .find({ child, package: pkg, readAt: r.param("readAt", g.int8), seed, stage, test });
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
    .attach("started", a.started, "array");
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
    .query(delivery)
    .rule((r) => {
      const engine = r.param("engine", CatSession.fields.engine);
      const identifier = r.param("identifier", CatSession.fields.identifier);
      const { child } = g.v(CatSession, "luidSession");

      return r.match(CatSession, { child, engine, identifier }).find({ identifier });
    })
    .rule((r) => {
      const engine = r.param("engine", CatSession.fields.engine);
      const identifier = r.param("identifier", CatSession.fields.identifier);
      const { n } = g.v(CatSection, "luidSection");

      return r.match(CatSection, { engine, identifier, n }).find({ identifier });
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

  return g.query(delivery).rule((r) => {
    const child = r.param("child", CatSessionEnd.fields.child);
    const stage = r.param("stage", CatSessionEnd.fields.stage);
    const { section } = g.v(CatSessionEnd, "unknownEnded");
    const { n } = g.v(CatSessionRequest, "unknownRequest");
    const { package: testPackage, path } = g.v(TestSession, "unknownTest");
    const { engine, identifier } = g.v(CatSection, "unknownSection");

    return r
      .match(CatSessionEnd, { by: "section", child, section, stage })
      .match(CatSessionRequest, { child, n, section, stage })
      .where(r.not(CatSession, { child, section, stage }))
      .match(TestSession, { child, package: testPackage, path, stage })
      .match(CatSection, { engine, identifier, n, path, section, testPackage })
      .where(r.not(CatSectionEnd, { n, path, section, testPackage }))
      .find({ engine, identifier, n, path, section, testPackage });
  });
};
