import * as g from "@bjornpagen/grizzle/schema"
import { declarationLaws } from "#qti/qti/declarations.schema.ts"
import { interactionLaws } from "#qti/qti/interactions.schema.ts"
import { operatorLaws } from "#qti/qti/operators.schema.ts"
import { referenceLaws } from "#qti/qti/references.schema.ts"
import { rubricLaws } from "#qti/qti/rubrics.schema.ts"

/**
 * The relations of `Qti`: its rosters and closed relations, then each module's stored relations,
 * each under its own name.
 */
export const qtiRelations = [
  ...qtiRosters,
  ...packageRelations,
  ...declarationRelations,
  ...interactionRelations,
  ...operatorRelations,
  ...rubricRelations,
  ...referenceRelations,
  ...testRelations,
] as const;

/**
 * Every module's laws by the law table's name each is stated under (`#qti/vocab/laws.ts`), the
 * package module's sealed Package unit among them: the one table the schema states
 * ({@link storedLaws}). Admission judges a package's own facts by the laws grizzle compiles from
 * the schema (`lawsOf(QtiStored)`, `#qti/import/fact-laws.ts`), these and every relation's
 * primary key, so admission refuses what the database refuses, under the same names.
 */
export const storedLawsByName = {
  ...packageLawsByName,
  "Declaration facts": declarationLaws,
  "Interaction facts": interactionLaws,
  "Operator facts": operatorLaws,
  "Reference facts": referenceLaws,
  "Rubric facts": rubricLaws,
  ...testLawsByName,
} as const;

/**
 * Every law of {@link storedLawsByName}, in one list.
 */
export const storedLaws = Object.values(storedLawsByName).flat();

/**
 * The QTI 3.0.1 schema: every relation of {@link qtiRelations} and every law of
 * {@link storedLaws}, which every package's rows sit under. Its name, `Qti`, names the
 * installation: its PostgreSQL schema and its migrations folder, `migrations/qti/`.
 */
export const QtiStored = g.schema("metis_content", qtiRelations, storedLaws);
