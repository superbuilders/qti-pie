/**
 * Math expressions as `com.alpha-1edtech.AlgebraicEquivalence` reads them: real numbers, names,
 * `+`, `-`, `*`, `/`, `^`, percent, parentheses and calls to the functions in {@link functions},
 * with implicit multiplication (`3(m+7)`, `2x`). Anything else does not parse.
 *
 * This is TimeBack's QTI service's reader (beyond-qti-2, `math-expression.ts`), ported rule for
 * rule so the operator gives the verdicts that service gives; the differential test against it is
 * the oracle. Its tokenizer and grammar are mathjs's (`src/expression/parse.js` and the number
 * functions it calls, at v15.2.0, commit fee4561840043a7473962367bbae6f15bbb3cebb):
 *
 *     math.js, https://github.com/josdejong/mathjs
 *     Copyright (C) 2013-2026 Jos de Jong <wjosdejong@gmail.com>
 *     Licensed under the Apache License, Version 2.0 (https://www.apache.org/licenses/LICENSE-2.0)
 *
 * An expression parses to the tree mathjs builds and evaluates as mathjs evaluates it, mathjs's
 * precedence for implicit multiplication ("rule 2": `1/2x` is `(1/2)x`) and for `%` (`50%` is
 * 50/100, `x + 10%` is `x + x*10/100`) among it, with the service's changes: anything outside the
 * expressions above does not parse (other characters, `#`, newlines; the words `not`, `true`,
 * `false`, `null`, `undefined`; `in` as a unit conversion; a call with the wrong number of
 * arguments); no binary, octal or hex literals (`0x5` is 0 times the name `x5`); `%` is percent
 * only when no value follows it; a value mathjs computes as complex (the square root of -4) has no
 * real value; `end` and the names of JavaScript's object properties are variables like any other.
 *
 * `math-expression.LICENSE.md` beside this file holds mathjs's notice and licence. Its grammar is
 * mutually recursive, mathjs's levels from `parseConversion` down to `parseValue` and back through
 * a parenthesis or a call's arguments, so oxlint.config.ts lists it among the readers whose
 * functions call one declared after them.
 *
 * The package is effect-free, so where the service throws, this reader answers `undefined`: a text
 * that does not parse, and an evaluation with no real value.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * A parsed expression. `size` is the number of nodes in mathjs's tree for it, a call's name counted
 * as a node and a subtree used twice (`x + 10%` uses `x` twice) twice.
 */
export type Expression = { readonly size: number } & (
  | {
      readonly args: readonly Expression[];
      readonly fn: (args: readonly number[]) => number | undefined;
      readonly kind: "call";
      readonly name: string;
    }
  | { readonly content: Expression; readonly kind: "parentheses" }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "number"; readonly value: number }
  | {
      readonly args: readonly Expression[];
      readonly kind: "operator";
      readonly operator: Operator;
      readonly percentage: boolean;
    }
);

/**
 * An arithmetic operator.
 */
type Operator = "add" | "divide" | "multiply" | "pow" | "subtract" | "unaryMinus" | "unaryPlus";

/**
 * The names that are constants, with mathjs's values; every other name is a variable (`NaN` and
 * `Infinity` are numbers, not names). `e` and `i` are variables, not Euler's number and the
 * imaginary unit; Euler's number is `exp(1)`.
 */
export const constants: ReadonlyMap<string, number> = new Map([
  ["pi", Math.PI],
  ["PI", Math.PI],
  ["tau", 2 * Math.PI],
  ["phi", 1.618033988749895],
  ["LN2", Math.LN2],
  ["LN10", Math.LN10],
  ["LOG2E", Math.LOG2E],
  ["LOG10E", Math.LOG10E],
  ["SQRT2", Math.SQRT2],
  ["SQRT1_2", Math.SQRT1_2],
]);

/**
 * Mathjs's `pow` for two numbers: `undefined` where it is complex.
 *
 * @param x - The base.
 * @param y - The exponent.
 * @returns The power.
 */
const pow = (x: number, y: number): number | undefined => {
  if (
    (x * x < 1 && y === Number.POSITIVE_INFINITY) ||
    (x * x > 1 && y === Number.NEGATIVE_INFINITY)
  ) {
    return 0;
  }

  return Number.isInteger(y) || x >= 0 ? x ** y : undefined;
};

/**
 * Mathjs's `nthRootNumber`: `undefined` where it has no real value.
 *
 * @param a - The radicand.
 * @param rootArgument - The root (2 where the call writes none).
 * @returns The root.
 */
const nthRoot = (a: number, rootArgument: number): number | undefined => {
  const inverse = rootArgument < 0;
  const root = inverse ? -rootArgument : rootArgument;
  if (root === 0 || (a < 0 && root % 2 !== 1)) {
    return undefined;
  }

  if (a === 0) {
    return inverse ? Number.POSITIVE_INFINITY : 0;
  }

  if (!Number.isFinite(a)) {
    return inverse ? 0 : a;
  }

  const x = Math.abs(a) ** (1 / root);
  const signed = a < 0 ? -x : x;

  return inverse ? 1 / signed : signed;
};

/**
 * Mathjs's `log` of one number: a negative or NaN argument has a complex logarithm.
 *
 * @param x - The argument.
 * @returns Its natural logarithm.
 */
const log = (x: number): number | undefined => (x >= 0 ? Math.log(x) : undefined);

/**
 * A call's first argument; its arity is checked when it is parsed.
 *
 * @param args - The arguments.
 * @returns The first.
 */
const firstArgument = (args: readonly number[]): number => args[0] ?? Number.NaN;

/**
 * A call's second argument; its arity is checked when it is parsed.
 *
 * @param args - The arguments.
 * @returns The second.
 */
const secondArgument = (args: readonly number[]): number => args[1] ?? Number.NaN;

/**
 * Mathjs's `sqrt` of a number: NaN of NaN, `undefined` of a negative number.
 *
 * @param x - The number.
 * @returns Its square root.
 */
const sqrt = (x: number): number | undefined =>
  Number.isNaN(x) || x >= 0 ? Math.sqrt(x) : undefined;

/**
 * A logarithm that is real for a non-negative argument alone.
 *
 * @param x - The argument.
 * @param real - The logarithm.
 * @returns Its value, `undefined` where complex.
 */
const realOrNone = (x: number, real: (x: number) => number): number | undefined =>
  x >= 0 ? real(x) : undefined;

/**
 * An inverse sine or cosine, real on [-1, 1] alone.
 *
 * @param x - The argument.
 * @param inverse - The function.
 * @returns Its value, `undefined` where complex.
 */
const unitOrNone = (x: number, inverse: (x: number) => number): number | undefined =>
  x >= -1 && x <= 1 ? inverse(x) : undefined;

/**
 * Mathjs's `log(x)`, and `log(x, b)` the logarithm to base b.
 *
 * @param x - The argument.
 * @param base - The base, where written.
 * @returns The logarithm, `undefined` where complex.
 */
const logOf = (x: number, base: number | undefined): number | undefined => {
  const top = log(x);
  if (base === undefined || top === undefined) {
    return top;
  }

  const bottom = log(base);

  return bottom === undefined ? undefined : top / bottom;
};

/**
 * A function an expression may call: its fewest and most arguments, and its real value.
 */
interface MathFunction {
  readonly max: number;
  readonly min: number;
  readonly value: (args: readonly number[]) => number | undefined;
}

/**
 * Each function an expression may call, by name: `log` and `ln` the natural logarithm, `log(x, b)`
 * to base b. Step functions and factorial are left out, as the service leaves them out.
 */
const functions: ReadonlyMap<string, MathFunction> = new Map(
  (
    [
      ["abs", 1, 1, (args) => Math.abs(firstArgument(args))],
      ["sqrt", 1, 1, (args) => sqrt(firstArgument(args))],
      ["cbrt", 1, 1, (args) => Math.cbrt(firstArgument(args))],
      ["nthRoot", 1, 2, (args) => nthRoot(firstArgument(args), args[1] ?? 2)],
      ["pow", 2, 2, (args) => pow(firstArgument(args), secondArgument(args))],
      ["exp", 1, 1, (args) => Math.exp(firstArgument(args))],
      ["log", 1, 2, (args) => logOf(firstArgument(args), args[1])],
      ["ln", 1, 1, (args) => log(firstArgument(args))],
      ["log10", 1, 1, (args) => realOrNone(firstArgument(args), Math.log10)],
      ["log2", 1, 1, (args) => realOrNone(firstArgument(args), Math.log2)],
      ["sin", 1, 1, (args) => Math.sin(firstArgument(args))],
      ["cos", 1, 1, (args) => Math.cos(firstArgument(args))],
      ["tan", 1, 1, (args) => Math.tan(firstArgument(args))],
      ["asin", 1, 1, (args) => unitOrNone(firstArgument(args), Math.asin)],
      ["acos", 1, 1, (args) => unitOrNone(firstArgument(args), Math.acos)],
      ["atan", 1, 1, (args) => Math.atan(firstArgument(args))],
      ["atan2", 2, 2, (args) => Math.atan2(firstArgument(args), secondArgument(args))],
      ["sinh", 1, 1, (args) => Math.sinh(firstArgument(args))],
      ["cosh", 1, 1, (args) => Math.cosh(firstArgument(args))],
      ["tanh", 1, 1, (args) => Math.tanh(firstArgument(args))],
    ] satisfies readonly (readonly [
      string,
      number,
      number,
      (args: readonly number[]) => number | undefined,
    ])[]
  ).map(([name, min, max, value]) => [name, { max, min, value }] as const),
);

/**
 * The value of an expression with each variable's value in `scope`, or `undefined` where the
 * service throws: a function outside its real domain, a call to a function whose name is also a
 * variable, or a name the scope gives no value. Division by zero and `log(0)` give an infinity or
 * NaN, as in mathjs.
 *
 * @param expression - The expression.
 * @param scope - Each variable's value.
 * @returns Its value.
 */
export const evaluate = (
  expression: Expression,
  scope: ReadonlyMap<string, number>,
): number | undefined => {
  switch (expression.kind) {
    case "number": {
      return expression.value;
    }
    case "name": {
      return scope.get(expression.name) ?? constants.get(expression.name);
    }
    case "parentheses": {
      return evaluate(expression.content, scope);
    }
    case "call": {
      if (scope.has(expression.name)) {
        return undefined;
      }

      const args: number[] = [];
      for (const arg of expression.args) {
        const value = evaluate(arg, scope);
        if (value === undefined) {
          return undefined;
        }

        args.push(value);
      }

      return expression.fn(args);
    }
    case "operator": {
      return evaluateOperator(expression, scope);
    }
  }
};

/**
 * The value of an operator's node.
 *
 * @param expression - The node.
 * @param scope - Each variable's value.
 * @returns Its value, `undefined` where an operand has none or the power is complex.
 */
const evaluateOperator = (
  expression: Extract<Expression, { readonly kind: "operator" }>,
  scope: ReadonlyMap<string, number>,
): number | undefined => {
  const values: number[] = [];
  for (const arg of expression.args) {
    const value = evaluate(arg, scope);
    if (value === undefined) {
      return undefined;
    }

    values.push(value);
  }

  const [a = Number.NaN, b = Number.NaN] = values;
  switch (expression.operator) {
    case "add": {
      return a + b;
    }
    case "subtract": {
      return a - b;
    }
    case "multiply": {
      return a * b;
    }
    case "divide": {
      return a / b;
    }
    case "pow": {
      return pow(a, b);
    }
    case "unaryMinus": {
      return -a;
    }
    case "unaryPlus": {
      return a;
    }
  }
};

/**
 * A token: its type and text.
 */
interface Token {
  readonly text: string;
  readonly type: "end" | "number" | "operator" | "symbol" | "word";
}

/**
 * Words that are operators where mathjs expects one, and names where it expects a value.
 */
const words: ReadonlySet<string> = new Set(["mod", "to", "in", "and", "xor", "or", "not"]);

/**
 * Words mathjs reads as values that are not numbers.
 */
const nonNumberWords: ReadonlySet<string> = new Set(["true", "false", "null", "undefined"]);

/**
 * Mathjs's letters: Latin letters, `_`, `$`, Latin letters with accents (U+00C0 to U+02AF), Greek
 * (U+0370 to U+03FF), letterlike symbols (U+2100 to U+214F) and the assigned mathematical
 * alphanumeric symbols (U+1D400 to U+1D7FF), one code point.
 */
const letter = regex(
  "^[a-zA-Z_$\\u00C0-\\u02AF\\u0370-\\u03FF\\u2100-\\u214F[[\\u{1D400}-\\u{1D7FF}]--\\p{Cn}]]$",
  "v",
);

/**
 * Whether a code point is a decimal digit.
 *
 * @param c - The character.
 * @returns Whether it is.
 */
const isDigit = (c: string): boolean => c >= "0" && c <= "9";

/**
 * The code point at a position, as text.
 *
 * @param text - The text.
 * @param at - The UTF-16 position.
 * @returns The code point's text, empty past the end.
 */
const codePointAt = (text: string, at: number): string => {
  const point = text.codePointAt(at);

  return point === undefined ? "" : String.fromCodePoint(point);
};

/**
 * Where a name that starts at a position ends, or the position itself where none starts there.
 *
 * @param text - The text.
 * @param start - The position.
 * @returns Its end.
 */
const nameEnd = (text: string, start: number): number => {
  const first = codePointAt(text, start);
  if (first === "" || !letter.test(first)) {
    return start;
  }

  let at = start + first.length;
  for (let next = codePointAt(text, at); next !== ""; next = codePointAt(text, at)) {
    if (!letter.test(next) && !isDigit(next)) {
      break;
    }

    at += next.length;
  }

  return at;
};

/**
 * Where a number's mantissa that starts at a position ends: `12`, `1.5`, `2.`, `.5`; a `.` before
 * `*`, `/` or `^` is no decimal point. The position itself where none starts there.
 *
 * @param text - The text.
 * @param start - The position.
 * @returns Its end.
 */
const mantissaEnd = (text: string, start: number): number => {
  let at = start;
  const char = (offset: number): string => text.charAt(at + offset);
  if (isDigit(char(0))) {
    while (isDigit(char(0))) {
      at += 1;
    }

    if (char(0) === "." && !"*/^".includes(char(1) === "" ? "\u0000" : char(1))) {
      at += 1;
    }

    while (isDigit(char(0))) {
      at += 1;
    }

    return at;
  }

  if (char(0) === "." && isDigit(char(1))) {
    at += 1;
    while (isDigit(char(0))) {
      at += 1;
    }
  }

  return at;
};

/**
 * Where a number's exponent from a position ends, as mathjs reads one, or `undefined` where mathjs
 * fails ("Digit expected").
 *
 * @param text - The text.
 * @param start - Where the mantissa ended.
 * @returns Where the number ends.
 */
const exponentEnd = (text: string, start: number): number | undefined => {
  let at = start;
  const char = (offset: number): string => text.charAt(at + offset);
  if (char(0) !== "e" && char(0) !== "E") {
    return at;
  }

  if (isDigit(char(1)) || char(1) === "-" || char(1) === "+") {
    at += char(1) === "-" || char(1) === "+" ? 2 : 1;
    if (!isDigit(char(0))) {
      return undefined;
    }

    while (isDigit(char(0))) {
      at += 1;
    }

    return at;
  }

  return char(1) === "." ? undefined : at;
};

/**
 * The number or the name that starts at a position, or `undefined` where neither does or a number's
 * exponent is malformed.
 *
 * @param text - The text.
 * @param at - The position.
 * @returns The token.
 */
const valueToken = (text: string, at: number): Token | undefined => {
  const mantissa = mantissaEnd(text, at);
  if (mantissa > at) {
    const end = exponentEnd(text, mantissa);

    return end === undefined ? undefined : { text: text.slice(at, end), type: "number" };
  }

  const end = nameEnd(text, at);
  const name = text.slice(at, end);
  if (end === at) {
    return undefined;
  }

  return { text: name, type: words.has(name) ? "word" : "symbol" };
};

/**
 * The text's tokens, as mathjs's `getToken` reads them, or `undefined` where a character is none
 * the grammar uses. The text is QTI's normalised text, so its white space is single spaces.
 *
 * @param text - The text.
 * @returns Its tokens.
 */
const tokenize = (text: string): readonly Token[] | undefined => {
  const tokens: Token[] = [];
  let at = 0;
  while (at < text.length) {
    const c = text.charAt(at);
    if (c === " ") {
      at += 1;
    } else if (",()+-*/%^".includes(c)) {
      tokens.push({ text: c, type: "operator" });
      at += 1;
    } else {
      const token = valueToken(text, at);
      if (token === undefined) {
        return undefined;
      }

      tokens.push(token);
      at += token.text.length;
    }
  }

  return tokens;
};

/**
 * A parse in progress: its tokens and the next one's position.
 */
interface Parser {
  at: number;
  readonly tokens: readonly Token[];
}

/**
 * The end of the tokens.
 */
const end: Token = { text: "", type: "end" };

/**
 * The token at an offset from the next one.
 *
 * @param parser - The parse.
 * @param offset - The offset.
 * @returns The token, the end past the last.
 */
const peek = (parser: Parser, offset: number): Token => parser.tokens[parser.at + offset] ?? end;

/**
 * Whether the next token is a text.
 *
 * @param parser - The parse.
 * @param text - The text.
 * @returns Whether it is.
 */
const is = (parser: Parser, text: string): boolean => peek(parser, 0).text === text;

/**
 * The size of expressions.
 *
 * @param args - The expressions.
 * @returns Their sizes' sum.
 */
const sizeOf = (args: readonly Expression[]): number =>
  args.reduce((sum, arg) => sum + arg.size, 0);

/**
 * An operator node.
 *
 * @param operator - The operator.
 * @param args - Its operands.
 * @returns The node.
 */
const operatorOf = (operator: Operator, args: readonly Expression[]): Expression => ({
  args,
  kind: "operator",
  operator,
  percentage: false,
  size: 1 + sizeOf(args),
});

/**
 * Whether an expression is a number.
 *
 * @param expression - The expression.
 * @returns Whether it is.
 */
const isNumber = (expression: Expression | undefined): boolean => expression?.kind === "number";

/**
 * Parse one expression of at most `maxSize` nodes.
 *
 * @param text - The text, QTI-normalised.
 * @param maxSize - The most nodes.
 * @returns The expression, or `undefined` where the text is no expression of at most that size.
 */
export const parseExpression = (text: string, maxSize: number): Expression | undefined => {
  const tokens = tokenize(text);
  if (tokens === undefined) {
    return undefined;
  }

  const parser: Parser = { at: 0, tokens };
  const expression = parseConversion(parser);

  return expression === undefined || peek(parser, 0) !== end || expression.size > maxSize
    ? undefined
    : expression;
};

/**
 * Mathjs's levels from assignment down to conversion: an `in` at the end of a group is the name
 * `in` (mathjs's unit inch) times what comes before it.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseConversion = (parser: Parser): Expression | undefined => {
  const expression = parseAddSubtract(parser);
  if (expression === undefined || !is(parser, "in")) {
    return expression;
  }

  parser.at += 1;

  return operatorOf("multiply", [expression, { kind: "name", name: "in", size: 1 }]);
};

/**
 * Sums and differences, left to right; `x + 10%` is `x + x*10/100`.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseAddSubtract = (parser: Parser): Expression | undefined => {
  let expression = parseMultiplyDivide(parser);
  while (expression !== undefined && (is(parser, "+") || is(parser, "-"))) {
    const operator = is(parser, "+") ? "add" : "subtract";
    parser.at += 1;
    const right = parseMultiplyDivide(parser);
    if (right === undefined) {
      return undefined;
    }

    expression = operatorOf(operator, [
      expression,
      right.kind === "operator" && right.percentage
        ? operatorOf("multiply", [expression, right])
        : right,
    ]);
  }

  return expression;
};

/**
 * Products and quotients, left to right.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseMultiplyDivide = (parser: Parser): Expression | undefined => {
  let expression = parseImplicitMultiplication(parser);
  while (expression !== undefined && (is(parser, "*") || is(parser, "/"))) {
    const operator = is(parser, "*") ? "multiply" : "divide";
    parser.at += 1;
    const right = parseImplicitMultiplication(parser);
    if (right === undefined) {
      return undefined;
    }

    expression = operatorOf(operator, [expression, right]);
  }

  return expression;
};

/**
 * Implicit multiplication: `2a`, `(2+3)a`, `a b`, `(2+3)2`, `2(3+4)`, `(3+4)(1+2)`, `2 in`.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseImplicitMultiplication = (parser: Parser): Expression | undefined => {
  let expression = parseRule2(parser);
  let last = expression;
  while (expression !== undefined && last !== undefined) {
    const next = peek(parser, 0);
    const negatedNumber =
      expression.kind === "operator" &&
      expression.operator === "unaryMinus" &&
      isNumber(expression.args[0]);
    if (
      next.type === "symbol" ||
      (next.text === "in" && (isNumber(expression) || negatedNumber)) ||
      (next.type === "number" && !isNumber(last) && last.kind !== "operator") ||
      next.text === "("
    ) {
      last = parseRule2(parser);
      if (last === undefined) {
        return undefined;
      }

      expression = operatorOf("multiply", [expression, last]);
    } else {
      return expression;
    }
  }

  return undefined;
};

/**
 * Whether an expression is a number, or a sign before a number.
 *
 * @param expression - The expression.
 * @returns Whether it is.
 */
const isRule2Operand = (expression: Expression): boolean =>
  isNumber(expression) ||
  (expression.kind === "operator" &&
    (expression.operator === "unaryMinus" || expression.operator === "unaryPlus") &&
    isNumber(expression.args[0]));

/**
 * Mathjs's "rule 2": in `number / number symbol`, the division binds more tightly than the implicit
 * multiplication, so `1/2x` is `(1/2)x` (josdejong/mathjs#792, #2370).
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseRule2 = (parser: Parser): Expression | undefined => {
  const expression = parseUnaryPercentage(parser);
  if (expression === undefined) {
    return undefined;
  }

  const after = peek(parser, 2);
  if (
    is(parser, "/") &&
    isRule2Operand(expression) &&
    peek(parser, 1).type === "number" &&
    (after.type === "symbol" || after.text === "(" || after.text === "in")
  ) {
    parser.at += 1;
    const divisor = parseUnaryPercentage(parser);

    return divisor === undefined ? undefined : operatorOf("divide", [expression, divisor]);
  }

  return expression;
};

/**
 * `%` after a value is percent (`50%` is 50/100) when no value follows it; otherwise it is `mod`,
 * which does not parse.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseUnaryPercentage = (parser: Parser): Expression | undefined => {
  const expression = parseUnary(parser);
  if (expression === undefined || !is(parser, "%")) {
    return expression;
  }

  parser.at += 1;
  const next = peek(parser, 0);
  if (
    next.type === "symbol" ||
    next.type === "word" ||
    next.type === "number" ||
    ["(", "-", "+"].includes(next.text)
  ) {
    return undefined;
  }

  return {
    args: [expression, { kind: "number", size: 1, value: 100 }],
    kind: "operator",
    operator: "divide",
    percentage: true,
    size: expression.size + 2,
  };
};

/**
 * A sign before a value.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseUnary = (parser: Parser): Expression | undefined => {
  if (is(parser, "-") || is(parser, "+")) {
    const operator = is(parser, "-") ? "unaryMinus" : "unaryPlus";
    parser.at += 1;
    const operand = parseUnary(parser);

    return operand === undefined ? undefined : operatorOf(operator, [operand]);
  }

  return is(parser, "not") ? undefined : parsePow(parser);
};

/**
 * `^`, right associative, whose exponent may have a sign: `2^-3`.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parsePow = (parser: Parser): Expression | undefined => {
  const base = parseValue(parser);
  if (base === undefined || !is(parser, "^")) {
    return base;
  }

  parser.at += 1;
  const exponent = parseUnary(parser);

  return exponent === undefined ? undefined : operatorOf("pow", [base, exponent]);
};

/**
 * A name, a call, a number or a parenthesised expression.
 *
 * @param parser - The parse.
 * @returns The expression.
 */
const parseValue = (parser: Parser): Expression | undefined => {
  const token = peek(parser, 0);
  parser.at += 1;
  if (token.type === "number") {
    return { kind: "number", size: 1, value: Number(token.text) };
  }

  if (token.type === "symbol" || token.type === "word") {
    if (nonNumberWords.has(token.text)) {
      return undefined;
    }

    if (token.text === "NaN" || token.text === "Infinity") {
      return { kind: "number", size: 1, value: Number(token.text) };
    }

    return is(parser, "(")
      ? parseCall(parser, token.text)
      : { kind: "name", name: token.text, size: 1 };
  }

  if (token.text !== "(") {
    return undefined;
  }

  const content = parseConversion(parser);
  if (content === undefined || !is(parser, ")")) {
    return undefined;
  }

  parser.at += 1;

  return { content, kind: "parentheses", size: 1 + content.size };
};

/**
 * `name(args)`, the parse at `(`.
 *
 * @param parser - The parse.
 * @param name - The function's name.
 * @returns The call.
 */
const parseCall = (parser: Parser, name: string): Expression | undefined => {
  const called = functions.get(name);
  if (called === undefined) {
    return undefined;
  }

  parser.at += 1;
  const args: Expression[] = [];
  if (!is(parser, ")")) {
    const first = parseConversion(parser);
    if (first === undefined) {
      return undefined;
    }

    args.push(first);
    while (is(parser, ",")) {
      parser.at += 1;
      const arg = parseConversion(parser);
      if (arg === undefined) {
        return undefined;
      }

      args.push(arg);
    }
  }

  if (!is(parser, ")") || args.length < called.min || args.length > called.max) {
    return undefined;
  }

  parser.at += 1;

  return { args, fn: called.value, kind: "call", name, size: 2 + sizeOf(args) };
};
