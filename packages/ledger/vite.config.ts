import { defineConfig } from "vitest/config";
import { resultWorkers } from "#ledger/test/result-connections.ts";

export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one; the ledger's generates the result suite's composition, opens the run's own
     * database and installs the composition in it, and drops everything under the run's name when
     * the run ends.
     */
    globalSetup: ["@bjornpagen/testing/vitest/global-setup", "./src/test/result-install.ts"],
    /**
     * No test or hook here is bounded by the wall clock: 0 is Vitest's none, so a verdict never
     * rests on how long the machine took to let the work run. A search's case is held by its
     * `caseHang`, the testing library's work guard; a test that runs no search is the gate's to see
     * hung, by its unit's lack of progress.
     */
    hookTimeout: 0,
    include: ["src/**/*.test.ts"],
    /**
     * As many workers as the result composition's connection limit gives one session each of every
     * login (`#ledger/test/result-connections.ts`).
     */
    maxWorkers: resultWorkers,
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: 0,
  },
});
