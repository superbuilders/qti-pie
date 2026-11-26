/**
 * Every statement and judge block the result composition serves plans. On a copy of the lease's
 * result database of this file's own, each program of the suite's login is measured by
 * plan-budget's `measurePlans` in a fresh session of the lane's migration identity, which owns
 * every relation and function the programs read. plan-budget's `installedActions` reads the
 * programs, its one reading of a served file and the one its checks rest on.
 *
 * The test fails where PostgreSQL refuses to plan any step, naming the step and the refusal, and
 * where an action plans fewer steps than it serves. So the planning budget's reading of what
 * grizzle serves is held at every gate, never only when its check runs by hand. Why: grizzle's
 * PRINTONCE (c64ed3257) made a parted statement's arms cut texts, plan-budget joined them as
 * strings, and every action's largest statement printed `[object Object]`, which no check run
 * caught.
 *
 * No bar holds the planning here: the planning budget's checks hold its time and memory, and this
 * holds that every step is planned.
 *
 * @module
 */
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileDatabase, migrationClientsOf } from "@qti-pie/pantry/test/file-database.ts";
import { installedActions, measurePlans } from "@qti-pie/plan-budget/plans.ts";
import { ConfigProvider, Effect, Option } from "effect";
import { resultMigrations, resultSettingsOf } from "#ledger/test/result-database.ts";
import { lease } from "#ledger/test/result-suite.ts";
import type { ResultFile } from "#ledger/test/result-suite.ts";

describe.skipIf(Option.isNone(lease))("every served step of the result composition", () => {
  it.effect("plans every statement and judge block of every program, refusing none", () =>
    Effect.scoped(
      Effect.gen(function* everyStepPlans() {
        const database = yield* fileDatabase("plans" satisfies ResultFile);
        const fresh = yield* migrationClientsOf(database);
        const watcher = yield* Effect.acquireRelease(
          Effect.promise(async () => {
            const client = fresh();

            await client.connect();

            return client;
          }),
          (client) => Effect.promise(() => client.end()),
        );
        const connections = { fresh, watcher };
        const actions = yield* installedActions(connections, path.join(resultMigrations, "qti"), [
          "result_suite",
        ]);

        assert.isNotEmpty(actions, "the suite's login serves programs");

        for (const action of actions) {
          const measured = yield* measurePlans(connections, action, Number.POSITIVE_INFINITY);
          const { stopped } = measured;

          assert.isUndefined(
            stopped,
            stopped === undefined
              ? action.action
              : `${action.action}: PostgreSQL refused to plan step ${String(stopped.step)}, a ${stopped.source} ${stopped.name} of ${String(stopped.bytes)} bytes: ${stopped.detail}`,
          );
          assert.strictEqual(
            measured.plans.length,
            action.steps.filter(({ kind }) => kind === "plan").length,
            `${action.action}: every statement and judge block it serves planned`,
          );
        }
      }),
    ).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, Option.getOrThrow(lease))),
        ),
      ),
      Effect.provide(NodeServices.layer),
    ),
  );
});
