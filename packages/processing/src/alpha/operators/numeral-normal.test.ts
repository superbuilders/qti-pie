/**
 * `numeral-normal` against two oracles: the arithmetic meaning of each text (a deletion of
 * parentheses or white space is admitted only where the value the text writes is unchanged), and
 * an exhaustive search of every text of up to five characters over the alphabet the steps read,
 * against the invariant that the operator is idempotent: what it answers, it answers again.
 */
import { assert, describe, it } from "@effect/vitest";
import { numeralNormal } from "#processing/alpha/operators/numeral-normal.ts";

/**
 * The characters numeral-normal's steps read, and one letter and one operator besides.
 */
const alphabet = ["1", "0", ".", "/", "(", ")", " ", "x", "*", "$", ",", "-"] as const;

/**
 * Every text over the alphabet of at most a length.
 *
 * @param length - The most characters.
 * @yields {string} Each text.
 */
const textsUpTo = function* textsUpTo(length: number): Generator<string> {
  const pending: string[] = [""];
  for (let text = pending.pop(); text !== undefined; text = pending.pop()) {
    yield text;
    if (text.length < length) {
      for (const c of alphabet) {
        pending.push(text + c);
      }
    }
  }
};

describe("numeral-normal", () => {
  it("keeps a lone fraction's parentheses where deleting them would join it to its neighbour", () => {
    assert.strictEqual(numeralNormal("(1/2)(3/4)"), "(1/2)(3/4)");
    assert.strictEqual(numeralNormal("(a/2)(3/b)"), "(a/2)(3/b)");
    assert.strictEqual(numeralNormal("(1/2).5"), "(1/2).5");
    assert.strictEqual(numeralNormal("1.(1/2)"), "1.(1/2)");
    assert.strictEqual(numeralNormal("x(1/2)"), "x(1/2)");
    assert.strictEqual(numeralNormal("3/-(1/2)"), "3/-(1/2)");
  });
  it("deletes them, and the white space inside, where an operator no tighter than / stands beside", () => {
    assert.strictEqual(numeralNormal("x*( 1/2 )"), "x*1/2");
    assert.strictEqual(numeralNormal("3*-(1/2)"), "3*-1/2");
    assert.strictEqual(numeralNormal("(a)-(y/3)+(c/x)"), "(a)-y/3+c/x");
    assert.strictEqual(numeralNormal("((1/2))+1"), "1/2+1");
  });
  it("reads a numeric text's white space away before it shortens a numeral", () => {
    assert.strictEqual(numeralNormal("1.0 0"), "1");
    assert.strictEqual(numeralNormal("1 .50"), "1.5");
    assert.strictEqual(numeralNormal("2.0 1/2"), "2 1/2");
    assert.strictEqual(numeralNormal("1.5 0 1/2"), "1.501/2");
  });
  it("reads a thousands comma the same with or without white space beside it", () => {
    assert.strictEqual(numeralNormal("(1, 500)"), numeralNormal("(1,500)"));
  });
  it("reads a currency sign beside an amount as nothing, and keeps one between two numerals", () => {
    assert.strictEqual(numeralNormal("-$5"), "-5");
    assert.strictEqual(numeralNormal("5$"), "5");
    assert.strictEqual(numeralNormal("5$2"), "5$2");
  });
  it("deletes the parentheses enclosing a whole numeric text only where they are one pair", () => {
    assert.strictEqual(numeralNormal("((42))"), "42");
    assert.strictEqual(numeralNormal("(1)+(2)"), "(1)+(2)");
  });
  it("is idempotent on every text of up to five characters", () => {
    for (const text of textsUpTo(5)) {
      const once = numeralNormal(text);
      assert.strictEqual(numeralNormal(once), once, JSON.stringify(text));
    }
  });
});
