/**
 * The rows a plan's scans read (`scannedRows`), against a plan PostgreSQL 19 prints for a read of
 * two indexes ANDed into one bitmap: EXPLAIN ANALYZE of a Bitmap Heap Scan, as grizzle's explain
 * decodes it (`R.PlanNode`), over a BitmapAnd of two Bitmap Index Scans, each of which reads 500
 * entries, whose AND keeps 3 rows. Every entry each index scan read is a row read, which the heap
 * scan's 3 rows leave out: 1003.
 *
 * @module
 */
import type * as gRun from "@bjornpagen/grizzle/run";
import { assert, describe, it } from "@effect/vitest";
import { scannedRows } from "#ledger/test/scanned-rows.ts";

/**
 * A node of the plan as grizzle's explain decodes it, with what it did: its rows, one loop, and no
 * row removed.
 *
 * @param nodeType - Its node type.
 * @param rows - The rows it returned a loop.
 * @param children - Its children.
 * @returns The node.
 */
const executed = (
  nodeType: string,
  rows: number,
  children: readonly gRun.PlanNode[],
): gRun.PlanNode => ({
  children,
  loops: 1,
  nodeType,
  removedByFilter: 0,
  removedByRecheck: 0,
  rows,
  sharedHit: 0,
  sharedRead: 0,
  totalMs: 0,
});

/**
 * One of the two indexes the bitmap reads: its scan, which reads 500 entries.
 */
const indexScan = executed("Bitmap Index Scan", 500, []);

/**
 * The plan's nodes.
 */
const bitmapAnd = executed("Bitmap Heap Scan", 3, [
  executed("BitmapAnd", 0, [indexScan, indexScan]),
]);

describe("the rows a plan's scans read", () => {
  it("counts every entry a bitmap index scan reads beside the rows its heap scan returns", () => {
    assert.strictEqual(scannedRows(bitmapAnd), 1003);
  });
});
