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
    /**
     * No test or hook is bounded by the wall clock: testTimeout and hookTimeout are 0, Vitest's
     * none, so a verdict never rests on how long the machine took to let the work run. A search's
     * case is held by its `caseHang`, the testing library's work guard; a test that runs no search
     * is the gate's to see hung, by its unit's lack of progress.
     */
    hookTimeout: 0,
    /**
     * Every test module, the free and the database ones alike, stated as a literal glob so the
     * toolchain's workspace gate reads which modules the run reaches. A database file
     * (`*.db.test.ts`, `*.packaging.test.ts`, or one gated on `hasLease` from
     * `#pantry/test/settings.ts`) skips where no lease is named.
     */
    include: ["src/**/*.test.ts"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
