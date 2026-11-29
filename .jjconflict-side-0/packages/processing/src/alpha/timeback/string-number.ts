/**
 * Dated TimeBack fallback `string-number-comparison` (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): a numeric comparison's string operand read as a number, as
 * TimeBack's old service read it.
 *
 * QTI 3.0.1 types the operands of `qti-equal`, `qti-equal-rounded`, `qti-gt`, `qti-lt`, `qti-gte`
 * and `qti-lte` single float or integer (IM 6.9.13-6.9.18), so the core refuses an item that
 * compares a string there. TimeBack's store holds such items (most compare a MAPPED string response
 * in a feedback branch: the mapping scores it, the branch picks its feedback), and beyond-qti-2
 * graded them: it evaluates both operands and reads each with JavaScript's `Number()`, NaN as NULL
 * (`comparison.ts:233-248`, `numeric`; `values.ts:170-187`, `toNumberOrNull`). A content type
 * change is wrong for a mapped response (its mapping keys are strings), so this reads the operand,
 * never the declaration: each operand that is statically a single string (a `qti-variable`,
 * `qti-correct` or `qti-default` naming a single string declaration, or a string `qti-base-value`)
 * is wrapped in the `timeback-number` operator (`#processing/alpha/operators/timeback-number.ts`),
 * in memory, the stored item never written. Every other operand, and every other reading of the
 * same variable (its mapping, a match, a string comparison), stays as written.
 *
 * @module
 */
import { timeBackNumberDefinition } from "#processing/alpha/operators/timeback-number.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The comparisons whose operands QTI 3.0.1 types single float or integer and the old service read
 * with `Number()`.
 */
const numericComparisons: ReadonlySet<string> = new Set([
  "qti-equal",
  "qti-equal-rounded",
  "qti-gt",
  "qti-gte",
  "qti-lt",
  "qti-lte",
]);

/**
 * The expressions whose value is a declared variable's, its value, correct response or default.
 */
const variableReads: ReadonlySet<string> = new Set(["qti-correct", "qti-default", "qti-variable"]);

/**
 * The declarations an item's variables are typed by.
 */
const declarationKinds: ReadonlySet<string> = new Set([
  "qti-outcome-declaration",
  "qti-response-declaration",
  "qti-template-declaration",
]);

/**
 * The identifiers of an item's single string variables.
 *
 * @param root - The item.
 * @returns The identifiers.
 */
const singleStrings = (root: XmlElement): ReadonlySet<string> =>
  new Set(
    qtiChildren(root)
      .filter(
        (child) =>
          declarationKinds.has(child.local) &&
          attributeOf(child, "base-type") === "string" &&
          attributeOf(child, "cardinality") === "single",
      )
      .flatMap((child) => attributeOf(child, "identifier") ?? []),
  );

/**
 * Whether an expression is statically a single string.
 *
 * @param element - The expression.
 * @param strings - The identifiers of the item's single string variables.
 * @returns Whether it is.
 */
const isSingleString = (element: XmlElement, strings: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace &&
  (variableReads.has(element.local)
    ? strings.has(attributeOf(element, "identifier") ?? "")
    : element.local === "qti-base-value" && attributeOf(element, "base-type") === "string");

/**
 * The place past every element's of a tree: where a new element stands, as the core places a
 * published template's elements past the document's.
 *
 * @param element - The tree's root.
 * @returns The first place no element of it holds.
 */
const placePast = (element: XmlElement): number => {
  let past = element.start + 1;
  for (const child of element.children) {
    if (child.kind === "element") {
      past = Math.max(past, placePast(child));
    }
  }

  return past;
};

/**
 * Fallback `string-number-comparison`: every single-string operand of a numeric comparison read
 * through `timeback-number`.
 *
 * @param root - The item.
 * @returns The item, those operands wrapped; the item itself where it compares no string so.
 */
export const stringNumberComparison = (root: XmlElement): XmlElement => {
  const strings = singleStrings(root);
  let next = placePast(root);
  let wrapped = false;
  const wrap = (operand: XmlElement): XmlElement => {
    wrapped = true;
    const start = next;
    next += 1;

    return {
      attributes: [{ local: "definition", namespace: "", value: timeBackNumberDefinition }],
      children: [operand],
      kind: "element",
      local: "qti-custom-operator",
      namespace: qtiNamespace,
      start,
    };
  };
  const visit = (element: XmlElement): XmlElement => {
    const comparison = element.namespace === qtiNamespace && numericComparisons.has(element.local);
    let changed = false;
    const children = element.children.map((child): XmlNode => {
      if (child.kind !== "element") {
        return child;
      }

      const visited = visit(child);
      const read = comparison && isSingleString(visited, strings) ? wrap(visited) : visited;
      changed ||= read !== child;

      return read;
    });

    return changed ? { ...element, children } : element;
  };
  const tree = visit(root);

  return wrapped ? tree : root;
};
