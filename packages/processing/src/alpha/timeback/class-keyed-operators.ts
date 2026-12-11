/**
 * The TimeBack repair `algebraic-equivalence-operands`: AlgebraicEquivalence's operands written as
 * the old service read them (beyond-qti-2 0f3d7b96, `custom-operators/algebraic-equivalence.ts`),
 * recorded in docs/spec-readings.md, reading `census-retired-timeback-fallbacks`. A converter
 * writes it into the content (`@qti-pie/processing/alpha/timeback-repairs.ts`).
 *
 * @module
 */
import { algebraicEquivalenceClass } from "#processing/alpha/operators/algebraic-equivalence.ts";
import { copiedAt, isOperatorOf, mapped, placePast } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * Whether a tree holds an element a test passes.
 *
 * @param element - The tree's root.
 * @param test - The test.
 * @returns Whether it does.
 */
const holds = (element: XmlElement, test: (element: XmlElement) => boolean): boolean =>
  test(element) || element.children.some((child) => child.kind === "element" && holds(child, test));

/**
 * A new element in QTI's namespace, at the next place.
 *
 * @param places - The places.
 * @param local - Its local name.
 * @param attributes - Its attributes in no namespace.
 * @param children - Its children.
 * @returns The element.
 */
const newElement = (
  places: Places,
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly XmlNode[],
): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    attributes: Object.entries(attributes).map(([name, value]): XmlAttribute => ({
      local: name,
      namespace: "",
      value,
    })),
    children,
    kind: "element",
    local,
    namespace: qtiNamespace,
    start,
  };
};

/**
 * AlgebraicEquivalence's class, as a set.
 */
const algebraicEquivalenceClasses: ReadonlySet<string> = new Set([algebraicEquivalenceClass]);

/**
 * Fallback `algebraic-equivalence-operands`: AlgebraicEquivalence reads its operands as the old
 * service read them (algebraic-equivalence.ts:121-161, `algebraicEquivalence`). It took the
 * operator's first two child elements and ignored the rest; with fewer than two it was false; and
 * an operand with no one value, NULL among them (an unanswered response, an empty container), made
 * it false, never NULL. So an operator with fewer than two operands is the boolean false; one with
 * more keeps its first two; and the operator stands inside a `qti-and` that is false where either
 * operand is NULL (each tested on a copy of it at new places): `qti-and` is false where any operand
 * is false (QTI 3.0.1, `and`), so the and gives the old verdict where the operator alone would give
 * NULL, and the operator's own where neither is NULL. The two differ under `qti-not` alone: an
 * unanswered response is not equivalent, so `qti-not` of it is true, as the old service graded it.
 * An operator that also writes a `definition` is left as written: the core refuses a class that
 * disagrees with a definition (reading `class-keyed-operators`). An operand holding a custom
 * operator gets no guard and is not copied, so an outside grader inside it is demanded once; its
 * value is never NULL (the reply decoders always answer), so it needs none.
 *
 * @param root - The item.
 * @returns The item, its AlgebraicEquivalence operators NULL-safe and of two operands.
 */
export const algebraicEquivalenceOperands = (root: XmlElement): XmlElement => {
  if (!holds(root, (element) => isOperatorOf(element, algebraicEquivalenceClasses))) {
    return root;
  }

  const places: Places = { next: placePast(root) };

  return mapped(root, (element) => {
    if (
      !isOperatorOf(element, algebraicEquivalenceClasses) ||
      attributeOf(element, "definition") !== undefined
    ) {
      return element;
    }

    const [first, second] = element.children.filter(
      (child): child is XmlElement => child.kind === "element",
    );
    if (first === undefined || second === undefined) {
      return newElement(places, "qti-base-value", { "base-type": "boolean" }, [
        { kind: "text", value: "false" },
      ]);
    }

    const guards = [first, second]
      .filter(
        (operand) =>
          !holds(
            operand,
            (each) => each.namespace === qtiNamespace && each.local === "qti-custom-operator",
          ),
      )
      .map((operand) =>
        newElement(places, "qti-not", {}, [
          newElement(places, "qti-is-null", {}, [copiedAt(operand, places)]),
        ]),
      );

    return newElement(places, "qti-and", {}, [
      ...guards,
      { ...element, children: [first, second] },
    ]);
  });
};
