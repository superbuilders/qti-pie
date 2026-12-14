/**
 * The rows a plan's scans read (`scannedRows`), against a plan PostgreSQL 19 prints for a read of
 * two indexes ANDed into one bitmap: EXPLAIN ANALYZE of a Bitmap Heap Scan, as grizzle's explain
 * decodes it, over a BitmapAnd of two Bitmap Index Scans, each of which reads 500 entries, whose
 * AND keeps 3 rows. Every entry each index scan read is a row read, which the heap scan's 3 rows
 * leave out: 1003.
 *
 * @module
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, it } from "@effect/vitest";
import { scannedRows } from "#ledger/test/scanned-rows.ts";

/**
 * A node of the plan as grizzle's explain decodes it, with what it did: its rows and its loops,
 * and no row removed.
 *
 * @param node - Its node type.
 * @param on - What it reads.
 * @param rows - The rows it returned a loop.
 * @param children - Its children.
 * @returns The node.
 */
const executed = (
  node: string,
  on: gRuntime.ExecutedPlan["on"],
  rows: number,
  children: readonly gRuntime.ExecutedPlan[],
): gRuntime.ExecutedPlan => ({
  actual: {
    loops: 1,
    removed: { byFilter: 0, byJoinFilter: 0, byRecheck: 0 },
    rows,
    searches: 0,
    startupMs: 0,
    totalMs: 0,
  },
  buffers: { sharedHit: 0, sharedRead: 0 },
  children,
  node,
  on,
  rows,
  startupCost: 0,
  totalCost: 0,
  width: 0,
});

/**
 * One of the two indexes the bitmap reads.
 *
 * @param index - Its name.
 * @returns Its scan, which reads 500 entries.
 */
const indexScan = (index: string) =>
  executed(
    "Bitmap Index Scan",
    { index: { name: index }, kind: "index", relation: "Presence" },
    500,
    [],
  );

/**
 * The plan's nodes.
 */
const bitmapAnd = executed("Bitmap Heap Scan", { kind: "relation", relation: "Presence" }, 3, [
  executed("BitmapAnd", { kind: "none" }, 0, [indexScan("presence_a"), indexScan("presence_b")]),
]);

describe("the rows a plan's scans read", () => {
  it("counts every entry a bitmap index scan reads beside the rows its heap scan returns", () => {
    assert.strictEqual(scannedRows(bitmapAnd), 1003);
  });
});
