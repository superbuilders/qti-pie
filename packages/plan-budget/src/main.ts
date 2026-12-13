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
 * (#plan-budget/report.ts); one of them without the others is refused. `install` reads the scratch
 * cluster as every plan-budget process reads it (#plan-budget/entry.ts), and the CA from
 * `PGSSLROOTCERT`, required: a missing one fails naming it. The first check runs from a
 * composition's own entry script, which imports its logins (#plan-budget/memory-main.ts).
 *
 * @module
 */
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Config, Effect, Option } from "effect";
import type { WatchFailed } from "#plan-budget/backend.ts";
import { Calibration, calibrationOf } from "#plan-budget/calibrate.ts";
import type { CalibrationRefused } from "#plan-budget/calibrate.ts";
import { budgetMs } from "#plan-budget/ceiling.ts";
import { commandOf } from "#plan-budget/cli.ts";
import type { Command } from "#plan-budget/cli.ts";
import { kept, runLine, scratchCluster, superuser } from "#plan-budget/entry.ts";
import { installFresh } from "#plan-budget/install.ts";
import type { InstallFailed } from "#plan-budget/install.ts";
import { MemoryRecord } from "#plan-budget/memory.ts";
import { partNames, RecordLine, verdictOf } from "#plan-budget/run-actions.ts";
import type { ActionVerdict, ScaleVerdict } from "#plan-budget/run-actions.ts";
import { store, storedLinesIn, writeText } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";
import { planTableOf } from "#plan-budget/table.ts";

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
      lockWait: yield* Config.Int("QTI_PIE_PG_LOCK_WAIT"),
      packageDir: process.cwd(),
      port,
      secrets: path.join(homedir(), ".local/var/plan-budget", database),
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
  CalibrationRefused | Config.ConfigError | InstallFailed | StoreFailed | WatchFailed
> => {
  switch (command.kind) {
    case "install": {
      return install(command);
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

runLine(commandOf(process.argv.slice(2)), run);
