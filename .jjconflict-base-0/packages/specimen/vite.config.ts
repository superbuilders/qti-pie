import { configDefaults, defineConfig } from "vitest/config";

/**
 * No test or hook here is bounded by the wall clock, Vitest's none: a verdict never rests on how
 * long the machine took to let the work run. A search's case is held by its `caseHang`, the testing
 * library's work guard; a test that runs no search is the gate's to see hung, by its unit's lack of
 * progress.
 */
const unbounded = 0;

/**
 * `test`: specimen's own suites. The UI suite (`src/ui/*.test.ts`) and the Alpha interactions'
 * suite (`src/alpha/*.test.ts`) are `test:ui`'s alone (`vitest.ui.config.ts`), which runs them
 * under the testing library's hardened flags, so each runs once, hardened.
 */
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "src/ui/**", "src/alpha/**"],
    // @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a given one.
    globalSetup: ["@bjornpagen/testing/vitest/global-setup"],
    hookTimeout: unbounded,
    include: ["src/**/*.test.ts"],
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
    testTimeout: unbounded,
  },
});
