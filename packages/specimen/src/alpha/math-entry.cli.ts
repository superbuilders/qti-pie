/**
 * The math entry's field as a command: key sequences in, the LaTeX the field leaves for each out,
 * for a grader's suite that checks every LaTeX a child can post grades as AlphaTest graded it.
 *
 * ```console
 * $ printf '%s\n' '[{"keycap":"\\frac{▢}{▢}"},{"typed":"3"}]' | node src/alpha/math-entry.cli.ts
 * {"keys":[{"keycap":"\\frac{▢}{▢}"},{"typed":"3"}],"latex":"\\frac{▢}{▢}3"}
 * $ node src/alpha/math-entry.cli.ts --draw 1000 --seed 7
 * ```
 *
 * With no flags it reads standard input, one key sequence per line as JSON (`KeySequenceSchema` in
 * `#specimen/alpha/math-entry.ts`: each key `{"keycap": <latex or label>}`, `{"typed":
 * <character>}` or `{"pressed": <key>}`), and writes one line per sequence, in the same order:
 * `{"keys": [...], "latex": "..."}`. With `--draw <count>` it draws that many sequences over every
 * key a child has on the keyboard (`keySequenceOn`), from the stream `--seed <integer>` fixes (0
 * when absent), and writes the same lines, so a seed reproduces its sequences; `--seed` without
 * `--draw`, a count that is no whole number from 1, or a seed that is no integer is refused before
 * Chrome starts, as is any flag it does not know. With no sequence to type it types none, starting
 * no Chrome. It types on one field per core at once.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { text } from "node:stream/consumers";
import { parseArgs } from "node:util";
import { floorSeed, rotatingSeed } from "@bjornpagen/testing/random";
import { sample } from "@bjornpagen/testing/source";
import { regex } from "arkregex";
import { Effect, Result, Schema, SchemaTransformation } from "effect";
import {
  KeySequenceSchema,
  keyboards,
  keySequenceOn,
  mathEntryFields,
  setupOf,
  typedAll,
} from "#specimen/alpha/math-entry.ts";
import type { MathEntryKey } from "#specimen/alpha/math-entry.ts";

/**
 * Decode one line of standard input as a key sequence.
 */
const decodeLine = Schema.decodeUnknownEffect(Schema.fromJsonString(KeySequenceSchema));

/**
 * An integer as a flag writes it: decimal digits, a `-` before them for a negative one, and
 * nothing else, so `5.` or `0x5` is no integer.
 */
const IntegerFlag = Schema.String.check(Schema.isPattern(regex("^-?[0-9]+$", "u"))).pipe(
  Schema.decodeTo(Schema.Int, SchemaTransformation.numberFromString),
);

/**
 * The keyboard a flag names, plate's where it names none.
 */
const KeyboardFlag = Schema.Literals(keyboards).pipe(
  Schema.withDecodingDefaultKey(Effect.succeed("plate" as const)),
);

/**
 * The command's flags, read once: the sequences from standard input, no seed beside them; or
 * `--draw`'s count of sequences, a whole number from 1, drawn from `--seed`'s stream, 0 where it is
 * absent; each typed on `--keyboard`'s keyboard.
 */
const Flags = Schema.Union([
  Schema.Struct({ keyboard: KeyboardFlag }),
  Schema.Struct({
    draw: IntegerFlag.check(Schema.isGreaterThan(0)),
    keyboard: KeyboardFlag,
    seed: IntegerFlag.pipe(Schema.withDecodingDefaultKey(Effect.succeed("0"))),
  }),
]);

await Effect.runPromise(
  Effect.scoped(
    Effect.gen(function* run() {
      const { values } = yield* Effect.try(() =>
        parseArgs({
          options: {
            draw: { type: "string" },
            keyboard: { type: "string" },
            seed: { type: "string" },
          },
          strict: true,
        }),
      );
      const flags = yield* Schema.decodeUnknownEffect(Flags)(
        Object.fromEntries(Object.entries(values)),
        { onExcessProperty: "error" },
      );
      const keys: readonly (readonly MathEntryKey[])[] =
        "draw" in flags
          ? sample(
              keySequenceOn(flags.keyboard),
              rotatingSeed(flags.seed, floorSeed("specimen/math-entry")),
              flags.draw,
            )
          : yield* Effect.flatMap(
              Effect.promise(() => text(process.stdin)),
              (input) =>
                Effect.forEach(
                  input.split("\n").filter((line) => line.trim() !== ""),
                  (line) => decodeLine(line),
                ),
            );

      if (keys.length === 0) {
        return;
      }

      const fields = yield* mathEntryFields(Math.min(availableParallelism(), keys.length));

      for (const typed of yield* typedAll(fields, keys, setupOf(flags.keyboard))) {
        const line = Result.match(typed.latex, {
          onFailure: (failure) => ({ error: failure.message, keys: typed.keys }),
          onSuccess: (latex) => ({ keys: typed.keys, latex }),
        });

        process.stdout.write(`${JSON.stringify(line)}\n`);
      }
    }),
  ),
);
