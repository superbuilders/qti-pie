/**
 * The ledger's hand-run planning budget: every case of the work budget's registry
 * (`#ledger/budget/composition.ts` budgetCases), cold and warm, measured by
 * `@qti-pie/plan-budget`'s second check on the work budget's installation at the run's scales, its
 * verdict each action's database time against its bar (100 ms cold, 50 ms warm, the beacon's 10 ms
 * warm) and its pages' growth. The work budget (`budget/work-budget.db.test.ts`) holds the same
 * cases' pages at 1x and 10x at every gate; this measures their time, at whatever scales a run
 * names, 100x among them.
 *
 * `--only <name,…>` measures those actions alone (`<case> cold`, `<case> warm`), as a run that
 * scopes its heavy arm does; `--populate` seeds and grows the population and measures nothing.
 *
 * Run from this package once the work budget's global setup has installed it (`pnpm run
 * test:work-budget` leaves its installation and its population, at 10x, in place): `node
 * budget/plan-budget.ts --scales <scale,…> --repeats <n> --out <records.jsonl>`, with the lane's
 * settings as the work budget reads them (`#ledger/budget/cluster.ts`).
 *
 * @module
 */
import path from "node:path";
import { parseArgs } from "node:util";
import { roleNameOf } from "@bjornpagen/grizzle/runtime";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { copyUnits } from "@qti-pie/plan-budget/population.ts";
import { measureActions } from "@qti-pie/plan-budget/run-actions.ts";
import { clusterDatabase } from "@qti-pie/pantry/db/connection.ts";
import { Config, ConfigProvider, Effect, Option } from "effect";
import { budgetCluster, superuserOf } from "#ledger/budget/cluster.ts";
import {
  budgetActionOf,
  budgetCases,
  coldBarMs,
  layerOf,
  population,
  publishContent,
  seedPath,
  suite,
  temperatures,
} from "#ledger/budget/composition.ts";
import { budgetMigrations, budgetSettingsOf } from "#ledger/test/result-database.ts";

const { values } = parseArgs({
  options: {
    only: { type: "string" },
    out: { type: "string" },
    populate: { type: "boolean" },
    repeats: { type: "string" },
    scales: { type: "string" },
  },
});

/**
 * The run: the actions measured at each of its scales, each its number of times, their records
 * appended to its file.
 */
interface Run {
  readonly out: string;
  readonly repeats: number;
  readonly scales: readonly number[];
}

const program = (run: Run) =>
  Effect.scoped(
    Effect.gen(function* planBudget() {
      const { database, port, socket } = yield* budgetCluster;
      const statistics = yield* superuserOf(socket, port, "postgres");
      const admin = yield* superuserOf(socket, port, database);

      yield* publishContent;
      yield* Effect.logInfo("the content published, or held already");

      const layer = yield* layerOf;
      const actions = budgetCases.flatMap((write) =>
        temperatures.map((temperature) =>
          budgetActionOf(write, temperature, temperature === "cold" ? coldBarMs : write.warmBarMs),
        ),
      );
      const { verdicts } = yield* measureActions(
        {
          actions:
            values.populate === true
              ? []
              : actions.filter(
                  ({ name }) => values.only === undefined || values.only.split(",").includes(name),
                ),
          admin,
          callBarMs: coldBarMs,
          composition: "ledger-result",
          grow: copyUnits("child"),
          pending: [],
          repeats: run.repeats,
          scales: run.scales,
          seed: seedPath,
          seedUnits: population.seedUnits,
          state: path.join(budgetMigrations, "..", "work-budget", "population.json"),
          subject: {
            database,
            layer,
            loginRole: roleNameOf(suite, { rolePrefix: database }),
            own: admin,
            statistics,
          },
          unitOf: (name) => name,
          unitsAt1x: population.unitsAt1x,
        },
        run.out,
      );

      for (const verdict of verdicts) {
        yield* Effect.logInfo(
          `${verdict.verdict === "pass" ? "pass" : "FAIL"} ledger-result.${verdict.action}: ${verdict.reasons.join("; ") || "within the bar at every scale, flat"} ${JSON.stringify(verdict.byScale)}`,
        );
      }

      if (verdicts.some(({ verdict }) => verdict === "fail")) {
        process.exitCode = 1;
      }
    }),
  );

const { out, repeats, scales } = values;

const lease = Effect.runSync(Config.option(clusterDatabase));

NodeRuntime.runMain(
  (out === undefined || repeats === undefined || scales === undefined || Option.isNone(lease)
    ? Effect.andThen(
        Effect.logError(
          "usage: plan-budget.ts --scales <scale,…> --repeats <n> --out <records.jsonl>, with the lane's QTI_PIE_PG_* settings and PLAN_BUDGET_SOCKET",
        ),
        Effect.sync(() => {
          process.exitCode = 2;
        }),
      )
    : program({ out, repeats: Number(repeats), scales: scales.split(",").map(Number) }).pipe(
        Effect.provide(
          ConfigProvider.layer(
            ConfigProvider.fromUnknown(budgetSettingsOf(process.env, lease.value)),
          ),
        ),
      )
  ).pipe(Effect.provide(NodeServices.layer)),
);
