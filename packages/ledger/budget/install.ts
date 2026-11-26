/**
 * The work budget's database setup for vitest (`budget/vitest.config.ts`): for the lane's lease
 * (pantry's `QTI_PIE_PG_DATABASE`), the result composition is generated from nothing into the
 * work budget's own folder (`budget:generate`), apart from the folder the ledger's suites install
 * from, since the gate runs both in one tree at once, and installed afresh by plan-budget's
 * `installFresh` in the lease's work budget database (`#ledger/test/result-database.ts`), on the
 * lease's cluster: as its superuser over the socket folder `PLAN_BUDGET_SOCKET` names, and as the
 * installation's own owner over verify-full TLS at `QTI_PIE_PG_PORT` and `QTI_PIE_PG_CA`, its
 * passwords in the work budget's `QTI_PIE_PG_SECRETS`, each required. The installation creates
 * pg_stat_statements in the cluster's `postgres` database and refuses a cluster that does not
 * preload it, naming `shared_preload_libraries`, or whose `pg_stat_statements.max` is below the
 * installation's statement bound (`@qti-pie/plan-budget/statements.ts`, which `budget:statements`
 * prints for the cluster's start), so no measured call's entries are evicted. The work budget runs
 * nowhere else, so a missing setting fails its setup, naming the setting, rather than skipping it.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { clusterDatabase } from "@qti-pie/pantry/db/connection.ts";
import { installFresh } from "@qti-pie/plan-budget/install.ts";
import { holdsStatements, statementBoundOf } from "@qti-pie/plan-budget/statements.ts";
import { ConfigProvider, Effect } from "effect";
import { budgetCluster, superuserOf } from "#ledger/budget/cluster.ts";
import { budgetMigrations, budgetSettingsOf } from "#ledger/test/result-database.ts";

/**
 * The ledger package's folder, whose own dependency on grizzle links its command line
 * (`node_modules/@bjornpagen/grizzle`).
 */
const ledger = path.join(import.meta.dirname, "..");

/**
 * The work budget's installation on the lease's cluster, made fresh.
 */
const installed = Effect.gen(function* installBudget() {
  const { ca, database, port, secrets, socket } = yield* budgetCluster;

  yield* installFresh({
    ca,
    config: "grizzle.budget.config.ts",
    database,
    env: {},
    extensions: [],
    grizzle: path.join(ledger, "node_modules/@bjornpagen/grizzle/src/cli/bin.ts"),
    packageDir: ledger,
    port,
    secrets,
    socket,
    superuser: os.userInfo().username,
  });
  yield* Effect.scoped(
    Effect.flatMap(superuserOf(socket, port, "postgres"), (statistics) =>
      holdsStatements(
        statistics,
        statementBoundOf(path.join(budgetMigrations, "qti"), "result_suite"),
      ),
    ),
  );
});

/**
 * Generates and installs the work budget's composition on the lease's cluster.
 */
const setup = async (): Promise<void> => {
  const lease = Effect.runSync(clusterDatabase);

  execFileSync("pnpm", ["-s", "run", "budget:generate"], { cwd: ledger, stdio: "inherit" });
  await Effect.runPromise(
    installed.pipe(
      Effect.provide(
        ConfigProvider.layer(ConfigProvider.fromUnknown(budgetSettingsOf(process.env, lease))),
      ),
    ),
  );
};

export default setup;
