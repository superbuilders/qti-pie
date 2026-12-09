/**
 * What `grizzle generate` wrote, read once: the logins a migrations directory serves are the
 * logins of its served files, and a served file this grizzle cannot read is refused with the rule
 * it breaks, never thrown.
 *
 * @module
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { servedPath } from "@bjornpagen/grizzle-engine/internal/plan/serve.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { actionsOf, loginsIn } from "#plan-budget/served.ts";

/**
 * A fresh migrations directory of its own, under the test's temporary folder.
 *
 * @returns Its path; nothing is in it yet.
 */
const freshMigrations = (): string => mkdtempSync(path.join(os.tmpdir(), "plan-budget-served-"));

/**
 * A file written at a path within a migrations directory, its folders made.
 *
 * @param migrations - The migrations directory.
 * @param file - The file's path within it.
 * @param text - Its text.
 */
const written = (migrations: string, file: string, text: string): void => {
  mkdirSync(path.dirname(path.join(migrations, file)), { recursive: true });
  writeFileSync(path.join(migrations, file), text);
};

describe("the logins a migrations directory serves", () => {
  it.effect(
    "are the logins whose served files generate wrote, and an unreadable directory is refused",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "no served folder, or a served folder of up to three logins' files beside a file that is not one",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"logins" | "read">(["logins", "read"] as const),
            generator: (source) => ({
              logins: source.draw(
                element([
                  "missing",
                  [],
                  ["pantry_owner"],
                  ["author_app", "check_reader", "result_suite"],
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "grizzle served/forms.ts servedPath: a login's served file is served/<login>.json",
            },
            suite: "plan-budget/served-logins",
          },
          ({ logins }, c) =>
            Effect.gen(function* servedLogins() {
              const migrations = freshMigrations();

              if (logins === "missing") {
                c.note("read");
                assert.strictEqual((yield* Effect.flip(loginsIn(migrations))).rule, "read");
              } else {
                c.note("logins");
                written(migrations, "served/README.md", "not a served file");
                yield* Effect.forEach(
                  logins,
                  (login) => Effect.sync(() => written(migrations, servedPath(login), "{}")),
                  { discard: true },
                );
                assertThat(yield* loginsIn(migrations), setOf<string>(logins));
              }
            }),
        ),
      ),
  );
});

describe("a served file this grizzle cannot read", () => {
  it.effect("is refused with the rule it breaks, naming the file", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a login's served file missing, not JSON, or JSON that is no served file of this grizzle's format",
          caseHang: Duration.seconds(30),
          coverage: requiredInSpace<"form" | "json" | "read">(["form", "json", "read"] as const),
          generator: (source) => ({
            text: source.draw(
              element([
                "missing",
                '{"roles":',
                "not json",
                "[]",
                "{}",
                '{"format":"served/0","login":"a"}',
              ] as const),
            ),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "grizzle served/json.ts servedFile: a served file is a JSON record of this grizzle's format, else refused",
          },
          suite: "plan-budget/served-refusal",
        },
        ({ text }, c) =>
          Effect.gen(function* servedRefusal() {
            const migrations = freshMigrations();
            const file = path.join(migrations, servedPath("author_app"));

            if (text !== "missing") {
              written(migrations, servedPath("author_app"), text);
            }

            const refused = yield* Effect.flip(actionsOf(migrations, "author_app", [], new Map()));

            switch (refused._tag) {
              case "StoreFailed": {
                c.note("read");
                assert.deepStrictEqual(
                  { rule: refused.rule, text },
                  { rule: "read", text: "missing" },
                );
                break;
              }
              case "ServedUnreadable": {
                c.note(refused.rule);
                assert.deepStrictEqual(
                  { file: refused.file, rule: refused.rule },
                  {
                    file,
                    rule: Result.isSuccess(Result.try((): unknown => JSON.parse(text)))
                      ? "form"
                      : "json",
                  },
                );
                break;
              }
            }
          }),
      ),
    ),
  );
});
