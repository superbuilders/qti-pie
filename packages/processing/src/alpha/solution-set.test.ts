/**
 * The solutions arm's exact solution sets (spec reading `response-domain`), against a second
 * implementation over exact rationals that shares nothing with the case split: every assignment of
 * a sign to each absolute value makes the equation linear, its root is kept where it gives each
 * absolute value's argument that sign, and an assignment that makes the equation `0 = 0` keeps the
 * whole region where its signs hold; the union is merged pairwise.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { equivalent } from "#processing/alpha/operators/equivalent.ts";
import { domainOf } from "#processing/alpha/response-domain.ts";
import { readMath } from "#processing/alpha/math-reading.ts";
import { unbounded } from "#processing/alpha/exact-math.ts";
import { solutionSetOf } from "#processing/alpha/solution-set.ts";

/**
 * The work one case may do.
 */
const caseHang = Duration.seconds(30);

/**
 * The floor stream's cases each search compares.
 */
const FLOOR = 250;

/**
 * An absolute value of an affine term with its weight: `weight·|p·x + q|`.
 */
interface Bar {
  readonly p: number;
  readonly q: number;
  readonly weight: number;
}

/**
 * One side of an equation: `slope·x + constant + Σ bars`.
 */
interface Side {
  readonly bars: readonly Bar[];
  readonly constant: number;
  readonly slope: number;
}

/**
 * An exact rational as the oracle keeps it: numerator and positive denominator, in lowest terms.
 */
interface Exact {
  readonly d: bigint;
  readonly n: bigint;
}

/**
 * A rational in lowest terms.
 *
 * @param n - The numerator.
 * @param d - The denominator, not zero.
 * @returns The rational.
 */
const exact = (n: bigint, d: bigint): Exact => {
  let [a, b] = [n < 0n ? -n : n, d < 0n ? -d : d];
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }

  const sign = d < 0n ? -1n : 1n;

  return a === 0n ? { d: 1n, n: 0n } : { d: (sign * d) / a, n: (sign * n) / a };
};

/**
 * A side as TeX writes it, each number in brackets.
 *
 * @param side - The side.
 * @returns Its text.
 */
const texOfSide = (side: Side): string =>
  [
    `(${String(side.slope)})x`,
    `(${String(side.constant)})`,
    ...side.bars.map(
      ({ p, q, weight }) => `(${String(weight)})\\left|(${String(p)})x+(${String(q)})\\right|`,
    ),
  ].join("+");

/**
 * An interval as the oracle keeps it: its ends, none for an infinity.
 */
interface Span {
  readonly high: Exact | undefined;
  readonly low: Exact | undefined;
}

/**
 * Whether `a ≤ b`, infinities by the side they stand for.
 *
 * @param a - One, a high end's or a low end's.
 * @param b - The other.
 * @param aLow - Whether an infinite `a` is −∞.
 * @param bLow - Whether an infinite `b` is −∞.
 * @returns Whether it is.
 */
const atMostEnd = (
  a: Exact | undefined,
  b: Exact | undefined,
  aLow: boolean,
  bLow: boolean,
): boolean => {
  if (a === undefined) {
    return aLow || (b === undefined && !bLow);
  }

  if (b === undefined) {
    return !bLow;
  }

  return a.n * b.d <= b.n * a.d;
};

/**
 * The union of spans, merged pairwise until no two meet, then in ascending order.
 *
 * @param spans - The spans.
 * @returns Their union.
 */
const mergedSpans = (spans: readonly Span[]): readonly Span[] => {
  const pool = [...spans];
  for (let changed = true; changed;) {
    changed = false;
    for (let a = 0; a < pool.length && !changed; a += 1) {
      for (let b = a + 1; b < pool.length && !changed; b += 1) {
        const one = pool[a];
        const two = pool[b];
        if (
          one === undefined ||
          two === undefined ||
          !atMostEnd(one.low, two.high, true, false) ||
          !atMostEnd(two.low, one.high, true, false)
        ) {
          continue;
        }

        pool.splice(b, 1);
        pool[a] = {
          high: atMostEnd(one.high, two.high, false, false) ? two.high : one.high,
          low: atMostEnd(one.low, two.low, true, true) ? one.low : two.low,
        };
        changed = true;
      }
    }
  }

  return pool.toSorted((a, b) => (atMostEnd(a.low, b.low, true, true) ? -1 : 1));
};

/**
 * The oracle's solution set of `left = right`: for each assignment of a sign to each absolute
 * value, the region where each argument has its sign, and there the linear equation's root, or the
 * whole region where the equation is `0 = 0`.
 *
 * @param left - The left side.
 * @param right - The right side.
 * @returns The set.
 */
const bruteSet = (left: Side, right: Side): readonly Span[] => {
  const bars = [...left.bars, ...right.bars.map((bar) => ({ ...bar, weight: -bar.weight }))];
  const spans: Span[] = [];
  for (let signs = 0; signs < 2 ** bars.length; signs += 1) {
    const sign = (at: number): bigint => ((signs >> at) & 1 ? -1n : 1n);
    let alpha = BigInt(left.slope - right.slope);
    let beta = BigInt(left.constant - right.constant);
    let low: Exact | undefined;
    let high: Exact | undefined;
    let empty = false;
    for (const [at, { p, q, weight }] of bars.entries()) {
      alpha += sign(at) * BigInt(weight * p);
      beta += sign(at) * BigInt(weight * q);
      const s = sign(at) * BigInt(p);
      const bound = s === 0n ? undefined : exact(-sign(at) * BigInt(q), s);
      if (bound === undefined) {
        empty ||= sign(at) * BigInt(q) < 0n;
      } else if (s > 0n) {
        low = low === undefined || low.n * bound.d < bound.n * low.d ? bound : low;
      } else {
        high = high === undefined || bound.n * high.d < high.n * bound.d ? bound : high;
      }
    }

    if (empty || !atMostEnd(low, high, true, false)) {
      continue;
    }

    if (alpha === 0n) {
      if (beta === 0n) {
        spans.push({ high, low });
      }

      continue;
    }

    const root = exact(-beta, alpha);
    if (atMostEnd(low, root, true, false) && atMostEnd(root, high, false, false)) {
      spans.push({ high: root, low: root });
    }
  }

  return mergedSpans(spans);
};

/**
 * A side drawn from a source: small coefficients, so roots and breakpoints meet often.
 *
 * @param source - The source.
 * @returns The side.
 */
const sideOf: Gen<Side> = (source) => ({
  bars: Array.from({ length: int(0, 2)(source) }, () => ({
    p: int(-3, 3)(source),
    q: int(-6, 6)(source),
    weight: int(-3, 3)(source),
  })),
  constant: int(-6, 6)(source),
  slope: int(-2, 2)(source),
});

/**
 * Whether two ends are one end.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they are.
 */
const sameEnd = (a: Exact | undefined, b: Exact | undefined): boolean =>
  a === undefined || b === undefined ? a === b : a.n === b.n && a.d === b.d;

/**
 * Whether two sets of spans are one set, each in ascending order.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they are.
 */
const sameSpans = (a: readonly Span[], b: readonly Span[]): boolean =>
  a.length === b.length &&
  a.every((x, at) => {
    const y = b[at];

    return y !== undefined && sameEnd(x.low, y.low) && sameEnd(x.high, y.high);
  });

describe("an equation's solution set", () => {
  it.effect("is the union of intervals the sign assignments give", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang,
          coverage: noCoverage,
          draw: drawn((source) => [sideOf(source), sideOf(source)] as const),
          floor: FLOOR,
          kept: [],
          literal: (row) => Formatter.format(row),
          oracle: {
            kind: "second-implementation",
            name: "every assignment of a sign to each absolute value, over exact rationals",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "processing/alpha/solution-set/brute",
        },
        ([left, right]) =>
          Effect.sync(() => {
            const text = `${texOfSide(left)}=${texOfSide(right)}`;
            const tree = readMath(text) ?? assert.fail(text);
            const read = solutionSetOf(tree, "x", unbounded);
            assert.isDefined(read, text);
            assert.isTrue(sameSpans(read.intervals, bruteSet(left, right)), text);
          }),
      ),
    ),
  );

  it.effect("makes two equations equivalent exactly where their solution sets are equal", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang,
          coverage: noCoverage,
          draw: drawn(
            (source) => [sideOf(source), sideOf(source), sideOf(source), sideOf(source)] as const,
          ),
          floor: FLOOR,
          kept: [],
          literal: (row) => Formatter.format(row),
          oracle: {
            kind: "second-implementation",
            name: "every assignment of a sign to each absolute value, over exact rationals",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "processing/alpha/solution-set/equivalence",
        },
        ([keyLeft, keyRight, left, right]) =>
          Effect.sync(() => {
            const solutions = domainOf("solutions") ?? assert.fail("the arm");
            const key = `${texOfSide(keyLeft)}=${texOfSide(keyRight)}`;
            const keyed = bruteSet(keyLeft, keyRight);
            const answered = bruteSet(left, right);
            const answer = `${texOfSide(left)}=${texOfSide(right)}`;
            assert.strictEqual(
              equivalent(solutions, answer, key),
              sameSpans(keyed, answered),
              `${answer} against ${key}`,
            );
            const moved = `${texOfSide(keyRight)}=${texOfSide(keyLeft)}`;
            const scaled = `-3\\left(${texOfSide(keyLeft)}\\right)=-3\\left(${texOfSide(keyRight)}\\right)`;
            assert.strictEqual(equivalent(solutions, moved, key), true, moved);
            assert.strictEqual(equivalent(solutions, scaled, key), true, scaled);
          }),
      ),
    ),
  );
});
