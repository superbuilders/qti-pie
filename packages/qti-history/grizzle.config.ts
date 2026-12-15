import type * as gConfig from "@bjornpagen/grizzle";

/**
 * The grizzle configuration of Timeback's level: its installation, `Timeback` over pantry's `Qti`,
 * with its five logins (`reader_app`, `scan_app`, `writer_app`, `metadata_app` and `loader_app`,
 * `#qti-history/logins.schema.ts`). `modules` is every schema module the level's own modules
 * import, its own and those of the packages under it (qti's content level, the ledger's rubric
 * versions and what they stand on, processing's operator and rubric scalars), each by its package's
 * export, since grizzle runs only the modules listed and refuses an import of an unlisted one
 * (GZ0010).
 */
export default {
  /**
   * PlanetScale installs it, through its managed administrator.
   */
  installer: "managedAdministrator",
  modules: [
    "src/bounds.schema.ts",
    "src/laws.schema.ts",
    "src/logins.schema.ts",
    "src/reads-facets.schema.ts",
    "src/reads-filters.schema.ts",
    "src/reads-keys.schema.ts",
    "src/reads-lists.schema.ts",
    "src/reads.schema.ts",
    "src/relations.schema.ts",
    "src/schema.schema.ts",
    "src/source-bound.schema.ts",
    "src/writes-facts.schema.ts",
    "src/writes-feedback.schema.ts",
    "src/writes-put.schema.ts",
    "src/writes.schema.ts",
    "@qti-pie/ledger/cat-sessions.schema.ts",
    "@qti-pie/ledger/cat/registrations.schema.ts",
    "@qti-pie/ledger/cat/rosters.schema.ts",
    "@qti-pie/ledger/cat/seam.schema.ts",
    "@qti-pie/ledger/credit.schema.ts",
    "@qti-pie/ledger/evaluations.schema.ts",
    "@qti-pie/ledger/keys.schema.ts",
    "@qti-pie/ledger/laws.schema.ts",
    "@qti-pie/ledger/ledger.schema.ts",
    "@qti-pie/ledger/member-controls.schema.ts",
    "@qti-pie/ledger/registry/contract.schema.ts",
    "@qti-pie/ledger/registry/levels.schema.ts",
    "@qti-pie/ledger/rubrics.schema.ts",
    "@qti-pie/ledger/scalars.schema.ts",
    "@qti-pie/ledger/sittings.schema.ts",
    "@qti-pie/processing/operator.schema.ts",
    "@qti-pie/processing/rubric.schema.ts",
    "@qti-pie/qti/level.schema.ts",
    "@qti-pie/qti/qti/declarations.schema.ts",
    "@qti-pie/qti/qti/interactions.schema.ts",
    "@qti-pie/qti/qti/law-entries.schema.ts",
    "@qti-pie/qti/qti/limits.schema.ts",
    "@qti-pie/qti/qti/logins.schema.ts",
    "@qti-pie/qti/qti/operators.schema.ts",
    "@qti-pie/qti/qti/package.schema.ts",
    "@qti-pie/qti/qti/references.schema.ts",
    "@qti-pie/qti/qti/rosters.schema.ts",
    "@qti-pie/qti/qti/rubrics.schema.ts",
    "@qti-pie/qti/qti/schema.schema.ts",
    "@qti-pie/qti/qti/stored.schema.ts",
    "@qti-pie/qti/qti/tests.schema.ts",
    "@qti-pie/qti/qti/traits.schema.ts",
  ],
  /**
   * No pg_plan_advice: the QTI service's installation runs on PlanetScale, which offers no such
   * library (grizzle's ruling, 2026-12-11).
   */
  planAdvice: "off",
  /**
   * No installation declares a retirement of its committed generation: every advance serves beside
   * it.
   */
  retirements: [],
} satisfies gConfig.Config;
