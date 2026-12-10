/**
 * The global setup of pantry's database suites, which `suites/specimen-db.test.ts` runs too: the
 * run's own database (`#pantry/test/run-database.ts`), pantry's installation (`grizzle.config.ts`)
 * created and migrated in it, which each file that writes copies (`#pantry/test/file-database.ts`),
 * and dropped with everything under its name when the run ends.
 *
 * @module
 */
import path from "node:path";
import { databaseProcesses } from "#pantry/test/database-workers.ts";
import { runDatabaseSetup } from "#pantry/test/run-database.ts";

export default runDatabaseSetup(
  [
    {
      config: path.resolve(import.meta.dirname, "..", "..", "grizzle.config.ts"),
      settingsOf: (run) => run,
    },
  ],
  databaseProcesses,
);
