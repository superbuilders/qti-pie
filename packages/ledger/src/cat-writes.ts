/**
 * What a CAT 1.0 engine's calls write of a sitting's candidate session (docs/cat/resources.md,
 * "ledger: candidate sessions"), two strata of the graded write that made the calls
 * ({@link catStrataOf}): an answer's (`#ledger/grading/writes.schema.ts` catAnswerGradedOf), its
 * facts in the answer's first stratum and its reports after its grades, so they read the attempts
 * and processing the write's earlier strata stored, or a start's
 * (`#ledger/grading/writes.schema.ts` catStartGradedOf), its facts in the start's stratum. The
 * engine answers in process, a pure synchronous function (`#ledger/cat/seam.ts`), so the shell
 * around the grade calls it between the write's read and the write itself (`#ledger/cat-step.ts`),
 * and every claim, its call and its answer are these strata's rows, carried as relation parameters
 * only the ledger's step builds ({@link CatParams}), each row of the call's one sitting
 * (`sittings`) and keyed by the adaptive section's place in its test, `section`.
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
 *   their ranks (`ShuffleRank`, drawn as the take draws them: `#ledger/ordering.schema.ts`
 *   orderingRank of the sitting's seed).
 *
 * @module
 */
import type * as gRun from "@bjornpagen/grizzle/run";
import type { CatOutcomeIgnoreCauseTerm } from "#ledger/cat/rosters.ts";
import type { CatSessionEndBy } from "#ledger/cat/rosters.schema.ts";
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
import type { QtiSingle } from "#ledger/scalars.ts";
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
    readonly testPackage: gRun.Sha256;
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
    readonly package: gRun.Sha256;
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
    readonly package: gRun.Sha256;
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
    readonly package: gRun.Sha256;
    readonly path: string;
    readonly place: bigint;
    readonly prior: bigint;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * The digest of the `personalNeedsAndPreferences` a request sent (`CatSessionPnp`).
   */
  readonly catPnps: readonly (OfSection & { readonly digest: gRun.Sha256 })[];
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
    readonly package: gRun.Sha256;
    readonly path: string;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * A pool item a submission first reported, by its item's package and document
   * (`CatSubmissionAttempt`).
   */
  readonly catReported: readonly (OfStage & {
    readonly package: gRun.Sha256;
    readonly path: string;
  })[];
  /**
   * A request (`CatSessionRequest`, its instant the call's), on the registration `n` of its
   * section, of the sitting's test (`testPackage`, `path`), the one the step's read found usable.
   */
  readonly catRequests: readonly (OfSection & {
    readonly n: bigint;
    readonly path: string;
    readonly testPackage: gRun.Sha256;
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
