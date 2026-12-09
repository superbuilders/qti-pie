/**
 * Where a dated TimeBack fallback's new elements stand: past every place of the tree it reads, so
 * no place the item names moves or is shared.
 *
 * @module
 */
import type { XmlElement } from "#processing/xml.ts";

/**
 * The last place of a tree's elements: the largest `start` among them, of every namespace (MathML's
 * and any other's among them).
 *
 * @param element - The tree's root.
 * @returns The place.
 */
const lastElementPlace = (element: XmlElement): number =>
  element.children.reduce(
    (last, child) => Math.max(last, child.kind === "element" ? lastElementPlace(child) : 0),
    element.start,
  );

/**
 * The number of a tree's nodes below its root, of every kind: an element's place is its pre-order
 * position among them, so no node pantry numbered has a place past its root's by more.
 *
 * @param element - The tree's root.
 * @returns The number.
 */
const nodeCount = (element: XmlElement): number =>
  element.children.reduce(
    (count, child) => count + 1 + (child.kind === "element" ? nodeCount(child) : 0),
    0,
  );

/**
 * The last place a tree holds: past its last element's, the place of the last node pantry numbered
 * (it numbers text and other nodes too), and its last element's where an earlier fallback dropped
 * nodes, so the count of those left falls short of the places they hold.
 *
 * @param root - The tree's root.
 * @returns The place.
 */
export const lastPlace = (root: XmlElement): number =>
  Math.max(lastElementPlace(root), root.start + nodeCount(root));
