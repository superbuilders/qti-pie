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
 *   among them, before and after), an exact count no load moves, so a measurement over which
 *   pg_stat_statements evicted entries, its sums then short of them, is refused.
 * - **Waits**, beside them: the backend's wait events sampled while the action runs (Lock, LWLock, IO
 *   and the rest), which on one client should be none but the client's own reads; a lock on the
 *   child's own unit would show here.
 * - The wall time, and pg_stat_statements' planning and execution times, for reading beside the CPU.
 *
 * @module
 */
import { performance } from "node:perf_hooks";
import {
  Array as Arr,
  Context,
  Duration,
  Effect,
  Layer,
  Option,
  Record as Rec,
  Ref,
  Result,
  Schema,
} from "effect";
import {
  besideWatchdog,
  cancelled,
  cpuMsBetween,
  loadNow,
  pastLimit,
  queuedMsBetween,
  scheduledOf,
  watching,
} from "#plan-budget/backend.ts";
import type { Scheduled, Watch, WatchFailed } from "#plan-budget/backend.ts";
import { rowsOf } from "#plan-budget/rows.ts";
import type { Session } from "#plan-budget/rows.ts";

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
 * @scope each call of a measured action's preparation and warming, and its own calls together, while they run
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
type CallWatcher = <A, E, R>(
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
interface Readied<R> {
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
 * What repairs a measurement that failed, by what failed.
 */
const actionMeasureRepairs = {
  call: "Every call a declaration makes must succeed on the child its preparation readied: fix the declaration or the composition's programs, then measure again.",
  evicted:
    "Pg_stat_statements must hold every statement the cluster runs while an action is measured: raise pg_stat_statements.max on the scratch cluster, which takes its restart, then measure again.",
  server:
    "The statistics session must be a superuser's on the scratch cluster, which preloads pg_stat_statements, and the action's pool must hold one session: fix the one that does not, then measure again.",
} as const;

/**
 * A measurement's failure outside its watchdogs' stops: a call of the action's preparation, warming
 * or own that failed otherwise (`call`), a write not accepted with its effect among them; the
 * server's statistics or the login's backends, which could not be read as one (`server`), a warming
 * that left no one backend and a backend that ended before its counts were read among them; or
 * pg_stat_statements' evictions while the action ran, which its sums lost (`evicted`).
 */
export class ActionMeasureFailed extends Schema.TaggedError<ActionMeasureFailed>()(
  "ActionMeasureFailed",
  {
    action: Schema.String,
    detail: Schema.String,
    rule: Schema.Literals(["call", "evicted", "server"]),
  },
) {
  /**
   * The action, what failed, and the repair.
   */
  override get message(): string {
    return `Measuring the student action ${this.action} failed (${this.rule}): ${this.detail}. ${actionMeasureRepairs[this.rule]}`;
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
  readonly statistics: Session;
}

/**
 * Pg_stat_statements' sums over a database's top-level statements, and its count of the entries it
 * has evicted (pg_stat_statements_info's `dealloc`): one row, as an aggregate with no grouping
 * always answers, its counts numeric and bigint, which the driver hands over as text.
 */
const StatementSums = Schema.Tuple([
  Schema.Struct({
    calls: Schema.FiniteFromString,
    dealloc: Schema.FiniteFromString,
    exec: Schema.Number,
    pages: Schema.FiniteFromString,
    plan: Schema.Number,
  }),
]);

/**
 * Pg_stat_statements' sums over a database's top-level statements, and its evictions.
 */
type StatementSums = (typeof StatementSums.Type)[0];

/**
 * The login role's client backends (pg_stat_activity): each one's pid, its state, and the type of
 * the event it waits on, none where it waits on none.
 */
const Backends = Schema.Array(
  Schema.Struct({
    pid: Schema.Number,
    state: Schema.OptionFromNullOr(Schema.String),
    wait: Schema.OptionFromNullOr(Schema.String),
  }),
);

/**
 * One of the login role's client backends.
 */
type Backend = (typeof Backends.Type)[number];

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
 * The sums and the evictions now.
 *
 * @param statistics - The statistics session.
 * @param database - The installation's database.
 * @param failed - The measurement's failure.
 * @returns The sums.
 */
const sumsOf = (
  statistics: Session,
  database: string,
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<StatementSums, ActionMeasureFailed> =>
  Effect.map(
    rowsOf(
      statistics,
      `SELECT coalesce(sum(calls), 0) AS calls,
              coalesce(sum(shared_blks_hit + shared_blks_read + local_blks_hit + local_blks_read), 0) AS pages,
              coalesce(sum(total_plan_time), 0)::float8 AS plan, coalesce(sum(total_exec_time), 0)::float8 AS exec,
              (SELECT dealloc FROM pg_stat_statements_info) AS dealloc
         FROM pg_stat_statements WHERE toplevel AND dbid = (SELECT oid FROM pg_database WHERE datname = $1)`,
      [database],
      StatementSums,
      failed,
    ),
    ([sums]) => sums,
  );

/**
 * The login role's client backends now but the run's preparation's (`except`): the measurement's
 * one, once it has connected.
 *
 * @param subject - What it measures in.
 * @param except - The preparation's backends, which the measurement never times.
 * @param failed - The measurement's failure.
 * @returns Each backend's pid, state and wait event.
 */
const backendsOf = <R, E>(
  subject: ActionsSubject<R, E>,
  except: ReadonlySet<number>,
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<readonly Backend[], ActionMeasureFailed> =>
  Effect.map(
    rowsOf(
      subject.statistics,
      "SELECT pid, state, wait_event_type AS wait FROM pg_stat_activity WHERE usename = $1 AND backend_type = 'client backend'",
      [subject.loginRole],
      Backends,
      failed,
    ),
    (backends) => backends.filter(({ pid }) => !except.has(pid)),
  );

/**
 * No backend set apart: the preparation's own lookups, which run before the measurement connects.
 */
const noBackends: ReadonlySet<number> = new Set();

/**
 * A backend's scheduler counts at its fork: a backend first found after its watched work began is
 * watched from its fork, so the connection's own start is the work's.
 */
const forked = { cpuNs: 0, queuedNs: 0 } as const satisfies Scheduled;

/**
 * Where a watch of the login's work began: the backend present then, and its counts then.
 */
interface WatchStart {
  readonly pid: number;
  readonly since: Scheduled;
}

/**
 * The stop a watchdog made.
 */
interface StopAt {
  readonly during: StoppedPart;
  readonly call: string;
  readonly cpuMs: number;
}

/**
 * Where a watchdog stopped the login's work: its backend, and the CPU the backend had run.
 */
interface Stopped {
  readonly cpuMs: number;
  readonly pid: number;
}

/**
 * A part's watch as it stands, over all its calls: the first stop or failure of a call's watch
 * stands for the part.
 */
type PartWatch = Watch<StopAt, ActionMeasureFailed | WatchFailed>;

/**
 * A part's watch with a call's watch ended into it, where the part's has none yet: the first stop
 * or failure stands.
 *
 * @param watch - The part's watch.
 * @param ended - The call's.
 * @returns Completes once it is kept.
 */
const endWatch = (watch: Ref.Ref<PartWatch>, ended: PartWatch): Effect.Effect<void> =>
  Ref.update(watch, (now) => (now.kind === "watching" ? ended : now));

/**
 * A backend's scheduler counts now, which a backend just read from pg_stat_activity still holds.
 *
 * @param pid - The backend.
 * @param failed - The measurement's failure.
 * @returns Its counts; refused where it has ended.
 */
const liveCountsOf = (
  pid: number,
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<Scheduled, ActionMeasureFailed | WatchFailed> =>
  Effect.flatMap(
    scheduledOf(pid),
    Effect.fromOption(() =>
      failed(
        `the backend ${String(pid)} ended before its scheduler counts were read, its entry of /proc gone`,
      ),
    ),
  );

/**
 * The login's backend present now but `except`, and its counts now: none where the work has not
 * connected one yet, or the one present has ended since it was read.
 *
 * @param subject - What it measures in.
 * @param except - The backends set apart.
 * @param failed - The measurement's failure.
 * @returns Where the watch begins.
 */
const watchStartOf = <R, E>(
  subject: ActionsSubject<R, E>,
  except: ReadonlySet<number>,
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<Option.Option<WatchStart>, ActionMeasureFailed | WatchFailed> =>
  Effect.flatMap(backendsOf(subject, except, failed), (backends) =>
    Option.match(Arr.head(backends), {
      onNone: () => Effect.succeed(Option.none()),
      onSome: ({ pid }) =>
        Effect.map(
          scheduledOf(pid),
          Option.map((since) => ({ pid, since })),
        ),
    }),
  );

/**
 * A watchdog over the login's work from where its watch began: it answers the backend once it is
 * past `limitMs` of CPU (`pastLimit`). Where no backend was present at the start, it polls for the
 * first to appear, every `watchEveryMs`, and holds it from its fork.
 *
 * @param subject - What it measures in.
 * @param except - The backends set apart.
 * @param start - Where the watch began.
 * @param limitMs - The CPU the work may reach.
 * @param failed - The measurement's failure.
 * @returns The backend, and the CPU it had run once past the limit.
 */
const watchdogFrom = <R, E>(
  subject: ActionsSubject<R, E>,
  except: ReadonlySet<number>,
  start: Option.Option<WatchStart>,
  limitMs: number,
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<Stopped, ActionMeasureFailed | WatchFailed> =>
  Effect.flatMap(
    Option.match(start, {
      onNone: () =>
        Effect.map(
          Effect.repeat(
            Effect.delay(
              Effect.map(backendsOf(subject, except, failed), Arr.head),
              Duration.millis(watchEveryMs),
            ),
            { until: (found): found is Option.Some<Backend> => Option.isSome(found) },
          ),
          ({ value }) => ({ pid: value.pid, since: forked }),
        ),
      onSome: (present) => Effect.succeed(present),
    }),
    ({ pid, since }) =>
      Effect.map(pastLimit(pid, since, limitMs, watchEveryMs), (cpuMs) => ({ cpuMs, pid })),
  );

/**
 * A watcher that holds each call it runs to `limitMs` of its backend's CPU from the call's start
 * (from the backend's fork where the call is the one that connects it), checked every
 * `watchEveryMs` and cancelled past it; the stop, or the watch's own failure, is kept in `watch`,
 * and the cancelled call fails as it fails.
 *
 * @param subject - What it measures in.
 * @param limitMs - The call bar.
 * @param during - The part of the measurement its calls are.
 * @param except - The backends set apart.
 * @param watch - The part's watch, where each call's is kept.
 * @param failed - The measurement's failure.
 * @returns The watcher.
 */
const callWatcherOf =
  <R, E>(
    subject: ActionsSubject<R, E>,
    limitMs: number,
    during: "prepare" | "warm",
    except: ReadonlySet<number>,
    watch: Ref.Ref<PartWatch>,
    failed: (detail: string) => ActionMeasureFailed,
  ): CallWatcher =>
  (call, effect) =>
    Effect.matchEffect(watchStartOf(subject, except, failed), {
      onFailure: (failure) => Effect.andThen(endWatch(watch, { failure, kind: "failed" }), effect),
      onSuccess: (start) =>
        Effect.flatMap(
          besideWatchdog(effect, watchdogFrom(subject, except, start, limitMs, failed), ({ pid }) =>
            cancelled(subject.statistics, pid),
          ),
          ({ outcome, watch: called }) =>
            Effect.andThen(
              endWatch(
                watch,
                called.kind === "stopped"
                  ? { kind: "stopped", stop: { call, cpuMs: called.stop.cpuMs, during } }
                  : called,
              ),
              Effect.fromResult(outcome),
            ),
        ),
    });

/**
 * The wait sampler of an action's calls: every `sampleEveryMs`, each of the login's backends but
 * `except` that runs a statement or waits is one sample, of the type of event it waits on, `CPU`
 * where it waits on none. It runs until the action ends it.
 *
 * @param subject - What it measures in.
 * @param except - The backends set apart.
 * @param observed - Where the samples are kept, in order.
 * @param failed - The measurement's failure.
 * @returns Never completes; fails where the backends cannot be read.
 */
const sampler = <R, E>(
  subject: ActionsSubject<R, E>,
  except: ReadonlySet<number>,
  observed: Ref.Ref<readonly string[]>,
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<never, ActionMeasureFailed> =>
  Effect.forever(
    Effect.delay(
      Effect.flatMap(backendsOf(subject, except, failed), (backends) =>
        Ref.update(observed, (samples) => [
          ...samples,
          ...backends.flatMap(({ state, wait }) =>
            Option.match(wait, {
              onNone: () => (Option.contains(state, "active") ? ["CPU"] : []),
              onSome: (type) => [type],
            }),
          ),
        ]),
      ),
      Duration.millis(sampleEveryMs),
    ),
  );

/**
 * A part of a measurement as it ended: its value, or the record of the stop that ended it.
 */
type Part<A> =
  | { readonly kind: "done"; readonly value: A }
  | { readonly kind: "stopped"; readonly record: StoppedRecord };

/**
 * How the action's own calls ended: done, or stopped by their watchdog in a call.
 */
type ActEnd = { readonly kind: "done" } | { readonly call: string; readonly kind: "stopped" };

/**
 * The only one of `backends`: the action's pool of one holds one.
 *
 * @param subject - What it measures in.
 * @param backends - The login's backends but the preparation's.
 * @param ended - What ended before they were read: the warming, or the action.
 * @param failed - The measurement's failure.
 * @returns The one; refused where there are none or several.
 */
const onlyBackend = <R, E>(
  subject: ActionsSubject<R, E>,
  backends: readonly Backend[],
  ended: "action" | "warming",
  failed: (detail: string) => ActionMeasureFailed,
): Effect.Effect<Backend, ActionMeasureFailed> => {
  const held = failed(
    `once the ${ended} ended, the login role ${subject.loginRole} holds ${String(backends.length)} backends besides the preparation's, where the action's pool of one holds one`,
  );

  return Arr.match(backends, {
    onEmpty: () => Effect.fail(held),
    onNonEmpty: ([backend, ...others]) =>
      Arr.isReadonlyArrayEmpty(others) ? Effect.succeed(backend) : Effect.fail(held),
  });
};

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
 * @returns The action's record; a watch that could not read the machine fails as
 *   {@link WatchFailed}.
 */
export const measureAction = <R, E>(
  subject: ActionsSubject<R, E>,
  action: StudentAction<R>,
  size: number,
  child: string,
  callBarMs: number,
  preparation: Context.Context<R>,
): Effect.Effect<ActionRecord, ActionMeasureFailed | E | WatchFailed> =>
  Effect.gen(function* measureActionAt() {
    const measured = { action: action.name, child, size };
    const failed = (detail: string) =>
      new ActionMeasureFailed({ action: action.name, detail, rule: "server" });
    const callFailed = (failure: StudentCallFailed) =>
      new ActionMeasureFailed({ action: action.name, detail: failure.message, rule: "call" });
    /**
     * A part of the preparation or the warming, each call watched: its value, or the record of
     * the stop that ended it.
     */
    const partOf = <A>(
      part: Effect.Effect<A, StudentCallFailed, R>,
      during: "prepare" | "warm",
      except: ReadonlySet<number>,
      context: Context.Context<R>,
    ): Effect.Effect<Part<A>, ActionMeasureFailed | WatchFailed> =>
      Effect.gen(function* partAt() {
        const watch = yield* Ref.make<PartWatch>(watching);
        const outcome = yield* Effect.result(
          Effect.provide(
            Effect.provideService(
              part,
              CallWatch,
              callWatcherOf(subject, callBarMs, during, except, watch, failed),
            ),
            context,
          ),
        );
        const watched = yield* Ref.get(watch);

        switch (watched.kind) {
          case "failed": {
            return yield* Effect.fail(watched.failure);
          }
          case "stopped": {
            return {
              kind: "stopped",
              record: stoppedRecordOf(measured, watched.stop, yield* loadNow),
            } satisfies Part<A>;
          }
          case "watching": {
            return yield* Result.match(outcome, {
              onFailure: (failure) => Effect.fail(callFailed(failure)),
              onSuccess: (value) => Effect.succeed({ kind: "done", value } satisfies Part<A>),
            });
          }
        }
      });
    const prepared = yield* partOf(action.prepare(child), "prepare", noBackends, preparation);

    if (prepared.kind === "stopped") {
      return prepared.record;
    }

    const preparing = new Set(
      Arr.map(yield* backendsOf(subject, noBackends, failed), ({ pid }) => pid),
    );
    const readied = prepared.value;

    return yield* Effect.scoped(
      Effect.gen(function* measuredAt() {
        const context = yield* Layer.build(subject.layer());
        /**
         * The warming, each call watched, then where the action's watch begins: the one backend
         * the warming connected, read once it ended, which the action must then run on. A warming
         * that left none, or several, warmed no backend the action is the second thing of, and is
         * refused, as an action that then ran on another is.
         */
        const warmedBy = (
          warmer: Effect.Effect<void, StudentCallFailed, R>,
        ): Effect.Effect<Part<Option.Option<WatchStart>>, ActionMeasureFailed | WatchFailed> =>
          Effect.gen(function* warmedAt() {
            const part = yield* partOf(warmer, "warm", preparing, context);

            switch (part.kind) {
              case "stopped": {
                return part;
              }
              case "done": {
                const { pid } = yield* onlyBackend(
                  subject,
                  yield* backendsOf(subject, preparing, failed),
                  "warming",
                  failed,
                );

                return {
                  kind: "done",
                  value: Option.some({ pid, since: yield* liveCountsOf(pid, failed) }),
                };
              }
            }
          });
        const warming = yield* Option.match(readied.warmedBy, {
          onNone: () =>
            Effect.succeed<Part<Option.Option<WatchStart>>>({ kind: "done", value: Option.none() }),
          onSome: warmedBy,
        });

        if (warming.kind === "stopped") {
          return warming.record;
        }

        const start = warming.value;
        const from = Option.match(start, { onNone: () => forked, onSome: ({ since }) => since });
        const before = yield* sumsOf(subject.statistics, subject.database, failed);
        const observed = yield* Ref.make<readonly string[]>([]);
        const started = performance.now();
        const { outcome: acted, watch: watched } = yield* besideWatchdog(
          Effect.provide(readied.act, context),
          Effect.raceFirst(
            watchdogFrom(subject, preparing, start, action.barMs, failed),
            sampler(subject, preparing, observed, failed),
          ),
          ({ pid }) => cancelled(subject.statistics, pid),
        );
        const wallMs = performance.now() - started;
        const end: ActEnd = yield* ((): Effect.Effect<
          ActEnd,
          ActionMeasureFailed | WatchFailed
        > => {
          switch (watched.kind) {
            case "failed": {
              return Effect.fail(watched.failure);
            }
            case "stopped": {
              return Effect.succeed({
                call: Result.match(acted, {
                  onFailure: ({ call }) => call,
                  onSuccess: () => action.name,
                }),
                kind: "stopped",
              });
            }
            case "watching": {
              return Result.match(acted, {
                onFailure: (failure) => Effect.fail(callFailed(failure)),
                onSuccess: () => Effect.succeed({ kind: "done" }),
              });
            }
          }
        })();
        const backend = yield* onlyBackend(
          subject,
          yield* backendsOf(subject, preparing, failed),
          "action",
          failed,
        );

        yield* Option.match(start, {
          onNone: () => Effect.void,
          onSome: (warmed) =>
            warmed.pid === backend.pid
              ? Effect.void
              : Effect.fail(
                  failed(
                    `the action ran on the backend ${String(backend.pid)}, not on the backend ${String(warmed.pid)} its warming connected`,
                  ),
                ),
        });

        const scheduled = yield* liveCountsOf(backend.pid, failed);
        const cpuMs = cpuMsBetween(from, scheduled);

        switch (end.kind) {
          case "stopped": {
            return stoppedRecordOf(
              measured,
              { call: end.call, cpuMs, during: "act" },
              yield* loadNow,
            );
          }
          case "done": {
            const after = yield* sumsOf(subject.statistics, subject.database, failed);
            const samples = yield* Ref.get(observed);

            if (after.dealloc !== before.dealloc) {
              return yield* Effect.fail(
                new ActionMeasureFailed({
                  action: action.name,
                  detail: `pg_stat_statements evicted entries ${String(after.dealloc - before.dealloc)} times while the action ran (pg_stat_statements_info's dealloc went from ${String(before.dealloc)} to ${String(after.dealloc)}), so its sums are short of the evicted statements'`,
                  rule: "evicted",
                }),
              );
            }

            return {
              action: action.name,
              child,
              cpuMs,
              execMs: after.exec - before.exec,
              kind: "measured",
              load: yield* loadNow,
              pages: after.pages - before.pages,
              pid: backend.pid,
              planMs: after.plan - before.plan,
              queuedMs: queuedMsBetween(from, scheduled),
              samples: samples.length,
              size,
              statements: after.calls - before.calls,
              waits: Rec.map(
                Arr.groupBy(samples, (type) => type),
                (same) => same.length,
              ),
              wallMs,
            } satisfies ActionRecord;
          }
        }
      }),
    );
  });
