/**
 * `math-canonical`'s reader on deep nesting: a text nested twenty thousand deep in each construct
 * that recurses (a group, a brace, `\left(`, an absolute value, a root) reads to its canonical
 * print, its depth held on the heap, never the call stack, which a recursive reader exhausted at
 * 887 nested parentheses under Node's default stack. Oracle: the reader's own grammar, a group of
 * one member printing as the member and an absolute value or root printing its head once a level.
 */
import { assert, describe, it } from "@effect/vitest";
import { mathCanonical } from "#processing/alpha/operators/math-canonical.ts";

/**
 * A text nested to a depth.
 *
 * @param open - Each level's opening.
 * @param close - Each level's closing.
 * @param depth - The depth.
 * @returns The text, `x` at its centre.
 */
const nested = (open: string, close: string, depth: number): string =>
  `${open.repeat(depth)}x${close.repeat(depth)}`;

describe("math-canonical", () => {
  it("reads a text nested twenty thousand deep, a group's print its member's, each bar and root a level", () => {
    const depth = 20_000;
    assert.strictEqual(mathCanonical(nested("(", ")", depth), false), "x");
    assert.strictEqual(mathCanonical(nested("{", "}", depth), false), "x");
    assert.strictEqual(mathCanonical(nested("\\left(", "\\right)", depth), false), "x");
    assert.strictEqual(
      mathCanonical(nested("|", "|", depth), false),
      `${"(| ".repeat(depth)}x${")".repeat(depth)}`,
    );
  });
});
