/**
 * `com.alpha-1edtech.AlgebraicEquivalence`, its oracle TimeBack's QTI service's own table of
 * verdicts (beyond-qti-2, `algebraic-equivalence.test.ts`, every case it states), and the operator
 * entry's reading of its operands. The differential against the service's code itself, over
 * generated and corpus pairs, runs outside this public repository (lane QP-TB-OPS), since the
 * corpus is real content.
 */
import { assert, describe, it } from "@effect/vitest";
import {
  algebraicallyEquivalent,
  algebraicEquivalenceOperator,
} from "#processing/alpha/operators/algebraic-equivalence.ts";
import { customOperatorOf } from "#processing/registry.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { container, isText, nullOf, single, textValue } from "#processing/value.ts";
import type { Text, Value } from "#processing/value.ts";

/**
 * The service's table: each pair and its verdict.
 */
const table: readonly (readonly [string, string, boolean])[] = [
  ["3(m+7)", "3*(m+7)", true],
  ["3(m+7)", "3m+21", true],
  ["(x+1)^2", "x^2+2x+1", true],
  ["1+2", "2+1", true],
  ["2x+1", "1+2x", true],
  ["2*3", "6", true],
  ["1+2", "3", true],
  ["1/2", "0.5", true],
  ["  2x + 1 ", "1+2x", true],
  ["a+b", "b+a", true],
  ["2(a+b)", "2a+2b", true],
  ["3(m+7)", "3m+7", false],
  ["2x", "2x+1", false],
  ["1+2", "4", false],
  ["x+1", "y+1", false],
  ["", "", false],
  ["x", "", false],
  ["not math", "also not", false],
  ["3(m+7", "3m+21", false],
  [`${"1+".repeat(1000)}1`, "2", false],
  ["import(x)", "x", false],
  ["config({})", "0", false],
  ["100000!", "1", false],
  ["factorial(5)", "120", false],
  ["5!", "120", false],
  ["x mod 2", "x mod 2", false],
  ["x % 2", "x % 2", false],
  ["-x + 2x", "x", true],
  ["x^2", "x*x", true],
  ["6/2", "3", true],
  [Array.from({ length: 200 }, () => "9").join("*"), "1", false],
  [`${"(".repeat(200)}1${")".repeat(200)}`, "1", false],
  [`${"x+".repeat(127)}x`, "128*x", false],
  [`${"x%(".repeat(22)}x${")".repeat(22)}`, "x", false],
  [`${"(".repeat(25)}x${"+1%)".repeat(25)}`, "x", false],
  ["floor(x)", "floor(x)", false],
  ["floor(x+0.5)", "round(x)", false],
  ["mod(x,2)", "mod(x,2)", false],
  ["abs(x)", "x", false],
  ["sqrt(x^2)", "abs(x)", true],
  ["x*x", "x^2", true],
  ["asin(x)", "asin(x)", true],
  ["asin(x/2)", "asin(x/2)", true],
  ["acos(x)", "acos(x)", true],
  ["acos(x/2)", "acos(x/2)", true],
  ["asin(0.5)", "asin(1/2)", true],
  ["acos(x) + asin(x)", "asin(x) + acos(x)", true],
  ["2*e", "e+e", true],
  ["e", "exp(1)", false],
  ["i+1", "1+i", true],
  ["i*i", "-1", false],
  ["2*i", "i+i", true],
  ["E", "exp(1)", false],
  ["ln(x)", "log(x)", true],
  ["ln(2)", "0.693", false],
  ["log(x)", "log(x)", true],
  ["log(exp(x))", "x", true],
  ["log10(x)", "log10(x)", true],
  ["log10(100)", "2", true],
  ["1/2x", "x/2", true],
  ["50%", "0.5", true],
  ["x + 10%", "1.1x", true],
  ["2.40 * 10^-9", "2.4e-9", true],
  ["(6*x + 7*y + 8*z)8", "48x + 56y + 64z", true],
  ["−4×(x÷2)", "-2·x", true],
  ["0x^2+5y+6", "5y+6", true],
  ["4/8 in", "1/2 in", true],
  ["7E454", "8", false],
  ["x/0", "1", false],
  ["sqrt(-4)^0", "1", false],
  ["true", "true", false],
  ["constructor + 1", "1 + constructor", true],
];

/**
 * The oracle the table is.
 */
const oracle =
  "TimeBack's QTI service's isAlgebraicallyEquivalent (beyond-qti-2 0f3d7b96), its stated verdicts";

/**
 * The operator's value over two operand values, through its registry entry.
 *
 * @param first - The first operand's value.
 * @param second - The second's.
 * @returns Its value.
 */
const applied = (first: Value, second: Value): Value => {
  const bound = algebraicEquivalenceOperator.bind([undefined, undefined]);

  return bound === undefined ? assert.fail("binds") : bound.evaluate([first, second]);
};

/**
 * A text that is not empty, for a pair's parts.
 *
 * @param written - The text.
 * @returns It.
 */
const text = (written: string): Text => (isText(written) ? written : assert.fail("a text"));

describe("com.alpha-1edtech.AlgebraicEquivalence", () => {
  it.effect("gives every verdict TimeBack's service states, either way round", (ctx) =>
    everyMember(
      ctx,
      {
        box: "every pair of the service's own table, as written and swapped",
        members: [
          { a: "3(m+7)", b: "3*(m+7)", expected: true },
          ...table.flatMap(([a, b, expected]) => [
            { a, b, expected },
            { a: b, b: a, expected },
          ]),
        ],
        oracle,
        suite: "processing/alpha/algebraic-equivalence-table",
      },
      ({ a, b, expected }) => {
        assert.strictEqual(algebraicallyEquivalent(a, b), expected, `${a} against ${b}`);
      },
    ),
  );

  it("gives each of six variables values of its own: a+b+c+d+e+f differs from 2a+b+c+d+e+0.615", () => {
    assert.isFalse(algebraicallyEquivalent("a+b+c+d+e+f", "2*a+b+c+d+e+0.615"));
    assert.isTrue(algebraicallyEquivalent("a+b+c+d+e+f", "f+e+d+c+b+a"));
  });

  it("samples a function where it is defined: sqrt(x - 20) equals itself, and not sqrt(x - 21)", () => {
    assert.isTrue(algebraicallyEquivalent("sqrt(x - 20)", "sqrt(x - 20)"));
    assert.isFalse(algebraicallyEquivalent("sqrt(x - 20)", "sqrt(x - 21)"));
  });

  it("is found by its class, whatever its definition, and by no definition", () => {
    const className = "com.alpha-1edtech.AlgebraicEquivalence";
    assert.strictEqual(
      customOperatorOf({ class: className, definition: undefined }),
      algebraicEquivalenceOperator,
    );
    assert.strictEqual(
      customOperatorOf({ class: className, definition: "https://example.org/anything" }),
      algebraicEquivalenceOperator,
    );
    assert.isUndefined(customOperatorOf({ class: undefined, definition: className }));
  });

  it("reads each operand as the service reduces it, and NULL by QTI's NULL law", () => {
    const yes = single("boolean", true);
    const no = single("boolean", false);
    assert.deepStrictEqual(
      applied(textValue("string", "3(m+7)"), textValue("string", "3m+21")),
      yes,
    );
    assert.deepStrictEqual(applied(single("integer", 6n), textValue("string", "2*3")), yes);
    assert.deepStrictEqual(applied(single("float", 0.5), textValue("string", "1/2")), yes);
    assert.deepStrictEqual(
      applied(
        container("multiple", "string", ["2x"].filter(isText)),
        textValue("identifier", "x+x"),
      ),
      yes,
    );
    assert.deepStrictEqual(
      applied(
        container("multiple", "string", ["2x", "x+x"].filter(isText)),
        textValue("string", "2x"),
      ),
      no,
    );
    assert.deepStrictEqual(applied(single("boolean", true), textValue("string", "1")), no);
    assert.deepStrictEqual(
      applied(single("pair", { first: text("A"), second: text("B") }), textValue("string", "B*A")),
      yes,
      "the service held a pair as its text: two names side by side read as a product",
    );
    assert.deepStrictEqual(
      applied(single("point", { x: 3n, y: 4n }), textValue("string", "12")),
      no,
      "the service held a point as its text: two numbers side by side read as no expression",
    );
    assert.deepStrictEqual(applied(single("duration", 2.5), textValue("string", "5/2")), yes);
    assert.deepStrictEqual(
      applied(
        single("directedPair", { source: text("x"), target: text("y") }),
        textValue("string", "x*y"),
      ),
      yes,
      "the service held a directed pair as its text: two names side by side read as a product",
    );
    assert.deepStrictEqual(
      applied(nullOf({ base: "string", cardinality: "single" }), textValue("string", "1")),
      nullOf({ base: "boolean", cardinality: "single" }),
    );
  });
});
