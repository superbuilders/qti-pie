/**
 * The two readings of a composed tree's nodes the judge and its rules share: an attribute's name as
 * the grammar admits it, and whether a node is an element. They stand apart from the judge
 * (`#qti/grammar/judge.ts`) so its rules (`#qti/grammar/judge-rules.ts`), which the judge imports,
 * read them without importing the judge back.
 *
 * @module
 */
import type { Composed } from "#qti/model/composed.ts";
import type { XdmAttribute, XdmChild, XdmDocumentChild, XdmElement } from "#qti/model/xdm.ts";

/**
 * An attribute's name as the grammar admits it: a closed name's handle, an open name's class.
 *
 * @param attribute - The attribute.
 * @returns The handle or class.
 */
export const attributeNameOf = (attribute: XdmAttribute<Composed>): string =>
  attribute.name._tag === "closed" ? attribute.name.handle : attribute.name._tag;

/**
 * Whether a node is an element of the tree, closed or foreign.
 *
 * @param node - The node.
 * @returns Whether it is.
 */
export const isElement = (
  node: XdmChild<Composed> | XdmDocumentChild<Composed>,
): node is XdmElement<Composed> =>
  node._tag === "element" ||
  node._tag === "foreign-element" ||
  node._tag === "no-namespace-element" ||
  node._tag === "own-namespace-element";
