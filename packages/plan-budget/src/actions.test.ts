/**
 * A student action measured against a scripted statistics session, the login's backend this test's
 * own process, or its parent: an action measured warm runs on the one backend its warming
 * connected, and one whose warming connected none, or that then ran on another, is refused, never
 * timed from another backend's counts; and a measurement over which pg_stat_statements evicted
 * entries is refused, its sums short of the evicted statements', while one with none states the
 * action's pages and statements as the sums moved.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Context, Duration, Effect, Formatter, Layer } from "effect";
import { cold, measureAction, warm } from "#plan-budget/actions.ts";

/**
 * Pg_stat_statements' sums and evictions before the action, as the driver hands them over.
 */
const sumsBefore = { calls: "10", dealloc: "4", exec: 2, pages: "100", plan: 1 } as const;

/**
 * Pg_stat_statements' sums and evictions after the action: 3 statements and 7 pages more, and
 * `evictions` more entries evicted.
 *
 * @param evictions - The evictions while the action ran.
 * @returns The sums, as the driver hands them over.
 */
const sumsAfter = (evictions: number) =>
  ({
    calls: "13",
    dealloc: String(Number(sumsBefore.dealloc) + evictions),
    exec: 3.5,
    pages: "107",
    plan: 1.25,
  }) as const;

/**
 * How a measurement ends, by its case.
 */
type Ended = "evicted" | "measured" | "reconnected" | "unwarmed";

describe("a student action, measured", () => {
  it.effect(
    "runs warm on the backend its warming connected, refuses a warming that connected none or an action run on another, and refuses a measurement pg_stat_statements evicted entries over",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an action cold, or warm with a warming that connects the action's backend, none, or another, its calls moving pg_stat_statements' sums by 3 statements and 7 pages, with no eviction or two",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<Ended>([
              "evicted",
              "measured",
              "reconnected",
              "unwarmed",
            ] as const),
            generator: (source) => ({
              evictions: source.draw(element([0, 2] as const)),
              warming: source.draw(
                element(["cold", "connects", "connects another", "connects none"] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "actions.ts's header and PostgreSQL's pg_stat_statements_info: an action measured warm is its backend's second thing, after its warming on the same session; the pages and statements are the sums' moves over the action; dealloc counts the entries pg_stat_statements evicted past pg_stat_statements.max",
            },
            suite: "plan-budget/action-measured",
          },
          ({ evictions, warming }, c) =>
            Effect.gen(function* measuredAction() {
              const session: { acted: boolean; backends: readonly number[] } = {
                acted: false,
                backends: [],
              };
              const answered = (sql: string): unknown => {
                if (sql.includes("pg_stat_activity")) {
                  return session.backends.map((pid) => ({ pid, state: "idle", wait: null }));
                }

                if (sql.includes("pg_stat_statements")) {
                  return [session.acted ? sumsAfter(evictions) : sumsBefore];
                }

                return [];
              };
              const statistics = {
                query: (sql: string) => Promise.resolve({ rows: answered(sql) }),
              };
              const connects = (pid: number) =>
                Effect.sync(() => {
                  session.backends = [pid];
                });
              const act = Effect.andThen(
                connects(process.pid),
                Effect.sync(() => {
                  session.acted = true;
                }),
              );
              const readied = (() => {
                switch (warming) {
                  case "cold": {
                    return cold(act);
                  }
                  case "connects": {
                    return warm(connects(process.pid), act);
                  }
                  case "connects another": {
                    return warm(connects(process.ppid), act);
                  }
                  case "connects none": {
                    return warm(Effect.void, act);
                  }
                }
              })();
              const ended = yield* Effect.match(
                measureAction(
                  {
                    database: "budget",
                    layer: () => Layer.empty,
                    loginRole: "budget_student",
                    statistics,
                  },
                  { barMs: 60_000, name: "answer", prepare: () => Effect.succeed(readied) },
                  1,
                  "child-1",
                  60_000,
                  Context.empty(),
                ),
                {
                  onFailure: (failure) => `${failure._tag} (${failure.rule})`,
                  onSuccess: (record) =>
                    record.kind === "measured"
                      ? `measured ${String(record.pages)} pages over ${String(record.statements)} statements on ${record.pid === process.pid ? "the login's one backend" : "another"}`
                      : `stopped during ${record.during}`,
                },
              );
              const expectedEnd = ((): Ended => {
                switch (warming) {
                  case "connects another": {
                    return "reconnected";
                  }
                  case "connects none": {
                    return "unwarmed";
                  }
                  case "cold":
                  case "connects": {
                    return evictions > 0 ? "evicted" : "measured";
                  }
                }
              })();

              c.note(expectedEnd);
              assert.strictEqual(
                ended,
                {
                  evicted: "ActionMeasureFailed (evicted)",
                  measured: "measured 7 pages over 3 statements on the login's one backend",
                  reconnected: "ActionMeasureFailed (server)",
                  unwarmed: "ActionMeasureFailed (server)",
                }[expectedEnd],
              );
            }),
        ),
      ),
  );
});
