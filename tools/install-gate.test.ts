/**
 * Every import a module of the tree writes resolves, and every package's TypeScript programs have
 * no error: each specifier a module imports, re-exports or loads at run time leads to a module, as
 * Node resolves it from that module, and each program a package's `typecheck` script names checks
 * with no error of any kind, an import's name that its module does not export among them. A module
 * that imports a file that is not there, a subpath a package's exports map does not give, a package
 * not installed beside it, or a name its target does not export, fails here, naming the module, its
 * line and what it asked for, before a load would (ERR_MODULE_NOT_FOUND,
 * ERR_PACKAGE_PATH_NOT_EXPORTED, a SyntaxError for a missing export) or a consumer's typecheck
 * would; so does a program with any other error, by its count.
 *
 * Two judges, each of the fact it owns:
 *
 * - Specifiers: Node's resolution (`nodeResolve` of `#tools/module-graph.ts`, held to Node's own by
 *   `node-resolve.test.ts`), from each module's real path, under `import`'s conditions for a
 *   declaration or a dynamic `import()` and `require`'s for a `require`: a bare specifier through
 *   the module's own package or the nearest `node_modules` and the package's exports map, a `#`
 *   specifier through the module's package's imports map, a relative one to its file, and a Node
 *   built-in by definition. TypeScript cannot judge this: it resolves under the `types` condition
 *   and maps `x.js` to `x.d.ts`, which Node never loads, so a specifier it passes may not load. A
 *   load whose specifier the code computes, which no judge can follow, is a finding of its own.
 * - Types, names among them: the TypeScript compiler, the one toolchain-typecheck runs (`effect-tsgo
 *   tsrs`, one checker, every check from scratch with its own build info), over every program each
 *   package's `typecheck` script names, every package's. Whether a name is exported is TypeScript's
 *   symbol resolution, not a module's text: a type reached through a namespace import (`import type *
 *   as g` then `g.Law`, TS2694), `export *` and `export … from` chains through other packages'
 *   sources and declarations, declaration merging, `export =` and `export import`. Module-graph
 *   reads value exports by their text (`valueExportsOf`) and no type's symbol; a reader that judged
 *   names would be a second, partial type checker that passes what the compiler refuses. So the
 *   compiler is the judge, and every error a program reports fails the gate: each program's count
 *   is the verdict's, and its errors are written to the log whole. Of them, the import diagnostics
 *   ({@link importCodes}, TS2304 on an import or export list's own lines, TS2339 on a module's
 *   namespace) are named one by one, so an unresolved import reads as one. The compiler's judgment
 *   is whole only over the modules its programs hold, so a module no program lists is itself a
 *   finding, but a JavaScript module that imports no name by `{ … }` or default (plate's module
 *   tables, which import each entry as a namespace; a PCI module, an AMD module that imports
 *   nothing Node reads), which leaves the compiler no name to judge.
 *
 * The modules under `packages/<package>/migrations/` are kept installation history, written by the
 * grizzle that installed them, and those under `packages/<package>/fixtures/` are data its tests
 * read: neither is read ({@link isData}); nor are `node_modules`, a package's git-ignored `work/`,
 * or a hidden folder. The specifiers of the modules {@link pending} lists are not read either, each
 * by its path and the decision it waits on; a listed path no longer in the tree fails the gate, so
 * the list holds only what still waits. The type judge has no such list: every program is judged
 * whole, a pending module's too.
 *
 * No module of the tree's packages loads itself at run time, through any chain: the graph whose
 * edges are each module's loads at run time (every declaration but one type-only as a whole,
 * `import type` and `export type`, which no run loads, and every dynamic `import()` and `require`),
 * each resolved by Node's resolution as the specifier judge resolves it, has no cycle. A cycle
 * makes a module's evaluation order depend on which of its members is loaded first, and a member
 * read during another's evaluation is in its temporal dead zone; so each strongly connected
 * component of more than one module, or a module that loads itself, is a finding, naming its
 * members. A cycle through a module the specifier judge does not read ({@link pending}) is not
 * seen, as its edges are not.
 *
 * A planted tree witnesses each kind of finding, a type error that is no import among them, and
 * that a name a re-export chain or an `export *` exports is none, and two modules that load each
 * other, beside two that import each other's types alone, which is none; a clean planted tree
 * passes.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect, Option, Schema } from "effect";
import { declarationLinesOf, languageOf, nodeResolve, readImports } from "#tools/module-graph.ts";

/**
 * The repository's root.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * The type checker toolchain-typecheck runs, Effect-patched tsrs, the root's.
 */
const effectTsgo = path.join(root, "node_modules", ".bin", "effect-tsgo");

/**
 * The modules whose specifiers wait on a decision, by their path in the tree, each with what it
 * waits on: the specifier judge reads none of them, and fails on every other unresolved specifier.
 * The type judge reads them all the same.
 */
const pending: ReadonlyMap<string, string> = new Map([
  ...[
    "packages/checks/grizzle.config.ts",
    "packages/checks/src/load.db.test.ts",
    "packages/checks/src/load.ts",
    "packages/checks/src/registry.test.ts",
    "packages/checks/src/sla-worst.ts",
    "packages/checks/src/test/install.ts",
  ].map((file) => [file, "PENDING(Bjorn: checks keep/retire disposition)"] as const),
  ...["packages/plan-budget/src/calls.ts", "packages/plan-budget/src/served.ts"].map(
    (file) =>
      [
        file,
        "PENDING(plan-budget rewrite on qti's Next generated modules, Wed 16 Dec 18:00Z)",
      ] as const,
  ),
]);

/**
 * The diagnostics by which TypeScript refuses an import: a module it cannot find (TS2307, TS2792)
 * or that is no module (TS2306); a name the module does not export (TS2305, TS2724), declares but
 * does not export (TS2459, TS2460), or exports only as its default (TS2614); no default export
 * (TS1192, TS2613); a type a namespace import does not hold (TS2694); and a relative specifier
 * without the extension Node needs to find its file (TS2834, TS2835).
 *
 * @formatConstant
 */
const importCodes: ReadonlySet<string> = new Set([
  "TS1192",
  "TS2305",
  "TS2306",
  "TS2307",
  "TS2459",
  "TS2460",
  "TS2613",
  "TS2614",
  "TS2694",
  "TS2724",
  "TS2792",
  "TS2834",
  "TS2835",
]);

/**
 * One diagnostic line of the compiler's plain output (`--pretty false`): the file as the run's
 * folder names it, its line and column, the code and the message's first line.
 */
const diagnosticLine = regex("^(.+)\\((\\d+),(\\d+)\\): error (TS\\d+): (.*)$");

/**
 * An error the compiler reports of no file: a tsconfig it cannot read, an option it refuses.
 */
const programError = regex("^error (TS\\d+): (.*)$");

/**
 * TS2339's message where the value whose property is missing is a module's namespace: a name read
 * off a namespace import that the module does not export.
 */
const namespaceProperty = regex("on type 'typeof import\\(");

/**
 * The folders the walk does not enter: installed packages, scratch, hidden folders.
 *
 * @param name - The folder's name.
 * @returns Whether the walk skips it.
 */
const isSkipped = (name: string): boolean =>
  name === "node_modules" || name === "work" || name.startsWith(".");

/**
 * Whether a package's top-level folder holds files no program of the package loads as its own
 * modules: `migrations/`, installation history the grizzle that installed it wrote, and
 * `fixtures/`, inputs its tests read as data, such as a QTI content package whose PCI modules a
 * delivery's RequireJS loads in the page and whose `module_resolution.js` is RequireJS's
 * configuration, a JSON text (QTI 3.0.1 PCI, its module resolution).
 *
 * @param name - The folder's name.
 * @returns Whether the gate does not read it.
 */
const isData = (name: string): boolean => name === "migrations" || name === "fixtures";

/**
 * Whether a file is a module Node or TypeScript reads, by its extension.
 */
const isModule = regex("\\.[cm]?[jt]sx?$");

/**
 * Whether a module is TypeScript, which some program must hold for its names to be judged.
 */
const isTypeScript = regex("\\.[cm]?tsx?$");

/**
 * Every module under a folder, but those the walk skips.
 *
 * @param folder - The folder.
 * @returns The modules' paths.
 */
const modulesUnder = (folder: string): readonly string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const at = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return isSkipped(entry.name) ? [] : modulesUnder(at);
    }

    return isModule.test(entry.name) ? [at] : [];
  });

/**
 * The folders of a tree's packages.
 *
 * @param tree - The tree's root.
 * @returns Each package's folder.
 */
const packagesOf = (tree: string): readonly string[] =>
  readdirSync(path.join(tree, "packages"), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() && !isSkipped(entry.name) ? [path.join(tree, "packages", entry.name)] : [],
  );

/**
 * The modules of a tree's packages the gate reads: each package's, but its `migrations/` and
 * `fixtures/` ({@link isData}), and but the skipped.
 *
 * @param tree - The tree's root.
 * @param skipped - The modules not read, by their path in the tree.
 * @returns The modules' paths.
 */
const treeModules = (tree: string, skipped: ReadonlyMap<string, string>): readonly string[] =>
  packagesOf(tree)
    .flatMap((pkg) =>
      readdirSync(pkg, { withFileTypes: true }).flatMap((child) => {
        const at = path.join(pkg, child.name);
        if (child.isDirectory()) {
          return isSkipped(child.name) || isData(child.name) ? [] : modulesUnder(at);
        }

        return isModule.test(child.name) ? [at] : [];
      }),
    )
    .filter((module) => !skipped.has(path.relative(tree, module)));

/**
 * Each specifier the modules write that Node does not resolve from the module, as
 * `<module>:<line> <specifier>`, and each load whose specifier the code computes, as
 * `<module>:<line> a load of a computed specifier`.
 *
 * @param tree - The tree's root.
 * @param modules - The modules read.
 * @returns The findings.
 */
const unresolvedSpecifiers = (tree: string, modules: readonly string[]): readonly string[] =>
  modules.flatMap((module) => {
    const at = path.relative(tree, module);
    const { imports, loads, unreadable } = readImports(
      readFileSync(module, "utf8"),
      languageOf(module),
    );
    const from = realpathSync(module);
    const asked = [
      ...imports.map(({ line, specifier }) => ({ asked: "import" as const, line, specifier })),
      ...loads.map(({ form, line, specifier }) => ({
        asked: form === "require" ? ("require" as const) : ("import" as const),
        line,
        specifier,
      })),
    ];

    return [
      ...asked.flatMap(({ asked: form, line, specifier }) =>
        nodeResolve(specifier, from, form).kind === "unresolved"
          ? [`${at}:${String(line)} ${specifier}`]
          : [],
      ),
      ...unreadable.map((line) => `${at}:${String(line)} a load of a computed specifier`),
    ];
  });

/**
 * Each import cycle among the modules read, as `import cycle among <module>, <module>, …`, its
 * members in path order: each strongly connected component of more than one module, or a module
 * that loads itself, of the graph whose edges are each module's loads at run time, every
 * declaration but one type-only as a whole and every dynamic `import()` or `require`, resolved by
 * Node's resolution ({@link unresolvedSpecifiers}'s) to another module read.
 *
 * @param tree - The tree's root.
 * @param modules - The modules read.
 * @returns The findings.
 */
const importCycles = (tree: string, modules: readonly string[]): readonly string[] => {
  const named = new Map(modules.map((module) => [realpathSync(module), module] as const));
  const loadsOf = new Map(
    [...named.keys()].map((from) => {
      const { imports, loads } = readImports(readFileSync(from, "utf8"), languageOf(from));
      const asked = [
        ...imports
          .filter(({ typeOnly }) => !typeOnly)
          .map(({ specifier }) => ({ asked: "import" as const, specifier })),
        ...loads.map(({ form, specifier }) => ({
          asked: form === "require" ? ("require" as const) : ("import" as const),
          specifier,
        })),
      ];

      return [
        from,
        new Set(
          asked.flatMap(({ asked: form, specifier }) => {
            const resolution = nodeResolve(specifier, from, form);
            if (resolution.kind !== "module") {
              return [];
            }

            const target = realpathSync(resolution.module);

            return named.has(target) ? [target] : [];
          }),
        ),
      ] as const;
    }),
  );
  const order = new Map<string, number>();
  const lowest = new Map<string, number>();
  const open: string[] = [];
  const opened = new Set<string>();
  const components: string[][] = [];
  const visit = (from: string): void => {
    order.set(from, order.size);
    lowest.set(from, order.size - 1);
    open.push(from);
    opened.add(from);
    for (const next of loadsOf.get(from) ?? []) {
      if (!order.has(next)) {
        visit(next);
        lowest.set(from, Math.min(lowest.get(from) ?? 0, lowest.get(next) ?? 0));
      } else if (opened.has(next)) {
        lowest.set(from, Math.min(lowest.get(from) ?? 0, order.get(next) ?? 0));
      }
    }

    if (lowest.get(from) === order.get(from)) {
      const component: string[] = [];
      for (let member = open.pop(); member !== undefined; member = open.pop()) {
        opened.delete(member);
        component.push(member);
        if (member === from) {
          break;
        }
      }
      components.push(component);
    }
  };
  for (const from of named.keys()) {
    if (!order.has(from)) {
      visit(from);
    }
  }

  return components
    .filter(
      (component) =>
        component.length > 1 ||
        component.some((member) => loadsOf.get(member)?.has(member) === true),
    )
    .map(
      (component) =>
        `import cycle among ${component
          .map((member) => path.relative(tree, named.get(member) ?? member))
          .toSorted()
          .join(", ")}`,
    );
};

/**
 * A package's manifest, as far as the gate reads it: its scripts.
 */
const Manifest = Schema.Struct({
  scripts: Schema.optional(Schema.Record(Schema.String, Schema.String)),
});

/**
 * The whitespace that parts a script's arguments.
 */
const whitespace = regex("\\s+", "u");

/**
 * One program a package's `typecheck` script checks: the folder it runs in and its tsconfig there.
 */
interface Program {
  readonly folder: string;
  readonly tsconfig: string;
}

/**
 * The programs each package's `typecheck` script checks, as toolchain-typecheck reads its
 * arguments: each `-p <tsconfig>`, or the folder's `tsconfig.json` where it names none; and a
 * finding for a package whose script is missing or is not toolchain-typecheck's projects alone.
 *
 * @param tree - The tree's root.
 * @returns The programs, and the findings.
 */
const programsOf = (
  tree: string,
): { readonly findings: readonly string[]; readonly programs: readonly Program[] } => {
  const read = packagesOf(tree).map((folder) => {
    const manifest = path.relative(tree, path.join(folder, "package.json"));
    const script = Option.fromUndefinedOr(
      Schema.decodeUnknownSync(Schema.fromJsonString(Manifest))(
        readFileSync(path.join(folder, "package.json"), "utf8"),
      ).scripts?.["typecheck"],
    );
    if (Option.isNone(script)) {
      return { findings: [`${manifest} states no typecheck script`], programs: [] };
    }
    const [command, ...args] = script.value.trim().split(whitespace);
    const pairs = args.flatMap((arg, index) => (index % 2 === 0 ? [[arg, args[index + 1]]] : []));
    const named = pairs.flatMap(([flag, tsconfig]) =>
      (flag === "-p" || flag === "--project") && tsconfig !== undefined ? [tsconfig] : [],
    );
    if (command !== "toolchain-typecheck" || named.length !== pairs.length) {
      return {
        findings: [
          `${manifest} typecheck "${script.value}" is not toolchain-typecheck's -p <tsconfig> alone`,
        ],
        programs: [],
      };
    }

    return {
      findings: [],
      programs: (named.length === 0 ? ["tsconfig.json"] : named).map((tsconfig) => ({
        folder,
        tsconfig,
      })),
    };
  });

  return {
    findings: read.flatMap(({ findings }) => findings),
    programs: read.flatMap(({ programs }) => programs),
  };
};

/**
 * What one program's check gives: every error it reports, each line as the compiler prints it; its
 * import findings, by module; and the real paths of the files it holds.
 */
interface Checked {
  readonly errors: readonly string[];
  readonly files: ReadonlySet<string>;
  readonly imports: readonly string[];
}

/**
 * Check one program from scratch as toolchain-typecheck does (one checker, build info of its own,
 * removed after). Every error line counts, of any file the program holds and of the program itself
 * (a tsconfig it cannot read); a run that ends by a signal, or fails and prints no error, is an
 * error of its own. Of them, the import diagnostics on a module of the tree's packages are kept as
 * `<module>:<line> <code> <message>`, every path in the message relative to the tree.
 *
 * @param tree - The tree's root.
 * @param program - The program.
 * @param modules - The tree's modules, by real path, each with its path in the tree.
 * @returns What the check gives.
 */
const checked = (tree: string, program: Program, modules: ReadonlyMap<string, string>): Checked => {
  const scratch = mkdtempSync(path.join(os.tmpdir(), "install-gate-tsbuildinfo-"));
  const run = spawnSync(
    effectTsgo,
    [
      "tsrs",
      "--checkers",
      "1",
      "-p",
      program.tsconfig,
      "--noEmit",
      "--pretty",
      "false",
      "--listFiles",
      "--tsBuildInfoFile",
      path.join(scratch, "program.tsbuildinfo"),
    ],
    {
      cwd: program.folder,
      encoding: "utf8",
      env: { ...process.env, RAYON_NUM_THREADS: String(os.availableParallelism()) },
      maxBuffer: Number.POSITIVE_INFINITY,
    },
  );
  rmSync(scratch, { force: true, recursive: true });
  if (run.error !== undefined || run.signal !== null) {
    return {
      errors: [`ended ${run.error?.message ?? `by ${String(run.signal)}`}`],
      files: new Set(),
      imports: [],
    };
  }
  const lines = `${run.stdout}${run.stderr}`.split("\n");
  const relative = (message: string): string => message.replaceAll(`${tree}${path.sep}`, "");
  const declared = new Map<string, ReadonlySet<number>>();
  const declarationLines = (module: string): ReadonlySet<number> => {
    const known = declared.get(module);
    if (known !== undefined) {
      return known;
    }
    const spans = declarationLinesOf(readFileSync(module, "utf8"), languageOf(module));
    declared.set(module, spans);

    return spans;
  };
  const errors = lines.filter((line) => programError.test(line) || diagnosticLine.test(line));

  return {
    errors:
      run.status !== 0 && errors.length === 0
        ? [`ended with status ${String(run.status)} and printed no error`]
        : errors,
    files: new Set(lines.filter((line) => path.isAbsolute(line) && existsSync(line))),
    imports: errors.flatMap((line) => {
      const found = diagnosticLine.exec(line);
      if (found === null) {
        return [];
      }
      const [, file, at, , code, message] = found;
      const reported = path.resolve(program.folder, file);
      const real = existsSync(reported) ? realpathSync(reported) : reported;
      const inTree = modules.get(real);
      const isImport =
        importCodes.has(code) ||
        (code === "TS2304" && declarationLines(real).has(Number(at))) ||
        (code === "TS2339" && namespaceProperty.test(message));

      return inTree !== undefined && isImport
        ? [`${inTree}:${at} ${code} ${relative(message)}`]
        : [];
    }),
  };
};

/**
 * Whether a module leaves the compiler no name to judge: a JavaScript module whose every import is
 * a namespace or bare one and whose loads take no names.
 *
 * @param module - The module.
 * @returns Whether it imports no name.
 */
const importsNoName = (module: string): boolean => {
  const { imports, loads } = readImports(readFileSync(module, "utf8"), languageOf(module));

  return (
    !isTypeScript.test(module) &&
    imports.every(({ names }) => names.every(({ name }) => name === "*")) &&
    loads.every(({ names }) => Option.isNone(names))
  );
};

/**
 * The gate's verdict on a tree. Each list holds each finding once, in no order the gate promises;
 * a clean tree's lists are empty and its every program's count is 0.
 */
interface Verdict {
  /**
   * Each import cycle among the modules read, at run time ({@link importCycles}).
   */
  readonly cycles: readonly string[];
  /**
   * Each specifier Node does not resolve, and each computed load, of the modules read
   * ({@link unresolvedSpecifiers}).
   */
  readonly specifiers: readonly string[];
  /**
   * Each package's `typecheck` script the gate cannot run as toolchain-typecheck's programs.
   */
  readonly scripts: readonly string[];
  /**
   * The count of errors each program reports, by its tsconfig's path in the tree: every error, of
   * whatever code, in whatever file the program holds.
   */
  readonly typeErrors: Readonly<Record<string, number>>;
  /**
   * Of those errors, each that refuses an import on a module of the tree's packages, so an
   * unresolved import is named as one.
   */
  readonly imports: readonly string[];
  /**
   * Each module of the tree's packages that no program holds and that imports a name, whose names
   * no program judged.
   */
  readonly unchecked: readonly string[];
}

/**
 * Judge a tree: its specifiers by Node, and its import cycles, but in the modules skipped; and its
 * every package program
 * by the compiler, whole, whatever is skipped, with every error each one reports written to the
 * log, under its tsconfig.
 *
 * @param tree - The tree's root, holding `packages/` and the `node_modules` its packages install.
 * @param skipped - The modules whose specifiers are not read, by their path in the tree.
 * @returns The verdict.
 */
const verdictOn = (tree: string, skipped: ReadonlyMap<string, string>): Verdict => {
  const modules = new Map(
    treeModules(tree, new Map()).map((module) => [
      realpathSync(module),
      path.relative(tree, module),
    ]),
  );
  const { findings, programs } = programsOf(tree);
  const runs = programs.map((program) => ({
    named: path.relative(tree, path.join(program.folder, program.tsconfig)),
    run: checked(tree, program, modules),
  }));
  for (const { named, run } of runs) {
    console.log([`${named}: ${String(run.errors.length)} errors`, ...run.errors].join("\n"));
  }
  const held = new Set(runs.flatMap(({ run }) => [...run.files]));

  return {
    cycles: importCycles(tree, treeModules(tree, skipped)),
    imports: [...new Set(runs.flatMap(({ run }) => run.imports))],
    scripts: findings,
    specifiers: [...new Set(unresolvedSpecifiers(tree, treeModules(tree, skipped)))],
    typeErrors: Object.fromEntries(
      runs.map(({ named, run }) => [named, run.errors.length] as const),
    ),
    unchecked: [...modules]
      .filter(([real]) => !held.has(real) && !importsNoName(real))
      .map(([, module]) => `${module} is in no typecheck program`),
  };
};

/**
 * The verdict a tree passes with: its every program at 0 errors, and no other finding.
 *
 * @param verdict - The tree's verdict, whose programs it names.
 * @returns The clean verdict over the same programs.
 */
const cleanOver = (verdict: Verdict): Verdict => ({
  cycles: [],
  imports: [],
  scripts: [],
  specifiers: [],
  typeErrors: Object.fromEntries(Object.keys(verdict.typeErrors).map((named) => [named, 0])),
  unchecked: [],
});

/**
 * Plant a tree: each file by its path under a fresh folder, and each link to the folder it names,
 * by its path.
 *
 * @param files - The files' texts by path.
 * @param links - The links' targets, each a path in the tree, by the link's path.
 * @returns The folder.
 */
const planted = (
  files: Readonly<Record<string, string>>,
  links: Readonly<Record<string, string>>,
): string => {
  const folder = mkdtempSync(path.join(os.tmpdir(), "install-gate-"));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    writeFileSync(path.join(folder, file), text);
  }
  for (const [link, target] of Object.entries(links)) {
    mkdirSync(path.dirname(path.join(folder, link)), { recursive: true });
    symlinkSync(path.join(folder, target), path.join(folder, link));
  }

  return folder;
};

/**
 * A planted package's tsconfig: Node's resolution, `.ts` specifiers, no ambient types.
 */
const plantedTsconfig = JSON.stringify({
  compilerOptions: {
    allowImportingTsExtensions: true,
    module: "nodenext",
    moduleResolution: "nodenext",
    noEmit: true,
    strict: true,
    target: "esnext",
    types: [],
    verbatimModuleSyntax: true,
  },
  include: ["src"],
});

/**
 * The planted tree. Package `a` imports through its imports map (`#a/*`) and package `b`, linked
 * into its `node_modules` as pnpm links a workspace package, through b's exports map; `ext` is an
 * external package installed beside it. `a/src/m.ts` writes one import of each kind, good and bad:
 *
 * - Lines 1-3: a `#a/*` file that is not there, a relative file that is not there, and a dynamic
 *   import of a `#a/*` file that is not there;
 * - Lines 4-5: value and type names `base.ts` does not export (`nope`, `Nope`), beside ones it does;
 * - Lines 6-7: names `chain.ts` exports through `export … from` of `relay.ts`, which re-exports them
 *   from `base.ts`, and a name `star.ts` exports through `export *`: none is a finding;
 * - Lines 8-9: a subpath b's exports map gives and one it does not (`b/hidden.ts`, which is a file of
 *   b's all the same);
 * - Lines 10-11: the installed external package, and one installed nowhere;
 * - Line 12: a specifier inside a string, which imports nothing;
 * - Line 13: a namespace import of `base.ts` whose type `g.Gone` it does not export.
 *
 * Line 14 reads that type. `wrong.ts` holds a type error that is no import (a string where a number
 * is declared), so a's program reports nine errors, eight of them refused imports; b's reports
 * none. `loose.ts` is in no program (a's tsconfig includes `src/` alone), and `table.js`, a
 * JavaScript module in none, imports b's entry as a namespace alone; the same missing file imported
 * under `migrations/` and `node_modules` is not read, nor is a RequireJS configuration, which no
 * parser reads as a module, under `fixtures/`. `loop-a.ts` and `loop-b.ts` load each other, an
 * import cycle; `types-a.ts` and `types-b.ts` import each other's types alone (`import type`),
 * which no run loads, so they are none.
 */
const plantedTree: Readonly<Record<string, string>> = {
  "packages/a/fixtures/pci/modules/module_resolution.js": '{ "paths": { "x": "modules/x" } }\n',
  "packages/a/loose.ts": 'export { v } from "#a/base.ts";\n',
  "packages/a/migrations/old/served/x.ts": 'import { gone } from "#a/gone.ts";\n',
  "packages/a/node_modules/ext/index.d.ts": "export declare const e: number;\n",
  "packages/a/node_modules/ext/index.js": "export const e = 1;\n",
  "packages/a/node_modules/ext/package.json": JSON.stringify({
    exports: { ".": { default: "./index.js", types: "./index.d.ts" } },
    name: "ext",
    type: "module",
  }),
  "packages/a/node_modules/stray/x.ts": 'import { gone } from "#a/gone.ts";\n',
  "packages/a/package.json": JSON.stringify({
    imports: { "#a/*": "./src/*" },
    name: "a",
    scripts: { typecheck: "toolchain-typecheck" },
    type: "module",
  }),
  "packages/a/src/base.ts": "export const v = 1;\nexport const w = 2;\nexport type T = number;\n",
  "packages/a/src/chain.ts": 'export { v, type T } from "#a/relay.ts";\n',
  "packages/a/src/loop-a.ts":
    'import { b } from "#a/loop-b.ts";\nexport const a = 1;\nexport const ab = (): number => b;\n',
  "packages/a/src/loop-b.ts":
    'import { a } from "#a/loop-a.ts";\nexport const b = 2;\nexport const ba = (): number => a;\n',
  "packages/a/src/m.ts": [
    'import { gone } from "#a/gone.ts";',
    'import { lost } from "./lost.ts";',
    'const d = await import("#a/away.ts");',
    'import { v, nope } from "#a/base.ts";',
    'import type { T, Nope } from "#a/base.ts";',
    'import { v as cv, type T as CT } from "#a/chain.ts";',
    'import { w } from "#a/star.ts";',
    'import { x } from "b/x.ts";',
    'import { h } from "b/hidden.ts";',
    'import { e } from "ext";',
    'import { n } from "not-installed-anywhere";',
    'const s = "import { y } from \\"#a/string.ts\\"";',
    'import type * as g from "#a/base.ts";',
    "export type G = g.Gone;",
    "export { gone, lost, d, v, nope, cv, w, x, h, e, n, s };",
    "export type { T, Nope, CT };",
    "",
  ].join("\n"),
  "packages/a/src/relay.ts": 'export { v, type T } from "#a/base.ts";\n',
  "packages/a/src/star.ts": 'export * from "#a/base.ts";\n',
  "packages/a/src/table.js": 'import * as entry from "b/x.ts";\nexport const table = { entry };\n',
  "packages/a/src/types-a.ts":
    'import type { B } from "#a/types-b.ts";\nexport interface A {\n  readonly b?: B;\n}\n',
  "packages/a/src/types-b.ts":
    'import type { A } from "#a/types-a.ts";\nexport interface B {\n  readonly a?: A;\n}\n',
  "packages/a/src/wrong.ts": 'export const x: number = "a";\n',
  "packages/a/tsconfig.json": plantedTsconfig,
  "packages/b/package.json": JSON.stringify({
    exports: { "./x.ts": "./src/x.ts" },
    name: "b",
    scripts: { typecheck: "toolchain-typecheck -p tsconfig.json" },
    type: "module",
  }),
  "packages/b/src/hidden.ts": "export const h = 1;\n",
  "packages/b/src/x.ts": "export const x = 1;\n",
  "packages/b/tsconfig.json": plantedTsconfig,
};

/**
 * A clean planted tree: package b alone, whose one program has no error and whose every import
 * resolves.
 */
const cleanTree: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(plantedTree).filter(([file]) => file.startsWith("packages/b/")),
);

/**
 * The planted tree's links: package b in a's `node_modules`, as pnpm links a workspace package.
 */
const plantedLinks: Readonly<Record<string, string>> = {
  "packages/a/node_modules/b": "packages/b",
};

describe("install gate", () => {
  it.effect(
    "finds every specifier Node does not resolve, every error of every program, every name refused, every module no program holds and every import cycle",
    () =>
      Effect.scoped(
        Effect.gen(function* plantedGate() {
          const tree = yield* Effect.acquireRelease(
            Effect.sync(() => planted(plantedTree, plantedLinks)),
            (folder) =>
              Effect.sync(() => {
                rmSync(folder, { force: true, recursive: true });
              }),
          );
          const verdict = verdictOn(tree, new Map());
          assertThat(
            verdict.specifiers,
            multisetOf([
              "packages/a/src/m.ts:1 #a/gone.ts",
              "packages/a/src/m.ts:2 ./lost.ts",
              "packages/a/src/m.ts:3 #a/away.ts",
              "packages/a/src/m.ts:9 b/hidden.ts",
              "packages/a/src/m.ts:11 not-installed-anywhere",
            ]),
          );
          assert.deepStrictEqual(verdict.typeErrors, {
            "packages/a/tsconfig.json": 9,
            "packages/b/tsconfig.json": 0,
          });
          assertThat(
            verdict.imports,
            multisetOf([
              "packages/a/src/m.ts:1 TS2307 Cannot find module '#a/gone.ts' or its corresponding type declarations.",
              "packages/a/src/m.ts:2 TS2307 Cannot find module './lost.ts' or its corresponding type declarations.",
              "packages/a/src/m.ts:3 TS2307 Cannot find module '#a/away.ts' or its corresponding type declarations.",
              "packages/a/src/m.ts:4 TS2305 Module '\"#a/base.ts\"' has no exported member 'nope'.",
              "packages/a/src/m.ts:5 TS2305 Module '\"#a/base.ts\"' has no exported member 'Nope'.",
              "packages/a/src/m.ts:9 TS2307 Cannot find module 'b/hidden.ts' or its corresponding type declarations.",
              "packages/a/src/m.ts:11 TS2307 Cannot find module 'not-installed-anywhere' or its corresponding type declarations.",
              "packages/a/src/m.ts:14 TS2694 Namespace '\"packages/a/src/base\"' has no exported member 'Gone'.",
            ]),
          );
          assert.deepStrictEqual(verdict.unchecked, [
            "packages/a/loose.ts is in no typecheck program",
          ]);
          assert.deepStrictEqual(verdict.scripts, []);
          assert.deepStrictEqual(verdict.cycles, [
            "import cycle among packages/a/src/loop-a.ts, packages/a/src/loop-b.ts",
          ]);
          const waiting = verdictOn(
            tree,
            new Map([["packages/a/src/m.ts", "a decision it waits on"]]),
          );
          assert.deepStrictEqual(
            waiting.specifiers,
            [],
            "a module listed as pending has its specifiers not read",
          );
          assert.deepStrictEqual(
            waiting.typeErrors,
            verdict.typeErrors,
            "a module listed as pending is typechecked all the same",
          );
        }),
      ),
  );

  it.effect("passes a tree whose every program is clean and every import resolves", () =>
    Effect.scoped(
      Effect.gen(function* cleanGate() {
        const tree = yield* Effect.acquireRelease(
          Effect.sync(() => planted(cleanTree, {})),
          (folder) =>
            Effect.sync(() => {
              rmSync(folder, { force: true, recursive: true });
            }),
        );
        const verdict = verdictOn(tree, new Map());
        assert.deepStrictEqual(verdict, cleanOver(verdict));
        assert.deepStrictEqual(verdict.typeErrors, { "packages/b/tsconfig.json": 0 });
      }),
    ),
  );

  it("resolves every import the tree's modules write, with no cycle, and every package program has no error", () => {
    const verdict = verdictOn(root, pending);
    assert.deepStrictEqual(verdict, cleanOver(verdict));
  });

  it("lists as pending only modules the tree holds", () => {
    assert.deepStrictEqual(
      [...pending.keys()].filter((file) => !existsSync(path.join(root, file))),
      [],
    );
  });
});
