/**
 * What the Checks level's columns admit of a pull's names, the one statement both the boundary
 * (`#checks/pull.ts`) decodes to and the schema (`#checks/schema.ts`) installs, so no record
 * reaches the database in a form its column refuses.
 *
 * - A **test identifier**: 1 to {@link identifierMaxBytes} of `A`–`Z`, `a`–`z`, `0`–`9`, `.`, `_` and
 *   `-`. Measured on 2026-11-30 over every identifier the content tools had read, the 8,128 census
 *   records, the 18 live gate records and the plan's entries (8,145 distinct): every one is of
 *   these characters, the longest 106 bytes
 *   (`test-2-use-models-to-subtract-a-one-digit-number-from-a-two-
 *   digit-number-with-regrouping-20251001-2c9f00-4`), four above 100. They are slugs of lesson
 *   titles, whose tail is long, so the bound is 256 bytes, the longest measured with room for the
 *   tail, far inside a B-tree entry. A record whose identifier is not one is no subject: the pull
 *   keeps it apart (`RefusedRecord`), by its identifier's SHA-256 and why.
 * - A **store**: the content store a pull reads, a lowercase name.
 *
 * @module
 */

/**
 * An admitted test identifier's characters, one or more.
 */
export const identifierPattern = "^[A-Za-z0-9._-]+$";

/**
 * The characters {@link identifierPattern} admits, each once, spelled out: grizzle Next matches a
 * pattern only against a caller's pattern parameter, never in a stored relation's generated column
 * or check, so the schema tests an identifier's characters by deleting these (PostgreSQL's
 * `translate` to nothing) and asking whether anything is left (`#checks/schema.ts` RefusedRecord).
 * `identifier.test.ts` holds it to the pattern over every code point of the Basic Multilingual
 * Plane.
 */
export const identifierCharacters =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._-";

/**
 * An admitted test identifier's most UTF-8 bytes, which its characters spell one byte each.
 */
export const identifierMaxBytes = 256;

/**
 * A store's pattern.
 */
export const storePattern = "^[a-z][a-z0-9-]{0,62}$";
