import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed or replays a given one; Timeback's opens the
     * run's own database, installs Timeback's configuration (pantry's `Qti` and the Timeback level)
     * in it, and drops everything under the run's name when the run ends.
     */
    globalSetup: ["@bjornpagen/testing/vitest/global-setup", "./src/test/database-setup.ts"],
    /**
     * No test or hook here is bounded by the wall clock: a verdict never rests on how long the
     * machine took to let the work run.
     */
    hookTimeout: 0,
    include: ["src/**/*.test.ts"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
