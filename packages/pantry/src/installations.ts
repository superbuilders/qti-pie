/**
 * The installations of pantry's grizzle configuration (`grizzle.config.ts`), which only `grizzle
 * generate`, `check` and `draft-key` import: `Qti` alone, with no package-media level, since an
 * application's migrations are its own config's to generate, and its two logins: the uploader's,
 * which publishes packages, and the author's, which reads them.
 *
 * @module
 */
import { pantryConnections } from "#pantry/db/pool.ts";
import { authorAppOf, uploaderAppOf } from "#pantry/qti/logins.ts";
import { Qti } from "#pantry/qti/schema.ts";

/**
 * The configuration's one schema.
 */
export const schemas = [Qti] as const;

/**
 * The configuration's logins: the uploader's, whose one workload is the import's write, and the
 * author's, whose workloads are reads, each admitting `pantryConnections` sessions at once
 * (`#pantry/db/pool.ts`).
 */
export const logins = [
  uploaderAppOf({ connections: pantryConnections }),
  authorAppOf({ connections: pantryConnections }),
] as const;
