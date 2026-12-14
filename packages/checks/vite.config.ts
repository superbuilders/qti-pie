import { defineConfig } from "vitest/config";

/**
 * No test or hook here is bounded by the wall clock, Vitest's none (a timeout of 0): a verdict
 * never rests on how long the machine took to let the work run.
 */
export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one; the package's opens the run's own database and installs the Checks installation
     * in it, and drops everything under the run's name when the run ends.
     */
    globalSetup: ["@bjornpagen/testing/vitest/global-setup", "./src/test/install.ts"],
    hookTimeout: 0,
    include: ["src/**/*.test.ts"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
