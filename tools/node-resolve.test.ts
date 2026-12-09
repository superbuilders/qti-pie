/**
 * The walk's resolution of a specifier, `nodeResolve` in `#tools/module-graph.ts`, held to Node's
 * own: a planted package whose exports map writes its broad pattern, `./*`, before narrower ones
 * that withhold their subpaths, as effect's does (`./internal/*`, and a longer key of the same
 * base), a pattern whose target holds two stars, and a subpath the broad pattern's star would match
 * empty; and a host whose imports map writes its broad pattern before a narrower one that
 * withholds. Each specifier is resolved by the walk and by Node (`import.meta.resolve` in a process
 * of its own, from the host's folder): both give the same file, or both refuse it.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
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
 * rather than to nothing.
 */
const tree = {
  "host/lib/a.js": "export const a = 1;\n",
  "host/lib/hidden/b.js": "export const b = 1;\n",
  "host/main.mjs": "export {};\n",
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
  "host/package.json": JSON.stringify({
    imports: { "#p/*": "./lib/*.js", "#p/hidden/*": null },
    name: "host",
  }),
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
  "#p/a",
  "#p/hidden/b",
] as const;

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
              box: "a package whose exports write a broad pattern before narrower ones that withhold, and a host whose imports do",
              caseHang: Duration.seconds(120),
              coverage: requiredInSpace<(typeof specifiers)[number]>(specifiers),
              generator: (source) => ({ specifier: source.draw(element(specifiers)) }),
              literal: Formatter.format,
              oracle: {
                kind: "second-implementation",
                name: "Node's own resolver, import.meta.resolve from the host's folder",
              },
              suite: "tools/node-resolve",
            },
            ({ specifier }, c) =>
              Effect.gen(function* againstNode() {
                const node = yield* Effect.sync(() =>
                  spawnSync(
                    process.execPath,
                    [
                      "--input-type=module",
                      "-e",
                      "process.stdout.write(import.meta.resolve(process.argv[1]))",
                      specifier,
                    ],
                    { cwd: host, encoding: "utf8" },
                  ),
                );

                c.note(specifier);
                assert.deepStrictEqual(
                  nodeResolve(specifier, from),
                  node.status === 0
                    ? { kind: "module", module: realpathSync(fileURLToPath(node.stdout)) }
                    : { kind: "unresolved" },
                );
              }),
          ),
        );
      }),
    ),
  );
});
