/**
 * The reals a number in processing may stand for, in exact rational arithmetic: a literal names the
 * double it reads as, and may mean any real that rounds to that double. The compile's
 * `score-above-maximum` law and the run's score bound read SCORE alike through it, so an item the
 * law admits never fails the bound at run time (QTI-service's ruling for LOAD).
 *
 * @module
 */

/**
 * A rational, `n / d` with `d > 0`.
 */
export interface Rational {
  readonly d: bigint;
  readonly n: bigint;
}

/**
 * A finite double's parts: the integer `m` and the exponent `e` with the double exactly `m·2^e`,
 * read from its bits in constant time (IEEE 754 binary64: a subnormal's significand has no hidden
 * bit and its exponent is that of the least normal).
 *
 * @param value - The double, finite.
 * @returns Its parts, `m` signed.
 */
const partsOf = (value: number): { readonly e: bigint; readonly m: bigint } => {
  const bits = new BigUint64Array(new Float64Array([value]).buffer)[0] ?? 0n;
  const biased = (bits >> 52n) & 0x7ffn;
  const fraction = bits & 0xfffffffffffffn;
  const magnitude = biased === 0n ? fraction : fraction | 0x10000000000000n;

  return {
    e: (biased === 0n ? 1n : biased) - 1075n,
    m: bits >> 63n === 1n ? -magnitude : magnitude,
  };
};

/**
 * The double just below a positive finite double: the one whose bits are one less.
 *
 * @param value - The double, positive and finite.
 * @returns The double below it.
 */
const below = (value: number): number => {
  const bits = new BigUint64Array(new Float64Array([value]).buffer);
  bits[0] = (bits[0] ?? 0n) - 1n;

  return new Float64Array(bits.buffer)[0] ?? 0;
};

/**
 * The rational `m·2^e`.
 *
 * @param m - The integer.
 * @param e - The exponent.
 * @returns The rational.
 */
const scaled = (m: bigint, e: bigint): Rational =>
  e >= 0n ? { d: 1n, n: m << e } : { d: 1n << -e, n: m };

/**
 * The rational a finite double is, exactly, built from its bits in constant time.
 *
 * @param value - The double, finite.
 * @returns Its rational.
 */
export const exactOf = (value: number): Rational => {
  const { e, m } = partsOf(value);

  return scaled(m, e);
};

/**
 * The half-way point between a non-negative finite double and its neighbour, exactly: the end of
 * the reals a literal read as that double may mean. The neighbour above is `(m+1)·2^e`, a rational
 * even past the largest double; the neighbour below is the double before it, whose spacing halves
 * below a power of two; none is below 0.
 *
 * @param value - The double, finite and non-negative.
 * @param step - -1 for the lower end, 1 for the upper.
 * @returns The end.
 */
export const endOf = (value: number, step: -1n | 1n): Rational => {
  if (value === 0 && step === -1n) {
    return { d: 1n, n: 0n };
  }

  const { e, m } = partsOf(value);
  const here = scaled(m, e);
  const there = step === 1n ? scaled(m + 1n, e) : exactOf(below(value));

  return { d: 2n * here.d * there.d, n: here.n * there.d + there.n * here.d };
};

/**
 * The least real a non-negative number literal may mean: a literal names the double it reads as,
 * and every real that rounds to that double reads as it, so `0.07692307692307693` may be one
 * thirteenth and `0.2` one fifth.
 *
 * @param value - The double.
 * @returns The least real.
 */
export const leastOf = (value: number): Rational => endOf(value, -1n);

/**
 * The sum of two rationals.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
export const plus = (a: Rational, b: Rational): Rational => ({
  d: a.d * b.d,
  n: a.n * b.d + b.n * a.d,
});

/**
 * Whether one rational exceeds another.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether `a > b`.
 */
export const exceeds = (a: Rational, b: Rational): boolean => a.n * b.d > b.n * a.d;
