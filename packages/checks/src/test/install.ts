/**
 * The Checks installation a lane's database tests run on: where a lane names its lease (pantry's
 * `QTI_PIE_PG_DATABASE`), its own database, the lease's name with {@link checksSuffix} after it,
 * installed afresh before any file runs through pantry's `scripts/db.sh reset` over this package's
 * `grizzle.config.ts`, with the lane's own owner and server and a password folder of its own.
 * Where no lease is named, nothing: the database suite skips.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { checksSuffix } from "#checks/database.ts";

/**
 * The lane's settings pointed at its lease's Checks database: the database, and its logins'
 * password folder, the lease's folder with {@link checksSuffix} after its name, so a drop of either
 * database reaches no file of the other's. Where a password command gives every password, no folder
 * is named.
 *
 * @param environment - The lane's settings, `process.env`.
 * @param lease - The lease, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The lane's settings, the Checks database's in place of the lease's.
 */
export const checksSettingsOf = (
  environment: NodeJS.ProcessEnv,
  lease: string,
): NodeJS.ProcessEnv => {
  const secrets = environment["QTI_PIE_PG_SECRETS"];
  const database = { ...environment, QTI_PIE_PG_DATABASE: `${lease}${checksSuffix}` };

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

/**
 * The package's folder.
 */
const checks = path.join(import.meta.dirname, "..", "..");

/**
 * Installs the Checks installation in the lease's Checks database, where a lease is named.
 */
const setup = (): void => {
  const lease = process.env["QTI_PIE_PG_DATABASE"];

  if (lease === undefined || lease === "") {
    return;
  }

  execFileSync("bash", [path.join(checks, "..", "pantry", "scripts", "db.sh"), "reset"], {
    env: {
      ...checksSettingsOf(process.env, lease),
      QTI_PIE_GRIZZLE_CONFIG: path.join(checks, "grizzle.config.ts"),
    },
    stdio: "inherit",
  });
};

export default setup;
