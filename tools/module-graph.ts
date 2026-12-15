/**
 * Module graphs read from the repository's root: every static import of every module, the closure
 * of what loads at run time, and the modules a page loads. It is the one reader of plate's graph,
 * for the lint config, which derives the modules a page loads as it loads (`plateClientModules` in
 * `oxlint.config.ts`), and for the root's suite that holds plate's graph to its rules
 * (`#tools/module-graph.test.ts`); and the one reader of crust's run time, which the root's suite
 * holds to loading no module that names Node's `Buffer` (`#tools/crust-runtime.test.ts`).
 *
 * {@link readImports} parses a module with Oxc's parser (`oxc-parser`, a devDependency of the
 * repository's root alone, so no consumer of plate installs it) and reads every top-level `import`
 * declaration and every `export … from`, and the loads its code makes at run time beyond them: a
 * dynamic `import(…)` and a CommonJS `require(…)` of a written specifier, `module.require(…)`,
 * `process.getBuiltinModule(…)` and `createRequire(…)(…)` among them. A module that does not parse,
 * a declaration it does not classify, a load of a specifier its code computes, and a `require`
 * function `createRequire` makes and the code keeps are reported as unreadable, never skipped, so a
 * check that reads a module's imports fails on a form of import the reader does not know instead of
 * passing it. A host's walk of plate ({@link hostClosure}) follows every load a bundler follows,
 * through plate's imports map as the build's conditions choose, as does crust's run time; so the
 * modules a page loads are derived from the page builds' walks, and refused, not shortened, where a
 * walk cannot read a line or follow a specifier. Plate's graph of declarations ({@link
 * valueClosure}) follows declarations alone, as a React Server Components bundler cuts a page's
 * graph.
 *
 * A declaration loads its module at run time unless it is type-only as a whole (`import type`,
 * `export type`): under `verbatimModuleSyntax`, `import { type A } from "x"` is kept as
 * `import {} from "x"`.
 *
 * @module
 */
import { regex } from "arkregex";
import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isBuiltin } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Array as Arr, Effect, Option, Order, Record, Result, Schema, String as Str } from "effect";
import { parseSync, Visitor } from "oxc-parser";
import type { Argument, Program } from "oxc-parser";

/**
 * One name a declaration imports or re-exports.
 */
interface ImportedName {
  /**
   * The name before `as`; `default` for a default import, and `*` for a namespace import or an
   * `export *`.
   */
  readonly name: string;
  /**
   * Whether this name alone is type-only, as `A` is in `import { type A } from "x"`.
   */
  readonly typeOnly: boolean;
}

/**
 * One static `import` declaration, or one `export … from`.
 */
interface StaticImport {
  /**
   * The line the declaration starts on, from 1.
   */
  readonly line: number;
  /**
   * The names it imports, in source order; empty for a bare `import "…"`.
   */
  readonly names: readonly ImportedName[];
  /**
   * The module specifier, without its quotes.
   */
  readonly specifier: string;
  /**
   * Whether the whole declaration is type-only (`import type`, `export type`).
   */
  readonly typeOnly: boolean;
}

/**
 * One load a module's code makes at run time beside its declarations: a dynamic `import(…)` or a
 * CommonJS `require(…)` of a written specifier, `module.require(…)`, `process.getBuiltinModule(…)`
 * and `createRequire(…)(…)` among them.
 */
interface RuntimeLoad {
  /**
   * How the code asks for the module: by a dynamic `import(…)`, or by a `require` (`require`,
   * `module.require`, `createRequire(…)(…)`, and `process.getBuiltinModule`, which loads a
   * built-in).
   */
  readonly form: "dynamic import" | "require";
  /**
   * The line the load is written on, from 1.
   */
  readonly line: number;
  /**
   * The names the code takes from the loaded module, where it destructures it at once
   * (`const { a, b } = await import("…")`); none where it holds the module whole or reads it any
   * other way, so its names are not known.
   */
  readonly names: Option.Option<readonly string[]>;
  /**
   * The module specifier, without its quotes.
   */
  readonly specifier: string;
}

/**
 * What {@link readImports} reads from one module.
 */
interface ModuleImports {
  readonly imports: readonly StaticImport[];
  readonly loads: readonly RuntimeLoad[];
  /**
   * The lines of the `import` and `export` declarations it could not classify, and of the loads
   * whose specifier its code computes.
   */
  readonly unreadable: readonly number[];
}

/**
 * How a module is parsed: as TypeScript, as TypeScript with JSX, as JavaScript with JSX, or as
 * JavaScript, ES module or CommonJS as its syntax says.
 */
type Language = "js" | "jsx" | "ts" | "tsx";

/**
 * The prefix of plate's own import alias, which resolves to its `src/`.
 */
const plateAlias = "#plate/";

/**
 * Whether a value the parser or a manifest gives is text: a literal's written string, or a path
 * where a manifest could also hold a condition object.
 */
const isText = Schema.is(Schema.String);

/**
 * One statement of a module, as Oxc's parser gives it.
 */
type Statement = Program["body"][number];

/**
 * A name an `import { … }` or `export { … } from` names in the module it loads: an identifier, or
 * a string literal (`import { "a-b" as c }`).
 */
type ModuleName = Extract<
  Statement,
  { type: "ExportNamedDeclaration" }
>["specifiers"][number]["local"];

/**
 * What reading one statement gives: a declaration, a declaration that does not read, or nothing
 * to read (any other statement, a local export among them).
 */
type Reading =
  | { readonly kind: "import"; readonly value: Omit<StaticImport, "line"> }
  | { readonly kind: "none" }
  | { readonly kind: "unreadable" };

/**
 * The reading of a statement that imports nothing.
 */
const none: Reading = { kind: "none" };

/**
 * The reading of a declaration the reader does not classify.
 */
const notRead: Reading = { kind: "unreadable" };

/**
 * Give the name a specifier names in the module it loads.
 *
 * @param name The specifier's imported or local name.
 * @returns The identifier's name, or the string literal's value.
 */
const nameOf = (name: ModuleName): string => (name.type === "Literal" ? name.value : name.name);

/**
 * Read one statement of a module.
 *
 * @param statement The statement.
 * @returns The declaration it is, nothing for a statement that loads no module, and unreadable for
 *   `import x = require("…")` and `export import x = require("…")`, which the reader does not
 *   classify.
 */
const readingOf = (statement: Statement): Reading => {
  if (statement.type === "ImportDeclaration") {
    return {
      kind: "import",
      value: {
        names: statement.specifiers.map((specifier) =>
          specifier.type === "ImportSpecifier"
            ? { name: nameOf(specifier.imported), typeOnly: specifier.importKind === "type" }
            : {
                name: specifier.type === "ImportDefaultSpecifier" ? "default" : "*",
                typeOnly: false,
              },
        ),
        specifier: statement.source.value,
        typeOnly: statement.importKind === "type",
      },
    };
  }

  if (statement.type === "ExportAllDeclaration") {
    return {
      kind: "import",
      value: {
        names: [{ name: "*", typeOnly: false }],
        specifier: statement.source.value,
        typeOnly: statement.exportKind === "type",
      },
    };
  }

  if (statement.type === "ExportNamedDeclaration" && statement.source !== null) {
    return {
      kind: "import",
      value: {
        names: statement.specifiers.map((specifier) => ({
          name: nameOf(specifier.local),
          typeOnly: specifier.exportKind === "type",
        })),
        specifier: statement.source.value,
        typeOnly: statement.exportKind === "type",
      },
    };
  }

  const declaration =
    statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;

  return declaration?.type === "TSImportEqualsDeclaration" &&
    declaration.moduleReference.type === "TSExternalModuleReference"
    ? notRead
    : none;
};

/**
 * Give the line an offset of a source falls on.
 *
 * @param source The source.
 * @param index The offset.
 * @returns The line, from 1.
 */
const lineOf = (source: string, index: number): number => source.slice(0, index).split("\n").length;

/**
 * A callee as Oxc's parser gives it.
 */
type Callee = Extract<Statement, { type: "ExpressionStatement" }>["expression"];

/**
 * Whether a member is `object.property`, by the object's identifier and the property's name,
 * written as a name or a string.
 *
 * @param callee The callee.
 * @param object The object's name.
 * @param property The property's name.
 * @returns Whether it is that member.
 */
const isMember = (callee: Callee, object: string, property: string): boolean =>
  callee.type === "MemberExpression" &&
  callee.object.type === "Identifier" &&
  callee.object.name === object &&
  (callee.property.type === "Identifier"
    ? !callee.computed && callee.property.name === property
    : callee.property.type === "Literal" && callee.property.value === property);

/**
 * Whether a callee loads the module its first argument names at run time: `require`,
 * `module.require`, and `process.getBuiltinModule`, which loads a Node built-in.
 *
 * @param callee The callee.
 * @returns Whether it loads a module.
 */
const isRequire = (callee: Callee): boolean =>
  (callee.type === "Identifier" && callee.name === "require") ||
  isMember(callee, "module", "require") ||
  isMember(callee, "process", "getBuiltinModule");

/**
 * Whether a callee makes a `require` function, `createRequire` of `node:module`, by its name or as
 * `module.createRequire`.
 *
 * @param callee The callee.
 * @returns Whether it makes one.
 */
const isCreateRequire = (callee: Callee): boolean =>
  (callee.type === "Identifier" && callee.name === "createRequire") ||
  isMember(callee, "module", "createRequire");

/**
 * Read a module's static imports: every top-level `import` declaration, bare ones included, and
 * every `export … from`, `export *` included, each whether written on one line or several; and its
 * loads at run time beside them, each `import(…)`, `require(…)`, `module.require(…)`,
 * `process.getBuiltinModule(…)` and `createRequire(…)(…)` of a written specifier. A `require`
 * function `createRequire` makes and the code keeps, whose loads the reader cannot follow, is the
 * line it is made on, unreadable.
 *
 * @param source The module's source.
 * @param lang How to parse it: `"tsx"` for a module that holds JSX, `"ts"` for any other TypeScript,
 *   `"js"` for JavaScript, an ES module or CommonJS.
 * @returns The declarations and the loads in source order, and the lines of those it could not
 *   classify: the line of the parser's first error, for a module that does not parse.
 */
export const readImports = (source: string, lang: Language): ModuleImports => {
  const { errors, program } = parseSync(`module.${lang}`, source, {
    lang,
    sourceType: lang === "js" ? "unambiguous" : "module",
  });
  const [error] = errors;

  if (error !== undefined) {
    return { imports: [], loads: [], unreadable: [lineOf(source, error.labels[0]?.start ?? 0)] };
  }

  const readings = program.body.map((statement) => ({
    line: lineOf(source, statement.start),
    reading: readingOf(statement),
  }));
  const loads: RuntimeLoad[] = [];
  const computed: number[] = [];
  const destructured = new Map<number, readonly string[]>();
  const load = (form: RuntimeLoad["form"], specifier: Argument, at: number) => {
    if (specifier.type === "Literal" && isText(specifier.value)) {
      loads.push({
        form,
        line: lineOf(source, at),
        names: Option.fromUndefinedOr(destructured.get(at)),
        specifier: specifier.value,
      });
    } else {
      computed.push(lineOf(source, at));
    }
  };

  const invoked = new Set<number>();

  new Visitor({
    CallExpression: (node) => {
      const { callee } = node;
      const [first] = node.arguments;

      if (callee.type === "CallExpression" && isCreateRequire(callee.callee)) {
        invoked.add(callee.start);
      }

      if (isCreateRequire(callee) && !invoked.has(node.start)) {
        computed.push(lineOf(source, node.start));
      }

      if (
        first !== undefined &&
        (isRequire(callee) || (callee.type === "CallExpression" && isCreateRequire(callee.callee)))
      ) {
        load("require", first, node.start);
      }
    },
    ImportExpression: (node) => {
      load("dynamic import", node.source, node.start);
    },
    VariableDeclarator: (node) => {
      const { id, init } = node;

      if (
        id.type === "ObjectPattern" &&
        init?.type === "AwaitExpression" &&
        init.argument.type === "ImportExpression"
      ) {
        const names = id.properties.flatMap((property) =>
          property.type === "Property" && !property.computed && property.key.type === "Identifier"
            ? [property.key.name]
            : [],
        );

        if (names.length === id.properties.length) {
          destructured.set(init.argument.start, names);
        }
      }
    },
  }).visit(program);

  return {
    imports: readings.flatMap(({ line, reading }) =>
      reading.kind === "import" ? [{ line, ...reading.value }] : [],
    ),
    loads,
    unreadable: [
      ...readings.flatMap(({ line, reading }) => (reading.kind === "unreadable" ? [line] : [])),
      ...computed,
    ],
  };
};

/**
 * Give the lines from a first to a last, both included.
 *
 * @param first The first line.
 * @param last The last line, never before the first.
 * @returns The lines.
 */
const linesFrom = (first: number, last: number): readonly number[] =>
  Array.from({ length: last - first + 1 }, (_, index) => first + index);

/**
 * Give the lines a module's import and export lists are written on: every line of each top-level
 * `import` declaration, `export … from`, `export *` and local `export { … }` list, from its first
 * line to its last, so a diagnostic a compiler reports on one of them is known as a diagnostic of a
 * name imported or exported, not of the module's code.
 *
 * @param source The module's source.
 * @param lang How to parse it ({@link readImports}).
 * @returns The lines, from 1; none for a module that does not parse.
 */
export const declarationLinesOf = (source: string, lang: Language): ReadonlySet<number> => {
  const { program } = parseSync(`module.${lang}`, source, {
    lang,
    sourceType: lang === "js" ? "unambiguous" : "module",
  });

  return new Set(
    program.body.flatMap((statement) =>
      statement.type === "ImportDeclaration" ||
      statement.type === "ExportAllDeclaration" ||
      (statement.type === "ExportNamedDeclaration" && statement.declaration === null)
        ? linesFrom(lineOf(source, statement.start), lineOf(source, statement.end))
        : [],
    ),
  );
};

/**
 * Give the language a module is parsed in, by its file's extension.
 *
 * @param module The module's path.
 * @returns `"tsx"` for `.tsx`, `"ts"` for `.ts`, `.mts` and `.cts`, `"jsx"` for `.jsx`, and `"js"`
 *   for any other.
 */
export const languageOf = (module: string): Language => {
  if (module.endsWith(".tsx")) {
    return "tsx";
  }

  if (module.endsWith(".jsx")) {
    return "jsx";
  }

  return regex("\\.[cm]?ts$", "u").test(module) ? "ts" : "js";
};

/**
 * Read the static imports of one module of the package map by its path: none for a JSON module,
 * which imports nothing, and a `.tsx` module parsed as one.
 *
 * @param module The module's path under the package.
 * @param source Its source.
 * @returns What {@link readImports} reads from it.
 */
const importsOf = (module: string, source: string): ModuleImports =>
  module.endsWith(".json")
    ? { imports: [], loads: [], unreadable: [] }
    : readImports(source, languageOf(module));

/**
 * Where a specifier leads from a module: to a module of the graph, by its name; outside the graph,
 * which the walk leaves (another package of plate's, a Node built-in); or nowhere, a specifier the
 * graph's resolution cannot follow.
 */
type Resolution =
  | { readonly kind: "module"; readonly module: string }
  | { readonly kind: "outside" }
  | { readonly kind: "unresolved" };

/**
 * One load the walk may follow, by its specifier and its form: a declaration that loads its module
 * at run time; a declaration type-only as a whole (`import type`, `export type`), which loads
 * nothing; or a load the code makes at run time, a dynamic `import()` or a `require`, which a
 * resolver resolves under `require`'s conditions, never `import`'s.
 */
interface Load {
  readonly form: "declaration" | "type" | RuntimeLoad["form"];
  readonly specifier: string;
}

/**
 * How a load asks a resolver for its module: by `import` (a declaration or a dynamic `import()`)
 * or by `require`, each under its own export conditions.
 */
type Asked = "import" | "require";

/**
 * Tell how a load asks for its module.
 *
 * @param load The load.
 * @returns `require` for a `require`, `import` for any other.
 */
const askedBy = (load: Load): Asked => {
  switch (load.form) {
    case "require":
      return "require";
    case "declaration":
    case "dynamic import":
    case "type":
      return "import";
  }
};

/**
 * A module graph as a walk reads it: each module's source by its name, none for a module the graph
 * holds no source of; where a specifier leads from a module; and which loads the walk follows.
 */
interface Graph {
  readonly follows: (load: Load) => boolean;
  readonly resolve: (load: Load, from: string) => Resolution;
  readonly sourceOf: (module: string) => Option.Option<string>;
}

/**
 * What a walk of a graph found: the modules it reached; the specifiers it followed outside the
 * graph, another package or a Node built-in; and the specifiers it could not follow and the lines
 * it could not read; each with the module they stand in.
 */
export interface Closure {
  readonly outside: readonly { readonly module: string; readonly specifier: string }[];
  readonly reached: readonly string[];
  readonly unreadable: readonly { readonly line: number; readonly module: string }[];
  readonly unresolved: readonly { readonly module: string; readonly specifier: string }[];
}

/**
 * Collect every module the roots reach through the loads a graph follows.
 *
 * @param graph The graph.
 * @param roots The modules to start from.
 * @returns The modules reached, the roots included, in the order the walk first reached them, a
 *   module the graph holds no source of reached but not read; every specifier it followed outside
 *   the graph; and every specifier and line it could not follow or read.
 */
const closureOf = (graph: Graph, roots: readonly string[]): Closure => {
  const outside: { readonly module: string; readonly specifier: string }[] = [];
  const reached = new Set<string>();
  const unreadable: { readonly line: number; readonly module: string }[] = [];
  const unresolved: { readonly module: string; readonly specifier: string }[] = [];

  /**
   * Reach a module once, then every module its followed loads lead to.
   *
   * @param module The module's name.
   */
  const visit = (module: string): void => {
    if (reached.has(module)) {
      return;
    }

    reached.add(module);

    const read = Option.match(graph.sourceOf(module), {
      onNone: (): ModuleImports => ({ imports: [], loads: [], unreadable: [] }),
      onSome: (source) => importsOf(module, source),
    });
    const loads: readonly Load[] = [
      ...read.imports.map((declaration): Load => ({
        form: declaration.typeOnly ? "type" : "declaration",
        specifier: declaration.specifier,
      })),
      ...read.loads.map((load): Load => ({ form: load.form, specifier: load.specifier })),
    ];

    for (const line of read.unreadable) {
      unreadable.push({ line, module });
    }

    for (const load of loads.filter((each) => graph.follows(each))) {
      const target = graph.resolve(load, module);

      if (target.kind === "module") {
        visit(target.module);
      } else if (target.kind === "outside") {
        outside.push({ module, specifier: load.specifier });
      } else {
        unresolved.push({ module, specifier: load.specifier });
      }
    }
  };

  for (const root of roots) {
    visit(root);
  }

  return { outside, reached: [...reached], unreadable, unresolved };
};

/**
 * Plate's graph over its modules' sources, as a page's bundler cuts it: every declaration that
 * loads a module, an `import` or `export … from` that is not type-only as a whole, of a `#plate/`
 * specifier (`src/<x>` for `#plate/<x>`); any other specifier leads outside plate.
 *
 * @param modules The modules' sources, by path under the package (`src/<x>`).
 * @returns The graph.
 */
const plateGraph = (modules: ReadonlyMap<string, string>): Graph => ({
  follows: (load) => load.form === "declaration",
  resolve: ({ specifier }) =>
    specifier.startsWith(plateAlias)
      ? { kind: "module", module: `src/${specifier.slice(plateAlias.length)}` }
      : { kind: "outside" },
  sourceOf: (module) => Option.fromUndefinedOr(modules.get(module)),
});

/**
 * Collect every module the roots reach through declarations that load a module: an `import` or
 * `export … from` that is not type-only as a whole, of a `#plate/` specifier. A module reached only
 * through `import type` or `export type` is not reached.
 *
 * @param modules The modules' sources, by path under the package (`src/<x>`).
 * @param roots The paths to start from.
 * @returns The paths reached, the roots included, in the order the walk first reached them. A
 *   path not in `modules` is reached but not read.
 */
export const valueClosure = (
  modules: ReadonlyMap<string, string>,
  roots: readonly string[],
): readonly string[] => closureOf(plateGraph(modules), roots).reached;

/**
 * Name the package a bare specifier loads from: its first segment, or its first two where it is
 * scoped (`@scope/name`); a Node built-in by its own specifier.
 *
 * @param specifier The specifier.
 * @returns The package's name.
 */
export const packageNameOf = (specifier: string): string => {
  if (isBuiltin(specifier)) {
    return specifier;
  }

  const parts = Str.split(specifier, "/");

  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : Arr.headNonEmpty(parts);
};

/**
 * The export conditions Node resolves an `import` under: of a package's conditional exports, the
 * first of an object's keys, in the object's order, that is one of them wins.
 */
const importConditions: ReadonlySet<string> = new Set(["node", "import", "module-sync", "default"]);

/**
 * Give the conditions a load is resolved under in a build that resolves an `import` under some: a
 * `require` under the same with `require` for `import`, as Node (`node`, `require`, `module-sync`,
 * `default`) and every bundler choose a dual package's branch by how it is asked for.
 *
 * @param conditions The build's conditions for an `import`.
 * @param asked How the load asks for its module.
 * @returns The conditions.
 * @see https://nodejs.org/api/packages.html#conditional-exports
 * @see https://esbuild.github.io/api/#conditions
 */
const conditionsAsked = (conditions: ReadonlySet<string>, asked: Asked): ReadonlySet<string> => {
  switch (asked) {
    case "import":
      return conditions;
    case "require":
      return new Set(
        [...conditions].map((condition) => (condition === "import" ? "require" : condition)),
      );
  }
};

/**
 * The export conditions each of a host's builds resolves an `import` under, the walk's model of a
 * host:
 *
 * - `page`, a browser bundler's client build (Next.js's, Vite's), under `browser` and never `node`;
 * - `electron-renderer`, a page run by Electron or NW.js and built by webpack's `electron-renderer`
 *   or `nwjs` target, under `browser` and `node` both;
 * - `server`, a Node server's, as Node does ({@link importConditions}), as Next.js's server build
 *   resolves the modules it renders a page's client islands from;
 * - `edge`, Next.js's edge runtime's, `edge-light` with its web target's conditions, `browser` among
 *   them;
 * - `worker`, a Cloudflare worker's (workerd), `workerd` and `worker` with `browser`;
 * - `react-server`, a React Server Components layer's, `react-server` ahead of Node's.
 *
 * The model need not hold every condition a bundler sets: a conditional entry of plate's imports
 * map is held to one closed, ordered form (`#tools/module-graph.test.ts`), each server runtime's
 * own key ahead of `browser` and `node` after it, so no other condition can choose for it; the
 * walks show each server build takes the server's module under that form, and each page build,
 * one that sets `node` too among them, the page's.
 *
 * @see https://nodejs.org/api/packages.html#conditional-exports
 * @see https://nextjs.org/docs/app/api-reference/edge
 * @see https://developers.cloudflare.com/workers/wrangler/bundling/
 */
export const buildConditions: Readonly<Record<Build, ReadonlySet<string>>> = {
  edge: new Set(["edge-light", "browser", "module", "import", "production", "default"]),
  "electron-renderer": new Set(["browser", "node", "electron", "import", "production", "default"]),
  page: new Set(["browser", "module", "import", "production", "default"]),
  "react-server": new Set(["react-server", "node", "import", "default"]),
  server: importConditions,
  worker: new Set(["workerd", "worker", "browser", "import", "default"]),
};

/**
 * The builds that run on a server ({@link buildConditions}): every one but the page's.
 */
export const serverBuilds: readonly Build[] = ["server", "edge", "worker", "react-server"];

/**
 * The builds that run in a page ({@link buildConditions}): a browser's, and Electron's or NW.js's
 * renderer, which also sets `node`.
 */
export const pageBuilds: readonly Build[] = ["page", "electron-renderer"];

/**
 * Every build of the model ({@link buildConditions}): the pages', then the servers'.
 */
const builds: readonly Build[] = [...pageBuilds, ...serverBuilds];

/**
 * Whether a path names a file.
 *
 * @param file The path.
 * @returns True for a file, false for a folder or nothing.
 */
const isFile = (file: string): boolean =>
  statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

/**
 * Give the file a module path names as Node finds it: the path itself, or the path with `.js`, or
 * the folder's `index.js`, its real path, through pnpm's links.
 *
 * @param file The path.
 * @returns The module, or unresolved where no such file is.
 */
const fileAt = (file: string): Resolution => {
  return Option.match(
    Arr.findFirst([file, `${file}.js`, path.join(file, "index.js")], (candidate) =>
      isFile(candidate),
    ),
    {
      onNone: (): Resolution => ({ kind: "unresolved" }),
      onSome: (found): Resolution => ({ kind: "module", module: realpathSync(found) }),
    },
  );
};

/**
 * What an exports or imports entry gives under some conditions: a path; a withheld subpath (a
 * `null` target), which ends the search; or nothing, where no condition applies.
 */
type Resolved =
  | { readonly kind: "none" }
  | { readonly kind: "path"; readonly path: string }
  | { readonly kind: "withheld" };

/**
 * Resolve a package's exports or imports entry under some conditions as Node's
 * PACKAGE_TARGET_RESOLVE does: a path; `null`, which withholds the subpath and ends the search; or,
 * of a condition object's entries in its order whose key is one of them, the first that gives a
 * path or withholds, a branch that gives neither passing to the next.
 *
 * @param target The entry's value, as package.json holds it.
 * @param conditions The conditions.
 * @returns What the entry gives ({@link Resolved}).
 * @see https://nodejs.org/api/esm.html#resolution-algorithm-specification
 */
const resolvedTarget = (target: ManifestTarget, conditions: ReadonlySet<string>): Resolved => {
  if (isText(target)) {
    return { kind: "path", path: target };
  }

  if (target === null) {
    return { kind: "withheld" };
  }

  return (
    Object.entries(target)
      .filter(([condition]) => conditions.has(condition))
      .map(([, branch]) => resolvedTarget(branch, conditions))
      .find((found) => found.kind !== "none") ?? { kind: "none" }
  );
};

/**
 * Give the path a package's exports or imports entry names under some conditions
 * ({@link resolvedTarget}).
 *
 * @param target The entry's value, as package.json holds it.
 * @param conditions The conditions.
 * @returns The path, or none where the entry withholds the subpath or no condition applies.
 */
const targetOf = (
  target: ManifestTarget,
  conditions: ReadonlySet<string>,
): Option.Option<string> => {
  const resolved = resolvedTarget(target, conditions);

  return resolved.kind === "path" ? Option.some(resolved.path) : Option.none();
};

/**
 * Node's order of a map's patterns, PATTERN_KEY_COMPARE: the longer a key's text before its star,
 * the sooner, then the longer the key; two keys alike in both keep the map's order. So
 * `./internal/*` is tried before `./*`, and of two keys of one base the longer first, whatever
 * order the map writes them in.
 *
 * @see https://nodejs.org/api/esm.html#resolution-algorithm-specification
 */
const patternOrder: Order.Order<readonly [string, ManifestTarget]> = Order.mapInput(
  Order.combine(
    Order.flip(Order.mapInput(Order.Number, (key: string) => key.indexOf("*"))),
    Order.flip(Order.mapInput(Order.Number, (key: string) => key.length)),
  ),
  ([key]: readonly [string, ManifestTarget]) => key,
);

/**
 * Give what a pattern key's star matches in a subpath, as Node matches it: the subpath begins with
 * the key's text before the star and is longer than it, ends with the text after it, and leaves the
 * star one character at least.
 *
 * @param key The key, holding one star.
 * @param subpath The subpath.
 * @returns The star's match, or none where the key does not match the subpath.
 */
const starMatchOf = (key: string, subpath: string): Option.Option<string> => {
  const star = key.indexOf("*");
  const base = key.slice(0, star);
  const trailer = key.slice(star + 1);

  return subpath.startsWith(base) && subpath.endsWith(trailer) && subpath.length >= key.length
    ? Option.some(subpath.slice(base.length, subpath.length - trailer.length))
    : Option.none();
};

/**
 * Match a subpath against a package's exports or imports map as Node's
 * PACKAGE_IMPORTS_EXPORTS_RESOLVE does, under some conditions: its own key, where the subpath holds
 * no star; else the first key of one star, in Node's order ({@link patternOrder}), whose star
 * matches it ({@link starMatchOf}), every star of that key's target replaced by the match. The
 * first key that matches ends the search, whether its target gives a path or withholds the
 * subpath.
 *
 * @param map The map.
 * @param subpath The subpath (`.`, `./x`, `#x`).
 * @param conditions The conditions a condition object's entry is chosen under.
 * @returns The target path, or none where no key matches or the one that matches gives none.
 * @see https://nodejs.org/api/esm.html#resolution-algorithm-specification
 */
const matchedIn = (
  map: ManifestMap,
  subpath: string,
  conditions: ReadonlySet<string>,
): Option.Option<string> =>
  Option.match(
    subpath.includes("*") ? Option.none() : Record.get<string, ManifestTarget>(map, subpath),
    {
      onNone: () =>
        Option.flatMap(
          Arr.findFirst(
            Arr.sort(
              Arr.filter(Record.toEntries(map), ([key]) => key.split("*").length === 2),
              patternOrder,
            ),
            ([key, target]) =>
              Option.map(starMatchOf(key, subpath), (match) => [target, match] as const),
          ),
          ([target, match]) =>
            Option.map(targetOf(target, conditions), (found) => found.replaceAll("*", match)),
        ),
      onSome: (exact) => targetOf(exact, conditions),
    },
  );

/**
 * An exports or imports entry of package.json: a path, null for a subpath it withholds, or a
 * condition object.
 */
type ManifestTarget = string | null | { readonly [condition: string]: ManifestTarget };

/**
 * An exports or imports map of package.json, by subpath.
 */
interface ManifestMap {
  readonly [subpath: string]: ManifestTarget;
}

/**
 * An exports or imports entry of package.json, decoded: a path, null, or a condition object of
 * entries.
 */
const ManifestTargetSchema = Schema.Union([
  Schema.String,
  Schema.Null,
  Schema.Record(
    Schema.String,
    Schema.suspend((): Schema.Codec<ManifestTarget> => ManifestTargetSchema),
  ),
]);

/**
 * The part of a package.json the resolution reads, decoded once as it is read: its exports, a map
 * by subpath or the one entry of `.`, none where it states none; its imports map, empty where it
 * states none; its main file, `index.js` where it names none, as Node takes it; and its name, which
 * a module of the package may import it by, none where it has none.
 */
const ManifestSchema = Schema.Struct({
  exports: Schema.OptionFromOptionalKey(ManifestTargetSchema),
  imports: Schema.Record(Schema.String, ManifestTargetSchema).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed({})),
  ),
  main: Schema.String.pipe(Schema.withDecodingDefaultKey(Effect.succeed("index.js"))),
  name: Schema.OptionFromOptionalKey(Schema.String),
});

/**
 * Read a package's manifest.
 *
 * @param folder The package's folder.
 * @returns Its package.json, as the resolution reads it.
 */
const manifestIn = (folder: string): typeof ManifestSchema.Type =>
  Schema.decodeUnknownSync(Schema.fromJsonString(ManifestSchema))(
    readFileSync(path.join(folder, "package.json"), "utf-8"),
  );

/**
 * Name the package a folder holds, as its manifest does: the name a module of the package may
 * import it by.
 *
 * @param folder The package's folder.
 * @returns Its name, none where its package.json states none.
 */
export const packageNameIn = (folder: string): Option.Option<string> => manifestIn(folder).name;

/**
 * Give a package's exports as a map by subpath: the map it writes, or the one entry it writes for
 * `.` (a path, a null that exports nothing, or a condition object whose keys are no subpaths).
 *
 * @param exports The package's exports.
 * @returns The map.
 */
const exportsMap = (exports: ManifestTarget): ManifestMap =>
  exports === null || isText(exports) || !Object.keys(exports).some((key) => key.startsWith("."))
    ? { ".": exports }
    : exports;

/**
 * Give the folder of the package a file belongs to: the nearest folder above it that holds a
 * package.json.
 *
 * @param file The file.
 * @returns The folder.
 */
const packageOf = (file: string): string => {
  const folder = path.dirname(file);

  return isFile(path.join(folder, "package.json")) || folder === path.dirname(folder)
    ? folder
    : packageOf(folder);
};

/**
 * Find a package by its name from a module, as Node does: `node_modules/<name>` in the module's
 * folder and in each folder above it, the nearest first.
 *
 * @param name The package's name.
 * @param folder The folder to look from.
 * @returns The package's folder, or none where no folder above holds it.
 */
const installedFrom = (name: string, folder: string): Option.Option<string> => {
  const candidate = path.join(folder, "node_modules", name);

  if (isFile(path.join(candidate, "package.json"))) {
    return Option.some(candidate);
  }

  return folder === path.dirname(folder)
    ? Option.none()
    : installedFrom(name, path.dirname(folder));
};

/**
 * Give the file a package's exports or imports map names, by its path in the package's folder.
 *
 * @param folder The package's folder.
 * @param target The path the map gives ({@link matchedIn}).
 * @returns The module, or unresolved where the map gives no path or no file is there.
 */
const mappedIn = (folder: string, target: Option.Option<string>): Resolution =>
  Option.match(target, {
    onNone: (): Resolution => ({ kind: "unresolved" }),
    onSome: (found) => fileAt(path.join(folder, found)),
  });

/**
 * Resolve a specifier from a module as Node resolves an `import` or a `require` of it: a Node
 * built-in leads outside; a relative path to its file; a `#` specifier through the module's
 * package's imports; a bare one to its package, the module's own where it names the package by its
 * name, else found in the nearest `node_modules`, through its exports, or its `main` where it
 * states no exports. A map is read under {@link importConditions} for an `import`, and under them
 * with `require` for `import` for a `require` ({@link conditionsAsked}). Each module is its real
 * path.
 *
 * @param specifier The specifier.
 * @param from The module's real path.
 * @param asked How the module asks for it.
 * @returns Where it leads.
 */
export const nodeResolve = (specifier: string, from: string, asked: Asked): Resolution => {
  const conditions = conditionsAsked(importConditions, asked);

  if (isBuiltin(specifier)) {
    return { kind: "outside" };
  }

  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    return fileAt(path.resolve(path.dirname(from), specifier));
  }

  if (specifier.startsWith("#")) {
    const folder = packageOf(from);

    return mappedIn(folder, matchedIn(manifestIn(folder).imports, specifier, conditions));
  }

  const name = packageNameOf(specifier);
  const own = packageOf(from);
  const found = Option.contains(manifestIn(own).name, name)
    ? Option.some(own)
    : installedFrom(name, path.dirname(from));

  return Option.match(found, {
    onNone: (): Resolution => ({ kind: "unresolved" }),
    onSome: (folder) => {
      return packageResolve(folder, `.${specifier.slice(name.length)}`, asked);
    },
  });
};

/**
 * Resolve a subpath of a package in a given folder as Node resolves a bare specifier once it has
 * found the package: through its exports under the conditions {@link nodeResolve} reads, or its
 * `main` (or the subpath's own file) where it states no exports.
 *
 * @param folder The package's folder.
 * @param subpath The specifier's subpath in it, `.` or `./…`.
 * @param asked How the module asks for it.
 * @returns Where it leads: unresolved where the exports map does not export the subpath, or no
 *   file is where it points.
 */
export const packageResolve = (folder: string, subpath: string, asked: Asked): Resolution => {
  const conditions = conditionsAsked(importConditions, asked);
  const { exports, main } = manifestIn(folder);

  return Option.match(exports, {
    onNone: () => fileAt(path.join(folder, subpath === "." ? main : subpath)),
    onSome: (stated) => mappedIn(folder, matchedIn(exportsMap(stated), subpath, conditions)),
  });
};

/**
 * One of a host's builds ({@link buildConditions}): its page's, which runs in the browser, or one
 * that runs on a server and renders each page's client islands as well as its server components.
 */
export type Build = "edge" | "electron-renderer" | "page" | "react-server" | "server" | "worker";

/**
 * The folder of plate's package.
 */
const plateFolder = fileURLToPath(new URL("../packages/plate/", import.meta.url));

/**
 * Name the module a path under plate's package gives, normalized (`src/<x>`), or unresolved where
 * plate's maps give no path.
 *
 * @param target The path, `./src/<x>` as a map writes it or a joined relative path.
 * @returns The resolution.
 */
const at = (target: Option.Option<string>): Resolution =>
  Option.match(target, {
    onNone: (): Resolution => ({ kind: "unresolved" }),
    onSome: (found): Resolution => ({ kind: "module", module: path.posix.normalize(found) }),
  });

/**
 * Give the module a specifier leads to from one of plate's modules in a build, by path under the
 * package: a relative path from the module's folder; a `#plate/` specifier through plate's imports
 * map, and plate's own name (`@qti-pie/plate`, `@qti-pie/plate/<x>`) through its exports map, under
 * the build's conditions. Any other specifier leads outside plate.
 *
 * @param manifest Plate's package.json, as the resolution reads it.
 * @param specifier The specifier.
 * @param from The module's path under the package.
 * @param conditions The build's conditions.
 * @returns The module's path, outside, or unresolved where plate's maps give it none.
 */
const plateTargetOf = (
  manifest: typeof ManifestSchema.Type,
  specifier: string,
  from: string,
  conditions: ReadonlySet<string>,
): Resolution => {
  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    return at(Option.some(path.posix.join(path.posix.dirname(from), specifier)));
  }

  if (specifier.startsWith(plateAlias)) {
    return at(matchedIn(manifest.imports, specifier, conditions));
  }

  return Option.match(
    Option.filter(manifest.name, (name) => specifier === name || specifier.startsWith(`${name}/`)),
    {
      onNone: (): Resolution => ({ kind: "outside" }),
      onSome: (name) =>
        at(
          Option.flatMap(manifest.exports, (exports) =>
            matchedIn(exportsMap(exports), `.${specifier.slice(name.length)}`, conditions),
          ),
        ),
    },
  );
};

/**
 * Plate's graph as a host's bundler walks it from an entry in one of its builds: every load that
 * brings a module at run time, a declaration that is not type-only as a whole and a dynamic
 * `import()` or a `require` of a written specifier alike, each specifier to the plate module
 * {@link plateTargetOf} gives it under the build's conditions ({@link buildConditions}), and any
 * other outside plate. A plate module the sources do not hold is unresolved, as a bundler refuses
 * it, never reached unread: an imports-map target that is not there, or a file of a kind
 * {@link plateModules} does not read. A load of a specifier the code computes is the walk's
 * unreadable line, since no bundler can follow it either.
 *
 * @param modules The modules' sources, by path under the package (`src/<x>`).
 * @param build The build whose conditions resolve plate's specifiers.
 * @returns The graph.
 */
const hostGraph = (modules: ReadonlyMap<string, string>, build: Build): Graph => {
  const manifest = manifestIn(plateFolder);

  return {
    follows: (load) => load.form !== "type",
    resolve: (load, from) => {
      const target = plateTargetOf(
        manifest,
        load.specifier,
        from,
        conditionsAsked(buildConditions[build], askedBy(load)),
      );

      return target.kind === "module" && !modules.has(target.module)
        ? { kind: "unresolved" }
        : target;
    },
    sourceOf: (module) => Option.fromUndefinedOr(modules.get(module)),
  };
};

/**
 * Plate's graph as a TypeScript program compiles a module in one of a host's builds: every load
 * {@link hostGraph} follows, and every type-only declaration beside, which the program compiles as
 * it compiles any other module it reaches.
 *
 * @param modules The modules' sources, by path under the package (`src/<x>`).
 * @param build The build whose conditions resolve plate's specifiers.
 * @returns The graph.
 */
const programGraph = (modules: ReadonlyMap<string, string>, build: Build): Graph => ({
  ...hostGraph(modules, build),
  follows: () => true,
});

/**
 * Walk one of plate's graphs from the roots.
 *
 * @param graph The graph.
 * @param modules The modules' sources, by path under the package (`src/<x>`), the graph's.
 * @param roots The paths to start from.
 * @returns The closure: the paths reached, the specifiers that lead outside plate, and every line
 *   the walk could not read and specifier it could not follow, a plate module the sources do not
 *   hold among them; a root the sources do not hold (an export whose file lies outside `src/`, the
 *   one folder the walk reads) is unresolved too, as its own specifier, never an empty start.
 */
const plateWalk = (
  graph: Graph,
  modules: ReadonlyMap<string, string>,
  roots: readonly string[],
): Closure => {
  const closure = closureOf(graph, roots);

  return {
    ...closure,
    unresolved: [
      ...roots
        .filter((root) => !modules.has(root))
        .map((root) => ({ module: root, specifier: root })),
      ...closure.unresolved,
    ],
  };
};

/**
 * Walk plate's graph from the roots as a host's bundler loads them in one of its builds
 * ({@link hostGraph}).
 *
 * @param modules The modules' sources, by path under the package (`src/<x>`).
 * @param roots The paths to start from.
 * @param build The build.
 * @returns The closure ({@link plateWalk}).
 */
export const hostClosure = (
  modules: ReadonlyMap<string, string>,
  roots: readonly string[],
  build: Build,
): Closure => plateWalk(hostGraph(modules, build), modules, roots);

/**
 * Name the packages outside plate the roots load at run time, as a host's bundler loads them in any
 * of its builds ({@link hostClosure}): every package a module of any build's closure loads, by a
 * declaration or a dynamic `import()` or `require` of a written specifier, so a host that imports
 * the roots from plate's sources installs exactly these, and a package reached only through `import
 * type` is not one.
 *
 * @param modules The modules' sources, by path under the package (`src/<x>`).
 * @param roots The paths to start from.
 * @returns The packages' names, each once, sorted.
 */
export const packagesLoaded = (
  modules: ReadonlyMap<string, string>,
  roots: readonly string[],
): readonly string[] =>
  [
    ...new Set(
      builds.flatMap((build) =>
        hostClosure(modules, roots, build).outside.map(({ specifier }) => packageNameOf(specifier)),
      ),
    ),
  ].toSorted();

/**
 * Name what one export of a module exports under: its name, `default` for a default export, and
 * `*` for an `export *`, which names nothing of its own.
 *
 * @param exported The export's name, as Oxc's parser gives it.
 * @returns The name.
 */
const exportedName = (exported: { readonly kind: string; readonly name: string | null }): string =>
  exported.name ?? (exported.kind === "Default" ? "default" : "*");

/**
 * Give the names a module exports as values: every `export` that is not type-only, by the name it
 * exports under ({@link exportedName}: `default`, and `*` for an `export *`), each once, sorted.
 *
 * @param module The module's path, which says how to parse it.
 * @param source Its source.
 * @returns The names.
 */
export const valueExportsOf = (module: string, source: string): readonly string[] => {
  const lang = languageOf(module);
  const { module: read } = parseSync(`module.${lang}`, source, {
    lang,
    sourceType: lang === "js" ? "unambiguous" : "module",
  });

  return [
    ...new Set(
      read.staticExports.flatMap(({ entries }) =>
        entries.flatMap((entry) => (entry.isType ? [] : [exportedName(entry.exportName)])),
      ),
    ),
  ].toSorted();
};

/**
 * What reading a JSON text's keys found: the keys it writes twice in one object, or that the text
 * does not parse, so its keys were not all read.
 */
type KeyReading =
  | { readonly kind: "read"; readonly repeated: readonly string[] }
  | { readonly kind: "unread"; readonly lines: readonly number[] };

/**
 * Name the keys a JSON text writes twice in one object, at any depth: JSON.parse keeps the last
 * value of a repeated key, a parser may keep the first, so a document that repeats one means two
 * things. Read from the text itself, by Oxc's parser, as a JavaScript object literal; a text that
 * does not parse as one (one cut short, say) is refused as unread, never read as repeating nothing.
 *
 * @param text The JSON text.
 * @returns Each repeated key, once per object it is repeated in, in source order; or the lines of
 *   the parser's errors.
 */
export const repeatedKeysOf = (text: string): KeyReading => {
  const source = `(${text});`;
  const { errors, program } = parseSync("document.js", source, {
    lang: "js",
    sourceType: "script",
  });

  if (errors.length > 0) {
    return {
      kind: "unread",
      lines: errors.map((error) => lineOf(source, error.labels[0]?.start ?? 0)),
    };
  }

  const repeated: string[] = [];

  new Visitor({
    ObjectExpression: (node) => {
      const keys = node.properties.flatMap((property) =>
        property.type === "Property" &&
        property.key.type === "Literal" &&
        isText(property.key.value)
          ? [property.key.value]
          : [],
      );

      const seen = new Set<string>();
      const twice = new Set<string>();

      for (const key of keys) {
        if (seen.has(key)) {
          twice.add(key);
        }

        seen.add(key);
      }

      for (const key of twice) {
        repeated.push(key);
      }
    },
  }).visit(program);

  return { kind: "read", repeated };
};

/**
 * What the one walk of plate's `src/` found: the files it reads, by path under the package
 * (`src/<x>`), in path order; and what it refuses to enter or read, each by its path and why: a
 * symbolic link (whose target a bundler would read by its real path, in another package scope or
 * none), a `node_modules` folder (where a bundler compiles no TypeScript and TypeScript resolves no
 * `#` import), and a `package.json` (a package scope of its own, whose imports map a bundler would
 * read for the modules below it); both names in any letter case, as a case-insensitive file system
 * resolves them.
 */
interface PlateTree {
  readonly files: readonly string[];
  readonly refused: readonly {
    readonly path: string;
    readonly reason: "node_modules" | "package.json" | "symlink";
  }[];
}

/**
 * Walk plate's `src/`, the one walk every reader of plate's modules shares ({@link plateModules})
 * and the package-scope check reads: every folder it enters is one whose files it reads, so the
 * check sees every folder the reader reads. It follows no symbolic link and enters no
 * `node_modules`, and refuses both, and a `package.json`, rather than skip them
 * ({@link PlateTree}).
 *
 * @returns What the walk read and refused.
 */
export const plateTree = (): PlateTree => {
  const refused: { path: string; reason: "node_modules" | "package.json" | "symlink" }[] = [];

  /**
   * Walk one folder under the package.
   *
   * @param under The folder's path under the package (`src`, `src/<x>`).
   * @returns The files read in it and below.
   */
  const within = (under: string): readonly string[] =>
    readdirSync(path.join(plateFolder, under), { withFileTypes: true }).flatMap((entry) => {
      const entryPath = path.posix.join(under, entry.name);

      if (entry.isSymbolicLink()) {
        refused.push({ path: entryPath, reason: "symlink" });

        return [];
      }

      if (entry.isDirectory()) {
        if (entry.name.toLowerCase() === "node_modules") {
          refused.push({ path: entryPath, reason: "node_modules" });

          return [];
        }

        return within(entryPath);
      }

      if (entry.name.toLowerCase() === "package.json") {
        refused.push({ path: entryPath, reason: "package.json" });

        return [];
      }

      return [entryPath];
    });
  const files = within("src").toSorted();

  return {
    files,
    refused: refused.toSorted((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)),
  };
};

/**
 * Give the package scope a file of plate's is resolved in, as Node and every bundler find it: the
 * folder of the nearest package.json above the file's real path, by path from plate's folder
 * (empty for plate's own); none where none stands below the filesystem's root.
 *
 * @param file The file's path under plate's package.
 * @returns The scope's folder, relative to plate's, or none.
 */
export const scopeOf = (file: string): Option.Option<string> => {
  /**
   * Find the nearest folder at or above one that holds a package.json.
   *
   * @param folder The folder.
   * @returns It, or the nearest above it, or none.
   */
  const nearest = (folder: string): Option.Option<string> => {
    if (isFile(path.join(folder, "package.json"))) {
      return Option.some(folder);
    }

    return folder === path.dirname(folder) ? Option.none() : nearest(path.dirname(folder));
  };

  return Option.map(nearest(path.dirname(realpathSync(path.join(plateFolder, file)))), (found) =>
    path.relative(realpathSync(plateFolder), found).split(path.sep).join("/"),
  );
};

/**
 * One module's import of names from a specifier: the names it takes as values, or none where it
 * takes the module whole (`import * as`, `export * from`, a dynamic `import()` it does not
 * destructure at once), so its names are not known.
 */
interface NamedImport {
  readonly module: string;
  readonly names: Option.Option<readonly string[]>;
}

/**
 * Collect every import of a specifier among some modules, by a declaration that is not type-only
 * as a whole or a dynamic `import()`, each with the value names it takes ({@link NamedImport}).
 *
 * @param sources The modules' sources, by path under the package.
 * @param specifier The specifier, as written.
 * @returns The imports, in the modules' order, then source order.
 */
export const importsNaming = (
  sources: ReadonlyMap<string, string>,
  specifier: string,
): readonly NamedImport[] =>
  [...sources].flatMap(([module, source]) => {
    const read = importsOf(module, source);

    return [
      ...read.imports
        .filter((declaration) => declaration.specifier === specifier && !declaration.typeOnly)
        .map((declaration): NamedImport => {
          const names = declaration.names.filter((name) => !name.typeOnly).map(({ name }) => name);

          return { module, names: names.includes("*") ? Option.none() : Option.some(names) };
        }),
      ...read.loads
        .filter((load) => load.specifier === specifier)
        .map((load): NamedImport => ({ module, names: load.names })),
    ];
  });

/**
 * A module's leading `"use client"` directive, after any comments: what a React Server Components
 * bundler reads to cut the server's module graph there and ship the module, with everything it
 * imports, to the browser. A block comment's body is read as holding no star followed by a slash,
 * so each comment ends at its first close and the match is linear in the module's leading text: a
 * lazy body may end at any later close, and a module of many comments that is no client module is
 * then tried every way, tens of seconds for one of the generated PCI modules.
 *
 * @see https://react.dev/reference/rsc/use-client
 */
const useClient = regex(
  "^(?:\\s|//[^\n]*\n|/\\*(?:[^*]|\\*(?!/))*\\*/)*(?<quote>[\"'])use client\\k<quote>",
  "u",
);

/**
 * Select the client modules among some sources: every non-test module whose first statement is the
 * `"use client"` directive, wherever it sits, so a new island is one the moment it is written.
 *
 * @param sources The modules' sources, by path under the package.
 * @returns Their paths, in the order given.
 */
const clientModules = (sources: ReadonlyMap<string, string>): readonly string[] =>
  [...sources].flatMap(([module, source]) =>
    !regex("\\.test\\.tsx?$", "u").test(module) && useClient.test(source) ? [module] : [],
  );

/**
 * Read plate's modules, tests included, from disk: every source a bundler loads, TypeScript and
 * JavaScript of every extension (`.ts`, `.mts`, `.cts`, `.tsx`, `.js`, `.mjs`, `.cjs`, `.jsx`), the
 * UI's `.tsx` and the generated PCI modules among them, and its JSON files, which a source imports
 * `with { type: "json" }`. Reading every kind, not refusing some, is what keeps a walk whole: a
 * module of any kind a walk reaches is read for what it loads, and {@link hostClosure} counts any
 * plate module the map does not hold as unresolved.
 *
 * A `.tsx` module is read as any other: its imports precede its JSX, so {@link readImports} reads
 * them, and every rule that walks the graph walks through the UI (`src/ui/`). A JSON module reads
 * as a module with no import declarations, so a walk reaches it and stops there, and a `#plate/`
 * import of one is not a missing module.
 *
 * The files are those of the one walk of `src/` ({@link plateTree}), which the package-scope check
 * also reads, so every module read here is one whose scope is checked.
 *
 * @returns Each such file under plate's `src/`, by path under the package (`src/<x>`), in path
 *   order.
 */
export const plateModules = (): ReadonlyMap<string, string> =>
  new Map(
    plateTree()
      .files.filter((file) => regex("\\.(?:json|[cm]?[jt]s|[jt]sx)$", "u").test(file))
      .map((file) => [file, readFileSync(path.join(plateFolder, file), "utf-8")]),
  );

/**
 * Tell whether a module of plate is the UI's own: a module under `src/ui/`, or a React module of
 * Alpha's renderers, a `.tsx` module under `src/alpha/`, which renders as the UI's do.
 *
 * @param module The module's path under the package.
 * @returns Whether it is the UI's.
 */
const isUiModule = (module: string): boolean =>
  module.startsWith("src/ui/") || (module.startsWith("src/alpha/") && module.endsWith(".tsx"));

/**
 * What a list of plate's modules is derived from, by the walks that reach them: the modules a page
 * loads ({@link plateClientModulesOf}) or those the UI's data entry reaches
 * ({@link plateDataEntryModulesOf}).
 */
const Derivation = Schema.Literals(["data entry", "page"]);

/**
 * What each derivation cannot do when a walk it reads fails.
 */
const derivations: Readonly<Record<typeof Derivation.Type, string>> = {
  "data entry": "The modules the UI's data entry reaches cannot be derived from src/ui/props.ts",
  page: `The modules a page loads cannot be derived from plate's "use client" modules`,
};

/**
 * The walks a list of plate's modules is derived from met a line they could not read or a
 * specifier they could not follow: the list would lack every module past it, so it is refused,
 * never shortened.
 */
export class ClosureUnread extends Schema.TaggedError<ClosureUnread>()("ClosureUnread", {
  derivation: Derivation,
  unreadable: Schema.Array(Schema.Struct({ line: Schema.Number, module: Schema.String })),
  unresolved: Schema.Array(Schema.Struct({ module: Schema.String, specifier: Schema.String })),
}) {
  /**
   * What the list is derived from, each line the walks could not read and each specifier they
   * could not follow, and the repair.
   */
  override get message(): string {
    const unfollowed = [
      ...this.unreadable.map(
        ({ line, module }) =>
          `line ${String(line)} of packages/plate/${module} does not parse or loads a specifier its code computes`,
      ),
      ...this.unresolved.map(
        ({ module, specifier }) =>
          `packages/plate/${module} loads ${specifier}, which names no module of plate's src/`,
      ),
    ];

    return `${derivations[this.derivation]}: ${unfollowed.join("; ")}. Write each load as a written specifier that names a module of plate's src/ (or a package), or remove it.`;
  }
}

/**
 * Gather what some walks of plate reached, or refuse it where any could not read a line or follow
 * a specifier.
 *
 * @param walks The walks.
 * @param derivation What the list is derived from.
 * @returns Every path a walk reached, by path under the package, each once, in path order; or what
 *   the walks could not read or follow, each once.
 */
const reachedBy = (
  walks: readonly Closure[],
  derivation: typeof Derivation.Type,
): Result.Result<readonly string[], ClosureUnread> => {
  const unreadable = Arr.dedupeWith(
    walks.flatMap((walk) => walk.unreadable),
    (one, other) => one.line === other.line && one.module === other.module,
  );
  const unresolved = Arr.dedupeWith(
    walks.flatMap((walk) => walk.unresolved),
    (one, other) => one.module === other.module && one.specifier === other.specifier,
  );

  return Arr.isReadonlyArrayNonEmpty(unreadable) || Arr.isReadonlyArrayNonEmpty(unresolved)
    ? Result.fail(new ClosureUnread({ derivation, unreadable, unresolved }))
    : Result.succeed([...new Set(walks.flatMap((walk) => walk.reached))].toSorted());
};

/**
 * Plate's modules outside the UI that a `"use client"` module loads, and so a page: every module
 * a page build's walk from the islands reaches ({@link clientModules}, {@link pageBuilds},
 * {@link hostClosure}), through every load a bundler follows, a dynamic `import()` and plate's
 * conditional imports map among them, by path from the repository's root, less the UI's own
 * ({@link isUiModule}), each once, in path order.
 *
 * @param modules Plate's modules, by path under the package ({@link plateModules}).
 * @returns The paths, each `packages/plate/src/<x>`; refused where a walk could not read a line or
 *   follow a specifier, since the list would lack what lies past it.
 */
export const plateClientModulesOf = (
  modules: ReadonlyMap<string, string>,
): Result.Result<readonly string[], ClosureUnread> => {
  const islands = clientModules(modules);

  return Result.map(
    reachedBy(
      pageBuilds.map((build) => hostClosure(modules, islands, build)),
      "page",
    ),
    (reached) =>
      reached.filter((module) => !isUiModule(module)).map((module) => `packages/plate/${module}`),
  );
};

/**
 * The module of the UI's data entry (`@qti-pie/plate/ui/props`), which server code imports the
 * UI's types from, by path under the package.
 */
const dataEntry = "src/ui/props.ts";

/**
 * Plate's modules the UI's data entry reaches ({@link dataEntry}), and so a server's program that
 * imports it compiles: every module a program's walk from it reaches under any build's conditions
 * ({@link programGraph}), through every load, a type-only declaration among them, the entry
 * itself included, by path from the repository's root, each once, in path order.
 *
 * @param modules Plate's modules, by path under the package ({@link plateModules}).
 * @returns The paths, each `packages/plate/src/<x>`; refused where a walk could not read a line or
 *   follow a specifier, since the list would lack what lies past it.
 */
export const plateDataEntryModulesOf = (
  modules: ReadonlyMap<string, string>,
): Result.Result<readonly string[], ClosureUnread> =>
  Result.map(
    reachedBy(
      builds.map((build) => plateWalk(programGraph(modules, build), modules, [dataEntry])),
      "data entry",
    ),
    (reached) => reached.map((module) => `packages/plate/${module}`),
  );

/**
 * What a data leaf's source states, read by its shape alone: one `export const <name> = { ... } as
 * const` whose every property is a string key with a string literal value, and nothing else (no
 * other statement, no call, no identifier reference, no template, no `import.meta`); or why it is
 * no such leaf. A module of this one shape loads nothing and runs nothing at import, however a load
 * would be spelled, since it holds no expression that could make one.
 */
type DataLeaf =
  | {
      readonly kind: "data";
      readonly name: string;
      readonly rows: readonly (readonly [string, string])[];
    }
  | { readonly kind: "refused"; readonly reason: string };

/**
 * Read a data leaf's record from its TypeScript source ({@link DataLeaf}).
 *
 * @param source The module's source.
 * @returns The record's name and its rows in source order, or why the module is no data leaf.
 */
export const dataLeafOf = (source: string): DataLeaf => {
  const { errors, program } = parseSync("leaf.ts", source, { lang: "ts", sourceType: "module" });
  const refused = (reason: string): DataLeaf => ({ kind: "refused", reason });

  if (errors.length > 0) {
    return refused("it does not parse");
  }

  const [statement, ...rest] = program.body;

  if (statement === undefined || rest.length > 0) {
    return refused("it holds other than one statement");
  }

  if (statement.type !== "ExportNamedDeclaration" || statement.declaration === null) {
    return refused("its statement is no exported declaration");
  }

  const declaration = statement.declaration;

  if (declaration.type !== "VariableDeclaration" || declaration.kind !== "const") {
    return refused("its declaration is no const");
  }

  const [declarator, ...others] = declaration.declarations;

  if (declarator === undefined || others.length > 0 || declarator.id.type !== "Identifier") {
    return refused("it declares other than one name");
  }

  const init = declarator.init;

  if (
    init?.type !== "TSAsExpression" ||
    init.typeAnnotation.type !== "TSTypeReference" ||
    init.typeAnnotation.typeName.type !== "Identifier" ||
    init.typeAnnotation.typeName.name !== "const" ||
    init.expression.type !== "ObjectExpression"
  ) {
    return refused("its value is no object literal `as const`");
  }

  const rows: (readonly [string, string])[] = [];

  for (const property of init.expression.properties) {
    if (
      property.type !== "Property" ||
      property.kind !== "init" ||
      property.computed ||
      property.method ||
      property.shorthand
    ) {
      return refused("a property is no plain key and value");
    }

    const key =
      property.key.type === "Identifier"
        ? property.key.name
        : property.key.type === "Literal" && typeof property.key.value === "string"
          ? property.key.value
          : undefined;
    const value =
      property.value.type === "Literal" && typeof property.value.value === "string"
        ? property.value.value
        : undefined;

    if (key === undefined || value === undefined) {
      return refused("a property is not a string key with a string literal value");
    }

    rows.push([key, value]);
  }

  return { kind: "data", name: declarator.id.name, rows };
};

/**
 * Name the rows of a record a module writes as object properties: each property, in any object of
 * the module, whose key (an identifier or a string) is one of the record's and whose value is the
 * string literal the record gives that key. A module that writes none of them holds no copy of the
 * record, however its object is named or nested.
 *
 * @param source The module's TypeScript source.
 * @param record The record whose rows are looked for.
 * @returns Each row written, as `key: value`, in source order; or the module does not parse.
 */
export const recordRowsIn = (
  source: string,
  record: Readonly<Record<string, string>>,
): { readonly kind: "read"; readonly rows: readonly string[] } | { readonly kind: "unread" } => {
  const { errors, program } = parseSync("module.ts", source, { lang: "ts", sourceType: "module" });

  if (errors.length > 0) {
    return { kind: "unread" };
  }

  const rows: string[] = [];

  new Visitor({
    Property: (property) => {
      const key =
        property.key.type === "Identifier"
          ? property.key.name
          : property.key.type === "Literal" && isText(property.key.value)
            ? property.key.value
            : undefined;

      if (
        key !== undefined &&
        Object.hasOwn(record, key) &&
        property.value.type === "Literal" &&
        property.value.value === record[key]
      ) {
        rows.push(`${key}: ${record[key]}`);
      }
    },
  }).visit(program);

  return { kind: "read", rows };
};
