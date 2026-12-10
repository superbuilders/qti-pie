/**
 * The modules a Node process loads from plate and ledger hold no DOM: each package's Node program
 * (`tsconfig.node.json`, which its `typecheck` script checks beside its own) is checked as a Node
 * consumer checks it, `lib` `esnext` and no DOM, Node's types alone, resolved as a bundler resolves
 * (the `import`, `types` and `default` conditions, no `browser`), as metis's converters, which
 * extend the toolchain's base (`@bjornpagen/devtools/tsconfig.base.json`), are. A DOM global a
 * module one of them reaches names, such as `HTMLElement` or `CustomElementRegistry`, fails that
 * typecheck, as it fails the consumer's.
 *
 * What the typecheck cannot see, this suite holds:
 *
 * - Plate's Node program names every script entry of plate's exports map but its page entries
 *   ({@link pageEntries}), so an entry added to the map is a Node entry until it is stated a
 *   page's, with its reason;
 * - Neither program's files, as the compiler lists them, hold a DOM library: a module that writes
 *   `/// <reference lib="dom" />` (plate's custom interaction frame's boot does) would give every
 *   module of the program the DOM, and its globals would typecheck. A program planted with that
 *   module is found.
 *
 * Ledger's Node program is every module of its `src/` but its tests, as its exports map (`./*`)
 * gives each.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Array as Arr, Duration, Effect, Formatter, Schema } from "effect";

/**
 * The repository's root.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * Plate's folder.
 */
const plate = path.join(root, "packages", "plate");

/**
 * TypeScript's compiler, the root's: its package's exports map gives no subpath of it.
 */
const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");

/**
 * The entries of plate's exports map that a page, or a React tree, loads, each with why a Node
 * process does not load it alone: every other script entry is a Node entry.
 */
const pageEntries: ReadonlyMap<string, string> = new Map([
  ["./alpha", "Alpha's renderers, server components whose renderers import their islands"],
  ["./alpha/math-entry/island", "the math field's island, a client component"],
  ["./alpha/math-entry/statics", "MathLive's static elements taken silent, a page's module"],
  ["./test/modules", "the table of every entry, the page's among them, a JavaScript module"],
  ["./ui", "the server component `<Item>`, whose renderers import every island"],
  ["./ui/client", "the client entry"],
  ["./ui/hotspot", "the Hotspot's island, a client component"],
  ["./ui/pci-frame", "the custom interaction's frame page, which references the DOM library"],
  ["./ui/responses", "the responses context, a client module"],
]);

/**
 * The Node programs, each by its tsconfig's path under the root.
 */
const nodePrograms = [
  "packages/plate/tsconfig.node.json",
  "packages/ledger/tsconfig.node.json",
] as const;

/**
 * A Node program, by its tsconfig's path under the root.
 */
type NodeProgramPath = (typeof nodePrograms)[number];

/**
 * The part of plate's manifest this suite reads.
 */
const Manifest = Schema.Struct({ exports: Schema.Record(Schema.String, Schema.String) });

/**
 * The part of a Node program's tsconfig this suite reads.
 */
const NodeProgram = Schema.Struct({ files: Schema.Array(Schema.String) });

/**
 * Read a JSON file under the root and decode it.
 *
 * @param schema What it holds.
 * @param file Its path under the root.
 * @returns What it holds.
 */
const readJson = <A>(schema: Schema.Codec<A>, file: string): A =>
  Schema.decodeUnknownSync(schema)(JSON.parse(readFileSync(path.join(root, file), "utf-8")));

/**
 * A DOM library's base name: `lib.dom.d.ts`, `lib.dom.iterable.d.ts`,
 * `lib.dom.asynciterable.d.ts`, or a worker's.
 */
const domLibrary = regex("^lib\\.(dom|webworker)(\\..*)?\\.d\\.ts$", "u");

/**
 * The leading `./` of a target in an exports map.
 */
const relative = regex("^\\./", "u");

/**
 * The files of a program as the compiler lists them, without checking it.
 *
 * @param tsconfig The program's tsconfig, by absolute path.
 * @returns The files, each by absolute path.
 */
const filesOf = (tsconfig: string): readonly string[] => {
  const run = spawnSync(process.execPath, [tsc, "--listFilesOnly", "-p", tsconfig], {
    encoding: "utf-8",
    maxBuffer: 268_435_456,
  });

  assert.strictEqual(run.status, 0, `${run.stdout}${run.stderr}`);

  return Arr.filter(run.stdout.split("\n"), (line) => line.length > 0);
};

/**
 * The DOM libraries a program's files hold ({@link domLibrary}), by base name.
 *
 * @param files The program's files.
 * @returns The DOM libraries among them.
 */
const domLibrariesIn = (files: readonly string[]): readonly string[] =>
  Arr.filter(
    Arr.map(files, (file) => path.basename(file)),
    (name) => domLibrary.test(name),
  );

describe("the Node programs", () => {
  it("name every script entry of plate's exports map but its page entries", () => {
    const entries = Object.entries(readJson(Manifest, "packages/plate/package.json").exports);
    const scripts = Arr.filter(entries, ([, target]) => !target.endsWith(".css"));

    for (const entry of pageEntries.keys()) {
      assert.isTrue(
        Arr.some(scripts, ([subpath]) => subpath === entry),
        `${entry} is stated a page entry but plate's exports map gives no script entry of it`,
      );
    }

    assert.deepStrictEqual(
      readJson(NodeProgram, "packages/plate/tsconfig.node.json").files,
      Arr.map(
        Arr.filter(scripts, ([subpath]) => !pageEntries.has(subpath)),
        ([, target]) => target.replace(relative, ""),
      ),
      "plate's Node program names each Node entry, in the map's order; state an entry a page's, with its reason, in pageEntries",
    );
  });

  it.effect("hold no DOM library", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "each Node program, plate's and ledger's",
          caseHang: Duration.seconds(60),
          coverage: requiredInSpace<NodeProgramPath>(nodePrograms),
          generator: (source) => ({ tsconfig: source.draw(element(nodePrograms)) }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "the TypeScript compiler's own list of a program's files",
          },
          suite: "tools/node-programs",
        },
        ({ tsconfig }, c) =>
          Effect.sync(() => {
            const files = filesOf(path.join(root, tsconfig));

            c.note(tsconfig);
            assert.isTrue(
              Arr.some(files, (file) => file.endsWith("lib.esnext.d.ts")),
              `${tsconfig} holds ESNext's library`,
            );
            assert.deepStrictEqual(domLibrariesIn(files), [], tsconfig);
          }),
      ),
    ),
  );

  it.effect("find the DOM library a module planted in plate's Node program references", () =>
    Effect.acquireUseRelease(
      Effect.sync(() => mkdtempSync(path.join(os.tmpdir(), "node-programs-"))),
      (folder) =>
        Effect.sync(() => {
          const planted = path.join(folder, "tsconfig.json");

          writeFileSync(
            planted,
            JSON.stringify({
              extends: path.join(plate, "tsconfig.node.json"),
              files: [
                path.join(plate, "src/alpha/math-entry/field.ts"),
                path.join(plate, "src/ui/portable-custom/frame-boot.ts"),
              ],
            }),
          );
          assert.include(domLibrariesIn(filesOf(planted)), "lib.dom.d.ts");
        }),
      (folder) => Effect.sync(() => rmSync(folder, { force: true, recursive: true })),
    ),
  );
});
