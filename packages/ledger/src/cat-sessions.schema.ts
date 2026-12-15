/**
 * A sitting's CAT 1.0 candidate sessions in the ledger (docs/cat/resources.md, "ledger: candidate
 * sessions"): one sitting's passage through one adaptive section of its test (reading
 * `cat-session-scope`), keyed `(child, stage, section)`, `section` the adaptive section's place in
 * its test document (`AdaptiveSection.section`, the key `MemberPlace.section` uses), its test its
 * sitting's (`TestSession`). The learner is the unit, as every sitting fact's (`#ledger.ts`), so a
 * session's facts and its sitting's take turns.
 *
 * The engine answers in process, a pure synchronous function (`#ledger/cat/seam.ts`), so a call's
 * claim, the call and its answer are one write: a request and its answer, or a submission and its
 * answer, commit together or not at all, and no request is ever outstanding between two writes.
 * Facts whose instant is their claim's carry none of their own (`CatSession`,
 * `CatSubmissionAnswer`, `CatSessionAbort`): the claim's `at` is theirs. Every `at` here is a
 * moment of the sitting's clock (`TestMoment`), stamped beside its insert, so a session's facts are
 * ordered as they were committed ("Every moment the sitting's").
 *
 * - **CatSessionRequest** `(child, stage, section) → at, n`: the claim of `createSession`, naming the
 *   registration `n` of the section it is sent on (`CatSectionRequest`), the one the step's read
 *   found usable when the candidate reached the section (`CatSectionUsable`).
 * - **CatSessionPnp** `(child, stage, section) → digest`: the SHA-256 of the PNP document the request
 *   sent as its `personalNeedsAndPreferences`, afa-pnp's canonical text in UTF-8 before its Base64,
 *   where the application gave the child one; no demographics are sent (reading
 *   `cat-pnp-demographics-prior`, Bjorn's decision D1).
 * - **CatPriorData** `(child, stage, section, k) → key, value`: each prior data pair sent, `k` from
 *   1, none with a `glossaryURI`, since the application provides none (IM §7.1.7).
 * - **CatSession** `(child, stage, section) → engine, identifier`: `createSession` succeeded: the
 *   engine's `sessionIdentifier`, as text (reading `cat-luid`), and the registration's engine.
 * - **CatStage** `(child, stage, section, s)`: stage `s` arrived, `s` = 0 `createSession`'s and `s` ≥
 *   1 the answer to submission `s`; **CatStageItem** `(…, s, i) → item` its `i`-th item identifier
 *   as the engine sent it, `i` from 1, repeats kept (reading `cat-repeats`); **CatStageLength**
 *   `(…, s) → length` its `stageLength` where given; **CatSessionState** `(…, s) → state` the
 *   `sessionState` that came with it, verbatim (reading `cat-session-state`).
 * - **CatSubmission** `(child, stage, section, s) → at, takenAt`: the claim of the `s`-th
 *   `submitResults`, `s` from 1, and the instant, in microseconds on the database's clock, its step
 *   read the sitting, the datestamp of the `TestResult` it sent (reading `cat-datestamps`): the
 *   claim's own `at` is stamped by its write, after the engine answered; **CatSubmissionClosing**
 *   `(…, s)`: it is its part's end's closing submission (reading `cat-part-end`);
 *   **CatSubmissionAnswer** `(…, s)`: its answer was a success and valid.
 * - **CatSubmissionAttempt** `(child, stage, package, path) → section, s, at`: the submission that
 *   first reported the pool item `path`, and the instant of the processed attempt that closed it
 *   (reading `cat-processed-before-submit`), one an item and sitting ("Reported once").
 * - **CatOutcome** `(child, stage, section, s, o) → identifier, cardinality` and its details: the
 *   `o`-th outcome variable the answer to submission `s` reported, in the order qti-pie applies
 *   them (reading `cat-engine-outcomes`), each detail a row of its own where the engine gave it (IM
 *   §7.1.9); **CatEngineContext** `(…, s, j) → sourceId, identifier` the answer's `Context` session
 *   identifiers.
 * - **CatOutcomeFeeds** `(child, stage, section, s, o, target)`: the variable of the outcome's scope,
 *   its item or the test, it feeds, by identifier, and **CatOutcomeIgnored** `(…, o) → cause` why
 *   it feeds none: the merge's answer for it (`#ledger/cat-merge.ts` mergedOf; reading
 *   `cat-outcome-merge`), which the answer's write stores beside the outcome ("Feeds its scope").
 * - **CatTestOutcomeLatest** `(child, stage, target) → section, s, o` and **CatItemOutcomeLatest**
 *   `(child, stage, path, target) → section, s, o`: the report that last fed a variable of the
 *   test, or of the item whose document is `path`, which every processing run starts it at (reading
 *   `cat-engine-value-in-force`). Open (`mutable`): each answer's write puts the last of its feeds
 *   of each variable it feeds, since no earlier answer's is later ("One latest engine value").
 * - **CatSessionEnd** `(child, stage, section) → at, by, s`: the session is over for the sitting, by
 *   `CatSessionEndBy`, after `s` submissions; **CatSessionAbort** `(…)`: `endSession` succeeded.
 * - **CatSessionCall** `(child, stage, section, at) → n`: the write at `at` called the session's
 *   engine, on its request's registration `n`, which had not ended. The write reads that
 *   registration's end absent under the end row's own lock, shared (`#ledger/cat/registrations.ts`
 *   CatSectionEnd), and holds this row only where it found none, and every claim of a call is at
 *   one ("Nothing after a registration's end"): a request, a submission, and an end qti-pie wrote
 *   at a call (`abandoned`, `platform`, `withdrawn`). So a call whose registration ended after its
 *   step's read is refused by that law, which the graded write answers as stale
 *   (`#ledger/grading/shell.ts`).
 * - **CatSessionIncident** `(child, stage, section, i) → at, operation, kind` and its details: the
 *   session's `i`-th incident, of a session's operation (reading `cat-status`), its status of its
 *   kind as a registration's incident's is.
 *
 * The laws here are the ones a stored row's own fields state (keys, containments within the level,
 * row checks); those that join a session to its sitting, its test or its pool are the delivery
 * level's (`#ledger/cat-session-laws.schema.ts`).
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { BaseType, Cardinality } from "@qti-pie/qti/qti/rosters.schema.ts"
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts"
import type { catRegistrationsOf } from "#ledger/cat/registrations.schema.ts"
import {
  CatIncidentKind,
  CatInvalidRule,
  CatOperation,
  CatOutcomeIgnoreCause,
  CatSessionEndBy,
  CodeMajor,
  CodeMinor,
  Severity,
} from "#ledger/cat/rosters.schema.ts"
import type { CatIncidentKindTerm } from "#ledger/cat/rosters.schema.ts"
import { catSessionOperationTerms } from "#ledger/cat/seam.schema.ts"
import { anyText, SittingKey } from "#ledger/keys.schema.ts"
import type { LearnerType } from "#ledger/ledger.schema.ts"
import { named } from "#ledger/laws.schema.ts"
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts"
import { QtiFloat, QtiValue } from "#ledger/scalars.schema.ts"
import type { sittingTablesOf } from "#ledger/sittings.schema.ts"

/**
 * The views an outcome variable may be shown in (IM §7.3.x `ViewEnum`, QTI's `View`, its terms as
 * QTI spells them): `CatOutcomeView`'s.
 */
export const CatView = gSchema.enumeration("CatView", [
  "author",
  "candidate",
  "proctor",
  "scorer",
  "testConstructor",
  "tutor",
]);

/**
 * The arms of {@link OutcomeBaseType}.
 */
export const OutcomeBaseTypeKind = gSchema.unorderedEnumeration("OutcomeBaseTypeKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's base type as the CAT read gives it: `stated` with the `baseType` the
 * engine gave it (`CatOutcomeBaseType`), or `unstated` where the engine's outcome declaration
 * states no `base-type` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeBaseType = gSchema.sum("OutcomeBaseType", OutcomeBaseTypeKind, {
  stated: { baseType: BaseType.one },
  unstated: {},
}, { stated: gSchema.noCheck, unstated: gSchema.noCheck });

/**
 * The arms of {@link OutcomeInterpretation}.
 */
export const OutcomeInterpretationKind = gSchema.unorderedEnumeration("OutcomeInterpretationKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's interpretation as the CAT read gives it: `stated` with the `text` the
 * engine gave it (`CatOutcomeInterpretation`), or `unstated` where the engine's outcome declaration
 * states no `interpretation` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeInterpretation = gSchema.sum("OutcomeInterpretation", OutcomeInterpretationKind, {
  stated: { text: anyText },
  unstated: {},
}, { stated: gSchema.noCheck, unstated: gSchema.noCheck });

/**
 * The arms of {@link OutcomeLongInterpretation}.
 */
export const OutcomeLongInterpretationKind = gSchema.unorderedEnumeration("OutcomeLongInterpretationKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's long interpretation as the CAT read gives it: `stated` with the `uri`
 * the engine gave it (`CatOutcomeLongInterpretation`), or `unstated` where the engine's outcome
 * declaration states no `long-interpretation` (the attribute is optional, QTI 3.0.1 outcome
 * declaration).
 */
export const OutcomeLongInterpretation = gSchema.sum(
  "OutcomeLongInterpretation",
  OutcomeLongInterpretationKind,
  {
    stated: { uri: anyText },
    unstated: {},
  }, { stated: gSchema.noCheck, unstated: gSchema.noCheck },
);

/**
 * The arms of {@link OutcomeNormalMaximum}.
 */
export const OutcomeNormalMaximumKind = gSchema.unorderedEnumeration("OutcomeNormalMaximumKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's normal maximum as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeNormalMaximum`), or `unstated` where the engine's outcome declaration
 * states no `normal-maximum` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeNormalMaximum = gSchema.sum("OutcomeNormalMaximum", OutcomeNormalMaximumKind, {
  stated: { value: QtiFloat },
  unstated: {},
}, { stated: gSchema.noCheck, unstated: gSchema.noCheck });

/**
 * The arms of {@link OutcomeNormalMinimum}.
 */
export const OutcomeNormalMinimumKind = gSchema.unorderedEnumeration("OutcomeNormalMinimumKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's normal minimum as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeNormalMinimum`), or `unstated` where the engine's outcome declaration
 * states no `normal-minimum` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeNormalMinimum = gSchema.sum("OutcomeNormalMinimum", OutcomeNormalMinimumKind, {
  stated: { value: QtiFloat },
  unstated: {},
}, { stated: gSchema.noCheck, unstated: gSchema.noCheck });

/**
 * The arms of {@link OutcomeMasteryValue}.
 */
export const OutcomeMasteryValueKind = gSchema.unorderedEnumeration("OutcomeMasteryValueKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's mastery value as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeMasteryValue`), or `unstated` where the engine's outcome declaration
 * states no `mastery-value` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeMasteryValue = gSchema.sum("OutcomeMasteryValue", OutcomeMasteryValueKind, {
  stated: { value: QtiFloat },
  unstated: {},
}, { stated: gSchema.noCheck, unstated: gSchema.noCheck });

/**
 * The candidate session relations and the laws their own rows state.
 *
 * Every relation is keyed leading with the child and declared under the learner's lock group
 * (`#ledger/ledger.ts` learnerUnit), as every sitting fact is, so a session's facts and its
 * sitting's take turns and every `at`, stamped by its write (`g.transactionTime`), is on the
 * group's clock with the sitting's `TestMoment`. The two latest-report relations are mutable
 * within it (`g.mutable`).
 *
 * @param qti - The registry level, pantry's views beneath it.
 * @param registrations - The section registrations (`#ledger/cat/registrations.ts`), whose
 *   engine names and identifiers a session's are.
 * @param sittings - The sitting tables (`#ledger/sittings.schema.ts`), whose clock every `at` is a moment
 *   of.
 * @param unit - The learner's lock group, every relation's.
 * @param learner - The application's type of a learner, every `child`'s.
 * @returns The tables and their laws.
 */
export const catSessionsOf = <const Root extends string>(
  qti: RegistryLevel<Root>,
  registrations: ReturnType<typeof catRegistrationsOf<Root>>,
  sittings: ReturnType<typeof sittingTablesOf>["tables"],
  unit: gSchema.LockGroup,
  learner: LearnerType,
) => {
  const { Document, Package } = qti.relations;
  const { CatSection, CatSectionRequest } = registrations.tables;
  const { TestMoment } = sittings;

  const session = { child: learner, section: gSchema.natural, stage: SittingKey } as const;
  const staged = { ...session, s: gSchema.natural } as const;
  const reported = { ...staged, o: gSchema.natural } as const;
  const valued = { ...reported, v: gSchema.natural } as const;
  const incident = { ...session, i: gSchema.natural } as const;
  const engine = CatSection.heading.engine;
  const LuidText = CatSection.heading.identifier;

  /** A term of {@link QtiValue}, the sum a cell's `value` holds. */
  type QtiValueTerm = gSchema.Expr<typeof QtiValue extends gSchema.FieldType<infer T> ? T : never, never>;

  /**
   * A cell's base type, generated by PostgreSQL from its value's tag (`g.sumTag`), as the ledger's
   * own value relations carry it (`#ledger.ts`).
   */
  const tagged = (row: { readonly value: QtiValueTerm }) => ({
    baseType: gSchema.computed(BaseType.one, gSchema.sumTag(row.value)),
  });

  const CatSessionRequest = named(
    "One candidate session a section",
    gSchema.relationUnder(
      unit,
      "CatSessionRequest",
      { ...session, at: gSchema.transactionTime, n: CatSectionRequest.heading.n },
      (r) => [r.child, r.stage, r.section],
    ),
  );
  const CatSessionPnp = named(
    "One candidate data digest",
    gSchema.relationUnder(unit, "CatSessionPnp", { ...session, digest: gSchema.sha256 }, (r) => [r.child, r.stage, r.section]),
  );
  const CatPriorData = named(
    "Prior data in turn",
    gSchema.relationUnder(
      unit,
      "CatPriorData",
      { ...session, k: gSchema.natural, key: anyText, value: anyText },
      (r) => [r.child, r.stage, r.section, r.k],
    ),
  );
  const CatSession = named(
    "One candidate session a section",
    gSchema.relationUnder(
      unit,
      "CatSession",
      { ...session, engine, identifier: LuidText },
      (r) => [r.child, r.stage, r.section],
    ),
  );
  const CatStage = named(
    "One stage a place",
    gSchema.relationUnder(unit, "CatStage", staged, (r) => [r.child, r.stage, r.section, r.s]),
  );
  const CatStageItem = named(
    "Stage holds items",
    gSchema.relationUnder(
      unit,
      "CatStageItem",
      { ...staged, i: gSchema.natural, item: QtiIdentifier },
      (r) => [r.child, r.stage, r.section, r.s, r.i],
    ),
  );
  const CatStageLength = named(
    "One stage a place",
    gSchema.relationUnder(
      unit,
      "CatStageLength",
      { ...staged, length: gSchema.natural },
      (r) => [r.child, r.stage, r.section, r.s],
    ),
  );
  const CatSessionState = named(
    "One stage a place",
    gSchema.relationUnder(
      unit,
      "CatSessionState",
      { ...staged, state: anyText },
      (r) => [r.child, r.stage, r.section, r.s],
    ),
  );
  const CatSubmission = named(
    "Submissions in turn",
    gSchema.relationUnder(
      unit,
      "CatSubmission",
      { ...staged, at: gSchema.transactionTime, takenAt: gSchema.natural },
      (r) => [r.child, r.stage, r.section, r.s],
    ),
  );
  const CatSubmissionClosing = named(
    "Submissions in turn",
    gSchema.relationUnder(unit, "CatSubmissionClosing", staged, (r) => [r.child, r.stage, r.section, r.s]),
  );
  const CatSubmissionAnswer = named(
    "Submissions in turn",
    gSchema.relationUnder(unit, "CatSubmissionAnswer", staged, (r) => [r.child, r.stage, r.section, r.s]),
  );
  /**
   * Each reported item's processed attempt: `at` is that attempt's own instant, a stored reference
   * the one writer (`#ledger/cat-writes.ts` reports) projects from the attempt it joins
   * (`LatestAttempt` and `ProcessedAttempt` at one `at`), never the reporting write's clock: an
   * attempt processed by an earlier write keeps its instant, as v1's did.
   */
  const CatSubmissionAttempt = named(
    "Reported once",
    gSchema.relationUnder(
      unit,
      "CatSubmissionAttempt",
      {
        at: gSchema.timestamp,
        child: learner,
        package: Package.heading.package,
        path: Document.heading.path,
        s: gSchema.natural,
        section: gSchema.natural,
        stage: SittingKey,
      },
      (r) => [r.child, r.stage, r.package, r.path],
    ),
  );
  const CatOutcome = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcome",
      { ...reported, cardinality: Cardinality.one, identifier: QtiIdentifier },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeItem = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeItem",
      { ...reported, package: Package.heading.package, path: Document.heading.path },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeBaseType = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeBaseType",
      { ...reported, baseType: BaseType.one },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeView = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeView",
      { ...reported, view: CatView.one },
      (r) => [r.child, r.stage, r.section, r.s, r.o, r.view],
    ),
  );
  const CatOutcomeInterpretation = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeInterpretation",
      { ...reported, text: anyText },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeLongInterpretation = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeLongInterpretation",
      { ...reported, uri: anyText },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeNormalMaximum = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeNormalMaximum",
      { ...reported, value: QtiFloat },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeNormalMinimum = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeNormalMinimum",
      { ...reported, value: QtiFloat },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeMasteryValue = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatOutcomeMasteryValue",
      { ...reported, value: QtiFloat },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatOutcomeValue = named(
    "Values of an outcome",
    gSchema.relationUnder(
      unit,
      "CatOutcomeValue",
      gSchema.withComputed({ ...valued, value: QtiValue }, tagged),
      (r) => [r.child, r.stage, r.section, r.s, r.o, r.v],
    ),
  );
  const CatOutcomeValueField = named(
    "Values of an outcome",
    gSchema.relationUnder(
      unit,
      "CatOutcomeValueField",
      { ...valued, field: QtiIdentifier },
      (r) => [r.child, r.stage, r.section, r.s, r.o, r.v],
    ),
  );
  const CatEngineContext = named(
    "Outcome of an answer",
    gSchema.relationUnder(
      unit,
      "CatEngineContext",
      { ...staged, identifier: anyText, j: gSchema.natural, sourceId: anyText },
      (r) => [r.child, r.stage, r.section, r.s, r.j],
    ),
  );
  const CatOutcomeFeeds = named(
    "Feeds its scope",
    gSchema.relationUnder(
      unit,
      "CatOutcomeFeeds",
      { ...reported, target: QtiIdentifier },
      (r) => [r.child, r.stage, r.section, r.s, r.o, r.target],
    ),
  );
  const CatOutcomeIgnored = named(
    "Feeds its scope",
    gSchema.relationUnder(
      unit,
      "CatOutcomeIgnored",
      { ...reported, cause: CatOutcomeIgnoreCause.one },
      (r) => [r.child, r.stage, r.section, r.s, r.o],
    ),
  );
  const CatTestOutcomeLatest = named(
    "One latest engine value",
    gSchema.mutable(
      unit,
      "CatTestOutcomeLatest",
      {
        child: learner,
        o: gSchema.natural,
        s: gSchema.natural,
        section: gSchema.natural,
        stage: SittingKey,
        target: QtiIdentifier,
      },
      (r) => [r.child, r.stage, r.target],
    ),
  );
  const CatItemOutcomeLatest = named(
    "One latest engine value",
    gSchema.mutable(
      unit,
      "CatItemOutcomeLatest",
      {
        child: learner,
        o: gSchema.natural,
        package: Package.heading.package,
        path: Document.heading.path,
        s: gSchema.natural,
        section: gSchema.natural,
        stage: SittingKey,
        target: QtiIdentifier,
      },
      (r) => [r.child, r.stage, r.package, r.path, r.target],
    ),
  );
  const CatSessionEnd = named(
    "Session ended once",
    gSchema.relationUnder(
      unit,
      "CatSessionEnd",
      { ...session, at: gSchema.transactionTime, by: CatSessionEndBy.one, s: gSchema.natural },
      (r) => [r.child, r.stage, r.section],
    ),
  );
  const CatSessionAbort = named(
    "Abort only what qti-pie ended",
    gSchema.relationUnder(unit, "CatSessionAbort", session, (r) => [r.child, r.stage, r.section]),
  );
  const CatSessionCall = named(
    "Nothing after a registration's end",
    gSchema.relationUnder(
      unit,
      "CatSessionCall",
      { ...session, at: gSchema.transactionTime, n: CatSectionRequest.heading.n },
      (r) => [r.child, r.stage, r.section, r.at],
    ),
  );
  const CatSessionIncident = named(
    "Incident of a session",
    gSchema.relationUnder(
      unit,
      "CatSessionIncident",
      {
        ...incident,
        at: gSchema.transactionTime,
        kind: CatIncidentKind.one,
        operation: CatOperation.one,
      },
      (r) => [r.child, r.stage, r.section, r.i],
    ),
  );
  const CatSessionIncidentStatus = named(
    "Incident of a session",
    gSchema.relationUnder(
      unit,
      "CatSessionIncidentStatus",
      { ...incident, codeMajor: CodeMajor.one, severity: Severity.one },
      (r) => [r.child, r.stage, r.section, r.i],
    ),
  );
  const CatSessionIncidentMinor = named(
    "Incident of a session",
    gSchema.relationUnder(
      unit,
      "CatSessionIncidentMinor",
      { ...incident, field: anyText, m: gSchema.natural, value: CodeMinor.one },
      (r) => [r.child, r.stage, r.section, r.i, r.m],
    ),
  );
  const CatSessionIncidentDescription = named(
    "Incident of a session",
    gSchema.relationUnder(
      unit,
      "CatSessionIncidentDescription",
      { ...incident, text: anyText },
      (r) => [r.child, r.stage, r.section, r.i],
    ),
  );
  const CatSessionIncidentInvalid = named(
    "Incident of a session",
    gSchema.relationUnder(
      unit,
      "CatSessionIncidentInvalid",
      { ...incident, rule: CatInvalidRule.one },
      (r) => [r.child, r.stage, r.section, r.i],
    ),
  );

  const tables = {
    CatEngineContext,
    CatItemOutcomeLatest,
    CatOutcome,
    CatOutcomeBaseType,
    CatOutcomeFeeds,
    CatOutcomeIgnored,
    CatOutcomeInterpretation,
    CatOutcomeItem,
    CatOutcomeLongInterpretation,
    CatOutcomeMasteryValue,
    CatOutcomeNormalMaximum,
    CatOutcomeNormalMinimum,
    CatOutcomeValue,
    CatOutcomeValueField,
    CatOutcomeView,
    CatPriorData,
    CatSession,
    CatSessionAbort,
    CatSessionCall,
    CatSessionEnd,
    CatSessionIncident,
    CatSessionIncidentDescription,
    CatSessionIncidentInvalid,
    CatSessionIncidentMinor,
    CatSessionIncidentStatus,
    CatSessionPnp,
    CatSessionRequest,
    CatSessionState,
    CatStage,
    CatStageItem,
    CatStageLength,
    CatSubmission,
    CatSubmissionAnswer,
    CatSubmissionAttempt,
    CatSubmissionClosing,
    CatTestOutcomeLatest,
  } as const;

  /**
   * A session's incidents of one kind, by their key.
   *
   * @param kind - The kind.
   * @returns The incidents' keys.
   */
  const incidentOf = (kind: CatIncidentKindTerm) =>
    gSchema.on(
      gSchema.select(CatSessionIncident, (p) => gSchema.eq(p.kind, CatIncidentKind.value[kind])), (x) => [x.child, x.stage, x.section, x.i]);

  /**
   * Each detail of a session's request, stage, outcome or incident is of its owner, the
   * containment of the detail's key less its own last field into the owner's key; an incident's
   * status is of its kind, as a registration's is ("Status of its kind": a description is of a
   * status, and an invalid answer's incident has one exactly where its rule is not `statusTerm`,
   * its "none" half `#ledger/cat-session-laws.schema.ts`'s); and each `at` is a moment of the sitting's
   * clock.
   */
  /**
   * The session operations, a session's incidents' (`catSessionOperationTerms`), first and the
   * rest, as `g.isIn` lists them.
   */
  const [firstSessionOperation, ...otherSessionOperations] = catSessionOperationTerms;

  const laws = [
    named(
      "Candidate data of its request",
      gSchema.inclusion(
        "CatSessionPnp_child_stage_section_in_CatSessionRequest", gSchema.hidden, gSchema.on(CatSessionPnp, (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Candidate data of its request",
      gSchema.inclusion(
        "CatPriorData_child_stage_section_in_CatSessionRequest", gSchema.hidden, gSchema.on(CatPriorData, (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Prior data in turn",
      gSchema.tupleConstraint("Prior_data_from_one", gSchema.hidden, CatPriorData, (p) => gSchema.ge(p.k, 1n)),
    ),
    named(
      "Prior data in turn",
      gSchema.inclusion(
        "CatPriorData_where_child_stage_section_pred_k_in_CatPriorData", gSchema.hidden, gSchema.on(
          gSchema.select(CatPriorData, (p) => gSchema.gt(p.k, 1n)), (x) => [x.child, x.stage, x.section, gSchema.pred(x.k)]),
        gSchema.on(CatPriorData, (x) => [x.child, x.stage, x.section, x.k]),
      ),
    ),
    named(
      "Session answers its request",
      gSchema.inclusion(
        "CatSession_child_stage_section_in_CatSessionRequest", gSchema.hidden, gSchema.on(CatSession, (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named("Session LUID unique", gSchema.key("CatSession_engine_identifier_key", gSchema.hidden, gSchema.on(CatSession, (x) => [x.engine, x.identifier]))),
    named(
      "First stage at creation",
      gSchema.inclusion(
        "CatStage_where_child_stage_section_in_CatSession", gSchema.hidden, gSchema.on(
          gSchema.select(CatStage, (p) => gSchema.eq(p.s, 0n)), (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSession, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "First stage at creation",
      gSchema.inclusion(
        "CatSession_child_stage_section_in_CatStage_where", gSchema.hidden, gSchema.on(CatSession, (x) => [x.child, x.stage, x.section]),
        gSchema.on(
          gSchema.select(CatStage, (p) => gSchema.eq(p.s, 0n)), (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Stage of an answer",
      gSchema.inclusion(
        "CatStage_where_child_stage_section_s_in_CatSubmissionAnswer", gSchema.hidden, gSchema.on(
          gSchema.select(CatStage, (p) => gSchema.ge(p.s, 1n)), (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      gSchema.inclusion(
        "CatStageItem_child_stage_section_s_in_CatStage", gSchema.hidden, gSchema.on(CatStageItem, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      gSchema.inclusion(
        "CatStageLength_child_stage_section_s_in_CatStage", gSchema.hidden, gSchema.on(CatStageLength, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      gSchema.inclusion(
        "CatSessionState_child_stage_section_s_in_CatStage", gSchema.hidden, gSchema.on(CatSessionState, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      gSchema.tupleConstraint("Stage_item_from_one", gSchema.hidden, CatStageItem, (p) => gSchema.ge(p.i, 1n)),
    ),
    named(
      "Stage holds items",
      gSchema.inclusion(
        "CatStageItem_where_child_stage_section_s_pred_i_in_CatStageItem", gSchema.hidden, gSchema.on(
          gSchema.select(CatStageItem, (p) => gSchema.gt(p.i, 1n)), (x) => [x.child, x.stage, x.section, x.s, gSchema.pred(x.i)]),
        gSchema.on(CatStageItem, (x) => [x.child, x.stage, x.section, x.s, x.i]),
      ),
    ),
    named(
      "Stage holds items",
      gSchema.inclusion(
        "CatStage_child_stage_section_s_in_CatStageItem_where", gSchema.hidden, gSchema.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(
          gSchema.select(CatStageItem, (p) => gSchema.eq(p.i, 1n)), (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage length bound",
      gSchema.inclusion(
        "CatStageLength_where_in_CatStageItem", gSchema.hidden, gSchema.on(
          gSchema.select(CatStageLength, (p) => gSchema.ge(p.length, 1n)), (x) => [x.child, x.stage, x.section, x.s, x.length]),
        gSchema.on(CatStageItem, (x) => [x.child, x.stage, x.section, x.s, x.i]),
      ),
    ),
    named(
      "Submissions in turn",
      gSchema.tupleConstraint("Submission_from_one", gSchema.hidden, CatSubmission, (p) => gSchema.ge(p.s, 1n)),
    ),
    named(
      "Submissions in turn",
      gSchema.inclusion(
        "CatSubmission_where_child_stage_section_in_CatSession", gSchema.hidden, gSchema.on(
          gSchema.select(CatSubmission, (p) => gSchema.eq(p.s, 1n)), (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSession, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Submissions in turn",
      gSchema.inclusion(
        "CatSubmission_where_in_CatSubmissionAnswer", gSchema.hidden, gSchema.on(
          gSchema.select(CatSubmission, (p) => gSchema.gt(p.s, 1n)), (x) => [x.child, x.stage, x.section, gSchema.pred(x.s)]),
        gSchema.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Submissions in turn",
      gSchema.inclusion(
        "CatSubmissionClosing_child_stage_section_s_in_CatSubmission", gSchema.hidden, gSchema.on(CatSubmissionClosing, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Submission answers its claim",
      gSchema.inclusion(
        "CatSubmissionAnswer_child_stage_section_s_in_CatSubmission", gSchema.hidden, gSchema.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Reported attempt processed",
      gSchema.inclusion(
        "CatSubmissionAttempt_child_stage_section_s_in_CatSubmission", gSchema.hidden, gSchema.on(CatSubmissionAttempt, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcome_child_stage_section_s_in_CatSubmissionAnswer", gSchema.hidden, gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.tupleConstraint("Outcome_from_one", gSchema.hidden, CatOutcome, (p) => gSchema.ge(p.o, 1n)),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcome_where_child_stage_section_s_pred_o_in_CatOutcome", gSchema.hidden, gSchema.on(
          gSchema.select(CatOutcome, (p) => gSchema.gt(p.o, 1n)), (x) => [x.child, x.stage, x.section, x.s, gSchema.pred(x.o)]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeItem_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeItem, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeBaseType_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeView_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeView, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeInterpretation_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeInterpretation, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeLongInterpretation_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeLongInterpretation, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeNormalMaximum_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeNormalMaximum, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeNormalMinimum_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeNormalMinimum, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeMasteryValue_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeMasteryValue, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatOutcomeValue_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatEngineContext_child_stage_section_s_in_CatSubmissionAnswer", gSchema.hidden, gSchema.on(CatEngineContext, (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Outcome of an answer",
      gSchema.tupleConstraint("Context_from_one", gSchema.hidden, CatEngineContext, (p) => gSchema.ge(p.j, 1n)),
    ),
    named(
      "Outcome of an answer",
      gSchema.inclusion(
        "CatEngineContext_where_in_CatEngineContext", gSchema.hidden, gSchema.on(
          gSchema.select(CatEngineContext, (p) => gSchema.gt(p.j, 1n)), (x) => [x.child, x.stage, x.section, x.s, gSchema.pred(x.j)]),
        gSchema.on(CatEngineContext, (x) => [x.child, x.stage, x.section, x.s, x.j]),
      ),
    ),
    named(
      "Values of an outcome",
      gSchema.inclusion(
        "CatOutcomeValue_in_CatOutcomeValue", gSchema.hidden, gSchema.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o, gSchema.pred(x.v)]),
        gSchema.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o, x.v]),
      ),
    ),
    named(
      "Values of an outcome",
      gSchema.inclusion(
        "CatOutcomeValue_where_in_CatOutcome_where", gSchema.hidden, gSchema.on(
          gSchema.select(CatOutcomeValue, (p) => gSchema.ge(p.v, 1n)), (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(
          gSchema.select(CatOutcome, (p) => gSchema.isIn(p.cardinality, Cardinality.value.multiple, Cardinality.value.ordered, Cardinality.value.record)), (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Values of an outcome",
      gSchema.inclusion(
        "CatOutcomeValueField_in_CatOutcomeValue", gSchema.hidden, gSchema.on(CatOutcomeValueField, (x) => [x.child, x.stage, x.section, x.s, x.o, x.v]),
        gSchema.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o, x.v]),
      ),
    ),
    named(
      "Values of an outcome",
      gSchema.inclusion(
        "CatOutcomeValueField_in_CatOutcome_where", gSchema.hidden, gSchema.on(CatOutcomeValueField, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(
          gSchema.select(CatOutcome, (p) => gSchema.eq(p.cardinality, Cardinality.value.record)), (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Values of an outcome",
      gSchema.inclusion(
        "CatOutcomeBaseType_child_stage_section_s_o_in_CatOutcome_where", gSchema.hidden, gSchema.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(
          gSchema.select(CatOutcome, (p) => gSchema.isIn(p.cardinality, Cardinality.value.single, Cardinality.value.multiple, Cardinality.value.ordered)), (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Values of an outcome",
      gSchema.inclusion(
        "CatOutcome_where_child_stage_section_s_o_in_CatOutcomeBaseType", gSchema.hidden, gSchema.on(
          gSchema.select(CatOutcome, (p) => gSchema.isIn(p.cardinality, Cardinality.value.single, Cardinality.value.multiple, Cardinality.value.ordered)), (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Feeds its scope",
      gSchema.inclusion(
        "CatOutcomeFeeds_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeFeeds, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Feeds its scope",
      gSchema.inclusion(
        "CatOutcomeIgnored_child_stage_section_s_o_in_CatOutcome", gSchema.hidden, gSchema.on(CatOutcomeIgnored, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        gSchema.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Session ended once",
      gSchema.inclusion(
        "CatSessionEnd_where_child_stage_section_in_CatSessionRequest", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionEnd, (p) => gSchema.ne(p.by, CatSessionEndBy.value.unavailable)), (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Session ended once",
      gSchema.inclusion(
        "CatSessionEnd_where_child_stage_section_s_in_CatSubmission", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionEnd, (p) => gSchema.ge(p.s, 1n)), (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "End by engine at an answer",
      gSchema.inclusion(
        "CatSessionEnd_where_in_CatSubmissionAnswer", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionEnd, (p) => gSchema.eq(p.by, CatSessionEndBy.value.engine)), (x) => [x.child, x.stage, x.section, x.s]),
        gSchema.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Abort only what qti-pie ended",
      gSchema.inclusion(
        "CatSessionAbort_child_stage_section_in_CatSession", gSchema.hidden, gSchema.on(CatSessionAbort, (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSession, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Abort only what qti-pie ended",
      gSchema.inclusion(
        "CatSessionAbort_child_stage_section_in_CatSessionEnd_where", gSchema.hidden, gSchema.on(CatSessionAbort, (x) => [x.child, x.stage, x.section]),
        gSchema.on(
          gSchema.select(CatSessionEnd, (p) => gSchema.isIn(p.by, CatSessionEndBy.value.platform, CatSessionEndBy.value.abandoned, CatSessionEndBy.value.withdrawn)), (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "CatSessionRequest_child_stage_section_at_in_CatSessionCall", gSchema.hidden, gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section, x.at]),
        gSchema.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "CatSubmission_child_stage_section_at_in_CatSessionCall", gSchema.hidden, gSchema.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.at]),
        gSchema.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      gSchema.inclusion(
        "CatSessionEnd_where_child_stage_section_at_in_CatSessionCall", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionEnd, (p) => gSchema.isIn(p.by, CatSessionEndBy.value.platform, CatSessionEndBy.value.abandoned, CatSessionEndBy.value.withdrawn)), (x) => [x.child, x.stage, x.section, x.at]),
        gSchema.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.at]),
      ),
    ),
    named(
      "Session on a usable registration",
      gSchema.inclusion(
        "CatSessionCall_in_CatSessionRequest", gSchema.hidden, gSchema.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.n]),
        gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncident_child_stage_section_in_CatSessionRequest", gSchema.hidden, gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.section]),
        gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.tupleConstraint("Incident_of_a_session_operation", gSchema.hidden, CatSessionIncident, (p) =>
        gSchema.isIn(
          p.operation,
          CatOperation.value[firstSessionOperation],
          ...otherSessionOperations.map((t) => CatOperation.value[t]),
        ),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.tupleConstraint("Incident_from_one_2", gSchema.hidden, CatSessionIncident, (p) => gSchema.ge(p.i, 1n)),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncident_where_in_CatSessionIncident", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionIncident, (p) => gSchema.gt(p.i, 1n)), (x) => [x.child, x.stage, x.section, gSchema.pred(x.i)]),
        gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncidentStatus_in_CatSessionIncident", gSchema.hidden, gSchema.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncidentMinor_in_CatSessionIncident", gSchema.hidden, gSchema.on(CatSessionIncidentMinor, (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncidentDescription_in_CatSessionIncident", gSchema.hidden, gSchema.on(CatSessionIncidentDescription, (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncidentInvalid_in_CatSessionIncident", gSchema.hidden, gSchema.on(CatSessionIncidentInvalid, (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      gSchema.tupleConstraint("Minor_from_one_2", gSchema.hidden, CatSessionIncidentMinor, (p) => gSchema.ge(p.m, 1n)),
    ),
    named(
      "Incident of a session",
      gSchema.inclusion(
        "CatSessionIncidentMinor_where_in_CatSessionIncidentMinor", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionIncidentMinor, (p) => gSchema.gt(p.m, 1n)), (x) => [x.child, x.stage, x.section, x.i, gSchema.pred(x.m)]),
        gSchema.on(CatSessionIncidentMinor, (x) => [x.child, x.stage, x.section, x.i, x.m]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSessionIncidentMinor_in_CatSessionIncidentStatus", gSchema.hidden, gSchema.on(CatSessionIncidentMinor, (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSessionIncidentDescription_in_CatSessionIncidentStatus", gSchema.hidden, gSchema.on(CatSessionIncidentDescription, (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSessionIncidentInvalid_where_in_CatSessionIncidentStatus", gSchema.hidden, gSchema.on(
          gSchema.select(CatSessionIncidentInvalid, (p) => gSchema.ne(p.rule, CatInvalidRule.value.statusTerm)), (x) => [x.child, x.stage, x.section, x.i]),
        gSchema.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "warning_in_CatSessionIncidentStatus_where_child_stage_section_i", gSchema.hidden, incidentOf("warning"),
        gSchema.on(
          gSchema.select(CatSessionIncidentStatus, (p) =>
            gSchema.and(gSchema.eq(p.codeMajor, CodeMajor.value.success), gSchema.eq(p.severity, Severity.value.warning)),
          ), (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "failure_in_CatSessionIncidentStatus_where_child_stage_section_i", gSchema.hidden, incidentOf("failure"),
        gSchema.on(
          gSchema.select(CatSessionIncidentStatus, (p) =>
            gSchema.and(
              gSchema.isIn(p.codeMajor, CodeMajor.value.failure, CodeMajor.value.unsupported),
              gSchema.isIn(p.severity, Severity.value.status, Severity.value.error),
            ),
          ), (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "invalid_in_CatSessionIncidentInvalid_child_stage_section_i", gSchema.hidden, incidentOf("invalid"),
        gSchema.on(CatSessionIncidentInvalid, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      gSchema.inclusion(
        "CatSessionIncidentInvalid_child_stage_section_i_in_invalid", gSchema.hidden, gSchema.on(CatSessionIncidentInvalid, (x) => [x.child, x.stage, x.section, x.i]),
        incidentOf("invalid"),
      ),
    ),
    named(
      "Every moment the sitting's",
      gSchema.inclusion(
        "CatSessionRequest_child_stage_at_in_TestMoment_child_stage_at", gSchema.hidden, gSchema.on(CatSessionRequest, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      gSchema.inclusion(
        "CatSubmission_child_stage_at_in_TestMoment_child_stage_at", gSchema.hidden, gSchema.on(CatSubmission, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      gSchema.inclusion(
        "CatSessionEnd_child_stage_at_in_TestMoment_child_stage_at", gSchema.hidden, gSchema.on(CatSessionEnd, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      gSchema.inclusion(
        "CatSessionIncident_child_stage_at_in_TestMoment_child_stage_at", gSchema.hidden, gSchema.on(CatSessionIncident, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      gSchema.inclusion(
        "CatSessionCall_child_stage_at_in_TestMoment_child_stage_at", gSchema.hidden, gSchema.on(CatSessionCall, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
  ];

  return { laws, tables } as const;
};
