/**
 * The ledger's global setup for vitest: each test installation, the result composition and the
 * read-aloud host, generated from nothing (`result:generate`, `qc:generate`), then the run's own
 * database on the shared server (pantry's `@qti-pie/pantry/test/run-database.ts`), and each
 * installation installed in its database of the run (`resultSettingsOf`, `qcSettingsOf`) through
 * pantry's `scripts/db.sh` over its config (`grizzle.result.config.ts`, `grizzle.qc.config.ts`),
 * under the run's owner and server and the database's own password folder. Everything under the
 * run's name, each file's copy of a test database among it, is dropped when the run ends.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { runDatabaseSetup } from "@qti-pie/pantry/test/run-database.ts";
import { qcSettingsOf, resultSettingsOf } from "#ledger/test/result-database.ts";

/**
 * The ledger package's folder.
 */
const ledger = path.resolve(import.meta.dirname, "..", "..");

/**
 * The run's database, the result composition installed in its result database and the read-aloud
 * host in its host database.
 */
const runOpened = runDatabaseSetup([
  { config: path.join(ledger, "grizzle.result.config.ts"), settingsOf: resultSettingsOf },
  { config: path.join(ledger, "grizzle.qc.config.ts"), settingsOf: qcSettingsOf },
]);

/**
 * Generates each test installation's migrations, then opens the run's database with them
 * installed.
 *
 * @returns The teardown, which drops everything under the run's name.
 */
const setup = async (): Promise<() => Promise<void>> => {
  for (const generate of ["result:generate", "qc:generate"]) {
    execFileSync("pnpm", ["-s", "run", generate], { cwd: ledger, stdio: "inherit" });
  }

  return runOpened();
};

export default setup;
