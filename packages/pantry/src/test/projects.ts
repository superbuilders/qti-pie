/**
 * Pantry's Vitest projects (`vite.config.ts`), derived from the tree: which files run in which
 * project, in which turn, and whether a project's workers share their modules. Read from the files'
 * names and texts, so a new file joins by its name and its text and no list needs keeping; the
 * config and the suite that holds it (`#pantry/test/projects.test.ts`) read the same derivation.
 *
 * @module
 */
import { globSync, readFileSync } from "node:fs";

/**
 * The modules a test file takes Vitest's `vi` from.
 */
const vitestModules = ['"vitest"', '"@effect/vitest"'] as const;

/**
 * Every test file under the package's `src/`, relative to the package, in order.
 *
 * @param root - The package's folder.
 * @returns The files.
 */
export const testFilesOf = (root: string): readonly string[] =>
  globSync("src/**/*.test.ts", { cwd: root }).toSorted();

/**
 * Whether a test file opens the leased database: named `*.db.test.ts` or `*.packaging.test.ts`, or
 * gated on `hasLease` from `#pantry/test/settings.ts`.
 *
 * @param file - The file, relative to the package.
 * @param text - Its text.
 * @returns Whether it does.
 */
const opensTheDatabase = (file: string, text: string): boolean =>
  file.endsWith(".db.test.ts") || file.endsWith(".packaging.test.ts") || text.includes("hasLease");

/**
 * Whether a module's text imports Vitest's `vi` as a value, under its own name or another, from
 * `vitest` or `@effect/vitest`: read declaration by declaration, each `import { … } from "…"`, its
 * names between the braces and its module after them. `import type` binds no value.
 *
 * @param text - The module's text.
 * @returns Whether it does.
 */
export const importsVi = (text: string): boolean =>
  text
    .split("import {")
    .slice(1)
    .some((declaration) => {
      const close = declaration.indexOf("}");
      const names = declaration
        .slice(0, close)
        .split(",")
        .map((name) => name.trim());
      const from = declaration.slice(close + 1).trimStart();

      return (
        names.some((name) => name === "vi" || name.startsWith("vi as ")) &&
        vitestModules.some((module) => from.startsWith(`from ${module}`))
      );
    });

/**
 * One project: its files, its turn, and whether each file runs in a process of its own.
 */
export type TestProject = Readonly<{
  extends: true;
  test: Readonly<{
    hookTimeout: number;
    include: string[];
    isolate: boolean;
    name: string;
    sequence: Readonly<{ groupOrder: number }>;
    testTimeout: number;
  }>;
}>;

/**
 * The projects of one group of files, run in the group's turn: every file that takes no `vi`
 * ({@link importsVi}) in workers that load each module once for every file they run (`isolate:
 * false`), and the files that take it, if any, each in a process of its own.
 *
 * @param name - The group's name, its shared project's.
 * @param files - Its files, each with its text.
 * @param groupOrder - Its turn.
 * @returns Its projects.
 */
const groupOf = (
  name: string,
  files: readonly (readonly [string, string])[],
  groupOrder: number,
): TestProject[] => {
  const projectOf = (
    project: string,
    include: readonly string[],
    isolate: boolean,
  ): TestProject => ({
    extends: true,
    test: {
      /**
       * No test or hook of pantry is bounded by the wall clock, Vitest's none: a verdict never
       * rests on how long the machine took to let the work run. A search's case is held by its
       * `caseHang`, the testing library's work guard; a test that runs no search is the gate's to
       * see hung, by its unit's lack of progress.
       */
      hookTimeout: 0,
      include: [...include],
      isolate,
      name: project,
      sequence: { groupOrder },
      testTimeout: 0,
    },
  });
  const own = files.filter(([, text]) => importsVi(text)).map(([file]) => file);
  const shared = files.filter(([, text]) => !importsVi(text)).map(([file]) => file);

  return [
    projectOf(name, shared, false),
    ...(own.length > 0 ? [projectOf(`${name}, own process`, own, true)] : []),
  ];
};

/**
 * Pantry's projects: the files that open no database first (`free`), then the database files
 * (`database`), each group in workers that share their modules but for the files that take `vi`.
 *
 * Sharing a worker's modules changes no verdict. A file's tests reach another file's only through
 * what outlives a file in its worker: the process's globals, which no module or test of pantry
 * changes (its environment, working directory, `globalThis`, prototypes and process listeners);
 * live resources, which each file's layers release in its own scope, its database copy dropped
 * with it; and module instances, whose state in pantry is memoization of pure functions, which
 * returns what a cold call computes. A test reads or changes what a module, a global or a timer is
 * otherwise only through Vitest's `vi` (a module mock, which must load before what it mocks; a
 * stubbed global or environment variable; fake timers), so every file that takes `vi` runs in a
 * process of its own. What sharing saves is the module graph's evaluation, which every file paid
 * again in a process of its own: grizzle's engine and pantry's schema and grammar, most of a short
 * file's time.
 *
 * @param root - The package's folder.
 * @returns The projects, in Vitest's form.
 */
export const testProjectsOf = (root: string): TestProject[] => {
  const files = testFilesOf(root).map(
    (file) => [file, readFileSync(`${root}/${file}`, "utf-8")] as const,
  );

  return [
    ...groupOf(
      "free",
      files.filter(([file, text]) => !opensTheDatabase(file, text)),
      1,
    ),
    ...groupOf(
      "database",
      files.filter(([file, text]) => opensTheDatabase(file, text)),
      2,
    ),
  ];
};
