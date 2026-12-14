import * as g from "@bjornpagen/grizzle/schema"
import { QtiStored } from "#qti/qti/stored.schema.ts"
import { traitLaws, traitRelations } from "#qti/qti/traits.schema.ts"

/**
 * The QTI 3.0.1 schema: every relation of `QtiStored` and the traits level, each under
 * `Qti.relations` by name, and every law over them; every reader and writer reads `Qti.layer`.
 */
// INTERIM(level-convention): a level is { layer, relations }, the layer g.layer's value untouched.
export const Qti = {
  layer: g.layer("metis_traits", [QtiStored.layer], Object.values(traitRelations), traitLaws),
  relations: { ...QtiStored.relations, ...traitRelations },
} as const;
