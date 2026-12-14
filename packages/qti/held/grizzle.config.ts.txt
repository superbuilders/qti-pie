import * as g from "@bjornpagen/grizzle";
import { databaseCommand } from "#pantry/db/lifecycle.ts";
import { leaseNameBytes, grizzleConnection } from "#pantry/db/connection.ts";

/**
 * The grizzle configuration every `grizzle` command of this package names: its installations
 * (`#pantry/installations.ts`, imported only by the commands that compile them, so this module
 * imports no schema); the committed migrations; and the migration identity's connection to the
 * server its `QTI_PIE_PG_*` settings name, the Effect grizzle runs only where it connects
 * (`grizzleConnection`).
 */
const config = g.defineConfig({
  connection: grizzleConnection,
  installations: () => import("#pantry/installations.ts"),
  migrations: "migrations",
  /**
   * The database loads pg_plan_advice, as the machine's PostgreSQL 19 does for every database
   * `scripts/db.sh create` makes: every statement is planned as grizzle proved it.
   */
  planAdvice: "pinned",
  /**
   * The longest role prefix an installation of this config runs under: a lane's lease name
   * (`leaseNameBytes`, src/db/connection.ts).
   */
  rolePrefixBytes: leaseNameBytes,
});

export default config;

if (import.meta.main) {
  void databaseCommand(config, import.meta.dirname);
}
