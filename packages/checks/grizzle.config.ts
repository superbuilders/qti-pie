import { defineConfig } from "@bjornpagen/grizzle";
import { leaseNameBytes, migrationConnectionNow } from "@qti-pie/pantry/db/connection.ts";
import { checksSuffix } from "#checks/database.ts";

/**
 * The grizzle configuration every `grizzle` command of this package names: its installations
 * (`#checks/installations.ts`, `Checks` and its two logins, loaded only by the commands that
 * compile them), the committed migrations, and the migration identity's connection to the server
 * pantry's `QTI_PIE_PG_*` settings name, built each time grizzle asks for it (pantry's
 * `migrationConnectionNow`). pantry's `scripts/db.sh` installs it, with `QTI_PIE_GRIZZLE_CONFIG`
 * naming this file.
 */
export default defineConfig({
  connection: migrationConnectionNow,
  installations: () => import("#checks/installations.ts"),
  migrations: "migrations",
  /**
   * The longest role prefix an installation of this config runs under: a lane's Checks database,
   * its lease's name (pantry's `leaseNameBytes`) and the suffix after it.
   */
  rolePrefixBytes: leaseNameBytes + checksSuffix.length,
});
