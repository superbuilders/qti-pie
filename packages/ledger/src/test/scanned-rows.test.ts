/**
 * The rows a plan's scans read (`scannedRows`), against a plan PostgreSQL 19 prints for a read of
 * two indexes ANDed into one bitmap: EXPLAIN (ANALYZE, FORMAT JSON) of a Bitmap Heap Scan over a
 * BitmapAnd of two Bitmap Index Scans, each of which reads 500 entries, whose AND keeps 3 rows.
 * Every entry each index scan read is a row read, which the heap scan's 3 rows leave out: 1003.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { scannedRows } from "#ledger/test/scanned-rows.ts";
import type { PlanNode } from "#ledger/test/scanned-rows.ts";

/**
 * The plan's nodes, as EXPLAIN's JSON writes them, the fields the count reads.
 */
const bitmapAnd: PlanNode = {
  "Actual Loops": 1,
  "Actual Rows": 3,
  "Node Type": "Bitmap Heap Scan",
  Plans: [
    {
      "Actual Loops": 1,
      "Actual Rows": 0,
      "Node Type": "BitmapAnd",
      Plans: [
        { "Actual Loops": 1, "Actual Rows": 500, "Node Type": "Bitmap Index Scan" },
        { "Actual Loops": 1, "Actual Rows": 500, "Node Type": "Bitmap Index Scan" },
      ],
    },
  ],
  "Relation Name": "presence",
  "Rows Removed by Index Recheck": 0,
};

describe("the rows a plan's scans read", () => {
  it("counts every entry a bitmap index scan reads beside the rows its heap scan returns", () => {
    assert.strictEqual(scannedRows(bitmapAnd), 1003);
  });
});
