/**
 * Converter `string-number-comparison` (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`): a numeric comparison's string operand read as a number,
 * written into the item.
 *
 * QTI 3.0.1 types the operands of `qti-equal`, `qti-equal-rounded`, `qti-gt`, `qti-lt`, `qti-gte`
 * and `qti-lte` single float or integer (IM 6.9.13-6.9.18), so the core refuses an item that
 * compares a string there. TimeBack's store holds such items (most compare a MAPPED string response
 * in a feedback branch: the mapping scores it, the branch picks its feedback), and beyond-qti-2
 * graded them: it evaluates both operands and reads each with JavaScript's `Number()`, NaN as NULL
 * (`comparison.ts:233-248`, `numeric`; `values.ts:170-187`, `toNumberOrNull`). A content type
 * change is wrong for a mapped response (its mapping keys are strings), so this reads the operand,
 * never the declaration:
 *
 * - A string `qti-base-value` is folded once, here, to the number the old service read it as: a float
 *   `qti-base-value` (`INF` and `-INF` for the infinities), or `qti-null` where it read NaN or the
 *   text is empty (the string's NULL).
 * - Any other operand that is statically a single string (a `qti-variable`, `qti-correct` or
 *   `qti-default` naming a single string declaration, or `normalize-text` of one, as
 *   `text-entry-normalise` writes a typed response's read) is read through `read-number`
 *   (`#processing/alpha/operators/read-number.ts`), the one reading of a number a child types,
 *   which reads `1,000` and `−5` as numbers and `0x10`, `Infinity` and white space alone as none,
 *   where `Number()` read the opposite.
 *
 * Every other operand, and every other reading of the same variable (its mapping, a match, a string
 * comparison), stays as written; the item itself where it compares no string so.
 *
 * @module
 */
import { readerDefinitions } from "#processing/alpha/timeback/response-reads.ts";
import { placePast } from "#processing/alpha/timeback/tree.ts";
import { writeValue } from "#processing/lexical.ts";
import { single } from "#processing/value.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * A text's number as the old service read it (beyond-qti-2 `values.ts:170-187`,
 * `toNumberOrNull`): `INF` and `-INF` the infinities, else JavaScript's `Number()`, NaN none. So
 * 4.5 padded with spaces is 4.5, `0x10` is 16, `1e3` is 1000, `Infinity` an infinity, a text of
 * white space alone 0, and `1,000`, `abc` and `NaN` none.
 *
 * @param text - The text, not empty.
 * @returns Its number, or none.
 */
export const oldServiceNumber = (text: string): number | undefined => {
  if (text === "INF") {
    return Number.POSITIVE_INFINITY;
  }

  if (text === "-INF") {
    return Number.NEGATIVE_INFINITY;
  }

  const number = Number(text);

  return Number.isNaN(number) ? undefined : number;
};

/**
 * The comparisons whose operands QTI 3.0.1 types single float or integer and the old service read
 * with `Number()`, each with the attributes the QTI 3.0.1 XSD declares for it
 * (`imsqti_asiv3p0p1_v1p0.xsd`: `qti-equal` lines 27012-27033, `qti-equal-rounded` lines
 * 27113-27126; the ordering comparisons declare none). A comparison rewritten here keeps only
 * these: the source writes others the old service ignored (`case-sensitive` on `qti-equal`, a
 * string comparison's), and pantry's admission refuses an attribute the XSD does not declare.
 */
const numericComparisons: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    "qti-equal",
    new Set(["include-lower-bound", "include-upper-bound", "tolerance", "tolerance-mode"]),
  ],
  ["qti-equal-rounded", new Set(["figures", "rounding-mode"])],
  ["qti-gt", new Set<string>()],
  ["qti-gte", new Set<string>()],
  ["qti-lt", new Set<string>()],
  ["qti-lte", new Set<string>()],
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
const isSingleString = (element: XmlElement, strings: ReadonlySet<string>): boolean => {
  if (element.namespace !== qtiNamespace) {
    return false;
  }

  if (variableReads.has(element.local)) {
    return strings.has(attributeOf(element, "identifier") ?? "");
  }

  if (element.local === "qti-base-value") {
    return attributeOf(element, "base-type") === "string";
  }

  const [operand, ...rest] = qtiChildren(element);

  return (
    element.local === "qti-custom-operator" &&
    attributeOf(element, "definition") === readerDefinitions.normalizeText &&
    operand !== undefined &&
    rest.length === 0 &&
    isSingleString(operand, strings)
  );
};

/**
 * Converter `string-number-comparison`: every single-string operand of a numeric comparison read as
 * a number, a literal folded here, any other through `read-number`.
 *
 * @param root - The item.
 * @returns The item, those operands read; the item itself where it compares no string so.
 */
export const stringNumberComparison = (root: XmlElement): XmlElement => {
  const strings = singleStrings(root);
  let next = placePast(root);
  const element = (
    local: string,
    attributes: XmlElement["attributes"],
    children: readonly XmlNode[],
  ): XmlElement => {
    const start = next;
    next += 1;

    return { attributes, children, kind: "element", local, namespace: qtiNamespace, start };
  };
  const folded = (literal: XmlElement): XmlElement => {
    const text = textOf(literal);
    const number = text === "" ? undefined : oldServiceNumber(text);

    return number === undefined
      ? element("qti-null", [], [])
      : element(
          "qti-base-value",
          [{ local: "base-type", namespace: "", value: "float" }],
          [{ kind: "text", value: writeValue(single("float", number)) }],
        );
  };
  const read = (operand: XmlElement): XmlElement =>
    operand.local === "qti-base-value"
      ? folded(operand)
      : element(
          "qti-custom-operator",
          [{ local: "definition", namespace: "", value: readerDefinitions.readNumber }],
          [operand],
        );
  const visit = (parent: XmlElement): XmlElement => {
    const admitted =
      parent.namespace === qtiNamespace ? numericComparisons.get(parent.local) : undefined;
    const comparison = admitted !== undefined;
    const children = parent.children.map((child): XmlNode => {
      if (child.kind !== "element") {
        return child;
      }

      const visited = visit(child);

      return comparison && isSingleString(visited, strings) ? read(visited) : visited;
    });
    const changed = children.some((child, index) => child !== parent.children[index]);
    if (!changed) {
      return parent;
    }

    return admitted === undefined
      ? { ...parent, children }
      : {
          ...parent,
          attributes: parent.attributes.filter(
            (attribute) => attribute.namespace === "" && admitted.has(attribute.local),
          ),
          children,
        };
  };

  return visit(root);
};
