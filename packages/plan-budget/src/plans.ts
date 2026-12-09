/**
 * The first check: an action's cold generic plans, measured in a fresh backend of its own.
 *
 * A measurement opens one connection, begins one transaction that is rolled back, and for each step
 * of the action ({@link ServedAction}) either runs it where it stands (a statement with no plan,
 * whose objects the statements after it plan against) or sets the plan advice its call's
 * transaction is planned under, local to the transaction as grizzle's frame sets it
 * (`set_config('pg_plan_advice.advice', advice, true)`), and sends `EXPLAIN (GENERIC_PLAN, SUMMARY,
 * MEMORY, FORMAT JSON) <statement>` twice as a simple Query: the first plan is the cold one, the
 * backend's first of that statement, which loads every catalog entry it names that no step before
 * it loaded; the second is the warm one, over the caches the first filled. A simple Query binds
 * nothing, so PostgreSQL plans the statement's placeholders as values it has none for, the generic
 * plan every grizzle session keeps (`plan_cache_mode = force_generic_plan`); through the extended
 * protocol they would become the EXPLAIN's own parameters, which the Bind must fill, and the plan
 * would be custom.
 *
 * The verdict is the planner's memory, which PostgreSQL counts exactly and which no load moves: an
 * action fails when its cold plans' memory, statements and armed judge blocks summed, passes the
 * ceiling calibrated from the 100 ms bar (#plan-budget/ceiling.ts). The pathology stop is the
 * backend's CPU, not its wall time: a watchdog reads the backend's scheduler count while each plan
 * runs and cancels it once the action's cold planning has run longer on a CPU than the bar, so a
 * plan that would take seconds costs the bar once, and the action fails at that step. A
 * statement_timeout would stop it by wall time, which on a machine at a load of hundreds cuts plans
 * that ran for a fraction of the bar.
 *
 * @module
 */
import { performance } from "node:perf_hooks";
import { Effect, Schema } from "effect";
import type pg from "pg";
import {
  besideWatchdog,
  cancelled,
  cpuMsBetween,
  pastLimit,
  scheduledOf,
} from "#plan-budget/backend.ts";
import type { Scheduled, WatchFailed } from "#plan-budget/backend.ts";
import { rowsOf } from "#plan-budget/rows.ts";
import {
  actionsOf,
  captureBodiesQuery,
  deltaTablesOf,
  judgeBlocksOf,
  judgeBodiesQuery,
} from "#plan-budget/served.ts";
import type { DeltaUncreated, ServedAction, ServedUnreadable } from "#plan-budget/served.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * How often the watchdog reads a planning backend's CPU: the cancellation lands at most this late
 * past the bar, plus the cancel's own round trip, so a cancelled plan costs the bar and a few
 * milliseconds.
 *
 * @limitKind provisional
 * @owner the planning budget's watchdog (#plan-budget/plans.ts)
 * @unit milliseconds
 * @scope each planning request of a measured action, while it runs
 * @guards a plan that runs seconds or minutes past the bar, which the measurement would otherwise wait out
 * @measure the overshoot of cancelled plans past the bar (their CPU at cancellation less the bar), kept a small share
 *   of it
 * @origin set when the watchdog replaced the statement_timeout, 2026-11-23, with no evidence
 * @recorded 2026-11-23
 */
const watchEveryMs = 2;

/**
 * One planning, as its EXPLAIN reports it and its backend's scheduler counted it.
 */
const Planning = Schema.Struct({
  /**
   * The planner's memory allocated ("Memory Allocated"), in kilobytes.
   */
  allocatedKb: Schema.Number,
  /**
   * The plan's estimated total cost.
   */
  cost: Schema.Number,
  /**
   * The backend's on-CPU milliseconds over the whole request: parse, analysis, planning and the
   * answer.
   */
  cpuMs: Schema.Number,
  /**
   * The planning's time as PostgreSQL reports it ("Planning Time"), wall time inside the backend.
   */
  ms: Schema.Number,
  /**
   * The planner's memory used ("Memory Used"), in kilobytes.
   */
  usedKb: Schema.Number,
});

/**
 * One planning.
 */
type Planning = typeof Planning.Type;

/**
 * Where a step comes from: a served statement, or a judge block a write arms.
 */
const StepSource = Schema.Literals(["judge", "statement"]);

/**
 * A step by its place in the action, its source, its name and its size in bytes.
 */
const stepFields = {
  bytes: Schema.Number,
  name: Schema.String,
  source: StepSource,
  step: Schema.Number,
} as const;

/**
 * A planned step: its place, source, name and size, and its cold and warm plannings.
 */
const PlannedStep = Schema.Struct({ ...stepFields, cold: Planning, warm: Planning });

/**
 * A planned step.
 */
type PlannedStep = typeof PlannedStep.Type;

/**
 * Which planning of a step stopped its action: the cold one, the action's cold planning past the
 * bar; or the warm one, past the bar alone.
 */
const StoppedPlanning = Schema.Literals(["cold", "warm"]);

/**
 * How an action's measurement ended: every step planned or run; or stopped at a step's cold or warm
 * planning, which passed the bar, the watchdog cancelling it or its CPU found past the bar once it
 * answered, or which PostgreSQL refused, saying why.
 */
const PlansEnd = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("complete") }),
  Schema.Struct({
    ...stepFields,
    kind: Schema.Literal("overBudget"),
    planning: StoppedPlanning,
  }),
  Schema.Struct({
    ...stepFields,
    detail: Schema.String,
    kind: Schema.Literal("refused"),
    planning: StoppedPlanning,
  }),
]);

/**
 * How an action's measurement ended.
 */
type PlansEnd = typeof PlansEnd.Type;

/**
 * One action's measurement: every step planned before it ended, how it ended, and its wall time.
 */
export const ActionPlans = Schema.Struct({
  end: PlansEnd,
  plans: Schema.Array(PlannedStep),
  wallMs: Schema.Number,
});

/**
 * One action's measurement.
 */
export type ActionPlans = typeof ActionPlans.Type;

/**
 * What repairs a measurement that failed outside its plan requests.
 */
const measureRepair =
  "The scratch installation's cluster must stay up and stand as plan-budget install left it: install it again where it does not, then measure again.";

/**
 * A measurement's failure outside its plan requests: the connection itself, its backend's pid or
 * its backend's end before the measurement's, BEGIN, a run step, the installation's catalog, or a
 * plan request's answer, which PostgreSQL writes in one form.
 */
export class MeasureFailed extends Schema.TaggedError<MeasureFailed>()("MeasureFailed", {
  action: Schema.String,
  at: Schema.String,
  detail: Schema.String,
}) {
  /**
   * The action, what failed, and the repair.
   */
  override get message(): string {
    return `Measuring ${this.action} failed at ${this.at}: ${this.detail}. ${measureRepair}`;
  }
}

/**
 * One EXPLAIN (GENERIC_PLAN, SUMMARY, MEMORY, FORMAT JSON) answer as PostgreSQL writes it: one row,
 * whose one cell holds the one plan, read for the planning's time and memory and the plan's total
 * cost.
 */
const GenericAnswer = Schema.Tuple([
  Schema.Struct({
    "QUERY PLAN": Schema.Tuple([
      Schema.Struct({
        Plan: Schema.Struct({ "Total Cost": Schema.Number }),
        Planning: Schema.Struct({
          "Memory Allocated": Schema.Number,
          "Memory Used": Schema.Number,
        }),
        "Planning Time": Schema.Number,
      }),
    ]),
  }),
]);

/**
 * The answer of `SELECT pg_backend_pid() AS pid`: one row, the session's backend.
 */
const BackendPid = Schema.Tuple([Schema.Struct({ pid: Schema.Number })]);

/**
 * The installed judge functions' bodies, by name (`judgeBodiesQuery`).
 */
const JudgeBodies = Schema.Array(Schema.Struct({ body: Schema.String, name: Schema.String }));

/**
 * The installed capture functions' bodies (`captureBodiesQuery`).
 */
const CaptureBodies = Schema.Array(Schema.Struct({ body: Schema.String }));

/**
 * The connections a measurement makes: a fresh client of the scratch database for each action, and
 * one watcher on which the watchdog cancels.
 */
export interface Connections {
  readonly fresh: () => pg.Client;
  readonly watcher: pg.Client;
}

/**
 * A plan request's end: planned; stopped by the watchdog past its CPU, the request cancelled; or
 * refused by PostgreSQL, saying why.
 */
type Requested =
  | { readonly kind: "planned"; readonly planning: Planning }
  | { readonly kind: "overBudget" }
  | { readonly kind: "refused"; readonly detail: string };

/**
 * A plan request the watchdog stopped.
 */
const overBudget = { kind: "overBudget" } as const satisfies Requested;

/**
 * The request that sets the plan advice the transaction's later plans are made under, local to it,
 * as grizzle's frame sets a call's.
 */
const adviseQuery = "SELECT set_config('pg_plan_advice.advice', $1, true)";

/**
 * The request that plans a statement generically and reports the planning.
 *
 * @param sql - The statement.
 * @returns The request.
 */
const explainOf = (sql: string): string =>
  `EXPLAIN (GENERIC_PLAN, SUMMARY, MEMORY, FORMAT JSON) ${sql}`;

/**
 * The action's backend's scheduler counts now, which it holds while the measurement's connection
 * lives.
 *
 * @param pid - Its backend.
 * @param failed - The measurement's failure at a point of the request.
 * @returns Its counts; refused where it has ended.
 */
const backendCountsOf = (
  pid: number,
  failed: (at: string) => (detail: string) => MeasureFailed,
): Effect.Effect<Scheduled, MeasureFailed | WatchFailed> =>
  Effect.flatMap(
    scheduledOf(pid),
    Effect.fromOption(() =>
      failed("the backend's scheduler counts")(
        `the action's backend ${String(pid)} has ended, its entry of /proc gone`,
      ),
    ),
  );

/**
 * One planning request on the action's backend, watched: the watchdog cancels it once the backend
 * has run `limitMs` on a CPU since the request was sent, and the request ends over the budget,
 * whatever it then answered.
 *
 * @param connections - The measurement's connections.
 * @param client - The action's client.
 * @param pid - Its backend.
 * @param sql - The statement.
 * @param limitMs - The CPU the request may reach.
 * @param failed - The measurement's failure at a point of the request.
 * @returns How the request ended; an answer of another form than PostgreSQL's, and a backend
 *   that ended, fail as {@link MeasureFailed}.
 */
const planOnce = (
  connections: Connections,
  client: pg.Client,
  pid: number,
  sql: string,
  limitMs: number,
  failed: (at: string) => (detail: string) => MeasureFailed,
): Effect.Effect<Requested, MeasureFailed | WatchFailed> =>
  Effect.gen(function* planOnceAt() {
    const before = yield* backendCountsOf(pid, failed);
    const answered = Effect.tryPromise({
      catch: String,
      try: () => client.query(explainOf(sql)),
    }).pipe(
      Effect.matchEffect({
        onFailure: (detail) => Effect.succeed<Requested>({ detail, kind: "refused" }),
        onSuccess: ({ rows }) =>
          Effect.gen(function* plannedAt() {
            const [
              {
                "QUERY PLAN": [answer],
              },
            ] = yield* Effect.mapError(Schema.decodeUnknownEffect(GenericAnswer)(rows), (error) =>
              failed("EXPLAIN's answer")(error.message),
            );
            const after = yield* backendCountsOf(pid, failed);

            return {
              kind: "planned",
              planning: {
                allocatedKb: answer.Planning["Memory Allocated"],
                cost: answer.Plan["Total Cost"],
                cpuMs: cpuMsBetween(before, after),
                ms: answer["Planning Time"],
                usedKb: answer.Planning["Memory Used"],
              },
            } satisfies Requested;
          }),
      }),
    );
    const { outcome, watch } = yield* besideWatchdog(
      answered,
      pastLimit(pid, before, limitMs, watchEveryMs),
      () => cancelled(connections.watcher, pid),
    );

    switch (watch.kind) {
      case "failed": {
        return yield* Effect.fail(watch.failure);
      }
      case "stopped": {
        return overBudget;
      }
      case "watching": {
        return yield* Effect.fromResult(outcome);
      }
    }
  });

/**
 * What a measurement does on its action's backend, inside its transaction: set the plan advice the
 * plans after it are made under, run a step where it stands, and send one planning request watched
 * to a CPU limit.
 */
interface PlanSession<E> {
  readonly advise: (advice: string) => Effect.Effect<void, E>;
  readonly plan: (sql: string, limitMs: number) => Effect.Effect<Requested, E>;
  readonly run: (sql: string, at: number) => Effect.Effect<void, E>;
}

/**
 * An action's steps measured on its session, in order: a run step run; a planned step's advice set,
 * then the step planned cold, held to what is left of the bar after the cold plans before it, then
 * warm, held to the bar. The first planning the watchdog stops or PostgreSQL refuses ends the
 * measurement at its step, and so does a cold planning that answered before the watchdog read its
 * CPU past what was left of the bar, the action's cold planning then past it.
 *
 * @param steps - The action's steps.
 * @param budgetMs - The bar, in milliseconds of the backend's CPU.
 * @param session - The action's session.
 * @returns Every step planned before it ended, and how it ended.
 */
export const stepsMeasured = <E>(
  steps: ServedAction["steps"],
  budgetMs: number,
  session: PlanSession<E>,
): Effect.Effect<Omit<ActionPlans, "wallMs">, E> =>
  Effect.gen(function* stepsMeasuredOf() {
    const plans: PlannedStep[] = [];
    let coldCpuMs = 0;

    for (const [at, step] of steps.entries()) {
      const stoppedBy = (
        ended: Exclude<Requested, { readonly kind: "planned" }>,
        planning: typeof StoppedPlanning.Type,
      ) => {
        const stopped = {
          bytes: step.bytes,
          name: step.name,
          planning,
          source: step.source,
          step: at,
        };

        return {
          end:
            ended.kind === "overBudget"
              ? { ...stopped, kind: "overBudget" }
              : { ...stopped, detail: ended.detail, kind: "refused" },
          plans,
        } satisfies Omit<ActionPlans, "wallMs">;
      };

      switch (step.kind) {
        case "run": {
          yield* session.run(step.sql, at);
          break;
        }
        case "plan": {
          yield* session.advise(step.advice);

          const cold = yield* session.plan(step.sql, budgetMs - coldCpuMs);

          if (cold.kind !== "planned") {
            return stoppedBy(cold, "cold");
          }

          coldCpuMs += cold.planning.cpuMs;

          if (coldCpuMs > budgetMs) {
            return stoppedBy(overBudget, "cold");
          }

          const warm = yield* session.plan(step.sql, budgetMs);

          if (warm.kind !== "planned") {
            return stoppedBy(warm, "warm");
          }

          plans.push({
            bytes: step.bytes,
            cold: cold.planning,
            name: step.name,
            source: step.source,
            step: at,
            warm: warm.planning,
          });
          break;
        }
      }
    }

    return { end: { kind: "complete" }, plans } satisfies Omit<ActionPlans, "wallMs">;
  });

/**
 * One action measured in a fresh backend of its own (see the module's header): each step planned
 * cold then warm under its advice, or run, in one transaction rolled back, the watchdog holding the
 * action's cold planning to `budgetMs` of CPU.
 *
 * @param connections - The measurement's connections.
 * @param served - The action.
 * @param budgetMs - The bar, in milliseconds of the backend's CPU.
 * @returns Its plans and how it ended; a failure outside a plan request fails as
 *   {@link MeasureFailed}, a watch's as {@link WatchFailed}.
 */
export const measurePlans = (
  connections: Connections,
  served: ServedAction,
  budgetMs: number,
): Effect.Effect<ActionPlans, MeasureFailed | WatchFailed> => {
  const failed = (at: string) => (detail: string) =>
    new MeasureFailed({ action: served.action, at, detail });

  return Effect.acquireUseRelease(
    Effect.gen(function* connectAt() {
      const client = connections.fresh();

      yield* Effect.tryPromise({
        catch: (cause) => failed("connect")(String(cause)),
        try: () => client.connect(),
      });

      return client;
    }),
    (client) =>
      Effect.gen(function* measureAt() {
        const [{ pid }] = yield* rowsOf(
          client,
          "SELECT pg_backend_pid() AS pid",
          [],
          BackendPid,
          failed("pg_backend_pid"),
        );
        const started = performance.now();

        yield* Effect.tryPromise({
          catch: (cause) => failed("BEGIN")(String(cause)),
          try: () => client.query("BEGIN"),
        });

        const measured = yield* stepsMeasured(served.steps, budgetMs, {
          advise: (advice) =>
            Effect.asVoid(
              Effect.tryPromise({
                catch: (cause) => failed("the plan advice")(String(cause)),
                try: () => client.query(adviseQuery, [advice]),
              }),
            ),
          plan: (sql, limitMs) => planOnce(connections, client, pid, sql, limitMs, failed),
          run: (sql, at) =>
            Effect.asVoid(
              Effect.tryPromise({
                catch: (cause) => failed(`run step ${String(at)}`)(String(cause)),
                try: () => client.query(sql),
              }),
            ),
        });

        return { ...measured, wallMs: performance.now() - started } satisfies ActionPlans;
      }),
    (client) =>
      Effect.andThen(
        Effect.ignore(Effect.tryPromise(() => client.query("ROLLBACK"))),
        Effect.promise(() => client.end()),
      ),
  );
};

/**
 * Every served program of an installation: each program of each role of each named login its
 * migrations serve, with the judge blocks its writes arm, the installation's judge and capture
 * functions read from its catalog on the watcher's session. Every check of every program reads its
 * programs here, so none is left out.
 *
 * @param connections - The measurement's connections.
 * @param migrations - The schema's migrations directory.
 * @param logins - The logins, by their served files' names (`loginsIn` for every one).
 * @returns The programs, login by login, each in its served file's order.
 */
export const installedActions = (
  connections: Connections,
  migrations: string,
  logins: readonly string[],
): Effect.Effect<
  readonly ServedAction[],
  DeltaUncreated | MeasureFailed | ServedUnreadable | StoreFailed
> =>
  Effect.gen(function* installedActionsOf() {
    const bodies = yield* rowsOf(
      connections.watcher,
      judgeBodiesQuery,
      [],
      JudgeBodies,
      (detail) =>
        new MeasureFailed({ action: "the installation's judge functions", at: "pg_proc", detail }),
    );
    const judges = bodies.flatMap(({ body, name }) => judgeBlocksOf(name, body));
    const captures = yield* rowsOf(
      connections.watcher,
      captureBodiesQuery,
      [],
      CaptureBodies,
      (detail) =>
        new MeasureFailed({
          action: "the installation's capture functions",
          at: "pg_proc",
          detail,
        }),
    );
    const deltaTables = new Map(captures.flatMap(({ body }) => [...deltaTablesOf(body)]));

    yield* Effect.logInfo(
      `${String(judges.length)} judge blocks in ${String(bodies.length)} judge functions`,
    );

    const actions = yield* Effect.forEach(logins, (login) =>
      actionsOf(migrations, login, judges, deltaTables),
    );

    return actions.flat();
  });
