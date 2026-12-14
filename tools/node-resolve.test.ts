/**
 * The walk's resolution of a specifier, `nodeResolve` in `#tools/module-graph.ts`, held to Node's
 * own: a planted package whose exports map writes its broad pattern, `./*`, before narrower ones
 * that withhold their subpaths, as effect's does (`./internal/*`, and a longer key of the same
 * base), a pattern whose target holds two stars, and a subpath the broad pattern's star would match
 * empty; a dual package, whose exports give an `import` one file and a `require` another; and a
 * host whose imports map writes its broad pattern before a narrower one that withholds, and gives
 * a `require` its own file. Each specifier is resolved by the walk and by Node, asked for by an
 * `import` (`import.meta.resolve`) and by a `require` (`createRequire(…).resolve`), each in a
 * process of its own from the host's folder: both give the same file, or both refuse it.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { nodeResolve } from "#tools/module-graph.ts";

/**
 * The planted tree, by path under its folder: the host's manifest and module, the files its
 * imports map names, and the package it installs, its manifest and the files its exports map
 * names. Every file a wrong pattern would lead to is there too, so a wrong pick resolves to it
 * rather than to nothing. A manifest whose condition objects write `require` before `default`,
 * an order that means something, is its JSON text, which keeps the order it is written in.
 */
const tree = {
  "host/lib/a.js": "export const a = 1;\n",
  "host/lib/d-cjs.js": "exports.d = 1;\n",
  "host/lib/d.js": "export const d = 1;\n",
  "host/lib/hidden/b.js": "export const b = 1;\n",
  "host/main.mjs": "export {};\n",
  "host/node_modules/dual/cjs.js": "exports.dual = 1;\n",
  "host/node_modules/dual/esm.js": "export const dual = 1;\n",
  "host/node_modules/dual/package.json":
    '{"exports":{".":{"import":"./esm.js","require":"./cjs.js"},"./sub":{"require":"./cjs.js","default":"./esm.js"}},"name":"dual"}',
  "host/node_modules/pkg/dist/.js": "export {};\n",
  "host/node_modules/pkg/dist/a.js": "export const a = 1;\n",
  "host/node_modules/pkg/dist/a/index.js": "export const a = 1;\n",
  "host/node_modules/pkg/dist/index.js": "export const index = 1;\n",
  "host/node_modules/pkg/dist/internal/x.js": "export const x = 1;\n",
  "host/node_modules/pkg/dist/sub/sub.js": "export const sub = 1;\n",
  "host/node_modules/pkg/dist/two/sub.js": "export const two = 1;\n",
  "host/node_modules/pkg/package.json": JSON.stringify({
    exports: {
      ".": "./dist/index.js",
      "./*": "./dist/*.js",
      "./*/index": null,
      "./internal/*": null,
      "./two/*": "./dist/*/*.js",
    },
    name: "pkg",
  }),
  "host/package.json":
    '{"imports":{"#d":{"require":"./lib/d-cjs.js","default":"./lib/d.js"},"#p/*":"./lib/*.js","#p/hidden/*":null},"name":"host"}',
} as const;

/**
 * Plant the tree in a folder of its own.
 *
 * @returns The folder.
 */
const plantedTree = (): string => {
  const folder = mkdtempSync(path.join(os.tmpdir(), "node-resolve-"));

  for (const [file, text] of Object.entries(tree)) {
    mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    writeFileSync(path.join(folder, file), text);
  }

  return folder;
};

/**
 * The specifiers each case resolves.
 */
const specifiers = [
  "pkg",
  "pkg/",
  "pkg/a",
  "pkg/a/index",
  "pkg/internal/x",
  "pkg/two/sub",
  "dual",
  "dual/sub",
  "#p/a",
  "#p/hidden/b",
  "#d",
] as const;

/**
 * How a case's module asks for its specifier.
 */
const askings = ["import", "require"] as const;

/**
 * The script Node resolves a specifier with, by how it is asked for, writing the file's path: the
 * specifier is its first argument, and the module asking for it its second.
 */
const resolverScripts = {
  import: [
    "--input-type=module",
    "-e",
    'import { fileURLToPath } from "node:url"; process.stdout.write(fileURLToPath(import.meta.resolve(process.argv[1])))',
  ],
  require: [
    "--input-type=commonjs",
    "-e",
    'process.stdout.write(require("node:module").createRequire(process.argv[2]).resolve(process.argv[1]))',
  ],
} as const;

describe("the walk's resolution of a specifier", () => {
  it.effect("gives the file Node's resolver gives, and refuses what it refuses", (ctx) =>
    Effect.scoped(
      Effect.gen(function* resolution() {
        const folder = yield* Effect.acquireRelease(Effect.sync(plantedTree), (planted) =>
          Effect.sync(() => {
            rmSync(planted, { force: true, recursive: true });
          }),
        );
        const host = path.join(folder, "host");
        const from = realpathSync(path.join(host, "main.mjs"));

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "a package whose exports write a broad pattern before narrower ones that withhold, a dual package, and a host whose imports do both, each asked for by an import and by a require",
              caseHang: Duration.seconds(120),
              coverage: requiredInSpace<(typeof specifiers)[number] | (typeof askings)[number]>([
                ...specifiers,
                ...askings,
              ]),
              generator: (source) => ({
                asked: source.draw(element(askings)),
                specifier: source.draw(element(specifiers)),
              }),
              literal: Formatter.format,
              oracle: {
                kind: "second-implementation",
                name: "Node's own resolver from the host's folder, import.meta.resolve for an import and createRequire(…).resolve for a require",
              },
              suite: "tools/node-resolve",
            },
            ({ asked, specifier }, c) =>
              Effect.gen(function* againstNode() {
                const node = yield* Effect.sync(() =>
                  spawnSync(process.execPath, [...resolverScripts[asked], specifier, from], {
                    cwd: host,
                    encoding: "utf8",
                  }),
                );

                c.note(specifier);
                c.note(asked);
                assert.deepStrictEqual(
                  nodeResolve(specifier, from, asked),
                  node.status === 0
                    ? { kind: "module", module: realpathSync(node.stdout) }
                    : { kind: "unresolved" },
                );
              }),
          ),
        );
      }),
    ),
  );
});
