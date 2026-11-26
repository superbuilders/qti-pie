import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * The work budget's suite alone (`pnpm run test:work-budget`), its own phase of the gate: its
 * global setup generates and installs the work budget's composition (`budget/install.ts`), and
 * the ledger's own config (`vite.config.ts`), which includes `src/` alone, never runs it. No test
 * or hook here is bounded by the wall clock, Vitest's none (0): the work budget's verdict is pages,
 * which no load moves, and a hung measurement is the gate's to see, by its unit's lack of progress.
 */
export default defineConfig({
  root: path.join(import.meta.dirname, ".."),
  test: {
    globalSetup: ["./budget/install.ts"],
    hookTimeout: 0,
    include: ["budget/**/*.db.test.ts"],
    testTimeout: 0,
  },
});
