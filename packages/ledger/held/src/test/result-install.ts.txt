/**
 * The ledger's global setup for vitest: the result composition generated from nothing
 * (`result:generate`), then the run's own database on the shared server (pantry's
 * `@qti-pie/pantry/test/run-database.ts`), and the composition installed in the run's result
 * database (`resultSettingsOf`) through pantry's `scripts/db.sh` over `grizzle.result.config.ts`,
 * under the run's owner and server and the result database's own password folder. Everything under
 * the run's name, each file's copy of the result database among it, is dropped when the run ends.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { runDatabaseSetup } from "@qti-pie/pantry/test/run-database.ts";
import { resultWorkers } from "#ledger/test/result-connections.ts";
import { resultSettingsOf } from "#ledger/test/result-database.ts";

/**
 * The ledger package's folder.
 */
const ledger = path.resolve(import.meta.dirname, "..", "..");

/**
 * The run's database, the result composition installed in its result database.
 */
const runOpened = runDatabaseSetup(
  [{ config: path.join(ledger, "grizzle.result.config.ts"), settingsOf: resultSettingsOf }],
  resultWorkers,
);

/**
 * Generates the result composition's migrations, then opens the run's database with them installed.
 *
 * @returns The teardown, which drops everything under the run's name.
 */
const setup = async (): Promise<() => Promise<void>> => {
  execFileSync("pnpm", ["-s", "run", "result:generate"], { cwd: ledger, stdio: "inherit" });

  return runOpened();
};

export default setup;
