/**
 * The rules version (`#checks/registry.generated.ts`) is the closure of `#checks/check.ts` as the
 * toolchain's resolver gives it now (`#checks/registry.closure.ts`): its files, packages and hash,
 * so a rule, a parser under it, a package's lockfile entry or the Node runtime changed without
 * `pnpm run generate` fails here. And the package starts no process: no module of its source names
 * `node:child_process`; its database suite's setup is pantry's
 * (`@qti-pie/pantry/test/run-database.ts`).
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { rulesClosureAt } from "#checks/registry.closure.ts";
import { rulesDigest, rulesFiles, rulesPackages } from "#checks/registry.generated.ts";

/**
 * The repository's root.
 */
const root = fileURLToPath(new URL("../../../", import.meta.url));

describe("the rules version", () => {
  it.effect("is the generated file: the closure of check.ts, its files, packages and hash", () =>
    Effect.gen(function* generated() {
      const closure = yield* rulesClosureAt(root);

      assert.deepStrictEqual(closure, {
        digest: rulesDigest,
        files: rulesFiles,
        packages: rulesPackages,
      });
    }),
  );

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
