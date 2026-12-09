import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Cause, Effect, Exit, Logger, Option, Ref, Stdio } from "effect";
import { CliConfig, CliError, CliOutput, Command } from "effect/cli";
import { builtIns } from "#pantry/cli/config.ts";
import { describeFailure, kindExitCode } from "#pantry/cli/errors.ts";
import {
  defaultOutputMode,
  FailureMode,
  modeOfArguments,
  modeOfEnvironment,
  outputGlobalFlags,
  OutputModeOfRun,
  resolveOutputMode,
} from "#pantry/cli/output.ts";
import {
  commandOfArguments,
  followsValuedFlag,
  presenterFor,
  printFailures,
} from "#pantry/cli/present.ts";
import { verbosityGlobalFlags, withVerbosity } from "#pantry/cli/verbosity.ts";

/**
 * Read `-v` as `--verbose`. Effect's `--version` built-in claims the alias `v`, and an alias on the
 * command tree would collide with it under Effect's default configuration, so the runner rewrites
 * each argument that is exactly `-v` before the first `--`. A cluster that holds `v`, such as
 * `-qv`, is left alone and fails as an unknown flag, and so is a `-v` that is the value of a
 * valued global flag (`valuedGlobalFlags`).
 *
 * @param args - The command line after the program name.
 * @returns The same line with each bare `-v` before `--` spelled `--verbose`.
 */
const rewriteVerbose = (args: readonly string[]): readonly string[] => {
  const end = args.indexOf("--");

  return args.map((arg, index) =>
    arg === "-v" && (end === -1 || index < end) && !followsValuedFlag(args, index)
      ? "--verbose"
      : arg,
  );
};

/**
 * One of the command line's programs: its command tree, and the command its failures are shown as
 * where the line names no subcommand of it: `qti` for `qti` itself, and `import`, `export` or
 * `roundtrip` for the program that runs that command (`qti-import`, `qti-export`, `qti-roundtrip`),
 * the name its success envelope carries too.
 */
export interface Program<C> {
  readonly command: C;
  readonly shownAs: string;
}

/**
 * Make `command` a program shown as `shownAs`, with the global flags every program of the command
 * line takes:
 *
 * - `--output`, `--json` and `--jsonl` reach every command. The mode they name is resolved once,
 *   first, before the chosen handler runs, and provided to it as `OutputModeOfRun`; every failure
 *   of the run prints in it from then on (`resolveOutputMode`), the verbosity's included.
 * - `--quiet` and `--verbose` choose the minimum log level the chosen handler runs at.
 * - Log lines are diagnostics: they go to standard error, so standard output carries only the data
 *   asked for. A command's handler runs its chosen subcommand's, so the program's `LogToStderr`
 *   reaches every handler.
 *
 * @param command - The program's command tree.
 * @param shownAs - The command its failures are shown as where the line names no subcommand.
 * @returns The program.
 */
export const asProgram = <Name extends string, Input, ContextInput, E, R>(
  command: Command.Command<Name, Input, ContextInput, E, R>,
  shownAs: string,
) => ({
  command: command.pipe(
    withVerbosity,
    Command.provideEffect(OutputModeOfRun, resolveOutputMode),
    Command.withGlobalFlags(outputGlobalFlags),
    Command.withGlobalFlags(verbosityGlobalFlags),
    Command.provideSync(Logger.LogToStderr, true),
  ),
  shownAs,
});

/**
 * Run a program on the arguments `Stdio` supplies, with this command line's presenter and built-in
 * flags, printing what failed. The process and every in-process test run through here, so both
 * behave as a shell does.
 *
 * @param program - The program to run.
 * @param config - The version `--version` prints.
 * @returns The run, which still needs the services the command's handlers use.
 */
export const runCli = <Name extends string, Input, ContextInput, E, R>(
  program: Program<Command.Command<Name, Input, ContextInput, E, R>>,
  config: { readonly version: string },
) =>
  Effect.gen(function* runWithMode() {
    const { command } = program;
    const stdio = yield* Stdio.Stdio;
    const args = rewriteVerbose(yield* stdio.args);
    /**
     * The mode the raw arguments name, else the environment's, which is read only when the line
     * names none: the mode of a failure before `Command.run` has parsed the line, so a parse error
     * under `--json` is JSON too. The run's failures print in the mode Effect resolves once it has
     * (`FailureMode`).
     */
    const named = modeOfArguments(args);
    const mode = Option.getOrElse(
      Option.isSome(named) ? named : yield* modeOfEnvironment,
      () => defaultOutputMode,
    );
    const failureMode = yield* Ref.make(mode);
    const shown = {
      command: commandOfArguments(
        args,
        command.subcommands.flatMap(({ commands }) => commands.map(({ name }) => name)),
        program.shownAs,
      ),
      mode,
    } as const;

    return yield* Command.run(command, config).pipe(
      Effect.provideService(Stdio.Stdio, { ...stdio, args: Effect.succeed(args) }),
      Effect.provideService(FailureMode, failureMode),
      printFailures(shown.command, failureMode),
      Effect.provide(CliOutput.layerPresenter(presenterFor(shown))),
      Effect.provide(CliConfig.layer({ builtIns })),
    );
  });

/**
 * The exit code a run ends the process with: 0 for success, and for help shown because no command
 * was named, 130 when it was only interrupted, and otherwise the code of the kind of its failure.
 * Effect fails a bare command with a ShowHelp that holds no errors, after it printed the help; a
 * real usage error is a ShowHelp that holds at least one.
 *
 * @param exit - How the run ended.
 * @returns The process exit code.
 */
export const exitCodeOf = (exit: Exit.Exit<unknown, unknown>): number => {
  if (Exit.isSuccess(exit)) {
    return 0;
  }

  if (Cause.hasInterruptsOnly(exit.cause)) {
    return 130;
  }

  const failure = Cause.squash(exit.cause);

  if (CliError.isCliError(failure) && failure._tag === "ShowHelp" && failure.errors.length === 0) {
    return 0;
  }

  return describeFailure(failure).exitCode;
};

/**
 * End the process when standard output fails, as a shell pipeline expects: a reader that closed
 * early (`qti … | head`) is not an error, so the process exits 0 and says nothing, and any other
 * failure is written once to standard error and exits with the code of the `io` kind.
 *
 * @param error - The error standard output emitted.
 */
const endOnStdoutError = (error: NodeJS.ErrnoException): never => {
  if (error.code === "EPIPE") {
    process.exit(0);
  }

  process.stderr.write(`error[io]: cannot write to standard output: ${error.message}\n`);
  process.exit(kindExitCode.io);
};

/**
 * Run a program as this process: provide the Node services and end the process with the run's exit
 * code. A closed standard output ends the run quietly (see
 * {@link endOnStdoutError}).
 *
 * @param program - The program to run.
 */
export const runMain = <Name extends string, Input, ContextInput, E>(
  program: Program<
    Command.Command<Name, Input, ContextInput, E, NodeServices.NodeServices | FailureMode>
  >,
): void => {
  process.stdout.on("error", endOnStdoutError);
  NodeRuntime.runMain(
    runCli(program, { version: "0.0.0" }).pipe(Effect.provide(NodeServices.layer)),
    {
      disableErrorReporting: true,
      teardown: (exit, onExit) => {
        onExit(exitCodeOf(exit));
      },
    },
  );
};
