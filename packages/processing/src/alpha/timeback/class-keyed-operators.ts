/**
 * TimeBack's entry over the class-keyed operators TimeBack's old service graded itself:
 * AsyncScore's grader URL refused at compile where the old service refused it ({@link
 * handoffRefusal}; the core hands each attempt off before any rule runs, its entry's `handoff`),
 * and the TimeBack fallback `algebraic-equivalence-operands`, AlgebraicEquivalence's operands read
 * as the old service read them (beyond-qti-2 0f3d7b96, `custom-operators/async-score.ts`,
 * `custom-operators/algebraic-equivalence.ts`), recorded in docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`. TimeBack's entry (`#processing/alpha/timeback.ts`) applies
 * them; nothing else reaches them.
 *
 * @module
 */
import { regex } from "arkregex";
import { algebraicEquivalenceClass } from "#processing/alpha/operators/algebraic-equivalence.ts";
import { asyncScoreClass } from "#processing/alpha/operators/outside-graders.ts";
import { copiedAt, isOperatorOf, mapped, placePast } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import type { Refusal } from "#processing/operators/operator.ts";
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

  const definition = attributeOf(operator, "definition") ?? "";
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
