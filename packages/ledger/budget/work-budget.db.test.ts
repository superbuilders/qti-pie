/**
 * The ledger's work budget (`#ledger/budget/work.ts`): every learner write the result composition's
 * login serves, held at 1x and 10x, cold and warm, to its recorded work in
 * `budget/work-record.json`: a warm action's pages, and a cold action's statements planned, their
 * bytes and its own relations' blocks. The test fails where a judged number differs from its
 * record, either way, so a car that moves any write's work records it in the same commit (`pnpm run
 * work-budget:record`, which copies the run's `work/work-budget/measured.json`), and the gate's
 * static ratchet refuses a judged number that rises from its base; and where a write the login
 * serves is neither budgeted nor named unbudgeted.
 *
 * Run from this package: `pnpm run test:work-budget`, with pantry's `QTI_PIE_PG_*` settings naming
 * the lane's lease on its cluster and `PLAN_BUDGET_SOCKET` the cluster's socket folder, where the
 * account is its superuser; the cluster preloads pg_stat_statements. It runs nowhere else, so a
 * missing setting fails it, naming the setting, rather than skipping it.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { clusterDatabase } from "@qti-pie/pantry/db/connection.ts";
import { statementBoundOf } from "@qti-pie/plan-budget/statements.ts";
import { ConfigProvider, Effect } from "effect";
import {
  coverageOf,
  measureWork,
  servedPrograms,
  workRecordOf,
  judgedOf,
} from "#ledger/budget/work.ts";
import { budgetMigrations, budgetSettingsOf } from "#ledger/test/result-database.ts";

/**
 * The record committed beside this file.
 */
const recordFile = path.join(import.meta.dirname, "work-record.json");

describe("the ledger's work budget", () => {
  it.effect("every write the login serves is budgeted or named unbudgeted, and none is stale", () =>
    Effect.sync(() => {
      assert.deepStrictEqual(
        coverageOf(servedPrograms()),
        {
          budgetedAndUnbudgeted: [],
          budgetedButNotServed: [],
          unbudgetedButNoWrite: [],
          unclassified: [],
        },
        "every write is budgeted by a case of #ledger/budget/composition.ts budgetCases, or named in its unbudgetedWrites with its reason",
      );
    }),
  );

  it.effect("every learner write's work is its record's, at 1x and 10x, cold and warm", () =>
    Effect.gen(function* workBudget() {
      const lease = yield* clusterDatabase;
      const run = yield* Effect.scoped(
        measureWork(path.join(budgetMigrations, "..", "work-budget")),
      ).pipe(
        Effect.provide(
          ConfigProvider.layer(ConfigProvider.fromUnknown(budgetSettingsOf(process.env, lease))),
        ),
      );

      yield* Effect.logInfo(run.report.join("\n"));

      assert.deepStrictEqual(run.unfinished, [], "every measurement completed");
      assert.isAtMost(
        run.tracked,
        statementBoundOf(path.join(budgetMigrations, "qti"), "result_suite").total,
        "every measured call's pg_stat_statements entries are within the installation's statement bound (@qti-pie/plan-budget/statements.ts), which sizes the cluster's pg_stat_statements.max: where a call makes more, the bound misses a kind of query PostgreSQL plans",
      );
      assert.deepStrictEqual(
        judgedOf(run.measured),
        judgedOf(workRecordOf(readFileSync(recordFile, "utf-8"))),
        "every action's judged work is its record's in budget/work-record.json: where the change moves a write's work, record the run (pnpm --dir packages/ledger run work-budget:record); the gate's ratchet refuses a judged number that rises",
      );
    }).pipe(Effect.provide(NodeServices.layer)),
  );
});
