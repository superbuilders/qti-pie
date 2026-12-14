/**
 * The `Qti` schema of design T (design.md §(a)): its stored level, `QtiStored`
 * (`#qti/qti/stored.ts`), every roster, closed relation and stored fact with the keys and
 * containments among them; and over it the level `QtiTraits` (`#qti/qti/traits.ts`), whose
 * rules over queries hold a test's stated member traits equal to its members' items' traits. The
 * two levels are one installation, under the stored level's name; every reader and writer reads
 * `Qti`, the top level.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";





/**
 * Where a document stands in its package: `Document`'s key, its package's name and its path there,
 * which every fact of the document leads its key with.
 */
import { Qti } from "./schema.schema.ts"
export * from "./schema.schema.ts"

export type Place = Pick<g.Addition<typeof Qti.relations.Document>, "package" | "path">;
