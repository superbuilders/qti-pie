/**
 * The package runs on Node 20: a process with every built-in Node 20 lacks deleted
 * (`#afa-pnp/test/strip-node20.ts`) reads, writes, chooses a profile and applies additional time
 * to every fixture, the unreadable ones among them (crust's refusal path), exactly as this full
 * Node does.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execPath } from "node:process";
import { assert, describe, it } from "@effect/vitest";
import { fixtures } from "#afa-pnp/test/fixtures.ts";

/**
 * The scratch folder of this file's run.
 */
const scratch = path.join(import.meta.dirname, "..", "work", "node20");

/**
 * Run the fixtures through `#afa-pnp/test/node20-run.ts`, with or without the strip.
 *
 * @param files The fixtures' files.
 * @param strip Whether to delete Node 20's missing built-ins first.
 * @returns The run's lines.
 */
const run = (files: readonly string[], strip: boolean): string =>
  execFileSync(
    execPath,
    [
      ...(strip ? ["--import", path.join(import.meta.dirname, "test", "strip-node20.ts")] : []),
      path.join(import.meta.dirname, "test", "node20-run.ts"),
      ...files,
    ],
    { encoding: "utf-8", maxBuffer: 1 << 26 },
  );

describe("on Node 20", () => {
  it("reads, writes and applies every fixture as a full Node does", () => {
    rmSync(scratch, { force: true, recursive: true });
    mkdirSync(scratch, { recursive: true });

    const files = fixtures.map((fixture, at) => {
      const file = path.join(scratch, `${String(at)}.xml`);

      writeFileSync(file, fixture.text);

      return file;
    });
    const full = run(files, false);

    assert.strictEqual(full.split("\n").length, fixtures.length + 1);
    assert.strictEqual(run(files, true), full);
  });
});
