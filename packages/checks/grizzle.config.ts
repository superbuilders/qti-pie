import * as gConfig from "@bjornpagen/grizzle";
import { databaseCommand } from "@qti-pie/qti/db/lifecycle.ts";
import { leaseNameBytes, grizzleConnection } from "@qti-pie/qti/db/connection.ts";
import { checksSuffix } from "#checks/database.ts";

/**
 * The grizzle configuration every `grizzle` command of this package names: its installations
 * (`#checks/installations.ts`, `Checks` and its two logins, loaded only by the commands that
 * compile them), the committed migrations, and the migration identity's connection to the server
 * pantry's `QTI_PIE_PG_*` settings name, the Effect grizzle runs only where it connects (pantry's
 * `grizzleConnection`). pantry's `scripts/db.sh` installs it, with `QTI_PIE_GRIZZLE_CONFIG`
 * naming this file.
 */
const config = gConfig.defineConfig({
  connection: grizzleConnection,
  installations: { checks: () => import("#checks/installations.ts") },
  migrations: "migrations",
  /**
   * The database loads pg_plan_advice, as the machine's PostgreSQL 19 does for every database
   * `scripts/db.sh create` makes: every statement is planned as grizzle proved it.
   */
  planAdvice: "pinned",
  /**
   * The longest role prefix an installation of this config runs under: a Checks database, its
   * lane's or test run's database's name (pantry's `leaseNameBytes`) and the suffix after it.
   */
  rolePrefixBytes: leaseNameBytes + checksSuffix.length,
  /**
   * No installation declares a retirement of its committed generation: every advance serves beside
   * it.
   */
  retirements: [],
});

export default config;

if (import.meta.main) {
  void databaseCommand(config, import.meta.dirname);
}
