/**
 * The `Qti` schema of design T (design.md §(a)): every roster and closed relation
 * (`#pantry/qti/rosters.ts`), a package's stored texts, documents and media
 * (`#pantry/qti/package.ts`), and the facts other parts of the system read, each keyed by its
 * document and its element's position, with the keys and containments among them. It is one level:
 * no relation of it is derived, so grizzle stores no table no writer writes.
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
import { packageLaws, packageRelations } from "#pantry/qti/package.ts";
import { referenceLaws, referenceRelations } from "#pantry/qti/references.ts";
import { qtiRosters } from "#pantry/qti/rosters.ts";
import { rubricLaws, rubricRelations } from "#pantry/qti/rubrics.ts";
import { testLaws, testRelations } from "#pantry/qti/tests.ts";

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
 * The QTI 3.0.1 schema: every relation of {@link qtiRelations} and every module's laws, the package
 * module's sealed Package unit among them, which every package's rows sit under. Its name, `Qti`,
 * names the installation: its PostgreSQL schema and its migrations folder, `migrations/qti/`.
 */
export const Qti = g.schema("Qti", qtiRelations, [
  ...packageLaws,
  ...declarationLaws,
  ...interactionLaws,
  ...operatorLaws,
  ...rubricLaws,
  ...referenceLaws,
  ...testLaws,
]);

/**
 * Where a document stands in its package: `Document`'s key, its package's name and its path there,
 * which every fact of the document leads its key with.
 */
export type Place = Pick<g.Addition<typeof Qti.relations.Document>, "package" | "path">;
