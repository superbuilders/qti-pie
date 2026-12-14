import { defineConfig } from "vitest/config";

/**
 * Pantry's free suites: every test module but the database files, which are named `*.db.test.ts`
 * or `*.packaging.test.ts` and run by `vitest.database.config.ts` alone, so a new file joins its
 * suite by its name, no list needs keeping, and a run of this configuration makes no database.
 * `pnpm run test` runs this suite, then the database suite.
 *
 * No test or hook here is bounded by the wall clock: 0 is Vitest's none, so a verdict never rests
 * on how long the machine took to let the work run. A search's case is held by its `caseHang`, the
 * testing library's work guard; a test that runs no search is the gate's to see hung, by its unit's
 * lack of progress.
 */
export default defineConfig({
  test: {
    exclude: ["**/node_modules/**", "src/**/*.db.test.ts", "src/**/*.packaging.test.ts"],
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one; the suite's own inputs are fetched into the cache next, before the fixtures are
     * made from them.
     */
    globalSetup: [
      "@bjornpagen/testing/vitest/global-setup",
      "./src/test/inputs.ts",
      "./src/test/global-setup.ts",
    ],
    hookTimeout: 0,
    include: ["src/**/*.test.ts"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
