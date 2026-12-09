/**
 * The module graph that keeps the composition out of every process that reads the grammar:
 * production's grammar is read from its stored data (`#pantry/grammar/production.ts`), so no module
 * pantry exports reaches a generator that composes it or the vocabulary inventory the generators
 * read, and the generator that writes the stored data (`#pantry/grammar/production.generate.ts`)
 * reaches no module that reads it, so a stale or missing file never feeds its own regeneration.
 *
 * The oracle is the static value-import closure of each module, read by the one reader of a
 * module's imports (`#pantry/test/module-imports.ts`), through `#pantry/*`: a statement wholly
 * `import type` or `export type` brings no value in, and every other static import does. A dynamic
 * `import()` loads only when it runs, so it is no load of the module that holds it.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import { moduleImports } from "#pantry/test/module-imports.ts";

/**
 * The `src` folder, where `#pantry/<x>` resolves to `src/<x>`.
 */
const sourceRoot = path.resolve(import.meta.dirname, "..");

/**
 * The modules that compose the grammar, or that read the vocabulary inventory to: none of them is
 * loaded by a process that reads the stored grammar.
 */
const composing = [
  "grammar/attributes.ts",
  "grammar/compose.ts",
  "grammar/facets.ts",
  "grammar/production.generate.ts",
  "grammar/references.ts",
  "vocab/inventory/attributes.ts",
  "vocab/inventory/extensions.ts",
  "vocab/inventory/models.ts",
  "vocab/inventory/vocabularies.ts",
  "vocab/open-attributes.ts",
] as const;

/**
 * The modules pantry's `"exports"` map lists, relative to `src`, but its test support
 * (`src/test/`), which other packages' tests load beside the generators they test with: what a
 * process outside the package loads to serve.
 */
const exported = Object.values(
  Schema.decodeUnknownSync(
    Schema.fromJsonString(Schema.Struct({ exports: Schema.Record(Schema.String, Schema.String) })),
  )(readFileSync(path.join(sourceRoot, "..", "package.json"), "utf8")).exports,
)
  .map((target) => path.relative(sourceRoot, path.resolve(sourceRoot, "..", target)))
  .filter((file) => !file.startsWith("test/"));

/**
 * Read the modules a module's values load, through `#pantry/*`, itself included, each with the
 * module that first imports it.
 *
 * @param root - The module, relative to `src`.
 * @returns Each module reached, by path relative to `src`, with its importer.
 */
const closureOf = (root: string): ReadonlyMap<string, string> => {
  const reached = new Map<string, string>([[root, root]]);
  const unread = [root];
  for (let file = unread.pop(); file !== undefined; file = unread.pop()) {
    const source = file.endsWith(".ts") ? readFileSync(path.join(sourceRoot, file), "utf8") : "";
    for (const { form, specifier } of moduleImports(source)) {
      if (form === "value" && specifier.startsWith("#pantry/")) {
        const next = specifier.slice("#pantry/".length);
        if (!reached.has(next)) {
          reached.set(next, file);
          unread.push(next);
        }
      }
    }
  }

  return reached;
};

/**
 * Spell how a closure reaches a module: the chain of importers from its root.
 *
 * @param closure - The closure.
 * @param file - A module it reaches.
 * @returns The chain, `root -> ... -> file`.
 */
const chainOf = (closure: ReadonlyMap<string, string>, file: string): string => {
  const chain = [file];
  for (let at = closure.get(file); at !== undefined && at !== chain[0]; at = closure.get(at)) {
    chain.unshift(at);
  }

  return chain.join(" -> ");
};

describe("the stored grammar's module graph", () => {
  it("lets no module pantry exports load a generator or the vocabulary inventory", () => {
    const reaching = exported.flatMap((root) => {
      const closure = closureOf(root);

      return composing.flatMap((file) => (closure.has(file) ? [chainOf(closure, file)] : []));
    });

    assert.deepStrictEqual(
      reaching,
      [],
      "A process that reads the grammar would load the composition: read the value from the stored grammar (#pantry/grammar/production.ts), or move a constant the generators state into a module that reads no vocabulary.",
    );
  });

  it("lets the generator that writes the stored grammar load no module that reads it", () => {
    const closure = closureOf("grammar/production.generate.ts");

    assert.isFalse(
      closure.has("grammar/production.ts"),
      `The stored grammar's generator reads the stored grammar (${chainOf(closure, "grammar/production.ts")}), so a stale file would feed its own regeneration. Read the generators' own values instead.`,
    );
  });
});
