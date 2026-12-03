/**
 * XML Schema's `xs:float`, exactly: its value space is IEEE 754 binary32 (XML Schema 1.1 Part 2
 * §3.3.4, "the value space of float contains the non-zero numbers m × 2^e, where m is an integer
 * whose absolute value is less than 2^24, and e is an integer between −149 and 104, inclusive",
 * beside the zeros, the infinities and NaN), and a decimal literal denotes the binary32 value
 * nearest it, ties to the even significand ("the nearest ... rounding to even", §3.3.4.2, the
 * lexical mapping). {@link floatValueOf} rounds the decimal to binary32 in one step, over exact
 * integers, never through binary64, whose rounding first would round some decimals the wrong way
 * (1.0000000596046448 lies above the midpoint of 1 and the next binary32, yet its binary64 is the
 * midpoint itself). A literal whose magnitude rounds past the largest binary32 is an infinity, as
 * the lexical mapping gives it. {@link floatText} writes the shortest decimal that reads back as
 * the same value.
 *
 * Every value is held as the JavaScript number equal to it: each binary32 value is a binary64
 * value.
 *
 * @module
 */

/**
 * 2^24, the bound of a binary32 significand.
 */
const significandBound = 1n << 24n;

/**
 * Round a positive rational `numerator / denominator` to the nearest binary32 value, ties to even:
 * find the binary exponent e with 2^23 <= q / 2^e < 2^24 from the operands' bit lengths, correct it
 * a step at a time, hold it at -149 for a subnormal, and round the significand once.
 *
 * @param numerator The numerator, above 0.
 * @param denominator The denominator, above 0.
 * @returns The binary32 value, `Infinity` past the largest.
 */
const roundPositive = (numerator: bigint, denominator: bigint): number => {
  let exponent = numerator.toString(2).length - denominator.toString(2).length - 24;
  const scaled = (at: number): readonly [bigint, bigint] =>
    at >= 0 ? [numerator, denominator << BigInt(at)] : [numerator << BigInt(-at), denominator];

  for (;;) {
    const [top, bottom] = scaled(exponent);
    const quotient = top / bottom;

    if (quotient >= significandBound) {
      exponent += 1;
    } else if (quotient < significandBound >> 1n) {
      exponent -= 1;
    } else {
      break;
    }
  }

  if (exponent < -149) {
    exponent = -149;
  }

  const [top, bottom] = scaled(exponent);
  let significand = top / bottom;
  const twice = (top % bottom) * 2n;

  if (twice > bottom || (twice === bottom && significand % 2n === 1n)) {
    significand += 1n;
  }

  if (significand === significandBound) {
    significand >>= 1n;
    exponent += 1;
  }

  if (exponent > 104) {
    return Number.POSITIVE_INFINITY;
  }

  return Number(significand) * 2 ** exponent;
};

/**
 * The significant digits a literal is rounded from: 120 decimal digits place it against every
 * binary32 midpoint (a midpoint has at most 113 significant decimal digits), and one more digit,
 * a 1, stands for every nonzero digit after them, so the rounding is the literal's and its cost is
 * one pass over the text.
 */
const significantDigits = 120;

/**
 * The parts of a decimal literal: its sign, its leading significant digits as an integer (a sticky
 * 1 after them when a later digit is nonzero), and the power of ten they are scaled by.
 *
 * @param text A literal of `xs:float`'s decimal form, collapsed.
 * @returns Its parts.
 */
const decimalParts = (
  text: string,
): { readonly digits: bigint; readonly negative: boolean; readonly power: number } => {
  const negative = text.startsWith("-");
  const unsigned = text.startsWith("-") || text.startsWith("+") ? text.slice(1) : text;
  const lower = unsigned.indexOf("e");
  const exponentAt = lower === -1 ? unsigned.indexOf("E") : lower;
  const mantissa = exponentAt === -1 ? unsigned : unsigned.slice(0, exponentAt);
  const exponent = exponentAt === -1 ? 0 : Number(unsigned.slice(exponentAt + 1));
  const point = mantissa.indexOf(".");
  const whole = point === -1 ? mantissa : mantissa.slice(0, point);
  const fraction = point === -1 ? "" : mantissa.slice(point + 1);
  const all = `${whole}${fraction}`;
  let first = 0;

  while (first < all.length && all[first] === "0") {
    first += 1;
  }

  const kept = all.slice(first, first + significantDigits);
  const rest = all.slice(first + significantDigits);
  const sticky = rest.replaceAll("0", "") !== "";
  const scale = all.length - first - kept.length;

  return {
    digits: kept === "" ? 0n : BigInt(sticky ? `${kept}1` : kept),
    negative,
    power: exponent - fraction.length + scale - (sticky ? 1 : 0),
  };
};

/**
 * The binary32 value a decimal literal of `xs:float` denotes, rounded once, ties to even; `INF`,
 * `-INF` and `NaN` denote themselves. A negative zero is 0, which it equals (XML Schema 1.1 Part 2
 * §3.3.4: "Equality is identity, except that 0 = −0"), so a value has one form.
 *
 * A literal whose decimal exponent puts it beyond 10^60 or below 10^-60 is an infinity or 0, which
 * it rounds to whatever its digits, so the exact arithmetic never meets a huge power of ten.
 *
 * @param text The literal, collapsed, in `xs:float`'s lexical space.
 * @returns The value.
 */
export const floatValueOf = (text: string): number => {
  if (text === "INF") {
    return Number.POSITIVE_INFINITY;
  }

  if (text === "-INF") {
    return Number.NEGATIVE_INFINITY;
  }

  if (text === "NaN") {
    return Number.NaN;
  }

  const { digits, negative, power } = decimalParts(text);

  if (digits === 0n) {
    return 0;
  }

  const magnitude = digits.toString().length + power;

  if (magnitude < -60) {
    return 0;
  }

  if (magnitude > 60) {
    return negative ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  }

  const value =
    power >= 0
      ? roundPositive(digits * 10n ** BigInt(power), 1n)
      : roundPositive(digits, 10n ** BigInt(-power));

  return negative && value !== 0 ? -value : value;
};

/**
 * Whether a number is a binary32 value: one `xs:float` holds.
 *
 * @param value The number.
 * @returns Whether it is.
 */
export const isFloatValue = (value: number): boolean =>
  Number.isNaN(value) || Math.fround(value) === value;

/**
 * Write a binary32 value as the shortest decimal that {@link floatValueOf} reads back as it:
 * `INF`, `-INF` and `NaN` for the special values.
 *
 * @param value The value, a binary32 value.
 * @returns Its text.
 */
export const floatText = (value: number): string => {
  if (Number.isNaN(value)) {
    return "NaN";
  }

  if (value === Number.POSITIVE_INFINITY) {
    return "INF";
  }

  if (value === Number.NEGATIVE_INFINITY) {
    return "-INF";
  }

  for (let digits = 1; digits <= 9; digits += 1) {
    const text = String(Number(value.toPrecision(digits)));

    if (floatValueOf(text) === value) {
      return text;
    }
  }

  return String(value);
};
