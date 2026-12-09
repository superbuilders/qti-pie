/**
 * The XSD reading the vocabulary derivations share: it reads the pinned QTI XSDs through crust's
 * `readXml`, for `models.ts`, `declarations.ts`, `domains.ts`, `ssml.ts` and `extensions.ts`. It
 * reads only the files {@link sources} pins, from the shared cache, and touches no database. It
 * derives no leaf of its own: an expression kind's arity is read from the content-model IR
 * (`src/grammar/expression.ts`'s `aritiesOf`), never from the XSD a second way.
 *
 * Reading rules, stated once for every reading:
 *
 * - A schema is its entry document and every pinned document an `xs:include` names, read depth first,
 *   each once, the `schemaLocation` resolved against the including document's pinned URL. Every
 *   document has the same target namespace, prefixes and `elementFormDefault`, so the schema's
 *   components are the union of theirs. An `xs:redefine` or `xs:override` is refused; an
 *   `xs:import` is not followed.
 * - A type reference (`type`, `base`, `ref`, `memberTypes`, `substitutionGroup`) is a QName resolved
 *   through the namespaces the `xs:schema` element declares. A name in the XSD namespace is a
 *   built-in; a name in the target namespace names a top-level component of the schema.
 * - A complex type's content is its own particles, after its base type's content when it is a
 *   `complexContent` extension of a type of this document ({@link contentParticles}). A
 *   `complexContent` restriction states its whole content itself. A step's base is read only where
 *   its content and attributes are ({@link derivedOf}): a complex type of the schema, `xs:anyType`
 *   for a `complexContent` restriction, a built-in or a simple type of the schema for a
 *   `simpleContent` extension; every other base is refused. The content-model IR (`models.ts`)
 *   reads those particles; this module reads no content model of its own.
 * - A complex type's attributes are its own declarations, then those of its attribute groups in
 *   reference order. A type derived by extension or restriction lists its base type's attributes,
 *   then those of the derivation step. A reference into the XML namespace carries no type here:
 *   `xml.xsd` declares it, and `declarations.ts` reads it there.
 * - An attribute declared with no type has `xs:anySimpleType`. Its `whiteSpace` class is `collapse`
 *   for a list and for every built-in but `xs:string` and `xs:anySimpleType` (`preserve`) and
 *   `xs:normalizedString` (`replace`); a restriction takes its own `whiteSpace` facet or else its
 *   base's class; a union is `collapse` when every member is, else `union`. An attribute wildcard
 *   adds no row; {@link attributeWildcardOf} reads it.
 * - A simple type is written as its QName, a built-in as `xs:<local>` whatever prefix the schema
 *   binds to the XML Schema namespace. An anonymous simple type keeps its definition
 *   ({@link InlineType}): a restriction's base and facets in document order, a list's item type, a
 *   union's members, its `memberTypes` first. Its designator is `list`, `union`, or its
 *   restriction's base, read through nested anonymous restrictions.
 * - A type is mixed as XML Schema 1.0 Part 1, §3.4.2, builds its `{content type}`: its
 *   `complexContent`'s `mixed`, else its own, an extension of no content of its own taking its
 *   base's ({@link mixedOf}). A type with simple content holds text of the base its `simpleContent`
 *   extends, through the simple content of a complex base ({@link textTypeOf}).
 */
import { regex } from "arkregex";
import { Array as Arr, Effect, Match, Option, pipe, Result, Schema } from "effect";
import type { Element, XmlDocument } from "@qti-pie/crust/tree.ts";
import { XML_NAMESPACE as XML, XMLNS_NAMESPACE as XMLNS } from "@qti-pie/crust/tree.ts";
import { booleanOf } from "#pantry/grammar/domains.ts";
import { readPlaced, sourcePaths, sources } from "#pantry/vocab/derive/sources.ts";
import type { Placed, SourcePath } from "#pantry/vocab/derive/sources.ts";
import type {
  AttributeWildcard,
  ExpandedName,
  Facet,
  FacetName,
  InlineType,
  NamespaceConstraint,
  Occurs,
  Processing,
  TypeReading,
  UseDefault,
  ValueType,
  WhiteSpace,
} from "#pantry/vocab/inventory/types.ts";
import { nameKey } from "#pantry/vocab/inventory/types.ts";
import { noNamespace, xsNamespace as XS } from "#pantry/vocab/namespaces.ts";

/**
 * The XSD does not have a shape the deriver reads.
 *
 * `detail` names the construct and what about it the reading rules do not cover.
 */
export class XsdReadingError extends Schema.TaggedError<XsdReadingError>()("XsdReadingError", {
  detail: Schema.String,
}) {
  /**
   * What the deriver met, and what to change before deriving again.
   */
  override get message(): string {
    return `The XSD does not have the shape the deriver reads: ${this.detail}. The deriver reads the files src/vocab/derive/sources.ts pins; extend its reading rules before deriving from any other.`;
  }
}

/**
 * Refuse a construct the reading rules do not cover.
 *
 * Public: every vocabulary's reading refuses with it.
 *
 * @param detail - The construct and what about it is not read.
 * @returns The failure.
 */
export const refuse = (detail: string): Result.Result<never, XsdReadingError> =>
  Result.fail(new XsdReadingError({ detail }));

/**
 * The element children of an element, in document order.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The parent element.
 * @returns Its children that are elements.
 */
export const elementsOf = (node: Element): readonly Element[] =>
  node.children.flatMap((child) => (child.kind === "element" ? [child] : []));

/**
 * Whether an element is the XSD construct named `local`.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The element.
 * @param local - The construct's local name, such as `sequence`.
 * @returns Whether the element is `xs:<local>`.
 */
export const isXs = (node: Element, local: string): boolean =>
  node.namespace === XS && node.local === local;

/**
 * Whether an element is a compositor: a `sequence`, a `choice` or an `all`.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR (`models.ts`) reads
 * content models' structure with it.
 *
 * @param node - The element.
 * @returns Whether it groups particles.
 */
export const isCompositor = (node: Element): boolean =>
  isXs(node, "sequence") || isXs(node, "choice") || isXs(node, "all");

/**
 * The children of an element that are the XSD construct named `local`, in document order.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The parent element.
 * @param local - The construct's local name.
 * @returns The matching children.
 */
export const xsChildren = (node: Element, local: string): readonly Element[] =>
  elementsOf(node).filter((child) => isXs(child, local));

/**
 * The first child of an element that is the XSD construct named `local`.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The parent element.
 * @param local - The construct's local name.
 * @returns The child, or `None` when there is none.
 */
export const firstXs = (node: Element, local: string): Option.Option<Element> =>
  Arr.head(xsChildren(node, local));

/**
 * The value of an element's attribute that is in no namespace.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The element.
 * @param name - The attribute's local name, such as `minOccurs`.
 * @returns The value, or `None` when the element has no such attribute.
 */
export const attributeOf = (node: Element, name: string): Option.Option<string> =>
  Arr.findFirst(
    node.attributes,
    (attribute) => attribute.namespace === noNamespace && attribute.local === name,
  ).pipe(Option.map((attribute) => attribute.value));

/**
 * The value of an attribute the construct must carry.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The construct.
 * @param name - The attribute's local name.
 * @returns The value, or an {@link XsdReadingError} naming the construct when it is absent.
 */
export const requireAttribute = (
  node: Element,
  name: string,
): Result.Result<string, XsdReadingError> =>
  Option.match(attributeOf(node, name), {
    onNone: () => refuse(`an ${node.qname} has no ${name} attribute`),
    onSome: (value) => Result.succeed(value),
  });

/**
 * The items of a list-valued attribute, such as `memberTypes`: its value split at white space. An
 * absent one states no item, as XML Schema 1.0 makes it optional: a union's members are then its
 * anonymous member types alone (Part 2, §4.1.2).
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param node - The element.
 * @param name - The attribute's local name.
 * @returns The items in order; none when the element has no such attribute.
 */
export const listAttributeOf = (node: Element, name: string): readonly string[] =>
  Option.match(attributeOf(node, name), {
    onNone: () => [],
    onSome: (value) => value.split(regex("\\s+", "u")).filter((item) => item !== ""),
  });

/**
 * Group items by a key, as `Map.groupBy` does, each group non-empty by construction.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param items - The items, in order.
 * @param keyOf - The key of an item.
 * @returns Each key, in the order it is first met, with its items in order.
 */
export const groupedBy = <A, K>(
  items: Iterable<A>,
  keyOf: (item: A) => K,
): ReadonlyMap<K, Arr.NonEmptyReadonlyArray<A>> => {
  const groups = new Map<K, Arr.NonEmptyArray<A>>();

  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);

    if (group === undefined) {
      groups.set(key, [item]);
    } else {
      group.push(item);
    }
  }

  return groups;
};

/**
 * Resolve a QName-valued attribute through the namespaces a schema element declares.
 *
 * @param namespaces - The prefixes the `xs:schema` element declares, with `xml`.
 * @param written - The value as written, such as `xs:string` or `ChoiceInteractionDType`, its
 *   surrounding white space collapsed away.
 * @returns The resolved name; an unprefixed name with no default namespace is in no namespace. A
 *   prefix the schema element does not declare is an {@link XsdReadingError}.
 */
const resolveIn = (
  namespaces: ReadonlyMap<string, string>,
  written: string,
): Result.Result<ExpandedName, XsdReadingError> => {
  /**
   * `xs:QName`'s `whiteSpace` is `collapse` (Part 2, §3.2.18), so the name is the value trimmed.
   */
  const lexical = written.trim();
  const colon = lexical.indexOf(":");
  const prefix = colon === -1 ? "" : lexical.slice(0, colon);
  const local = lexical.slice(colon + 1);

  return Option.match(Option.fromNullishOr(namespaces.get(prefix)), {
    onNone: () =>
      prefix === ""
        ? Result.succeed({ local, namespace: noNamespace })
        : refuse(`the prefix of ${lexical} is not declared on the xs:schema element`),
    onSome: (namespace) => Result.succeed({ local, namespace }),
  });
};

/**
 * A schema, from one document or from a document and those it includes, indexed for derivation.
 *
 * The component maps hold the top-level named components by local name, `elements` the top-level
 * element declarations and `attributes` the top-level attribute declarations. A valid schema names
 * each component once per kind, and the pinned files hold no named component below the top level.
 * `substitutions` holds, for
 * every top-level element, the top-level elements whose `substitutionGroup` names it, in document
 * order, none for an element that heads no group.
 * `namespaces` maps each prefix the `xs:schema` element declares, `""` for the default namespace,
 * and `xml`. `qualified` is whether a local element declaration is in the target namespace by
 * default (`elementFormDefault="qualified"`), and `targetPrefix` is the prefix a name in the target
 * namespace is written with: `""` when that namespace is the default one or no namespace.
 */
export interface XsdSchema {
  readonly attributeGroups: ReadonlyMap<string, Element>;
  readonly attributes: ReadonlyMap<string, Element>;
  readonly complexTypes: ReadonlyMap<string, Element>;
  readonly elements: ReadonlyMap<string, Element>;
  readonly groups: ReadonlyMap<string, Element>;
  readonly namespaces: ReadonlyMap<string, string>;
  readonly qualified: boolean;
  readonly simpleTypes: ReadonlyMap<string, Element>;
  readonly substitutions: ReadonlyMap<string, readonly string[]>;
  readonly targetNamespace: string;
  readonly targetPrefix: string;
}

/**
 * The top-level components of a schema of one kind, by name.
 *
 * Every top-level component has a `name`: the schema for schemas requires it of `topLevelElement`,
 * `topLevelAttribute`, `topLevelComplexType`, `topLevelSimpleType`, `namedGroup` and
 * `namedAttributeGroup` (XML Schema 1.0 Part 1, Appendix A).
 *
 * @param root - The `xs:schema` element.
 * @param local - The kind's construct, such as `complexType`.
 * @returns Each component of that kind under its name, or an {@link XsdReadingError} for one with
 *   no `name`, or for two of one name.
 */
const componentsOf = (
  root: Element,
  local: string,
): Result.Result<ReadonlyMap<string, Element>, XsdReadingError> =>
  Result.gen(function* componentsOfBody() {
    const components = new Map<string, Element>();

    for (const component of xsChildren(root, local)) {
      const name = yield* requireAttribute(component, "name");

      if (components.has(name)) {
        return yield* refuse(
          `the document declares two top-level xs:${local} ${name}, which XML Schema forbids (Part 1, §3.15.3, sch-props-correct 2)`,
        );
      }

      components.set(name, component);
    }

    return components;
  });

/**
 * One schema document's part of a schema: everything {@link XsdSchema} holds but the
 * substitution groups, which may cross the documents of a schema.
 */
type DocumentIndex = Omit<XsdSchema, "substitutions">;

/**
 * What each value of `elementFormDefault` and `form` says of a local element declaration: whether
 * it is in its schema's target namespace (XML Schema 1.0 Part 1, §3.3.2, `{target namespace}`).
 */
const formReadings: ReadonlyMap<string, boolean> = new Map([
  ["qualified", true],
  ["unqualified", false],
]);

/**
 * `elementFormDefault`'s XSD default, `unqualified`, read through {@link formReadings}: a schema
 * document that states none puts its local element declarations in no namespace (XML Schema 1.0
 * Part 1, §3.15.2, `elementFormDefault = (qualified | unqualified) : unqualified`).
 */
const elementFormDefault = false;

/**
 * Read a form attribute, `elementFormDefault` or `form`.
 *
 * @param node - The `xs:schema` or the `xs:element`.
 * @param name - The attribute.
 * @returns Whether it says `qualified`, `None` when the element does not carry it, or an
 *   {@link XsdReadingError} for a value that is neither `qualified` nor `unqualified`.
 */
const formOf = (
  node: Element,
  name: "elementFormDefault" | "form",
): Result.Result<Option.Option<boolean>, XsdReadingError> =>
  Option.match(attributeOf(node, name), {
    onNone: () => Result.succeed(Option.none()),
    onSome: (value) =>
      Option.match(Option.fromNullishOr(formReadings.get(value)), {
        onNone: () =>
          refuse(
            `an ${node.qname} has ${name}="${value}", which is neither qualified nor unqualified`,
          ),
        onSome: (qualified) => Result.succeed(Option.some(qualified)),
      }),
  });

/**
 * The namespace of the element a declaration declares (XML Schema 1.0 Part 1, §3.3.2,
 * `{target namespace}`): its schema's target namespace for a top-level declaration, and for a local
 * one whose `form`, or else whose schema's `elementFormDefault`, is `qualified`; no namespace for
 * any other local one.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR names each
 * declaration's kind in it.
 *
 * @param schema - The schema the declaration is in.
 * @param declaration - The `xs:element` declaration.
 * @param global - Whether it is a top-level declaration.
 * @returns The namespace, or an {@link XsdReadingError} for a `form` that is neither `qualified`
 *   nor `unqualified`.
 */
export const elementNamespaceOf = (
  schema: XsdSchema,
  declaration: Element,
  global: boolean,
): Result.Result<string, XsdReadingError> =>
  global
    ? Result.succeed(schema.targetNamespace)
    : Result.map(formOf(declaration, "form"), (form) =>
        Option.getOrElse(form, () => schema.qualified) ? schema.targetNamespace : noNamespace,
      );

/**
 * The prefix a schema writes names in its target namespace with.
 *
 * @param namespaces - The prefixes the `xs:schema` element declares, with `xml`.
 * @param targetNamespace - The schema's target namespace, {@link noNamespace} for none.
 * @returns `""` for no namespace or the default one, else the first prefix the element binds to
 *   it, or an {@link XsdReadingError} when it binds none.
 */
const targetPrefixOf = (
  namespaces: ReadonlyMap<string, string>,
  targetNamespace: string,
): Result.Result<string, XsdReadingError> => {
  if (targetNamespace === noNamespace || namespaces.get("") === targetNamespace) {
    return Result.succeed("");
  }

  return Option.match(
    Arr.findFirst([...namespaces], ([, namespace]) => namespace === targetNamespace),
    {
      onNone: () =>
        refuse(`the xs:schema element binds no prefix to its target namespace ${targetNamespace}`),
      onSome: ([prefix]) => Result.succeed(prefix),
    },
  );
};

/**
 * Every element of XML Schema's namespace below a schema document's root, at any depth: the
 * constructs whose attributes the reading reads. Foreign content, such as a documentation's
 * XHTML, is not among them.
 *
 * @param node - The root, or an element below it.
 * @returns The elements, in document order.
 */
const schemaElementsBelow = (node: Element): readonly Element[] =>
  elementsOf(node).flatMap((child) =>
    child.namespace === XS ? [child, ...schemaElementsBelow(child)] : [],
  );

/**
 * Read an attribute form, `attributeFormDefault` or `form` on an `xs:attribute`, as
 * {@link formReadings} reads the element forms.
 *
 * @param node - The `xs:schema` or the `xs:attribute`.
 * @param name - The attribute.
 * @returns Whether it says `qualified`, false when absent (both default to `unqualified`, XML
 *   Schema 1.0 Part 1, §3.15.2 and §3.2.2), or an {@link XsdReadingError} for another value.
 */
const attributesQualified = (
  node: Element,
  name: "attributeFormDefault" | "form",
): Result.Result<boolean, XsdReadingError> =>
  Option.match(attributeOf(node, name), {
    onNone: () => Result.succeed(false),
    onSome: (value) =>
      Option.match(Option.fromNullishOr(formReadings.get(value)), {
        onNone: () =>
          refuse(
            `an ${node.qname} has ${name}="${value}", which is neither qualified nor unqualified`,
          ),
        onSome: (qualified) => Result.succeed(qualified),
      }),
  });

/**
 * Index one schema document.
 *
 * @param document - A schema document as crust read it.
 * @returns Its part of the schema, or an {@link XsdReadingError} when the root is not `xs:schema`
 *   or binds no prefix to its target namespace.
 */
const indexDocument = (document: XmlDocument): Result.Result<DocumentIndex, XsdReadingError> =>
  Result.gen(function* indexDocumentBody() {
    const { root } = document;

    if (!isXs(root, "schema")) {
      return yield* refuse(`the root element is ${root.qname}, not xs:schema`);
    }

    const inner = Arr.findFirst(schemaElementsBelow(root), (node) =>
      node.attributes.some((attribute) => attribute.namespace === XMLNS),
    );

    if (Option.isSome(inner)) {
      return yield* refuse(
        `an ${inner.value.qname} below xs:schema declares a namespace (xmlns), which would bind the QNames written under it; the reading resolves every QName through xs:schema's declarations alone`,
      );
    }

    if (yield* attributesQualified(root, "attributeFormDefault")) {
      return yield* refuse(
        'the xs:schema has attributeFormDefault="qualified", which puts its local attributes in its target namespace; the reading reads them in none',
      );
    }

    const declared = root.attributes.flatMap((attribute) =>
      attribute.namespace === XMLNS
        ? [[attribute.prefix === "" ? "" : attribute.local, attribute.value] as const]
        : [],
    );
    const namespaces: ReadonlyMap<string, string> = new Map([["xml", XML], ...declared]);
    /**
     * A document with no `targetNamespace` has an absent `{target namespace}` (§3.15.2).
     */
    const targetNamespace = Option.getOrElse(
      attributeOf(root, "targetNamespace"),
      () => noNamespace,
    );

    return {
      attributeGroups: yield* componentsOf(root, "attributeGroup"),
      attributes: yield* componentsOf(root, "attribute"),
      complexTypes: yield* componentsOf(root, "complexType"),
      elements: yield* componentsOf(root, "element"),
      groups: yield* componentsOf(root, "group"),
      namespaces,
      qualified: Option.getOrElse(
        yield* formOf(root, "elementFormDefault"),
        () => elementFormDefault,
      ),
      simpleTypes: yield* componentsOf(root, "simpleType"),
      targetNamespace,
      targetPrefix: yield* targetPrefixOf(namespaces, targetNamespace),
    };
  });

/**
 * Merge one kind of top-level component over a schema's documents.
 *
 * @param kind - The kind's construct name, for the refusal.
 * @param maps - Each document's components of that kind, in reading order.
 * @returns The components of every document, or an {@link XsdReadingError} when two documents
 *   declare a component of the kind under one name.
 */
const mergeComponents = (
  kind: string,
  maps: readonly ReadonlyMap<string, Element>[],
): Result.Result<ReadonlyMap<string, Element>, XsdReadingError> => {
  const merged = new Map<string, Element>();

  for (const map of maps) {
    for (const [name, component] of map) {
      if (merged.has(name)) {
        return refuse(`two documents of the schema both declare a top-level xs:${kind} ${name}`);
      }

      merged.set(name, component);
    }
  }

  return Result.succeed(merged);
};

/**
 * The substitution group head an element declaration names: its `substitutionGroup`, one QName in
 * XML Schema 1.0 (Part 1, §3.3.2, `substitutionGroup = QName`).
 *
 * @param namespaces - The prefixes the schema binds.
 * @param declaration - The `xs:element` declaration.
 * @returns The head, `None` for a declaration that names none, or an {@link XsdReadingError} for a
 *   value of several names, XML Schema 1.1's list, whose heads the reading does not join.
 */
const headOf = (
  namespaces: ReadonlyMap<string, string>,
  declaration: Element,
): Result.Result<Option.Option<ExpandedName>, XsdReadingError> =>
  Option.match(attributeOf(declaration, "substitutionGroup"), {
    onNone: () => Result.succeed(Option.none()),
    onSome: (value) =>
      regex("\\S\\s+\\S", "u").test(value.trim())
        ? refuse(
            `an ${declaration.qname} has substitutionGroup="${value}", several heads where XML Schema 1.0 reads one QName`,
          )
        : Result.map(resolveIn(namespaces, value), Option.some),
  });

/**
 * The substitution groups of a schema: for every top-level element, the top-level elements that
 * name it in their `substitutionGroup`, in document order.
 *
 * @param elements - The schema's top-level element declarations, in document order.
 * @param namespaces - The prefixes the schema binds.
 * @param targetNamespace - The schema's target namespace.
 * @returns The members by head, none for an element that heads no group, or an
 *   {@link XsdReadingError} for a head that is not a top-level element of the schema.
 */
const substitutionsOf = (
  elements: ReadonlyMap<string, Element>,
  namespaces: ReadonlyMap<string, string>,
  targetNamespace: string,
): Result.Result<ReadonlyMap<string, readonly string[]>, XsdReadingError> =>
  Result.gen(function* substitutionsOfBody() {
    const members = new Map<string, string[]>([...elements.keys()].map((name) => [name, []]));

    for (const [name, declaration] of elements) {
      for (const head of Option.toArray(yield* headOf(namespaces, declaration))) {
        const group =
          head.namespace === targetNamespace
            ? Option.fromNullishOr(members.get(head.local))
            : Option.none();

        if (Option.isNone(group)) {
          return yield* refuse(
            `the element ${name} names ${nameKey(head)} as its substitution group head, which is no top-level element of this schema`,
          );
        }

        group.value.push(name);
      }
    }

    return members;
  });

/**
 * Whether two prefix maps bind the same prefixes to the same namespaces.
 *
 * @param left - One map.
 * @param right - The other.
 * @returns Whether they are equal.
 */
const sameBindings = (
  left: ReadonlyMap<string, string>,
  right: ReadonlyMap<string, string>,
): boolean =>
  left.size === right.size &&
  [...left].every(([prefix, namespace]) => right.get(prefix) === namespace);

/**
 * Refuse a cycle in a graph of a schema's components: one component that reaches itself through
 * the references of one kind.
 *
 * Public, and stable while the vocabularies are derived: the type derivations (`models.ts`) check
 * the bases across every schema with it.
 *
 * @param kind - What the components are and the references say, for the refusal, such as
 *   `xs:group` or `type base`.
 * @param edges - Each component, by its key, with the keys it references; a key that is no key of
 *   the graph references nothing here.
 * @returns Nothing, or an {@link XsdReadingError} naming a cycle, the path from a component back to
 *   it.
 */
export const acyclic = (
  kind: string,
  edges: ReadonlyMap<string, readonly string[]>,
): Result.Result<void, XsdReadingError> => {
  const finished = new Set<string>();
  const visit = (name: string, path: readonly string[]): Result.Result<void, XsdReadingError> =>
    Result.gen(function* visitBody() {
      if (path.includes(name)) {
        return yield* refuse(
          `the ${kind} ${[...path.slice(path.indexOf(name)), name].join(" -> ")} is circular, which XML Schema forbids`,
        );
      }

      if (finished.has(name)) {
        return;
      }

      for (const next of edges.get(name) ?? []) {
        yield* visit(next, [...path, name]);
      }

      finished.add(name);
    });

  return Result.gen(function* acyclicBody() {
    for (const name of edges.keys()) {
      yield* visit(name, []);
    }
  });
};

/**
 * The local names a component references in the schema's target namespace, through QName-valued
 * attributes of the constructs `holds` finds in it.
 *
 * @param namespaces - The prefixes the schema binds.
 * @param targetNamespace - The schema's target namespace.
 * @param references - Each QName-valued reference the component makes, as written.
 * @returns The referenced local names in the target namespace, or an {@link XsdReadingError} for an
 *   undeclared prefix.
 */
const localReferences = (
  namespaces: ReadonlyMap<string, string>,
  targetNamespace: string,
  references: readonly string[],
): Result.Result<readonly string[], XsdReadingError> =>
  Result.map(Result.all(references.map((lexical) => resolveIn(namespaces, lexical))), (names) =>
    names.flatMap(({ local, namespace }) => (namespace === targetNamespace ? [local] : [])),
  );

/**
 * The model group references a group definition makes at any depth of its particles, an element
 * declaration's own type excluded: the references XML Schema forbids to lead back to the group
 * (Part 1, §3.8.6, mg-props-correct 2).
 *
 * @param node - A group definition or one of its particles.
 * @returns The `ref` of each `xs:group` reference.
 */
const groupReferencesIn = (node: Element): readonly string[] =>
  elementsOf(node).flatMap((child) => {
    if (isXs(child, "group")) {
      return Option.toArray(attributeOf(child, "ref"));
    }

    return isXs(child, "element") ? [] : groupReferencesIn(child);
  });

/**
 * The types a simple type is derived from in one step: its restriction's base, its list's item
 * type or its union's member types, read through the anonymous types written in place of a name
 * (Part 1, §3.14.6, st-props-correct 2: no simple type is derived from itself).
 *
 * @param node - An `xs:simpleType`, named or anonymous.
 * @returns The QNames, as written.
 */
const simpleBasesIn = (node: Element): readonly string[] =>
  elementsOf(node).flatMap((variety) => {
    if (!isXs(variety, "restriction") && !isXs(variety, "list") && !isXs(variety, "union")) {
      return [];
    }

    return [
      ...Option.toArray(attributeOf(variety, "base")),
      ...Option.toArray(attributeOf(variety, "itemType")),
      ...listAttributeOf(variety, "memberTypes"),
      ...xsChildren(variety, "simpleType").flatMap(simpleBasesIn),
    ];
  });

/**
 * The base a complex type's derivation step names, as written: none for a type with no step.
 *
 * @param complexType - The `xs:complexType`.
 * @returns The `base`, or an {@link XsdReadingError} for a step with none.
 */
const complexBaseIn = (complexType: Element): Result.Result<readonly string[], XsdReadingError> =>
  Result.flatMap(derivationOf(complexType), (step) =>
    Option.match(step, {
      onNone: () => Result.succeed([]),
      onSome: (held) => Result.map(requireAttribute(held, "base"), (base) => [base]),
    }),
  );

/**
 * Refuse a schema whose components are circular, as XML Schema forbids, so every reading that
 * follows a reference (a group's particles, an attribute group's, a type's bases, a substitution
 * group's heads) ends: a group that holds itself (Part 1, §3.8.6, mg-props-correct 2), an attribute
 * group that refers to itself (§3.6.3, src-attribute_group 3), a type derived from itself (§3.4.6,
 * ct-props-correct 3; §3.14.6, st-props-correct 2), or an element in its own substitution group
 * (§3.3.6, e-props-correct 4). Only references into the schema's own target namespace are
 * followed: a reference into another schema ends at its namespace.
 *
 * @param schema - The schema, but its acyclicity.
 * @returns Nothing, or an {@link XsdReadingError} naming the first cycle found.
 */
const checkAcyclic = (
  schema: Omit<XsdSchema, "substitutions">,
): Result.Result<void, XsdReadingError> =>
  Result.gen(function* checkAcyclicBody() {
    const { namespaces, targetNamespace } = schema;
    const graphOf = (
      components: ReadonlyMap<string, Element>,
      referencesOf: (node: Element) => Result.Result<readonly string[], XsdReadingError>,
    ): Result.Result<ReadonlyMap<string, readonly string[]>, XsdReadingError> =>
      Result.gen(function* graphOfBody() {
        const graph = new Map<string, readonly string[]>();

        for (const [name, node] of components) {
          graph.set(
            name,
            yield* localReferences(namespaces, targetNamespace, yield* referencesOf(node)),
          );
        }

        return graph;
      });

    yield* acyclic(
      "xs:group references",
      yield* graphOf(schema.groups, (node) => Result.succeed(groupReferencesIn(node))),
    );
    yield* acyclic(
      "xs:attributeGroup references",
      yield* graphOf(schema.attributeGroups, (node) =>
        Result.succeed(
          xsChildren(node, "attributeGroup").flatMap((reference) =>
            Option.toArray(attributeOf(reference, "ref")),
          ),
        ),
      ),
    );
    yield* acyclic(
      "type bases",
      yield* graphOf(new Map([...schema.complexTypes, ...schema.simpleTypes]), (node) =>
        isXs(node, "complexType") ? complexBaseIn(node) : Result.succeed(simpleBasesIn(node)),
      ),
    );

    const heads = new Map<string, readonly string[]>();

    for (const [name, declaration] of schema.elements) {
      heads.set(
        name,
        Option.toArray(yield* headOf(namespaces, declaration)).flatMap(({ local, namespace }) =>
          namespace === targetNamespace ? [local] : [],
        ),
      );
    }

    yield* acyclic("substitution group heads", heads);
  });

/**
 * Index a schema read from one document and the documents it includes.
 *
 * Every document must have the first one's target namespace, bind the same prefixes and have the
 * same `elementFormDefault`, so one set of bindings resolves every QName of the schema; the
 * components are the union of the documents', and the substitution groups are read over the union.
 *
 * @param documents - The schema documents as crust read them, the including document first.
 * @returns The index, or an {@link XsdReadingError} for a root that is not `xs:schema`, documents
 *   that disagree on the three, a component two documents declare, or circular components
 *   ({@link checkAcyclic}).
 */
const indexSchemas = (
  documents: Arr.NonEmptyReadonlyArray<XmlDocument>,
): Result.Result<XsdSchema, XsdReadingError> =>
  Result.gen(function* indexSchemasBody() {
    const parts = yield* Result.all(
      pipe(
        documents,
        Arr.map((document) => indexDocument(document)),
      ),
    );
    const [first, ...rest] = parts;

    for (const part of rest) {
      if (part.targetNamespace !== first.targetNamespace) {
        return yield* refuse(
          `an included document has the target namespace "${part.targetNamespace}", not the including document's "${first.targetNamespace}"`,
        );
      }

      if (!sameBindings(part.namespaces, first.namespaces) || part.qualified !== first.qualified) {
        return yield* refuse(
          "an included document binds its prefixes or sets elementFormDefault differently from the including document, which one set of bindings cannot read",
        );
      }
    }

    const elements = yield* mergeComponents(
      "element",
      parts.map((part) => part.elements),
    );
    const merged = {
      attributeGroups: yield* mergeComponents(
        "attributeGroup",
        parts.map((part) => part.attributeGroups),
      ),
      attributes: yield* mergeComponents(
        "attribute",
        parts.map((part) => part.attributes),
      ),
      complexTypes: yield* mergeComponents(
        "complexType",
        parts.map((part) => part.complexTypes),
      ),
      elements,
      groups: yield* mergeComponents(
        "group",
        parts.map((part) => part.groups),
      ),
      namespaces: first.namespaces,
      qualified: first.qualified,
      simpleTypes: yield* mergeComponents(
        "simpleType",
        parts.map((part) => part.simpleTypes),
      ),
      targetNamespace: first.targetNamespace,
      targetPrefix: first.targetPrefix,
    };

    const clash = Arr.findFirst([...merged.complexTypes.keys()], (name) =>
      merged.simpleTypes.has(name),
    );

    if (Option.isSome(clash)) {
      return yield* refuse(
        `the schema declares both a complex and a simple type ${clash.value}, which share one symbol space (XML Schema 1.0 Part 1, §2.5)`,
      );
    }

    yield* checkAcyclic(merged);

    return {
      ...merged,
      substitutions: yield* substitutionsOf(elements, first.namespaces, first.targetNamespace),
    };
  });

/**
 * Index a schema document that includes no other.
 *
 * @param document - A schema document as crust read it.
 * @returns The index, or an {@link XsdReadingError} when the root is not `xs:schema`.
 */
export const indexSchema = (document: XmlDocument): Result.Result<XsdSchema, XsdReadingError> =>
  indexSchemas([document]);

/**
 * Resolve a QName-valued attribute through the namespaces the schema element declares.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param schema - The schema the value is written in.
 * @param lexical - The value as written, such as `xs:string` or `ChoiceInteractionDType`.
 * @returns The resolved name; an unprefixed name with no default namespace is in no namespace. A
 *   prefix the schema element does not declare is an {@link XsdReadingError}.
 */
export const resolve = (
  schema: XsdSchema,
  lexical: string,
): Result.Result<ExpandedName, XsdReadingError> => resolveIn(schema.namespaces, lexical);

/**
 * The component a resolved name names, when it is a top-level component of this schema.
 *
 * @param schema - The schema to look in.
 * @param components - One of the schema's component maps.
 * @param name - The resolved name.
 * @returns The component, or `None` for a built-in, a foreign name or an undeclared one.
 */
const componentOf = (
  schema: XsdSchema,
  components: ReadonlyMap<string, Element>,
  name: ExpandedName,
): Option.Option<Element> =>
  name.namespace === schema.targetNamespace
    ? Option.fromNullishOr(components.get(name.local))
    : Option.none();

/**
 * The component a QName-valued attribute must name.
 *
 * Public, and stable while the vocabularies are derived: other vocabularies' readings share it.
 *
 * @param schema - The schema the value is written in.
 * @param components - The component map of the kind the value must name.
 * @param kind - That kind's construct name, for the refusal.
 * @param lexical - The value as written.
 * @returns The component, or an {@link XsdReadingError} when the schema declares none by that name.
 */
export const requireComponent = (
  schema: XsdSchema,
  components: ReadonlyMap<string, Element>,
  kind: string,
  lexical: string,
): Result.Result<Element, XsdReadingError> =>
  Result.gen(function* requireComponentBody() {
    const name = yield* resolve(schema, lexical);

    return yield* Option.match(componentOf(schema, components, name), {
      onNone: () => refuse(`no top-level xs:${kind} named ${lexical} is declared in this document`),
      onSome: (component) => Result.succeed(component),
    });
  });

/**
 * The first child of a construct that is one of the XSD constructs it must hold.
 *
 * @param node - The construct.
 * @param locals - The constructs it may hold, in order of preference.
 * @returns The first child found, or an {@link XsdReadingError} naming the construct when it holds
 *   none of them.
 */
const requireChild = (
  node: Element,
  locals: readonly string[],
): Result.Result<Element, XsdReadingError> =>
  Option.match(
    Arr.findFirst(elementsOf(node), (child) => locals.some((local) => isXs(child, local))),
    {
      onNone: () =>
        refuse(`an ${node.qname} holds none of ${locals.map((local) => `xs:${local}`).join(", ")}`),
      onSome: (child) => Result.succeed(child),
    },
  );

/**
 * The values of the XSD `whiteSpace` facet.
 */
const whiteSpaceFacets = ["preserve", "replace", "collapse"] as const;

/**
 * A simple type as a declaration or a derivation refers to it: by a QName, or as an anonymous
 * definition written in place.
 */
type SimpleTypeRef =
  | { readonly _tag: "Named"; readonly lexical: string }
  | { readonly _tag: "Anonymous"; readonly definition: Element };

/**
 * The class of a built-in type: `xs:string` preserves, `xs:normalizedString` replaces, and every
 * other built-in collapses, but for `xs:anySimpleType`, the type of an attribute declared with no
 * type, which preserves: XML Schema 1.0 Part 1, 3.1.4, normalizes a value validated by the simple
 * ur-type definition "as in the preserve case".
 *
 * @param local - The built-in's local name.
 * @returns Its class.
 */
const builtinWhiteSpace = (local: string): WhiteSpace => {
  if (local === "string" || local === "anySimpleType") {
    return "preserve";
  }

  return local === "normalizedString" ? "replace" : "collapse";
};

/**
 * The `whiteSpace` class of a simple type.
 *
 * @param schema - The schema the reference is written in.
 * @param ref - The type, by name or as an anonymous definition.
 * @returns Its class, or an {@link XsdReadingError} for a name that is no built-in and no simple
 *   type of the document, or a definition that is no list, union or restriction.
 */
const whiteSpaceOf = (
  schema: XsdSchema,
  ref: SimpleTypeRef,
): Result.Result<WhiteSpace, XsdReadingError> =>
  Result.gen(function* whiteSpaceOfBody() {
    if (ref._tag === "Named") {
      const name = yield* resolve(schema, ref.lexical);

      if (name.namespace === XS) {
        return builtinWhiteSpace(name.local);
      }

      const definition = yield* requireComponent(
        schema,
        schema.simpleTypes,
        "simpleType",
        ref.lexical,
      );

      return yield* whiteSpaceOf(schema, { _tag: "Anonymous", definition });
    }

    const variety = yield* requireChild(ref.definition, ["list", "union", "restriction"]);

    if (isXs(variety, "list")) {
      return "collapse";
    }

    if (isXs(variety, "union")) {
      const members: SimpleTypeRef[] = [
        ...listAttributeOf(variety, "memberTypes").map((lexical) => ({
          _tag: "Named" as const,
          lexical,
        })),
        ...xsChildren(variety, "simpleType").map((definition) => ({
          _tag: "Anonymous" as const,
          definition,
        })),
      ];
      const classes: WhiteSpace[] = [];

      for (const member of members) {
        classes.push(yield* whiteSpaceOf(schema, member));
      }

      return classes.length > 0 && classes.every((value) => value === "collapse")
        ? "collapse"
        : "union";
    }

    const facet = firstXs(variety, "whiteSpace");

    if (Option.isSome(facet)) {
      const value = yield* requireAttribute(facet.value, "value");

      return yield* Option.match(
        Arr.findFirst(whiteSpaceFacets, (candidate) => candidate === value),
        {
          onNone: () => refuse(`an xs:whiteSpace facet has the value ${value}`),
          onSome: (known) => Result.succeed(known),
        },
      );
    }

    const base = attributeOf(variety, "base");

    if (Option.isSome(base)) {
      return yield* whiteSpaceOf(schema, { _tag: "Named", lexical: base.value });
    }

    const definition = yield* requireChild(variety, ["simpleType"]);

    return yield* whiteSpaceOf(schema, { _tag: "Anonymous", definition });
  });

/**
 * The facets of XML Schema 1.0 Part 2, 4.3, by element name: what an anonymous restriction may
 * state beside its base.
 */
const facetNames: readonly FacetName[] = [
  "enumeration",
  "fractionDigits",
  "length",
  "maxExclusive",
  "maxInclusive",
  "maxLength",
  "minExclusive",
  "minInclusive",
  "minLength",
  "pattern",
  "totalDigits",
  "whiteSpace",
];

/**
 * The prefix the inventory writes XML Schema's built-ins with, whatever prefix a schema binds.
 */
const builtinPrefix = "xs";

/**
 * Write a QName-valued reference to a type as the inventory writes it.
 *
 * Public, and stable while the vocabularies are derived: every vocabulary's types are spelled with
 * it, so SSML's `xsd:token` is written `xs:token` as the ASI and MathML schemas write it. A name
 * spelled `xs:` is a built-in by construction, which the value domains read it as
 * (`domains.ts`): a schema that binds `xs` to another namespace, whose names would spell the same,
 * is refused.
 *
 * @param schema - The schema the reference is written in.
 * @param lexical - The QName as written, such as `xsd:token` or `m:length`.
 * @returns `xs:<local>` for a name in the XML Schema namespace, whatever prefix the schema binds to
 *   it, and any other name as written; an {@link XsdReadingError} for an undeclared prefix, or a
 *   name of another namespace written with the prefix `xs`.
 */
export const spell = (schema: XsdSchema, lexical: string): Result.Result<string, XsdReadingError> =>
  Result.flatMap(resolve(schema, lexical), (name) => {
    if (name.namespace === XS) {
      return Result.succeed(`${builtinPrefix}:${name.local}`);
    }

    return lexical.trim().startsWith(`${builtinPrefix}:`)
      ? refuse(
          `the type ${lexical} is written with the prefix ${builtinPrefix}, which the inventory keeps for XML Schema's built-ins, but names ${nameKey(name)}`,
        )
      : Result.succeed(lexical.trim());
  });

/**
 * Read one facet of an anonymous restriction.
 *
 * @param node - A child of the `xs:restriction` other than its annotation and its anonymous base.
 * @returns The facet, or an {@link XsdReadingError} for an element that is no XSD facet or has no
 *   `value`.
 */
const facetOf = (node: Element): Result.Result<Facet, XsdReadingError> =>
  Result.gen(function* facetOfBody() {
    const facet = yield* Option.match(
      Arr.findFirst(facetNames, (name) => isXs(node, name)),
      {
        onNone: () => refuse(`an xs:restriction holds an ${node.qname}, which is no XSD facet`),
        onSome: (name) => Result.succeed(name),
      },
    );

    return { facet, value: yield* requireAttribute(node, "value") };
  });

/**
 * Read an anonymous simple type's definition.
 *
 * Public, and stable while the vocabularies are derived: a vocabulary whose kinds have simple
 * content of an anonymous type reads that type with it.
 *
 * @param schema - The schema the type is written in.
 * @param definition - The anonymous `xs:simpleType` element.
 * @returns Its definition, every named type in it spelled; an {@link XsdReadingError} for a type
 *   that is no list, union or restriction, or a restriction that holds an element no facet is.
 */
export const inlineOf = (
  schema: XsdSchema,
  definition: Element,
): Result.Result<InlineType, XsdReadingError> => {
  const named = (lexical: string): Result.Result<TypeReading, XsdReadingError> =>
    Result.map(spell(schema, lexical), (name) => ({ _tag: "named", name }) as const);
  const referenced = (
    holder: Element,
    attribute: string,
  ): Result.Result<TypeReading, XsdReadingError> =>
    Option.match(attributeOf(holder, attribute), {
      onNone: () =>
        Result.flatMap(requireChild(holder, ["simpleType"]), (nested) => inlineOf(schema, nested)),
      onSome: named,
    });

  return Result.gen(function* inlineOfBody() {
    const variety = yield* requireChild(definition, ["list", "union", "restriction"]);

    if (isXs(variety, "list")) {
      return { _tag: "list", item: yield* referenced(variety, "itemType") } as const;
    }

    if (isXs(variety, "union")) {
      const members: TypeReading[] = [];

      for (const lexical of listAttributeOf(variety, "memberTypes")) {
        members.push(yield* named(lexical));
      }

      for (const nested of xsChildren(variety, "simpleType")) {
        members.push(yield* inlineOf(schema, nested));
      }

      return { _tag: "union", members } as const;
    }

    const facets: Facet[] = [];

    for (const node of elementsOf(variety)) {
      if (!isXs(node, "annotation") && !isXs(node, "simpleType")) {
        facets.push(yield* facetOf(node));
      }
    }

    return {
      _tag: "restriction",
      base: yield* referenced(variety, "base"),
      facets,
    } as const;
  });
};

/**
 * The designator the inventory records for a type: a named type's name, or for an anonymous one,
 * in place of a name, `list` or `union`, or for a restriction its base's designator.
 *
 * Public, and stable while the vocabularies are derived: a vocabulary that records an anonymous
 * type names it with it.
 *
 * @param type - The type.
 * @returns Its designator; a restriction's is read through nested anonymous restrictions to the
 *   named type, list or union they restrict.
 */
const designatorOf = (type: TypeReading): string =>
  Match.valueTags(type, {
    list: () => "list",
    named: ({ name }) => name,
    restriction: ({ base }) => designatorOf(base),
    union: () => "union",
  });

/**
 * Read the simple type a value is read under.
 *
 * Public, and stable while the vocabularies are derived: a vocabulary whose kinds are declared with
 * a simple type reads their text's type with it.
 *
 * @param schema - The schema the reference is written in.
 * @param ref - The type, by name or as an anonymous definition.
 * @returns Its designator, its definition when anonymous, and its class; an {@link XsdReadingError}
 *   for a type the reading rules do not read.
 */
export const valueTypeOf = (
  schema: XsdSchema,
  ref: SimpleTypeRef,
): Result.Result<ValueType, XsdReadingError> =>
  Result.gen(function* valueTypeOfBody() {
    const whiteSpace = yield* whiteSpaceOf(schema, ref);

    if (ref._tag === "Named") {
      return { inline: Option.none(), type: yield* spell(schema, ref.lexical), whiteSpace };
    }

    const inline = yield* inlineOf(schema, ref.definition);

    return { inline: Option.some(inline), type: designatorOf(inline), whiteSpace };
  });

/**
 * What an `xs:attribute` states of its attribute whatever its type: its name, and the declared use
 * and default.
 */
export interface AttributeUse {
  /**
   * The `xs:attribute` that declares or references it, which its provenance cites.
   */
  readonly declaration: Element;
  readonly name: string;
  readonly useDefault: UseDefault;
}

/**
 * One attribute an XSD type declares or references, as the reading finds it: its use, and either
 * the simple type its declaration states (`declared`) or, for a reference into the XML namespace
 * (`xml`), no type here, since `xml.xsd` declares it and `declarations.ts` reads it there.
 */
export type AttributeRow = AttributeUse &
  (({ readonly _tag: "declared" } & ValueType) | { readonly _tag: "xml" });

/**
 * The type of an attribute declared with neither a `type` nor an anonymous type: the simple
 * ur-type, `xs:anySimpleType` (XML Schema 1.0 Part 1, §3.2.2, `{type definition}`), its value
 * preserved ({@link builtinWhiteSpace}).
 */
const untypedAttribute: ValueType = {
  inline: Option.none(),
  type: "xs:anySimpleType",
  whiteSpace: builtinWhiteSpace("anySimpleType"),
};

/**
 * An attribute declaration's `use` when it states none (XML Schema 1.0 Part 1, §3.2.2,
 * `use = (optional | prohibited | required) : optional`).
 */
const attributeUseDefault = "optional";

/**
 * The simple type of a declaration that names its attribute.
 *
 * A declaration with neither a `type` nor an anonymous type has {@link untypedAttribute}'s.
 *
 * @param schema - The schema the declaration is in.
 * @param declaration - The `xs:attribute` element.
 * @returns The type, or an {@link XsdReadingError} for a type the reading rules do not read.
 */
export const declaredType = (
  schema: XsdSchema,
  declaration: Element,
): Result.Result<ValueType, XsdReadingError> => {
  const type = attributeOf(declaration, "type");

  if (Option.isSome(type)) {
    return valueTypeOf(schema, { _tag: "Named", lexical: type.value });
  }

  return Option.match(firstXs(declaration, "simpleType"), {
    onNone: () => Result.succeed(untypedAttribute),
    onSome: (definition) => valueTypeOf(schema, { _tag: "Anonymous", definition }),
  });
};

/**
 * Read an `xs:attribute`'s use and default: `use` is {@link attributeUseDefault} where it states
 * none, and a required attribute states no default (XML Schema 1.0 Part 1, §3.2.3,
 * src-attribute.2).
 *
 * @param declaration - The `xs:attribute` element.
 * @param name - Its attribute's name, which a refusal names.
 * @returns The use and default, or an {@link XsdReadingError} for a `use` of `prohibited`, a
 *   required attribute with a default, or a `fixed` value, which no pinned XSD the reading reads
 *   writes.
 */
const useDefaultOf = (
  declaration: Element,
  name: string,
): Result.Result<UseDefault, XsdReadingError> => {
  const use = Option.getOrElse(attributeOf(declaration, "use"), () => attributeUseDefault);
  const stated = attributeOf(declaration, "default");

  if (Option.isSome(attributeOf(declaration, "fixed"))) {
    return refuse(
      `the attribute ${name} has a fixed value, a value constraint the reading does not hold`,
    );
  }

  if (use === "optional") {
    return Result.succeed({ default: stated, use });
  }

  if (use !== "required") {
    return refuse(`the attribute ${name} has use="${use}"`);
  }

  return Option.match(stated, {
    onNone: () => Result.succeed({ default: Option.none(), use }),
    onSome: (value) =>
      refuse(
        `the required attribute ${name} has the default "${value}", which XML Schema forbids beside use="required" (Part 1, §3.2.3, src-attribute.2)`,
      ),
  });
};

/**
 * Read one attribute declaration or reference.
 *
 * @param schema - The schema the declaration is in.
 * @param declaration - The `xs:attribute` element.
 * @returns The row, or an {@link XsdReadingError} for a reference outside the XML namespace, a
 *   `use` of `prohibited`, or a type the reading rules do not read.
 */
const attributeRow = (
  schema: XsdSchema,
  declaration: Element,
): Result.Result<AttributeRow, XsdReadingError> =>
  Result.gen(function* attributeRowBody() {
    const named = attributeOf(declaration, "name");
    const name = Option.isSome(named) ? named.value : yield* requireAttribute(declaration, "ref");
    const held = { declaration, name, useDefault: yield* useDefaultOf(declaration, name) };

    if (yield* attributesQualified(declaration, "form")) {
      return yield* refuse(
        `the attribute ${name} has form="qualified", which puts it in its schema's target namespace; the reading reads a local attribute in none`,
      );
    }

    if (Option.isSome(named)) {
      return { _tag: "declared", ...held, ...(yield* declaredType(schema, declaration)) };
    }

    if ((yield* resolve(schema, name)).namespace !== XML) {
      return yield* refuse(`the attribute reference ${name} is not in the XML namespace`);
    }

    return { _tag: "xml", ...held };
  });

/**
 * The attribute declarations a holder states itself: its own `xs:attribute` children, then those
 * of each attribute group it references, in reference order.
 *
 * @param schema - The schema the holder is in.
 * @param holder - A complex type, a derivation step or an attribute group.
 * @returns The declarations, or an {@link XsdReadingError} for an unknown attribute group.
 */
const ownAttributes = (
  schema: XsdSchema,
  holder: Element,
): Result.Result<readonly Element[], XsdReadingError> =>
  Result.gen(function* ownAttributesBody() {
    const found = [...xsChildren(holder, "attribute")];

    for (const reference of xsChildren(holder, "attributeGroup")) {
      const group = yield* requireComponent(
        schema,
        schema.attributeGroups,
        "attributeGroup",
        yield* requireAttribute(reference, "ref"),
      );

      for (const each of yield* ownAttributes(schema, group)) {
        found.push(each);
      }
    }

    return found;
  });

/**
 * The derivation step of a complex type: the `extension` or `restriction` of its
 * `complexContent` or `simpleContent`, of which a complex type holds at most one (XML Schema 1.0
 * Part 1, §3.4.2, `(simpleContent | complexContent | ...)`).
 *
 * Public, and stable while the vocabularies are derived: the content-model IR reads a type's base
 * with it.
 *
 * @param complexType - The `xs:complexType` element.
 * @returns The step, `None` for a type with neither content child, or an {@link XsdReadingError}
 *   for a type with both, or a content child with neither step.
 */
export const derivationOf = (
  complexType: Element,
): Result.Result<Option.Option<Element>, XsdReadingError> => {
  const contents = elementsOf(complexType).filter(
    (child) => isXs(child, "complexContent") || isXs(child, "simpleContent"),
  );

  if (contents.length > 1) {
    return refuse(`an ${complexType.qname} holds ${contents.length} content children, not one`);
  }

  return Option.match(Arr.head(contents), {
    onNone: () => Result.succeed(Option.none()),
    onSome: (content) =>
      Result.map(requireChild(content, ["extension", "restriction"]), Option.some),
  });
};

/**
 * What a complex type's derivation step derives from, by what the reading reads of it:
 *
 * - `complex`: a complex type of this schema, whose content, attributes and wildcard the step
 *   inherits.
 * - `anyType`: `xs:anyType`, the base of a `complexContent` restriction that states its whole content
 *   and attributes itself.
 * - `simple`: a simple type, built-in or of this schema, the text of a `simpleContent` extension.
 */
type StepBase =
  | { readonly _tag: "anyType" }
  | { readonly _tag: "complex"; readonly definition: Element }
  | { readonly _tag: "simple"; readonly lexical: string };

/**
 * A complex type's derivation step and its base, classified.
 */
interface Derived {
  readonly base: StepBase;
  readonly step: Element;
}

/**
 * Read a complex type's derivation step and classify its base, refusing every base the reading
 * would read past: a `complexContent` extension of anything but a complex type of this schema (of
 * `xs:anyType`, whose content and attribute wildcard are not read, or of another schema's type,
 * whose content the schema's own prefixes cannot read), a `complexContent` restriction of anything
 * but such a type or `xs:anyType`, a `simpleContent` extension of a type of another schema, and a
 * `simpleContent` restriction, which the reading rules do not read.
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType` element, named or anonymous.
 * @returns The step and its base, `None` for a type with no derivation step, or an
 *   {@link XsdReadingError} for a base the reading does not read.
 */
const derivedOf = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<Option.Option<Derived>, XsdReadingError> =>
  Result.gen(function* derivedOfBody() {
    const step = yield* derivationOf(complexType);

    if (Option.isNone(step)) {
      return Option.none();
    }

    const lexical = yield* requireAttribute(step.value, "base");
    const name = yield* resolve(schema, lexical);
    const complex = componentOf(schema, schema.complexTypes, name);
    const simpleContent = Option.isSome(firstXs(complexType, "simpleContent"));
    const extension = isXs(step.value, "extension");
    const derived = (base: StepBase): Option.Option<Derived> =>
      Option.some({ base, step: step.value });

    if (Option.isSome(complex)) {
      return derived({ _tag: "complex", definition: complex.value });
    }

    if (simpleContent) {
      if (!extension) {
        return yield* refuse("a simpleContent restriction is not read");
      }

      if (name.namespace === XS || Option.isSome(componentOf(schema, schema.simpleTypes, name))) {
        return derived({ _tag: "simple", lexical });
      }

      return yield* refuse(
        `a simpleContent extends ${nameKey(name)}, which is no built-in and no type of this schema`,
      );
    }

    if (!extension && name.namespace === XS && name.local === "anyType") {
      return derived({ _tag: "anyType" });
    }

    return yield* refuse(
      `a complexContent ${extension ? "extension" : "restriction"} derives from ${nameKey(name)}, which is no complex type of this schema, so its content and attributes are not read`,
    );
  });

/**
 * The attribute declarations a complex type holds, its base type's included.
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType` element.
 * @returns The declarations in reading order (see the module comment).
 */
const attributesOf = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<readonly Element[], XsdReadingError> =>
  Result.gen(function* attributesOfBody() {
    const found = [...(yield* ownAttributes(schema, complexType))];

    for (const { base, step } of Option.toArray(yield* derivedOf(schema, complexType))) {
      if (base._tag === "complex") {
        for (const each of yield* attributesOf(schema, base.definition)) {
          found.push(each);
        }
      }

      for (const each of yield* ownAttributes(schema, step)) {
        found.push(each);
      }
    }

    return found;
  });

/**
 * Read the attributes a complex type holds, its base type's included, in reading order (see the
 * module comment).
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType` element.
 * @returns Each declaration's or reference's row, or an {@link XsdReadingError} for one the
 *   reading rules do not read.
 */
export const attributeRowsOf = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<readonly AttributeRow[], XsdReadingError> =>
  Result.flatMap(attributesOf(schema, complexType), (declarations) =>
    Result.all(declarations.map((declaration) => attributeRow(schema, declaration))),
  );

/**
 * An attribute wildcard as the IR states it: its namespace constraint as the XSD writes it, and its
 * processing.
 */
type AttributeWildcardReading = Pick<AttributeWildcard, "namespace" | "processing">;

/**
 * The `namespace` values of a wildcard the reading covers: every one the pinned XSDs write. A list
 * of namespace names, which no pinned XSD writes, is refused.
 */
const namespaceReadings: ReadonlyMap<string, NamespaceConstraint> = new Map([
  ["##any", "##any"],
  ["##local", "##local"],
  ["##other", "##other"],
]);

/**
 * What each `processContents` value of a wildcard means.
 */
const processingReadings: ReadonlyMap<string, Processing> = new Map([
  ["lax", "lax"],
  ["skip", "skip"],
  ["strict", "strict"],
]);

/**
 * The XSD defaults of a wildcard's attributes, read when it omits them: `namespace = ... : ##any`
 * and `processContents = (lax | skip | strict) : strict`, alike for `xs:any` and `xs:anyAttribute`
 * (XML Schema 1.0 Part 1, §3.10.2 and §3.4.2).
 */
const wildcardDefaults = { namespace: "##any", processContents: "strict" } as const;

/**
 * Read a value of a wildcard's attribute through its table of readings.
 *
 * @param node - The wildcard.
 * @param name - The attribute, `namespace` or `processContents`.
 * @param readings - What each value the reading covers means.
 * @returns The value's meaning, its {@link wildcardDefaults} entry's when the wildcard omits it, or
 *   an {@link XsdReadingError} for a value the table lacks.
 */
const readWildcardAttribute = <A>(
  node: Element,
  name: keyof typeof wildcardDefaults,
  readings: ReadonlyMap<string, A>,
): Result.Result<A, XsdReadingError> => {
  const value = Option.getOrElse(attributeOf(node, name), () => wildcardDefaults[name]);

  return Option.match(Option.fromNullishOr(readings.get(value)), {
    onNone: () => refuse(`an ${node.qname} has ${name}="${value}", which the IR does not read`),
    onSome: (reading) => Result.succeed(reading),
  });
};

/**
 * Read a wildcard's namespace constraint and processing, with the XSD defaults
 * ({@link wildcardDefaults}).
 *
 * Public, and stable while the vocabularies are derived: the content-model IR reads an element
 * wildcard with it.
 *
 * @param node - An `xs:any` or `xs:anyAttribute` element.
 * @returns The wildcard, or an {@link XsdReadingError} for a namespace list or an unknown
 *   `processContents`, which the IR does not hold.
 */
export const wildcardOf = (
  node: Element,
): Result.Result<AttributeWildcardReading, XsdReadingError> =>
  Result.gen(function* wildcardOfBody() {
    return {
      namespace: yield* readWildcardAttribute(node, "namespace", namespaceReadings),
      processing: yield* readWildcardAttribute(node, "processContents", processingReadings),
    };
  });

/**
 * The attribute groups a holder references, their own references included, in reading order.
 *
 * @param schema - The schema the holder is in.
 * @param holder - A complex type, a derivation step or an attribute group.
 * @returns The groups, or an {@link XsdReadingError} for an unknown attribute group.
 */
const attributeGroupsOf = (
  schema: XsdSchema,
  holder: Element,
): Result.Result<readonly Element[], XsdReadingError> =>
  Result.gen(function* attributeGroupsOfBody() {
    const found: Element[] = [];

    for (const reference of xsChildren(holder, "attributeGroup")) {
      const group = yield* requireComponent(
        schema,
        schema.attributeGroups,
        "attributeGroup",
        yield* requireAttribute(reference, "ref"),
      );

      for (const each of [group, ...(yield* attributeGroupsOf(schema, group))]) {
        found.push(each);
      }
    }

    return found;
  });

/**
 * The wildcard holders state themselves, the complete wildcard of XML Schema 1.0 Part 1, 3.4.2:
 * each holder's `xs:anyAttribute` and its attribute groups'.
 *
 * @param schema - The schema the holders are in.
 * @param holders - A complex type, and its derivation step when it has one.
 * @returns The one wildcard they state, or `None`; an {@link XsdReadingError} for two, whose
 *   intersection the reading does not compute.
 */
const completeWildcardOf = (
  schema: XsdSchema,
  holders: readonly Element[],
): Result.Result<Option.Option<AttributeWildcardReading>, XsdReadingError> =>
  Result.gen(function* completeWildcardOfBody() {
    const found: AttributeWildcardReading[] = [];

    for (const holder of holders) {
      for (const node of [holder, ...(yield* attributeGroupsOf(schema, holder))]) {
        for (const wildcard of xsChildren(node, "anyAttribute")) {
          found.push(yield* wildcardOf(wildcard));
        }
      }
    }

    return found.length > 1
      ? yield* refuse(
          `a complex type states ${found.length} attribute wildcards, whose intersection is not read`,
        )
      : Arr.head(found);
  });

/**
 * Read a complex type's attribute wildcard, as XML Schema 1.0 Part 1, 3.4.2, builds it.
 *
 * A type with no derivation, and a restriction, hold their complete wildcard alone. An extension
 * holds the union of its complete wildcard and its base type's (XML Schema 1.0 Part 1, 3.10.6):
 * the base's when it states none, else `##any` when either is `##any`, and otherwise their shared
 * constraint, with the complete wildcard's processing. Both wildcards of an extension are its
 * schema's, so two `##other`s exclude the same namespace and their union is `##other`; the union
 * of `##local` and `##other` is no constraint the IR writes, and is refused.
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType` element, named or anonymous.
 * @returns The wildcard, `None` when the type admits only its declared attributes; an
 *   {@link XsdReadingError} for a base the reading does not read ({@link derivedOf}), an
 *   extension of `xs:anyType` among them, whose wildcard is not read.
 * @see {@link https://www.w3.org/TR/xmlschema-1/#Complex_Type_Definitions | XML Schema 1.0, Complex Type Definitions}
 */
export const attributeWildcardOf = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<Option.Option<AttributeWildcardReading>, XsdReadingError> =>
  Result.gen(function* attributeWildcardOfBody() {
    const derived = yield* derivedOf(schema, complexType);
    const complete = yield* completeWildcardOf(schema, [
      complexType,
      ...Option.toArray(derived).map(({ step }) => step),
    ]);

    if (Option.isNone(derived) || isXs(derived.value.step, "restriction")) {
      return complete;
    }

    const { base } = derived.value;
    const inherited =
      base._tag === "complex" ? yield* attributeWildcardOf(schema, base.definition) : Option.none();

    if (Option.isNone(complete) || Option.isNone(inherited)) {
      return Option.orElse(complete, () => inherited);
    }

    const own = complete.value;
    const theirs = inherited.value.namespace;

    if (own.namespace === "##any" || theirs === "##any") {
      return Option.some({ namespace: "##any", processing: own.processing });
    }

    if (own.namespace !== theirs) {
      return yield* refuse(
        `an extension's attribute wildcard ${own.namespace} over its base's ${theirs}, whose union (XML Schema 1.0 Part 1, §3.10.6) no namespace constraint the IR holds writes`,
      );
    }

    return Option.some(own);
  });

/**
 * Read an `xs:boolean` attribute of an XSD construct.
 *
 * @param node - The construct.
 * @param name - The attribute, such as `mixed` or `abstract`.
 * @returns Its value, `None` when the construct does not carry it, or an {@link XsdReadingError}
 *   for a value that is no `xs:boolean`.
 */
const booleanAttributeOf = (
  node: Element,
  name: string,
): Result.Result<Option.Option<boolean>, XsdReadingError> =>
  Option.match(attributeOf(node, name), {
    onNone: () => Result.succeed(Option.none()),
    onSome: (value) =>
      Option.match(booleanOf(value), {
        onNone: () => refuse(`an ${node.qname} has ${name}="${value}", which is no xs:boolean`),
        onSome: (held) => Result.succeed(Option.some(held)),
      }),
  });

/**
 * `mixed`'s XSD default, the effective mixed of a type that states it neither on its
 * `complexContent` nor on itself (XML Schema 1.0 Part 1, §3.4.2, `mixed = boolean : false`).
 */
const mixedDefault = false;

/**
 * Whether a derivation step's own content is empty, every model group it writes empty content
 * ({@link isEmptyContent}), or none written (XML Schema 1.0 Part 1, §3.4.2, clause 2.1).
 *
 * @param step - The `xs:extension` or `xs:restriction`, or a complex type with no step.
 * @returns Whether it states no particle.
 */
const explicitlyEmpty = (step: Element): Result.Result<boolean, XsdReadingError> =>
  Result.map(
    Result.all(
      elementsOf(step)
        .filter((node) => isCompositor(node) || isXs(node, "group"))
        .map(isEmptyContent),
    ),
    (empties) => empties.every((empty) => empty),
  );

/**
 * Whether a complex type admits character data between its children: its `{content type}`'s
 * variety is mixed, as XML Schema 1.0 Part 1, §3.4.2, builds it.
 *
 * The type's effective mixed is its `complexContent`'s `mixed`, else its own, else
 * {@link mixedDefault} (clause 1). A type with no `complexContent`, and a restriction, are mixed
 * exactly when the effective mixed is true (clause 3.1.2; a restriction inherits nothing). An
 * extension whose effective content is empty, no particle of its own and not mixed, takes its
 * base's content type (clause 3.2.1); any other is mixed when its effective mixed is, and when its
 * base's content type is not empty the two must agree (§3.4.6, Derivation Valid (Extension),
 * clause 1.4.3.2.2.1).
 *
 * Public, and stable while the vocabularies are derived: the content-model IR reads a type's
 * `{content type}` with it.
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType` element.
 * @returns Whether it is mixed, or an {@link XsdReadingError} for an extension whose mixedness
 *   breaks its base's, or a base the reading does not read ({@link derivedOf}).
 */
export const mixedOf = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<boolean, XsdReadingError> =>
  Result.gen(function* mixedOfBody() {
    const content = firstXs(complexType, "complexContent");
    const stated = Option.isSome(content)
      ? yield* booleanAttributeOf(content.value, "mixed")
      : Option.none();
    const effective = Option.isSome(stated)
      ? stated.value
      : Option.getOrElse(yield* booleanAttributeOf(complexType, "mixed"), () => mixedDefault);

    if (Option.isNone(content)) {
      return effective;
    }

    const derived = yield* derivedOf(schema, complexType);

    if (Option.isNone(derived)) {
      return yield* refuse(`an ${complexType.qname}'s complexContent holds no derivation step`);
    }

    const { base, step } = derived.value;

    if (isXs(step, "restriction") || base._tag !== "complex") {
      return effective;
    }

    const baseMixed = yield* mixedOf(schema, base.definition);

    if (!effective && (yield* explicitlyEmpty(step))) {
      return baseMixed;
    }

    const baseEmpty =
      !baseMixed &&
      (yield* Result.all(
        (yield* contentParticles(schema, base.definition)).map(isEmptyContent),
      )).every((empty) => empty);

    if (!baseEmpty && baseMixed !== effective) {
      return yield* refuse(
        `an ${complexType.qname} extends a ${baseMixed ? "mixed" : "element-only"} base as ${effective ? "mixed" : "element-only"} content, which XML Schema forbids (Part 1, §3.4.6, Derivation Valid (Extension), clause 1.4.3.2.2.1)`,
      );
    }

    return effective;
  });

/**
 * Whether one model group a type's content writes is empty content, as XML Schema 1.0 Part 1,
 * §3.4.2, clause 2.1, reads it: an `xs:all` or `xs:sequence` with no particle (2.1.2), an
 * `xs:choice` with no particle and `minOccurs` 0 (2.1.3), or any of the four, a group reference
 * included, with `maxOccurs` 0 (2.1.4). A group reference whose group's compositor is empty is not:
 * it is a particle, so the content is element-only, and admits whitespace.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR (`models.ts`) drops
 * empty content from a type's particles with it.
 *
 * @param node - An `xs:all`, `xs:choice`, `xs:sequence` or `xs:group` reference among a type's or a
 *   derivation step's children.
 * @returns Whether it is empty content, or an {@link XsdReadingError} for an unread bound.
 */
export const isEmptyContent = (node: Element): Result.Result<boolean, XsdReadingError> =>
  Result.map(occursOf(node), (occurs) => {
    const held = particlesOf(node).length > 0;

    return (
      Option.contains(occurs.max, 0) ||
      ((isXs(node, "all") || isXs(node, "sequence")) && !held) ||
      (isXs(node, "choice") && !held && occurs.min === 0)
    );
  });

/**
 * Read the type of a complex type's simple content: the base its `xs:extension` extends, through
 * the simple content of a complex base.
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType`, of simple content.
 * @returns The text's type, or an {@link XsdReadingError} for a type of no simple content, a base
 *   the reading does not read ({@link derivedOf}), a `simpleContent` restriction among them, or a
 *   complex base with no simple content.
 */
export const textTypeOf = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<ValueType, XsdReadingError> =>
  Result.gen(function* textTypeOfBody() {
    const derived = yield* derivedOf(schema, complexType);

    if (Option.isNone(derived) || Option.isNone(firstXs(complexType, "simpleContent"))) {
      return yield* refuse(`an ${complexType.qname} has no simple content`);
    }

    const { base } = derived.value;

    return yield* Match.valueTags(base, {
      anyType: () => refuse("a simpleContent derives from xs:anyType"),
      complex: ({ definition }) => textTypeOf(schema, definition),
      simple: ({ lexical }) => valueTypeOf(schema, { _tag: "Named", lexical }),
    });
  });

/**
 * A particle's `minOccurs` and `maxOccurs` when it states neither (XML Schema 1.0 Part 1, §3.9.2,
 * `maxOccurs = (nonNegativeInteger | unbounded) : 1` and `minOccurs = nonNegativeInteger : 1`).
 */
const occursDefault = 1;

/**
 * Read an occurrence bound.
 *
 * @param particle - The particle the bound is on.
 * @param value - The bound as written.
 * @returns The count, or an {@link XsdReadingError} when it is not a non-negative integer.
 */
const countOf = (particle: Element, value: string): Result.Result<number, XsdReadingError> =>
  regex("^\\d+$", "u").test(value)
    ? Result.succeed(Number(value))
    : refuse(`an ${particle.qname} has the occurrence bound ${value}`);

/**
 * The occurrence a particle's `minOccurs` and `maxOccurs` state, each {@link occursDefault} when
 * absent.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR (`models.ts`) reads
 * content models' structure with it.
 *
 * @param particle - An element, a compositor, a group reference or a wildcard.
 * @returns Its occurrence.
 */
export const occursOf = (particle: Element): Result.Result<Occurs, XsdReadingError> =>
  Result.gen(function* occursOfBody() {
    const occurs: Occurs = {
      max: yield* Option.match(attributeOf(particle, "maxOccurs"), {
        onNone: () => Result.succeed(Option.some(occursDefault)),
        onSome: (value) =>
          value.trim() === "unbounded"
            ? Result.succeed(Option.none())
            : Result.map(countOf(particle, value), Option.some),
      }),
      min: yield* Option.match(attributeOf(particle, "minOccurs"), {
        onNone: () => Result.succeed(occursDefault),
        onSome: (value) => countOf(particle, value),
      }),
    };

    if (Option.exists(occurs.max, (max) => occurs.min > max)) {
      return yield* refuse(
        `an ${particle.qname} has minOccurs ${occurs.min} past its maxOccurs, which XML Schema forbids (Part 1, §3.9.6, p-props-correct 2.1)`,
      );
    }

    return occurs;
  });

/**
 * Write a name declared in a schema's target namespace with the prefix the schema binds to it.
 *
 * @param schema - The schema.
 * @param local - The declared name.
 * @returns `prefix:local`, or `local` when the schema writes its target namespace unprefixed.
 */
export const qualify = (schema: XsdSchema, local: string): string =>
  schema.targetPrefix === "" ? local : `${schema.targetPrefix}:${local}`;

/**
 * `abstract`'s XSD default (XML Schema 1.0 Part 1, §3.3.2, `abstract = boolean : false`).
 */
const abstractDefault = false;

/**
 * Whether an element declaration is abstract, so that no element of its name is valid.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR skips abstract
 * declarations with it.
 *
 * @param declaration - The `xs:element` element.
 * @returns Its `abstract` read as an `xs:boolean`, {@link abstractDefault} when it states none, or
 *   an {@link XsdReadingError} for a value that is no `xs:boolean`.
 */
export const isAbstract = (declaration: Element): Result.Result<boolean, XsdReadingError> =>
  Result.map(
    booleanAttributeOf(declaration, "abstract"),
    Option.getOrElse(() => abstractDefault),
  );

/**
 * `nillable`'s XSD default (XML Schema 1.0 Part 1, §3.3.2, `nillable = boolean : false`).
 */
const nillableDefault = false;

/**
 * Refuse an element declaration that states what changes its elements' validity and the reading
 * does not hold: `nillable="true"`, under which `xsi:nil` may empty an element whatever its content
 * model, and a `fixed` value, a value constraint on its text (Part 1, §3.3.2). No pinned XSD writes
 * either; a `default` is read past, since it only supplies a value an empty element is assessed
 * with.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR reads every element
 * declaration through it.
 *
 * @param declaration - The `xs:element` element.
 * @returns Nothing, or an {@link XsdReadingError} for a nillable or fixed declaration.
 */
export const plainDeclaration = (declaration: Element): Result.Result<void, XsdReadingError> =>
  Result.gen(function* plainDeclarationBody() {
    const name = Option.getOrElse(attributeOf(declaration, "name"), () => declaration.qname);

    if (
      Option.getOrElse(yield* booleanAttributeOf(declaration, "nillable"), () => nillableDefault)
    ) {
      return yield* refuse(
        `the element ${name} is nillable, so xsi:nil may empty it whatever its content model, which the reading does not hold`,
      );
    }

    if (Option.isSome(attributeOf(declaration, "fixed"))) {
      return yield* refuse(
        `the element ${name} has a fixed value, a value constraint the reading does not hold`,
      );
    }
  });

/**
 * The particles a compositor or a group definition holds, in order.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR (`models.ts`) reads
 * content models' structure with it.
 *
 * @param node - The parent construct.
 * @returns Its children other than annotations.
 */
export const particlesOf = (node: Element): readonly Element[] =>
  elementsOf(node).filter((child) => !isXs(child, "annotation"));

/**
 * The particles a complex type's content states, with its base type's ahead of them for an
 * extension.
 *
 * Public, and stable while the vocabularies are derived: the content-model IR (`models.ts`) reads
 * content models' structure with it.
 *
 * @param schema - The schema the type is in.
 * @param complexType - The `xs:complexType` element.
 * @returns The particles, in content order.
 */
export const contentParticles = (
  schema: XsdSchema,
  complexType: Element,
): Result.Result<readonly Element[], XsdReadingError> =>
  Result.gen(function* contentParticlesBody() {
    const isParticle = (node: Element): boolean => isCompositor(node) || isXs(node, "group");
    const content = firstXs(complexType, "complexContent");

    if (Option.isNone(content)) {
      return elementsOf(complexType).filter(isParticle);
    }

    const derived = yield* derivedOf(schema, complexType);

    if (Option.isNone(derived)) {
      return yield* refuse(`an ${complexType.qname}'s complexContent holds no derivation step`);
    }

    const { base, step } = derived.value;
    const inherited =
      isXs(step, "extension") && base._tag === "complex"
        ? yield* contentParticles(schema, base.definition)
        : [];

    return [...inherited, ...elementsOf(step).filter(isParticle)];
  });

/**
 * A schema read from a pinned XSD and the pinned XSDs it includes: every document, by its path in
 * reading order, and the schema they make together.
 */
export interface SchemaSet {
  readonly placed: ReadonlyMap<SourcePath, Placed>;
  readonly schema: XsdSchema;
}

/**
 * The pinned XSDs a schema document includes, in the order its `xs:include` elements name them.
 *
 * A `schemaLocation` is a URI reference, resolved against the URL the including document is pinned
 * at, and must be the URL of another pin. The deriver reads no `xs:redefine` or `xs:override`, and
 * refuses a document that has one rather than read it without them; `xs:import` names another
 * namespace's schema, which the including vocabulary reads by itself, and is not followed.
 *
 * @param path - The including document's pin.
 * @param document - Its tree.
 * @returns The included pins, or an {@link XsdReadingError} for a redefinition, an override, or a
 *   location that resolves to no pin.
 */
export const includesOf = (
  path: SourcePath,
  document: XmlDocument,
): Result.Result<readonly SourcePath[], XsdReadingError> =>
  Result.gen(function* includesOfBody() {
    const refused = Arr.findFirst(
      elementsOf(document.root),
      (child) => isXs(child, "redefine") || isXs(child, "override"),
    );

    if (Option.isSome(refused)) {
      return yield* refuse(
        `${path} has an ${refused.value.qname}, which redefines the components of another document`,
      );
    }

    const included: SourcePath[] = [];

    for (const include of xsChildren(document.root, "include")) {
      const location = yield* requireAttribute(include, "schemaLocation");
      const url = Option.fromNullishOr(URL.parse(location, sources[path].url));

      if (Option.isNone(url)) {
        return yield* refuse(
          `${path} includes ${location}, which does not resolve to a URL against ${sources[path].url}`,
        );
      }

      const { href } = url.value;
      const pinned = Arr.findFirst(sourcePaths, (candidate) => sources[candidate].url === href);

      if (Option.isNone(pinned)) {
        return yield* refuse(
          `${path} includes ${location}, which resolves to ${href}, a file no pin in src/vocab/derive/sources.ts describes`,
        );
      }

      included.push(pinned.value);
    }

    return included;
  });

/**
 * Read a pinned XSD, every pinned XSD it includes, and theirs, each once, and index them as one
 * schema.
 *
 * The documents are read depth first: the entry, then each document it includes, in order, each
 * followed by the documents it includes before the next.
 *
 * @param path - The entry document's pin.
 * @returns The documents in reading order and their schema.
 */
export const loadSchemaSet = Effect.fn("vocab.loadSchemaSet")(function* loadSchemaSet(
  path: SourcePath,
) {
  const entry = yield* readPlaced(path);
  const placed = new Map<SourcePath, Placed>([[path, entry]]);
  const pending = [...(yield* Effect.fromResult(includesOf(path, entry.document)))];

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    if (placed.has(next)) {
      continue;
    }

    const read = yield* readPlaced(next);

    placed.set(next, read);
    for (const each of [
      ...(yield* Effect.fromResult(includesOf(next, read.document))),
    ].toReversed()) {
      pending.unshift(each);
    }
  }

  const [, ...included] = placed.values();
  const schema = yield* Effect.fromResult(
    indexSchemas([entry.document, ...included.map(({ document }) => document)]),
  );

  return { placed, schema } satisfies SchemaSet;
});

/**
 * Read a pinned XSD and the pinned XSDs it includes, and index them.
 *
 * @param path - The entry document's pin.
 * @returns The indexed schema.
 */
export const loadSchema = Effect.fn("vocab.loadSchema")(function* loadSchema(path: SourcePath) {
  return (yield* loadSchemaSet(path)).schema;
});
