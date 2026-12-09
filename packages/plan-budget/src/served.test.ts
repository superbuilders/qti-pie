/**
 * What `grizzle generate` wrote, read once: the logins a migrations directory serves are the
 * logins of its served files, a served file this grizzle cannot read is refused with the rule it
 * breaks, never thrown, a program's statements are planned under their call's advice, and a judge
 * block a program's writes arm, under none, after the delta tables it reads, or refused where no
 * capture function creates one.
 *
 * @module
 */
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { servedFile, servedPath } from "@bjornpagen/grizzle-engine/internal/plan/serve.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { actionsOf, deltaTablesOf, judgeBlocksOf, loginsIn } from "#plan-budget/served.ts";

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
              case "DeltaUncreated": {
                assert.fail(refused.message);
              }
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

/**
 * The checks package's own migrations, whose loader's served file holds `openPull`, the one program
 * of it that writes the `pull` table.
 */
const checksMigrations = path.join(import.meta.dirname, "../../checks/migrations/checks");

/**
 * A temporary delta table of `pull`, as a capture function creates it and a judge block reads it.
 */
const pullDelta = "__delta_news_pull_ab12cd34ef";

/**
 * A step of a judge block an action measures, as the test reads it: the delta table it runs, or the
 * block it plans, under its advice.
 */
type JudgeStep = { readonly action: string; readonly name: string; readonly sql: string } & (
  | { readonly advice: string; readonly kind: "plan" }
  | { readonly kind: "run" }
);

describe("a judge block a program's writes arm", () => {
  it.effect(
    "is measured under no advice after the delta tables it reads, the program's statements under its variant's, and refused where no capture function creates one",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "the checks loader's programs, with one judge block reading pull's or no written table's delta, its delta table created or not",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"created" | "uncreated" | "unarmed">([
              "created",
              "uncreated",
              "unarmed",
            ] as const),
            generator: (source) => ({
              delta: source.draw(element(["created", "uncreated"] as const)),
              table: source.draw(element(["nowhere", "pull"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "grizzle physical/ddl/rules.ts: a judge block reads a written table's delta, which only the write's capture trigger creates in the session, and runs under no advice (SET pg_plan_advice.advice = ''); adapter/db/handles.ts: a change's call is planned under its variant program's advice",
            },
            suite: "plan-budget/served-judges",
          },
          ({ delta, table }, c) =>
            Effect.gen(function* servedJudges() {
              const judge = `__judge_${table}_ab12cd34ef`;
              const blocks = judgeBlocksOf(
                judge,
                `BEGIN
  PERFORM 1 FROM (SELECT "r1"."c1" FROM "checks"."__reader_news_${table}_ab12cd34ef"() AS "r1"("c1") JOIN "pg_temp"."${table === "pull" ? pullDelta : "__delta_news_nowhere_ab12cd34ef"}" AS "r2" ON TRUE) AS "found";
END`,
              );
              const created = `CREATE TEMPORARY TABLE "pg_temp"."${pullDelta}" ("at" bigint) ON COMMIT DROP;`;
              const outcome = yield* Effect.result(
                actionsOf(
                  checksMigrations,
                  "check_loader",
                  blocks,
                  delta === "created" ? deltaTablesOf(`BEGIN ${created} END`) : new Map(),
                ),
              );
              const seen = Result.match(outcome, {
                onFailure: (failure) => ({
                  failed:
                    failure._tag === "DeltaUncreated"
                      ? { action: failure.action, delta: failure.delta, judge: failure.judge }
                      : failure._tag,
                }),
                onSuccess: (actions) => ({
                  advised: actions.map(({ action, steps }) => ({
                    action,
                    advice: [
                      ...new Set(
                        steps.flatMap((step) =>
                          step.kind === "plan" && step.source === "statement" ? [step.advice] : [],
                        ),
                      ),
                    ],
                  })),
                  judged: actions.flatMap(({ action, steps }) =>
                    steps.flatMap(({ name, source, sql, ...step }): readonly JudgeStep[] => {
                      if (source === "statement") {
                        return [];
                      }

                      return step.kind === "plan"
                        ? [{ action, advice: step.advice, kind: step.kind, name, sql }]
                        : [{ action, kind: step.kind, name, sql }];
                    }),
                  ),
                }),
              });
              const openPull = "check_loader.loader.openPull";
              const decoded = servedFile(
                JSON.parse(
                  readFileSync(path.join(checksMigrations, servedPath("check_loader")), "utf-8"),
                ),
              );

              if (!decoded.ok) {
                return assert.fail(decoded.error.message);
              }

              const advised = decoded.value.roles.flatMap((role) =>
                role.members.map((member) => ({
                  action: `check_loader.${role.name}.${member.name}`,
                  advice:
                    member.kind === "change" && member.variants.kind === "change"
                      ? [member.variants.change.program.advice]
                      : [],
                })),
              );

              if (table === "nowhere") {
                c.note("unarmed");
                assert.deepStrictEqual(seen, { advised, judged: [] });
              } else if (delta === "created") {
                c.note("created");
                assert.deepStrictEqual(seen, {
                  advised,
                  judged: [
                    { action: openPull, kind: "run", name: "delta table", sql: created },
                    ...blocks.map(({ name, sql }) => ({
                      action: openPull,
                      advice: "",
                      kind: "plan" as const,
                      name,
                      sql,
                    })),
                  ],
                });
              } else {
                c.note("uncreated");
                assert.deepStrictEqual(seen, {
                  failed: { action: openPull, delta: pullDelta, judge: `${judge}#0` },
                });
              }
            }),
        ),
      ),
  );
});
