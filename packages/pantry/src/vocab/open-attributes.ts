/**
 * The global attributes the pinned XSDs declare, as the composition admits them
 * (`#pantry/grammar/compose.ts`): `xml.xsd`'s, XLink's and XML Schema's own instance attributes,
 * and what an attribute wildcard adds to the kinds of the element that holds it. These read the
 * attribute inventory (`src/vocab/inventory/attributes.ts`), so they are the composition's alone;
 * the codec's half of the open vocabulary, which no process loads the inventory for, is
 * `#pantry/vocab/open.ts`.
 *
 * @module
 */
import { openClasses } from "#pantry/grammar/kinds.ts";
import { globalAttributes, openAttribute } from "#pantry/vocab/inventory/attributes.ts";
import type {
  AttributeWildcard,
  GlobalAttributeDeclaration,
  Processing,
} from "#pantry/vocab/inventory/types.ts";
import { nameless, namespaceClassesUnder } from "#pantry/vocab/namespaces.ts";
import type { NamespaceClass, NamespaceOfKind } from "#pantry/vocab/namespaces.ts";
import { holdsGlobals } from "#pantry/vocab/open.ts";
import type { OpenClass } from "#pantry/vocab/open.ts";

/**
 * The XML-namespace attributes `w3/xml.xsd` declares globally, as it declares them (fin.md, D2's
 * refinement). A `lax` or `strict` wildcard validates each against its declaration, so these are
 * the types a kind under either admits them with ({@link xmlAttributesUnder}).
 *
 * They are not the only global attribute declarations the pinned XSDs hold: `xlink/xlink.xsd`
 * declares ten more (lines 29 to 105), which the content-packaging extension imports
 * (`cpext/imsqtiv3p0p1_cpextv1p2_v1p0.xsd` line 10), {@link xlinkAttributes}; and XML Schema
 * itself declares the four `xsi:` names, {@link xsiAttributes}.
 */
export const xmlAttributes: readonly GlobalAttributeDeclaration[] = globalAttributes.filter(
  ({ name }) => name.startsWith("xml:"),
);

/**
 * XLink's ten global attributes, as `xlink/xlink.xsd` declares them (lines 29 to 105): `type`,
 * `show` and `actuate` enumerations, `href` an `xs:anyURI`, `role` and `arcrole` an `xs:anyURI` of
 * at least one character, `title` an `xs:string`, and `label`, `from` and `to` an `xs:NCName`. Only
 * the content-packaging set imports them (`attributeSchemaSets` of `#pantry/vocab/open.ts`), so a
 * kind admits them under their closed handles only where its documents are assessed against that
 * set (C30 of `docs/research/up.md`).
 */
export const xlinkAttributes: readonly GlobalAttributeDeclaration[] = globalAttributes.filter(
  ({ name }) => name.startsWith("xlink:"),
);

/**
 * Global attributes as a `skip` wildcard admits them: unvalidated, so each value is read under the
 * open type, while the name keeps its closed handle.
 *
 * @param declared - The global attributes.
 * @returns Them, each under the open type.
 */
const unvalidated = (
  declared: readonly GlobalAttributeDeclaration[],
): readonly GlobalAttributeDeclaration[] =>
  declared.map(({ name }) => ({ ...openAttribute, name }));

/**
 * The `xml:` attributes a kind admits under an attribute wildcard that admits the XML namespace, by
 * the wildcard's processing.
 *
 * Under `lax` and `strict` a processor validates each name against its global declaration, so its
 * value has `xml.xsd`'s type ({@link xmlAttributes}). Under `skip`, which MathML's 182 wildcards
 * hold, it validates none, so its value is free text. Under all three the name is the closed handle
 * `xml:<name>`, never an open `foreign` name (fin.md, D2).
 *
 * @see {@link https://www.w3.org/TR/xmlschema-1/#Wildcard_details | XML Schema 1.0, The Wildcard Schema Component}
 */
const xmlAttributesUnder: Readonly<Record<Processing, readonly GlobalAttributeDeclaration[]>> = {
  lax: xmlAttributes,
  skip: unvalidated(xmlAttributes),
  strict: xmlAttributes,
};

/**
 * XLink's attributes a kind admits under an attribute wildcard that admits XLink's namespace, by
 * the wildcard's processing, as {@link xmlAttributesUnder} reads `xml.xsd`'s.
 */
const xlinkAttributesUnder: Readonly<Record<Processing, readonly GlobalAttributeDeclaration[]>> = {
  lax: xlinkAttributes,
  skip: unvalidated(xlinkAttributes),
  strict: xlinkAttributes,
};

/**
 * XML Schema's four built-in instance attributes, as the derived leaf states XML Schema 1.0 Part 1,
 * 3.2.7's declarations of them.
 *
 * A schema processor holds their declarations everywhere and assesses them before any wildcard,
 * skip included, so every element kind admits all four as closed attributes (spec reading
 * `xsi-attributes`), and none is ever an open name. The rules that tie `xsi:type` to the declared
 * type and `xsi:nil` to a nillable declaration are not stated by these rows.
 *
 * @see {@link https://www.w3.org/TR/xmlschema-1/#xsi_type | XML Schema 1.0, 2.6 Schema-Related Markup in Documents Being Validated}
 */
export const xsiAttributes: readonly GlobalAttributeDeclaration[] = globalAttributes.filter(
  ({ name }) => name.startsWith("xsi:"),
);

/**
 * The open classes an attribute that no closed handle names takes, by its namespace class
 * (`openClassOf` of `#pantry/vocab/open.ts`): in no namespace `data-*` or `no-namespace`, by its
 * name; in its element's own namespace `own-namespace`; in another `foreign`.
 */
const openClassesIn: Readonly<Record<NamespaceClass, readonly OpenClass[]>> = {
  absent: ["data-*", "no-namespace"],
  other: ["foreign"],
  own: ["own-namespace"],
};

/**
 * Admit an open class, its values read as free text: the open type, under the class's handle.
 *
 * @param name - The class's handle.
 * @returns Its admission.
 */
const openAs = (name: OpenClass): GlobalAttributeDeclaration => ({ ...openAttribute, name });

/**
 * The attributes an attribute wildcard adds to the kinds of the element that holds it, beside those
 * its kinds declare, as its namespace constraint and processing read them (XML Schema 1.0 Part 1,
 * §3.10.4 and §3.4.4, clause 3.1):
 *
 * - The `xml:` names `xml.xsd` declares, where the constraint admits the XML namespace, which is
 *   never a target namespace (`other`), and a schema set the element's documents are assessed
 *   against imports `xml.xsd` (`holdsGlobals` of `#pantry/vocab/open.ts`): under `lax` and `strict`
 *   validated against `xml.xsd`'s declarations, so with their types; under `skip` unvalidated, so
 *   as free text under their closed handles.
 * - XLink's ten names the same way, where the constraint admits XLink's namespace, likewise never a
 *   target namespace, and a set the element's documents are assessed against imports XLink: the
 *   content-packaging set's.
 * - The open classes of every namespace class the constraint admits ({@link namespaceClassesUnder}),
 *   as free text, unless it is `strict`, which lets through no attribute that no schema declares,
 *   and no schema declares one of an open class.
 *
 * @param wildcard - The wildcard's namespace constraint and processing, as the leaf states them.
 * @param host - The namespace of the kind of the element that holds it.
 * @returns The attributes, the `xml:` names first, then XLink's, then the classes in roster order.
 */
export const attributesUnder = (
  { namespace, processing }: Pick<AttributeWildcard, "namespace" | "processing">,
  host: NamespaceOfKind,
): readonly GlobalAttributeDeclaration[] => {
  const classes = namespaceClassesUnder[namespace];
  const other = classes.includes("other");
  const xml = other && holdsGlobals(host, "xml") ? xmlAttributesUnder[processing] : [];
  const xlink = other && holdsGlobals(host, "xlink") ? xlinkAttributesUnder[processing] : [];
  const open =
    processing === "strict"
      ? []
      : openClasses.filter((name) => classes.some((held) => openClassesIn[held].includes(name)));

  return [...xml, ...xlink, ...open.map(openAs)];
};

/**
 * The attribute wildcard of `xs:anyType`, the type XML Schema assesses a foreign element against
 * when a `lax` or `skip` wildcard admits it with no declaration: every namespace, `lax` (XML
 * Schema 1.0 Part 1, §3.4.7).
 */
const anyTypeWildcard = { namespace: "##any", processing: "lax" } as const satisfies Pick<
  AttributeWildcard,
  "namespace" | "processing"
>;

/**
 * The attributes every foreign kind admits: those {@link anyTypeWildcard} adds, but `data-*`, the
 * class of HTML's custom data names, which a foreign element's markup is not ({@link openClassOf}
 * reads its names in no namespace as `no-namespace`). A foreign kind names no element, so a
 * foreign element stands in documents of every schema set, and admits `xml.xsd`'s and XLink's
 * names with their types (`holdsGlobals` of `#pantry/vocab/open.ts`).
 */
export const foreignAttributes: readonly GlobalAttributeDeclaration[] = attributesUnder(
  anyTypeWildcard,
  nameless,
).filter(({ name }) => name !== "data-*");
