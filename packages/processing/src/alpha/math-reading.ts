/**
 * Typed math read as Alpha's math entries are graded, for the `equivalent` operator's math arms
 * (spec reading `response-domain`): a text is read by G, the reader `math-canonical` is
 * (`#processing/alpha/operators/math-canonical.ts`: tex-normal, then its grammar, so `x^23` is x²·3
 * and `\frac{t}{30}` is t/30 here as there), and its canonical print, a prefix S-expression of a
 * closed vocabulary this package writes, is read back into a tree ({@link readMath}) whose
 * canonical form `#processing/alpha/exact-math.ts` computes exactly.
 *
 * G prints each numeral as ECMAScript's `String` of its binary64 value, which is the numeral as
 * written exactly where the numeral has at most 15 significant digits (binary64 round-trips every
 * decimal of 15 significant digits, IEEE 754's `DBL_DIG`), so a text holding a longer numeral is
 * read as none: its value could not be read exactly.
 *
 * Every walk is iterative, so a text of any depth reads in memory linear in it.
 *
 * @module
 */
import { regex } from "arkregex";
import { mathCanonical } from "#processing/alpha/operators/math-canonical.ts";
import { budgetOf, formOfTree, sameForm, unbounded } from "#processing/alpha/exact-math.ts";
import type { Form, MathTree, Reading } from "#processing/alpha/exact-math.ts";

export type { MathTree, Reading } from "#processing/alpha/exact-math.ts";

/**
 * A numeral as the canonical print writes one: ECMAScript's `String` of a binary64 value.
 */
const printedNumeral = regex("^-?(?:(?:[0-9]+(?:[.][0-9]+)?(?:e[-+][0-9]+)?)|Infinity|NaN)$", "u");

/**
 * The print's tokens: a bracket, or a run of anything but white space and brackets.
 */
const printTokens = regex("[()]|[^\\s()]+", "gu");

/**
 * The most significant digits a numeral binary64 round-trips exactly (IEEE 754's `DBL_DIG`).
 *
 * @formatConstant
 */
const exactDigits = 15;

/**
 * A run of digits and decimal points, a numeral's digits as typed.
 */
const digitRuns = regex("[0-9]+(?:,[0-9]{3})*(?:[.][0-9]+)?|[.][0-9]+", "gu");

/**
 * Leading zeros and points, and trailing zeros and points, which count as no significant digit.
 */
const insignificant = regex("^[0.]+|[0.]+$|[,.]", "gu");

/**
 * Whether a text holds a numeral of more significant digits than binary64 holds exactly.
 *
 * @param text - The text.
 * @returns Whether it does.
 */
const holdsLongNumeral = (text: string): boolean =>
  (text.match(digitRuns) ?? []).some((run) => run.replace(insignificant, "").length > exactDigits);

/**
 * One open application while a print is read: its head and the arguments read so far.
 */
interface OpenApply {
  readonly args: MathTree[];
  readonly head: string;
}

/**
 * Read a canonical print back into its one tree, with an explicit stack of open applications.
 *
 * @param print - The print.
 * @returns Its tree, or none where it is no one tree.
 */
const treeOfPrint = (print: string): MathTree | undefined => {
  const tokens = print.match(printTokens) ?? [];
  const open: OpenApply[] = [];
  let done: MathTree | undefined;
  for (let at = 0; at < tokens.length; at += 1) {
    const token = tokens[at] ?? "";
    let tree: MathTree | undefined;
    if (token === "(") {
      const head = tokens[at + 1];
      if (head === undefined || head === "(" || head === ")" || done !== undefined) {
        return undefined;
      }

      open.push({ args: [], head });
      at += 1;
    } else if (token === ")") {
      const closed = open.pop();
      if (closed === undefined) {
        return undefined;
      }

      tree = { args: closed.args, head: closed.head, kind: "apply" };
    } else {
      tree = printedNumeral.test(token)
        ? { kind: "number", text: token }
        : { kind: "name", name: token };
    }

    if (tree !== undefined) {
      const parent = open.at(-1);
      if (parent !== undefined) {
        parent.args.push(tree);
      } else if (done === undefined) {
        done = tree;
      } else {
        return undefined;
      }
    }
  }

  return open.length === 0 ? done : undefined;
};

/**
 * Read a typed text as G reads it.
 *
 * @param text - The text, as typed (TeX or plain).
 * @returns Its tree, or none where G does not read it or it holds a numeral of more than 15
 *   significant digits.
 */
export const readMath = (text: string): MathTree | undefined => {
  if (holdsLongNumeral(text)) {
    return undefined;
  }

  const print = mathCanonical(text, false);

  return print === undefined ? undefined : treeOfPrint(print);
};

/**
 * The heads of a relation, a clause, a list or a tuple: no expression holds one.
 */
const nonExpressionHeads: ReadonlySet<string> = new Set([
  "=",
  "≠",
  "<",
  ">",
  "≤",
  "≥",
  "chain",
  "and",
  "or",
  "list",
  "tuple",
]);

/**
 * Every subtree of a tree, an explicit stack walking it.
 *
 * @param tree - The tree.
 * @returns Its subtrees, itself among them.
 */
const subtreesOf = (tree: MathTree): readonly MathTree[] => {
  const found: MathTree[] = [];
  const pending: MathTree[] = [tree];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    found.push(next);
    if (next.kind === "apply") {
      for (const arg of next.args) {
        pending.push(arg);
      }
    }
  }

  return found;
};

/**
 * Whether a tree is an expression: it holds no relation, clause, list or tuple.
 *
 * @param tree - The tree.
 * @returns Whether it is.
 */
export const isExpression = (tree: MathTree): boolean =>
  subtreesOf(tree).every((sub) => sub.kind !== "apply" || !nonExpressionHeads.has(sub.head));

/**
 * The free variables of a tree under a reading, in code-point order: its names but π, as G prints
 * `\pi`, and `e` where the arm reads it as Euler's number.
 *
 * @param tree - The tree.
 * @param reading - What the letter `e` names.
 * @returns Its variables.
 */
export const namesOf = (tree: MathTree, reading: Reading): readonly string[] =>
  [
    ...new Set(
      subtreesOf(tree).flatMap((sub) =>
        sub.kind === "name" && sub.name !== "π" && !(reading.euler && sub.name === "e")
          ? [sub.name]
          : [],
      ),
    ),
  ].toSorted();

/**
 * An expression's exact form, a key's: none where it is outside the class.
 *
 * @param tree - The expression.
 * @param reading - What the letter `e` names.
 * @returns Its form.
 */
export const keyForm = (tree: MathTree, reading: Reading): Form | undefined =>
  isExpression(tree) ? formOfTree(tree, unbounded, reading) : undefined;

/**
 * Whether an answer is the same function as its key: the same free variables, both in the class,
 * their forms equal; the answer held to the key's budget for its length.
 *
 * @param answer - The answer's expression.
 * @param answerLength - The answer's length in code points.
 * @param key - The key's expression.
 * @param reading - What the letter `e` names, key and answer alike.
 * @returns Whether it is.
 */
export const sameFunction = (
  answer: MathTree,
  answerLength: number,
  key: MathTree,
  reading: Reading,
): boolean => {
  const names = namesOf(answer, reading);
  const keyNames = namesOf(key, reading);
  if (names.length !== keyNames.length || names.some((name, at) => keyNames[at] !== name)) {
    return false;
  }

  const keyed = keyForm(key, reading);
  const answered =
    keyed === undefined || !isExpression(answer)
      ? undefined
      : formOfTree(answer, budgetOf(keyed, answerLength), reading);

  return keyed !== undefined && answered !== undefined && sameForm(answered, keyed);
};
