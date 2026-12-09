/**
 * The planning budget's command lines, each read once: the bin's (#plan-budget/main.ts states its
 * commands), the command, then its options; and a composition's first check's
 * (#plan-budget/memory-main.ts states it), its options alone. Each option is `--<name> <value>`;
 * every value is read here into what the command runs on, so nothing past it reads an argument
 * again.
 *
 * @module
 */
import { Array as Arr, Option, Result, Schema } from "effect";
import { budgetMs, ceilingKb } from "#plan-budget/ceiling.ts";
import type { Extension } from "#plan-budget/install.ts";
import type { Bar } from "#plan-budget/run-actions.ts";

/**
 * A command line the planning budget cannot run, by the rule it breaks: no command it runs, an
 * option the command's line does not name or one given no value, a keeping option without the
 * others, a required option missing, a number that is not a positive one, a pair with no separator
 * or nothing before it, or an option given twice that its line does not repeat, or a name repeated.
 */
class UsageRefused extends Schema.TaggedError<UsageRefused>()("UsageRefused", {
  detail: Schema.String,
  rule: Schema.Literals(["command", "keep", "missing", "number", "option", "pair", "repeated"]),
}) {
  /**
   * What is wrong with the command line, and where its commands are stated.
   */
  override get message(): string {
    return `The command line is refused (${this.rule}): ${this.detail}. Run one of the commands the header of packages/plan-budget/src/main.ts states, or a composition's first check with the options the header of packages/plan-budget/src/memory-main.ts states, with the options its line names.`;
  }
}

/**
 * Where a run's summary is kept, what it names the run's subject, and the backlog rewritten from
 * every kept summary, if any.
 */
export interface Keep {
  readonly summaries: string;
  readonly composition: string;
  readonly subject: string;
  readonly backlog: Option.Option<string>;
}

/**
 * A command, read.
 */
export type Command =
  | {
      readonly kind: "install";
      readonly config: string;
      readonly env: Readonly<Record<string, string>>;
      readonly extensions: readonly Extension[];
    }
  | { readonly kind: "table"; readonly record: string; readonly out: string }
  | {
      readonly kind: "calibrate";
      readonly records: Arr.NonEmptyReadonlyArray<string>;
      readonly conditions: string;
      readonly out: string;
    }
  | {
      readonly kind: "verdicts";
      readonly records: Arr.NonEmptyReadonlyArray<string>;
      readonly bars: Arr.NonEmptyReadonlyArray<Bar>;
      readonly keep: Option.Option<Keep>;
    };

/**
 * A composition's first check, read: the bar its watchdog holds each action's cold planning to,
 * the ceiling, where it writes each action's record, if anywhere, and where its summary is kept.
 */
export interface MemoryOptions {
  readonly watchMs: number;
  readonly ceilingKb: number;
  readonly out: Option.Option<string>;
  readonly keep: Option.Option<Keep>;
}

/**
 * The options that keep a run's summary, which the first check and `verdicts` take.
 */
const keeping = ["--summaries", "--composition", "--subject", "--backlog"] as const;

/**
 * Each command's options, as its line in #plan-budget/main.ts names them.
 */
const optionsOf = {
  calibrate: ["--record", "--conditions", "--out"],
  install: ["--config", "--env", "--extension"],
  table: ["--record", "--out"],
  verdicts: ["--record", "--bar", ...keeping],
} as const;

/**
 * The first check's options, as its line in #plan-budget/memory-main.ts names them.
 */
const memoryOptions = ["--watch-ms", "--ceiling-kb", "--out", ...keeping] as const;

/**
 * A command the planning budget runs.
 */
type CommandName = keyof typeof optionsOf;

/**
 * Whether a word names a command.
 *
 * @param word - The command line's first word.
 * @returns True for a command's name.
 */
const isCommand = (word: string): word is CommandName => Object.hasOwn(optionsOf, word);

/**
 * A command line's options: each option given and its value, in the order given.
 */
type Given = readonly (readonly [string, string])[];

/**
 * A refusal.
 *
 * @param rule - The rule broken.
 * @param detail - What broke it.
 * @returns The failure.
 */
const refused = (rule: UsageRefused["rule"], detail: string) =>
  Result.fail(new UsageRefused({ detail, rule }));

/**
 * A command line's options, each `--<name> <value>`.
 *
 * @param command - What the line runs, as a refusal names it.
 * @param options - The options its line names.
 * @param words - Its options' words.
 * @returns Each option given and its value, or the refusal of a word its line does not name or of
 *   an option given no value.
 */
const givenOf = (
  command: string,
  options: readonly string[],
  words: readonly string[],
): Result.Result<Given, UsageRefused> => {
  const named: ReadonlySet<string> = new Set(options);

  return Result.all(
    Arr.chunksOf(words, 2).map(([option, value]) =>
      named.has(option)
        ? value === undefined
          ? refused("option", `${option} is given no value`)
          : Result.succeed([option, value] as const)
        : refused("option", `${command} takes no ${option}`),
    ),
  );
};

/**
 * An option's values.
 *
 * @param given - The options given.
 * @param option - The option.
 * @returns Its values, in the order given.
 */
const valuesOf = (given: Given, option: string): readonly string[] =>
  given.filter(([name]) => name === option).map(([, value]) => value);

/**
 * An option given at most once.
 *
 * @param given - The options given.
 * @param option - The option.
 * @returns Its value, or none; refused where it is given twice.
 */
const atMostOnce = (
  given: Given,
  option: string,
): Result.Result<Option.Option<string>, UsageRefused> => {
  const [value, ...more] = valuesOf(given, option);

  return more.length > 0
    ? refused(
        "repeated",
        `${option} is given ${String(more.length + 1)} times, where its line takes it once`,
      )
    : Result.succeed(Option.fromUndefinedOr(value));
};

/**
 * An option given exactly once.
 *
 * @param given - The options given.
 * @param option - The option.
 * @returns Its value; refused where it is missing or given twice.
 */
const once = (given: Given, option: string): Result.Result<string, UsageRefused> =>
  Result.flatMap(atMostOnce(given, option), (value) =>
    Option.match(value, {
      onNone: () => refused("missing", `${option} is required`),
      onSome: (read) => Result.succeed(read),
    }),
  );

/**
 * An option's values, each named once.
 *
 * @param values - Its values, read.
 * @param option - The option.
 * @param keyOf - What names a value, which no two values may share.
 * @returns Its values; refused where two share a name.
 */
const distinct = <A>(
  values: readonly A[],
  option: string,
  keyOf: (value: A) => string,
): Result.Result<readonly A[], UsageRefused> => {
  const seen = new Set<string>();

  for (const value of values) {
    const key = keyOf(value);

    if (seen.has(key)) {
      return refused("repeated", `${option} names ${key} twice`);
    }

    seen.add(key);
  }

  return Result.succeed(values);
};

/**
 * An option given one or more times, each value once.
 *
 * @param values - Its values, read.
 * @param option - The option.
 * @param keyOf - What names a value.
 * @returns Its values; refused where it is missing or two share a name.
 */
const someOf = <A>(
  values: readonly A[],
  option: string,
  keyOf: (value: A) => string,
): Result.Result<Arr.NonEmptyReadonlyArray<A>, UsageRefused> =>
  Result.flatMap(distinct(values, option, keyOf), (read) =>
    Arr.isReadonlyArrayNonEmpty(read)
      ? Result.succeed(read)
      : refused("missing", `${option} is required at least once`),
  );

/**
 * A positive number, as its text spells it.
 *
 * @param option - The option it is the value of.
 * @param text - The text.
 * @returns The number; refused where the text spells none, or one not above zero.
 */
const positiveOf = (option: string, text: string): Result.Result<number, UsageRefused> => {
  const spelt = Number(text);

  return Number.isFinite(spelt) && spelt > 0
    ? Result.succeed(spelt)
    : refused("number", `${option} ${JSON.stringify(text)} is not a positive number`);
};

/**
 * A pair, read at its first separator.
 *
 * @param option - The option it is the value of.
 * @param text - The pair.
 * @param separator - What parts its name from its value.
 * @returns Its name and value; refused where it has no separator or no name.
 */
const pairOf = (
  option: string,
  text: string,
  separator: string,
): Result.Result<readonly [string, string], UsageRefused> => {
  const at = text.indexOf(separator);

  return at > 0
    ? Result.succeed([text.slice(0, at), text.slice(at + separator.length)])
    : refused("pair", `${option} ${JSON.stringify(text)} is no <name>${separator}<value>`);
};

/**
 * Every value of an option, each read by `read`.
 *
 * @param given - The options given.
 * @param option - The option.
 * @param read - Reads one value.
 * @returns The values read; the first refusal where one is refused.
 */
const eachOf = <A>(
  given: Given,
  option: string,
  read: (text: string) => Result.Result<A, UsageRefused>,
): Result.Result<readonly A[], UsageRefused> => Result.all(valuesOf(given, option).map(read));

/**
 * Where a run's summary is kept, if anywhere: `--summaries`, `--composition` and `--subject`
 * together, `--backlog` beside them.
 *
 * @param given - The options given.
 * @returns The keeping, or none; refused where one of them is given without the others.
 */
const keepOf = (given: Given): Result.Result<Option.Option<Keep>, UsageRefused> =>
  Result.gen(function* keepRead() {
    const summaries = yield* atMostOnce(given, "--summaries");
    const composition = yield* atMostOnce(given, "--composition");
    const subject = yield* atMostOnce(given, "--subject");
    const backlog = yield* atMostOnce(given, "--backlog");

    if (Option.isSome(summaries) && Option.isSome(composition) && Option.isSome(subject)) {
      return Option.some({
        backlog,
        composition: composition.value,
        subject: subject.value,
        summaries: summaries.value,
      });
    }

    return [summaries, composition, subject, backlog].some(Option.isSome)
      ? yield* refused(
          "keep",
          "--summaries, --composition and --subject keep a summary together, and --backlog only beside them",
        )
      : Option.none();
  });

/**
 * A command's options, read into the command.
 *
 * @param command - The command.
 * @param given - Its options.
 * @returns The command; refused where an option is.
 */
const readOf = (command: CommandName, given: Given): Result.Result<Command, UsageRefused> => {
  switch (command) {
    case "install": {
      return Result.gen(function* installRead() {
        const env = yield* Result.flatMap(
          eachOf(given, "--env", (text) => pairOf("--env", text, "=")),
          (pairs) => distinct(pairs, "--env", ([name]) => name),
        );
        const extensions = yield* Result.flatMap(
          eachOf(given, "--extension", (text) =>
            Result.flatMap(pairOf("--extension", text, "@"), ([name, schema]) =>
              schema === ""
                ? refused("pair", `--extension ${JSON.stringify(text)} names no schema`)
                : Result.succeed({ name, schema }),
            ),
          ),
          (read) => distinct(read, "--extension", ({ name }) => name),
        );

        return {
          config: yield* once(given, "--config"),
          env: Object.fromEntries(env),
          extensions,
          kind: "install",
        } as const;
      });
    }
    case "table": {
      return Result.gen(function* tableRead() {
        return {
          kind: "table",
          out: yield* once(given, "--out"),
          record: yield* once(given, "--record"),
        } as const;
      });
    }
    case "calibrate": {
      return Result.gen(function* calibrateRead() {
        return {
          conditions: yield* once(given, "--conditions"),
          kind: "calibrate",
          out: yield* once(given, "--out"),
          records: yield* someOf(valuesOf(given, "--record"), "--record", (file) => file),
        } as const;
      });
    }
    case "verdicts": {
      return Result.gen(function* verdictsRead() {
        const bars = yield* eachOf(given, "--bar", (text) =>
          Result.flatMap(pairOf("--bar", text, "="), ([name, ms]) =>
            Result.map(positiveOf("--bar", ms), (barMs): Bar => ({ barMs, name })),
          ),
        );

        return {
          bars: yield* someOf(bars, "--bar", ({ name }) => name),
          keep: yield* keepOf(given),
          kind: "verdicts",
          records: yield* someOf(valuesOf(given, "--record"), "--record", (file) => file),
        } as const;
      });
    }
  }
};

/**
 * The command a command line states.
 *
 * @param argv - The arguments after the script: the command, then its options.
 * @returns The command, or why it is refused.
 */
export const commandOf = (argv: readonly string[]): Result.Result<Command, UsageRefused> => {
  const [command, ...words] = argv;

  return command !== undefined && isCommand(command)
    ? Result.flatMap(givenOf(command, optionsOf[command], words), (given) => readOf(command, given))
    : refused(
        "command",
        `${JSON.stringify(command)} is none of ${Object.keys(optionsOf).join(", ")}`,
      );
};

/**
 * A composition's first check's options, as its entry script's command line states them.
 *
 * @param argv - The arguments after the entry script.
 * @returns The options, or why they are refused.
 */
export const memoryOptionsOf = (
  argv: readonly string[],
): Result.Result<MemoryOptions, UsageRefused> =>
  Result.flatMap(givenOf("the first check", memoryOptions, argv), (given) =>
    Result.gen(function* memoryRead() {
      const watchMs = yield* atMostOnce(given, "--watch-ms");
      const ceiling = yield* atMostOnce(given, "--ceiling-kb");

      return {
        ceilingKb: Option.isSome(ceiling)
          ? yield* positiveOf("--ceiling-kb", ceiling.value)
          : ceilingKb,
        keep: yield* keepOf(given),
        out: yield* atMostOnce(given, "--out"),
        watchMs: Option.isSome(watchMs) ? yield* positiveOf("--watch-ms", watchMs.value) : budgetMs,
      };
    }),
  );
