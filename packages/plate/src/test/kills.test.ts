import { assert, describe, it } from "@effect/vitest";
import { kill, runKilled } from "#plate/test/kills.ts";

describe("a kill", () => {
  it("plants its replacement as written, a `$` pattern of String.prototype.replace in it too", () => {
    const run = runKilled(
      kill({
        file: "packages/plate/src/digest.ts",
        original: "export const keyedDigest",
        replacement: "/* $& $$ $' */ export const keyedDigest",
        why: "a replacement holding replace's patterns",
      }),
      'import { readFileSync } from "node:fs"; process.stdout.write(String(readFileSync(new URL("src/digest.ts", import.meta.url), "utf-8").includes("/* $& $$ $\' */ export const keyedDigest")));',
    );

    assert.deepStrictEqual(
      { status: run.status, stdout: run.stdout },
      { status: 0, stdout: "true" },
      "a kill's replacement takes its original's place (kills.ts's Kill), its text unchanged",
    );
  });
});
