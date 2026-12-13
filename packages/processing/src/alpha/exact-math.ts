/**
 * Exact canonical forms of the expressions the `equivalent` operator's math arms admit (spec
 * reading `response-domain`), so two expressions are equal exactly where their forms are equal:
 * no sampling, no floating point.
 *
 * **The class.** An admitted expression is a quotient of two exponential polynomials over the
 * constants, in the variables it names. A term is `c · π^k · Π p^(f_p) · Π x^(a_x) · exp(Σ_b E_b(x)
 * · ln b)`: `c` rational, `k` and each `a_x` an integer, `p` a prime and `f_p` a rational in (0, 1)
 * (a radical), and each `E_b` a polynomial of the variables with rational coefficients and no
 * constant term, of a base `b` that is a prime or Euler's number (written `\exp`, or `e^{X}` where
 * the arm reads `e` as Euler's number, {@link Reading}), times the circular atoms `sin v` and `cos
 * v` of single variables `v` (`tan`, `cot`, `sec` and `csc` of `v` their quotients), kept in the
 * normal form modulo `sin² v + cos² v − 1` (spec reading `trigonometry-of-a-variable`). Everything
 * else is outside it, and an expression outside it is never an equivalent: a logarithm, a
 * trigonometric function of anything but one variable, an inverse one or a negative power of one,
 * an absolute value or factorial of anything but a constant, a root or non-integer power of
 * anything but a constant positive term, a variable or π in an exponent's base, π in an exponent, a
 * constant power of Euler's number, and a negative constant under a non-integer power.
 *
 * **Why the form is canonical.** Terms with equal atoms are collected, so a sum is zero exactly
 * where it has no term, by three facts:
 *
 * - Functions `x^a · exp(F(x))` with distinct `(a, F)`, the exponents `F` polynomials with no
 *   constant term, are linearly independent over the constants (an exponential polynomial with
 *   distinct exponents vanishes on an open set only when each coefficient does);
 * - Distinct exponent maps `(E_b)` give distinct `F = Σ E_b ln b`: `1` and the `ln p` are linearly
 *   independent over the rationals (Lindemann: `e^r` is transcendental for rational `r ≠ 0`; and
 *   unique factorisation);
 * - The constants `π^k · Π p^(f_p)`, `f_p` in [0, 1), are linearly independent over the rationals: π
 *   is transcendental over the algebraic numbers (Lindemann), and products of rational powers of
 *   distinct primes with exponents reduced into [0, 1) are linearly independent over the rationals
 *   (Besicovitch 1940; Mordell 1953).
 * - The circular monomials `sin^ε v · cos^k v`, ε in {0, 1}, are `e^{±iv}`'s combinations mapped one
 *   to one onto Laurent polynomials in `e^{iv}`, so with the rest they are exponential polynomials
 *   with distinct exponents, independent as the first fact says.
 *
 * A quotient `N/D` equals `N'/D'` as a function, wherever both are defined, exactly where `N·D' −
 * N'·D` is zero: the class is an integral domain of analytic functions. So `(x^2-1)/(x-1)` is
 * `x+1`.
 *
 * **What it costs.** Deciding the identity of expressions with powers is polynomial identity
 * testing, for which no deterministic method is known that does not expand: `(x+1)^n` has `n+1`
 * terms. So an answer is held to its key ({@link Budget}): a power or factorial whose result would
 * exceed the key's own degree or coefficient size by more than the answer's length is outside the
 * class. A legitimate answer reaches no further than its key; one that does is a text written to
 * cost what it says, and costs nothing.
 *
 * Every walk of a tree is a descent (`#processing/alpha/descent.ts`), so depth costs memory, never
 * the call stack.
 *
 * @module
 */
import { regex } from "arkregex";
import { descend, settled } from "#processing/alpha/descent.ts";
import type { Descent } from "#processing/alpha/descent.ts";

/**
 * A rational number in lowest terms, its denominator positive.
 */
export interface Rational {
  readonly d: bigint;
  readonly n: bigint;
}

/**
 * The magnitude of an integer.
 *
 * @param n - The integer.
 * @returns Its magnitude.
 */
const abs = (n: bigint): bigint => (n < 0n ? -n : n);

/**
 * The greatest common divisor of two integers, not negative.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their divisor.
 */
const gcd = (a: bigint, b: bigint): bigint => {
  let x = abs(a);
  let y = abs(b);
  while (y !== 0n) {
    [x, y] = [y, x % y];
  }

  return x;
};

/**
 * A rational from a numerator and a non-zero denominator.
 *
 * @param n - The numerator.
 * @param d - The denominator, not zero.
 * @returns The rational in lowest terms.
 */
export const rational = (n: bigint, d: bigint): Rational => {
  const g = gcd(n, d);
  const sign = d < 0n ? -1n : 1n;

  return g === 0n ? { d: 1n, n: 0n } : { d: (sign * d) / g, n: (sign * n) / g };
};

/**
 * Zero.
 */
export const zero = rational(0n, 1n);

/**
 * One.
 */
const one = rational(1n, 1n);

/**
 * The sum of two rationals.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
export const plus = (a: Rational, b: Rational): Rational =>
  rational(a.n * b.d + b.n * a.d, a.d * b.d);

/**
 * The product of two rationals.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
export const times = (a: Rational, b: Rational): Rational => rational(a.n * b.n, a.d * b.d);

/**
 * A rational's reciprocal: none of zero.
 *
 * @param a - The rational.
 * @returns Its reciprocal.
 */
export const reciprocal = (a: Rational): Rational | undefined =>
  a.n === 0n ? undefined : rational(a.d, a.n);

/**
 * A rational's negation.
 *
 * @param a - The rational.
 * @returns Its negation.
 */
export const negated = (a: Rational): Rational => ({ d: a.d, n: -a.n });

/**
 * Whether a rational is an integer.
 *
 * @param a - The rational.
 * @returns Whether it is.
 */
const isInteger = (a: Rational): boolean => a.d === 1n;

/**
 * Whether the first of two rationals is at most the second.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether `a ≤ b`.
 */
export const atMost = (a: Rational, b: Rational): boolean => a.n * b.d <= b.n * a.d;

/**
 * The difference of two rationals' magnitudes taken whole: `|a − b|`.
 *
 * @param a - One.
 * @param b - The other.
 * @returns The distance.
 */
export const distance = (a: Rational, b: Rational): Rational => {
  const difference = plus(a, negated(b));

  return difference.n < 0n ? negated(difference) : difference;
};

/**
 * A rational's floor.
 *
 * @param a - The rational.
 * @returns The greatest integer at most it.
 */
const floorOf = (a: Rational): bigint => {
  const q = a.n / a.d;

  return a.n < 0n && q * a.d !== a.n ? q - 1n : q;
};

/**
 * An integer to a non-negative integer power.
 *
 * @param base - The base.
 * @param power - The power, at least 0.
 * @returns The power.
 */
const integerPower = (base: bigint, power: bigint): bigint => {
  let result = 1n;
  let square = base;
  for (let k = power; k > 0n; k /= 2n) {
    if (k % 2n === 1n) {
      result *= square;
    }

    if (k > 1n) {
      square *= square;
    }
  }

  return result;
};

/**
 * A rational to an integer power: none of zero to a negative power.
 *
 * @param a - The base.
 * @param power - The power.
 * @returns The power.
 */
const rationalPower = (a: Rational, power: bigint): Rational | undefined => {
  const base = power < 0n ? reciprocal(a) : a;

  return base === undefined
    ? undefined
    : rational(integerPower(base.n, abs(power)), integerPower(base.d, abs(power)));
};

/**
 * A decimal numeral, as written or as ECMAScript's `String` writes a binary64: sign, digits, a
 * fraction, an exponent.
 */
const decimalNumeral = regex("^([-+]?)([0-9]*)(?:[.]([0-9]*))?(?:[eE]([-+]?[0-9]+))?$", "u");

/**
 * A numeral's leading zeros.
 */
const leadingZeros = regex("^0+", "u");

/**
 * The decimal exponents of the leading digit a binary64 spans: `Number.MAX_VALUE` is below 10^309
 * and `Number.MIN_VALUE` above 10^-324 (IEEE 754 binary64, ECMA-262 §6.1.6.1).
 */
const decimalExponents = {
  least: Math.floor(Math.log10(Number.MIN_VALUE)),
  most: Math.floor(Math.log10(Number.MAX_VALUE)),
} as const;

/**
 * A decimal numeral's exact value, its digits read as written: `0.1` is 1/10, `1e+21` is 10^21,
 * `-0` is 0. None where its value is not zero and its leading digit's decimal exponent is past
 * those a binary64 spans ({@link decimalExponents}), where a double reads it as an infinity or as
 * zero, so a numeral never costs more bits than its digits and binary64's range: an exponent
 * written to cost what it says (`1e400000000`) is read in one comparison, never built.
 *
 * @param text - The numeral.
 * @returns Its value, or none where it is no decimal numeral or past binary64's range.
 */
export const decimalOf = (text: string): Rational | undefined => {
  const match = decimalNumeral.exec(text);
  if (match === null) {
    return undefined;
  }

  const [, sign = "", whole = "", fraction = "", exponent = "0"] = match;
  if (whole === "" && fraction === "") {
    return undefined;
  }

  const written = `${whole}${fraction}`;
  const significant = written.replace(leadingZeros, "");
  if (significant === "") {
    return zero;
  }

  const scale = BigInt(exponent) - BigInt(fraction.length);
  const leading = scale + BigInt(significant.length - 1);
  if (leading > BigInt(decimalExponents.most) || leading < BigInt(decimalExponents.least)) {
    return undefined;
  }

  const digits = BigInt(significant) * (sign === "-" ? -1n : 1n);

  return scale >= 0n
    ? rational(digits * integerPower(10n, scale), 1n)
    : rational(digits, integerPower(10n, -scale));
};

/**
 * The binary logarithm of an integer's magnitude, rounded down; 0 for 0 and 1: the bits a
 * coefficient's magnitude costs.
 *
 * @param n - The integer.
 * @returns Its logarithm.
 */
const lg = (n: bigint): number => (n === 0n ? 0 : abs(n).toString(2).length - 1);

/**
 * The work one form's reading may still do, in term operations: each product of two terms, each
 * term a power of a sine expands into, and each product of two monomials of exponents. It is
 * charged before the work is done, the whole of a product at once ({@link spent}), so a reading
 * never does more than it was given; once a charge is refused the reading is outside the class
 * ({@link formOfTree}). A key's own form, which is trusted, is read with all it needs.
 */
interface Meter {
  left: number;
}

/**
 * Charges a meter, before the work: `false`, and the meter spent for good, where the cost is past
 * what it has left.
 *
 * @param meter - The meter.
 * @param cost - The term operations about to be done.
 * @returns Whether they may be.
 */
const spent = (meter: Meter, cost: number): boolean => {
  meter.left = cost > meter.left ? Number.NEGATIVE_INFINITY : meter.left - cost;

  return meter.left >= 0;
};

/**
 * The bound below which Miller–Rabin with the first thirteen primes as witnesses decides primality
 * exactly (Sorenson and Webster, "Strong pseudoprimes to twelve prime bases", Math. Comp. 86
 * (2017): ψ13 = 3317044064679887385961981): the integers this module factors are below it, and a
 * power that needs a larger one factored is outside the class.
 *
 * @formatConstant
 */
const certifiedBelow = 3317044064679887385961981n;

/**
 * The thirteen witnesses certified below {@link certifiedBelow}.
 *
 * @formatConstant
 */
const witnesses = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n] as const;

/**
 * A modular power.
 *
 * @param base - The base.
 * @param power - The power, at least 0.
 * @param modulus - The modulus, at least 1.
 * @returns `base^power mod modulus`.
 */
const modularPower = (base: bigint, power: bigint, modulus: bigint): bigint => {
  let result = 1n % modulus;
  let square = base % modulus;
  for (let k = power; k > 0n; k /= 2n) {
    if (k % 2n === 1n) {
      result = (result * square) % modulus;
    }

    square = (square * square) % modulus;
  }

  return result;
};

/**
 * Whether an integer below {@link certifiedBelow}, at least 2, is prime: Miller–Rabin over the
 * certified witnesses, exact there.
 *
 * @param n - The integer.
 * @returns Whether it is prime.
 */
const isPrime = (n: bigint): boolean => {
  if (witnesses.some((p) => p === n)) {
    return true;
  }

  if (witnesses.some((p) => n % p === 0n)) {
    return false;
  }

  let odd = n - 1n;
  let twos = 0;
  while (odd % 2n === 0n) {
    odd /= 2n;
    twos += 1;
  }

  return witnesses.every((a) => {
    let x = modularPower(a, odd, n);
    if (x === 1n || x === n - 1n) {
      return true;
    }

    for (let r = 1; r < twos; r += 1) {
      x = (x * x) % n;
      if (x === n - 1n) {
        return true;
      }
    }

    return false;
  });
};

/**
 * A non-trivial factor of a composite odd integer by Pollard's rho with Brent's cycle finding, its
 * polynomials `x² + c` tried for `c` = 1, 2, … until one splits it, each step charged to a meter
 * first: none where the meter refuses a step. A step costs a product and a greatest common divisor
 * of integers below {@link certifiedBelow}, about what a term operation costs, and a factor `p`
 * takes about `√p` steps, so a composite of two primes near 2^41 takes about 2^20, which the meter
 * holds to the answer's budget.
 *
 * @param n - The composite.
 * @param meter - The meter.
 * @returns A factor strictly between 1 and `n`, or none.
 */
const rhoFactor = (n: bigint, meter: Meter): bigint | undefined => {
  for (let c = 1n; ; c += 1n) {
    let y = 2n;
    let x = 2n;
    let g = 1n;
    for (let power = 1n; g === 1n; power *= 2n) {
      x = y;
      for (let k = 0n; k < power && g === 1n; k += 1n) {
        if (!spent(meter, 1)) {
          return undefined;
        }

        y = (y * y + c) % n;
        g = gcd(abs(x - y), n);
      }
    }

    if (g !== n) {
      return g;
    }
  }
};

/**
 * The prime factorisation of a positive integer below {@link certifiedBelow}.
 *
 * @param n - The integer.
 * @param meter - The meter each rho step is charged to ({@link rhoFactor}).
 * @returns Each prime with its multiplicity, or none where the meter refuses a step.
 */
const factorised = (n: bigint, meter: Meter): ReadonlyMap<bigint, bigint> | undefined => {
  const found = new Map<bigint, bigint>();
  const pending: bigint[] = [n];
  for (let m = pending.pop(); m !== undefined; m = pending.pop()) {
    if (m === 1n) {
      continue;
    }

    if (m % 2n === 0n) {
      found.set(2n, (found.get(2n) ?? 0n) + 1n);
      pending.push(m / 2n);
    } else if (isPrime(m)) {
      found.set(m, (found.get(m) ?? 0n) + 1n);
    } else {
      const factor = rhoFactor(m, meter);
      if (factor === undefined) {
        return undefined;
      }

      pending.push(factor, m / factor);
    }
  }

  return found;
};

/**
 * A positive rational's exponents over the primes, each integer, negative for the denominator's:
 * none where its numerator or denominator is past {@link certifiedBelow}.
 *
 * @param a - The rational, positive.
 * @param meter - The meter each rho step is charged to ({@link rhoFactor}).
 * @returns Each prime's exponent, or none where the meter refuses a step.
 */
const primeExponents = (a: Rational, meter: Meter): ReadonlyMap<bigint, bigint> | undefined => {
  if (a.n >= certifiedBelow || a.d >= certifiedBelow) {
    return undefined;
  }

  const numerator = factorised(a.n, meter);
  const denominator = numerator === undefined ? undefined : factorised(a.d, meter);
  if (numerator === undefined || denominator === undefined) {
    return undefined;
  }

  const exponents = new Map(numerator);
  for (const [p, k] of denominator) {
    exponents.set(p, (exponents.get(p) ?? 0n) - k);
  }

  return exponents;
};

/**
 * A monomial of the variables: each variable's exponent, none zero.
 */
type Monomial = ReadonlyMap<string, bigint>;

/**
 * A monomial's key: its variables in order with their exponents.
 *
 * @param monomial - The monomial.
 * @returns Its key.
 */
const monomialKey = (monomial: Monomial): string => {
  const names = [...monomial.keys()].toSorted();
  let key = "";
  for (const name of names) {
    key += `${key === "" ? "" : "*"}${name}^${String(monomial.get(name) ?? 0n)}`;
  }

  return key;
};

/**
 * The product of two monomials.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
const monomialTimes = (a: Monomial, b: Monomial): Monomial => {
  const product = new Map(a);
  for (const [name, power] of b) {
    const sum = (product.get(name) ?? 0n) + power;
    if (sum === 0n) {
      product.delete(name);
    } else {
      product.set(name, sum);
    }
  }

  return product;
};

/**
 * A polynomial of the variables with rational coefficients, an exponent's: each monomial by its
 * key, every coefficient non-zero, every exponent positive.
 */
type Polynomial = ReadonlyMap<
  string,
  { readonly coefficient: Rational; readonly monomial: Monomial }
>;

/**
 * A polynomial's key: its monomials in order with their coefficients.
 *
 * @param polynomial - The polynomial.
 * @returns Its key.
 */
const polynomialKey = (polynomial: Polynomial): string =>
  [...polynomial.keys()]
    .toSorted()
    .map((key) => {
      const { coefficient } = polynomial.get(key) ?? { coefficient: zero };

      return `${String(coefficient.n)}/${String(coefficient.d)}:${key}`;
    })
    .join("+");

/**
 * A polynomial scaled by a rational.
 *
 * @param polynomial - The polynomial.
 * @param factor - The factor.
 * @returns The scaled polynomial.
 */
const polynomialScaled = (polynomial: Polynomial, factor: Rational): Polynomial =>
  factor.n === 0n
    ? new Map()
    : new Map(
        [...polynomial].map(([key, { coefficient, monomial }]) => [
          key,
          { coefficient: times(coefficient, factor), monomial },
        ]),
      );

/**
 * The sum of two polynomials.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
const polynomialPlus = (a: Polynomial, b: Polynomial): Polynomial => {
  const sum = new Map(a);
  for (const [key, { coefficient, monomial }] of b) {
    const total = plus(sum.get(key)?.coefficient ?? zero, coefficient);
    if (total.n === 0n) {
      sum.delete(key);
    } else {
      sum.set(key, { coefficient: total, monomial });
    }
  }

  return sum;
};

/**
 * The product of two polynomials, its monomials' products charged to a meter first: none where the
 * meter refuses them.
 *
 * @param a - One.
 * @param b - The other.
 * @param meter - The meter.
 * @returns Their product, or none.
 */
const polynomialTimes = (a: Polynomial, b: Polynomial, meter: Meter): Polynomial | undefined => {
  if (!spent(meter, a.size * b.size)) {
    return undefined;
  }

  const product = new Map<
    string,
    { readonly coefficient: Rational; readonly monomial: Monomial }
  >();
  for (const left of a.values()) {
    for (const right of b.values()) {
      const monomial = monomialTimes(left.monomial, right.monomial);
      const key = monomialKey(monomial);
      const total = plus(
        product.get(key)?.coefficient ?? zero,
        times(left.coefficient, right.coefficient),
      );
      if (total.n === 0n) {
        product.delete(key);
      } else {
        product.set(key, { coefficient: total, monomial });
      }
    }
  }

  return product;
};

/**
 * A polynomial's constant term and the rest.
 *
 * @param polynomial - The polynomial.
 * @returns Its constant and its non-constant part.
 */
const splitConstant = (
  polynomial: Polynomial,
): { readonly constant: Rational; readonly rest: Polynomial } => {
  const rest = new Map(polynomial);
  const constant = rest.get("")?.coefficient ?? zero;
  rest.delete("");

  return { constant, rest };
};

/**
 * A term's atoms: each variable's integer exponent, π's, each prime's radical exponent in (0, 1),
 * each exponential base's exponent polynomial, none constant, and the circular atoms' exponents
 * ({@link circularKey}): `sin v` at most 1, `cos v` any, both at least 1, the normal form modulo
 * `sin² v + cos² v − 1` ({@link reducedOf}).
 */
interface Atoms {
  readonly circular: Monomial;
  readonly exps: ReadonlyMap<string, Polynomial>;
  readonly pi: bigint;
  readonly radicals: ReadonlyMap<bigint, Rational>;
  readonly variables: Monomial;
}

/**
 * A term: a non-zero coefficient times its atoms.
 */
interface Term {
  readonly atoms: Atoms;
  readonly coefficient: Rational;
}

/**
 * A sum of terms, each by its atoms' key: zero where it has none.
 */
type Sum = ReadonlyMap<string, Term>;

/**
 * An admitted expression's form: a quotient of two sums, the divisor not zero.
 */
export interface Form {
  readonly den: Sum;
  readonly num: Sum;
}

/**
 * The atoms of a constant rational.
 */
const noAtoms: Atoms = {
  circular: new Map(),
  exps: new Map(),
  pi: 0n,
  radicals: new Map(),
  variables: new Map(),
};

/**
 * Atoms' key.
 *
 * @param atoms - The atoms.
 * @returns Their key.
 */
const atomsKey = (atoms: Atoms): string =>
  [
    monomialKey(atoms.variables),
    String(atoms.pi),
    [...atoms.radicals]
      .toSorted(([a], [b]) => (a < b ? -1 : 1))
      .map(([p, f]) => `${String(p)}^${String(f.n)}/${String(f.d)}`)
      .join("*"),
    [...atoms.exps.keys()]
      .toSorted()
      .map((base) => `${base}:${polynomialKey(atoms.exps.get(base) ?? new Map())}`)
      .join(";"),
    monomialKey(atoms.circular),
  ].join("|");

/**
 * A sum of one term, none where its coefficient is zero.
 *
 * @param term - The term.
 * @returns The sum.
 */
const sumOf = (term: Term): Sum =>
  term.coefficient.n === 0n ? new Map() : new Map([[atomsKey(term.atoms), term]]);

/**
 * Adds a term into a sum being built, in place: its coefficient added to that of the term with its
 * atoms, the term dropped where they cancel.
 *
 * @param into - The sum being built.
 * @param term - The term.
 */
const addTerm = (into: Map<string, Term>, term: Term): void => {
  const key = atomsKey(term.atoms);
  const total = plus(into.get(key)?.coefficient ?? zero, term.coefficient);
  if (total.n === 0n) {
    into.delete(key);
  } else {
    into.set(key, { atoms: term.atoms, coefficient: total });
  }
};

/**
 * A circular atom's key: the function's name and its variable, a space between, which no name G
 * prints holds.
 *
 * @param fn - `sin` or `cos`.
 * @param variable - The variable.
 * @returns The key.
 */
const circularKey = (fn: "cos" | "sin", variable: string): string => `${fn} ${variable}`;

/**
 * The circular atoms' prefix of a sine.
 */
const sinePrefix = circularKey("sin", "");

/**
 * A term in the normal form modulo `sin² v + cos² v − 1` for each variable `v`: each `sin^k v`, `k`
 * at least 2, written `sin^(k mod 2) v · (1 − cos² v)^(k div 2)` and expanded by the binomial
 * theorem, so every term keeps `sin v` to degree at most 1. The terms `sin^ε v · cos^k v`, ε in
 * {0, 1}, are linearly independent over the rest of the class: through `e^{±iv}` they are
 * independent exponential polynomials (spec reading `response-domain`), so a sum in this form is
 * zero exactly where it has no term.
 *
 * @param term - The term, its circular exponents not negative.
 * @param meter - The meter each expansion's terms are charged to first.
 * @returns Its normal form's terms, the term alone where no sine is past degree 1, or none where
 *   the meter refuses an expansion.
 */
const reducedOf = (term: Term, meter: Meter): readonly Term[] | undefined => {
  if (
    ![...term.atoms.circular].some(([name, power]) => name.startsWith(sinePrefix) && power >= 2n)
  ) {
    return [term];
  }

  let reduced = sumOf(term);
  for (const [name, power] of term.atoms.circular) {
    if (!name.startsWith(sinePrefix) || power < 2n) {
      continue;
    }

    const cosine = circularKey("cos", name.slice(sinePrefix.length));
    const half = power / 2n;
    if (!spent(meter, reduced.size * (Number(half) + 1))) {
      return undefined;
    }

    const next = new Map<string, Term>();
    for (const each of reduced.values()) {
      const kept = new Map(each.atoms.circular);
      if (power % 2n === 0n) {
        kept.delete(name);
      } else {
        kept.set(name, 1n);
      }

      let binomial = 1n;
      for (let j = 0n; j <= half; j += 1n) {
        const circular = new Map(kept);
        const cosinePower = (circular.get(cosine) ?? 0n) + 2n * j;
        if (cosinePower !== 0n) {
          circular.set(cosine, cosinePower);
        }

        addTerm(next, {
          atoms: { ...each.atoms, circular },
          coefficient: times(each.coefficient, rational(j % 2n === 0n ? binomial : -binomial, 1n)),
        });
        binomial = (binomial * (half - j)) / (j + 1n);
      }
    }

    reduced = next;
  }

  return [...reduced.values()];
};

/**
 * The sum of two sums.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
const sumPlus = (a: Sum, b: Sum): Sum => {
  const sum = new Map(a);
  for (const [key, term] of b) {
    const total = plus(sum.get(key)?.coefficient ?? zero, term.coefficient);
    if (total.n === 0n) {
      sum.delete(key);
    } else {
      sum.set(key, { atoms: term.atoms, coefficient: total });
    }
  }

  return sum;
};

/**
 * A sum scaled by a rational.
 *
 * @param a - The sum.
 * @param factor - The factor.
 * @returns The scaled sum.
 */
const sumScaled = (a: Sum, factor: Rational): Sum =>
  factor.n === 0n
    ? new Map()
    : new Map(
        [...a].map(([key, term]) => [
          key,
          { atoms: term.atoms, coefficient: times(term.coefficient, factor) },
        ]),
      );

/**
 * A prime to a rational power, as a term: its integer part in the coefficient, its fraction a
 * radical.
 *
 * @param p - The prime.
 * @param power - The power.
 * @returns The term.
 */
const primePower = (p: bigint, power: Rational): Term => {
  const whole = floorOf(power);
  const fraction = plus(power, rational(-whole, 1n));

  return {
    atoms: {
      ...noAtoms,
      radicals: fraction.n === 0n ? new Map() : new Map([[p, fraction]]),
    },
    coefficient: rationalPower(rational(p, 1n), whole) ?? one,
  };
};

/**
 * The product of two terms: coefficients multiplied, exponents added, a radical's whole part
 * carried into the coefficient.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
const termTimes = (a: Term, b: Term): Term => {
  let coefficient = times(a.coefficient, b.coefficient);
  const radicals = new Map(a.atoms.radicals);
  for (const [p, f] of b.atoms.radicals) {
    const total = plus(radicals.get(p) ?? zero, f);
    const carried = primePower(p, total);
    coefficient = times(coefficient, carried.coefficient);
    const kept = carried.atoms.radicals.get(p);
    if (kept === undefined) {
      radicals.delete(p);
    } else {
      radicals.set(p, kept);
    }
  }

  const exps = new Map(a.atoms.exps);
  for (const [base, exponent] of b.atoms.exps) {
    const total = polynomialPlus(exps.get(base) ?? new Map(), exponent);
    if (total.size === 0) {
      exps.delete(base);
    } else {
      exps.set(base, total);
    }
  }

  return {
    atoms: {
      circular: monomialTimes(a.atoms.circular, b.atoms.circular),
      exps,
      pi: a.atoms.pi + b.atoms.pi,
      radicals,
      variables: monomialTimes(a.atoms.variables, b.atoms.variables),
    },
    coefficient,
  };
};

/**
 * The product of two sums, collected in place, its term products charged to a meter first: none
 * where the meter refuses them or a sine's expansion ({@link reducedOf}).
 *
 * @param a - One.
 * @param b - The other.
 * @param meter - The meter.
 * @returns Their product, or none.
 */
const sumTimes = (a: Sum, b: Sum, meter: Meter): Sum | undefined => {
  if (!spent(meter, a.size * b.size)) {
    return undefined;
  }

  const product = new Map<string, Term>();
  for (const left of a.values()) {
    for (const right of b.values()) {
      const reduced = reducedOf(termTimes(left, right), meter);
      if (reduced === undefined) {
        return undefined;
      }

      for (const term of reduced) {
        addTerm(product, term);
      }
    }
  }

  return product;
};

/**
 * A term's reciprocal: coefficient inverted, exponents negated, each radical `p^f` written `p^(1−f)
 * / p`.
 *
 * @param a - The term.
 * @returns Its reciprocal, none where its coefficient is zero.
 */
const termReciprocal = (a: Term): Term | undefined => {
  const inverse = reciprocal(a.coefficient);
  if (inverse === undefined) {
    return undefined;
  }

  let term: Term = {
    atoms: {
      circular: new Map([...a.atoms.circular].map(([name, power]) => [name, -power])),
      exps: new Map(
        [...a.atoms.exps].map(([base, exponent]) => [
          base,
          polynomialScaled(exponent, negated(one)),
        ]),
      ),
      pi: -a.atoms.pi,
      radicals: new Map(),
      variables: new Map([...a.atoms.variables].map(([name, power]) => [name, -power])),
    },
    coefficient: inverse,
  };
  for (const [p, f] of a.atoms.radicals) {
    term = termTimes(term, primePower(p, negated(f)));
  }

  return term;
};

/**
 * The sum that is one.
 */
const unit: Sum = sumOf({ atoms: noAtoms, coefficient: one });

/**
 * A sum's one term, none where it has another number of them.
 *
 * @param a - The sum.
 * @returns Its term.
 */
const onlyTerm = (a: Sum): Term | undefined => {
  const [only, ...rest] = a.values();

  return rest.length === 0 ? only : undefined;
};

/**
 * A form with a divisor of one term folded into its dividend, and a zero dividend over one.
 *
 * @param num - The dividend.
 * @param den - The divisor, not zero.
 * @returns The form.
 */
const formOf = (num: Sum, den: Sum): Form => {
  if (num.size === 0) {
    return { den: unit, num };
  }

  const divisor = onlyTerm(den);
  const inverse =
    divisor === undefined || divisor.atoms.circular.size > 0 ? undefined : termReciprocal(divisor);

  if (inverse === undefined) {
    return { den, num };
  }

  const scaled = new Map<string, Term>();
  for (const term of num.values()) {
    addTerm(scaled, termTimes(term, inverse));
  }

  return { den: unit, num: scaled };
};

/**
 * A constant rational's form.
 *
 * @param value - The rational.
 * @returns Its form.
 */
export const constantForm = (value: Rational): Form =>
  formOf(sumOf({ atoms: noAtoms, coefficient: value }), unit);

/**
 * The sum of two forms: none where the meter refuses its products.
 *
 * @param a - One.
 * @param b - The other.
 * @param meter - The meter.
 * @returns Their sum.
 */
const formPlus = (a: Form, b: Form, meter: Meter): Form | undefined => {
  const left = sumTimes(a.num, b.den, meter);
  const right = left === undefined ? undefined : sumTimes(b.num, a.den, meter);
  const den = right === undefined ? undefined : sumTimes(a.den, b.den, meter);

  return left === undefined || right === undefined || den === undefined
    ? undefined
    : formOf(sumPlus(left, right), den);
};

/**
 * The product of two forms: none where the meter refuses its products.
 *
 * @param a - One.
 * @param b - The other.
 * @param meter - The meter.
 * @returns Their product.
 */
const formTimes = (a: Form, b: Form, meter: Meter): Form | undefined => {
  const num = sumTimes(a.num, b.num, meter);
  const den = num === undefined ? undefined : sumTimes(a.den, b.den, meter);

  return num === undefined || den === undefined ? undefined : formOf(num, den);
};

/**
 * The quotient of two forms: none where the divisor is zero or the meter refuses its products.
 *
 * @param a - The dividend.
 * @param b - The divisor.
 * @param meter - The meter.
 * @returns Their quotient.
 */
const formOver = (a: Form, b: Form, meter: Meter): Form | undefined => {
  const num = b.num.size === 0 ? undefined : sumTimes(a.num, b.den, meter);
  const den = num === undefined ? undefined : sumTimes(a.den, b.num, meter);

  return num === undefined || den === undefined ? undefined : formOf(num, den);
};

/**
 * A form's one constant term: its dividend's one term over its divisor's, none where either has
 * other than one term.
 *
 * @param a - The form.
 * @returns The term.
 */
const termOf = (a: Form): Term | undefined => {
  const num = onlyTerm(a.num);
  const den = onlyTerm(a.den);
  const inverse = den === undefined ? undefined : termReciprocal(den);

  return num === undefined || inverse === undefined ? undefined : termTimes(num, inverse);
};

/**
 * A form's constant rational value, none where it is no constant rational.
 *
 * @param a - The form.
 * @returns Its value.
 */
export const rationalOf = (a: Form): Rational | undefined => {
  if (a.num.size === 0) {
    return zero;
  }

  const term = termOf(a);

  return term === undefined || atomsKey(term.atoms) !== atomsKey(noAtoms)
    ? undefined
    : term.coefficient;
};

/**
 * A form's exponent polynomial: a sum of monomials of the variables with rational coefficients,
 * none where it holds π, a radical, an exponential, a negative exponent or a divisor that is no
 * constant rational.
 *
 * @param a - The form.
 * @returns Its polynomial.
 */
const polynomialOf = (a: Form): Polynomial | undefined => {
  const divisor = onlyTerm(a.den);
  const scale = divisor === undefined ? undefined : reciprocal(divisor.coefficient);
  if (
    divisor === undefined ||
    scale === undefined ||
    atomsKey(divisor.atoms) !== atomsKey(noAtoms)
  ) {
    return undefined;
  }

  let polynomial: Polynomial = new Map();
  for (const { atoms, coefficient } of a.num.values()) {
    if (
      atoms.pi !== 0n ||
      atoms.radicals.size > 0 ||
      atoms.exps.size > 0 ||
      atoms.circular.size > 0 ||
      [...atoms.variables.values()].some((power) => power < 0n)
    ) {
      return undefined;
    }

    polynomial = polynomialPlus(
      polynomial,
      new Map([
        [
          monomialKey(atoms.variables),
          { coefficient: times(coefficient, scale), monomial: atoms.variables },
        ],
      ]),
    );
  }

  return polynomial;
};

/**
 * A prime to a polynomial power, as a term: its constant part a rational power, its rest an
 * exponential of the prime.
 *
 * @param p - The prime.
 * @param power - The power.
 * @returns The term.
 */
const primeTo = (p: bigint, power: Polynomial): Term => {
  const { constant, rest } = splitConstant(power);
  const term = primePower(p, constant);

  return rest.size === 0
    ? term
    : termTimes(term, {
        atoms: { ...noAtoms, exps: new Map([[String(p), rest]]) },
        coefficient: one,
      });
};

/**
 * A constant positive term to a polynomial power: each prime of its coefficient and its radicals to
 * its exponent times the power, each exponential's exponent times the power. None where the term
 * holds a variable or π, its coefficient is not positive, its coefficient cannot be factored
 * exactly ({@link certifiedBelow}), the meter refuses a factorisation's step or an exponent's
 * product, or the coefficient the power's constant part makes would have more bits than the budget:
 * each prime `p` to a whole `w` costs `|w| · log2 p` bits, counted before any of them is computed,
 * as {@link fits} counts an integer power's.
 *
 * @param base - The term.
 * @param power - The power.
 * @param budget - The budget.
 * @param meter - The meter.
 * @returns The term.
 */
const termTo = (base: Term, power: Polynomial, budget: Budget, meter: Meter): Term | undefined => {
  if (
    base.atoms.variables.size > 0 ||
    base.atoms.circular.size > 0 ||
    base.atoms.pi !== 0n ||
    base.coefficient.n <= 0n
  ) {
    return undefined;
  }

  const exponents = primeExponents(base.coefficient, meter);
  if (exponents === undefined) {
    return undefined;
  }

  const logs = new Map<bigint, Rational>([...exponents].map(([p, k]) => [p, rational(k, 1n)]));
  for (const [p, f] of base.atoms.radicals) {
    logs.set(p, plus(logs.get(p) ?? zero, f));
  }

  const scaledPowers = [...logs].map(([p, log]) => [p, polynomialScaled(power, log)] as const);
  let bits = 0;
  for (const [p, scaled] of scaledPowers) {
    bits += Number(abs(floorOf(splitConstant(scaled).constant))) * Math.log2(Number(p));
  }

  if (bits > budget.bits) {
    return undefined;
  }

  let term: Term = { atoms: noAtoms, coefficient: one };
  for (const [p, scaled] of scaledPowers) {
    term = termTimes(term, primeTo(p, scaled));
  }

  for (const [base_, exponent] of base.atoms.exps) {
    const scaled = polynomialTimes(exponent, power, meter);
    if (scaled === undefined) {
      return undefined;
    }

    if (scaled.size > 0) {
      term = termTimes(term, {
        atoms: { ...noAtoms, exps: new Map([[base_, scaled]]) },
        coefficient: one,
      });
    }
  }

  return term;
};

/**
 * What an answer may cost, held to its key's own form ({@link budgetOf}): the most degree and the
 * most coefficient bits a power, a factorial or a constant's power may make, and the term
 * operations its whole reading may do ({@link Meter}).
 */
export interface Budget {
  readonly bits: number;
  readonly degree: number;
  readonly work: number;
}

/**
 * A form's size: its largest degree, its largest coefficient's bits, and its terms.
 */
export interface Size {
  readonly bits: number;
  readonly degree: number;
  readonly terms: number;
}

/**
 * A term's degree: its variables', π's and its exponents' degrees, each counted whole.
 *
 * @param term - The term.
 * @returns Its degree.
 */
const termDegree = (term: Term): number => {
  let degree = Math.abs(Number(term.atoms.pi));
  for (const power of [...term.atoms.variables.values(), ...term.atoms.circular.values()]) {
    degree += Math.abs(Number(power));
  }

  for (const exponent of term.atoms.exps.values()) {
    for (const { monomial } of exponent.values()) {
      let monomialDegree = 0;
      for (const power of monomial.values()) {
        monomialDegree += Number(power);
      }

      degree = Math.max(degree, monomialDegree + 1);
    }
  }

  return degree;
};

/**
 * A form's size: its terms' largest degree, the dividend's and the divisor's added; its largest
 * coefficient's bits, each radical `p^f` counted as the `f · log2 p` bits its powers carry into the
 * coefficient, with the bits of its larger part's term count, the most a multinomial adds; and its
 * terms, the dividend's and the divisor's.
 *
 * @param a - The form.
 * @returns Its size.
 */
export const sizeOf = (a: Form): Size => {
  let degree = 0;
  let coefficientBits = 0;
  let most = 0n;
  for (const part of [a.num, a.den]) {
    let partDegree = 0;
    for (const term of part.values()) {
      partDegree = Math.max(partDegree, termDegree(term));
      let radicalBits = 0;
      for (const [p, f] of term.atoms.radicals) {
        radicalBits += (Number(f.n) / Number(f.d)) * Math.log2(Number(p));
      }

      coefficientBits = Math.max(
        coefficientBits,
        lg(term.coefficient.n) + lg(term.coefficient.d) + radicalBits,
      );
    }

    degree += partDegree;
    most = BigInt(part.size) > most ? BigInt(part.size) : most;
  }

  return { bits: coefficientBits + lg(most), degree, terms: a.num.size + a.den.size };
};

/**
 * The budget of a key's own form, which is trusted: no power or factorial is past it.
 */
export const unbounded: Budget = {
  bits: Number.POSITIVE_INFINITY,
  degree: Number.POSITIVE_INFINITY,
  work: Number.POSITIVE_INFINITY,
};

/**
 * The budget of an answer of a length to a key of a size: the key's own size, plus one degree and
 * one bit for each character the answer writes; and as work, the term operations of one product of
 * two sums each of the key's terms and the answer's length together, `(t + n)²`. An equivalent
 * answer's form has its key's terms, and it reaches them by products of what it writes, each
 * term a product of terms it wrote; so the reading of a text written to cost what it says stops
 * at `(t + n)²` term operations, polynomial in its length, where its expansion would be
 * exponential (a product of `k` binomials has `2^k` terms).
 *
 * @param key - The key's size.
 * @param answerLength - The answer's length in code points.
 * @returns The budget.
 */
export const answerBudget = (key: Size, answerLength: number): Budget => ({
  bits: key.bits + answerLength,
  degree: key.degree + answerLength,
  work: (key.terms + answerLength) ** 2,
});

/**
 * The budget of an answer of a length to a key of a form ({@link answerBudget}).
 *
 * @param key - The key's form.
 * @param answerLength - The answer's length in code points.
 * @returns The budget.
 */
export const budgetOf = (key: Form, answerLength: number): Budget =>
  answerBudget(sizeOf(key), answerLength);

/**
 * Whether a power's result fits a budget: its base's size times the power's magnitude.
 *
 * @param base - The base.
 * @param power - The power.
 * @param budget - The budget.
 * @returns Whether it fits.
 */
const fits = (base: Form, power: bigint, budget: Budget): boolean => {
  const size = sizeOf(base);
  const repeat = Number(abs(power));

  return repeat * size.degree <= budget.degree && repeat * size.bits <= budget.bits;
};

/**
 * A term with no circular atom to a non-zero integer power, in one step: its coefficient to the
 * power, each exponent times it, each radical's power carried ({@link primePower}).
 *
 * @param term - The term.
 * @param power - The power, not zero.
 * @returns The power, none where the term's reciprocal is.
 */
const termPower = (term: Term, power: bigint): Term | undefined => {
  const base = power < 0n ? termReciprocal(term) : term;
  if (base === undefined) {
    return undefined;
  }

  const k = abs(power);
  let raised: Term = {
    atoms: {
      circular: new Map(),
      exps: new Map(
        [...base.atoms.exps].map(([b, exponent]) => [
          b,
          polynomialScaled(exponent, rational(k, 1n)),
        ]),
      ),
      pi: base.atoms.pi * k,
      radicals: new Map(),
      variables: new Map([...base.atoms.variables].map(([name, exponent]) => [name, exponent * k])),
    },
    coefficient: rationalPower(base.coefficient, k) ?? one,
  };
  for (const [p, f] of base.atoms.radicals) {
    raised = termTimes(raised, primePower(p, times(f, rational(k, 1n))));
  }

  return raised;
};

/**
 * A form to an integer power: none where the power is negative and the form zero, the result would
 * not fit the budget, or the meter refuses a product. A form of one term with no circular atom is
 * raised in one step ({@link termPower}), one term operation however large the power; any other is
 * raised by squaring, whose steps are at most twice the power's bits, and the power at most the
 * budget's bits, since a form of two terms or more costs at least one bit ({@link fits}).
 *
 * @param base - The form.
 * @param power - The power.
 * @param budget - The budget.
 * @param meter - The meter.
 * @returns The power.
 */
const formToInteger = (
  base: Form,
  power: bigint,
  budget: Budget,
  meter: Meter,
): Form | undefined => {
  if (!fits(base, power, budget)) {
    return undefined;
  }

  const term = power === 0n ? undefined : termOf(base);
  if (term?.atoms.circular.size === 0) {
    const raised = spent(meter, 1) ? termPower(term, power) : undefined;

    return raised === undefined ? undefined : formOf(sumOf(raised), unit);
  }

  let square = power < 0n ? formOver(constantForm(one), base, meter) : base;
  let result: Form | undefined = constantForm(one);
  for (let k = abs(power); k > 0n && result !== undefined && square !== undefined; k /= 2n) {
    if (k % 2n === 1n) {
      result = formTimes(result, square, meter);
    }

    if (k > 1n) {
      square = formTimes(square, square, meter);
    }
  }

  return square === undefined ? undefined : result;
};

/**
 * A form to a rational power that is no integer: its one constant positive term's power; zero of
 * zero to a positive power; none otherwise.
 *
 * @param base - The form.
 * @param power - The power.
 * @param budget - The budget.
 * @param meter - The meter.
 * @returns The power.
 */
const formToRational = (
  base: Form,
  power: Rational,
  budget: Budget,
  meter: Meter,
): Form | undefined => {
  if (base.num.size === 0) {
    return power.n > 0n ? base : undefined;
  }

  const term = termOf(base);
  if (term === undefined || (term.atoms.pi * power.n) % power.d !== 0n) {
    return undefined;
  }

  const raised = termTo(
    { ...term, atoms: { ...term.atoms, pi: 0n } },
    new Map([["", { coefficient: power, monomial: new Map() }]]),
    budget,
    meter,
  );

  return raised === undefined
    ? undefined
    : formOf(
        sumOf({
          ...raised,
          atoms: { ...raised.atoms, pi: (term.atoms.pi * power.n) / power.d },
        }),
        unit,
      );
};

/**
 * A form to a power that is a form.
 *
 * @param base - The base.
 * @param power - The power.
 * @param budget - The budget.
 * @param meter - The meter.
 * @returns The power, none outside the class.
 */
const formTo = (base: Form, power: Form, budget: Budget, meter: Meter): Form | undefined => {
  const constant = rationalOf(power);
  if (constant !== undefined) {
    return isInteger(constant)
      ? formToInteger(base, constant.n, budget, meter)
      : formToRational(base, constant, budget, meter);
  }

  const exponent = polynomialOf(power);
  const term = termOf(base);
  const raised =
    exponent === undefined || term === undefined || base.num.size === 0
      ? undefined
      : termTo(term, exponent, budget, meter);

  return raised === undefined ? undefined : formOf(sumOf(raised), unit);
};

/**
 * `exp` of a form: its exponent polynomial with no constant term, Euler's number's exponential.
 *
 * @param power - The exponent.
 * @returns The exponential, none outside the class.
 */
const expOf = (power: Form): Form | undefined => {
  const exponent = polynomialOf(power);
  if (exponent === undefined || exponent.has("")) {
    return undefined;
  }

  return exponent.size === 0
    ? constantForm(one)
    : formOf(
        sumOf({ atoms: { ...noAtoms, exps: new Map([["e", exponent]]) }, coefficient: one }),
        unit,
      );
};

/**
 * The product of the integers from `low` to `high`, split in halves so each multiplication's
 * operands are of like size: V8's large-integer multiplication is subquadratic, so the product of
 * a range costs about one multiplication of its whole size, where multiplying it a factor at a time
 * re-reads the growing product once for each factor.
 *
 * @param low - The least factor.
 * @param high - The greatest factor.
 * @returns The product, 1 for an empty range.
 */
const rangeProduct = (low: bigint, high: bigint): bigint => {
  if (low > high) {
    return 1n;
  }

  if (low === high) {
    return low;
  }

  const middle = (low + high) / 2n;

  return rangeProduct(low, middle) * rangeProduct(middle + 1n, high);
};

/**
 * Whether `n!` would have more bits than `bits`, decided before it is computed: the sum of
 * `log2 k` for k from 2 in binary64 runs only while it can stay within the bits, so it reads at
 * most `bits + 2` factors (each adds at least 1). Each term is within an ulp and each addition
 * rounds within half of one, so after k terms the sum is within `k · 2^-52` of itself of
 * `log2 k!`; where that leaves the answer open, the product is computed and its bits read
 * exactly.
 *
 * @param n - The factorial's operand, a whole number.
 * @param bits - The budget's bits.
 * @returns Whether its bits are past them.
 */
const factorialPast = (n: bigint, bits: number): boolean => {
  const bound = bits + 1;
  let sum = 0;
  let terms = 0;
  for (let k = 2n; k <= n; k += 1n) {
    sum += Math.log2(Number(k));
    terms += 1;
    if (sum * (1 - (terms + 1) * Number.EPSILON) >= bound) {
      return true;
    }
  }

  return sum * (1 + (terms + 1) * Number.EPSILON) >= bound && lg(rangeProduct(2n, n)) > bits;
};

/**
 * A factorial of a form that is a whole number, none of anything else or past the budget: its
 * bits are bounded before any multiplication ({@link factorialPast}), so a factorial past the
 * budget costs a sum of at most the budget's bits in terms, and one within it is built as a
 * product of halves ({@link rangeProduct}). A key's own form has no budget.
 *
 * @param a - The form.
 * @param budget - The budget.
 * @returns The factorial.
 */
const factorialOf = (a: Form, budget: Budget): Form | undefined => {
  const value = rationalOf(a);
  if (value === undefined || !isInteger(value) || value.n < 0n) {
    return undefined;
  }

  if (Number.isFinite(budget.bits) && factorialPast(value.n, budget.bits)) {
    return undefined;
  }

  return constantForm(rational(rangeProduct(2n, value.n), 1n));
};

/**
 * An absolute value of a form of one constant term: its coefficient's magnitude, every atom being
 * positive; none of anything else.
 *
 * @param a - The form.
 * @returns The absolute value.
 */
const absoluteOf = (a: Form): Form | undefined => {
  if (a.num.size === 0) {
    return a;
  }

  const term = termOf(a);
  if (
    term === undefined ||
    term.atoms.variables.size > 0 ||
    term.atoms.exps.size > 0 ||
    term.atoms.circular.size > 0
  ) {
    return undefined;
  }

  return formOf(
    sumOf({
      ...term,
      coefficient: term.coefficient.n < 0n ? negated(term.coefficient) : term.coefficient,
    }),
    unit,
  );
};

/**
 * A tree the canonical form reads: a numeral as written, a name, or a head and its arguments.
 */
export type MathTree =
  | { readonly args: readonly MathTree[]; readonly head: string; readonly kind: "apply" }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "number"; readonly text: string };

/**
 * A mixed number's form: its whole number's sign, as written, over the whole.
 *
 * @param whole - The whole number as written.
 * @param numerator - The numerator.
 * @param denominator - The denominator.
 * @returns The form, none where a part is no numeral or the denominator zero.
 */
const mixedOf = (whole: string, numerator: string, denominator: string): Form | undefined => {
  const w = decimalOf(whole);
  const p = decimalOf(numerator);
  const q = decimalOf(denominator);
  const part =
    p === undefined || q === undefined || q.n === 0n ? undefined : times(p, reciprocal(q) ?? zero);
  if (w === undefined || part === undefined) {
    return undefined;
  }

  const magnitude = plus(w.n < 0n ? negated(w) : w, part);

  return constantForm(whole.startsWith("-") ? negated(magnitude) : magnitude);
};

/**
 * A head's arguments' forms: at least one, since no head of the class takes none.
 */
type Forms = readonly [Form, ...ReadonlyArray<Form>];

/**
 * A head's form over its arguments' forms, each in the class: none where its arity is not the
 * head's or its result is outside the class or past the budget.
 */
type HeadForm = (forms: Forms, budget: Budget, meter: Meter) => Form | undefined;

/**
 * A head of one argument.
 *
 * @param form - Its form of the argument.
 * @returns The head.
 */
const unaryHead =
  (form: (a: Form, budget: Budget, meter: Meter) => Form | undefined): HeadForm =>
  (forms, budget, meter) => {
    const [a] = forms;

    return forms.length === 1 ? form(a, budget, meter) : undefined;
  };

/**
 * A head of two arguments.
 *
 * @param form - Its form of the two.
 * @returns The head.
 */
const binaryHead =
  (form: (a: Form, b: Form, budget: Budget, meter: Meter) => Form | undefined): HeadForm =>
  (forms, budget, meter) => {
    const [a, b] = forms;

    return forms.length === 2 && b !== undefined ? form(a, b, budget, meter) : undefined;
  };

/**
 * A head of any number of arguments, at least one, folded left: none once a step is.
 *
 * @param form - Its form of two.
 * @returns The head.
 */
const foldedHead =
  (form: (a: Form, b: Form, meter: Meter) => Form | undefined): HeadForm =>
  (forms, _budget, meter) => {
    const [first, ...rest] = forms;

    return rest.reduce<Form | undefined>(
      (folded, next) => (folded === undefined ? undefined : form(folded, next, meter)),
      first,
    );
  };

/**
 * A root of an index: none where the index is no whole number at least 2.
 *
 * @param index - The index.
 * @param radicand - The radicand.
 * @param budget - The budget.
 * @param meter - The meter.
 * @returns The root.
 */
const rootOf = (index: Form, radicand: Form, budget: Budget, meter: Meter): Form | undefined => {
  const value = rationalOf(index);

  return value !== undefined && isInteger(value) && value.n >= 2n
    ? formToRational(radicand, rational(1n, value.n), budget, meter)
    : undefined;
};

/**
 * Every head of the class, by the name the canonical print writes it; every other head (a
 * logarithm, a trigonometric function, a relation, a tuple) is outside it.
 */
const heads: ReadonlyMap<string, HeadForm> = new Map<string, HeadForm>([
  ["+", foldedHead(formPlus)],
  ["*", foldedHead(formTimes)],
  ["-", unaryHead((a, _budget, meter) => formTimes(constantForm(negated(one)), a, meter))],
  ["÷", binaryHead((a, b, _budget, meter) => formOver(a, b, meter))],
  ["/", binaryHead((a, b, _budget, meter) => formOver(a, b, meter))],
  ["q", binaryHead((a, b, _budget, meter) => formOver(a, b, meter))],
  ["^", binaryHead(formTo)],
  [
    "√",
    (forms, budget, meter) => {
      const [a, b] = forms;
      if (forms.length === 1) {
        return formToRational(a, rational(1n, 2n), budget, meter);
      }

      return forms.length === 2 && b !== undefined ? rootOf(a, b, budget, meter) : undefined;
    },
  ],
  ["%", unaryHead((a, _budget, meter) => formTimes(a, constantForm(rational(1n, 100n)), meter))],
  ["!", unaryHead((a, budget) => factorialOf(a, budget))],
  ["|", unaryHead((a) => absoluteOf(a))],
  ["exp", unaryHead((a) => expOf(a))],
]);

/**
 * A circular atom's form.
 *
 * @param fn - `sin` or `cos`.
 * @param variable - Its variable.
 * @returns Its form.
 */
const circularSum = (fn: "cos" | "sin", variable: string): Sum =>
  sumOf({
    atoms: { ...noAtoms, circular: new Map([[circularKey(fn, variable), 1n]]) },
    coefficient: one,
  });

/**
 * Every trigonometric function of the class, applied to a variable alone: sine and cosine are its
 * atoms, and the rest their quotients, so `tan v` is `sin v / cos v` wherever both are defined.
 */
const circularHeads: ReadonlyMap<string, (variable: string) => Form> = new Map<
  string,
  (variable: string) => Form
>([
  ["sin", (v) => formOf(circularSum("sin", v), unit)],
  ["cos", (v) => formOf(circularSum("cos", v), unit)],
  ["tan", (v) => formOf(circularSum("sin", v), circularSum("cos", v))],
  ["cot", (v) => formOf(circularSum("cos", v), circularSum("sin", v))],
  ["sec", (v) => formOf(unit, circularSum("cos", v))],
  ["csc", (v) => formOf(unit, circularSum("sin", v))],
]);

/**
 * What a math arm reads the letter `e` as, the arm's declaration (`letterE`): with `euler`, `e` is
 * Euler's number, so `e^{X}` is `\exp(X)`, its exponent held to `\exp`'s (no constant term), and
 * `e` anywhere but a power's base is outside the class (a constant power of Euler's number);
 * otherwise `e` is a variable like any other letter.
 */
export interface Reading {
  readonly euler: boolean;
}

/**
 * A tree's form, as a descent.
 *
 * @param tree - The tree.
 * @param budget - The budget.
 * @param reading - What the letter `e` names.
 * @param meter - The work the reading may still do.
 * @yields {Request} Each argument's descent.
 * @returns Its form, none outside the class.
 */
const formDescent = function* formDescent(
  tree: MathTree,
  budget: Budget,
  reading: Reading,
  meter: Meter,
): Descent<Form | undefined> {
  switch (tree.kind) {
    case "number": {
      const value = decimalOf(tree.text);

      return value === undefined ? undefined : constantForm(value);
    }
    case "name": {
      if (reading.euler && tree.name === "e") {
        return undefined;
      }

      return formOf(
        sumOf({
          atoms:
            tree.name === "π"
              ? { ...noAtoms, pi: 1n }
              : { ...noAtoms, variables: new Map([[tree.name, 1n]]) },
          coefficient: one,
        }),
        unit,
      );
    }
    case "apply": {
      if (tree.head === "mixed") {
        const [whole, numerator, denominator] = tree.args;

        return whole?.kind === "number" &&
          numerator?.kind === "number" &&
          denominator?.kind === "number" &&
          tree.args.length === 3
          ? mixedOf(whole.text, numerator.text, denominator.text)
          : undefined;
      }

      const [base, power] = tree.args;
      if (
        reading.euler &&
        tree.head === "^" &&
        base?.kind === "name" &&
        base.name === "e" &&
        power !== undefined &&
        tree.args.length === 2
      ) {
        const exponent = yield* descend(formDescent(power, budget, reading, meter));

        return exponent === undefined ? undefined : expOf(exponent);
      }

      if (
        tree.head === "^" &&
        base?.kind === "apply" &&
        circularHeads.has(base.head) &&
        (power?.kind !== "number" || power.text.startsWith("-"))
      ) {
        return undefined;
      }

      const circular = circularHeads.get(tree.head);
      if (circular !== undefined) {
        const [argument, ...rest] = tree.args;

        return argument?.kind === "name" &&
          rest.length === 0 &&
          argument.name !== "π" &&
          !(reading.euler && argument.name === "e")
          ? circular(argument.name)
          : undefined;
      }

      const head = heads.get(tree.head);
      if (head === undefined) {
        return undefined;
      }

      let forms: [Form, ...Array<Form>] | undefined;
      for (const arg of tree.args) {
        const form = yield* descend(formDescent(arg, budget, reading, meter));
        if (form === undefined) {
          return undefined;
        }

        if (forms === undefined) {
          forms = [form];
        } else {
          forms.push(form);
        }
      }

      return forms === undefined ? undefined : head(forms, budget, meter);
    }
  }
};

/**
 * A tree's canonical form, and the term operations its reading did ({@link Meter}), at most the
 * budget's work.
 *
 * @param tree - The tree.
 * @param budget - What a power or factorial may cost and the work the reading may do,
 *   {@link unbounded} for a key's own form.
 * @param reading - What the letter `e` names, as the arm declares it.
 * @returns Its form, none where it is outside the class or past the budget, and the work done.
 */
export const formWorked = (
  tree: MathTree,
  budget: Budget,
  reading: Reading,
): { readonly form: Form | undefined; readonly work: number } => {
  const meter: Meter = { left: budget.work };
  const form = settled(formDescent(tree, budget, reading, meter));

  return meter.left < 0
    ? { form: undefined, work: budget.work }
    : { form, work: budget.work - meter.left };
};

/**
 * A tree's canonical form ({@link formWorked}).
 *
 * @param tree - The tree.
 * @param budget - What a power or factorial may cost and the work the reading may do,
 *   {@link unbounded} for a key's own form.
 * @param reading - What the letter `e` names, as the arm declares it.
 * @returns Its form, none where it is outside the class or past the budget.
 */
export const formOfTree = (tree: MathTree, budget: Budget, reading: Reading): Form | undefined =>
  formWorked(tree, budget, reading).form;

/**
 * Whether two forms are equal as functions, wherever both are defined. Its products cost the
 * product of the two forms' terms, each form already read within its own budget, so it charges no
 * meter of its own.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they are.
 */
export const sameForm = (a: Form, b: Form): boolean => {
  const unmetered: Meter = { left: Number.POSITIVE_INFINITY };
  const left = sumTimes(a.num, b.den, unmetered) ?? new Map();
  const right = sumTimes(b.num, a.den, unmetered) ?? new Map();

  return sumPlus(left, sumScaled(right, negated(one))).size === 0;
};
