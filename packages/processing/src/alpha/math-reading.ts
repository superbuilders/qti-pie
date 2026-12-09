/**
 * Typed math read as Alpha's math entries are graded, and compared as functions: the one reading
 * the `equivalent` operator's math arms make (reading `response-domain`). A text is read by G, the
 * reader `math-canonical` is (`#processing/alpha/operators/math-canonical.ts`: tex-normal, then its
 * grammar, so `x^23` is x²·3 and `\frac{t}{30}` is t/30 here as there), and its canonical print, a
 * prefix S-expression of a closed vocabulary this package writes, is read back into a tree
 * ({@link readMath}) that {@link valueAt} evaluates over binary64.
 *
 * Two expressions are the same function ({@link sameFunction}) where they name the same free
 * variables, by name and case, and at each of 25 fixed sample points both are defined and agree
 * within a relative 1e-9 or neither is defined, and at least five points define both: the sample
 * points and the tolerance of `com.alpha-1edtech.AlgebraicEquivalence`
 * (`#processing/alpha/operators/algebraic-equivalence.ts`), whose agreement this keeps, but a point
 * where one side is defined and the other is not is a difference here, never a point skipped, so
 * `\sqrt{x^2}` is not `x` and `\sqrt{x}^2` is not `x`.
 *
 * Every function is total: a text G does not read, a print outside the vocabulary and a value with
 * no real value are `undefined`.
 *
 * @module
 */
import { regex } from "arkregex";
import { mathCanonical } from "#processing/alpha/operators/math-canonical.ts";

/**
 * A read expression: a number, a name, or a head applied to its arguments, as the canonical print
 * writes them.
 */
export type MathTree =
  | { readonly args: readonly MathTree[]; readonly head: string; readonly kind: "apply" }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "number"; readonly value: number };

/**
 * A numeral as the canonical print writes one: ECMAScript's `String` of a binary64 value.
 */
const printedNumeral = regex("^-?(?:(?:[0-9]+(?:[.][0-9]+)?(?:e[-+][0-9]+)?)|Infinity|NaN)$", "u");

/**
 * The print's tokens: a bracket, or a run of anything but white space and brackets.
 */
const printTokens = regex("[()]|[^\\s()]+", "gu");

/**
 * The names that are constants, with their values: π alone, as G prints `\pi`. Every other name is
 * a variable (`e` among them, as AlgebraicEquivalence reads it).
 */
const constants: ReadonlyMap<string, number> = new Map([["π", Math.PI]]);

/**
 * Read a print's tokens from a place: one atom, or a bracketed head and its arguments.
 *
 * @param tokens - The tokens.
 * @param at - The place.
 * @returns The tree and the place after it, or none where the tokens are no tree there.
 */
const treeAt = (
  tokens: readonly string[],
  at: number,
): { readonly next: number; readonly tree: MathTree } | undefined => {
  const token = tokens[at];
  if (token === undefined || token === ")") {
    return undefined;
  }

  if (token !== "(") {
    return {
      next: at + 1,
      tree: printedNumeral.test(token)
        ? { kind: "number", value: Number(token) }
        : { kind: "name", name: token },
    };
  }

  const head = tokens[at + 1];
  if (head === undefined || head === "(" || head === ")") {
    return undefined;
  }

  const args: MathTree[] = [];
  let next = at + 2;
  while (tokens[next] !== ")") {
    const arg = treeAt(tokens, next);
    if (arg === undefined) {
      return undefined;
    }

    args.push(arg.tree);
    next = arg.next;
  }

  return { next: next + 1, tree: { args, head, kind: "apply" } };
};

/**
 * Read a canonical print back into its tree.
 *
 * @param print - The print.
 * @returns Its tree, or none where it is no one tree.
 */
const treeOfPrint = (print: string): MathTree | undefined => {
  const tokens = print.match(printTokens) ?? [];
  const read = treeAt(tokens, 0);

  return read !== undefined && read.next === tokens.length ? read.tree : undefined;
};

/**
 * The deepest bracket nesting a text G reads may hold: G's grammar is recursive descent, one call
 * chain a bracket level, so past some depth it exhausts the stack (a `RangeError`, no value), and
 * the equivalence it serves is total only below that depth. A text nested deeper is read as no
 * expression, so it is never an equivalent.
 *
 * @limitKind provisional
 * @owner `#processing/alpha/math-reading.ts`'s readMath, over math-canonical's reader
 * @unit nested brackets, `(`, `[` and `{` together
 * @scope each text one `equivalent` call reads, a response's or a key's
 * @guards the evaluator's stack against a typed answer nested past what G's recursive reader holds:
 *   `math-canonical` throws a RangeError at 887 nested parentheses and 1,413 nested braces under
 *   Node 26's default stack (lane C1-DOMAIN, 2026-12-09), which this bound keeps well under, since
 *   the operator itself runs inside the evaluator's own recursion
 * @measure replace the bound by an iterative reader: G read with an explicit stack has no depth to
 *   bound
 */
const deepestNesting = 256;

/**
 * The deepest bracket nesting of a text, closing brackets that close nothing read as none.
 *
 * @param text - The text.
 * @returns Its depth.
 */
const nestingOf = (text: string): number => {
  let depth = 0;
  let deepest = 0;
  for (const character of text) {
    if (character === "(" || character === "[" || character === "{") {
      depth += 1;
      deepest = Math.max(deepest, depth);
    } else if (character === ")" || character === "]" || character === "}") {
      depth = Math.max(0, depth - 1);
    }
  }

  return deepest;
};

/**
 * Read a typed text as G reads it.
 *
 * @param text - The text, as typed (TeX or plain).
 * @returns Its tree, or none where G does not read it or it is nested past {@link deepestNesting}.
 */
export const readMath = (text: string): MathTree | undefined => {
  if (nestingOf(text) > deepestNesting) {
    return undefined;
  }

  const print = mathCanonical(text, false);

  return print === undefined ? undefined : treeOfPrint(print);
};

/**
 * Collect a tree's free variables: its names that are no constants.
 *
 * @param tree - The tree.
 * @param names - The names found so far, added to.
 */
const collectNames = (tree: MathTree, names: Set<string>): void => {
  if (tree.kind === "name") {
    if (!constants.has(tree.name)) {
      names.add(tree.name);
    }

    return;
  }

  if (tree.kind === "apply") {
    for (const arg of tree.args) {
      collectNames(arg, names);
    }
  }
};

/**
 * The free variables of a tree, in code-point order.
 *
 * @param tree - The tree.
 * @returns Its variables.
 */
export const namesOf = (tree: MathTree): readonly string[] => {
  const names = new Set<string>();
  collectNames(tree, names);

  return [...names].toSorted();
};

/**
 * A number where it is finite, else none: no expression's value is an infinity or NaN.
 *
 * @param value - The number.
 * @returns It, or none.
 */
const finite = (value: number): number | undefined => (Number.isFinite(value) ? value : undefined);

/**
 * A real power: none where a negative base takes a power that is no integer.
 *
 * @param base - The base.
 * @param power - The power.
 * @returns The value, or none.
 */
const powerOf = (base: number, power: number): number | undefined =>
  base < 0 && !Number.isInteger(power) ? undefined : finite(base ** power);

/**
 * A real root of an index: an odd index of a negative radicand is negative, an even one none.
 *
 * @param index - The index, an integer at least 2.
 * @param radicand - The radicand.
 * @returns The value, or none.
 */
const rootOf = (index: number, radicand: number): number | undefined => {
  if (!Number.isInteger(index) || index < 2) {
    return undefined;
  }

  if (radicand >= 0) {
    return finite(radicand ** (1 / index));
  }

  return index % 2 === 1 ? finite(-((-radicand) ** (1 / index))) : undefined;
};

/**
 * The most factorial's argument may be, the largest n whose n! is a finite binary64.
 *
 * @formatConstant
 */
const largestFactorial = 170;

/**
 * A factorial of a whole number up to {@link largestFactorial}.
 *
 * @param n - The argument.
 * @returns The value, or none.
 */
const factorialOf = (n: number): number | undefined => {
  if (!Number.isInteger(n) || n < 0 || n > largestFactorial) {
    return undefined;
  }

  let product = 1;
  for (let k = 2; k <= n; k += 1) {
    product *= k;
  }

  return product;
};

/**
 * A quotient: none of a zero divisor.
 *
 * @param dividend - The dividend.
 * @param divisor - The divisor.
 * @returns The value, or none.
 */
const quotientOf = (dividend: number, divisor: number): number | undefined =>
  divisor === 0 ? undefined : finite(dividend / divisor);

/**
 * A mixed number's value: its whole number's sign over the whole (`-3 1/2` is −3.5, and `-0 1/2`
 * −0.5).
 *
 * @param whole - The whole number.
 * @param numerator - The fraction's numerator.
 * @param denominator - The fraction's denominator.
 * @returns The value, or none.
 */
const mixedOf = (whole: number, numerator: number, denominator: number): number | undefined => {
  const part = quotientOf(numerator, denominator);
  if (part === undefined) {
    return undefined;
  }

  const negative = whole < 0 || Object.is(whole, -0);

  return negative ? -(Math.abs(whole) + part) : whole + part;
};

/**
 * A head's value over its arguments' values, each defined: none where its arity is not the head's
 * or it has no real, finite value.
 */
type Head = (values: readonly number[]) => number | undefined;

/**
 * A function of one argument: its value, none where it has no real, finite one.
 *
 * @param value - The function of the argument.
 * @returns The head, of one argument.
 */
const unary =
  (value: (x: number) => number | undefined): Head =>
  (values) => {
    const [x] = values;

    return values.length === 1 && x !== undefined ? value(x) : undefined;
  };

/**
 * A head of two arguments.
 *
 * @param value - Its value of the two.
 * @returns The head.
 */
const binary =
  (value: (a: number, b: number) => number | undefined): Head =>
  (values) => {
    const [a, b] = values;

    return values.length === 2 && a !== undefined && b !== undefined ? value(a, b) : undefined;
  };

/**
 * Every head of an expression, by the name G prints it: arithmetic, roots, absolute value,
 * percentage, factorial, a mixed number, and the functions G reads, `log` the common logarithm and
 * `ln` the natural one, each real for a positive argument alone, and the inverse sine and cosine
 * real on [-1, 1] alone. A relation, a clause, a list or a tuple is no expression.
 */
const heads: ReadonlyMap<string, Head> = new Map<string, Head>([
  ["+", (values) => finite(values.reduce((sum, value) => sum + value, 0))],
  ["*", (values) => finite(values.reduce((product, value) => product * value, 1))],
  ["-", unary((x) => -x)],
  ["^", binary(powerOf)],
  ["÷", binary(quotientOf)],
  ["/", binary(quotientOf)],
  ["q", binary(quotientOf)],
  [
    "mixed",
    (values) => {
      const [whole, numerator, denominator] = values;

      return values.length === 3 &&
        whole !== undefined &&
        numerator !== undefined &&
        denominator !== undefined
        ? mixedOf(whole, numerator, denominator)
        : undefined;
    },
  ],
  [
    "√",
    (values) => {
      const [first, second] = values;
      if (values.length === 1 && first !== undefined) {
        return first >= 0 ? Math.sqrt(first) : undefined;
      }

      return values.length === 2 && first !== undefined && second !== undefined
        ? rootOf(first, second)
        : undefined;
    },
  ],
  ["|", unary(Math.abs)],
  ["%", unary((x) => x / 100)],
  ["!", unary(factorialOf)],
  ["sin", unary(Math.sin)],
  ["cos", unary(Math.cos)],
  ["tan", unary((x) => finite(Math.tan(x)))],
  ["sec", unary((x) => quotientOf(1, Math.cos(x)))],
  ["csc", unary((x) => quotientOf(1, Math.sin(x)))],
  ["cot", unary((x) => quotientOf(Math.cos(x), Math.sin(x)))],
  ["arcsin", unary((x) => (x >= -1 && x <= 1 ? Math.asin(x) : undefined))],
  ["arccos", unary((x) => (x >= -1 && x <= 1 ? Math.acos(x) : undefined))],
  ["arctan", unary(Math.atan)],
  ["log", unary((x) => (x > 0 ? Math.log10(x) : undefined))],
  ["ln", unary((x) => (x > 0 ? Math.log(x) : undefined))],
  ["exp", unary((x) => finite(Math.exp(x)))],
]);

/**
 * Whether a tree is an expression: every head in it one of {@link heads}.
 *
 * @param tree - The tree.
 * @returns Whether it is.
 */
export const isExpression = (tree: MathTree): boolean =>
  tree.kind !== "apply" || (heads.has(tree.head) && tree.args.every(isExpression));

/**
 * An expression's value with each free variable's value in a scope.
 *
 * @param tree - The expression.
 * @param scope - Each variable's value.
 * @returns Its value, or none where it has no real, finite value there or is no expression.
 */
export const valueAt = (tree: MathTree, scope: ReadonlyMap<string, number>): number | undefined => {
  switch (tree.kind) {
    case "number": {
      return finite(tree.value);
    }
    case "name": {
      return constants.get(tree.name) ?? scope.get(tree.name);
    }
    case "apply": {
      const head = heads.get(tree.head);
      if (head === undefined) {
        return undefined;
      }

      const values: number[] = [];
      for (const arg of tree.args) {
        const value = valueAt(arg, scope);
        if (value === undefined) {
          return undefined;
        }

        values.push(value);
      }

      return head(values);
    }
  }
};

/**
 * The value of a typed text that names no variable.
 *
 * @param text - The text, as typed.
 * @returns Its value, or none where G does not read it as an expression, it names a variable, or
 *   it has no real, finite value.
 */
export const constantOf = (text: string): number | undefined => {
  const tree = readMath(text);

  return tree === undefined || !isExpression(tree) || namesOf(tree).length > 0
    ? undefined
    : valueAt(tree, new Map());
};

/**
 * The sample values: positive, negative, integer and fractional, irregularly spaced
 * (AlgebraicEquivalence's, TimeBack's service's `BASE_SAMPLES`).
 */
const baseSamples = [
  0.25, 0.5, 0.75, -0.25, -0.5, -0.75, 0.1, -0.9, 2, -3, 5, -1.5, -4, 6, -2.5, 3.5, -7, 1.25, -8,
  11, -13, 9.5, -6.5, 17, -2.25,
] as const;

/**
 * The relative tolerance of a sample's agreement.
 */
const agreement = 1e-9;

/**
 * The fewest sample points that must define both expressions.
 */
const fewestDefined = 5;

/**
 * Whether two values agree within the relative tolerance.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether they do.
 */
const agree = (a: number, b: number): boolean =>
  Math.abs(a - b) <= agreement * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * The scope of one sample point: each variable, by its place, its own value
 * (AlgebraicEquivalence's scheme).
 *
 * @param names - The variables.
 * @param sample - The point's place.
 * @returns The scope.
 */
const sampleScope = (names: readonly string[], sample: number): ReadonlyMap<string, number> =>
  new Map(
    names.map((name, index) => [
      name,
      (baseSamples[(sample + index * 5) % baseSamples.length] ?? 0) +
        index * 0.123 +
        sample * 0.0007,
    ]),
  );

/**
 * Whether two expressions are the same function: the same free variables, and at every sample
 * point both defined and agreeing or neither defined, at least five points defining both.
 *
 * @param a - One expression.
 * @param b - The other.
 * @returns Whether they are.
 */
export const sameFunction = (a: MathTree, b: MathTree): boolean => {
  if (!isExpression(a) || !isExpression(b)) {
    return false;
  }

  const names = namesOf(a);
  const others = namesOf(b);
  if (names.length !== others.length || names.some((name, at) => others[at] !== name)) {
    return false;
  }

  let defined = 0;
  for (const [sample] of baseSamples.entries()) {
    const scope = sampleScope(names, sample);
    const valueA = valueAt(a, scope);
    const valueB = valueAt(b, scope);
    if ((valueA === undefined) !== (valueB === undefined)) {
      return false;
    }

    if (valueA !== undefined && valueB !== undefined) {
      if (!agree(valueA, valueB)) {
        return false;
      }

      defined += 1;
    }
  }

  return defined >= fewestDefined;
};
