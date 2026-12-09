/**
 * What a command prints when it succeeds: the output mode the person chose, the envelope that
 * carries a command's data in `json` and `jsonl`, and the one emitter every command calls.
 */
import { Array as Arr, Config, Console, Context, Effect, Option, Ref, Schema } from "effect";
import { Flag, GlobalFlag } from "effect/cli";
import { RefusalOrigin } from "#pantry/package/refusal-origin.ts";

/**
 * The modes `--output` names, in the order the help lists them.
 */
export const outputModes = ["text", "json", "jsonl"] as const;

/**
 * How a command prints its result: `text` for a person, `json` for one envelope on one line,
 * `jsonl` for a stream of lines that ends with the envelope.
 */
export type OutputMode = (typeof outputModes)[number];

/**
 * The mode a run prints in when neither the line nor `QTI_OUTPUT`, `QTI_JSON` or `QTI_JSONL`
 * names one, as the help of `--output` says.
 */
export const defaultOutputMode: OutputMode = "text";

/**
 * What `--json` and `--jsonl`, and `QTI_JSON` and `QTI_JSONL`, are when nothing sets them: off, as
 * their help says.
 */
const shorthandDefault = false;

/**
 * The `--output` setting. It is absent unless the line or `QTI_OUTPUT` gives it, so
 * {@link resolveOutputMode} can tell a mode that was asked for from the default.
 */
export const outputSetting = GlobalFlag.Setting("output")({
  flag: Flag.Literals("output", outputModes).pipe(
    Flag.withFallbackConfig(Config.schema(Schema.Literals(outputModes), "QTI_OUTPUT")),
    Flag.optional,
    Flag.withDescription(
      `How a command prints its result: text, json (one envelope) or jsonl (one line per entry, then the envelope) [env: QTI_OUTPUT] [default: ${defaultOutputMode}]`,
    ),
  ),
});

/**
 * The `--json` setting, shorthand for `--output json`.
 */
export const jsonSetting = GlobalFlag.Setting("json")({
  flag: Flag.Boolean("json").pipe(
    Flag.withFallbackConfig(Config.Boolean("QTI_JSON")),
    Flag.withDefault(shorthandDefault),
    Flag.withDescription(
      `Shorthand for --output json [env: QTI_JSON] [default: ${String(shorthandDefault)}]`,
    ),
  ),
});

/**
 * The `--jsonl` setting, shorthand for `--output jsonl`.
 */
export const jsonlSetting = GlobalFlag.Setting("jsonl")({
  flag: Flag.Boolean("jsonl").pipe(
    Flag.withFallbackConfig(Config.Boolean("QTI_JSONL")),
    Flag.withDefault(shorthandDefault),
    Flag.withDescription(
      `Shorthand for --output jsonl [env: QTI_JSONL] [default: ${String(shorthandDefault)}]`,
    ),
  ),
});

/**
 * The three output settings, for the root command's `Command.withGlobalFlags`.
 */
export const outputGlobalFlags = [outputSetting, jsonSetting, jsonlSetting] as const;

/**
 * The output mode the run resolved from `--output`, `--json`, `--jsonl` and their `QTI_*`
 * variables, as Effect parsed them, `text` when none is given: what a handler prints in. Every
 * program provides it ({@link resolveOutputMode}, through `asProgram` of `#pantry/cli/run.ts`),
 * resolved once, before its handler runs.
 */
export class OutputModeOfRun extends Context.Service<OutputModeOfRun, OutputMode>()(
  "pantry/cli/OutputModeOfRun",
) {}

/**
 * The mode a failure of the run prints in. The runner makes it with the mode the raw arguments
 * name ({@link modeOfArguments}), the only mode there is before Effect has parsed the line, and
 * {@link resolveOutputMode} sets it to the mode Effect resolved, so every failure after the
 * resolution prints in the mode the run's output is in, however the flags were spelled.
 */
export class FailureMode extends Context.Service<FailureMode, Ref.Ref<OutputMode>>()(
  "pantry/cli/FailureMode",
) {}

/**
 * `--output`, `--json` and `--jsonl`, or their `QTI_*` variables, that name different modes.
 */
export class ConflictingOutputModes extends Schema.TaggedError<ConflictingOutputModes>()(
  "ConflictingOutputModes",
  {
    modes: Schema.Array(Schema.Literals(outputModes)),
  },
) {
  /**
   * The modes they name, each once, and what to do about it.
   */
  override get message(): string {
    return `--output, --json and --jsonl name different modes (${[...new Set(this.modes)].join(", ")}). Give one of them.`;
  }
}

/**
 * Resolve the output mode from `--output`, `--json`, `--jsonl` and their `QTI_*` variables, as
 * Effect parsed them, `text` when none is given, and make it the mode the run's failures print in
 * ({@link FailureMode}).
 *
 * Two flags that name different modes fail with {@link ConflictingOutputModes}, so a handler fails
 * before it does any work, and the failure prints in the mode the raw arguments name.
 */
export const resolveOutputMode = Effect.gen(function* resolveOutputMode() {
  const named: readonly OutputMode[] = [
    ...Option.toArray(yield* outputSetting),
    ...((yield* jsonSetting) ? (["json"] as const) : []),
    ...((yield* jsonlSetting) ? (["jsonl"] as const) : []),
  ];
  const [first = defaultOutputMode, ...rest] = named;

  if (rest.some((mode) => mode !== first)) {
    return yield* new ConflictingOutputModes({ modes: named });
  }

  yield* Ref.set(yield* FailureMode, first);

  return first;
}).pipe(Effect.withSpan("cli.resolveOutputMode"));

/**
 * The mode of several that were named: the first that is not `text`, else `text`, else none.
 */
const pickMode = (named: readonly OutputMode[]): Option.Option<OutputMode> =>
  Arr.findFirst(named, (mode) => mode !== "text").pipe(Option.orElse(() => Arr.head(named)));

/**
 * The value `--output` gives in `arg`: the next word for `--output`, the rest for `--output=…`,
 * none for any other argument or an `--output` that ends the line.
 */
const outputValue = (arg: string, next: Option.Option<string>): Option.Option<string> => {
  const prefix = "--output=";

  if (arg === "--output") {
    return next;
  }

  return arg.startsWith(prefix) ? Option.some(arg.slice(prefix.length)) : Option.none();
};

/**
 * The mode the arguments before the first `--` name, read as a person typed them and before
 * anything parses them: `--output <mode>`, `--output=<mode>`, `--json` and `--jsonl`. When they
 * name more than one mode, the first machine-readable one wins, so a program that asked for JSON
 * still gets JSON for the error that says its flags disagree.
 *
 * It is the mode of the failures Effect raises before it has parsed the line, a usage error among
 * them, and of nothing else: once Effect has, {@link resolveOutputMode} sets the mode of the
 * run's failures to the one it resolved.
 *
 * @param args - The command line after the program name.
 * @returns The mode, or none when the arguments name none.
 */
export const modeOfArguments = (args: readonly string[]): Option.Option<OutputMode> => {
  const end = args.indexOf("--");
  const before = end === -1 ? args : args.slice(0, end);
  const named = before.flatMap((arg, index): readonly OutputMode[] => {
    if (arg === "--json" || arg === "--jsonl") {
      return [arg === "--json" ? "json" : "jsonl"];
    }

    const value = outputValue(arg, Arr.get(before, index + 1));

    return outputModes.filter((mode) => Option.contains(value, mode));
  });

  return pickMode(named);
};

/**
 * The mode `QTI_OUTPUT`, `QTI_JSON` and `QTI_JSONL` name, none when none is set. Each is read on
 * its own: a malformed one names no mode here and leaves the others' (the settings report it when a
 * handler reads them), so `QTI_OUTPUT=bogus QTI_JSON=true` still fails in JSON.
 */
export const modeOfEnvironment = Effect.gen(function* resolveEnvironmentMode() {
  const wellFormed = <A>(config: Config.Config<A>, fallback: A) =>
    config.pipe(Effect.catchTag("ConfigError", () => Effect.succeed(fallback)));
  const output = yield* wellFormed(
    Config.schema(Schema.Literals(outputModes), "QTI_OUTPUT").pipe(Config.option),
    Option.none(),
  );
  const json = yield* wellFormed(
    Config.Boolean("QTI_JSON").pipe(Config.withDefault(shorthandDefault)),
    false,
  );
  const jsonl = yield* wellFormed(
    Config.Boolean("QTI_JSONL").pipe(Config.withDefault(shorthandDefault)),
    false,
  );

  return pickMode([
    ...Option.toArray(output),
    ...(json ? (["json"] as const) : []),
    ...(jsonl ? (["jsonl"] as const) : []),
  ]);
});

/**
 * Every kind a failure of this program has, the `kind` its error object prints; the exit code of
 * each is `kindExitCode`'s in `#pantry/cli/errors.ts`.
 */
export const Kind = Schema.Literals([
  "cli-bad-argument",
  "cli-path-missing",
  "cli-usage",
  "config",
  "database",
  "import-refused",
  "internal",
  "io",
  "not-found",
  "roundtrip-differs",
  "target-not-empty",
]);

/**
 * A kind a failure has, one {@link Kind} lists.
 */
export type Kind = typeof Kind.Type;

/**
 * What a failure prints under `json` and `jsonl`: one line on standard error, in the shape of the
 * success envelope's `schema_version`, `command` and `ok`, with `error` true and the failure's
 * kind, message, next step and exit code.
 *
 * - `refusal` is present only when an import was refused: its `rules`, the rules it was refused
 *   under, each once, most specific first, none where the database named only laws the law table
 *   does not hold; and its `origin` as the refusal holds it (`RefusalOrigin` of
 *   `#pantry/package/refusal-origin.ts`): the reader's, naming the entry it refused, or the
 *   database's, with how grizzle decided the laws its refusal names (`RefusedKind`: `every`, each
 *   law is broken; `first`, the laws of the CHECK PostgreSQL tried first, and the row may break
 *   others too; `some`, at least one law is broken, and nothing says which; `above every`, `above
 *   none` and `above unjudged`, the database named first a law of a level above the importer's
 *   login, and then, each own law the first stated row breaks, that every row written holds them,
 *   or nothing of them), the laws (`RefusedLaw`), where each is stated, and whether the message
 *   names the row that broke them (`WitnessKind`: `key`, grizzle's key witness; `drawn`, the same
 *   with the fields the database draws named by what draws them) or the database named none
 *   (`unreported`, for a constraint PostgreSQL checks by itself or a law no row the ChangeSet
 *   states breaks as grizzle judges it; `unreproduced`, for a deferred foreign key whose row a
 *   concurrent commit changed before grizzle read it). One field holds the refusal whole, so no
 *   object carries a witness without its laws or a decision without its rules.
 * - `failure` is present only for an `internal` failure qti can name, an import's two builders that
 *   disagree on a row (`OverlayConflict`): the failure's tag.
 */
export const ErrorObject = Schema.Struct({
  command: Schema.String,
  error: Schema.Literal(true),
  exit_code: Schema.Int,
  failure: Schema.optionalKey(Schema.String),
  help: Schema.String,
  kind: Kind,
  message: Schema.String,
  ok: Schema.Literal(false),
  refusal: Schema.optionalKey(
    Schema.Struct({ origin: RefusalOrigin, rules: Schema.Array(Schema.String) }),
  ),
  schema_version: Schema.Literal(1),
});

/**
 * What each command's envelope says in `ok`: `true` for an import and an export, which print a
 * success only when they succeeded, and either for a round trip, whose report is printed whether or
 * not its export matches (`false` where an entry differs).
 */
const okOfCommand = {
  export: Schema.Literal(true),
  import: Schema.Literal(true),
  roundtrip: Schema.Boolean,
} as const;

/**
 * A command that prints a success envelope.
 */
export type EnvelopedCommand = keyof typeof okOfCommand;

/**
 * The envelope every command wraps its data in when it prints `json` or `jsonl`.
 *
 * @param command - The command's name, which the envelope's `command` field must equal.
 * @param data - The schema of the data the command returns.
 * @returns The schema of `{ schema_version: 1, command, ok, data }`, `ok` as
 *   {@link okOfCommand} gives the command's.
 */
export const successEnvelope = <
  const Name extends EnvelopedCommand,
  Data extends Schema.Constraint,
>(
  command: Name,
  data: Data,
) =>
  Schema.Struct({
    command: Schema.Literal(command),
    data,
    ok: okOfCommand[command],
    schema_version: Schema.Literal(1),
  });

/**
 * Print `value`, encoded through `schema`, as one line of JSON.
 *
 * The type checker holds `value` to the schema's type; a value the schema's checks still refuse,
 * such as a fractional `exit_code`, is a defect in qti and dies.
 *
 * @param schema - The line's schema.
 * @param value - The line, of the schema's type.
 * @returns Prints the line.
 */
const printLine = <S extends Schema.Constraint & { readonly EncodingServices: never }>(
  schema: S,
  value: S["Type"],
) =>
  Schema.encodeEffect(Schema.fromJsonString(schema))(value).pipe(
    Effect.orDie,
    Effect.flatMap((line) => Console.log(line)),
  );

/**
 * What a command prints when it succeeds.
 *
 * `stream` is for a command whose data holds a list: in `jsonl` each of its `lines` is printed
 * first, then the envelope with `summary` as its data in place of the whole.
 *
 * Its type parameters are the values' types, each schema a `Schema.Codec` of one, never the
 * schemas' own types. `Schema.Struct` reads a field's optionality off its schema's type by a
 * conditional type, which over a type parameter stays unresolved, so an envelope built around a
 * schema parameter has no type to check its value against. A `Schema.Codec`'s optionality does not
 * depend on its type parameter, so {@link successEnvelope} of one resolves to the type `printLine`
 * checks the envelope by. `data`, `lines` and `summary` are `NoInfer`, so each value's type is read
 * from its schema alone.
 */
export interface Emission<Name extends EnvelopedCommand, Data, Line, Summary> {
  /**
   * The command's name.
   */
  readonly command: Name;
  /**
   * What the command returns, for `json` and for `jsonl` without a `stream`.
   */
  readonly data: NoInfer<Data>;
  /**
   * The schema of `data`.
   */
  readonly dataSchema: Schema.Codec<Data, unknown, unknown>;
  /**
   * False only when the command succeeded in running but its result is a failure to match, as a
   * round trip whose report holds a differing entry: the command's `ok` ({@link okOfCommand}).
   */
  readonly ok: (typeof okOfCommand)[Name]["Type"];
  /**
   * The lines `jsonl` prints before its summary, and the summary.
   */
  readonly stream?: {
    readonly lines: readonly NoInfer<Line>[];
    readonly lineSchema: Schema.Codec<Line, unknown, unknown>;
    readonly summary: NoInfer<Summary>;
    readonly summarySchema: Schema.Codec<Summary, unknown, unknown>;
  };
  /**
   * What `text` mode prints, exactly as the command printed it before `--output` existed, or
   * nothing when it prints nothing.
   */
  readonly text?: string;
}

/**
 * Print one command's success envelope. The command is any that prints one, so its `ok` is a
 * boolean here: {@link Emission} held it to the command's own (`true` for an import or an export)
 * where the command gave it.
 *
 * @param command - The command's name.
 * @param dataSchema - The schema of its data.
 * @param data - Its data.
 * @param ok - Its `ok`.
 * @returns Prints the envelope.
 */
const printEnvelope = <D>(
  command: EnvelopedCommand,
  dataSchema: Schema.Codec<D, unknown, unknown>,
  data: D,
  ok: boolean,
) => printLine(successEnvelope(command, dataSchema), { command, data, ok, schema_version: 1 });

/**
 * Print a command's result in `mode`: the text as the command always printed it, one envelope line
 * under `json`, or under `jsonl` the stream's lines and then the envelope.
 *
 * @param mode - The output mode the run resolved.
 * @param emission - The command's name, its data and the text it prints.
 */
export const emitSuccess = Effect.fn("cli.emitSuccess")(function* emitSuccess<
  Name extends EnvelopedCommand,
  Data,
  Line,
  Summary,
>(mode: OutputMode, emission: Emission<Name, Data, Line, Summary>) {
  const { command, data, dataSchema, ok, stream, text } = emission;

  if (mode === "text") {
    if (text !== undefined) {
      yield* Console.log(text);
    }

    return;
  }

  if (mode === "jsonl" && stream !== undefined) {
    for (const line of stream.lines) {
      yield* printLine(stream.lineSchema, line);
    }

    yield* printEnvelope(command, stream.summarySchema, stream.summary, ok);

    return;
  }

  yield* printEnvelope(command, dataSchema, data, ok);
});
