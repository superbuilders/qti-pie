/**
 * The math entry's command line (`#specimen/alpha/math-entry.cli.ts`) held to its own usage: a
 * flag it does not take as written is refused before any field is opened, the command ending in
 * failure and naming the flag, where the command once read `--draw abc` as no count, `--draw 0` as
 * one field opened for nothing, `--seed` beside standard input as nothing, and a box tapped at
 * `-1.5` as a box. A key sequence it reads is one of its documented keys, a box's place a whole
 * number from 0.
 *
 * @module
 */
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { characterOf, string } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { regex } from "arkregex";
import { Effect, Option, Schema } from "effect";

/**
 * The command's file.
 */
const command = path.join(import.meta.dirname, "math-entry.cli.ts");

/**
 * How the command ended: its exit code, and what it wrote to standard error.
 */
interface Ended {
  readonly code: number;
  readonly error: string;
}

/**
 * How a run of the command that failed ended, as `execFile` rejects with it.
 */
const Failed = Schema.Struct({ code: Schema.Int, stderr: Schema.String });

/**
 * Run the command with flags and standard input, and give how it ended.
 *
 * @param flags The flags.
 * @param input Its standard input.
 * @returns How it ended.
 */
const ran = (flags: readonly string[], input: string): Effect.Effect<Ended> =>
  Effect.promise(async () => {
    const running = promisify(execFile)(process.execPath, [command, ...flags], {
      cwd: path.resolve(import.meta.dirname, "..", ".."),
    });

    running.child.stdin?.end(input);

    return running.then(
      ({ stderr }): Ended => ({ code: 0, error: stderr }),
      (failed: unknown): Ended =>
        Option.match(Schema.decodeUnknownOption(Failed)(failed), {
          onNone: () => ({ code: -1, error: String(failed) }),
          onSome: ({ code, stderr }) => ({ code, error: stderr }),
        }),
    );
  });

/**
 * Tell whether a flag's text is a whole number from 1 as the command's usage writes a count:
 * decimal digits, not all of them zeros.
 *
 * @param written The text.
 * @returns Whether it is.
 */
const isCount = (written: string): boolean =>
  regex("^[0-9]+$", "u").test(written) && Number(written) >= 1;

describe("the math entry's command line", () => {
  it.effect(
    "MC1: refuses every --draw that is no whole number from 1, naming the flag, before any field opens: 30 texts",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every text of one or two of 0, 5, -, . and a",
            caseHang: "1 minute",
            coverage: noCoverage,
            generator: string(characterOf(["0", "5", "-", ".", "a"]), { max: 2, min: 1 }),
            literal: (written) => JSON.stringify(written),
            oracle: {
              kind: "specification",
              name: "math-entry.cli.ts's usage: --draw <count>, a whole number from 1",
            },
            suite: "specimen-alpha/math-entry-cli",
          },
          (written) =>
            isCount(written)
              ? Effect.void
              : Effect.map(ran(["--draw", written], ""), ({ code, error }) => {
                  assert.notStrictEqual(code, 0, `--draw ${written} is refused`);
                  assert.include(error, "draw", `--draw ${written}: the refusal names it`);
                }),
        ),
      ),
  );

  it.effect("MC2: refuses --seed beside standard input, naming it", () =>
    Effect.map(ran(["--seed", "7"], ""), ({ code, error }) => {
      assert.notStrictEqual(code, 0, "--seed without --draw is refused");
      assert.include(error, "seed", "the refusal names --seed");
    }),
  );

  it.effect("MC3: refuses a box tapped at no whole number from 0, naming it", () =>
    Effect.map(ran([], '[{"box":-1.5}]\n'), ({ code, error }) => {
      assert.notStrictEqual(code, 0, "a box at -1.5 is refused");
      assert.include(error, "box", "the refusal names the box");
    }),
  );
});
