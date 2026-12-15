import type * as g from "@bjornpagen/grizzle/schema"
import { type Declaration, layerName, levelOver } from "#qti/level.schema.ts"
import type { QtiStoredLevel } from "#qti/qti/stored.schema.ts"
import { traitsOf } from "#qti/qti/traits.schema.ts"

/**
 * The QTI 3.0.1 schema under the installation's root (`layerName(root, "traits")`, from the one suffix table): every relation of the
 * stored level and the traits level's (`#qti/qti/traits.ts`), each under `relations` by name, and
 * every law over them. Every reader and writer reads its `layer`, the top level of `Qti`.
 *
 * @param root - The installation's root, which names the layer.
 * @param base - The stored level under the same root ({@link qtiStoredOf}).
 * @returns The level: its layer, its relations by name (the trait relations `ScoredItem` and `ItemTrait` among
 *   them, stored facts of the level), and `declarations`, its base's first, then its own layer: what the
 *   instantiating module exports in its one array of every level's declarations, so grizzle's descOf reaches each.
 */
export const qtiOf = <const Root extends string>(root: Root, base: QtiStoredLevel<Root>) => {
  const traits = traitsOf(base);
  const level = levelOver(layerName(root, "traits"), [base], traits.relations, traits.laws);
  /** The declarations the level builds, its base's first: its own layer, whose relations its traits are. */
  const declarations: ReadonlyArray<Declaration> = [...base.declarations, level.layer];

  return { ...level, declarations };
};

/**
 * The `Qti` level under the root `Root`, {@link qtiOf}'s.
 */
export type QtiLevel<Root extends string> = ReturnType<typeof qtiOf<Root>>;

/**
 * The record of `Qti`'s relations, by name: every relation of the stored and traits levels.
 */
export type QtiRelations = QtiLevel<string>["relations"];

/**
 * Any level whose relations include `Qti`'s, `Qti` itself or a level above it: what a read or write
 * of `Qti` is built over, so a level above composes it (the ledger's publisher over its delivery
 * level).
 */
export interface AtopQti {
  readonly layer: g.Layer<string>;
  readonly relations: QtiRelations;
}
