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
 * level's (`#ledger/cat-session-laws.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { BaseType } from "@qti-pie/pantry/qti/rosters.ts";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import type { catRegistrationsOf } from "#ledger/cat/registrations.ts";
import {
  CatIncidentKind,
  CatInvalidRule,
  CatOperation,
  CatOutcomeIgnoreCause,
  CatSessionEndBy,
  CodeMajor,
  CodeMinor,
  Severity,
} from "#ledger/cat/rosters.ts";
import type { CatIncidentKindTerm } from "#ledger/cat/rosters.ts";
import { catSessionOperationTerms } from "#ledger/cat/seam.ts";
import { anyText, LearnerId, SittingKey } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";
import type { RegistryLevel } from "#ledger/registry/levels.ts";
import { QtiFloat, QtiValue } from "#ledger/scalars.ts";
import type { sittingTablesOf } from "#ledger/sittings.ts";

/**
 * The views an outcome variable may be shown in (IM §7.3.x `ViewEnum`, QTI's `View`, its terms as
 * QTI spells them): `CatOutcomeView`'s.
 */
export const CatView = g.closed.ordered("CatView", [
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
export const OutcomeBaseTypeKind = g.closed.unordered("OutcomeBaseTypeKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's base type as the CAT read gives it: `stated` with the `baseType` the
 * engine gave it (`CatOutcomeBaseType`), or `unstated` where the engine's outcome declaration
 * states no `base-type` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeBaseType = g.variant("OutcomeBaseType", OutcomeBaseTypeKind, {
  stated: { baseType: g.closedId(BaseType) },
  unstated: {},
});

/**
 * The arms of {@link OutcomeInterpretation}.
 */
export const OutcomeInterpretationKind = g.closed.unordered("OutcomeInterpretationKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's interpretation as the CAT read gives it: `stated` with the `text` the
 * engine gave it (`CatOutcomeInterpretation`), or `unstated` where the engine's outcome declaration
 * states no `interpretation` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeInterpretation = g.variant("OutcomeInterpretation", OutcomeInterpretationKind, {
  stated: { text: anyText },
  unstated: {},
});

/**
 * The arms of {@link OutcomeLongInterpretation}.
 */
export const OutcomeLongInterpretationKind = g.closed.unordered("OutcomeLongInterpretationKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's long interpretation as the CAT read gives it: `stated` with the `uri`
 * the engine gave it (`CatOutcomeLongInterpretation`), or `unstated` where the engine's outcome
 * declaration states no `long-interpretation` (the attribute is optional, QTI 3.0.1 outcome
 * declaration).
 */
export const OutcomeLongInterpretation = g.variant(
  "OutcomeLongInterpretation",
  OutcomeLongInterpretationKind,
  {
    stated: { uri: anyText },
    unstated: {},
  },
);

/**
 * The arms of {@link OutcomeNormalMaximum}.
 */
export const OutcomeNormalMaximumKind = g.closed.unordered("OutcomeNormalMaximumKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's normal maximum as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeNormalMaximum`), or `unstated` where the engine's outcome declaration
 * states no `normal-maximum` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeNormalMaximum = g.variant("OutcomeNormalMaximum", OutcomeNormalMaximumKind, {
  stated: { value: QtiFloat },
  unstated: {},
});

/**
 * The arms of {@link OutcomeNormalMinimum}.
 */
export const OutcomeNormalMinimumKind = g.closed.unordered("OutcomeNormalMinimumKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's normal minimum as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeNormalMinimum`), or `unstated` where the engine's outcome declaration
 * states no `normal-minimum` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeNormalMinimum = g.variant("OutcomeNormalMinimum", OutcomeNormalMinimumKind, {
  stated: { value: QtiFloat },
  unstated: {},
});

/**
 * The arms of {@link OutcomeMasteryValue}.
 */
export const OutcomeMasteryValueKind = g.closed.unordered("OutcomeMasteryValueKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's mastery value as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeMasteryValue`), or `unstated` where the engine's outcome declaration
 * states no `mastery-value` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeMasteryValue = g.variant("OutcomeMasteryValue", OutcomeMasteryValueKind, {
  stated: { value: QtiFloat },
  unstated: {},
});

/**
 * The candidate session relations and the laws their own rows state.
 *
 * @param qti - The registry level, pantry's views beneath it.
 * @param registrations - The section registrations (`#ledger/cat/registrations.ts`), whose
 *   engine names and identifiers a session's are.
 * @param sittings - The sitting tables (`#ledger/sittings.ts`), whose clock every `at` is a moment
 *   of.
 * @returns The tables and their laws.
 */
export const catSessionsOf = (
  qti: RegistryLevel,
  registrations: ReturnType<typeof catRegistrationsOf>,
  sittings: ReturnType<typeof sittingTablesOf>["tables"],
) => {
  const { Cardinality, Document, Package } = qti.relations;
  const { CatSection, CatSectionRequest } = registrations.tables;
  const { TestMoment } = sittings;

  const session = { child: LearnerId, section: g.natural, stage: SittingKey } as const;
  const sessionKey = ["child", "stage", "section"] as const;
  const staged = { ...session, s: g.natural } as const;
  const stagedKey = [...sessionKey, "s"] as const;
  const reported = { ...staged, o: g.natural } as const;
  const reportedKey = [...stagedKey, "o"] as const;
  const valued = { ...reported, v: g.natural } as const;
  const valuedKey = [...reportedKey, "v"] as const;
  const incident = { ...session, i: g.natural } as const;
  const incidentKey = [...sessionKey, "i"] as const;
  const engine = CatSection.fields.engine;
  const LuidText = CatSection.fields.identifier;

  /**
   * A cell's base type, generated from its value's tag (`QtiValue.tag`), as the ledger's own value
   * relations carry it (`#ledger.ts`).
   */
  const tagged = (row: { readonly value: Parameters<typeof QtiValue.tag>[0] }) => ({
    baseType: g.generated(g.closedId(BaseType), QtiValue.tag(row.value)),
  });

  const CatSessionRequest = named(
    "One candidate session a section",
    g.relation(
      "CatSessionRequest",
      { ...session, at: g.instant, n: CatSectionRequest.fields.n },
      sessionKey,
    ),
  );
  const CatSessionPnp = named(
    "One candidate data digest",
    g.relation("CatSessionPnp", { ...session, digest: g.sha256 }, sessionKey),
  );
  const CatPriorData = named(
    "Prior data in turn",
    g.relation("CatPriorData", { ...session, k: g.natural, key: anyText, value: anyText }, [
      ...sessionKey,
      "k",
    ]),
  );
  const CatSession = named(
    "One candidate session a section",
    g.relation("CatSession", { ...session, engine, identifier: LuidText }, sessionKey),
  );
  const CatStage = named("One stage a place", g.relation("CatStage", staged, stagedKey));
  const CatStageItem = named(
    "Stage holds items",
    g.relation("CatStageItem", { ...staged, i: g.natural, item: QtiIdentifier }, [
      ...stagedKey,
      "i",
    ]),
  );
  const CatStageLength = named(
    "One stage a place",
    g.relation("CatStageLength", { ...staged, length: g.natural }, stagedKey),
  );
  const CatSessionState = named(
    "One stage a place",
    g.relation("CatSessionState", { ...staged, state: anyText }, stagedKey),
  );
  const CatSubmission = named(
    "Submissions in turn",
    g.relation("CatSubmission", { ...staged, at: g.instant, takenAt: g.natural }, stagedKey),
  );
  const CatSubmissionClosing = named(
    "Submissions in turn",
    g.relation("CatSubmissionClosing", staged, stagedKey),
  );
  const CatSubmissionAnswer = named(
    "Submissions in turn",
    g.relation("CatSubmissionAnswer", staged, stagedKey),
  );
  const CatSubmissionAttempt = named(
    "Reported once",
    g.relation(
      "CatSubmissionAttempt",
      {
        at: g.instant,
        child: LearnerId,
        package: Package.fields.package,
        path: Document.fields.path,
        s: g.natural,
        section: g.natural,
        stage: SittingKey,
      },
      ["child", "stage", "package", "path"],
    ),
  );
  const CatOutcome = named(
    "Outcome of an answer",
    g.relation(
      "CatOutcome",
      { ...reported, cardinality: g.closedId(Cardinality), identifier: QtiIdentifier },
      reportedKey,
    ),
  );
  const CatOutcomeItem = named(
    "Outcome of an answer",
    g.relation(
      "CatOutcomeItem",
      { ...reported, package: Package.fields.package, path: Document.fields.path },
      reportedKey,
    ),
  );
  const CatOutcomeBaseType = named(
    "Outcome of an answer",
    g.relation("CatOutcomeBaseType", { ...reported, baseType: g.closedId(BaseType) }, reportedKey),
  );
  const CatOutcomeView = named(
    "Outcome of an answer",
    g.relation("CatOutcomeView", { ...reported, view: g.closedId(CatView) }, [
      ...reportedKey,
      "view",
    ]),
  );
  const CatOutcomeInterpretation = named(
    "Outcome of an answer",
    g.relation("CatOutcomeInterpretation", { ...reported, text: anyText }, reportedKey),
  );
  const CatOutcomeLongInterpretation = named(
    "Outcome of an answer",
    g.relation("CatOutcomeLongInterpretation", { ...reported, uri: anyText }, reportedKey),
  );
  const CatOutcomeNormalMaximum = named(
    "Outcome of an answer",
    g.relation("CatOutcomeNormalMaximum", { ...reported, value: QtiFloat }, reportedKey),
  );
  const CatOutcomeNormalMinimum = named(
    "Outcome of an answer",
    g.relation("CatOutcomeNormalMinimum", { ...reported, value: QtiFloat }, reportedKey),
  );
  const CatOutcomeMasteryValue = named(
    "Outcome of an answer",
    g.relation("CatOutcomeMasteryValue", { ...reported, value: QtiFloat }, reportedKey),
  );
  const CatOutcomeValue = named(
    "Values of an outcome",
    g.relation.generated("CatOutcomeValue", { ...valued, value: QtiValue }, valuedKey, tagged),
  );
  const CatOutcomeValueField = named(
    "Values of an outcome",
    g.relation("CatOutcomeValueField", { ...valued, field: QtiIdentifier }, valuedKey),
  );
  const CatEngineContext = named(
    "Outcome of an answer",
    g.relation(
      "CatEngineContext",
      { ...staged, identifier: anyText, j: g.natural, sourceId: anyText },
      [...stagedKey, "j"],
    ),
  );
  const CatOutcomeFeeds = named(
    "Feeds its scope",
    g.relation("CatOutcomeFeeds", { ...reported, target: QtiIdentifier }, [
      ...reportedKey,
      "target",
    ]),
  );
  const CatOutcomeIgnored = named(
    "Feeds its scope",
    g.relation(
      "CatOutcomeIgnored",
      { ...reported, cause: g.closedId(CatOutcomeIgnoreCause) },
      reportedKey,
    ),
  );
  const CatTestOutcomeLatest = named(
    "One latest engine value",
    g.relation(
      "CatTestOutcomeLatest",
      {
        child: LearnerId,
        o: g.natural,
        s: g.natural,
        section: g.natural,
        stage: SittingKey,
        target: QtiIdentifier,
      },
      ["child", "stage", "target"],
    ),
  );
  const CatItemOutcomeLatest = named(
    "One latest engine value",
    g.relation(
      "CatItemOutcomeLatest",
      {
        child: LearnerId,
        o: g.natural,
        package: Package.fields.package,
        path: Document.fields.path,
        s: g.natural,
        section: g.natural,
        stage: SittingKey,
        target: QtiIdentifier,
      },
      ["child", "stage", "package", "path", "target"],
    ),
  );
  const CatSessionEnd = named(
    "Session ended once",
    g.relation(
      "CatSessionEnd",
      { ...session, at: g.instant, by: g.closedId(CatSessionEndBy), s: g.natural },
      sessionKey,
    ),
  );
  const CatSessionAbort = named(
    "Abort only what qti-pie ended",
    g.relation("CatSessionAbort", session, sessionKey),
  );
  const CatSessionCall = named(
    "Nothing after a registration's end",
    g.relation("CatSessionCall", { ...session, at: g.instant, n: CatSectionRequest.fields.n }, [
      ...sessionKey,
      "at",
    ]),
  );
  const CatSessionIncident = named(
    "Incident of a session",
    g.relation(
      "CatSessionIncident",
      {
        ...incident,
        at: g.instant,
        kind: g.closedId(CatIncidentKind),
        operation: g.closedId(CatOperation),
      },
      incidentKey,
    ),
  );
  const CatSessionIncidentStatus = named(
    "Incident of a session",
    g.relation(
      "CatSessionIncidentStatus",
      { ...incident, codeMajor: g.closedId(CodeMajor), severity: g.closedId(Severity) },
      incidentKey,
    ),
  );
  const CatSessionIncidentMinor = named(
    "Incident of a session",
    g.relation(
      "CatSessionIncidentMinor",
      { ...incident, field: anyText, m: g.natural, value: g.closedId(CodeMinor) },
      [...incidentKey, "m"],
    ),
  );
  const CatSessionIncidentDescription = named(
    "Incident of a session",
    g.relation("CatSessionIncidentDescription", { ...incident, text: anyText }, incidentKey),
  );
  const CatSessionIncidentInvalid = named(
    "Incident of a session",
    g.relation(
      "CatSessionIncidentInvalid",
      { ...incident, rule: g.closedId(CatInvalidRule) },
      incidentKey,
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
    g.on(
      g.select(CatSessionIncident, (p) => g.Logic.eq(p.kind, kind)),
      "child",
      "stage",
      "section",
      "i",
    );

  /**
   * Each detail of a session's request, stage, outcome or incident is of its owner, the
   * containment of the detail's key less its own last field into the owner's key; an incident's
   * status is of its kind, as a registration's is ("Status of its kind": a description is of a
   * status, and an invalid answer's incident has one exactly where its rule is not `statusTerm`,
   * its "none" half `#ledger/cat-session-laws.ts`'s); and each `at` is a moment of the sitting's
   * clock.
   */
  const laws = [
    named(
      "Candidate data of its request",
      g.contained(
        g.on(CatSessionPnp, "child", "stage", "section"),
        g.on(CatSessionRequest, "child", "stage", "section"),
      ),
    ),
    named(
      "Candidate data of its request",
      g.contained(
        g.on(CatPriorData, "child", "stage", "section"),
        g.on(CatSessionRequest, "child", "stage", "section"),
      ),
    ),
    named(
      "Prior data in turn",
      g.check("Prior_data_from_one", CatPriorData, (p) => g.Logic.ge(p.k, 1n)),
    ),
    named(
      "Prior data in turn",
      g.contained(
        g.on(
          g.select(CatPriorData, (p) => g.Logic.gt(p.k, 1n)),
          "child",
          "stage",
          "section",
          g.pred("k"),
        ),
        g.on(CatPriorData, "child", "stage", "section", "k"),
      ),
    ),
    named(
      "Session answers its request",
      g.contained(
        g.on(CatSession, "child", "stage", "section"),
        g.on(CatSessionRequest, "child", "stage", "section"),
      ),
    ),
    named("Session LUID unique", g.key(g.on(CatSession, "engine", "identifier"))),
    named(
      "First stage at creation",
      g.contained(
        g.on(
          g.select(CatStage, (p) => g.Logic.eq(p.s, 0n)),
          "child",
          "stage",
          "section",
        ),
        g.on(CatSession, "child", "stage", "section"),
      ),
    ),
    named(
      "First stage at creation",
      g.contained(
        g.on(CatSession, "child", "stage", "section"),
        g.on(
          g.select(CatStage, (p) => g.Logic.eq(p.s, 0n)),
          "child",
          "stage",
          "section",
        ),
      ),
    ),
    named(
      "Stage of an answer",
      g.contained(
        g.on(
          g.select(CatStage, (p) => g.Logic.ge(p.s, 1n)),
          "child",
          "stage",
          "section",
          "s",
        ),
        g.on(CatSubmissionAnswer, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Stage holds items",
      g.contained(
        g.on(CatStageItem, "child", "stage", "section", "s"),
        g.on(CatStage, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Stage holds items",
      g.contained(
        g.on(CatStageLength, "child", "stage", "section", "s"),
        g.on(CatStage, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Stage holds items",
      g.contained(
        g.on(CatSessionState, "child", "stage", "section", "s"),
        g.on(CatStage, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Stage holds items",
      g.check("Stage_item_from_one", CatStageItem, (p) => g.Logic.ge(p.i, 1n)),
    ),
    named(
      "Stage holds items",
      g.contained(
        g.on(
          g.select(CatStageItem, (p) => g.Logic.gt(p.i, 1n)),
          "child",
          "stage",
          "section",
          "s",
          g.pred("i"),
        ),
        g.on(CatStageItem, "child", "stage", "section", "s", "i"),
      ),
    ),
    named(
      "Stage holds items",
      g.contained(
        g.on(CatStage, "child", "stage", "section", "s"),
        g.on(
          g.select(CatStageItem, (p) => g.Logic.eq(p.i, 1n)),
          "child",
          "stage",
          "section",
          "s",
        ),
      ),
    ),
    named(
      "Stage length bound",
      g.contained(
        g.on(
          g.select(CatStageLength, (p) => g.Logic.ge(p.length, 1n)),
          "child",
          "stage",
          "section",
          "s",
          "length",
        ),
        g.on(CatStageItem, "child", "stage", "section", "s", "i"),
      ),
    ),
    named(
      "Submissions in turn",
      g.check("Submission_from_one", CatSubmission, (p) => g.Logic.ge(p.s, 1n)),
    ),
    named(
      "Submissions in turn",
      g.contained(
        g.on(
          g.select(CatSubmission, (p) => g.Logic.eq(p.s, 1n)),
          "child",
          "stage",
          "section",
        ),
        g.on(CatSession, "child", "stage", "section"),
      ),
    ),
    named(
      "Submissions in turn",
      g.contained(
        g.on(
          g.select(CatSubmission, (p) => g.Logic.gt(p.s, 1n)),
          "child",
          "stage",
          "section",
          g.pred("s"),
        ),
        g.on(CatSubmissionAnswer, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Submissions in turn",
      g.contained(
        g.on(CatSubmissionClosing, "child", "stage", "section", "s"),
        g.on(CatSubmission, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Submission answers its claim",
      g.contained(
        g.on(CatSubmissionAnswer, "child", "stage", "section", "s"),
        g.on(CatSubmission, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Reported attempt processed",
      g.contained(
        g.on(CatSubmissionAttempt, "child", "stage", "section", "s"),
        g.on(CatSubmission, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcome, "child", "stage", "section", "s"),
        g.on(CatSubmissionAnswer, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.check("Outcome_from_one", CatOutcome, (p) => g.Logic.ge(p.o, 1n)),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(
          g.select(CatOutcome, (p) => g.Logic.gt(p.o, 1n)),
          "child",
          "stage",
          "section",
          "s",
          g.pred("o"),
        ),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeItem, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeBaseType, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeView, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeInterpretation, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeLongInterpretation, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeNormalMaximum, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeNormalMinimum, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeMasteryValue, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatOutcomeValue, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(CatEngineContext, "child", "stage", "section", "s"),
        g.on(CatSubmissionAnswer, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Outcome of an answer",
      g.check("Context_from_one", CatEngineContext, (p) => g.Logic.ge(p.j, 1n)),
    ),
    named(
      "Outcome of an answer",
      g.contained(
        g.on(
          g.select(CatEngineContext, (p) => g.Logic.gt(p.j, 1n)),
          "child",
          "stage",
          "section",
          "s",
          g.pred("j"),
        ),
        g.on(CatEngineContext, "child", "stage", "section", "s", "j"),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(CatOutcomeValue, "child", "stage", "section", "s", "o", g.pred("v")),
        g.on(CatOutcomeValue, "child", "stage", "section", "s", "o", "v"),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(
          g.select(CatOutcomeValue, (p) => g.Logic.ge(p.v, 1n)),
          "child",
          "stage",
          "section",
          "s",
          "o",
        ),
        g.on(
          g.select(CatOutcome, (p) => g.Logic.in(p.cardinality, ["multiple", "ordered", "record"])),
          "child",
          "stage",
          "section",
          "s",
          "o",
        ),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(CatOutcomeValueField, "child", "stage", "section", "s", "o", "v"),
        g.on(CatOutcomeValue, "child", "stage", "section", "s", "o", "v"),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(CatOutcomeValueField, "child", "stage", "section", "s", "o"),
        g.on(
          g.select(CatOutcome, (p) => g.Logic.eq(p.cardinality, "record")),
          "child",
          "stage",
          "section",
          "s",
          "o",
        ),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(CatOutcomeBaseType, "child", "stage", "section", "s", "o"),
        g.on(
          g.select(CatOutcome, (p) => g.Logic.in(p.cardinality, ["single", "multiple", "ordered"])),
          "child",
          "stage",
          "section",
          "s",
          "o",
        ),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(
          g.select(CatOutcome, (p) => g.Logic.in(p.cardinality, ["single", "multiple", "ordered"])),
          "child",
          "stage",
          "section",
          "s",
          "o",
        ),
        g.on(CatOutcomeBaseType, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Feeds its scope",
      g.contained(
        g.on(CatOutcomeFeeds, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    named(
      "Feeds its scope",
      g.contained(
        g.on(CatOutcomeIgnored, "child", "stage", "section", "s", "o"),
        g.on(CatOutcome, "child", "stage", "section", "s", "o"),
      ),
    ),
    g.mutable(CatTestOutcomeLatest),
    g.mutable(CatItemOutcomeLatest),
    named(
      "Session ended once",
      g.contained(
        g.on(
          g.select(CatSessionEnd, (p) => g.Logic.ne(p.by, "unavailable")),
          "child",
          "stage",
          "section",
        ),
        g.on(CatSessionRequest, "child", "stage", "section"),
      ),
    ),
    named(
      "Session ended once",
      g.contained(
        g.on(
          g.select(CatSessionEnd, (p) => g.Logic.ge(p.s, 1n)),
          "child",
          "stage",
          "section",
          "s",
        ),
        g.on(CatSubmission, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "End by engine at an answer",
      g.contained(
        g.on(
          g.select(CatSessionEnd, (p) => g.Logic.eq(p.by, "engine")),
          "child",
          "stage",
          "section",
          "s",
        ),
        g.on(CatSubmissionAnswer, "child", "stage", "section", "s"),
      ),
    ),
    named(
      "Abort only what qti-pie ended",
      g.contained(
        g.on(CatSessionAbort, "child", "stage", "section"),
        g.on(CatSession, "child", "stage", "section"),
      ),
    ),
    named(
      "Abort only what qti-pie ended",
      g.contained(
        g.on(CatSessionAbort, "child", "stage", "section"),
        g.on(
          g.select(CatSessionEnd, (p) => g.Logic.in(p.by, ["platform", "abandoned", "withdrawn"])),
          "child",
          "stage",
          "section",
        ),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.contained(
        g.on(CatSessionRequest, "child", "stage", "section", "at"),
        g.on(CatSessionCall, "child", "stage", "section", "at"),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.contained(
        g.on(CatSubmission, "child", "stage", "section", "at"),
        g.on(CatSessionCall, "child", "stage", "section", "at"),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.contained(
        g.on(
          g.select(CatSessionEnd, (p) => g.Logic.in(p.by, ["platform", "abandoned", "withdrawn"])),
          "child",
          "stage",
          "section",
          "at",
        ),
        g.on(CatSessionCall, "child", "stage", "section", "at"),
      ),
    ),
    named(
      "Session on a usable registration",
      g.contained(
        g.on(CatSessionCall, "child", "stage", "section", "n"),
        g.on(CatSessionRequest, "child", "stage", "section", "n"),
      ),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(CatSessionIncident, "child", "stage", "section"),
        g.on(CatSessionRequest, "child", "stage", "section"),
      ),
    ),
    named(
      "Incident of a session",
      g.check("Incident_of_a_session_operation", CatSessionIncident, (p) =>
        g.Logic.in(p.operation, [...catSessionOperationTerms]),
      ),
    ),
    named(
      "Incident of a session",
      g.check("Incident_from_one", CatSessionIncident, (p) => g.Logic.ge(p.i, 1n)),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(
          g.select(CatSessionIncident, (p) => g.Logic.gt(p.i, 1n)),
          "child",
          "stage",
          "section",
          g.pred("i"),
        ),
        g.on(CatSessionIncident, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(CatSessionIncidentStatus, "child", "stage", "section", "i"),
        g.on(CatSessionIncident, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(CatSessionIncidentMinor, "child", "stage", "section", "i"),
        g.on(CatSessionIncident, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(CatSessionIncidentDescription, "child", "stage", "section", "i"),
        g.on(CatSessionIncident, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(CatSessionIncidentInvalid, "child", "stage", "section", "i"),
        g.on(CatSessionIncident, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Incident of a session",
      g.check("Minor_from_one", CatSessionIncidentMinor, (p) => g.Logic.ge(p.m, 1n)),
    ),
    named(
      "Incident of a session",
      g.contained(
        g.on(
          g.select(CatSessionIncidentMinor, (p) => g.Logic.gt(p.m, 1n)),
          "child",
          "stage",
          "section",
          "i",
          g.pred("m"),
        ),
        g.on(CatSessionIncidentMinor, "child", "stage", "section", "i", "m"),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        g.on(CatSessionIncidentMinor, "child", "stage", "section", "i"),
        g.on(CatSessionIncidentStatus, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        g.on(CatSessionIncidentDescription, "child", "stage", "section", "i"),
        g.on(CatSessionIncidentStatus, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        g.on(
          g.select(CatSessionIncidentInvalid, (p) => g.Logic.ne(p.rule, "statusTerm")),
          "child",
          "stage",
          "section",
          "i",
        ),
        g.on(CatSessionIncidentStatus, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        incidentOf("warning"),
        g.on(
          g.select(CatSessionIncidentStatus, (p) =>
            g.Logic.and([g.Logic.eq(p.codeMajor, "success"), g.Logic.eq(p.severity, "warning")]),
          ),
          "child",
          "stage",
          "section",
          "i",
        ),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        incidentOf("failure"),
        g.on(
          g.select(CatSessionIncidentStatus, (p) =>
            g.Logic.and([
              g.Logic.in(p.codeMajor, ["failure", "unsupported"]),
              g.Logic.in(p.severity, ["status", "error"]),
            ]),
          ),
          "child",
          "stage",
          "section",
          "i",
        ),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        incidentOf("invalid"),
        g.on(CatSessionIncidentInvalid, "child", "stage", "section", "i"),
      ),
    ),
    named(
      "Status of its kind",
      g.contained(
        g.on(CatSessionIncidentInvalid, "child", "stage", "section", "i"),
        incidentOf("invalid"),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.contained(
        g.on(CatSessionRequest, "child", "stage", "at"),
        g.on(TestMoment, "child", "stage", "at"),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.contained(
        g.on(CatSubmission, "child", "stage", "at"),
        g.on(TestMoment, "child", "stage", "at"),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.contained(
        g.on(CatSessionEnd, "child", "stage", "at"),
        g.on(TestMoment, "child", "stage", "at"),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.contained(
        g.on(CatSessionIncident, "child", "stage", "at"),
        g.on(TestMoment, "child", "stage", "at"),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.contained(
        g.on(CatSessionCall, "child", "stage", "at"),
        g.on(TestMoment, "child", "stage", "at"),
      ),
    ),
  ];

  return { laws, tables } as const;
};
