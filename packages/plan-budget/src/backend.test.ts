/**
 * The machine's counts, held to how Linux writes them (proc(5)): a running process's scheduler
 * counts are read and only grow, the machine's load is read, and a process that does not exist,
 * as a backend that has ended, has none, so a watch of it never answers past its limit and the
 * work it watches ends it. And the watchdog, held
 * to how PostgreSQL cancels (pg_cancel_backend reaches the statement running as it lands, which
 * fails by it): its stop stands whatever the work then did, its cancel has completed before the
 * work's outcome is answered, a cancel that fails fails the watch, and within the limit nothing is
 * cancelled.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Deferred, Duration, Effect, Fiber, Formatter, Option, Ref, Result } from "effect";
import { TestClock } from "effect/testing";
import { besideWatchdog, loadNow, pastLimit, scheduledOf } from "#plan-budget/backend.ts";

/**
 * A process id no Linux process can hold: one past PID_MAX_LIMIT (2^22 on a 64-bit kernel), the
 * most `/proc/sys/kernel/pid_max` may be set to, so `/proc` holds no entry for it.
 */
const neverPid = 2 ** 22 + 1;

/**
 * Work on this process's main thread, so its scheduler counts move.
 *
 * @returns A sum, so the work is not skipped.
 */
const busy = (): number =>
  Array.from({ length: 200_000 }, (_, at) => Math.sqrt(at)).reduce((sum, root) => sum + root, 0);

describe("the machine's counts", () => {
  it.effect(
    "of a running process are read and grow, the machine's load is read, and a process that does not exist has none, its watch answering no limit passed",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "this test's own process, read before and after work; the machine's load; a process id past PID_MAX_LIMIT, read and watched past a limit of nothing",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"ended" | "machine" | "running">([
              "ended",
              "machine",
              "running",
            ] as const),
            generator: (source) => ({
              watched: source.draw(element(["ended", "machine", "running"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "Linux proc(5): /proc/<pid>/schedstat holds the nanoseconds a task ran on a CPU and waited on a run queue, both counted up; /proc/loadavg leads with the one-minute load; a process that does not exist has no /proc/<pid> entry",
            },
            suite: "plan-budget/backend-reads",
          },
          ({ watched }, c) =>
            Effect.gen(function* backendReads() {
              c.note(watched);
              switch (watched) {
                case "ended": {
                  assert.deepStrictEqual(yield* scheduledOf(neverPid), Option.none());
                  const pastWatch = yield* Effect.forkChild(
                    Effect.timeoutOption(
                      pastLimit(neverPid, { cpuNs: 0, queuedNs: 0 }, 0, 1),
                      Duration.millis(100),
                    ),
                  );

                  yield* TestClock.adjust(Duration.millis(200));
                  assert.deepStrictEqual(yield* Fiber.join(pastWatch), Option.none());

                  return;
                }
                case "machine": {
                  assert.isAtLeast(yield* loadNow, 0);

                  return;
                }
                case "running": {
                  const before = yield* Effect.flatMap(scheduledOf(process.pid), (counts) =>
                    Effect.fromOption(counts),
                  );

                  assert.isAbove(busy(), 0);
                  const after = yield* Effect.flatMap(scheduledOf(process.pid), (counts) =>
                    Effect.fromOption(counts),
                  );

                  assert.isAbove(before.cpuNs, 0);
                  assert.isAtLeast(after.cpuNs, before.cpuNs);
                  assert.isAtLeast(after.queuedNs, before.queuedNs);

                  return;
                }
              }
            }),
        ),
      ),
  );

  it.effect(
    "keeps its stop whatever the work then did, completes its cancel before the work's outcome is answered, fails where its cancel fails, and cancels nothing within the limit",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a work that ends within its limit, or is stopped and then fails by the cancel or answers anyway; a watchdog that cannot read; a cancel the watcher cannot send",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<
              "cancel-failed" | "stopped-answered" | "stopped-failed" | "watch-failed" | "within"
            >([
              "cancel-failed",
              "stopped-answered",
              "stopped-failed",
              "watch-failed",
              "within",
            ] as const),
            generator: (source) => ({
              ended: source.draw(
                element([
                  "cancel-failed",
                  "stopped-answered",
                  "stopped-failed",
                  "watch-failed",
                  "within",
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "PostgreSQL's server signalling functions: pg_cancel_backend cancels the backend's current query, which fails by it, and a backend between queries has none to cancel",
            },
            suite: "plan-budget/watchdog",
          },
          ({ ended }, c) =>
            Effect.gen(function* watchdogEnds() {
              c.note(ended);
              const landed = yield* Deferred.make<void>();
              const sent = yield* Ref.make(0);
              const completed = yield* Ref.make(0);
              const cancel = (failing: boolean) => () =>
                Effect.gen(function* cancelAt() {
                  yield* Ref.update(sent, (count) => count + 1);
                  yield* Deferred.complete(landed, Effect.void);
                  yield* Effect.yieldNow;
                  if (failing) {
                    return yield* Effect.fail("the watcher's session ended");
                  }
                  yield* Ref.update(completed, (count) => count + 1);
                });
              const cancelledWork = Effect.andThen(
                Deferred.await(landed),
                Effect.fail("canceling statement due to user request"),
              );

              switch (ended) {
                case "within": {
                  const { outcome, watch } = yield* besideWatchdog(
                    Effect.succeed("answered"),
                    Effect.never,
                    cancel(false),
                  );

                  assert.deepStrictEqual(outcome, Result.succeed("answered"));
                  assert.deepStrictEqual(watch, { kind: "watching" });
                  assert.strictEqual(yield* Ref.get(sent), 0);

                  return;
                }
                case "stopped-failed": {
                  const { outcome, watch } = yield* besideWatchdog(
                    cancelledWork,
                    Effect.succeed("past the limit"),
                    cancel(false),
                  );

                  assert.deepStrictEqual(
                    outcome,
                    Result.fail("canceling statement due to user request"),
                  );
                  assert.deepStrictEqual(watch, { kind: "stopped", stop: "past the limit" });
                  assert.strictEqual(yield* Ref.get(completed), 1);

                  return;
                }
                case "stopped-answered": {
                  const { outcome, watch } = yield* besideWatchdog(
                    Effect.as(Deferred.await(landed), "answered"),
                    Effect.succeed("past the limit"),
                    cancel(false),
                  );

                  assert.deepStrictEqual(outcome, Result.succeed("answered"));
                  assert.deepStrictEqual(watch, { kind: "stopped", stop: "past the limit" });
                  assert.strictEqual(yield* Ref.get(completed), 1);

                  return;
                }
                case "watch-failed": {
                  const dogEnded = yield* Deferred.make<void>();
                  const { outcome, watch } = yield* besideWatchdog(
                    Effect.as(Deferred.await(dogEnded), "answered"),
                    Effect.ensuring(
                      Effect.fail("/proc/<pid>/schedstat unreadable"),
                      Deferred.complete(dogEnded, Effect.void),
                    ),
                    cancel(false),
                  );

                  assert.deepStrictEqual(outcome, Result.succeed("answered"));
                  assert.deepStrictEqual(watch, {
                    failure: "/proc/<pid>/schedstat unreadable",
                    kind: "failed",
                  });
                  assert.strictEqual(yield* Ref.get(sent), 0);

                  return;
                }
                case "cancel-failed": {
                  const { outcome, watch } = yield* besideWatchdog(
                    cancelledWork,
                    Effect.succeed("past the limit"),
                    cancel(true),
                  );

                  assert.deepStrictEqual(
                    outcome,
                    Result.fail("canceling statement due to user request"),
                  );
                  assert.deepStrictEqual(watch, {
                    failure: "the watcher's session ended",
                    kind: "failed",
                  });

                  return;
                }
              }
            }),
        ),
      ),
  );
});
