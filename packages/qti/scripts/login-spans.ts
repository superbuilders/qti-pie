/**
 * The server's own account of every transaction a run's logins make: for each grizzle login's
 * backend whose role starts with `LOGIN_SPANS_PREFIX` (a test run's `qtitest_…`, a lane's
 * `edullm_<lane>`), in every database of the server, the span from its `xact_start`, the instant
 * PostgreSQL began the transaction, to the `state_change` at which it went idle after COMMIT or
 * ROLLBACK: the time `transaction_timeout` measures and a login's `sla` bounds. It looks at
 * `pg_stat_activity` again and again while a suite, a corpus import or a harness drives the logins
 * (`#qti-history/sla/measure.ts` drives Timeback's worst calls), and appends one JSON line a
 * transaction it saw begin and end to `LOGIN_SPANS_OUT`: the role (whose last `__` part is the
 * login), the database, the span in milliseconds and the first statement it saw. A transaction
 * shorter than one look may go unseen; the longest, which an `sla` is set from, never do. It runs
 * as the machine's user, who reads every backend's start and state, until it is stopped.
 *
 * Run: `LOGIN_SPANS_PREFIX=qtitest_ LOGIN_SPANS_OUT=<file> node --disable-proto=delete
 * scripts/login-spans.ts`, with libpq's `PGHOST`, `PGPORT` and `PGSSLROOTCERT` naming the server.
 *
 * @module
 * @see {@link https://www.postgresql.org/docs/19/monitoring-stats.html#MONITORING-PG-STAT-ACTIVITY-VIEW | pg_stat_activity}
 */
import { appendFileSync } from "node:fs";
import { userInfo } from "node:os";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import { Config, Effect } from "effect";
import { Client } from "pg";

/**
 * One look at a backend, its times in microseconds since the epoch by the server's clock.
 */
interface Look {
  readonly datname: string;
  readonly pid: number;
  readonly query: string;
  readonly stateChange: number | null;
  readonly usename: string;
  readonly xactStart: number | null;
}

/**
 * A transaction seen open: its start and the first statement seen in it.
 */
interface Open {
  readonly datname: string;
  readonly query: string;
  readonly usename: string;
  readonly xactStart: number;
}

/**
 * Every client backend of the prefix's roles, on every database.
 */
const lookSql = `SELECT pid, usename, datname, left(query, 200) AS query,
  (EXTRACT(EPOCH FROM xact_start) * 1000000)::float8 AS "xactStart",
  (EXTRACT(EPOCH FROM state_change) * 1000000)::float8 AS "stateChange"
  FROM pg_catalog.pg_stat_activity
  WHERE backend_type = 'client backend' AND starts_with(usename, $1)`;

/**
 * Watch the prefix's backends and append each transaction seen whole.
 */
const watch = Effect.gen(function* watchSpans() {
  const prefix = yield* Config.String("LOGIN_SPANS_PREFIX");
  const out = yield* Config.String("LOGIN_SPANS_OUT");
  const client = new Client({ database: "postgres", user: userInfo().username });
  yield* Effect.acquireRelease(
    Effect.promise(() => client.connect()),
    () => Effect.promise(() => client.end()),
  );
  const open = new Map<number, Open>();
  for (;;) {
    const looks = (yield* Effect.promise(() => client.query<Look>(lookSql, [prefix]))).rows;
    const seen = new Set<number>();
    for (const look of looks) {
      seen.add(look.pid);
      const held = open.get(look.pid);
      const ended =
        held !== undefined && (look.xactStart === null || look.xactStart !== held.xactStart);
      if (held !== undefined && ended && look.xactStart === null && look.stateChange !== null) {
        appendFileSync(
          out,
          `${JSON.stringify({
            database: held.datname,
            ms: (look.stateChange - held.xactStart) / 1000,
            query: held.query,
            role: held.usename,
            start: held.xactStart,
          })}\n`,
        );
      }
      if (ended) {
        open.delete(look.pid);
      }
      if (look.xactStart !== null && !open.has(look.pid)) {
        open.set(look.pid, {
          datname: look.datname,
          query: look.query,
          usename: look.usename,
          xactStart: look.xactStart,
        });
      }
    }
    for (const pid of open.keys()) {
      if (!seen.has(pid)) {
        open.delete(pid);
      }
    }
  }
}).pipe(Effect.scoped);

if (import.meta.main) {
  NodeRuntime.runMain(watch);
}
