import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed or replays a given one. The suites open no
     * database (the database suites and their harness went with 8d628be4).
     */
    globalSetup: ["@bjornpagen/testing/vitest/global-setup"],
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
