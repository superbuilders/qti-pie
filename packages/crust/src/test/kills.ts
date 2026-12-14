/**
 * Test support for a property's kills: each a bug its property must catch, stated by value. With
 * the kill planted (its `original` replaced by its `replacement` in its file), the property's
 * witness cases fail. A test holds each of its kills to the text it names, so a kill whose source
 * moved fails at the test that states it, never as a mutant that plants nothing.
 *
 * @module
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * A path from the checkout's root to one of crust's sources, the only form a kill's `file` takes:
 * a path from crust's own root (`src/…`) is no such path and fails to type.
 */
export type CrustSource = `packages/crust/src/${string}`;

/**
 * A bug a property must catch: `original` stands once in `file`, a path from the checkout's root
 * (qti-pie's, as the testing library's stale-kill lint reads a kill's file), and
 * `replacement` takes its place.
 */
export interface Kill {
  readonly file: CrustSource;
  readonly original: string;
  readonly replacement: string;
  readonly why: string;
}

/**
 * The checkout's root, qti-pie's, two folders above crust's, which a kill's `file` is a path from.
 */
const checkoutRoot = path.resolve(import.meta.dirname, "..", "..", "..", "..");

/**
 * The kills whose `original` does not stand exactly once in their file, or whose file is no file
 * of the checkout: each would plant nothing or the wrong thing.
 *
 * @param kills The kills a property states.
 * @returns Those that name no text their file holds once, none where every kill does.
 */
export const unplanted = (kills: readonly Kill[]): readonly Kill[] =>
  kills.filter((planted) => {
    const at = path.join(checkoutRoot, planted.file);

    return !existsSync(at) || readFileSync(at, "utf-8").split(planted.original).length !== 2;
  });
