/**
 * The `Qti` schema of design T (design.md §(a)): its stored level, `QtiStored`
 * (`#pantry/qti/stored.ts`), every roster, closed relation and stored fact with the keys and
 * containments among them; and over it the level `QtiTraits` (`#pantry/qti/traits.ts`), whose
 * rules over queries hold a test's stated member traits equal to its members' items' traits. The
 * two levels are one installation, under the stored level's name; every reader and writer reads
 * `Qti`, the top level.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { QtiStored } from "#pantry/qti/stored.ts";
import { traitLaws, traitRelations } from "#pantry/qti/traits.ts";

/**
 * The QTI 3.0.1 schema: every relation of `QtiStored` and the traits level, each public and typed
 * under `Qti.relations`, and every law over them.
 */
export const Qti = g.schema.extend([QtiStored], "QtiTraits", traitRelations, traitLaws);

/**
 * Where a document stands in its package: `Document`'s key, its package's name and its path there,
 * which every fact of the document leads its key with.
 */
export type Place = Pick<g.Addition<typeof Qti.relations.Document>, "package" | "path">;
