/**
 * Two laws of an item's scoring. The first, `score-above-maximum`, its compiled response processing
 * decides: no run of the processing sets SCORE above the item's maximum (SCORE's `normal-maximum`,
 * §5.108), which a grade refuses past. An item that breaks it refuses at compile
 * `undeclared-scoring` (QTI-service's ruling for LOAD: an item whose key cannot be graded refuses
 * at compile).
 *
 * The bound is decided exactly, in rational arithmetic: each literal names the double it reads as,
 * and may mean any real that rounds to that double, so the law refuses only where even the least
 * such reals sum past the most the maximum may mean. Nine ninths written 0.1111111111111111, which
 * float addition takes to 1.0000000000000002, five fifths written 0.2 and thirteen thirteenths
 * written 0.07692307692307693 each stay within 1; three ones do not.
 *
 * The second, `key-short-under-repair`, its version's record decides with it: an item whose
 * processing a repair of its shape wrote, and whose own key earns less than full credit, refuses
 * `undeclared-scoring` ({@link keyGradedUnderRepair}), where the caller holding the record
 * compiles it.
 *
 * @module
 */
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked } from "#processing/operators/operator.ts";
import type { Expression, VariableRef } from "#processing/ir.ts";
import type { CompiledItem, ResponseRule } from "#processing/program.ts";

/**
 * A non-negative rational, `n / d` with `d > 0`.
 */
interface Rational {
  readonly d: bigint;
  readonly n: bigint;
}

/**
 * The rational a finite double is, exactly: a double is an integer times a power of two, so
 * doubling it until it is an integer is exact.
 *
 * @param value - The double.
 * @returns Its rational.
 */
const exactOf = (value: number): Rational => {
  let scaled = value;
  let d = 1n;
  while (!Number.isInteger(scaled)) {
    scaled *= 2;
    d *= 2n;
  }

  return { d, n: BigInt(scaled) };
};

/**
 * The double next to a finite non-negative double, below or above it.
 *
 * @param value - The double.
 * @param step - -1 for the one below, 1 for the one above.
 * @returns The neighbour.
 */
const neighbour = (value: number, step: -1n | 1n): number => {
  const floats = new Float64Array([value]);
  const bits = new BigUint64Array(floats.buffer);
  bits[0] = (bits[0] ?? 0n) + step;

  return floats[0] ?? value;
};

/**
 * The half-way point between a double and its neighbour, exactly: the end of the reals a literal
 * read as that double may mean.
 *
 * @param value - The double, finite and non-negative.
 * @param step - -1 for the lower end, 1 for the upper.
 * @returns The end.
 */
const endOf = (value: number, step: -1n | 1n): Rational => {
  if (value === 0 && step === -1n) {
    return { d: 1n, n: 0n };
  }

  const here = exactOf(value);
  const there = exactOf(neighbour(value, step));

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
const rationalOf = (value: number): Rational => endOf(value, -1n);

/**
 * The sum of two rationals.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Their sum.
 */
const plus = (a: Rational, b: Rational): Rational => ({ d: a.d * b.d, n: a.n * b.d + b.n * a.d });

/**
 * Whether one rational exceeds another.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether `a > b`.
 */
const exceeds = (a: Rational, b: Rational): boolean => a.n * b.d > b.n * a.d;

/**
 * The greater of two bounds, `undefined` for one the law cannot bound.
 *
 * @param a - One.
 * @param b - The other.
 * @returns The greater.
 */
const greater = (a: Rational | undefined, b: Rational | undefined): Rational | undefined =>
  a === undefined || b === undefined ? undefined : exceeds(a, b) ? a : b;

/**
 * Whether a reference names an own variable by identifier.
 *
 * @param variable - The reference.
 * @param identifier - The identifier.
 * @returns Whether it does.
 */
const names = (variable: VariableRef, identifier: string): boolean =>
  variable.scope === "own" && variable.identifier === identifier;

/**
 * The most an expression's value can be, given the most SCORE holds before it, where it is a
 * number literal, SCORE itself, a sum of such, or NULL; `undefined` for anything else.
 *
 * @param expression - The expression.
 * @param score - The most SCORE holds.
 * @returns The bound.
 */
const mostOf = (expression: Expression, score: Rational): Rational | undefined => {
  if (expression.kind === "null") {
    return { d: 1n, n: 0n };
  }

  if (expression.kind === "variable") {
    return names(expression.variable, "SCORE") ? score : undefined;
  }

  if (expression.kind === "sum") {
    let total: Rational | undefined = { d: 1n, n: 0n };
    const operands: readonly Expression[] = expression.operands;
    for (const operand of operands) {
      const most = mostOf(operand, score);
      total = total === undefined || most === undefined ? undefined : plus(total, most);
    }

    return total;
  }

  if (expression.kind !== "base-value") {
    return undefined;
  }

  const { value } = expression;
  if (value.kind === "null") {
    return { d: 1n, n: 0n };
  }

  if (value.base === "integer") {
    return { d: 1n, n: value.value < 0n ? 0n : value.value };
  }

  return value.base === "float" && Number.isFinite(value.value)
    ? rationalOf(Math.max(value.value, 0))
    : undefined;
};

/**
 * A test's truth where it is a boolean literal, which every run takes alike; `undefined` for any
 * other test, which a run may take either way.
 *
 * @param test - The test.
 * @returns Its truth, or `undefined`.
 */
const literalTruth = (test: Expression): boolean | undefined =>
  test.kind === "base-value" && test.value.kind === "single" && test.value.base === "boolean"
    ? test.value.value
    : undefined;

/**
 * The most SCORE holds after some rules run from a bound, every branch taken or not, but a branch
 * whose test is the literal `true` always taken (none after it) and one whose test is `false`
 * never: where the run exits, its bound joins the item's highest, and the rules after it see none.
 *
 * @param rules - The rules.
 * @param score - The most SCORE holds before them, or `undefined` once unbounded.
 * @param exits - The highest SCORE at an exit so far.
 * @returns The most after them, `exited` where every path exits, and the highest at an exit.
 */
const boundAfter = (
  rules: readonly ResponseRule[],
  score: Rational | undefined,
  exits: { most: Rational | undefined; reached: boolean },
): { readonly exited: boolean; readonly score: Rational | undefined } => {
  let current = score;
  for (const rule of rules) {
    switch (rule.kind) {
      case "set-outcome": {
        if (names(rule.target, "SCORE")) {
          current = current === undefined ? undefined : mostOf(rule.expression, current);
        }

        break;
      }
      case "lookup-outcome": {
        if (names(rule.target, "SCORE")) {
          current = undefined;
        }

        break;
      }
      case "exit-response": {
        exits.most = exits.reached ? greater(exits.most, current) : current;
        exits.reached = true;

        return { exited: true, score: current };
      }
      case "condition": {
        const taken: (readonly ResponseRule[])[] = [];
        let settled = false;
        for (const branch of rule.branches) {
          const holds = literalTruth(branch.when);
          if (holds !== false) {
            taken.push(branch.rules);
          }
          if (holds === true) {
            settled = true;
            break;
          }
        }
        const ways = (settled ? taken : [...taken, rule.otherwise]).map((way) =>
          boundAfter(way, current, exits),
        );
        const open = ways.filter((way) => !way.exited);
        if (open.length === 0) {
          return { exited: true, score: current };
        }

        let joined = open[0]?.score;
        for (const way of open) {
          joined = greater(joined, way.score);
        }
        current = joined;
        break;
      }
    }
  }

  return { exited: false, score: current };
};

/**
 * The item, or the refusal of a processing some run of which sets SCORE above the item's maximum.
 *
 * @param item - The compiled item.
 * @returns The item, or the refusal.
 */
export const scoreWithinMaximum = (item: CompiledItem): Checked<CompiledItem> => {
  const { maximum } = item;
  const declared = item.declarations.get("SCORE");
  if (maximum === undefined || !Number.isFinite(maximum) || declared?.role !== "outcome") {
    return checked(item);
  }

  const initial = declared.default;
  const start =
    initial.kind === "single" && initial.base === "float"
      ? rationalOf(Math.max(initial.value, 0))
      : initial.kind === "single" && initial.base === "integer"
        ? { d: 1n, n: initial.value < 0n ? 0n : initial.value }
        : { d: 1n, n: 0n };
  const exits: { most: Rational | undefined; reached: boolean } = {
    most: undefined,
    reached: false,
  };
  const end = boundAfter(item.responseProcessing, start, exits);
  const most = end.exited ? exits.most : exits.reached ? greater(exits.most, end.score) : end.score;
  const bound = endOf(maximum, 1n);
  if (most === undefined || !exceeds(most, bound)) {
    return checked(item);
  }

  return refused(
    "undeclared-scoring",
    0,
    `declare a maximum SCORE can reach: a run of the response processing sets SCORE to ${String(Number(most.n) / Number(most.d))}, above the item's maximum ${String(maximum)} (QTI 3.0.1 §5.108; law score-above-maximum)`,
  );
};

/**
 * The item, or its refusal where its processing was read only through a repair of its shape and
 * its own key earns less than full credit (QTI-service's ruling for LOAD, amended): upstream's
 * reader could not read such a processing and refused the item, so a key it now grades short is
 * no grade upstream gave, and a child's correct key graded 0 would be worse than none. Whether a
 * shape repair wrote the processing is a fact of the version's record (its `VersionRepair`s), not
 * of the tree, so the caller that holds the record says it; the key's shortfall is the compile's
 * own `key-short` warning, the one warning it gives. A key that earns full credit, and an item
 * whose processing no shape repair wrote, compile as they do.
 *
 * @param item - The compiled item, its warnings judged.
 * @param shapeRepaired - Whether a repair of the processing's shape wrote the version's processing.
 * @returns The item, or the refusal.
 */
export const keyGradedUnderRepair = (
  item: CompiledItem,
  shapeRepaired: boolean,
): Checked<CompiledItem> => {
  const [short] = item.warnings;

  return shapeRepaired && short !== undefined
    ? refused(
        "undeclared-scoring",
        0,
        `declare how the item scores: its response processing was read only through a repair of its shape, and its own key earns ${String(short.earned)} of its maximum ${String(short.maximum)} (law key-short-under-repair)`,
      )
    : checked(item);
};
