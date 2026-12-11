/**
 * `equivalent(response, key, domain)` (reading `response-domain`): whether a keyed text entry's
 * response is its key's equivalent in the entry's declared response domain, the one equivalence
 * operator new content uses. Its operands are the response and the key, two single strings, and the
 * domain, a string literal parsed once, when the document is compiled, into its typed arm
 * (`#processing/alpha/response-domain.ts`); its value is a single boolean, NULL where the response
 * or the key is NULL (QTI's NULL law, so a blank entry is no equivalent). It is pure and total: an
 * answer that does not read in its arm is false.
 *
 * Math is read by `#processing/alpha/math-reading.ts` (G's reading) and compared exactly by
 * `#processing/alpha/exact-math.ts`: each math arm admits the class that module states, its
 * expressions equal exactly where their canonical forms are, and an answer or key outside the class
 * is no equivalent. Numbers, tolerances and a quantity's numeral are exact rationals as written.
 * Exact text is compared with its white space collapsed and trimmed, its case folded as reading
 * `host-fold-and-math` folds it where the arm says so.
 *
 * @module
 */
import { regex } from "arkregex";
import {
  atMost,
  answerBudget,
  budgetOf,
  decimalOf,
  distance,
  formOfTree,
  rationalOf,
  unbounded,
} from "#processing/alpha/exact-math.ts";
import type { Rational, Reading } from "#processing/alpha/exact-math.ts";
import {
  isExpression,
  keyForm,
  namesOf,
  readMath,
  sameFunction,
} from "#processing/alpha/math-reading.ts";
import type { MathTree } from "#processing/alpha/math-reading.ts";
import { normalizeSpace } from "#processing/alpha/operators/normalize-space.ts";
import { bitsOf, sameSolutions, solutionSetOf } from "#processing/alpha/solution-set.ts";
import { quantity } from "#processing/alpha/operators/quantity.ts";
import { texNormal } from "#processing/alpha/operators/tex-normal.ts";
import { domainOf, equivalentDefinition } from "#processing/alpha/response-domain.ts";
import type { LetterE, NumberForm, ResponseDomain } from "#processing/alpha/response-domain.ts";
import { folded, lengthOf } from "#processing/alpha/text.ts";
import { inlineOperator } from "#processing/operator.ts";
import { single } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * The reading of an arm that declares no reading of `e`: a number, a tuple, an interval and a
 * quantity read it as a variable, so a value naming it is no number.
 */
const variableE: Reading = { euler: false };

/**
 * The reading an expression or equation arm declares.
 *
 * @param letterE - Its declaration.
 * @returns Its reading.
 */
const readingOf = (letterE: LetterE): Reading => ({ euler: letterE === "e-euler" });

/**
 * Whether two exact values are within a tolerance, itself read exactly from its one spelling.
 *
 * @param answer - The answer's value.
 * @param key - The key's value.
 * @param tolerance - The arm's absolute tolerance.
 * @returns Whether they are.
 */
const withinTolerance = (answer: Rational, key: Rational, tolerance: number): boolean => {
  const bound = decimalOf(String(tolerance));

  return bound !== undefined && atMost(distance(answer, key), bound);
};

/**
 * A number arm's exact values: the key's and the answer's, each a constant rational of the class,
 * naming no variable, the answer held to the key's budget for its length.
 *
 * @param answer - The answer's tree.
 * @param length - The answer's length.
 * @param key - The key's text.
 * @returns The two values, or none.
 */
const numberValues = (
  answer: MathTree,
  length: number,
  key: string,
): { readonly answer: Rational; readonly key: Rational } | undefined => {
  const keyTree = readMath(key);
  const keyed =
    keyTree === undefined || namesOf(keyTree, variableE).length > 0
      ? undefined
      : keyForm(keyTree, variableE);
  const keyValue = keyed === undefined ? undefined : rationalOf(keyed);
  const answered =
    keyed === undefined || namesOf(answer, variableE).length > 0 || !isExpression(answer)
      ? undefined
      : formOfTree(answer, budgetOf(keyed, length), variableE);
  const value = answered === undefined ? undefined : rationalOf(answered);

  return keyValue === undefined || value === undefined
    ? undefined
    : { answer: value, key: keyValue };
};

/**
 * Whether a tree is a numeral of an integer value.
 *
 * @param tree - The tree.
 * @returns Whether it is.
 */
const isIntegerNumeral = (tree: MathTree): boolean =>
  tree.kind === "number" && decimalOf(tree.text)?.d === 1n;

/**
 * Whether an answer's tree is written in a number arm's form.
 *
 * @param tree - The answer's tree.
 * @param form - The form.
 * @returns Whether it is.
 */
const writtenIn = (tree: MathTree, form: NumberForm): boolean => {
  switch (form) {
    case "any": {
      return true;
    }
    case "integer": {
      return isIntegerNumeral(tree);
    }
    case "decimal": {
      return tree.kind === "number";
    }
    case "fraction": {
      const quotient = tree.kind === "apply" && tree.head === "-" ? tree.args[0] : tree;

      return (
        quotient?.kind === "apply" &&
        quotient.head === "/" &&
        quotient.args.length === 2 &&
        quotient.args.every(isIntegerNumeral)
      );
    }
    case "mixed-number": {
      return tree.kind === "apply" && tree.head === "mixed";
    }
  }
};

/**
 * One ASCII letter, then optionally its arguments in function notation, the whole text with its
 * white space deleted: an equation's dependent side (`B`, `B(t)`, `V(x,y)`).
 */
const dependentSide = regex("^([A-Za-z])(?:\\(([A-Za-z](?:,[A-Za-z])*)\\))?$", "u");

/**
 * White space, which a dependent side's reading deletes.
 */
const spaces = regex("\\s+", "gu");

/**
 * Whether a side is an equation's dependent side over an expression: one of the arm's spellings,
 * alone or in function notation over exactly the expression's free variables, each once.
 *
 * @param side - The side, as tex-normal writes it.
 * @param dependent - The arm's spellings.
 * @param expression - The expression the side names.
 * @param reading - What the letter `e` names.
 * @returns Whether it is.
 */
const isDependentSide = (
  side: string,
  dependent: readonly string[],
  expression: MathTree,
  reading: Reading,
): boolean => {
  const match = dependentSide.exec(side.replace(spaces, ""));
  if (match === null) {
    return false;
  }

  const [, letter = "", written] = match;
  if (!dependent.includes(letter)) {
    return false;
  }

  if (written === undefined) {
    return true;
  }

  const args = written.split(",");
  const names = namesOf(expression, reading);

  return (
    names.length > 0 &&
    args.length === names.length &&
    args.toSorted().every((arg, at) => names[at] === arg)
  );
};

/**
 * An equation's two sides as tex-normal writes them, split at its one `=`; one side where it
 * writes none; none where it writes several.
 *
 * @param text - The text.
 * @returns Its sides.
 */
const sidesOf = (text: string): readonly string[] | undefined => {
  const sides = texNormal(text).split("=");

  return sides.length <= 2 ? sides : undefined;
};

/**
 * A key equation: its expression and whether its dependent variable stands on the left.
 */
interface KeyEquation {
  readonly expression: MathTree;
  readonly keyedLeft: boolean;
}

/**
 * A key's equation: `V = E` or `E = V`, `V` one of the arm's spellings alone, the left read first.
 *
 * @param key - The key's text.
 * @param dependent - The arm's spellings.
 * @returns The equation, or none where the key is none.
 */
const keyEquationOf = (key: string, dependent: readonly string[]): KeyEquation | undefined => {
  const sides = sidesOf(key);
  const [left, right] = sides ?? [];
  if (left === undefined || right === undefined) {
    return undefined;
  }

  const bare = (side: string): boolean => dependent.includes(side.replace(spaces, ""));
  const keyedLeft = bare(left);
  const expression = readMath(keyedLeft ? right : left);

  return expression !== undefined && isExpression(expression) && (keyedLeft || bare(right))
    ? { expression, keyedLeft }
    : undefined;
};

/**
 * Whether an answer is an equation arm's key's equivalent.
 *
 * @param domain - The arm.
 * @param answer - The answer's text.
 * @param length - The answer's length, its budget's.
 * @param key - The key's text.
 * @returns Whether it is.
 */
const equationEquivalent = (
  domain: Extract<ResponseDomain, { readonly kind: "equation" }>,
  answer: string,
  length: number,
  key: string,
): boolean => {
  const reading = readingOf(domain.letterE);
  const keyed = keyEquationOf(key, domain.dependent);
  const sides = sidesOf(answer);
  if (keyed === undefined || sides === undefined) {
    return false;
  }

  const [left = "", right] = sides;
  const equal = (side: string): boolean => {
    const read = readMath(side);

    return read !== undefined && sameFunction(read, length, keyed.expression, reading);
  };
  if (right === undefined) {
    return domain.left === "optional" && equal(left);
  }

  const dependentLeft =
    isDependentSide(left, domain.dependent, keyed.expression, reading) && equal(right);
  const dependentRight =
    isDependentSide(right, domain.dependent, keyed.expression, reading) && equal(left);
  const either = domain.sides === "either";

  return (
    (dependentLeft && (keyed.keyedLeft || either)) ||
    (dependentRight && (!keyed.keyedLeft || either))
  );
};

/**
 * Whether an answer is a solutions arm's key's equivalent: an equation in the key's one variable,
 * both piecewise affine (`#processing/alpha/solution-set.ts`), whose solution set is the key's,
 * exactly; the answer's constants held to the key's roots' bits for its length.
 *
 * @param answer - The answer's text.
 * @param length - The answer's length, its budget's.
 * @param key - The key's text.
 * @returns Whether it is.
 */
const solutionsEquivalent = (answer: string, length: number, key: string): boolean => {
  const keyTree = readMath(key);
  const [variable, ...others] = keyTree === undefined ? [] : namesOf(keyTree, variableE);
  const keyed =
    keyTree === undefined || variable === undefined || others.length > 0
      ? undefined
      : solutionSetOf(keyTree, variable, unbounded);
  const answerTree = readMath(answer);
  const names = answerTree === undefined ? [] : namesOf(answerTree, variableE);
  const answered =
    keyed === undefined ||
    answerTree === undefined ||
    names.length !== 1 ||
    names[0] !== keyed.variable
      ? undefined
      : solutionSetOf(
          answerTree,
          keyed.variable,
          answerBudget({ bits: bitsOf(keyed), degree: 0, terms: 1 }, length),
        );

  return keyed !== undefined && answered !== undefined && sameSolutions(answered, keyed);
};

/**
 * A tuple's bracket kinds and members, as G reads it.
 *
 * @param text - The text.
 * @returns Its kinds and members, or none where it is no tuple.
 */
const tupleOf = (
  text: string,
): { readonly kinds: string; readonly members: readonly MathTree[] } | undefined => {
  const tree = readMath(text);
  if (tree?.kind !== "apply" || tree.head !== "tuple") {
    return undefined;
  }

  const [kinds, ...members] = tree.args;

  return kinds?.kind === "name" ? { kinds: kinds.name, members } : undefined;
};

/**
 * Whether an answer is a tuple arm's key's equivalent: the key's brackets and member count, each
 * member the same function as the key's.
 *
 * @param answer - The answer's text.
 * @param length - The answer's length, its budget's.
 * @param key - The key's text.
 * @returns Whether it is.
 */
const tupleEquivalent = (answer: string, length: number, key: string): boolean => {
  const keyed = tupleOf(key);
  const answered = tupleOf(answer);

  return (
    keyed !== undefined &&
    answered !== undefined &&
    keyed.kinds === answered.kinds &&
    keyed.members.length === answered.members.length &&
    keyed.members.every((member, at) => {
      const other = answered.members[at];

      return other !== undefined && sameFunction(other, length, member, variableE);
    })
  );
};

/**
 * An interval's end: an infinity of a sign, or an expression.
 */
type End = { readonly kind: "infinite"; readonly negative: boolean } | MathTree;

/**
 * An infinity as tex-normal writes one, the whole end: `\infty`, `+\infty`, `-\infty` or `∞`.
 */
const infinity = regex("^([-+]?)(?:\\\\infty|∞)$", "u");

/**
 * An interval's end, as written between its brackets: its white space is the reader's to read, as
 * any expression's is, so `1 1/2` is the mixed number 3/2, never 11/2.
 *
 * @param text - The end's text.
 * @returns The end, or none where it does not read.
 */
const endOf = (text: string): End | undefined => {
  const infinite = infinity.exec(text.replace(spaces, ""));
  if (infinite !== null) {
    return { kind: "infinite", negative: infinite[1] === "-" };
  }

  const tree = readMath(text);

  return tree !== undefined && isExpression(tree) ? tree : undefined;
};

/**
 * The opening brackets an interval writes, each with its closing one.
 */
const brackets = { "(": ")", "[": "]", "{": "}" } as const;

/**
 * The places of a text's commas outside every bracket.
 *
 * @param text - The text.
 * @returns The places.
 */
const outerCommas = (text: string): readonly number[] => {
  const places: number[] = [];
  let depth = 0;
  for (const [at, character] of Array.from(text).entries()) {
    if (Object.hasOwn(brackets, character)) {
      depth += 1;
    } else if (character === ")" || character === "]" || character === "}") {
      depth -= 1;
    } else if (character === "," && depth === 0) {
      places.push(at);
    }
  }

  return places;
};

/**
 * An interval: its two brackets and its two ends.
 */
interface Interval {
  readonly close: string;
  readonly ends: readonly [End, End];
  readonly open: string;
}

/**
 * A digit.
 */
const digit = regex("^[0-9]$", "u");

/**
 * Whether the comma at a place is a thousands comma, as numeral-normal reads one: after a digit,
 * before exactly three digits that end the text or a non-digit follows.
 *
 * @param inner - The text's characters.
 * @param at - The comma's place.
 * @returns Whether it is.
 */
const isThousandsComma = (inner: readonly string[], at: number): boolean =>
  digit.test(inner[at - 1] ?? "") &&
  [1, 2, 3].every((k) => digit.test(inner[at + k] ?? "")) &&
  !digit.test(inner[at + 4] ?? "");

/**
 * The place of an interval's one separating comma among its commas outside every bracket: the one
 * comma where there is one (`[1,500]` is 1 to 500); else the one that is no thousands comma, where
 * exactly one is not (`[0, 1,000]` is 0 to 1000); none otherwise.
 *
 * @param inner - The text between the brackets, its characters.
 * @param commas - Its commas outside every bracket.
 * @returns The separator's place, or none.
 */
const separatorAt = (inner: readonly string[], commas: readonly number[]): number | undefined => {
  if (commas.length === 1) {
    return commas[0];
  }

  const separators = commas.filter((at) => !isThousandsComma(inner, at));

  return separators.length === 1 ? separators[0] : undefined;
};

/**
 * An interval as written: `(` or `[`, an end, one separating comma ({@link separatorAt}), an end,
 * `)` or `]`.
 *
 * @param text - The text.
 * @returns The interval, or none.
 */
const intervalOf = (text: string): Interval | undefined => {
  const characters = Array.from(texNormal(text).trim());
  const open = characters[0];
  const close = characters.at(-1);
  if ((open !== "(" && open !== "[") || (close !== ")" && close !== "]") || characters.length < 3) {
    return undefined;
  }

  const inner = characters.slice(1, -1).join("");
  const innerCharacters = Array.from(inner);
  const comma = separatorAt(innerCharacters, outerCommas(inner));
  if (comma === undefined) {
    return undefined;
  }

  const low = endOf(innerCharacters.slice(0, comma).join(""));
  const high = endOf(innerCharacters.slice(comma + 1).join(""));

  return low === undefined || high === undefined ? undefined : { close, ends: [low, high], open };
};

/**
 * Whether two interval ends are the same: infinities of one sign, or the same function.
 *
 * @param keyed - The key's end.
 * @param answered - The answer's end.
 * @param length - The answer's length, its budget's.
 * @returns Whether they are.
 */
const sameEnd = (keyed: End, answered: End, length: number): boolean => {
  if (keyed.kind === "infinite" || answered.kind === "infinite") {
    return (
      keyed.kind === "infinite" &&
      answered.kind === "infinite" &&
      keyed.negative === answered.negative
    );
  }

  return sameFunction(answered, length, keyed, variableE);
};

/**
 * Whether an answer is an interval arm's key's equivalent: the key's two brackets, each end the
 * key's.
 *
 * @param answer - The answer's text.
 * @param length - The answer's length, its budget's.
 * @param key - The key's text.
 * @returns Whether it is.
 */
const intervalEquivalent = (answer: string, length: number, key: string): boolean => {
  const keyed = intervalOf(key);
  const answered = intervalOf(answer);

  return (
    keyed !== undefined &&
    answered !== undefined &&
    keyed.open === answered.open &&
    keyed.close === answered.close &&
    sameEnd(keyed.ends[0], answered.ends[0], length) &&
    sameEnd(keyed.ends[1], answered.ends[1], length)
  );
};

/**
 * A text's quantity as the `quantity` operator reads it, after tex-normal: a numeral and the unit
 * its rest names.
 *
 * @param text - The text.
 * @returns Its value and unit, or none where it names no unit.
 */
const quantityOf = (
  text: string,
): { readonly unit: string; readonly value: Rational } | undefined => {
  const read = quantity(normalizeSpace(texNormal(text)));
  const value = read === undefined ? undefined : decimalOf(read.numeral);

  return read?.unit === undefined || value === undefined ? undefined : { unit: read.unit, value };
};

/**
 * Whether a response is its key's equivalent in a domain, both as typed.
 *
 * @param domain - The entry's arm.
 * @param answer - The response's text.
 * @param key - The key's text.
 * @returns Whether it is.
 */
export const equivalent = (domain: ResponseDomain, answer: string, key: string): boolean => {
  const length = lengthOf(answer);
  switch (domain.kind) {
    case "number": {
      const tree = readMath(answer);
      const values = tree === undefined ? undefined : numberValues(tree, length, key);

      return (
        tree !== undefined &&
        values !== undefined &&
        writtenIn(tree, domain.form) &&
        withinTolerance(values.answer, values.key, domain.tolerance)
      );
    }
    case "expression": {
      const read = readMath(answer);
      const keyed = readMath(key);

      return (
        read !== undefined &&
        keyed !== undefined &&
        sameFunction(read, length, keyed, readingOf(domain.letterE))
      );
    }
    case "equation": {
      return equationEquivalent(domain, answer, length, key);
    }
    case "solutions": {
      return solutionsEquivalent(answer, length, key);
    }
    case "tuple": {
      return tupleEquivalent(answer, length, key);
    }
    case "interval": {
      return intervalEquivalent(answer, length, key);
    }
    case "quantity": {
      const read = quantityOf(answer);
      const keyed = quantityOf(key);

      return (
        read !== undefined &&
        keyed !== undefined &&
        read.unit === keyed.unit &&
        withinTolerance(read.value, keyed.value, domain.tolerance)
      );
    }
    case "exact-text": {
      const written = normalizeSpace(answer);
      const keyed = normalizeSpace(key);

      return domain.letterCase === "case-sensitive"
        ? written === keyed
        : folded(written) === folded(keyed);
    }
  }
};

/**
 * The domain literal as the operator reads it: a string of a domain's one spelling.
 *
 * @param value - The literal as written.
 * @returns The domain, or none, which refuses the document.
 */
const domainLiteralOf = (value: Value): ResponseDomain | undefined =>
  value.kind === "single" && value.base === "string" ? domainOf(value.value) : undefined;

/**
 * The `equivalent` operator's registry entry.
 */
export const equivalentOperator = inlineOperator({
  apply: ([response, key, domain]) =>
    single("boolean", equivalent(domain, response.value, key.value)),
  definition: equivalentDefinition,
  operands: [
    { form: "expression", name: "response", type: { base: "string", cardinality: "single" } },
    { form: "expression", name: "key", type: { base: "string", cardinality: "single" } },
    {
      form: "literal",
      name: "domain",
      parse: domainLiteralOf,
      type: { base: "string", cardinality: "single" },
    },
  ],
  result: { base: "boolean", cardinality: "single" },
});
