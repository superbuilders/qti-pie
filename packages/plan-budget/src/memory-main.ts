/**
 * The first check, run from a composition's own entry script, which imports its logins, typed, and
 * hands each with the snapshot.json its served file is committed beside to {@link memoryMain}: the
 * logins are values only an import of the composition yields, so no command line names them. The
 * entry's command line takes the options its line names, once each, every one in brackets
 * optional, and is read once (#plan-budget/cli.ts memoryOptionsOf); an option the line does not
 * name, a repeat, a keeping option without the others or a number that is not a positive one is
 * refused with exit code 2.
 *
 * - `<entry> [--watch-ms <ms>] [--ceiling-kb <kB>] [--out <records.jsonl>] [--summaries <folder>
 *   --composition <name> --subject <text> [--backlog <backlog.md>]]`: the first check over every
 *   action of every login given (#plan-budget/memory.ts), its watchdog at `--watch-ms` (the bar
 *   where none is given) and its verdict by `--ceiling-kb` (the calibrated ceiling where none is
 *   given), each action's record as a JSON line and its verdict line on standard output; exits 1
 *   when any action fails.
 *
 * `--summaries`, `--composition` and `--subject` together keep the run's summary, and `--backlog`
 * beside them rewrites the lanes' shared backlog from every kept summary (#plan-budget/report.ts).
 * The scratch cluster is read as every plan-budget process reads it (#plan-budget/entry.ts).
 *
 * @module
 */
import { Effect, Option } from "effect";
import { WatchFailed } from "#plan-budget/backend.ts";
import { memoryOptionsOf } from "#plan-budget/cli.ts";
import type { MemoryOptions } from "#plan-budget/cli.ts";
import { freshOf, kept, runLine, scratchCluster } from "#plan-budget/entry.ts";
import { measureMemory, memoryReasonOf, memoryVerdictOf } from "#plan-budget/memory.ts";
import type { MeasuredLogin } from "#plan-budget/served.ts";

/**
 * The first check over the logins given, its summary kept and the backlog rewritten where the
 * options name them. The watcher's session, which the watchdog cancels through, is connected for
 * the measurement and ended after it, however it ends.
 *
 * @param logins - The composition's logins, each with its snapshot.
 * @param options - The check's options.
 * @returns Completes once every action is measured; sets the exit code to 1 when any fails.
 */
const memory = (logins: readonly MeasuredLogin[], options: MemoryOptions) =>
  Effect.gen(function* memoryCommand() {
    const fresh = freshOf(yield* scratchCluster);
    const records = yield* Effect.acquireUseRelease(
      Effect.tryPromise({
        catch: (cause) =>
          new WatchFailed({
            detail: String(cause),
            rule: "connect",
            source: "the watcher's session",
          }),
        try: async () => {
          const watcher = fresh();

          await watcher.connect();

          return watcher;
        },
      }),
      (watcher) =>
        measureMemory(
          { fresh, watcher },
          {
            budgetMs: options.watchMs,
            ceilingKb: options.ceilingKb,
            logins,
            out: options.out,
          },
        ),
      (watcher) => Effect.promise(() => watcher.end()),
    );
    const failed = records.filter((record) => memoryVerdictOf(record) !== "pass");

    yield* Effect.logInfo(
      `${String(failed.length)} of ${String(records.length)} actions over the budget`,
    );
    yield* Option.match(options.keep, {
      onNone: () => Effect.void,
      onSome: (keep) =>
        kept(keep, {
          check: "memory",
          failing: failed.map((record) => ({
            action: record.action,
            reason: memoryReasonOf(record),
          })),
          measured: records.length,
        }),
    });

    if (failed.length > 0) {
      process.exitCode = 1;
    }
  });

/**
 * The first check over a composition's logins, run as the entry script's process, its options read
 * from the script's command line.
 *
 * @param logins - The composition's logins, each with the snapshot.json its served file is
 *   committed beside.
 */
export const memoryMain = (logins: readonly MeasuredLogin[]): void => {
  runLine(memoryOptionsOf(process.argv.slice(2)), (options) => memory(logins, options));
};
