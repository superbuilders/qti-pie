/**
 * The dated TimeBack fallback `choice-scope` (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): an item whose Inline Choice interactions repeat a choice's
 * identifier across interactions (A, B and C in every gap) reads each later bearer under a name of
 * its own interaction. The core holds a choice's identifier to its document (reading
 * `choice-identifier-scope`); TimeBack's old service read choices per interaction, and every
 * request posts the per-interaction identifiers, so the stored item cannot be renamed. The fallback
 * reads the item and the posted response alike, in memory: {@link scopeChoices} renames each
 * repeated identifier of a later interaction to {@link scopedChoice}`(response, identifier)`, and
 * {@link postedChoice} maps a posted identifier to the name its interaction's compiled choices hold,
 * so the two sides agree by construction: the new name is a function of the response and the old
 * identifier alone, and a posted identifier is renamed exactly where its interaction holds that
 * name and not the identifier itself.
 *
 * The item is left as it is where a reference to a renamed response cannot be rewritten safely: a
 * repeat inside one interaction, a response not declared of base type identifier, a new name an
 * identifier of the item already bears, or a read of the response other than its declaration,
 * `qti-correct`, `qti-default`, `qti-map-response`, and a `qti-variable` under `qti-is-null`,
 * `qti-match` or `qti-member` beside identifier literals or the response's own correct value.
 *
 * @module
 */
import type { CompiledItem } from "#processing/program.ts";
import { qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The name a repeated choice identifier takes in its interaction: an NCName, since a response's
 * identifier and a choice's are.
 *
 * @param response - The interaction's response.
 * @param identifier - The choice's identifier, as stored.
 * @returns Its name.
 */
export const scopedChoice = (response: string, identifier: string): string =>
  `tbdup.${response}.${identifier}`;

/**
 * Each renamed response's renames: the stored identifier to its new name.
 */
type Renames = ReadonlyMap<string, ReadonlyMap<string, string>>;

/**
 * The value of an element's attribute in no namespace, trimmed.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value.
 */
const attribute = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value.trim();

/**
 * Whether an element is QTI's of a local name.
 *
 * @param element - The element.
 * @param local - The name.
 * @returns Whether it is.
 */
const isQti = (element: XmlElement, local: string): boolean =>
  element.namespace === qtiNamespace && element.local === local;

/**
 * An element's element children.
 *
 * @param element - The element.
 * @returns Its element children.
 */
const elementsIn = (element: XmlElement): readonly XmlElement[] =>
  element.children.filter((child): child is XmlElement => child.kind === "element");

/**
 * The parent of a tree's root: none.
 */
const noParent: XmlElement | undefined = undefined;

/**
 * The renames of an element outside every renamed interaction and declaration: none.
 */
const noScope: ReadonlyMap<string, string> | undefined = undefined;

/**
 * Every element of a tree, in document order, with its parent.
 *
 * @param root - The tree's root.
 * @returns Each element and its parent.
 */
const walk = (
  root: XmlElement,
): readonly { readonly element: XmlElement; readonly parent: XmlElement | undefined }[] => {
  const out: { readonly element: XmlElement; readonly parent: XmlElement | undefined }[] = [];
  const visit = (element: XmlElement, parent: XmlElement | undefined): void => {
    out.push({ element, parent });
    for (const child of elementsIn(element)) {
      visit(child, element);
    }
  };
  visit(root, noParent);

  return out;
};

/**
 * An element's text, trimmed.
 *
 * @param element - The element.
 * @returns Its text.
 */
const textIn = (element: XmlElement): string =>
  element.children
    .map((child) => (child.kind === "text" ? child.value : ""))
    .join("")
    .trim();

/**
 * Whether an operand beside a renamed response's `qti-variable` is one the rename reads: an
 * identifier literal, a container of them, or the response's own correct value.
 *
 * @param operand - The operand.
 * @param response - The response.
 * @returns Whether it is.
 */
const rewritable = (operand: XmlElement, response: string): boolean => {
  if (isQti(operand, "qti-base-value")) {
    return attribute(operand, "base-type") === "identifier";
  }

  if (isQti(operand, "qti-multiple") || isQti(operand, "qti-ordered")) {
    return elementsIn(operand).every((each) => rewritable(each, response));
  }

  return (
    (isQti(operand, "qti-correct") || isQti(operand, "qti-variable")) &&
    attribute(operand, "identifier") === response
  );
};

/**
 * Whether every read of each renamed response is one the rename rewrites, its declaration is of
 * base type identifier, and no identifier of the item is a new name.
 *
 * @param elements - The item's elements, with their parents.
 * @param renames - The renames.
 * @returns Whether it is.
 */
const safe = (
  elements: readonly { readonly element: XmlElement; readonly parent: XmlElement | undefined }[],
  renames: Renames,
): boolean => {
  const names = new Set([...renames.values()].flatMap((each) => [...each.values()]));

  return elements.every(({ element, parent }) => {
    const identifier = attribute(element, "identifier");
    if (identifier === undefined) {
      return true;
    }

    if (names.has(identifier)) {
      return false;
    }

    if (!renames.has(identifier)) {
      return true;
    }

    if (isQti(element, "qti-response-declaration")) {
      return attribute(element, "base-type") === "identifier";
    }

    if (
      isQti(element, "qti-correct") ||
      isQti(element, "qti-default") ||
      isQti(element, "qti-map-response")
    ) {
      return true;
    }

    if (!isQti(element, "qti-variable") || parent === undefined) {
      return false;
    }

    return (
      isQti(parent, "qti-is-null") ||
      ((isQti(parent, "qti-match") || isQti(parent, "qti-member")) &&
        elementsIn(parent).every((operand) => rewritable(operand, identifier)))
    );
  });
};

/**
 * The renames an item's repeated Inline Choice identifiers take, or none where it repeats none or
 * none can be renamed safely.
 *
 * @param root - The item.
 * @returns The renames.
 */
const renamesOf = (root: XmlElement): Renames | undefined => {
  const elements = walk(root);
  const seen = new Set<string>();
  const responses = new Set<string>();
  const renames = new Map<string, ReadonlyMap<string, string>>();
  for (const { element } of elements) {
    if (!isQti(element, "qti-inline-choice-interaction")) {
      continue;
    }

    const response = attribute(element, "response-identifier") ?? "";
    const ids = walk(element)
      .filter(({ element: each }) => isQti(each, "qti-inline-choice"))
      .map(({ element: each }) => attribute(each, "identifier") ?? "");
    if (response === "" || responses.has(response) || new Set(ids).size !== ids.length) {
      return undefined;
    }

    responses.add(response);

    const repeated = ids.filter((id) => seen.has(id));
    if (repeated.length > 0) {
      renames.set(response, new Map(repeated.map((id) => [id, scopedChoice(response, id)])));
    }

    for (const id of ids) {
      seen.add(id);
    }
  }

  return renames.size > 0 && safe(elements, renames) ? renames : undefined;
};

/**
 * An element whose text, trimmed, a rename names, renamed.
 *
 * @param element - The element.
 * @param renames - The response's renames.
 * @returns The element.
 */
const renamedText = (element: XmlElement, renames: ReadonlyMap<string, string>): XmlElement => {
  const renamed = renames.get(textIn(element));

  return renamed === undefined
    ? element
    : { ...element, children: [{ kind: "text", value: renamed }] };
};

/**
 * An element with an attribute in no namespace renamed where a rename names its value.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @param renames - The renames.
 * @returns The element.
 */
const renamedAttribute = (
  element: XmlElement,
  name: string,
  renames: ReadonlyMap<string, string>,
): XmlElement => ({
  ...element,
  attributes: element.attributes.map((each): XmlAttribute => {
    const renamed =
      each.namespace === "" && each.local === name ? renames.get(each.value.trim()) : undefined;

    return renamed === undefined ? each : { ...each, value: renamed };
  }),
});

/**
 * The response a `qti-match` or `qti-member` compares, where one of its operands is a renamed
 * response's `qti-variable`.
 *
 * @param element - The element.
 * @param renames - Every rename.
 * @returns The response's renames, or none.
 */
const comparedRenames = (
  element: XmlElement,
  renames: Renames,
): ReadonlyMap<string, string> | undefined => {
  if (!isQti(element, "qti-match") && !isQti(element, "qti-member")) {
    return undefined;
  }

  const variable = elementsIn(element).find(
    (each) => isQti(each, "qti-variable") && renames.has(attribute(each, "identifier") ?? ""),
  );

  return variable === undefined ? undefined : renames.get(attribute(variable, "identifier") ?? "");
};

/**
 * A literal operand, or a container of them, renamed.
 *
 * @param operand - The operand.
 * @param renames - The response's renames.
 * @returns The operand.
 */
const renamedLiteral = (operand: XmlElement, renames: ReadonlyMap<string, string>): XmlElement => {
  if (isQti(operand, "qti-base-value")) {
    return renamedText(operand, renames);
  }

  return isQti(operand, "qti-multiple") || isQti(operand, "qti-ordered")
    ? {
        ...operand,
        children: operand.children.map((child): XmlNode =>
          child.kind === "element" ? renamedLiteral(child, renames) : child,
        ),
      }
    : operand;
};

/**
 * A tree with its renamed responses' choices, declared values and compared literals renamed.
 *
 * @param element - The tree's root.
 * @param renames - Every rename.
 * @param scope - The renames of the interaction or declaration the element stands in, if any.
 * @returns The tree.
 */
const rewritten = (
  element: XmlElement,
  renames: Renames,
  scope: ReadonlyMap<string, string> | undefined,
): XmlElement => {
  const own =
    isQti(element, "qti-inline-choice-interaction") || isQti(element, "qti-response-declaration")
      ? renames.get(
          attribute(
            element,
            isQti(element, "qti-response-declaration") ? "identifier" : "response-identifier",
          ) ?? "",
        )
      : scope;
  const compared = comparedRenames(element, renames);
  const children = element.children.map((child): XmlNode => {
    if (child.kind !== "element") {
      return child;
    }

    return compared === undefined
      ? rewritten(child, renames, own)
      : renamedLiteral(child, compared);
  });
  const next = { ...element, children };
  if (own === undefined) {
    return next;
  }

  if (isQti(element, "qti-inline-choice")) {
    return renamedAttribute(next, "identifier", own);
  }

  if (isQti(element, "qti-map-entry")) {
    return renamedAttribute(next, "map-key", own);
  }

  return isQti(element, "qti-value") ? renamedText(next, own) : next;
};

/**
 * An item read with each repeated Inline Choice identifier of a later interaction under its
 * interaction's name ({@link scopedChoice}); the item as it is where it repeats none or no rename
 * is safe.
 *
 * @param root - The item.
 * @returns The item.
 */
export const scopeChoices = (root: XmlElement): XmlElement => {
  const renames = renamesOf(root);

  return renames === undefined ? root : rewritten(root, renames, noScope);
};

/**
 * The identifier a posted choice reads as: its interaction's name for it
 * ({@link scopedChoice}) where the compiled item's Inline Choice interaction for the response holds
 * that name and not the identifier as posted; else the identifier as posted.
 *
 * @param item - The compiled item.
 * @param response - The response.
 * @param posted - The identifier, as posted.
 * @returns The identifier to read.
 */
export const postedChoice = (item: CompiledItem, response: string, posted: string): string => {
  const interaction = item.interactions.find(
    (each) => each.kind === "inline-choice" && each.response === response,
  );
  const held =
    interaction?.kind === "inline-choice"
      ? new Set(interaction.choices.map((choice) => choice.identifier))
      : undefined;
  const scoped = scopedChoice(response, posted.trim());

  return held !== undefined && !held.has(posted.trim()) && held.has(scoped) ? scoped : posted;
};
