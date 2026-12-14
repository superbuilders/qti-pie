/**
 * What each of the planning budget's processes shares: the scratch cluster it reads from
 * `PLAN_BUDGET_SOCKET` (its socket folder), `PLAN_BUDGET_PORT` and `PLAN_BUDGET_DATABASE`, each
 * required, a missing one failing naming it, its clients as the account's superuser; a run's
 * summary kept and the backlog rewritten beside it; and a command line run as the process, a
 * refused one exiting with code 2.
 *
 * @module
 */
import os from "node:os";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import { Config, Effect, Option, Result } from "effect";
import { Client } from "pg";
import { loadNow } from "#plan-budget/backend.ts";
import type { WatchFailed } from "#plan-budget/backend.ts";
import type { Keep } from "#plan-budget/cli.ts";
import { keepSummary, writeBacklog } from "#plan-budget/report.ts";
import type { CheckSummary } from "#plan-budget/report.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * The scratch cluster's superuser: the account's.
 */
export const superuser = os.userInfo().username;

/**
 * The scratch cluster: its socket folder, its port, and the installation's database, which is also
 * its role prefix.
 */
export const scratchCluster = Config.all({
  database: Config.String("PLAN_BUDGET_DATABASE"),
  port: Config.Port("PLAN_BUDGET_PORT"),
  socket: Config.String("PLAN_BUDGET_SOCKET"),
});

/**
 * Clients of the scratch database over the cluster's socket, as its superuser.
 *
 * @param cluster - The scratch cluster.
 * @returns A maker of clients, each not yet connected.
 */
export const freshOf =
  ({ database, port, socket }: Config.Success<typeof scratchCluster>) =>
  (): Client =>
    new Client({ database, host: socket, port, user: superuser });

/**
 * A run's summary kept where its command line names, and the backlog rewritten beside it.
 *
 * @param keep - Where.
 * @param run - The check, how many actions it measured, and the failing ones.
 * @returns Completes once both are written.
 */
export const kept = (
  keep: Keep,
  run: Pick<CheckSummary, "check" | "failing" | "measured">,
): Effect.Effect<void, StoreFailed | WatchFailed> =>
  Effect.andThen(
    Effect.flatMap(loadNow, (load) =>
      keepSummary(keep.summaries, {
        ...run,
        at: new Date().toISOString(),
        composition: keep.composition,
        load,
        subject: keep.subject,
      }),
    ),
    Option.match(keep.backlog, {
      onNone: () => Effect.void,
      onSome: (backlog) => writeBacklog(keep.summaries, backlog),
    }),
  );

/**
 * A command line, read, run as the process: refused, its refusal logged and the exit code 2.
 *
 * @param read - The command line, read.
 * @param run - Runs what it states.
 */
export const runLine = <A, E>(
  read: Result.Result<A, { readonly message: string }>,
  run: (command: A) => Effect.Effect<void, E>,
): void => {
  NodeRuntime.runMain(
    Result.match(read, {
      onFailure: (refused) =>
        Effect.andThen(
          Effect.logError(refused.message),
          Effect.sync(() => {
            process.exitCode = 2;
          }),
        ),
      onSuccess: run,
    }),
  );
};
