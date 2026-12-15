/**
 * Which refusals of a graded write say its grade read a state that has since moved (the grading
 * shell's stale arm, `#ledger/grading/shell.ts`), by the refusing constraint's id alone: grizzle
 * Next names one refusing constraint per refusal, `constraint <schema>.<name>` for a declared
 * constraint and `key <schema>.<Relation>` for a primary key (docs/generated-module.md, "Refusal"
 * data), and production code reads no schema module, so the names live here as data. The schema is
 * the installation's root's (`metis_ledger`, `qti_ledger`, ...), never fixed here: only the name
 * after it is read.
 *
 * V1 named a stale refusal by its law's English name; Next's constraints carry their own names
 * (each declared beside the v1 name it states, `named(...)` in the schema modules), listed below by
 * the v1 law each one states.
 *
 * @module
 */

/**
 * The constraints whose refusal says the grade's read is stale, each by the v1 law it states:
 *
 * - "Graded its latest save" (L1), graded-laws.schema.ts: `Graded_latest_save`.
 * - "Graded on its predecessor" (L4), graded-laws.schema.ts: `Graded_on_predecessor`.
 * - "Saved on its session's latest attempt", graded-laws.schema.ts: `Saved_on_latest_attempt`.
 * - "Nothing after a registration's end": a registration's writes while it lives,
 *   cat/registrations.schema.ts: the four `Cat*` and `endingWrites` constraints of `livingWrites`
 *   and `endingWrites`.
 * - "Nothing after a registration's end": an engine's calls of a session, cat-sessions.schema.ts
 *   (metis's port): the three `*_in_CatSessionCall` constraints.
 * - A claimed relation's declared keys: a CAT session's engine identifier, a member's place, its
 *   prior and its rank: the four `*_key` constraints.
 */
export const staleConstraints = [
  "Graded_latest_save",
  "Graded_on_predecessor",
  "Saved_on_latest_attempt",
  "CatSectionMoment_where_in_livingWrites",
  "CatSectionRead_testPackage_path_section_n_at_in_livingWrites",
  "CatSectionEnd_testPackage_path_section_n_at_in_endingWrites",
  "endingWrites_testPackage_path_section_n_in_CatSectionEnd",
  "CatSessionRequest_child_stage_section_at_in_CatSessionCall",
  "CatSubmission_child_stage_section_at_in_CatSessionCall",
  "CatSessionEnd_where_child_stage_section_at_in_CatSessionCall",
  "CatSession_engine_identifier_key",
  "MemberPlace_child_stage_place_key",
  "MemberPlace_child_stage_prior_key",
  "ShuffleRank_child_stage_rank_key",
] as const;

/**
 * The relations whose rows a graded write claims at keys its read found free, so a refusal at one
 * of their primary keys says the read is stale: a CAT 1.0 step's claims of its sessions (v1
 * `catClaims`), its sitting's places and ranks (v1 `sittingClaims`), and an engine's call of a
 * session ("Nothing after a registration's end").
 */
export const claimedRelations = [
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
  "CatSessionCall",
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
  "MemberPlace",
  "ShuffleRank",
] as const;

/**
 * A refusing constraint whose refusal says the read is stale.
 */
export type StaleConstraint = (typeof staleConstraints)[number];

/**
 * A claimed relation.
 */
export type ClaimedRelation = (typeof claimedRelations)[number];

const constraints: ReadonlySet<string> = new Set(staleConstraints);
const relations: ReadonlySet<string> = new Set(claimedRelations);

/**
 * The name after a qualified id's schema: `metis_ledger.MemberPlace` → `MemberPlace`. A schema name
 * is an installation's layer name, `${root}_${suffix}`, which holds no dot.
 *
 * @param qualified - `<schema>.<name>`.
 * @returns `<name>`.
 */
const nameOf = (qualified: string): string => qualified.slice(qualified.indexOf(".") + 1);

/**
 * Whether a refusing constraint's id says a graded write's read is stale: a stale constraint's, or
 * a claimed relation's primary key's.
 *
 * @param id - The refusal's constraint id, `constraint <schema>.<name>` or `key
 *   <schema>.<Relation>`.
 * @returns Whether it is stale.
 */
export const isStaleConstraint = (id: string): boolean => {
  if (id.startsWith("constraint ")) {
    return constraints.has(nameOf(id.slice("constraint ".length)));
  }
  if (id.startsWith("key ")) {
    return relations.has(nameOf(id.slice("key ".length)));
  }

  return false;
};
