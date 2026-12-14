/**
 * Alpha's attribute law over an authored item (spec reading `response-domain`, its law
 * `non-qti-attribute`): every attribute of every element is one QTI 3.0.1 defines there. On a QTI
 * element that is an attribute the declaration that governs it declares (the ASI XSD's tables, as
 * securing reads them, `#plate/validate/governing.ts`), XML Schema's allowances and instance
 * attributes, an attribute in XML's own namespace (`xml:lang`, `xml:base`), the shared vocabulary's
 * `data-qti-aria-*` and `data-qti-a11y-content-role` (reading `shared-vocabulary-data-attributes`),
 * and a portable custom interaction's `data-*` properties, which QTI's PCI configuration defines.
 * On an element of a language QTI embeds (MathML, SSML), it is any attribute but a `data-*` one in
 * no namespace and one in a namespace other than the element's own, XML's, XLink's, XML Schema
 * instance's and XMLNS's.
 *
 * So an author's `data-grading-mode`, a `standards` an element does not declare and a foreign
 * namespace's attribute are each refused, whatever element holds them. The law is a profile of new
 * content: pantry admits and stores every valid `data-*` (reading `data-attribute-name`), and a
 * live item that carries one is graded as written.
 *
 * @module
 */
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
import {
  qtiNamespace,
  walk,
  xmlNamespace,
  xmlnsNamespace,
  xsiNamespace,
} from "#plate/document/source.ts";
import type { SourceAttribute, SourceDocument } from "#plate/document/source.ts";
import {
  attributeName,
  governingTables,
  isAllowance,
  isInstanceAttribute,
} from "#plate/validate/governing.ts";
import type { ContentTable } from "#plate/validate/governing.ts";
import { tables } from "#plate/validate/tables.ts";
import { isSharedVocabulary } from "#plate/vocabulary.ts";

/**
 * XLink's namespace, whose `href` a MathML element may carry.
 */
const xlinkNamespace = "http://www.w3.org/1999/xlink";

/**
 * The element whose `data-*` attributes are the properties its module is handed (the PCI
 * configuration object: "all of the key/value pairs from the data- attributes set on the
 * qti-portable-custom-interaction").
 */
const propertiesElement = "qti-portable-custom-interaction";

/**
 * An attribute QTI does not define where it stands: its element's path and its name.
 */
export interface NonQtiAttribute {
  readonly attribute: string;
  readonly path: string;
}

/**
 * Whether a QTI element's attribute is one QTI defines there.
 *
 * @param local - The element's local name.
 * @param table - The table that governs the element, none where no declaration does.
 * @param attribute - The attribute.
 * @returns Whether it is.
 */
const definedOnQti = (
  local: string,
  table: ContentTable | undefined,
  attribute: SourceAttribute,
): boolean =>
  isAllowance(attribute) ||
  isInstanceAttribute(attribute) ||
  attribute.namespace === xmlNamespace ||
  (attribute.namespace === "" && isSharedVocabulary(attribute.local)) ||
  (local === propertiesElement &&
    attribute.namespace === "" &&
    attribute.local.startsWith("data-")) ||
  (table?.attributes.some(
    (declared) => declared.namespace === attribute.namespace && declared.local === attribute.local,
  ) ??
    false);

/**
 * Whether an attribute of an element of an embedded language is one that language or XML defines:
 * no `data-*` in no namespace, and no namespace but the element's own and XML's, XLink's, XML
 * Schema instance's and XMLNS's.
 *
 * @param namespace - The element's namespace.
 * @param attribute - The attribute.
 * @returns Whether it is.
 */
const definedOnForeign = (namespace: string, attribute: SourceAttribute): boolean =>
  attribute.namespace === ""
    ? !attribute.local.startsWith("data-")
    : [namespace, xmlNamespace, xlinkNamespace, xsiNamespace, xmlnsNamespace].includes(
        attribute.namespace,
      );

/**
 * Every attribute of a document that QTI does not define where it stands, in document order.
 *
 * @param source - The document, as plate reads it.
 * @returns The attributes, none where every attribute is QTI's.
 */
export const nonQtiAttributesIn = (source: SourceDocument): readonly NonQtiAttribute[] => {
  const governing = governingTables(source, tables);

  return [...walk(source)].flatMap(({ element, path }) =>
    element.attributes
      .filter((attribute) =>
        element.namespace === qtiNamespace
          ? !definedOnQti(element.local, governing.get(element), attribute)
          : !definedOnForeign(element.namespace, attribute),
      )
      .map((attribute) => ({ attribute: attributeName(attribute), path })),
  );
};

/**
 * Read a document's bytes as plate reads them, then find every attribute QTI does not define where
 * it stands ({@link nonQtiAttributesIn}).
 *
 * @param location - The document's path from its package's root.
 * @param bytes - The document's bytes.
 * @returns The attributes; the reader's refusal where the bytes are no document, or
 *   `LocationNotInPackage` where the location is no package path.
 */
export const nonQtiAttributesOf = Effect.fn("plate.nonQtiAttributes")(function* nonQtiAttributesOf(
  location: string,
  bytes: Uint8Array,
) {
  const source = yield* readSource(location, bytes);

  return nonQtiAttributesIn(source);
});
