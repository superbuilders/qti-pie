/**
 * What the TimeBack fallbacks share of the tree they read: where a fallback's new elements
 * stand, past every place of the tree, so no place the item names moves or is shared; a tree mapped
 * element by element; and which elements are an operator of some classes.
 *
 * @module
 */
import { attributeOf, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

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
 * The first place past every element's of a tree: where the operand readings and
 * `string-number-comparison` place their new elements, as the core places a published template's
 * elements past the document's. Only an element holds a place a tree carries, so none is shared.
 *
 * @param root - The tree's root.
 * @returns The place.
 */
export const placePast = (root: XmlElement): number => lastElementPlace(root) + 1;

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

/**
 * A tree with every element a function maps mapped, children first; the tree itself where the
 * function maps nothing.
 *
 * @param element - The tree's root.
 * @param map - The function: the element (its children mapped) to its reading, or itself.
 * @returns The tree.
 */
export const mapped = (
  element: XmlElement,
  map: (element: XmlElement) => XmlElement,
): XmlElement => {
  const children = element.children.map((child): XmlNode =>
    child.kind === "element" ? mapped(child, map) : child,
  );
  const changed = children.some((child, index) => child !== element.children[index]);

  return map(changed ? { ...element, children } : element);
};

/**
 * An element with children in place of its own: the element itself, the same object, where each
 * child is its own, so a fallback that rewrites nothing returns what it was given.
 *
 * @param element - The element.
 * @param children - Its children, each its own or rewritten.
 * @returns The element with them.
 */
export const withChildren = (element: XmlElement, children: readonly XmlNode[]): XmlElement =>
  children.length === element.children.length &&
  children.every((child, at) => child === element.children[at])
    ? element
    : { ...element, children };

/**
 * Whether an element is a QTI `qti-custom-operator` of one of some classes.
 *
 * @param element - The element.
 * @param classes - The classes.
 * @returns Whether it is.
 */
export const isOperatorOf = (element: XmlElement, classes: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace &&
  element.local === "qti-custom-operator" &&
  classes.has(attributeOf(element, "class") ?? "");

/**
 * Whether an element is QTI's, of a name.
 *
 * @param element - The element.
 * @param local - The name.
 * @returns Whether it is.
 */
export const isQti = (element: XmlElement, local: string): boolean =>
  element.namespace === qtiNamespace && element.local === local;

/**
 * The place past a tree's last start, where new elements stand, counted up.
 */
export interface Places {
  next: number;
}

/**
 * A copy of a tree at new places, so no place is held twice.
 *
 * @param element - The tree.
 * @param places - The places.
 * @returns The copy.
 */
export const copiedAt = (element: XmlElement, places: Places): XmlElement => {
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
