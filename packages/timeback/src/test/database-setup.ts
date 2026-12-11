/**
 * The global setup of Timeback's database suite: the run's own database
 * (`@qti-pie/pantry/test/run-database.ts`), Timeback's installation (`grizzle.config.ts`: pantry's
 * `Qti` and the Timeback level) created and migrated in it, which each file that writes copies
 * (`@qti-pie/pantry/test/file-database.ts`), and dropped with everything under its name when the
 * run ends.
 *
 * @module
 */
import path from "node:path";
import { runDatabaseSetup } from "@qti-pie/pantry/test/run-database.ts";

/**
 * The processes that share each login's connections in a run: one, the suite's one file.
 */
const timebackProcesses = 1;

export default runDatabaseSetup(
  [
    {
      config: path.resolve(import.meta.dirname, "..", "..", "grizzle.config.ts"),
      settingsOf: (run) => run,
    },
  ],
  timebackProcesses,
);
