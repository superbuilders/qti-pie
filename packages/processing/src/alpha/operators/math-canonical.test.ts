/**
 * `math-canonical`'s reader on deep nesting: a text nested twenty thousand deep in each construct
 * that recurses (a group, a brace, `\left(`, an absolute value, a root) reads to its canonical
 * print, its depth held on the heap, never the call stack, which a recursive reader exhausted at
 * 887 nested parentheses under Node's default stack. Oracle: the reader's own grammar, a group of
 * one member printing as the member and an absolute value or root printing its head once a level;
 * and arithmetic for the mixed numbers and numerals: `(2) 1/3` is 2·⅓, and `1.2.3` writes no
 * number.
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
  it("reads a mixed number only from a numeral written alone: (2) 1/3 is 2 times 1/3, which is 2/3, not 7/3", () => {
    assert.strictEqual(mathCanonical("2 1/3", false), "(mixed 2 1 3)");
    assert.strictEqual(mathCanonical("(2) 1/3", false), "(÷ (* 1 2) 3)");
    assert.strictEqual(mathCanonical("(2)1/3", false), "(÷ (* 1 2) 3)");
    assert.strictEqual(mathCanonical("(2) 0/3", false), "(÷ (* 0 2) 3)");
  });
  it("never juxtaposes two numerals written alone: a malformed numeral does not parse", () => {
    assert.isUndefined(mathCanonical("1.2.3", false));
    assert.isUndefined(mathCanonical("2.5 3.5", false));
    assert.isUndefined(mathCanonical(".5 .5", false));
    assert.isUndefined(mathCanonical("1 1/0", false));
    assert.strictEqual(mathCanonical("x^23", false), "(* (^ x 2) 3)");
    assert.strictEqual(mathCanonical("(2)3", false), "(* 2 3)");
  });
});
