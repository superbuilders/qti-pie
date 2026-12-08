import { defineConfig } from "vitest/config";

/**
 * Qti-pie's database suites, which run only by `pnpm run test:specimen-db`, never in the free runs,
 * each run on a database of its own on the shared server, which it opens with pantry's installation
 * before the first file and drops when it ends (`@qti-pie/pantry/test/database-setup.ts`).
 *
 * No test or hook here is bounded by the wall clock, Vitest's none: a verdict never rests on how
 * long the machine took to let the work run. A search's case is held by its `caseHang`, the testing
 * library's work guard; a test that runs no search is the gate's to see hung, by its unit's lack of
 * progress.
 */
export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one; pantry's opens the run's database.
     */
    globalSetup: [
      "@bjornpagen/testing/vitest/global-setup",
      "@qti-pie/pantry/test/database-setup.ts",
    ],
    hookTimeout: 0,
    include: ["suites/**/*.test.ts"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
