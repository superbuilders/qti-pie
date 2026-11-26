/**
 * The work budget's settings on its lease's cluster (`budget/install.ts`, which installs it, and
 * `budget/work-budget.db.test.ts`, which measures it), read from the lane's settings pointed at
 * its work budget database (`#ledger/test/result-database.ts` budgetSettingsOf), each required: a
 * missing one fails with Effect's `ConfigError`, naming the variable.
 *
 * - `database`, the work budget's database, `QTI_PIE_PG_DATABASE`, which is also its installation's
 *   role prefix.
 * - `socket`, the cluster's socket folder, `PLAN_BUDGET_SOCKET`, where its superuser (the account)
 *   installs the budget, reads pg_stat_statements, grows the population and sets the budget
 *   database's statistics settings.
 * - `port` and `ca`, the cluster's TLS port and CA, `QTI_PIE_PG_PORT` and `QTI_PIE_PG_CA`, where the
 *   installation's owner migrates and its logins sign in.
 * - `secrets`, the folder of the installation's passwords, `QTI_PIE_PG_SECRETS`.
 *
 * And the superuser's session every part of the work budget reaches the cluster with
 * ({@link superuserOf}).
 *
 * @module
 */
import os from "node:os";
import { clusterDatabase } from "@qti-pie/pantry/db/connection.ts";
import { Config, Effect } from "effect";
import { Client } from "pg";

/**
 * The work budget's cluster settings.
 */
export const budgetCluster = Config.all({
  ca: Config.String("QTI_PIE_PG_CA"),
  database: clusterDatabase,
  port: Config.Port("QTI_PIE_PG_PORT"),
  secrets: Config.String("QTI_PIE_PG_SECRETS"),
  socket: Config.String("PLAN_BUDGET_SOCKET"),
});

/**
 * A superuser's client of the cluster, over its socket, connected and ended with the scope, its
 * statements tracked by no pg_stat_statements entry, so the harness's own work takes none of the
 * entries a measured call's statement bound counts (`@qti-pie/plan-budget/statements.ts`).
 *
 * @param socket - The cluster's socket folder.
 * @param port - Its port.
 * @param database - The database.
 * @returns The client.
 */
export const superuserOf = (socket: string, port: number, database: string) =>
  Effect.acquireRelease(
    Effect.promise(async () => {
      const client = new Client({ database, host: socket, port, user: os.userInfo().username });

      await client.connect();
      await client.query("SET pg_stat_statements.track = 'none'");

      return client;
    }),
    (client) => Effect.promise(() => client.end()),
  );
