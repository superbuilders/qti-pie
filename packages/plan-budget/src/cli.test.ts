/**
 * The command lines read once (`#plan-budget/cli.ts`), held to the lines their headers state
 * (`#plan-budget/main.ts` for the bin's commands, `#plan-budget/memory-main.ts` for a composition's
 * first check, here named `memory`): each command takes exactly the options its line names, once
 * unless the line repeats it, no value of a repeated one twice, and every one its line requires; a
 * summary is kept with its three options together or not at all; a `NAME=value`, `<action>=<ms>` or
 * `<name>@<schema>` reads at its first separator, a pair with none is refused, and no name is
 * paired twice; a number reads as the positive number it spells and nothing else does.
 *
 * @module
 */
import { regex } from "arkregex";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import { commandOf, memoryOptionsOf } from "#plan-budget/cli.ts";
import type { Command, MemoryOptions } from "#plan-budget/cli.ts";

/**
 * Every command the bin's header states, `memory` the first check's entry, and every option of any
 * of them.
 */
const binCommands = ["install", "table", "calibrate", "verdicts"] as const;
const commands = [...binCommands, "memory"] as const;
/**
 * The options the header says keep a summary only together.
 */
const keeping: readonly string[] = ["--backlog", "--composition", "--subject", "--summaries"];
const options = [
  "--backlog",
  "--bar",
  "--ceiling-kb",
  "--composition",
  "--conditions",
  "--config",
  "--env",
  "--extension",
  "--out",
  "--record",
  "--subject",
  "--summaries",
  "--watch-ms",
] as const;

/**
 * An option as a command's line names it: whether it stands outside every bracket, so the command
 * requires it, and whether the line repeats it (`…`).
 */
interface Taken {
  readonly required: boolean;
  readonly repeated: boolean;
}

/**
 * A module's header's command lines, each list item's continuation lines joined.
 *
 * @param module - The module.
 * @returns Each item's text after its opening backtick.
 */
const itemsOf = (module: string): readonly string[] => {
  const header = readFileSync(fileURLToPath(import.meta.resolve(module)), "utf8");

  return header
    .slice(0, header.indexOf("*/"))
    .split("\n")
    .map((line) => line.replace(regex("^\\s*\\*\\s?", "u"), ""))
    .join(" ")
    .split("- `")
    .slice(1);
};

/**
 * Each command's line in the header of `#plan-budget/main.ts`, and the first check's entry's line
 * in the header of `#plan-budget/memory-main.ts` as `memory`'s, their continuation lines joined:
 * the oracle, read from the words a reader runs the command by.
 */
const commandLine = regex("^(?<command>[a-z]+) (?<line>[^`]*)`", "u");
const entryLine = regex("^<entry> (?<line>[^`]*)`", "u");
const lines: ReadonlyMap<string, string> = new Map([
  ...itemsOf("#plan-budget/main.ts").flatMap((item) => {
    const found = commandLine.exec(item);

    return found === null ? [] : [[found.groups.command, found.groups.line] as const];
  }),
  ...itemsOf("#plan-budget/memory-main.ts").flatMap((item) => {
    const found = entryLine.exec(item);

    return found === null ? [] : [["memory", found.groups.line] as const];
  }),
]);

/**
 * The options a command's line names.
 *
 * @param line - The command's line.
 * @returns Each option it takes, by its name.
 */
const takenIn = (line: string): ReadonlyMap<string, Taken> => {
  const taken = new Map<string, Taken>();
  let depth = 0;
  let last = "";

  for (const [word] of line.matchAll(regex("\\[|\\]|--[a-z-]+|…", "gu"))) {
    const prior = taken.get(last);

    if (word === "[") {
      depth += 1;
    } else if (word === "]") {
      depth -= 1;
    } else if (word !== "…") {
      last = word;
      taken.set(last, { repeated: false, required: depth === 0 });
    } else if (prior !== undefined) {
      taken.set(last, { ...prior, repeated: true });
    }
  }

  return taken;
};

/**
 * Each command's options, as its line names them.
 */
const takenBy: ReadonlyMap<string, ReadonlyMap<string, Taken>> = new Map(
  [...lines].map(([command, line]) => [command, takenIn(line)]),
);

/**
 * A value each option reads, the `at`th of its kind, so a repeated option's values are distinct.
 *
 * @param option - The option.
 * @param at - Which of its values.
 * @returns The value.
 */
const valueOf = (option: string, at: number): string => {
  switch (option) {
    case "--bar": {
      return `action${String(at)}=100`;
    }
    case "--env": {
      return `NAME${String(at)}=value`;
    }
    case "--extension": {
      return `extension${String(at)}@schema`;
    }
    case "--ceiling-kb":
    case "--watch-ms": {
      return String(50 + at);
    }
    default: {
      return `${option.slice(2)}${String(at)}`;
    }
  }
};

/**
 * A command's line with every option it requires, each once.
 *
 * @param command - The command.
 * @param except - An option left out.
 * @returns The arguments.
 */
const requiredOf = (command: string, except: string): readonly string[] =>
  [...(takenBy.get(command) ?? [])].flatMap(([option, { required }]) =>
    required && option !== except ? [option, valueOf(option, 0)] : [],
  );

/**
 * A command line read: a bin command, or the first check's options.
 */
type Read = Command | ({ readonly kind: "memory" } & MemoryOptions);

/**
 * A command line, read as its command's reader reads it: `memory`'s options by the first check's
 * entry, every other by the bin.
 *
 * @param argv - The command, then its options.
 * @returns What it reads as, or the refusal.
 */
const readLine = (argv: readonly string[]) => {
  const [command, ...words] = argv;

  return command === "memory"
    ? Result.map(memoryOptionsOf(words), (read): Read => ({ ...read, kind: "memory" }))
    : Result.map(commandOf(argv), (read): Read => read);
};

/**
 * The pairs a command read of an option, each a name and its value as given.
 *
 * @param command - The command read.
 * @param option - `--env`, `--extension` or `--bar`.
 * @returns The pairs; none for a command that takes no pairs.
 */
const pairsIn = (command: Read, option: string): readonly (readonly [string, string])[] => {
  switch (command.kind) {
    case "install": {
      return option === "--env"
        ? Object.entries(command.env)
        : command.extensions.map(({ name, schema }) => [name, schema] as const);
    }
    case "verdicts": {
      return command.bars.map(({ barMs, name }) => [name, String(barMs)] as const);
    }
    case "calibrate":
    case "memory":
    case "table": {
      return [];
    }
  }
};

/**
 * The rule a refused command line names, or none for one that is read.
 *
 * @param argv - The arguments.
 * @returns The rule.
 */
const ruleOf = (argv: readonly string[]): Option.Option<string> =>
  Result.match(readLine(argv), {
    onFailure: ({ rule }) => Option.some(rule),
    onSuccess: () => Option.none(),
  });

describe("the command line", () => {
  it("states each command the planning budget runs", () => {
    assertThat([...lines.keys()], setOf<string>(commands));
  });

  it("runs no first check from the bin, whose composition only an entry script imports", () => {
    assert.deepStrictEqual(
      Result.match(commandOf(["memory"]), {
        onFailure: ({ rule }) => Option.some(rule),
        onSuccess: () => Option.none(),
      }),
      Option.some("command"),
    );
    assertThat(
      [...binCommands],
      setOf<string>([...lines.keys()].filter((name) => name !== "memory")),
    );
  });

  it.effect(
    "reads each command's line, and refuses an option it does not name, one given twice that it does not repeat or with a value repeated, one it requires left out, and a keeping option alone",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each command, each option of any command, as given once more, twice more, twice with one value, or left out",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<
              "alone" | "foreign" | "missing" | "optional" | "repeatable" | "repeated" | "same"
            >([
              "alone",
              "foreign",
              "missing",
              "optional",
              "repeatable",
              "repeated",
              "same",
            ] as const),
            generator: (source) => ({
              command: source.draw(element(commands)),
              mode: source.draw(
                element(["once more", "twice more", "same twice", "left out"] as const),
              ),
              option: source.draw(element(options)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the command lines the header of #plan-budget/main.ts states",
            },
            suite: "plan-budget/command-options",
          },
          ({ command, mode, option }, c) =>
            Effect.sync(() => {
              const taken = takenBy.get(command)?.get(option);
              const base = [command, ...requiredOf(command, "")];

              assert.deepStrictEqual(
                ruleOf(base),
                Option.none(),
                `${command} with its required options`,
              );

              if (taken === undefined) {
                c.note("foreign");
                assert.deepStrictEqual(
                  ruleOf([...base, option, valueOf(option, 1)]),
                  Option.some("option"),
                );
              } else if (mode === "left out") {
                c.note(taken.required ? "missing" : "optional");
                assert.deepStrictEqual(
                  ruleOf([command, ...requiredOf(command, option)]),
                  taken.required ? Option.some("missing") : Option.none(),
                );
              } else if (mode === "same twice") {
                c.note("same");
                assert.deepStrictEqual(
                  ruleOf([...base, option, valueOf(option, 1), option, valueOf(option, 1)]),
                  Option.some("repeated"),
                );
              } else if (mode === "twice more" || taken.required) {
                const argv =
                  mode === "twice more"
                    ? [...base, option, valueOf(option, 1), option, valueOf(option, 2)]
                    : [...base, option, valueOf(option, 1)];

                c.note(taken.repeated ? "repeatable" : "repeated");
                assert.deepStrictEqual(
                  ruleOf(argv),
                  taken.repeated ? Option.none() : Option.some("repeated"),
                );
              } else {
                const alone = keeping.includes(option);

                c.note(alone ? "alone" : "optional");
                assert.deepStrictEqual(
                  ruleOf([...base, option, valueOf(option, 1)]),
                  alone ? Option.some("keep") : Option.none(),
                );
              }
            }),
        ),
      ),
  );

  it.effect(
    "keeps a run's summary with --summaries, --composition and --subject together, --backlog only beside them, and refuses any of them alone",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "memory and verdicts, under every subset of the four keeping options",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"kept" | "none" | "refused">([
              "kept",
              "none",
              "refused",
            ] as const),
            generator: (source) => ({
              backlog: source.draw(element([false, true] as const)),
              command: source.draw(element(["memory", "verdicts"] as const)),
              composition: source.draw(element([false, true] as const)),
              subject: source.draw(element([false, true] as const)),
              summaries: source.draw(element([false, true] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the header of #plan-budget/main.ts: the three together keep the summary, --backlog with them; one without the others is refused",
            },
            suite: "plan-budget/command-keep",
          },
          (given, c) =>
            Effect.sync(() => {
              const named = (["backlog", "composition", "subject", "summaries"] as const).filter(
                (option) => given[option],
              );
              const argv = [
                given.command,
                ...requiredOf(given.command, ""),
                ...named.flatMap((option) => [`--${option}`, `${option}0`]),
              ];
              const kept = given.summaries && given.composition && given.subject;

              if (named.length === 0 || kept) {
                c.note(kept ? "kept" : "none");
                assert.deepStrictEqual(
                  Result.map(readLine(argv), (command) =>
                    command.kind === "memory" || command.kind === "verdicts"
                      ? command.keep
                      : Option.none(),
                  ),
                  Result.succeed(
                    kept
                      ? Option.some({
                          backlog: given.backlog ? Option.some("backlog0") : Option.none(),
                          composition: "composition0",
                          subject: "subject0",
                          summaries: "summaries0",
                        })
                      : Option.none(),
                  ),
                );
              } else {
                c.note("refused");
                assert.deepStrictEqual(ruleOf(argv), Option.some("keep"));
              }
            }),
        ),
      ),
  );

  it.effect(
    "reads a pair at its first separator, and refuses one with no separator or an empty name",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "--env, --extension and --bar, each name and value of a few (a value holding the separator only after one), with and without the separator, given once or twice",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"read" | "refused" | "repeated">([
              "read",
              "refused",
              "repeated",
            ] as const),
            generator: (source) => {
              const option = source.draw(element(["--bar", "--env", "--extension"] as const));
              const separated = source.draw(element([false, true] as const));

              return {
                name: source.draw(element(["", "start", "A_B"] as const)),
                option,
                separated,
                twice: source.draw(element([false, true] as const)),
                value: source.draw(
                  element(
                    option === "--bar"
                      ? (["100"] as const)
                      : option === "--env"
                        ? separated
                          ? (["", "x", "a=b"] as const)
                          : (["", "x"] as const)
                        : separated
                          ? (["", "vector_ext", "a@b"] as const)
                          : (["", "vector_ext"] as const),
                  ),
                ),
              };
            },
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the header of #plan-budget/main.ts: `<NAME>=<value>`, `<action>=<ms>`, `<name>@<schema>`",
            },
            suite: "plan-budget/command-pairs",
          },
          ({ name, option, separated, twice, value }, c) =>
            Effect.sync(() => {
              const separator = option === "--extension" ? "@" : "=";
              const command = option === "--bar" ? "verdicts" : "install";
              const pair = separated ? `${name}${separator}${value}` : `${name}${value}`;
              const argv = [
                command,
                ...requiredOf(command, option),
                ...(twice ? [option, pair, option, pair] : [option, pair]),
              ];

              if (!separated || name === "" || (option === "--extension" && value === "")) {
                c.note("refused");
                assert.deepStrictEqual(ruleOf(argv), Option.some("pair"));
              } else if (twice) {
                c.note("repeated");
                assert.deepStrictEqual(ruleOf(argv), Option.some("repeated"));
              } else {
                c.note("read");
                assert.deepStrictEqual(
                  Result.map(readLine(argv), (read) => pairsIn(read, option)),
                  Result.succeed<readonly (readonly [string, string])[]>([[name, value]]),
                );
              }
            }),
        ),
      ),
  );

  it.effect(
    "reads a number as the positive number it spells, and refuses every other text",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "--watch-ms, --ceiling-kb and a bar's milliseconds, each of a few texts",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"read" | "refused">(["read", "refused"] as const),
            generator: (source) => ({
              option: source.draw(element(["--bar", "--ceiling-kb", "--watch-ms"] as const)),
              text: source.draw(
                element([
                  "100",
                  "0.5",
                  "1e2",
                  "0",
                  "-1",
                  "abc",
                  "",
                  "NaN",
                  "Infinity",
                  "100ms",
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the header of #plan-budget/main.ts: `<ms>` and `<kB>`, a positive number",
            },
            suite: "plan-budget/command-numbers",
          },
          ({ option, text }, c) =>
            Effect.sync(() => {
              const command = option === "--bar" ? "verdicts" : "memory";
              const argv = [
                command,
                ...requiredOf(command, option),
                option,
                option === "--bar" ? `start=${text}` : text,
              ];
              const spelt = Number(text);

              if (Number.isFinite(spelt) && spelt > 0) {
                c.note("read");
                assert.deepStrictEqual(
                  Result.map(readLine(argv), (read) =>
                    read.kind === "memory"
                      ? option === "--watch-ms"
                        ? read.watchMs
                        : read.ceilingKb
                      : read.kind === "verdicts"
                        ? read.bars[0].barMs
                        : read.kind,
                  ),
                  Result.succeed(spelt),
                );
              } else {
                c.note("refused");
                assert.deepStrictEqual(ruleOf(argv), Option.some("number"));
              }
            }),
        ),
      ),
  );
});
