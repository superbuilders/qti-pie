/**
 * `equivalent(response, key, domain)` (reading `response-domain`): whether a keyed text entry's
 * response is its key's equivalent in the entry's declared response domain, the one equivalence
 * operator new content uses. Its operands are the response and the key, two single strings, and the
 * domain, a string literal parsed once, when the document is compiled, into its typed arm
 * (`#processing/alpha/response-domain.ts`); its value is a single boolean, NULL where the response
 * or the key is NULL (QTI's NULL law, so a blank entry is no equivalent). It is pure and total: an
 * answer that does not read in its arm is false.
 *
 * Math is read and compared by `#processing/alpha/math-reading.ts` (G's reading, compared as
 * functions at fixed sample points); exact text by its white space collapsed and trimmed, its case
 * folded as reading `host-fold-and-math` folds it where the arm says so.
 *
 * @module
 */
import { regex } from "arkregex";
import {
  constantOf,
  isExpression,
  namesOf,
  readMath,
  sameFunction,
} from "#processing/alpha/math-reading.ts";
import type { MathTree } from "#processing/alpha/math-reading.ts";
import { normalizeSpace } from "#processing/alpha/operators/normalize-space.ts";
import { quantity } from "#processing/alpha/operators/quantity.ts";
import { texNormal } from "#processing/alpha/operators/tex-normal.ts";
import { domainOf, equivalentDefinition } from "#processing/alpha/response-domain.ts";
import type { NumberForm, ResponseDomain } from "#processing/alpha/response-domain.ts";
import { folded } from "#processing/alpha/text.ts";
import { inlineOperator } from "#processing/operator.ts";
import { single } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * The relative slack a number arm of tolerance 0 allows: binary64 rounding of the arithmetic an
 * answer writes (`0.1+0.2` is `0.3`).
 */
const roundingSlack = 1e-12;

/**
 * Whether two numbers are within a number arm's tolerance.
 *
 * @param answer - The answer's value.
 * @param key - The key's value.
 * @param tolerance - The arm's absolute tolerance, 0 for equality within rounding.
 * @returns Whether they are.
 */
const withinTolerance = (answer: number, key: number, tolerance: number): boolean =>
  Math.abs(answer - key) <=
  (tolerance === 0 ? roundingSlack * Math.max(1, Math.abs(key)) : tolerance);

/**
 * Whether a tree is a numeral of an integer value.
 *
 * @param tree - The tree.
 * @returns Whether it is.
 */
const isIntegerNumeral = (tree: MathTree): boolean =>
  tree.kind === "number" && Number.isInteger(tree.value);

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
 * @returns Whether it is.
 */
const isDependentSide = (
  side: string,
  dependent: readonly string[],
  expression: MathTree,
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
  const names = namesOf(expression);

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
 * @param key - The key's text.
 * @returns Whether it is.
 */
const equationEquivalent = (
  domain: Extract<ResponseDomain, { readonly kind: "equation" }>,
  answer: string,
  key: string,
): boolean => {
  const keyed = keyEquationOf(key, domain.dependent);
  const sides = sidesOf(answer);
  if (keyed === undefined || sides === undefined) {
    return false;
  }

  const [left = "", right] = sides;
  const equal = (side: string): boolean => {
    const read = readMath(side);

    return read !== undefined && sameFunction(read, keyed.expression);
  };
  if (right === undefined) {
    return domain.left === "optional" && equal(left);
  }

  const dependentLeft = isDependentSide(left, domain.dependent, keyed.expression) && equal(right);
  const dependentRight = isDependentSide(right, domain.dependent, keyed.expression) && equal(left);
  const either = domain.sides === "either";

  return (
    (dependentLeft && (keyed.keyedLeft || either)) ||
    (dependentRight && (!keyed.keyedLeft || either))
  );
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
 * @param key - The key's text.
 * @returns Whether it is.
 */
const tupleEquivalent = (answer: string, key: string): boolean => {
  const keyed = tupleOf(key);
  const answered = tupleOf(answer);

  return (
    keyed !== undefined &&
    answered !== undefined &&
    keyed.kinds === answered.kinds &&
    keyed.members.length === answered.members.length &&
    keyed.members.every((member, at) => {
      const other = answered.members[at];

      return other !== undefined && sameFunction(member, other);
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
 * An interval's end, as written between its brackets.
 *
 * @param text - The end's text.
 * @returns The end, or none where it does not read.
 */
const endOf = (text: string): End | undefined => {
  const trimmed = text.replace(spaces, "");
  const infinite = infinity.exec(trimmed);
  if (infinite !== null) {
    return { kind: "infinite", negative: infinite[1] === "-" };
  }

  const tree = readMath(trimmed);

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
 * An interval as written: `(` or `[`, an end, one comma, an end, `)` or `]`.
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
  const commas = outerCommas(inner);
  const [comma] = commas;
  if (comma === undefined || commas.length !== 1) {
    return undefined;
  }

  const innerCharacters = Array.from(inner);
  const low = endOf(innerCharacters.slice(0, comma).join(""));
  const high = endOf(innerCharacters.slice(comma + 1).join(""));

  return low === undefined || high === undefined ? undefined : { close, ends: [low, high], open };
};

/**
 * Whether two interval ends are the same: infinities of one sign, or the same function.
 *
 * @param a - One end.
 * @param b - The other.
 * @returns Whether they are.
 */
const sameEnd = (a: End, b: End): boolean => {
  if (a.kind === "infinite" || b.kind === "infinite") {
    return a.kind === "infinite" && b.kind === "infinite" && a.negative === b.negative;
  }

  return sameFunction(a, b);
};

/**
 * Whether an answer is an interval arm's key's equivalent: the key's two brackets, each end the
 * key's.
 *
 * @param answer - The answer's text.
 * @param key - The key's text.
 * @returns Whether it is.
 */
const intervalEquivalent = (answer: string, key: string): boolean => {
  const keyed = intervalOf(key);
  const answered = intervalOf(answer);

  return (
    keyed !== undefined &&
    answered !== undefined &&
    keyed.open === answered.open &&
    keyed.close === answered.close &&
    sameEnd(keyed.ends[0], answered.ends[0]) &&
    sameEnd(keyed.ends[1], answered.ends[1])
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
): { readonly unit: string; readonly value: number } | undefined => {
  const read = quantity(normalizeSpace(texNormal(text)));

  return read?.unit === undefined ? undefined : { unit: read.unit, value: read.value };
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
  switch (domain.kind) {
    case "number": {
      const tree = readMath(answer);
      const value = constantOf(answer);
      const keyValue = constantOf(key);

      return (
        tree !== undefined &&
        value !== undefined &&
        keyValue !== undefined &&
        writtenIn(tree, domain.form) &&
        withinTolerance(value, keyValue, domain.tolerance)
      );
    }
    case "expression": {
      const read = readMath(answer);
      const keyed = readMath(key);

      return read !== undefined && keyed !== undefined && sameFunction(read, keyed);
    }
    case "equation": {
      return equationEquivalent(domain, answer, key);
    }
    case "tuple": {
      return tupleEquivalent(answer, key);
    }
    case "interval": {
      return intervalEquivalent(answer, key);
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
