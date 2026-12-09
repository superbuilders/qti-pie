#!/usr/bin/env -S node --disable-proto=delete --disable-sigusr1
/**
 * The planning budget's command line, run from the package whose composition it measures. Each
 * command takes the options its line names, once unless its line repeats one (`…`), every one
 * outside brackets required; the line is read once (#plan-budget/cli.ts), and an option a line does
 * not name, a repeat it does not allow, a missing option, a pair with no separator or a number
 * that is not a positive one is refused with exit code 2.
 *
 * - `install --config <grizzle config> [--env <NAME>=<value>]… [--extension <name>@<schema>]…`: a
 *   fresh scratch installation of the config's committed migrations (#plan-budget/install.ts), each
 *   extension made by the superuser first, in its schema.
 * - `memory --migrations <folder> [--login <login>]… [--watch-ms <ms>] [--ceiling-kb <kB>] [--out
 *   <records.jsonl>] [--summaries <folder> --composition <name> --subject <text> [--backlog
 *   <backlog.md>]]`: the first check over every action of the named logins, or of every login the
 *   migrations serve (#plan-budget/memory.ts), its watchdog at `--watch-ms` (the bar where none is
 *   given) and its verdict by `--ceiling-kb` (the calibrated ceiling where none is given), each
 *   action's record as a JSON line and its verdict line on standard output; exits 1 when any action
 *   fails.
 * - `table --record <records.jsonl> --out <plans.tsv>`: one run of the first check as one table, a
 *   row for every planned step of every action (#plan-budget/table.ts).
 * - `calibrate --record <records.jsonl>… --conditions <text> --out <calibration.json>`: the ceiling's
 *   calibration from the first check's records of runs on a cluster no other client used, under the
 *   conditions stated (#plan-budget/calibrate.ts).
 * - `verdicts --record <records.jsonl>… --bar <action>=<ms>… [--summaries <folder> --composition
 *   <name> --subject <text> [--backlog <backlog.md>]]`: the second check's verdicts over records of
 *   one or more runs, each barred action at the scales it was measured at
 *   (#plan-budget/run-actions.ts), each verdict's line on standard output; exits 1 when any action
 *   fails.
 *
 * `--summaries`, `--composition` and `--subject` together keep the run's summary, and
 * `--backlog` beside them rewrites the lanes' shared backlog from every kept summary
 * (#plan-budget/report.ts); one of them without the others is refused. `install` and `memory`
 * read the scratch cluster from `PLAN_BUDGET_SOCKET` (its socket folder), `PLAN_BUDGET_PORT` and
 * `PLAN_BUDGET_DATABASE`, and `install` the CA from `PGSSLROOTCERT`, each required: a missing one
 * fails naming it. The superuser is the account's.
 *
 * @module
 */
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import { Config, Effect, Option, Result } from "effect";
import { Client } from "pg";
import { loadNow, WatchFailed } from "#plan-budget/backend.ts";
import { Calibration, calibrationOf } from "#plan-budget/calibrate.ts";
import type { CalibrationRefused } from "#plan-budget/calibrate.ts";
import { budgetMs } from "#plan-budget/ceiling.ts";
import { commandOf } from "#plan-budget/cli.ts";
import type { Command, Keep } from "#plan-budget/cli.ts";
import { installFresh } from "#plan-budget/install.ts";
import type { InstallFailed } from "#plan-budget/install.ts";
import {
  MemoryRecord,
  measureMemory,
  memoryReasonOf,
  memoryVerdictOf,
} from "#plan-budget/memory.ts";
import type { MeasureFailed } from "#plan-budget/plans.ts";
import { keepSummary, writeBacklog } from "#plan-budget/report.ts";
import type { CheckSummary } from "#plan-budget/report.ts";
import { partNames, RecordLine, verdictOf } from "#plan-budget/run-actions.ts";
import type { ActionVerdict, ScaleVerdict } from "#plan-budget/run-actions.ts";
import { loginsIn } from "#plan-budget/served.ts";
import type { DeltaUncreated, ServedUnreadable } from "#plan-budget/served.ts";
import { store, storedLinesIn, writeText } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";
import { planTableOf } from "#plan-budget/table.ts";

const superuser = os.userInfo().username;

/**
 * The scratch cluster: its socket folder, its port, and the installation's database, which is also
 * its role prefix.
 */
const scratchCluster = Config.all({
  database: Config.String("PLAN_BUDGET_DATABASE"),
  port: Config.Port("PLAN_BUDGET_PORT"),
  socket: Config.String("PLAN_BUDGET_SOCKET"),
});

/**
 * Clients of the scratch database over the cluster's socket, as its superuser.
 *
 * @param cluster - The scratch cluster.
 * @returns A maker of clients, each not yet connected.
 */
const freshOf =
  ({ database, port, socket }: Config.Success<typeof scratchCluster>) =>
  (): Client =>
    new Client({ database, host: socket, port, user: superuser });

/**
 * A run's summary kept where its command line names, and the backlog rewritten beside it.
 *
 * @param keep - Where.
 * @param run - The check, how many actions it measured, and the failing ones.
 * @returns Completes once both are written.
 */
const kept = (
  keep: Keep,
  run: Pick<CheckSummary, "check" | "failing" | "measured">,
): Effect.Effect<void, StoreFailed | WatchFailed> =>
  Effect.andThen(
    Effect.flatMap(loadNow, (load) =>
      keepSummary(keep.summaries, {
        ...run,
        at: new Date().toISOString(),
        composition: keep.composition,
        load,
        subject: keep.subject,
      }),
    ),
    Option.match(keep.backlog, {
      onNone: () => Effect.void,
      onSome: (backlog) => writeBacklog(keep.summaries, backlog),
    }),
  );

/**
 * The first check over the composition, its summary kept and the backlog rewritten where the
 * command names them. The watcher's session, which the watchdog cancels through, is connected for
 * the measurement and ended after it, however it ends.
 *
 * @param command - The command.
 * @returns Completes once every action is measured; sets the exit code to 1 when any fails.
 */
const memory = (command: Extract<Command, { readonly kind: "memory" }>) =>
  Effect.gen(function* memoryCommand() {
    const fresh = freshOf(yield* scratchCluster);
    const records = yield* Effect.acquireUseRelease(
      Effect.tryPromise({
        catch: (cause) =>
          new WatchFailed({
            detail: String(cause),
            rule: "connect",
            source: "the watcher's session",
          }),
        try: async () => {
          const watcher = fresh();

          await watcher.connect();

          return watcher;
        },
      }),
      (watcher) =>
        Effect.gen(function* measuredBy() {
          return yield* measureMemory(
            { fresh, watcher },
            {
              budgetMs: command.watchMs,
              ceilingKb: command.ceilingKb,
              logins:
                command.logins.kind === "every"
                  ? yield* loginsIn(command.migrations)
                  : command.logins.logins,
              migrations: command.migrations,
              out: command.out,
            },
          );
        }),
      (watcher) => Effect.promise(() => watcher.end()),
    );
    const failed = records.filter((record) => memoryVerdictOf(record) !== "pass");

    yield* Effect.logInfo(
      `${String(failed.length)} of ${String(records.length)} actions over the budget`,
    );
    yield* Option.match(command.keep, {
      onNone: () => Effect.void,
      onSome: (keep) =>
        kept(keep, {
          check: "memory",
          failing: failed.map((record) => ({
            action: record.action,
            reason: memoryReasonOf(record),
          })),
          measured: records.length,
        }),
    });

    if (failed.length > 0) {
      process.exitCode = 1;
    }
  });

/**
 * A fresh scratch installation of the config's migrations, from the package the command runs in.
 *
 * @param command - The command.
 * @returns Completes once every login can sign in.
 */
const install = (command: Extract<Command, { readonly kind: "install" }>) =>
  Effect.gen(function* installCommand() {
    const { database, port, socket } = yield* scratchCluster;

    yield* installFresh({
      ca: yield* Config.String("PGSSLROOTCERT"),
      config: command.config,
      database,
      env: command.env,
      extensions: command.extensions,
      grizzle: path.join(
        path.dirname(fileURLToPath(import.meta.resolve("@bjornpagen/grizzle/package.json"))),
        "src/cli/bin.ts",
      ),
      packageDir: process.cwd(),
      port,
      secrets: path.join(os.homedir(), ".local/var/plan-budget", database),
      socket,
      superuser,
    });
  });

/**
 * A scale of a verdict as a line names it: a measured one's numbers, as `measured` writes them, or
 * a stopped one's stop.
 *
 * @param scale - The scale's verdict.
 * @param measured - A measured scale's numbers.
 * @returns The text.
 */
const scaleText = (
  scale: ScaleVerdict,
  measured: (scale: Extract<ScaleVerdict, { readonly kind: "measured" }>) => string,
): string => {
  switch (scale.kind) {
    case "measured": {
      return `${String(scale.scale)}x ${measured(scale)}`;
    }
    case "stopped": {
      return `${String(scale.scale)}x stopped in its ${partNames[scale.during]} ${scale.call} at ${scale.cpuMs.toFixed(1)} ms`;
    }
  }
};

/**
 * A verdict's slope as a line names it: the slope, or that fewer than two scales were measured.
 *
 * @param verdict - The verdict.
 * @returns The text.
 */
const slopeText = (verdict: ActionVerdict): string =>
  Option.match(verdict.slope, {
    onNone: () => "unmeasured, under two scales measured",
    onSome: (slope) => slope.toFixed(2),
  });

/**
 * The second check's verdicts over records of one or more runs, each barred action at the scales
 * it was measured at; a summary kept, and the backlog rewritten, where the command names them.
 *
 * @param command - The command.
 * @returns Completes once every verdict is printed; sets the exit code to 1 when any fails.
 */
const verdicts = (command: Extract<Command, { readonly kind: "verdicts" }>) =>
  Effect.gen(function* verdictsCommand() {
    const lines = yield* Effect.forEach(command.records, (file) => storedLinesIn(RecordLine, file));
    const records = lines.flat().map(({ record }) => record);
    const judged = command.bars.map((bar) => verdictOf(bar, records));

    for (const verdict of judged) {
      yield* Effect.logInfo(
        `${verdict.kind === "pass" ? "pass" : "FAIL"} ${verdict.action}: slope ${slopeText(verdict)}; ${verdict.byScale.map((scale) => scaleText(scale, ({ cpuMs, leastCpuMs, pages }) => `${cpuMs.toFixed(1)} ms (least ${leastCpuMs.toFixed(1)}) ${String(pages)} pages`)).join(", ")}; ${verdict.kind === "fail" ? verdict.reasons.join("; ") : "within its bar, flat"}`,
      );
    }

    yield* Option.match(command.keep, {
      onNone: () => Effect.void,
      onSome: (keep) =>
        kept(keep, {
          check: "actions",
          failing: judged.flatMap((verdict) =>
            verdict.kind === "fail"
              ? [
                  {
                    action: verdict.action,
                    reason: `${verdict.reasons.join("; ")} (first connection's CPU, least of the repeats, pages: ${verdict.byScale.map((scale) => scaleText(scale, ({ cpuMs, leastCpuMs, pages }) => `${cpuMs.toFixed(0)} ms, ${leastCpuMs.toFixed(0)} ms, ${String(pages)} pages`)).join("; ")}; slope ${slopeText(verdict)})`,
                  },
                ]
              : [],
          ),
          measured: judged.length,
        }),
    });

    if (judged.some(({ kind }) => kind === "fail")) {
      process.exitCode = 1;
    }
  });

/**
 * One run of the first check as one table.
 *
 * @param command - The command.
 * @returns Completes once the table is written.
 */
const table = (command: Extract<Command, { readonly kind: "table" }>) =>
  Effect.gen(function* tableCommand() {
    const planTable = planTableOf(yield* storedLinesIn(MemoryRecord, command.record));

    yield* writeText(command.out, planTable.text);
    yield* Effect.logInfo(
      `${String(planTable.rows)} rows from ${command.record} into ${command.out}`,
    );
  });

/**
 * The ceiling's calibration from the first check's records, written.
 *
 * @param command - The command.
 * @returns Completes once the calibration is written.
 */
const calibrate = (command: Extract<Command, { readonly kind: "calibrate" }>) =>
  Effect.gen(function* calibrateCommand() {
    const records = yield* Effect.forEach(command.records, (file) =>
      storedLinesIn(MemoryRecord, file),
    );
    const calibration = yield* Effect.fromResult(
      calibrationOf(records.flat(), budgetMs, command.conditions),
    );

    yield* store(Calibration, command.out, calibration);
    yield* Effect.logInfo(
      `ceiling ${String(calibration.ceilingKb)} kB: cold CPU = ${calibration.msAtOneMb.toFixed(2)} ms × MB^${calibration.exponent.toFixed(3)}, r2 ${calibration.r2.toFixed(3)} in log CPU, measured over fitted p05 ${calibration.residualFactor.p05.toFixed(2)} p50 ${calibration.residualFactor.p50.toFixed(2)} p95 ${calibration.residualFactor.p95.toFixed(2)} over ${String(calibration.points.length)} actions, each of equal memory in every run`,
    );
  });

/**
 * A command, run.
 *
 * @param command - The command.
 * @returns Completes once it ran.
 */
const run = (
  command: Command,
): Effect.Effect<
  void,
  | CalibrationRefused
  | Config.ConfigError
  | DeltaUncreated
  | InstallFailed
  | MeasureFailed
  | ServedUnreadable
  | StoreFailed
  | WatchFailed
> => {
  switch (command.kind) {
    case "install": {
      return install(command);
    }
    case "memory": {
      return memory(command);
    }
    case "table": {
      return table(command);
    }
    case "calibrate": {
      return calibrate(command);
    }
    case "verdicts": {
      return verdicts(command);
    }
  }
};

NodeRuntime.runMain(
  Result.match(commandOf(process.argv.slice(2)), {
    onFailure: (refused) =>
      Effect.andThen(
        Effect.logError(refused.message),
        Effect.sync(() => {
          process.exitCode = 2;
        }),
      ),
    onSuccess: run,
  }),
);
