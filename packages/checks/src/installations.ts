/**
 * The Checks installation as grizzle's commands that compile it load it (`grizzle generate`,
 * `grizzle check`): its one schema and its two logins.
 *
 * @module
 */
import { checksConnections } from "#checks/connections.ts";
import { checkLoaderOf, checkReaderOf, Checks } from "#checks/schema.ts";

/**
 * The schemas the configuration installs.
 */
export const schemas = [Checks] as const;

/**
 * The logins installed with them.
 */

export const logins = [
  checkLoaderOf({ connections: checksConnections }),
  checkReaderOf({ connections: checksConnections }),
] as const;
