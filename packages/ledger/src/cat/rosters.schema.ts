import * as gSchema from "@bjornpagen/grizzle/schema";
import { catInvalidRuleTerms, catOperationTerms, codeMajorTerms, codeMinorTerms, severityTerms } from "#ledger/cat/seam.schema.ts"

/**
 * The six operations between qti-pie and an engine (IM §5.2, §5.3), in the IM's order.
 */
export const CatOperation = gSchema.enumeration("CatOperation", catOperationTerms);

/**
 * What an incident records (reading `cat-status`): `warning`, a success with severity
 * `warning`; `failure`, the engine's `failure` or `unsupported` status; `invalid`, an answer that
 * breaks CAT (docs/cat/engine-seam.md, "Validation"). The engine answers in process, so every call
 * has an answer: there is no transport incident.
 */
export const catIncidentKindTerms = ["warning", "failure", "invalid"] as const;

/**
 * The incident kinds, a roster.
 */
export const CatIncidentKind = gSchema.enumeration("CatIncidentKind", catIncidentKindTerms);

/**
 * `imsx_CodeMajorEnum` (IM §7.3.8).
 */
export const CodeMajor = gSchema.enumeration("CodeMajor", codeMajorTerms);

/**
 * `imsx_SeverityEnum` (IM §7.3.10).
 */
export const Severity = gSchema.enumeration("Severity", severityTerms);

/**
 * `imsx_CodeMinorValueEnum` (IM §7.3.9), the attribute's seven terms (reading `cat-status`).
 */
export const CodeMinor = gSchema.enumeration("CodeMinor", codeMinorTerms);

/**
 * The rules an engine's answer may break, in the order qti-pie checks them, the first broken being
 * the one an incident records (docs/cat/engine-seam.md, "Validation"; `#ledger/cat/validate.ts`).
 */
export const CatInvalidRule = gSchema.enumeration("CatInvalidRule", catInvalidRuleTerms);

/**
 * How a registration ended: `retired`, the application's `endSection` succeeded; `unknown`, the
 * engine answered `unknownobject` (reading `cat-unknownobject`); `failed`, `createSection` left
 * no usable section, a failure or an invalid answer (reading `cat-engine-failure`).
 */
export const catSectionEndByTerms = ["retired", "unknown", "failed"] as const;

/**
 * How a registration ended, a roster.
 */
export const CatSectionEndBy = gSchema.enumeration("CatSectionEndBy", catSectionEndByTerms);

/**
 * How a candidate session ended (docs/cat/resources.md, "ledger: rosters"): `engine`, a
 * `submitResults` answer staged nothing (reading `cat-session-end`); `platform`, its part ended by
 * the candidate or by time (reading `cat-part-end`); `abandoned`, the failure policy (reading
 * `cat-engine-failure`); `lost`, `unknownobject` to its `submitResults`; `section`, its
 * registration ended while it lived (IM §5.2.3); `unavailable`, no usable registration when the
 * candidate reached the section; `withdrawn`, an administration ended its part, and nothing more
 * was reported (reading `cat-part-end`, as amended 2026-12-09). A handle is appended, never
 * inserted: an ordered roster's codes are its order.
 */
export const catSessionEndByTerms = [
  "engine",
  "platform",
  "abandoned",
  "lost",
  "section",
  "unavailable",
  "withdrawn",
] as const;

/**
 * How a candidate session ended, a roster.
 */
export const CatSessionEndBy = gSchema.enumeration("CatSessionEndBy", catSessionEndByTerms);

/**
 * Why a kept engine outcome sets nothing (reading `cat-engine-outcomes`, reading
 * `cat-outcome-merge`).
 */
export const catOutcomeIgnoreCauseTerms = [
  "notMember",
  "collision",
  "typeMismatch",
  "otherEngine",
] as const;

/**
 * Why a kept engine outcome sets nothing, a roster.
 */
export const CatOutcomeIgnoreCause = gSchema.enumeration(
  "CatOutcomeIgnoreCause",
  catOutcomeIgnoreCauseTerms,
);

/**
 * Every CAT roster, as the ledger's level lists them.
 */
export const catRosters = [
  CatOperation,
  CatIncidentKind,
  CodeMajor,
  Severity,
  CodeMinor,
  CatInvalidRule,
  CatSectionEndBy,
  CatSessionEndBy,
  CatOutcomeIgnoreCause,
] as const;

/**
 * A `CatIncidentKind` term.
 */
export type CatIncidentKindTerm = (typeof catIncidentKindTerms)[number];
