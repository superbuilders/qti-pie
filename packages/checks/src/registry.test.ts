/**
 * The rules' digest (`#checks/registry.ts`) over a synthetic tree in any shape: a workspace file
 * importing a vendored file, with no `.git` anywhere, frames the vendored file by its bytes, so a
 * byte of it changes the digest; and the package starts no process: no module of its source but
 * this test names `node:child_process`.
 *
 * @module
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { rulesDigestOf, rulesOf } from "#checks/registry.ts";

/**
 * A synthetic tree: a workspace file under `packages/` importing a vendored file under `vendor/`,
 * the vendored file's text given, no `.git` anywhere.
 */
const treeOf = (vendored: string): string => {
  const root = mkdtempSync(path.join(process.env["TMPDIR"] ?? tmpdir(), "rules-tree-"));

  mkdirSync(path.join(root, "packages/a/src"), { recursive: true });
  mkdirSync(path.join(root, "vendor/lib/src"), { recursive: true });
  writeFileSync(
    path.join(root, "packages/a/src/start.ts"),
    'import { rule } from "../../../vendor/lib/src/rule.ts";\nexport const verdict = rule;\n',
  );
  writeFileSync(path.join(root, "vendor/lib/src/rule.ts"), vendored);

  return root;
};

/**
 * The digest of a synthetic tree, and the files it frames.
 */
const digestOf = (root: string) =>
  Effect.map(
    rulesOf({ generated: "packages/a/src/generated.ts", root, start: "packages/a/src/start.ts" }),
    (rules) => ({ digest: rulesDigestOf(root, rules).toHex(), files: rules.files }),
  );

describe("the rules' digest", () => {
  it.effect(
    "frames a vendored file by its bytes in a tree with no .git, so one byte changes it",
    () =>
      Effect.gen(function* vendored() {
        const first = yield* digestOf(treeOf("export const rule = 1;\n"));
        const again = yield* digestOf(treeOf("export const rule = 1;\n"));
        const changed = yield* digestOf(treeOf("export const rule = 2;\n"));

        assert.deepStrictEqual(first.files, ["packages/a/src/start.ts", "vendor/lib/src/rule.ts"]);
        assert.strictEqual(first.digest, again.digest);
        assert.notStrictEqual(first.digest, changed.digest);
      }),
  );

  it("starts no process: no source module but this test names node:child_process", () => {
    const source = path.join(import.meta.dirname);
    const naming = readdirSync(source, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
      .map((entry) => path.join(entry.parentPath, entry.name))
      .filter((file) => file !== import.meta.filename)
      .filter((file) => readFileSync(file, "utf8").includes("child_process"))
      .map((file) => path.relative(source, file));

    assert.deepStrictEqual(naming, ["test/install.ts"]);
  });
});
