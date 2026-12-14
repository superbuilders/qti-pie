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
 *   reports (`LatestAttempt`, `ProcessedAttempt`), so a report names the attempt it read; a
 *   submission stores the instant its step read the sitting (`CatSubmission.takenAt`), its
 *   `TestResult`'s datestamp (reading `cat-datestamps`).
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
import * as g from "@bjornpagen/grizzle/schema"
import { Sha256 } from "@bjornpagen/grizzle/run";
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
import { sittingHeadingOf } from "#ledger/sitting-queries.ts";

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
    readonly testPackage: Sha256;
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
   * A session's end, after `s` submissions (`CatSessionEnd`, its instant the call's).
   */
  readonly catEnds: readonly (OfSection & {
    readonly by: keyof typeof CatSessionEndBy.value;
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
    readonly package: Sha256;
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
    readonly package: Sha256;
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
    readonly package: Sha256;
    readonly path: string;
    readonly place: bigint;
    readonly prior: bigint;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * The digest of the `personalNeedsAndPreferences` a request sent (`CatSessionPnp`).
   */
  readonly catPnps: readonly (OfSection & { readonly digest: Sha256 })[];
  /**
   * A prior data pair a request sent, `k` from 1 (`CatPriorData`).
   */
  readonly catPriorData: readonly (OfSection & {
    readonly k: bigint;
    readonly key: string;
    readonly value: string;
  })[];
  /**
   * A member of a shuffling section placed, by its item's package and document (`ShuffleRank`).
   */
  readonly catRanks: readonly {
    readonly package: Sha256;
    readonly path: string;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * A pool item a submission first reported, by its item's package and document
   * (`CatSubmissionAttempt`).
   */
  readonly catReported: readonly (OfStage & {
    readonly package: Sha256;
    readonly path: string;
  })[];
  /**
   * A request (`CatSessionRequest`, its instant the call's), on the registration `n` of its
   * section, of the sitting's test (`testPackage`, `path`), the one the step's read found usable.
   */
  readonly catRequests: readonly (OfSection & {
    readonly n: bigint;
    readonly path: string;
    readonly testPackage: Sha256;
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
   * A submission (`CatSubmission`, its instant the call's), with the instant its step read the
   * sitting, its `TestResult`'s datestamp (reading `cat-datestamps`).
   */
  readonly catSubmissions: readonly (OfStage & { readonly takenAt: bigint })[];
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
  "CatSession",
  "CatSessionAbort",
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
 * `TestMoment`: `#ledger/sitting-programs.ts` sittingWrites), by the change a principal makes to
 * each, the lists its policies are built from: `inserted`, the claims ({@link catClaims}) and each
 * call's own row (`CatSessionCall`), each inserted; `put`, the latest feeds ({@link catPuts}), each
 * inserted and updated.
 *
 * @param delivery - The Delivery level.
 * @returns The relations, by change.
 */
export const catWritesOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;

  return {
    inserted: [...catClaims, "CatSessionCall"].map((name) => f[name]),
    put: catPuts.map((name) => f[name]),
  } as const;
};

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
  const section = f.CatSession.heading.section;
  const s = f.CatStage.heading.s;
  const o = f.CatOutcome.heading.o;
  const i = f.CatSessionIncident.heading.i;
  const headings = {
    aborts: { section },
    answers: { s, section },
    calls: {
      n: f.CatSection.heading.n,
      path: f.CatSection.heading.path,
      section,
      testPackage: f.CatSection.heading.testPackage,
    },
    closings: { s, section },
    contexts: {
      identifier: f.CatEngineContext.heading.identifier,
      j: f.CatEngineContext.heading.j,
      s,
      section,
      sourceId: f.CatEngineContext.heading.sourceId,
    },
    ends: { by: f.CatSessionEnd.heading.by, s, section },
    incidentDescriptions: { i, section, text: f.CatSessionIncidentDescription.heading.text },
    incidentInvalids: { i, rule: f.CatSessionIncidentInvalid.heading.rule, section },
    incidentMinors: {
      field: f.CatSessionIncidentMinor.heading.field,
      i,
      m: f.CatSessionIncidentMinor.heading.m,
      section,
      value: f.CatSessionIncidentMinor.heading.value,
    },
    incidentStatuses: {
      codeMajor: f.CatSessionIncidentStatus.heading.codeMajor,
      i,
      section,
      severity: f.CatSessionIncidentStatus.heading.severity,
    },
    incidents: {
      i,
      kind: f.CatSessionIncident.heading.kind,
      operation: f.CatSessionIncident.heading.operation,
      section,
    },
    itemOutcomeLatest: {
      o,
      package: f.CatItemOutcomeLatest.heading.package,
      path: f.CatItemOutcomeLatest.heading.path,
      s,
      section,
      target: f.CatItemOutcomeLatest.heading.target,
    },
    outcomeBaseTypes: { baseType: f.CatOutcomeBaseType.heading.baseType, o, s, section },
    outcomeFeeds: { o, s, section, target: f.CatOutcomeFeeds.heading.target },
    outcomeIgnored: { cause: f.CatOutcomeIgnored.heading.cause, o, s, section },
    outcomeInterpretations: { o, s, section, text: f.CatOutcomeInterpretation.heading.text },
    outcomeItems: {
      o,
      package: f.CatOutcomeItem.heading.package,
      path: f.CatOutcomeItem.heading.path,
      s,
      section,
    },
    outcomeLongInterpretations: { o, s, section, uri: f.CatOutcomeLongInterpretation.heading.uri },
    outcomeMasteryValues: { o, s, section, value: f.CatOutcomeMasteryValue.heading.value },
    outcomeNormalMaximums: { o, s, section, value: f.CatOutcomeNormalMaximum.heading.value },
    outcomeNormalMinimums: { o, s, section, value: f.CatOutcomeNormalMinimum.heading.value },
    outcomeValueFields: {
      field: f.CatOutcomeValueField.heading.field,
      o,
      s,
      section,
      v: f.CatOutcomeValueField.heading.v,
    },
    outcomeValues: {
      o,
      s,
      section,
      v: f.CatOutcomeValue.heading.v,
      value: f.CatOutcomeValue.heading.value,
    },
    outcomeViews: { o, s, section, view: f.CatOutcomeView.heading.view },
    outcomes: {
      cardinality: f.CatOutcome.heading.cardinality,
      identifier: f.CatOutcome.heading.identifier,
      o,
      s,
      section,
    },
    places: {
      package: f.MemberPlace.heading.package,
      path: f.MemberPlace.heading.path,
      place: f.MemberPlace.heading.place,
      prior: f.MemberPlace.heading.prior,
      ref: f.MemberPlace.heading.ref,
      section: f.MemberPlace.heading.section,
    },
    pnps: { digest: f.CatSessionPnp.heading.digest, section },
    priorData: {
      k: f.CatPriorData.heading.k,
      key: f.CatPriorData.heading.key,
      section,
      value: f.CatPriorData.heading.value,
    },
    ranks: {
      package: f.ShuffleRank.heading.package,
      path: f.ShuffleRank.heading.path,
      ref: f.ShuffleRank.heading.ref,
      section: f.ShuffleRank.heading.section,
    },
    reported: {
      package: f.CatSubmissionAttempt.heading.package,
      path: f.CatSubmissionAttempt.heading.path,
      s,
      section,
    },
    requests: {
      n: f.CatSection.heading.n,
      path: f.CatSection.heading.path,
      section,
      testPackage: f.CatSection.heading.testPackage,
    },
    sessions: {
      engine: f.CatSession.heading.engine,
      identifier: f.CatSession.heading.identifier,
      section,
    },
    stageItems: { i: f.CatStageItem.heading.i, item: f.CatStageItem.heading.item, s, section },
    stageLengths: { length: f.CatStageLength.heading.length, s, section },
    stages: { s, section },
    states: { s, section, state: f.CatSessionState.heading.state },
    submissions: { s, section, takenAt: f.CatSubmission.heading.takenAt },
    testOutcomeLatest: { o, s, section, target: f.CatTestOutcomeLatest.heading.target },
  } as const;

  const facts = g
    .transition(delivery.layer)
    .params({
      sittings: g.relationParam(sittingHeadingOf(delivery)),
      catCalls: g.relationParam(headings.calls),
      catEnds: g.relationParam(headings.ends),
      catRequests: g.relationParam(headings.requests),
      catPnps: g.relationParam(headings.pnps),
      catPriorData: g.relationParam(headings.priorData),
      catSessions: g.relationParam(headings.sessions),
      catStages: g.relationParam(headings.stages),
      catStageItems: g.relationParam(headings.stageItems),
      catStageLengths: g.relationParam(headings.stageLengths),
      catStates: g.relationParam(headings.states),
      catSubmissions: g.relationParam(headings.submissions),
      catClosings: g.relationParam(headings.closings),
      catAnswers: g.relationParam(headings.answers),
      catOutcomes: g.relationParam(headings.outcomes),
      catOutcomeItems: g.relationParam(headings.outcomeItems),
      catOutcomeBaseTypes: g.relationParam(headings.outcomeBaseTypes),
      catOutcomeViews: g.relationParam(headings.outcomeViews),
      catOutcomeInterpretations: g.relationParam(headings.outcomeInterpretations),
      catOutcomeLongInterpretations: g.relationParam(headings.outcomeLongInterpretations),
      catOutcomeNormalMaximums: g.relationParam(headings.outcomeNormalMaximums),
      catOutcomeNormalMinimums: g.relationParam(headings.outcomeNormalMinimums),
      catOutcomeMasteryValues: g.relationParam(headings.outcomeMasteryValues),
      catOutcomeValues: g.relationParam(headings.outcomeValues),
      catOutcomeValueFields: g.relationParam(headings.outcomeValueFields),
      catContexts: g.relationParam(headings.contexts),
      catOutcomeFeeds: g.relationParam(headings.outcomeFeeds),
      catOutcomeIgnored: g.relationParam(headings.outcomeIgnored),
      catAborts: g.relationParam(headings.aborts),
      catIncidents: g.relationParam(headings.incidents),
      catIncidentStatuses: g.relationParam(headings.incidentStatuses),
      catIncidentMinors: g.relationParam(headings.incidentMinors),
      catIncidentDescriptions: g.relationParam(headings.incidentDescriptions),
      catIncidentInvalids: g.relationParam(headings.incidentInvalids),
      catPlaces: g.relationParam(headings.places),
      catRanks: g.relationParam(headings.ranks),
    })
    .changes((u) => [
      u.insert(
        f.TestMoment,
        (r, p) => {
          const sittings = p.sittings;
          const calls = p.catCalls;
          const { child, stage } = r.vars({ callMoment: sittings }).callMoment;
          const called = r.vars({ callAt: calls }).callAt;

          return r
            .atom(sittings, { child, stage })
            .atom(calls, {
              n: called.n,
              path: called.path,
              section: called.section,
              testPackage: called.testPackage,
            })
            .project({ child, stage });
        },
      ),
      u.insert(
        f.TestMoment,
        (r, p) => {
          const sittings = p.sittings;
          const ends = p.catEnds;
          const { child, stage } = r.vars({ endMoment: sittings }).endMoment;
          const ended = r.vars({ endAt: ends }).endAt;

          return r
            .atom(sittings, { child, stage })
            .atom(ends, { by: ended.by, s: ended.s, section: ended.section })
            .project({ child, stage });
        },
      ),
      u.insert(
        f.CatSessionCall,
        (r, p) => {
        const sittings = p.sittings;
        const calls = p.catCalls;
        const { child, stage } = r.vars({ callingSitting: sittings }).callingSitting;
        const { n, path, section: place, testPackage } = r.vars({ catCall: calls }).catCall;

        return r
          .atom(sittings, { child, stage })
          .atom(calls, { n, path, section: place, testPackage })
          .atom(f.TestSession, { child, package: testPackage, path, stage })
          .select(r.antijoin(f.CatSectionEnd, { n, path, section: place, testPackage }))
          .project({ child, n, section: place, stage });
      },
      ),
      u.insert(
        f.CatSessionRequest,
        (r, p) => {
        const sittings = p.sittings;
        const requests = p.catRequests;
        const { child, stage } = r.vars({ requestingSitting: sittings }).requestingSitting;
        const { n, path, section: place, testPackage } = r.vars({ catRequest: requests }).catRequest;

        return r
          .atom(sittings, { child, stage })
          .atom(requests, { n, path, section: place, testPackage })
          .atom(f.TestSession, { child, package: testPackage, path, stage })
          .project({ child, n, section: place, stage });
      },
      ),
      u.insert(
        f.CatSessionPnp,
        (r, p) => {
        const sittings = p.sittings;
        const pnps = p.catPnps;
        const { child, stage } = r.vars({ pnpSitting: sittings }).pnpSitting;
        const { digest, section: place } = r.vars({ catPnp: pnps }).catPnp;

        return r
          .atom(sittings, { child, stage })
          .atom(pnps, { digest, section: place })
          .project({ child, digest, section: place, stage });
      },
      ),
      u.insert(
        f.CatPriorData,
        (r, p) => {
        const sittings = p.sittings;
        const priorData = p.catPriorData;
        const { child, stage } = r.vars({ priorSitting: sittings }).priorSitting;
        const { k, key, section: place, value } = r.vars({ catPrior: priorData }).catPrior;

        return r
          .atom(sittings, { child, stage })
          .atom(priorData, { k, key, section: place, value })
          .project({ child, k, key, section: place, stage, value });
      },
      ),
      u.insert(
        f.CatSession,
        (r, p) => {
        const sittings = p.sittings;
        const sessions = p.catSessions;
        const { child, stage } = r.vars({ createdSitting: sittings }).createdSitting;
        const { engine, identifier, section: place } = r.vars({ catSession: sessions }).catSession;

        return r
          .atom(sittings, { child, stage })
          .atom(sessions, { engine, identifier, section: place })
          .project({ child, engine, identifier, section: place, stage });
      },
      ),
      u.insert(
        f.CatStage,
        (r, p) => {
        const sittings = p.sittings;
        const stages = p.catStages;
        const { child, stage } = r.vars({ stagedSitting: sittings }).stagedSitting;
        const arrived = r.vars({ catStage: stages }).catStage;

        return r
          .atom(sittings, { child, stage })
          .atom(stages, { s: arrived.s, section: arrived.section })
          .project({ child, s: arrived.s, section: arrived.section, stage });
      },
      ),
      u.insert(
        f.CatStageItem,
        (r, p) => {
        const sittings = p.sittings;
        const items = p.catStageItems;
        const { child, stage } = r.vars({ stageItemSitting: sittings }).stageItemSitting;
        const listed = r.vars({ catStageItem: items }).catStageItem;

        return r
          .atom(sittings, { child, stage })
          .atom(items, { i: listed.i, item: listed.item, s: listed.s, section: listed.section })
          .project({
            child,
            i: listed.i,
            item: listed.item,
            s: listed.s,
            section: listed.section,
            stage,
          });
      },
      ),
      u.insert(
        f.CatStageLength,
        (r, p) => {
        const sittings = p.sittings;
        const lengths = p.catStageLengths;
        const { child, stage } = r.vars({ stageLengthSitting: sittings }).stageLengthSitting;
        const given = r.vars({ catStageLength: lengths }).catStageLength;

        return r
          .atom(sittings, { child, stage })
          .atom(lengths, { length: given.length, s: given.s, section: given.section })
          .project({ child, length: given.length, s: given.s, section: given.section, stage });
      },
      ),
      u.insert(
        f.CatSessionState,
        (r, p) => {
        const sittings = p.sittings;
        const states = p.catStates;
        const { child, stage } = r.vars({ stateSitting: sittings }).stateSitting;
        const held = r.vars({ catState: states }).catState;

        return r
          .atom(sittings, { child, stage })
          .atom(states, { s: held.s, section: held.section, state: held.state })
          .project({ child, s: held.s, section: held.section, stage, state: held.state });
      },
      ),
      u.insert(
        f.CatSubmission,
        (r, p) => {
        const sittings = p.sittings;
        const submissions = p.catSubmissions;
        const { child, stage } = r.vars({ submittingSitting: sittings }).submittingSitting;
        const submitted = r.vars({ catSubmission: submissions }).catSubmission;

        return r
          .atom(sittings, { child, stage })
          .atom(submissions, {
            s: submitted.s,
            section: submitted.section,
            takenAt: submitted.takenAt,
          })
          .project({
            child,
            s: submitted.s,
            section: submitted.section,
            stage,
            takenAt: submitted.takenAt,
          });
      },
      ),
      u.insert(
        f.CatSubmissionClosing,
        (r, p) => {
        const sittings = p.sittings;
        const closings = p.catClosings;
        const { child, stage } = r.vars({ closingSitting: sittings }).closingSitting;
        const closed = r.vars({ catClosing: closings }).catClosing;

        return r
          .atom(sittings, { child, stage })
          .atom(closings, { s: closed.s, section: closed.section })
          .project({ child, s: closed.s, section: closed.section, stage });
      },
      ),
      u.insert(
        f.CatSubmissionAnswer,
        (r, p) => {
        const sittings = p.sittings;
        const answers = p.catAnswers;
        const { child, stage } = r.vars({ answeredSitting: sittings }).answeredSitting;
        const answered = r.vars({ catAnswer: answers }).catAnswer;

        return r
          .atom(sittings, { child, stage })
          .atom(answers, { s: answered.s, section: answered.section })
          .project({ child, s: answered.s, section: answered.section, stage });
      },
      ),
      u.insert(
        f.CatOutcome,
        (r, p) => {
        const sittings = p.sittings;
        const outcomes = p.catOutcomes;
        const { child, stage } = r.vars({ outcomeSitting: sittings }).outcomeSitting;
        const reported = r.vars({ catOutcome: outcomes }).catOutcome;

        return r
          .atom(sittings, { child, stage })
          .atom(outcomes, {
            cardinality: reported.cardinality,
            identifier: reported.identifier,
            o: reported.o,
            s: reported.s,
            section: reported.section,
          })
          .project({
            cardinality: reported.cardinality,
            child,
            identifier: reported.identifier,
            o: reported.o,
            s: reported.s,
            section: reported.section,
            stage,
          });
      },
      ),
      u.insert(
        f.CatOutcomeItem,
        (r, p) => {
        const sittings = p.sittings;
        const items = p.catOutcomeItems;
        const { child, stage } = r.vars({ outcomeItemSitting: sittings }).outcomeItemSitting;
        const of = r.vars({ catOutcomeItem: items }).catOutcomeItem;

        return r
          .atom(sittings, { child, stage })
          .atom(items, {
            o: of.o,
            package: of.package,
            path: of.path,
            s: of.s,
            section: of.section,
          })
          .project({
            child,
            o: of.o,
            package: of.package,
            path: of.path,
            s: of.s,
            section: of.section,
            stage,
          });
      },
      ),
      u.insert(
        f.CatOutcomeBaseType,
        (r, p) => {
        const sittings = p.sittings;
        const types = p.catOutcomeBaseTypes;
        const { child, stage } = r.vars({ outcomeTypeSitting: sittings }).outcomeTypeSitting;
        const typed = r.vars({ catOutcomeBaseType: types }).catOutcomeBaseType;

        return r
          .atom(sittings, { child, stage })
          .atom(types, {
            baseType: typed.baseType,
            o: typed.o,
            s: typed.s,
            section: typed.section,
          })
          .project({
            baseType: typed.baseType,
            child,
            o: typed.o,
            s: typed.s,
            section: typed.section,
            stage,
          });
      },
      ),
      u.insert(
        f.CatOutcomeView,
        (r, p) => {
        const sittings = p.sittings;
        const views = p.catOutcomeViews;
        const { child, stage } = r.vars({ outcomeViewSitting: sittings }).outcomeViewSitting;
        const shown = r.vars({ catOutcomeView: views }).catOutcomeView;

        return r
          .atom(sittings, { child, stage })
          .atom(views, { o: shown.o, s: shown.s, section: shown.section, view: shown.view })
          .project({ child, o: shown.o, s: shown.s, section: shown.section, stage, view: shown.view });
      },
      ),
      u.insert(
        f.CatOutcomeInterpretation,
        (r, p) => {
        const sittings = p.sittings;
        const texts = p.catOutcomeInterpretations;
        const { child, stage } = r.vars({ interpretationSitting: sittings }).interpretationSitting;
        const read = r.vars({ catInterpretation: texts }).catInterpretation;

        return r
          .atom(sittings, { child, stage })
          .atom(texts, { o: read.o, s: read.s, section: read.section, text: read.text })
          .project({ child, o: read.o, s: read.s, section: read.section, stage, text: read.text });
      },
      ),
      u.insert(
        f.CatOutcomeLongInterpretation,
        (r, p) => {
        const sittings = p.sittings;
        const uris = p.catOutcomeLongInterpretations;
        const { child, stage } = r.vars({ longInterpretationSitting: sittings }).longInterpretationSitting;
        const read = r.vars({ catLongInterpretation: uris }).catLongInterpretation;

        return r
          .atom(sittings, { child, stage })
          .atom(uris, { o: read.o, s: read.s, section: read.section, uri: read.uri })
          .project({ child, o: read.o, s: read.s, section: read.section, stage, uri: read.uri });
      },
      ),
      u.insert(
        f.CatOutcomeNormalMaximum,
        (r, p) => {
        const sittings = p.sittings;
        const values = p.catOutcomeNormalMaximums;
        const { child, stage } = r.vars({ normalMaximumSitting: sittings }).normalMaximumSitting;
        const bound = r.vars({ catNormalMaximum: values }).catNormalMaximum;

        return r
          .atom(sittings, { child, stage })
          .atom(values, { o: bound.o, s: bound.s, section: bound.section, value: bound.value })
          .project({
            child,
            o: bound.o,
            s: bound.s,
            section: bound.section,
            stage,
            value: bound.value,
          });
      },
      ),
      u.insert(
        f.CatOutcomeNormalMinimum,
        (r, p) => {
        const sittings = p.sittings;
        const values = p.catOutcomeNormalMinimums;
        const { child, stage } = r.vars({ normalMinimumSitting: sittings }).normalMinimumSitting;
        const bound = r.vars({ catNormalMinimum: values }).catNormalMinimum;

        return r
          .atom(sittings, { child, stage })
          .atom(values, { o: bound.o, s: bound.s, section: bound.section, value: bound.value })
          .project({
            child,
            o: bound.o,
            s: bound.s,
            section: bound.section,
            stage,
            value: bound.value,
          });
      },
      ),
      u.insert(
        f.CatOutcomeMasteryValue,
        (r, p) => {
        const sittings = p.sittings;
        const values = p.catOutcomeMasteryValues;
        const { child, stage } = r.vars({ masterySitting: sittings }).masterySitting;
        const bound = r.vars({ catMasteryValue: values }).catMasteryValue;

        return r
          .atom(sittings, { child, stage })
          .atom(values, { o: bound.o, s: bound.s, section: bound.section, value: bound.value })
          .project({
            child,
            o: bound.o,
            s: bound.s,
            section: bound.section,
            stage,
            value: bound.value,
          });
      },
      ),
      u.insert(
        f.CatOutcomeValue,
        (r, p) => {
        const sittings = p.sittings;
        const values = p.catOutcomeValues;
        const { child, stage } = r.vars({ outcomeValueSitting: sittings }).outcomeValueSitting;
        const held = r.vars({ catOutcomeValue: values }).catOutcomeValue;

        return r
          .atom(sittings, { child, stage })
          .atom(values, {
            o: held.o,
            s: held.s,
            section: held.section,
            v: held.v,
            value: held.value,
          })
          .project({
            child,
            o: held.o,
            s: held.s,
            section: held.section,
            stage,
            v: held.v,
            value: held.value,
          });
      },
      ),
      u.insert(
        f.CatOutcomeValueField,
        (r, p) => {
        const sittings = p.sittings;
        const fields = p.catOutcomeValueFields;
        const { child, stage } = r.vars({ outcomeFieldSitting: sittings }).outcomeFieldSitting;
        const named = r.vars({ catOutcomeField: fields }).catOutcomeField;

        return r
          .atom(sittings, { child, stage })
          .atom(fields, {
            field: named.field,
            o: named.o,
            s: named.s,
            section: named.section,
            v: named.v,
          })
          .project({
            child,
            field: named.field,
            o: named.o,
            s: named.s,
            section: named.section,
            stage,
            v: named.v,
          });
      },
      ),
      u.insert(
        f.CatEngineContext,
        (r, p) => {
        const sittings = p.sittings;
        const contexts = p.catContexts;
        const { child, stage } = r.vars({ contextSitting: sittings }).contextSitting;
        const given = r.vars({ catContext: contexts }).catContext;

        return r
          .atom(sittings, { child, stage })
          .atom(contexts, {
            identifier: given.identifier,
            j: given.j,
            s: given.s,
            section: given.section,
            sourceId: given.sourceId,
          })
          .project({
            child,
            identifier: given.identifier,
            j: given.j,
            s: given.s,
            section: given.section,
            sourceId: given.sourceId,
            stage,
          });
      },
      ),
      u.insert(
        f.CatOutcomeFeeds,
        (r, p) => {
        const sittings = p.sittings;
        const feeds = p.catOutcomeFeeds;
        const { child, stage } = r.vars({ feedSitting: sittings }).feedSitting;
        const fed = r.vars({ catOutcomeFeed: feeds }).catOutcomeFeed;

        return r
          .atom(sittings, { child, stage })
          .atom(feeds, { o: fed.o, s: fed.s, section: fed.section, target: fed.target })
          .project({ child, o: fed.o, s: fed.s, section: fed.section, stage, target: fed.target });
      },
      ),
      u.insert(
        f.CatOutcomeIgnored,
        (r, p) => {
        const sittings = p.sittings;
        const causes = p.catOutcomeIgnored;
        const { child, stage } = r.vars({ ignoredSitting: sittings }).ignoredSitting;
        const ignored = r.vars({ catOutcomeIgnored: causes }).catOutcomeIgnored;

        return r
          .atom(sittings, { child, stage })
          .atom(causes, {
            cause: ignored.cause,
            o: ignored.o,
            s: ignored.s,
            section: ignored.section,
          })
          .project({
            cause: ignored.cause,
            child,
            o: ignored.o,
            s: ignored.s,
            section: ignored.section,
            stage,
          });
      },
      ),
      u.insert(
        f.CatSessionEnd,
        (r, p) => {
        const sittings = p.sittings;
        const ends = p.catEnds;
        const { child, stage } = r.vars({ endedSitting: sittings }).endedSitting;
        const ended = r.vars({ catEnd: ends }).catEnd;

        return r
          .atom(sittings, { child, stage })
          .atom(ends, { by: ended.by, s: ended.s, section: ended.section })
          .project({ by: ended.by, child, s: ended.s, section: ended.section, stage });
      },
      ),
      u.insert(
        f.CatSessionAbort,
        (r, p) => {
        const sittings = p.sittings;
        const aborts = p.catAborts;
        const { child, stage } = r.vars({ abortedSitting: sittings }).abortedSitting;
        const aborted = r.vars({ catAbort: aborts }).catAbort;

        return r
          .atom(sittings, { child, stage })
          .atom(aborts, { section: aborted.section })
          .project({ child, section: aborted.section, stage });
      },
      ),
      u.insert(
        f.CatSessionIncident,
        (r, p) => {
        const sittings = p.sittings;
        const incidents = p.catIncidents;
        const { child, stage } = r.vars({ incidentSitting: sittings }).incidentSitting;
        const met = r.vars({ catIncident: incidents }).catIncident;

        return r
          .atom(sittings, { child, stage })
          .atom(incidents, {
            i: met.i,
            kind: met.kind,
            operation: met.operation,
            section: met.section,
          })
          .project({
            child,
            i: met.i,
            kind: met.kind,
            operation: met.operation,
            section: met.section,
            stage,
          });
      },
      ),
      u.insert(
        f.CatSessionIncidentStatus,
        (r, p) => {
        const sittings = p.sittings;
        const statuses = p.catIncidentStatuses;
        const { child, stage } = r.vars({ statusSitting: sittings }).statusSitting;
        const status = r.vars({ catIncidentStatus: statuses }).catIncidentStatus;

        return r
          .atom(sittings, { child, stage })
          .atom(statuses, {
            codeMajor: status.codeMajor,
            i: status.i,
            section: status.section,
            severity: status.severity,
          })
          .project({
            child,
            codeMajor: status.codeMajor,
            i: status.i,
            section: status.section,
            severity: status.severity,
            stage,
          });
      },
      ),
      u.insert(
        f.CatSessionIncidentMinor,
        (r, p) => {
        const sittings = p.sittings;
        const minors = p.catIncidentMinors;
        const { child, stage } = r.vars({ minorSitting: sittings }).minorSitting;
        const minor = r.vars({ catIncidentMinor: minors }).catIncidentMinor;

        return r
          .atom(sittings, { child, stage })
          .atom(minors, {
            field: minor.field,
            i: minor.i,
            m: minor.m,
            section: minor.section,
            value: minor.value,
          })
          .project({
            child,
            field: minor.field,
            i: minor.i,
            m: minor.m,
            section: minor.section,
            stage,
            value: minor.value,
          });
      },
      ),
      u.insert(
        f.CatSessionIncidentDescription,
        (r, p) => {
        const sittings = p.sittings;
        const texts = p.catIncidentDescriptions;
        const { child, stage } = r.vars({ descriptionSitting: sittings }).descriptionSitting;
        const described = r.vars({ catIncidentDescription: texts }).catIncidentDescription;

        return r
          .atom(sittings, { child, stage })
          .atom(texts, { i: described.i, section: described.section, text: described.text })
          .project({
            child,
            i: described.i,
            section: described.section,
            stage,
            text: described.text,
          });
      },
      ),
      u.insert(
        f.CatSessionIncidentInvalid,
        (r, p) => {
        const sittings = p.sittings;
        const invalids = p.catIncidentInvalids;
        const { child, stage } = r.vars({ invalidSitting: sittings }).invalidSitting;
        const broken = r.vars({ catIncidentInvalid: invalids }).catIncidentInvalid;

        return r
          .atom(sittings, { child, stage })
          .atom(invalids, { i: broken.i, rule: broken.rule, section: broken.section })
          .project({ child, i: broken.i, rule: broken.rule, section: broken.section, stage });
      },
      ),
      u.insert(
        f.MemberPlace,
        (r, p) => {
        const sittings = p.sittings;
        const places = p.catPlaces;
        const { child, stage } = r.vars({ placingSitting: sittings }).placingSitting;
        const placed = r.vars({ catPlace: places }).catPlace;

        return r
          .atom(sittings, { child, stage })
          .atom(places, {
            package: placed.package,
            path: placed.path,
            place: placed.place,
            prior: placed.prior,
            ref: placed.ref,
            section: placed.section,
          })
          .atom(f.TestSession, { child, stage })
          .project({
            child,
            package: placed.package,
            path: placed.path,
            place: placed.place,
            prior: placed.prior,
            ref: placed.ref,
            section: placed.section,
            stage,
          });
      },
      ),
      u.insert(
        f.ShuffleRank,
        (r, p) => {
        const sittings = p.sittings;
        const ranks = p.catRanks;
        const { child, stage } = r.vars({ rankingSitting: sittings }).rankingSitting;
        const ranked = r.vars({ catRank: ranks }).catRank;
        const { package: pkg, path: test, seed: decision } = r.vars({ rankingTest: f.TestSession }).rankingTest;
        const { item } = r.vars({ rankedMember: f.TestMember }).rankedMember;

        return r
          .atom(sittings, { child, stage })
          .atom(ranks, {
            package: ranked.package,
            path: ranked.path,
            ref: ranked.ref,
            section: ranked.section,
          })
          .atom(f.TestSession, { child, package: pkg, path: test, seed: decision, stage })
          .atom(f.TestMember, {
            document: ranked.path,
            item,
            itemPackage: ranked.package,
            package: pkg,
            path: test,
            section: ranked.section,
            start: ranked.ref,
          })
          .project({
            child,
            package: ranked.package,
            path: ranked.path,
            rank: orderingRank.call({
              decision: decision,
              identifier: item,
              package: pkg,
            }),
            ref: ranked.ref,
            section: ranked.section,
            stage,
          });
      },
      ),
    ]);
  const reports = g.transition(delivery.layer).params({ sittings: g.relationParam(sittingHeadingOf(delivery)), catReported: g.relationParam(headings.reported), catTestOutcomeLatest: g.relationParam(headings.testOutcomeLatest), catItemOutcomeLatest: g.relationParam(headings.itemOutcomeLatest) }).changes((u, p) => [u.insert(f.CatSubmissionAttempt,
      (r, p) => {
        const sittings = p.sittings;
        const reported = p.catReported;
        const { child, stage } = r.vars({ reportingSitting: sittings }).reportingSitting;
        const item = r.vars({ catReportedItem: reported }).catReportedItem;
        const { at } = r.vars({ reportedAttempt: f.LatestAttempt }).reportedAttempt;

        return r
          .atom(sittings, { child, stage })
          .atom(reported, {
            package: item.package,
            path: item.path,
            s: item.s,
            section: item.section,
          })
          .atom(f.TestSession, { child, stage })
          .atom(f.LatestAttempt, { at, child, package: item.package, path: item.path, stage })
          .atom(f.ProcessedAttempt, { at, child, package: item.package, path: item.path, stage })
          .project({
            at,
            child,
            package: item.package,
            path: item.path,
            s: item.s,
            section: item.section,
            stage,
          });
      },
    ),
    // PENDING(N-GRANTS scopeThrough writes, Wed 16 Dec 18:00Z): a learner's put, a write the grader's policies admit only through the learner mapping.
    u.put(f.CatTestOutcomeLatest,
      (r, p) => {
        const sittings = p.sittings;
        const latest = p.catTestOutcomeLatest;
        const { child, stage } = r.vars({ testLatestSitting: sittings }).testLatestSitting;
        const last = r.vars({ catTestLatest: latest }).catTestLatest;

        return r
          .atom(sittings, { child, stage })
          .atom(latest, { o: last.o, s: last.s, section: last.section, target: last.target })
          .project({
            child,
            o: last.o,
            s: last.s,
            section: last.section,
            stage,
            target: last.target,
          });
      },
    ),
    // PENDING(N-GRANTS scopeThrough writes, Wed 16 Dec 18:00Z): a learner's put, a write the grader's policies admit only through the learner mapping.
    u.put(f.CatItemOutcomeLatest,
      (r, p) => {
        const sittings = p.sittings;
        const latest = p.catItemOutcomeLatest;
        const { child, stage } = r.vars({ itemLatestSitting: sittings }).itemLatestSitting;
        const last = r.vars({ catItemLatest: latest }).catItemLatest;

        return r
          .atom(sittings, { child, stage })
          .atom(latest, {
            o: last.o,
            package: last.package,
            path: last.path,
            s: last.s,
            section: last.section,
            target: last.target,
          })
          .project({
            child,
            o: last.o,
            package: last.package,
            path: last.path,
            s: last.s,
            section: last.section,
            stage,
            target: last.target,
          });
      },
    )]);

  return { facts, reports } as const;
};
