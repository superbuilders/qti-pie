/**
 * What a CAT 1.0 engine's calls write of a sitting's candidate session (docs/cat/resources.md,
 * "ledger: candidate sessions"), two strata of the graded write that made the calls
 * ({@link catStrataOf}): an answer's (`#ledger/grading/writes.schema.ts` catAnswerGradedOf), its facts in
 * the answer's first stratum and its reports after its grades, so they read the attempts and
 * processing the write's earlier strata stored, or a start's (`#ledger/grading/writes.schema.ts`
 * catStartGradedOf), its facts in the start's stratum. The engine answers in process, a pure
 * synchronous function (`#ledger/cat/seam.ts`), so the shell around the grade calls it between the
 * write's read and the write itself (`#ledger/cat-step.ts`), and every claim, its call and its
 * answer are these strata's rows, carried as relation parameters only the ledger's step builds
 * ({@link CatParams}), each row of the call's one sitting (`sittings`, by its key alone,
 * `#ledger/sitting-queries.schema.ts` sittingHeading) and keyed by the adaptive section's place in
 * its test, `section`. No parameter names the learner: each rule joins the learner the session's
 * claim maps to (`#ledger/ledger.schema.ts` learnerPinOf) and writes, puts among them, at that
 * learner's sittings alone.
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
 *   their ranks (`ShuffleRank`, drawn as the take draws them: `#ledger/ordering.schema.ts` orderingRank of
 *   the sitting's seed).
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import { orderingRank } from "#ledger/ordering.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";
import { learnerPinOf } from "#ledger/ledger.schema.ts";
import { sittingHeading } from "#ledger/sitting-queries.schema.ts";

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
 * (`#ledger/sitting-programs.schema.ts` sittingWrites names them): a member the step presents takes its
 * place, the one after the place before it, and a shuffling section's member its rank, each at a
 * key two writes graded on one read both find free.
 */
export const sittingClaims = ["MemberPlace", "ShuffleRank"] as const;

/**
 * The relations the CAT strata write that two writes graded on one read never both hold a row of at
 * one key, so neither claims anything there: each is keyed by the write's own instant, which its
 * clock reads at the write and no other write shares (every clock of a call shares its instant).
 * `CatSessionCall`, the call each session's claims are at, and `TestMoment`, the sitting's moment
 * at it (`#ledger/sitting-programs.schema.ts` sittingWrites names it).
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
 * `TestMoment`: `#ledger/sitting-programs.schema.ts` sittingWrites), by the change a principal makes to
 * each, the lists its policies are built from: `inserted`, the claims ({@link catClaims}) and each
 * call's own row (`CatSessionCall`), each inserted; `put`, the latest feeds ({@link catPuts}), each
 * inserted and updated.
 *
 * @param delivery - The Delivery level.
 * @returns The relations, by change.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catWritesOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;

  const built = {
    inserted: ([...catClaims, "CatSessionCall"] as const).map((name) => f[name]),
    put: catPuts.map((name) => f[name]),
  } as const;

  return declaring(built, []);
});

/**
 * The CAT strata: every row `CatParams` (`#ledger/cat-writes.ts`) carries, of the call's sitting, in two. `facts`, every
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
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catStrataOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  /** The session's learner, pinned: each row is written for the learner the session's claim maps to, at the call's sittings. */
  const pin = learnerPinOf(delivery.learner);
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

  const facts = gSchema
    .transition(delivery.layer)
    .params({
      catAborts: gSchema.relationParam(headings.aborts),
      catAnswers: gSchema.relationParam(headings.answers),
      catCalls: gSchema.relationParam(headings.calls),
      catClosings: gSchema.relationParam(headings.closings),
      catContexts: gSchema.relationParam(headings.contexts),
      catEnds: gSchema.relationParam(headings.ends),
      catIncidentDescriptions: gSchema.relationParam(headings.incidentDescriptions),
      catIncidentInvalids: gSchema.relationParam(headings.incidentInvalids),
      catIncidentMinors: gSchema.relationParam(headings.incidentMinors),
      catIncidentStatuses: gSchema.relationParam(headings.incidentStatuses),
      catIncidents: gSchema.relationParam(headings.incidents),
      catOutcomeBaseTypes: gSchema.relationParam(headings.outcomeBaseTypes),
      catOutcomeFeeds: gSchema.relationParam(headings.outcomeFeeds),
      catOutcomeIgnored: gSchema.relationParam(headings.outcomeIgnored),
      catOutcomeInterpretations: gSchema.relationParam(headings.outcomeInterpretations),
      catOutcomeItems: gSchema.relationParam(headings.outcomeItems),
      catOutcomeLongInterpretations: gSchema.relationParam(headings.outcomeLongInterpretations),
      catOutcomeMasteryValues: gSchema.relationParam(headings.outcomeMasteryValues),
      catOutcomeNormalMaximums: gSchema.relationParam(headings.outcomeNormalMaximums),
      catOutcomeNormalMinimums: gSchema.relationParam(headings.outcomeNormalMinimums),
      catOutcomeValueFields: gSchema.relationParam(headings.outcomeValueFields),
      catOutcomeValues: gSchema.relationParam(headings.outcomeValues),
      catOutcomeViews: gSchema.relationParam(headings.outcomeViews),
      catOutcomes: gSchema.relationParam(headings.outcomes),
      catPlaces: gSchema.relationParam(headings.places),
      catPnps: gSchema.relationParam(headings.pnps),
      catPriorData: gSchema.relationParam(headings.priorData),
      catRanks: gSchema.relationParam(headings.ranks),
      catRequests: gSchema.relationParam(headings.requests),
      catSessions: gSchema.relationParam(headings.sessions),
      catStageItems: gSchema.relationParam(headings.stageItems),
      catStageLengths: gSchema.relationParam(headings.stageLengths),
      catStages: gSchema.relationParam(headings.stages),
      catStates: gSchema.relationParam(headings.states),
      catSubmissions: gSchema.relationParam(headings.submissions),
      sittings: gSchema.relationParam(sittingHeading),
    })
    .changes((u) => [
      u.insert(
        f.TestMoment,
        (r, p) => {
          const sittings = p.sittings;
          const calls = p.catCalls;
          const { bindings, child } = pin.of(r.vars({ callMomentLearner: pin.mapping }).callMomentLearner);
          const { stage } = r.vars({ callMoment: sittings }).callMoment;
          const called = r.vars({ callAt: calls }).callAt;

          return r
            .atom(pin.mapping, bindings)
            .atom(sittings, { stage })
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
          const { bindings, child } = pin.of(r.vars({ endMomentLearner: pin.mapping }).endMomentLearner);
          const { stage } = r.vars({ endMoment: sittings }).endMoment;
          const ended = r.vars({ endAt: ends }).endAt;

          return r
            .atom(pin.mapping, bindings)
            .atom(sittings, { stage })
            .atom(ends, { by: ended.by, s: ended.s, section: ended.section })
            .project({ child, stage });
        },
      ),
      u.insert(
        f.CatSessionCall,
        (r, p) => {
        const sittings = p.sittings;
        const calls = p.catCalls;
        const { bindings, child } = pin.of(r.vars({ callingSittingLearner: pin.mapping }).callingSittingLearner);
        const { stage } = r.vars({ callingSitting: sittings }).callingSitting;
        const { n, path, section: place, testPackage } = r.vars({ catCall: calls }).catCall;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ requestingSittingLearner: pin.mapping }).requestingSittingLearner);
        const { stage } = r.vars({ requestingSitting: sittings }).requestingSitting;
        const { n, path, section: place, testPackage } = r.vars({ catRequest: requests }).catRequest;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ pnpSittingLearner: pin.mapping }).pnpSittingLearner);
        const { stage } = r.vars({ pnpSitting: sittings }).pnpSitting;
        const { digest, section: place } = r.vars({ catPnp: pnps }).catPnp;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(pnps, { digest, section: place })
          .project({ child, digest, section: place, stage });
      },
      ),
      u.insert(
        f.CatPriorData,
        (r, p) => {
        const sittings = p.sittings;
        const priorData = p.catPriorData;
        const { bindings, child } = pin.of(r.vars({ priorSittingLearner: pin.mapping }).priorSittingLearner);
        const { stage } = r.vars({ priorSitting: sittings }).priorSitting;
        const { k, key, section: place, value } = r.vars({ catPrior: priorData }).catPrior;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(priorData, { k, key, section: place, value })
          .project({ child, k, key, section: place, stage, value });
      },
      ),
      u.insert(
        f.CatSession,
        (r, p) => {
        const sittings = p.sittings;
        const sessions = p.catSessions;
        const { bindings, child } = pin.of(r.vars({ createdSittingLearner: pin.mapping }).createdSittingLearner);
        const { stage } = r.vars({ createdSitting: sittings }).createdSitting;
        const { engine, identifier, section: place } = r.vars({ catSession: sessions }).catSession;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(sessions, { engine, identifier, section: place })
          .project({ child, engine, identifier, section: place, stage });
      },
      ),
      u.insert(
        f.CatStage,
        (r, p) => {
        const sittings = p.sittings;
        const stages = p.catStages;
        const { bindings, child } = pin.of(r.vars({ stagedSittingLearner: pin.mapping }).stagedSittingLearner);
        const { stage } = r.vars({ stagedSitting: sittings }).stagedSitting;
        const arrived = r.vars({ catStage: stages }).catStage;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(stages, { s: arrived.s, section: arrived.section })
          .project({ child, s: arrived.s, section: arrived.section, stage });
      },
      ),
      u.insert(
        f.CatStageItem,
        (r, p) => {
        const sittings = p.sittings;
        const items = p.catStageItems;
        const { bindings, child } = pin.of(r.vars({ stageItemSittingLearner: pin.mapping }).stageItemSittingLearner);
        const { stage } = r.vars({ stageItemSitting: sittings }).stageItemSitting;
        const listed = r.vars({ catStageItem: items }).catStageItem;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ stageLengthSittingLearner: pin.mapping }).stageLengthSittingLearner);
        const { stage } = r.vars({ stageLengthSitting: sittings }).stageLengthSitting;
        const given = r.vars({ catStageLength: lengths }).catStageLength;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(lengths, { length: given.length, s: given.s, section: given.section })
          .project({ child, length: given.length, s: given.s, section: given.section, stage });
      },
      ),
      u.insert(
        f.CatSessionState,
        (r, p) => {
        const sittings = p.sittings;
        const states = p.catStates;
        const { bindings, child } = pin.of(r.vars({ stateSittingLearner: pin.mapping }).stateSittingLearner);
        const { stage } = r.vars({ stateSitting: sittings }).stateSitting;
        const held = r.vars({ catState: states }).catState;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(states, { s: held.s, section: held.section, state: held.state })
          .project({ child, s: held.s, section: held.section, stage, state: held.state });
      },
      ),
      u.insert(
        f.CatSubmission,
        (r, p) => {
        const sittings = p.sittings;
        const submissions = p.catSubmissions;
        const { bindings, child } = pin.of(r.vars({ submittingSittingLearner: pin.mapping }).submittingSittingLearner);
        const { stage } = r.vars({ submittingSitting: sittings }).submittingSitting;
        const submitted = r.vars({ catSubmission: submissions }).catSubmission;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ closingSittingLearner: pin.mapping }).closingSittingLearner);
        const { stage } = r.vars({ closingSitting: sittings }).closingSitting;
        const closed = r.vars({ catClosing: closings }).catClosing;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(closings, { s: closed.s, section: closed.section })
          .project({ child, s: closed.s, section: closed.section, stage });
      },
      ),
      u.insert(
        f.CatSubmissionAnswer,
        (r, p) => {
        const sittings = p.sittings;
        const answers = p.catAnswers;
        const { bindings, child } = pin.of(r.vars({ answeredSittingLearner: pin.mapping }).answeredSittingLearner);
        const { stage } = r.vars({ answeredSitting: sittings }).answeredSitting;
        const answered = r.vars({ catAnswer: answers }).catAnswer;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(answers, { s: answered.s, section: answered.section })
          .project({ child, s: answered.s, section: answered.section, stage });
      },
      ),
      u.insert(
        f.CatOutcome,
        (r, p) => {
        const sittings = p.sittings;
        const outcomes = p.catOutcomes;
        const { bindings, child } = pin.of(r.vars({ outcomeSittingLearner: pin.mapping }).outcomeSittingLearner);
        const { stage } = r.vars({ outcomeSitting: sittings }).outcomeSitting;
        const reported = r.vars({ catOutcome: outcomes }).catOutcome;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ outcomeItemSittingLearner: pin.mapping }).outcomeItemSittingLearner);
        const { stage } = r.vars({ outcomeItemSitting: sittings }).outcomeItemSitting;
        const of = r.vars({ catOutcomeItem: items }).catOutcomeItem;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ outcomeTypeSittingLearner: pin.mapping }).outcomeTypeSittingLearner);
        const { stage } = r.vars({ outcomeTypeSitting: sittings }).outcomeTypeSitting;
        const typed = r.vars({ catOutcomeBaseType: types }).catOutcomeBaseType;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ outcomeViewSittingLearner: pin.mapping }).outcomeViewSittingLearner);
        const { stage } = r.vars({ outcomeViewSitting: sittings }).outcomeViewSitting;
        const shown = r.vars({ catOutcomeView: views }).catOutcomeView;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(views, { o: shown.o, s: shown.s, section: shown.section, view: shown.view })
          .project({ child, o: shown.o, s: shown.s, section: shown.section, stage, view: shown.view });
      },
      ),
      u.insert(
        f.CatOutcomeInterpretation,
        (r, p) => {
        const sittings = p.sittings;
        const texts = p.catOutcomeInterpretations;
        const { bindings, child } = pin.of(r.vars({ interpretationSittingLearner: pin.mapping }).interpretationSittingLearner);
        const { stage } = r.vars({ interpretationSitting: sittings }).interpretationSitting;
        const read = r.vars({ catInterpretation: texts }).catInterpretation;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(texts, { o: read.o, s: read.s, section: read.section, text: read.text })
          .project({ child, o: read.o, s: read.s, section: read.section, stage, text: read.text });
      },
      ),
      u.insert(
        f.CatOutcomeLongInterpretation,
        (r, p) => {
        const sittings = p.sittings;
        const uris = p.catOutcomeLongInterpretations;
        const { bindings, child } = pin.of(r.vars({ longInterpretationSittingLearner: pin.mapping }).longInterpretationSittingLearner);
        const { stage } = r.vars({ longInterpretationSitting: sittings }).longInterpretationSitting;
        const read = r.vars({ catLongInterpretation: uris }).catLongInterpretation;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(uris, { o: read.o, s: read.s, section: read.section, uri: read.uri })
          .project({ child, o: read.o, s: read.s, section: read.section, stage, uri: read.uri });
      },
      ),
      u.insert(
        f.CatOutcomeNormalMaximum,
        (r, p) => {
        const sittings = p.sittings;
        const values = p.catOutcomeNormalMaximums;
        const { bindings, child } = pin.of(r.vars({ normalMaximumSittingLearner: pin.mapping }).normalMaximumSittingLearner);
        const { stage } = r.vars({ normalMaximumSitting: sittings }).normalMaximumSitting;
        const bound = r.vars({ catNormalMaximum: values }).catNormalMaximum;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ normalMinimumSittingLearner: pin.mapping }).normalMinimumSittingLearner);
        const { stage } = r.vars({ normalMinimumSitting: sittings }).normalMinimumSitting;
        const bound = r.vars({ catNormalMinimum: values }).catNormalMinimum;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ masterySittingLearner: pin.mapping }).masterySittingLearner);
        const { stage } = r.vars({ masterySitting: sittings }).masterySitting;
        const bound = r.vars({ catMasteryValue: values }).catMasteryValue;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ outcomeValueSittingLearner: pin.mapping }).outcomeValueSittingLearner);
        const { stage } = r.vars({ outcomeValueSitting: sittings }).outcomeValueSitting;
        const held = r.vars({ catOutcomeValue: values }).catOutcomeValue;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ outcomeFieldSittingLearner: pin.mapping }).outcomeFieldSittingLearner);
        const { stage } = r.vars({ outcomeFieldSitting: sittings }).outcomeFieldSitting;
        const named = r.vars({ catOutcomeField: fields }).catOutcomeField;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ contextSittingLearner: pin.mapping }).contextSittingLearner);
        const { stage } = r.vars({ contextSitting: sittings }).contextSitting;
        const given = r.vars({ catContext: contexts }).catContext;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ feedSittingLearner: pin.mapping }).feedSittingLearner);
        const { stage } = r.vars({ feedSitting: sittings }).feedSitting;
        const fed = r.vars({ catOutcomeFeed: feeds }).catOutcomeFeed;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(feeds, { o: fed.o, s: fed.s, section: fed.section, target: fed.target })
          .project({ child, o: fed.o, s: fed.s, section: fed.section, stage, target: fed.target });
      },
      ),
      u.insert(
        f.CatOutcomeIgnored,
        (r, p) => {
        const sittings = p.sittings;
        const causes = p.catOutcomeIgnored;
        const { bindings, child } = pin.of(r.vars({ ignoredSittingLearner: pin.mapping }).ignoredSittingLearner);
        const { stage } = r.vars({ ignoredSitting: sittings }).ignoredSitting;
        const ignored = r.vars({ catOutcomeIgnored: causes }).catOutcomeIgnored;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ endedSittingLearner: pin.mapping }).endedSittingLearner);
        const { stage } = r.vars({ endedSitting: sittings }).endedSitting;
        const ended = r.vars({ catEnd: ends }).catEnd;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(ends, { by: ended.by, s: ended.s, section: ended.section })
          .project({ by: ended.by, child, s: ended.s, section: ended.section, stage });
      },
      ),
      u.insert(
        f.CatSessionAbort,
        (r, p) => {
        const sittings = p.sittings;
        const aborts = p.catAborts;
        const { bindings, child } = pin.of(r.vars({ abortedSittingLearner: pin.mapping }).abortedSittingLearner);
        const { stage } = r.vars({ abortedSitting: sittings }).abortedSitting;
        const aborted = r.vars({ catAbort: aborts }).catAbort;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(aborts, { section: aborted.section })
          .project({ child, section: aborted.section, stage });
      },
      ),
      u.insert(
        f.CatSessionIncident,
        (r, p) => {
        const sittings = p.sittings;
        const incidents = p.catIncidents;
        const { bindings, child } = pin.of(r.vars({ incidentSittingLearner: pin.mapping }).incidentSittingLearner);
        const { stage } = r.vars({ incidentSitting: sittings }).incidentSitting;
        const met = r.vars({ catIncident: incidents }).catIncident;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ statusSittingLearner: pin.mapping }).statusSittingLearner);
        const { stage } = r.vars({ statusSitting: sittings }).statusSitting;
        const status = r.vars({ catIncidentStatus: statuses }).catIncidentStatus;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ minorSittingLearner: pin.mapping }).minorSittingLearner);
        const { stage } = r.vars({ minorSitting: sittings }).minorSitting;
        const minor = r.vars({ catIncidentMinor: minors }).catIncidentMinor;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ descriptionSittingLearner: pin.mapping }).descriptionSittingLearner);
        const { stage } = r.vars({ descriptionSitting: sittings }).descriptionSitting;
        const described = r.vars({ catIncidentDescription: texts }).catIncidentDescription;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ invalidSittingLearner: pin.mapping }).invalidSittingLearner);
        const { stage } = r.vars({ invalidSitting: sittings }).invalidSitting;
        const broken = r.vars({ catIncidentInvalid: invalids }).catIncidentInvalid;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(invalids, { i: broken.i, rule: broken.rule, section: broken.section })
          .project({ child, i: broken.i, rule: broken.rule, section: broken.section, stage });
      },
      ),
      u.insert(
        f.MemberPlace,
        (r, p) => {
        const sittings = p.sittings;
        const places = p.catPlaces;
        const { bindings, child } = pin.of(r.vars({ placingSittingLearner: pin.mapping }).placingSittingLearner);
        const { stage } = r.vars({ placingSitting: sittings }).placingSitting;
        const placed = r.vars({ catPlace: places }).catPlace;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
        const { bindings, child } = pin.of(r.vars({ rankingSittingLearner: pin.mapping }).rankingSittingLearner);
        const { stage } = r.vars({ rankingSitting: sittings }).rankingSitting;
        const ranked = r.vars({ catRank: ranks }).catRank;
        const { package: pkg, path: test, seed: decision } = r.vars({ rankingTest: f.TestSession }).rankingTest;
        const { item } = r.vars({ rankedMember: f.TestMember }).rankedMember;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
            rank: orderingRank({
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
  const reports = gSchema.transition(delivery.layer).params({ catItemOutcomeLatest: gSchema.relationParam(headings.itemOutcomeLatest), catReported: gSchema.relationParam(headings.reported), catTestOutcomeLatest: gSchema.relationParam(headings.testOutcomeLatest), sittings: gSchema.relationParam(sittingHeading) }).changes((u, p) => [u.insert(f.CatSubmissionAttempt,
      (r, p) => {
        const sittings = p.sittings;
        const reported = p.catReported;
        const { bindings, child } = pin.of(r.vars({ reportingSittingLearner: pin.mapping }).reportingSittingLearner);
        const { stage } = r.vars({ reportingSitting: sittings }).reportingSitting;
        const item = r.vars({ catReportedItem: reported }).catReportedItem;
        const { at } = r.vars({ reportedAttempt: f.LatestAttempt }).reportedAttempt;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
    u.put(f.CatTestOutcomeLatest,
      (r, p) => {
        const sittings = p.sittings;
        const latest = p.catTestOutcomeLatest;
        const { bindings, child } = pin.of(r.vars({ testLatestSittingLearner: pin.mapping }).testLatestSittingLearner);
        const { stage } = r.vars({ testLatestSitting: sittings }).testLatestSitting;
        const last = r.vars({ catTestLatest: latest }).catTestLatest;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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
    u.put(f.CatItemOutcomeLatest,
      (r, p) => {
        const sittings = p.sittings;
        const latest = p.catItemOutcomeLatest;
        const { bindings, child } = pin.of(r.vars({ itemLatestSittingLearner: pin.mapping }).itemLatestSittingLearner);
        const { stage } = r.vars({ itemLatestSitting: sittings }).itemLatestSitting;
        const last = r.vars({ catItemLatest: latest }).catItemLatest;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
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

  const built = { facts, reports } as const;

  return declaring(built, []);
});
