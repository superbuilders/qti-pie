/**
 * Test support: calls plate's types refuse, held by the compiler. A test writes the calls a type
 * must refuse into a module of its own, held in memory beside plate's sources so its `#plate/*`
 * imports resolve, and compiles it with TypeScript's native compiler (`typescript/sync`) under
 * plate's compiler options (`tsconfig.json`), each call on a line of its own after the module's
 * imports and declarations. {@link refusedCalls} names each diagnostic by the line it starts on, so
 * a test holds every call to exactly the diagnostic it names: a call that compiles, or that the
 * compiler refuses for another reason, fails it, and so does a broken import or declaration.
 *
 * @module
 */
import path from "node:path";
import { Effect } from "effect";
import { serverFS } from "typescript/fs";
import { API } from "typescript/sync";

/**
 * A diagnostic of the compiled module: the line it starts on and its code, TypeScript's (2345, an
 * argument not assignable to its parameter's type, among them).
 */
export interface Refused {
  readonly code: number;
  readonly line: string;
}

/**
 * Plate's root, whose `tsconfig.json` its refused calls compile under.
 */
const packageRoot = path.resolve(import.meta.dirname, "..", "..");

/**
 * Where a module of refused calls stands and what it compiles under: a path beside the sources it
 * imports, where no file is and the compiler reads it from memory alone; the `tsconfig.json` whose
 * compiler options it takes; and the folder the compiler runs from.
 */
export interface RefusalsUnder {
  readonly modulePath: string;
  readonly root: string;
  readonly tsconfig: string;
}

/**
 * Compile a module of the given imports and declarations, then the given calls, each on a line of
 * its own, where and under what `under` says, and give every diagnostic the compiler gives it,
 * syntactic and semantic, in the order of the lines they start on.
 *
 * @param under Where the module stands and what it compiles under.
 * @returns The compile, of the module's imports and declarations, a line each, and its calls, a
 *   line each, giving each diagnostic as the line it starts on and its code.
 */
export const refusedCallsUnder =
  ({ modulePath, root, tsconfig }: RefusalsUnder) =>
  (head: readonly string[], calls: readonly string[]): Effect.Effect<readonly Refused[]> => {
    const lines = [...head, ...calls];
    const text = lines.join("\n");

    return Effect.acquireUseRelease(
      Effect.sync(
        () =>
          new API({
            cwd: root,
            fs: {
              directoryExists: serverFS.useOS,
              fileExists: (name) => (name === modulePath ? true : serverFS.useOS),
              getAccessibleEntries: serverFS.useOS,
              readFile: (name) => (name === modulePath ? text : serverFS.useOS),
              realpath: (name) => (name === modulePath ? serverFS.identity : serverFS.useOS),
              removeFile: serverFS.error,
              stat: (name) => (name === modulePath ? serverFS.fakeStat : serverFS.useOS),
              writeFile: serverFS.error,
            },
          }),
      ),
      (api) =>
        Effect.sync(() => {
          const program = api.createProgram([modulePath], api.parseConfigFile(tsconfig).options);

          return [
            ...program.getSyntacticDiagnostics(modulePath),
            ...program.getSemanticDiagnostics(modulePath),
          ]
            .map((diagnostic) => ({
              at: diagnostic.startPosition?.line ?? -1,
              code: diagnostic.code,
            }))
            .toSorted((one, other) => one.at - other.at)
            .map(({ at, code }) => ({ code, line: lines[at] ?? `line ${String(at)}` }));
        }),
      (api) =>
        Effect.sync(() => {
          api.close();
        }),
    );
  };

/**
 * Plate's refused calls: a module in plate's `src/`, compiled under plate's `tsconfig.json`.
 */
export const refusedCalls = refusedCallsUnder({
  modulePath: path.join(packageRoot, "src", "refused-calls.ts"),
  root: packageRoot,
  tsconfig: path.join(packageRoot, "tsconfig.json"),
});
