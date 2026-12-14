import { levelOver } from "#qti/level.ts"
import type { QtiStoredLevel } from "#qti/qti/stored.schema.ts"
import { traitsOf } from "#qti/qti/traits.schema.ts"

/**
 * The QTI 3.0.1 schema under the installation's root (`${root}_traits`): every relation of the
 * stored level and the traits level's (`#qti/qti/traits.ts`), each under `relations` by name, and
 * every law over them. Every reader and writer reads its `layer`, the top level of `Qti`.
 *
 * @param root - The installation's root, which names the layer.
 * @param base - The stored level under the same root ({@link qtiStoredOf}).
 * @returns The level: its layer and its relations by name.
 */
export const qtiOf = <const Root extends string>(root: Root, base: QtiStoredLevel<Root>) => {
  const traits = traitsOf(base);

  return levelOver(`${root}_traits`, [base], traits.relations, traits.laws);
};

/**
 * The `Qti` level under the root `Root`, {@link qtiOf}'s.
 */
export type QtiLevel<Root extends string> = ReturnType<typeof qtiOf<Root>>;
