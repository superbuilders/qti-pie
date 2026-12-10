import { defineConfig } from "vitest/config";
import { databaseWorkers } from "#pantry/test/database-workers.ts";

/**
 * Pantry's database suites, the test modules named `*.db.test.ts` or `*.packaging.test.ts`, which
 * `vite.config.ts`'s free suites exclude: `pnpm run test` runs them after the free suites, by
 * `--config vitest.database.config.ts`.
 *
 * No test or hook here is bounded by the wall clock: 0 is Vitest's none, so a verdict never rests
 * on how long the machine took to let the work run. A search's case is held by its `caseHang`, the
 * testing library's work guard; a test that runs no search is the gate's to see hung, by its unit's
 * lack of progress.
 */
export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one; the suite's own inputs are fetched into the cache next, before the fixtures are
     * made from them; and last the run's own database is made, before the first file opens, and
     * dropped with everything under its name when the run ends.
     */
    globalSetup: [
      "@bjornpagen/testing/vitest/global-setup",
      "./src/test/inputs.ts",
      "./src/test/global-setup.ts",
      "./src/test/database-setup.ts",
    ],
    hookTimeout: 0,
    include: ["src/**/*.db.test.ts", "src/**/*.packaging.test.ts"],
    /**
     * As many workers as the installation's connection limit leaves each, and the one child it
     * may spawn, a session of every login (`#pantry/test/database-workers.ts`).
     */
    maxWorkers: databaseWorkers,
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
