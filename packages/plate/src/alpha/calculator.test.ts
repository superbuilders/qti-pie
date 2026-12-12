/**
 * The formula calculator's evaluator (`#plate/alpha/calculator.ts`), each part against an oracle of
 * its own:
 *
 * - The four operations and their half-up rounding against the General Decimal Arithmetic
 *   Specification's test vectors (`add`, `subtract`, `multiply`, `divide` under `half_up`);
 * - The same, exhaustively over a bounded set of signed decimals and every precision, against a
 *   rounding interval computed apart from the evaluator: half-open, away from zero, and a tenth as
 *   wide below a power of ten;
 * - The square root, over every bounded rational, against its defining inequality, squared;
 * - The simplest rational against a search of every denominator, and the empirical formula against
 *   its definition searched by brute force, on every formula of two of its elements with subscripts
 *   to 8 and of three with subscripts to 3;
 * - And the fifteen AP Chemistry lessons' calculators, each read from the configuration the converter
 *   writes, with worked numbers whose answers Python's `decimal` and `fractions` computed.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { readFileSync } from "node:fs";
import path from "node:path";
import { Effect } from "effect";
import { inCache } from "@qti-pie/inputs/cache.ts";
import type { Download } from "@qti-pie/inputs/inputs.ts";
import type {
  CalculatorConfiguration,
  CalculatorInput,
  Rational,
} from "#plate/alpha/calculator.ts";
import {
  addRational,
  atomicWeights,
  calculate,
  calculatorOf,
  decimalOf,
  divideRational,
  empiricalFormulaOf,
  isCalculatorResponse,
  multiplyRational,
  rationalOf,
  roundRational,
  roundSquareRoot,
  simplestBetween,
  subtractRational,
  writeRounded,
} from "#plate/alpha/calculator.ts";
import { decimalArithmetic } from "#plate/test/inputs.ts";

/**
 * Read a decimal the test's own way, apart from the evaluator's reader: sign, digits with an
 * optional point, an optional exponent; as a scaled integer and its power of ten.
 *
 * @param text The decimal.
 * @returns Its digits as a signed integer and the power of ten they are scaled by.
 */
const scaled = (text: string): { readonly digits: bigint; readonly power: number } => {
  const [mantissa = "", exponent = "0"] = text.toLowerCase().split("e");
  const negative = mantissa.startsWith("-");
  const unsigned = mantissa.replace("-", "").replace("+", "");
  const [whole = "", fraction = ""] = unsigned.split(".");
  const written = `${whole}${fraction}`;
  const digits = BigInt(written === "" ? "0" : written);

  return { digits: negative ? -digits : digits, power: Number(exponent) - fraction.length };
};

/**
 * Compare `a·10^p` with `b·10^q` exactly.
 *
 * @param a One's digits.
 * @param p Its power.
 * @param b The other's digits.
 * @param q Its power.
 * @returns Negative, zero or positive.
 */
const compareScaled = (a: bigint, p: number, b: bigint, q: number): number => {
  const low = Math.min(p, q);
  const left = a * 10n ** BigInt(p - low);
  const right = b * 10n ** BigInt(q - low);

  return left < right ? -1 : left > right ? 1 : 0;
};

/**
 * The significant digits a response writes: its mantissa's digits, leading zeros dropped.
 *
 * @param response The response.
 * @returns Its significant digits.
 */
const significantOf = (response: string): string =>
  (response.replace("-", "").split("e")[0] ?? "").replace(".", "").replace(regex("^0+", "u"), "");

/**
 * Whether a response is the half-up rounding of an exact value `x = n / d` to `sigFigs` figures: it
 * writes exactly `sigFigs` significant digits `m` (or is `0` for zero), and `|x|` lies in `[|r| −
 * below, |r| + ½ ulp)` with the sign of `x`, where `below` is half an ulp but a twentieth of one
 * when `m` is a power of ten, since the decade below rounds at one more place. Measured in
 * hundredths of an ulp, half an ulp is 50 and a twentieth 5.
 *
 * @param response The response.
 * @param n The value's numerator.
 * @param d Its denominator, positive.
 * @param sigFigs The significant figures.
 * @returns Whether it is.
 */
const isHalfUpRounding = (response: string, n: bigint, d: bigint, sigFigs: number): boolean => {
  if (response === "0") {
    return n === 0n;
  }

  const { digits, power } = scaled(response);
  const negative = digits < 0n;
  const m = negative ? -digits : digits;
  const powerOfTen = m === 10n ** BigInt(sigFigs - 1);
  const value = (negative ? -n : n) * 100n;
  const low = (m * 100n - (powerOfTen ? 5n : 50n)) * d;
  const high = (m * 100n + 50n) * d;
  const against = (target: bigint): number => compareScaled(value, 0, target, power);

  return (
    negative === n < 0n &&
    significantOf(response).length === sigFigs &&
    against(low) >= 0 &&
    against(high) < 0
  );
};

/**
 * The value a response writes, as a rational.
 *
 * @param text The response.
 * @returns Its value.
 */
const valueOfResponse = (text: string): Rational => {
  const { digits, power } = scaled(text);

  return power >= 0
    ? rationalOf(digits * 10n ** BigInt(power), 1n)
    : rationalOf(digits, 10n ** BigInt(-power));
};

/**
 * One operation the vectors test: its name in them, the evaluator's operation, and the vectors.
 */
interface Operation {
  readonly operate: (a: Rational, b: Rational) => Rational;
  readonly name: string;
  readonly vectors: Download;
}

/**
 * The four operations, with the vectors of each.
 */
const operations: readonly Operation[] = [
  { name: "add", operate: addRational, vectors: decimalArithmetic.add },
  { name: "subtract", operate: subtractRational, vectors: decimalArithmetic.subtract },
  { name: "multiply", operate: multiplyRational, vectors: decimalArithmetic.multiply },
  { name: "divide", operate: divideRational, vectors: decimalArithmetic.divide },
];

/**
 * A finite decimal as the vectors write one.
 */
const finiteDecimal = regex("^[+-]?(\\d+\\.?\\d*|\\.\\d+)([eE][+-]?\\d+)?$", "u");

/**
 * A directive line of the vectors: a name, a colon, a value.
 */
const directiveLine = regex("^(\\w+):\\s*(\\S+)$", "u");

/**
 * A test line of the vectors: its id, its operation, two operands, `->`, its result and conditions.
 */
const testLine = regex("^(\\S+)\\s+(\\w+)\\s+(\\S+)\\s+(\\S+)\\s+->\\s+(\\S+)(.*)$", "u");

/**
 * A quote at either end of an operand.
 */
const quote = regex("^['\"]|['\"]$", "gu");

/**
 * One vector the evaluator is held to.
 */
interface Vector {
  readonly a: string;
  readonly b: string;
  readonly id: string;
  readonly precision: number;
  readonly result: string;
}

/**
 * The vectors of one operation the evaluator can be held to: of that operation, under `half_up`,
 * finite operands and result the evaluator reads (at most 40 digits, exponents within 400), no
 * condition but `Inexact` and `Rounded`, each with its precision of at most 40.
 *
 * @param operation The operation.
 * @returns Its vectors in range.
 */
const vectorsOf = (operation: Operation): readonly Vector[] => {
  const file = path.join(Effect.runSync(inCache(".")), operation.vectors.path);
  const vectors: Vector[] = [];
  let precision = 9;
  let rounding = "half_up";

  for (const raw of readFileSync(file, "utf-8").split("\n")) {
    const line = (raw.split("--")[0] ?? "").trim();
    const set = directiveLine.exec(line);
    const row = testLine.exec(line);

    if (set?.[1]?.toLowerCase() === "precision") {
      precision = Number(set[2]);
    }

    if (set?.[1]?.toLowerCase() === "rounding") {
      rounding = set[2].toLowerCase();
    }

    if (row === null) {
      continue;
    }

    const [, id = "", op = "", rawA = "", rawB = "", rawResult = "", conditions = ""] = row;
    const a = rawA.replace(quote, "");
    const b = rawB.replace(quote, "");
    const result = rawResult.replace(quote, "");
    const words = conditions
      .trim()
      .split(" ")
      .filter((word) => word !== "");
    const inRange =
      op.toLowerCase() === operation.name &&
      rounding === "half_up" &&
      precision <= 40 &&
      words.every((word) => word === "Inexact" || word === "Rounded") &&
      [a, b, result].every(
        (text) => finiteDecimal.test(text) && decimalOf(text, true).kind === "number",
      );

    if (inRange) {
      vectors.push({ a, b, id, precision, result });
    }
  }

  return vectors;
};

describe("the calculator's arithmetic, against the General Decimal Arithmetic vectors", () => {
  it("gives every half_up vector's result, of each of the four operations, in range", () => {
    const failures: string[] = [];
    const counts = operations.map((operation) => {
      const vectors = vectorsOf(operation);

      for (const { a, b, id, precision, result } of vectors) {
        const x = decimalOf(a, true);
        const y = decimalOf(b, true);
        const expected = decimalOf(result, true);

        if (
          x.kind !== "number" ||
          y.kind !== "number" ||
          expected.kind !== "number" ||
          (operation.name === "divide" && y.value.numerator === 0n)
        ) {
          continue;
        }

        const written = writeRounded(
          roundRational(operation.operate(x.value, y.value), precision),
          precision,
        );
        const got = valueOfResponse(written.response);

        if (
          got.numerator !== expected.value.numerator ||
          got.denominator !== expected.value.denominator
        ) {
          failures.push(
            `${id}: ${a} ${operation.name} ${b} gave ${written.response}, not ${result}`,
          );
        }
      }

      return vectors.length;
    });

    assert.deepStrictEqual(failures, []);
    assert.isTrue(
      counts.every((count) => count > 50),
      `each operation has vectors in range: ${counts.join(", ")}`,
    );
  });
});

describe("the calculator's rounding, exhaustively over bounded signed decimals", () => {
  /**
   * Every signed decimal of one or two digits with no, one or two places after the point, and zero.
   */
  const values: readonly string[] = Array.from({ length: 1 + 99 * 3 * 2 }, (_, index) => {
    const at = Math.max(index - 1, 0);
    const digits = Math.floor(at / 6) + 1;
    const places = Math.floor((at % 6) / 2);
    const text = places === 0 ? String(digits) : (digits / 10 ** places).toFixed(places);

    return index === 0 ? "0" : at % 2 === 0 ? text : `-${text}`;
  });

  it("writes every sum, difference, product and quotient as its half-up rounding, at every precision", () => {
    const failures: string[] = [];
    let index = 0;

    /**
     * Check one result: its exact value from the test's own cross-multiplication, `n / d`, and the
     * evaluator's, written at the next precision of the cycle 1 to 10.
     *
     * @param label The case.
     * @param n The exact numerator.
     * @param d The exact denominator, positive.
     * @param value The evaluator's value.
     */
    const check = (label: string, n: bigint, d: bigint, value: Rational): void => {
      const sigFigs = (index % 10) + 1;

      index += 1;

      const { response } = writeRounded(roundRational(value, sigFigs), sigFigs);

      if (!isHalfUpRounding(response, n, d, sigFigs)) {
        failures.push(`${label} at ${String(sigFigs)}: ${response}`);
      }
    };

    for (const a of values) {
      for (const b of values) {
        const x = scaled(a);
        const y = scaled(b);
        const left = decimalOf(a, true);
        const right = decimalOf(b, true);

        if (left.kind !== "number" || right.kind !== "number") {
          failures.push(`${a} or ${b} is not read`);
          continue;
        }

        const low = Math.min(x.power, y.power);
        const xn = x.digits * 10n ** BigInt(x.power - low);
        const yn = y.digits * 10n ** BigInt(y.power - low);
        const unit = 10n ** BigInt(-low);

        check(`${a} + ${b}`, xn + yn, unit, addRational(left.value, right.value));
        check(`${a} - ${b}`, xn - yn, unit, subtractRational(left.value, right.value));
        check(`${a} * ${b}`, xn * yn, unit * unit, multiplyRational(left.value, right.value));

        if (yn !== 0n) {
          check(
            `${a} / ${b}`,
            yn < 0n ? -xn : xn,
            yn < 0n ? -yn : yn,
            divideRational(left.value, right.value),
          );
        }
      }
    }

    assert.deepStrictEqual(failures.slice(0, 20), []);
  });

  it("carries a rounding into the next decade and writes the figures it means", () => {
    const at = (text: string, sigFigs: number) => {
      const reading = decimalOf(text, true);

      return reading.kind === "number"
        ? writeRounded(roundRational(reading.value, sigFigs), sigFigs)
        : undefined;
    };

    assert.deepStrictEqual(at("9999.5", 4), { response: "1.000e4", shown: "1.000 × 10⁴" });
    assert.deepStrictEqual(at("-9999.5", 4), { response: "-1.000e4", shown: "−1.000 × 10⁴" });
    assert.deepStrictEqual(at("0.00099995", 4), { response: "0.001000", shown: "0.001000" });
    assert.deepStrictEqual(at("-0.0", 4), { response: "0", shown: "0" });
    assert.deepStrictEqual(at("8350", 4), { response: "8.350e3", shown: "8.350 × 10³" });
    assert.deepStrictEqual(at("8351", 4), { response: "8351", shown: "8351" });
    assert.deepStrictEqual(at("35", 1), { response: "4e1", shown: "4 × 10¹" });
    assert.deepStrictEqual(at("0.0001234", 4), { response: "1.234e-4", shown: "1.234 × 10⁻⁴" });
    assert.deepStrictEqual(at("0.001234", 4), { response: "0.001234", shown: "0.001234" });
  });
});

describe("the calculator's square root", () => {
  it("is exact for every perfect square over a power of ten, and correctly rounded half up for every other", () => {
    const failures: string[] = [];

    for (let m = 1n; m <= 10_000n; m += 1n) {
      for (let power = 0; power <= 3; power += 1) {
        const q = rationalOf(m, 10n ** BigInt(power));
        const sigFigs = Number((m + BigInt(power)) % 10n) + 1;
        const { response } = writeRounded(roundSquareRoot(q, sigFigs), sigFigs);
        const { digits, power: p } = scaled(response);
        const powerOfTen = digits === 10n ** BigInt(sigFigs - 1);
        const below = digits * 20n - (powerOfTen ? 1n : 10n);
        const above = digits * 20n + 10n;
        const exponent = 2 * p + power;
        const against = (root: bigint): bigint =>
          exponent >= 0
            ? root * root * 10n ** BigInt(exponent) - 400n * m
            : root * root - 400n * m * 10n ** BigInt(-exponent);

        if (!(against(below) <= 0n && against(above) > 0n)) {
          failures.push(
            `sqrt(${m.toString()}e-${String(power)}) at ${String(sigFigs)}: ${response}`,
          );
        }
      }
    }

    assert.deepStrictEqual(failures.slice(0, 20), []);
  });

  it("writes an exact root exactly", () => {
    const root = (text: string, sigFigs: number) => {
      const reading = decimalOf(text, true);

      return reading.kind === "number"
        ? writeRounded(roundSquareRoot(reading.value, sigFigs), sigFigs).response
        : "";
    };

    assert.strictEqual(root("0.25", 4), "0.5000");
    assert.strictEqual(root("144", 2), "12");
    assert.strictEqual(root("2", 10), "1.414213562");
    assert.strictEqual(root("1e-8", 3), "1.00e-4");
  });
});

describe("the simplest rational between two", () => {
  it("has the least denominator, and the least numerator among those, of every interval of a grid", () => {
    const failures: string[] = [];

    for (let lowN = 1n; lowN <= 40n; lowN += 1n) {
      for (let width = 0n; width <= 12n; width += 1n) {
        const low = rationalOf(lowN, 17n);
        const high = rationalOf(lowN * 3n + width, 51n);
        const found = simplestBetween(low, high);
        let expected: Rational | undefined;

        for (let q = 1n; expected === undefined; q += 1n) {
          const p = (low.numerator * q + low.denominator - 1n) / low.denominator;

          if (p * high.denominator <= high.numerator * q) {
            expected = rationalOf(p, q);
          }
        }

        if (found.numerator !== expected.numerator || found.denominator !== expected.denominator) {
          failures.push(`[${lowN.toString()}/17, ${(lowN * 3n + width).toString()}/51]`);
        }
      }
    }

    assert.deepStrictEqual(failures, []);
  });
});

describe("the empirical formula", () => {
  /**
   * The table's elements, in the table's order.
   */
  const elements = Object.keys(atomicWeights);

  /**
   * The table's weight of an element, as a rational.
   *
   * @param symbol The element.
   * @returns Its weight.
   */
  const weightOf = (symbol: string): Rational => {
    const reading = decimalOf(atomicWeights[symbol] ?? "", false);

    return reading.kind === "number" ? reading.value : rationalOf(1n, 1n);
  };

  /**
   * The greatest common divisor of two BigInts.
   *
   * @param a One.
   * @param b The other.
   * @returns Their divisor.
   */
  const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? a : gcd(b, a % b));

  /**
   * The whole number nearest `rk` within `rk/50` of it, the lower on a tie, by search.
   *
   * @param rk A mole ratio times a multiplier.
   * @returns The whole number, `undefined` for none.
   */
  const wholeNear = (rk: Rational): bigint | undefined => {
    const allowed = multiplyRational(rk, rationalOf(1n, 50n));
    const from = (rk.numerator * 49n) / (rk.denominator * 50n);
    let best: { readonly gap: Rational; readonly w: bigint } | undefined;

    for (let w = from > 0n ? from : 1n; w * rk.denominator * 50n <= rk.numerator * 51n; w += 1n) {
      const difference = subtractRational(rationalOf(w, 1n), rk);
      const gap = rationalOf(
        difference.numerator < 0n ? -difference.numerator : difference.numerator,
        difference.denominator,
      );
      const within = gap.numerator * allowed.denominator <= allowed.numerator * gap.denominator;
      const closer =
        best === undefined ||
        gap.numerator * best.gap.denominator < best.gap.numerator * gap.denominator;

      if (within && closer) {
        best = { gap, w };
      }
    }

    return best?.w;
  };

  /**
   * The empirical formula's definition, searched by brute force: the least multiplier k from 1 to 8
   * at which every mole ratio r has a whole number within r·k/50 of r·k; the subscripts those whole
   * numbers nearest r·k, reduced by their divisor.
   *
   * @param percents Each element and its percentage.
   * @returns The formula, `undefined` for none.
   */
  const definition = (percents: readonly (readonly [string, Rational])[]): string | undefined => {
    const moles = percents.map(([symbol, percent]) => divideRational(percent, weightOf(symbol)));
    const least = moles.reduce((a, b) =>
      a.numerator * b.denominator <= b.numerator * a.denominator ? a : b,
    );
    const ratios = moles.map((each) => divideRational(each, least));

    for (let k = 1n; k <= 8n; k += 1n) {
      const whole = ratios.map((ratio) => wholeNear(multiplyRational(ratio, rationalOf(k, 1n))));

      if (whole.every((w) => w !== undefined)) {
        const divisor = whole.reduce((g, w) => gcd(g, w), 0n);

        return percents
          .map(([symbol], index) => {
            const subscript = (whole[index] ?? 1n) / divisor;

            return subscript === 1n ? symbol : `${symbol}${subscript.toString()}`;
          })
          .join("");
      }
    }

    return undefined;
  };

  /**
   * Compare the empirical formula with its definition on one formula's exact composition.
   *
   * @param formula Each element and its subscript.
   * @returns The disagreement, empty for none.
   */
  const disagreementOn = (formula: readonly (readonly [string, bigint])[]): string => {
    const masses = formula.map(([symbol, n]) =>
      multiplyRational(weightOf(symbol), rationalOf(n, 1n)),
    );
    const total = masses.reduce(addRational);
    const percents = formula.map(
      ([symbol], index) =>
        [
          symbol,
          multiplyRational(divideRational(masses[index] ?? total, total), rationalOf(100n, 1n)),
        ] as const,
    );
    const found = empiricalFormulaOf(percents.map(([symbol, percent]) => ({ percent, symbol })));
    const expected = definition(percents);
    const got = found.kind === "formula" ? found.formula : undefined;
    const name = formula.map(([symbol, n]) => `${symbol}${n.toString()}`).join("");

    return got === expected ? "" : `${name}: ${String(got)}, the definition ${String(expected)}`;
  };

  /**
   * The whole numbers from 1 to `most`.
   *
   * @param most The greatest.
   * @returns The numbers.
   */
  const upTo = (most: number): readonly bigint[] =>
    Array.from({ length: most }, (_, index) => BigInt(index + 1));

  it("gives the textbook answers", () => {
    const of = (...pairs: readonly (readonly [string, string])[]) =>
      empiricalFormulaOf(
        pairs.map(([symbol, percent]) => {
          const reading = decimalOf(percent, false);

          return {
            percent: reading.kind === "number" ? reading.value : rationalOf(0n, 1n),
            symbol,
          };
        }),
      );

    assert.deepStrictEqual(of(["C", "40.0"], ["H", "6.7"], ["O", "53.3"]), {
      formula: "CH2O",
      kind: "formula",
    });
    assert.deepStrictEqual(of(["Fe", "69.9"], ["O", "30.1"]), {
      formula: "Fe2O3",
      kind: "formula",
    });
    assert.deepStrictEqual(of(["C", "85.6"], ["H", "14.4"]), { formula: "CH2", kind: "formula" });
    assert.deepStrictEqual(of(["N", "30.4"], ["O", "69.6"]), { formula: "NO2", kind: "formula" });
    assert.deepStrictEqual(of(["C", "40"], ["C", "60"]), {
      error: { kind: "duplicate-element", symbol: "C" },
      kind: "error",
    });
    assert.strictEqual(of(["C", "40"], ["O", "50"]).kind, "error");
  });

  it("agrees with its definition on every formula of two of its elements with subscripts to 8, and of three with subscripts to 3", () => {
    const failures: string[] = [];

    for (let i = 0; i < elements.length; i += 1) {
      for (let j = i + 1; j < elements.length; j += 1) {
        for (const a of upTo(8)) {
          for (const b of upTo(8)) {
            const disagreement =
              gcd(a, b) === 1n
                ? disagreementOn([
                    [elements[i] ?? "", a],
                    [elements[j] ?? "", b],
                  ])
                : "";

            if (disagreement !== "") {
              failures.push(disagreement);
            }
          }
        }
      }
    }

    for (let i = 0; i < elements.length; i += 1) {
      for (let j = i + 1; j < elements.length; j += 1) {
        for (let k = j + 1; k < elements.length; k += 1) {
          for (const a of upTo(3)) {
            for (const b of upTo(3)) {
              for (const c of upTo(3)) {
                const disagreement =
                  gcd(gcd(a, b), c) === 1n
                    ? disagreementOn([
                        [elements[i] ?? "", a],
                        [elements[j] ?? "", b],
                        [elements[k] ?? "", c],
                      ])
                    : "";

                if (disagreement !== "") {
                  failures.push(disagreement);
                }
              }
            }
          }
        }
      }
    }

    assert.deepStrictEqual(failures.slice(0, 20), []);
  });

  it("matches a ratio by its simplest fraction within 2%, not by the first multiplier", () => {
    const pairOf = (ratio: string) => {
      const reading = decimalOf(ratio, false);
      const value = reading.kind === "number" ? reading.value : rationalOf(1n, 1n);
      const carbon = weightOf("C");
      const oxygen = multiplyRational(weightOf("O"), value);
      const total = addRational(carbon, oxygen);
      const hundred = rationalOf(100n, 1n);

      return empiricalFormulaOf([
        { percent: multiplyRational(divideRational(carbon, total), hundred), symbol: "C" },
        { percent: multiplyRational(divideRational(oxygen, total), hundred), symbol: "O" },
      ]);
    };

    assert.deepStrictEqual(pairOf("1.152"), { formula: "C6O7", kind: "formula" });
    assert.deepStrictEqual(pairOf("1.130"), { formula: "C7O8", kind: "formula" });
    assert.deepStrictEqual(pairOf("1.5"), { formula: "C2O3", kind: "formula" });
    assert.strictEqual(pairOf("1.07").kind, "error");
  });
});

/**
 * One of the fifteen lessons' calculators: its id, its configuration as the converter writes it,
 * and worked numbers with the answer Python's `decimal` and `fractions` give, the textbook values
 * where the lesson states none.
 */
interface Lesson {
  readonly configuration: CalculatorConfiguration;
  readonly id: string;
  readonly worked: readonly {
    readonly inputs: Readonly<Record<string, string>>;
    readonly response: string;
    readonly shown: string;
  }[];
}

/**
 * Number inputs of the given names.
 *
 * @param names The variables.
 * @returns The inputs.
 */
const numbers = (names: readonly string[]): readonly CalculatorInput[] =>
  names.map((variable) => ({ kind: "number", optional: false, variable }));

/**
 * A number calculator's configuration.
 *
 * @param expression The expression.
 * @param sigFigs The significant figures.
 * @param names The inputs' variables.
 * @returns The configuration.
 */
const numberCalculator = (
  expression: string,
  sigFigs: number,
  ...names: readonly string[]
): CalculatorConfiguration => ({
  expression,
  inputs: numbers(names),
  output: "number",
  sigFigs,
});

/**
 * Hold one lesson's calculator to its worked numbers: its configuration is read whole, each worked
 * set of inputs shows the answer Python's `decimal` and `fractions` give, and with its first input
 * left empty it shows nothing yet.
 *
 * @param lesson The lesson.
 */
const holdsLesson = ({ configuration, id, worked }: Lesson): void => {
  const read = calculatorOf(configuration);

  assert.strictEqual(
    read.kind,
    "calculator",
    `${id}: ${read.kind === "refused" ? read.reason : ""}`,
  );

  if (read.kind !== "calculator") {
    return;
  }

  for (const { inputs, response, shown } of worked) {
    assert.deepStrictEqual(
      calculate(read.calculator, inputs),
      { kind: "result", response, shown },
      id,
    );
  }

  const first = configuration.inputs[0]?.variable ?? "";
  const missing = Object.fromEntries(
    Object.entries(worked[0]?.inputs ?? {}).filter(([variable]) => variable !== first),
  );

  assert.deepStrictEqual(calculate(read.calculator, missing), { kind: "incomplete" }, id);
};

describe("the fifteen AP Chemistry lessons' calculators", () => {
  it("each reads its configuration and shows its worked numbers' answers, the textbook values where the lesson states none", () => {
    holdsLesson({
      configuration: numberCalculator("element_contributions", 4, "element_contributions"),
      id: "U1_L02_1",
      worked: [{ inputs: { element_contributions: "18.015" }, response: "18.02", shown: "18.02" }],
    });

    holdsLesson({
      configuration: {
        expression: "empiricalFormula(element1, percent1, element2, percent2, element3, percent3)",
        inputs: [
          { kind: "element", optional: false, variable: "element1" },
          { kind: "number", optional: false, variable: "percent1" },
          { kind: "element", optional: false, variable: "element2" },
          { kind: "number", optional: false, variable: "percent2" },
          { kind: "element", optional: true, variable: "element3" },
          { kind: "number", optional: true, variable: "percent3" },
        ],
        output: "formula",
        sigFigs: undefined,
      },
      id: "U1_L04_0",
      worked: [
        {
          inputs: {
            element1: "C",
            element2: "H",
            element3: "O",
            percent1: "40.0",
            percent2: "6.7",
            percent3: "53.3",
          },
          response: "CH2O",
          shown: "CH2O",
        },
        {
          inputs: { element1: "Fe", element2: "O", percent1: "69.9", percent2: "30.1" },
          response: "Fe2O3",
          shown: "Fe2O3",
        },
      ],
    });

    holdsLesson({
      configuration: numberCalculator(
        "photon_energy - kinetic_energy",
        4,
        "photon_energy",
        "kinetic_energy",
      ),
      id: "U1_L10_0",
      worked: [
        {
          inputs: { kinetic_energy: "7.62", photon_energy: "21.22" },
          response: "13.60",
          shown: "13.60",
        },
      ],
    });

    holdsLesson({
      configuration: numberCalculator("(q1 * q2) / (r * r)", 4, "q1", "q2", "r"),
      id: "U1_L14_0",
      worked: [
        { inputs: { q1: "1", q2: "-1", r: "283" }, response: "-1.249e-5", shown: "−1.249 × 10⁻⁵" },
      ],
    });

    holdsLesson({
      configuration: numberCalculator("abs(en1 - en2)", 2, "en1", "en2"),
      id: "U2_L02_0",
      worked: [{ inputs: { en1: "0.93", en2: "3.16" }, response: "2.2", shown: "2.2" }],
    });

    holdsLesson({
      configuration: numberCalculator("V - N - B/2", 4, "V", "N", "B"),
      id: "U2_L09_0",
      worked: [{ inputs: { B: "2", N: "6", V: "6" }, response: "-1.000", shown: "−1.000" }],
    });

    holdsLesson({
      configuration: numberCalculator("sqrt(3 * 8.314 * T / M)", 4, "T", "M"),
      id: "U3_L11_0",
      worked: [{ inputs: { M: "0.02802", T: "298" }, response: "515.0", shown: "515.0" }],
    });

    holdsLesson({
      configuration: numberCalculator("moles / volume", 4, "moles", "volume"),
      id: "U3_L15_0",
      worked: [{ inputs: { moles: "0.3", volume: "0.1" }, response: "3.000", shown: "3.000" }],
    });

    holdsLesson({
      configuration: numberCalculator("6.626e-34 * 2.998e8 / energy", 4, "energy"),
      id: "U3_L20_0",
      worked: [{ inputs: { energy: "3.97e-19" }, response: "5.004e-7", shown: "5.004 × 10⁻⁷" }],
    });

    holdsLesson({
      configuration: numberCalculator("epsilon * l * c", 4, "epsilon", "l", "c"),
      id: "U3_L24_0",
      worked: [
        {
          inputs: { c: "0.000020", epsilon: "15000", l: "1.00" },
          response: "0.3000",
          shown: "0.3000",
        },
      ],
    });

    holdsLesson({
      configuration: numberCalculator(
        "(mass_reactant * mole_ratio) / molar_mass",
        4,
        "mass_reactant",
        "molar_mass",
        "mole_ratio",
      ),
      id: "U4_L05_0",
      worked: [
        {
          inputs: { mass_reactant: "10.0", molar_mass: "18.02", mole_ratio: "1" },
          response: "0.5549",
          shown: "0.5549",
        },
      ],
    });

    holdsLesson({
      configuration: numberCalculator(
        "atoms1 * oxidation1 + atoms2 * oxidation2",
        4,
        "atoms1",
        "oxidation1",
        "atoms2",
        "oxidation2",
      ),
      id: "U4_L12_0",
      worked: [
        {
          inputs: { atoms1: "2", atoms2: "7", oxidation1: "+6", oxidation2: "-2" },
          response: "-2.000",
          shown: "−2.000",
        },
      ],
    });

    holdsLesson({
      configuration: numberCalculator("n / V", 4, "n", "V"),
      id: "U4_L14_3",
      worked: [{ inputs: { V: "0.1", n: "0.7" }, response: "7.000", shown: "7.000" }],
    });

    holdsLesson({
      configuration: numberCalculator("mass * enthalpy", 4, "mass", "enthalpy"),
      id: "U6_L05_2",
      worked: [
        { inputs: { enthalpy: "334", mass: "25.0" }, response: "8.350e3", shown: "8.350 × 10³" },
      ],
    });

    holdsLesson({
      configuration: numberCalculator(
        "mass * c_solid * (t_melting - t_initial) + mass * delta_h_fusion + mass * c_liquid * (t_boiling - t_melting) + mass * delta_h_vaporization + mass * c_gas * (t_final - t_boiling)",
        4,
        "mass",
        "c_solid",
        "c_liquid",
        "c_gas",
        "delta_h_fusion",
        "delta_h_vaporization",
        "t_initial",
        "t_melting",
        "t_boiling",
        "t_final",
      ),
      id: "U6_L14_0",
      worked: [
        {
          inputs: {
            c_gas: "2.01",
            c_liquid: "4.18",
            c_solid: "2.09",
            delta_h_fusion: "334",
            delta_h_vaporization: "2260",
            mass: "10.0",
            t_boiling: "100",
            t_final: "110",
            t_initial: "-10",
            t_melting: "0",
          },
          response: "3.053e4",
          shown: "3.053 × 10⁴",
        },
      ],
    });
  });

  it("refuses U3_L20_0 with its unused frequency input, naming it", () => {
    const read = calculatorOf(
      numberCalculator("6.626e-34 * 2.998e8 / energy", 4, "energy", "frequency"),
    );

    assert.strictEqual(read.kind, "refused");
    assert.include(read.kind === "refused" ? read.reason : "", "frequency");
  });
});

describe("a configuration read at the boundary", () => {
  const refusal = (configuration: CalculatorConfiguration): string => {
    const read = calculatorOf(configuration);

    return read.kind === "refused" ? read.reason : "";
  };

  it("refuses a malformed, unknown, reserved, duplicate or misplaced name, call or literal", () => {
    assert.include(refusal(numberCalculator("a +", 4, "a")), "does not parse");
    assert.include(refusal(numberCalculator("a + b", 4, "a")), "b");
    assert.include(refusal(numberCalculator("abs + 1", 4, "abs")), "function's name");
    assert.include(
      refusal({ ...numberCalculator("a", 4, "a"), inputs: numbers(["a", "a"]) }),
      "two inputs",
    );
    assert.include(refusal(numberCalculator("2 * sqrt(a)", 4, "a")), "sqrt stands only");
    assert.include(refusal(numberCalculator("Math.abs(a)", 4, "a")), "does not parse");
    assert.include(refusal(numberCalculator("+sqrt(a)", 4, "a")), "sqrt stands only");
    assert.include(refusal(numberCalculator("(sqrt(a))", 4, "a")), "sqrt stands only");
    assert.include(refusal(numberCalculator("--a", 4, "a")), "follows a sign");
    assert.include(refusal(numberCalculator("1.+a", 4, "a")), "digits after a point");
    assert.include(refusal(numberCalculator("1.e2+a", 4, "a")), "digits after a point");
    assert.strictEqual(calculatorOf(numberCalculator("-(a)", 4, "a")).kind, "calculator");
    assert.strictEqual(
      calculatorOf(numberCalculator(`${"(".repeat(63)}a${")".repeat(63)}`, 4, "a")).kind,
      "calculator",
    );
    assert.strictEqual(calculatorOf(numberCalculator("a + 1e0000000", 4, "a")).kind, "calculator");
    assert.include(refusal(numberCalculator("sin(a)", 4, "a")), "sin");
    assert.include(refusal(numberCalculator("a * 1e401", 4, "a")), "exponent past 400");
    assert.include(refusal(numberCalculator("a", 0, "a")), "significant figures");
    assert.include(
      refusal({ ...numberCalculator("a", 4, "a"), sigFigs: undefined }),
      "significant figures",
    );
    assert.include(
      refusal(numberCalculator(`${"(".repeat(64)}a${")".repeat(64)}`, 4, "a")),
      "nests deeper",
    );
    assert.include(
      refusal(numberCalculator("1 + empiricalFormula(a, b, c, d)", 4, "a", "b", "c", "d")),
      "empiricalFormula",
    );
  });

  it("refuses an empirical formula grouped or signed, whole or in its arguments", () => {
    const pairs: readonly CalculatorInput[] = [
      { kind: "element", optional: false, variable: "a" },
      { kind: "number", optional: false, variable: "b" },
      { kind: "element", optional: false, variable: "c" },
      { kind: "number", optional: false, variable: "d" },
    ];
    const formula = (expression: string): CalculatorConfiguration => ({
      expression,
      inputs: pairs,
      output: "formula",
      sigFigs: undefined,
    });

    assert.strictEqual(calculatorOf(formula("empiricalFormula(a, b, c, d)")).kind, "calculator");
    assert.strictEqual(calculatorOf(formula("(empiricalFormula(a, b, c, d))")).kind, "refused");
    assert.strictEqual(calculatorOf(formula("+empiricalFormula(a, b, c, d)")).kind, "refused");
    assert.strictEqual(calculatorOf(formula("empiricalFormula((a), b, c, d)")).kind, "refused");
    assert.strictEqual(calculatorOf(formula("empiricalFormula(+a, b, c, d)")).kind, "refused");
  });

  it("refuses a calculator that marks no input", () => {
    assert.include(
      refusal({ expression: "1", inputs: [], output: "number", sigFigs: 1 }),
      "marks no input",
    );
  });

  it("takes as a response only what the calculator writes", () => {
    const molarity = calculatorOf(numberCalculator("moles / volume", 4, "moles", "volume"));
    const formula = calculatorOf({
      expression: "empiricalFormula(e1, p1, e2, p2)",
      inputs: [
        { kind: "element", optional: false, variable: "e1" },
        { kind: "number", optional: false, variable: "p1" },
        { kind: "element", optional: false, variable: "e2" },
        { kind: "number", optional: false, variable: "p2" },
      ],
      output: "formula",
      sigFigs: undefined,
    });

    if (molarity.kind !== "calculator" || formula.kind !== "calculator") {
      assert.fail("a calculator was refused");
    }

    assert.isTrue(isCalculatorResponse(molarity.calculator, "3.000"));
    assert.isTrue(isCalculatorResponse(molarity.calculator, "5.004e-7"));
    assert.isFalse(isCalculatorResponse(molarity.calculator, "3"));
    assert.isFalse(isCalculatorResponse(molarity.calculator, "—"));
    assert.isFalse(isCalculatorResponse(molarity.calculator, "1e2e3"));
    assert.isFalse(isCalculatorResponse(molarity.calculator, "CH2O"));
    assert.isTrue(isCalculatorResponse(formula.calculator, "FeO"));
    assert.isTrue(isCalculatorResponse(formula.calculator, "Fe2O3"));
    assert.isTrue(isCalculatorResponse(formula.calculator, "CH2O"));
    assert.isFalse(isCalculatorResponse(formula.calculator, "Fe"));
    assert.isFalse(isCalculatorResponse(formula.calculator, "C1O"));
    assert.isFalse(isCalculatorResponse(formula.calculator, "Xx2"));
    assert.isFalse(isCalculatorResponse(formula.calculator, "3.000"));
  });

  it("evaluates exactly: no binary residue, typed errors, bounded growth", () => {
    const sum = calculatorOf(numberCalculator("a + b", 10, "a", "b"));
    const quotient = calculatorOf(numberCalculator("a / b", 4, "a", "b"));
    const power = calculatorOf(
      numberCalculator(Array.from({ length: 32 }, () => "a").join("*"), 4, "a"),
    );

    if (
      sum.kind !== "calculator" ||
      quotient.kind !== "calculator" ||
      power.kind !== "calculator"
    ) {
      assert.fail("a calculator was refused");
    }

    assert.deepStrictEqual(calculate(sum.calculator, { a: "0.1", b: "0.2" }), {
      kind: "result",
      response: "0.3000000000",
      shown: "0.3000000000",
    });
    assert.deepStrictEqual(calculate(quotient.calculator, { a: "1", b: "0" }), {
      error: { kind: "division-by-zero" },
      kind: "error",
    });
    assert.deepStrictEqual(calculate(quotient.calculator, { a: "1,000", b: "2" }), {
      error: { kind: "not-a-number", variable: "a" },
      kind: "error",
    });
    assert.deepStrictEqual(calculate(quotient.calculator, { a: " 10. ", b: "1E+1" }), {
      kind: "result",
      response: "1.000",
      shown: "1.000",
    });
    assert.deepStrictEqual(
      calculate(power.calculator, { a: "1.2345678901234567890123456789e400" }),
      { error: { kind: "overflow" }, kind: "error" },
    );
  });
});
