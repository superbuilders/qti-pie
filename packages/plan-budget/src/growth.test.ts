/**
 * The growth slope's bound, held to its meaning: near 0 for an action whose pages stay the child's
 * own, and near 1 for one that reads every row.
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { descentSlope, slopeOf } from "#plan-budget/growth.ts";

describe("slopeOf", () => {
  it("is near 0 for an action whose pages stay the child's own, and near 1 for one that reads every row", () => {
    const sizes = [1, 10, 100];

    assert.isBelow(
      Math.abs(Option.getOrThrow(slopeOf(sizes.map((size) => ({ pages: 400, size }))))),
      descentSlope,
    );
    assert.isBelow(
      Option.getOrThrow(slopeOf(sizes.map((size, at) => ({ pages: 400 + 40 * at, size })))),
      descentSlope,
    );
    assert.isAbove(
      Option.getOrThrow(slopeOf(sizes.map((size) => ({ pages: 400 * size, size })))),
      0.99,
    );
  });
});
