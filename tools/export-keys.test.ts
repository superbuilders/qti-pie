/**
 * Each package names its modules in one form: every export key whose target is a module (`.ts`,
 * `.tsx`) either carries its target's extension or none does. qti-pie's packages that mirror their
 * file names keep the extension (`@qti-pie/crust/regex.ts`, `@qti-pie/qti/qti/limits.schema.ts`);
 * plate names its entries without it (`@qti-pie/plate/ui`). A package that mixed the two forms gave
 * its importers two spellings of one convention, the defect the codemod's extensionless schema keys
 * brought into qti and processing; this refuses it. A stylesheet or other asset key keeps its own
 * extension and is no module; the package's own entry, `.`, names no file.
 *
 * Each schema module's export (`./x.schema.ts`) has its generated pair beside it
 * (`./x.schema.g.js`, the module `grizzle generate` writes, its types and its code), unless a
 * pattern key (`./*`) exports both: a consumer of a schema module imports its generated module, and
 * a manifest a codemod copies as given must name it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * The repository's root.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * A module's file extensions.
 */
const moduleExtensions = [".ts", ".tsx"] as const;

/**
 * Each package's manifest path and its exports whose target is a module, by key and target.
 */
const manifests = readdirSync(path.join(root, "packages"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => path.join(root, "packages", entry.name, "package.json"))
  .flatMap((file) => {
    const read: unknown = JSON.parse(readFileSync(file, "utf8"));
    const exports =
      typeof read === "object" && read !== null && "exports" in read ? read.exports : undefined;
    const modules =
      typeof exports === "object" && exports !== null
        ? Object.entries(exports).flatMap(([key, target]) =>
            key !== "." &&
            typeof target === "string" &&
            moduleExtensions.some((extension) => target.endsWith(extension))
              ? [{ key, target }]
              : [],
          )
        : [];

    return [{ file: path.relative(root, file), modules }];
  });

/**
 * Each package's export keys, as written.
 */
const keysOf = (file: string): readonly string[] => {
  const read: unknown = JSON.parse(readFileSync(path.join(root, file), "utf8"));
  const exports =
    typeof read === "object" && read !== null && "exports" in read ? read.exports : undefined;

  return typeof exports === "object" && exports !== null ? Object.keys(exports) : [];
};

/**
 * Whether a module's key carries its target's extension.
 *
 * @param entry - The export's key and target.
 * @returns Whether the key ends in the target's extension.
 */
const carriesExtension = ({ key, target }: { readonly key: string; readonly target: string }) =>
  key.endsWith(path.extname(target));

describe("export keys", () => {
  it("name every module of one package in one form, with its extension or without", () => {
    const mixed = manifests.flatMap(({ file, modules }) => {
      const withExtension = modules.filter(carriesExtension).map(({ key }) => key);
      const without = modules.filter((entry) => !carriesExtension(entry)).map(({ key }) => key);

      return withExtension.length > 0 && without.length > 0
        ? [`${file}: with its extension ${withExtension.join(", ")}; without ${without.join(", ")}`]
        : [];
    });

    assert.deepStrictEqual(mixed, []);
  });

  it("give every schema module's export its generated pair", () => {
    const unpaired = manifests.flatMap(({ file }) => {
      const keys = keysOf(file);
      const patterned = keys.includes("./*");

      return patterned
        ? []
        : keys
            .filter((key) => key.endsWith(".schema.ts"))
            .filter((key) => !keys.includes(`${key.slice(0, -".ts".length)}.g.js`))
            .map((key) => `${file}: ${key} has no ${key.slice(0, -".ts".length)}.g.js`);
    });

    assert.deepStrictEqual(unpaired, []);
  });
});
