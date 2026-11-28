/**
 * Test support: counting the blocks of JavaScript a computation runs, through V8's precise block
 * coverage, a number that is the same on every run and under any load. A package names its
 * computations (its subjects) in a module of its own and runs {@link countBlocks} over them from a
 * script of its own, its counting process; {@link blocksOf} runs that process and reads its counts.
 * Plate's growth checks read two counts of a subject (`blockGrowth`, `#plate/test/growth.ts`), and
 * pantry's work budgets one (`#pantry/test/work.ts`).
 *
 * V8 gives a function block counters only when it compiles the function while block coverage is on,
 * and compiles a function when it first runs: a function compiled before then reports its calls
 * alone, which optimized code stops counting. So the process runs with `NODE_V8_COVERAGE` set
 * ({@link blocksOf} sets it), and Node turns V8's precise block coverage on as it starts, before
 * any module loads: every function a subject runs, the effect library's among them, is compiled
 * with counters, and a counting process imports its subjects as any module does. A count leaves out
 * Node's own code and this module's, and any other function that runs without counters fails the
 * count. The process runs under the interpreter and Sparkplug alone ({@link baselineTiers}), since
 * code V8's optimizing compilers write loses block counts too.
 *
 * Each subject runs once on its first size before the counts, so no count holds the work a first
 * run alone does, such as compiling a regex or filling a cache.
 *
 * Block coverage counts every function call and every block a branch or a loop enters in
 * JavaScript, and no step a builtin takes inside itself: a quadratic dedupe that scans what it kept
 * with `Array.prototype.some` reads about 64 times the blocks on 8 times the entries, and one that
 * scans with `Array.prototype.includes` about 8 times. A computation whose work lives inside a
 * builtin, such as the regex engine or bigint arithmetic, is timed by `growthRatio` instead, in
 * thread CPU time (`#crust/test/growth.ts`).
 *
 * @module
 * @see https://chromedevtools.github.io/devtools-protocol/tot/Profiler/#method-startPreciseCoverage
 * @see https://nodejs.org/api/cli.html#node_v8_coveragedir
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import type { Profiler } from "node:inspector";
import { Session } from "node:inspector/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { argv, env, execPath, stdout } from "node:process";
import { Effect, Schema } from "effect";

/**
 * The V8 flag a counting process runs under: V8 compiles its code with its interpreter and its
 * baseline compiler, Sparkplug, and never with its optimizing compilers, Maglev and Turbofan, whose
 * code loses block counts, as many as depend on when V8 optimized each function. On Node 26.13.1,
 * eight counts of plate's `records` subject's run on 1,000 declarations read from 400,578 to
 * 420,607 blocks under every tier, and 635,776 on each of eight under this flag.
 */
const baselineTiers = "--max-opt=1";

/**
 * A package's subjects by name: each builds its input of the given size, then gives back the one
 * run a counting process counts.
 */
export type Subjects<Name extends string> = {
  readonly [Subject in Name]: (size: number) => () => void;
};

/**
 * The functions of a script a count reads: none of Node's own scripts or of this module.
 *
 * @param script A script's coverage.
 * @returns Its functions, or none when the count leaves the script out.
 */
const countedFunctions = (script: Profiler.ScriptCoverage): readonly Profiler.FunctionCoverage[] =>
  script.url.startsWith("node:") || script.url === import.meta.url ? [] : script.functions;

/**
 * Count the blocks a function ran: its calls, and the times each block within it ran.
 *
 * @param fn A function's coverage.
 * @returns The sum of its ranges' counts.
 * @throws {Error} When the function ran without block counters: V8 compiled it before the coverage
 *   started.
 */
const blocksIn = (fn: Profiler.FunctionCoverage): number => {
  const blocks = fn.ranges.reduce((total, range) => total + range.count, 0);
  if (blocks > 0 && !fn.isBlockCoverage) {
    throw new Error(
      `${fn.functionName || "An anonymous function"} ran without block counters, compiled before the count began: run the counting process with NODE_V8_COVERAGE set, as blocksOf does, so coverage starts before any module loads.`,
    );
  }

  return blocks;
};

/**
 * Count the blocks of JavaScript one run of a computation takes.
 *
 * @param session The inspector session whose precise coverage is on.
 * @param work The computation.
 * @returns The blocks it ran, outside Node's own code and this module.
 */
const blocksOfRun = async (session: Session, work: () => void): Promise<number> => {
  await session.post("Profiler.takePreciseCoverage");
  work();

  const { result } = await session.post("Profiler.takePreciseCoverage");

  return result.flatMap(countedFunctions).reduce((total, fn) => total + blocksIn(fn), 0);
};

/**
 * Run a counting process: read a subject's name and its sizes from the process's arguments, as
 * {@link blocksOf} writes them, build the subject on each size, count the blocks one run on each
 * takes, and write the counts to standard output as JSON, in the sizes' order.
 *
 * @param names The subjects' names, the literals the arguments are read against.
 * @param subjects The subjects by name.
 * @returns Once the counts are written.
 */
export const countBlocks = async <const Names extends readonly [string, ...string[]]>(
  names: Names,
  subjects: Subjects<Names[number]>,
): Promise<void> => {
  const session = new Session();
  session.connect();
  await session.post("Profiler.enable");
  await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: true });

  const [subject, ...sizes] = Schema.decodeUnknownSync(
    Schema.TupleWithRest(Schema.Tuple([Schema.Literals(names)]), [Schema.FiniteFromString]),
  )(argv.slice(2));
  const runs = sizes.map((size) => subjects[subject](size));
  runs[0]?.();

  /**
   * Count each run in turn: one count's coverage must be taken before the next run begins.
   *
   * @param left - The runs not yet counted, in order.
   * @returns Their counts, in order.
   */
  const countedInTurn = async (left: readonly (() => void)[]): Promise<readonly number[]> => {
    const [run, ...rest] = left;

    return run === undefined
      ? []
      : [await blocksOfRun(session, run), ...(await countedInTurn(rest))];
  };
  const counts = await countedInTurn(runs);

  await session.post("Profiler.stopPreciseCoverage");
  session.disconnect();
  stdout.write(JSON.stringify(counts));
};

/**
 * The counts a counting process writes, as JSON: the blocks one run of a subject took on each size.
 */
const CountsSchema = Schema.fromJsonString(Schema.Array(Schema.Number));

/**
 * Count the blocks of JavaScript one run of a subject takes on each of its sizes, in a Node process
 * of its own: the package's counting process (a script that runs {@link countBlocks} over its
 * subjects), whose V8 compiles every function the subject runs with block counters and none with
 * an optimizing compiler ({@link baselineTiers}). The process runs with `NODE_V8_COVERAGE` set to a
 * scratch folder of its own under the run's temporary folder, where Node writes its own coverage as
 * the process exits, removed once the process has ended. The counts are exact, so one run of each
 * size tells them.
 *
 * @param script The package's counting process, its absolute path.
 * @param subject The subject's name.
 * @param sizes The sizes to count it on, the first of which it also runs once before the counts.
 * @returns The blocks one run took on each size, in order.
 */
export const blocksOf = (
  script: string,
  subject: string,
  sizes: readonly number[],
): Effect.Effect<readonly number[]> =>
  Effect.acquireUseRelease(
    Effect.sync(() => mkdtempSync(path.join(tmpdir(), "coverage-"))),
    (coverage) =>
      Effect.sync(() =>
        execFileSync(execPath, [baselineTiers, script, subject, ...sizes.map(String)], {
          encoding: "utf-8",
          env: { ...env, NODE_V8_COVERAGE: coverage },
        }),
      ),
    (coverage) =>
      Effect.sync(() => {
        rmSync(coverage, { force: true, recursive: true });
      }),
  ).pipe(
    Effect.flatMap((written) => Effect.orDie(Schema.decodeUnknownEffect(CountsSchema)(written))),
  );
