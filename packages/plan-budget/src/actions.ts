/**
 * The second check: each student action, timed on a fresh connection.
 *
 * A consumer declares its composition's student actions ({@link StudentAction}): the calls one
 * child's action makes through the composition's own login, as its application makes them, and the
 * calls that ready a fresh child for it. The measurement readies the child on a connection of its
 * own, which it then closes, and runs the action on a new layer whose pool holds one session, so
 * the action is the first thing its backend does: its catalog caches are cold and its generic plans
 * are made by its own statements, as a child's first action on a fresh connection makes them. An
 * action measured warm is its backend's second: the call that warms it (`warmedBy`) comes first, on
 * the same session, and only the action after it is timed.
 *
 * What it reads, every number the server's own:
 *
 * - **Database time**, the verdict: the action's backend's on-CPU time from its fork to the action's
 *   end, read from the scheduler (`/proc/<pid>/schedstat`), which leaves out the time the backend
 *   waited on a run queue, so the machine's other jobs move it far less than its wall time. It
 *   counts the connection's own start (its TLS, its sign-in, its session's settings): a fresh
 *   connection is the action's to pay for.
 * - **Pages touched**, the growth's measure: every buffer the action's statements hit or read, shared
 *   and local (pg_stat_statements' top-level statements of the database, the deferred judge's parts
 *   among them, read once the action ends, the extension's entries reset just before it, after its
 *   warming call), an exact count no load moves; with the extension's `track_planning` on, its
 *   planning's buffers among them. The reset leaves the cluster one action's entries to hold, never
 *   a run's, which the installation bounds (`#plan-budget/statements.ts`); a measurement over which
 *   the extension evicted entries still fails, since an evicted statement's pages leave the sums.
 * - **Statements planned**, and their bytes: every statement the action's backend planned, at any
 *   level where the database tracks them all (`pg_stat_statements.track = all`), each its query's
 *   bytes, from the extension's `plans` before and after: what a fresh session's planning works
 *   through, which no cluster history moves.
 * - **Relation pages**: every block of the database's own relations, their tables, indexes and TOAST,
 *   the measured backend hit or read over its life (`pg_statio_user_tables`, before its connection
 *   and after its exit, when its statistics are flushed): its statements' own work, apart from the
 *   catalogs a fresh backend fills its caches from. Every action of a run is readied first, on a
 *   connection then closed, so no other backend's statistics land between the two readings.
 * - **Waits**, beside them: the backend's wait events sampled while the action runs (Lock, LWLock, IO
 *   and the rest), which on one client should be none but the client's own reads; a lock on the
 *   child's own unit would show here.
 * - The wall time, and pg_stat_statements' planning and execution times, for reading beside the CPU.
 *
 * @module
 */
import { performance } from "node:perf_hooks";
import { Context, Effect, Exit, Layer, Option, Schema } from "effect";
import type pg from "pg";
import {
  cancelPast,
  cpuMsBetween,
  loadNow,
  queuedMsBetween,
  scheduledOf,
} from "#plan-budget/backend.ts";
import type { Scheduled } from "#plan-budget/backend.ts";

/**
 * How often the wait sampler reads the action's backend's wait event.
 *
 * @limitKind provisional
 * @owner the planning budget's second check (#plan-budget/actions.ts)
 * @unit milliseconds
 * @scope each measured action, while it runs
 * @guards a wait shorter than the period, which the sampler may miss
 * @measure the shortest lock wait a child's action meets under the borrow model, and keep the period below it
 * @origin set with the sampler, 2026-11-23, with no evidence
 * @recorded 2026-11-23
 */
const sampleEveryMs = 1;

/**
 * How often a call's watchdog reads its backend's CPU: the cancellation lands at most this late
 * past the bar, plus the cancel's own round trip.
 *
 * @limitKind provisional
 * @owner the second check's call watchdog (#plan-budget/actions.ts)
 * @unit milliseconds
 * @scope each call of a measured action's preparation and warming, while it runs
 * @guards a call that runs minutes past its bar, which the measurement would otherwise wait out
 * @measure the overshoot of stopped calls past the bar (their CPU at the stop less the bar), kept a small share of it
 * @origin set with the watchdog, 2026-11-24, as the planning watchdog's period, with no evidence
 * @recorded 2026-11-24
 */
const watchEveryMs = 2;

/**
 * Where a measurement ended: every call completed, or a call stopped by its watchdog, past its bar
 * on a CPU: in the preparation or the warming, a call over the composition's call bar, so the
 * action's own call was never reached, or the action's own calls over the action's bar. A stopped
 * measurement is over its bar whatever its other numbers say.
 */
export type Ended =
  | { readonly kind: "completed" }
  | {
      readonly kind: "stopped";
      readonly during: "act" | "prepare" | "warm";
      readonly call: string;
      readonly cpuMs: number;
    };

/**
 * How a call a declaration makes is run: as it is outside a measurement (a seed, a publish); inside
 * a measurement's preparation and warming, watched by the call's backend's CPU from the call's
 * start and stopped past the composition's call bar (`measureAction`). Every call a declaration
 * makes goes through `read`, `accepted`, `acceptedOrHeld` or `wrote` (#plan-budget/calls.ts), which
 * take it, so each is watched as one call, never statement by statement.
 */
export type CallWatcher = <A, E, R>(
  call: string,
  effect: Effect.Effect<A, E, R>,
) => Effect.Effect<A, E, R>;

/**
 * The call watcher in force: none outside a measurement.
 */
export const CallWatch = Context.Reference<CallWatcher>("plan-budget/CallWatch", {
  defaultValue: () => (_call, effect) => effect,
});

/**
 * One student action of a composition: its name, its bar where it is tighter than the general one,
 * and the calls that ready a fresh child for it, which answer the action's own calls on what they
 * readied ({@link Readied}).
 */
export interface StudentAction<R> {
  readonly name: string;
  readonly barMs: number;
  readonly prepare: (child: string) => Effect.Effect<Readied<R>, StudentCallFailed, R>;
}

/**
 * A student action's calls on the child its preparation readied, which may name what only the
 * preparation learned (a sitting's key, which the database stamps): the action, and the call its
 * connection makes before it where it is measured warm. That call is the action's own for a call
 * the browser repeats (the presence beacon); for a write, which the same arguments cannot repeat
 * (a second answer to a member is refused, a second attempt of a closed session writes nothing),
 * the same child's write before it (its answer to the member before, its attempt of another item).
 * None for an action measured cold, the first thing its connection does.
 */
export interface Readied<R> {
  readonly act: Effect.Effect<void, StudentCallFailed, R>;
  readonly warmedBy: Option.Option<Effect.Effect<void, StudentCallFailed, R>>;
}

/**
 * An action measured cold: the first thing its connection does.
 *
 * @param act - The action.
 * @returns Its readied calls.
 */
export const cold = <R>(act: Effect.Effect<void, StudentCallFailed, R>): Readied<R> => ({
  act,
  warmedBy: Option.none(),
});

/**
 * An action measured warm: on a connection that made `warmedBy` first.
 *
 * @param warmedBy - The call that warms the connection.
 * @param act - The action.
 * @returns Its readied calls.
 */
export const warm = <R>(
  warmedBy: Effect.Effect<void, StudentCallFailed, R>,
  act: Effect.Effect<void, StudentCallFailed, R>,
): Readied<R> => ({ act, warmedBy: Option.some(warmedBy) });

/**
 * A call a student action or its preparation made that its login refused, or that failed.
 */
export class StudentCallFailed extends Schema.TaggedError<StudentCallFailed>()(
  "StudentCallFailed",
  {
    call: Schema.String,
    outcome: Schema.String,
  },
) {
  /**
   * The call and its outcome.
   */
  override get message(): string {
    return `${this.call} was not accepted: ${this.outcome}`;
  }
}

/**
 * A measurement's failure outside the action's calls: the server's statistics or its process could
 * not be read.
 */
export class ActionMeasureFailed extends Schema.TaggedError<ActionMeasureFailed>()(
  "ActionMeasureFailed",
  {
    action: Schema.String,
    cause: Schema.Unknown,
  },
) {
  /**
   * The action and the cause.
   */
  override get message(): string {
    return `Measuring the student action ${this.action} failed: ${String(this.cause)}`;
  }
}

/**
 * What the second check measures in: the composition's login layer, made fresh for each connection,
 * the PostgreSQL role its sessions sign in as, by which its backend is found, and the statistics
 * sessions.
 */
export interface ActionsSubject<R, E> {
  readonly layer: () => Layer.Layer<R, E>;
  readonly loginRole: string;
  readonly database: string;
  /**
   * A superuser's session on the cluster's maintenance database, where pg_stat_statements' view
   * reads every database.
   */
  readonly statistics: pg.Client;
  /**
   * A superuser's session on the measured database, where its own relations' block counts are read
   * (`pg_statio_user_tables`).
   */
  readonly own: pg.Client;
}

/**
 * One pg_stat_statements entry of a database as a planning reading counts it: how often it was
 * planned, and its query's bytes.
 */
interface Planned {
  readonly plans: number;
  readonly bytes: number;
}

/**
 * Pg_stat_statements' reading of a database: its top-level statements' sums, the times the
 * extension has evicted entries to make room (`pg_stat_statements_info`), since an eviction
 * between two readings may take a statement the action ran, whose pages then leave the sums, and
 * each entry's planning, at every level the database tracks.
 */
interface StatementSums {
  readonly calls: number;
  readonly pages: number;
  readonly planMs: number;
  readonly execMs: number;
  readonly evictions: number;
  /**
   * The entries the extension holds, every database's, which its `pg_stat_statements.max` bounds.
   */
  readonly tracked: number;
  readonly planned: ReadonlyMap<string, Planned>;
}

/**
 * One student action's measurement at one population.
 */
export interface ActionRecord {
  readonly action: string;
  readonly scale: string;
  readonly child: string;
  /**
   * The backend's on-CPU milliseconds over the action: from its fork to the action's end for a cold
   * action, from the warming call's end to the action's for a warm one. The verdict's database
   * time.
   */
  readonly cpuMs: number;
  /**
   * The backend's milliseconds waiting on a run queue over the same span.
   */
  readonly queuedMs: number;
  /**
   * The client's milliseconds from the first call to the last call's answer.
   */
  readonly wallMs: number;
  /**
   * Pages the action's statements hit or read, shared and local.
   */
  readonly pages: number;
  readonly statements: number;
  readonly planMs: number;
  readonly execMs: number;
  /**
   * The statements the action's backend planned, at every level the database tracks, and their
   * queries' bytes, each counted once a planning.
   */
  readonly planned: number;
  readonly plannedBytes: number;
  /**
   * The blocks of the database's own relations, tables, indexes and TOAST, the measured backend hit
   * or read over its life: for a warm action, its warming call's among them.
   */
  readonly relationPages: number;
  /**
   * The entries pg_stat_statements held once the action ended, every one the action made since the
   * reset before it: at most the installation's statement bound (`#plan-budget/statements.ts`).
   */
  readonly tracked: number;
  /**
   * The sampler's count of the backend's wait events while the action ran, by type.
   */
  readonly waits: Readonly<Record<string, number>>;
  readonly samples: number;
  readonly load: number;
  readonly pid: number;
  /**
   * Where it ended; a stop in the preparation or the warming measured no action, its numbers the
   * stopped call's CPU and nothing else.
   */
  readonly ended: Ended;
}

/**
 * The reading now: every entry of the database, its top-level ones summed.
 *
 * @param statistics - The statistics session.
 * @param database - The installation's database.
 * @returns The reading.
 */
const sumsOf = (statistics: pg.Client, database: string) =>
  Effect.promise(async () => {
    const entries = await statistics.query<{
      readonly key: string;
      readonly toplevel: boolean;
      readonly calls: string;
      readonly pages: string;
      readonly plan: number;
      readonly exec: number;
      readonly plans: string;
      readonly bytes: number;
    }>(
      `SELECT s.userid::text || ':' || s.queryid::text || ':' || s.toplevel::text AS key, s.toplevel, s.calls,
              s.shared_blks_hit + s.shared_blks_read + s.local_blks_hit + s.local_blks_read AS pages,
              s.total_plan_time::float8 AS plan, s.total_exec_time::float8 AS exec, s.plans, octet_length(s.query) AS bytes
         FROM pg_stat_statements AS s WHERE s.dbid = (SELECT oid FROM pg_database WHERE datname = $1)`,
      [database],
    );
    const info = await statistics.query<{ readonly evictions: string; readonly tracked: string }>(
      "SELECT i.dealloc AS evictions, (SELECT count(*) FROM pg_stat_statements AS s) AS tracked FROM pg_stat_statements_info AS i",
    );
    const top = entries.rows.filter(({ toplevel }) => toplevel);

    return {
      calls: top.reduce((sum, row) => sum + Number(row.calls), 0),
      evictions: Number(info.rows[0]?.evictions ?? 0),
      execMs: top.reduce((sum, row) => sum + row.exec, 0),
      pages: top.reduce((sum, row) => sum + Number(row.pages), 0),
      planMs: top.reduce((sum, row) => sum + row.plan, 0),
      planned: new Map(
        entries.rows.map((row) => [row.key, { bytes: row.bytes, plans: Number(row.plans) }]),
      ),
      tracked: Number(info.rows[0]?.tracked ?? 0),
    } satisfies StatementSums;
  });

/**
 * What the entries planned between two readings: each planning's statement, and its bytes.
 *
 * @param before - The earlier reading.
 * @param after - The later reading.
 * @returns The statements planned and their bytes.
 */
const plannedBetween = (before: StatementSums, after: StatementSums) => {
  let bytes = 0;
  let statements = 0;

  for (const [key, entry] of after.planned) {
    const more = entry.plans - (before.planned.get(key)?.plans ?? 0);

    bytes += more * entry.bytes;
    statements += more;
  }

  return { bytes, statements };
};

/**
 * The blocks of the database's own relations hit or read now, as its statistics hold them: every
 * flushed backend's.
 *
 * @param own - A superuser's session on the database.
 * @returns The blocks.
 */
const relationPagesOf = (own: pg.Client) =>
  Effect.promise(() =>
    own.query<{ readonly pages: string }>(
      `SELECT coalesce(sum(coalesce(heap_blks_read, 0) + coalesce(heap_blks_hit, 0) + coalesce(idx_blks_read, 0)
              + coalesce(idx_blks_hit, 0) + coalesce(toast_blks_read, 0) + coalesce(toast_blks_hit, 0)
              + coalesce(tidx_blks_read, 0) + coalesce(tidx_blks_hit, 0)), 0) AS pages
         FROM pg_statio_user_tables`,
    ),
  ).pipe(Effect.map(({ rows }) => Number(rows[0]?.pages ?? 0)));

/**
 * Completes once none of a role's client backends is left: each has exited, and a backend's exit
 * flushes its statistics before its entry leaves the server's activity.
 *
 * @param statistics - The statistics session.
 * @param role - The login's PostgreSQL role.
 * @returns Completes once none is left.
 */
export const backendsGone = (statistics: pg.Client, role: string) =>
  Effect.repeat(
    Effect.promise(() =>
      statistics.query(
        "SELECT pid FROM pg_stat_activity WHERE usename = $1 AND backend_type = 'client backend'",
        [role],
      ),
    ),
    { until: ({ rows }) => rows.length === 0 },
  );

/**
 * The login role's client backends now: the preparation's while it readies, the measurement's once
 * it has connected, since every preparation's connection is closed, and its backend gone, before
 * any measurement connects.
 *
 * @param statistics - The statistics session.
 * @param role - The login's PostgreSQL role.
 * @returns Each backend's state and wait event.
 */
const backendOf = async (statistics: pg.Client, role: string) => {
  const answered = await statistics.query<{
    readonly pid: number;
    readonly state: string | null;
    readonly wait: string | null;
  }>(
    "SELECT pid, state, wait_event_type AS wait FROM pg_stat_activity WHERE usename = $1 AND backend_type = 'client backend'",
    [role],
  );

  return answered.rows;
};

/**
 * A part of a measurement as it ended: its value, or the record of the stop that ended it.
 */
export type Part<A> =
  | { readonly kind: "done"; readonly value: A }
  | { readonly kind: "stopped"; readonly record: ActionRecord };

/**
 * The stop a watchdog made, where it made one.
 */
interface StopAt {
  readonly during: "act" | "prepare" | "warm";
  readonly call: string;
  readonly cpuMs: number;
}

/**
 * A watcher that holds each call it runs to `limitMs` of its backend's CPU from the call's start
 * (from the backend's fork where the call is the one that connects it), checked every
 * `watchEveryMs` and cancelled past it; the stop is handed to `stopped`, and the cancelled call
 * fails as it fails.
 *
 * @param subject - What it measures in.
 * @param limitMs - The call bar.
 * @param during - The part of the measurement its calls are.
 * @param stopped - Takes the stop.
 * @returns The watcher.
 */
const watcherOf =
  <R, E>(
    subject: ActionsSubject<R, E>,
    limitMs: number,
    during: "prepare" | "warm",
    stopped: (stop: StopAt) => void,
  ): CallWatcher =>
  (call, effect) =>
    Effect.gen(function* watchedCall() {
      const [present] = yield* Effect.promise(() =>
        backendOf(subject.statistics, subject.loginRole),
      );
      const never: Scheduled = { cpuNs: 0, queuedNs: 0 };
      const since = present === undefined ? never : scheduledOf(present.pid);
      let pid = present?.pid;
      let finding = false;
      let done = false;
      const watch = setInterval(() => {
        if (done) {
          return;
        }

        if (pid === undefined) {
          if (!finding) {
            finding = true;
            void (async () => {
              const rows = await backendOf(subject.statistics, subject.loginRole);

              finding = false;
              pid = rows[0]?.pid;
            })();
          }

          return;
        }

        const ran = cancelPast(subject.statistics, pid, since, limitMs);

        if (ran !== undefined) {
          done = true;
          stopped({ call, cpuMs: ran, during });
        }
      }, watchEveryMs);

      return yield* effect.pipe(
        Effect.ensuring(
          Effect.sync(() => {
            clearInterval(watch);
          }),
        ),
      );
    });

/**
 * A measurement's stop: its record, every number but the stopped call's CPU none.
 *
 * @param action - The action.
 * @param scale - The population's label.
 * @param child - The child.
 * @param at - The stop.
 * @returns The record.
 */
const stoppedRecord = (action: string, scale: string, child: string, at: StopAt): ActionRecord => ({
  action,
  child,
  cpuMs: at.cpuMs,
  ended: { call: at.call, cpuMs: at.cpuMs, during: at.during, kind: "stopped" },
  execMs: 0,
  load: loadNow(),
  pages: 0,
  pid: 0,
  planMs: 0,
  planned: 0,
  plannedBytes: 0,
  queuedMs: 0,
  relationPages: 0,
  samples: 0,
  scale,
  statements: 0,
  tracked: 0,
  waits: {},
  wallMs: 0,
});

/**
 * A part's outcome: its value, or the stop that ended it, where its watchdog made one; any other
 * failure is the part's.
 *
 * @param part - The part.
 * @param stopOf - The stop its watchdog made, if any, read once the part has ended.
 * @param recordOf - The record of a stop.
 * @returns The outcome.
 */
const orStopped = <A, X>(
  part: Effect.Effect<A, X>,
  stopOf: () => StopAt | undefined,
  recordOf: (at: StopAt) => ActionRecord,
): Effect.Effect<Part<A>, X> =>
  Effect.exit(part).pipe(
    Effect.flatMap((exit): Effect.Effect<Part<A>, X> => {
      if (Exit.isSuccess(exit)) {
        return Effect.succeed({ kind: "done", value: exit.value });
      }

      const stop = stopOf();

      return stop === undefined
        ? Effect.failCause(exit.cause)
        : Effect.succeed({ kind: "stopped", record: recordOf(stop) });
    }),
  );

/**
 * One student action's child readied on the run's preparation connection, every call held to
 * `callBarMs` of its backend's CPU and stopped past it: its readied calls, or the stop's record. A
 * call that fails otherwise, a write not accepted with its effect among them, fails the readying,
 * naming the action.
 *
 * @param subject - What it measures in.
 * @param action - The action.
 * @param scale - The population's label.
 * @param child - The fresh child, whom nothing before held.
 * @param callBarMs - The bar each call is held to.
 * @param preparation - The preparation connection, as a warm server's: setup is not what is
 *   measured, so a preparation call is a warm one, and one over the call bar there is pathological.
 * @returns The readied calls, or the stop's record.
 */
export const prepareAction = <R, E>(
  subject: ActionsSubject<R, E>,
  action: StudentAction<R>,
  scale: string,
  child: string,
  callBarMs: number,
  preparation: Context.Context<R>,
): Effect.Effect<Part<Readied<R>>, ActionMeasureFailed> =>
  Effect.suspend(() => {
    let stop: StopAt | undefined;

    return orStopped(
      Effect.provide(
        Effect.provideService(
          action.prepare(child),
          CallWatch,
          watcherOf(subject, callBarMs, "prepare", (at) => {
            stop = at;
          }),
        ),
        preparation,
      ),
      () => stop,
      (at) => stoppedRecord(action.name, scale, child, at),
    );
  }).pipe(
    Effect.mapError((failure) =>
      failure instanceof StudentCallFailed
        ? new ActionMeasureFailed({ action: action.name, cause: failure.message })
        : failure,
    ),
  );

/**
 * One student action measured at one population (see the module's header), on its child readied
 * by {@link prepareAction} on a connection since closed, whose backend has exited: the action on a
 * fresh connection, its warming call first where it is measured warm. The warming call is held to
 * `callBarMs` of its backend's CPU, and the action's own calls together to the action's bar, each
 * stopped past it (`Ended`), so a measurement takes at most about its bars. A call that fails
 * otherwise fails the measurement, naming the action: a timing of nothing is never a record. Its
 * relation pages are read once its connection is closed and its backend has exited.
 *
 * @param subject - What it measures in.
 * @param action - The action.
 * @param scale - The population's label.
 * @param child - The readied child.
 * @param callBarMs - The bar the warming call is held to.
 * @param readied - Its readied calls.
 * @returns The action's record.
 */
export const measurePrepared = <R, E>(
  subject: ActionsSubject<R, E>,
  action: StudentAction<R>,
  scale: string,
  child: string,
  callBarMs: number,
  readied: Readied<R>,
): Effect.Effect<ActionRecord, ActionMeasureFailed | E> =>
  Effect.gen(function* measurePreparedAt() {
    let stop: StopAt | undefined;
    const relationsBefore = yield* relationPagesOf(subject.own);
    const measured = yield* Effect.scoped(
      Effect.gen(function* measuredAt() {
        const context = yield* Layer.build(subject.layer());
        const warming = yield* orStopped(
          Option.match(readied.warmedBy, {
            onNone: () => Effect.succeed([]),
            onSome: (warmer) =>
              Effect.andThen(
                Effect.provide(
                  Effect.provideService(
                    warmer,
                    CallWatch,
                    watcherOf(subject, callBarMs, "warm", (at) => {
                      stop = at;
                    }),
                  ),
                  context,
                ),
                Effect.promise(() => backendOf(subject.statistics, subject.loginRole)),
              ),
          }),
          () => stop,
          (at) => stoppedRecord(action.name, scale, child, at),
        );

        if (warming.kind === "stopped") {
          return warming;
        }

        const warmed = warming.value;
        const from =
          warmed[0] === undefined ? { cpuNs: 0, queuedNs: 0 } : scheduledOf(warmed[0].pid);
        yield* Effect.promise(() => subject.statistics.query("SELECT pg_stat_statements_reset()"));

        const before = yield* sumsOf(subject.statistics, subject.database);
        const waits = new Map<string, number>();
        let samples = 0;
        let sampling = false;
        let actStopMs: number | undefined;
        const sampler = setInterval(() => {
          if (sampling) {
            return;
          }

          sampling = true;
          void backendOf(subject.statistics, subject.loginRole).then((rows) => {
            sampling = false;

            for (const { pid, state, wait } of rows) {
              if (state === "active" || wait !== null) {
                samples += 1;
                waits.set(wait ?? "CPU", (waits.get(wait ?? "CPU") ?? 0) + 1);
              }

              actStopMs ??= cancelPast(subject.statistics, pid, from, action.barMs);
            }

            return rows.length;
          });
        }, sampleEveryMs);
        const started = performance.now();
        const acted = yield* Effect.provide(readied.act, context).pipe(
          Effect.map(() => ({ kind: "done" as const })),
          Effect.catch((error) =>
            actStopMs === undefined
              ? Effect.fail(error)
              : Effect.succeed({
                  call: error instanceof StudentCallFailed ? error.call : action.name,
                  kind: "stopped" as const,
                }),
          ),
          Effect.ensuring(
            Effect.sync(() => {
              clearInterval(sampler);
            }),
          ),
        );

        const wallMs = performance.now() - started;
        const backends = yield* Effect.promise(() =>
          backendOf(subject.statistics, subject.loginRole),
        );
        const [backend] = backends;

        if (backend === undefined || backends.length > 1) {
          return yield* Effect.fail(
            new ActionMeasureFailed({
              action: action.name,
              cause: `the login role ${subject.loginRole} holds ${String(backends.length)} backends, where the action's pool of one holds one`,
            }),
          );
        }

        const scheduled = scheduledOf(backend.pid);
        const after = yield* sumsOf(subject.statistics, subject.database);

        if (after.evictions !== before.evictions) {
          return yield* Effect.fail(
            new ActionMeasureFailed({
              action: action.name,
              cause: `pg_stat_statements evicted entries ${String(after.evictions - before.evictions)} times while the action ran, so its sums may lack statements it ran: the cluster's pg_stat_statements.max is below the installation's statement bound (#plan-budget/statements.ts), or the bound misses a kind of query`,
            }),
          );
        }

        const cpuMs = cpuMsBetween(from, scheduled);
        const planned = plannedBetween(before, after);

        return {
          kind: "done" as const,
          value: {
            action: action.name,
            child,
            cpuMs,
            ended:
              acted.kind === "done"
                ? { kind: "completed" }
                : { call: acted.call, cpuMs, during: "act", kind: "stopped" },
            execMs: after.execMs - before.execMs,
            load: loadNow(),
            pages: after.pages - before.pages,
            pid: backend.pid,
            planMs: after.planMs - before.planMs,
            planned: planned.statements,
            plannedBytes: planned.bytes,
            queuedMs: queuedMsBetween(from, scheduled),
            relationPages: 0,
            samples,
            scale,
            statements: after.calls - before.calls,
            tracked: after.tracked,
            waits: Object.fromEntries(waits),
            wallMs,
          } satisfies ActionRecord,
        };
      }),
    );

    yield* backendsGone(subject.statistics, subject.loginRole);

    if (measured.kind === "stopped") {
      return measured.record;
    }

    return {
      ...measured.value,
      relationPages: (yield* relationPagesOf(subject.own)) - relationsBefore,
    };
  }).pipe(
    Effect.mapError((failure) =>
      failure instanceof StudentCallFailed
        ? new ActionMeasureFailed({ action: action.name, cause: failure.message })
        : failure,
    ),
  );
