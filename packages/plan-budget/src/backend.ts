/**
 * A backend's own work, read from the machine: its on-CPU time from `/proc/<pid>/schedstat`, the
 * scheduler's count of nanoseconds it ran, which leaves out the time it waited on a run queue, so a
 * machine shared by many jobs moves it far less than the backend's wall time; and the machine's
 * load. The database is a cluster on this machine, so its backends' processes are readable here.
 * Each file is parsed once, as Linux writes it, where it is read: a backend that has ended has
 * none, and one that cannot be read otherwise or holds another form is refused
 * ({@link WatchFailed}). On those counts, the watchdog that holds a backend's work to a CPU limit
 * and cancels it past the limit ({@link besideWatchdog}).
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { regex } from "arkregex";
import { Duration, Effect, Fiber, Option, Ref, Result, Schema } from "effect";
import type { Session } from "#plan-budget/rows.ts";

/**
 * Nanoseconds in a millisecond.
 */
const nanosPerMilli = 1_000_000;

/**
 * `/proc/<pid>/schedstat` as Linux writes it: the nanoseconds the process ran on a CPU, the
 * nanoseconds it waited on a run queue, and the timeslices it ran, each a decimal count, on one
 * line.
 */
const schedstatLine = regex("^(?<cpu>\\d+) (?<queued>\\d+) \\d+\n$");

/**
 * `/proc/loadavg` as Linux writes it: the one-, five- and fifteen-minute load averages, the
 * runnable and existing scheduling entities, and the newest process id, on one line.
 */
const loadavgLine = regex("^(?<minute>\\d+\\.\\d+) \\d+\\.\\d+ \\d+\\.\\d+ \\d+/\\d+ \\d+\n$");

/**
 * What repairs each way a watch fails.
 */
const watchRepairs = {
  cancel:
    "The watcher's session cancels the measured backends: keep it connected, as a superuser of the cluster, for the whole measurement.",
  connect:
    "The watcher's session is the scratch cluster's superuser over its socket: start the cluster, and set PLAN_BUDGET_SOCKET and PLAN_BUDGET_PORT to its socket folder and port.",
  form: "The planning budget reads Linux's scheduler statistics: run it on Linux, whose kernel writes them in this form.",
  read: "The planning budget reads its backends' scheduler counts from /proc: run it on the cluster's own machine, as a user who may read the backends' processes.",
} as const;

/**
 * A watch of the machine or of a backend failed: a file of /proc could not be read (`read`), for
 * another reason than its backend's end; it held another form than Linux writes (`form`); the
 * watcher's session could not connect (`connect`); or it could not cancel a backend (`cancel`).
 */
export class WatchFailed extends Schema.TaggedError<WatchFailed>()("WatchFailed", {
  detail: Schema.String,
  rule: Schema.Literals(["cancel", "connect", "form", "read"]),
  source: Schema.String,
}) {
  /**
   * What was watched, what failed, and the repair.
   */
  override get message(): string {
    return `Watching ${this.source} failed (${this.rule}): ${this.detail}. ${watchRepairs[this.rule]}`;
  }
}

/**
 * A backend's scheduler counts: nanoseconds on a CPU and nanoseconds waiting on a run queue.
 */
export interface Scheduled {
  readonly cpuNs: number;
  readonly queuedNs: number;
}

/**
 * A file of /proc, read whole.
 *
 * @param file - The file.
 * @returns Its text; refused where it cannot be read.
 */
const procText = (file: string): Effect.Effect<string, WatchFailed> =>
  Effect.try({
    catch: (cause) => new WatchFailed({ detail: String(cause), rule: "read", source: file }),
    try: () => readFileSync(file, "utf-8"),
  });

/**
 * How a read of a process's file of /proc fails where the process has ended: its entry is gone
 * (ENOENT), or the process ended between the read's open and its read (ESRCH).
 */
const EndedRead = Schema.Struct({ code: Schema.Literals(["ENOENT", "ESRCH"]) });

/**
 * A process's file of /proc, read whole.
 *
 * @param file - The file.
 * @returns Its text, or none where the process has ended; refused where it cannot be read
 *   otherwise.
 */
const processText = (file: string): Effect.Effect<Option.Option<string>, WatchFailed> =>
  Effect.matchEffect(
    Effect.try({ catch: (cause) => cause, try: () => readFileSync(file, "utf-8") }),
    {
      onFailure: (cause) =>
        Option.match(Schema.decodeUnknownOption(EndedRead)(cause), {
          onNone: () =>
            Effect.fail(new WatchFailed({ detail: String(cause), rule: "read", source: file })),
          onSome: () => Effect.succeed(Option.none()),
        }),
      onSuccess: (text) => Effect.succeed(Option.some(text)),
    },
  );

/**
 * A file of /proc that holds another form than Linux writes.
 *
 * @param file - The file.
 * @param text - What it holds.
 * @param form - The form Linux writes.
 * @returns The refusal.
 */
const formRefused = (file: string, text: string, form: string): WatchFailed =>
  new WatchFailed({
    detail: `it holds ${JSON.stringify(text)}, not ${form}`,
    rule: "form",
    source: file,
  });

/**
 * A backend's scheduler counts now.
 *
 * @param pid - The backend's process id.
 * @returns Its counts, or none where it has ended, its entry of /proc gone; refused where its
 *   schedstat cannot be read otherwise or holds another form.
 */
export const scheduledOf = (pid: number): Effect.Effect<Option.Option<Scheduled>, WatchFailed> => {
  const file = `/proc/${String(pid)}/schedstat`;

  return Effect.flatMap(processText(file), (read) =>
    Option.match(read, {
      onNone: () => Effect.succeed(Option.none<Scheduled>()),
      onSome: (text) => {
        const line = schedstatLine.exec(text);

        return line === null
          ? Effect.fail(formRefused(file, text, "three counts on one line"))
          : Effect.succeed(
              Option.some({ cpuNs: Number(line.groups.cpu), queuedNs: Number(line.groups.queued) }),
            );
      },
    }),
  );
};

/**
 * The on-CPU milliseconds between two readings of one backend.
 *
 * @param before - The earlier reading.
 * @param after - The later reading.
 * @returns The milliseconds it ran between them.
 */
export const cpuMsBetween = (before: Scheduled, after: Scheduled): number =>
  (after.cpuNs - before.cpuNs) / nanosPerMilli;

/**
 * The CPU a backend has run since `since`, once past `limitMs`: read every `everyMs`, the first
 * time one period after the watch starts, so the work it watches has reached the backend. Within
 * the limit, and once the backend has ended, it never answers: the work it watches ends it, by
 * interrupting it, a work whose backend ended failing as its connection fails. Each watchdog
 * (#plan-budget/plans.ts, a planning request; #plan-budget/actions.ts, a measured call) reads it.
 *
 * @param pid - The backend.
 * @param since - Its reading where the watched work began.
 * @param limitMs - The CPU the work may reach.
 * @param everyMs - How often it reads the backend's CPU.
 * @returns The CPU it had run once past the limit.
 */
export const pastLimit = (
  pid: number,
  since: Scheduled,
  limitMs: number,
  everyMs: number,
): Effect.Effect<number, WatchFailed> =>
  Effect.repeat(
    Effect.delay(
      Effect.flatMap(scheduledOf(pid), (now) =>
        Option.match(now, {
          onNone: () => Effect.never,
          onSome: (counts) => Effect.succeed(cpuMsBetween(since, counts)),
        }),
      ),
      Duration.millis(everyMs),
    ),
    { until: (ms) => ms > limitMs },
  );

/**
 * A backend's running statement cancelled on the watcher's session (pg_cancel_backend). A backend
 * between statements ignores it, so once it has completed it reaches no later statement.
 *
 * @param watcher - The session that cancels.
 * @param pid - The backend.
 * @returns Completes once the cancel was sent; refused where the watcher's session cannot send it.
 */
export const cancelled = (watcher: Session, pid: number): Effect.Effect<void, WatchFailed> =>
  Effect.asVoid(
    Effect.tryPromise({
      catch: (cause) =>
        new WatchFailed({
          detail: String(cause),
          rule: "cancel",
          source: `the backend ${String(pid)}`,
        }),
      try: () => watcher.query("SELECT pg_cancel_backend($1)", [pid]),
    }),
  );

/**
 * A watch as it stands: watching, its work within its limit; stopped, the work found past it and
 * cancelled, which stands whatever the work then did; or failed, the watch itself, so the work ran
 * unwatched.
 */
export type Watch<Stop, Failure> =
  | { readonly kind: "failed"; readonly failure: Failure }
  | { readonly kind: "stopped"; readonly stop: Stop }
  | { readonly kind: "watching" };

/**
 * A watch with nothing found yet.
 */
export const watching = { kind: "watching" } as const satisfies Watch<never, never>;

/**
 * Work run with its watchdog beside it, and how each ended. The watchdog answers a stop once the
 * work is past its limit; the stop is kept, then `cancel` cancels the work's statement, the two
 * uninterruptible, so a work that fails by the cancel always ends stopped. The work runs to its own
 * end, a cancelled statement failing as it fails; the watchdog is then interrupted and awaited, so
 * a cancel sent has completed before the work's outcome is answered, and reaches nothing after it.
 *
 * @param work - The work.
 * @param watchdog - Its watchdog, which answers its stop.
 * @param cancel - What cancels the work at a stop.
 * @returns The work's own outcome, and its watch.
 */
export const besideWatchdog = <A, E, R, Stop, Failure>(
  work: Effect.Effect<A, E, R>,
  watchdog: Effect.Effect<Stop, Failure>,
  cancel: (stop: Stop) => Effect.Effect<void, Failure>,
): Effect.Effect<
  { readonly outcome: Result.Result<A, E>; readonly watch: Watch<Stop, Failure> },
  never,
  R
> =>
  Effect.gen(function* besideWatchdogOf() {
    const watch = yield* Ref.make<Watch<Stop, Failure>>(watching);
    const failedWith = (failure: Failure) => Ref.set(watch, { failure, kind: "failed" });
    const dog = yield* Effect.forkChild(
      Effect.uninterruptibleMask((restore) =>
        Effect.matchEffect(restore(watchdog), {
          onFailure: failedWith,
          onSuccess: (stop) =>
            Effect.andThen(
              Ref.set(watch, { kind: "stopped", stop }),
              Effect.catch(cancel(stop), failedWith),
            ),
        }),
      ),
    );
    const outcome = yield* Effect.ensuring(Effect.result(work), Fiber.interrupt(dog));

    return { outcome, watch: yield* Ref.get(watch) };
  });

/**
 * The run-queue milliseconds between two readings of one backend: how long it was ready to run and
 * waited for a CPU.
 *
 * @param before - The earlier reading.
 * @param after - The later reading.
 * @returns The milliseconds it waited between them.
 */
export const queuedMsBetween = (before: Scheduled, after: Scheduled): number =>
  (after.queuedNs - before.queuedNs) / nanosPerMilli;

/**
 * The machine's one-minute load average, which each measurement records beside its times.
 *
 * @returns The load average; refused where /proc/loadavg cannot be read or holds another form.
 */
export const loadNow: Effect.Effect<number, WatchFailed> = Effect.flatMap(
  procText("/proc/loadavg"),
  (text) => {
    const line = loadavgLine.exec(text);

    return line === null
      ? Effect.fail(
          formRefused("/proc/loadavg", text, "three load averages, the entities and a pid"),
        )
      : Effect.succeed(Number(line.groups.minute));
  },
);
