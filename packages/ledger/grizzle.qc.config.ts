/**
 * The installation the read-aloud host's database suite (`src/read-aloud-host.db.test.ts`) runs on:
 * the host's level over the result composition and the ledger's publisher
 * (`#ledger/test/qc-installations.ts`, imported only by the commands that compile them, so this
 * module imports no schema), generated from nothing into the package's scratch folder for each run
 * (`pnpm run qc:generate`) and installed in a run's host database
 * (`#ledger/test/result-database.ts`), both by the ledger's global setup, as
 * `grizzle.result.config.ts` is. It is the suite's alone and never deployed, so nothing commits
 * it.
 */
import * as g from "@bjornpagen/grizzle";
import { databaseCommand } from "@qti-pie/pantry/db/lifecycle.ts";
import { leaseNameBytes, grizzleConnection } from "@qti-pie/pantry/db/connection.ts";
import { qcMigrations, qcSuffix } from "#ledger/test/result-database.ts";

const config = g.defineConfig({
  connection: grizzleConnection,
  installations: () => import("#ledger/test/qc-installations.ts"),
  migrations: qcMigrations,
  /**
   * The longest role prefix an installation of this config runs under: a run's host database,
   * the run's database's name (pantry's `leaseNameBytes`) and the suffix after it.
   */
  rolePrefixBytes: leaseNameBytes + qcSuffix.length,
});

export default config;

if (import.meta.main) {
  void databaseCommand(config, import.meta.dirname);
}
