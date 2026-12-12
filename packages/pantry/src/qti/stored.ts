/**
 * The stored level of `Qti`, design T (design.md §(a)): every roster and closed relation
 * (`#pantry/qti/rosters.ts`), a package's stored texts, documents and media
 * (`#pantry/qti/package.ts`), and the facts other parts of the system read, each keyed by its
 * document and its element's position, with the keys and containments among them. No relation of it
 * is derived; the level over it (`#pantry/qti/schema.ts`) holds the item-trait laws, the only rules
 * over queries.
 *
 * No relation is `mutable`: a package is published whole in one transaction and never changed or
 * removed, so its name is one revision forever. An application that adds laws or relations of its
 * own stacks its level over `Qti` with grizzle's `schema.extend`.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declarationLaws, declarationRelations } from "#pantry/qti/declarations.ts";
import { interactionLaws, interactionRelations } from "#pantry/qti/interactions.ts";
import { operatorLaws, operatorRelations } from "#pantry/qti/operators.ts";
import { packageLawsByName, packageRelations } from "#pantry/qti/package.ts";
import { referenceLaws, referenceRelations } from "#pantry/qti/references.ts";
import { qtiRosters } from "#pantry/qti/rosters.ts";
import { rubricLaws, rubricRelations } from "#pantry/qti/rubrics.ts";
import { testLawsByName, testRelations } from "#pantry/qti/tests.ts";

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
 * Every module's laws by the law table's name each is stated under (`#pantry/vocab/laws.ts`), the
 * package module's sealed Package unit among them: the one table the schema states
 * ({@link storedLaws}). Admission judges a package's own facts by the laws grizzle compiles from
 * the schema (`lawsOf(QtiStored)`, `#pantry/import/fact-laws.ts`), these and every relation's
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
export const QtiStored = g.schema("Qti", qtiRelations, storedLaws);
