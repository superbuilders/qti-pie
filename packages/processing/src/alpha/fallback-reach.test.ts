/**
 * The TimeBack fallbacks reach TimeBack's exports alone (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`): no module that states itself one of them is in the static
 * import closure of any export of this package but `./alpha/timeback-repairs.ts`, the fallbacks as
 * repairs a converter writes into the content. So the core, and every host that compiles through it
 * (AlphaTest's graders, pantry's admission, TimeBack's grading service through
 * `./alpha/service.ts`), reads none of them, whatever a document writes. A module
 * states itself a TimeBack fallback by citing the reading's id, as each one's documentation does.
 *
 * And an item is compiled only by the core's own entry: no module but the core's compile names the
 * compile that takes another operator registry, and none but the registry builds one, so no
 * export of this package compiles an item any other way, and an item no repair was written into is
 * judged as QTI 3.0.1 judges it.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Schema } from "effect";

/**
 * The package's folder.
 */
const packageRoot = fileURLToPath(new URL("../../", import.meta.url));

/**
 * The id every TimeBack fallback's module cites.
 */
const fallbackReading = "census-retired-timeback-fallbacks";

/**
 * A static import's or re-export's specifier.
 */
const specifier = regex("(?:import|export)\\s(?:[^;]*?\\sfrom\\s*)?[\"']([^\"']+)[\"']", "g");

/**
 * The file a specifier names from a module, where it is this package's own.
 *
 * @param from - The importing module's path.
 * @param written - The specifier.
 * @returns The file, or `undefined` for another package's.
 */
const resolved = (from: string, written: string): string | undefined => {
  if (written.startsWith("#processing/")) {
    return path.join(packageRoot, "src", written.slice("#processing/".length));
  }

  return written.startsWith(".")
    ? path.normalize(path.join(path.dirname(from), written))
    : undefined;
};

/**
 * Every module of this package in the static import closure of some files.
 *
 * @param entries - The files.
 * @returns The modules, each with its source.
 */
const closureOf = (entries: readonly string[]): ReadonlyMap<string, string> => {
  const sources = new Map<string, string>();
  const pending = [...entries];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (sources.has(next)) {
      continue;
    }

    const source = readFileSync(next, "utf8");
    sources.set(next, source);
    for (const match of source.matchAll(specifier)) {
      const file = resolved(next, match[1] ?? "");
      if (file !== undefined) {
        pending.push(file);
      }
    }
  }

  return sources;
};

/**
 * TimeBack's export: its fallbacks as repairs of the content.
 */
const timeBackExports: ReadonlySet<string> = new Set(["./alpha/timeback-repairs.ts"]);

/**
 * The files of every export of this package but TimeBack's. A schema module's generated pair (its
 * `.schema.g.js` key, a `types` and `default` condition) is grizzle's output of the schema module,
 * whose own key the map lists beside it, so the pair adds no source of the package's own to the
 * closure and is not read.
 */
const coreEntries = (): readonly string[] => {
  const { exports } = Schema.decodeUnknownSync(
    Schema.Struct({
      exports: Schema.Record(
        Schema.String,
        Schema.Union([
          Schema.String,
          Schema.Struct({ default: Schema.String, types: Schema.String }),
        ]),
      ),
    }),
  )(JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")));

  return Object.entries(exports).flatMap(([name, file]) =>
    timeBackExports.has(name) || typeof file !== "string" ? [] : [path.join(packageRoot, file)],
  );
};

describe("the TimeBack fallbacks", () => {
  it("are reached from TimeBack's exports alone, never from the core's", () => {
    const entries = coreEntries();
    assert.isAbove(entries.length, 1, "the core's exports");

    const reached = closureOf(entries);
    assert.isTrue(
      reached.has(path.join(packageRoot, "src/registry.ts")),
      "the closure holds the registry",
    );

    const fallbacks = [...reached]
      .filter(([, source]) => source.includes(fallbackReading))
      .map(([file]) => file.slice(packageRoot.length));

    assert.deepStrictEqual(fallbacks, [], "a TimeBack fallback the core reaches");
  });

  it("are found by the same closure from TimeBack's repairs, so the check can see one", () => {
    const repairs = closureOf([path.join(packageRoot, "src/alpha/timeback-repairs.ts")]);
    assert.isTrue(
      [...repairs.values()].some((source) => source.includes(fallbackReading)),
      "TimeBack's repairs reach its fallbacks",
    );
  });
});

/**
 * Every module of this package's sources but its tests and their support, with its source.
 *
 * @returns The modules.
 */
const sourceModules = (): ReadonlyMap<string, string> =>
  new Map(
    readdirSync(path.join(packageRoot, "src"), { recursive: true, withFileTypes: true })
      .filter(
        (entry) => entry.isFile() && (entry.name.endsWith(".ts") || entry.name.endsWith(".js")),
      )
      .map((entry) => path.join(entry.parentPath, entry.name))
      .filter(
        (file) =>
          !file.endsWith(".test.ts") &&
          !file.startsWith(path.join(packageRoot, "src/test/")) &&
          !file.startsWith(path.join(packageRoot, "src/alpha/test/")),
      )
      .map((file) => [file.slice(packageRoot.length), readFileSync(file, "utf8")] as const),
  );

describe("an item's compile", () => {
  it("is the core's own entry's alone: nothing else compiles against another registry", () => {
    const modules = sourceModules();
    assert.isTrue(modules.has("src/compile/document.ts"), "the core's compile is found");

    const naming = (name: string): readonly string[] =>
      [...modules].filter(([, source]) => source.includes(name)).map(([file]) => file);
    assert.deepStrictEqual(naming("compileItemOver"), ["src/compile/document.ts"]);
    assert.deepStrictEqual(naming("customOperatorIn("), ["src/registry.ts"]);
  });
});
