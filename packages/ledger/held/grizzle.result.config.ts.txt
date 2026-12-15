/**
 * The installation the result relations' database suite (`src/results.db.test.ts`) runs on: the
 * composition with rubric-score's grader and its one login (`#ledger/test/result-installations.ts`,
 * imported only by the commands that compile them, so this module imports no schema),
 * generated from nothing into the package's scratch folder for each run (`pnpm run
 * result:generate`) and installed in a run's result database (`#ledger/test/result-database.ts`),
 * both by the ledger's global setup, as the migration identity pantry's `QTI_PIE_PG_*` settings
 * name (pantry's `grizzleConnection`). It is the suite's alone and never deployed, so nothing
 * commits it.
 */
import * as g from "@bjornpagen/grizzle";
import { databaseCommand } from "@qti-pie/pantry/db/lifecycle.ts";
import { leaseNameBytes, grizzleConnection } from "@qti-pie/pantry/db/connection.ts";
import { resultMigrations, resultSuffix } from "#ledger/test/result-database.ts";

const config = g.defineConfig({
  connection: grizzleConnection,
  installations: () => import("#ledger/test/result-installations.ts"),
  migrations: resultMigrations,
  /**
   * The database loads pg_plan_advice, as the machine's PostgreSQL 19 does for every database
   * `scripts/db.sh create` makes: every statement is planned as grizzle proved it.
   */
  planAdvice: "pinned",
  /**
   * The longest role prefix an installation of this config runs under: a result database, its
   * run's database's name (pantry's `leaseNameBytes`) and the suffix after it.
   */
  rolePrefixBytes: leaseNameBytes + resultSuffix.length,
});

export default config;

if (import.meta.main) {
  void databaseCommand(config, import.meta.dirname);
}
