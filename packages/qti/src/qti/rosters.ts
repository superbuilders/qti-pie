/**
 * The closed constants of design T's `Qti` (design.md §(a), "Rosters"): every roster a stored fact
 * holds a code of, the closed relations its laws read, and the two text types every module shares.
 * The markup's own grammar (content models, value domains, MathML, SSML, HTML) is no constant of
 * the database: the host's admission judges it before any row is written (`src/grammar/`).
 *
 * Every handle list is in the order its codes are drawn: codes are history, so a handle is
 * appended, never moved, and `grizzle generate` refuses a reorder of an ordered roster.
 *
 * @module
 */

import { configurationMediaTypes } from "#qti/qti/configuration-media-policy.ts";
import { kindedMediaTypes } from "#qti/qti/kinded-media-policy.ts";
import { extensionMediaTypes } from "#qti/qti/media-policy.ts";










import type { baseTypeValues, cardinalityValues } from "#qti/qti/rosters.schema.ts"
export * from "#qti/qti/rosters.schema.ts"

/**
 * The roots whose documents declare variables and hold processing: items and tests (QTI 3.0.1
 * §4.5, §5.98). The extractor writes declaration and processing facts under these alone (Neon r2
 * A-4); the database keys each fact by its document and holds no root column on it.
 */
export const processingRoots = ["item", "test"] as const;



/**
 * A `BaseType` handle.
 */
export type BaseTypeHandle = (typeof baseTypeValues)[number];



/**
 * A `Cardinality` handle.
 */
export type CardinalityHandle = (typeof cardinalityValues)[number];





















/**
 * A type the player's media policy serves a file as.
 */
export type ServedType =
  | (typeof extensionMediaTypes)[keyof typeof extensionMediaTypes]
  | (typeof configurationMediaTypes)[keyof typeof configurationMediaTypes]
  | keyof typeof kindedMediaTypes;
























