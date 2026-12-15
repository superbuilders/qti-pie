/**
 * Every import of grizzle a module of the tree writes resolves at the pinned grizzle: each
 * specifier of `@bjornpagen/grizzle` or one of its packages (`@bjornpagen/grizzle-<name>`) that a
 * `.ts` or `.tsx` module under `packages/` imports, re-exports or loads at run time names a package
 * of `vendor/grizzle/packages/` and a subpath its exports map gives a file for, as Node resolves
 * it. A pin of grizzle that drops or renames a subpath, or a module that imports one the pin never
 * had, fails here, naming the module, its line and the specifier, before any install or load would
 * (ERR_PACKAGE_PATH_NOT_EXPORTED at load time).
 *
 * The modules under `packages/<package>/migrations/` are kept installation history, written by the
 * grizzle that installed them, and are not read; nor are `node_modules`, a package's git-ignored
 * `work/`, or a hidden folder. The modules {@link pending} lists are not read either, each by its
 * path and the decision it waits on; a listed path no longer in the tree fails the gate, so the
 * list holds only what still waits.
 *
 * The oracle is Node's resolution of a package's exports (`packageResolve` of
 * `#tools/module-graph.ts`, held to Node's own by `node-resolve.test.ts`), over the pinned
 * grizzle's own manifests; a planted tree witnesses that a bogus subpath and an unknown package are
 * found, and a written one is not.
 *
 * @module
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { packageNameOf, packageResolve, readImports } from "#tools/module-graph.ts";

/**
 * The repository's root.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * The modules whose v1 imports wait on a decision, by their path in the tree, each with what it
 * waits on: the gate reads none of them, and fails on every other unresolved specifier.
 */
const pending: ReadonlyMap<string, string> = new Map([
  ...[
    "packages/checks/grizzle.config.ts",
    "packages/checks/src/load.db.test.ts",
    "packages/checks/src/load.ts",
    "packages/checks/src/registry.test.ts",
    "packages/checks/src/sla-worst.ts",
    "packages/checks/src/test/install.ts",
  ].map((file) => [file, "PENDING(Bjorn: checks keep/retire disposition)"] as const),
  ...["packages/plan-budget/src/calls.ts", "packages/plan-budget/src/served.ts"].map(
    (file) =>
      [
        file,
        "PENDING(plan-budget rewrite on qti's Next generated modules, Wed 16 Dec 18:00Z)",
      ] as const,
  ),
]);

/**
 * Whether a specifier names grizzle or one of its packages.
 *
 * @param specifier - The specifier.
 * @returns Whether it is `@bjornpagen/grizzle`, a subpath of it, or `@bjornpagen/grizzle-<name>`
 *   and its subpaths.
 */
const isGrizzle = (specifier: string): boolean =>
  specifier === "@bjornpagen/grizzle" ||
  specifier.startsWith("@bjornpagen/grizzle/") ||
  specifier.startsWith("@bjornpagen/grizzle-");

/**
 * The folders the walk does not enter: installed packages, scratch, hidden folders.
 *
 * @param name - The folder's name.
 * @returns Whether the walk skips it.
 */
const isSkipped = (name: string): boolean =>
  name === "node_modules" || name === "work" || name.startsWith(".");

/**
 * Every `.ts` and `.tsx` module under a folder, but those the walk skips.
 *
 * @param folder - The folder.
 * @returns The modules' paths.
 */
const modulesUnder = (folder: string): readonly string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const at = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return isSkipped(entry.name) ? [] : modulesUnder(at);
    }

    return entry.name.endsWith(".ts") || entry.name.endsWith(".tsx") ? [at] : [];
  });

/**
 * The modules of a tree's packages whose imports the gate reads: each package's, but its
 * `migrations/` (kept installation history).
 *
 * @param tree - The tree's root.
 * @returns The modules' paths.
 */
const treeModules = (tree: string): readonly string[] =>
  readdirSync(path.join(tree, "packages"), { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory() || isSkipped(entry.name)) {
      return [];
    }
    const pkg = path.join(tree, "packages", entry.name);

    return readdirSync(pkg, { withFileTypes: true }).flatMap((child) => {
      const at = path.join(pkg, child.name);
      if (child.isDirectory()) {
        return isSkipped(child.name) || child.name === "migrations" ? [] : modulesUnder(at);
      }

      return child.name.endsWith(".ts") || child.name.endsWith(".tsx") ? [at] : [];
    });
  });

/**
 * The pinned grizzle's packages, each folder by the name its manifest states.
 *
 * @param tree - The tree's root.
 * @returns The folders by package name.
 */
const grizzlePackages = (tree: string): ReadonlyMap<string, string> => {
  const packages = path.join(tree, "vendor", "grizzle", "packages");

  return new Map(
    readdirSync(packages, { withFileTypes: true }).flatMap((entry) => {
      if (!entry.isDirectory()) {
        return [];
      }
      const folder = path.join(packages, entry.name);
      const read: unknown = JSON.parse(readFileSync(path.join(folder, "package.json"), "utf8"));
      const name =
        typeof read === "object" && read !== null && "name" in read ? read.name : undefined;

      return typeof name === "string" ? [[name, folder] as const] : [];
    }),
  );
};

/**
 * Each grizzle specifier a tree's modules write that the pinned grizzle does not resolve, as
 * `<module>:<line> <specifier>`, the module relative to the tree, in the modules' order.
 *
 * @param tree - The tree's root, holding `packages/` and `vendor/grizzle/`.
 * @param skipped - The modules not read, by their path in the tree.
 * @returns The unresolved specifiers; none where every one resolves.
 */
const unresolvedIn = (tree: string, skipped: ReadonlyMap<string, string>): readonly string[] => {
  const packages = grizzlePackages(tree);

  return treeModules(tree).flatMap((module) => {
    if (skipped.has(path.relative(tree, module))) {
      return [];
    }
    const { imports, loads } = readImports(
      readFileSync(module, "utf8"),
      module.endsWith(".tsx") ? "tsx" : "ts",
    );
    const asked = [
      ...imports.map(({ line, specifier }) => ({ asked: "import" as const, line, specifier })),
      ...loads.map(({ form, line, specifier }) => ({
        asked: form === "require" ? ("require" as const) : ("import" as const),
        line,
        specifier,
      })),
    ].filter(({ specifier }) => isGrizzle(specifier));

    return asked.flatMap(({ asked: form, line, specifier }) => {
      const name = packageNameOf(specifier);
      const folder = packages.get(name);
      const resolved =
        folder === undefined
          ? false
          : packageResolve(folder, `.${specifier.slice(name.length)}`, form).kind === "module";

      return resolved ? [] : [`${path.relative(tree, module)}:${String(line)} ${specifier}`];
    });
  });
};

/**
 * Plant a tree: each file by its path under a fresh folder.
 *
 * @param files - The files' texts by path.
 * @returns The folder.
 */
const planted = (files: Readonly<Record<string, string>>): string => {
  const folder = mkdtempSync(path.join(os.tmpdir(), "install-gate-"));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    writeFileSync(path.join(folder, file), text);
  }

  return folder;
};

/**
 * The planted tree: a package's module that imports grizzle by a subpath the planted grizzle
 * exports, a type-only import, a re-export, a subpath it does not export, a package it does not
 * have, a specifier inside a string (no import) and a dynamic import of a subpath it does not
 * export; and the same bad subpath in a module under `migrations/` and under `node_modules`, which
 * the gate does not read.
 */
const plantedTree: Readonly<Record<string, string>> = {
  "packages/a/migrations/old/served/x.ts": 'import * as R from "@bjornpagen/grizzle/runtime";\n',
  "packages/a/node_modules/b/c.ts": 'import * as R from "@bjornpagen/grizzle/runtime";\n',
  "packages/a/package.json": '{"name":"a"}',
  "packages/a/src/m.ts": [
    'import * as R from "@bjornpagen/grizzle/run";',
    'import type * as g from "@bjornpagen/grizzle/schema";',
    'export { utf8 } from "@bjornpagen/grizzle-text/utf8";',
    'import * as gRuntime from "@bjornpagen/grizzle/runtime";',
    'import { x } from "@bjornpagen/grizzle-openapi";',
    'const s = "import { y } from \\"@bjornpagen/grizzle/compile\\"";',
    'const d = await import("@bjornpagen/grizzle/deploy");',
    "",
  ].join("\n"),
  "vendor/grizzle/packages/cli/package.json": JSON.stringify({
    exports: { ".": "./src/index.ts", "./run": "./src/run.ts", "./schema": "./src/schema.ts" },
    name: "@bjornpagen/grizzle",
  }),
  "vendor/grizzle/packages/cli/src/index.ts": "export {};\n",
  "vendor/grizzle/packages/cli/src/run.ts": "export {};\n",
  "vendor/grizzle/packages/cli/src/schema.ts": "export {};\n",
  "vendor/grizzle/packages/text/package.json": JSON.stringify({
    exports: { "./utf8": "./src/utf8.ts" },
    name: "@bjornpagen/grizzle-text",
  }),
  "vendor/grizzle/packages/text/src/utf8.ts": "export {};\n",
};

describe("install gate", () => {
  it.effect(
    "finds a subpath the pinned grizzle does not export and a package it does not have, in no pending module",
    () =>
      Effect.scoped(
        Effect.gen(function* plantedGate() {
          const tree = yield* Effect.acquireRelease(
            Effect.sync(() => planted(plantedTree)),
            (folder) =>
              Effect.sync(() => {
                rmSync(folder, { force: true, recursive: true });
              }),
          );
          assert.deepStrictEqual(unresolvedIn(tree, new Map()), [
            "packages/a/src/m.ts:4 @bjornpagen/grizzle/runtime",
            "packages/a/src/m.ts:5 @bjornpagen/grizzle-openapi",
            "packages/a/src/m.ts:7 @bjornpagen/grizzle/deploy",
          ]);
          assert.deepStrictEqual(
            unresolvedIn(tree, new Map([["packages/a/src/m.ts", "a decision it waits on"]])),
            [],
            "a module listed as pending is not read",
          );
        }),
      ),
  );

  it("resolves every grizzle specifier the tree's modules write at the pinned grizzle", () => {
    assert.deepStrictEqual(unresolvedIn(root, pending), []);
  });

  it("lists as pending only modules the tree holds", () => {
    assert.deepStrictEqual(
      [...pending.keys()].filter((file) => !existsSync(path.join(root, file))),
      [],
    );
  });
});
