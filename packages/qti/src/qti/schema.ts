/**
 * The `Qti` schema of design T (design.md §(a)), each level a function of its installation's root:
 * its stored level, `qtiStoredOf(root)` (`#qti/qti/stored.ts`), every closed relation and stored
 * fact with the keys and containments among them; and over it `qtiOf(root, stored)`, the traits
 * level (`#qti/qti/traits.ts`), whose rules over queries hold a test's stated member traits equal
 * to its members' items' traits. Every reader and writer reads the top level's layer.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import type { Document } from "#qti/qti/package.schema.ts";

export * from "#qti/qti/schema.schema.ts";

/**
 * Where a document stands in its package: `Document`'s key, its package's name and its path there,
 * which every fact of the document leads its key with.
 */
// PENDING(N-SURFACE CallerRow): g.CallerRow<typeof Document> once it lands.
export type Place = Pick<g.Addition<typeof Document>, "package" | "path">;
