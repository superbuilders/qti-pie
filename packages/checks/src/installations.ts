/**
 * The Checks installation as grizzle's commands that compile it load it (`grizzle generate`,
 * `grizzle check`): its one schema and its two logins.
 *
 * @module
 */
import { checkLoaderOf, checkReaderOf, Checks } from "#checks/schema.ts";

/**
 * The schemas the configuration installs.
 */
export const schemas = [Checks] as const;

/**
 * The logins installed with them.
 */
/**
 * The sessions of each of its logins the checks installation admits at once: its command line, one
 * process whose pool holds one session of each login (`#checks/load.ts` onePool), 1 x 1. Its test
 * suite opens the logins from one file (`#checks/load.db.test.ts`), one process.
 */
export const checksConnections = 1;

export const logins = [
  checkLoaderOf({ connections: checksConnections }),
  checkReaderOf({ connections: checksConnections }),
] as const;
