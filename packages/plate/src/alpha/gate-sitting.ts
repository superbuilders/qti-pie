/**
 * Alpha's rules for a mastery gate's sitting, the one home of each (BACK-BUTTON's contract,
 * amendment of 2026-12-01 03:1xZ, the owner's binding rulings): the facts a test record once
 * carried as custom keys live on the sitting.
 *
 * - **No scratchpad** (`gate-sitting-pnp`): every gate sitting carries a QTI Access for All PNP whose
 *   `prohibit-set` holds `note-taking-on-screen` (QTI Implementation Guide §5.2.10 On-screen Tools,
 *   §5.3.3 Prohibit-set). The PNP is read only by plate's one reader (`#plate/pnp/read.ts`'s
 *   `readPnp`, into `PnpSupports`); the check ETL reads it at its boundary and hands this law what
 *   it read. A sitting that stores no PNP (`pnp-absent`) and one whose stored PNP the reader cannot
 *   read (`pnp-unreadable`) are two causes, two codes: the first is a writer that never wrote one,
 *   the second a document written wrong.
 * - **Same-day resume** (`gate-sitting-resume`): every gate sitting's administration rule is exactly
 *   `"same-day"`, as stored: an attempt reopened on a later local day is closed. QTI has no
 *   calendar-window idiom, so the rule is the sitting's, never the test's.
 *
 * **Which sittings are gate sittings.** A declared fact the host supplies: AlphaTest's
 * `gate_tests` relation (the gate tests by their inventory id), never an identifier's pattern.
 *
 * **Why a leaf.** It imports types only (plate's PNP supports and the record keys' stored value),
 * so a host outside qti-pie imports it from its path with none of plate's dependencies installed.
 *
 * @module
 */
import type { StoredValue } from "#plate/alpha/record-keys.ts";
import type { PnpSupports } from "#plate/supports.ts";

/**
 * The PNP feature a gate sitting's `prohibit-set` must hold.
 */
export const gateProhibitedFeature = "note-taking-on-screen";

/**
 * The administration rule every gate sitting stores, as stored.
 */
export const gateResumeRule = "same-day";

/**
 * A sitting's PNP as the ETL's boundary read it: none stored, stored but unreadable by plate's
 * reader (with the reader's reason), or read.
 */
export type PnpRead =
  | { readonly kind: "absent" }
  | { readonly kind: "read"; readonly supports: PnpSupports }
  | { readonly kind: "unreadable"; readonly why: string };

/**
 * A gate sitting as the check ETL loads it: its PNP as read and its administration rule as stored.
 */
export interface GateSitting {
  readonly pnp: PnpRead;
  readonly resumeRule: StoredValue;
}

/**
 * Every code of the PNP rule.
 */
export const gateSittingPnpCodes = [
  "pnp-absent",
  "pnp-unreadable",
  "note-taking-not-prohibited",
] as const;

/**
 * Every code of the resume rule.
 */
export const gateSittingResumeCodes = ["resume-not-same-day"] as const;

/**
 * A gate sitting's rule refused.
 */
export type GateSittingRefusal =
  | {
      readonly code: "note-taking-not-prohibited" | "pnp-absent";
      readonly rule: "gate-sitting-pnp";
    }
  | { readonly code: "pnp-unreadable"; readonly rule: "gate-sitting-pnp"; readonly why: string }
  | {
      readonly code: "resume-not-same-day";
      readonly rule: "gate-sitting-resume";
      readonly stored: StoredValue;
    };

/**
 * A gate sitting's PNP held to prohibiting note-taking on screen.
 */
export const gateSittingPnpRefusalsOf = (pnp: PnpRead): readonly GateSittingRefusal[] => {
  switch (pnp.kind) {
    case "absent": {
      return [{ code: "pnp-absent", rule: "gate-sitting-pnp" }];
    }
    case "unreadable": {
      return [{ code: "pnp-unreadable", rule: "gate-sitting-pnp", why: pnp.why }];
    }
    case "read": {
      return pnp.supports.prohibited.has(gateProhibitedFeature)
        ? []
        : [{ code: "note-taking-not-prohibited", rule: "gate-sitting-pnp" }];
    }
  }
};

/**
 * A gate sitting's administration rule held to exactly `"same-day"`, as stored.
 */
export const gateSittingResumeRefusalsOf = (
  resumeRule: StoredValue,
): readonly GateSittingRefusal[] =>
  resumeRule.kind === "text" && resumeRule.text === gateResumeRule
    ? []
    : [{ code: "resume-not-same-day", rule: "gate-sitting-resume", stored: resumeRule }];
