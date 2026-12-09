/**
 * The first check's records as one table a reader works from: a row for every planned step of every
 * action, its statement's prepared name or its judge block's name, its size, and its cold and warm
 * plannings (planner memory, the backend's CPU and PostgreSQL's planning time), with the action's
 * verdict and, where the watchdog or PostgreSQL stopped the action, a row for the step it stopped
 * at.
 *
 * @module
 */
import { regex } from "arkregex";
import { memoryVerdictOf, stopDetailOf } from "#plan-budget/memory.ts";
import type { MemoryRecord } from "#plan-budget/memory.ts";

/**
 * Kilobytes in a megabyte, as EXPLAIN's MEMORY counts them.
 */
const kbPerMb = 1024;

/**
 * The table's columns, in order.
 */
const columns = [
  "action",
  "verdict",
  "step",
  "source",
  "name",
  "bytes",
  "cold_mb",
  "cold_cpu_ms",
  "cold_ms",
  "warm_mb",
  "warm_cpu_ms",
  "warm_ms",
  "stopped",
  "load",
] as const;

/**
 * One action's rows: one for each planned step, and one for the step it stopped at, if any.
 *
 * @param record - The action's record.
 * @returns Its rows, each its cells.
 */
const rowsOf = (record: MemoryRecord): readonly (readonly string[])[] => {
  const verdict = memoryVerdictOf(record);
  const load = record.load.toFixed(0);
  const { end } = record.measured;
  const planned = record.measured.plans.map((plan) => [
    record.action,
    verdict,
    String(plan.step),
    plan.source,
    plan.name,
    String(plan.bytes),
    (plan.cold.usedKb / kbPerMb).toFixed(3),
    plan.cold.cpuMs.toFixed(2),
    plan.cold.ms.toFixed(2),
    (plan.warm.usedKb / kbPerMb).toFixed(3),
    plan.warm.cpuMs.toFixed(2),
    plan.warm.ms.toFixed(2),
    "",
    load,
  ]);

  switch (end.kind) {
    case "complete": {
      return planned;
    }
    case "overBudget":
    case "refused": {
      return [
        ...planned,
        [
          record.action,
          verdict,
          `stop at ${String(end.step)}`,
          end.source,
          end.name,
          String(end.bytes),
          "",
          "",
          "",
          "",
          "",
          "",
          `${end.kind}: ${stopDetailOf(record, end).replaceAll(regex("\\s+", "gu"), " ").slice(0, 200)}`,
          load,
        ],
      ];
    }
  }
};

/**
 * A run's records as one table of tab-separated values: its text, and how many rows it holds
 * under its header.
 *
 * @param records - The run's records.
 * @returns The table.
 */
export const planTableOf = (
  records: readonly MemoryRecord[],
): { readonly text: string; readonly rows: number } => {
  const rows = records.flatMap(rowsOf);

  return {
    rows: rows.length,
    text: `${[columns, ...rows].map((cells) => cells.join("\t")).join("\n")}\n`,
  };
};
