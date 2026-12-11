/**
 * TimeBack's choices that repeat an identifier within their own interaction, written apart
 * (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`; QTI-service's ruling,
 * 2026-12-11: keep today's grade exactly, invent no key). QTI 3.0.1 makes a choice's identifier its
 * own (§5.7.1); TimeBack's store holds interactions two or more choices of which bear one
 * identifier (`Count dots`, three tiles all `Count dots - up to 10_1`), which the old service
 * rendered and graded by the identifier a child's choice posted, so every copy graded alike.
 *
 * {@link repeatedPoolChoices} renames each copy apart (`X` to `X_1`, `X_2`.. past every identifier
 * the item uses) and keeps every copy equivalent wherever the old identifier was compared, where
 * that is exact:
 *
 * - An identifier the item names nowhere else (no key, mapping, literal, feedback or group names it):
 *   the copies are renamed, and nothing else changes. No answer naming it was ever credited, and
 *   none naming a copy is now.
 * - An identifier a single identifier response's key or mapping names, the response compared only by
 *   `match_correct` or by matches with its key or a literal: the key names the first copy, each
 *   mapping entry is repeated per copy with the same value, and each match becomes membership in
 *   the copies, the template written out as its rules. A child choosing any copy is credited as
 *   before.
 *
 * Anything else (a multiple response, whose copies would count apart where the old identifier
 * counted once; a pair; a comparison other than a match) is listed and left, so `choiceIdentity`
 * refuses the item as before. The item is returned itself, the same object, where no choice
 * repeats in its own interaction or every repeat is listed.
 *
 * @module
 */
import { regex } from "arkregex";
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { publishedTemplate } from "#processing/compile/document.ts";
import { copiedAt, placePast, withChildren } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * One identifier written apart, for the item's record.
 */
export interface ChoicesApart {
  /**
   * How its copies were kept equivalent: named nowhere else, or keyed and compared by membership.
   */
  readonly equivalence: "keyed" | "unnamed";
  /**
   * The identifier the copies bore.
   */
  readonly from: string;
  /**
   * The response the interaction posts.
   */
  readonly response: string;
  /**
   * The copies' new identifiers, in document order.
   */
  readonly to: readonly string[];
}

/**
 * An identifier left repeated: why no rename keeps every grade.
 */
export interface ChoicesListed {
  readonly detail: string;
  readonly identifier: string;
  readonly place: number;
  readonly response: string;
}

/**
 * An item with its repeated choices written apart, and the record.
 */
export interface RepeatedPoolChoices {
  readonly apart: readonly ChoicesApart[];
  readonly listed: readonly ChoicesListed[];
  readonly root: XmlElement;
}

/**
 * Each interaction whose choices a response names, to its choices' classes.
 */
const pools: Readonly<Record<string, readonly string[]>> = {
  "qti-associate-interaction": ["qti-simple-associable-choice"],
  "qti-choice-interaction": ["qti-simple-choice"],
  "qti-gap-match-interaction": ["qti-gap", "qti-gap-text", "qti-gap-img"],
  "qti-graphic-associate-interaction": ["qti-associable-hotspot"],
  "qti-graphic-gap-match-interaction": ["qti-associable-hotspot", "qti-gap-img", "qti-gap-text"],
  "qti-graphic-order-interaction": ["qti-hotspot-choice"],
  "qti-hotspot-interaction": ["qti-hotspot-choice"],
  "qti-hottext-interaction": ["qti-hottext"],
  "qti-inline-choice-interaction": ["qti-inline-choice"],
  "qti-match-interaction": ["qti-simple-associable-choice"],
  "qti-order-interaction": ["qti-simple-choice"],
};

/**
 * The elements shown where a variable holds their identifier: an identifier there names a value,
 * as a choice's does, where every other element's names a variable or itself. One names a choice
 * only where its outcome is set from the choice's response.
 */
const shownBy: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-modal-feedback",
  "qti-template-block",
  "qti-template-inline",
]);

/**
 * The interactions whose response is one identifier, by their choices.
 */
const identifierPools: ReadonlySet<string> = new Set([
  "qti-choice-interaction",
  "qti-hotspot-interaction",
  "qti-hottext-interaction",
  "qti-inline-choice-interaction",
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
 * An identifier with every character an NCName's later characters cannot hold written `_`.
 *
 * @param identifier - The identifier.
 * @returns It, plain.
 */
const plainName = (identifier: string): string =>
  identifier.replaceAll(regex("[^A-Za-z0-9._-]", "g"), "_");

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
 * The texts an element names an identifier by: a value's or literal's tokens, a mapping key's, a
 * group's, and a non-choice element's identifier.
 *
 * @param element - The element.
 * @returns Its tokens.
 */
const namesIn = (element: XmlElement): readonly string[] => {
  if (element.local === "qti-value" || element.local === "qti-base-value") {
    const text = collapsed(textOf(element));

    return [text, ...text.split(" ")];
  }

  const key = attributeOf(element, "map-key");
  const group = attributeOf(element, "match-group");

  return [
    ...(key === undefined ? [] : [collapsed(key), ...collapsed(key).split(" ")]),
    ...(group === undefined ? [] : collapsed(group).split(" ")),
  ];
};

/**
 * An item with each identifier repeated within one interaction's choices written apart, where an
 * exact rename exists, and the record.
 *
 * @param root - The item.
 * @returns The item, what was written apart, and what was listed.
 */
export const repeatedPoolChoices = (root: XmlElement): RepeatedPoolChoices => {
  const everything = qtiDescendants(root);
  const reserved = new Set(
    everything.flatMap((element) => {
      const identifier = attributeOf(element, "identifier");

      return identifier === undefined ? [] : [collapsed(identifier)];
    }),
  );
  const declarations = new Map(
    qtiChildren(root)
      .filter((child) => child.local === "qti-response-declaration")
      .map((child) => [collapsed(attributeOf(child, "identifier") ?? ""), child] as const),
  );
  const processing = qtiChildren(root).find((child) => child.local === "qti-response-processing");
  const renamed = new Map<XmlElement, string>();
  const keys = new Map<XmlElement, string>();
  const entries = new Map<XmlElement, readonly string[]>();
  const memberships = new Map<string, Map<string, readonly string[]>>();
  const apart: ChoicesApart[] = [];
  const listed: ChoicesListed[] = [];
  let writeTemplate = false;

  for (const interaction of everything) {
    const classes = pools[interaction.local];
    if (classes === undefined) {
      continue;
    }

    const response = collapsed(attributeOf(interaction, "response-identifier") ?? "");
    for (const local of classes) {
      const byIdentifier = new Map<string, XmlElement[]>();
      for (const choice of qtiDescendants(interaction).filter((each) => each.local === local)) {
        const identifier = collapsed(attributeOf(choice, "identifier") ?? "");
        byIdentifier.set(identifier, [...(byIdentifier.get(identifier) ?? []), choice]);
      }

      for (const [identifier, copies] of byIdentifier) {
        const [first] = copies;
        if (copies.length < 2 || first === undefined) {
          continue;
        }

        const copySet = new Set<XmlElement>(copies);
        const carriers = new Set(
          everything
            .filter(
              (element) =>
                element.local === "qti-set-outcome-value" &&
                qtiDescendants(element).some(
                  (read) =>
                    read.local === "qti-variable" &&
                    collapsed(attributeOf(read, "identifier") ?? "") === response,
                ),
            )
            .map((element) => collapsed(attributeOf(element, "identifier") ?? "")),
        );
        const naming = everything.filter(
          (element) =>
            !copySet.has(element) &&
            (namesIn(element).includes(identifier) ||
              (shownBy.has(element.local) &&
                carriers.has(collapsed(attributeOf(element, "outcome-identifier") ?? "")) &&
                collapsed(attributeOf(element, "identifier") ?? "") === identifier)),
        );
        const declaration = declarations.get(response);
        const list = (detail: string): void => {
          listed.push({ detail, identifier, place: first.start, response });
        };

        const to = copies.map((_, index) => {
          let minted = `${plainName(identifier)}_${index + 1}`;
          for (let suffix = 2; reserved.has(minted); suffix += 1) {
            minted = `${plainName(identifier)}_${index + 1}_${suffix}`;
          }

          reserved.add(minted);

          return minted;
        });

        if (naming.length > 0) {
          const single =
            declaration !== undefined &&
            identifierPools.has(interaction.local) &&
            collapsed(attributeOf(declaration, "cardinality") ?? "") === "single" &&
            collapsed(attributeOf(declaration, "base-type") ?? "") === "identifier";
          const inDeclaration =
            declaration !== undefined &&
            naming.every((element) => qtiDescendants(declaration).includes(element));
          const template =
            processing === undefined ? undefined : attributeOf(processing, "template");
          const templateName =
            template === undefined ? "" : collapsed(template).replace(regex("\\.xml$"), "");
          const byTemplate =
            processing !== undefined &&
            qtiChildren(processing).length === 0 &&
            (templateName.endsWith("/match_correct") || templateName.endsWith("/map_response")) &&
            response === "RESPONSE";
          if (!single) {
            list(
              `${identifier} is borne by ${copies.length} choices of a response that is not one identifier: its copies would count apart where the old identifier counted once`,
            );
            continue;
          }

          if (!inDeclaration || !byTemplate) {
            list(
              `${identifier} is named outside ${response}'s key and mapping, or ${response} is graded by rules: no membership rewrite is checked exact there`,
            );
            continue;
          }

          for (const element of naming) {
            if (element.local === "qti-value") {
              keys.set(element, to[0] ?? identifier);
            } else if (element.local === "qti-map-entry") {
              entries.set(element, to);
            }
          }

          const keyed = naming.some(
            (element) =>
              element.local === "qti-value" &&
              qtiDescendants(declaration).some(
                (part) =>
                  part.local === "qti-correct-response" && qtiChildren(part).includes(element),
              ),
          );
          if (templateName.endsWith("/match_correct") && keyed) {
            writeTemplate = true;
            const own = memberships.get(response) ?? new Map<string, readonly string[]>();
            own.set(to[0] ?? identifier, to);
            memberships.set(response, own);
          }
        }

        copies.forEach((copy, index) => {
          renamed.set(copy, to[index] ?? identifier);
        });
        apart.push({
          equivalence: naming.length > 0 ? "keyed" : "unnamed",
          from: identifier,
          response,
          to,
        });
      }
    }
  }

  if (renamed.size === 0) {
    return { apart, listed, root };
  }

  const places: Places = { next: placePast(root) };

  /**
   * A match of a response with its key, written as membership in its key's copies.
   *
   * @param element - The element.
   * @returns It, rewritten where it is such a match.
   */
  const asMembership = (element: XmlElement): XmlElement => {
    const [variable, correct] = qtiChildren(element);
    const response = collapsed(attributeOf(variable ?? element, "identifier") ?? "");
    const own = memberships.get(response);
    if (
      element.local !== "qti-match" ||
      variable?.local !== "qti-variable" ||
      correct?.local !== "qti-correct" ||
      own === undefined ||
      collapsed(attributeOf(correct, "identifier") ?? "") !== response
    ) {
      return element;
    }

    const [copies] = own.values();

    return made(places, "qti-member", {}, [
      copiedAt(variable, places),
      made(
        places,
        "qti-multiple",
        {},
        (copies ?? []).map((copy) =>
          made(places, "qti-base-value", { "base-type": "identifier" }, [
            { kind: "text", value: copy },
          ]),
        ),
      ),
    ]);
  };

  /**
   * A tree with every rename, key, entry and membership written.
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

      const repeated = entries.get(child);
      if (repeated !== undefined) {
        for (const copy of repeated) {
          children.push(withAttribute(copiedAt(child, places), "map-key", copy));
        }

        continue;
      }

      let next = written(child);
      const minted = renamed.get(child);
      if (minted !== undefined) {
        next = withAttribute(next, "identifier", minted);
      }

      const key = keys.get(child);
      if (key !== undefined) {
        next = { ...next, children: [{ kind: "text", value: key }] };
      }

      children.push(asMembership(next));
    }

    return withChildren(element, children);
  };

  let repaired = written(root);
  if (writeTemplate && processing !== undefined) {
    const template = publishedTemplate(attributeOf(processing, "template") ?? "");
    const rules =
      template === undefined
        ? []
        : qtiChildren(template).map((rule) => written(copiedAt(rule, places)));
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

  return { apart, listed, root: repaired };
};
