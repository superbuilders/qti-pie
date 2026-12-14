import { Option, Result } from "effect";
import { qnamePartsOf } from "#crust/names.ts";
import { XML_NAMESPACE, XMLNS_NAMESPACE } from "#crust/tree.ts";
import type { Attribute, Element } from "#crust/tree.ts";
import { isNamespaceName } from "#crust/uri.ts";

/**
 * The edition of Namespaces in XML a document is held to: 1.1 for an XML 1.1 document, 1.0 for any
 * other.
 */
export type NamespacesVersion = "1.0" | "1.1";

/**
 * Give the edition of Namespaces in XML that governs a document of an XML version.
 *
 * Namespaces in XML 1.0 "applies to XML 1.0 documents" and Namespaces in XML 1.1 "applies to XML
 * 1.1 documents" (each section 7). XML 1.1's [26] VersionNum is `1.1` alone, and XML 1.0 section
 * 2.8 has an XML 1.0 processor read a document that "specifies a 1.x version number other than
 * '1.0'" as a 1.0 document; a document that declares no version is 1.0.
 *
 * @param xmlVersion - The XML declaration's version, `1.0` when there is none.
 * @returns `1.1` for version `1.1`, `1.0` for every other.
 * @see {@link https://www.w3.org/TR/2006/REC-xml11-20060816/#NT-VersionNum | XML 1.1 (Second Edition), [26] VersionNum}
 */
export const namespacesVersionOf = (xmlVersion: string): NamespacesVersion =>
  xmlVersion === "1.1" ? "1.1" : "1.0";

/**
 * The key of a {@link Scope}: a symbol this module holds and never exports, so no code outside it
 * can make a scope, not by a literal (the key cannot be named) and not by a cast (casts are
 * banned). A scope is {@link rootScope} or one {@link resolved} returned, each binding in it
 * checked against Namespaces in XML section 3: no prefix is bound to no namespace, and none but
 * `xmlns` to `http://www.w3.org/2000/xmlns/`, which {@link resolved}'s check of Attributes Unique
 * rests on.
 */
const scoped: unique symbol = Symbol("Scope");

/**
 * The namespace bindings in scope at an element: the default namespace, which every scope has, the
 * empty name for none, and each prefix bound, from prefix to namespace name. A prefix with no
 * binding is absent.
 *
 * The prefixes are a map, never a plain object: a prefix is any NCName, `toString` and
 * `constructor` among them, and an object would hand such a prefix the property it inherits, so an
 * undeclared prefix would resolve where Namespaces in XML's constraint Prefix Declared refuses it.
 *
 * @see {@link https://www.w3.org/TR/2009/REC-xml-names-20091208/#nsc-NSDeclared | Namespaces in XML 1.0 (Third Edition), section 5, Namespace constraint: Prefix Declared}
 */
export interface Scope {
  readonly [scoped]: true;
  readonly defaultNamespace: string;
  readonly prefixes: ReadonlyMap<string, string>;
}

/**
 * An attribute as the reader holds it before its name is resolved, written or defaulted: its name
 * as written, and its value with the references it keeps.
 */
export type UnresolvedAttribute = Pick<Attribute, "qname" | "references" | "value">;

/**
 * The bindings in scope above the root element: no default namespace, and the `xml` and `xmlns`
 * prefixes, bound by definition.
 */
export const rootScope: Scope = {
  defaultNamespace: "",
  prefixes: new Map([
    ["xml", XML_NAMESPACE],
    ["xmlns", XMLNS_NAMESPACE],
  ]),
  [scoped]: true,
};

/**
 * Name what a namespace declaration declares, for a message: the default namespace, or a prefix.
 *
 * @param prefix - The prefix declared, empty for the default namespace.
 * @returns Its name in a message.
 */
const declaringOf = (prefix: string): string =>
  prefix === "" ? "the default namespace" : `the prefix ${prefix}`;

/**
 * Check a namespace declaration's binding against Namespaces in XML's constraint Reserved Prefixes
 * and Namespace Names (section 3), its namespace name against the grammar section 3 asks of it,
 * and, under Namespaces in XML 1.0, the constraint No Prefix Undeclaring (section 5).
 *
 * The normalized value must be "either a URI reference — the namespace name identifying the
 * namespace — or an empty string" (Namespaces in XML 1.0, section 3; RFC 3986's `URI-reference`,
 * section 2.1), or an IRI reference (Namespaces in XML 1.1, section 3; RFC 3987's `IRI-reference`).
 * The value is the one attribute-value normalization leaves (section 2.3: "replacement of XML
 * character and entity references has already been done"), so a space a character reference writes
 * is kept, and refused. A value holding a reference the reader did not expand names a namespace no
 * reader knows (XML 1.0 section 4.4.3); its grammar is not judged here.
 *
 * @param prefix - The prefix declared, empty for the default namespace.
 * @param attribute - The declaration.
 * @param attribute.references - The references its value keeps unexpanded.
 * @param attribute.value - Its normalized value.
 * @param namespaces - The edition of Namespaces in XML the document is held to.
 * @returns The violation's description; `None` when the binding is allowed.
 * @see {@link https://www.w3.org/TR/2009/REC-xml-names-20091208/#ns-decl | Namespaces in XML 1.0 (Third Edition), section 3}
 * @see {@link https://www.w3.org/TR/2006/REC-xml-names11-20060816/#ns-decl | Namespaces in XML 1.1 (Second Edition), section 3}
 */
const bindingViolation = (
  prefix: string,
  { references, value }: Pick<Attribute, "references" | "value">,
  namespaces: NamespacesVersion,
): Option.Option<string> => {
  if (prefix === "xmlns" || value === XMLNS_NAMESPACE) {
    return Option.some(
      `${declaringOf(prefix)} is bound to ${JSON.stringify(value)}, but neither the prefix xmlns nor its namespace name may be declared (Namespaces in XML section 3)`,
    );
  }

  if ((prefix === "xml") !== (value === XML_NAMESPACE)) {
    return Option.some(
      `${declaringOf(prefix)} is bound to ${JSON.stringify(value)}, but the prefix xml and the namespace name ${XML_NAMESPACE} are bound only to each other (Namespaces in XML section 3)`,
    );
  }

  if (value !== "" && references.length === 0 && !isNamespaceName(value, namespaces)) {
    return Option.some(
      `${declaringOf(prefix)} is bound to ${JSON.stringify(value)}, which is no ${namespaces === "1.0" ? "URI reference (Namespaces in XML 1.0 section 3, RFC 3986)" : "IRI reference (Namespaces in XML 1.1 section 3, RFC 3987)"}; percent-encode its spaces, quotes and other characters a reference may not hold`,
    );
  }

  return prefix !== "" && value === "" && namespaces === "1.0"
    ? Option.some(
        `the prefix ${prefix} is declared empty, but an XML 1.0 document may not undeclare a prefix (Namespaces in XML 1.0 section 5)`,
      )
    : Option.none();
};

/**
 * The prefix a namespace declaration's name declares: empty for `xmlns`, the part after `xmlns:`
 * for a prefixed declaration.
 *
 * @param qname - The attribute's name as written.
 * @returns The prefix; `undefined` for an attribute that declares no namespace.
 */
const declaredPrefix = (qname: string): string | undefined => {
  if (qname === "xmlns") {
    return "";
  }

  return qname.startsWith("xmlns:") ? qname.slice("xmlns:".length) : undefined;
};

/**
 * Apply one declaration to a scope: set the default namespace to its value (an empty value names
 * none), bind its prefix to its value, or undeclare a prefix whose value is empty, which only an
 * XML 1.1 document may.
 *
 * @param scope - The scope so far.
 * @param prefix - The prefix declared, empty for the default namespace.
 * @param name - The declaration's normalized value.
 * @returns The scope with the declaration applied.
 */
const bound = (scope: Scope, prefix: string, name: string): Scope => {
  if (prefix === "") {
    return { ...scope, defaultNamespace: name };
  }

  const prefixes = new Map(scope.prefixes);
  if (name === "") {
    prefixes.delete(prefix);
  } else {
    prefixes.set(prefix, name);
  }

  return { ...scope, prefixes };
};

/**
 * The scope an element's children see: its parent's, with each namespace declaration among the
 * element's attributes, written or defaulted, applied in document order.
 *
 * An empty value undeclares the default namespace, and in an XML 1.1 document a prefix
 * (Namespaces in XML 1.1, section 5); a scope no declaration changes is the parent's own object, so
 * a deep document without declarations costs no copy per element.
 *
 * @param attributes - The element's attributes, their names unresolved.
 * @param scope - The parent's scope.
 * @param namespaces - The edition of Namespaces in XML the document is held to.
 * @returns The scope, or the first declaration's violation.
 */
const declared = (
  attributes: readonly UnresolvedAttribute[],
  scope: Scope,
  namespaces: NamespacesVersion,
): Result.Result<Scope, string> => {
  let next = scope;
  for (const attribute of attributes) {
    const prefix = declaredPrefix(attribute.qname);
    if (prefix === undefined) {
      continue;
    }

    const { value } = attribute;
    const violation = bindingViolation(prefix, attribute, namespaces);
    if (Option.isSome(violation)) {
      return Result.fail(violation.value);
    }

    next = bound(next, prefix, value);
  }

  return Result.succeed(next);
};

/**
 * Resolve an element's names and its attributes' names against the scope its parent gives it,
 * every attribute it holds, written or defaulted from the attribute-list declarations, taking part.
 *
 * Namespaces in XML 1.0 section 3 says namespace declarations, "like any other XML attributes, may
 * be provided directly or by default", and XML 1.0 section 3.3.2 has a processor "behave as though
 * the attribute were present with the declared default value", so each constraint holds over the
 * attributes written and defaulted alike: the declarations bind for the element itself and its
 * content; every element and attribute name is a QName (section 7) whose prefix is declared
 * (Prefix Declared, section 5); no element is named with the prefix `xmlns` (section 3); and no two
 * attributes share an expanded name (Attributes Unique, section 6.3). A declaration is in the
 * namespace `http://www.w3.org/2000/xmlns/`, and an unprefixed attribute in none. So only prefixed
 * attributes are compared for Attributes Unique: an unprefixed one has its qname for its local
 * name, which no two attributes share; no prefix is bound to no namespace, so none shares the
 * namespace of an unprefixed attribute that is no declaration; and the declaration `xmlns`, in the
 * xmlns namespace with the local name `xmlns`, shares its expanded name with no prefixed one,
 * since no prefix but `xmlns` is bound to that namespace and `xmlns:xmlns` is refused. Each of
 * those holds of every {@link Scope}.
 *
 * Crust's reader refuses a namespace-well-formedness violation (Namespaces in XML, section 7) as a
 * well-formedness error, so a document either reader of the specifications would call not
 * well-formed is one refusal class, and pantry's rule table names one rule for a document that is
 * not readable XML.
 *
 * @param qname - The element's name as written.
 * @param unresolved - Every attribute the element holds, written and defaulted, their names as
 *   written and no two alike, as the parser refuses a repeated name and a default is applied
 *   only to an attribute not written.
 * @param scope - The scope its parent gives it.
 * @param namespaces - The edition of Namespaces in XML the document is held to.
 * @returns The element's own fields, its names resolved, and the scope its children see, or the
 *   first violation's description.
 * @see {@link https://www.w3.org/TR/2009/REC-xml-names-20091208/#ns-decl | Namespaces in XML 1.0 (Third Edition), section 3}
 */
export const resolved = (
  qname: string,
  unresolved: readonly UnresolvedAttribute[],
  scope: Scope,
  namespaces: NamespacesVersion,
): Result.Result<
  { readonly element: Omit<Element, "children">; readonly scope: Scope },
  string
> => {
  const declarations = declared(unresolved, scope, namespaces);
  if (Result.isFailure(declarations)) {
    return Result.fail(declarations.failure);
  }

  const inner = declarations.success;
  const name = qnamePartsOf(qname);
  if (name === undefined) {
    return Result.fail(
      `the element name ${qname} is not a qualified name (Namespaces in XML section 7)`,
    );
  }

  if (name.prefix === "xmlns") {
    return Result.fail(
      `the element ${qname} has the prefix xmlns, which no element may have (Namespaces in XML section 3)`,
    );
  }

  const namespace = name.prefix === "" ? inner.defaultNamespace : inner.prefixes.get(name.prefix);
  if (namespace === undefined) {
    return Result.fail(
      `the prefix of element ${qname} is not declared (Namespaces in XML section 5)`,
    );
  }

  const attributes: Attribute[] = [];
  let expanded: Set<string> | undefined;
  for (const attribute of unresolved) {
    const parts = qnamePartsOf(attribute.qname);
    if (parts === undefined) {
      return Result.fail(
        `the attribute name ${attribute.qname} of element ${qname} is not a qualified name (Namespaces in XML section 7)`,
      );
    }

    const uri =
      attribute.qname === "xmlns"
        ? XMLNS_NAMESPACE
        : parts.prefix === ""
          ? ""
          : inner.prefixes.get(parts.prefix);
    if (uri === undefined) {
      return Result.fail(
        `the prefix of attribute ${attribute.qname} of element ${qname} is not declared (Namespaces in XML section 5)`,
      );
    }

    if (parts.prefix !== "") {
      const key = `{${uri}}${parts.local}`;
      expanded ??= new Set<string>();
      if (expanded.has(key)) {
        return Result.fail(
          `element ${qname} holds two attributes named ${key} (Namespaces in XML section 6.3)`,
        );
      }

      expanded.add(key);
    }

    attributes.push({
      local: parts.local,
      namespace: uri,
      prefix: parts.prefix,
      qname: attribute.qname,
      references: attribute.references,
      value: attribute.value,
    });
  }

  return Result.succeed({
    element: {
      attributes,
      kind: "element",
      local: name.local,
      namespace,
      prefix: name.prefix,
      qname,
    },
    scope: inner,
  });
};
