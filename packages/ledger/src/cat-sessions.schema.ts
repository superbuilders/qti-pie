import * as g from "@bjornpagen/grizzle/schema"
import { BaseType } from "@qti-pie/qti/qti/rosters.schema.ts"
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts"
import type { catRegistrationsOf } from "#ledger/cat/registrations.ts"
import type { CatIncidentKind, CatInvalidRule, CatOperation, CatOutcomeIgnoreCause, CatSessionEndBy, CodeMajor, Severity, CatIncidentKindTerm } from "#ledger/cat/rosters.ts"
import { CodeMinor } from "#ledger/cat/rosters.schema.ts"
import { anyText, LearnerId, SittingKey } from "#ledger/keys.schema.ts"
import { named } from "#ledger/laws.schema.ts"
import type { RegistryLevel } from "#ledger/registry/levels.ts"
import { QtiFloat, QtiValue } from "#ledger/scalars.schema.ts"
import type { sittingTablesOf } from "#ledger/sittings.ts"

/**
 * The views an outcome variable may be shown in (IM §7.3.x `ViewEnum`, QTI's `View`, its terms as
 * QTI spells them): `CatOutcomeView`'s.
 */
export const CatView = g.enumeration("CatView", [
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
export const OutcomeBaseTypeKind = g.unorderedEnumeration("OutcomeBaseTypeKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's base type as the CAT read gives it: `stated` with the `baseType` the
 * engine gave it (`CatOutcomeBaseType`), or `unstated` where the engine's outcome declaration
 * states no `base-type` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeBaseType = g.sum("OutcomeBaseType", OutcomeBaseTypeKind, {
  stated: { baseType: BaseType.one },
  unstated: {},
}, { stated: g.noCheck, unstated: g.noCheck });

/**
 * The arms of {@link OutcomeInterpretation}.
 */
export const OutcomeInterpretationKind = g.unorderedEnumeration("OutcomeInterpretationKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's interpretation as the CAT read gives it: `stated` with the `text` the
 * engine gave it (`CatOutcomeInterpretation`), or `unstated` where the engine's outcome declaration
 * states no `interpretation` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeInterpretation = g.sum("OutcomeInterpretation", OutcomeInterpretationKind, {
  stated: { text: anyText },
  unstated: {},
}, { stated: g.noCheck, unstated: g.noCheck });

/**
 * The arms of {@link OutcomeLongInterpretation}.
 */
export const OutcomeLongInterpretationKind = g.unorderedEnumeration("OutcomeLongInterpretationKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's long interpretation as the CAT read gives it: `stated` with the `uri`
 * the engine gave it (`CatOutcomeLongInterpretation`), or `unstated` where the engine's outcome
 * declaration states no `long-interpretation` (the attribute is optional, QTI 3.0.1 outcome
 * declaration).
 */
export const OutcomeLongInterpretation = g.sum(
  "OutcomeLongInterpretation",
  OutcomeLongInterpretationKind,
  {
    stated: { uri: anyText },
    unstated: {},
  }, { stated: g.noCheck, unstated: g.noCheck },
);

/**
 * The arms of {@link OutcomeNormalMaximum}.
 */
export const OutcomeNormalMaximumKind = g.unorderedEnumeration("OutcomeNormalMaximumKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's normal maximum as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeNormalMaximum`), or `unstated` where the engine's outcome declaration
 * states no `normal-maximum` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeNormalMaximum = g.sum("OutcomeNormalMaximum", OutcomeNormalMaximumKind, {
  stated: { value: QtiFloat },
  unstated: {},
}, { stated: g.noCheck, unstated: g.noCheck });

/**
 * The arms of {@link OutcomeNormalMinimum}.
 */
export const OutcomeNormalMinimumKind = g.unorderedEnumeration("OutcomeNormalMinimumKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's normal minimum as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeNormalMinimum`), or `unstated` where the engine's outcome declaration
 * states no `normal-minimum` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeNormalMinimum = g.sum("OutcomeNormalMinimum", OutcomeNormalMinimumKind, {
  stated: { value: QtiFloat },
  unstated: {},
}, { stated: g.noCheck, unstated: g.noCheck });

/**
 * The arms of {@link OutcomeMasteryValue}.
 */
export const OutcomeMasteryValueKind = g.unorderedEnumeration("OutcomeMasteryValueKind", [
  "unstated",
  "stated",
]);

/**
 * A reported CAT outcome's mastery value as the CAT read gives it: `stated` with the `value` the
 * engine gave it (`CatOutcomeMasteryValue`), or `unstated` where the engine's outcome declaration
 * states no `mastery-value` (the attribute is optional, QTI 3.0.1 outcome declaration).
 */
export const OutcomeMasteryValue = g.sum("OutcomeMasteryValue", OutcomeMasteryValueKind, {
  stated: { value: QtiFloat },
  unstated: {},
}, { stated: g.noCheck, unstated: g.noCheck });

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
    baseType: g.computed(BaseType.one, QtiValue.tag(row.value)),
  });

  const CatSessionRequest = named(
    "One candidate session a section",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatSessionRequest",
      { ...session, at: g.instant, n: CatSectionRequest.fields.n },
      sessionKey,
    ) */),
  );
  const CatSessionPnp = named(
    "One candidate data digest",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSessionPnp", { ...session, digest: g.sha256 }, sessionKey) */),
  );
  const CatPriorData = named(
    "Prior data in turn",
    g.relation("CatPriorData", { ...session, k: g.natural, key: anyText, value: anyText }, (r) => [r.k]),
  );
  const CatSession = named(
    "One candidate session a section",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSession", { ...session, engine, identifier: LuidText }, sessionKey) */),
  );
  const CatStage = named("One stage a place", __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatStage", staged, stagedKey) */));
  const CatStageItem = named(
    "Stage holds items",
    g.relation("CatStageItem", { ...staged, i: g.natural, item: QtiIdentifier }, (r) => [r.i]),
  );
  const CatStageLength = named(
    "One stage a place",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatStageLength", { ...staged, length: g.natural }, stagedKey) */),
  );
  const CatSessionState = named(
    "One stage a place",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSessionState", { ...staged, state: anyText }, stagedKey) */),
  );
  const CatSubmission = named(
    "Submissions in turn",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSubmission", { ...staged, at: g.instant, takenAt: g.natural }, stagedKey) */),
  );
  const CatSubmissionClosing = named(
    "Submissions in turn",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSubmissionClosing", staged, stagedKey) */),
  );
  const CatSubmissionAnswer = named(
    "Submissions in turn",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSubmissionAnswer", staged, stagedKey) */),
  );
  const CatSubmissionAttempt = named(
    "Reported once",
    g.relation(
      "CatSubmissionAttempt",
      {
        at: g.transactionTime,
        child: LearnerId,
        package: Package.fields.package,
        path: Document.fields.path,
        s: g.natural,
        section: g.natural,
        stage: SittingKey,
      },
      (r) => [r.child, r.stage, r.package, r.path],
    ),
  );
  const CatOutcome = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatOutcome",
      { ...reported, cardinality: g.closedId(Cardinality), identifier: QtiIdentifier },
      reportedKey,
    ) */),
  );
  const CatOutcomeItem = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatOutcomeItem",
      { ...reported, package: Package.fields.package, path: Document.fields.path },
      reportedKey,
    ) */),
  );
  const CatOutcomeBaseType = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeBaseType", { ...reported, baseType: g.closedId(BaseType) }, reportedKey) */),
  );
  const CatOutcomeView = named(
    "Outcome of an answer",
    g.relation("CatOutcomeView", { ...reported, view: CatView.one }, (r) => [r.view]),
  );
  const CatOutcomeInterpretation = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeInterpretation", { ...reported, text: anyText }, reportedKey) */),
  );
  const CatOutcomeLongInterpretation = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeLongInterpretation", { ...reported, uri: anyText }, reportedKey) */),
  );
  const CatOutcomeNormalMaximum = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeNormalMaximum", { ...reported, value: QtiFloat }, reportedKey) */),
  );
  const CatOutcomeNormalMinimum = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeNormalMinimum", { ...reported, value: QtiFloat }, reportedKey) */),
  );
  const CatOutcomeMasteryValue = named(
    "Outcome of an answer",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeMasteryValue", { ...reported, value: QtiFloat }, reportedKey) */),
  );
  const CatOutcomeValue = named(
    "Values of an outcome",
    __v1_g_relation_generated__awaits_withComputed_heading(/* v1: g.relation.generated("CatOutcomeValue", { ...valued, value: QtiValue }, valuedKey, tagged) */),
  );
  const CatOutcomeValueField = named(
    "Values of an outcome",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatOutcomeValueField", { ...valued, field: QtiIdentifier }, valuedKey) */),
  );
  const CatEngineContext = named(
    "Outcome of an answer",
    g.relation(
      "CatEngineContext",
      { ...staged, identifier: anyText, j: g.natural, sourceId: anyText },
      (r) => [r.j],
    ),
  );
  const CatOutcomeFeeds = named(
    "Feeds its scope",
    g.relation("CatOutcomeFeeds", { ...reported, target: QtiIdentifier }, (r) => [r.target]),
  );
  const CatOutcomeIgnored = named(
    "Feeds its scope",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatOutcomeIgnored",
      { ...reported, cause: g.closedId(CatOutcomeIgnoreCause) },
      reportedKey,
    ) */),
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
      (r) => [r.child, r.stage, r.target],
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
      (r) => [r.child, r.stage, r.package, r.path, r.target],
    ),
  );
  const CatSessionEnd = named(
    "Session ended once",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatSessionEnd",
      { ...session, at: g.instant, by: g.closedId(CatSessionEndBy), s: g.natural },
      sessionKey,
    ) */),
  );
  const CatSessionAbort = named(
    "Abort only what qti-pie ended",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSessionAbort", session, sessionKey) */),
  );
  const CatSessionCall = named(
    "Nothing after a registration's end",
    g.relation("CatSessionCall", { ...session, at: g.transactionTime, n: CatSectionRequest.fields.n }, (r) => [r.at]),
  );
  const CatSessionIncident = named(
    "Incident of a session",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatSessionIncident",
      {
        ...incident,
        at: g.instant,
        kind: g.closedId(CatIncidentKind),
        operation: g.closedId(CatOperation),
      },
      incidentKey,
    ) */),
  );
  const CatSessionIncidentStatus = named(
    "Incident of a session",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatSessionIncidentStatus",
      { ...incident, codeMajor: g.closedId(CodeMajor), severity: g.closedId(Severity) },
      incidentKey,
    ) */),
  );
  const CatSessionIncidentMinor = named(
    "Incident of a session",
    g.relation(
      "CatSessionIncidentMinor",
      { ...incident, field: anyText, m: g.natural, value: CodeMinor.one },
      (r) => [r.m],
    ),
  );
  const CatSessionIncidentDescription = named(
    "Incident of a session",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation("CatSessionIncidentDescription", { ...incident, text: anyText }, incidentKey) */),
  );
  const CatSessionIncidentInvalid = named(
    "Incident of a session",
    __v1_relation_key__awaits_key_handles(/* v1: g.relation(
      "CatSessionIncidentInvalid",
      { ...incident, rule: g.closedId(CatInvalidRule) },
      incidentKey,
    ) */),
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
      g.select(CatSessionIncident, (p) => g.eq(p.kind, kind)), (x) => [x.child, x.stage, x.section, x.i]);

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
      g.inclusion(
        "CatSessionPnp_child_stage_section_in_CatSessionRequest_child_stage_section", g.hidden, g.on(CatSessionPnp, (x) => [x.child, x.stage, x.section]),
        g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Candidate data of its request",
      g.inclusion(
        "CatPriorData_child_stage_section_in_CatSessionRequest_child_stage_section", g.hidden, g.on(CatPriorData, (x) => [x.child, x.stage, x.section]),
        g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Prior data in turn",
      g.tupleConstraint("Prior_data_from_one", g.hidden, CatPriorData, (p) => g.ge(p.k, 1n)),
    ),
    named(
      "Prior data in turn",
      g.inclusion(
        "CatPriorData_where_child_stage_section_pred_k_in_CatPriorData_child_stage_section_k", g.hidden, g.on(
          g.select(CatPriorData, (p) => g.gt(p.k, 1n)), (x) => [x.child, x.stage, x.section, g.pred(x.k)]),
        g.on(CatPriorData, (x) => [x.child, x.stage, x.section, x.k]),
      ),
    ),
    named(
      "Session answers its request",
      g.inclusion(
        "CatSession_child_stage_section_in_CatSessionRequest_child_stage_section", g.hidden, g.on(CatSession, (x) => [x.child, x.stage, x.section]),
        g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named("Session LUID unique", g.key("CatSession_engine_identifier_key", g.hidden, g.on(CatSession, (x) => [x.engine, x.identifier]))),
    named(
      "First stage at creation",
      g.inclusion(
        "CatStage_where_child_stage_section_in_CatSession_child_stage_section", g.hidden, g.on(
          g.select(CatStage, (p) => g.eq(p.s, 0n)), (x) => [x.child, x.stage, x.section]),
        g.on(CatSession, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "First stage at creation",
      g.inclusion(
        "CatSession_child_stage_section_in_CatStage_where_child_stage_section", g.hidden, g.on(CatSession, (x) => [x.child, x.stage, x.section]),
        g.on(
          g.select(CatStage, (p) => g.eq(p.s, 0n)), (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Stage of an answer",
      g.inclusion(
        "CatStage_where_child_stage_section_s_in_CatSubmissionAnswer_child_stage_section_s", g.hidden, g.on(
          g.select(CatStage, (p) => g.ge(p.s, 1n)), (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      g.inclusion(
        "CatStageItem_child_stage_section_s_in_CatStage_child_stage_section_s", g.hidden, g.on(CatStageItem, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      g.inclusion(
        "CatStageLength_child_stage_section_s_in_CatStage_child_stage_section_s", g.hidden, g.on(CatStageLength, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      g.inclusion(
        "CatSessionState_child_stage_section_s_in_CatStage_child_stage_section_s", g.hidden, g.on(CatSessionState, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage holds items",
      g.tupleConstraint("Stage_item_from_one", g.hidden, CatStageItem, (p) => g.ge(p.i, 1n)),
    ),
    named(
      "Stage holds items",
      g.inclusion(
        "CatStageItem_where_child_stage_section_s_pred_i_in_CatStageItem_child_stage_section_s_i", g.hidden, g.on(
          g.select(CatStageItem, (p) => g.gt(p.i, 1n)), (x) => [x.child, x.stage, x.section, x.s, g.pred(x.i)]),
        g.on(CatStageItem, (x) => [x.child, x.stage, x.section, x.s, x.i]),
      ),
    ),
    named(
      "Stage holds items",
      g.inclusion(
        "CatStage_child_stage_section_s_in_CatStageItem_where_child_stage_section_s", g.hidden, g.on(CatStage, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(
          g.select(CatStageItem, (p) => g.eq(p.i, 1n)), (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Stage length bound",
      g.inclusion(
        "CatStageLength_where_child_stage_section_s_length_in_CatStageItem_child_stage_section_s_i", g.hidden, g.on(
          g.select(CatStageLength, (p) => g.ge(p.length, 1n)), (x) => [x.child, x.stage, x.section, x.s, x.length]),
        g.on(CatStageItem, (x) => [x.child, x.stage, x.section, x.s, x.i]),
      ),
    ),
    named(
      "Submissions in turn",
      g.tupleConstraint("Submission_from_one", g.hidden, CatSubmission, (p) => g.ge(p.s, 1n)),
    ),
    named(
      "Submissions in turn",
      g.inclusion(
        "CatSubmission_where_child_stage_section_in_CatSession_child_stage_section", g.hidden, g.on(
          g.select(CatSubmission, (p) => g.eq(p.s, 1n)), (x) => [x.child, x.stage, x.section]),
        g.on(CatSession, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Submissions in turn",
      g.inclusion(
        "CatSubmission_where_child_stage_section_pred_s_in_CatSubmissionAnswer_child_stage_section_s", g.hidden, g.on(
          g.select(CatSubmission, (p) => g.gt(p.s, 1n)), (x) => [x.child, x.stage, x.section, g.pred(x.s)]),
        g.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Submissions in turn",
      g.inclusion(
        "CatSubmissionClosing_child_stage_section_s_in_CatSubmission_child_stage_section_s", g.hidden, g.on(CatSubmissionClosing, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Submission answers its claim",
      g.inclusion(
        "CatSubmissionAnswer_child_stage_section_s_in_CatSubmission_child_stage_section_s", g.hidden, g.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Reported attempt processed",
      g.inclusion(
        "CatSubmissionAttempt_child_stage_section_s_in_CatSubmission_child_stage_section_s", g.hidden, g.on(CatSubmissionAttempt, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcome_child_stage_section_s_in_CatSubmissionAnswer_child_stage_section_s", g.hidden, g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.tupleConstraint("Outcome_from_one", g.hidden, CatOutcome, (p) => g.ge(p.o, 1n)),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcome_where_child_stage_section_s_pred_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(
          g.select(CatOutcome, (p) => g.gt(p.o, 1n)), (x) => [x.child, x.stage, x.section, x.s, g.pred(x.o)]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeItem_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeItem, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeBaseType_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeView_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeView, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeInterpretation_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeInterpretation, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeLongInterpretation_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeLongInterpretation, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeNormalMaximum_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeNormalMaximum, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeNormalMinimum_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeNormalMinimum, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeMasteryValue_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeMasteryValue, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatOutcomeValue_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatEngineContext_child_stage_section_s_in_CatSubmissionAnswer_child_stage_section_s", g.hidden, g.on(CatEngineContext, (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Outcome of an answer",
      g.tupleConstraint("Context_from_one", g.hidden, CatEngineContext, (p) => g.ge(p.j, 1n)),
    ),
    named(
      "Outcome of an answer",
      g.inclusion(
        "CatEngineContext_where_child_stage_section_s_pred_j_in_CatEngineContext_child_stage_section_s_j", g.hidden, g.on(
          g.select(CatEngineContext, (p) => g.gt(p.j, 1n)), (x) => [x.child, x.stage, x.section, x.s, g.pred(x.j)]),
        g.on(CatEngineContext, (x) => [x.child, x.stage, x.section, x.s, x.j]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatOutcomeValue_child_stage_section_s_o_pred_v_in_CatOutcomeValue_child_stage_section_s_o_v", g.hidden, g.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o, g.pred(x.v)]),
        g.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o, x.v]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatOutcomeValue_where_child_stage_section_s_o_in_CatOutcome_where_child_stage_section_s_o", g.hidden, g.on(
          g.select(CatOutcomeValue, (p) => g.ge(p.v, 1n)), (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(
          g.select(CatOutcome, (p) => g.isIn(p.cardinality, "multiple", "ordered", "record")), (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatOutcomeValueField_child_stage_section_s_o_v_in_CatOutcomeValue_child_stage_section_s_o_v", g.hidden, g.on(CatOutcomeValueField, (x) => [x.child, x.stage, x.section, x.s, x.o, x.v]),
        g.on(CatOutcomeValue, (x) => [x.child, x.stage, x.section, x.s, x.o, x.v]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatOutcomeValueField_child_stage_section_s_o_in_CatOutcome_where_child_stage_section_s_o", g.hidden, g.on(CatOutcomeValueField, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(
          g.select(CatOutcome, (p) => g.eq(p.cardinality, "record")), (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatOutcomeBaseType_child_stage_section_s_o_in_CatOutcome_where_child_stage_section_s_o", g.hidden, g.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(
          g.select(CatOutcome, (p) => g.isIn(p.cardinality, "single", "multiple", "ordered")), (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatOutcome_where_child_stage_section_s_o_in_CatOutcomeBaseType_child_stage_section_s_o", g.hidden, g.on(
          g.select(CatOutcome, (p) => g.isIn(p.cardinality, "single", "multiple", "ordered")), (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Feeds its scope",
      g.inclusion(
        "CatOutcomeFeeds_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeFeeds, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    named(
      "Feeds its scope",
      g.inclusion(
        "CatOutcomeIgnored_child_stage_section_s_o_in_CatOutcome_child_stage_section_s_o", g.hidden, g.on(CatOutcomeIgnored, (x) => [x.child, x.stage, x.section, x.s, x.o]),
        g.on(CatOutcome, (x) => [x.child, x.stage, x.section, x.s, x.o]),
      ),
    ),
    __v1_g_mutable__awaits_mutable_relation_under_its_lockGroup(/* v1: g.mutable(CatTestOutcomeLatest) */),
    __v1_g_mutable__awaits_mutable_relation_under_its_lockGroup(/* v1: g.mutable(CatItemOutcomeLatest) */),
    named(
      "Session ended once",
      g.inclusion(
        "CatSessionEnd_where_child_stage_section_in_CatSessionRequest_child_stage_section", g.hidden, g.on(
          g.select(CatSessionEnd, (p) => g.ne(p.by, "unavailable")), (x) => [x.child, x.stage, x.section]),
        g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Session ended once",
      g.inclusion(
        "CatSessionEnd_where_child_stage_section_s_in_CatSubmission_child_stage_section_s", g.hidden, g.on(
          g.select(CatSessionEnd, (p) => g.ge(p.s, 1n)), (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "End by engine at an answer",
      g.inclusion(
        "CatSessionEnd_where_child_stage_section_s_in_CatSubmissionAnswer_child_stage_section_s", g.hidden, g.on(
          g.select(CatSessionEnd, (p) => g.eq(p.by, "engine")), (x) => [x.child, x.stage, x.section, x.s]),
        g.on(CatSubmissionAnswer, (x) => [x.child, x.stage, x.section, x.s]),
      ),
    ),
    named(
      "Abort only what qti-pie ended",
      g.inclusion(
        "CatSessionAbort_child_stage_section_in_CatSession_child_stage_section", g.hidden, g.on(CatSessionAbort, (x) => [x.child, x.stage, x.section]),
        g.on(CatSession, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Abort only what qti-pie ended",
      g.inclusion(
        "CatSessionAbort_child_stage_section_in_CatSessionEnd_where_child_stage_section", g.hidden, g.on(CatSessionAbort, (x) => [x.child, x.stage, x.section]),
        g.on(
          g.select(CatSessionEnd, (p) => g.isIn(p.by, "platform", "abandoned", "withdrawn")), (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSessionRequest_child_stage_section_at_in_CatSessionCall_child_stage_section_at", g.hidden, g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section, x.at]),
        g.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSubmission_child_stage_section_at_in_CatSessionCall_child_stage_section_at", g.hidden, g.on(CatSubmission, (x) => [x.child, x.stage, x.section, x.at]),
        g.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.at]),
      ),
    ),
    named(
      "Nothing after a registration's end",
      g.inclusion(
        "CatSessionEnd_where_child_stage_section_at_in_CatSessionCall_child_stage_section_at", g.hidden, g.on(
          g.select(CatSessionEnd, (p) => g.isIn(p.by, "platform", "abandoned", "withdrawn")), (x) => [x.child, x.stage, x.section, x.at]),
        g.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.at]),
      ),
    ),
    named(
      "Session on a usable registration",
      g.inclusion(
        "CatSessionCall_child_stage_section_n_in_CatSessionRequest_child_stage_section_n", g.hidden, g.on(CatSessionCall, (x) => [x.child, x.stage, x.section, x.n]),
        g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section, x.n]),
      ),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncident_child_stage_section_in_CatSessionRequest_child_stage_section", g.hidden, g.on(CatSessionIncident, (x) => [x.child, x.stage, x.section]),
        g.on(CatSessionRequest, (x) => [x.child, x.stage, x.section]),
      ),
    ),
    named(
      "Incident of a session",
      g.tupleConstraint("Incident_of_a_session_operation", g.hidden, CatSessionIncident, (p) =>
        __v1_g_Logic_in__awaits_port(/* v1: g.Logic.in(p.operation, [...catSessionOperationTerms]) */),
      ),
    ),
    named(
      "Incident of a session",
      g.tupleConstraint("Incident_from_one", g.hidden, CatSessionIncident, (p) => g.ge(p.i, 1n)),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncident_where_child_stage_section_pred_i_in_CatSessionIncident_child_stage_section_i", g.hidden, g.on(
          g.select(CatSessionIncident, (p) => g.gt(p.i, 1n)), (x) => [x.child, x.stage, x.section, g.pred(x.i)]),
        g.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncidentStatus_child_stage_section_i_in_CatSessionIncident_child_stage_section_i", g.hidden, g.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncidentMinor_child_stage_section_i_in_CatSessionIncident_child_stage_section_i", g.hidden, g.on(CatSessionIncidentMinor, (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncidentDescription_child_stage_section_i_in_CatSessionIncident_child_stage_section_i", g.hidden, g.on(CatSessionIncidentDescription, (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncidentInvalid_child_stage_section_i_in_CatSessionIncident_child_stage_section_i", g.hidden, g.on(CatSessionIncidentInvalid, (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncident, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Incident of a session",
      g.tupleConstraint("Minor_from_one", g.hidden, CatSessionIncidentMinor, (p) => g.ge(p.m, 1n)),
    ),
    named(
      "Incident of a session",
      g.inclusion(
        "CatSessionIncidentMinor_where_child_stage_section_i_pred_m_in_CatSessionIncidentMinor_child_stage_section_i_m", g.hidden, g.on(
          g.select(CatSessionIncidentMinor, (p) => g.gt(p.m, 1n)), (x) => [x.child, x.stage, x.section, x.i, g.pred(x.m)]),
        g.on(CatSessionIncidentMinor, (x) => [x.child, x.stage, x.section, x.i, x.m]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSessionIncidentMinor_child_stage_section_i_in_CatSessionIncidentStatus_child_stage_section_i", g.hidden, g.on(CatSessionIncidentMinor, (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSessionIncidentDescription_child_stage_section_i_in_CatSessionIncidentStatus_child_stage_section_i", g.hidden, g.on(CatSessionIncidentDescription, (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSessionIncidentInvalid_where_child_stage_section_i_in_CatSessionIncidentStatus_child_stage_section_i", g.hidden, g.on(
          g.select(CatSessionIncidentInvalid, (p) => g.ne(p.rule, "statusTerm")), (x) => [x.child, x.stage, x.section, x.i]),
        g.on(CatSessionIncidentStatus, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "warning_in_CatSessionIncidentStatus_where_child_stage_section_i", g.hidden, incidentOf("warning"),
        g.on(
          g.select(CatSessionIncidentStatus, (p) =>
            g.and(g.eq(p.codeMajor, "success"), g.eq(p.severity, "warning")),
          ), (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "failure_in_CatSessionIncidentStatus_where_child_stage_section_i", g.hidden, incidentOf("failure"),
        g.on(
          g.select(CatSessionIncidentStatus, (p) =>
            g.and(
              g.isIn(p.codeMajor, "failure", "unsupported"),
              g.isIn(p.severity, "status", "error"),
            ),
          ), (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "invalid_in_CatSessionIncidentInvalid_child_stage_section_i", g.hidden, incidentOf("invalid"),
        g.on(CatSessionIncidentInvalid, (x) => [x.child, x.stage, x.section, x.i]),
      ),
    ),
    named(
      "Status of its kind",
      g.inclusion(
        "CatSessionIncidentInvalid_child_stage_section_i_in_invalid", g.hidden, g.on(CatSessionIncidentInvalid, (x) => [x.child, x.stage, x.section, x.i]),
        incidentOf("invalid"),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.inclusion(
        "CatSessionRequest_child_stage_at_in_TestMoment_child_stage_at", g.hidden, g.on(CatSessionRequest, (x) => [x.child, x.stage, x.at]),
        g.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.inclusion(
        "CatSubmission_child_stage_at_in_TestMoment_child_stage_at", g.hidden, g.on(CatSubmission, (x) => [x.child, x.stage, x.at]),
        g.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.inclusion(
        "CatSessionEnd_child_stage_at_in_TestMoment_child_stage_at", g.hidden, g.on(CatSessionEnd, (x) => [x.child, x.stage, x.at]),
        g.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.inclusion(
        "CatSessionIncident_child_stage_at_in_TestMoment_child_stage_at", g.hidden, g.on(CatSessionIncident, (x) => [x.child, x.stage, x.at]),
        g.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Every moment the sitting's",
      g.inclusion(
        "CatSessionCall_child_stage_at_in_TestMoment_child_stage_at", g.hidden, g.on(CatSessionCall, (x) => [x.child, x.stage, x.at]),
        g.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
  ];

  return { laws, tables } as const;
};
