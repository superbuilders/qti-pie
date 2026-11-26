import { defineConfig } from "vitest/config";
import { testProjectsOf } from "#pantry/test/projects.ts";

export default defineConfig({
  test: {
    /**
     * @bjornpagen/testing's setup draws the run seed every searched() test reads, or replays a
     * given one.
     */
    globalSetup: ["@bjornpagen/testing/vitest/global-setup", "./src/test/global-setup.ts"],
    projects: testProjectsOf(import.meta.dirname),
    reporters: [
      "default",
      ["@bjornpagen/testing/vitest/reporter", { examples: { kind: "allowed" } }],
    ],
  },
});
