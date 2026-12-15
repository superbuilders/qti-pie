import * as g from "@bjornpagen/grizzle/schema";
import { type Declaration, layerName, levelOver } from "#qti/level.schema.ts";
import { PackageName } from "#qti/qti/limits.schema.ts";
import type { QtiStoredLevel } from "#qti/qti/stored.schema.ts";
import { traitsOf } from "#qti/qti/traits.schema.ts";

/**
 * The QTI 3.0.1 schema under the installation's root (`layerName(root, "traits")`, from the one
 * suffix table): every relation of the stored level and the traits level's
 * (`#qti/qti/traits.schema.ts`), each under `relations` by name, and every law over them. Every
 * reader and writer reads its `layer`, the top level of `Qti`.
 *
 * @param root - The installation's root, which names the layer.
 * @param base - The stored level under the same root ({@link qtiStoredOf}).
 * @returns The level: its layer, its relations by name (the trait relations `ScoredItem` and
 *   `ItemTrait` among them, stored facts of the level), `itemTraitsOf`, the one query of the traits
 *   of a set of packages' items every principal that reads them reads, and `declarations`, its
 *   base's first, then its own layer and that query: what the instantiating module exports in its
 *   one array of every level's declarations, so grizzle's descOf reaches each.
 */
export const qtiOf = <const Root extends string>(root: Root, base: QtiStoredLevel<Root>) => {
  const traits = traitsOf();
  const level = levelOver(layerName(root, "traits"), [base], traits.relations, traits.laws);
  const { ItemTrait } = level.relations;
  /**
   * The traits of the item documents of a set of packages (`ItemTrait`), by the packages' names,
   * the relation parameter `packages`: each item's package, path and trait. A publisher reads them
   * in one call, before its write, for every other package its tests' members name, a batch's every
   * one at once, and states them as those members' `ItemRefTrait` rows, which "Trait of its item"
   * and "Every trait stated" hold equal to these at its COMMIT. Each package read is sealed, so
   * they stand as read. Built here once per installation and read by every principal that reads
   * traits (pantry's uploader, the ledger's publisher, Timeback's loader) from the level's record:
   * grizzle refuses two queries of one name in one installation (GZ0104).
   */
  const itemTraitsOf = g
    .query("itemTraitsOf", level.layer)
    .params({ packages: g.relationParam({ package: PackageName }) })
    .rule((r, p) => {
      const { package: pkg } = r.vars({ asked: p.packages }).asked;
      const { path, trait } = r.vars({ trait: ItemTrait }).trait;

      return r
        .atom(p.packages, { package: pkg })
        .atom(ItemTrait, { package: pkg, path, trait })
        .project({ package: pkg, path, trait });
    });
  /**
   * The declarations the level builds, its base's first: its own layer, whose relations its traits
   * are, and its query.
   */
  const declarations: ReadonlyArray<Declaration> = [
    ...base.declarations,
    level.layer,
    itemTraitsOf,
  ];

  return { ...level, declarations, itemTraitsOf };
};

/**
 * The `Qti` level under the root `Root`, {@link qtiOf}'s.
 */
export type QtiLevel<Root extends string> = ReturnType<typeof qtiOf<Root>>;

/**
 * The one query of the traits of a set of packages' items, {@link qtiOf}'s `itemTraitsOf`: what
 * every principal that reads traits is handed, never builds.
 */
export type ItemTraitsQuery = QtiLevel<string>["itemTraitsOf"];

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
