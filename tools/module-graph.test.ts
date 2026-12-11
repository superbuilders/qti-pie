/**
 * Plate's module graph held to its rules from the repository's root, by the one reader of it
 * (`#tools/module-graph.ts`), the one the lint config derives the modules a page loads with.
 *
 * - The serving entries, plate's `.` and the UI's `./ui` and `./ui/client`, load no committed JSON
 *   but the tables serving reads ({@link servedTables}), so no cold start parses a table for
 *   nothing; and a planted table is refused.
 * - The modules a page loads are what the page builds' walks from the islands reach outside
 *   `src/ui/`, derived, not kept, MathLive's page module, which the math field's island loads by
 *   `import()` through plate's imports map, among them: a declaration or an `import()` planted in
 *   an island adds its module and a type-only declaration none, a planted load of a module plate
 *   lacks or of a computed specifier refuses the derivation, naming what the walk could not follow,
 *   and an island's import taken out drops the module only it reached.
 * - The modules the UI's data entry (`./ui/props`) reaches are what a program's walks from it reach
 *   through every load, a type-only import among them, derived, not kept: its item context, reach
 *   and the custom interaction's frame protocol among them, no rendering module; a planted load
 *   adds its module, a type-only one too, and one the walk cannot follow refuses the derivation.
 * - The Hotspot's island and the responses context, the entries a host outside qti-pie's workspace
 *   imports from plate's sources (`./ui/hotspot`, `./ui/responses`), load no module of crust's and
 *   so none of grizzle-text's: such a host installs UI SDK, effect, arkregex and React, and needs
 *   neither qti-pie's other packages nor its grizzle submodule. The walk follows every load a
 *   host's bundler follows, a static declaration and a dynamic `import()` alike, with no line it
 *   cannot read and no plate module it reaches that plate does not hold. A planted crust import,
 *   static or dynamic, the value model's lexical reading planted back into the responses context, a
 *   computed `import()` and a plate module plate does not hold are each found.
 * - MathLive's browser build, which holds its field element, is loaded by no module of any server
 *   build of a host's (Node's, an edge runtime's, a worker's, React Server Components'), each
 *   walked from every entry of plate's exports map under its own conditions (`buildConditions` in
 *   `#tools/module-graph.ts`): the math entry's island loads the module that loads it
 *   (`#plate/alpha/math-entry/mathlive.ts`) through plate's imports map, which gives a page, under
 *   `browser`, that module and every server a module that loads nothing of MathLive's. Under `node`
 *   MathLive's own entry is its server build, which has no field element, so a server build that
 *   reached a named import of it would refuse to build. Each page build, a browser's and Electron's
 *   or NW.js's renderer (which sets `node` too), loads it from that module alone. Rather than model
 *   every condition a bundler sets, the suite holds what a bundler must get right to one form, each
 *   a refusal:
 *
 *   - Every conditional entry of plate's imports map is exactly `react-server`, `edge-light`, `workerd`
 *     and `worker` to the server's module, `browser` to the page's, `node` to the server's and
 *     `default` to the page's, in that order;
 *   - No pattern of plate's maps but the imports map's `#plate/*` may match it;
 *   - Every module the reader reads has plate's package.json as the nearest above its real path, and
 *     the one walk of `src/` that the reader and this check share meets no symbolic link,
 *     `node_modules` folder or package.json, so every `#` specifier has the one scope the walk reads;
 *     and that package.json writes no key twice, so every parser reads it alike;
 *   - Each conditional specifier has one importer, its island (`conditionalImporters`);
 *   - Every name any module imports from it, statically or by destructuring an `import()`, is a named
 *     export of every module it gives, none of which exports `*`.
 *
 *   An import of MathLive or of the page's module by a relative path, a JavaScript module
 *   re-exporting MathLive, and the server's module missing are each found by a case of its own: a
 *   walk reads every kind of source and counts a plate module the sources do not hold as unresolved.
 *
 * @module
 */
import { regex } from "arkregex";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import { closuresAt, repoPathOf } from "@bjornpagen/testing/closure";
import { Array as Arr, Duration, Effect, Formatter, Option, Result, Schema } from "effect";
import { configurationMediaTypes } from "@qti-pie/pantry/qti/configuration-media-policy.ts";
import { kindedMediaTypes } from "@qti-pie/pantry/qti/kinded-media-policy.ts";
import { extensionMediaTypes } from "@qti-pie/pantry/qti/media-policy.ts";
import type { Closure, ClosureUnread } from "#tools/module-graph.ts";
import {
  dataLeafOf,
  recordRowsIn,
  hostClosure,
  importsNaming,
  pageBuilds,
  plateTree,
  repeatedKeysOf,
  scopeOf,
  packagesLoaded,
  plateClientModulesOf,
  plateDataEntryModulesOf,
  plateModules,
  serverBuilds,
  valueClosure,
  valueExportsOf,
} from "#tools/module-graph.ts";

/**
 * Plate's sources, tests included, by path under the package.
 */
const modules = plateModules();

/**
 * Every module plate's public surface reaches through declarations that load a module.
 */
const closure = valueClosure(modules, ["src/index.ts"]);

/**
 * The committed JSON modules the serving entries, `.` and the UI's `./ui` and `./ui/client`, may
 * load, each with what reads it while a host serves items. Any other JSON their closure reaches is
 * a table serving never reads, loaded and parsed on every cold start for nothing.
 */
const servedTables = {} satisfies Readonly<Record<string, string>>;

/**
 * List the committed JSON modules the roots reach that {@link servedTables} does not name.
 *
 * @param sources The modules' sources, by path under the package (`src/<x>`).
 * @param roots The paths to start from.
 * @returns Each such JSON module, in the order the walk first reached it.
 */
const unservedTables = (
  sources: ReadonlyMap<string, string>,
  roots: readonly string[],
): readonly string[] =>
  valueClosure(sources, roots).filter(
    (module) => module.endsWith(".json") && !Object.hasOwn(servedTables, module),
  );

/**
 * The part of plate's `package.json` this suite reads: its exports map.
 */
const Manifest = Schema.Struct({ exports: Schema.Record(Schema.String, Schema.String) });

/**
 * Read plate's exports map, once per case, so a manifest that does not decode fails only the
 * cases that read it.
 *
 * @returns Each subpath with the module it names, `./` and all.
 */
const plateExports = (): Readonly<Record<string, string>> =>
  Schema.decodeUnknownSync(Manifest)(
    JSON.parse(readFileSync(new URL("../packages/plate/package.json", import.meta.url), "utf-8")),
  ).exports;

/**
 * Plant a source line at the end of one of plate's modules, leaving the package as it is on disk.
 *
 * @param module The module's path under the package.
 * @param line The line.
 * @returns The modules, that one planted.
 */
const planted = (module: string, line: string): ReadonlyMap<string, string> =>
  new Map([...modules, [module, `${modules.get(module) ?? ""}\n${line}\n`]]);

describe("plate's serving entries", () => {
  it("load from the UI's entries, ./ui and ./ui/client, no committed JSON but the tables serving reads", () => {
    const exports = plateExports();
    const roots = ["./ui", "./ui/client"].map(
      (subpath) => exports[subpath]?.replace(regex("^\\./", "u"), "") ?? "",
    );

    assert.deepStrictEqual(roots, ["src/ui/index.ts", "src/ui/client.ts"]);
    assert.deepStrictEqual(unservedTables(modules, roots), []);
  });

  it("reach from the core, src/index.ts, more than ten modules, redact, restore and openAdmitted among them", () => {
    assert.isAbove(closure.length, 10);
    assert.includeMembers(
      [...closure],
      ["src/redact.ts", "src/restore.ts", "src/validate/admitted.ts", "src/document/read.ts"],
    );
  });

  it('load from the serving entry, the exports map\'s ".", no committed JSON but the tables serving reads', () => {
    const entry = plateExports()["."]?.replace(regex("^\\./", "u"), "") ?? "";

    assert.strictEqual(entry, "src/index.ts");
    assert.deepStrictEqual(unservedTables(modules, [entry]), []);
  });

  it("refuse a table serving never reads once the serving entry loads one (the plant)", () => {
    assert.sameMembers(
      [
        ...unservedTables(
          planted(
            "src/index.ts",
            'export { default as planted } from "#plate/planted.generated.json" with { type: "json" };',
          ),
          ["src/index.ts"],
        ),
      ],
      ["src/planted.generated.json"],
    );
  });
});

/**
 * The ways a planted line loads a module: a declaration, a type-only one and an `import()` of a
 * plate module, an `import()` of a module plate lacks, and one of a specifier the code computes.
 */
const plantedLoadForms = [
  "a declaration",
  "a type-only declaration",
  "an import()",
  "an import() of a module plate lacks",
  "a computed import()",
] as const;

/**
 * A way a planted line loads a module.
 */
type PlantedLoadForm = (typeof plantedLoadForms)[number];

/**
 * Write a line that loads a plate module in one of the ways a planted line may.
 *
 * @param form How it loads.
 * @param target The module it loads where the form names one plate holds, by path under `src/`.
 * @returns The line, two where the load's binding is used.
 */
const plantedLoad = (form: PlantedLoadForm, target: string): string => {
  switch (form) {
    case "a computed import()":
      return `const at = ["#plate", "${target}"].join("/");\nvoid import(at);`;
    case "a declaration":
      return `import { planted } from "#plate/${target}";\nplanted;`;
    case "a type-only declaration":
      return `import type { Planted } from "#plate/${target}";\nexport type { Planted };`;
    case "an import()":
      return `void import("#plate/${target}");`;
    case "an import() of a module plate lacks":
      return 'void import("#plate/absent.ts");';
  }
};

/**
 * What a derivation reads of a planted line: the modules it gains, or what it could not read or
 * follow.
 */
type PlantedReading =
  | { readonly gained: readonly string[]; readonly kind: "derived" }
  | {
      readonly kind: "refused";
      readonly unreadable: readonly { readonly line: number; readonly module: string }[];
      readonly unresolved: readonly { readonly module: string; readonly specifier: string }[];
    };

/**
 * A list of plate's modules as a case reads it: the paths, or what the walks could not read or
 * follow.
 */
type Derived =
  | { readonly kind: "derived"; readonly paths: readonly string[] }
  | Extract<PlantedReading, { readonly kind: "refused" }>;

/**
 * Read a derivation's result as a case does.
 *
 * @param derived The derivation's result.
 * @returns The paths, or what the walks could not read or follow.
 */
const derivedOf = (derived: Result.Result<readonly string[], ClosureUnread>): Derived =>
  Result.match(derived, {
    onFailure: ({ unreadable, unresolved }) => ({
      kind: "refused" as const,
      unreadable,
      unresolved,
    }),
    onSuccess: (paths) => ({ kind: "derived" as const, paths }),
  });

/**
 * Read what a derivation makes of a line planted at the end of one of plate's modules.
 *
 * @param derive The derivation.
 * @param module The module, by path under the package.
 * @param line The line.
 * @returns The modules the derivation gains, or what its walks could not read or follow.
 */
const plantedReading = (
  derive: (sources: ReadonlyMap<string, string>) => Result.Result<readonly string[], ClosureUnread>,
  module: string,
  line: string,
): PlantedReading => {
  const before = derivedOf(derive(modules));
  const known = new Set(before.kind === "derived" ? before.paths : []);
  const after = derivedOf(derive(planted(module, line)));

  return after.kind === "derived"
    ? { gained: after.paths.filter((reached) => !known.has(reached)), kind: "derived" }
    : after;
};

/**
 * State what a derivation's documentation gives a planted line: the target gained, nothing gained,
 * or the line or specifier its walks could not follow.
 *
 * @param reading What the documentation gives.
 * @param module The module the line is planted in, by path under the package.
 * @param line The line.
 * @param target The module the line loads, by path under `src/`.
 * @returns What a case reads of it.
 */
const statedReading = (
  reading: "gains" | "keeps" | "unreadable" | "unresolved",
  module: string,
  line: string,
  target: string,
): PlantedReading => {
  switch (reading) {
    case "gains":
      return { gained: [`packages/plate/src/${target}`], kind: "derived" };
    case "keeps":
      return { gained: [], kind: "derived" };
    case "unreadable":
      return {
        kind: "refused",
        unreadable: [{ line: `${modules.get(module) ?? ""}\n${line}`.split("\n").length, module }],
        unresolved: [],
      };
    case "unresolved":
      return {
        kind: "refused",
        unreadable: [],
        unresolved: [{ module, specifier: "#plate/absent.ts" }],
      };
  }
};

/**
 * What the modules a page loads make of each planted load in an island: a type-only declaration
 * loads nothing.
 */
const pageReadings = {
  "a computed import()": "unreadable",
  "a declaration": "gains",
  "a type-only declaration": "keeps",
  "an import()": "gains",
  "an import() of a module plate lacks": "unresolved",
} as const;

/**
 * The island a case plants a load in, and the module the load names, which no island reaches.
 */
const plantedIsland = {
  module: "src/ui/graphic-gap-match/graphic-gap-match.tsx",
  target: "digest.ts",
} as const;

/**
 * The modules a page loads, derived from some of plate's sources, as a case reads them.
 *
 * @param sources The modules' sources, by path under the package (`src/<x>`).
 * @returns The paths, or what the walks could not read or follow.
 */
const pageModulesOf = (sources: ReadonlyMap<string, string>): Derived =>
  derivedOf(plateClientModulesOf(sources));

describe("the modules a page loads, derived from the islands' closure", () => {
  it("are plate's modules outside the UI that an island loads, the placement machine, the area geometry, Alpha's math field and MathLive's page module the field's island loads by import() among them, and no UI module nor Alpha React module", () => {
    const derived = pageModulesOf(modules);
    const paths = derived.kind === "derived" ? derived.paths : [];

    assert.deepStrictEqual(derived.kind === "refused" ? derived : "derived", "derived");
    assert.includeMembers(
      [...paths],
      [
        "packages/plate/src/placement/machine.ts",
        "packages/plate/src/graphic/geometry.ts",
        "packages/plate/src/alpha/math-entry/field.ts",
        "packages/plate/src/alpha/math-entry/mathlive.ts",
      ],
    );
    assert.isFalse(paths.some((module) => module.startsWith("packages/plate/src/ui/")));
    assert.isFalse(
      paths.some(
        (module) => module.startsWith("packages/plate/src/alpha/") && module.endsWith(".tsx"),
      ),
    );
    assert.notIncludeMembers(
      [...paths],
      ["packages/plate/src/vocabulary.ts", "packages/plate/src/alpha/math-entry/no-mathlive.ts"],
    );
  });

  it.effect(
    "gain a module an island starts to load by a declaration or an import() and none it imports by a type-only declaration, and are refused, naming the line, once an island loads what the walk cannot follow (the plant)",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "one line planted in one island: a declaration, a type-only declaration or an import() of a plate module no island reached, an import() of a module plate lacks, or an import() of a computed specifier",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<PlantedLoadForm>(plantedLoadForms),
            generator: (source) => ({ form: source.draw(element(plantedLoadForms)) }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "plateClientModulesOf's documentation: every module a page build's walk from the islands reaches, through every load a bundler follows, and refused where a walk cannot read a line or follow a specifier",
            },
            suite: "tools/module-graph/page-modules",
          },
          ({ form }, c) =>
            Effect.sync(() => {
              const { module, target } = plantedIsland;
              const line = plantedLoad(form, target);

              c.note(form);
              assert.include(modules.get(module) ?? "", '"use client"');
              assert.deepStrictEqual(
                plantedReading(plateClientModulesOf, module, line),
                statedReading(pageReadings[form], module, line, target),
              );
            }),
        ),
      ),
  );

  it("lose a module once no island loads it (the plant)", () => {
    const board = "packages/plate/src/placement/match-board.ts";
    const withoutBoard = new Map(
      [...modules].map(([module, source]) => [
        module,
        source.replaceAll(
          'from "#plate/placement/match-board.ts"',
          'from "#plate/placement/machine.ts"',
        ),
      ]),
    );

    assert.deepStrictEqual(
      [pageModulesOf(modules), pageModulesOf(withoutBoard)].map((derived) =>
        derived.kind === "derived" ? derived.paths.filter((module) => module === board) : derived,
      ),
      [[board], []],
    );
  });
});

/**
 * What the modules the UI's data entry reaches make of each planted load in it: a type-only
 * declaration is compiled as any other.
 */
const entryReadings = {
  "a computed import()": "unreadable",
  "a declaration": "gains",
  "a type-only declaration": "gains",
  "an import()": "gains",
  "an import() of a module plate lacks": "unresolved",
} as const;

/**
 * The UI's data entry, the module a case plants a load in, and the module the load names, a leaf
 * the entry does not reach.
 */
const plantedEntry = { module: "src/ui/props.ts", target: "interactions/eliminated.ts" } as const;

describe("the modules the UI's data entry reaches, derived from its closure", () => {
  it("are every module the exports map's ./ui/props reaches through every load, a type-only import among them, the UI's item context, its reach and the custom interaction's frame protocol among them, and no rendering module", () => {
    const derived = derivedOf(plateDataEntryModulesOf(modules));
    const paths = derived.kind === "derived" ? derived.paths : [];

    assert.strictEqual(plateExports()["./ui/props"], `./${plantedEntry.module}`);
    assert.deepStrictEqual(derived.kind === "refused" ? derived : "derived", "derived");
    assert.includeMembers(
      [...paths],
      [
        "packages/plate/src/ui/props.ts",
        "packages/plate/src/ui/item/context.ts",
        "packages/plate/src/ui/item/html.ts",
        "packages/plate/src/ui/item/ids.ts",
        "packages/plate/src/ui/item/interactions/marks.ts",
        "packages/plate/src/ui/item/reach.ts",
        "packages/plate/src/ui/portable-custom/protocol.ts",
        "packages/plate/src/vocabulary.ts",
      ],
    );
    assert.deepStrictEqual(
      paths.filter((module) => module.endsWith(".tsx")),
      [],
    );
  });

  it.effect(
    "gain a module the entry starts to load by a declaration, a type-only declaration or an import(), and are refused, naming the line, once it loads what the walk cannot follow (the plant)",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "one line planted in the UI's data entry: a declaration, a type-only declaration or an import() of a plate module it did not reach, an import() of a module plate lacks, or an import() of a computed specifier",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<PlantedLoadForm>(plantedLoadForms),
            generator: (source) => ({ form: source.draw(element(plantedLoadForms)) }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "plateDataEntryModulesOf's documentation: every module a program's walk from the entry reaches under any build's conditions, through every load, a type-only declaration among them, and refused where a walk cannot read a line or follow a specifier",
            },
            suite: "tools/module-graph/data-entry-modules",
          },
          ({ form }, c) =>
            Effect.sync(() => {
              const { module, target } = plantedEntry;
              const line = plantedLoad(form, target);

              c.note(form);
              assert.deepStrictEqual(
                plantedReading(plateDataEntryModulesOf, module, line),
                statedReading(entryReadings[form], module, line, target),
              );
            }),
        ),
      ),
  );
});

/**
 * The packages a host outside qti-pie's workspace installs to render the Hotspot's island from
 * plate's sources, with the responses context that holds its response: UI SDK, effect, arkregex
 * and React, and processing's value model, the one home of a QTI value (6fb43548), through its
 * entry that imports nothing (`@qti-pie/processing/value.ts`); never crust, nor grizzle-text and
 * qti-pie's grizzle submodule, which only the lexical reader and writer and XML's whitespace rules
 * load (`@qti-pie/processing/lexical.ts`, `@qti-pie/crust/text.ts`).
 */
const hotspotHostPackages: readonly string[] = [
  "@qti-pie/processing",
  "@ui-sdk/core",
  "@ui-sdk/react",
  "arkregex",
  "effect",
  "react",
];

/**
 * The modules of the exports map's `./ui/hotspot` and `./ui/responses`, the entries such a host
 * imports.
 *
 * @returns Their paths under the package, in that order.
 */
const hotspotHostRoots = (): readonly string[] => {
  const exports = plateExports();

  return ["./ui/hotspot", "./ui/responses"].map(
    (subpath) => exports[subpath]?.replace(regex("^\\./", "u"), "") ?? "",
  );
};

/**
 * The repository's root, absolute, where the toolchain's resolver reads the working tree.
 */
const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));

describe("the Hotspot's island and the responses context, as a host outside qti-pie's workspace loads them", () => {
  it("load UI SDK, effect, arkregex, React and processing's value model, and no module of crust's or grizzle-text's", () => {
    const roots = hotspotHostRoots();

    assert.deepStrictEqual(roots, ["src/ui/hotspot/hotspot.tsx", "src/ui/responses.tsx"]);
    assert.deepStrictEqual(packagesLoaded(modules, roots), hotspotHostPackages);
  });

  it("are walked whole in the server's build and the page's: every line read, every specifier followed, every plate module reached held", () => {
    const page = hostClosure(modules, hotspotHostRoots(), "page");
    const server = hostClosure(modules, hotspotHostRoots(), "server");

    assert.deepStrictEqual(
      [
        [...page.unreadable, ...server.unreadable],
        [...page.unresolved, ...server.unresolved],
      ],
      [[], []],
    );
    assert.deepStrictEqual(
      [...page.reached, ...server.reached].filter((module) => !modules.has(module)),
      [],
    );
  });

  it("refuse a plate module plate does not hold once the island imports one, as unresolved (the plant)", () => {
    const walked = hostClosure(
      planted(
        "src/ui/picks/picks-group.tsx",
        'import { absent } from "#plate/absent.ts";\nabsent;',
      ),
      hotspotHostRoots(),
      "page",
    );

    assert.deepStrictEqual(walked.unresolved, [
      { module: "src/ui/picks/picks-group.tsx", specifier: "#plate/absent.ts" },
    ]);
    assert.notInclude([...walked.reached], "src/absent.ts");
  });

  it("read no line a computed import() stands on (the plant)", () => {
    const walked = hostClosure(
      planted(
        "src/ui/picks/picks-group.tsx",
        'const at = ["@qti-pie", "crust/text.ts"].join("/");\nvoid import(at);',
      ),
      hotspotHostRoots(),
      "page",
    );

    assert.deepStrictEqual(
      walked.unreadable.map(({ module }) => module),
      ["src/ui/picks/picks-group.tsx"],
    );
  });

  it("load crust once a module the island reaches imports it by import() (the plant)", () => {
    assert.includeMembers(
      [
        ...packagesLoaded(
          planted("src/ui/picks/picks-group.tsx", 'void import("@qti-pie/crust/text.ts");'),
          hotspotHostRoots(),
        ),
      ],
      ["@qti-pie/crust"],
    );
  });

  it("load crust once the responses context imports a model module that reads XML's whitespace by import() (the plant)", () => {
    assert.includeMembers(
      [
        ...packagesLoaded(
          planted("src/ui/responses.tsx", 'void import("#plate/model/integer-ref.ts");'),
          hotspotHostRoots(),
        ),
      ],
      ["@qti-pie/crust"],
    );
  });

  it("load crust once a module the island reaches imports it (the plant)", () => {
    assert.includeMembers(
      [
        ...packagesLoaded(
          planted(
            "src/ui/picks/picks-group.tsx",
            'import { trimmed } from "@qti-pie/crust/text.ts";\ntrimmed;',
          ),
          hotspotHostRoots(),
        ),
      ],
      ["@qti-pie/crust"],
    );
  });

  it("load crust once the responses context imports a model module that reads XML's whitespace (the plant)", () => {
    assert.includeMembers(
      [
        ...packagesLoaded(
          planted(
            "src/ui/responses.tsx",
            'import { integerOrRefOf } from "#plate/model/integer-ref.ts";\nintegerOrRefOf;',
          ),
          hotspotHostRoots(),
        ),
      ],
      ["@qti-pie/crust"],
    );
  });

  it.effect(
    "hold no file of crust's or of the grizzle submodule in the closure the toolchain's resolver gives, processing's sources followed whole",
    () =>
      Effect.gen(function* resolved() {
        const roots = hotspotHostRoots().flatMap((root) =>
          Option.toArray(repoPathOf(`packages/plate/${root}`)),
        );
        if (!Arr.isReadonlyArrayNonEmpty(roots)) {
          return assert.fail("the island's roots name no file of the repository");
        }

        const closures = yield* closuresAt(repositoryRoot, roots, ["browser"]).pipe(
          Effect.provide(NodeFileSystem.layer),
        );
        const files = [...closures.values()].flatMap((each) => each.files);

        assert.deepStrictEqual(
          files.filter((file) => file.startsWith("packages/crust/") || file.startsWith("vendor/")),
          [],
        );
        assert.isTrue(files.some((file) => file.startsWith("packages/processing/")));
      }),
  );
});

/**
 * The module that loads MathLive's browser build, its field element among it, and sets MathLive up
 * for the page, once (`#plate/alpha/math-entry/mathlive.ts`).
 */
const mathLiveModule = "src/alpha/math-entry/mathlive.ts";

/**
 * The module every server build takes in {@link mathLiveModule}'s place, which loads nothing of
 * MathLive's.
 */
const serverModule = "src/alpha/math-entry/no-mathlive.ts";

/**
 * Plate's package folder, as a URL.
 */
const plateFolderUrl = new URL("../packages/plate/", import.meta.url);

/**
 * The specifier the island loads {@link mathLiveModule} by, which plate's imports map gives each
 * build's module.
 */
const mathLiveSpecifier = "#plate/alpha/math-entry/mathlive.ts";

/**
 * The one form of a conditional entry of plate's imports map, its keys in order. The server
 * runtimes' own keys come first: React Server Components', Next.js's edge runtime's and a worker's
 * (workerd's own, then the common one), each ahead of `browser`, which edge runtimes and workers
 * also set. Then `browser`, which every page build sets, Electron's and NW.js's renderers among
 * them, though they set `node` too; then `node`, which a Node server sets without `browser`; then
 * `default`. No other key may stand in the entry, so no condition a build sets beside these
 * (`production`, `module`, `development`) can choose for it.
 */
const entryKeys: readonly string[] = [
  "react-server",
  "edge-light",
  "workerd",
  "worker",
  "browser",
  "node",
  "default",
];

/**
 * The keys of {@link entryKeys} that name the server's module.
 */
const serverKeys: readonly string[] = ["react-server", "edge-light", "workerd", "worker", "node"];

/**
 * The keys of {@link entryKeys} that name the page's module.
 */
const pageKeys: readonly string[] = ["browser", "default"];

/**
 * The one importer each conditional specifier of plate's imports map may have, the rule the
 * parity case holds besides parity: a conditional module is a seam of one island's, so a second
 * importer by the conditional specifier is a new seam that needs its own review, never one that
 * rides on this one. Another spelling (a relative path, `#plate/…/../…`) reaches no conditional
 * seam at all but the page's module itself, which the server walks refuse.
 */
const conditionalImporters: Readonly<Record<string, readonly string[]>> = {
  "#plate/alpha/math-entry/mathlive.ts": ["src/alpha/math-entry/math-entry.tsx"],
};

/**
 * Alpha's math entry island, which loads {@link mathLiveModule} by `import()` once it mounts.
 */
const mathEntryIsland = "src/alpha/math-entry/math-entry.tsx";

/**
 * The specifiers of MathLive's a server may load: its server build, `mathlive/ssr`, and its two
 * style sheets. Any other, `mathlive` itself and every other subpath, is its browser build or loads
 * it.
 */
const serverMathLive: ReadonlySet<string> = new Set([
  "mathlive/fonts.css",
  "mathlive/ssr",
  "mathlive/static.css",
]);

/**
 * The part of plate's `package.json` the condition cases read: its imports map, each entry a path
 * or a condition object.
 */
const ImportsManifest = Schema.Struct({
  imports: Schema.Record(
    Schema.String,
    Schema.Union([Schema.String, Schema.Record(Schema.String, Schema.String)]),
  ),
});

/**
 * Read plate's imports map.
 *
 * @returns Each specifier with its target or its condition object.
 */
const plateImports = () =>
  Schema.decodeUnknownSync(ImportsManifest)(
    JSON.parse(readFileSync(new URL("../packages/plate/package.json", import.meta.url), "utf-8")),
  ).imports;

/**
 * The modules of every entry of plate's exports map a host's server may import: every script entry,
 * its test support (`./test/*`) among them, since a host's server shell loads test support too
 * (specimen's `src/ui/clients.ts` loads `@qti-pie/plate/test/modules`); all but its style sheets.
 *
 * @returns Their paths under the package, in the map's order.
 */
const servedRoots = (): readonly string[] =>
  Object.entries(plateExports())
    .filter(([, module]) => !module.endsWith(".css"))
    .map(([, module]) => module.replace(regex("^\\./", "u"), ""));

/**
 * Name the modules of a walk that load MathLive's browser build: every load that brings `mathlive`
 * or a subpath of it at run time but those {@link serverMathLive} names. Under `node` MathLive's
 * own entry is its server build, which has no field element, so only a page's module may load it.
 *
 * @param walked The walk.
 * @returns The modules, each once, in the order the walk followed their loads.
 */
const mathLiveLoaders = (walked: Closure): readonly string[] => [
  ...new Set(
    walked.outside
      .filter(
        ({ specifier }) =>
          regex("^mathlive(?:/|$)", "u").test(specifier) && !serverMathLive.has(specifier),
      )
      .map(({ module }) => module),
  ),
];

/**
 * Walk every server build of the model from plate's served entries ({@link serverBuilds}), in turn.
 *
 * @param sources The modules' sources, by path under the package (`src/<x>`).
 * @returns Each build's walk, in the model's order.
 */
const serverWalks = (sources: ReadonlyMap<string, string>): readonly Closure[] =>
  serverBuilds.map((build) => hostClosure(sources, servedRoots(), build));

describe("MathLive's browser build, as a host's server builds and its page load plate's entries", () => {
  it("is reached by no module of any server build (Node's, an edge runtime's, a worker's, React Server Components'), each rendering the math entry's island and walked whole", () => {
    const walks = serverWalks(modules);

    assert.deepStrictEqual(
      walks.flatMap(({ unreadable, unresolved }) => [...unreadable, ...unresolved]),
      [],
    );
    assert.isTrue(walks.every(({ reached }) => reached.includes(mathEntryIsland)));
    assert.isTrue(walks.every(({ reached }) => reached.includes(serverModule)));
    assert.isFalse(walks.some(({ reached }) => reached.includes(mathLiveModule)));
    assert.deepStrictEqual(walks.flatMap(mathLiveLoaders), []);
  });

  it("is loaded in each page build (a browser's, and Electron's or NW.js's renderer, which sets node too) by the module the island imports once it mounts, and by no other", () => {
    const walks = pageBuilds.map((build) => hostClosure(modules, servedRoots(), build));

    assert.deepStrictEqual(
      walks.flatMap(({ unreadable, unresolved }) => [...unreadable, ...unresolved]),
      [],
    );
    assert.isTrue(
      walks.every(
        ({ reached }) => reached.includes(mathEntryIsland) && reached.includes(mathLiveModule),
      ),
    );
    assert.isFalse(walks.some(({ reached }) => reached.includes(serverModule)));
    assert.deepStrictEqual(
      walks.map(mathLiveLoaders),
      pageBuilds.map(() => [mathLiveModule]),
    );
  });

  it("is chosen by plate's imports map in one closed, ordered form: the server runtimes' keys to the server's module, then browser to the page's, node to the server's and default to the page's", () => {
    const forms = Object.entries(plateImports()).flatMap(([specifier, target]) =>
      Schema.is(Schema.String)(target)
        ? []
        : [
            {
              keys: Object.keys(target),
              page: [...new Set(pageKeys.map((key) => target[key]))],
              server: [...new Set(serverKeys.map((key) => target[key]))],
              specifier,
            },
          ],
    );

    assert.deepStrictEqual(forms, [
      {
        keys: [...entryKeys],
        page: [`./${mathLiveModule}`],
        server: [`./${serverModule}`],
        specifier: mathLiveSpecifier,
      },
    ]);
  });

  it("is matched by no pattern of plate's maps but the imports map's #plate/*, which its exact key outranks, so no resolver's ranking of patterns can differ from the walk's", () => {
    assert.deepStrictEqual(
      [...Object.keys(plateImports()), ...Object.keys(plateExports())].filter((key) =>
        key.includes("*"),
      ),
      ["#plate/*"],
    );
  });

  it("is resolved in the one package scope the walk reads: the walk of src/ that reads every module meets no symbolic link, node_modules folder or package.json, and every module it reads has plate's package.json as the nearest above its real path", () => {
    const { files, refused } = plateTree();

    assert.deepStrictEqual(refused, []);
    assert.deepStrictEqual(
      files.filter((file) => !Option.contains(scopeOf(file), "")),
      [],
    );
    assert.includeMembers([...files], [mathEntryIsland, mathLiveModule, serverModule]);
  });

  it("is chosen by a package.json that writes no key twice in an object, so every parser reads it alike", () => {
    assert.deepStrictEqual(
      repeatedKeysOf(readFileSync(new URL("package.json", plateFolderUrl), "utf-8")),
      { kind: "read", repeated: [] },
    );
  });

  it("is imported through a conditional specifier by its one island alone (conditionalImporters)", () => {
    assert.deepStrictEqual(
      Object.fromEntries(
        Object.entries(plateImports()).flatMap(([specifier, target]) =>
          Schema.is(Schema.String)(target)
            ? []
            : [[specifier, importsNaming(modules, specifier).map(({ module }) => module)]],
        ),
      ),
      conditionalImporters,
    );
  });

  it("is replaced on a server by a module that exports, by name, every name an importer takes from it, as the page's does, and neither exports *", () => {
    const entries = Object.entries(plateImports()).flatMap(([specifier, target]) =>
      Schema.is(Schema.String)(target)
        ? []
        : [
            {
              specifier,
              targets: [...new Set(Object.values(target))].map((module) =>
                module.replace(regex("^\\./", "u"), ""),
              ),
            },
          ],
    );
    const missing = entries.flatMap(({ specifier, targets }) =>
      importsNaming(modules, specifier).flatMap(({ module, names }) =>
        targets.flatMap((target) => {
          const exported = valueExportsOf(target, modules.get(target) ?? "");

          return Option.match(names, {
            onNone: () => [`${module} takes ${specifier} whole`],
            onSome: (taken) =>
              taken
                .filter((name) => !exported.includes(name))
                .map((name) => `${target} lacks ${name}, which ${module} imports`),
          });
        }),
      ),
    );
    const starred = entries.flatMap(({ targets }) =>
      targets.filter((target) => valueExportsOf(target, modules.get(target) ?? "").includes("*")),
    );

    assert.includeDeepMembers(
      [...importsNaming(modules, mathLiveSpecifier)],
      [{ module: mathEntryIsland, names: Option.some(["madeField"]) }],
    );
    assert.deepStrictEqual([missing, starred], [[], []]);
  });

  it("is reached by the server builds once the island imports MathLive's field element itself (the plant)", () => {
    assert.deepStrictEqual(
      serverWalks(
        planted(mathEntryIsland, 'import { MathfieldElement } from "mathlive";\nMathfieldElement;'),
      ).map(mathLiveLoaders),
      serverBuilds.map(() => [mathEntryIsland]),
    );
  });

  it("is reached by the server builds once the island imports the page's module by a relative path (the plant)", () => {
    assert.isTrue(
      serverWalks(planted(mathEntryIsland, 'void import("./mathlive.ts");')).every(({ reached }) =>
        reached.includes(mathLiveModule),
      ),
    );
  });

  it("is reached by the server builds once a module they reach loads a JavaScript file that re-exports MathLive (the plant)", () => {
    const sources = new Map([
      ...planted(mathEntryIsland, 'import { Eager } from "#plate/alpha/eager.js";\nEager;'),
      ["src/alpha/eager.js", 'export { MathfieldElement as Eager } from "mathlive/vue";\n'],
    ]);

    assert.deepStrictEqual(
      serverWalks(sources).map(mathLiveLoaders),
      serverBuilds.map(() => ["src/alpha/eager.js"]),
    );
  });

  it("refuse the server builds a module plate's imports map names that the sources do not hold (the plant)", () => {
    const withoutStub = new Map([...modules].filter(([module]) => module !== serverModule));

    assert.isTrue(
      serverWalks(withoutStub).every(({ unresolved }) =>
        unresolved.some(({ specifier }) => specifier === "#plate/alpha/math-entry/mathlive.ts"),
      ),
    );
  });
});

/**
 * Pantry's three media policy leaves, each by the file its specifier names as an application
 * resolves it, through pantry's exports map, so a remap of the specifier to another module is the
 * module read, with the record it exports: the extensions that fix their files' type, the types of
 * the extensions whose type the reference decides, and the types of a Portable Custom
 * Interaction's configuration files.
 */
const mediaPolicyLeaves = [
  {
    file: fileURLToPath(import.meta.resolve("@qti-pie/pantry/qti/media-policy.ts")),
    name: "extensionMediaTypes",
    record: extensionMediaTypes,
  },
  {
    file: fileURLToPath(import.meta.resolve("@qti-pie/pantry/qti/kinded-media-policy.ts")),
    name: "kindedMediaTypes",
    record: kindedMediaTypes,
  },
  {
    file: fileURLToPath(import.meta.resolve("@qti-pie/pantry/qti/configuration-media-policy.ts")),
    name: "configurationMediaTypes",
    record: configurationMediaTypes,
  },
] as const;

/**
 * Hold a media policy leaf to its shape: one exported const object of string keys and string
 * literal values, as const, and nothing else, whose rows are the record it exports.
 *
 * @param leaf The leaf's file, its record's name and its record.
 */
const holdsLeaf = (leaf: (typeof mediaPolicyLeaves)[number]) => {
  const read = dataLeafOf(readFileSync(leaf.file, "utf-8"));

  assert.strictEqual(read.kind, "data", leaf.file);
  assert.deepStrictEqual(read.kind === "data" ? read.name : read.reason, leaf.name);
  assert.sameDeepMembers([...(read.kind === "data" ? read.rows : [])], Object.entries(leaf.record));
};

describe("pantry's media policy", () => {
  it("is a leaf for the extensions that fix their type, so an application that reads it loads no level and runs nothing: @qti-pie/pantry/qti/media-policy.ts resolves to one exported const object of string keys and string literal values, as const, and nothing else, so no spelling of a load can stand in it", () => {
    holdsLeaf(mediaPolicyLeaves[0]);
  });

  it("is a leaf for the extensions whose type the reference decides: @qti-pie/pantry/qti/kinded-media-policy.ts resolves to one exported const object of string keys and string literal values, as const, and nothing else", () => {
    holdsLeaf(mediaPolicyLeaves[1]);
  });

  it("is a leaf for a Portable Custom Interaction's configuration files: @qti-pie/pantry/qti/configuration-media-policy.ts resolves to one exported const object of string keys and string literal values, as const, and nothing else", () => {
    holdsLeaf(mediaPolicyLeaves[2]);
  });

  it("has one home: no other module of pantry's src/ writes a row of either record", () => {
    const pantrySrc = fileURLToPath(new URL("../packages/pantry/src/", import.meta.url));
    const leafFiles: readonly string[] = mediaPolicyLeaves.map(({ file }) => file);
    const copies = readdirSync(pantrySrc, { encoding: "utf-8", recursive: true })
      .filter((file) => regex("\\.[cm]?tsx?$", "u").test(file))
      .map((file) => path.join(pantrySrc, file))
      .filter((file) => !leafFiles.includes(file))
      .flatMap((file) =>
        mediaPolicyLeaves.flatMap(({ record }) => {
          const read = recordRowsIn(readFileSync(file, "utf-8"), record);

          return read.kind === "unread"
            ? [`${file}: unread`]
            : read.rows.map((row) => `${file}: ${row}`);
        }),
      );

    assert.deepStrictEqual(copies, []);
  });
});
