/**
 * TimeBack's responses that several interactions are bound to, bound apart by the converter
 * (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`; QTI-service's rulings,
 * 2026-12-11). QTI 3.0.1 binds each interaction to a response of its own (§5.7: an interaction's
 * `response-identifier`); TimeBack's store holds two shapes that bind one response twice, which the
 * old service graded by the one value a player posted under the identifier (beyond-qti-2 0f3d7b96,
 * `process-response.ts`'s `processResponseBody`: a map of one value per identifier):
 *
 * - A text entry bound to the response a choice interaction posts ("the left side of the diagram
 *   represents the [ ] reactions", the choice beneath it): only the choice's identifier was ever
 *   credited. The text entry is bound to a response of its own, declared a single string with no
 *   key, which nothing scores, so the child sees the same box and choices and the choice alone
 *   decides the grade. The core requires a multi-part item's rules to read every part, so the new
 *   response is read by a condition with no rules, which changes nothing.
 * - Two or more interactions of one kind, offering the same choices, bound to one single response
 *   with one key ("a square has [4] right angles, so it has [4] pairs of perpendicular sides"):
 *   each later interaction is bound to a response of its own, declared as the first with the same
 *   key, and each match of the response with its key requires every one of them to match its own.
 *   The item is credited when every box is correct.
 *
 * A shape the rewrite cannot keep exact (a response read other than by a match with its key, a
 * template other than `match_correct`) is listed and left, so `choiceIdentity` refuses it. The item
 * is returned itself, the same object, where no response is bound twice.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { publishedTemplate } from "#processing/compile/document.ts";
import { copiedAt, placePast, withChildren } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * One response bound apart, for the item's record: a response its later interactions were given
 * copies of, or a text entry given a response nothing scores ({@link ResponseCopied}); or a
 * response the converter renamed by rule alone, which has exactly one new identifier
 * ({@link ResponseRenamed}).
 */
export type ResponseApart = ResponseCopied | ResponseRenamed;

/**
 * A response whose later interactions, or whose text entries, are bound to responses of their own.
 */
export interface ResponseCopied {
  /**
   * How: a text entry given a response nothing scores, or later interactions given responses of
   * their own with the same key, all required.
   */
  readonly kind: "split" | "unscored-text";
  /**
   * The response the interactions were bound to.
   */
  readonly response: string;
  /**
   * The responses the later interactions are bound to now, in document order.
   */
  readonly to: readonly string[];
}

/**
 * A response the converter renamed by a rule alone (QTICONVERT's C-ID-NCNAME): its one interaction
 * is bound to the new identifier, and the old one names nothing in the converted item.
 */
export interface ResponseRenamed {
  readonly kind: "renamed";
  /**
   * The identifier as the source wrote it, the key a recorded answer carries.
   */
  readonly response: string;
  /**
   * The one identifier the converted item binds it to.
   */
  readonly to: readonly [string];
}

/**
 * A response left bound by several interactions: why no rewrite keeps the grade exact.
 */
export interface ResponseListed {
  readonly detail: string;
  readonly response: string;
}

/**
 * An item with its shared responses bound apart, and the record.
 */
export interface SharedResponses {
  readonly apart: readonly ResponseApart[];
  readonly listed: readonly ResponseListed[];
  readonly root: XmlElement;
}

/**
 * The interactions a child types into.
 */
const typed: ReadonlySet<string> = new Set([
  "qti-extended-text-interaction",
  "qti-text-entry-interaction",
]);

/**
 * A tree's QTI elements below its root, in document order.
 *
 * @param root - The root.
 * @returns The elements.
 */
const qtiDescendants = (root: XmlElement): readonly XmlElement[] =>
  qtiChildren(root).flatMap((child) => [child, ...qtiDescendants(child)]);

/**
 * The choices an interaction offers, as one text: each choice's identifier, sorted and joined. Two
 * boxes bound apart take one posted value each; a value one box offers and its sibling does not
 * would refuse the whole answer, so only boxes offering the same choices are split.
 *
 * @param interaction - The interaction.
 * @returns Its offered identifiers.
 */
const offeredOf = (interaction: XmlElement): string =>
  qtiDescendants(interaction)
    .filter((element) => offeredChoices.has(element.local))
    .map((element) => collapsed(attributeOf(element, "identifier") ?? ""))
    .toSorted()
    .join(" ");

/**
 * The elements by which an interaction offers a choice.
 */
const offeredChoices: ReadonlySet<string> = new Set([
  "qti-associable-hotspot",
  "qti-gap",
  "qti-gap-img",
  "qti-gap-text",
  "qti-hotspot-choice",
  "qti-hottext",
  "qti-inline-choice",
  "qti-simple-associable-choice",
  "qti-simple-choice",
]);

/**
 * An element with one attribute in no namespace set.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @param value - Its value.
 * @returns The element.
 */
const withAttribute = (element: XmlElement, name: string, value: string): XmlElement => ({
  ...element,
  attributes: element.attributes.map((attribute): XmlAttribute =>
    attribute.namespace === "" && attribute.local === name ? { ...attribute, value } : attribute,
  ),
});

/**
 * A new QTI element at the next place.
 *
 * @param places - The places.
 * @param local - Its name.
 * @param attributes - Its attributes in no namespace.
 * @param children - Its children.
 * @returns The element.
 */
const made = (
  places: Places,
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly XmlNode[],
): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    attributes: Object.entries(attributes).map(([name, value]) => ({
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
 * Whether an element is a match of a response with its key or a literal: `qti-match` of the
 * response's `qti-variable` and its `qti-correct`, or a `qti-base-value`, in either order.
 *
 * @param element - The element.
 * @param response - The response.
 * @returns Whether it is.
 */
const isKeyMatch = (element: XmlElement, response: string): boolean => {
  const operands = qtiChildren(element);
  const [variable, other] = [
    operands.find((operand) => operand.local === "qti-variable"),
    operands.find((operand) => operand.local !== "qti-variable"),
  ];

  return (
    element.local === "qti-match" &&
    operands.length === 2 &&
    variable !== undefined &&
    other !== undefined &&
    collapsed(attributeOf(variable, "identifier") ?? "") === response &&
    (other.local === "qti-base-value" ||
      (other.local === "qti-correct" &&
        collapsed(attributeOf(other, "identifier") ?? "") === response))
  );
};

/**
 * An item with each response several interactions are bound to bound apart, where an exact
 * rewrite exists, and the record.
 *
 * @param root - The item.
 * @returns The item, what was bound apart, and what was listed.
 */
export const sharedResponses = (root: XmlElement): SharedResponses => {
  const body = qtiChildren(root).find((child) => child.local === "qti-item-body");
  if (body === undefined) {
    return { apart: [], listed: [], root };
  }

  const bound = new Map<string, XmlElement[]>();
  for (const element of qtiDescendants(body)) {
    const response = attributeOf(element, "response-identifier");
    if (element.local.endsWith("-interaction") && response !== undefined) {
      const key = collapsed(response);
      bound.set(key, [...(bound.get(key) ?? []), element]);
    }
  }

  const reserved = new Set(
    [root, ...qtiDescendants(root)].flatMap((element) => {
      const identifier = attributeOf(element, "identifier");

      return identifier === undefined ? [] : [collapsed(identifier)];
    }),
  );
  const mint = (base: string): string => {
    let minted = base;
    for (let suffix = 2; reserved.has(minted); suffix += 1) {
      minted = `${base}_${suffix}`;
    }

    reserved.add(minted);

    return minted;
  };
  const declarationOf = (response: string): XmlElement | undefined =>
    qtiChildren(root).find(
      (child) =>
        child.local === "qti-response-declaration" &&
        collapsed(attributeOf(child, "identifier") ?? "") === response,
    );
  const processing = qtiChildren(root).find((child) => child.local === "qti-response-processing");
  const places: Places = { next: placePast(root) };
  const rebound = new Map<XmlElement, string>();
  const declaredAfter = new Map<XmlElement, XmlElement[]>();
  const required = new Map<string, readonly string[]>();
  const apart: ResponseApart[] = [];
  const listed: ResponseListed[] = [];
  const unscored: string[] = [];
  let writeTemplate = false;

  for (const [response, interactions] of bound) {
    if (interactions.length < 2) {
      continue;
    }

    const declaration = declarationOf(response);
    if (declaration === undefined) {
      listed.push({
        detail: `${response} is bound by several interactions and declared by none`,
        response,
      });
      continue;
    }

    const texts = interactions.filter((element) => typed.has(element.local));
    const others = interactions.filter((element) => !typed.has(element.local));
    if (texts.length > 0 && others.length > 0) {
      const template = processing === undefined ? undefined : attributeOf(processing, "template");
      if (
        processing === undefined ||
        (template !== undefined &&
          (qtiChildren(processing).length > 0 || publishedTemplate(template) === undefined))
      ) {
        listed.push({
          detail: `${response} is bound by a text entry beside a choice, and the item's response processing is no rules a read of a new response can join`,
          response,
        });
        continue;
      }

      writeTemplate ||= template !== undefined;
      const to = texts.map(() => mint(`${response}_typed`));
      texts.forEach((text, index) => {
        rebound.set(text, to[index] ?? response);
      });
      declaredAfter.set(declaration, [
        ...(declaredAfter.get(declaration) ?? []),
        ...to.map((identifier) =>
          made(
            places,
            "qti-response-declaration",
            {
              "base-type": "string",
              cardinality: "single",
              identifier,
            },
            [],
          ),
        ),
      ]);
      for (const identifier of to) {
        unscored.push(identifier);
      }

      apart.push({ kind: "unscored-text", response, to });
    }

    const rest = texts.length > 0 && others.length > 0 ? others : interactions;
    if (rest.length < 2) {
      continue;
    }

    const [first] = rest;
    const keyed = qtiChildren(declaration).some((part) => part.local === "qti-correct-response");
    const template = processing === undefined ? undefined : attributeOf(processing, "template");
    const byTemplate =
      processing !== undefined &&
      qtiChildren(processing).length === 0 &&
      template !== undefined &&
      collapsed(template).replace(".xml", "").endsWith("/match_correct") &&
      response === "RESPONSE";
    const reads = (processing === undefined ? [] : qtiDescendants(processing)).filter(
      (element) =>
        collapsed(attributeOf(element, "identifier") ?? "") === response &&
        element.local !== "qti-set-outcome-value",
    );
    const matches = (processing === undefined ? [] : qtiDescendants(processing)).filter((element) =>
      isKeyMatch(element, response),
    );
    const onlyMatched = reads.every((read) =>
      matches.some((match) => qtiChildren(match).includes(read)),
    );
    if (
      first === undefined ||
      !rest.every((element) => element.local === first.local) ||
      !rest.every((element) => offeredOf(element) === offeredOf(first)) ||
      collapsed(attributeOf(declaration, "cardinality") ?? "") !== "single" ||
      !keyed ||
      !(byTemplate || (reads.length > 0 && onlyMatched))
    ) {
      listed.push({
        detail: `${response} is bound by ${rest.length} interactions that offer different choices, or read other than by a match with its one key`,
        response,
      });
      continue;
    }

    const to = rest.slice(1).map((_, index) => mint(`${response}_${index + 2}`));
    rest.slice(1).forEach((element, index) => {
      rebound.set(element, to[index] ?? response);
    });
    declaredAfter.set(declaration, [
      ...(declaredAfter.get(declaration) ?? []),
      ...to.map((identifier) =>
        withAttribute(copiedAt(declaration, places), "identifier", identifier),
      ),
    ]);
    required.set(response, to);
    writeTemplate ||= byTemplate;
    apart.push({ kind: "split", response, to });
  }

  if (apart.length === 0) {
    return { apart, listed, root };
  }

  /**
   * A match of a split response with its key, written as every part's match with its own.
   *
   * @param element - The element.
   * @returns It, rewritten where it is such a match.
   */
  const everyPart = (element: XmlElement): XmlElement => {
    const variable = qtiChildren(element).find((operand) => operand.local === "qti-variable");
    const other = qtiChildren(element).find((operand) => operand.local !== "qti-variable");
    const response = collapsed(attributeOf(variable ?? element, "identifier") ?? "");
    const parts = required.get(response);
    if (parts === undefined || other === undefined || !isKeyMatch(element, response)) {
      return element;
    }

    return made(places, "qti-and", {}, [
      element,
      ...parts.map((part) =>
        made(places, "qti-match", {}, [
          made(places, "qti-variable", { identifier: part }, []),
          other.local === "qti-correct"
            ? made(places, "qti-correct", { identifier: part }, [])
            : copiedAt(other, places),
        ]),
      ),
    ]);
  };

  /**
   * A tree with every interaction rebound, declaration added and match required.
   *
   * @param element - The tree.
   * @returns It.
   */
  const written = (element: XmlElement): XmlElement => {
    const children: XmlNode[] = [];
    for (const child of element.children) {
      if (child.kind !== "element") {
        children.push(child);
        continue;
      }

      let next = written(child);
      const response = rebound.get(child);
      if (response !== undefined) {
        next = withAttribute(next, "response-identifier", response);
      }

      children.push(everyPart(next));
      for (const added of declaredAfter.get(child) ?? []) {
        children.push(added);
      }
    }

    return withChildren(element, children);
  };

  let repaired = written(root);
  if (writeTemplate && processing !== undefined) {
    const expanded = publishedTemplate(attributeOf(processing, "template") ?? "");
    const rules =
      expanded === undefined
        ? []
        : qtiChildren(expanded).map((rule) => written(copiedAt(rule, places)));
    repaired = withChildren(
      repaired,
      repaired.children.map((child): XmlNode =>
        child.kind === "element" && child.start === processing.start
          ? {
              ...child,
              attributes: child.attributes.filter(
                (attribute) => attribute.namespace !== "" || attribute.local !== "template",
              ),
              children: rules,
            }
          : child,
      ),
    );
  }

  if (unscored.length > 0 && processing !== undefined) {
    repaired = withChildren(
      repaired,
      repaired.children.map((child): XmlNode =>
        child.kind === "element" && child.start === processing.start
          ? {
              ...child,
              children: [
                ...child.children,
                ...unscored.map((response) =>
                  made(places, "qti-response-condition", {}, [
                    made(places, "qti-response-if", {}, [
                      made(places, "qti-is-null", {}, [
                        made(places, "qti-variable", { identifier: response }, []),
                      ]),
                    ]),
                  ]),
                ),
              ],
            }
          : child,
      ),
    );
  }

  return { apart, listed, root: repaired };
};

/**
 * A recorded answer's texts as the item bound apart reads them: each response split apart posts
 * its text, or texts, to each response its later interactions are bound to now, as TimeBack's
 * player posted one value under the one identifier every box was bound to and the old service
 * matched that value for the item. A response given a text entry nothing scores is left unposted.
 * A response renamed by rule has its text moved to its new identifier, and none left under the old
 * one, which the converted item does not declare. Every text is read from the answer as recorded,
 * so two renames that trade identifiers trade their texts. The answer given is not changed: a new
 * one is returned.
 *
 * @param apart - The responses bound apart, as {@link sharedResponses} recorded them.
 * @param posted - Each response's text, or texts, by identifier, as recorded.
 * @returns The answer, bound apart.
 */
export const apartAnswers = (
  apart: readonly ResponseApart[],
  posted: Readonly<Record<string, string | readonly string[]>>,
): Readonly<Record<string, string | readonly string[]>> => {
  const given = (response: string) =>
    Object.hasOwn(posted, response) ? posted[response] : undefined;
  const copies = apart.flatMap(({ kind, response, to }) => {
    const value = kind === "unscored-text" ? undefined : given(response);

    return value === undefined ? [] : to.map((each) => [each, value] as const);
  });
  const moved = new Set(
    apart.flatMap(({ kind, response }) =>
      kind === "renamed" && given(response) !== undefined ? [response] : [],
    ),
  );

  return copies.length === 0
    ? posted
    : {
        ...Object.fromEntries(Object.entries(posted).filter(([response]) => !moved.has(response))),
        ...Object.fromEntries(copies),
      };
};
