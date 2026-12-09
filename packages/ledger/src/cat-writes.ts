/**
 * What a CAT 1.0 engine's calls write of a sitting's candidate session (docs/cat/resources.md,
 * "ledger: candidate sessions"), two strata of the graded write that made the calls
 * ({@link catStrataOf}): an answer's (`#ledger/grading/writes.ts` catAnswerGradedOf), its facts in
 * the answer's first stratum and its reports after its grades, so they read the attempts and
 * processing the write's earlier strata stored, or a start's (`#ledger/grading/writes.ts`
 * catStartGradedOf), its facts in the start's stratum. The engine answers in process, a pure
 * synchronous function (`#ledger/cat/seam.ts`), so the shell around the grade calls it between the
 * write's read and the write itself (`#ledger/cat-step.ts`), and every claim, its call and its
 * answer are these strata's rows, carried as relation parameters only the ledger's step builds
 * ({@link CatParams}), each row of the call's one sitting (`sittings`) and keyed by the adaptive
 * section's place in its test, `section`.
 *
 * - A claim's instant is the write's (every clock of a call shares its instant), stamped beside the
 *   sitting's moment at it (`TestMoment`, "Every moment the sitting's"): a request
 *   (`CatSessionRequest`, of the registration its step's read found usable, `CatSectionUsable`), a
 *   submission (`CatSubmission`), an end (`CatSessionEnd`) and an incident (`CatSessionIncident`),
 *   and the call each session's claims are at (`CatSessionCall`).
 * - A call reads its registration's end again here, absent at the end row's whole key, under that
 *   row's own lock, borrowed shared, which every write of an end borrows exclusive
 *   (docs/cat/open-questions.md, "The end read absent"): the write holds its `CatSessionCall` only
 *   where the registration has not ended, and a claim of a call at none is refused ("Nothing after
 *   a registration's end"), so a call whose registration ended after its step's read is refused as
 *   stale, and its retry ends `section` (`#ledger/cat-step.ts`).
 * - A reported item's instant is its closing attempt's, stated from the stored attempt the submission
 *   reports (`LatestAttempt`, `ProcessedAttempt`), so a report names the attempt it read.
 * - An answer's outcomes carry the merge's answer for each (`#ledger/cat-merge.ts`): the variables it
 *   feeds (`CatOutcomeFeeds`) or why it feeds none (`CatOutcomeIgnored`), and the last of them to
 *   feed each variable, put as its latest feed (`CatTestOutcomeLatest`, `CatItemOutcomeLatest`).
 * - A pool item presented, and the static members past a session's end, take their places
 *   (`MemberPlace`, each with the place before it), and a shuffling section's members among them
 *   their ranks (`ShuffleRank`, drawn as the take draws them: `#ledger/ordering.ts` orderingRank of
 *   the sitting's seed).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { CatOutcomeIgnoreCauseTerm, CatSessionEndBy } from "#ledger/cat/rosters.ts";
import type {
  BaseTypeTerm,
  CardinalityTerm,
  CatInvalidRuleTerm,
  CatOperationTerm,
  CodeMajorTerm,
  CodeMinorTerm,
  SeverityTerm,
  ViewTerm,
} from "#ledger/cat/seam.ts";
import { orderingRank } from "#ledger/ordering.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { sittingHeading } from "#ledger/sitting-queries.ts";

/**
 * A row of a session the call's sitting holds, by its section's place.
 */
interface OfSection {
  readonly section: bigint;
}

/**
 * A row of a session's stage or submission `s`.
 */
interface OfStage extends OfSection {
  readonly s: bigint;
}

/**
 * A row of the `o`-th outcome the answer to submission `s` reported.
 */
interface OfOutcome extends OfStage {
  readonly o: bigint;
}

/**
 * A row of a session's `i`-th incident.
 */
interface OfIncident extends OfSection {
  readonly i: bigint;
}

/**
 * The CAT strata's parameters, each the rows of one relation they write, of the call's one
 * sitting, built by the ledger's step alone (`#ledger/cat-step.ts`): what the engine's calls
 * claimed and answered, and the places and ranks the moves they decide take.
 */
export interface CatParams {
  /**
   * A session qti-pie ended whose `endSession` answered a success, a warning or `unknownobject`
   * (`CatSessionAbort`).
   */
  readonly catAborts: readonly OfSection[];
  /**
   * A submission whose answer was a success and valid (`CatSubmissionAnswer`).
   */
  readonly catAnswers: readonly OfStage[];
  /**
   * A submission claimed at its part's end, its closing one (`CatSubmissionClosing`; reading
   * `cat-part-end`).
   */
  readonly catClosings: readonly OfStage[];
  /**
   * A session whose engine the write calls, once however many calls it makes of it
   * (`CatSessionCall`, its instant the call's), on its request's registration `n` of its section,
   * of the sitting's test (`testPackage`, `path`): its insert reads that registration's end.
   */
  readonly catCalls: readonly (OfSection & {
    readonly n: bigint;
    readonly path: string;
    readonly testPackage: string;
  })[];
  /**
   * An answer's `Context` session identifiers, `j` from 1 (`CatEngineContext`).
   */
  readonly catContexts: readonly (OfStage & {
    readonly identifier: string;
    readonly j: bigint;
    readonly sourceId: string;
  })[];
  /**
   * The digest of the `demographics` a request sent (`CatSessionDemographics`).
   */
  readonly catDemographics: readonly (OfSection & { readonly digest: g.Sha256 })[];
  /**
   * A session's end, after `s` submissions (`CatSessionEnd`, its instant the call's).
   */
  readonly catEnds: readonly (OfSection & {
    readonly by: (typeof CatSessionEndBy.handles)[number];
    readonly s: bigint;
  })[];
  /**
   * An incident's description (`CatSessionIncidentDescription`).
   */
  readonly catIncidentDescriptions: readonly (OfIncident & { readonly text: string })[];
  /**
   * The rule an invalid answer broke (`CatSessionIncidentInvalid`).
   */
  readonly catIncidentInvalids: readonly (OfIncident & { readonly rule: CatInvalidRuleTerm })[];
  /**
   * An incident's code minor fields, `m` from 1 (`CatSessionIncidentMinor`).
   */
  readonly catIncidentMinors: readonly (OfIncident & {
    readonly field: string;
    readonly m: bigint;
    readonly value: CodeMinorTerm;
  })[];
  /**
   * An incident's status (`CatSessionIncidentStatus`).
   */
  readonly catIncidentStatuses: readonly (OfIncident & {
    readonly codeMajor: CodeMajorTerm;
    readonly severity: SeverityTerm;
  })[];
  /**
   * An incident (`CatSessionIncident`, its instant the call's).
   */
  readonly catIncidents: readonly (OfIncident & {
    readonly kind: "failure" | "invalid" | "warning";
    readonly operation: CatOperationTerm;
  })[];
  /**
   * The last outcome of an answer to feed a variable of an item, by the item's package and
   * document, the variable's latest feed (`CatItemOutcomeLatest`, put).
   */
  readonly catItemOutcomeLatest: readonly (OfOutcome & {
    readonly package: string;
    readonly path: string;
    readonly target: string;
  })[];
  /**
   * An outcome's base type (`CatOutcomeBaseType`).
   */
  readonly catOutcomeBaseTypes: readonly (OfOutcome & { readonly baseType: BaseTypeTerm })[];
  /**
   * A variable of its scope an outcome feeds, by identifier (`CatOutcomeFeeds`; the merge's,
   * `#ledger/cat-merge.ts`).
   */
  readonly catOutcomeFeeds: readonly (OfOutcome & { readonly target: string })[];
  /**
   * Why an outcome feeds nothing (`CatOutcomeIgnored`; the merge's).
   */
  readonly catOutcomeIgnored: readonly (OfOutcome & {
    readonly cause: CatOutcomeIgnoreCauseTerm;
  })[];
  /**
   * An outcome's interpretation (`CatOutcomeInterpretation`).
   */
  readonly catOutcomeInterpretations: readonly (OfOutcome & { readonly text: string })[];
  /**
   * The pool item an outcome is of, by its item's package and document (`CatOutcomeItem`).
   */
  readonly catOutcomeItems: readonly (OfOutcome & {
    readonly package: string;
    readonly path: string;
  })[];
  /**
   * An outcome's long interpretation (`CatOutcomeLongInterpretation`).
   */
  readonly catOutcomeLongInterpretations: readonly (OfOutcome & { readonly uri: string })[];
  /**
   * An outcome's mastery value (`CatOutcomeMasteryValue`).
   */
  readonly catOutcomeMasteryValues: readonly (OfOutcome & { readonly value: number })[];
  /**
   * An outcome's normal maximum (`CatOutcomeNormalMaximum`).
   */
  readonly catOutcomeNormalMaximums: readonly (OfOutcome & { readonly value: number })[];
  /**
   * An outcome's normal minimum (`CatOutcomeNormalMinimum`).
   */
  readonly catOutcomeNormalMinimums: readonly (OfOutcome & { readonly value: number })[];
  /**
   * A record outcome's value's field (`CatOutcomeValueField`).
   */
  readonly catOutcomeValueFields: readonly (OfOutcome & {
    readonly field: string;
    readonly v: bigint;
  })[];
  /**
   * An outcome's values, `v` from 0 (`CatOutcomeValue`).
   */
  readonly catOutcomeValues: readonly (OfOutcome & {
    readonly v: bigint;
    readonly value: QtiSingle;
  })[];
  /**
   * An outcome's views (`CatOutcomeView`).
   */
  readonly catOutcomeViews: readonly (OfOutcome & { readonly view: ViewTerm })[];
  /**
   * An outcome an answer reported, `o` from 1 (`CatOutcome`).
   */
  readonly catOutcomes: readonly (OfOutcome & {
    readonly cardinality: CardinalityTerm;
    readonly identifier: string;
  })[];
  /**
   * A member placed, by its item's package and document (`MemberPlace`).
   */
  readonly catPlaces: readonly {
    readonly package: string;
    readonly path: string;
    readonly place: bigint;
    readonly prior: bigint;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * The digest of the `personalNeedsAndPreferences` a request sent (`CatSessionPnp`).
   */
  readonly catPnps: readonly (OfSection & { readonly digest: g.Sha256 })[];
  /**
   * A prior data pair a request sent, `k` from 1 (`CatPriorData`).
   */
  readonly catPriorData: readonly (OfSection & {
    readonly k: bigint;
    readonly key: string;
    readonly value: string;
  })[];
  /**
   * A prior data pair's glossary URI (`CatPriorDataGlossary`).
   */
  readonly catPriorGlossaries: readonly (OfSection & {
    readonly k: bigint;
    readonly uri: string;
  })[];
  /**
   * A member of a shuffling section placed, by its item's package and document (`ShuffleRank`).
   */
  readonly catRanks: readonly {
    readonly package: string;
    readonly path: string;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * A pool item a submission first reported, by its item's package and document
   * (`CatSubmissionAttempt`).
   */
  readonly catReported: readonly (OfStage & {
    readonly package: string;
    readonly path: string;
  })[];
  /**
   * A request (`CatSessionRequest`, its instant the call's), on the registration `n` of its
   * section, of the sitting's test (`testPackage`, `path`), the one the step's read found usable.
   */
  readonly catRequests: readonly (OfSection & {
    readonly n: bigint;
    readonly path: string;
    readonly testPackage: string;
  })[];
  /**
   * A session the engine created (`CatSession`).
   */
  readonly catSessions: readonly (OfSection & {
    readonly engine: string;
    readonly identifier: string;
  })[];
  /**
   * A stage's item, `i` from 1 (`CatStageItem`).
   */
  readonly catStageItems: readonly (OfStage & { readonly i: bigint; readonly item: string })[];
  /**
   * A stage's `stageLength` (`CatStageLength`).
   */
  readonly catStageLengths: readonly (OfStage & { readonly length: bigint })[];
  /**
   * A stage that arrived (`CatStage`).
   */
  readonly catStages: readonly OfStage[];
  /**
   * A stage's `sessionState` (`CatSessionState`).
   */
  readonly catStates: readonly (OfStage & { readonly state: string })[];
  /**
   * A submission (`CatSubmission`, its instant the call's).
   */
  readonly catSubmissions: readonly OfStage[];
  /**
   * The last outcome of an answer to feed a variable of the test, the variable's latest feed
   * (`CatTestOutcomeLatest`, put).
   */
  readonly catTestOutcomeLatest: readonly (OfOutcome & { readonly target: string })[];
}

/**
 * The CAT strata's parameters where no engine was called: every relation empty, so a write that
 * holds the strata and calls no engine writes nothing of them.
 */
export const noCat: CatParams = {
  catAborts: [],
  catAnswers: [],
  catCalls: [],
  catClosings: [],
  catContexts: [],
  catDemographics: [],
  catEnds: [],
  catIncidentDescriptions: [],
  catIncidentInvalids: [],
  catIncidentMinors: [],
  catIncidentStatuses: [],
  catIncidents: [],
  catItemOutcomeLatest: [],
  catOutcomeBaseTypes: [],
  catOutcomeFeeds: [],
  catOutcomeIgnored: [],
  catOutcomeInterpretations: [],
  catOutcomeItems: [],
  catOutcomeLongInterpretations: [],
  catOutcomeMasteryValues: [],
  catOutcomeNormalMaximums: [],
  catOutcomeNormalMinimums: [],
  catOutcomeValueFields: [],
  catOutcomeValues: [],
  catOutcomeViews: [],
  catOutcomes: [],
  catPlaces: [],
  catPnps: [],
  catPriorData: [],
  catPriorGlossaries: [],
  catRanks: [],
  catReported: [],
  catRequests: [],
  catSessions: [],
  catStageItems: [],
  catStageLengths: [],
  catStages: [],
  catStates: [],
  catSubmissions: [],
  catTestOutcomeLatest: [],
};

/**
 * The CAT relations whose rows a CAT 1.0 step claims at keys its read found free: a section's
 * session and its request's data, the session's next stage, submission, incident and end, the abort
 * it owes, every row of an answer's outcomes and their merges, and of a report. Two writes graded
 * on one read claim the same keys, so the database refuses the later one's rows there, and that
 * refusal says its read is stale (`#ledger/grading/shell.ts`). With the sitting's relations the
 * strata claim ({@link sittingClaims}), those they put ({@link catPuts}) and those they write at no
 * key another write can claim ({@link catUnclaimed}) they are every relation the strata write,
 * which `cat-writes.test.ts` holds them to, from the strata's own type, so a relation the strata
 * come to write is named in one of the four or the typecheck fails.
 */
export const catClaims = [
  "CatEngineContext",
  "CatOutcome",
  "CatOutcomeBaseType",
  "CatOutcomeFeeds",
  "CatOutcomeIgnored",
  "CatOutcomeInterpretation",
  "CatOutcomeItem",
  "CatOutcomeLongInterpretation",
  "CatOutcomeMasteryValue",
  "CatOutcomeNormalMaximum",
  "CatOutcomeNormalMinimum",
  "CatOutcomeValue",
  "CatOutcomeValueField",
  "CatOutcomeView",
  "CatPriorData",
  "CatPriorDataGlossary",
  "CatSession",
  "CatSessionAbort",
  "CatSessionDemographics",
  "CatSessionEnd",
  "CatSessionIncident",
  "CatSessionIncidentDescription",
  "CatSessionIncidentInvalid",
  "CatSessionIncidentMinor",
  "CatSessionIncidentStatus",
  "CatSessionPnp",
  "CatSessionRequest",
  "CatSessionState",
  "CatStage",
  "CatStageItem",
  "CatStageLength",
  "CatSubmission",
  "CatSubmissionAnswer",
  "CatSubmissionAttempt",
  "CatSubmissionClosing",
] as const;

/**
 * The sitting's relations the CAT strata claim as a sitting program does
 * (`#ledger/sitting-programs.ts` sittingWrites names them): a member the step presents takes its
 * place, the one after the place before it, and a shuffling section's member its rank, each at a
 * key two writes graded on one read both find free.
 */
export const sittingClaims = ["MemberPlace", "ShuffleRank"] as const;

/**
 * The relations the CAT strata write that two writes graded on one read never both hold a row of at
 * one key, so neither claims anything there: each is keyed by the write's own instant, which its
 * clock reads at the write and no other write shares (every clock of a call shares its instant).
 * `CatSessionCall`, the call each session's claims are at, and `TestMoment`, the sitting's moment
 * at it (`#ledger/sitting-programs.ts` sittingWrites names it).
 */
export const catUnclaimed = ["CatSessionCall", "TestMoment"] as const;

/**
 * The relations the CAT strata put: each variable's latest engine feed, of the test or of an item,
 * which every answer that feeds it moves (`CatTestOutcomeLatest`, `CatItemOutcomeLatest`). A put is
 * refused at no key, so neither claims anything: an answer's write puts them beside its claims of
 * the answer, which two writes graded on one read both make, and "One latest engine value" holds
 * each to the feeds the write stored.
 */
export const catPuts = ["CatItemOutcomeLatest", "CatTestOutcomeLatest"] as const;

/**
 * Every relation the CAT strata write, the claims of a session's ({@link catClaims}), of a
 * sitting's ({@link sittingClaims}), the puts ({@link catPuts}) and the unclaimed
 * ({@link catUnclaimed}): what `cat-writes.test.ts` holds the strata's own writes equal to.
 */
export const catStrataWrites = [
  ...catClaims,
  ...sittingClaims,
  ...catPuts,
  ...catUnclaimed,
] as const;

/**
 * The relations the CAT strata write beside the sitting programs' (`MemberPlace`, `ShuffleRank`,
 * `TestMoment`: `#ledger/sitting-programs.ts` sittingWrites), by name and by the mode a role writes
 * each by, each closed, so a role's lists name them: the claims ({@link catClaims}) and each call's
 * own row it inserts, the latest feeds it puts ({@link catPuts}).
 */
export const catWrites = { insert: [...catClaims, "CatSessionCall"], write: catPuts } as const;

/**
 * The CAT strata: every row {@link CatParams} carries, of the call's sitting, in two. `facts`, every
 * row but a report's, the claims, answers, places and ranks, with the sitting's moment at the
 * write's instant, which stamps every claim's: a write unions it into the stratum that stamps its
 * other moment, if any, since a call stamps a clock in one stratum, and it reads nothing a graded
 * write stores. `reports`, each reported item's attempt (`CatSubmissionAttempt`), stated from the
 * attempt the write stored, so a write sequences it after the strata that store its attempts, and
 * the latest feeds it puts ({@link catPuts}), which stamp nothing: a put beside the facts' inserts
 * would make their stratum several statements, which stamps no clock.
 *
 * @param delivery - The Delivery level.
 * @returns The two, each over the call's `sittings` and its `cat…` relation parameters.
 */
export const catStrataOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const section = f.CatSession.fields.section;
  const s = f.CatStage.fields.s;
  const o = f.CatOutcome.fields.o;
  const i = f.CatSessionIncident.fields.i;
  const headings = {
    aborts: { section },
    answers: { s, section },
    calls: {
      n: f.CatSection.fields.n,
      path: f.CatSection.fields.path,
      section,
      testPackage: f.CatSection.fields.testPackage,
    },
    closings: { s, section },
    contexts: {
      identifier: f.CatEngineContext.fields.identifier,
      j: f.CatEngineContext.fields.j,
      s,
      section,
      sourceId: f.CatEngineContext.fields.sourceId,
    },
    demographics: { digest: f.CatSessionDemographics.fields.digest, section },
    ends: { by: f.CatSessionEnd.fields.by, s, section },
    incidentDescriptions: { i, section, text: f.CatSessionIncidentDescription.fields.text },
    incidentInvalids: { i, rule: f.CatSessionIncidentInvalid.fields.rule, section },
    incidentMinors: {
      field: f.CatSessionIncidentMinor.fields.field,
      i,
      m: f.CatSessionIncidentMinor.fields.m,
      section,
      value: f.CatSessionIncidentMinor.fields.value,
    },
    incidentStatuses: {
      codeMajor: f.CatSessionIncidentStatus.fields.codeMajor,
      i,
      section,
      severity: f.CatSessionIncidentStatus.fields.severity,
    },
    incidents: {
      i,
      kind: f.CatSessionIncident.fields.kind,
      operation: f.CatSessionIncident.fields.operation,
      section,
    },
    itemOutcomeLatest: {
      o,
      package: f.CatItemOutcomeLatest.fields.package,
      path: f.CatItemOutcomeLatest.fields.path,
      s,
      section,
      target: f.CatItemOutcomeLatest.fields.target,
    },
    outcomeBaseTypes: { baseType: f.CatOutcomeBaseType.fields.baseType, o, s, section },
    outcomeFeeds: { o, s, section, target: f.CatOutcomeFeeds.fields.target },
    outcomeIgnored: { cause: f.CatOutcomeIgnored.fields.cause, o, s, section },
    outcomeInterpretations: { o, s, section, text: f.CatOutcomeInterpretation.fields.text },
    outcomeItems: {
      o,
      package: f.CatOutcomeItem.fields.package,
      path: f.CatOutcomeItem.fields.path,
      s,
      section,
    },
    outcomeLongInterpretations: { o, s, section, uri: f.CatOutcomeLongInterpretation.fields.uri },
    outcomeMasteryValues: { o, s, section, value: f.CatOutcomeMasteryValue.fields.value },
    outcomeNormalMaximums: { o, s, section, value: f.CatOutcomeNormalMaximum.fields.value },
    outcomeNormalMinimums: { o, s, section, value: f.CatOutcomeNormalMinimum.fields.value },
    outcomeValueFields: {
      field: f.CatOutcomeValueField.fields.field,
      o,
      s,
      section,
      v: f.CatOutcomeValueField.fields.v,
    },
    outcomeValues: {
      o,
      s,
      section,
      v: f.CatOutcomeValue.fields.v,
      value: f.CatOutcomeValue.fields.value,
    },
    outcomeViews: { o, s, section, view: f.CatOutcomeView.fields.view },
    outcomes: {
      cardinality: f.CatOutcome.fields.cardinality,
      identifier: f.CatOutcome.fields.identifier,
      o,
      s,
      section,
    },
    places: {
      package: f.MemberPlace.fields.package,
      path: f.MemberPlace.fields.path,
      place: f.MemberPlace.fields.place,
      prior: f.MemberPlace.fields.prior,
      ref: f.MemberPlace.fields.ref,
      section: f.MemberPlace.fields.section,
    },
    pnps: { digest: f.CatSessionPnp.fields.digest, section },
    priorData: {
      k: f.CatPriorData.fields.k,
      key: f.CatPriorData.fields.key,
      section,
      value: f.CatPriorData.fields.value,
    },
    priorGlossaries: {
      k: f.CatPriorDataGlossary.fields.k,
      section,
      uri: f.CatPriorDataGlossary.fields.uri,
    },
    ranks: {
      package: f.ShuffleRank.fields.package,
      path: f.ShuffleRank.fields.path,
      ref: f.ShuffleRank.fields.ref,
      section: f.ShuffleRank.fields.section,
    },
    reported: {
      package: f.CatSubmissionAttempt.fields.package,
      path: f.CatSubmissionAttempt.fields.path,
      s,
      section,
    },
    requests: {
      n: f.CatSection.fields.n,
      path: f.CatSection.fields.path,
      section,
      testPackage: f.CatSection.fields.testPackage,
    },
    sessions: {
      engine: f.CatSession.fields.engine,
      identifier: f.CatSession.fields.identifier,
      section,
    },
    stageItems: { i: f.CatStageItem.fields.i, item: f.CatStageItem.fields.item, s, section },
    stageLengths: { length: f.CatStageLength.fields.length, s, section },
    stages: { s, section },
    states: { s, section, state: f.CatSessionState.fields.state },
    submissions: { s, section },
    testOutcomeLatest: { o, s, section, target: f.CatTestOutcomeLatest.fields.target },
  } as const;

  const facts = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g
        .query(delivery)
        .rule((r) => {
          const sittings = r.relation("sittings", sittingHeading);
          const calls = r.relation("catCalls", headings.calls);
          const { child, stage } = g.v(sittings, "callMoment");
          const called = g.v(calls, "callAt");

          return r
            .match(sittings, { child, stage })
            .match(calls, {
              n: called.n,
              path: called.path,
              section: called.section,
              testPackage: called.testPackage,
            })
            .find({ child, stage });
        })
        .rule((r) => {
          const sittings = r.relation("sittings", sittingHeading);
          const ends = r.relation("catEnds", headings.ends);
          const { child, stage } = g.v(sittings, "endMoment");
          const ended = g.v(ends, "endAt");

          return r
            .match(sittings, { child, stage })
            .match(ends, { by: ended.by, s: ended.s, section: ended.section })
            .find({ child, stage });
        }),
    )
    .insert(
      f.CatSessionCall,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const calls = r.relation("catCalls", headings.calls);
        const { child, stage } = g.v(sittings, "callingSitting");
        const { n, path, section: place, testPackage } = g.v(calls, "catCall");

        return r
          .match(sittings, { child, stage })
          .match(calls, { n, path, section: place, testPackage })
          .match(f.TestSession, { child, package: testPackage, path, stage })
          .where(r.not(f.CatSectionEnd, { n, path, section: place, testPackage }))
          .find({ child, n, section: place, stage });
      }),
    )
    .insert(
      f.CatSessionRequest,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const requests = r.relation("catRequests", headings.requests);
        const { child, stage } = g.v(sittings, "requestingSitting");
        const { n, path, section: place, testPackage } = g.v(requests, "catRequest");

        return r
          .match(sittings, { child, stage })
          .match(requests, { n, path, section: place, testPackage })
          .match(f.TestSession, { child, package: testPackage, path, stage })
          .find({ child, n, section: place, stage });
      }),
    )
    .insert(
      f.CatSessionPnp,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const pnps = r.relation("catPnps", headings.pnps);
        const { child, stage } = g.v(sittings, "pnpSitting");
        const { digest, section: place } = g.v(pnps, "catPnp");

        return r
          .match(sittings, { child, stage })
          .match(pnps, { digest, section: place })
          .find({ child, digest, section: place, stage });
      }),
    )
    .insert(
      f.CatSessionDemographics,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const demographics = r.relation("catDemographics", headings.demographics);
        const { child, stage } = g.v(sittings, "demographicsSitting");
        const { digest, section: place } = g.v(demographics, "catDemographic");

        return r
          .match(sittings, { child, stage })
          .match(demographics, { digest, section: place })
          .find({ child, digest, section: place, stage });
      }),
    )
    .insert(
      f.CatPriorData,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const priorData = r.relation("catPriorData", headings.priorData);
        const { child, stage } = g.v(sittings, "priorSitting");
        const { k, key, section: place, value } = g.v(priorData, "catPrior");

        return r
          .match(sittings, { child, stage })
          .match(priorData, { k, key, section: place, value })
          .find({ child, k, key, section: place, stage, value });
      }),
    )
    .insert(
      f.CatPriorDataGlossary,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const glossaries = r.relation("catPriorGlossaries", headings.priorGlossaries);
        const { child, stage } = g.v(sittings, "glossarySitting");
        const { k, section: place, uri } = g.v(glossaries, "catGlossary");

        return r
          .match(sittings, { child, stage })
          .match(glossaries, { k, section: place, uri })
          .find({ child, k, section: place, stage, uri });
      }),
    )
    .insert(
      f.CatSession,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const sessions = r.relation("catSessions", headings.sessions);
        const { child, stage } = g.v(sittings, "createdSitting");
        const { engine, identifier, section: place } = g.v(sessions, "catSession");

        return r
          .match(sittings, { child, stage })
          .match(sessions, { engine, identifier, section: place })
          .find({ child, engine, identifier, section: place, stage });
      }),
    )
    .insert(
      f.CatStage,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const stages = r.relation("catStages", headings.stages);
        const { child, stage } = g.v(sittings, "stagedSitting");
        const arrived = g.v(stages, "catStage");

        return r
          .match(sittings, { child, stage })
          .match(stages, { s: arrived.s, section: arrived.section })
          .find({ child, s: arrived.s, section: arrived.section, stage });
      }),
    )
    .insert(
      f.CatStageItem,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const items = r.relation("catStageItems", headings.stageItems);
        const { child, stage } = g.v(sittings, "stageItemSitting");
        const listed = g.v(items, "catStageItem");

        return r
          .match(sittings, { child, stage })
          .match(items, { i: listed.i, item: listed.item, s: listed.s, section: listed.section })
          .find({
            child,
            i: listed.i,
            item: listed.item,
            s: listed.s,
            section: listed.section,
            stage,
          });
      }),
    )
    .insert(
      f.CatStageLength,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const lengths = r.relation("catStageLengths", headings.stageLengths);
        const { child, stage } = g.v(sittings, "stageLengthSitting");
        const given = g.v(lengths, "catStageLength");

        return r
          .match(sittings, { child, stage })
          .match(lengths, { length: given.length, s: given.s, section: given.section })
          .find({ child, length: given.length, s: given.s, section: given.section, stage });
      }),
    )
    .insert(
      f.CatSessionState,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const states = r.relation("catStates", headings.states);
        const { child, stage } = g.v(sittings, "stateSitting");
        const held = g.v(states, "catState");

        return r
          .match(sittings, { child, stage })
          .match(states, { s: held.s, section: held.section, state: held.state })
          .find({ child, s: held.s, section: held.section, stage, state: held.state });
      }),
    )
    .insert(
      f.CatSubmission,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const submissions = r.relation("catSubmissions", headings.submissions);
        const { child, stage } = g.v(sittings, "submittingSitting");
        const submitted = g.v(submissions, "catSubmission");

        return r
          .match(sittings, { child, stage })
          .match(submissions, { s: submitted.s, section: submitted.section })
          .find({ child, s: submitted.s, section: submitted.section, stage });
      }),
    )
    .insert(
      f.CatSubmissionClosing,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const closings = r.relation("catClosings", headings.closings);
        const { child, stage } = g.v(sittings, "closingSitting");
        const closed = g.v(closings, "catClosing");

        return r
          .match(sittings, { child, stage })
          .match(closings, { s: closed.s, section: closed.section })
          .find({ child, s: closed.s, section: closed.section, stage });
      }),
    )
    .insert(
      f.CatSubmissionAnswer,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const answers = r.relation("catAnswers", headings.answers);
        const { child, stage } = g.v(sittings, "answeredSitting");
        const answered = g.v(answers, "catAnswer");

        return r
          .match(sittings, { child, stage })
          .match(answers, { s: answered.s, section: answered.section })
          .find({ child, s: answered.s, section: answered.section, stage });
      }),
    )
    .insert(
      f.CatOutcome,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const outcomes = r.relation("catOutcomes", headings.outcomes);
        const { child, stage } = g.v(sittings, "outcomeSitting");
        const reported = g.v(outcomes, "catOutcome");

        return r
          .match(sittings, { child, stage })
          .match(outcomes, {
            cardinality: reported.cardinality,
            identifier: reported.identifier,
            o: reported.o,
            s: reported.s,
            section: reported.section,
          })
          .find({
            cardinality: reported.cardinality,
            child,
            identifier: reported.identifier,
            o: reported.o,
            s: reported.s,
            section: reported.section,
            stage,
          });
      }),
    )
    .insert(
      f.CatOutcomeItem,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const items = r.relation("catOutcomeItems", headings.outcomeItems);
        const { child, stage } = g.v(sittings, "outcomeItemSitting");
        const of = g.v(items, "catOutcomeItem");

        return r
          .match(sittings, { child, stage })
          .match(items, {
            o: of.o,
            package: of.package,
            path: of.path,
            s: of.s,
            section: of.section,
          })
          .find({
            child,
            o: of.o,
            package: of.package,
            path: of.path,
            s: of.s,
            section: of.section,
            stage,
          });
      }),
    )
    .insert(
      f.CatOutcomeBaseType,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const types = r.relation("catOutcomeBaseTypes", headings.outcomeBaseTypes);
        const { child, stage } = g.v(sittings, "outcomeTypeSitting");
        const typed = g.v(types, "catOutcomeBaseType");

        return r
          .match(sittings, { child, stage })
          .match(types, {
            baseType: typed.baseType,
            o: typed.o,
            s: typed.s,
            section: typed.section,
          })
          .find({
            baseType: typed.baseType,
            child,
            o: typed.o,
            s: typed.s,
            section: typed.section,
            stage,
          });
      }),
    )
    .insert(
      f.CatOutcomeView,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const views = r.relation("catOutcomeViews", headings.outcomeViews);
        const { child, stage } = g.v(sittings, "outcomeViewSitting");
        const shown = g.v(views, "catOutcomeView");

        return r
          .match(sittings, { child, stage })
          .match(views, { o: shown.o, s: shown.s, section: shown.section, view: shown.view })
          .find({ child, o: shown.o, s: shown.s, section: shown.section, stage, view: shown.view });
      }),
    )
    .insert(
      f.CatOutcomeInterpretation,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const texts = r.relation("catOutcomeInterpretations", headings.outcomeInterpretations);
        const { child, stage } = g.v(sittings, "interpretationSitting");
        const read = g.v(texts, "catInterpretation");

        return r
          .match(sittings, { child, stage })
          .match(texts, { o: read.o, s: read.s, section: read.section, text: read.text })
          .find({ child, o: read.o, s: read.s, section: read.section, stage, text: read.text });
      }),
    )
    .insert(
      f.CatOutcomeLongInterpretation,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const uris = r.relation(
          "catOutcomeLongInterpretations",
          headings.outcomeLongInterpretations,
        );
        const { child, stage } = g.v(sittings, "longInterpretationSitting");
        const read = g.v(uris, "catLongInterpretation");

        return r
          .match(sittings, { child, stage })
          .match(uris, { o: read.o, s: read.s, section: read.section, uri: read.uri })
          .find({ child, o: read.o, s: read.s, section: read.section, stage, uri: read.uri });
      }),
    )
    .insert(
      f.CatOutcomeNormalMaximum,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const values = r.relation("catOutcomeNormalMaximums", headings.outcomeNormalMaximums);
        const { child, stage } = g.v(sittings, "normalMaximumSitting");
        const bound = g.v(values, "catNormalMaximum");

        return r
          .match(sittings, { child, stage })
          .match(values, { o: bound.o, s: bound.s, section: bound.section, value: bound.value })
          .find({
            child,
            o: bound.o,
            s: bound.s,
            section: bound.section,
            stage,
            value: bound.value,
          });
      }),
    )
    .insert(
      f.CatOutcomeNormalMinimum,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const values = r.relation("catOutcomeNormalMinimums", headings.outcomeNormalMinimums);
        const { child, stage } = g.v(sittings, "normalMinimumSitting");
        const bound = g.v(values, "catNormalMinimum");

        return r
          .match(sittings, { child, stage })
          .match(values, { o: bound.o, s: bound.s, section: bound.section, value: bound.value })
          .find({
            child,
            o: bound.o,
            s: bound.s,
            section: bound.section,
            stage,
            value: bound.value,
          });
      }),
    )
    .insert(
      f.CatOutcomeMasteryValue,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const values = r.relation("catOutcomeMasteryValues", headings.outcomeMasteryValues);
        const { child, stage } = g.v(sittings, "masterySitting");
        const bound = g.v(values, "catMasteryValue");

        return r
          .match(sittings, { child, stage })
          .match(values, { o: bound.o, s: bound.s, section: bound.section, value: bound.value })
          .find({
            child,
            o: bound.o,
            s: bound.s,
            section: bound.section,
            stage,
            value: bound.value,
          });
      }),
    )
    .insert(
      f.CatOutcomeValue,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const values = r.relation("catOutcomeValues", headings.outcomeValues);
        const { child, stage } = g.v(sittings, "outcomeValueSitting");
        const held = g.v(values, "catOutcomeValue");

        return r
          .match(sittings, { child, stage })
          .match(values, {
            o: held.o,
            s: held.s,
            section: held.section,
            v: held.v,
            value: held.value,
          })
          .find({
            child,
            o: held.o,
            s: held.s,
            section: held.section,
            stage,
            v: held.v,
            value: held.value,
          });
      }),
    )
    .insert(
      f.CatOutcomeValueField,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const fields = r.relation("catOutcomeValueFields", headings.outcomeValueFields);
        const { child, stage } = g.v(sittings, "outcomeFieldSitting");
        const named = g.v(fields, "catOutcomeField");

        return r
          .match(sittings, { child, stage })
          .match(fields, {
            field: named.field,
            o: named.o,
            s: named.s,
            section: named.section,
            v: named.v,
          })
          .find({
            child,
            field: named.field,
            o: named.o,
            s: named.s,
            section: named.section,
            stage,
            v: named.v,
          });
      }),
    )
    .insert(
      f.CatEngineContext,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const contexts = r.relation("catContexts", headings.contexts);
        const { child, stage } = g.v(sittings, "contextSitting");
        const given = g.v(contexts, "catContext");

        return r
          .match(sittings, { child, stage })
          .match(contexts, {
            identifier: given.identifier,
            j: given.j,
            s: given.s,
            section: given.section,
            sourceId: given.sourceId,
          })
          .find({
            child,
            identifier: given.identifier,
            j: given.j,
            s: given.s,
            section: given.section,
            sourceId: given.sourceId,
            stage,
          });
      }),
    )
    .insert(
      f.CatOutcomeFeeds,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const feeds = r.relation("catOutcomeFeeds", headings.outcomeFeeds);
        const { child, stage } = g.v(sittings, "feedSitting");
        const fed = g.v(feeds, "catOutcomeFeed");

        return r
          .match(sittings, { child, stage })
          .match(feeds, { o: fed.o, s: fed.s, section: fed.section, target: fed.target })
          .find({ child, o: fed.o, s: fed.s, section: fed.section, stage, target: fed.target });
      }),
    )
    .insert(
      f.CatOutcomeIgnored,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const causes = r.relation("catOutcomeIgnored", headings.outcomeIgnored);
        const { child, stage } = g.v(sittings, "ignoredSitting");
        const ignored = g.v(causes, "catOutcomeIgnored");

        return r
          .match(sittings, { child, stage })
          .match(causes, {
            cause: ignored.cause,
            o: ignored.o,
            s: ignored.s,
            section: ignored.section,
          })
          .find({
            cause: ignored.cause,
            child,
            o: ignored.o,
            s: ignored.s,
            section: ignored.section,
            stage,
          });
      }),
    )
    .insert(
      f.CatSessionEnd,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const ends = r.relation("catEnds", headings.ends);
        const { child, stage } = g.v(sittings, "endedSitting");
        const ended = g.v(ends, "catEnd");

        return r
          .match(sittings, { child, stage })
          .match(ends, { by: ended.by, s: ended.s, section: ended.section })
          .find({ by: ended.by, child, s: ended.s, section: ended.section, stage });
      }),
    )
    .insert(
      f.CatSessionAbort,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const aborts = r.relation("catAborts", headings.aborts);
        const { child, stage } = g.v(sittings, "abortedSitting");
        const aborted = g.v(aborts, "catAbort");

        return r
          .match(sittings, { child, stage })
          .match(aborts, { section: aborted.section })
          .find({ child, section: aborted.section, stage });
      }),
    )
    .insert(
      f.CatSessionIncident,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const incidents = r.relation("catIncidents", headings.incidents);
        const { child, stage } = g.v(sittings, "incidentSitting");
        const met = g.v(incidents, "catIncident");

        return r
          .match(sittings, { child, stage })
          .match(incidents, {
            i: met.i,
            kind: met.kind,
            operation: met.operation,
            section: met.section,
          })
          .find({
            child,
            i: met.i,
            kind: met.kind,
            operation: met.operation,
            section: met.section,
            stage,
          });
      }),
    )
    .insert(
      f.CatSessionIncidentStatus,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const statuses = r.relation("catIncidentStatuses", headings.incidentStatuses);
        const { child, stage } = g.v(sittings, "statusSitting");
        const status = g.v(statuses, "catIncidentStatus");

        return r
          .match(sittings, { child, stage })
          .match(statuses, {
            codeMajor: status.codeMajor,
            i: status.i,
            section: status.section,
            severity: status.severity,
          })
          .find({
            child,
            codeMajor: status.codeMajor,
            i: status.i,
            section: status.section,
            severity: status.severity,
            stage,
          });
      }),
    )
    .insert(
      f.CatSessionIncidentMinor,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const minors = r.relation("catIncidentMinors", headings.incidentMinors);
        const { child, stage } = g.v(sittings, "minorSitting");
        const minor = g.v(minors, "catIncidentMinor");

        return r
          .match(sittings, { child, stage })
          .match(minors, {
            field: minor.field,
            i: minor.i,
            m: minor.m,
            section: minor.section,
            value: minor.value,
          })
          .find({
            child,
            field: minor.field,
            i: minor.i,
            m: minor.m,
            section: minor.section,
            stage,
            value: minor.value,
          });
      }),
    )
    .insert(
      f.CatSessionIncidentDescription,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const texts = r.relation("catIncidentDescriptions", headings.incidentDescriptions);
        const { child, stage } = g.v(sittings, "descriptionSitting");
        const described = g.v(texts, "catIncidentDescription");

        return r
          .match(sittings, { child, stage })
          .match(texts, { i: described.i, section: described.section, text: described.text })
          .find({
            child,
            i: described.i,
            section: described.section,
            stage,
            text: described.text,
          });
      }),
    )
    .insert(
      f.CatSessionIncidentInvalid,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const invalids = r.relation("catIncidentInvalids", headings.incidentInvalids);
        const { child, stage } = g.v(sittings, "invalidSitting");
        const broken = g.v(invalids, "catIncidentInvalid");

        return r
          .match(sittings, { child, stage })
          .match(invalids, { i: broken.i, rule: broken.rule, section: broken.section })
          .find({ child, i: broken.i, rule: broken.rule, section: broken.section, stage });
      }),
    )
    .insert(
      f.MemberPlace,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const places = r.relation("catPlaces", headings.places);
        const { child, stage } = g.v(sittings, "placingSitting");
        const placed = g.v(places, "catPlace");

        return r
          .match(sittings, { child, stage })
          .match(places, {
            package: placed.package,
            path: placed.path,
            place: placed.place,
            prior: placed.prior,
            ref: placed.ref,
            section: placed.section,
          })
          .match(f.TestSession, { child, stage })
          .find({
            child,
            package: placed.package,
            path: placed.path,
            place: placed.place,
            prior: placed.prior,
            ref: placed.ref,
            section: placed.section,
            stage,
          });
      }),
    )
    .insert(
      f.ShuffleRank,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const ranks = r.relation("catRanks", headings.ranks);
        const { child, stage } = g.v(sittings, "rankingSitting");
        const ranked = g.v(ranks, "catRank");
        const { package: pkg, path: test, seed: decision } = g.v(f.TestSession, "rankingTest");
        const { item } = g.v(f.TestMember, "rankedMember");

        return r
          .match(sittings, { child, stage })
          .match(ranks, {
            package: ranked.package,
            path: ranked.path,
            ref: ranked.ref,
            section: ranked.section,
          })
          .match(f.TestSession, { child, package: pkg, path: test, seed: decision, stage })
          .match(f.TestMember, {
            document: ranked.path,
            item,
            itemPackage: ranked.package,
            package: pkg,
            path: test,
            section: ranked.section,
            start: ranked.ref,
          })
          .find({
            child,
            package: ranked.package,
            path: ranked.path,
            rank: g.Fn.call(orderingRank, {
              decision: g.Type.base(decision),
              identifier: item,
              package: pkg,
            }),
            ref: ranked.ref,
            section: ranked.section,
            stage,
          });
      }),
    );
  const reports = g.ChangeSet.empty(delivery)
    .insert(
      f.CatSubmissionAttempt,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const reported = r.relation("catReported", headings.reported);
        const { child, stage } = g.v(sittings, "reportingSitting");
        const item = g.v(reported, "catReportedItem");
        const { at } = g.v(f.LatestAttempt, "reportedAttempt");

        return r
          .match(sittings, { child, stage })
          .match(reported, {
            package: item.package,
            path: item.path,
            s: item.s,
            section: item.section,
          })
          .match(f.TestSession, { child, stage })
          .match(f.LatestAttempt, { at, child, package: item.package, path: item.path, stage })
          .match(f.ProcessedAttempt, { at, child, package: item.package, path: item.path, stage })
          .find({
            at,
            child,
            package: item.package,
            path: item.path,
            s: item.s,
            section: item.section,
            stage,
          });
      }),
    )
    .put(
      f.CatTestOutcomeLatest,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const latest = r.relation("catTestOutcomeLatest", headings.testOutcomeLatest);
        const { child, stage } = g.v(sittings, "testLatestSitting");
        const last = g.v(latest, "catTestLatest");

        return r
          .match(sittings, { child, stage })
          .match(latest, { o: last.o, s: last.s, section: last.section, target: last.target })
          .find({
            child,
            o: last.o,
            s: last.s,
            section: last.section,
            stage,
            target: last.target,
          });
      }),
    )
    .put(
      f.CatItemOutcomeLatest,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const latest = r.relation("catItemOutcomeLatest", headings.itemOutcomeLatest);
        const { child, stage } = g.v(sittings, "itemLatestSitting");
        const last = g.v(latest, "catItemLatest");

        return r
          .match(sittings, { child, stage })
          .match(latest, {
            o: last.o,
            package: last.package,
            path: last.path,
            s: last.s,
            section: last.section,
            target: last.target,
          })
          .find({
            child,
            o: last.o,
            package: last.package,
            path: last.path,
            s: last.s,
            section: last.section,
            stage,
            target: last.target,
          });
      }),
    );

  return { facts, reports } as const;
};
