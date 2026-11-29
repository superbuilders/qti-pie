/**
 * The dated TimeBack fallbacks reach TimeBack's entry alone (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): no module that states itself one of them is in the static import
 * closure of any export of this package but `./alpha/timeback.ts`. So the core, and every host that
 * compiles through it (AlphaTest's graders, pantry's admission), reads none of them, whatever a
 * document writes, and their removal by `removeLegacyMaximumBy` is the removal of modules only
 * TimeBack's entry imports. A module states itself a dated fallback by citing the reading's id, as
 * each one's documentation does.
 */
import { readFileSync } from "node:fs";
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
 * The id every dated fallback's module cites.
 */
const datedReading = "dated-timeback-fallbacks";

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
    if (!sources.has(next)) {
      const source = readFileSync(next, "utf8");
      sources.set(next, source);
      for (const match of source.matchAll(specifier)) {
        const file = resolved(next, match[1] ?? "");
        if (file !== undefined) {
          pending.push(file);
        }
      }
    }
  }

  return sources;
};

/**
 * The files of every export of this package but TimeBack's entry.
 */
const coreEntries = (): readonly string[] => {
  const { exports } = Schema.decodeUnknownSync(
    Schema.Struct({ exports: Schema.Record(Schema.String, Schema.String) }),
  )(JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")));

  return Object.entries(exports).flatMap(([name, file]) =>
    name === "./alpha/timeback.ts" ? [] : [path.join(packageRoot, file)],
  );
};

describe("the dated TimeBack fallbacks", () => {
  it("are reached from TimeBack's entry alone, never from the core's exports", () => {
    const entries = coreEntries();
    assert.isAbove(entries.length, 1, "the core's exports");

    const reached = closureOf(entries);
    assert.isTrue(
      reached.has(path.join(packageRoot, "src/registry.ts")),
      "the closure holds the registry",
    );

    const dated = [...reached]
      .filter(([, source]) => source.includes(datedReading))
      .map(([file]) => file.slice(packageRoot.length));

    assert.deepStrictEqual(dated, [], "a dated fallback the core reaches");
  });

  it("are found by the same closure from TimeBack's entry, so the check can see one", () => {
    const timeBack = closureOf([path.join(packageRoot, "src/alpha/timeback.ts")]);
    assert.isTrue(
      [...timeBack.values()].some((source) => source.includes(datedReading)),
      "TimeBack's entry reaches its dated fallbacks",
    );
  });
});
