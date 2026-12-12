/**
 * The formula calculator's evaluator: the one reader and the one arithmetic of Alpha's
 * `calculator` Portable Custom Interaction (`urn:fdc:alpha.school:2026:calculator`,
 * `#plate/alpha/pci-modules/calculator.ts`), which shows a formula's result as a learner fills its
 * inputs. A configuration is read once, at the boundary ({@link calculatorOf}): an item whose
 * expression, inputs or output do not fit is refused there, naming what fails, so the module, the
 * converter that writes the item and the tests all run the same reader, and a learner's inputs are
 * only ever evaluated against a configuration known to be whole ({@link calculate}).
 *
 * **Exact, never binary.** Every number is a rational of two BigInts in lowest terms: a literal,
 * a learner's input, and every sum, difference, product and quotient, so `0.1 + 0.2` is exactly
 * `3/10`, and the one rounding is the shown result's. There is no power, no constant and no
 * transcendental function, so nothing grows without bound: a literal holds at most 40 digits and
 * an exponent of at most 400, and an operation whose result's numerator or denominator passes
 * 4,096 bits is an overflow, never a frozen page.
 *
 * **One rounding, half up, proved.** A result is shown to `sigFigs` significant figures, half away
 * from zero (the chemistry classroom's and the AP course's convention). For a value `v ≥ 0` scaled
 * so its `sigFigs`-th digit is the units digit, the shown digits are `⌊v + ½⌋ = ⌊(⌊10v⌋ + 5) /
 * 10⌋`, which holds for every real `v` because `⌊x / 10⌋ = ⌊⌊x⌋ / 10⌋`. `⌊10v⌋` is exact for a
 * rational (one BigInt division) and for a square root (`⌊√y⌋ = isqrt(⌊y⌋)` for every real `y ≥
 * 0`), so a square root is shown correctly rounded with no precision loop, irrational or not.
 *
 * **Why a leaf.** It imports nothing and declares only `const`s and types, so
 * `generate-pci-modules.ts` writes its text into the module's factory (each `export ` removed), and
 * the module runs this very code; and a converter imports it as TypeScript from its path.
 *
 * @module
 */
/**
 * A rational number in lowest terms, its denominator positive.
 */
export interface Rational {
  readonly denominator: bigint;
  readonly numerator: bigint;
}

/**
 * The most bits a result's numerator or denominator may hold before it is an overflow.
 */
const calculatorBitLimit = 4096;

/**
 * The most digits a number literal holds, and the largest exponent it writes.
 */
const calculatorLiteralLimits = { digits: 40, exponent: 400 } as const;

/**
 * The most characters an expression and an input's text hold, and the deepest an expression
 * nests.
 */
const calculatorTextLimits = { depth: 64, expression: 600, input: 40 } as const;

/**
 * The greatest common divisor of two non-negative BigInts.
 *
 * @param a One.
 * @param b The other.
 * @returns Their greatest common divisor, 0 for two zeros.
 */
const gcdOf = (a: bigint, b: bigint): bigint => {
  let x = a;
  let y = b;

  while (y !== 0n) {
    [x, y] = [y, x % y];
  }

  return x;
};

/**
 * The absolute value of a BigInt.
 *
 * @param a The BigInt.
 * @returns Its absolute value.
 */
const magnitudeOf = (a: bigint): bigint => (a < 0n ? -a : a);

/**
 * A rational in lowest terms from a numerator and a non-zero denominator.
 *
 * @param numerator The numerator.
 * @param denominator The denominator, not zero.
 * @returns The rational.
 */
export const rationalOf = (numerator: bigint, denominator: bigint): Rational => {
  const sign = denominator < 0n ? -1n : 1n;
  const divisor = gcdOf(magnitudeOf(numerator), magnitudeOf(denominator));

  return { denominator: (sign * denominator) / divisor, numerator: (sign * numerator) / divisor };
};

/**
 * Whether a rational fits the bit limit.
 *
 * @param value The rational.
 * @returns Whether its numerator and denominator each hold at most the limit's bits.
 */
const fitsBits = (value: Rational): boolean =>
  magnitudeOf(value.numerator).toString(2).length <= calculatorBitLimit &&
  value.denominator.toString(2).length <= calculatorBitLimit;

/**
 * Ten to a non-negative power.
 *
 * @param power The power.
 * @returns `10^power`.
 */
const tenTo = (power: number): bigint => 10n ** BigInt(power);

/**
 * The sum of two rationals.
 *
 * @param a One.
 * @param b The other.
 * @returns `a + b`.
 */
export const addRational = (a: Rational, b: Rational): Rational =>
  rationalOf(
    a.numerator * b.denominator + b.numerator * a.denominator,
    a.denominator * b.denominator,
  );

/**
 * The difference of two rationals.
 *
 * @param a The minuend.
 * @param b The subtrahend.
 * @returns `a − b`.
 */
export const subtractRational = (a: Rational, b: Rational): Rational =>
  rationalOf(
    a.numerator * b.denominator - b.numerator * a.denominator,
    a.denominator * b.denominator,
  );

/**
 * The product of two rationals.
 *
 * @param a One.
 * @param b The other.
 * @returns `a × b`.
 */
export const multiplyRational = (a: Rational, b: Rational): Rational =>
  rationalOf(a.numerator * b.numerator, a.denominator * b.denominator);

/**
 * The quotient of two rationals, the divisor not zero.
 *
 * @param a The dividend.
 * @param b The divisor, not zero.
 * @returns `a ÷ b`.
 */
export const divideRational = (a: Rational, b: Rational): Rational =>
  rationalOf(a.numerator * b.denominator, a.denominator * b.numerator);

/**
 * Compare two rationals.
 *
 * @param a One.
 * @param b The other.
 * @returns Negative, zero or positive as `a` is less than, equal to or greater than `b`.
 */
const compareRational = (a: Rational, b: Rational): number => {
  const difference = a.numerator * b.denominator - b.numerator * a.denominator;

  return difference < 0n ? -1 : difference > 0n ? 1 : 0;
};

/**
 * The floor of a rational.
 *
 * @param value The rational.
 * @returns The greatest integer not above it.
 */
const floorOf = (value: Rational): bigint => {
  const quotient = value.numerator / value.denominator;

  return value.numerator < 0n && quotient * value.denominator !== value.numerator
    ? quotient - 1n
    : quotient;
};

/**
 * The ceiling of a rational.
 *
 * @param value The rational.
 * @returns The least integer not below it.
 */
const ceilingOf = (value: Rational): bigint =>
  -floorOf(rationalOf(-value.numerator, value.denominator));

/**
 * The integer square root of a non-negative BigInt, by Newton's iteration from above.
 *
 * @param n The BigInt, not negative.
 * @returns `⌊√n⌋`.
 */
export const integerSquareRoot = (n: bigint): bigint => {
  if (n < 2n) {
    return n;
  }

  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));

  for (;;) {
    const next = (x + n / x) >> 1n;

    if (next >= x) {
      return x;
    }

    x = next;
  }
};

/**
 * A number read from text: its value, or why the text writes none.
 */
export type NumberReading =
  | { readonly kind: "number"; readonly value: Rational }
  | { readonly kind: "malformed" }
  | { readonly kind: "too-large" };

/**
 * Read a decimal number: an optional sign (`signed`), then digits with an optional point and
 * optional digits after it, or a point and digits, then an optional exponent (`e` or `E`, an
 * optional sign, digits). Nothing else: no grouping comma, no space inside, no second sign. At
 * most 40 digits and an exponent of at most 400.
 *
 * @param text The text, already trimmed.
 * @param signed Whether a leading `+` or `-` is read (a learner's input), or not (an expression's
 *   literal, whose sign is the expression's operator).
 * @returns The number, or why the text writes none.
 */
export const decimalOf = (text: string, signed: boolean): NumberReading => {
  let at = 0;
  let negative = false;

  if (signed && (text[at] === "+" || text[at] === "-")) {
    negative = text[at] === "-";
    at += 1;
  }

  const isDigit = (character: string | undefined): boolean =>
    character !== undefined && character >= "0" && character <= "9";
  const whole = at;

  while (isDigit(text[at])) {
    at += 1;
  }

  const wholeDigits = text.slice(whole, at);
  let fractionDigits = "";

  if (text[at] === ".") {
    at += 1;

    const fraction = at;

    while (isDigit(text[at])) {
      at += 1;
    }

    fractionDigits = text.slice(fraction, at);
  }

  if (wholeDigits === "" && fractionDigits === "") {
    return { kind: "malformed" };
  }

  let exponent = 0;

  if (text[at] === "e" || text[at] === "E") {
    at += 1;

    let exponentNegative = false;

    if (text[at] === "+" || text[at] === "-") {
      exponentNegative = text[at] === "-";
      at += 1;
    }

    const start = at;

    while (isDigit(text[at])) {
      at += 1;
    }

    const digits = text.slice(start, at);

    if (digits === "") {
      return { kind: "malformed" };
    }

    let lead = 0;

    while (lead < digits.length - 1 && digits[lead] === "0") {
      lead += 1;
    }

    if (digits.length - lead > 3 || Number(digits) > calculatorLiteralLimits.exponent) {
      return { kind: "too-large" };
    }

    exponent = exponentNegative ? -Number(digits) : Number(digits);
  }

  if (at !== text.length) {
    return { kind: "malformed" };
  }

  const digits = wholeDigits + fractionDigits;

  if (digits.length > calculatorLiteralLimits.digits) {
    return { kind: "too-large" };
  }

  const scale = exponent - fractionDigits.length;
  const magnitude = BigInt(digits);
  const signedMagnitude = negative ? -magnitude : magnitude;

  return {
    kind: "number",
    value:
      scale >= 0
        ? rationalOf(signedMagnitude * tenTo(scale), 1n)
        : rationalOf(signedMagnitude, tenTo(-scale)),
  };
};

/**
 * A rounded number, ready to show: its sign, its significant digits (exactly `sigFigs` of them,
 * as an integer from `10^(sigFigs−1)` to `10^sigFigs − 1`, or 0) and the base-ten exponent of its
 * first digit, taken after the rounding.
 */
export interface Rounded {
  readonly digits: bigint;
  readonly exponent: number;
  readonly negative: boolean;
}

/**
 * The decimal exponent of a positive rational: the `E` with `10^E ≤ a/b < 10^(E+1)`.
 *
 * @param a The numerator, positive.
 * @param b The denominator, positive.
 * @returns `E`.
 */
const exponentOf = (a: bigint, b: bigint): number => {
  let exponent = a.toString().length - b.toString().length;
  const atLeast = (power: number): boolean =>
    power >= 0 ? a >= b * tenTo(power) : a * tenTo(-power) >= b;

  while (!atLeast(exponent)) {
    exponent -= 1;
  }

  while (atLeast(exponent + 1)) {
    exponent += 1;
  }

  return exponent;
};

/**
 * Round `⌊10v⌋` half up to the significant digits, where `v` is the value scaled so its last kept
 * digit is the units digit: `⌊(⌊10v⌋ + 5) / 10⌋`, a carry to `10^sigFigs` moving the exponent up.
 *
 * @param tenfold `⌊10v⌋`.
 * @param exponent The exponent before the rounding.
 * @param sigFigs The significant figures.
 * @param negative The sign.
 * @returns The rounded number.
 */
const roundedFrom = (
  tenfold: bigint,
  exponent: number,
  sigFigs: number,
  negative: boolean,
): Rounded => {
  const digits = (tenfold + 5n) / 10n;

  return digits === tenTo(sigFigs)
    ? { digits: tenTo(sigFigs - 1), exponent: exponent + 1, negative }
    : { digits, exponent, negative };
};

/**
 * Round a rational to significant figures, half away from zero.
 *
 * @param value The rational.
 * @param sigFigs The significant figures, from 1.
 * @returns It rounded.
 */
export const roundRational = (value: Rational, sigFigs: number): Rounded => {
  if (value.numerator === 0n) {
    return { digits: 0n, exponent: 0, negative: false };
  }

  const a = magnitudeOf(value.numerator);
  const b = value.denominator;
  const exponent = exponentOf(a, b);
  const shift = sigFigs - exponent;
  const tenfold = shift >= 0 ? (a * tenTo(shift)) / b : a / (b * tenTo(-shift));

  return roundedFrom(tenfold, exponent, sigFigs, value.numerator < 0n);
};

/**
 * Round the square root of a non-negative rational to significant figures, half up, correctly:
 * an exact root (both terms perfect squares) is rounded as a rational, and any other, irrational,
 * from `⌊10v⌋ = isqrt(⌊10^(2s) · q⌋)`, which the identity in the module's documentation makes
 * exact.
 *
 * @param value The rational, not negative.
 * @param sigFigs The significant figures, from 1.
 * @returns Its square root, rounded.
 */
export const roundSquareRoot = (value: Rational, sigFigs: number): Rounded => {
  const rootNumerator = integerSquareRoot(value.numerator);
  const rootDenominator = integerSquareRoot(value.denominator);

  if (
    rootNumerator * rootNumerator === value.numerator &&
    rootDenominator * rootDenominator === value.denominator
  ) {
    return roundRational(rationalOf(rootNumerator, rootDenominator), sigFigs);
  }

  const a = value.numerator;
  const b = value.denominator;
  const exponent = Math.floor(exponentOf(a, b) / 2);
  const shift = 2 * (sigFigs - exponent);
  const scaled = shift >= 0 ? (a * tenTo(shift)) / b : a / (b * tenTo(-shift));

  return roundedFrom(integerSquareRoot(scaled), exponent, sigFigs, false);
};

/**
 * The superscript digits and minus sign, for the shown exponent.
 */
const superscripts: Readonly<Record<string, string>> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

/**
 * A number as the calculator writes it: `shown`, what the learner sees (a minus sign, and
 * `d.ddd × 10ⁿ` in scientific notation), and `response`, the same in ASCII (`-`, `d.ddde-n`), the
 * response's value.
 */
export interface WrittenNumber {
  readonly response: string;
  readonly shown: string;
}

/**
 * Write a rounded number. Zero is `0`. Fixed notation where the digits say their significance:
 * the first digit's exponent from −3 up to `sigFigs − 1`, but not `sigFigs − 1` with a last digit
 * of 0 (`8350` would read as three figures). Scientific otherwise, with no point for one figure.
 *
 * @param rounded The rounded number.
 * @param sigFigs Its significant figures.
 * @returns It written.
 */
export const writeRounded = (rounded: Rounded, sigFigs: number): WrittenNumber => {
  if (rounded.digits === 0n) {
    return { response: "0", shown: "0" };
  }

  const digits = rounded.digits.toString();
  const { exponent } = rounded;
  const fixed =
    exponent >= -3 &&
    exponent <= sigFigs - 1 &&
    !(exponent === sigFigs - 1 && digits.endsWith("0") && sigFigs > 1);
  const body = fixed
    ? exponent >= 0
      ? digits.slice(exponent + 1) === ""
        ? digits
        : `${digits.slice(0, exponent + 1)}.${digits.slice(exponent + 1)}`
      : `0.${"0".repeat(-exponent - 1)}${digits}`
    : sigFigs === 1
      ? digits
      : `${digits.slice(0, 1)}.${digits.slice(1)}`;
  const exponentText = String(exponent);
  const raised = Array.from(exponentText, (character) => superscripts[character] ?? "").join("");

  return {
    response: `${rounded.negative ? "-" : ""}${body}${fixed ? "" : `e${exponentText}`}`,
    shown: `${rounded.negative ? "−" : ""}${body}${fixed ? "" : ` × 10${raised}`}`,
  };
};

/**
 * The simplest rational in a closed interval of positive rationals, by the Stern–Brocot tree (the
 * continued-fraction descent): the one of least denominator, and of least numerator among those.
 * An integer in the interval is the least ceiling of its low end; otherwise both ends share their
 * integer part `f`, and the answer is `f + 1 / s`, `s` the simplest rational between the
 * reciprocals of the fractional parts.
 *
 * @param low The low end, positive.
 * @param high The high end, not below `low`.
 * @returns The simplest rational from `low` to `high`.
 */
export const simplestBetween = (low: Rational, high: Rational): Rational => {
  const ceiling = ceilingOf(low);

  if (compareRational(rationalOf(ceiling, 1n), high) <= 0) {
    return rationalOf(ceiling, 1n);
  }

  const whole = rationalOf(floorOf(low), 1n);
  const inner = simplestBetween(
    divideRational(rationalOf(1n, 1n), subtractRational(high, whole)),
    divideRational(rationalOf(1n, 1n), subtractRational(low, whole)),
  );

  return addRational(whole, divideRational(rationalOf(1n, 1n), inner));
};

/**
 * The standard atomic weights the empirical formula reads, each as IUPAC's Commission on Isotopic
 * Abundances and Atomic Weights abridges it to five significant figures, of the elements a
 * general chemistry course's percent-composition problems use; an element outside it is refused.
 *
 * @source CIAAW, Abridged Standard Atomic Weights 2024 (Atomic Weights 2021 with the 2024
 *   revisions), https://www.ciaaw.org/abridged-atomic-weights.htm, read 2026-12-12.
 */
export const atomicWeights: Readonly<Record<string, string>> = {
  Ag: "107.87",
  Al: "26.982",
  Ar: "39.95",
  Au: "196.97",
  B: "10.81",
  Ba: "137.33",
  Br: "79.904",
  C: "12.011",
  Ca: "40.078",
  Cl: "35.45",
  Co: "58.933",
  Cr: "51.996",
  Cu: "63.546",
  F: "18.998",
  Fe: "55.845",
  H: "1.0080",
  Hg: "200.59",
  I: "126.90",
  K: "39.098",
  Li: "6.94",
  Mg: "24.305",
  Mn: "54.938",
  N: "14.007",
  Na: "22.990",
  Ne: "20.180",
  Ni: "58.693",
  O: "15.999",
  P: "30.974",
  Pb: "207.2",
  S: "32.06",
  Si: "28.085",
  Sn: "118.71",
  Zn: "65.38",
};

/**
 * The empirical formula's tolerance: a mole ratio is matched by a whole-number ratio within 2% of
 * it, relative, which holds the rounding of percentages given to a tenth of a percent for every
 * element of at least 5% of the mass.
 */
const empiricalTolerance = rationalOf(1n, 50n);

/**
 * The greatest multiplier an empirical formula takes: no subscript ratio past eighths.
 */
const empiricalMostMultiplier = 8n;

/**
 * Why the calculator shows no result for a learner's inputs. Each is said to the learner.
 */
export type CalculatorError =
  | { readonly kind: "division-by-zero" }
  | { readonly kind: "duplicate-element"; readonly symbol: string }
  | { readonly kind: "half-filled"; readonly variable: string }
  | { readonly kind: "negative-square-root" }
  | { readonly kind: "no-whole-number-ratio" }
  | { readonly kind: "not-a-number"; readonly variable: string }
  | { readonly kind: "overflow" }
  | { readonly kind: "percent-not-positive"; readonly variable: string }
  | { readonly kind: "percents-do-not-sum"; readonly sum: string }
  | { readonly kind: "unknown-element"; readonly variable: string };

/**
 * The empirical formula of two or three elements from their mass percentages: each element's
 * moles are its percentage over its atomic weight, exactly; each ratio to the least is matched,
 * within {@link empiricalTolerance}, by the simplest whole-number ratio (Stern–Brocot,
 * {@link simplestBetween}); the multiplier is the least, from the greatest of those denominators
 * to 8, at which every ratio's interval holds a whole number of its parts; and the subscripts are
 * those whole numbers, reduced by their divisor, written in the given order with 1 omitted.
 *
 * @param pairs Each element's symbol and its percentage, positive, in order; two or three.
 * @returns The formula (`CH2O`), or why there is none.
 */
export const empiricalFormulaOf = (
  pairs: readonly { readonly percent: Rational; readonly symbol: string }[],
):
  | { readonly kind: "formula"; readonly formula: string }
  | { readonly kind: "error"; readonly error: CalculatorError } => {
  const symbols = new Set<string>();

  for (const { symbol } of pairs) {
    if (symbols.has(symbol)) {
      return { error: { kind: "duplicate-element", symbol }, kind: "error" };
    }

    symbols.add(symbol);
  }

  const zero = rationalOf(0n, 1n);
  const sum = pairs.reduce((total, { percent }) => addRational(total, percent), zero);

  if (
    compareRational(sum, rationalOf(99n, 1n)) < 0 ||
    compareRational(sum, rationalOf(101n, 1n)) > 0
  ) {
    return {
      error: { kind: "percents-do-not-sum", sum: writeRounded(roundRational(sum, 4), 4).shown },
      kind: "error",
    };
  }

  const moles = pairs.map(({ percent, symbol }) => {
    const weight = decimalOf(atomicWeights[symbol] ?? "", false);

    return weight.kind === "number" ? divideRational(percent, weight.value) : percent;
  });
  const least = moles.reduce((low, each) => (compareRational(each, low) < 0 ? each : low));
  const ratios = moles.map((each) => divideRational(each, least));
  const one = rationalOf(1n, 1n);
  const intervals = ratios.map((ratio) => ({
    high: multiplyRational(ratio, addRational(one, empiricalTolerance)),
    low: multiplyRational(ratio, subtractRational(one, empiricalTolerance)),
    ratio,
  }));
  const start = intervals.reduce((most, { high, low }) => {
    const { denominator } = simplestBetween(low, high);

    return denominator > most ? denominator : most;
  }, 1n);

  for (let multiplier = start; multiplier <= empiricalMostMultiplier; multiplier += 1n) {
    const scale = rationalOf(multiplier, 1n);
    const subscripts = intervals.map(({ high, low, ratio }) => {
      const lowest = ceilingOf(multiplyRational(low, scale));
      const highest = floorOf(multiplyRational(high, scale));
      const nearest = floorOf(addRational(multiplyRational(ratio, scale), rationalOf(1n, 2n)));

      return lowest > highest
        ? undefined
        : nearest < lowest
          ? lowest
          : nearest > highest
            ? highest
            : nearest;
    });

    if (!subscripts.every((subscript) => subscript !== undefined)) {
      continue;
    }
    const whole = subscripts;
    const divisor = whole.reduce((d, subscript) => gcdOf(d, subscript), 0n);

    return {
      formula: pairs
        .map(({ symbol }, index) => {
          const subscript = (whole[index] ?? 1n) / divisor;

          return subscript === 1n ? symbol : `${symbol}${subscript.toString()}`;
        })
        .join(""),
      kind: "formula",
    };
  }

  return { error: { kind: "no-whole-number-ratio" }, kind: "error" };
};

/**
 * One input of a formula: the variable the expression names it by, whether it takes a number or
 * an element's symbol, and whether it may be left empty (the third pair of an empirical formula).
 */
export interface CalculatorInput {
  readonly kind: "element" | "number";
  readonly optional: boolean;
  readonly variable: string;
}

/**
 * A formula calculator as an item writes it: its expression, its output's kind, its significant
 * figures (written exactly for a number) and its inputs, in the screen's order.
 */
export interface CalculatorConfiguration {
  readonly expression: string;
  readonly inputs: readonly CalculatorInput[];
  readonly output: "formula" | "number";
  readonly sigFigs: number | undefined;
}

/**
 * An expression's tree: a literal, a variable, a negation, one of the four operations, or `abs`
 * or `sqrt` of one argument.
 */
export type CalculatorNode =
  | { readonly kind: "literal"; readonly value: Rational }
  | { readonly kind: "variable"; readonly name: string }
  | { readonly kind: "negate"; readonly operand: CalculatorNode }
  | {
      readonly kind: "add" | "divide" | "multiply" | "subtract";
      readonly left: CalculatorNode;
      readonly right: CalculatorNode;
    }
  | { readonly kind: "abs" | "sqrt"; readonly operand: CalculatorNode };

/**
 * A formula calculator read whole: a number's expression and its significant figures, or an
 * empirical formula's pairs of input variables; with its inputs, in the screen's order.
 */
export type Calculator =
  | {
      readonly inputs: readonly CalculatorInput[];
      readonly kind: "number";
      readonly sigFigs: number;
      readonly tree: CalculatorNode;
    }
  | {
      readonly inputs: readonly CalculatorInput[];
      readonly kind: "formula";
      readonly pairs: readonly {
        readonly element: string;
        readonly optional: boolean;
        readonly percent: string;
      }[];
    };

/**
 * The names an input may not take: the functions the expression calls.
 */
export const calculatorReserved: readonly string[] = ["abs", "empiricalFormula", "sqrt"];

/**
 * A raw parse tree, before its calls are checked.
 */
type Parsed =
  | { readonly kind: "number"; readonly value: Rational }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "call"; readonly name: string; readonly args: readonly Parsed[] }
  | { readonly kind: "group" | "negate"; readonly operand: Parsed }
  | {
      readonly kind: "add" | "divide" | "multiply" | "subtract";
      readonly left: Parsed;
      readonly right: Parsed;
    };

/**
 * Whether a character starts a name.
 *
 * @param character The character.
 * @returns Whether it is a letter or `_`.
 */
const startsName = (character: string | undefined): boolean =>
  character !== undefined &&
  ((character >= "a" && character <= "z") ||
    (character >= "A" && character <= "Z") ||
    character === "_");

/**
 * Whether a character continues a name.
 *
 * @param character The character.
 * @returns Whether it is a letter, a digit or `_`.
 */
const continuesName = (character: string | undefined): boolean =>
  startsName(character) || (character !== undefined && character >= "0" && character <= "9");

/**
 * Whether a text is a variable's name: a letter or `_`, then letters, digits or `_`, at most 40.
 *
 * @param text The text.
 * @returns Whether it is.
 */
export const isCalculatorVariable = (text: string): boolean =>
  text.length >= 1 &&
  text.length <= 40 &&
  startsName(text[0]) &&
  Array.from(text).every((character) => continuesName(character));

/**
 * Parse an expression, nested at most 64 levels, the expression itself the first: sums of
 * products of signed factors, a factor a number, a name, a call of a
 * name with arguments, or a parenthesized sum. `-a * b` is `(-a) * b`; there is no power.
 *
 * @param expression The expression.
 * @returns Its tree, or why it does not parse.
 */
const parseExpression = (
  expression: string,
):
  | { readonly kind: "parsed"; readonly tree: Parsed }
  | { readonly kind: "refused"; readonly reason: string } => {
  let at = 0;
  let depth = 0;
  let failure: string | undefined;
  const fail = (reason: string): Parsed => {
    failure ??= reason;

    return { kind: "number", value: rationalOf(0n, 1n) };
  };
  const skip = (): void => {
    while (expression[at] === " ") {
      at += 1;
    }
  };
  const peek = (): string | undefined => {
    skip();

    return expression[at];
  };
  const nest = (read: () => Parsed): Parsed => {
    depth += 1;

    if (depth > calculatorTextLimits.depth) {
      return fail(`it nests deeper than ${String(calculatorTextLimits.depth)} levels`);
    }

    const tree = read();

    depth -= 1;

    return tree;
  };
  const factor = (): Parsed =>
    nest(() => {
      const next = peek();

      if (next === "-" || next === "+") {
        at += 1;

        const signed = peek();

        if (signed === "-" || signed === "+") {
          return fail(`"${signed}" at position ${String(at + 1)} follows a sign: write one sign`);
        }

        const operand = factor();

        return { kind: next === "-" ? "negate" : "group", operand };
      }

      if (next === "(") {
        at += 1;

        const inner = sum();

        if (peek() !== ")") {
          return fail(`a "(" is not closed before position ${String(at + 1)}`);
        }

        at += 1;

        return { kind: "group", operand: inner };
      }

      if (startsName(next)) {
        const start = at;

        while (continuesName(expression[at])) {
          at += 1;
        }

        const name = expression.slice(start, at);

        if (peek() !== "(") {
          return { kind: "name", name };
        }

        at += 1;

        const args: Parsed[] = [];

        if (peek() !== ")") {
          args.push(sum());

          while (peek() === ",") {
            at += 1;
            args.push(sum());
          }
        }

        if (peek() !== ")") {
          return fail(`the call of ${name} is not closed before position ${String(at + 1)}`);
        }

        at += 1;

        return { args, kind: "call", name };
      }

      if (next !== undefined && ((next >= "0" && next <= "9") || next === ".")) {
        const start = at;

        while (
          at < expression.length &&
          (((expression[at] ?? "") >= "0" && (expression[at] ?? "") <= "9") ||
            expression[at] === "." ||
            ((expression[at] === "e" || expression[at] === "E") && at > start) ||
            ((expression[at] === "+" || expression[at] === "-") &&
              (expression[at - 1] === "e" || expression[at - 1] === "E")))
        ) {
          at += 1;
        }

        const literal = expression.slice(start, at);
        const reading = decimalOf(literal, false);
        const mantissa = literal.split("e")[0]?.split("E")[0] ?? "";
        const pointLast = mantissa.endsWith(".");

        return reading.kind === "number" && !pointLast
          ? { kind: "number", value: reading.value }
          : fail(
              reading.kind === "too-large"
                ? `the number "${expression.slice(start, at)}" has more than 40 digits or an exponent past 400`
                : `"${literal}" is no number: write digits after a point`,
            );
      }

      return fail(
        next === undefined
          ? "it ends where a number, a name or a parenthesis must stand"
          : `"${next}" at position ${String(at + 1)} begins no number, name or parenthesis`,
      );
    });
  const product = (): Parsed => {
    let left = factor();

    for (let next = peek(); next === "*" || next === "/"; next = peek()) {
      at += 1;
      left = { kind: next === "*" ? "multiply" : "divide", left, right: factor() };
    }

    return left;
  };
  const sum = (): Parsed => {
    let left = product();

    for (let next = peek(); next === "+" || next === "-"; next = peek()) {
      at += 1;
      left = { kind: next === "+" ? "add" : "subtract", left, right: product() };
    }

    return left;
  };

  if (expression.length > calculatorTextLimits.expression) {
    return {
      kind: "refused",
      reason: `it is longer than ${String(calculatorTextLimits.expression)} characters`,
    };
  }

  const tree = sum();

  if (failure === undefined && peek() !== undefined) {
    failure = `"${expression[at] ?? ""}" at ${String(at + 1)} follows a whole expression`;
  }

  return failure === undefined ? { kind: "parsed", tree } : { kind: "refused", reason: failure };
};

/**
 * The names a tree uses, each as often as it is used.
 *
 * @param tree The tree.
 * @returns Its names, in order.
 */
const namesIn = (tree: Parsed): readonly string[] => {
  switch (tree.kind) {
    case "number":
      return [];
    case "name":
      return [tree.name];
    case "call":
      return tree.args.flatMap(namesIn);
    case "group":
    case "negate":
      return namesIn(tree.operand);
    case "add":
    case "divide":
    case "multiply":
    case "subtract":
      return [...namesIn(tree.left), ...namesIn(tree.right)];
  }
};

/**
 * Read a number expression's tree, checking its calls: `abs` of one argument anywhere, `sqrt` of
 * one argument only as the whole expression (`root`), and nothing else.
 *
 * @param tree The parse tree.
 * @param root Whether it is the whole expression.
 * @returns Its tree, or why it is refused.
 */
const numberTreeOf = (
  tree: Parsed,
  root: boolean,
):
  | { readonly kind: "tree"; readonly tree: CalculatorNode }
  | { readonly kind: "refused"; readonly reason: string } => {
  switch (tree.kind) {
    case "number":
      return { kind: "tree", tree: { kind: "literal", value: tree.value } };
    case "name":
      return { kind: "tree", tree: { kind: "variable", name: tree.name } };
    case "group":
      return numberTreeOf(tree.operand, false);
    case "negate": {
      const operand = numberTreeOf(tree.operand, false);

      return operand.kind === "tree"
        ? { kind: "tree", tree: { kind: "negate", operand: operand.tree } }
        : operand;
    }
    case "call": {
      const [argument, ...more] = tree.args;

      if (tree.name !== "abs" && tree.name !== "sqrt") {
        return {
          kind: "refused",
          reason:
            tree.name === "empiricalFormula"
              ? "empiricalFormula is the whole expression of a formula output, never part of a number's"
              : `it calls ${tree.name}, which is no function: it calls abs and sqrt alone`,
        };
      }

      if (argument === undefined || more.length > 0) {
        return { kind: "refused", reason: `${tree.name} takes exactly one argument` };
      }

      if (tree.name === "sqrt" && !root) {
        return {
          kind: "refused",
          reason: "sqrt stands only as the whole expression, so its result is rounded once",
        };
      }

      const operand = numberTreeOf(argument, false);
      const kind = tree.name === "abs" ? "abs" : "sqrt";

      return operand.kind === "tree"
        ? { kind: "tree", tree: { kind, operand: operand.tree } }
        : operand;
    }
    case "add":
    case "divide":
    case "multiply":
    case "subtract": {
      const left = numberTreeOf(tree.left, false);

      if (left.kind === "refused") {
        return left;
      }

      const right = numberTreeOf(tree.right, false);

      return right.kind === "refused"
        ? right
        : { kind: "tree", tree: { kind: tree.kind, left: left.tree, right: right.tree } };
    }
  }
};

/**
 * Read a formula calculator's configuration whole, or refuse it naming what fails and the repair:
 * its inputs' names unique variable names none of which is reserved; its expression parsing; its
 * names exactly its inputs'; a number output's expression of numbers alone, `sqrt` only as the
 * whole, with significant figures from 1 to 10; a formula output's expression exactly
 * `empiricalFormula` of its inputs' variables, each once, in pairs of an element and a number,
 * two required pairs and an optional third whose both inputs are optional, with no significant
 * figures.
 *
 * @param configuration The configuration as the item writes it.
 * @returns The calculator, or the reason it is refused.
 */
export const calculatorOf = (
  configuration: CalculatorConfiguration,
):
  | { readonly kind: "calculator"; readonly calculator: Calculator }
  | { readonly kind: "refused"; readonly reason: string } => {
  const refused = (reason: string) => ({ kind: "refused", reason }) as const;
  const { expression, inputs, output, sigFigs } = configuration;
  const seen = new Set<string>();

  if (inputs.length === 0) {
    return refused("it marks no input: mark each value the learner types with an input.");
  }

  for (const { variable } of inputs) {
    if (!isCalculatorVariable(variable)) {
      return refused(
        `the input "${variable}" is no variable's name: write a letter or "_", then letters, digits or "_", 40 at most.`,
      );
    }

    if (calculatorReserved.includes(variable)) {
      return refused(`the input "${variable}" takes a function's name: rename it.`);
    }

    if (seen.has(variable)) {
      return refused(`two inputs are named "${variable}": give each its own name.`);
    }

    seen.add(variable);
  }

  const parsed = parseExpression(expression);

  if (parsed.kind === "refused") {
    return refused(`its expression "${expression}" does not parse: ${parsed.reason}.`);
  }

  const names = namesIn(parsed.tree);
  const unused = inputs
    .filter(({ variable }) => !names.includes(variable))
    .map(({ variable }) => variable);
  const unknown = names.filter((name) => !seen.has(name));

  if (unknown.length > 0) {
    return refused(
      `its expression names ${unknown.join(", ")}, which no input is: add the input or correct the expression.`,
    );
  }

  if (unused.length > 0) {
    return refused(
      `its input ${unused.join(", ")} is not in the expression: remove the input or use it.`,
    );
  }

  if (output === "number") {
    if (sigFigs === undefined || !Number.isInteger(sigFigs) || sigFigs < 1 || sigFigs > 10) {
      return refused(
        "a number output writes its significant figures, a whole number from 1 to 10.",
      );
    }

    const elements = inputs
      .filter(({ kind }) => kind === "element")
      .map(({ variable }) => variable);
    const optional = inputs.filter((input) => input.optional).map(({ variable }) => variable);

    if (elements.length > 0 || optional.length > 0) {
      return refused(
        `a number output takes required number inputs alone, and ${[...elements, ...optional].join(", ")} is not one.`,
      );
    }

    const tree = numberTreeOf(parsed.tree, true);

    return tree.kind === "tree"
      ? { calculator: { inputs, kind: "number", sigFigs, tree: tree.tree }, kind: "calculator" }
      : refused(`its expression "${expression}" is refused: ${tree.reason}.`);
  }

  if (sigFigs !== undefined) {
    return refused("a formula output writes no significant figures: remove them.");
  }

  const tree = parsed.tree;
  const formulaShape =
    "write empiricalFormula(element1, percent1, element2, percent2) or with a third, optional pair";

  if (tree.kind !== "call" || tree.name !== "empiricalFormula") {
    return refused(
      `a formula output's expression is one call of empiricalFormula: ${formulaShape}.`,
    );
  }

  if (tree.args.length !== 4 && tree.args.length !== 6) {
    return refused(`empiricalFormula takes two or three pairs: ${formulaShape}.`);
  }

  const byName = new Map(inputs.map((input) => [input.variable, input] as const));
  const pairs: { element: string; optional: boolean; percent: string }[] = [];

  for (let index = 0; index < tree.args.length; index += 2) {
    const element = tree.args[index];
    const percent = tree.args[index + 1];
    const elementInput = element?.kind === "name" ? byName.get(element.name) : undefined;
    const percentInput = percent?.kind === "name" ? byName.get(percent.name) : undefined;
    const third = index === 4;

    if (
      elementInput === undefined ||
      percentInput === undefined ||
      elementInput.kind !== "element" ||
      percentInput.kind !== "number"
    ) {
      return refused(
        `empiricalFormula's pair ${String(index / 2 + 1)} is an element input then a number input, each named alone: ${formulaShape}.`,
      );
    }

    if (elementInput.optional !== third || percentInput.optional !== third) {
      return refused(
        third
          ? "empiricalFormula's third pair is optional, both its inputs: mark both optional."
          : `empiricalFormula's pair ${String(index / 2 + 1)} is required, both its inputs: mark neither optional.`,
      );
    }

    pairs.push({
      element: elementInput.variable,
      optional: third,
      percent: percentInput.variable,
    });
  }

  if (new Set(names).size !== names.length) {
    return refused("empiricalFormula names each input once.");
  }

  return { calculator: { inputs, kind: "formula", pairs }, kind: "calculator" };
};

/**
 * What a calculator shows for a learner's inputs: `incomplete` while a required input is empty
 * (the response is NULL), an `error` said to the learner (NULL too), or the result, `shown` and
 * written as the response's value.
 */
export type Calculated =
  | { readonly kind: "incomplete" }
  | { readonly error: CalculatorError; readonly kind: "error" }
  | { readonly kind: "result"; readonly response: string; readonly shown: string };

/**
 * Evaluate a number tree exactly.
 *
 * @param tree The tree.
 * @param values Each variable's value.
 * @returns Its value, or why it has none.
 */
const valueOf = (
  tree: CalculatorNode,
  values: ReadonlyMap<string, Rational>,
):
  | { readonly kind: "value"; readonly value: Rational }
  | { readonly kind: "error"; readonly error: CalculatorError } => {
  const checked = (value: Rational) =>
    fitsBits(value)
      ? ({ kind: "value", value } as const)
      : ({ error: { kind: "overflow" }, kind: "error" } as const);

  switch (tree.kind) {
    case "literal":
      return { kind: "value", value: tree.value };
    case "variable":
      return { kind: "value", value: values.get(tree.name) ?? rationalOf(0n, 1n) };
    case "negate":
    case "abs":
    case "sqrt": {
      const operand = valueOf(tree.operand, values);

      if (operand.kind === "error") {
        return operand;
      }

      const { numerator, denominator } = operand.value;

      return tree.kind === "negate" || (tree.kind === "abs" && numerator < 0n)
        ? { kind: "value", value: rationalOf(-numerator, denominator) }
        : operand;
    }
    case "add":
    case "divide":
    case "multiply":
    case "subtract": {
      const left = valueOf(tree.left, values);

      if (left.kind === "error") {
        return left;
      }

      const right = valueOf(tree.right, values);

      if (right.kind === "error") {
        return right;
      }

      switch (tree.kind) {
        case "add":
          return checked(addRational(left.value, right.value));
        case "subtract":
          return checked(subtractRational(left.value, right.value));
        case "multiply":
          return checked(multiplyRational(left.value, right.value));
        case "divide":
          return right.value.numerator === 0n
            ? { error: { kind: "division-by-zero" }, kind: "error" }
            : checked(divideRational(left.value, right.value));
      }
    }
  }
};

/**
 * Show a calculator's result for a learner's inputs, each the text the learner typed, by
 * variable; a text is read trimmed, longer than 40 characters it is no number.
 *
 * @param calculator The calculator, read whole.
 * @param texts Each input's text, by variable; an absent one is empty.
 * @returns What it shows.
 */
export const calculate = (
  calculator: Calculator,
  texts: Readonly<Record<string, string>>,
): Calculated => {
  const textOf = (variable: string): string =>
    Object.hasOwn(texts, variable) ? (texts[variable] ?? "").trim() : "";
  const numberOf = (variable: string) => {
    const text = textOf(variable);

    if (text.length > calculatorTextLimits.input) {
      return { kind: "malformed" } as const;
    }

    return decimalOf(text, true);
  };

  if (calculator.kind === "number") {
    const values = new Map<string, Rational>();

    for (const { variable } of calculator.inputs) {
      if (textOf(variable) === "") {
        return { kind: "incomplete" };
      }
    }

    for (const { variable } of calculator.inputs) {
      const reading = numberOf(variable);

      if (reading.kind !== "number") {
        return { error: { kind: "not-a-number", variable }, kind: "error" };
      }

      values.set(variable, reading.value);
    }

    const root = calculator.tree;
    const evaluated = valueOf(root.kind === "sqrt" ? root.operand : root, values);

    if (evaluated.kind === "error") {
      return evaluated;
    }

    if (root.kind === "sqrt" && evaluated.value.numerator < 0n) {
      return { error: { kind: "negative-square-root" }, kind: "error" };
    }

    const written = writeRounded(
      root.kind === "sqrt"
        ? roundSquareRoot(evaluated.value, calculator.sigFigs)
        : roundRational(evaluated.value, calculator.sigFigs),
      calculator.sigFigs,
    );

    return { kind: "result", response: written.response, shown: written.shown };
  }

  const pairs: { percent: Rational; symbol: string }[] = [];

  for (const { element, optional, percent } of calculator.pairs) {
    const symbol = textOf(element);
    const percentText = textOf(percent);

    if (symbol === "" && percentText === "") {
      if (optional) {
        continue;
      }

      return { kind: "incomplete" };
    }

    if (symbol === "" || percentText === "") {
      return optional
        ? {
            error: { kind: "half-filled", variable: symbol === "" ? element : percent },
            kind: "error",
          }
        : { kind: "incomplete" };
    }

    if (!Object.hasOwn(atomicWeights, symbol)) {
      return { error: { kind: "unknown-element", variable: element }, kind: "error" };
    }

    const reading = numberOf(percent);

    if (reading.kind !== "number") {
      return { error: { kind: "not-a-number", variable: percent }, kind: "error" };
    }

    if (reading.value.numerator <= 0n) {
      return { error: { kind: "percent-not-positive", variable: percent }, kind: "error" };
    }

    pairs.push({ percent: reading.value, symbol });
  }

  const formula = empiricalFormulaOf(pairs);

  return formula.kind === "error"
    ? formula
    : { kind: "result", response: formula.formula, shown: formula.formula };
};

/**
 * Whether a text is a response the calculator could have written: for a number, the evaluator's
 * own writing of the value the text reads at its significant figures (so `3.000` at 4, never `3`
 * or `3.0000`); for a formula, elements of the table each followed by no subscript or one from 2,
 * written as the empirical formula writes them.
 *
 * @param calculator The calculator, read whole.
 * @param text The text.
 * @returns Whether the calculator could have written it.
 */
export const isCalculatorResponse = (calculator: Calculator, text: string): boolean => {
  if (calculator.kind === "number") {
    const reading = decimalOf(text, true);

    return (
      reading.kind === "number" &&
      writeRounded(roundRational(reading.value, calculator.sigFigs), calculator.sigFigs)
        .response === text
    );
  }

  let at = 0;
  let elements = 0;

  while (at < text.length) {
    const two = text.slice(at, at + 2);
    const symbol = Object.hasOwn(atomicWeights, two) ? two : text.slice(at, at + 1);

    if (!Object.hasOwn(atomicWeights, symbol)) {
      return false;
    }

    at += symbol.length;
    elements += 1;

    const start = at;

    while ((text[at] ?? "") >= "0" && (text[at] ?? "") <= "9") {
      at += 1;
    }

    const subscript = text.slice(start, at);

    if (subscript !== "" && (subscript.startsWith("0") || subscript === "1")) {
      return false;
    }
  }

  return elements >= 2 && elements <= 3;
};
