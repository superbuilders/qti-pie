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
 *   (#plan-budget/run-actions.ts).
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
import { readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import { Config, Effect, Option, Result, Schema } from "effect";
import { Client } from "pg";
import { loadNow } from "#plan-budget/backend.ts";
import { calibrationOf } from "#plan-budget/calibrate.ts";
import { budgetMs } from "#plan-budget/ceiling.ts";
import { commandOf } from "#plan-budget/cli.ts";
import type { Command, Keep } from "#plan-budget/cli.ts";
import { installFresh } from "#plan-budget/install.ts";
import type { InstallFailed } from "#plan-budget/install.ts";
import { measureMemory, memoryReasonOf } from "#plan-budget/memory.ts";
import type { MeasureFailed } from "#plan-budget/plans.ts";
import { keepSummary, writeBacklog } from "#plan-budget/report.ts";
import type { CheckSummary } from "#plan-budget/report.ts";
import { partNames, verdictOf } from "#plan-budget/run-actions.ts";
import type { ScaleVerdict } from "#plan-budget/run-actions.ts";
import { loginsIn } from "#plan-budget/served.ts";
import { writePlanTable } from "#plan-budget/table.ts";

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
): Effect.Effect<void> =>
  Effect.sync(() => {
    keepSummary(keep.summaries, {
      ...run,
      at: new Date().toISOString(),
      composition: keep.composition,
      load: loadNow(),
      subject: keep.subject,
    });

    if (Option.isSome(keep.backlog)) {
      writeBacklog(keep.summaries, keep.backlog.value);
    }
  });

/**
 * The first check over the composition, its summary kept and the backlog rewritten where the
 * command names them.
 *
 * @param command - The command.
 * @returns Completes once every action is measured; sets the exit code to 1 when any fails.
 */
const memory = (command: Extract<Command, { readonly kind: "memory" }>) =>
  Effect.gen(function* memoryCommand() {
    const fresh = freshOf(yield* scratchCluster);
    const watcher = fresh();

    yield* Effect.promise(() => watcher.connect());

    const records = yield* measureMemory(
      { fresh, watcher },
      {
        budgetMs: command.watchMs,
        ceilingKb: command.ceilingKb,
        logins:
          command.logins.kind === "every" ? loginsIn(command.migrations) : command.logins.logins,
        migrations: command.migrations,
        out: command.out,
      },
    );
    const failed = records.filter(({ verdict }) => verdict !== "pass");

    yield* Effect.promise(() => watcher.end());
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
 * What a verdict reads of a second check's record: a measured one's numbers, or a stopped one's
 * stop.
 */
const MeasuredSchema = Schema.Union([
  Schema.Struct({
    action: Schema.String,
    cpuMs: Schema.Number,
    kind: Schema.Literal("measured"),
    pages: Schema.Number,
    size: Schema.Number,
    waits: Schema.Record(Schema.String, Schema.Number),
    wallMs: Schema.Number,
  }),
  Schema.Struct({
    action: Schema.String,
    call: Schema.String,
    cpuMs: Schema.Number,
    during: Schema.Literals(["act", "prepare", "warm"]),
    kind: Schema.Literal("stopped"),
    size: Schema.Number,
  }),
]);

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
 * A record's line, decoded.
 */
const measuredOf = Schema.decodeUnknownSync(Schema.fromJsonString(MeasuredSchema));

/**
 * The second check's verdicts over records of one or more runs, each barred action at the scales
 * it was measured at; a summary kept, and the backlog rewritten, where the command names them.
 *
 * @param command - The command.
 * @returns Completes once every verdict is printed.
 */
const verdicts = (command: Extract<Command, { readonly kind: "verdicts" }>) =>
  Effect.gen(function* verdictsCommand() {
    const records = command.records.flatMap((file) =>
      readFileSync(file, "utf-8")
        .split("\n")
        .filter((line) => line.trim() !== "")
        .map((line) => measuredOf(line)),
    );
    const judged = command.bars.map((bar) => verdictOf(bar, records));

    for (const verdict of judged) {
      yield* Effect.logInfo(
        `${verdict.verdict === "pass" ? "pass" : "FAIL"} ${verdict.action}: slope ${verdict.slope.toFixed(2)}; ${verdict.byScale.map((scale) => scaleText(scale, ({ cpuMs, leastCpuMs, pages }) => `${cpuMs.toFixed(1)} ms (least ${leastCpuMs.toFixed(1)}) ${String(pages)} pages`)).join(", ")}; ${verdict.reasons.join("; ") || "within its bar, flat"}`,
      );
    }

    yield* Option.match(command.keep, {
      onNone: () => Effect.void,
      onSome: (keep) =>
        kept(keep, {
          check: "actions",
          failing: judged
            .filter(({ verdict }) => verdict === "fail")
            .map(({ action, byScale, reasons, slope }) => ({
              action,
              reason: `${reasons.join("; ")} (first connection's CPU, least of the repeats, pages: ${byScale.map((scale) => scaleText(scale, ({ cpuMs, leastCpuMs, pages }) => `${cpuMs.toFixed(0)} ms, ${leastCpuMs.toFixed(0)} ms, ${String(pages)} pages`)).join("; ")}; slope ${slope.toFixed(2)})`,
            })),
          measured: judged.length,
        }),
    });
  });

/**
 * One run of the first check as one table.
 *
 * @param command - The command.
 * @returns Completes once the table is written.
 */
const table = (command: Extract<Command, { readonly kind: "table" }>) =>
  Effect.gen(function* tableCommand() {
    const rows = writePlanTable(command.record, command.out);

    yield* Effect.logInfo(`${String(rows)} rows from ${command.record} into ${command.out}`);
  });

/**
 * The ceiling's calibration from the first check's records, written.
 *
 * @param command - The command.
 * @returns Completes once the calibration is written.
 */
const calibrate = (command: Extract<Command, { readonly kind: "calibrate" }>) =>
  Effect.gen(function* calibrateCommand() {
    const calibration = calibrationOf(command.records, budgetMs, command.conditions);

    writeFileSync(command.out, `${JSON.stringify(calibration, undefined, 2)}\n`);
    yield* Effect.logInfo(
      `ceiling ${String(calibration.ceilingKb)} kB: cold CPU = ${calibration.msAtOneMb.toFixed(2)} ms × MB^${calibration.exponent.toFixed(3)}, r2 ${calibration.r2.toFixed(3)} in log CPU, measured over fitted p05 ${calibration.residualFactor.p05.toFixed(2)} p50 ${calibration.residualFactor.p50.toFixed(2)} p95 ${calibration.residualFactor.p95.toFixed(2)} over ${String(calibration.points.length)} actions; memory unequal between runs: ${String(calibration.unequalMemory.length)}`,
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
): Effect.Effect<void, Config.ConfigError | InstallFailed | MeasureFailed> => {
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
