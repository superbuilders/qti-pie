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
 *   among them, before and after), an exact count no load moves.
 * - **Waits**, beside them: the backend's wait events sampled while the action runs (Lock, LWLock, IO
 *   and the rest), which on one client should be none but the client's own reads; a lock on the
 *   child's own unit would show here.
 * - The wall time, and pg_stat_statements' planning and execution times, for reading beside the CPU.
 *
 * @module
 */
import { performance } from "node:perf_hooks";
import type { Cause } from "effect";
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
 * The part of a measurement a watchdog stopped: the preparation, past the composition's call bar,
 * or the warming, past it too, so the action's own call was never reached; or the action's own
 * calls, past the action's bar, so the action never finished.
 */
const StoppedPart = Schema.Literals(["act", "prepare", "warm"]);

/**
 * The part of a measurement a watchdog stopped.
 */
export type StoppedPart = typeof StoppedPart.Type;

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
 * session.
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
}

/**
 * Pg_stat_statements' sums over a database's top-level statements.
 */
interface StatementSums {
  readonly calls: number;
  readonly pages: number;
  readonly planMs: number;
  readonly execMs: number;
}

/**
 * A student action measured at one population: every call of its preparation, its warming and its
 * own completed. `size` is the population's, in multiples of 1x.
 */
const MeasuredRecord = Schema.Struct({
  action: Schema.String,
  child: Schema.String,
  /**
   * The backend's on-CPU milliseconds over the action: from its fork to the action's end for a cold
   * action, from the warming call's end to the action's for a warm one. The verdict's database
   * time.
   */
  cpuMs: Schema.Number,
  execMs: Schema.Number,
  kind: Schema.Literal("measured"),
  load: Schema.Number,
  /**
   * Pages the action's statements hit or read, shared and local.
   */
  pages: Schema.Number,
  pid: Schema.Number,
  planMs: Schema.Number,
  /**
   * The backend's milliseconds waiting on a run queue over the same span.
   */
  queuedMs: Schema.Number,
  samples: Schema.Number,
  size: Schema.Number,
  statements: Schema.Number,
  /**
   * The sampler's count of the backend's wait events while the action ran, by type.
   */
  waits: Schema.Record(Schema.String, Schema.Number),
  /**
   * The client's milliseconds from the first call to the last call's answer.
   */
  wallMs: Schema.Number,
});

/**
 * A student action whose measurement a watchdog stopped, over its bar whatever else is true: the
 * part and the call stopped and the call's CPU at the stop, and nothing measured, for in the
 * preparation or the warming the action never ran, and in its own calls it never finished.
 */
const StoppedRecord = Schema.Struct({
  action: Schema.String,
  call: Schema.String,
  child: Schema.String,
  /**
   * The stopped call's backend's on-CPU milliseconds at the stop: from the call's start (its
   * backend's fork where it connects it) in the preparation or the warming; over the action's own
   * calls, as a measured record's, in the action.
   */
  cpuMs: Schema.Number,
  during: StoppedPart,
  kind: Schema.Literal("stopped"),
  load: Schema.Number,
  size: Schema.Number,
});

/**
 * A student action whose measurement a watchdog stopped.
 */
export type StoppedRecord = typeof StoppedRecord.Type;

/**
 * One student action at one population, as its measurement ended: measured, every call completed,
 * or stopped by a watchdog, of which only the stop is known.
 */
export const ActionRecord = Schema.Union([MeasuredRecord, StoppedRecord]);

/**
 * One student action at one population, as its measurement ended.
 */
export type ActionRecord = typeof ActionRecord.Type;

/**
 * The record of a stop: what is known of a stopped measurement, and nothing else.
 *
 * @param measured - The action, the population's size and the child.
 * @param stop - The stop.
 * @param load - The machine's load at the stop's record.
 * @returns The record.
 */
export const stoppedRecordOf = (
  measured: { readonly action: string; readonly size: number; readonly child: string },
  stop: StopAt,
  load: number,
): StoppedRecord => ({
  action: measured.action,
  call: stop.call,
  child: measured.child,
  cpuMs: stop.cpuMs,
  during: stop.during,
  kind: "stopped",
  load,
  size: measured.size,
});

/**
 * The sums now: one row, as an aggregate with no grouping always answers.
 *
 * @param statistics - The statistics session.
 * @param database - The installation's database.
 * @returns The sums.
 */
const sumsOf = (statistics: pg.Client, database: string) =>
  Effect.promise(() =>
    statistics.query<{
      readonly calls: string;
      readonly pages: string;
      readonly plan: number;
      readonly exec: number;
    }>(
      `SELECT coalesce(sum(calls), 0) AS calls,
              coalesce(sum(shared_blks_hit + shared_blks_read + local_blks_hit + local_blks_read), 0) AS pages,
              coalesce(sum(total_plan_time), 0)::float8 AS plan, coalesce(sum(total_exec_time), 0)::float8 AS exec
         FROM pg_stat_statements WHERE toplevel AND dbid = (SELECT oid FROM pg_database WHERE datname = $1)`,
      [database],
    ),
  ).pipe(
    Effect.flatMap(({ rows }) => Effect.orDie(Effect.fromNullishOr(rows[0]))),
    Effect.map((row): StatementSums => ({
      calls: Number(row.calls),
      execMs: row.exec,
      pages: Number(row.pages),
      planMs: row.plan,
    })),
  );

/**
 * The login role's client backends now but the run's preparation's (`except`): the measurement's
 * one, if it has connected.
 *
 * @param statistics - The statistics session.
 * @param role - The login's PostgreSQL role.
 * @param except - The preparation's backends, which the measurement never times.
 * @returns Each backend's state and wait event.
 */
const backendOf = async (statistics: pg.Client, role: string, except: ReadonlySet<number>) => {
  const answered = await statistics.query<{
    readonly pid: number;
    readonly state: string | null;
    readonly wait: string | null;
  }>(
    "SELECT pid, state, wait_event_type AS wait FROM pg_stat_activity WHERE usename = $1 AND backend_type = 'client backend'",
    [role],
  );

  return answered.rows.filter(({ pid }) => !except.has(pid));
};

/**
 * No backend set apart: the preparation's own lookups, which run before the measurement connects.
 */
const noBackends: ReadonlySet<number> = new Set();

/**
 * A part of a measurement as it ended: its value, or the record of the stop that ended it.
 */
type Part<A> =
  | { readonly kind: "done"; readonly value: A }
  | { readonly kind: "stopped"; readonly record: StoppedRecord };

/**
 * The stop a watchdog made, where it made one.
 */
export interface StopAt {
  readonly during: StoppedPart;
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
    except: ReadonlySet<number>,
    stopped: (stop: StopAt) => void,
  ): CallWatcher =>
  (call, effect) =>
    Effect.gen(function* watchedCall() {
      const [present] = yield* Effect.promise(() =>
        backendOf(subject.statistics, subject.loginRole, except),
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
              const rows = await backendOf(subject.statistics, subject.loginRole, except);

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
 * One student action measured at one population (see the module's header): the child readied on a
 * connection of its own, then the action on a fresh one. Every call of the preparation and the
 * warming is held to `callBarMs` of its backend's CPU, and the action's own calls together to the
 * action's bar, each stopped past it (a {@link StoppedRecord}), so a measurement takes at most about
 * its bars. A call of either that fails otherwise, a write not accepted with its effect among them,
 * fails the measurement, naming the action: a timing of nothing is never a record.
 *
 * @param subject - What it measures in.
 * @param action - The action.
 * @param size - The population's size, in multiples of 1x.
 * @param child - The fresh child, whom nothing before held.
 * @param callBarMs - The bar each call of the preparation and the warming is held to.
 * @param preparation - The run's preparation connection, long-lived, as a warm server's: setup is
 *   not what is measured, so a preparation call is a warm one, and one over the call bar there is
 *   pathological.
 * @returns The action's record.
 */
export const measureAction = <R, E>(
  subject: ActionsSubject<R, E>,
  action: StudentAction<R>,
  size: number,
  child: string,
  callBarMs: number,
  preparation: Context.Context<R>,
): Effect.Effect<ActionRecord, ActionMeasureFailed | E> =>
  Effect.gen(function* measureActionAt() {
    let stop: StopAt | undefined;
    const stopped = (at: StopAt) => {
      stop = at;
    };
    const stoppedRecord = (at: StopAt): StoppedRecord =>
      stoppedRecordOf({ action: action.name, child, size }, at, loadNow());
    /**
     * A part's failure as the measurement's: its stop's record where its watchdog stopped it,
     * else the failure.
     */
    const stoppedOr = <A, X>(cause: Cause.Cause<X>): Effect.Effect<Part<A>, X> =>
      stop === undefined
        ? Effect.failCause(cause)
        : Effect.succeed({ kind: "stopped", record: stoppedRecord(stop) });
    /**
     * A part's outcome: its value, or the stop that ended it.
     */
    const orStopped = <A, X>(part: Effect.Effect<A, X>): Effect.Effect<Part<A>, X> =>
      Effect.exit(part).pipe(
        Effect.flatMap((exit): Effect.Effect<Part<A>, X> =>
          Exit.isSuccess(exit)
            ? Effect.succeed({ kind: "done", value: exit.value })
            : stoppedOr<A, X>(exit.cause),
        ),
      );
    const prepared = yield* orStopped(
      Effect.provide(
        Effect.provideService(
          action.prepare(child),
          CallWatch,
          watcherOf(subject, callBarMs, "prepare", noBackends, stopped),
        ),
        preparation,
      ),
    );

    if (prepared.kind === "stopped") {
      return prepared.record;
    }

    const preparing = new Set(
      (yield* Effect.promise(() =>
        backendOf(subject.statistics, subject.loginRole, noBackends),
      )).map(({ pid }) => pid),
    );

    const readied = prepared.value;

    return yield* Effect.scoped(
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
                    watcherOf(subject, callBarMs, "warm", preparing, stopped),
                  ),
                  context,
                ),
                Effect.promise(() => backendOf(subject.statistics, subject.loginRole, preparing)),
              ),
          }),
        );

        if (warming.kind === "stopped") {
          return warming.record;
        }

        const warmed = warming.value;
        const from =
          warmed[0] === undefined ? { cpuNs: 0, queuedNs: 0 } : scheduledOf(warmed[0].pid);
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
          void backendOf(subject.statistics, subject.loginRole, preparing).then((rows) => {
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
          backendOf(subject.statistics, subject.loginRole, preparing),
        );
        const [backend] = backends;

        if (backend === undefined || backends.length > 1) {
          return yield* Effect.fail(
            new ActionMeasureFailed({
              action: action.name,
              cause: `the login role ${subject.loginRole} holds ${String(backends.length)} backends besides the preparation's, where the action's pool of one holds one`,
            }),
          );
        }

        const scheduled = scheduledOf(backend.pid);
        const cpuMs = cpuMsBetween(from, scheduled);

        if (acted.kind === "stopped") {
          return stoppedRecordOf(
            { action: action.name, child, size },
            { call: acted.call, cpuMs, during: "act" },
            loadNow(),
          );
        }

        const after = yield* sumsOf(subject.statistics, subject.database);

        return {
          action: action.name,
          child,
          cpuMs,
          execMs: after.execMs - before.execMs,
          kind: "measured",
          load: loadNow(),
          pages: after.pages - before.pages,
          pid: backend.pid,
          planMs: after.planMs - before.planMs,
          queuedMs: queuedMsBetween(from, scheduled),
          samples,
          size,
          statements: after.calls - before.calls,
          waits: Object.fromEntries(waits),
          wallMs,
        } satisfies ActionRecord;
      }),
    );
  }).pipe(
    Effect.mapError((failure) =>
      failure instanceof StudentCallFailed
        ? new ActionMeasureFailed({ action: action.name, cause: failure.message })
        : failure,
    ),
  );
