import path from "node:path";
import { memoryMediaStore } from "#pantry/package/media.ts";
import type * as g from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import {
  Array as Arr,
  Cause,
  Duration,
  Effect,
  Exit,
  FileSystem,
  Formatter,
  Match,
  Option,
  Schema,
} from "effect";
import { Command } from "effect/cli";
import { inject } from "vitest";
import { TargetNotEmpty } from "#pantry/cli/args.ts";
import { RoundtripDiffers } from "#pantry/cli/errors.ts";
import {
  ErrorObject,
  emitSuccess,
  OutputModeOfRun,
  outputModes,
  successEnvelope,
} from "#pantry/cli/output.ts";
import type { OutputMode } from "#pantry/cli/output.ts";
import { RoundtripData } from "#pantry/cli/roundtrip.ts";
import { asProgram, exitCodeOf } from "#pantry/cli/run.ts";
import { readPackage } from "#pantry/import/admit.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import { PackageLocation } from "#pantry/package/read.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import { refusalOf } from "#pantry/import/refusal.ts";
import type { RefusalLaw, RefusalOf } from "#pantry/import/refusal.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { readerOriginOf, RefusedKind, WitnessKind } from "#pantry/package/refusal-origin.ts";
import { lawTable } from "#pantry/vocab/laws.ts";
import { qti } from "#pantry/cli.ts";
import { qtiImport } from "#pantry/qti-import.ts";
import { qtiRoundtrip } from "#pantry/qti-roundtrip.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { captureCli, matchesCommitted, packageCopy } from "#pantry/test/cli.ts";
import { fileScratchDirectory, makeScratch, scratchEnv } from "#pantry/test/scratch.ts";

const fixtures = inject("fixtures");

/**
 * The scratch folders of this file, under `work/cli-present-*`, the run's own.
 */
const scratch = fileScratchDirectory("cli-present-");

/**
 * A defect an importer might die with: a tagged error no command names, which a failure prints as
 * an unexpected one.
 */
class ImporterDefect extends Schema.TaggedError<ImporterDefect>()("ImporterDefect", {
  packages: Schema.Array(Schema.String),
}) {
  /**
   * The packages it names, in one sentence.
   */
  override get message(): string {
    return `The importer met ${this.packages.join(", ")} in a state it holds impossible.`;
  }
}

/**
 * One line of standard error, decoded as the error object a reader parses.
 */
const errorLine = Schema.decodeUnknownSync(Schema.fromJsonString(ErrorObject));

/**
 * One line of standard output, decoded as the envelope a round trip prints.
 */
const roundtripLine = Schema.decodeUnknownSync(
  Schema.fromJsonString(successEnvelope("roundtrip", RoundtripData)),
);

/**
 * A command named `roundtrip` that reports one differing entry, as the real one does: its envelope
 * on standard output with `ok` false, then the failure.
 */
const differing = asProgram(
  Command.make(
    "roundtrip",
    {},
    Effect.fn("test.present.differing")(function* differingHandler() {
      const mode = yield* OutputModeOfRun;

      yield* emitSuccess(mode, {
        command: "roundtrip",
        data: {
          differing: 1,
          entries: [
            { outcome: { difference: { _tag: "missing" }, kind: "differs" }, path: "item.xml" },
          ],
          export_dir: "work/export/x",
          package: "p",
        },
        dataSchema: RoundtripData,
        ok: false,
      });
      yield* new RoundtripDiffers({ differing: 1, exportDir: "work/export/x" });
    }),
  ),
  "roundtrip",
);

layer(NodeServices.layer, { excludeTestServices: true })("the text error shape", (it) => {
  it.effect("an unknown command prints its usage and the valid commands, not the whole help", () =>
    Effect.gen(function* unknownCommand() {
      const { stderr, stdout } = yield* captureCli(qti, ["frobnicate"], Option.none());

      assert.isTrue(stderr.startsWith("error[cli-usage]:"));
      assert.include(stderr, "= help:");
      assert.deepStrictEqual(
        qti.command.subcommands
          .flatMap(({ commands }) => commands.map(({ name }) => name))
          .filter((name) => !stderr.includes(name)),
        [],
        "the commands qti declares that its usage leaves out",
      );
      assert.notInclude(stderr, "GLOBAL FLAGS");
      assert.strictEqual(stdout, "");
    }),
  );
});

layer(NodeServices.layer, { excludeTestServices: true })("the JSON error shape", (it) => {
  it.effect("an unknown command under --json is one error object on stderr", () =>
    Effect.gen(function* unknownJson() {
      const { stderr, stdout } = yield* captureCli(qti, ["--json", "frobnicate"], Option.none());

      assert.strictEqual(stdout, "");
      assert.strictEqual(stderr.split("\n").length, 1);

      const error = errorLine(stderr);

      assert.strictEqual(error.kind, "cli-usage");
      assert.strictEqual(error.exit_code, 2);
      assert.isFalse(error.ok);
      assert.isTrue(error.error);
    }),
  );

  it.effect("a missing path under --json is cli-path-missing", () =>
    Effect.gen(function* missingJson() {
      const { stderr, stdout } = yield* captureCli(
        qtiImport,
        ["--json", "/nonexistent"],
        Option.none(),
      );

      assert.strictEqual(stdout, "");

      const error = errorLine(stderr);

      assert.strictEqual(error.kind, "cli-path-missing");
      assert.strictEqual(error.exit_code, 2);
      assert.strictEqual(error.command, "import");
    }),
  );

  it.effect("a missing local set-up under --json is config, exit 78", () =>
    Effect.gen(function* configJson() {
      const env = scratchEnv(scratch);

      yield* makeScratch(env);

      const { stderr } = yield* captureCli(
        qtiImport,
        ["--json", fixtures.simple],
        Option.some(env),
      );
      const error = errorLine(stderr);

      assert.strictEqual(error.kind, "config");
      assert.strictEqual(error.exit_code, 78);
    }),
  );

  /**
   * This holds roundtrip to calling the guard, requireReplaceable, before the import, whose
   * settings here reach no database; its export goes to work/export/<name>, the package's name's
   * hex.
   */
  const earlierExport = Effect.gen(function* earlierExport() {
    const fs = yield* FileSystem.FileSystem;
    const env = scratchEnv(scratch);
    const label = "present-replace-simple";
    const copy = yield* packageCopy(fixtures.simple, label);
    const folder = path.resolve(
      "work",
      "export",
      nameHexOf(
        packageNameOf(
          yield* readPackage(PackageLocation.Directory({ path: copy })).pipe(
            Effect.provide(memoryMediaStore),
          ),
        ),
      ),
    );
    const file = path.join(folder, "earlier.txt");

    yield* fs.remove(folder, { force: true, recursive: true });
    yield* fs.makeDirectory(folder, { recursive: true });
    yield* makeScratch(env);
    yield* fs.writeFileString(file, "kept");

    const { exit, stderr } = yield* captureCli(qtiRoundtrip, ["--json", copy], Option.some(env));

    assert.strictEqual(errorLine(stderr).kind, "target-not-empty");
    assert.strictEqual(exitCodeOf(exit), 1);
    assert.isTrue(
      Exit.isFailure(exit) && Cause.squash(exit.cause) instanceof TargetNotEmpty,
      stderr,
    );
    assert.strictEqual(yield* fs.readFileString(file), "kept");
  });

  it.effect(
    "a roundtrip onto an earlier export without --yes is target-not-empty, exit 1, before any import, and the export stays",
    () => earlierExport,
  );

  it.effect("a differing roundtrip prints its envelope on stdout and the error on stderr", () =>
    Effect.gen(function* differsJson() {
      const { exit, stderr, stdout } = yield* captureCli(differing, ["--json"], Option.none());
      const envelope = roundtripLine(stdout);

      assert.strictEqual(stdout.split("\n").length, 1);
      assert.isFalse(envelope.ok);
      if ("dry_run" in envelope.data) {
        assert.fail("a real roundtrip printed the dry-run arm");
      }

      assert.strictEqual(envelope.data.differing, 1);
      assert.strictEqual(stderr.split("\n").length, 1);
      assert.strictEqual(errorLine(stderr).kind, "roundtrip-differs");
      assert.strictEqual(errorLine(stderr).exit_code, 1);
      assert.strictEqual(exit._tag, "Failure", "a roundtrip whose export differs fails");
      assert.strictEqual(exitCodeOf(exit), 1);
    }),
  );
});

/**
 * The words Effect reads a boolean flag's value from, as true and as false, as its
 * `Primitive.Boolean` documents them.
 */
const trueWords = ["true", "1", "y", "yes", "on"] as const;
const falseWords = ["false", "0", "n", "no", "off"] as const;

/**
 * The shorthands of `--output`.
 */
const shorthands = ["json", "jsonl"] as const;

/**
 * A way to name the output mode on the line, in the grammar Effect parses a flag in: a shorthand
 * alone (`--json`), negated (`--no-json`), or with a boolean word inline (`--json=yes`) or as the
 * next word (`--json yes`); or `--output` with its mode inline or as the next word.
 */
type Spelling =
  | { readonly _tag: "Bare"; readonly flag: (typeof shorthands)[number] }
  | { readonly _tag: "Negated"; readonly flag: (typeof shorthands)[number] }
  | { readonly _tag: "Output"; readonly inline: boolean; readonly mode: OutputMode }
  | {
      readonly _tag: "Valued";
      readonly flag: (typeof shorthands)[number];
      readonly inline: boolean;
      readonly word: (typeof trueWords)[number] | (typeof falseWords)[number];
    };

/**
 * Draw a spelling of the output mode: every form Effect's grammar gives `--output` and each of its
 * shorthands, each shorthand with every boolean word Effect reads.
 */
const spellingCase: Gen<Spelling> = (source) => {
  const form = source.draw(element(["Bare", "Negated", "Output", "Valued"] as const));

  if (form === "Output") {
    return { _tag: form, inline: source.draw(boolean), mode: source.draw(element(outputModes)) };
  }

  const flag = source.draw(element(shorthands));

  return form === "Valued"
    ? {
        _tag: form,
        flag,
        inline: source.draw(boolean),
        word: source.draw(element([...trueWords, ...falseWords])),
      }
    : { _tag: form, flag };
};

/**
 * How many spellings {@link spellingCase} draws: `--output` with each mode in two forms, each
 * shorthand alone and negated, and each shorthand with each boolean word in two forms.
 */
const SPELLING_CASES =
  2 * outputModes.length +
  2 * shorthands.length +
  2 * shorthands.length * (trueWords.length + falseWords.length);

/**
 * The words a spelling puts on the line.
 */
const wordsOf = (spelling: Spelling): readonly string[] =>
  Match.valueTags(spelling, {
    Bare: ({ flag }) => [`--${flag}`],
    Negated: ({ flag }) => [`--no-${flag}`],
    Output: ({ inline, mode }) => (inline ? [`--output=${mode}`] : ["--output", mode]),
    Valued: ({ flag, inline, word }) => (inline ? [`--${flag}=${word}`] : [`--${flag}`, word]),
  });

/**
 * The mode a spelling names, by Effect's grammar: a shorthand alone names its mode and negated
 * names none, `text`; a shorthand with a boolean word names its mode when the word is true and
 * none when it is false; `--output` names its mode.
 */
const modeNamed = (spelling: Spelling): OutputMode =>
  Match.valueTags(spelling, {
    Bare: ({ flag }): OutputMode => flag,
    Negated: (): OutputMode => "text",
    Output: ({ mode }) => mode,
    Valued: ({ flag, word }): OutputMode =>
      trueWords.some((truth) => truth === word) ? flag : "text",
  });

layer(NodeServices.layer, { excludeTestServices: true })("the mode a failure prints in", (it) => {
  it.effect(
    `is the mode Effect read from the line, however the line spells it: ${String(SPELLING_CASES)} spellings`,
    (ctx) =>
      Effect.andThen(
        boxHolds(spellingCase, SPELLING_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "--output with each mode, and --json and --jsonl alone, negated, and with each boolean word Effect reads, inline and as the next word",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: spellingCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "Effect's flag grammar as its Param and Primitive.Boolean document it: a boolean flag alone is true and its --no- form false, a boolean word inline or as the next word is that word's value, and --output names its mode; a run that prints its success in a mode prints its failure in the same mode, and so does a run whose --quiet and --verbose disagree",
              },
              suite: "pantry/cli/present-failure-mode",
            },
            (spelling) =>
              Effect.gen(function* failureMode() {
                const words = wordsOf(spelling);
                const label = words.join(" ");
                const differs = yield* captureCli(differing, words, Option.none());
                const verbosity = yield* captureCli(
                  differing,
                  [...words, "--quiet", "--verbose"],
                  Option.none(),
                );

                assert.strictEqual(exitCodeOf(differs.exit), 1, label);
                assert.strictEqual(exitCodeOf(verbosity.exit), 2, label);
                assert.strictEqual(verbosity.stdout, "", label);

                if (modeNamed(spelling) === "text") {
                  assert.strictEqual(differs.stdout, "", label);
                  assert.isTrue(
                    differs.stderr.startsWith("error[roundtrip-differs]:"),
                    `${label}: ${differs.stderr}`,
                  );
                  assert.isTrue(
                    verbosity.stderr.startsWith("error[cli-usage]:"),
                    `${label}: ${verbosity.stderr}`,
                  );

                  return;
                }

                assert.isFalse(roundtripLine(differs.stdout).ok, label);
                assert.strictEqual(errorLine(differs.stderr).kind, "roundtrip-differs", label);
                assert.strictEqual(errorLine(verbosity.stderr).kind, "cli-usage", label);
              }),
          ),
        ),
      ),
  );
});

/**
 * Whether a printed line, parsed as JSON, matches the committed schema of the error object,
 * `schema/error.json`.
 */
const matchesCommittedError = matchesCommitted("error");

/**
 * A law the table does not hold: a check of no law, which `Qti` does not state.
 */
const unownedLaw = {
  entry: { kind: "derived", name: "not_a_law", source: "a check Qti does not state" },
  kind: "check",
  name: "not_a_law",
  relation: "Node",
} as const satisfies g.Law;

/**
 * A check as a refusal of it carries it, as the login's own law or as a level above states it. A
 * check needs no LawId: the importer names it by the entry it carries.
 *
 * @param law - The check, or a level above's law of it.
 * @returns The refused law.
 */
const refusedLawOf = (law: g.Law): RefusalLaw => ({ id: "", law });

/**
 * A command named `name` that fails with what `failure` makes when it runs, or dies with it when
 * `dies`, under the output flags.
 */
const ending = <F>(name: string, failure: () => F, dies: boolean) =>
  asProgram(
    Command.make(
      name,
      {},
      Effect.fn("test.present.ending")(function* endingHandler() {
        const value = yield* Effect.sync(failure);

        return yield* dies ? Effect.die(value) : Effect.fail(value);
      }),
    ),
    name,
  );

/**
 * A witness of each kind a database refusal names its row by: grizzle's key witness, none, and
 * none for a row a concurrent commit changed. A kind `WitnessKind` adds fails to compile here.
 */
const witnessesByKind = {
  drawn: {
    drawn: { start: "place" },
    kind: "drawn",
    relation: "Node",
    values: { package: "p", path: "items/q1.xml" },
  },
  key: { kind: "key", relation: "Attribute", values: { local: "href", node: "n-1" } },
  unreported: { kind: "unreported" },
  unreproduced: { kind: "unreproduced" },
} as const satisfies {
  readonly [Kind in typeof WitnessKind.Type]: g.Witness & { readonly kind: Kind };
};

/**
 * Where each origin's help sends the person: the reader's to the message, a named row's to that
 * row, an unreported or unreproduced witness's to the law's source.
 */
const helpByOrigin = {
  Reader: "Fix the package as the message says, then import it again.",
  drawn: "by its key's written fields",
  key: "at the row the message names",
  unreported: "The database names no row for this law, so find what the law describes",
  unreproduced: "another write committed beside this one changed the row it refused",
} as const satisfies Readonly<Record<"Reader" | typeof WitnessKind.Type, string>>;

/**
 * AL1 admission's row of the law table, the law a database refusal of the origin box names.
 */
const al1 = lawTable["AL1 admission"];

/**
 * AL1 admission's one check, as `Qti` states it over `Attribute`.
 */
const al1Law = {
  entry: { kind: "declared", name: "AL1 admission", source: al1.source },
  kind: "check",
  name: "AL1_admission",
  relation: "Attribute",
} as const;

/**
 * What a refusal prints of AL1's check: the table's name and rule, and the law's text.
 */
const lawFact = {
  _tag: "Named",
  name: "AL1 admission",
  rule: al1.rule,
  text: Formatter.format(al1Law),
} as const;

/**
 * What a refusal prints of the check of no law: its text alone.
 */
const unownedFact = { _tag: "Unnamed", text: Formatter.format(unownedLaw) } as const;

/**
 * AL1's check as a level above, `QtiMedia`, states it, by the name of the law it wraps.
 */
const aboveLaw = { kind: "above", law: al1Law, level: "QtiMedia" } as const;

/**
 * What a refusal prints of {@link aboveLaw}.
 */
const aboveFact = { ...lawFact, text: Formatter.format(aboveLaw) } as const;

/**
 * Each decision a database refusal makes, with the refusal that makes it and the facts it prints:
 * a `some` outcome names two laws, AL1's check and a check of no law, which `Qti` does not state
 * and which has its text alone, as grizzle's `Refused` requires; an `above` outcome names AL1's
 * check first as a level above states it, and `above every` the login's own AL1 check after it,
 * with the row that breaks it as its own witness, which grizzle's `Refused` carries and the
 * presenter does not print.
 */
const refusalsByDecision = {
  "above every": {
    facts: [aboveFact, lawFact],
    refused: {
      above: [refusedLawOf(aboveLaw)],
      kind: "above",
      laws: [refusedLawOf(al1Law)],
      own: "every",
      witness: witnessesByKind.key,
    },
  },
  "above none": {
    facts: [aboveFact],
    refused: { above: [refusedLawOf(aboveLaw)], kind: "above", own: "none" },
  },
  "above unjudged": {
    facts: [aboveFact],
    refused: { above: [refusedLawOf(aboveLaw)], kind: "above", own: "unjudged" },
  },
  every: { facts: [lawFact], refused: { kind: "every", laws: [refusedLawOf(al1Law)] } },
  first: { facts: [lawFact], refused: { kind: "first", laws: [refusedLawOf(al1Law)] } },
  some: {
    facts: [lawFact, unownedFact],
    refused: { kind: "some", laws: [refusedLawOf(al1Law), refusedLawOf(unownedLaw)] },
  },
} as const satisfies {
  readonly [Decision in typeof RefusedKind.Type]: {
    readonly facts: readonly unknown[];
    readonly refused: RefusalOf;
  };
};

/**
 * The reader's refusal of the origin box: one rule, and no decision, law, source or witness.
 */
const readerRefusal = new ImportRefused({
  detail: "The zip entry a.xml was refused",
  origin: readerOriginOf("a.xml"),
  rules: ["zip-format"],
});

/**
 * A case of the origin box: the reader's origin, none, or the database's under a decision and a
 * kind of witness.
 */
type OriginCase = Option.Option<{
  readonly kind: typeof RefusedKind.Type;
  readonly witness: typeof WitnessKind.Type;
}>;

/**
 * The decisions a database refusal makes, every one `RefusedKind` declares.
 */
const refusedKinds = Arr.isReadonlyArrayNonEmpty(RefusedKind.literals)
  ? RefusedKind.literals
  : assert.fail("RefusedKind declares no decision");

/**
 * The kinds of witness a database refusal names its row by, every one `WitnessKind` declares.
 */
const witnessKinds = Arr.isReadonlyArrayNonEmpty(WitnessKind.literals)
  ? WitnessKind.literals
  : assert.fail("WitnessKind declares no kind");

/**
 * Draw a case of the origin box: the reader's origin, or the database's under each kind of
 * `RefusedKind` and of `WitnessKind`, the two rosters the refusal's origin declares.
 */
const originCase: Gen<OriginCase> = (source) =>
  source.draw(boolean)
    ? Option.some({
        kind: source.draw(element(refusedKinds)),
        witness: source.draw(element(witnessKinds)),
      })
    : Option.none();

/**
 * How many origins {@link originCase} draws: the reader's, and every decision under every kind of
 * witness.
 */
const ORIGIN_CASES = 1 + RefusedKind.literals.length * WitnessKind.literals.length;

/**
 * What a refusal of an origin must print: the decision its text names, the decision, laws, sources
 * and witness its JSON holds, the help it gives, the sources its text prints, and the refusal.
 *
 * @param origin - The case.
 * @returns What it must print, and the refusal it prints it from.
 */
const printedOf = (origin: OriginCase) =>
  Option.match(origin, {
    onNone: () => ({
      decided: [],
      expected: { _tag: "Reader", entry: "a.xml" } as const,
      help: helpByOrigin.Reader,
      printed: [],
      refusal: readerRefusal,
    }),
    onSome: ({ kind, witness }) => ({
      decided: [kind],
      expected: {
        _tag: "Database" as const,
        kind,
        laws: refusalsByDecision[kind].facts,
        sources: [al1.source],
        witness,
      },
      help: helpByOrigin[witness],
      printed: [al1.source],
      refusal: refusalOf(refusalsByDecision[kind].refused, witnessesByKind[witness]),
    }),
  });

layer(NodeServices.layer, { excludeTestServices: true })("every origin of a refusal", (it) => {
  it.effect(
    `prints the decision, the laws, their sources and the witness exactly when the database refused, and its origin's help: ${String(ORIGIN_CASES)} origins`,
    (ctx) =>
      Effect.andThen(
        boxHolds(originCase, ORIGIN_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "the reader's origin and the database's under each kind of RefusedKind and of WitnessKind, each in text and JSON",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: originCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the origin each refusal is built from, and the law table read directly by the name its one check was built from: a refusal the reader made prints its one rule and no decision, law, source or witness in either mode; one the database made prints how grizzle decided its laws, its laws with the table's name and rule, the table's source once, and the kind of the witness it was built under; the help is the origin's, by its own words",
              },
              suite: "pantry/cli/present-origins",
            },
            (origin) =>
              Effect.gen(function* everyOrigin() {
                const { decided, expected, help, printed, refusal } = printedOf(origin);
                const label =
                  refusal.origin._tag === "Database"
                    ? `${refusal.origin.kind} ${refusal.origin.witness}`
                    : "Reader";
                const command = ending("import", () => refusal, false);
                const json = yield* captureCli(command, ["--json"], Option.none());
                const text = yield* captureCli(command, [], Option.none());
                const error = errorLine(json.stderr);

                assert.strictEqual(exitCodeOf(json.exit), 1, label);
                assert.strictEqual(exitCodeOf(text.exit), 1, label);
                assert.isTrue(matchesCommittedError(json.stderr), `${label}: ${json.stderr}`);
                assert.strictEqual(error.kind, "import-refused", label);
                assert.deepStrictEqual(
                  error.refusal,
                  { origin: expected, rules: refusal.rules },
                  label,
                );
                assert.include(error.help, help, label);
                assert.include(text.stderr, `= help: ${error.help}`, label);
                assert.deepStrictEqual(
                  text.stderr
                    .split("\n")
                    .filter((line) => line.startsWith("  refused: "))
                    .map((line) => line.slice("  refused: ".length).split(",")[0]),
                  decided,
                  label,
                );
                assert.deepStrictEqual(
                  text.stderr.split("\n").filter((line) => line.startsWith("  source: ")),
                  printed.map((stated) => `  source: ${stated}`),
                  label,
                );
              }),
          ),
        ),
      ),
  );
});

layer(NodeServices.layer, { excludeTestServices: true })("a failure qti names", (it) => {
  it.effect(
    "a defect no import names prints as an unexpected failure, exit 70: its trace in text, its message under --json",
    () =>
      Effect.gen(function* unnamedDefect() {
        const dying = ending("import", () => new ImporterDefect({ packages: ["a"] }), true);
        const text = yield* captureCli(dying, [], Option.none());
        const json = yield* captureCli(dying, ["--json"], Option.none());
        const error = errorLine(json.stderr.split("\n")[0] ?? "");

        assert.strictEqual(exitCodeOf(text.exit), 70);
        assert.isTrue(
          text.stderr.startsWith("error[internal]: an unexpected failure ended the run."),
          text.stderr,
        );
        assert.include(text.stderr, "ImporterDefect", "the trace names what the run died with");
        assert.isTrue(matchesCommittedError(json.stderr), json.stderr);
        assert.include(
          error.message,
          "The importer met a in a state it holds impossible.",
          "under --json the message is the defect's own",
        );
        assert.strictEqual(error.exit_code, 70);
      }),
  );
});
