/**
 * Run crust in a realm a browser could be, and print what it gives: `node --experimental-vm-modules
 * tools/crust-realm.ts [<plant JSON>]`. The realm is a `node:vm` context holding the web platform's
 * globals Node also has ({@link webGlobals}) and none of Node's own: no `Buffer`, no `process`, no
 * `global`, no `require`. Into it the work module (`#tools/crust-workload.ts`) is loaded with every
 * module it reaches, crust's and its dependencies' (effect, arkregex, saxes and its xmlchars,
 * grizzle-text), each resolved as the module-graph walk resolves it (`nodeResolve` in
 * `#tools/module-graph.ts`), compiled in the realm: TypeScript stripped of its types, an ECMAScript
 * module as one, a CommonJS module under a wrapper of its own whose `require` loads through the
 * same resolution, JSON parsed by the realm. A load of a Node builtin is refused, as a browser has
 * none. It then does the work on the document's bytes and prints, as JSON, what the work gave and
 * what the realm holds of `Buffer`, `process` and `global` (`typeof` of each, read in the realm).
 *
 * The plant, given as its one argument, maps a module's real path to a line appended to its source,
 * so a test can show a module crust loads that calls `Buffer` failing here.
 *
 * @module
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";
import { Data, Effect, Schema } from "effect";
import { nodeResolve } from "#tools/module-graph.ts";

/**
 * A load the realm cannot make: a Node builtin, which a browser has none of, or a specifier the
 * walk's resolution does not resolve.
 */
class RealmRefusal extends Data.TaggedError("RealmRefusal")<{
  readonly from: string;
  readonly specifier: string;
}> {
  override get message() {
    return `${this.from} loads ${this.specifier}, which a browser cannot load: a Node builtin or a specifier no package resolves`;
  }
}

/**
 * The globals of the web platform that Node also has, as a browser's window holds them: the realm's
 * whole host, so nothing of Node's own (`Buffer`, `process`, `global`, `require`) is in it.
 */
const webGlobals = [
  "AbortController",
  "AbortSignal",
  "DOMException",
  "Event",
  "EventTarget",
  "TextDecoder",
  "TextEncoder",
  "URL",
  "URLSearchParams",
  "atob",
  "btoa",
  "clearInterval",
  "clearTimeout",
  "console",
  "crypto",
  "performance",
  "queueMicrotask",
  "setInterval",
  "setTimeout",
  "structuredClone",
] as const;

/**
 * The plant's shape: a module's real path to the line appended to its source.
 */
const Plant = Schema.Record(Schema.String, Schema.String);

/**
 * The work module, the realm's one root.
 */
const workload = realpathSync(fileURLToPath(new URL("crust-workload.ts", import.meta.url)));

/**
 * The `type` of the package a folder sits in, as Node reads it: its nearest `package.json`'s,
 * `commonjs` where it states none or no folder above holds one.
 *
 * @param folder The folder.
 * @returns The type.
 */
const packageTypeOf = (folder: string): string => {
  const manifest = path.join(folder, "package.json");

  if (existsSync(manifest)) {
    return (
      Schema.decodeUnknownSync(Schema.Struct({ type: Schema.optional(Schema.String) }))(
        JSON.parse(readFileSync(manifest, "utf-8")),
      ).type ?? "commonjs"
    );
  }

  const parent = path.dirname(folder);

  return parent === folder ? "commonjs" : packageTypeOf(parent);
};

/**
 * How a module is compiled: JSON, CommonJS or an ECMAScript module, by its extension and, for
 * `.js`, its package's `type` ({@link packageTypeOf}), as Node reads it.
 *
 * @param file The module's real path.
 * @returns Its kind.
 */
const kindOf = (file: string): "cjs" | "esm" | "json" => {
  if (file.endsWith(".json")) {
    return "json";
  }

  if (
    file.endsWith(".cjs") ||
    (file.endsWith(".js") && packageTypeOf(path.dirname(file)) !== "module")
  ) {
    return "cjs";
  }

  return "esm";
};

/**
 * The own enumerable properties of a CommonJS module's exports, as its named exports: none where
 * they are no object or function.
 *
 * @param exports The exports.
 * @returns Their names and values.
 */
const entriesOf = (exports: unknown): readonly (readonly [string, unknown])[] =>
  (typeof exports === "object" && exports !== null) || typeof exports === "function"
    ? Object.entries(exports)
    : [];

/**
 * What the work module exports, as the realm's namespace holds it.
 */
interface WorkModule {
  readonly document: string;
  readonly work: (bytes: readonly number[]) => unknown;
}

/**
 * Whether a namespace is the work module's ({@link WorkModule}).
 *
 * @param namespace The namespace.
 * @returns Whether it exports the document and the work.
 */
const isWorkModule = (namespace: object): namespace is WorkModule =>
  "document" in namespace &&
  typeof namespace.document === "string" &&
  "work" in namespace &&
  typeof namespace.work === "function";

/**
 * Load the work module and everything it reaches into a fresh realm, do the work there and say
 * what it gave.
 *
 * @param plant Lines appended to some modules' sources, by real path.
 * @returns What the work gave, and what the realm holds of Node's globals.
 */
const inRealm = Effect.fn("crustRealm.run")(function* inRealm(
  plant: Readonly<Record<string, string>>,
) {
  const context = vm.createContext(
    Object.fromEntries(webGlobals.map((name) => [name, globalThis[name]])),
  );
  const sourceOf = (file: string) =>
    `${readFileSync(file, "utf-8")}${plant[file] === undefined ? "" : `\n${plant[file]}\n`}`;
  const resolved = (specifier: string, from: string, asked: "import" | "require"): string => {
    const resolution = nodeResolve(specifier, from, asked);

    if (resolution.kind !== "module") {
      throw new RealmRefusal({ from, specifier });
    }

    return realpathSync(resolution.module);
  };
  const commonJs = new Map<string, { exports: unknown }>();
  const requireFrom =
    (from: string) =>
    (specifier: string): unknown =>
      loadCommonJs(resolved(specifier, from, "require")).exports;
  const loadCommonJs = (file: string): { exports: unknown } => {
    const known = commonJs.get(file);

    if (known !== undefined) {
      return known;
    }

    const record: { exports: unknown } = { exports: {} };
    const source =
      kindOf(file) === "json" ? `module.exports = ${readFileSync(file, "utf-8")};` : sourceOf(file);
    commonJs.set(file, record);
    Reflect.apply(
      vm.compileFunction(source, ["exports", "require", "module", "__filename", "__dirname"], {
        filename: file,
        parsingContext: context,
      }),
      undefined,
      [record.exports, requireFrom(file), record, file, path.dirname(file)],
    );

    return record;
  };
  const modules = new Map<string, vm.Module>();
  const moduleOf = (file: string): vm.Module => {
    const known = modules.get(file);

    if (known !== undefined) {
      return known;
    }

    const kind = kindOf(file);
    const made =
      kind === "esm"
        ? new vm.SourceTextModule(
            file.endsWith(".ts") ? stripTypeScriptTypes(sourceOf(file)) : sourceOf(file),
            {
              context,
              identifier: file,
              importModuleDynamically: (specifier) => moduleOf(resolved(specifier, file, "import")),
              initializeImportMeta: (meta) => {
                meta.url = pathToFileURL(file).href;
              },
            },
          )
        : new vm.SyntheticModule(
            ["default", ...entriesOf(loadCommonJs(file).exports).map(([name]) => name)],
            function exportsOf() {
              const { exports } = loadCommonJs(file);
              this.setExport("default", exports);
              for (const [name, value] of entriesOf(exports)) {
                this.setExport(name, value);
              }
            },
            { context, identifier: file },
          );
    modules.set(file, made);

    return made;
  };
  const root = moduleOf(workload);

  yield* Effect.promise(() =>
    root.link((specifier, referencing) =>
      moduleOf(resolved(specifier, referencing.identifier, "import")),
    ),
  );
  yield* Effect.promise(() => root.evaluate());

  const namespace = root.namespace;

  if (!isWorkModule(namespace)) {
    return yield* new RealmRefusal({ from: workload, specifier: "its own exports" });
  }

  const globals: unknown = vm.runInContext(
    "({ Buffer: typeof Buffer, global: typeof global, process: typeof process })",
    context,
  );

  return {
    globals,
    worked: namespace.work([...new TextEncoder().encode(namespace.document)]),
  };
});

const [plantText] = process.argv.slice(2);
const plant = Schema.decodeUnknownSync(Plant)(JSON.parse(plantText ?? "{}"));

process.stdout.write(`${JSON.stringify(await Effect.runPromise(inRealm(plant)))}\n`);
