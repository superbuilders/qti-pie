/**
 * The exact reading of a double (`#processing/least-real.ts`) over the extremes of IEEE 754
 * binary64, each built from its bits in constant time, so even the largest double reads at once.
 * The oracle is the format itself: a double is its significand times a power of two, so the least
 * subnormal is 2^-1074, 0.1 reads as 3602879701896397·2^-55, the largest double is the integer
 * (2^53 - 1)·2^971, and the reals a double stands for end half a spacing either side of it: the
 * spacing above 1 is 2^-52 and below it 2^-53, and above the largest double it is 2^971.
 */
import { assert, describe, it } from "@effect/vitest";
import { endOf, exactOf } from "#processing/least-real.ts";
import type { Rational } from "#processing/least-real.ts";

/**
 * A rational in lowest terms with a positive denominator, as a pair of texts to compare.
 *
 * @param rational - The rational.
 * @returns Its lowest terms.
 */
const lowest = (rational: Rational): string => {
  let a = rational.n < 0n ? -rational.n : rational.n;
  let b = rational.d;
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  const divisor = a === 0n ? rational.d : a;

  return `${String(rational.n / divisor)}/${String(rational.d / divisor)}`;
};

describe("the exact reading of a double", () => {
  it("reads the extremes exactly, from the bits, and ends their reals half a spacing either side", () => {
    assert.deepStrictEqual(
      [0, -0, Number.MIN_VALUE, 2 ** -1022 - Number.MIN_VALUE, 2 ** -1022, 0.1, 1, -2].map(
        (value) => lowest(exactOf(value)),
      ),
      [
        "0/1",
        "0/1",
        `1/${String(2n ** 1074n)}`,
        `${String(2n ** 52n - 1n)}/${String(2n ** 1074n)}`,
        `1/${String(2n ** 1022n)}`,
        `3602879701896397/${String(2n ** 55n)}`,
        "1/1",
        "-2/1",
      ],
    );
    assert.strictEqual(
      lowest(exactOf(Number.MAX_VALUE)),
      `${String((2n ** 53n - 1n) * 2n ** 971n)}/1`,
    );
    assert.strictEqual(lowest(endOf(1, 1n)), lowest({ d: 2n ** 53n, n: 2n ** 53n + 1n }));
    assert.strictEqual(lowest(endOf(1, -1n)), lowest({ d: 2n ** 54n, n: 2n ** 54n - 1n }));
    assert.strictEqual(lowest(endOf(0, -1n)), "0/1");
    assert.strictEqual(
      lowest(endOf(Number.MAX_VALUE, 1n)),
      `${String((2n ** 53n - 1n) * 2n ** 971n + 2n ** 970n)}/1`,
    );
    assert.strictEqual(lowest(endOf(Number.MIN_VALUE, -1n)), `1/${String(2n ** 1075n)}`);
  });
});
