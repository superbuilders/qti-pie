/**
 * The global setup of the Checks suite: the run's own database on the shared server (pantry's
 * `@qti-pie/qti/test/run-database.ts`), and in it the Checks installation, in a database of its
 * own, the run's name with {@link checksSuffix} after it, created and migrated through pantry's
 * `scripts/db.sh` over this package's `grizzle.config.ts`, under the run's owner and server and a
 * password folder of its own. Everything under the run's name is dropped when the run ends.
 *
 * @module
 */
import path from "node:path";
import { runDatabaseSetup } from "@qti-pie/qti/test/run-database.ts";
import grizzle from "#grizzle.config.ts";
import { checksSuffix } from "#checks/database.ts";
import { checksConnections } from "#checks/connections.ts";

/**
 * The run's settings pointed at its Checks database: the database, and its logins' password
 * folder, the run's folder with {@link checksSuffix} after its name, so a drop of either database
 * reaches no file of the other's. Where a password command gives every password, no folder is
 * named.
 *
 * @param environment - The run's settings, `process.env`.
 * @param run - The run's database, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The run's settings, the Checks database's in place of the run's.
 */
export const checksSettingsOf = (
  environment: NodeJS.ProcessEnv,
  run: string,
): NodeJS.ProcessEnv => {
  const secrets = environment["QTI_PIE_PG_SECRETS"];
  const database = { ...environment, QTI_PIE_PG_DATABASE: `${run}${checksSuffix}` };

  return secrets === undefined
    ? database
    : {
        ...database,
        QTI_PIE_PG_SECRETS: path.join(
          path.dirname(secrets),
          `${path.basename(secrets)}${checksSuffix}`,
        ),
      };
};

export default runDatabaseSetup(
  [
    {
      config: path.resolve(import.meta.dirname, "..", "..", "grizzle.config.ts"),
      grizzle,
      settingsOf: checksSettingsOf,
    },
  ],
  checksConnections,
);
