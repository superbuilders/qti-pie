import type { CatOperationTerm } from "#ledger/cat/seam.ts";


/**
 * The six operations between qti-pie and an engine (IM §5.2, §5.3), in the IM's order: the
 * `CatOperation` roster's terms (`#ledger/cat/rosters.ts`).
 */
export const catOperationTerms = [
  "createSection",
  "getSection",
  "endSection",
  "createSession",
  "submitResults",
  "endSession",
] as const;

/**
 * The rules an engine's answer may break, in the order qti-pie checks them, the first broken being
 * the one an incident records (docs/cat/engine-seam.md, "Validation"): the `CatInvalidRule`
 * roster's terms, each checked by `#ledger/cat/validate.ts`.
 */
export const catInvalidRuleTerms = [
  "statusTerm",
  "statusPair",
  "outMissing",
  "luidForm",
  "luidReused",
  "itemSetForm",
  "sectionForm",
  "stageMissing",
  "stageItemForm",
  "stageOutsidePool",
  "stageLength",
  "stageNothingNew",
  "stateForm",
  "stateAtEnd",
  "resultForm",
  "resultItemOutsidePool",
  "resultItemNotStaged",
  "resultDatestampTie",
  "resultNameTwice",
  "valueForm",
] as const;

/**
 * `imsx_CodeMajorEnum` (IM §7.3.8), the `CodeMajor` roster's terms (`#ledger/cat/rosters.ts`).
 */
export const codeMajorTerms = ["success", "processing", "failure", "unsupported"] as const;

/**
 * `imsx_SeverityEnum` (IM §7.3.10), the `Severity` roster's terms.
 */
export const severityTerms = ["status", "warning", "error"] as const;

/**
 * `imsx_CodeMinorValueEnum` (IM §7.3.9), the `CodeMinor` roster's terms.
 */
export const codeMinorTerms = [
  "fullsuccess",
  "forbidden",
  "internal_server_error",
  "invaliddata",
  "server_busy",
  "unauthorisedrequest",
  "unknownobject",
] as const;

/**
 * The operations that name a section and no session (IM §5.2), the operations of a registration's
 * incidents.
 */
export const catSectionOperationTerms = [
  "createSection",
  "getSection",
  "endSection",
] as const satisfies ReadonlyArray<CatOperationTerm>;

/**
 * A section operation's term.
 */

/**
 * The operations of a candidate session (IM §5.3), the operations of a session's incidents.
 */
export const catSessionOperationTerms = [
  "createSession",
  "submitResults",
  "endSession",
] as const satisfies ReadonlyArray<CatOperationTerm>;
