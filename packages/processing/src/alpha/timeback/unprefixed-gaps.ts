/**
 * TimeBack's gaps written in QTI 2's name, read as QTI 3.0.1's (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`; the metis coordinator's ruling of 2026-12-11 on incept's
 * gap-match tables, three items of TimeBack's store). QTI 2.x named a gap match's drop target
 * `gap`; QTI 3.0.1 names it `qti-gap`, its `identifier` in place of `id`, in the same place in the
 * same interaction. Inside a `qti-gap-match-interaction`, a `gap` whose `id` the interaction's
 * response's key names as a gap (the second identifier of one of its directed pairs) is written
 * `qti-gap`, its `id` its `identifier`: the author's key names exactly that gap, so the element is
 * the gap the key grades and nothing is guessed. A `gap` outside every gap match, or one the key
 * does not name, is left as it is. Without the repair no key value names a gap the interaction
 * holds, so `enterableKeys` drops the key and the item never credits an answer.
 *
 * {@link unprefixedGaps} returns the item itself, the same object, where no such gap occurs.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { withChildren } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The gaps of one interaction written in QTI 3.0.1's name, for the item's record.
 */
export interface GapsNamed {
  /**
   * Their identifiers, in document order.
   */
  readonly gaps: readonly string[];
  /**
   * The response the interaction posts.
   */
  readonly response: string;
}

/**
 * An item with its keyed QTI 2 gaps written `qti-gap`, and the record.
 */
export interface UnprefixedGaps {
  readonly named: readonly GapsNamed[];
  readonly root: XmlElement;
}

/**
 * The gaps a response's key names: the second identifier of each directed pair of its correct
 * response.
 *
 * @param declaration - The response's declaration.
 * @returns The gaps.
 */
const keyedGaps = (declaration: XmlElement): ReadonlySet<string> =>
  collapsed(attributeOf(declaration, "base-type") ?? "") === "directedPair"
    ? new Set(
        qtiChildren(declaration)
          .filter((part) => part.local === "qti-correct-response")
          .flatMap((part) => qtiChildren(part).filter((value) => value.local === "qti-value"))
          .flatMap((value) => {
            const [, gap] = collapsed(textOf(value)).split(" ");

            return gap === undefined ? [] : [gap];
          }),
      )
    : new Set();

/**
 * An item with each `gap` of a gap match its key names written `qti-gap`, its `id` its
 * `identifier`, and the record.
 *
 * @param root - The item.
 * @returns The item, and the gaps written per interaction.
 */
export const unprefixedGaps = (root: XmlElement): UnprefixedGaps => {
  const named: GapsNamed[] = [];

  /**
   * An interaction's content with each `gap` the key names written `qti-gap`.
   *
   * @param element - An element inside the interaction.
   * @param keyed - The gaps the key names.
   * @param gaps - The gaps written so far.
   * @returns The element.
   */
  const renamed = (element: XmlElement, keyed: ReadonlySet<string>, gaps: string[]): XmlElement => {
    const id = attributeOf(element, "id");
    if (
      element.namespace === qtiNamespace &&
      element.local === "gap" &&
      id !== undefined &&
      keyed.has(collapsed(id))
    ) {
      gaps.push(collapsed(id));

      return {
        ...element,
        attributes: element.attributes.map((attribute): XmlAttribute =>
          attribute.namespace === "" && attribute.local === "id"
            ? { ...attribute, local: "identifier" }
            : attribute,
        ),
        local: "qti-gap",
      };
    }

    return withChildren(
      element,
      element.children.map((child): XmlNode =>
        child.kind === "element" ? renamed(child, keyed, gaps) : child,
      ),
    );
  };

  /**
   * The tree with every gap match's keyed gaps written.
   *
   * @param element - The tree.
   * @returns It.
   */
  const walk = (element: XmlElement): XmlElement => {
    if (element.namespace === qtiNamespace && element.local === "qti-gap-match-interaction") {
      const response = collapsed(attributeOf(element, "response-identifier") ?? "");
      const declaration = qtiChildren(root).find(
        (child) =>
          child.local === "qti-response-declaration" &&
          collapsed(attributeOf(child, "identifier") ?? "") === response,
      );
      const keyed = declaration === undefined ? new Set<string>() : keyedGaps(declaration);
      const gaps: string[] = [];
      const written = renamed(element, keyed, gaps);
      if (gaps.length > 0) {
        named.push({ gaps, response });
      }

      return written;
    }

    return withChildren(
      element,
      element.children.map((child): XmlNode => (child.kind === "element" ? walk(child) : child)),
    );
  };

  return { named, root: walk(root) };
};
