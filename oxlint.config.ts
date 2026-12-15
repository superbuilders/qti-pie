import { globSync } from "node:fs";
import { builtinModules } from "node:module";
import { dirname, join } from "node:path";
import { ownPlugin, standard } from "@bjornpagen/devtools/preset";
import type {
  RestrictedGlobal,
  RestrictedImports,
  RestrictedProperty,
  Restriction,
} from "@bjornpagen/devtools/preset";
import { CASE_LISTS } from "@bjornpagen/testing/oxlint";
import { defineConfig } from "oxlint";
import { Option, Result } from "effect";
import {
  packageNameIn,
  plateClientModulesOf,
  plateDataEntryModulesOf,
  plateModules,
} from "#tools/module-graph.ts";
import workspace from "#tools/lint-plugin.ts";
import toolchain from "#toolchain.config.ts";

/**
 * The toolchain's standard bound to qti-pie's toolchain: `active` types an exception block's rules
 * against what qti-pie rejects, and `lintConfig` builds the configuration from qti-pie's lists.
 */
const { active, lintConfig } = standard(toolchain);

/**
 * The repository's root, from which every path below is relative.
 */
const root: string = import.meta.dirname;

/**
 * The repository-relative paths a glob names, sorted, so a list the configuration derives is the
 * same on every run.
 *
 * @param pattern The glob, relative to the repository's root.
 * @returns The paths.
 */
const pathsOf = (pattern: string): ReadonlyArray<string> =>
  globSync(pattern, { cwd: root }).toSorted();

/**
 * Import lists joined: their paths and their patterns, in order.
 *
 * @param lists The lists.
 * @returns One list holding them all.
 */
const joined = (...lists: ReadonlyArray<RestrictedImports>): RestrictedImports => ({
  paths: lists.flatMap((list) => list.paths),
  patterns: lists.flatMap((list) => list.patterns),
});

/**
 * A ban of modules by exact name and of every subpath of them, each with the message: a group
 * matches a specifier anchored at its start where it holds a slash (`vitest/**` is `vitest/config`,
 * never `#plate/vitest/x`), and a bare name would match any segment of any specifier, so a module's
 * own name is an exact path.
 *
 * @param names The modules.
 * @param message Why they are banned.
 * @param allowTypeImports Whether a type-only import, which loads nothing, stays allowed.
 * @returns The ban's lists.
 */
const modulesBanned = (
  names: ReadonlyArray<string>,
  message: string,
  allowTypeImports: boolean,
): RestrictedImports => ({
  paths: names.map((name) => ({ allowTypeImports, message, name })),
  patterns: [{ allowTypeImports, group: names.map((name) => `${name}/**`), message }],
});

/**
 * No module imports by an absolute or `file:` path. The preset bans a relative specifier itself.
 */
const absolutePaths: RestrictedImports = {
  paths: [],
  patterns: [
    {
      group: ["/**", "file:**"],
      message:
        "Use the package's `#<package>/*` import alias or a dependency's exported name instead of an absolute or `file:` path.",
    },
  ],
};

/**
 * Core never imports `alpha/`. A package's `src/alpha/` holds Alpha's QTI extensions, each
 * conformant to the specification, and core, every module outside an `alpha/` folder, reaches none
 * of them: a host plugs one in through a registry, or content holds it, as an item's package holds
 * its PCI's module file. It refuses the package's own alias (`#plate/alpha/…`) and another
 * package's export (`@qti-pie/plate/alpha/…`) alike, a type-only import too. The restrictions on
 * `alpha/` folders, after every other, restate their lists without it.
 */
const coreRefusesAlpha: RestrictedImports = {
  paths: [],
  patterns: [
    {
      group: ["**/alpha", "**/alpha/**"],
      message:
        "Core never imports alpha/: Alpha's extensions reach a host through a registry, or content through its loader.",
    },
  ],
};

/**
 * Every Node built-in by its own name, with and without `node:`.
 */
const nodeBuiltins: ReadonlyArray<string> = [
  ...new Set(
    builtinModules.flatMap((name) => {
      const bare = name.startsWith("node:") ? name.slice("node:".length) : name;

      return [bare, `node:${bare}`];
    }),
  ),
].toSorted();

/**
 * Plate's modules run on any host, so they load no Node built-in; a type-only import loads nothing.
 */
const plateRefusesNode: RestrictedImports = modulesBanned(
  nodeBuiltins,
  "plate's modules run on any host, so they load no Node built-in.",
  true,
);

/**
 * Plate defines its UI SDK primitives through its own `definePrimitive`
 * (`#plate/ui/define-primitive.ts`), which refuses a slot whose parts take props but carry no key;
 * that module's restriction, the one place it is lifted, defines through UI SDK's.
 */
const plateRefusesUiSdkDefine: RestrictedImports = {
  paths: [
    {
      allowTypeImports: true,
      importNames: ["definePrimitive"],
      message:
        "Define a plate primitive with definePrimitive from #plate/ui/define-primitive.ts, which refuses a slot whose parts take props but no key.",
      name: "@ui-sdk/core",
    },
  ],
  patterns: [],
};

/**
 * What else plate's modules may not load, so the rule holds file by file and needs no walk of the
 * module graph: its served entries stay loadable by any host and its islands by a page. Test
 * support (the Node-only corpus reader among it), the test runner by package, so no re-export under
 * another name routes around the list, and pantry and grizzle. A type-only import of test support
 * or the test runner loads nothing, and is allowed; one of pantry or grizzle is refused too, since
 * TypeScript compiles what it names and a host that installs plate installs neither.
 */
const plateRefusesHostless: RestrictedImports = joined(
  {
    paths: [],
    patterns: [
      {
        allowTypeImports: true,
        group: ["#plate/test/**"],
        message: "plate's modules load no test support: move the shared code out of src/test/.",
      },
    ],
  },
  modulesBanned(
    ["vitest", "@effect/vitest", "vite-plus"],
    "plate's modules load no test runner.",
    true,
  ),
  {
    paths: [],
    patterns: [
      {
        allowTypeImports: true,
        group: ["@vitest/**"],
        message: "plate's modules load no test runner.",
      },
    ],
  },
  modulesBanned(
    ["@qti-pie/qti", "@bjornpagen/grizzle", "@bjornpagen/grizzle-text"],
    "plate depends on crust, never on pantry, grizzle or grizzle-text, a type-only import included: it reads grizzle-text through crust's re-exports (@qti-pie/crust/regex.ts, @qti-pie/crust/text.ts, @qti-pie/crust/uri.ts).",
    false,
  ),
  {
    paths: [],
    patterns: [
      {
        allowTypeImports: false,
        group: ["@grizzle/**"],
        message:
          "plate depends on crust, never on grizzle: it reads grizzle-text through crust's re-exports.",
      },
    ],
  },
);

/**
 * Every ban plate's modules are held to: no Node built-in, nothing a host lacks, and no UI SDK
 * primitive but through plate's own `definePrimitive`.
 */
const plateCore: RestrictedImports = joined(
  plateRefusesNode,
  plateRefusesHostless,
  plateRefusesUiSdkDefine,
);

/**
 * The UI entries server code never imports, a type-only import included, since TypeScript compiles
 * what it names: the rendering entry and the client entry, whose modules reach the islands, which a
 * server's program cannot compile (MathLive resolves to its `node` build, with no
 * `MathfieldElement`).
 */
const serverRefusesUi: RestrictedImports = {
  paths: [
    {
      message:
        "Server code imports the UI's types from `@qti-pie/plate/ui/props`, never the UI's rendering entry.",
      name: "@qti-pie/plate/ui",
    },
    {
      message:
        "Server code imports the UI's types from `@qti-pie/plate/ui/props`, never the UI's client entry.",
      name: "@qti-pie/plate/ui/client",
    },
  ],
  patterns: [],
};

/**
 * Why an effect-free package refuses what it refuses, by kind.
 */
const effectFreeReason = {
  clock:
    "An effect-free package reads no clock and sets no timer: an instant is its caller's argument.",
  environment:
    "An effect-free package reads no environment: what it needs is its caller's argument.",
  io: "An effect-free package performs no I/O: its caller reads and writes.",
  node: "An effect-free package loads no Node built-in, so it runs on any host.",
  randomness:
    "An effect-free package draws no ambient randomness: a seed is its caller's argument, and its draws are its own keyed stream.",
  synchronous: "An effect-free package is synchronous: it schedules nothing and awaits nothing.",
} as const;

/**
 * The globals an effect-free package never reads, grizzle's engine's list (its `ENGINE_GLOBALS`).
 */
const effectFreeGlobals: ReadonlyArray<RestrictedGlobal> = [
  { message: effectFreeReason.clock, name: "Date" },
  { message: effectFreeReason.clock, name: "performance" },
  { message: effectFreeReason.clock, name: "setTimeout" },
  { message: effectFreeReason.clock, name: "clearTimeout" },
  { message: effectFreeReason.clock, name: "setInterval" },
  { message: effectFreeReason.clock, name: "clearInterval" },
  { message: effectFreeReason.clock, name: "setImmediate" },
  { message: effectFreeReason.clock, name: "clearImmediate" },
  { message: effectFreeReason.synchronous, name: "queueMicrotask" },
  { message: effectFreeReason.synchronous, name: "Promise" },
  { message: effectFreeReason.environment, name: "process" },
  { message: effectFreeReason.io, name: "fetch" },
  { message: effectFreeReason.io, name: "WebSocket" },
  { message: effectFreeReason.randomness, name: "crypto" },
  { message: effectFreeReason.environment, name: "navigator" },
];

/**
 * The effect-free globals read as properties of a global object (`globalThis.Date.now()`,
 * `self.crypto`), which `no-restricted-globals` never sees: each is refused on `globalThis`,
 * `global`, `self` and `window` as it is by its own name.
 */
const effectFreeProperties: ReadonlyArray<RestrictedProperty> = [
  "globalThis",
  "global",
  "self",
  "window",
].flatMap((object) =>
  effectFreeGlobals.map(({ message, name }) => ({ message, object, property: name })),
);

/**
 * The imports an effect-free package refuses beyond Effect at run time, which the preset's own
 * effect-free rule owns: any Node built-in, and PostgreSQL's client.
 */
const effectFreeImports: RestrictedImports = joined(
  modulesBanned(nodeBuiltins, effectFreeReason.node, false),
  modulesBanned(["pg"], effectFreeReason.io, false),
);

/**
 * The properties specimen never reads but in its one Chrome launcher: Chrome, its contexts and its
 * pages are opened by `#specimen/ui/chrome.ts` alone, with Playwright's timeouts at 0, so no
 * verdict rests on a load deadline (2026-11-26: eight harnesses each opened Chrome, five kept
 * Playwright's 30 s default, and page.goto timed out at load 300).
 */
const specimenChromeProperties: ReadonlyArray<RestrictedProperty> = [
  { object: "chromium", property: "launch" },
  { property: "newContext" },
  { property: "newPage" },
].map((restricted) => ({
  ...restricted,
  message:
    "Chrome, its contexts and its pages are opened by #specimen/ui/chrome.ts alone, with Playwright's timeouts at 0, so no verdict rests on a load deadline.",
}));

/**
 * The properties frame-parent's and the hydrated PCI's suites never read beside Chrome's: a suite
 * there waits on a PCI's frame through `#specimen/ui/frame-messages.ts` alone, whose wait an error
 * the suite did not plant ends by name, so a silenced frame fails rather than hangs (CLEAN's
 * `Promise.try` kill on frame-parent, stopped at 31 minutes, 2026-11-28).
 */
const frameWaitProperties: ReadonlyArray<RestrictedProperty> = [
  ...specimenChromeProperties,
  ...[{ property: "waitForFunction" }, { property: "waitForEvent" }].map((restricted) => ({
    ...restricted,
    message:
      "A suite waits on a PCI's frame through #specimen/ui/frame-messages.ts alone, whose wait an error the suite did not plant ends by name, so a silenced frame fails rather than hangs.",
  })),
];

/**
 * The property the boot's vm suite never reads: it waits for a frame's message through `postedBy`
 * alone, which fails by name once the frame goes quiet without it, and a stub's own promise is
 * `#plate/test/stub-promise.ts`'s.
 */
const bootWaitProperties: ReadonlyArray<RestrictedProperty> = [
  {
    message:
      "The boot's vm suite waits for a frame's message through postedBy alone, which fails by name once the frame goes quiet without it; a stub's own promise is #plate/test/stub-promise.ts's.",
    object: "Promise",
    property: "withResolvers",
  },
];

/**
 * Plate's modules, tests included, read once as the configuration loads, for the lists it derives
 * from plate's module graph.
 */
const plateSources: ReadonlyMap<string, string> = plateModules();

/**
 * Plate's modules outside `src/ui/` that a `"use client"` module loads, and so a page, by path from
 * the repository's root, derived as the configuration loads by the root's one reader of plate's
 * module graph (`plateClientModulesOf`): every module a page build's walk from the `"use client"`
 * modules reaches, through every load a bundler follows (a dynamic `import()` and plate's
 * conditional imports map among them), less the UI's own. A module that joins the closure joins the
 * list; nothing keeps it by hand. A walk that cannot read a line or follow a specifier fails the
 * configuration's load, naming each, so the list is never shorter than what a page loads.
 */
const plateClientModules: ReadonlyArray<string> = Result.getOrThrow(
  plateClientModulesOf(plateSources),
);

/**
 * Plate's modules the UI's data entry (`@qti-pie/plate/ui/props`) reaches, and so a server's
 * program that imports the UI's types compiles, by path from the repository's root, derived as the
 * configuration loads (`plateDataEntryModulesOf`): every module the entry reaches through every
 * load, a type-only import among them, under any build's conditions. A walk that cannot read a line
 * or follow a specifier fails the configuration's load, naming each.
 */
const dataEntryModules: ReadonlySet<string> = new Set(
  Result.getOrThrow(plateDataEntryModulesOf(plateSources)),
);

/**
 * What a module the UI's data entry reaches refuses beside its place's lists: a rendering module,
 * whose program compiles the islands, a type-only import included, since TypeScript compiles what
 * it names.
 */
const entryRefusesRendering: RestrictedImports = {
  paths: [],
  patterns: [
    {
      group: ["**/*.tsx"],
      message:
        "The UI's data entry (`@qti-pie/plate/ui/props`) reaches this module, and so no rendering module: move the type into a `.ts` module.",
    },
  ],
};

/**
 * What a module a page loads may load beside its place's lists: from `effect` only what costs a
 * page little, no Schema, no Effect runtime, no Brand, and nothing but effect, arkregex, plate's
 * own modules, crust's re-exports of grizzle-text, processing's value model and its lexical forms,
 * and the packages its place names as its own. A type-only import loads nothing.
 *
 * @param own The packages beyond those the module may load, each by its specifier: the page's
 *   module that loads that package alone, as the math field's loads MathLive.
 * @returns The lists.
 */
const pageLoads = (own: ReadonlyArray<string>): RestrictedImports => ({
  paths: [
    {
      allowImportNames: ["Array", "Data", "Option", "Result", "pipe"],
      allowTypeImports: true,
      message:
        "A page loads this module: take only Array, Data, Option, Result and pipe from effect.",
      name: "effect",
    },
  ],
  patterns: [
    {
      allowTypeImports: true,
      group: [
        "*",
        "!effect",
        "!arkregex",
        "!#plate/**",
        "!@qti-pie/crust/regex.ts",
        "!@qti-pie/crust/text.ts",
        "!@qti-pie/processing/lexical.ts",
        "!@qti-pie/processing/value.ts",
        ...own.map((name) => `!${name}`),
      ],
      message: `A page loads this module: load only ${[
        "effect",
        "arkregex (the one form of a regular expression, a typed new RegExp)",
        "plate's own modules",
        "crust's re-exports of grizzle-text",
        "@qti-pie/processing's value model and its lexical forms",
        ...own,
      ].join(", ")}.`,
    },
  ],
});

/**
 * What every module a page loads may load ({@link pageLoads}), no package of its own beside.
 */
const pageLoadsLittle: RestrictedImports = pageLoads([]);

/**
 * No lists of a restriction's own: its files keep the root's alone.
 */
const nothing: RestrictedImports = { paths: [], patterns: [] };

/**
 * A restriction of import lists alone, on its paths.
 *
 * @param paths Its paths: one ending in "/" a directory, any other one file.
 * @param imports Its import lists.
 * @returns The restriction.
 */
const importsOn = (paths: ReadonlyArray<string>, imports: RestrictedImports): Restriction => ({
  paths,
  restrictedGlobals: [],
  restrictedImports: imports,
  restrictedProperties: [],
});

/**
 * A restriction of effect-free code on its paths: its import lists, and the effect-free globals by
 * name and as a global object's properties, which every place of processing's source keeps, its
 * narrowest leaf too.
 *
 * @param paths Its paths: one ending in "/" a directory, any other one file.
 * @param imports Its import lists.
 * @returns The restriction.
 */
const effectFreeOn = (paths: ReadonlyArray<string>, imports: RestrictedImports): Restriction => ({
  paths,
  restrictedGlobals: effectFreeGlobals,
  restrictedImports: imports,
  restrictedProperties: effectFreeProperties,
});

/**
 * The lists of a leaf a host imports from its path: it imports nothing.
 *
 * @param message Why it imports nothing.
 * @returns The lists.
 */
const leafImports = (message: string): RestrictedImports => ({
  paths: [],
  patterns: [{ group: ["*", "**"], message }],
});

/**
 * The lists of each package's `alpha/` folder, which keeps its package's lists without the `alpha/`
 * ban: plate's its core's, the server's the UI's, specimen's Chrome's, processing's the effect-free
 * ones.
 *
 * @param folder The folder, a directory restriction path.
 * @returns Its restriction.
 */
const alphaFolder = (folder: string): Restriction => {
  if (folder.startsWith("packages/plate/")) {
    return importsOn([folder], plateCore);
  }
  if (folder.startsWith("packages/ledger/") || folder.startsWith("packages/qti/")) {
    return importsOn([folder], serverRefusesUi);
  }
  if (folder.startsWith("packages/specimen/")) {
    return { ...importsOn([folder], nothing), restrictedProperties: specimenChromeProperties };
  }
  if (folder.startsWith("packages/processing/")) {
    return effectFreeOn([folder], effectFreeImports);
  }

  return importsOn([folder], nothing);
};

/**
 * Processing's tests and their support, which run under Vitest and Effect, as every package's do:
 * they keep core's `alpha/` ban and none of the effect-free bans.
 */
const processingTests: ReadonlyArray<string> = [
  ...pathsOf("packages/processing/src/**/*.test.ts"),
  ...pathsOf("packages/processing/src/**/test").map((folder) => `${folder}/`),
].toSorted();

/**
 * Qti-pie's restrictions, in order: a file several name takes the last one's lists whole, so each
 * narrower scope restates what of a wider one's it keeps. Core first (every file refuses `alpha/`),
 * then each package's own lists, then plate's narrower places (its UI data entry, its digest, its
 * tests, the modules a page loads), then the `alpha/` folders, which keep their package's lists
 * without the `alpha/` ban, and the check ETL (`packages/checks/`), Alpha's whole, which runs
 * Alpha's check registry and keeps the server's UI ban, and last the places inside them, each
 * restating its package's lists: processing's leaves keep the effect-free globals, plate's core
 * leaves keep the `alpha/` ban, and Alpha's modules a page loads keep a page's lists, the math
 * field's page module loading MathLive beside them. Each package's own name and the UI's data
 * entry's ban on rendering modules are joined after them all ({@link restrictions}).
 */
const placed: ReadonlyArray<Restriction> = [
  importsOn(["./"], coreRefusesAlpha),
  {
    ...importsOn(["packages/specimen/"], coreRefusesAlpha),
    restrictedProperties: specimenChromeProperties,
  },
  importsOn(["packages/specimen/src/ui/chrome.ts"], coreRefusesAlpha),
  {
    ...importsOn(
      [
        "packages/specimen/src/ui/frame-parent.test.ts",
        "packages/specimen/src/ui/portable-custom.test.ts",
      ],
      coreRefusesAlpha,
    ),
    restrictedProperties: frameWaitProperties,
  },
  importsOn(["packages/ledger/", "packages/qti/"], joined(serverRefusesUi, coreRefusesAlpha)),
  effectFreeOn(["packages/processing/src/"], joined(coreRefusesAlpha, effectFreeImports)),
  importsOn(processingTests, coreRefusesAlpha),
  importsOn(["packages/plate/src/"], joined(coreRefusesAlpha, plateCore)),
  importsOn(
    ["packages/plate/src/ui/define-primitive.ts"],
    joined(coreRefusesAlpha, plateRefusesNode, plateRefusesHostless),
  ),
  importsOn(
    ["packages/plate/src/digest.ts"],
    joined(
      coreRefusesAlpha,
      plateRefusesHostless,
      plateRefusesUiSdkDefine,
      modulesBanned(
        nodeBuiltins.filter((name) => name !== "node:crypto"),
        "The shuffle's and the stage order's digests load no Node built-in but node:crypto.",
        true,
      ),
    ),
  ),
  importsOn(
    ["packages/plate/src/test/", ...pathsOf("packages/plate/src/**/*.test.{ts,tsx}")],
    coreRefusesAlpha,
  ),
  {
    ...importsOn(["packages/plate/src/ui/portable-custom/frame-boot.test.ts"], coreRefusesAlpha),
    restrictedProperties: bootWaitProperties,
  },
  importsOn(plateClientModules, joined(coreRefusesAlpha, plateCore, pageLoadsLittle)),
  ...pathsOf("packages/*/src/alpha").map((folder) => alphaFolder(`${folder}/`)),
  importsOn(["packages/checks/"], serverRefusesUi),
  effectFreeOn(["packages/processing/src/registry.ts"], effectFreeImports),
  importsOn(
    processingTests.filter((path) => path.startsWith("packages/processing/src/alpha/")),
    nothing,
  ),
  importsOn(
    [
      "packages/plate/src/alpha/generate-pci-modules.ts",
      ...pathsOf("packages/plate/src/alpha/**/*.test.{ts,tsx}"),
    ],
    nothing,
  ),
  importsOn(
    plateClientModules.filter((module) => module.startsWith("packages/plate/src/alpha/")),
    joined(plateCore, pageLoadsLittle),
  ),
  importsOn(
    ["packages/plate/src/alpha/math-entry/mathlive.ts"],
    joined(plateCore, pageLoads(["mathlive"])),
  ),
  importsOn(["packages/plate/src/alpha/pci-modules.ts"], {
    paths: [],
    patterns: [
      {
        group: ["*", "**", "!@qti-pie/processing/pci-roles.ts"],
        message:
          "The index of Alpha's PCI modules is a leaf a host outside qti-pie imports: it imports processing's table of the modules' roles alone, itself a leaf.",
      },
    ],
  }),
  effectFreeOn(
    ["packages/processing/src/pci-roles.ts"],
    leafImports(
      "Processing's table of Alpha's PCI modules' roles is a leaf the index of the modules imports: it imports nothing.",
    ),
  ),
  importsOn(
    ["packages/plate/src/alpha/answer-wire.ts"],
    leafImports(
      "AlphaTest's answer wire is a leaf the AlphaTest player and backend import from its path: it imports nothing.",
    ),
  ),
  effectFreeOn(
    ["packages/processing/src/completion.ts"],
    leafImports(
      "Processing's completion is a leaf the AlphaTest player and backend import from its path: it imports nothing.",
    ),
  ),
  importsOn(["packages/plate/src/alpha/route.ts"], {
    paths: [],
    patterns: [
      {
        group: [
          "*",
          "**",
          "!arkregex",
          "!#plate/alpha/read-aloud-recorded.ts",
          "!#plate/alpha/body-flow.ts",
        ],
        message:
          "Alpha's question routing is a leaf AlphaTest's player and backend import from its path: it imports arkregex, the read-aloud check and body-flow's reader alone, themselves leaves.",
      },
    ],
  }),
  importsOn(
    ["packages/plate/src/alpha/read-aloud-recorded.ts", "packages/plate/src/alpha/body-flow.ts"],
    {
      paths: [],
      patterns: [
        {
          group: ["*", "**", "!arkregex", "!#plate/alpha/body-flow.ts", "!#plate/content/view.ts"],
          message:
            "Alpha's read-aloud check and its body-flow reader are leaves AlphaTest's backend imports from their paths: they import arkregex, each other and the reading of a rubric block's view alone.",
        },
      ],
    },
  ),
  importsOn(["packages/plate/src/content/view.ts"], {
    paths: [],
    patterns: [
      {
        group: ["*", "**", "!arkregex"],
        message:
          "The reading of a rubric block's view is a core leaf AlphaTest's backend imports through Alpha's read-aloud check and body-flow reader: it imports arkregex alone, and core never imports alpha/.",
      },
    ],
  }),
];

/**
 * Tell whether a restriction's path names a file: the root's `./` every file, a directory's every
 * file beneath it, a file's itself.
 *
 * @param restrictionPath The restriction's path.
 * @param file The file, by path from the repository's root.
 * @returns Whether the path names it.
 */
const pathNames = (restrictionPath: string, file: string): boolean =>
  restrictionPath === "./" ||
  (restrictionPath.endsWith("/") ? file.startsWith(restrictionPath) : file === restrictionPath);

/**
 * Restate, after every restriction, the lists some files keep: each file the lists of the last
 * restriction that names it, its place's, changed, so a narrower place a file joins keeps the
 * change.
 *
 * @param restrictions The restrictions in order, every file named by the root's at least.
 * @param files The files.
 * @param change What becomes of a place's lists for its files among them.
 * @returns One restriction per restriction that is the last to name some of the files, on those
 *   files, in order.
 */
const restatedOn = (
  restrictions: ReadonlyArray<Restriction>,
  files: ReadonlyArray<string>,
  change: (restriction: Restriction) => Restriction,
): ReadonlyArray<Restriction> =>
  restrictions.flatMap((restriction, index) => {
    const named = files.filter(
      (file) =>
        restrictions.findLastIndex((naming) =>
          naming.paths.some((restrictionPath) => pathNames(restrictionPath, file)),
        ) === index,
    );

    return named.length === 0
      ? []
      : [
          {
            ...change(restriction),
            paths: named,
          },
        ];
  });

/**
 * Each package of the workspace, by its folder and the name its manifest gives it, the name a file
 * of the package never imports it by.
 */
const ownNames: ReadonlyArray<{ readonly folder: string; readonly name: string }> = pathsOf(
  "packages/*/package.json",
).flatMap((manifest) => {
  const folder = `${dirname(manifest)}/`;

  return Option.match(packageNameIn(join(root, folder)), {
    onNone: () => [],
    onSome: (name) => [{ folder, name }],
  });
});

/**
 * Hold each package's files to refusing its own name: a restriction's paths in a package, and the
 * package's folder where a path holds the whole of it (the root's `./`), keep the restriction's
 * lists with the package's name banned, a type-only import too: a package's files import each other
 * through its imports map's alias (`#crust/*`), and its name reads its exports map, as a host's
 * import does. Its paths in no package keep its lists alone, before its packages' restatements.
 *
 * @param restrictions The restrictions in order.
 * @returns Each restriction split into its paths in no package and its paths in each package, in
 *   order.
 */
const refusingOwnName = (restrictions: ReadonlyArray<Restriction>): ReadonlyArray<Restriction> =>
  restrictions.flatMap((restriction) => {
    const outside = restriction.paths.filter(
      (restrictionPath) => !ownNames.some(({ folder }) => restrictionPath.startsWith(folder)),
    );
    const inPackages = ownNames.flatMap(({ folder, name }) => {
      const paths = restriction.paths.flatMap((restrictionPath) => {
        if (restrictionPath.startsWith(folder)) {
          return [restrictionPath];
        }

        return pathNames(restrictionPath, folder) ? [folder] : [];
      });

      return paths.length === 0
        ? []
        : [
            {
              ...restriction,
              paths,
              restrictedImports: joined(
                restriction.restrictedImports,
                modulesBanned(
                  [name],
                  `Import ${name}'s own files through its imports map's alias (#…/*), not through its own name, which reads its exports map as a host does.`,
                  false,
                ),
              ),
            },
          ];
    });

    return [...(outside.length === 0 ? [] : [{ ...restriction, paths: outside }]), ...inPackages];
  });

/**
 * The files of a package that import it by its own name, on purpose: plate's generated tables of
 * its modules import each script entry of its exports map through the package's name, as a host
 * loads it (`src/test/emit-modules.ts` writes both).
 */
const selfImporting: ReadonlyArray<string> = [
  "packages/plate/src/alpha/modules.js",
  "packages/plate/src/test/modules.js",
];

/**
 * Qti-pie's restrictions of each place ({@link placed}), each package's files refusing its own name
 * ({@link refusingOwnName}) but the files that import it so on purpose ({@link selfImporting}),
 * which keep their place's lists after every other.
 */
const owned: ReadonlyArray<Restriction> = [
  ...refusingOwnName(placed),
  ...restatedOn(placed, selfImporting, (restriction) => restriction),
];

/**
 * Qti-pie's restrictions of each place and of their owners ({@link owned}), then the UI's data
 * entry's ban on rendering modules joined to the lists of each module it reaches
 * ({@link dataEntryModules}), after every other, so a narrower place a module joins, a page's or a
 * leaf's, keeps the ban.
 */
const entered: ReadonlyArray<Restriction> = [
  ...owned,
  ...restatedOn(owned, [...dataEntryModules], (restriction) => ({
    ...restriction,
    restrictedImports: joined(restriction.restrictedImports, entryRefusesRendering),
  })),
];

/**
 * The modules of the packages that hold a minted value (`Graded`, the evaluator's grade;
 * `QtiPackage` and `PackageProgram`, admission's) that may call `Object.assign`, each with why: the
 * grade's mint, and three that never touch a minted value.
 */
const assignHolders: ReadonlyArray<{ readonly file: string; readonly reason: string }> = [
  {
    file: "packages/processing/src/grade.ts",
    reason:
      "The grade's mint: `mint` assigns an entry's result onto the GradeKey that holds its proof, the one Graded value made.",
  },
  {
    file: "packages/ledger/src/declaring.schema.ts",
    reason:
      "A builder's result, a fresh object or a nested read's builder function, takes its declarations in place: a spread would drop a function's call and the result's identity. No minted value.",
  },
  {
    file: "packages/qti/src/level.schema.ts",
    reason:
      "A level over others merges its bases' relation records and its own, whose types TypeScript cannot relate to the merged record's: Object.assign's untyped result is the merge's one form without a cast, a spread or a loop needing one. A record of relations: no minted value.",
  },
  {
    file: "packages/ledger/src/ledger.schema.ts",
    reason:
      "A learner type is grizzle's refinement value with its key fit beside, the refinement's own identity and prototype kept: no minted value.",
  },
];

/**
 * Every module of the packages that hold a minted value, but those that may assign
 * ({@link assignHolders}).
 */
const assignRefusing: ReadonlyArray<string> = pathsOf(
  "packages/{processing,ledger,qti,qti-history}/{,src/**/,tools/**/,scripts/**/,migrations/**/}*.{ts,tsx,mts,js,mjs}",
).filter((file) => !assignHolders.some((holder) => holder.file === file));

/**
 * The ban on `Object.assign` where a minted value may be held: a minted value's private key is no
 * property a spread copies, so a spread of one with a field replaced is no minted value, but
 * `Object.assign`'s result is typed as the intersection of its arguments, which keeps the key, so
 * an assign of a minted value with a field replaced would type as minted.
 */
const assignRefused: RestrictedProperty = {
  message:
    "Object.assign is banned where a minted value (Graded, QtiPackage, PackageProgram) may be held: its result types as the intersection of its arguments, which keeps a minted value's private key that a spread drops, so an assign of a grade with a field replaced would type as a grade. Build the object with a spread or a constructor; only a minting module may assign.",
  object: "Object",
  property: "assign",
};

/**
 * Qti-pie's restrictions ({@link entered}), then the ban on `Object.assign` joined to the lists of
 * each module of the packages that hold a minted value ({@link assignRefusing}), after every
 * other, so a narrower place a module joins keeps the ban.
 */
const restrictions: ReadonlyArray<Restriction> = [
  ...entered,
  ...restatedOn(entered, assignRefusing, (restriction) => ({
    ...restriction,
    restrictedProperties: [...restriction.restrictedProperties, assignRefused],
  })),
];

/**
 * Plate's UI and Alpha's renderers, whose look is plate's separate stylesheets: they write no class
 * but the author's, as a value the code computes at the sites `passthrough` lists, no style, and
 * load no stylesheet (`workspace/classes-live-in-styles`).
 */
const plateUiFiles: ReadonlyArray<string> = [
  "packages/plate/src/ui/**/*.ts",
  "packages/plate/src/ui/**/*.tsx",
  "packages/plate/src/alpha/**/*.tsx",
];

/**
 * The modules a browser-only library is loaded into dynamically, each by the one specifier it
 * loads: Quill 2.0.3 calls `document.addEventListener` as it is imported and MathLive reads
 * `window`, so a static import of either crashes a server render of the module that imports it
 * (edullm-bd, 2026-11-28).
 */
const browserOnlyImports = [
  { file: "packages/checks/grizzle.config.ts", specifier: "#checks/installations.ts" },
  {
    file: "packages/plate/src/ui/extended-text/rich-text.tsx",
    specifier: "#plate/ui/extended-text/quill.ts",
  },
  {
    file: "packages/plate/src/alpha/math-entry/math-entry.tsx",
    specifier: "#plate/alpha/math-entry/mathlive.ts",
  },
] as const;

/**
 * The dynamic imports a framework requires of its configuration, one per grizzle configuration file
 * of the repository: grizzle's format 10 takes a configuration's installations only as a lazy
 * import (`installations: () => import(...)`, grizzle f85914b2's `GrizzleConfig`), so that
 * migrate, drift, roles, uninstall and names load no schema and only generate, check and draft-key
 * import the module; a static import there would load every schema into each of those commands.
 */
const frameworkImports = [
  { file: "packages/checks/grizzle.config.ts", specifier: "#checks/installations.ts" },
  { file: "packages/qti-history/grizzle.config.ts", specifier: "#qti-history/installations.ts" },
] as const;

/**
 * Qti-pie's oxlint configuration: the toolchain's standard (its core and its web pack) with
 * qti-pie's lists, its own plugin, and its exceptions, each with its reason.
 */
export default defineConfig(
  lintConfig({
    ceremony: [],
    environment: { library: [], readers: [] },
    ignorePatterns: [
      "vendor/**",
      "dist/**",
      ".agents/**",
      ".claude/**",
      "**/migrations/**",
      "packages/plate/fixtures/**",
      "packages/plate/src/alpha/pci-modules/*.js",
      "packages/processing/src/alpha/timeback-codemod.js",
    ],
    overrides: [
      {
        files: ["**"],
        /**
         * Qti-pie's own rules beside the standard, kept from before the cutover (edullm-bd,
         * 2026-11-28): sort-keys orders a relation's fields, its column order; no `undefined`
         * written where it is the default; a re-export through `export from`. The workspace
         * plugin's two scoped rules start off, and the blocks after turn each on where it holds.
         */
        rules: active({
          "eslint/sort-keys": "error",
          "unicorn/no-useless-undefined": "error",
          "unicorn/prefer-export-from": "error",
          "workspace/classes-live-in-styles": "off",
          "workspace/no-autoplay": "off",
          "workspace/no-bare-error": "off",
          "workspace/one-player": "off",
        }),
      },
      {
        files: [...plateUiFiles],
        /**
         * Plate's look is its stylesheets, base.css and theme.css, and Alpha's under
         * src/alpha/styles/, which a host imports. The author's class passes through the shell into
         * the interaction's context (item.tsx), the island's context copies it (index.tsx), the
         * roots carry it (labels.ts), and two UI SDK parts write it only where the author did
         * (position-object.tsx, select-point.tsx); the PCI frame's page is markup of its own.
         */
        rules: active({
          "workspace/classes-live-in-styles": [
            "error",
            {
              markupPins: ["packages/plate/src/ui/portable-custom/frame-page.ts"],
              passthrough: [
                "packages/plate/src/ui/item/interactions/index.tsx",
                "packages/plate/src/ui/item/interactions/labels.ts",
                "packages/plate/src/ui/item/item.tsx",
                "packages/plate/src/ui/portable-custom/island.test.tsx",
                "packages/plate/src/ui/position-object/position-object.tsx",
                "packages/plate/src/ui/select-point/select-point.tsx",
              ],
            },
          ],
        }),
      },
      {
        files: ["packages/plate/src/**/*.ts", "packages/plate/src/**/*.tsx"],
        /**
         * Plate's modules throw only its tagged errors: they run in any host, which reads an error
         * by its tag.
         */
        rules: active({ "workspace/no-bare-error": "error" }),
      },
      {
        files: [
          "packages/plate/src/**/*.test.ts",
          "packages/plate/src/**/*.test.tsx",
          "packages/plate/src/test/**",
          "packages/plate/src/alpha/pci-modules/*.ts",
        ],
        /**
         * Tests and their support throw what they like; an Alpha PCI module is an author's AMD
         * module whose one failure is the PCI contract's exception from `getInstance`, and such a
         * script has no tagged error class.
         */
        rules: active({ "workspace/no-bare-error": "off" }),
      },
      {
        files: ["packages/plate/src/**/*.ts", "packages/plate/src/**/*.tsx"],
        /**
         * Every sound a page plate serves plays in its one player (Bjorn's ruling of 2026-12-09:
         * one way to play audio, and video alike), from a package file the one resolver addresses:
         * no other module of plate names a sounding global or draws a media element.
         */
        rules: active({ "workspace/one-player": "error" }),
      },
      {
        files: ["packages/plate/src/**/*.ts", "packages/plate/src/**/*.tsx"],
        /**
         * No media starts by itself (spec reading `media-starts-at-a-press`): no module of plate,
         * the one player and the tests among them, writes `autoplay` as an attribute, a prop, a key
         * or a property.
         */
        rules: active({ "workspace/no-autoplay": "error" }),
      },
      {
        files: [
          "packages/plate/src/ui/player/player.tsx",
          "packages/plate/src/**/*.test.ts",
          "packages/plate/src/**/*.test.tsx",
          "packages/plate/src/test/**",
        ],
        /**
         * The one player draws the page's media elements. A test and its support run in Node or
         * drive a browser that plays no sound of plate's: the speech counter of specimen's pages
         * reads the sounding globals to prove none speaks.
         */
        rules: active({ "workspace/one-player": "off" }),
      },
      {
        files: ["packages/*/src/**/*.ts", "packages/*/src/**/*.tsx"],
        /**
         * Every package's type imports are erased whole: under verbatimModuleSyntax an
         * `import { type T }` leaves an empty import behind, which still loads its module (a page,
         * an effect-free package, a host that installs no such module).
         */
        rules: active({ "typescript/no-import-type-side-effects": "error" }),
      },
      {
        files: [
          "packages/processing/src/**/*.test.ts",
          "packages/processing/src/**/test/**",
          "packages/processing/tools/**",
          "packages/processing/*.ts",
        ],
        /**
         * Processing's tests and their support run under Vitest and Effect, as every package's do,
         * and its tools and configuration files (`tools/generate-templates.ts`, which writes
         * `src/templates.generated.ts`) are the Effect shell around it: the effect-free bans hold
         * its source alone, as they did before the cutover.
         */
        rules: active({
          "devtools/effect-free-imports": "off",
          "devtools/no-new-error": "off",
          "devtools/no-try": "off",
          "eslint/no-console": "off",
          "node/no-process-env": "off",
          "oxc/no-async-await": "off",
          "typescript/strict-boolean-expressions": "off",
        }),
      },
      {
        files: [
          "packages/plate/src/model/url.test.ts",
          "packages/plate/src/payload.test.ts",
          "packages/plate/src/alpha/read-aloud-recorded.test.ts",
        ],
        /**
         * The URL classifier's suite and the payload's hand them `javascript:` URLs, the input
         * classifying and securing must drop, and the read-aloud check's suite hands it one as a
         * recording the player never plays; the suites never navigate to one.
         */
        rules: active({ "eslint/no-script-url": "off" }),
      },
      {
        files: ["packages/processing/src/invariant.ts"],
        /**
         * Processing's one invariant door throws its Error: a defect of the package, never its
         * input.
         */
        rules: active({ "devtools/no-new-error": "off" }),
      },
      {
        files: ["packages/plate/src/ui/portable-custom/frame-boot.ts"],
        /**
         * The PCI frame's AMD loader passes each resolved dependency to the author's factory, and
         * to `require`'s callback, by position, as AMD requires: a spread of the resolved values,
         * since `apply` is refused alike and a fixed arity would cap a PCI's dependencies.
         */
        rules: active({ "devtools/no-spread-argument": "off" }),
      },
      {
        files: ["packages/plate/src/ui/**/*.tsx"],
        /**
         * An ordered list keeps `role="list"`: once plate's stylesheet takes its markers away,
         * WebKit stops exposing it as a list, and VoiceOver loses its "1 of 4" (order.tsx,
         * select-point.tsx, theme.css).
         */
        rules: active({ "jsx-a11y/no-redundant-roles": ["error", { ol: ["list"] }] }),
      },
      {
        files: [
          "packages/plate/src/ui/match/table.tsx",
          "packages/plate/src/ui/item/interactions/match.tsx",
        ],
        /**
         * The Match table's label wraps UI SDK's Checkbox, a control, and its top-left header cell
         * is empty by design, a cell jsx-a11y reads as an interactive grid cell.
         */
        rules: active({
          "jsx-a11y/control-has-associated-label": [
            "error",
            {
              ignoreElements: [
                "audio",
                "canvas",
                "embed",
                "input",
                "textarea",
                "tr",
                "video",
                "td",
              ],
            },
          ],
          "jsx-a11y/label-has-associated-control": ["error", { controlComponents: ["Checkbox"] }],
        }),
      },
      {
        files: ["packages/plate/src/ui/portable-custom/host.ts"],
        /**
         * The host makes the PCI's frame with `document.createElement("iframe")`, which the rule
         * reads as React's, and sets its `sandbox` to `allow-scripts` before its `src`.
         */
        rules: active({ "react/iframe-missing-sandbox": "off" }),
      },
      {
        files: ["packages/plate/src/ui/graphic/frame.tsx"],
        /**
         * The stage's group takes focus only while it scrolls at reflow, so a keyboard user can
         * reach the scroll area (WCAG 2.1.1).
         */
        rules: active({ "jsx-a11y/no-noninteractive-tabindex": "off" }),
      },
      {
        files: ["packages/plate/src/ui/player/player.tsx"],
        /**
         * Read-aloud's audio is a recording of text already on the page, a media alternative for
         * text, which WCAG 1.2.1 exempts from captions.
         */
        rules: active({ "jsx-a11y/media-has-caption": "off" }),
      },
      {
        files: ["packages/qti/src/test/oracle-complete/row-edits-nodes.ts"],
        /**
         * The oracle's N4 edit plants a node row whose parent kind is outside the NodeKind roster,
         * which the row's type excludes and N4 refuses: its suite judges folded rows on the host,
         * with no database write to plant the row through, so the stray kind is asserted to the
         * row's type, the one way to keep the law under test (edullm-bd, 2026-11-28).
         */
        rules: active({ "typescript/consistent-type-assertions": "off" }),
      },
      {
        files: ["packages/afa-pnp/src/model.ts"],
        /**
         * `profileStating` takes the features a host states as the keys of one object, typed by a
         * type parameter of the keys given: each key required, a key that is no feature a type
         * error. The parameter's one use is that mapped type, and the rule's alternative, a
         * parameter of all 38 features each optional, would put `?:` in the public API, which
         * Bjorn's ban on optionals forbids (lane AFA-STATED, 2026-12-09).
         */
        rules: active({ "typescript/no-unnecessary-type-parameters": "off" }),
      },
      {
        files: ["packages/processing/src/grade-key.test.ts"],
        /**
         * The suite's negatives spread a minted grade with its score or its outcomes replaced, the
         * forgery whose type error is the property under test: the rule's prototype a spread drops
         * is the grade's key the compiler must find missing (lane GR, 2026-12-14).
         */
        rules: active({ "typescript/no-misused-spread": "off" }),
      },
      {
        files: ["packages/qti/src/grammar/stored.ts"],
        /**
         * The stored composition's decoder states the data it decodes at the composition's type
         * unchecked: the text is the generator's own output of `composeFacts(vocabularies)`, which
         * `production.test.ts` holds byte for byte, and checking every row's type again at load
         * would spend the load the stored text saves (lane PANTRY-LOAD, 2026-12-09).
         */
        rules: active({ "typescript/consistent-type-assertions": "off" }),
      },
    ],
    ownPlugins: [ownPlugin({ names: {}, plugin: workspace, specifier: "./tools/lint-plugin.ts" })],
    plugin: {
      "bearer-owners": { owners: [] },
      "brands-sole-mint": { mints: [] },
      "import-doors": { doors: [] },
      "no-case-list": { ...CASE_LISTS, cases: [], dictionaries: [] },
      "no-dynamic-imports": { allowed: [...browserOnlyImports, ...frameworkImports] },
      "no-raw-sql": { sources: [], writers: [] },
      "no-spread-argument": { tuples: [] },
      "single-permit-owners": {
        owners: [
          {
            file: "packages/qti/src/test/admission.ts",
            reason:
              "A write judged alone takes every lane of the process's admissions; the one-permit turnstile stops arriving writes overtaking it, since Effect's Semaphore.take lets a smaller take overtake a larger waiting one (edullm-bd, 2026-11-28).",
          },
        ],
      },
    },
    restrictedGlobals: [],
    restrictedImports: absolutePaths,
    restrictedProperties: [],
    restrictions,
    tests: { clockFree: [], library: "installed" },
    unassignedImports: ["#plate/alpha/math-entry/silent-static.ts"],
  }),
);
