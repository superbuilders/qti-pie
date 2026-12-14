import * as g from "@bjornpagen/grizzle/schema"
import { QtiStored } from "#qti/qti/stored.schema.ts"
import { traitLaws, traitRelations } from "#qti/qti/traits.schema.ts"

/**
 * The QTI 3.0.1 schema: every relation of `QtiStored` and the traits level, each public and typed
 * under `Qti.relations`, and every law over them.
 */
export const Qti = g.layer("metis_traits", [QtiStored], traitRelations, traitLaws);
