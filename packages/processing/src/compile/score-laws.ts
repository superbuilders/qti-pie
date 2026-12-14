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
 * processing a repair of its shape wrote, and whose own key earns less than full credit or which
 * declares no key, refuses `undeclared-scoring` ({@link keyGradedUnderRepair}), where the caller
 * holding the record compiles it.
 *
 * @module
 */
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked } from "#processing/operators/operator.ts";
import type { Expression, VariableRef } from "#processing/ir.ts";
import { declaredAs } from "#processing/program.ts";
import type { CompiledItem, ResponseRule } from "#processing/program.ts";
import { endOf, exceeds, leastOf, plus } from "#processing/least-real.ts";
import type { Rational } from "#processing/least-real.ts";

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
    ? leastOf(Math.max(value.value, 0))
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
      ? leastOf(Math.max(initial.value, 0))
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
 * its own key cannot earn full credit (QTI-service's ruling for LOAD, amended twice): upstream's
 * reader could not read such a processing and refused the item, so a key it now grades short, or
 * no key at all, is no grade upstream gave, and a child's correct key graded 0 would be worse than
 * none. Whether a shape repair wrote the processing is a fact of the version's record (its
 * `VersionRepair`s), not of the tree, so the caller that holds the record says it. The key falls
 * short where the compile warns `key-short`, the one warning it gives, and is missing where no
 * response declares a correct response or a mapping entry above 0, which the compile does not
 * judge. A key that earns full credit, and an item whose processing no shape repair wrote, compile
 * as they do.
 *
 * @param item - The compiled item, its warnings judged.
 * @param shapeRepaired - Whether a repair of the processing's shape wrote the version's processing.
 * @returns The item, or the refusal.
 */
export const keyGradedUnderRepair = (
  item: CompiledItem,
  shapeRepaired: boolean,
): Checked<CompiledItem> => {
  if (!shapeRepaired) {
    return checked(item);
  }

  const [short] = item.warnings;
  if (short !== undefined) {
    return refused(
      "undeclared-scoring",
      0,
      `declare how the item scores: its response processing was read only through a repair of its shape, and its own key earns ${String(short.earned)} of its maximum ${String(short.maximum)} (law key-short-under-repair)`,
    );
  }

  const keyed = declaredAs(item.declarations, "response").some(
    (declaration) =>
      declaration.correct.kind !== "null" ||
      (declaration.mapping?.entries ?? []).some((entry) => entry.value > 0),
  );

  return keyed
    ? checked(item)
    : refused(
        "undeclared-scoring",
        0,
        "declare how the item scores: its response processing was read only through a repair of its shape, and it declares no key, no correct response and no mapping entry above 0 (law key-short-under-repair)",
      );
};
