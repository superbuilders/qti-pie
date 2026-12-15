/**
 * The counted work of a read, as grizzle gives it.
 *
 * - A read's rows: its statement run under EXPLAIN ANALYZE (grizzle's `R.explain`, an
 *   `ExecutedPlan`), and of it the rows every scan of a relation reads, over all its loops: those
 *   it returns and those its filter or its index's recheck drops, a keyed probe's one row among
 *   them ({@link scannedRows}). Rows, not pages: a probe's pages grow with its index's depth, the
 *   bound's own log factor, where its rows do not.
 *
 * @module
 */
import type * as gRun from "@bjornpagen/grizzle/run";
import { Effect } from "effect";

/**
 * The node types that scan a relation or an index, as PostgreSQL 19's EXPLAIN names them: each
 * reads stored rows (or index entries) itself. Every other node (a join, a sort, an aggregate, a
 * function's or a set of values' scan, a bitmap's AND or OR) reads only what its children give it.
 *
 * @see https://www.postgresql.org/docs/current/using-explain.html
 */
const relationScans: ReadonlySet<string> = new Set([
  "Bitmap Heap Scan",
  "Index Only Scan",
  "Index Scan",
  "Sample Scan",
  "Seq Scan",
  "Tid Range Scan",
  "Tid Scan",
]);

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
const ownRows = (node: gRun.PlanNode): number => {
  if (node.nodeType === "Bitmap Index Scan") {
    return node.rows * node.loops;
  }

  return relationScans.has(node.nodeType)
    ? (node.rows + node.removedByFilter + node.removedByRecheck) * node.loops
    : 0;
};

/**
 * The rows every scan under `node` read, over all its loops ({@link ownRows}).
 *
 * @param node - A plan's node.
 * @returns The rows its scans and its descendants' read.
 */
export const scannedRows = (node: gRun.PlanNode): number =>
  ownRows(node) + node.children.reduce((sum, child) => sum + scannedRows(child), 0);

/**
 * The rows a read's scans read ({@link scannedRows}), over the one statement its explain ran.
 *
 * @param explained - Grizzle's `R.explain` of the call.
 * @returns The rows its scans read.
 */
export const scannedRowsOf = <E, Rq>(explained: Effect.Effect<gRun.ExecutedPlan, E, Rq>) =>
  Effect.map(explained, ({ root }) => scannedRows(root));
