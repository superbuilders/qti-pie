/**
 * The TimeBack repair `algebraic-equivalence-operands`: AlgebraicEquivalence's operands written as
 * the old service read them (beyond-qti-2 0f3d7b96, `custom-operators/algebraic-equivalence.ts`),
 * recorded in docs/spec-readings.md, reading `census-retired-timeback-fallbacks`. A converter
 * writes it into the content (`@qti-pie/processing/alpha/timeback-repairs.ts`).
 *
 * @module
 */
import { algebraicEquivalenceClass } from "#processing/alpha/operators/algebraic-equivalence.ts";
import {
  copiedAt,
  isOperatorOf,
  placePast,
  withChildren,
} from "#processing/alpha/timeback/tree.ts";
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
 * Whether two trees hold the same content, their places aside: a guard's copy of an operand stands
 * at new places.
 *
 * @param left - One tree.
 * @param right - The other.
 * @returns Whether they do.
 */
const sameContent = (left: XmlNode, right: XmlNode): boolean => {
  if (left.kind !== "element" || right.kind !== "element") {
    return (
      left.kind === right.kind &&
      (left.kind !== "text" || (right.kind === "text" && left.value === right.value))
    );
  }

  return (
    left.namespace === right.namespace &&
    left.local === right.local &&
    left.attributes.length === right.attributes.length &&
    left.attributes.every((attribute, at) => {
      const other = right.attributes[at];

      return (
        other !== undefined &&
        attribute.namespace === other.namespace &&
        attribute.local === other.local &&
        attribute.value === other.value
      );
    }) &&
    left.children.length === right.children.length &&
    left.children.every((child, at) => {
      const other = right.children[at];

      return other !== undefined && sameContent(child, other);
    })
  );
};

/**
 * Whether an element is QTI's, of a name, with only element children of some.
 *
 * @param element - The element.
 * @param local - The name.
 * @returns Its element children, where it is that element; else `undefined`.
 */
const qtiElementsOf = (element: XmlNode, local: string): readonly XmlElement[] | undefined =>
  element.kind === "element" && element.namespace === qtiNamespace && element.local === local
    ? element.children.filter((child): child is XmlElement => child.kind === "element")
    : undefined;

/**
 * Whether an element is the form this fallback writes, so a second application leaves it: a
 * `qti-and` of guards, each `qti-not` of `qti-is-null` of a copy of one of the operands in their
 * order (the operands held no custom operator when it was written, but a later repair may have
 * wrapped both the operand and its copy alike), then the AlgebraicEquivalence operator of two
 * operands.
 *
 * @param element - The element.
 * @returns Whether it is.
 */
const isGuardedEquivalence = (element: XmlElement): boolean => {
  const held = qtiElementsOf(element, "qti-and");
  const operator = held?.at(-1);
  if (
    held === undefined ||
    operator === undefined ||
    !isOperatorOf(operator, algebraicEquivalenceClasses) ||
    attributeOf(operator, "definition") !== undefined
  ) {
    return false;
  }

  const operands = operator.children.filter(
    (child): child is XmlElement => child.kind === "element",
  );
  const guards = held.slice(0, -1);
  let matched = 0;
  for (const operand of operands) {
    const guard = guards[matched];
    const [isNull] = guard === undefined ? [] : (qtiElementsOf(guard, "qti-not") ?? []);
    const [copy] = isNull === undefined ? [] : (qtiElementsOf(isNull, "qti-is-null") ?? []);
    if (copy !== undefined && sameContent(copy, operand)) {
      matched += 1;
    }
  }

  return operands.length === 2 && matched === guards.length;
};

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
 * value is never NULL (the reply decoders always answer), so it needs none. An operator already in
 * that form is left, so a second application changes nothing.
 *
 * @param root - The item.
 * @returns The item, its AlgebraicEquivalence operators NULL-safe and of two operands.
 */
export const algebraicEquivalenceOperands = (root: XmlElement): XmlElement => {
  if (!holds(root, (element) => isOperatorOf(element, algebraicEquivalenceClasses))) {
    return root;
  }

  const places: Places = { next: placePast(root) };

  const repaired = (element: XmlElement): XmlElement => {
    if (isGuardedEquivalence(element)) {
      return element;
    }

    const children = element.children.map((child): XmlNode =>
      child.kind === "element" ? repaired(child) : child,
    );

    return guardedOperator(withChildren(element, children));
  };

  const guardedOperator = (element: XmlElement): XmlElement => {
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
  };

  return repaired(root);
};
