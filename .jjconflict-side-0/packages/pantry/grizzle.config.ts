import { defineConfig } from "@bjornpagen/grizzle";
import { leaseNameBytes, migrationConnectionNow } from "#pantry/db/connection.ts";

/**
 * The grizzle configuration every `grizzle` command of this package names: its installations
 * (`#pantry/installations.ts`, imported only by the commands that compile them, so this module
 * imports no schema); the committed migrations; and the migration identity's connection to the
 * server its `QTI_PIE_PG_*` settings name, built each time grizzle asks for it
 * (`migrationConnectionNow`).
 */
export default defineConfig({
  connection: migrationConnectionNow,
  installations: () => import("#pantry/installations.ts"),
  migrations: "migrations",
  /**
   * The longest role prefix an installation of this config runs under: a lane's lease name
   * (`leaseNameBytes`, src/db/connection.ts).
   */
  rolePrefixBytes: leaseNameBytes,
});
