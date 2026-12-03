/**
 * The package's public API typechecks where its consumers compile it: under TypeScript 5.9 (the
 * AlphaTest player's compiler; this repository checks with TypeScript 7), with the player's own
 * compiler options (`"strict": false`, under which TypeScript 5.9 reported "Type instantiation is
 * excessively deep" at arkregex's inferred patterns), with strict options, and against Node 20's
 * library (ES2023: no set methods, no iterator helpers, no `Error.isError`). The consumer is
 * `src/test/consumer/consumer.ts`, which imports every export path.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { execPath } from "node:process";
import { assert, describe, it } from "@effect/vitest";

/**
 * TypeScript 5.9's compiler: the package's devDependency `typescript-5.9`, `typescript@5.9.3`.
 */
const tsc59 = path.join(import.meta.dirname, "..", "node_modules", "typescript-5.9", "bin", "tsc");

/**
 * Run TypeScript 5.9 with the given arguments.
 *
 * @param args The arguments.
 * @returns What it printed, and its exit status.
 */
const run = (args: readonly string[]) => {
  const ran = spawnSync(execPath, [tsc59, ...args], { encoding: "utf-8" });

  return { printed: `${ran.stdout}${ran.stderr}`, status: ran.status };
};

/**
 * Typecheck the consumer under one of its configurations.
 *
 * @param config The configuration's file name, in `src/test/consumer`.
 * @returns What the compiler printed, and its exit status: nothing and 0 when it typechecks.
 */
const check = (config: string) =>
  run(["-p", path.join(import.meta.dirname, "test", "consumer", config), "--pretty", "false"]);

/**
 * A clean check: nothing printed, status 0.
 */
const clean = { printed: "", status: 0 } as const;

describe("a consumer of the public API, compiled by TypeScript 5.9", () => {
  it("is compiled by exactly TypeScript 5.9.3", () => {
    assert.deepStrictEqual(run(["--version"]), { printed: "Version 5.9.3\n", status: 0 });
  });

  it("typechecks under the AlphaTest player's options, strict off", () => {
    assert.deepStrictEqual(check("tsconfig.player.json"), clean);
  });

  it("typechecks under strict options", () => {
    assert.deepStrictEqual(check("tsconfig.strict.json"), clean);
  });

  it("typechecks against Node 20's library, ES2023", () => {
    assert.deepStrictEqual(check("tsconfig.node20.json"), clean);
  });
});
