/**
 * The creation's command line, held to its usage (`node src/database.ts <database> <owner>
 * <template>`, as pantry's `scripts/db.sh create` runs it and reads its two lines): three
 * arguments, none empty, write the creation and the preload, one line each; none, two, four, or an
 * empty one are refused with the usage error's exit code, 2, and no statement is written. The
 * command runs as the script runs it, a process of its own.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";

/**
 * The command, by its path.
 */
const script = fileURLToPath(new URL("database.ts", import.meta.url));

/**
 * The arguments each way of calling the command gives it.
 */
const argumentsOf = {
  empty: ["pb", "", "template0"],
  four: ["pb", "pb_owner", "template0", "more"],
  none: [],
  three: ["pb", "pb_owner", "template0"],
  two: ["pb", "pb_owner"],
} as const satisfies Record<string, readonly string[]>;

describe("the creation's command line", () => {
  it.effect(
    "writes the creation and the preload for a database, its owner and its template, and refuses any other call with exit code 2, writing nothing",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "the command run with no argument, two, three, four, or three with an empty one",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"empty" | "four" | "none" | "three" | "two">([
              "empty",
              "four",
              "none",
              "three",
              "two",
            ] as const),
            generator: (source) => ({
              given: source.draw(element(["empty", "four", "none", "three", "two"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the command's usage as scripts/db.sh create runs it: the database, its owner and its template, answered by CREATE DATABASE under builtin C.UTF-8 and the preload of pg_plan_advice",
            },
            suite: "plan-budget/database-usage",
          },
          ({ given }, c) =>
            Effect.gen(function* creationUsage() {
              c.note(given);
              const ran = yield* Effect.sync(() =>
                spawnSync(process.execPath, [script, ...argumentsOf[given]], {
                  encoding: "utf8",
                }),
              );

              switch (given) {
                case "three": {
                  assert.strictEqual(ran.status, 0, ran.stderr);
                  assert.strictEqual(
                    ran.stdout,
                    "CREATE DATABASE pb OWNER pb_owner LOCALE_PROVIDER builtin LOCALE 'C.UTF-8' ENCODING UTF8 TEMPLATE template0\nALTER DATABASE pb SET session_preload_libraries = 'pg_plan_advice'\n",
                  );

                  return;
                }
                case "empty":
                case "four":
                case "none":
                case "two": {
                  assert.strictEqual(ran.status, 2, ran.stderr);
                  assert.include(ran.stderr, "takes three arguments");
                  assert.strictEqual(ran.stdout, "");

                  return;
                }
              }
            }),
        ),
      ),
  );
});
