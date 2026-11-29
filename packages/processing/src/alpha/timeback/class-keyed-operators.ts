/**
 * The dated TimeBack fallbacks of the class-keyed operators TimeBack's old service graded itself:
 * AsyncScore's hand-off (`async-score-handoff`, with its grader URL refused at compile where the
 * old service refused it, {@link handoffRefusal}) and AlgebraicEquivalence's operands
 * (`algebraic-equivalence-operands`), each the old service's reading (beyond-qti-2 0f3d7b96,
 * `custom-operators/async-score.ts`, `custom-operators/algebraic-equivalence.ts`), recorded in
 * docs/spec-readings.md, reading `dated-timeback-fallbacks`. TimeBack's entry
 * (`#processing/alpha/timeback.ts`) applies them; nothing else reaches them.
 *
 * @module
 */
import { regex } from "arkregex";
import { algebraicEquivalenceClass } from "#processing/alpha/operators/algebraic-equivalence.ts";
import { asyncScoreClass } from "#processing/alpha/operators/outside-graders.ts";
import type { Refusal } from "#processing/operators/operator.ts";
import { qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The value of an element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @returns Its value, as written.
 */
const attribute = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

/**
 * A tree with every element a function maps mapped, children first.
 *
 * @param element - The tree's root.
 * @param map - The function: the element, its children mapped, or the element as it is.
 * @returns The tree.
 */
const mapped = (element: XmlElement, map: (element: XmlElement) => XmlElement): XmlElement =>
  map({
    ...element,
    children: element.children.map((child): XmlNode =>
      child.kind === "element" ? mapped(child, map) : child,
    ),
  });

/**
 * Whether an element is a QTI `qti-custom-operator` of one of some classes.
 *
 * @param element - The element.
 * @param classes - The classes.
 * @returns Whether it is.
 */
const isOperatorOf = (element: XmlElement, classes: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace &&
  element.local === "qti-custom-operator" &&
  classes.has(attribute(element, "class") ?? "");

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
 * The first element of a tree, in document order, a test passes.
 *
 * @param element - The tree's root.
 * @param test - The test.
 * @returns The element, where one does.
 */
const firstHeld = (
  element: XmlElement,
  test: (element: XmlElement) => boolean,
): XmlElement | undefined => {
  if (test(element)) {
    return element;
  }

  for (const child of element.children) {
    const found = child.kind === "element" ? firstHeld(child, test) : undefined;
    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
};

/**
 * The place past a tree's last start, where new elements stand, counted up.
 */
interface Places {
  next: number;
}

/**
 * The places past a tree's last start.
 *
 * @param root - The tree.
 * @returns The places.
 */
const placesPast = (root: XmlElement): Places => {
  let last = root.start;
  const visit = (element: XmlElement): void => {
    last = Math.max(last, element.start);
    for (const child of element.children) {
      if (child.kind === "element") {
        visit(child);
      }
    }
  };
  visit(root);

  return { next: last + 1 };
};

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
 * A copy of a tree at new places, so no place is held twice.
 *
 * @param element - The tree.
 * @param places - The places.
 * @returns The copy.
 */
const copiedAt = (element: XmlElement, places: Places): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    ...element,
    children: element.children.map((child): XmlNode =>
      child.kind === "element" ? copiedAt(child, places) : child,
    ),
    start,
  };
};

/**
 * AsyncScore's class, as a set.
 */
const asyncScoreClasses: ReadonlySet<string> = new Set([asyncScoreClass]);

/**
 * A grader's URL: `https://`, a host name of two or more labels (the first group), an optional
 * port (the second), an optional path, query and fragment without white space or backslashes.
 */
const graderUrl = regex(
  "^[hH][tT][tT][pP][sS]://([A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)+)(?::(\\d{1,5}))?(?:[/?#][^\\s\\\\]*)?$",
);

/**
 * A host label an IP address spells: decimal or hexadecimal digits.
 */
const numericLabel = regex("^(?:0[xX][0-9A-Fa-f]*|\\d+)$");

/**
 * AlgebraicEquivalence's class, as a set.
 */
const algebraicEquivalenceClasses: ReadonlySet<string> = new Set([algebraicEquivalenceClass]);

/**
 * Which grader hosts a service hands attempts off to: a test of a host name, lower case, that the
 * host supplies (beyond-qti-2's `ALLOWED_GRADER_HOSTS`, grader-urls.ts), so this repository names
 * no endpoint.
 */
export type GraderHosts = (host: string) => boolean;

/**
 * Why a hand-off's grader URL is refused, where it is: the first AsyncScore in document order
 * writes no `definition`, or one that is not `https://` and a host name (letters, digits and
 * hyphens in two or more dot-separated labels, not every label a number, so no IP address in any
 * spelling, not `localhost`), with an optional port up to 65535 and path, or whose host the
 * service does not hand off to. That refuses every URL the old service refused before it handed
 * off (async-score.ts `asyncGraderUrl`, grader-urls.ts `graderUrlRefusal`: none, no URL, not
 * https, an IP literal, localhost, a host off its list; 422), and the odd forms it took that no
 * grader writes (credentials, white space, a trailing dot, an underscore, a host in brackets or
 * unicode, one label).
 *
 * @param root - The item.
 * @param graderHosts - The hosts the service hands off to.
 * @returns The refusal, where there is one.
 */
export const handoffRefusal = (root: XmlElement, graderHosts: GraderHosts): Refusal | undefined => {
  const operator = firstHeld(root, (element) => isOperatorOf(element, asyncScoreClasses));
  if (operator === undefined) {
    return undefined;
  }

  const definition = attribute(operator, "definition") ?? "";
  const written = graderUrl.exec(definition);
  const host = written?.[1]?.toLowerCase();
  const port = written?.[2] === undefined ? 0 : Number(written[2]);
  const named =
    host !== undefined &&
    port <= 65_535 &&
    host !== "localhost" &&
    !host.split(".").every((label) => numericLabel.test(label)) &&
    graderHosts(host);

  return named
    ? undefined
    : {
        code: "attribute",
        detail: `write the AsyncScore's definition as the https URL of a grader host the service hands off to, not ${JSON.stringify(definition)}`,
        place: operator.start,
      };
};

/**
 * Fallback `async-score-handoff`: an item holding an AsyncScore operator anywhere, reached or not,
 * is its hand-off and nothing else, as the old service graded it (async-score.ts,
 * `asyncScoreHandoff`, which `process.ts:87` runs before it reads the item's rules, binds a
 * response or checks anything else of it): its first AsyncScore in document order names the grader
 * by its `definition`, and every attempt is handed to it. So the item is its root, SCORE declared a
 * single float (the hand-off's reply holds SCORE NULL, whatever the item declares) and a response
 * processing that sets SCORE from that one operator, its `class` and `definition` as written,
 * without operands. An item the core would refuse for any other part of it hands off, as the old
 * one did; a grader URL the old service refused is refused at compile ({@link handoffRefusal}).
 *
 * @param root - The item.
 * @returns The item, only its hand-off where it holds an AsyncScore.
 */
export const asyncScoreHandoff = (root: XmlElement): XmlElement => {
  const operator = firstHeld(root, (element) => isOperatorOf(element, asyncScoreClasses));
  if (operator === undefined) {
    return root;
  }

  const places = placesPast(root);
  const score = newElement(
    places,
    "qti-outcome-declaration",
    { "base-type": "float", cardinality: "single", identifier: "SCORE" },
    [],
  );

  return {
    ...root,
    children: [
      score,
      newElement(places, "qti-response-processing", {}, [
        newElement(places, "qti-set-outcome-value", { identifier: "SCORE" }, [
          { ...operator, children: [] },
        ]),
      ]),
    ],
  };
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
 * disagrees with a definition (reading `class-keyed-operators`).
 *
 * @param root - The item.
 * @returns The item, its AlgebraicEquivalence operators NULL-safe and of two operands.
 */
export const algebraicEquivalenceOperands = (root: XmlElement): XmlElement => {
  if (!holds(root, (element) => isOperatorOf(element, algebraicEquivalenceClasses))) {
    return root;
  }

  const places = placesPast(root);

  return mapped(root, (element) => {
    if (
      !isOperatorOf(element, algebraicEquivalenceClasses) ||
      attribute(element, "definition") !== undefined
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

    // An operand holding a custom operator is not copied, so an outside grader inside it is
    // demanded once; its value is never NULL (the reply decoders always answer), so it needs no
    // guard.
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
