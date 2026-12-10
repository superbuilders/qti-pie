/**
 * The grammar judge's named element rules (`#pantry/grammar/judge.ts`): the laws of HTML, MathML,
 * SSML, Data-SSML, the foreign classes, the attribute names and `xsi:type` that the law table
 * names beside the content models and the value domains, each a host predicate over one document's
 * elements as the walk met them.
 *
 * Each law states the meaning the law oracle (`#pantry/test/oracle.ts`) and the database's law
 * stated before it, read over the tree: an element's parent, ancestors, children and attributes
 * are read from the walk's elements, never from stored rows, and nothing is folded. Every table a
 * law reads of the grammar is built once, when the module loads, and every pattern compiled once
 * per process. The oracle stays the second implementation its tests hold this module's verdicts
 * to.
 *
 * `Document lang` is no law of one document: it reads the manifest's metadata against the
 * documents its resources list, so the package's admission judges it, not this module.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option, Result } from "effect";
import { collapsed } from "@qti-pie/crust/text.ts";
import { uriReference, uriScheme } from "@qti-pie/crust/uri.ts";
import { compile, patternFlags } from "#pantry/grammar/domains.ts";
import {
  cnDefaultType,
  cnForms,
  cnPatternOf,
  mathArities,
  mathHeadOperators,
  mathHeadQualifiers,
  mathQualifiers,
} from "#pantry/grammar/expression.ts";
import type { Breach, Judgment, LawName, Visited } from "#pantry/grammar/judge.ts";
import { attributeNameOf, isElement } from "#pantry/grammar/judge.ts";
import { foreignKinds, isForeignKind } from "#pantry/grammar/kinds.ts";
import { expandedText } from "#pantry/grammar/names.ts";
import { grammar as production } from "#pantry/grammar/production.ts";
import { expandedNameOf } from "#pantry/grammar/type-names.ts";
import { governorOf } from "#pantry/grammar/views.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { attributePrefixOf, handleNameOf } from "#pantry/model/xdm.ts";
import type { XdmAttribute, XdmDocument, XdmElement } from "#pantry/model/xdm.ts";
import { dataSsmlMembers, dataSsmlOf } from "#pantry/vocab/data-ssml.ts";
import { builtinDomainOf } from "#pantry/vocab/derive/domains.ts";
import { mathmlNamespace, namespaceNameOf, xsNamespace } from "#pantry/vocab/namespaces.ts";
import { typeAvailable } from "#pantry/vocab/open.ts";

/**
 * A law over one element: its breaches there, none where it holds.
 */
export type ElementRule = (visited: Visited, tables: Judgment) => readonly Breach[];

/**
 * A law over a whole document: its breaches, read from the tree and its elements in document
 * order.
 */
export type DocumentRule = (
  tree: XdmDocument<Composed>,
  elements: readonly Visited[],
  tables: Judgment,
) => readonly Breach[];

/**
 * A document's elements as the rules read them: each element's walk record by the element, its
 * parent's (none for the root), and its element children in order.
 */
interface Family {
  readonly childrenOf: (visited: Visited) => readonly Visited[];
  readonly parentOf: (visited: Visited) => Visited | undefined;
}

/**
 * The family of each walk's elements, built once per document.
 */
const families = new WeakMap<readonly Visited[], Family>();

/**
 * Read a document's family from its walk: each element's children are the walk records of its
 * element children, in order.
 *
 * @param elements - The walk's elements, in document order.
 * @returns The family.
 */
const familyOf = (elements: readonly Visited[]): Family =>
  families.getOrInsertComputed(elements, () => {
    const byElement = new Map<XdmElement<Composed>, Visited>(
      elements.map((visited) => [visited.element, visited] as const),
    );
    const parents = new Map<Visited, Visited>();
    const children = new Map<Visited, Visited[]>();
    for (const visited of elements) {
      const own: Visited[] = [];
      for (const child of visited.element.children) {
        const held = isElement(child) ? byElement.get(child) : undefined;
        if (held !== undefined) {
          own.push(held);
          parents.set(held, visited);
        }
      }

      children.set(visited, own);
    }

    return {
      childrenOf: (visited) => children.get(visited) ?? [],
      parentOf: (visited) => parents.get(visited),
    };
  });

/**
 * An element's ancestors, nearest first, the root last; none for the root.
 *
 * @param family - The document's family.
 * @param visited - The element.
 * @returns Its ancestors.
 */
const ancestorsOf = (family: Family, visited: Visited): readonly Visited[] => {
  const chain: Visited[] = [];
  for (let above = family.parentOf(visited); above !== undefined; above = family.parentOf(above)) {
    chain.push(above);
  }

  return chain;
};

/**
 * Read an element's closed attribute as written.
 *
 * @param element - The element.
 * @param handle - The attribute's `AttributeName` handle.
 * @returns Its lexical form, none when the element carries no such attribute.
 */
const valueOf = (element: XdmElement<Composed>, handle: string): Option.Option<string> =>
  Option.fromUndefinedOr(
    element.attributes.find(
      (attribute) => attribute.name._tag === "closed" && attribute.name.handle === handle,
    )?.lexical,
  );

/**
 * Read an element's closed attribute collapsed.
 *
 * @param element - The element.
 * @param handle - The attribute's handle.
 * @returns Its collapsed form, none when the element carries no such attribute.
 */
const collapsedOf = (element: XdmElement<Composed>, handle: string): Option.Option<string> =>
  Option.map(valueOf(element, handle), collapsed);

/**
 * Make a breach at an element.
 *
 * @param visited - The element.
 * @param law - The law.
 * @param read - What the law read that broke.
 * @returns The breach.
 */
const at = (visited: Visited, law: LawName, read: Readonly<Record<string, string>>): Breach => ({
  law,
  node: visited.path,
  read,
  start: visited.start,
});

/**
 * An element's namespace name: a closed kind's `ElementName` namespace, a foreign element's own.
 *
 * @param tables - The grammar's tables.
 * @param visited - The element.
 * @returns The namespace name, empty for none; none for a closed kind no name holds.
 */
const namespaceOf = (tables: Judgment, visited: Visited): Option.Option<string> =>
  visited.element._tag === "element"
    ? Option.map(
        tables.grammar.kinds.elementName.lookup({ kind: visited.element.kind }),
        ({ namespace }) => namespace,
      )
    : Option.some(visited.element.name.namespace);

/**
 * Name the class a namespace name has against another (XML Schema Part 1 §3.10.4): absent when
 * it is empty, own when it is the other, and other otherwise.
 *
 * @param uri - The namespace name.
 * @param against - The namespace name it is classed against.
 * @returns The class.
 */
const classAgainst = (uri: string, against: string): "absent" | "other" | "own" => {
  if (uri === "") {
    return "absent";
  }

  return uri === against ? "own" : "other";
};

/**
 * The open attribute class of each namespace class: a name in no namespace, in its element's, and
 * in another.
 */
const attributeClasses = {
  absent: "no-namespace",
  other: "foreign",
  own: "own-namespace",
} as const;

/**
 * The prefixes no namespace other than none, `xml`'s or `xmlns`'s is bound to.
 */
const unboundPrefixes: ReadonlySet<string> = new Set(["", "xml", "xmlns"]);

/**
 * Decide law "Attribute prefix": an attribute's prefix agrees with the namespace its name is in. A
 * name in no namespace, a closed one whose handle spells no prefix or one of the `data-*` and
 * `no-namespace` classes, has none; an `xml:` name has `xml`; and a name in any other namespace,
 * an `xsi:` or `xlink:` handle's or one of the `own-namespace` and `foreign` classes, has a prefix
 * that is neither none, `xml` nor `xmlns`.
 *
 * @param attribute - The attribute.
 * @returns Whether its prefix agrees.
 */
const prefixAgrees = (attribute: XdmAttribute<Composed>): boolean => {
  const prefix = attributePrefixOf(attribute.name);
  const name = attribute.name;
  const spelled = name._tag === "closed" ? handleNameOf(name.handle).prefix : "";
  if (
    name._tag === "own-namespace" ||
    name._tag === "foreign" ||
    (spelled !== "" && spelled !== "xml")
  ) {
    return !unboundPrefixes.has(prefix);
  }

  return prefix === spelled;
};

/**
 * The kinds production's `AnonymousType` holds: an element of one has a type of its own, which no
 * `xsi:type` names.
 */
const anonymousTypes: ReadonlySet<string> = new Set(
  production.xsi.anonymousType.rows.map(({ kind }) => kind),
);

/**
 * Production's `XsiType` pairs, `kind type`: each type an `xsi:type` on an element of the kind may
 * name.
 */
const xsiTypes: ReadonlySet<string> = new Set(
  production.xsi.xsiType.rows.map(({ kind, type }) => `${kind} ${type}`),
);

/**
 * Production's `StrictlyHeld` pairs, `parent child`.
 */
const strictlyHeldPairs: ReadonlySet<string> = new Set(
  production.content.strictlyHeld.rows.map(({ child, parent }) => `${parent} ${child}`),
);

/**
 * The interaction kinds (`Interaction`).
 */
const interactionKinds: ReadonlySet<string> = new Set(
  production.kinds.interaction.rows.map(({ kind }) => kind),
);

/**
 * Each parent's `HeldRootsUnder` pattern, compiled once.
 */
const heldRootPatterns: ReadonlyMap<string, RegExp> = new Map(
  production.heldRootsUnder.rows.map(({ names, parent }): readonly [string, RegExp] => [
    parent,
    regex.as(names, patternFlags),
  ]),
);

/**
 * The namespaces some closed kind's name is in: the vocabularies the grammar models.
 */
const vocabularies: ReadonlySet<string> = new Set(
  production.kinds.elementName.rows.map(({ namespace }) => namespace),
);

/**
 * Each closed kind's names, by expanded name `namespace local`.
 */
const kindsByName: ReadonlyMap<string, readonly string[]> = (() => {
  const held = new Map<string, string[]>();
  for (const { kind, local, namespace } of production.kinds.elementName.rows) {
    const key = `${namespace} ${local}`;
    held.set(key, [...(held.get(key) ?? []), kind]);
  }

  return held;
})();

/**
 * Reading `namespace-uri`: a namespace declaration's normalized value is the empty one or an RFC
 * 3986 `URI`, never a relative reference, which Canonical XML 1.0 cannot canonicalize (§2.1): one
 * pattern, crust's `URI-reference` that opens with a scheme, compiled once.
 */
const namespaceName = regex.as(`^(?=${uriScheme})${uriReference}$`, "u");

/**
 * The qualifiers whose place reading `mathml-head-qualifiers` ties to an operator.
 */
const headQualifierKinds: ReadonlySet<string> = new Set(
  mathHeadQualifiers.map(({ qualifier }) => qualifier),
);

/**
 * A whole number, as `selection` and a `cn`'s `base` are read.
 */
const wholeNumber = regex("^[0-9]+$", "u");

/**
 * An integer, signed or not, as a `cn`'s `base` is read.
 */
const integer = regex("^[+-]?[0-9]+$", "u");

/**
 * Read a `cn` form's pattern for its base, each (form, base) compiled once, held by the closure.
 *
 * @param form - The form.
 * @param base - The base, `NaN` where it is no integer.
 * @returns The anchored pattern, none where the form has none at that base.
 */
const cnPattern = ((): ((
  form: Parameters<typeof cnPatternOf>[0],
  base: number,
) => Option.Option<RegExp>) => {
  const compiled = new Map<string, Option.Option<RegExp>>();

  return (form, base) =>
    compiled.getOrInsertComputed(`${form} ${String(base)}`, () =>
      Option.map(cnPatternOf(form, base), (pattern) => regex.as(`^(?:${pattern})$`, patternFlags)),
    );
})();

/**
 * An NCName, `xs:NCName` as the value domains compile it: an ID's value, `xs:ID` being a
 * restriction of it (spec reading `id-is-ncname`).
 */
const nameForm = regex.as(
  Result.getOrThrowWith(
    Result.flatMap(builtinDomainOf("NCName"), (domain) => compile(domain, "exact")),
    (unread) => unread,
  ).pattern,
  patternFlags,
);

/**
 * The choices an interaction encloses, which N8's choice clause reads (reading
 * `gap-and-hottext-placement`; §5.131, §5.132, §5.133, §5.67, §5.7, §5.58, §5.56, §5.73, §5.55).
 */
const enclosedChoices: ReadonlySet<string> = new Set([
  "qti-associable-hotspot",
  "qti-gap",
  "qti-gap-img",
  "qti-gap-text",
  "qti-hotspot-choice",
  "qti-inline-choice",
  "qti-simple-associable-choice",
  "qti-simple-choice",
]);

/**
 * Data-SSML's normalized string: no tab, line feed or carriage return in its decoded value.
 */
const breaksNormalized = regex("[\\t\\n\\r]", "u");

/**
 * Judge a `data-ssml` value (reading `data-ssml-judgement`): one JSON object of the members
 * Data-SSML 1.0 lists, each holding every property its member requires and only properties its
 * member lists, an enumerated one's value one of
 * its values and a normalized one's free of tabs and line breaks ("Data SSML"); a value one of
 * whose decoded strings holds U+0000 or an unpaired surrogate is the stated limit "Data SSML text".
 *
 * @param lexical - The value as written.
 * @returns The law it breaks, none where it holds.
 */
const dataSsmlBreachOf = (lexical: string): Option.Option<LawName> =>
  Option.match(dataSsmlOf(lexical), {
    onNone: () => Option.some("Data SSML" as const),
    onSome: (read) => {
      if (read._tag === "unheld") {
        return Option.some("Data SSML text" as const);
      }

      const broken = read.members.some(({ name, properties }) => {
        const listed = dataSsmlMembers.get(name);

        return (
          listed === undefined ||
          listed.some(
            (declared) =>
              declared.required && !properties.some((property) => property.name === declared.name),
          ) ||
          properties.some((property) => {
            const declared = listed.find((held) => held.name === property.name);
            if (declared === undefined) {
              return true;
            }

            switch (declared.domain.kind) {
              case "enumeration": {
                return !declared.domain.values.includes(property.value);
              }
              case "normalized": {
                return breaksNormalized.test(property.value);
              }
              case "string": {
                return false;
              }
            }
          })
        );
      });

      return broken ? Option.some("Data SSML" as const) : Option.none();
    },
  });

/**
 * The laws over the names and classes of attributes and foreign elements, and their prefixes.
 */
const namesRule: DocumentRule = (_tree, elements, tables) => {
  const family = familyOf(elements);

  return elements.flatMap((visited): readonly Breach[] => {
    const { element, kind } = visited;
    const breaches: Breach[] = [];

    for (const attribute of element.attributes) {
      if (!prefixAgrees(attribute)) {
        breaches.push(
          at(visited, "Attribute prefix", {
            name: attributeNameOf(attribute),
            prefix: attributePrefixOf(attribute.name),
          }),
        );
      }
    }

    const closed = element.attributes.flatMap((attribute) =>
      attribute.name._tag === "closed" ? [attribute.name.handle] : [],
    );
    for (const [index, name] of closed.entries()) {
      if (closed.indexOf(name) !== index) {
        breaches.push(at(visited, "AL2 distinct", { name }));
      }
    }

    const openKeys = element.attributes.flatMap((attribute) =>
      attribute.name._tag === "foreign" || attribute.name._tag === "own-namespace"
        ? [`${attribute.name.uri} ${attribute.name.local}`]
        : attribute.name._tag === "closed"
          ? []
          : [` ${attribute.name.local}`],
    );
    for (const [index, key] of openKeys.entries()) {
      if (openKeys.indexOf(key) !== index) {
        breaches.push(at(visited, "AL4 open name key", { name: key }));
      }
    }

    const classed = element.attributes.flatMap(
      (
        attribute,
      ): readonly {
        readonly class: "foreign" | "no-namespace" | "own-namespace";
        readonly local: string;
        readonly uri: string;
      }[] =>
        attribute.name._tag === "foreign" || attribute.name._tag === "own-namespace"
          ? [{ class: attribute.name._tag, local: attribute.name.local, uri: attribute.name.uri }]
          : attribute.name._tag === "no-namespace"
            ? [{ class: attribute.name._tag, local: attribute.name.local, uri: "" }]
            : [],
    );
    if (classed.length > 0) {
      const against = Option.getOrElse(namespaceOf(tables, visited), () => "");
      const wrong = classed.filter(
        (attribute) => attributeClasses[classAgainst(attribute.uri, against)] !== attribute.class,
      );
      if (wrong.length > 0) {
        breaches.push(
          at(visited, "Foreign attribute class", {
            elementNamespace: against,
            wrong: wrong.map((held) => `${held.local}:${held.class}:${held.uri}`).join(" "),
          }),
        );
      }
    }

    for (const { prefix, uri } of element.namespaces) {
      if (uri !== "" && !namespaceName.test(uri)) {
        breaches.push(at(visited, "Namespace name", { prefix, uri }));
      }
    }

    if (element._tag !== "element") {
      const parent = family.parentOf(visited);
      const against = parent === undefined ? Option.none() : namespaceOf(tables, parent);
      const { local, namespace: uri } = element.name;
      if (
        !Option.exists(against, (held) => foreignKinds[classAgainst(uri, held)] === kind) ||
        (kind === foreignKinds.absent && element.prefix !== "")
      ) {
        breaches.push(
          at(visited, "Foreign element class", {
            parentNamespace: Option.getOrElse(against, () => ""),
            prefix: element.prefix,
            uri,
          }),
        );
      }

      if (uri === mathmlNamespace) {
        breaches.push(at(visited, "MathML foreign element", { local, namespace: uri }));
      }

      const named = (kindsByName.get(`${uri} ${local}`) ?? []).filter((closedKind) =>
        Option.isSome(tables.placement(visited.parentKind, closedKind)),
      );
      if (named.length > 0) {
        breaches.push(
          at(visited, "OpenElementName canonical", {
            kinds: named.join(" "),
            local,
            namespace: uri,
          }),
        );
      }

      if (
        Option.isSome(governorOf(tables.grammar.attributes, { governs: element.governs, kind })) &&
        family.childrenOf(visited).some((child) => tables.elements.has(child.kind))
      ) {
        breaches.push(at(visited, "Foreign simple content", {}));
      }

      const heldRoot = Option.exists(
        Option.fromUndefinedOr(heldRootPatterns.get(visited.parentKind)),
        (names) => names.test(expandedText({ local, namespace: uri })),
      );
      if (
        Option.isNone(element.governs) &&
        strictlyHeldPairs.has(`${visited.parentKind} ${kind}`) &&
        !heldRoot
      ) {
        breaches.push(at(visited, "Strictly held", {}));
      }

      if (Option.isSome(element.governs)) {
        const governs = element.governs.value;
        const type = Option.match(expandedNameOf(governs), {
          onNone: () => "",
          onSome: ({ namespace }) => namespace,
        });
        if (
          type !== xsNamespace &&
          !Option.exists(
            against,
            (namespace) =>
              !vocabularies.has(namespace) ||
              typeAvailable(namespaceNameOf(namespace), namespaceNameOf(type)),
          )
        ) {
          breaches.push(
            at(visited, "XsiType available", {
              governs,
              parentNamespace: Option.getOrElse(against, () => ""),
            }),
          );
        }
      }
    } else if (
      tables.elements.has(kind) &&
      !isForeignKind(kind) &&
      !Option.match(element.governs, {
        onNone: () => anonymousTypes.has(kind),
        onSome: (type) => xsiTypes.has(`${kind} ${type}`),
      })
    ) {
      breaches.push(
        at(visited, "XsiType derived", {
          value: Option.getOrElse(valueOf(element, "xsi:type"), () => ""),
        }),
      );
    }

    return breaches;
  });
};

/**
 * The laws of HTML's media and tables, the default hotspot's last slot, N8's choice clause and
 * Data-SSML's values.
 */
const htmlRule: DocumentRule = (_tree, elements, tables) => {
  const family = familyOf(elements);
  const tableOf = (visited: Visited): Visited | undefined =>
    [visited, ...ancestorsOf(family, visited)].find(({ kind }) => kind === "table");
  const headers = new Map<Visited, Set<string>>();
  for (const visited of elements) {
    const table = visited.kind === "th" ? tableOf(visited) : undefined;
    if (table !== undefined) {
      for (const id of Option.toArray(collapsedOf(visited.element, "id"))) {
        if (nameForm.test(id)) {
          headers.set(table, (headers.get(table) ?? new Set()).add(id));
        }
      }
    }
  }

  return elements.flatMap((visited): readonly Breach[] => {
    const { element, kind, parentKind } = visited;
    const breaches: Breach[] = [];

    if (
      kind === "source" &&
      parentKind === "picture" &&
      Option.isNone(valueOf(element, "srcset"))
    ) {
      breaches.push(at(visited, "Picture source srcset", {}));
    }

    if (
      kind === "source" &&
      (parentKind === "audio" || parentKind === "video") &&
      Option.isNone(valueOf(element, "src"))
    ) {
      breaches.push(at(visited, "Media source src", {}));
    }

    if (kind === "track") {
      const written = valueOf(element, "kind");
      if (
        Option.getOrElse(written, () => "subtitles") === "subtitles" &&
        Option.isNone(valueOf(element, "srclang"))
      ) {
        breaches.push(
          at(visited, "Track srclang", { trackKind: Option.getOrElse(written, () => "") }),
        );
      }
    }

    if (kind === "td" || kind === "th") {
      for (const written of Option.toArray(valueOf(element, "headers"))) {
        const tokens = written.split(regex("[\t\n\r ]+", "u")).filter((token) => token !== "");
        const table = tableOf(visited);
        const held = table === undefined ? new Set<string>() : (headers.get(table) ?? new Set());
        const unnamed = tokens.filter((token) => !held.has(token));
        const repeated = tokens.filter((token, index) => tokens.indexOf(token) !== index);
        if (unnamed.length > 0 || repeated.length > 0) {
          breaches.push(
            at(visited, "Table headers", {
              repeated: repeated.join(" "),
              table: table?.path ?? "",
              unnamed: unnamed.join(" "),
            }),
          );
        }
      }
    }

    const rule = tables.grammar.lastWhere.find(
      ({ attribute, kind: ruled, parents, value }) =>
        ruled === kind &&
        parents.some((parent) => parent === parentKind) &&
        Option.exists(valueOf(element, attribute), (lexical) => collapsed(lexical) === value),
    );
    if (rule !== undefined) {
      const parent = family.parentOf(visited);
      const siblings =
        parent === undefined
          ? []
          : family.childrenOf(parent).filter((child) => tables.elements.has(child.kind));
      if (siblings.at(-1) !== visited) {
        breaches.push(
          at(visited, "default hotspot last slot", {
            attribute: rule.attribute,
            value: rule.value,
          }),
        );
      }
    }

    if (enclosedChoices.has(kind) && Option.isSome(valueOf(element, "identifier"))) {
      const nearest = ancestorsOf(family, visited).find((above) =>
        interactionKinds.has(above.kind),
      );
      if (nearest === undefined) {
        breaches.push(at(visited, "N8 nearest", { nearestKind: "document" }));
      }
    }

    for (const written of Option.toArray(valueOf(element, "data-ssml"))) {
      for (const law of Option.toArray(dataSsmlBreachOf(written))) {
        breaches.push(at(visited, law, {}));
      }
    }

    return breaches;
  });
};

/**
 * The direction in effect around an element: the `dir` of its nearest ancestor that writes `ltr` or
 * `rtl`, `ltr` once the walk passes an `m:math` that writes neither (MathML 3 §2.2.1, §3.1.5.1;
 * reading `mathml-direction`).
 *
 * @param family - The document's family.
 * @param visited - The element.
 * @returns The direction its parent passes it.
 */
const inheritedDirectionOf = (family: Family, visited: Visited): string => {
  for (const above of ancestorsOf(family, visited)) {
    const written = collapsedOf(above.element, "dir");
    if (Option.isSome(written) && (written.value === "ltr" || written.value === "rtl")) {
      return written.value;
    }

    if (above.kind === "m:math") {
      return "ltr";
    }
  }

  return "ltr";
};

/**
 * Whether an element on the way up from an alignment group lets it through to its cell (MathML 3
 * §3.5.5.2): an `mrow` or `mstyle` that changes no direction, `mphantom`, `mfenced`, `semantics`
 * and an `maction`.
 *
 * @param family - The document's family.
 * @param visited - The element.
 * @returns Whether a group below it still stands in the cell.
 */
const letsGroupThrough = (family: Family, visited: Visited): boolean =>
  visited.kind === "m:mrow" || visited.kind === "m:mstyle"
    ? !Option.exists(
        collapsedOf(visited.element, "dir"),
        (written) =>
          (written === "ltr" || written === "rtl") &&
          written !== inheritedDirectionOf(family, visited),
      )
    : ["m:maction", "m:mfenced", "m:mphantom", "m:semantics"].includes(visited.kind);

/**
 * The element children of an element, in order: those `IsElement` holds.
 *
 * @param family - The document's family.
 * @param tables - The grammar's tables.
 * @param visited - The element.
 * @returns Its element children.
 */
const elementChildrenOf = (family: Family, tables: Judgment, visited: Visited) =>
  family.childrenOf(visited).filter((child) => tables.elements.has(child.kind));

/**
 * Find the child an `maction` shows: the one its `selection` (1 when absent) numbers among its
 * element children from 1 (MathML 3 §3.7.1.1).
 *
 * @param family - The document's family.
 * @param tables - The grammar's tables.
 * @param visited - The `maction`.
 * @returns The selected child, none where `selection` is no whole number or is out of range.
 */
const selectedChildOf = (
  family: Family,
  tables: Judgment,
  visited: Visited,
): Visited | undefined => {
  const rank = Option.match(collapsedOf(visited.element, "selection"), {
    onNone: () => 1,
    onSome: (text) => (wholeNumber.test(text) ? Number(text) : Number.NaN),
  });

  return elementChildrenOf(family, tables, visited)[rank - 1];
};

/**
 * Judge where an `m:maligngroup` stands (MathML 3 §3.5.5.2 and §3.5.5.9): its nearest `m:mtd`, and
 * the kind of the first element between them that does not let it through.
 *
 * @param family - The document's family.
 * @param tables - The grammar's tables.
 * @param group - The group.
 * @returns Its cell and stopper, none where no cell holds it or it sits under an `maction` child
 *   that is not the selected one.
 */
const placeOfGroup = (
  family: Family,
  tables: Judgment,
  group: Visited,
): Option.Option<{ readonly cell: Visited; readonly through: Option.Option<string> }> => {
  const chain = ancestorsOf(family, group);
  const cell = chain.find(({ kind }) => kind === "m:mtd");
  if (cell === undefined) {
    return Option.none();
  }

  const between = chain.slice(0, chain.indexOf(cell));
  const path = [group, ...between];
  const shown = between.every(
    (above, index) =>
      above.kind !== "m:maction" || selectedChildOf(family, tables, above) === path[index],
  );

  return shown
    ? Option.some({
        cell,
        through: Option.map(
          Option.fromUndefinedOr(between.find((above) => !letsGroupThrough(family, above))),
          ({ kind }) => kind,
        ),
      })
    : Option.none();
};

/**
 * Collect a cell's alignment groups and complete elements (those with no element children) in
 * document order, not entering a nested `m:mtd`.
 *
 * @param family - The document's family.
 * @param tables - The grammar's tables.
 * @param cell - The `m:mtd`.
 * @returns Its groups and leaves.
 */
const contentOfCell = (family: Family, tables: Judgment, cell: Visited) => {
  const groups: Visited[] = [];
  const leaves: Visited[] = [];
  const visit = (parent: Visited): void => {
    for (const child of elementChildrenOf(family, tables, parent)) {
      if (child.kind === "m:mtd") {
        continue;
      }

      if (child.kind === "m:maligngroup") {
        groups.push(child);
      }

      if (elementChildrenOf(family, tables, child).length === 0) {
        leaves.push(child);
      } else {
        visit(child);
      }
    }
  };
  visit(cell);

  return { groups, leaves };
};

/**
 * Split a `cn`'s content into parts at its `m:sep` children (MathML 3 §4.2.1): each stretch's text
 * collapsed, and whether it is plain text.
 *
 * @param tables - The grammar's tables.
 * @param element - The `cn`.
 * @returns Its parts, one more than it has separators.
 */
const cnPartsOf = (tables: Judgment, element: XdmElement<Composed>) => {
  const raw: { judged: boolean; text: string }[] = [{ judged: true, text: "" }];
  for (const child of element.children) {
    const last = raw.at(-1);
    if (last === undefined) {
      continue;
    }

    const childKind = child._tag === "element" ? child.kind : child._tag;
    if (childKind === "m:sep") {
      raw.push({ judged: true, text: "" });
    } else if (child._tag === "text" || child._tag === "ws") {
      last.text += child.value;
    } else if (child._tag === "entityRef" || tables.elements.has(childKind)) {
      last.judged = false;
    }
  }

  return raw.map(({ judged, text }) => ({ judged, text: collapsed(text) }));
};

/**
 * The laws of MathML: an operator's arity and head qualifiers, a `cn`'s form, an `maction`'s
 * selection, an alignment group's placement and a cell's first alignment, and a `share`'s cycle.
 */
const mathRule: DocumentRule = (_tree, elements, tables) => {
  const family = familyOf(elements);
  const breaches: Breach[] = [];

  for (const visited of elements) {
    const { element, kind } = visited;
    if (kind === "m:apply") {
      const [head, ...rest] = elementChildrenOf(family, tables, visited);
      const arity = head === undefined ? undefined : mathArities.get(head.kind);
      if (arity !== undefined) {
        const others = rest.filter((child) => !arity.qualifiers.includes(child.kind));
        if (
          !others.some((child) => mathQualifiers.has(child.kind)) &&
          (others.length < arity.min || others.length > arity.max)
        ) {
          breaches.push(
            at(visited, "MathML arity", {
              arguments: String(others.length),
              operator: head?.kind ?? "",
            }),
          );
        }
      }

      if (head !== undefined && mathHeadOperators.has(head.kind)) {
        const stray = rest.find(
          (child) =>
            headQualifierKinds.has(child.kind) &&
            !mathHeadQualifiers.some(
              (listed) => listed.head === head.kind && listed.qualifier === child.kind,
            ),
        );
        if (stray !== undefined) {
          breaches.push(
            at(visited, "MathML head qualifier", { head: head.kind, qualifier: stray.kind }),
          );
        }
      }
    }

    if (kind === "m:cn") {
      const type = Option.getOrElse(collapsedOf(element, "type"), () => cnDefaultType);
      const forms = cnForms.get(type);
      if (forms !== undefined) {
        const parts = cnPartsOf(tables, element);
        const base = Option.getOrElse(collapsedOf(element, "base"), () => "10");
        if (parts.length === forms.length) {
          const wrong = parts.findIndex(
            ({ judged, text }, index) =>
              judged &&
              Option.exists(
                cnPattern(forms[index] ?? "real", integer.test(base) ? Number(base) : Number.NaN),
                (form) => !form.test(text),
              ),
          );
          if (wrong !== -1) {
            breaches.push(
              at(visited, "MathML cn form", {
                base,
                part: String(wrong + 1),
                text: parts[wrong]?.text ?? "",
                type,
              }),
            );
          }
        } else {
          breaches.push(
            at(visited, "MathML cn form", {
              base,
              part: "",
              text: parts.map(({ text }) => text).join("|"),
              type,
            }),
          );
        }
      }
    }

    if (kind === "m:maction") {
      const children = elementChildrenOf(family, tables, visited).length;
      const selection = Option.getOrElse(collapsedOf(element, "selection"), () => "1");
      if (children === 0 || (wholeNumber.test(selection) && Number(selection) > children)) {
        breaches.push(
          at(visited, "MathML maction selection", { children: String(children), selection }),
        );
      }
    }

    if (kind === "m:maligngroup") {
      for (const { cell, through } of Option.toArray(placeOfGroup(family, tables, visited))) {
        for (const stopper of Option.toArray(through)) {
          breaches.push(
            at(visited, "MathML align placement", { cell: cell.path, through: stopper }),
          );
        }
      }
    }

    if (kind === "m:mtd") {
      const { groups, leaves } = contentOfCell(family, tables, visited);
      const [first] = leaves;
      const judged = groups.some((group) =>
        Option.exists(placeOfGroup(family, tables, group), ({ through }) => Option.isNone(through)),
      );
      if (judged && first !== undefined && first.kind !== "m:maligngroup") {
        breaches.push(at(visited, "MathML align first", { cell: visited.path, first: first.kind }));
      }
    }
  }

  return [...breaches, ...shareCycles(family, elements, tables)];
};

/**
 * MathML 3 §4.2.7: no element dominates itself through its children and its shares' targets. An
 * ID is a value an ID-typed attribute or text holds in its domain, owned by the attribute's
 * element or the text's parent, and a `share`'s `src` that is a fragment, `#` and one or more
 * characters, names one.
 *
 * @param family - The document's family.
 * @param elements - The document's elements.
 * @param tables - The grammar's tables.
 * @returns A breach at each `share` on a cycle of domination.
 */
const shareCycles = (
  family: Family,
  elements: readonly Visited[],
  tables: Judgment,
): readonly Breach[] => {
  const fragmentOf = (visited: Visited): Option.Option<string> =>
    visited.kind === "m:share"
      ? Option.flatMap(collapsedOf(visited.element, "src"), (src) =>
          Option.liftPredicate(src.slice(1), (rest) => src.startsWith("#") && rest !== ""),
        )
      : Option.none();
  const shares = elements.filter((visited) => Option.isSome(fragmentOf(visited)));
  if (shares.length === 0) {
    return [];
  }

  const owners = new Map<string, Visited[]>();
  const own = (id: string, owner: Visited | undefined) => {
    if (owner !== undefined) {
      owners.set(id, [...(owners.get(id) ?? []), owner]);
    }
  };
  for (const visited of elements) {
    const { element, kind } = visited;
    for (const attribute of element.attributes) {
      const admitted = tables.attribute(kind, element.governs, attributeNameOf(attribute));
      const compiled = Option.isSome(admitted) ? tables.domainOf(admitted.value.domain) : undefined;
      if (
        compiled !== undefined &&
        Option.contains(compiled.domain.identity, "ID") &&
        compiled.pattern.test(attribute.lexical)
      ) {
        own(collapsed(attribute.lexical), visited);
      }
    }

    const text = tables.textDomain(kind, element.governs);
    if (text !== undefined && Option.contains(text.domain.identity, "ID")) {
      let value = "";
      for (const child of element.children) {
        if (child._tag === "text" || child._tag === "ws") {
          value += child.value;
        }
      }

      if (text.pattern.test(value)) {
        own(collapsed(value), family.parentOf(visited));
      }
    }
  }

  const targetsOf = (visited: Visited): readonly Visited[] =>
    Option.match(fragmentOf(visited), {
      onNone: () => [],
      onSome: (fragment) => owners.get(fragment) ?? [],
    });
  const dominates = (share: Visited): boolean => {
    const seen = new Set<Visited>();
    const pending = [...targetsOf(share)];
    for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
      if (next === share) {
        return true;
      }

      if (!seen.has(next)) {
        seen.add(next);
        for (const reached of [...family.childrenOf(next), ...targetsOf(next)]) {
          pending.push(reached);
        }
      }
    }

    return false;
  };

  return shares.flatMap((share) =>
    dominates(share)
      ? [
          at(share, "MathML share cycle", {
            share: share.path,
            target: Option.getOrElse(fragmentOf(share), () => ""),
          }),
        ]
      : [],
  );
};

/**
 * The laws of SSML's fragments (reading `ssml-document-is-fragment`): a `lookup`'s `ref` names a
 * `lexicon` of its fragment, its nearest `speak`, and a `speak`'s `startmark` and `endmark` each
 * name exactly one `mark` of its fragment.
 */
const ssmlRule: DocumentRule = (_tree, elements) => {
  if (!elements.some(({ kind }) => kind === "ssml:speak")) {
    return [];
  }

  const family = familyOf(elements);
  const fragmentOf = (visited: Visited): Visited | undefined =>
    [visited, ...ancestorsOf(family, visited)].find(({ kind }) => kind === "ssml:speak");
  const lexicons = new Map<Visited, Set<string>>();
  const marks = new Map<Visited, Map<string, number>>();
  for (const visited of elements) {
    const fragment = fragmentOf(visited);
    if (fragment !== undefined && visited.kind === "ssml:lexicon") {
      for (const id of Option.toArray(collapsedOf(visited.element, "xml:id"))) {
        lexicons.set(fragment, (lexicons.get(fragment) ?? new Set()).add(id));
      }
    }

    if (fragment !== undefined && visited.kind === "ssml:mark") {
      for (const name of Option.toArray(collapsedOf(visited.element, "name"))) {
        const counted = marks.get(fragment) ?? new Map<string, number>();
        counted.set(name, (counted.get(name) ?? 0) + 1);
        marks.set(fragment, counted);
      }
    }
  }

  return elements.flatMap((visited): readonly Breach[] => {
    if (visited.kind === "ssml:lookup") {
      return Option.toArray(collapsedOf(visited.element, "ref")).flatMap((ref) => {
        const fragment = fragmentOf(visited);

        return fragment !== undefined && (lexicons.get(fragment) ?? new Set()).has(ref)
          ? []
          : [at(visited, "SSML lexicon reference", { fragment: fragment?.path ?? "", ref })];
      });
    }

    if (visited.kind === "ssml:speak") {
      const counted = marks.get(visited) ?? new Map<string, number>();
      const unmarked = ["startmark", "endmark"].flatMap((name) =>
        Option.toArray(collapsedOf(visited.element, name))
          .filter((mark) => counted.get(mark) !== 1)
          .map((mark) => `${name}=${mark}:${String(counted.get(mark) ?? 0)}`),
      );

      return unmarked.length === 0
        ? []
        : [at(visited, "SSML trim mark", { unmarked: unmarked.join(" ") })];
    }

    return [];
  });
};

/**
 * The element rules, each judged at every element. Every named rule reads an element's parent,
 * ancestors or children, so each is a document rule.
 */
export const elementRules: readonly ElementRule[] = [];

/**
 * The document rules, each judged once per document after the walk: the names and classes of
 * attributes and foreign elements, HTML's media and tables with the default hotspot, N8's choice
 * clause and Data-SSML, MathML, and SSML.
 */
export const documentRules: readonly DocumentRule[] = [namesRule, htmlRule, mathRule, ssmlRule];
