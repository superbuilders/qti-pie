/**
 * The level `QtiViews`, over the stored level `QtiBase` (`#pantry/qti/base.ts`): the one home of
 * the shared views every rule over a query reads, each a join stated once here and matched as a
 * table, never restated. Its name views are the one definition of what a declared name names. A
 * binding, a content reference and a variable reference each name a declaration by its identifier,
 * and resolve to it in their document's declarations, or, placed, in their assembly's item's,
 * whatever the declaration's cardinality spells (spec reading `binding-by-name`). No row holds the
 * resolution, nor any fact of a declaration (decision S3): the name is its `identifier`'s value
 * ({@link declarationIdentifiers}), its kind its element's kind as a `DeclarationKind`, and its
 * cardinality and base type its attributes' codes, {@link DeclarationCardinality} and
 * {@link DeclarationBaseType}, which every law that reads a declaration's type matches.
 *
 * The name views share one join of them, {@link declaredNames}, keyed by the declaration's place,
 * and every rule that resolves a name matches a view by `(package, path, identifier)`, the key
 * "Declaration key" holds, its path the referring document or the assembly that places it
 * (`#pantry/qti/overlay-queries/`, `#pantry/qti/queries.ts`, and the ledger's item variables in
 * `@edullm/qti-database`).
 *
 * Its record-node view, {@link RecordNode}, is the one definition of a node of a record document,
 * a document a package's records are read from, whose type is its `Document`'s alone (decision
 * S3): LOM vCard and LOM vocabulary (`#pantry/qti/lom.ts`) and the record, language and
 * resource-type queries (`#pantry/qti/queries.ts`) match it.
 *
 * Its attribute selections are the one statement of the attributes of a name on some kinds as a
 * rule over a query reads them, {@link attributeValues}: each by its element's place, with its kind
 * and its `value`, which no overlay copies (C18). A coded enumeration's code is read from such a
 * value by a join to the enumeration's lexical relation (C17), one join over any of them
 * ({@link attributeCodes}). A law of the stored level reads the same attributes through
 * `attributesOf` (`#pantry/qti/attributes.ts`).
 *
 * Its reference views, {@link VariableRefNode} and {@link PlacedVariableRefNode}, are each variable
 * reference beside its element's kind and its attribute's lexical form, and each placed one beside
 * its element's kind and language, which no row copies: the one join every reference law and query
 * that reads them matches.
 * Its ID view, {@link IdValue}, is the one statement of an ID's value: each `DocumentId` beside its
 * ID-typed attribute's `value` or its text collapsed, which every rule that reads an ID matches.
 * Its language view, {@link LangValue}, is the one statement of the language an `xml:lang` states
 * and of its compared value, which every rule that reads a language matches.
 * Its stored views of an attribute and the tree, which grizzle stores, each definition unit-local
 * in the sealed Package unit, and keeps equal to it: each catalog's `id` ({@link CatalogId}),
 * each table cell's `headers` tokens ({@link HeaderToken}) and its nearest table
 * ({@link CellTable}), and, from `#pantry/qti/mapping.ts`, each map entry's key and each lookup
 * table's typed values (`MapKey`, `LookupValue`); each is read where the tree states it, so no row
 * copies one (C18).
 *
 * The views are a level of their own because a derived relation reads only the levels below its
 * own: a rule's query at `QtiQueries`, or at a level over it, matches a view here as it matches a
 * table.
 */
import * as g from "@bjornpagen/grizzle";
import {
  AttributeGrammar,
  AttributeModelOf,
  BaseTypeLexical,
  CardinalityLexical,
  Declares,
  natural,
  ValueIdentity,
} from "#pantry/grammar/install.ts";
import type { AttributeName, ResourceTypeLexical } from "#pantry/grammar/install.ts";
import { referenceIdentities } from "#pantry/grammar/domains.ts";
import { Attribute } from "#pantry/qti/attributes.ts";
import type { SelectedKinds } from "#pantry/qti/attributes.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { EntryPath, keyedIdentifier, matchedTextBytes, PackageName } from "#pantry/qti/limits.ts";
import { DocumentId, textIdentityIn } from "#pantry/qti/identity.ts";
import { normalMinimumDefault } from "#pantry/vocab/terms/declarations.ts";
import { idSpaceAttributes, ssmlReads } from "#pantry/vocab/terms/identity.ts";
import { declarationKinds } from "#pantry/qti/declarations.ts";
import { ValueBaseOf } from "#pantry/qti/expression-types.ts";
import { PlacedVariableRef, VariableRef } from "#pantry/qti/expressions.ts";
import { LookupValue, MapKey, TableKeyText } from "#pantry/qti/mapping.ts";
import { documentStart, Node } from "#pantry/qti/node.ts";
import { ReferencePath } from "#pantry/qti/package.ts";
import { publishedTemplates, urisOf } from "#pantry/qti/templates.ts";
import { recordDocumentTypes } from "#pantry/vocab/terms/metadata.ts";
import { cellKinds } from "#pantry/vocab/terms/html.ts";
import { itemKind } from "#pantry/vocab/terms/tests.ts";

/**
 * Make the variables of an `Attribute` row a rule over a query matches, in its scope `attribute`.
 *
 * @returns The variables.
 */
const attributeTerms = () => g.v(Attribute, "attribute");

/**
 * The variables of an `Attribute` row a rule over a query matches.
 */
type AttributeTerms = ReturnType<typeof attributeTerms>;

/**
 * State that an attribute a rule over a query matches is of one name on an element of one of some
 * kinds: the query's twin of `namedOn` (`#pantry/qti/attributes.ts`), a law of the stored level's
 * statement of the same selection, and the one statement of it in a query, which
 * {@link attributeValues} and {@link SsmlValue} read.
 *
 * @param attribute - The row's variables.
 * @param name - The attribute's name.
 * @param kinds - The elements' kinds.
 * @returns The condition.
 */
export const namedIn = (
  attribute: Pick<AttributeTerms, "kind" | "name">,
  name: (typeof AttributeName.handles)[number],
  kinds: SelectedKinds,
) =>
  g.Logic.and([
    g.Logic.eq(attribute.name, name),
    g.Logic.or(kinds.map((each) => g.Logic.eq(attribute.kind, each))),
  ]);

/**
 * State that an attribute a rule over a query matches is ID-typed: its domain under its element's
 * governor (`AttributeGrammar` of its governor's `AttributeModelOf`) has the `ValueIdentity` `ID`,
 * or it is one of `idSpaceAttributes` (`#pantry/vocab/terms/identity.ts`), a context declaration's
 * `identifier` (spec reading `identifier-names-one-variable`), by {@link namedIn}. The query's twin
 * of `idTyped` (`#pantry/qti/identity.ts`), the stored level's statement of the same attributes,
 * reading the same closed relations and roster, and the one statement of it in a query, which
 * {@link IdValue} reads.
 *
 * @param attribute - The row's variables.
 * @returns The condition.
 */
export const idTypedIn = (attribute: Pick<AttributeTerms, "governor" | "kind" | "name">) => {
  const model = AttributeModelOf.at("model", attribute.governor);
  const domain = AttributeGrammar.at("domain", model, attribute.name);

  return g.Logic.or([
    g.Logic.whenHolds(
      AttributeGrammar.has(model, attribute.name),
      () =>
        g.Logic.whenHolds(
          ValueIdentity.has(domain),
          () => g.Logic.eq(ValueIdentity.at("identity", domain), "ID"),
          false,
        ),
      false,
    ),
    ...idSpaceAttributes.map(([name, kinds]) => namedIn(attribute, name, kinds)),
  ]);
};

/**
 * The attributes of one name on the elements of some kinds ({@link namedIn}), each by its element's
 * place, with its element's kind and its `value`, the lexical form normalized in its domain's class
 * (`Attribute`'s generated field): the selection a rule over a query reads, where a law of the
 * stored level reads `attributesOf` (`#pantry/qti/attributes.ts`). The name is fixed, so
 * `Attribute`'s key keys a selection by its element's place, `(package, path, start)`. A rule
 * matches the query, or a derived relation over it where a law or another level reads it, as a
 * table.
 *
 * @param name - The attribute's name.
 * @param kinds - The elements' kinds.
 * @returns The query.
 */
export const attributeValues = (
  name: (typeof AttributeName.handles)[number],
  kinds: SelectedKinds,
) =>
  g.query(QtiBase).rule((r) => {
    const attribute = attributeTerms();
    const { kind, package: pkg, path, start, value, valueDigest } = attribute;

    return r
      .match(Attribute, {
        kind,
        name: attribute.name,
        package: pkg,
        path,
        start,
        value,
        valueDigest,
      })
      .where(namedIn(attribute, name, kinds))
      .find({ kind, package: pkg, path, start, value, valueDigest });
  });

/**
 * A guarded match's true, as a typed term.
 */
export const matched = g.Type.literal(g.bool, true);

/**
 * A guarded match's false, as a typed term: a text past what PostgreSQL's regex engine reads
 * (`matchedTextBytes`) is no form a law can read.
 */
export const unmatched = g.Type.literal(g.bool, false);

/**
 * What a guarded parse of a double gives where its guard does not hold, which its query's own guard
 * keeps from standing: no row holds it.
 */
const unparsed = g.Type.literal(g.float8, 0);

/**
 * The attributes of one name on the elements of some kinds ({@link attributeValues}) whose value is
 * an `xs:double`, each by its element's place, with the double it names: its value, collapsed as
 * `xs:double`'s whiteSpace reads it, read by grizzle's `Text.parseFloat8` (XML Schema 1.1's
 * doubleLexicalMap, Part 2 §3.3.5.2), where it is in grizzle's `doubleText`, under the byte guard a
 * match over a value of no byte bound needs (`matchedTextBytes`, the regex engine's). A value
 * outside the double's lexical space is its value domain's to refuse, and has no row. The one
 * reading of a double attribute every derived double holds (a scale's values, a weight, a time
 * limit), so a law and a reader meet the typed value, never its text.
 *
 * @param name - The attribute's name.
 * @param kinds - The elements' kinds.
 * @returns The query, `{ package, path, start, value }`, `value` a double.
 */
export const attributeDoubles = (
  name: (typeof AttributeName.handles)[number],
  kinds: SelectedKinds,
) => {
  const values = attributeValues(name, kinds);

  return g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value } = g.v(values, "value");

    return r
      .match(values, { package: pkg, path, start, value })
      .where(
        g.Logic.when(
          g.Num.within(g.Text.octetLength(value), 0, matchedTextBytes),
          () => g.Logic.cond(g.Text.matches(value, g.float8Text), matched, unmatched),
          unmatched,
        ),
      )
      .find({
        package: pkg,
        path,
        start,
        value: g.Logic.when(
          g.Num.within(g.Text.octetLength(value), 0, matchedTextBytes),
          () =>
            g.Logic.when(
              g.Text.matches(value, g.float8Text),
              (double) => g.Text.parseFloat8(double),
              unparsed,
            ),
          unparsed,
        ),
      });
  });
};

/**
 * The outcome declarations' kind, whose scale attributes the queries below read.
 */
const outcomeKind = "qti-outcome-declaration" satisfies (typeof declarationKinds)[number];

/**
 * Each outcome declaration's written `normal-minimum` that is an `xs:double`, as the double it
 * names ({@link attributeDoubles}).
 */
const writtenMinimums = attributeDoubles("normal-minimum", [outcomeKind]);

/**
 * Each outcome declaration's `normal-minimum` written at all, whatever it spells: the declarations
 * that take the XSD's default are those it leaves out.
 */
const minimumAttributes = attributeValues("normal-minimum", [outcomeKind]);

/**
 * The XSD's `normal-minimum` default as the double it names (`normalMinimumDefault`, "0.0":
 * information model Table 4.5.8, "It is set to 0 by default"; spec reading
 * `normal-minimum-default`).
 */
const defaultMinimum = g.Type.literal(g.float8, Number(normalMinimumDefault));

/**
 * Each outcome declaration's normal minimum, by its declaration's place, as a double: its
 * `normal-minimum` where it writes one that is an `xs:double`, and the XSD's default where it
 * writes none (spec reading `normal-minimum-default`), so every outcome declaration whose minimum
 * has a value has one row. A written minimum that is no double is its value domain's to refuse, and
 * has no row.
 */
export const NormalMinimum = g.derived(
  "NormalMinimum",
  g
    .query(QtiBase)
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(writtenMinimums, "minimum");

      return r
        .match(writtenMinimums, { package: pkg, path, start, value })
        .find({ package: pkg, path, start, value });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(Node, "declaration");

      return r
        .match(Node, { kind: outcomeKind, package: pkg, path, start })
        .where(r.not(minimumAttributes, { package: pkg, path, start }))
        .find({ package: pkg, path, start, value: defaultMinimum });
    }),
);

/**
 * Each outcome declaration's `normal-maximum` that is an `xs:double`, by its declaration's place,
 * as the double it names: "the maximum magnitude of numeric outcome variables" (information model
 * Table 4.5.7), which has no default, so a declaration that writes none has no row.
 */
export const NormalMaximum = g.derived(
  "NormalMaximum",
  attributeDoubles("normal-maximum", [outcomeKind]),
);

/**
 * Each outcome declaration's `mastery-value` that is an `xs:double`, by its declaration's place, as
 * the double it names (information model Table 4.5.9), which has no default.
 */
export const MasteryValue = g.derived(
  "MasteryValue",
  attributeDoubles("mastery-value", [outcomeKind]),
);

/**
 * The lexical relations of the coded enumerations (C17), each a code's lexical form by its code,
 * `{ code, lexical }`, the code of its own roster: `BaseTypeLexical`, `CardinalityLexical` and
 * `ResourceTypeLexical`.
 */
type Lexical = typeof BaseTypeLexical | typeof CardinalityLexical | typeof ResourceTypeLexical;

/**
 * The attributes of one name on the elements of some kinds ({@link attributeValues}) whose `value`
 * spells a code of `lexical`'s enumeration, each by its element's place, with its element's kind
 * and the code: the value joined to the enumeration's lexical relation, the code of a coded
 * enumeration (C17) by its lexical form. A closed relation is read in a query's find only through a
 * join, so the code is the lexical relation's row the value matches. An attribute whose value
 * spells none has no row, and its value domain alone refuses it. The code is typed by `lexical`'s
 * own roster, ordered or unordered as it is: the lexical relations' headings differ only in that
 * roster, so grizzle types the query per instantiation.
 *
 * @param name - The attribute's name.
 * @param kinds - The elements' kinds.
 * @param lexical - The enumeration's lexical relation.
 * @returns The query.
 */
export const attributeCodes = <L extends Lexical>(
  name: (typeof AttributeName.handles)[number],
  kinds: SelectedKinds,
  lexical: L,
) => {
  const attributes = attributeValues(name, kinds);

  return g.query(QtiBase).rule((r) => {
    const { kind, package: pkg, path, start, value, valueDigest } = g.v(attributes, "attribute");
    const { code } = g.v(lexical, "lexical");

    return r
      .match(attributes, { kind, package: pkg, path, start, value, valueDigest })
      .match(lexical, { code, lexical: value })
      .find({ code, kind, package: pkg, path, start });
  });
};

/**
 * Each variable reference beside its element's kind and the attribute's lexical form, keyed as the
 * reference, `(package, path, start, attribute)`: its {@link VariableRef} row matched with
 * `Attribute` at the attribute's key, whose `kind` is its element's and whose `lexical` the
 * reference splits. No row copies either (C18): every law of a reference that reads its element's
 * kind or its form matches this view.
 */
export const VariableRefNode = g.derived(
  "VariableRefNode",
  g.query(QtiBase).rule((r) => {
    const {
      after,
      attribute,
      before,
      identifier,
      language,
      package: pkg,
      path,
      rootKind,
      start,
    } = g.v(VariableRef, "reference");
    const { kind, lexical } = g.v(Attribute, "attribute");

    return r
      .match(VariableRef, {
        after,
        attribute,
        before,
        identifier,
        language,
        package: pkg,
        path,
        rootKind,
        start,
      })
      .match(Attribute, { kind, lexical, name: attribute, package: pkg, path, start })
      .find({
        after,
        attribute,
        before,
        identifier,
        kind,
        language,
        lexical,
        package: pkg,
        path,
        rootKind,
        start,
      });
  }),
);

/**
 * Each placed variable reference beside its element's kind and language, keyed as the placed
 * reference, `(package, assembly, instance, path, start, attribute)`: its {@link PlacedVariableRef}
 * row matched with `Node` at its element's place, whose `kind` no row copies (decision S3), and
 * with its reference's {@link VariableRef} row, whose `language` is its element's. Every law of a
 * placed reference that reads its element's kind or language matches this view, and so do the
 * queries that read a placed reference's kind (`HeldType` of `#pantry/qti/queries.ts`,
 * `PlacedVariableRefDeclaration` of `#pantry/qti/overlay-queries/reference.ts`).
 */
export const PlacedVariableRefNode = g.derived(
  "PlacedVariableRefNode",
  g.query(QtiBase).rule((r) => {
    const {
      assembly,
      attribute,
      baseType,
      cardinality,
      identifier,
      instance,
      package: pkg,
      path,
      resolution,
      rootKind,
      start,
    } = g.v(PlacedVariableRef, "placed");
    const { kind } = g.v(Node, "node");
    const { language } = g.v(VariableRef, "reference");

    return r
      .match(PlacedVariableRef, {
        assembly,
        attribute,
        baseType,
        cardinality,
        identifier,
        instance,
        package: pkg,
        path,
        resolution,
        rootKind,
        start,
      })
      .match(Node, { kind, package: pkg, path, start })
      .match(VariableRef, { attribute, language, package: pkg, path, start })
      .find({
        assembly,
        attribute,
        baseType,
        cardinality,
        identifier,
        instance,
        kind,
        language,
        package: pkg,
        path,
        resolution,
        rootKind,
        start,
      });
  }),
);

/**
 * Each declaration's `identifier`, by its declaration's place, its `value` the lexical form
 * collapsed (`IdentifierDType`'s class, C18): the name a binding, a reference and a choice's name
 * resolve against, whatever the declaration's cardinality spells (spec reading `binding-by-name`).
 * No row copies it. A declaration that writes no `identifier` has none, and AL3 refuses it (spec
 * reading `unnamed-declaration`). A value that is no NCName names nothing (spec reading
 * `ncname-names`), and no rule reads one: AL1's `value_domain` is a row check of the attribute, so
 * the write that holds it is refused at its own insert, before any rule over a query is judged at
 * COMMIT, and the selection matches no pattern.
 */
const declarationIdentifiers = attributeValues("identifier", declarationKinds);

/**
 * Each declaration's `cardinality`, by its declaration's place, where its `value` spells a code:
 * `code`, the `Cardinality` it spells (C17, {@link attributeCodes}). A `cardinality` that is
 * unwritten or spells nothing, a padded form among them, since the attribute restricts `xs:string`,
 * has no row, and AL3 or its value domain refuses it alone (spec reading `unspelled-declaration`).
 */
const declarationCardinalities = attributeCodes(
  "cardinality",
  declarationKinds,
  CardinalityLexical,
);

/**
 * {@link declarationCardinalities} as a relation of `QtiViews`, the one a law or a rule's query of
 * a level over this one reads a declaration's cardinality from.
 */
export const DeclarationCardinality = g.derived("DeclarationCardinality", declarationCardinalities);

/**
 * The attributes of one name on the elements of some kinds whose `value` spells a base type, each
 * with the base type and its expression type: {@link attributeCodes}' code, and `valueBase`, its
 * `ValueBaseOf` image, the base type a reference to the variable, or a value of it, is typed with.
 * The join is stated once here, for each attribute whose base type an expression reads.
 *
 * @param name - The attribute's name.
 * @param kinds - The elements' kinds.
 * @returns The query.
 */
export const valueBasesOf = (
  name: (typeof AttributeName.handles)[number],
  kinds: SelectedKinds,
) => {
  const spelled = attributeCodes(name, kinds, BaseTypeLexical);

  return g.query(QtiBase).rule((r) => {
    const { code, kind, package: pkg, path, start } = g.v(spelled, "base");
    const { value: valueBase } = g.v(ValueBaseOf, "valueBase");

    return r
      .match(spelled, { code, kind, package: pkg, path, start })
      .match(ValueBaseOf, { baseType: code, value: valueBase })
      .find({ code, kind, package: pkg, path, start, valueBase });
  });
};

/**
 * Each declaration's base type, by its declaration's place, where its `base-type` spells one
 * ({@link valueBasesOf}): `code`, the `BaseType`, and `valueBase`, its expression type. A record
 * writes none ("Variables with record cardinality have no base-type", QTI 3.0 information model,
 * tables 4.5.3, 5.34.3, 5.115.3 and 5.151.3), and "Declaration base type" refuses one that does. A
 * declaration whose `base-type` is unwritten or spells nothing has no row, and its value domain
 * refuses one that spells nothing alone (spec reading `unspelled-declaration`).
 */
export const declarationBaseTypes = valueBasesOf("base-type", declarationKinds);

/**
 * {@link declarationBaseTypes} as a relation of `QtiViews`, the one a law or a rule's query of a
 * level over this one reads a declaration's base type from.
 */
export const DeclarationBaseType = g.derived("DeclarationBaseType", declarationBaseTypes);

/**
 * Each declaration's `identifier` as written, by the declaration's place: the texts the name views
 * key ({@link declaredNames}), which "Key text bound" holds within `identifierBytes`.
 */
export const DeclaredIdentifierText = g.derived(
  "DeclaredIdentifierText",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value } = g.v(declarationIdentifiers, "name");

    return r
      .match(declarationIdentifiers, { package: pkg, path, start, value })
      .find({ package: pkg, path, start, text: value });
  }),
);

/**
 * Each declared name beside its declaration, by the declaration's place: its `identifier`'s value
 * ({@link declarationIdentifiers}), as a key holds it, a `QtiIdentifier` cast under grizzle's byte
 * guard, whose other arm, the empty text, never stands in a committed state ("Key text bound"
 * refuses a longer one at import over {@link DeclaredIdentifierText}), and its kind,
 * `declarationKind`, its element's kind as a `DeclarationKind`, `Declares` of it, the one place a
 * declaration's kind is derived (decision S3). Every name view matches it, so the join is stated
 * here once.
 */
const declaredNames = g.query(QtiBase).rule((r) => {
  const {
    kind,
    package: pkg,
    path,
    start,
    value: identifier,
  } = g.v(declarationIdentifiers, "name");
  const { declaration: declarationKind } = g.v(Declares, "declares");

  return r
    .match(declarationIdentifiers, { kind, package: pkg, path, start, value: identifier })
    .match(Declares, { declaration: declarationKind, kind })
    .find({
      declarationKind,
      identifier: keyedIdentifier(identifier),
      package: pkg,
      path,
      start,
    });
});

/**
 * Each declared name beside its declaration's kind, by the declaration's place
 * ({@link declaredNames}). Every declaration whose identifier names something has a row, whatever
 * its cardinality spells (spec reading `binding-by-name`).
 */
export const NamedDeclaration = g.derived(
  "NamedDeclaration",
  g.query(QtiBase).rule((r) => {
    const { declarationKind, identifier, package: pkg, path, start } = g.v(declaredNames, "name");

    return r
      .match(declaredNames, { declarationKind, identifier, package: pkg, path, start })
      .find({ declarationKind, identifier, package: pkg, path, start });
  }),
);

/**
 * Each declared name beside its declaration's kind ({@link declaredNames}) and cardinality, by the
 * declaration's place, where the declaration has both a name and a cardinality: its
 * {@link declarationCardinalities}' code. A named declaration whose cardinality is unwritten or
 * spells nothing has no row, so no law reads a cardinality it does not have, and AL3 or its value
 * domain refuses it alone (spec reading `unspelled-declaration`).
 */
export const declarationNameRows = g.query(QtiBase).rule((r) => {
  const { declarationKind, identifier, package: pkg, path, start } = g.v(declaredNames, "name");
  const { code: cardinality } = g.v(declarationCardinalities, "declared");

  return r
    .match(declaredNames, { declarationKind, identifier, package: pkg, path, start })
    .match(declarationCardinalities, { code: cardinality, package: pkg, path, start })
    .find({ cardinality, declarationKind, identifier, package: pkg, path, start });
});

/**
 * {@link declarationNameRows} as a relation of `QtiViews`.
 */
export const DeclarationName = g.derived("DeclarationName", declarationNameRows);

/**
 * Each declared name beside its declaration's kind ({@link declaredNames}) and base type, by the
 * declaration's place, where the declaration has both a name and a base type: its
 * {@link declarationBaseTypes}' code, as `baseType`, and `valueBase`, the base type as an
 * expression's type. A record has no base type, and its name no row.
 */
export const typedDeclarationNameRows = g.query(QtiBase).rule((r) => {
  const { declarationKind, identifier, package: pkg, path, start } = g.v(declaredNames, "name");
  const { code: baseType, valueBase } = g.v(declarationBaseTypes, "base");

  return r
    .match(declaredNames, { declarationKind, identifier, package: pkg, path, start })
    .match(declarationBaseTypes, { code: baseType, package: pkg, path, start, valueBase })
    .find({ baseType, declarationKind, identifier, package: pkg, path, start, valueBase });
});

/**
 * {@link typedDeclarationNameRows} as a relation of `QtiViews`.
 */
export const TypedDeclarationName = g.derived("TypedDeclarationName", typedDeclarationNameRows);

/**
 * The nodes of the documents a package's records are read from ({@link recordDocumentTypes}), each
 * by its place, with its kind, its parent, its parent's kind and its folded string value: what LOM
 * vocabulary and LOM vCard judge, and where a record, its general category's languages and its
 * learning resource types' terms are read. A document's type is its `Document`'s alone (decision
 * S3), so the view matches it there.
 */
export const RecordNode = g.derived(
  "RecordNode",
  g.query(QtiBase).rule((r) => {
    const { kind, package: pkg, parent, parentKind, path, start, stringValue } = g.v(Node, "node");
    const { documentType } = g.v(Document, "document");

    return r
      .match(Node, { kind, package: pkg, parent, parentKind, path, start, stringValue })
      .match(Document, { documentType, package: pkg, path })
      .where(r.in(documentType, recordDocumentTypes))
      .find({ kind, package: pkg, parent, parentKind, path, start, stringValue });
  }),
);

/**
 * The walk up from each element that carries an SSML attribute the fragment laws read (`ssmlReads`)
 * to its fragment, each step by the element's place, `start`, and the element reached, `at`: the
 * element itself, then each parent while the element reached is no `ssml:speak` and has a parent
 * element, so the walk ends at the nearest `speak`, itself included, or at its document's root.
 */
const ssmlWalk = g.query(QtiBase).recursive("SsmlWalk", {
  base: [
    (r) => {
      const attribute = attributeTerms();
      const { kind, name, package: pkg, path, start } = attribute;

      return r
        .match(Attribute, { kind, name, package: pkg, path, start })
        .where(g.Logic.or(ssmlReads.map(([read, kinds]) => namedIn(attribute, read, kinds))))
        .find({ at: start, package: pkg, path, start });
    },
  ],
  rec: [
    (r, self) => {
      const { at, package: pkg, path, start } = g.v(self, "walk");
      const { kind, parent } = g.v(Node, "reached");

      return r
        .match(self, { at, package: pkg, path, start })
        .match(Node, { kind, package: pkg, parent, path, start: at })
        .where(r.ne(kind, "ssml:speak"))
        .where(r.ne(parent, documentStart))
        .find({ at: parent, package: pkg, path, start });
    },
  ],
  row: { at: natural, package: PackageName, path: EntryPath, start: natural },
});

/**
 * Each element that carries an SSML attribute the fragment laws read beside its fragment (spec
 * reading `ssml-document-is-fragment`: "the document" is each `speak` fragment), by its place:
 * `fragment`, its nearest `ssml:speak`, itself included, where its walk ({@link ssmlWalk}) reaches
 * one, else its document node, where it reaches its document's root and that is no `speak`.
 */
const ssmlScope = g
  .query(QtiBase)
  .rule((r) => {
    const { at, package: pkg, path, start } = g.v(ssmlWalk, "walk");

    return r
      .match(ssmlWalk, { at, package: pkg, path, start })
      .match(Node, { kind: "ssml:speak", package: pkg, path, start: at })
      .find({ fragment: at, package: pkg, path, start });
  })
  .rule((r) => {
    const { at, package: pkg, path, start } = g.v(ssmlWalk, "walk");
    const { kind } = g.v(Node, "root");

    return r
      .match(ssmlWalk, { at, package: pkg, path, start })
      .match(Node, { kind, package: pkg, parent: documentStart, path, start: at })
      .where(r.ne(kind, "ssml:speak"))
      .find({ fragment: documentStart, package: pkg, path, start });
  });

/**
 * The walk up from each element that carries an `xml:lang` to its catalog scope (spec reading
 * reading `catalog-lang-uncounted`: a catalog is outside the content body, so the language of its
 * cards, entries and HTML content is not the item's), as {@link ssmlWalk} walks to a fragment: up
 * while the element reached is no `qti-catalog-info` and has a parent element.
 */
const catalogWalk = g.query(QtiBase).recursive("CatalogWalk", {
  base: [
    (r) => {
      const { package: pkg, path, start } = g.v(Attribute, "lang");

      return r
        .match(Attribute, { name: "xml:lang", package: pkg, path, start })
        .find({ at: start, package: pkg, path, start });
    },
  ],
  rec: [
    (r, self) => {
      const { at, package: pkg, path, start } = g.v(self, "walk");
      const { kind, parent } = g.v(Node, "reached");

      return r
        .match(self, { at, package: pkg, path, start })
        .match(Node, { kind, package: pkg, parent, path, start: at })
        .where(r.ne(kind, "qti-catalog-info"))
        .where(r.ne(parent, documentStart))
        .find({ at: parent, package: pkg, path, start });
    },
  ],
  row: { at: natural, package: PackageName, path: EntryPath, start: natural },
});

/**
 * Each element that carries an `xml:lang` beside its catalog scope, by its place: `scope`, its
 * nearest `qti-catalog-info`, itself included, else its document node.
 */
const catalogScope = g
  .query(QtiBase)
  .rule((r) => {
    const { at, package: pkg, path, start } = g.v(catalogWalk, "walk");

    return r
      .match(catalogWalk, { at, package: pkg, path, start })
      .match(Node, { kind: "qti-catalog-info", package: pkg, path, start: at })
      .find({ package: pkg, path, scope: at, start });
  })
  .rule((r) => {
    const { at, package: pkg, path, start } = g.v(catalogWalk, "walk");
    const { kind } = g.v(Node, "root");

    return r
      .match(catalogWalk, { at, package: pkg, path, start })
      .match(Node, { kind, package: pkg, parent: documentStart, path, start: at })
      .where(r.ne(kind, "qti-catalog-info"))
      .find({ package: pkg, path, scope: documentStart, start });
  });

/**
 * The SSML attributes reading `ssml-document-is-fragment`'s laws read (`ssmlReads` of
 * `#pantry/vocab/terms/identity.ts`), each by its element's place, with its element's kind, its
 * `valueDigest`, the SHA-256 of its lexical form collapsed (its domain's class, `collapse` for
 * each; `Attribute`'s generated digest), since a name has no bound, and its fragment, its element's
 * `ssmlScope`'s: the names each fragment's `lexicon`s and `mark`s define, and those its `lookup`s
 * and its `speak`'s trims name, each by its digest. No row copies them (C18). Each kind carries one
 * part in the laws, so a law reads a part by its kind alone. "SSML lexicon reference" and "SSML
 * trim mark" read it, and `TrimmedMark` matches it twice, so it is a view.
 */
export const SsmlValue = g.derived(
  "SsmlValue",
  g.query(QtiBase).rule((r) => {
    const attribute = attributeTerms();
    const { kind, name, package: pkg, path, start, value, valueDigest } = attribute;
    const { fragment } = g.v(ssmlScope, "scope");

    return r
      .match(Attribute, { kind, name, package: pkg, path, start, value, valueDigest })
      .match(ssmlScope, { fragment, package: pkg, path, start })
      .where(g.Logic.or(ssmlReads.map(([read, kinds]) => namedIn(attribute, read, kinds))))
      .find({ fragment, kind, package: pkg, path, start, valueDigest });
  }),
);

/**
 * Each document's IDs with their values, by the element that carries each: its {@link DocumentId}'s
 * `owner` and `admitted`, and `id`, the ID's value, read where it stands, which no row copies
 * (C18). Two rules state it, one per kind of ID:
 *
 * - **an attribute's:** the element's ID-typed attribute ({@link idTypedIn}), its `value`, the
 *   lexical form collapsed (`xs:ID`'s and `IdentifierDType`'s whiteSpace), bound to the element
 *   itself, its `DocumentId`'s `owner` its `start`;
 * - **a text's:** the element's string value collapsed (`Text.collapse`, XML Schema Part 2 §4.3.6), a
 *   key text as the string value is, bound to its parent, its `DocumentId`'s `owner` any other
 *   position.
 *
 * Every ID has a row, whatever its form: its value domain (AL1) or TextDomain refuses a form that
 * is no NCName once collapsed where it is written (spec readings `ncname-names` and
 * `id-is-ncname`). The document's ID/IDREF table (`IdBinding`), a placed ID's, a `th`'s
 * `TableHeader`'s and a catalog's `CatalogId`'s value each read it
 * (`#pantry/qti/overlay-queries/`), so it is a view. It holds an ID by its SHA-256, `idDigest`,
 * never as itself, since XML Schema bounds no `xs:ID`: an attribute's `Attribute.valueDigest`, a
 * text's computed here, the digest every relation that keys an ID keys it by (`PlacedId.idDigest`,
 * `tokenDigest`), so no ID is refused for its length.
 */
export const IdValue = g.derived(
  "IdValue",
  g
    .query(QtiBase)
    .rule((r) => {
      const attribute = attributeTerms();
      const { governor, kind, name, package: pkg, path, start, value, valueDigest } = attribute;
      const { admitted } = g.v(DocumentId, "id");

      return r
        .match(Attribute, { governor, kind, name, package: pkg, path, start, value, valueDigest })
        .match(DocumentId, { admitted, owner: start, package: pkg, path, start })
        .where(idTypedIn(attribute))
        .find({
          admitted,
          idDigest: valueDigest,
          owner: start,
          package: pkg,
          path,
          start,
        });
    })
    .rule((r) => {
      const { admitted, owner, package: pkg, path, start } = g.v(DocumentId, "id");
      const { stringValue } = g.v(Node, "node");

      return r
        .match(DocumentId, { admitted, owner, package: pkg, path, start })
        .match(Node, { package: pkg, path, start, stringValue })
        .where(r.ne(owner, start))
        .find({
          admitted,
          idDigest: g.Crypto.sha256(g.Text.collapse(stringValue)),
          owner,
          package: pkg,
          path,
          start,
        });
    }),
);

/**
 * Each `xml:lang` that states a language, by its element's place, with its element's
 * {@link catalogScope}'s `scope` and `value`, the language it states as R26 and `lom-title` compare
 * it: the attribute's `value` (its lexical form normalized in its domain's class, `Attribute`'s
 * generated field) case-folded (`Text.lowerAscii`, RFC 5646 §2.1.1), an XML text as `Attribute`'s
 * `value` is, read where it stands, which no row copies (C18). A form states a language exactly
 * where its value is not empty (XML 1.0 §2.12: an empty `xml:lang` states none). That is a
 * selection of the forms AL1 admits, not a restatement of AL1: the empty form is a body element's
 * valid form, and every other form AL1 admits has a tag for its value, since each of the three
 * `xml:lang` domains lies inside a tag with XML whitespace around it, or the empty form
 * (`#pantry/qti/identity.ts`, "Language equality"; spec readings `language-tags` and
 * `lang-outside-tag`). `MatchedTitle`, `DescribedLang` and `DescribedAssembledLang` read it
 * (`#pantry/qti/queries.ts`).
 */
export const LangValue = g.derived(
  "LangValue",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value } = g.v(Attribute, "attribute");
    const { scope } = g.v(catalogScope, "scope");

    return r
      .match(Attribute, { name: "xml:lang", package: pkg, path, start, value })
      .match(catalogScope, { package: pkg, path, scope, start })
      .where(r.ne(value, ""))
      .find({
        package: pkg,
        path,
        scope,
        start,
        value: g.Text.lowerAscii(value),
      });
  }),
);

/**
 * The response processing a document of the package is located by: the kind of the root a
 * `template-location` must name, the root of a response processing template's own document.
 */
const responseProcessingKind = "qti-response-processing";

/**
 * Each item's response processing that names, by its `template-location`, a template document of
 * its package (information model §4.6.2, "an alternative URI, typically a relative URI to be
 * resolved relative to the location of the qti-assessment-item itself, that can be used to obtain a
 * copy of the response processing template"), by the item's document (`package`, `path`) with the
 * template's document's path (`template`). A row where:
 *
 * - The item's `qti-response-processing`, its root's child, holds no rule of its own: "The rules
 *   obtained from the external template may be used instead of the rules defined within the item
 *   itself, though if both are given the internal rules are still preferred" (§4.6.1), so a
 *   processing with rules runs them, and its template's are run nowhere;
 * - Its `template` is unwritten or names no published template (spec reading `built-in-templates`):
 *   "If a delivery system is able to determine the correct behaviour from the template identifier
 *   alone the template-location should be ignored" (§4.6.2), so a published template's own rules,
 *   which "Template needs" holds its item to, are the ones run;
 * - Its `template-location` resolves to a document of the package (its `ReferencePath`), whose root
 *   is a `qti-response-processing`: the template, a `ResponseProcessing` root class (§4.6).
 *
 * The template's rules run as the item's own response processing, so its references name the item's
 * variables (§6.9.40: "an itemVariable that has been declared in a corresponding
 * variableDeclaration or is one of the built-in variables"), as an included rules fragment's do
 * (spec reading `fragment-placement`): the item's own placement places the template beside the
 * item's document (`placedDocuments` of `#pantry/qti/overlay-queries/expression.ts`), so every law
 * over a placed expression or reference judges the template's in the item. An item has one response
 * processing and it one location, so the item's document keys a row.
 */
export const LocatedTemplate = g.derived(
  "LocatedTemplate",
  g
    .query(QtiBase)
    .rule((r) => {
      const { package: pkg, path, start, target } = g.v(ReferencePath, "location");
      const { elementChildren } = g.v(Node, "processing");

      return r
        .match(ReferencePath, {
          kind: responseProcessingKind,
          name: "template-location",
          package: pkg,
          path,
          start,
          target,
        })
        .match(Node, {
          elementChildren,
          kind: responseProcessingKind,
          package: pkg,
          parentKind: itemKind,
          path,
          start,
        })
        .where(r.eq(elementChildren, 0n))
        .match(Document, { package: pkg, path: target, rootKind: responseProcessingKind })
        .where(r.not(Attribute, { name: "template", package: pkg, path, start }))
        .find({ package: pkg, path, template: target });
    })
    .rule((r) => {
      const { package: pkg, path, start, target } = g.v(ReferencePath, "location");
      const { elementChildren } = g.v(Node, "processing");
      const { value } = g.v(Attribute, "template");

      return r
        .match(ReferencePath, {
          kind: responseProcessingKind,
          name: "template-location",
          package: pkg,
          path,
          start,
          target,
        })
        .match(Node, {
          elementChildren,
          kind: responseProcessingKind,
          package: pkg,
          parentKind: itemKind,
          path,
          start,
        })
        .where(r.eq(elementChildren, 0n))
        .match(Document, { package: pkg, path: target, rootKind: responseProcessingKind })
        .match(Attribute, { name: "template", package: pkg, path, start, value })
        .where(r.and(urisOf(publishedTemplates).map((uri) => r.ne(value, uri))))
        .find({ package: pkg, path, template: target });
    }),
);

/**
 * Each `qti-catalog` that carries an ID, by its element's place (spec reading `catalog-sentences`,
 * `#pantry/qti/catalog.ts`): its `id`, the attribute's `value` (an `xs:ID` collapsed), the ID's
 * value as {@link IdValue} holds it, and `idDigest`, that value's SHA-256, by which "DocumentId key"
 * keys a document's catalogs and "Catalog reference" resolves a token among them
 * (`#pantry/qti/overlay-queries/catalog.ts`), since XML Schema bounds no `xs:ID`. AL1 holds the
 * form to an NCName once collapsed where it is written (spec readings `ncname-names` and
 * `id-is-ncname`).
 */
export const CatalogId = g.derived(
  "CatalogId",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value, valueDigest } = g.v(Attribute, "attribute");

    return r
      .match(Attribute, {
        kind: "qti-catalog",
        name: "id",
        package: pkg,
        path,
        start,
        value,
        valueDigest,
      })
      .find({ id: value, idDigest: valueDigest, package: pkg, path, start });
  }),
);

/**
 * Each IDREF token of a closed attribute whose domain is an `xs:IDREF` or `xs:IDREFS` (C3), by the
 * attribute's element and name and the token's place among them, `at`, from 0: the attribute's
 * lexical form collapsed and split at its spaces, grizzle's whitespace list split (`r.tokens`),
 * so the tokens are exactly the form's whitespace-separated tokens by definition and no row holds
 * them. An IDREFS value is an `xs:list`, an ordered sequence of tokens (XML Schema Part 2,
 * §3.3.10), so `at` keeps its order. The domain is the one AL1 reads, the attribute's under its
 * element's governor (`AttributeGrammar` of its governor's `AttributeModelOf`), whose
 * `ValueIdentity` is `IDREF` or `IDREFS`; a name its governor does not admit has no domain, and
 * no token. `tokenDigest` is the token's SHA-256, by which "Idref target" resolves it among its
 * document's IDs, since XML Schema bounds no IDREF. A form of whitespace alone has no token.
 */
export const Idref = g.derived(
  "Idref",
  g.query(QtiBase).rule((r) => {
    const { governor, lexical, name, package: pkg, path, start } = g.v(Attribute, "attribute");
    const model = AttributeModelOf.at("model", governor);
    const domain = AttributeGrammar.at("domain", model, name);
    const split = r.tokens(lexical);
    const { at, token } = g.v(split, "token");

    return r
      .match(Attribute, { governor, lexical, name, package: pkg, path, start })
      .where(
        g.Logic.whenHolds(
          AttributeGrammar.has(model, name),
          () =>
            g.Logic.whenHolds(
              ValueIdentity.has(domain),
              () =>
                g.Logic.or(
                  referenceIdentities.map((identity) =>
                    g.Logic.eq(ValueIdentity.at("identity", domain), identity),
                  ),
                ),
              false,
            ),
          false,
        ),
      )
      .match(split, { at, token })
      .find({ at, name, package: pkg, path, start, token, tokenDigest: g.Crypto.sha256(token) });
  }),
);

/**
 * Each IDREF token of an element whose text is an `xs:IDREF` or `xs:IDREFS` (C50), by the
 * element's place and the token's place among them, `at`, from 0: its string value
 * (`Node.stringValue`, which the fold steps since TextDomain checks the text) collapsed and split
 * at its spaces (`r.tokens`), as {@link Idref} splits an attribute's form, its order the text's.
 * The identity is its governing type's text domain's (`textIdentityIn` of
 * `#pantry/qti/identity.ts`), which only an `xsi:type` gives an element in the pinned grammar.
 */
export const TextIdref = g.derived(
  "TextIdref",
  g.query(QtiBase).rule((r) => {
    const { governor, package: pkg, path, start, stringValue } = g.v(Node, "element");
    const split = r.tokens(stringValue);
    const { at, token } = g.v(split, "token");

    return r
      .match(Node, { governor, package: pkg, path, start, stringValue })
      .where(textIdentityIn(governor, referenceIdentities))
      .match(split, { at, token })
      .find({ at, package: pkg, path, start, token, tokenDigest: g.Crypto.sha256(token) });
  }),
);

/**
 * Each token of a table cell's `headers` (spec reading `cell-headers`), by the cell's place and the
 * token's place among them, `at`, from 0: the attribute's lexical form collapsed and split at its
 * spaces, grizzle's whitespace list split (`r.tokens`), so the split is true by definition and no
 * row holds it. `tokenDigest` is the token's SHA-256, by which "Table headers" keys a cell's tokens
 * (the tokens are a set, "an unordered set of unique space-separated tokens", info §5.140.1) and
 * resolves each among its table's headers (`#pantry/qti/overlay-queries/html.ts`), since a token is
 * of any length. A form of whitespace alone has no token.
 */
export const HeaderToken = g.derived(
  "HeaderToken",
  g.query(QtiBase).rule((r) => {
    const { kind, lexical, package: pkg, path, start } = g.v(Attribute, "attribute");
    const split = r.tokens(lexical);
    const { at, token } = g.v(split, "token");

    return r
      .match(Attribute, { kind, lexical, name: "headers", package: pkg, path, start })
      .where(r.in(kind, cellKinds))
      .match(split, { at, token })
      .find({ at, package: pkg, path, start, token, tokenDigest: g.Crypto.sha256(token) });
  }),
);

/**
 * The walk from each table cell up to the table it takes part in (spec reading `cell-headers`),
 * each step by the cell's place and the element it has reached, `at`: the cell itself, then each
 * parent while the element reached is no `table` and has a parent element, so the walk ends at the
 * cell's nearest `table` or at its document's root element.
 */
const tableWalk = g.query(QtiBase).recursive("TableWalk", {
  base: [
    (r) => {
      const { kind, package: pkg, path, start } = g.v(Node, "cell");

      return r
        .match(Node, { kind, package: pkg, path, start })
        .where(r.in(kind, cellKinds))
        .find({ at: start, cell: start, package: pkg, path });
    },
  ],
  rec: [
    (r, self) => {
      const { at, cell, package: pkg, path } = g.v(self, "walk");
      const { kind, parent } = g.v(Node, "reached");

      return r
        .match(self, { at, cell, package: pkg, path })
        .match(Node, { kind, package: pkg, parent, path, start: at })
        .where(r.ne(kind, "table"))
        .where(r.ne(parent, documentStart))
        .find({ at: parent, cell, package: pkg, path });
    },
  ],
  row: { at: natural, cell: natural, package: PackageName, path: EntryPath },
});

/**
 * Each table cell beside the table it takes part in, by the cell's place (spec reading
 * `cell-headers`): its nearest `table`, nested tables included, where its walk up the tree ({@link
 * tableWalk}) reaches one, and the document node where it reaches its document's root element and
 * that is no `table`, so a cell no `table` holds takes part in no table. "Table headers" reads it
 * (`#pantry/qti/overlay-queries/html.ts`).
 */
export const CellTable = g.derived(
  "CellTable",
  g
    .query(QtiBase)
    .rule((r) => {
      const { at, cell, package: pkg, path } = g.v(tableWalk, "walk");

      return r
        .match(tableWalk, { at, cell, package: pkg, path })
        .match(Node, { kind: "table", package: pkg, path, start: at })
        .find({ package: pkg, path, start: cell, table: at });
    })
    .rule((r) => {
      const { at, cell, package: pkg, path } = g.v(tableWalk, "walk");
      const { kind, parent } = g.v(Node, "root");

      return r
        .match(tableWalk, { at, cell, package: pkg, path })
        .match(Node, { kind, package: pkg, parent, path, start: at })
        .where(r.ne(kind, "table"))
        .where(r.eq(parent, documentStart))
        .find({ package: pkg, path, start: cell, table: parent });
    }),
);

/**
 * Each node as the laws read it under its document's context (spec reading `fragment-placement`),
 * by its place: its kind; `ancestry`, its own ancestry within its document with its document's
 * context (`Document.context`, the flags its document is included under), and `parentAncestry`,
 * its parent's within the document with the same context; and its nearest interaction, `nearest`,
 * `nearestKind` and the document `nearestPath` it is a position in: its own, within its document,
 * where an interaction of its document encloses it, else its document's context's
 * (`Document.contextNearest`, `contextNearestKind` and `contextPath`). The context is stored once,
 * on `Document`, and every node of a document stands under it, so a fragment included under a
 * flag, a paragraph in a rubric block, is judged under that flag, and a choice of a fragment placed
 * in an interaction is that interaction's.
 */
export const ContextNode = g.derived(
  "ContextNode",
  g
    .query(QtiBase)
    .rule((r) => {
      const {
        ancestry,
        kind,
        nearest,
        nearestKind,
        package: pkg,
        parentAncestry,
        path,
        start,
      } = g.v(Node, "node");
      const { context } = g.v(Document, "document");

      return r
        .match(Node, {
          ancestry,
          kind,
          nearest,
          nearestKind,
          package: pkg,
          parentAncestry,
          path,
          start,
        })
        .where(r.ne(nearestKind, "document"))
        .match(Document, { context, package: pkg, path })
        .find({
          ancestry: g.Bit.union(ancestry, context),
          kind,
          nearest,
          nearestKind,
          nearestPath: path,
          package: pkg,
          parentAncestry: g.Bit.union(parentAncestry, context),
          path,
          start,
        });
    })
    .rule((r) => {
      const { ancestry, kind, package: pkg, parentAncestry, path, start } = g.v(Node, "node");
      const { context, contextNearest, contextNearestKind, contextPath } = g.v(
        Document,
        "document",
      );

      return r
        .match(Node, {
          ancestry,
          kind,
          nearestKind: "document",
          package: pkg,
          parentAncestry,
          path,
          start,
        })
        .match(Document, {
          context,
          contextNearest,
          contextNearestKind,
          contextPath,
          package: pkg,
          path,
        })
        .find({
          ancestry: g.Bit.union(ancestry, context),
          kind,
          nearest: contextNearest,
          nearestKind: contextNearestKind,
          nearestPath: contextPath,
          package: pkg,
          parentAncestry: g.Bit.union(parentAncestry, context),
          path,
          start,
        });
    }),
);

/**
 * The shared views, each carrying its own name.
 */
const viewRelations = [
  ContextNode,
  DeclaredIdentifierText,
  DeclarationBaseType,
  DeclarationCardinality,
  DeclarationName,
  IdValue,
  LangValue,
  MasteryValue,
  NamedDeclaration,
  NormalMaximum,
  NormalMinimum,
  RecordNode,
  SsmlValue,
  TypedDeclarationName,
  VariableRefNode,
  PlacedVariableRefNode,
  LocatedTemplate,
  CatalogId,
  CellTable,
  HeaderToken,
  Idref,
  TextIdref,
  LookupValue,
  MapKey,
  TableKeyText,
] as const;

/**
 * The level of the shared views over the stored level, the one home of every view a rule over a
 * query reads in common, with no law of its own: every rule over them is stated at `QtiQueries`
 * (`#pantry/qti/schema.ts`).
 */
export const QtiViews = g.schema.extend([QtiBase], "QtiViews", viewRelations, []);
