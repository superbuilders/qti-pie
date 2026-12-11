/**
 * How many sessions of a login one process opens: its share of the login's connection limit.
 *
 * A login's connection limit (grizzle's `connections`, its role's CONNECTION LIMIT) is its
 * installation's, the most sessions of it the server admits at once across every process that
 * signs in as it. So each process holds a share of it: the limit divided by the processes that
 * open the login at once, `QTI_PIE_PG_PROCESSES`, rounded down. grizzle derives that share itself
 * from the `instances` a kept pool states and the limit the login's served file carries
 * (CONN-SERVED, `DbLayer.make`'s pool), so pantry states the processes and never a size; the share
 * is read here only for what a process runs at once over its sessions (a loader's writers, an
 * export's reads). Their pools together never pass the limit, and a process count the limit cannot
 * give one session each is refused before any connects.
 *
 * @module
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Config, Effect, Schema } from "effect";

/**
 * The most sessions node-postgres's pool holds where its caller gives no max: the pool of a process
 * that is the only one opening its logins, the command line's.
 *
 * @limitKind published
 * @owner pg-pool 3.14.0 (node-postgres's Pool, which grizzle's session pool is)
 * @unit sessions
 * @scope one pool's sessions, pg-pool's default where its caller gives no max
 * @constraint configurable default
 * @source https://github.com/brianc/node-postgres/blob/pg-pool%403.14.0/packages/pg-pool/index.js#L89
 * @quote this.options.max = this.options.max || this.options.poolSize || 10
 * @verified 2026-11-16
 */
export const pgPoolMaxDefault = 10;

/**
 * The sessions of the author login pantry's own installation admits at once: its command line, one
 * process whose pool holds node-postgres's default ({@link pgPoolMaxDefault}), 1 x 10. A test run
 * of pantry's suite opens this installation too, its processes within it
 * (`#pantry/test/database-workers.ts`), each holding its share ({@link poolShareOf}).
 */
export const authorConnections = pgPoolMaxDefault;

/**
 * The sessions of the uploader login (`uploader_app`) an installation admits at once, its role's
 * CONNECTION LIMIT, the one number every writer of a publish through it is counted against: the
 * login is installed with it (`#pantry/installations.ts`), each process's pool is its share of it
 * ({@link poolShareOf}), and the admission's loader writes with as many writers as its pool holds
 * (`#pantry/db/layer.ts` `loaderWriters`, `scripts/admit.ts`), so no count of writers is written
 * anywhere else to pass it.
 *
 * @limitKind provisional
 * @owner pantry's uploader login (`#pantry/qti/logins.ts` uploaderAppOf), installed by
 *   `#pantry/installations.ts`
 * @unit sessions
 * @scope every session of the uploader login on one installation, across every process that signs
 *   in as it
 * @guards publishes past the login's CONNECTION LIMIT, each refused by the server (53300) rather
 *   than queued, which a loader that counted its writers by the machine's processors (64 here) met
 *   against the 10 it was installed with, and the shared PlanetScale server's max_connections the
 *   installation's logins together are held within
 * @measure PlanetScale's timed sample of publishes through the login at 1, 4, 16 and 18 writers:
 *   items a second at each and a publish's latency at p99, by Little's law the busy sessions; today's
 *   inputs are estimates and a measurement on another host (QTI-service's sizing: about 360k live
 *   publishes a day, a tenfold peak of 42 a second at about 50 ms p99, about 2 busy, a pool of 2 a
 *   task times 9 tasks; BULK-LOAD's 223 items a second from 16 writers on metis-box against its
 *   local PostgreSQL, which a remote server's round trip and vCPUs make no bound for production)
 * @origin QTI-service's Little's-law sizing of its installation (2026-12-11), ruled provisional by
 *   CONCURRENCY-AUDIT, its inputs estimates
 * @recorded 2026-12-11
 */
export const uploaderConnections = 18;

/**
 * How many processes open an installation's logins at once: a positive safe integer, the one
 * type a process's share is divided by, so no share is of none or of a part of a process.
 */
export const Processes = Schema.Number.check(
  Schema.makeFilter((processes: number) => Number.isSafeInteger(processes) && processes >= 1, {
    message:
      "Set QTI_PIE_PG_PROCESSES to the number of processes that open this installation's logins at once, a positive integer: 1 for the command line",
  }),
).pipe(Schema.brand("Processes"));

/**
 * A count of processes ({@link Processes}).
 */
export type Processes = typeof Processes.Type;

/**
 * The processes that open an installation's logins at once, `QTI_PIE_PG_PROCESSES`
 * ({@link Processes}): 1 for the command line, one per worker for a test run.
 */
export const sharingProcesses = Config.schema(
  Schema.NumberFromString.pipe(Schema.decodeTo(Processes)),
  "QTI_PIE_PG_PROCESSES",
);

/**
 * The processes `QTI_PIE_PG_PROCESSES` names are more than a login's connection limit, so no share
 * of it holds a session.
 */
export class PoolShareRefused extends Schema.TaggedError<PoolShareRefused>()("PoolShareRefused", {
  connections: Schema.Number,
  login: Schema.String,
  processes: Schema.Number,
}) {
  /**
   * The login, its limit, the processes, and how to bring them within it.
   */
  override get message(): string {
    return `The login ${this.login} admits ${String(this.connections)} sessions at once, fewer than the ${String(this.processes)} processes QTI_PIE_PG_PROCESSES says open it, so no process has a session of its own. Run at most ${String(this.connections)} processes against this installation and set QTI_PIE_PG_PROCESSES to their number, or install the login with a larger connection limit.`;
  }
}

/**
 * A login's pool in this process: grizzle's kept `PoolBounds`, one of `instances` processes, and
 * the sessions it opens at most, the share grizzle derives from them (⌊connections ÷ instances⌋),
 * which a process's own concurrency reads.
 */
export interface LoginPool {
  /**
   * The pool grizzle's `DbLayer.make` takes.
   */
  readonly pool: Extract<gRuntime.PoolBounds, { readonly kind: "kept" }>;
  /**
   * The sessions it opens at most.
   */
  readonly sessions: number;
}

/**
 * The pool of a login in this process: kept, one of the processes that open the login at once,
 * its sessions the login's connection limit divided by them, rounded down, as grizzle divides it.
 *
 * @param login - The login, its name and its connection limit.
 * @param login.connections - Its connection limit.
 * @param login.name - Its name.
 * @param processes - The processes that open it at once.
 * @returns The pool, or the refusal where the processes are more than the limit.
 */
export const poolShareOf = (
  login: { readonly connections: number; readonly name: string },
  processes: Processes,
): Effect.Effect<LoginPool, PoolShareRefused> => {
  const sessions = Math.floor(login.connections / processes);

  return sessions >= 1
    ? Effect.succeed<LoginPool>({ pool: { instances: processes, kind: "kept" }, sessions })
    : Effect.fail(
        new PoolShareRefused({ connections: login.connections, login: login.name, processes }),
      );
};

/**
 * The pool of a login in this process, its share of the login's limit by
 * `QTI_PIE_PG_PROCESSES` ({@link poolShareOf}).
 *
 * @param login - The login, its name and its connection limit.
 * @param login.connections - Its connection limit.
 * @param login.name - Its name.
 * @returns The pool.
 */
export const loginPoolOf = (login: { readonly connections: number; readonly name: string }) =>
  Effect.flatMap(sharingProcesses, (processes) => poolShareOf(login, processes));
