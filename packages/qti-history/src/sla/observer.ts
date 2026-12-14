/**
 * The server's own account of one call of a login, read by a second session as the installation's
 * owner, which `scripts/db.sh` makes a member of every role it makes (`createrole_self_grant`
 * `inherit`), so it reads the login's backends in `pg_stat_activity` and their own statistics, on
 * the machine's server and on a managed one alike, with no grant of its own:
 *
 * - **The transaction's span**: from the backend's `xact_start`, the instant PostgreSQL began the
 *   call's transaction, which its first statement opens, to the `state_change` at which it went
 *   idle after COMMIT. That is what `transaction_timeout` measures from and what a login's `sla`
 *   bounds. The observer looks while the call runs and keeps the first `xact_start` it sees that
 *   began after it started looking; a call too short to be seen in a transaction has no span
 *   (`undefined`), and its last statement's span, `query_start` to `state_change`, stands beside
 *   it.
 * - **Its WAL**: the backend's `pg_stat_get_backend_wal` records, full-page images and bytes before
 *   and after the call, which PostgreSQL 19 counts per backend, so no other session of a shared
 *   server is counted. A backend flushes its counts to shared memory when it has been idle for its
 *   stats interval, so the observer waits until two looks agree.
 *
 * @module
 * @see {@link https://www.postgresql.org/docs/19/monitoring-stats.html#MONITORING-PG-STAT-ACTIVITY-VIEW | pg_stat_activity}
 * @see {@link https://www.postgresql.org/docs/19/monitoring-stats.html#MONITORING-STATS-BACKEND-FUNCS-TABLE | pg_stat_get_backend_wal}
 */
import { Deferred, Duration, Effect, Fiber, Ref, Schedule } from "effect";
import type { Client } from "pg";

/**
 * One look at a login's backend, its times in microseconds since the epoch by the server's clock.
 */
interface Look {
  readonly pid: number;
  readonly queryStart: number | null;
  readonly stateChange: number | null;
  readonly xactStart: number | null;
}

/**
 * A backend's WAL counts, as `pg_stat_get_backend_wal` gives them.
 */
export interface WalCounts {
  readonly bytes: number;
  readonly fpi: number;
  readonly records: number;
}

/**
 * What the server saw of one call: its transaction's span, where the observer saw it in its
 * transaction, its last statement's span, in milliseconds, and the WAL its backend wrote.
 */
export interface ServerSpan {
  readonly lastStatementMs: number;
  readonly transactionMs: number | undefined;
  readonly wal: WalCounts | undefined;
}

/**
 * The look a call is observed by: the login's one backend in this database (the harness opens each
 * measured login with a pool of one session), the server's clock read in the same look.
 */
const lookSql = `SELECT pid,
  (EXTRACT(EPOCH FROM xact_start) * 1000000)::float8 AS "xactStart",
  (EXTRACT(EPOCH FROM query_start) * 1000000)::float8 AS "queryStart",
  (EXTRACT(EPOCH FROM state_change) * 1000000)::float8 AS "stateChange"
  FROM pg_catalog.pg_stat_activity
  WHERE usename = $1 AND datname = pg_catalog.current_database() AND backend_type = 'client backend'`;

/**
 * The server's clock now, in microseconds since the epoch.
 */
const nowSql = `SELECT (EXTRACT(EPOCH FROM pg_catalog.clock_timestamp()) * 1000000)::float8 AS now`;

/**
 * The look of one backend's WAL counts.
 */
const walSql = `SELECT wal_records::float8 AS records, wal_fpi::float8 AS fpi, wal_bytes::float8 AS bytes
  FROM pg_catalog.pg_stat_get_backend_wal($1)`;

/**
 * Read the login's backends once.
 *
 * @param client - The owner's session.
 * @param role - The login's PostgreSQL role.
 * @returns Its backends in this database.
 */
const lookAt = (client: Client, role: string) =>
  Effect.map(
    Effect.promise(() => client.query<Look>(lookSql, [role])),
    (result) => result.rows,
  );

/**
 * Read a backend's WAL counts.
 *
 * @param client - The owner's session.
 * @param pid - The backend.
 * @returns Its counts.
 */
const walOf = (client: Client, pid: number) =>
  Effect.map(
    Effect.promise(() => client.query<WalCounts>(walSql, [pid])),
    (result): WalCounts => result.rows[0] ?? { bytes: 0, fpi: 0, records: 0 },
  );

/**
 * Read a backend's WAL counts once they have settled: the backend flushes them when it has been
 * idle for its stats interval, so two looks a flush interval apart agree only once it has.
 *
 * @param client - The owner's session.
 * @param pid - The backend.
 * @returns Its settled counts.
 */
const settledWalOf = (client: Client, pid: number) =>
  Effect.gen(function* settledWal() {
    let before = yield* walOf(client, pid);
    for (;;) {
      yield* Effect.sleep(flushWait);
      const after = yield* walOf(client, pid);
      if (after.bytes === before.bytes && after.records === before.records) {
        return after;
      }
      before = after;
    }
  });

/**
 * How long the observer waits between two looks at a backend's WAL counts: longer than the
 * interval at which an idle backend flushes its statistics, so a flush lands between them.
 *
 * @limitKind derived
 * @owner the SLA harness's observer (`settledWalOf`)
 * @unit milliseconds
 * @scope each wait between two looks at one backend's WAL counts
 * @derivation an idle backend calls pgstat_report_stat() again after PGSTAT_IDLE_INTERVAL, 10,000
 *   ms ("when to call pgstat_report_stat() again, even when idle"), and a non-forced flush waits at
 *   least PGSTAT_MIN_INTERVAL, 1,000 ms, since the last; a wait past their sum always spans a flush
 *   (https://github.com/postgres/postgres/blob/REL_19_0/src/backend/utils/activity/pgstat.c#L127-L131,
 *   verified 2026-12-11)
 * @from PostgreSQL 19.0's PGSTAT_IDLE_INTERVAL and PGSTAT_MIN_INTERVAL
 */
const flushWait = Duration.millis(10_000 + 1_000);

/**
 * Measure a call as the server saw it: look at the login's backends while the call runs, keeping
 * each backend's first transaction start that began after the looks did, then read the backend the
 * call left idle last, its transaction's span from that start to its idle, with its WAL when
 * asked. The call's own wall time is the client's, of the call alone.
 *
 * @param client - The owner's session, connected.
 * @param role - The login's PostgreSQL role.
 * @param call - The call, through a login opened with a pool of one session, already opened once.
 * @param wal - Whether to read the call's WAL, which waits for the backend's statistics flush.
 * @returns The call's wall time and its server span.
 */
export const observed = <A, E, R>(
  client: Client,
  role: string,
  call: Effect.Effect<A, E, R>,
  wal: boolean,
) =>
  Effect.gen(function* observedCall() {
    const before = yield* lookAt(client, role);
    const walBefore = new Map<number, WalCounts>();
    if (wal) {
      for (const look of before) {
        walBefore.set(look.pid, yield* settledWalOf(client, look.pid));
      }
    }
    const startedLooking = yield* Effect.map(
      Effect.promise(() => client.query<{ now: number }>(nowSql)),
      (result) => result.rows[0]?.now ?? 0,
    );
    const starts = yield* Ref.make<ReadonlyMap<number, number>>(new Map());
    const looking = yield* Deferred.make<boolean>();
    const watcher = yield* Effect.forkChild(
      Effect.repeat(
        Effect.flatMap(
          Effect.tap(lookAt(client, role), () => Deferred.succeed(looking, true)),
          (looks) =>
            Ref.update(starts, (kept) => {
              const next = new Map(kept);
              for (const look of looks) {
                if (
                  !next.has(look.pid) &&
                  look.xactStart !== null &&
                  look.xactStart >= startedLooking
                ) {
                  next.set(look.pid, look.xactStart);
                }
              }

              return next;
            }),
        ),
        Schedule.forever,
      ),
    );
    yield* Deferred.await(looking);
    const [elapsed] = yield* Effect.timed(call);
    yield* Fiber.interrupt(watcher);
    const after = (yield* lookAt(client, role)).toSorted(
      (left, right) => (right.stateChange ?? 0) - (left.stateChange ?? 0),
    )[0];
    const start = after === undefined ? undefined : (yield* Ref.get(starts)).get(after.pid);
    const end = after?.stateChange ?? null;
    const walStart = after === undefined ? undefined : walBefore.get(after.pid);
    const walAfter =
      walStart !== undefined && after !== undefined
        ? yield* settledWalOf(client, after.pid)
        : undefined;
    const span: ServerSpan = {
      lastStatementMs:
        end === null || after?.queryStart == null ? Number.NaN : (end - after.queryStart) / 1000,
      transactionMs: start === undefined || end === null ? undefined : (end - start) / 1000,
      wal:
        walStart === undefined || walAfter === undefined
          ? undefined
          : {
              bytes: walAfter.bytes - walStart.bytes,
              fpi: walAfter.fpi - walStart.fpi,
              records: walAfter.records - walStart.records,
            },
    };

    return { span, wallMs: Duration.toMillis(elapsed) };
  });
