/**
 * Reading a query from an address: each key names one dimension at one value, so an address that
 * gives a key twice names no one case, and is refused, naming the key, never read as its last.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Result } from "effect";
import { queryOf } from "#specimen/specimen.ts";

describe("a query read from an address", () => {
  it("refuses a key given twice, naming it and the value it was first given", () => {
    const read = queryOf([
      ["kind", "choice"],
      ["kind", "slider"],
    ]);

    assert.deepStrictEqual(Result.isFailure(read) ? read.failure : undefined, {
      first: "choice",
      key: "kind",
      kind: "repeated",
      text: "slider",
    });
  });
});
