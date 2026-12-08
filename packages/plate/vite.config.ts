import { defineConfig } from "vitest/config";

/**
 * No test or hook here is bounded by the wall clock, Vitest's none: a verdict never rests on how
 * long the machine took to let the work run. A search's case is held by its `caseHang`, the testing
 * library's work guard; a test that runs no search is the gate's to see hung, by its unit's lack of
 * progress.
 */
export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one; the suite's own inputs are fetched into the cache next, before any test opens.
     */
    globalSetup: ["@bjornpagen/testing/vitest/global-setup", "./src/test/inputs.ts"],
    hookTimeout: 0,
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
