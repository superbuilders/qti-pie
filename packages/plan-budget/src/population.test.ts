/**
 * A growth leaves the superuser's session as it found it (`copyUnits`): once its replica role is
 * set it is reset whatever follows, a refused setting or copy among it, and nothing runs after a
 * refusal but that reset; a growth refused nowhere runs its settings, its copy, the reset and
 * VACUUM ANALYZE, in that order. The session is one that answers every statement but the one the
 * case refuses, and keeps what was asked of it.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { copyUnits } from "#plan-budget/population.ts";

/**
 * A statement of the growth, by what it does.
 */
type Statement = "copy" | "replica" | "reset" | "setting" | "vacuum";

/**
 * The statement the session refuses, or none.
 */
type Refused = Statement | "none";

/**
 * What a statement of the growth does, read from its text: its settings are of `plan_budget.`, its
 * one other SET the replica role's, and its one RESET that role's reset.
 *
 * @param sql - The statement.
 * @returns What it does; its own text where it is none of the growth's.
 */
const statementOf = (sql: string): string => {
  if (sql.startsWith("SET plan_budget.")) {
    return "setting";
  }

  if (sql.startsWith("SET ")) {
    return "replica";
  }

  if (sql.startsWith("RESET ")) {
    return "reset";
  }

  if (sql === "VACUUM ANALYZE") {
    return "vacuum";
  }

  return sql.startsWith("DO $copy$") ? "copy" : sql;
};

/**
 * The statements a growth refused nowhere runs: the replica role, its five settings, the copy, the
 * reset and the vacuum.
 */
const whole = [
  "replica",
  "setting",
  "setting",
  "setting",
  "setting",
  "setting",
  "copy",
  "reset",
  "vacuum",
] as const;

/**
 * What the growth asks of the session, and how it ends, as the growth's contract states it.
 *
 * @param refused - The statement the session refuses.
 * @returns The statements asked, in order, and the step its refusal names, `none` where it
 *   completes.
 */
const expectedOf = (
  refused: Refused,
): { readonly asked: readonly string[]; readonly step: string } => {
  switch (refused) {
    case "none": {
      return { asked: whole, step: "none" };
    }
    case "replica": {
      return { asked: ["replica"], step: "settings" };
    }
    case "setting": {
      return { asked: ["replica", "setting", "reset"], step: "settings" };
    }
    case "copy": {
      return { asked: whole.slice(0, 8), step: "copy" };
    }
    case "reset": {
      return { asked: whole.slice(0, 8), step: "settings" };
    }
    case "vacuum": {
      return { asked: whole, step: "vacuum analyze" };
    }
  }
};

describe("a growth's session", () => {
  it.effect(
    "is reset once replica is set, whatever is refused after, and runs nothing after a refusal but the reset",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a growth whose session refuses no statement, or the replica role, a setting, the copy, the reset or the vacuum",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<Refused>([
              "copy",
              "none",
              "replica",
              "reset",
              "setting",
              "vacuum",
            ] as const),
            generator: (source) => ({
              refused: source.draw(
                element(["copy", "none", "replica", "reset", "setting", "vacuum"] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "copyUnits' contract: once the replica role is set, the session is reset whatever follows, and a refusal stops the growth",
            },
            suite: "plan-budget/population-session",
          },
          ({ refused }, c) =>
            Effect.gen(function* growthSession() {
              c.note(refused);
              const asked: string[] = [];
              const session = {
                query: (sql: string) => {
                  const statement = statementOf(sql);
                  const refuses = statement === refused && !asked.includes(statement);

                  asked.push(statement);

                  return refuses
                    ? Promise.reject(new Error(`the session refuses ${statement}`))
                    : Promise.resolve({});
                },
              };
              const grown = yield* Effect.result(
                copyUnits("child")(session, { first: 1, last: 2, prefix: "pbc" }),
              );
              const expected = expectedOf(refused);

              assert.deepStrictEqual(asked, expected.asked);
              assert.strictEqual(
                Result.match(grown, {
                  onFailure: ({ step }) => step,
                  onSuccess: () => "none",
                }),
                expected.step,
              );
            }),
        ),
      ),
  );
});
