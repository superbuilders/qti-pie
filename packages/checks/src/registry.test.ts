/**
 * The package starts no process: no module of its source names `node:child_process`; its database
 * suite's setup is pantry's (`@qti-pie/pantry/test/run-database.ts`). The rules version
 * (`#checks/registry.generated.ts`) is held to its closure on every landing, by the root's
 * `land:generated` (`tools/landing.ts`), not here.
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";

describe("the check package", () => {
  it("starts no process: no source module names node:child_process", () => {
    const source = path.join(import.meta.dirname);
    const naming = readdirSync(source, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
      .map((entry) => path.join(entry.parentPath, entry.name))
      .filter((file) => file !== import.meta.filename)
      .filter((file) => readFileSync(file, "utf8").includes("child_process"))
      .map((file) => path.relative(source, file));

    assert.deepStrictEqual(naming, []);
  });
});
