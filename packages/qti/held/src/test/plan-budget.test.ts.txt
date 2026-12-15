/**
 * The planning budget's composition for this package (`#pantry/test/plan-budget.ts`) compiles as
 * the first check reads it: every login of the configuration, under its committed snapshot, gives
 * grizzle's statements of every program of each of its roles, each program an action that sends
 * a statement; and a login under a snapshot that is no snapshot of its schema is refused by
 * grizzle at the login, never thrown.
 *
 * @module
 */
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { actionsOf } from "@qti-pie/plan-budget/served.ts";
import { Effect } from "effect";
import { budgetLogins } from "#pantry/test/plan-budget.ts";

describe("the planning budget's composition", () => {
  it.effect(
    "compiles every login under its committed snapshot into actions of its own roles, each sending a statement",
    () =>
      Effect.gen(function* composed() {
        assert.isAbove(budgetLogins.length, 0);

        for (const measured of budgetLogins) {
          const actions = yield* actionsOf(measured);
          const roles = new Set(Object.keys(measured.login.roles));

          assert.isAbove(actions.length, 0, measured.login.name);

          for (const { action, steps } of actions) {
            const [login, role, program] = action.split(".");

            assert.strictEqual(login, measured.login.name, action);
            assert.isTrue(role !== undefined && roles.has(role), action);
            assert.isTrue(program !== undefined && program.length > 0, action);
            assert.isTrue(
              steps.some(({ kind }) => kind === "plan"),
              action,
            );
          }
        }
      }),
  );

  it.effect(
    "is refused by grizzle at the login under a snapshot that is none of its schema's",
    () =>
      Effect.gen(function* refused() {
        const snapshot = path.join(
          mkdtempSync(path.join(os.tmpdir(), "pantry-plan-budget-")),
          "snapshot.json",
        );

        writeFileSync(snapshot, "{}");

        for (const { login } of budgetLogins) {
          const failure = yield* Effect.flip(actionsOf({ login, snapshot }));

          assert.deepStrictEqual(
            { login: failure._tag === "StatementsRefused" ? failure.login : failure._tag },
            { login: login.name },
          );
        }
      }),
  );
});
