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

    square *= square;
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
 * A decimal numeral's exact value, its digits read as written: `0.1` is 1/10, `1e+21` is 10^21,
 * `-0` is 0.
 *
 * @param text - The numeral.
 * @returns Its value, or none where it is no decimal numeral.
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

  const digits = BigInt(`${whole}${fraction}` || "0") * (sign === "-" ? -1n : 1n);
  const scale = BigInt(exponent) - BigInt(fraction.length);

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
 * polynomials `x² + c` tried for `c` = 1, 2, … until one splits it.
 *
 * @param n - The composite.
 * @returns A factor strictly between 1 and `n`.
 */
const rhoFactor = (n: bigint): bigint => {
  for (let c = 1n; ; c += 1n) {
    let y = 2n;
    let x = 2n;
    let g = 1n;
    for (let power = 1n; g === 1n; power *= 2n) {
      x = y;
      for (let k = 0n; k < power && g === 1n; k += 1n) {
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
 * @returns Each prime with its multiplicity.
 */
const factorised = (n: bigint): ReadonlyMap<bigint, bigint> => {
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
      const factor = rhoFactor(m);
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
 * @returns Each prime's exponent.
 */
const primeExponents = (a: Rational): ReadonlyMap<bigint, bigint> | undefined => {
  if (a.n >= certifiedBelow || a.d >= certifiedBelow) {
    return undefined;
  }

  const exponents = new Map(factorised(a.n));
  for (const [p, k] of factorised(a.d)) {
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
const monomialKey = (monomial: Monomial): string =>
  [...monomial]
    .toSorted(([a], [b]) => (a < b ? -1 : 1))
    .map(([name, power]) => `${name}^${String(power)}`)
    .join("*");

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
 * The product of two polynomials.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
const polynomialTimes = (a: Polynomial, b: Polynomial): Polynomial => {
  let product: Polynomial = new Map();
  for (const left of a.values()) {
    for (const right of b.values()) {
      const monomial = monomialTimes(left.monomial, right.monomial);
      product = polynomialPlus(
        product,
        new Map([
          [
            monomialKey(monomial),
            { coefficient: times(left.coefficient, right.coefficient), monomial },
          ],
        ]),
      );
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
 * @returns Its normal form.
 */
const reducedOf = (term: Term): Sum => {
  let reduced = sumOf(term);
  for (const [name, power] of term.atoms.circular) {
    if (!name.startsWith(sinePrefix) || power < 2n) {
      continue;
    }

    const cosine = circularKey("cos", name.slice(sinePrefix.length));
    const half = power / 2n;
    let next: Sum = new Map();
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

        next = sumPlus(
          next,
          sumOf({
            atoms: { ...each.atoms, circular },
            coefficient: times(
              each.coefficient,
              rational(j % 2n === 0n ? binomial : -binomial, 1n),
            ),
          }),
        );
        binomial = (binomial * (half - j)) / (j + 1n);
      }
    }

    reduced = next;
  }

  return reduced;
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
 * The product of two sums.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
const sumTimes = (a: Sum, b: Sum): Sum => {
  let product: Sum = new Map();
  for (const left of a.values()) {
    for (const right of b.values()) {
      product = sumPlus(product, reducedOf(termTimes(left, right)));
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

  return inverse === undefined ? { den, num } : { den: unit, num: sumTimes(num, sumOf(inverse)) };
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
 * The sum of two forms.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
const formPlus = (a: Form, b: Form): Form =>
  formOf(sumPlus(sumTimes(a.num, b.den), sumTimes(b.num, a.den)), sumTimes(a.den, b.den));

/**
 * The product of two forms.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
const formTimes = (a: Form, b: Form): Form =>
  formOf(sumTimes(a.num, b.num), sumTimes(a.den, b.den));

/**
 * The quotient of two forms: none where the divisor is zero.
 *
 * @param a - The dividend.
 * @param b - The divisor.
 * @returns Their quotient.
 */
const formOver = (a: Form, b: Form): Form | undefined =>
  b.num.size === 0 ? undefined : formOf(sumTimes(a.num, b.den), sumTimes(a.den, b.num));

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
 * A constant positive term to a polynomial power: each prime of its coefficient and its radicals
 * to its exponent times the power, each exponential's exponent times the power. None where the
 * term holds a variable or π, its coefficient is not positive, or its coefficient cannot be
 * factored exactly ({@link certifiedBelow}).
 *
 * @param base - The term.
 * @param power - The power.
 * @returns The term.
 */
const termTo = (base: Term, power: Polynomial): Term | undefined => {
  if (
    base.atoms.variables.size > 0 ||
    base.atoms.circular.size > 0 ||
    base.atoms.pi !== 0n ||
    base.coefficient.n <= 0n
  ) {
    return undefined;
  }

  const exponents = primeExponents(base.coefficient);
  if (exponents === undefined) {
    return undefined;
  }

  const logs = new Map<bigint, Rational>([...exponents].map(([p, k]) => [p, rational(k, 1n)]));
  for (const [p, f] of base.atoms.radicals) {
    logs.set(p, plus(logs.get(p) ?? zero, f));
  }

  let term: Term = { atoms: noAtoms, coefficient: one };
  for (const [p, log] of logs) {
    term = termTimes(term, primeTo(p, polynomialScaled(power, log)));
  }

  for (const [base_, exponent] of base.atoms.exps) {
    const scaled = polynomialTimes(exponent, power);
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
 * most coefficient bits a power or a factorial may make.
 */
export interface Budget {
  readonly bits: number;
  readonly degree: number;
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
 * A form's size: its terms' largest degree, the dividend's and the divisor's added, and its
 * largest coefficient's bits with the bits of its term count, the most a multinomial adds.
 *
 * @param a - The form.
 * @returns Its size.
 */
export const sizeOf = (a: Form): Budget => {
  let degree = 0;
  let coefficientBits = 0;
  let terms = 0n;
  for (const part of [a.num, a.den]) {
    let partDegree = 0;
    for (const term of part.values()) {
      partDegree = Math.max(partDegree, termDegree(term));
      coefficientBits = Math.max(coefficientBits, lg(term.coefficient.n) + lg(term.coefficient.d));
    }

    degree += partDegree;
    terms = BigInt(part.size) > terms ? BigInt(part.size) : terms;
  }

  return { bits: coefficientBits + lg(terms), degree };
};

/**
 * The budget of a key's own form, which is trusted: no power or factorial is past it.
 */
export const unbounded: Budget = {
  bits: Number.POSITIVE_INFINITY,
  degree: Number.POSITIVE_INFINITY,
};

/**
 * The budget of an answer of a length to a key of a form: the key's own size, plus one degree and
 * one bit for each character the answer writes.
 *
 * @param key - The key's form.
 * @param answerLength - The answer's length in code points.
 * @returns The budget.
 */
export const budgetOf = (key: Form, answerLength: number): Budget => {
  const size = sizeOf(key);

  return { bits: size.bits + answerLength, degree: size.degree + answerLength };
};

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
 * A form to an integer power, by squaring: none where the power is negative and the form zero, or
 * the result would not fit the budget.
 *
 * @param base - The form.
 * @param power - The power.
 * @param budget - The budget.
 * @returns The power.
 */
const formToInteger = (base: Form, power: bigint, budget: Budget): Form | undefined => {
  if (!fits(base, power, budget)) {
    return undefined;
  }

  const oriented = power < 0n ? formOver(constantForm(one), base) : base;
  if (oriented === undefined) {
    return undefined;
  }

  let result = constantForm(one);
  let square = oriented;
  for (let k = abs(power); k > 0n; k /= 2n) {
    if (k % 2n === 1n) {
      result = formTimes(result, square);
    }

    if (k > 1n) {
      square = formTimes(square, square);
    }
  }

  return result;
};

/**
 * A form to a rational power that is no integer: its one constant positive term's power; zero of
 * zero to a positive power; none otherwise.
 *
 * @param base - The form.
 * @param power - The power.
 * @returns The power.
 */
const formToRational = (base: Form, power: Rational): Form | undefined => {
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
 * @returns The power, none outside the class.
 */
const formTo = (base: Form, power: Form, budget: Budget): Form | undefined => {
  const constant = rationalOf(power);
  if (constant !== undefined) {
    return isInteger(constant)
      ? formToInteger(base, constant.n, budget)
      : formToRational(base, constant);
  }

  const exponent = polynomialOf(power);
  const term = termOf(base);
  const raised =
    exponent === undefined || term === undefined || base.num.size === 0
      ? undefined
      : termTo(term, exponent);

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
 * A head's form over its arguments' forms, each in the class: none where its arity is not the
 * head's or its result is outside the class or past the budget.
 */
type HeadForm = (forms: readonly Form[], budget: Budget) => Form | undefined;

/**
 * A head of one argument.
 *
 * @param form - Its form of the argument.
 * @returns The head.
 */
const unaryHead =
  (form: (a: Form, budget: Budget) => Form | undefined): HeadForm =>
  (forms, budget) => {
    const [a] = forms;

    return forms.length === 1 && a !== undefined ? form(a, budget) : undefined;
  };

/**
 * A head of two arguments.
 *
 * @param form - Its form of the two.
 * @returns The head.
 */
const binaryHead =
  (form: (a: Form, b: Form, budget: Budget) => Form | undefined): HeadForm =>
  (forms, budget) => {
    const [a, b] = forms;

    return forms.length === 2 && a !== undefined && b !== undefined
      ? form(a, b, budget)
      : undefined;
  };

/**
 * A head of any number of arguments, at least one, folded left.
 *
 * @param form - Its form of two.
 * @returns The head.
 */
const foldedHead =
  (form: (a: Form, b: Form) => Form): HeadForm =>
  (forms) => {
    const [first, ...rest] = forms;

    return first === undefined ? undefined : rest.reduce(form, first);
  };

/**
 * A root of an index: none where the index is no whole number at least 2.
 *
 * @param index - The index.
 * @param radicand - The radicand.
 * @returns The root.
 */
const rootOf = (index: Form, radicand: Form): Form | undefined => {
  const value = rationalOf(index);

  return value !== undefined && isInteger(value) && value.n >= 2n
    ? formToRational(radicand, rational(1n, value.n))
    : undefined;
};

/**
 * Every head of the class, by the name the canonical print writes it; every other head (a
 * logarithm, a trigonometric function, a relation, a tuple) is outside it.
 */
const heads: ReadonlyMap<string, HeadForm> = new Map<string, HeadForm>([
  ["+", foldedHead(formPlus)],
  ["*", foldedHead(formTimes)],
  ["-", unaryHead((a) => formTimes(constantForm(negated(one)), a))],
  ["÷", binaryHead(formOver)],
  ["/", binaryHead(formOver)],
  ["q", binaryHead(formOver)],
  ["^", binaryHead(formTo)],
  [
    "√",
    (forms) => {
      const [a, b] = forms;
      if (forms.length === 1 && a !== undefined) {
        return formToRational(a, rational(1n, 2n));
      }

      return forms.length === 2 && a !== undefined && b !== undefined ? rootOf(a, b) : undefined;
    },
  ],
  ["%", unaryHead((a) => formTimes(a, constantForm(rational(1n, 100n))))],
  ["!", unaryHead(factorialOf)],
  ["|", unaryHead(absoluteOf)],
  ["exp", unaryHead(expOf)],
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
 * @yields {Request} Each argument's descent.
 * @returns Its form, none outside the class.
 */
const formDescent = function* formDescent(
  tree: MathTree,
  budget: Budget,
  reading: Reading,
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
        const exponent = yield* descend(formDescent(power, budget, reading));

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

      if (!heads.has(tree.head)) {
        return undefined;
      }

      const forms: Form[] = [];
      for (const arg of tree.args) {
        const form = yield* descend(formDescent(arg, budget, reading));
        if (form === undefined) {
          return undefined;
        }

        forms.push(form);
      }

      return heads.get(tree.head)?.(forms, budget);
    }
  }
};

/**
 * A tree's canonical form.
 *
 * @param tree - The tree.
 * @param budget - What a power or factorial may cost, {@link unbounded} for a key's own form.
 * @param reading - What the letter `e` names, as the arm declares it.
 * @returns Its form, none where it is outside the class or past the budget.
 */
export const formOfTree = (tree: MathTree, budget: Budget, reading: Reading): Form | undefined =>
  settled(formDescent(tree, budget, reading));

/**
 * Whether two forms are equal as functions, wherever both are defined.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they are.
 */
export const sameForm = (a: Form, b: Form): boolean =>
  sumPlus(sumTimes(a.num, b.den), sumScaled(sumTimes(b.num, a.den), negated(one))).size === 0;
