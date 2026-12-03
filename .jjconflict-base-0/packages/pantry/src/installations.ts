/**
 * The installations of pantry's grizzle configuration (`grizzle.config.ts`), which only `grizzle
 * generate`, `check` and `draft-key` import: `Qti` alone, with no package-media level, since an
 * application's migrations are its own config's to generate, and its one login.
 *
 * @module
 */
import { AuthorApp } from "#pantry/qti/logins.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * The configuration's one schema.
 */
export const schemas = [Qti] as const;

/**
 * The configuration's one login.
 */
export const logins = [AuthorApp] as const;
