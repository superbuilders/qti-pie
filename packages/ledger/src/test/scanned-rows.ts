/**
 * The counted work of the result suite's reads, and its installation's objects, as grizzle gives
 * them.
 *
 * - A read's rows: its served generic plan run under EXPLAIN ANALYZE, under the read's advice, in a
 *   read-only transaction rolled back (a handle's `explainAnalyze`, grizzle
 *   `adapter/served/explain.ts` explainReadAnalyzed), and of it the rows every scan of a relation
 *   reads, over all its loops: those it returns and those its filter or its index's recheck drops,
 *   a keyed probe's one row among them ({@link scannedRows}). Rows, not pages: a probe's pages grow
 *   with its index's depth, the bound's own log factor, where its rows do not.
 * - The installation's objects, each as grizzle's installationMapOf states what it is
 *   ({@link resultInstallation}), never by a COMMENT or a pattern of its name.
 *
 * @module
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect } from "effect";
import { Seating } from "#ledger/test/result-level.ts";

/**
 * The rows a node reads itself, over all its loops: a scan of a relation's, the rows it returned
 * and the rows it read and dropped, by its filter (a join clause a parameterized loop applies to
 * its inner scan among them) or its index's recheck, each a row read however few it keeps, each
 * per loop as PostgreSQL averages them; and a bitmap index scan's, the entries it read into its
 * bitmap, every one of them, however few rows the bitmap's AND keeps for the heap scan above it.
 *
 * @param node - A plan's node.
 * @returns The rows it reads.
 */
const ownRows = (node: gRuntime.ExecutedPlan): number => {
  if (node.node === "Bitmap Index Scan") {
    return node.actual.rows * node.actual.loops;
  }

  switch (node.on.kind) {
    case "relation":
    case "index": {
      return (
        (node.actual.rows + node.actual.removed.byFilter + node.actual.removed.byRecheck) *
        node.actual.loops
      );
    }
    case "function":
    case "none": {
      return 0;
    }
  }
};

/**
 * The rows every scan under `node` read, over all its loops ({@link ownRows}).
 *
 * @param node - A plan's node.
 * @returns The rows its scans and its descendants' read.
 */
export const scannedRows = (node: gRuntime.ExecutedPlan): number =>
  ownRows(node) + node.children.reduce((sum, child) => sum + scannedRows(child), 0);

/**
 * The rows a read's scans read ({@link scannedRows}), over every statement its explain ran.
 *
 * @param explained - A read handle's `explainAnalyze` of the call.
 * @returns The rows its scans read.
 */
export const scannedRowsOf = <E, R>(
  explained: Effect.Effect<readonly gRuntime.ExecutedStatement[], E, R>,
) =>
  Effect.map(explained, (statements) =>
    statements.reduce((sum, { plan }) => sum + scannedRows(plan), 0),
  );

/**
 * The result suite's installation as data (grizzle's installationMapOf of the composition every
 * suite login is compiled over): each table by its schema and name, with what it is, and each
 * function with what it is and its advice. Compiled at its first use, once.
 */
export const resultInstallation = (() => {
  let compiled: gCompile.InstallationMap | undefined;

  return (): gCompile.InstallationMap => {
    compiled ??= gCompile.installationMapOf(Seating);

    return compiled;
  };
})();
