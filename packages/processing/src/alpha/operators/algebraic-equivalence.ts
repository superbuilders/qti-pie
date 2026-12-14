/**
 * `com.alpha-1edtech.AlgebraicEquivalence`: whether two math expressions are equal as functions,
 * the in-process operator of TimeBack's QTI service (beyond-qti-2, `algebraic-equivalence.ts`),
 * ported to give its verdicts: `3(m+7)`, `3*(m+7)` and `3m+21` are equal, as are `(x+1)^2` and
 * `x^2+2x+1`. Each side is read as that service reads compared text (white space collapsed and
 * trimmed, zero-width characters dropped, curly quotes straightened, dashes and the minus sign as
 * `-`, `×` and `·` as `*`, `÷` as `/`), then parsed by `#processing/alpha/math-expression.ts`
 * (implicit multiplication; `x` a variable, never a times sign). Free variables are sampled at
 * fixed, distinct points, each variable its own values (no two variables the same values); the two
 * are equal where every sample at which both have a finite real value agrees within 1e-9 relative,
 * and at least five do, the values scaled tenfold, up to a thousandfold, while fewer have. Within
 * 1e-9 of each other below 1 in magnitude is agreement (`0` and `1e-10` agree): binary64
 * evaluation leaves an error of that size where exact values are equal. A side
 * that does not parse, is empty, longer than 256 UTF-16 units or more than 200 nodes, or a pair
 * with more than six variables, is no equivalence.
 *
 * The operator takes two expression operands of any type, each reduced to one text as the service
 * reduces it (a text single as written, a number or duration as ECMAScript's `String` writes it, a
 * pair or point as its two parts with a space between, a container of exactly one member as that
 * member); any other value is no equivalence. QTI's NULL law holds: a
 * NULL operand gives NULL, where the service answered false (the two differ under `qti-not` alone).
 *
 * It is keyed by its `class`, as the service's items write it (`#processing/registry.ts`).
 *
 * @module
 */
import { comparedText, signsWritten } from "#processing/alpha/compared-text.ts";
import { constants, evaluate, parseExpression } from "#processing/alpha/math-expression.ts";
import type { Expression } from "#processing/alpha/math-expression.ts";
import { inlineEntry } from "#processing/operator.ts";
import { single, singlesOf } from "#processing/value.ts";
import type { Present, Single } from "#processing/value.ts";

/**
 * The operator's class.
 */
export const algebraicEquivalenceClass = "com.alpha-1edtech.AlgebraicEquivalence";

/**
 * The longest side, in UTF-16 units.
 */
const maxInputLength = 256;

/**
 * The most free variables of a pair.
 */
const maxVariables = 6;

/**
 * The most nodes of a side.
 */
const maxNodes = 200;

/**
 * The relative tolerance of a sample's agreement.
 */
const tolerance = 1e-9;

/**
 * The fewest samples that must agree.
 */
const minValidSamples = 5;

/**
 * The sample values: positive, negative, integer and fractional, in and out of the restricted
 * functions' domains, irregularly spaced (the service's `BASE_SAMPLES`).
 */
const baseSamples = [
  0.25, 0.5, 0.75, -0.25, -0.5, -0.75, 0.1, -0.9, 2, -3, 5, -1.5, -4, 6, -2.5, 3.5, -7, 1.25, -8,
  11, -13, 9.5, -6.5, 17, -2.25,
] as const;

/**
 * A variable's offset into the sample values: the service's `5 · index`, and one more for each
 * full turn of the values, so no two of a pair's variables (at most {@link maxVariables}) read the
 * same values: under the service's own offsets the sixth variable read the first's, shifted by
 * 0.615, so `a+b+c+d+e+f` equalled `2*a+b+c+d+e+0.615`.
 *
 * @param index - The variable's place among the pair's variables, from 0.
 * @returns Its offset.
 */
const offsetOf = (index: number): number =>
  5 * index + Math.floor((5 * index) / baseSamples.length);

/**
 * The scales of the sample values, in order: the service's values first, then each ten times the
 * last, read only while fewer than {@link minValidSamples} samples have both sides finite, so a
 * pair defined only far from 0 (`sqrt(x - 20)`, whose every service sample is below 20) is sampled
 * where it is defined, and every pair the service's values decided is decided as it decided it.
 */
const sampleScales = [1, 10, 100, 1000] as const;

/**
 * One side, parsed: `undefined` where it is empty, too long or no expression.
 *
 * @param input - The side's text.
 * @returns Its expression.
 */
const parseSide = (input: string): Expression | undefined => {
  const trimmed = input.trim();

  return trimmed.length === 0 || trimmed.length > maxInputLength
    ? undefined
    : parseExpression(signsWritten(comparedText(trimmed)), maxNodes);
};

/**
 * The free variables of an expression, in the order they first appear: its names that are no
 * constants (a call's name is no name node).
 *
 * @param expression - The expression.
 * @param names - The names found so far, added to.
 */
const collectNames = (expression: Expression, names: Set<string>): void => {
  switch (expression.kind) {
    case "name": {
      names.add(expression.name);
      break;
    }
    case "call":
    case "operator": {
      for (const arg of expression.args) {
        collectNames(arg, names);
      }

      break;
    }
    case "parentheses": {
      collectNames(expression.content, names);
      break;
    }
    case "number": {
      break;
    }
  }
};

/**
 * The free variables of an expression, in order of first appearance.
 *
 * @param expression - The expression.
 * @returns Its variables.
 */
const variablesOf = (expression: Expression): readonly string[] => {
  const names = new Set<string>();
  collectNames(expression, names);

  return [...names].filter((name) => !constants.has(name));
};

/**
 * Whether two numbers agree within the relative tolerance.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they do.
 */
const numbersClose = (a: number, b: number): boolean =>
  Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * Whether two math expressions, as texts, are algebraically equivalent: the service's
 * `isAlgebraicallyEquivalent`, total.
 *
 * @param a - One expression's text.
 * @param b - The other's.
 * @returns Whether they are.
 */
export const algebraicallyEquivalent = (a: string, b: string): boolean => {
  const left = parseSide(a);
  const right = parseSide(b);
  if (left === undefined || right === undefined) {
    return false;
  }

  const variables = [...new Set([...variablesOf(left), ...variablesOf(right)])];
  if (variables.length > maxVariables) {
    return false;
  }

  let valid = 0;
  for (const scale of sampleScales) {
    for (const [sample] of baseSamples.entries()) {
      const scope = new Map<string, number>();
      for (const [index, name] of variables.entries()) {
        const base = baseSamples[(sample + offsetOf(index)) % baseSamples.length] ?? 0;
        scope.set(name, base * scale + index * 0.123 + sample * 0.0007);
      }

      const valueA = evaluate(left, scope);
      const valueB = valueA === undefined ? undefined : evaluate(right, scope);
      if (
        valueA !== undefined &&
        valueB !== undefined &&
        Number.isFinite(valueA) &&
        Number.isFinite(valueB)
      ) {
        if (!numbersClose(valueA, valueB)) {
          return false;
        }

        valid += 1;
      }
    }

    if (valid >= minValidSamples) {
      return true;
    }
  }

  return false;
};

/**
 * A single's text as the service reduces an operand: a text as written; a number, and a duration
 * (the service held it as its seconds), as ECMAScript's `String` writes it; a pair, a directed pair
 * and a point as the service held them, their two parts with a space between (so the expression
 * reads them as a product); none for a boolean or a file, which the service gave no text.
 *
 * @param value - The single.
 * @returns Its text.
 */
const singleText = (value: Single): string | undefined => {
  switch (value.base) {
    case "identifier":
    case "string":
    case "uri": {
      return value.value;
    }
    case "duration":
    case "float":
    case "integer": {
      return String(value.value);
    }
    case "pair": {
      return `${value.value.first} ${value.value.second}`;
    }
    case "directedPair": {
      return `${value.value.source} ${value.value.target}`;
    }
    case "point": {
      return `${value.value.x} ${value.value.y}`;
    }
    case "boolean":
    case "file": {
      return undefined;
    }
  }
};

/**
 * An operand's one text: a single's, or the one member's of a container of exactly one.
 *
 * @param value - The operand's value.
 * @returns Its text, or `undefined` where it has none.
 */
const operandText = (value: Present): string | undefined => {
  if (value.kind === "single") {
    return singleText(value);
  }

  if (value.kind === "record") {
    return undefined;
  }

  const members = singlesOf(value);
  const [only] = members;

  return members.length === 1 && only !== undefined ? singleText(only) : undefined;
};

/**
 * The operator's registry entry, keyed by its class.
 */
export const algebraicEquivalenceOperator = inlineEntry(
  {
    apply: ([first, second]) => {
      const a = operandText(first);
      const b = operandText(second);

      return single("boolean", a !== undefined && b !== undefined && algebraicallyEquivalent(a, b));
    },
    operands: [
      { form: "expression", name: "first", type: { cardinality: "any" } },
      { form: "expression", name: "second", type: { cardinality: "any" } },
    ],
    result: { base: "boolean", cardinality: "single" },
  },
  { class: algebraicEquivalenceClass, kind: "class" },
);
