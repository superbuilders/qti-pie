/**
 * The exact solution set of an equation in one variable whose sides are piecewise affine: the
 * class the `solutions` arm admits (spec reading `response-domain`). A side is a sum of rational
 * multiples of the variable, of a rational, and of absolute values `|p·x + q|` of affine terms
 * (`p ≠ 0`), so the difference of the sides is `g(x) = c + s·x + Σ a_r·|x − r|`, each `|p·x + q|`
 * being `|p|·|x + q/p|`. Split at its breakpoints `r`, `g` is affine on each closed piece between
 * them; on each piece it is zero at one point, nowhere, or on the whole piece. So the solution set
 * is a finite union of closed intervals with rational or infinite ends, found exactly, and written
 * in one canonical form (sorted, those that meet merged), so two sets are equal exactly where their
 * forms are: `|x − 72| = 8` is `{64, 80}`, `|x − 72| = −8` is empty, and `|x − 72| = x − 72` is
 * `[72, ∞)`. Constants are exact rationals, read by
 * `#processing/alpha/exact-math.ts` (so `\sqrt{4}` is 2 and `\pi` is outside the class); anything
 * else (a product of two terms naming the variable, a divisor naming it, a power of it, an
 * absolute value of a term that is not affine, a function) is outside the class.
 *
 * Every walk is a descent (`#processing/alpha/descent.ts`), so depth costs memory, never the call
 * stack.
 *
 * @module
 */
import { descend, settled } from "#processing/alpha/descent.ts";
import type { Descent } from "#processing/alpha/descent.ts";
import {
  formOfTree,
  negated,
  plus,
  rational,
  rationalOf,
  reciprocal,
  times,
  zero,
} from "#processing/alpha/exact-math.ts";
import type { Budget, MathTree, Rational } from "#processing/alpha/exact-math.ts";

/**
 * A piecewise-affine function of the one variable: `constant + slope·x + Σ weight·|x − at|`, each
 * weight non-zero, keyed by its breakpoint.
 */
interface Piecewise {
  readonly bars: ReadonlyMap<string, { readonly at: Rational; readonly weight: Rational }>;
  readonly constant: Rational;
  readonly slope: Rational;
}

/**
 * A rational's key.
 *
 * @param a - The rational.
 * @returns Its key.
 */
const keyOf = (a: Rational): string => `${String(a.n)}/${String(a.d)}`;

/**
 * A constant function.
 *
 * @param value - Its value.
 * @returns The function.
 */
const constantOf = (value: Rational): Piecewise => ({
  bars: new Map(),
  constant: value,
  slope: zero,
});

/**
 * Whether a function is constant.
 *
 * @param a - The function.
 * @returns Whether it is.
 */
const isConstant = (a: Piecewise): boolean => a.slope.n === 0n && a.bars.size === 0;

/**
 * The sum of two functions.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
const piecewisePlus = (a: Piecewise, b: Piecewise): Piecewise => {
  const bars = new Map(a.bars);
  for (const [key, { at, weight }] of b.bars) {
    const total = plus(bars.get(key)?.weight ?? zero, weight);
    if (total.n === 0n) {
      bars.delete(key);
    } else {
      bars.set(key, { at, weight: total });
    }
  }

  return { bars, constant: plus(a.constant, b.constant), slope: plus(a.slope, b.slope) };
};

/**
 * A function scaled by a rational.
 *
 * @param a - The function.
 * @param factor - The factor.
 * @returns The scaled function.
 */
const piecewiseScaled = (a: Piecewise, factor: Rational): Piecewise =>
  factor.n === 0n
    ? constantOf(zero)
    : {
        bars: new Map(
          [...a.bars].map(([key, { at, weight }]) => [key, { at, weight: times(weight, factor) }]),
        ),
        constant: times(a.constant, factor),
        slope: times(a.slope, factor),
      };

/**
 * The product of two functions, one of them constant: none where neither is.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their product.
 */
const piecewiseTimes = (a: Piecewise, b: Piecewise): Piecewise | undefined => {
  if (isConstant(a)) {
    return piecewiseScaled(b, a.constant);
  }

  return isConstant(b) ? piecewiseScaled(a, b.constant) : undefined;
};

/**
 * The quotient of a function by a constant that is not zero: none otherwise.
 *
 * @param a - The dividend.
 * @param b - The divisor.
 * @returns Their quotient.
 */
const piecewiseOver = (a: Piecewise, b: Piecewise): Piecewise | undefined => {
  const inverse = isConstant(b) ? reciprocal(b.constant) : undefined;

  return inverse === undefined ? undefined : piecewiseScaled(a, inverse);
};

/**
 * The absolute value of an affine function: `|p|·|x + q/p|`, or `|q|` where `p` is zero; none of
 * a function that already holds an absolute value.
 *
 * @param a - The function.
 * @returns Its absolute value.
 */
const piecewiseAbsolute = (a: Piecewise): Piecewise | undefined => {
  if (a.bars.size > 0) {
    return undefined;
  }

  if (a.slope.n === 0n) {
    return constantOf(a.constant.n < 0n ? negated(a.constant) : a.constant);
  }

  const at = times(negated(a.constant), reciprocal(a.slope) ?? zero);
  const weight = a.slope.n < 0n ? negated(a.slope) : a.slope;

  return { bars: new Map([[keyOf(at), { at, weight }]]), constant: zero, slope: zero };
};

/**
 * The subtrees of a tree that name a variable: the post-order pass that lets the reading hand each
 * constant subtree, once, to the exact constants.
 *
 * @param tree - The tree.
 * @param variable - The variable.
 * @returns The subtrees naming it.
 */
const namingOf = (tree: MathTree, variable: string): ReadonlySet<MathTree> => {
  const naming = new Set<MathTree>();
  const order: MathTree[] = [];
  const pending: MathTree[] = [tree];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    order.push(next);
    if (next.kind === "apply") {
      for (const arg of next.args) {
        pending.push(arg);
      }
    }
  }

  for (const sub of order.toReversed()) {
    if (
      (sub.kind === "name" && sub.name === variable) ||
      (sub.kind === "apply" && sub.args.some((arg) => naming.has(arg)))
    ) {
      naming.add(sub);
    }
  }

  return naming;
};

/**
 * A head over its arguments' functions, each naming the variable or constant.
 */
type PiecewiseHead = (args: readonly Piecewise[]) => Piecewise | undefined;

/**
 * Every head a subtree naming the variable may have, by the name the canonical print writes it.
 */
const piecewiseHeads: ReadonlyMap<string, PiecewiseHead> = new Map<string, PiecewiseHead>([
  ["+", (args) => args.reduce<Piecewise>(piecewisePlus, constantOf(zero))],
  [
    "*",
    (args) =>
      args.reduce<Piecewise | undefined>(
        (product, arg) => (product === undefined ? undefined : piecewiseTimes(product, arg)),
        constantOf(rational(1n, 1n)),
      ),
  ],
  [
    "-",
    ([a, ...rest]) =>
      a === undefined || rest.length > 0 ? undefined : piecewiseScaled(a, rational(-1n, 1n)),
  ],
  [
    "/",
    ([a, b, ...rest]) =>
      a === undefined || b === undefined || rest.length > 0 ? undefined : piecewiseOver(a, b),
  ],
  [
    "÷",
    ([a, b, ...rest]) =>
      a === undefined || b === undefined || rest.length > 0 ? undefined : piecewiseOver(a, b),
  ],
  [
    "q",
    ([a, b, ...rest]) =>
      a === undefined || b === undefined || rest.length > 0 ? undefined : piecewiseOver(a, b),
  ],
  [
    "%",
    ([a, ...rest]) =>
      a === undefined || rest.length > 0 ? undefined : piecewiseScaled(a, rational(1n, 100n)),
  ],
  ["|", ([a, ...rest]) => (a === undefined || rest.length > 0 ? undefined : piecewiseAbsolute(a))],
]);

/**
 * A tree's piecewise-affine function of a variable, as a descent: each constant subtree read
 * exactly, once, by the exact constants, held to the budget.
 *
 * @param tree - The tree.
 * @param naming - Its subtrees naming the variable.
 * @param budget - What a power or factorial in a constant may cost.
 * @yields {Request} Each argument's descent.
 * @returns Its function, none outside the class.
 */
const piecewiseDescent = function* piecewiseDescent(
  tree: MathTree,
  naming: ReadonlySet<MathTree>,
  budget: Budget,
): Descent<Piecewise | undefined> {
  if (!naming.has(tree)) {
    const form = formOfTree(tree, budget, { euler: false });
    const value = form === undefined ? undefined : rationalOf(form);

    return value === undefined ? undefined : constantOf(value);
  }

  if (tree.kind === "name") {
    return { bars: new Map(), constant: zero, slope: rational(1n, 1n) };
  }

  if (tree.kind !== "apply") {
    return undefined;
  }

  const head = piecewiseHeads.get(tree.head);
  if (head === undefined) {
    return undefined;
  }

  const args: Piecewise[] = [];
  for (const arg of tree.args) {
    const read = yield* descend(piecewiseDescent(arg, naming, budget));
    if (read === undefined) {
      return undefined;
    }

    args.push(read);
  }

  return head(args);
};

/**
 * A closed interval of the solutions: its two ends, none for an infinity (below for the low end,
 * above for the high one); a single root is an interval whose ends are equal.
 */
export interface Interval {
  readonly high: Rational | undefined;
  readonly low: Rational | undefined;
}

/**
 * Whether one rational is less than another.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether `a < b`.
 */
const below = (a: Rational, b: Rational): boolean => a.n * b.d < b.n * a.d;

/**
 * Closed intervals in their canonical form: in ascending order of their low ends, each that meets
 * or overlaps the one before it merged into it, so a set has one form.
 *
 * @param intervals - The intervals.
 * @returns Their union.
 */
const unionOf = (intervals: readonly Interval[]): readonly Interval[] => {
  const ordered = intervals.toSorted((a, b) => {
    if (a.low === undefined || b.low === undefined) {
      return a.low === undefined ? -1 : 1;
    }

    return below(a.low, b.low) ? -1 : 1;
  });
  const merged: Interval[] = [];
  for (const next of ordered) {
    const last = merged.at(-1);
    if (
      last !== undefined &&
      (last.high === undefined || next.low === undefined || !below(last.high, next.low))
    ) {
      const high =
        last.high === undefined || next.high === undefined
          ? undefined
          : below(last.high, next.high)
            ? next.high
            : last.high;
      merged[merged.length - 1] = { high, low: last.low };
    } else {
      merged.push(next);
    }
  }

  return merged;
};

/**
 * The zeros of a piecewise-affine function, its pieces split at its breakpoints: on each closed
 * piece it is affine, so it is zero at one point, nowhere, or on the whole piece; the union of
 * those, in its canonical form ({@link unionOf}).
 *
 * @param g - The function.
 * @returns Its zeros.
 */
const zerosOf = (g: Piecewise): readonly Interval[] => {
  const breakpoints = [...g.bars.values()].toSorted((a, b) => (below(a.at, b.at) ? -1 : 1));
  const zeros: Interval[] = [];
  for (let piece = 0; piece <= breakpoints.length; piece += 1) {
    const low = breakpoints[piece - 1]?.at;
    const high = breakpoints[piece]?.at;
    let slope = g.slope;
    let constant = g.constant;
    for (const [index, { at, weight }] of breakpoints.entries()) {
      const sign = index < piece ? weight : negated(weight);
      slope = plus(slope, sign);
      constant = plus(constant, negated(times(sign, at)));
    }

    const inverse = reciprocal(slope);
    if (inverse === undefined) {
      if (constant.n === 0n) {
        zeros.push({ high, low });
      }

      continue;
    }

    const root = times(negated(constant), inverse);
    if ((low === undefined || !below(root, low)) && (high === undefined || !below(high, root))) {
      zeros.push({ high: root, low: root });
    }
  }

  return unionOf(zeros);
};

/**
 * An equation's exact solution set in its variable: a finite union of closed intervals.
 */
export interface SolutionSet {
  readonly intervals: readonly Interval[];
  readonly variable: string;
}

/**
 * An equation's solution set: its two sides piecewise affine in its one variable.
 *
 * @param tree - The equation, as G reads it.
 * @param variable - Its one free variable.
 * @param budget - What a power or factorial in a constant may cost.
 * @returns Its solution set, none outside the class.
 */
export const solutionSetOf = (
  tree: MathTree,
  variable: string,
  budget: Budget,
): SolutionSet | undefined => {
  if (tree.kind !== "apply" || tree.head !== "=" || tree.args.length !== 2) {
    return undefined;
  }

  const [left, right] = tree.args;
  if (left === undefined || right === undefined) {
    return undefined;
  }

  const naming = namingOf(tree, variable);
  const read = (side: MathTree): Piecewise | undefined =>
    settled(piecewiseDescent(side, naming, budget));
  const l = read(left);
  const r = read(right);

  return l === undefined || r === undefined
    ? undefined
    : { intervals: zerosOf(piecewisePlus(l, piecewiseScaled(r, rational(-1n, 1n)))), variable };
};

/**
 * The bits of a rational's numerator and denominator.
 *
 * @param a - The rational.
 * @returns Its bits.
 */
const bitsOfRational = (a: Rational): number =>
  (a.n < 0n ? -a.n : a.n).toString(2).length + a.d.toString(2).length;

/**
 * The bits a solution set costs: its largest end's, the budget of an answer to it
 * ({@link solutionSetOf}).
 *
 * @param set - The set.
 * @returns Its bits.
 */
export const bitsOf = (set: SolutionSet): number =>
  set.intervals.reduce(
    (most, { high, low }) =>
      Math.max(
        most,
        low === undefined ? 0 : bitsOfRational(low),
        high === undefined ? 0 : bitsOfRational(high),
      ),
    0,
  );

/**
 * Whether two ends are one end: both infinite, or equal rationals.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they are.
 */
const sameEnd = (a: Rational | undefined, b: Rational | undefined): boolean =>
  a === undefined || b === undefined ? a === b : a.n === b.n && a.d === b.d;

/**
 * Whether two solution sets are equal: one variable, the same canonical intervals.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they are.
 */
export const sameSolutions = (a: SolutionSet, b: SolutionSet): boolean =>
  a.variable === b.variable &&
  a.intervals.length === b.intervals.length &&
  a.intervals.every((interval, at) => {
    const other = b.intervals[at];

    return (
      other !== undefined && sameEnd(interval.low, other.low) && sameEnd(interval.high, other.high)
    );
  });
