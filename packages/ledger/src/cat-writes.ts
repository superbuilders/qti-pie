/**
 * What a CAT 1.0 engine's calls write of a sitting's candidate session (docs/cat/resources.md,
 * "ledger: candidate sessions"), two strata of the graded write that made the calls
 * ({@link catStrataOf}): an answer's (`#ledger/grading/writes.ts` catAnswerGradedOf), its facts in
 * the answer's first stratum and its reports after its grades, so they read the attempts and
 * processing the write's earlier strata stored, or a start's ({@link catStartOf}), its facts in
 * the start's stratum. The engine answers in process, a pure
 * synchronous function (`#ledger/cat/seam.ts`), so the shell around the grade calls it between the
 * write's read and the write itself (`#ledger/cat-step.ts`), and every claim, its call and its
 * answer are these strata's rows, carried as relation parameters only the ledger's step builds
 * ({@link CatParams}), each row of the call's one sitting (`sittings`) and keyed by the adaptive
 * section's place in its test, `section`.
 *
 * - A claim's instant is the write's (every clock of a call shares its instant), stamped beside the
 *   sitting's moment at it (`TestMoment`, "Every moment the sitting's"): a request
 *   (`CatSessionRequest`, of the registration its step's read found usable, `CatSectionUsable`), a
 *   submission (`CatSubmission`), an end (`CatSessionEnd`) and an incident (`CatSessionIncident`).
 * - A request's registration is not read again here: the registration relations sit in no unit
 *   (docs/cat/open-questions.md, "Where the CAT relations live in the ledger"), so a write's read
 *   of their state could miss a concurrent end. The write holds only that the registration answered
 *   ("Session on a usable registration", a containment of `CatSection`); one that ended after the
 *   step's read serves the session as a retired one does, which ends `section` at its next step.
 * - A reported item's instant is its closing attempt's, stated from the stored attempt the submission
 *   reports (`LatestAttempt`, `ProcessedAttempt`), so a report names the attempt it read.
 * - A pool item presented, and the static members past a session's end, take their places
 *   (`MemberPlace`, each with the place before it), and a shuffling section's members among them
 *   their ranks (`ShuffleRank`, drawn as the take draws them: `#ledger/ordering.ts` orderingRank of
 *   the sitting's seed).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { CatSessionEndBy } from "#ledger/cat/rosters.ts";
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
import { sittingProgramsOf } from "#ledger/sitting-programs.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { sittingHeading } from "#ledger/sitting-queries.ts";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";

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
   * A submission whose answer was a success and valid (`CatSubmissionAnswer`).
   */
  readonly catAnswers: readonly OfStage[];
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
   * An outcome's base type (`CatOutcomeBaseType`).
   */
  readonly catOutcomeBaseTypes: readonly (OfOutcome & { readonly baseType: BaseTypeTerm })[];
  /**
   * An outcome's interpretation (`CatOutcomeInterpretation`).
   */
  readonly catOutcomeInterpretations: readonly (OfOutcome & { readonly text: string })[];
  /**
   * The pool item an outcome is of, by its item document (`CatOutcomeItem`).
   */
  readonly catOutcomeItems: readonly (OfOutcome & { readonly path: string })[];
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
   * A member placed, by its item document (`MemberPlace`).
   */
  readonly catPlaces: readonly {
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
   * A member of a shuffling section placed, by its item document (`ShuffleRank`).
   */
  readonly catRanks: readonly {
    readonly path: string;
    readonly ref: bigint;
    readonly section: bigint;
  }[];
  /**
   * A pool item a submission first reported, by its item document (`CatSubmissionAttempt`).
   */
  readonly catReported: readonly (OfStage & { readonly path: string })[];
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
}

/**
 * The CAT strata's parameters where no engine was called: every relation empty, so a write that
 * holds the strata and calls no engine writes nothing of them.
 */
export const noCat: CatParams = {
  catAnswers: [],
  catContexts: [],
  catDemographics: [],
  catEnds: [],
  catIncidentDescriptions: [],
  catIncidentInvalids: [],
  catIncidentMinors: [],
  catIncidentStatuses: [],
  catIncidents: [],
  catOutcomeBaseTypes: [],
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
};

/**
 * The relations the CAT strata insert beside the sitting programs' (`MemberPlace`,
 * `ShuffleRank`, `TestMoment`: `#ledger/sitting-programs.ts` sittingWrites), by name, each closed,
 * so a role's insert list names it.
 */
export const catWrites = {
  insert: [
    "CatEngineContext",
    "CatOutcome",
    "CatOutcomeBaseType",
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
  ],
  write: [],
} as const;

/**
 * The CAT strata: every row {@link CatParams} carries, of the call's sitting, in two. `facts`, every
 * row but a report's, the claims, answers, places and ranks, with the sitting's moment at the
 * write's instant, which stamps every claim's: a write unions it into the stratum that stamps its
 * other moment, if any, since a call stamps a clock in one stratum, and it reads nothing a graded
 * write stores. `reports`, each reported item's attempt (`CatSubmissionAttempt`), stated from the
 * attempt the write stored, so a write sequences it after the strata that store its attempts.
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
    answers: { s, section },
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
    outcomeBaseTypes: { baseType: f.CatOutcomeBaseType.fields.baseType, o, s, section },
    outcomeInterpretations: { o, s, section, text: f.CatOutcomeInterpretation.fields.text },
    outcomeItems: { o, path: f.CatOutcomeItem.fields.path, s, section },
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
      path: f.ShuffleRank.fields.path,
      ref: f.ShuffleRank.fields.ref,
      section: f.ShuffleRank.fields.section,
    },
    reported: { path: f.CatSubmissionAttempt.fields.path, s, section },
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
  } as const;

  const facts = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g
        .query(delivery)
        .rule((r) => {
          const sittings = r.relation("sittings", sittingHeading);
          const requests = r.relation("catRequests", headings.requests);
          const { child, stage } = g.v(sittings, "requestMoment");
          const requested = g.v(requests, "requestAt");

          return r
            .match(sittings, { child, stage })
            .match(requests, {
              n: requested.n,
              path: requested.path,
              section: requested.section,
              testPackage: requested.testPackage,
            })
            .find({ child, stage });
        })
        .rule((r) => {
          const sittings = r.relation("sittings", sittingHeading);
          const submissions = r.relation("catSubmissions", headings.submissions);
          const { child, stage } = g.v(sittings, "submissionMoment");
          const submitted = g.v(submissions, "submissionAt");

          return r
            .match(sittings, { child, stage })
            .match(submissions, { s: submitted.s, section: submitted.section })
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
        })
        .rule((r) => {
          const sittings = r.relation("sittings", sittingHeading);
          const incidents = r.relation("catIncidents", headings.incidents);
          const { child, stage } = g.v(sittings, "incidentMoment");
          const met = g.v(incidents, "incidentAt");

          return r
            .match(sittings, { child, stage })
            .match(incidents, {
              i: met.i,
              kind: met.kind,
              operation: met.operation,
              section: met.section,
            })
            .find({ child, stage });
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
          .match(items, { o: of.o, path: of.path, s: of.s, section: of.section })
          .find({ child, o: of.o, path: of.path, s: of.s, section: of.section, stage });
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
        const { package: pkg } = g.v(f.TestSession, "placingTest");

        return r
          .match(sittings, { child, stage })
          .match(places, {
            path: placed.path,
            place: placed.place,
            prior: placed.prior,
            ref: placed.ref,
            section: placed.section,
          })
          .match(f.TestSession, { child, package: pkg, stage })
          .find({
            child,
            package: pkg,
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
          .match(ranks, { path: ranked.path, ref: ranked.ref, section: ranked.section })
          .match(f.TestSession, { child, package: pkg, path: test, seed: decision, stage })
          .match(f.TestMember, {
            document: ranked.path,
            item,
            package: pkg,
            path: test,
            section: ranked.section,
            start: ranked.ref,
          })
          .find({
            child,
            package: pkg,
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
  const reports = g.ChangeSet.empty(delivery).insert(
    f.CatSubmissionAttempt,
    g.query(delivery).rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const reported = r.relation("catReported", headings.reported);
      const { child, stage } = g.v(sittings, "reportingSitting");
      const item = g.v(reported, "catReportedItem");
      const { package: pkg } = g.v(f.TestSession, "reportingTest");
      const { at } = g.v(f.LatestAttempt, "reportedAttempt");

      return r
        .match(sittings, { child, stage })
        .match(reported, { path: item.path, s: item.s, section: item.section })
        .match(f.TestSession, { child, package: pkg, stage })
        .match(f.LatestAttempt, { at, child, package: pkg, path: item.path, stage })
        .match(f.ProcessedAttempt, { at, child, package: pkg, path: item.path, stage })
        .find({
          at,
          child,
          package: pkg,
          path: item.path,
          s: item.s,
          section: item.section,
          stage,
        });
    }),
  );

  return { facts, reports } as const;
};

/**
 * A start whose first member a CAT 1.0 step decides (`#ledger/cat-step.ts` catStartStep): the
 * sitting's start (`#ledger/sitting-programs.ts` startTest) at the member the call's `next` names,
 * by its item ref's identifier, the member the engine's first stage presents (or, where the
 * section's entry failed, the first static member after it), with the step's CAT facts in its
 * stratum ({@link catStrataOf}), which place that member, then the strata's reports, none at a
 * start. The member its take placed first (`firstEntries`) starts it too, where the take placed
 * one: then no step decides the start, since a member stands before the test's first adaptive
 * section or the test has none, and `next` has no row; where a step decides it the take placed
 * none. A start that entered its section and has nothing after it presents nothing.
 *
 * It reads the take's rows, never its read's, so it sequences after the take in one write
 * (`ChangeSet.sequence(take, catStartOf(delivery))`, the start's `sittings` bound to the sitting
 * taken, in the stratum after the take): metis's open (SERVE D46), its parameters built before the
 * write from the sitting's CAT read there, under the seed the caller draws and gives the take
 * (`#ledger/cat-step.ts` catOpenParamsOf, `#ledger/cat-reads.ts` catOpenInputsOf).
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, `next`, `now` and the strata's parameters.
 */
export const catStartOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const programs = sittingProgramsOf(delivery);
  const entries = g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const next = r.relation("next", { item: QtiIdentifier });
      const { child, stage } = g.v(sittings, "catEntered");
      const { item } = g.v(next, "catEntry");
      const { package: pkg, path: test } = g.v(f.TestSession, "catEntryTest");
      const { document } = g.v(f.TestMember, "catEntryMember");

      return r
        .match(sittings, { child, stage })
        .match(next, { item })
        .match(f.TestSession, { child, package: pkg, path: test, stage })
        .match(f.TestMember, { document, item, package: pkg, path: test })
        .find({ child, path: document, stage });
    })
    .rule((r) => {
      const firsts = programs.firstEntries.bind({
        sittings: r.relation("sittings", sittingHeading),
      });
      const { child, path, stage } = g.v(firsts, "catFirstEntry");

      return r.match(firsts, { child, path, stage }).find({ child, path, stage });
    });

  const { facts, reports } = catStrataOf(delivery);

  return g.ChangeSet.sequence(
    g.ChangeSet.union(programs.startTest.bind({ entries }), facts),
    reports,
  );
};
