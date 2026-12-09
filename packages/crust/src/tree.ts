import type { Option } from "effect";

/**
 * The namespace name the `xml` prefix is bound to by definition (Namespaces in XML 1.0, section 3),
 * which an `xml:` attribute is in.
 */
export const XML_NAMESPACE = "http://www.w3.org/XML/1998/namespace";

/**
 * The namespace name the `xmlns` prefix is bound to by definition (Namespaces in XML 1.0, section
 * 3), which every namespace declaration's attribute is in.
 */
export const XMLNS_NAMESPACE = "http://www.w3.org/2000/xmlns/";

/**
 * A parsed XML document: the decode label, the optional declaration, the doctype, comments and
 * processing instructions before the root element, the root itself, and the comments and
 * processing instructions after it.
 *
 * Every crust module reads and writes this one immutable shape, and none of its nodes carries a
 * source position: errors report the line and column instead.
 */
export interface XmlDocument {
  /**
   * The label the bytes were decoded under, exactly as read.
   */
  readonly charset: string;
  readonly declaration: Option.Option<XmlDeclaration>;
  readonly epilog: readonly Misc[];
  /**
   * The document's children before its root element, in document order, the doctype among them
   * where it was written (XML Information Set section 2.1, the document item's [children]).
   *
   * XML 1.0 production [22] lets comments and processing instructions stand both before and after
   * the one document type declaration, so the doctype is a node of this list rather than a field
   * beside it: a document has at most one, and the writer gives the list back in its order.
   */
  readonly prolog: readonly PrologNode[];
  readonly root: Element;
}

/**
 * An XML 1.0 `VersionNum` ([26]): `1.` and digits, as written, which the reader holds it to; the
 * type states its `1.` alone, as a store's text column of that pattern gives it back.
 */
export type XmlVersion = `1.${string}`;

/**
 * An XML declaration's `standalone` value ([32] SDDecl).
 */
export type Standalone = "yes" | "no";

/**
 * An XML declaration whose pseudo-attributes are kept as written, each absent one as `None`, each
 * present one held to its production by the reader: `encoding` to [81] EncName, `standalone` to
 * {@link Standalone} and `version` to {@link XmlVersion}.
 */
export interface XmlDeclaration {
  readonly encoding: Option.Option<string>;
  readonly standalone: Option.Option<Standalone>;
  readonly version: XmlVersion;
}

/**
 * An element with its name parts, its attributes and its children, all in document order.
 *
 * The tree keeps no empty-element form, because canonical XML erases it: the writer emits `<x/>`
 * for every childless element.
 */
export interface Element {
  /**
   * The attributes in document order, namespace declarations included; a declaration's `namespace`
   * is {@link XMLNS_NAMESPACE}.
   */
  readonly attributes: readonly Attribute[];
  readonly children: readonly Child[];
  readonly kind: "element";
  readonly local: string;
  /**
   * The resolved namespace name, or `""` when the element is in no namespace.
   */
  readonly namespace: string;
  /**
   * The namespace prefix, or `""` when the name has none.
   */
  readonly prefix: string;
  readonly qname: string;
}

/**
 * An attribute, or a namespace declaration, with its name parts and its normalized value.
 */
export interface Attribute {
  readonly local: string;
  /**
   * The resolved namespace name, or `""` when the attribute is in no namespace.
   */
  readonly namespace: string;
  /**
   * The namespace prefix, or `""` when the name has none.
   */
  readonly prefix: string;
  readonly qname: string;
  /**
   * The offset in `value` of each unexpanded entity reference, empty when the value holds none.
   */
  readonly references: readonly AttributeReference[];
  /**
   * The value as the parser left it after normalization, an unexpanded entity reference staying in
   * its lexical form `&name;`.
   */
  readonly value: string;
}

/**
 * The position and name of one unexpanded entity reference inside an attribute value.
 */
export interface AttributeReference {
  readonly name: string;
  /**
   * The offset in the attribute's `value` of the reference's `&`.
   */
  readonly offset: number;
}

/**
 * A run of character data, whether written as plain text or as a CDATA section.
 *
 * The canonicalizer and the importer treat both forms as text; `cdata` only lets the writer give
 * the run back in the form it was read.
 */
export interface Text {
  readonly cdata: boolean;
  readonly kind: "text";
  readonly value: string;
}

/**
 * A comment, holding the text between `<!--` and `-->`.
 */
export interface Comment {
  readonly kind: "comment";
  readonly text: string;
}

/**
 * A processing instruction, holding its target and the data that follows it.
 */
export interface Pi {
  readonly data: string;
  readonly kind: "pi";
  readonly target: string;
}

/**
 * A reference to an entity that the document does not declare, kept by name so the writer can give
 * it back as `&name;`.
 */
export interface EntityRef {
  readonly kind: "entityRef";
  readonly name: string;
}

/**
 * Anything an element can contain.
 */
export type Child = Element | Text | Comment | Pi | EntityRef;

/**
 * Anything allowed in the prolog or the epilog of a document, around the root element.
 */
export type Misc = Comment | Pi;

/**
 * A document type declaration, holding its whole `<!DOCTYPE ... >` text verbatim, internal subset
 * included.
 */
export interface Doctype {
  readonly kind: "doctype";
  readonly text: string;
}

/**
 * Anything allowed in the prolog of a document, before the root element: a comment, a processing
 * instruction or the doctype.
 */
export type PrologNode = Misc | Doctype;
