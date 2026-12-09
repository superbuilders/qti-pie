/**
 * The floor's command line, held to its usage (`node tools/specimen-floor.ts <folder>`): one
 * argument, a folder named by a non-empty path, writes the package there; no argument, an empty
 * one, or a second is refused with the usage error's exit code, 2, and nothing is written. The
 * command runs as the operator runs it, a process of its own in a folder of its own.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";

/**
 * The command, by its path.
 */
const script = fileURLToPath(new URL("specimen-floor.ts", import.meta.url));

/**
 * The arguments each way of calling the command gives it.
 */
const argumentsOf = {
  empty: [""],
  none: [],
  one: ["out"],
  two: ["out", "more"],
} as const satisfies Record<string, readonly string[]>;

describe("the floor's command line", () => {
  it.effect(
    "writes the package into its one folder, and refuses no folder, an empty one or a second with exit code 2, writing nothing",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "the command run with no argument, an empty one, one folder, or a folder and another argument",
            caseHang: Duration.seconds(120),
            coverage: requiredInSpace<"empty" | "none" | "one" | "two">([
              "empty",
              "none",
              "one",
              "two",
            ] as const),
            generator: (source) => ({
              given: source.draw(element(["empty", "none", "one", "two"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the command's usage, `node tools/specimen-floor.ts <folder>`: one argument, the folder the package is written to",
            },
            suite: "tools/specimen-floor-usage",
          },
          ({ given }, c) =>
            Effect.scoped(
              Effect.gen(function* floorUsage() {
                c.note(given);
                const folder = yield* Effect.acquireRelease(
                  Effect.sync(() => mkdtempSync(path.join(os.tmpdir(), "specimen-floor-"))),
                  (made) =>
                    Effect.sync(() => {
                      rmSync(made, { force: true, recursive: true });
                    }),
                );
                const ran = yield* Effect.sync(() =>
                  spawnSync(process.execPath, [script, ...argumentsOf[given]], {
                    cwd: folder,
                    encoding: "utf8",
                  }),
                );

                switch (given) {
                  case "one": {
                    assert.strictEqual(ran.status, 0, ran.stderr);
                    assert.include(readdirSync(path.join(folder, "out")), "imsmanifest.xml");

                    return;
                  }
                  case "empty":
                  case "none":
                  case "two": {
                    assert.strictEqual(ran.status, 2, ran.stderr);
                    assert.include(ran.stdout + ran.stderr, "takes one argument");
                    assert.deepStrictEqual(readdirSync(folder), []);

                    return;
                  }
                }
              }),
            ),
        ),
      ),
  );
});
