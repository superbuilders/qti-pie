import * as g from "@bjornpagen/grizzle/schema"
import { declarationLaws, declarationRelations } from "#qti/qti/declarations.schema.ts"
import { interactionLaws, interactionRelations } from "#qti/qti/interactions.schema.ts"
import { operatorLaws, operatorRelations } from "#qti/qti/operators.schema.ts"
import { packageLawsByName, packageRelations } from "#qti/qti/package.schema.ts"
import { referenceLaws, referenceRelations } from "#qti/qti/references.schema.ts"
import { RefKindRoot } from "#qti/qti/rosters.schema.ts"
import { rubricLaws, rubricRelations } from "#qti/qti/rubrics.schema.ts"
import { testLawsByName, testRelations } from "#qti/qti/tests.schema.ts"

/**
 * The relations of `QtiStored`, by name: its closed relation (`RefKindRoot`), then each module's
 * stored relations. Its enumerations are no members of the layer: grizzle places each type in the
 * lowest layer whose declarations reach it.
 */
export const storedRelations = {
  RefKindRoot,
  ...packageRelations,
  ...declarationRelations,
  ...interactionRelations,
  ...operatorRelations,
  ...rubricRelations,
  ...referenceRelations,
  ...testRelations,
} as const;

/**
 * Every module's laws by the law table's name each is stated under (`#qti/vocab/laws.ts`), the
 * package module's write-once Package lock group among them: the one table the schema states
 * ({@link storedLaws}).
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
export const storedLaws: readonly g.Member[] = Object.values(storedLawsByName).flat();

/**
 * The stored level of `Qti`, design T (design.md §(a)): its closed relation, a package's stored
 * texts, documents and media (`#qti/qti/package.ts`), and the facts other parts of the system
 * read, each keyed by its document and its element's position, with the keys and containments
 * among them. No relation of it is derived; the level over it (`#qti/qti/schema.ts`) holds the
 * item-trait laws, the only rules over queries. No relation is mutable: a package is published
 * whole in one transaction and never changed or removed.
 *
 * Its layer, and its relations by name.
 */
// INTERIM(level-convention): a level is { layer, relations }, the layer g.schema's value untouched.
export const QtiStored = {
  layer: g.schema("metis_content", Object.values(storedRelations), storedLaws),
  relations: storedRelations,
} as const;
