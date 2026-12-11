/**
 * TimeBack's hottexts and gaps no interaction can take, written out of the content
 * (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`; QTI-service's rulings,
 * 2026-12-11): QTI 3.0.1 makes a choice's identifier its class's alone in the document (reading
 * `choice-identifier-scope`), and a hottext or gap a choice of the interaction that holds it
 * (§5.7.1). TimeBack's store holds three shapes the old service rendered and graded but the core
 * refuses, each a mechanical defect of one generator with a plain intent:
 *
 * - A hottext inside a hottext of the same identifier (`<qti-hottext identifier="A"><qti-hottext
 *   identifier="A">During</qti-hottext></qti-hottext>`): one choice written twice around one word.
 *   The inner one is unwrapped to its content: the child selects the same word, its answer the same
 *   identifier, so every answer grades as before.
 * - A hottext outside every hottext interaction: in the store, a copy of the interaction's sentence
 *   written above it, every word a hottext bearing the interaction's identifiers. Nothing there is
 *   selectable (no interaction posts it), so each is unwrapped to its content: the child sees the
 *   same text, and no answer changes.
 * - A gap outside every gap match interaction: a copy of the interaction's table written above it, or
 *   a marker in feedback ("a comma is needed here (<qti-gap identifier="pos1"/>)"), each repeating
 *   a gap the interaction holds. No answer can fill it, so each is written as a visible blank, a
 *   `span` holding `____`, so the copy and the feedback still show where the gap is.
 *
 * {@link strayChoices} returns the item itself, the same object, where no such shape occurs.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { placePast, withChildren } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * One stray choice repaired, for the item's record.
 */
export interface StrayChoice {
  /**
   * Its identifier, as written.
   */
  readonly identifier: string;
  /**
   * Its place in the item as read.
   */
  readonly place: number;
  /**
   * What became of it: a hottext unwrapped to its content, inside a hottext of its own identifier
   * or outside every hottext interaction; a gap outside every gap match interaction written as a
   * blank.
   */
  readonly repair: "blank-gap" | "nested-hottext" | "outside-hottext";
}

/**
 * An item with its stray choices repaired, and the record of each.
 */
export interface StrayChoices {
  /**
   * Each stray choice repaired, in document order.
   */
  readonly repaired: readonly StrayChoice[];
  /**
   * The item; the item given, the same object, where no choice is stray.
   */
  readonly root: XmlElement;
}

/**
 * Whether an element is QTI's, of a name.
 *
 * @param element - The element.
 * @param local - The name.
 * @returns Whether it is.
 */
const isQti = (element: XmlElement, local: string): boolean =>
  element.namespace === qtiNamespace && element.local === local;

/**
 * An item with each hottext that is outside every hottext interaction, or inside a hottext of its
 * own identifier, replaced by its content, and each gap outside every gap match interaction by a
 * blank.
 *
 * @param root - The item.
 * @returns The item, and the record of each choice repaired.
 */
export const strayChoices = (root: XmlElement): StrayChoices => {
  const repaired: StrayChoice[] = [];
  let next = placePast(root);

  /**
   * An element's children with the stray choices among them repaired, each in its place.
   *
   * @param element - The element.
   * @param inHottexts - Whether a hottext interaction holds the element.
   * @param inGaps - Whether a gap match interaction holds the element.
   * @param around - The identifier of the nearest hottext holding the element, `""` where none
   *   does.
   * @returns The element.
   */
  const walk = (
    element: XmlElement,
    inHottexts: boolean,
    inGaps: boolean,
    around: string,
  ): XmlElement => {
    const children: XmlNode[] = [];
    for (const child of element.children) {
      if (child.kind !== "element") {
        children.push(child);
        continue;
      }

      const hottexts = inHottexts || isQti(child, "qti-hottext-interaction");
      const gaps = inGaps || isQti(child, "qti-gap-match-interaction");
      const identifier = collapsed(attributeOf(child, "identifier") ?? "");
      if (isQti(child, "qti-gap") && !gaps) {
        repaired.push({ identifier, place: child.start, repair: "blank-gap" });
        const start = next;
        next += 1;
        children.push({
          attributes: [],
          children: [{ kind: "text", value: "____" }],
          kind: "element",
          local: "span",
          namespace: qtiNamespace,
          start,
        });
        continue;
      }

      if (isQti(child, "qti-hottext")) {
        const repair = hottexts
          ? identifier === around && around !== ""
            ? "nested-hottext"
            : undefined
          : "outside-hottext";
        const read = walk(child, hottexts, gaps, identifier);
        if (repair === undefined) {
          children.push(read);
        } else {
          repaired.push({ identifier, place: child.start, repair });
          for (const inner of read.children) {
            children.push(inner);
          }
        }

        continue;
      }

      children.push(walk(child, hottexts, gaps, around));
    }

    return withChildren(element, children);
  };

  const written = walk(root, false, false, "");

  return {
    repaired: repaired.toSorted((left, right) => left.place - right.place),
    root: written,
  };
};
