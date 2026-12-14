/**
 * The Checks installation as grizzle's commands that compile it load it (`grizzle generate`,
 * `grizzle check`): its one schema and its two logins.
 *
 * @module
 */
import { checksConnections } from "#checks/connections.ts";
import { checkLoaderOf, checkReaderOf } from "#checks/schema.ts";

/**
 * The installation's one top-level schema, which its key in grizzle.config.ts names.
 */
export { Checks as schema } from "#checks/schema.ts";

/**
 * The logins installed with them.
 */

export const logins = [
  checkLoaderOf({ connections: checksConnections }),
  checkReaderOf({ connections: checksConnections }),
] as const;
