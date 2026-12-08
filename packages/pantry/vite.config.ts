import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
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
    /**
     * The free suites and the database suites, each project's modules stated as literal globs so
     * the toolchain's workspace gate reads which modules the run reaches: the database files are
     * named `*.db.test.ts` or `*.packaging.test.ts`, so a new file joins by its name and no list
     * needs keeping. No test or hook of either is bounded by the wall clock: each project's
     * testTimeout and hookTimeout are 0, Vitest's none, so a verdict never rests on how long the
     * machine took to let the work run. A search's case is held by its `caseHang`, the testing
     * library's work guard; a test that runs no search is the gate's to see hung, by its unit's
     * lack of progress.
     */
    projects: [
      {
        extends: true,
        test: {
          exclude: ["**/node_modules/**", "src/**/*.db.test.ts", "src/**/*.packaging.test.ts"],
          hookTimeout: 0,
          include: ["src/**/*.test.ts"],
          name: "free",
          sequence: { groupOrder: 1 },
          testTimeout: 0,
        },
      },
      {
        extends: true,
        test: {
          /**
           * The run's own database, made before the first database file opens and dropped with
           * everything under its name when the run ends; a run of free files alone makes none.
           */
          globalSetup: ["./src/test/database-setup.ts"],
          hookTimeout: 0,
          include: ["src/**/*.db.test.ts", "src/**/*.packaging.test.ts"],
          name: "database",
          sequence: { groupOrder: 2 },
          testTimeout: 0,
        },
      },
    ],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
