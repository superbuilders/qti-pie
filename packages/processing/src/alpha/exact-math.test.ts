/**
 * An answer's exact reading is held to its key's budget (`budgetOf`): the term operations it may
 * do, `(t + n)²` for a key of `t` terms and an answer of `n` code points, charged before they are
 * done, and the bits a power of a constant may make, counted before it is computed. The answers
 * whose exact reading took 9 to 25 seconds and more (a radical to a power of a billion, a constant
 * to a power with a half or a variable beside a billion, a product of twenty binomials) are refused
 * within the budget; and a product of linear factors is still credited against its expansion, which
 * the test computes itself (a second implementation: the coefficients by convolution over
 * integers), so the budget refuses no answer that only writes its key's polynomial out of order.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Duration, Effect, Formatter } from "effect";
import { budgetOf, decimalOf, formWorked } from "#processing/alpha/exact-math.ts";
import { keyForm, readMath } from "#processing/alpha/math-reading.ts";
import { equivalent } from "#processing/alpha/operators/equivalent.ts";
import { domainOf } from "#processing/alpha/response-domain.ts";
import { lengthOf } from "#processing/alpha/text.ts";

/**
 * The reading of an answer to a key: its form's presence and the work it did, with the budget.
 *
 * @param answer - The answer's text.
 * @param key - The key's text.
 * @returns Whether the answer has a form, the work done and the work allowed.
 */
const readingOf = (
  answer: string,
  key: string,
): { readonly allowed: number; readonly read: boolean; readonly work: number } => {
  const reading = { euler: false };
  const keyTree = readMath(key) ?? assert.fail(key);
  const keyed = keyForm(keyTree, reading) ?? assert.fail(key);
  const tree = readMath(answer) ?? assert.fail(answer);
  const budget = budgetOf(keyed, lengthOf(answer));
  const { form, work } = formWorked(tree, budget, reading);

  return { allowed: budget.work, read: form !== undefined, work };
};

/**
 * A product of `k` binomials of distinct letters, `(a+b)(c+d)…`: `2^k` terms expanded.
 *
 * @param k - The binomials, at most 26.
 * @returns Its text.
 */
const binomials = (k: number): string =>
  Array.from({ length: k }, (_, at) => {
    const letters = "abcdfghijklmnopqrstuvwyzABCDFGHIJKLMNOPQRSTUVWYZ";

    return `(${letters[2 * at] ?? ""}+${letters[2 * at + 1] ?? ""})`;
  }).join("");

/**
 * A polynomial in `x` from its integer coefficients, highest degree first, as TeX writes it.
 *
 * @param coefficients - The coefficients, from degree 0.
 * @returns Its text.
 */
const polynomialText = (coefficients: readonly bigint[]): string => {
  const terms = coefficients
    .map((c, degree) => ({ c, degree }))
    .filter(({ c }) => c !== 0n)
    .toReversed()
    .map(({ c, degree }, at) => {
      const magnitude = c < 0n ? -c : c;
      const sign = c < 0n ? "-" : at === 0 ? "" : "+";
      const written = magnitude === 1n && degree > 0 ? "" : String(magnitude);
      const power = degree === 0 ? "" : degree === 1 ? "x" : `x^{${String(degree)}}`;

      return `${sign}${written}${power}`;
    });

  return terms.length === 0 ? "0" : terms.join("");
};

/**
 * The expansion of `(x + c₁)(x + c₂)…`, its coefficients from degree 0, by convolution.
 *
 * @param roots - The constants.
 * @returns The coefficients.
 */
const expanded = (roots: readonly number[]): readonly bigint[] =>
  roots.reduce<readonly bigint[]>(
    (product, c) =>
      Array.from(
        { length: product.length + 1 },
        (_, degree) => (product[degree - 1] ?? 0n) + BigInt(c) * (product[degree] ?? 0n),
      ),
    [1n],
  );

/**
 * One to twelve linear factors' constants.
 */
const rootsOf: Gen<readonly number[]> = (source) =>
  Array.from({ length: int(1, 12)(source) }, () => int(-9, 9)(source));

/**
 * The primes below 2^40 and 2^41 nearest them: their product, below the bound past which the
 * reading factors nothing (about 2^81.5), is the composite Pollard's rho takes longest to split
 * there, 2 to 3 seconds before its steps were charged.
 */
const semiprimeFactors = [1_099_511_627_689n, 2_199_023_255_531n] as const;

/**
 * An answer of the five families o04's review measured at 9 to more than 25 seconds against the key
 * 2: a radical to a power `10^k`, a constant to `10^k + 1/2`, a constant to `x + 10^k`, for `k` to
 * 9 (the review's are `k` = 9 and 8), and a product of up to 24 binomials (the review's has 20).
 */
const stallOf: Gen<string> = (source) => {
  const k = int(1, 9)(source);
  const power = `1${"0".repeat(k)}`;
  switch (int(0, 4)(source)) {
    case 0: {
      return `(\\sqrt{2})^{${power}}`;
    }
    case 1: {
      return `2^{${power}.5}`;
    }
    case 2: {
      return `2^{x+${power}}`;
    }
    case 3: {
      return binomials(int(1, 24)(source));
    }
    default: {
      return `\\sqrt{${String(semiprimeFactors[0])}*${String(semiprimeFactors[1])}}^{${String(k)}}`;
    }
  }
};

/**
 * A decimal numeral with an exponent: up to six digits, a point among them or none, and an exponent
 * up to a billion either way, as a quantity's numeral may write it.
 */
const numeralOf: Gen<string> = (source) => {
  const digits = Array.from({ length: int(1, 6)(source) }, () => String(int(0, 9)(source))).join(
    "",
  );
  const point = int(0, digits.length)(source);
  const exponent = int(-1_000_000_000, 1_000_000_000)(source);
  const near = int(-340, 340)(source);

  return `${digits.slice(0, point)}.${digits.slice(point)}e${String(int(0, 1)(source) === 0 ? exponent : near)}`;
};

describe("an answer's exact reading", () => {
  it.effect("holds every answer of the families that stalled to its budget's work", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          draw: drawn(stallOf),
          floor: 200,
          kept: [],
          literal: (answer) => JSON.stringify(answer),
          oracle: { kind: "specification", name: "the budget's statement (budgetOf)" },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "processing/alpha/exact-math/stalls",
        },
        (answer) =>
          Effect.sync(() => {
            const { allowed, work } = readingOf(answer, "2");
            assert.isAtMost(work, allowed, answer);
          }),
      ),
    ),
  );

  it("raises a form of one term in one step, however large its power", () => {
    const arm = domainOf("expression e-variable") ?? assert.fail("the arm");
    assert.isTrue(equivalent(arm, "1^{1000000000000}", "1"));
    assert.isTrue(equivalent(arm, "(2x)^{40}", "1099511627776x^{40}"));
    assert.isTrue(equivalent(arm, "(\\sqrt{2}y)^{41}", "1048576\\sqrt{2}y^{41}"));
    const { allowed, work } = readingOf("8^{8^{8}}", "8^{8^{8}}");
    assert.isAtMost(work, allowed);
  });

  it("charges a product of binomials no more than its budget however many it writes", () => {
    for (let k = 1; k <= 24; k += 1) {
      const answer = binomials(k);
      const { allowed, work } = readingOf(answer, answer.slice(0, 5));
      assert.isAtMost(work, allowed, answer);
    }
  });

  it.effect("credits a product of linear factors against its expansion", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          draw: drawn(rootsOf),
          floor: 250,
          kept: [],
          literal: (row) => Formatter.format(row),
          oracle: {
            kind: "second-implementation",
            name: "the expansion's coefficients by convolution over the integers",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "processing/alpha/exact-math/factored",
        },
        (roots) =>
          Effect.sync(() => {
            const answer = roots
              .map((c) => `(x${c < 0 ? "-" : "+"}${String(Math.abs(c))})`)
              .join("");
            const key = polynomialText(expanded(roots));
            const arm = domainOf("expression e-variable") ?? assert.fail("the arm");
            assert.isTrue(equivalent(arm, answer, key), `${answer} = ${key}`);
          }),
      ),
    ),
  );

  it.effect(
    "reads a numeral's exponent only within binary64's decimal range, never building past it",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            draw: drawn(numeralOf),
            floor: 500,
            kept: [],
            literal: (numeral) => JSON.stringify(numeral),
            oracle: {
              kind: "second-implementation",
              name: "the leading digit's decimal exponent, counted on the numeral's text",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/alpha/exact-math/numeral-range",
          },
          (numeral) =>
            Effect.sync(() => {
              const [mantissa = "", exponent = "0"] = numeral.split("e");
              const [whole = "", fraction = ""] = mantissa.split(".");
              const significant = `${whole}${fraction}`.replace(regex("^0+", "u"), "");
              const leading = Number(exponent) - fraction.length + significant.length - 1;
              const value = decimalOf(numeral);
              if (significant === "") {
                assert.strictEqual(value?.n, 0n, numeral);
              } else if (leading > 308 || leading < -324) {
                assert.isUndefined(value, numeral);
              } else {
                assert.isDefined(value, numeral);
              }
            }),
        ),
      ),
  );
});
