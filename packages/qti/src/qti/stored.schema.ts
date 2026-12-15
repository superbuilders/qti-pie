/**
 * The stored level of `Qti`, design T (design.md §(a)): every roster and closed relation
 * (`#qti/qti/rosters.ts`), a package's stored texts, documents and media
 * (`#qti/qti/package.ts`), and the facts other parts of the system read, each keyed by its
 * document and its element's position, with the keys and containments among them. No relation of it
 * is derived; the level over it (`#qti/qti/schema.ts`) holds the item-trait laws, the only rules
 * over queries.
 *
 * No relation is `mutable`: a package is published whole in one transaction and never changed or
 * removed, so its name is one revision forever. An application that adds laws or relations of its
 * own stacks its level over `Qti` with grizzle's `schema.extend`.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { layerName, rootLevel } from "#qti/level.schema.ts";
import { declarationLaws, declarationRelations } from "#qti/qti/declarations.schema.ts";
import { interactionLaws, interactionRelations } from "#qti/qti/interactions.schema.ts";
import { operatorLaws, operatorRelations } from "#qti/qti/operators.schema.ts";
import { packageLawsByName, packageRelations } from "#qti/qti/package.schema.ts";
import { referenceLaws, referenceRelations } from "#qti/qti/references.schema.ts";
import { RefKindRoot } from "#qti/qti/rosters.schema.ts";
import { rubricLaws, rubricRelations } from "#qti/qti/rubrics.schema.ts";
import { testLawsByName, testRelations } from "#qti/qti/tests.schema.ts";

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
 * The stored level of `Qti`, design T (design.md §(a)), under the installation's root
 * (`${root}_documents`): its closed relation, a package's stored texts, documents and media
 * (`#qti/qti/package.ts`), and the facts other parts of the system read, each keyed by its
 * document and its element's position, with the keys and containments among them. No relation of it
 * is derived; the level over it ({@link qtiOf}, `#qti/qti/schema.ts`) holds the item-trait laws,
 * the only rules over queries. No relation is mutable: a package is published whole in one
 * transaction and never changed or removed.
 *
 * @param root - The installation's root, which names the layer.
 * @returns The level: its layer, its relations by name, and `declarations`, its own layer
 *   ({@link rootLevel}'s): what the instantiating module exports in its one array of every level's
 *   declarations, so grizzle's descOf reaches it.
 */
export const qtiStoredOf = <const Root extends string>(root: Root) =>
  rootLevel(layerName(root, "documents"), Object.values(storedRelations), storedLaws);

/**
 * The stored level under the root `Root`, {@link qtiStoredOf}'s.
 */
export type QtiStoredLevel<Root extends string> = ReturnType<typeof qtiStoredOf<Root>>;
