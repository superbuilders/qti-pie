/**
 * TimeBack's dated content readings at the text of a stored item (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): STORE-DECLARE's composed codemod, vendored as its build emits it
 * (`timeback-codemod.js`, its bytes pinned by {@link codemodSha256}). It is the very function
 * TimeBack's store writes carry, so an item the store still holds as authored and the same item as
 * written read alike: every content rule, in the order STORE-DECLARE's `compose.ts` composes them,
 * then the full-marks shim, which is never written. The content rules are idempotent as a whole, so
 * on a written item they change nothing and the shim reads what it read before the write. The host
 * reads the stored XML through {@link timeBackXml}, parses the result, and compiles it with
 * `compileTimeBackItem`. The readings go with the other dated fallbacks, by
 * `removeLegacyMaximumBy`.
 *
 * @module
 */
import { codemodTimeBack } from "#processing/alpha/timeback-codemod.js";

/**
 * The SHA-256 of `timeback-codemod.js`'s bytes, as STORE-DECLARE's build emitted them: a vendored
 * copy is replaced whole, by a new build and a new pin, never edited.
 */
export const codemodSha256 = "179171014bec2c555dc867f606354d6b3a13421a17853f8ce7c57b50655a12b4";

/**
 * An item's stored XML as TimeBack's dated content readings read it: STORE-DECLARE's content rules,
 * then its shims, each applied once, in order, to the previous one's output.
 *
 * @param xml - The item's XML, as the store holds it.
 * @returns The XML the host parses and compiles.
 */
export const timeBackXml = (xml: string): string => codemodTimeBack(xml)?.xml ?? xml;
