/**
 * The document as the compiler reads it: a structural view of an XML element tree, each element
 * carrying pantry's `start`, which the ledger builds from the document's rows, with the readers of
 * an element's attributes and children that every expression and rule reader shares.
 *
 * @module
 */

/**
 * QTI 3.0.1's namespace, of every element the compiler reads.
 */
export const qtiNamespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An attribute: its local name, its namespace (`""` for none) and its value as normalized.
 */
export interface XmlAttribute {
  readonly local: string;
  readonly namespace: string;
  readonly value: string;
}

/**
 * Character data.
 */
export interface XmlText {
  readonly kind: "text";
  readonly value: string;
}

/**
 * What an element holds that the compiler skips: a comment, a processing instruction. An unexpanded
 * entity reference is character data, its reference as written (`&name;`), as the string value
 * pantry's database judges reads it.
 */
interface XmlOther {
  readonly kind: "comment" | "pi";
}

/**
 * An element: its name, attributes in document order, children in document order, and its start.
 */
export interface XmlElement {
  readonly attributes: readonly XmlAttribute[];
  readonly children: readonly XmlNode[];
  readonly kind: "element";
  readonly local: string;
  readonly namespace: string;
  /**
   * The element's place: pantry's `Node.start`, its pre-order position among its document's nodes
   * (the document at 0), read from the rows the document is stored as. Every place the package
   * names (a refusal's, a recorded operator's demand and its answer's key) is this number, so the
   * package and the ledger number a document one way, by construction.
   */
  readonly start: number;
}

/**
 * Anything an element holds.
 */
export type XmlNode = XmlElement | XmlOther | XmlText;

/**
 * The value of an attribute in no namespace, as written.
 *
 * @param element - The element.
 * @param name - The attribute's local name.
 * @returns Its value, or `undefined` when the element does not write it.
 */
export const attributeOf = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((attribute) => attribute.namespace === "" && attribute.local === name)
    ?.value;

/**
 * The element children in QTI's namespace, in document order.
 *
 * @param element - The element.
 * @returns Its QTI element children.
 */
export const qtiChildren = (element: XmlElement): readonly XmlElement[] =>
  element.children.filter(
    (child): child is XmlElement => child.kind === "element" && child.namespace === qtiNamespace,
  );

/**
 * An element's character data, every text child joined in order.
 *
 * @param element - The element.
 * @returns Its text.
 */
export const textOf = (element: XmlElement): string =>
  element.children.map((child) => (child.kind === "text" ? child.value : "")).join("");
