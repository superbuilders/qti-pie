/**
 * `xs:float` read and written exactly, against XML Schema's lexical mapping (XML Schema 1.1
 * Part 2 §3.3.4: the binary32 nearest the decimal, ties to the even significand, past the largest
 * an infinity) over the whole range of binary32 exponents: every value read from its exact
 * decimal, with either sign and either exponent letter; every midpoint between two neighbours read
 * as the even one, and a hair either side of it as the nearer; the overflow and underflow
 * boundaries; and every value written as a decimal that reads back as it. The oracle is exact
 * decimal arithmetic over BigInt, independent of the reader's.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { growthFactor, growthLimit, growthRatio } from "@qti-pie/crust/test/growth.ts";
import { Effect } from "effect";
import { floatText, floatValueOf } from "#afa-pnp/float.ts";

/**
 * The exact decimal of a binary value m × 2^e, m a non-negative integer.
 *
 * @param m The significand.
 * @param e The exponent.
 * @returns Its exact decimal, in exponent form.
 */
const exactDecimal = (m: bigint, e: number): string =>
  e >= 0 ? (m << BigInt(e)).toString() : `${(m * 5n ** BigInt(-e)).toString()}e${String(e)}`;

/**
 * The exact decimal of m × 2^e moved by one unit in its 130th place past the last, up or down.
 *
 * @param m The significand.
 * @param e The exponent.
 * @param by 1 or -1.
 * @returns The decimal, in exponent form.
 */
const nudged = (m: bigint, e: number, by: bigint): string => {
  const digits = e >= 0 ? m << BigInt(e) : m * 5n ** BigInt(-e);
  const power = Math.min(e, 0);

  return `${(digits * 10n ** 130n + by).toString()}e${String(power - 130)}`;
};

/**
 * The binary32 values the test reads: for every exponent of the range, the least, an even, an odd
 * and the greatest significand (subnormals at the least exponent).
 *
 * @returns Each value as its significand and exponent.
 */
const values = (): readonly (readonly [bigint, number])[] =>
  Array.from({ length: 104 + 149 + 1 }, (_, at) => at - 149).flatMap((e) =>
    [e === -149 ? 1n : 1n << 23n, (1n << 23n) + 2n, (1n << 23n) + 3n, (1n << 24n) - 1n].map(
      (m) => [m, e] as const,
    ),
  );

describe("xs:float", () => {
  it("reads every binary32 value from its exact decimal, signed and with either exponent letter", () => {
    for (const [m, e] of values()) {
      const value = Number(m) * 2 ** e;
      const text = exactDecimal(m, e);

      assert.strictEqual(floatValueOf(text), value, text);
      assert.strictEqual(floatValueOf(`-${text}`), -value, `-${text}`);
      assert.strictEqual(floatValueOf(text.replace("e", "E")), value, text.replace("e", "E"));
      assert.strictEqual(floatValueOf(floatText(value)), value, `${floatText(value)} for ${text}`);
      assert.strictEqual(
        floatValueOf(floatText(-value)),
        -value,
        `${floatText(-value)} for -${text}`,
      );
    }
  });

  it("reads each midpoint as its even neighbour, and a hair either side as the nearer", () => {
    const infinityPast = (value: number): number =>
      value === 2 ** 128 ? Number.POSITIVE_INFINITY : value;

    for (const [m, e] of values()) {
      const midpoint = exactDecimal(2n * m + 1n, e - 1);
      const even = m % 2n === 0n ? m : m + 1n;

      assert.strictEqual(floatValueOf(midpoint), infinityPast(Number(even) * 2 ** e), midpoint);
      assert.strictEqual(
        floatValueOf(nudged(2n * m + 1n, e - 1, 1n)),
        infinityPast(Number(m + 1n) * 2 ** e),
        `just above ${midpoint}`,
      );
      assert.strictEqual(
        floatValueOf(nudged(2n * m + 1n, e - 1, -1n)),
        Number(m) * 2 ** e,
        `just below ${midpoint}`,
      );
    }
  });

  it("rounds past the largest binary32 to an infinity, and below half the least to 0", () => {
    const largest = exactDecimal((1n << 24n) - 1n, 104);
    const overflow = exactDecimal((1n << 25n) - 1n, 103);

    assert.strictEqual(floatValueOf(largest), 3.4028234663852886e38);
    assert.strictEqual(floatValueOf(overflow), Number.POSITIVE_INFINITY);
    assert.strictEqual(floatValueOf(`-${overflow}`), Number.NEGATIVE_INFINITY);
    assert.strictEqual(floatValueOf(exactDecimal(1n, -150)), 0);
    assert.strictEqual(floatValueOf(nudged(1n, -150, 1n)), 2 ** -149, "just above half the least");
    assert.strictEqual(floatValueOf("9e-46"), 2 ** -149);
    assert.strictEqual(floatValueOf("7.01e-46"), 2 ** -149);
    assert.strictEqual(floatValueOf("7e-46"), 0);
    assert.strictEqual(floatValueOf(`-${exactDecimal(1n, -150)}`), 0);
  });

  it("writes the shortest decimal that reads back: 0.7, 1.1 and 1e-45 for their binary32s", () => {
    assert.strictEqual(floatText(Math.fround(0.7)), "0.7");
    assert.strictEqual(floatText(Math.fround(1.1)), "1.1");
    assert.strictEqual(floatText(2 ** -149), "1e-45");
    assert.strictEqual(floatText(Math.fround(3.4028235e38)), "3.4028235e+38");
  });

  it.effect("reads a literal in time linear in its length, from 160,000 to 1,280,000 digits", () =>
    Effect.gen(function* linearLiteral() {
      const literal = (digits: number): string => `1.${"3".repeat(digits)}`;
      const fewer = literal(160_000);
      const more = literal(160_000 * growthFactor);
      const growth = yield* growthRatio(
        () => floatValueOf(fewer),
        () => floatValueOf(more),
      );

      assert.isBelow(
        growth,
        growthLimit,
        `8 times the digits took ${growth.toFixed(1)} times the thread CPU`,
      );
    }),
  );
});
