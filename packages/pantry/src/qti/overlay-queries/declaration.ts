/**
 * The declaration and mapping overlays' rules over their node (`#pantry/qti/declarations.ts`,
 * `#pantry/qti/mapping.ts`): a value set's, a table's and a mapping's declaration, a value's set,
 * a field's set, a map entry's mapping and a table entry's table are each its node's parent, which
 * only `Node` holds (decision S3: no copies); a declaration's kind is its element's, and its name,
 * cardinality and base type its attributes' values, which the views read
 * (`#pantry/qti/names.ts`); a record's field is its value's `field-identifier`, its base type the
 * value's own `base-type`; and a scale's pairs are its stored ends' joins.
 * Each law that pairs an overlay row or a node with one of them reads `Node` through a query here,
 * under the law's own name.
 */
import * as g from "@bjornpagen/grizzle";
import { referencedTables, tableReaders } from "#pantry/grammar/expression.ts";
import { BaseTypeLexical, MappableBaseType } from "#pantry/grammar/install.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { attributesOf } from "#pantry/qti/attributes.ts";
import { BaseTypePattern, unjudgedBaseTypes } from "#pantry/qti/expression-types.ts";
import {
  contextVariable,
  declarationKinds,
  fieldBaseTypes,
  fieldIdentifiers,
  itemSessionVariables,
  testSessionVariables,
  valueSetKinds,
} from "#pantry/qti/declarations.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { testKind } from "#pantry/vocab/terms/tests.ts";
import { placedTableReaders } from "#pantry/qti/overlay-queries/reference.ts";
import { lookupEntryKinds, lookupTableKinds, TableKeyText } from "#pantry/qti/mapping.ts";
import {
  attributeCodes,
  attributeValues,
  DeclarationBaseType,
  DeclarationCardinality,
  DeclarationName,
  DeclaredIdentifierText,
  MasteryValue,
  NamedDeclaration,
  NormalMaximum,
  NormalMinimum,
  QtiViews,
} from "#pantry/qti/names.ts";
import {
  identifierBytes,
  keyedIdentifier,
  keyedLiteral,
  literalTextBytes,
} from "#pantry/qti/limits.ts";
import { Node } from "#pantry/qti/node.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * Each value's `field-identifier`, by its `qti-value` element's place, its `value` the field's name
 * collapsed (`IdentifierDType`'s class, C18): one field of a record's value, "a set of independent
 * values each identified by its own identifier and having its own base-type" (information model
 * §8.17, CardinalityEnum, `record`), where its set is a record's ("Value cardinality"); on any
 * other value it names nothing (§7.46.1). No row copies it. A value that is no NCName names no
 * field (spec reading `ncname-names`), and no rule reads one: AL1's `value_domain` refuses the
 * write that holds it at its own insert, before any rule over a query is judged at COMMIT, so the
 * selection matches no pattern.
 */
const recordFields = attributeValues("field-identifier", ["qti-value"]);

/**
 * Each value's own `base-type`, by its `qti-value` element's place, where it spells a code, with
 * the code (C17, `attributeCodes`): the base type a record's field's text is read in (information
 * model §7.46.2, Value's base-type: "This characteristic is only used for specifying the base-type
 * of a value that forms part of a record"). Any other value's text is read in its declaration's,
 * and the attribute there types nothing and is refused by no law (§7.46: "The base-type is defined
 * by the 'base-type' attribute of the declaration except in the case of variables with record
 * cardinality"). A `base-type` written as no code has no row,
 * and its value domain refuses it alone (the orchestrator's ruling of 2026-11-06: one cause is
 * refused under one rule).
 */
const valueBaseTypes = attributeCodes("base-type", ["qti-value"], BaseTypeLexical);

/**
 * Each value set beside its declaration's cardinality, by the set's place: a `qti-default-value` or
 * `qti-correct-response` node, its count of values (its element children, its `qti-value`s alone:
 * `CorrectResponseDType`, `DefaultValueDType`), and its parent's {@link DeclarationCardinality},
 * where the declaration has one (spec reading `unspelled-declaration`). `Value_cardinality` holds a
 * single variable's set to one value.
 */
const SetCardinality = g.derived(
  "SetCardinality",
  g.query(QtiViews).rule((r) => {
    const {
      elementChildren,
      kind,
      package: pkg,
      parent: declaration,
      path,
      start,
    } = g.v(Node, "set");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(Node, { elementChildren, kind, package: pkg, parent: declaration, path, start })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start: declaration })
      .where(r.in(kind, valueSetKinds))
      .find({ cardinality, elementChildren, package: pkg, path, start });
  }),
);

/**
 * Each value's text beside its declaration's base type and cardinality, by the value's place,
 * where its declaration has both: a `qti-value` node's string value, its parent a value set and
 * its grandparent the declaration. `Typed_value` reads the text in the base type unless the
 * cardinality is `record`, whose value is a field read in its own base type
 * ({@link FieldValueText}). A declaration with no base type gives its values none to be read in,
 * and one with no cardinality none to tell a record's from another's.
 */
const TypedValueText = g.derived(
  "TypedValueText",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: set, path, start, stringValue: text } = g.v(Node, "value");
    const { kind, parent: declaration } = g.v(Node, "setNode");
    const { code: baseType } = g.v(DeclarationBaseType, "base");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(Node, { kind: "qti-value", package: pkg, parent: set, path, start, stringValue: text })
      .match(Node, { kind, package: pkg, parent: declaration, path, start: set })
      .match(DeclarationBaseType, { code: baseType, package: pkg, path, start: declaration })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start: declaration })
      .where(r.in(kind, valueSetKinds))
      .find({ baseType, cardinality, package: pkg, path, start, text });
  }),
);

/**
 * Each value's text beside its own base type and its declaration's cardinality, by the value's
 * place, where it has a base type of its own ({@link valueBaseTypes}) and its declaration a
 * cardinality. `Typed_value` reads a record's field's text in its own base type; any other value's
 * is read in its declaration's ({@link TypedValueText}).
 */
const FieldValueText = g.derived(
  "FieldValueText",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: set, path, start, stringValue: text } = g.v(Node, "value");
    const { code: baseType } = g.v(valueBaseTypes, "own");
    const { kind, parent: declaration } = g.v(Node, "setNode");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(Node, { package: pkg, parent: set, path, start, stringValue: text })
      .match(valueBaseTypes, { code: baseType, package: pkg, path, start })
      .match(Node, { kind, package: pkg, parent: declaration, path, start: set })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start: declaration })
      .where(r.in(kind, valueSetKinds))
      .find({ baseType, cardinality, package: pkg, path, start, text });
  }),
);

/**
 * The UTF-8 bytes of each value's `field-identifier`, by the value's place: the texts
 * {@link SetFieldName} keys, which "Key text bound" holds within `identifierBytes`, so a longer one
 * is refused by that law's name and never keyed as the guard's other arm, the empty text. Every
 * value's is held, a record's field or not: a name past the bound is refused wherever it is
 * written, a stated limit of the representation (spec reading `key-text-length`). It holds each
 * text's length, never the text, so no key holds a text of no byte bound.
 */
const FieldIdentifierBytes = g.derived(
  "FieldIdentifierBytes",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value } = g.v(recordFields, "field");

    return r
      .match(recordFields, { package: pkg, path, start, value })
      .find({ bytes: g.Text.octetLength(value), package: pkg, path, start });
  }),
);

/**
 * Each record field's name beside its set, its node's parent, by the field's place: its
 * {@link recordFields} value, where the set is a value set of a declaration whose
 * {@link DeclarationCardinality} is `record`. "Record field key" holds a set's names distinct. A
 * `field-identifier` on a value of any other set names no field (information model §7.46.1: "only
 * used for specifying the field identifier for a value that forms part of a record"), so no law
 * reads it. The name is keyed by {@link keyedIdentifier}: a key is a text of bounded bytes, which a
 * B-tree holds whole, the guard's other arm, the empty text, never standing in a committed state,
 * since "Key text bound" refuses a longer name over {@link FieldIdentifierBytes}.
 */
const SetFieldName = g.derived(
  "SetFieldName",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start, value: identifier } = g.v(recordFields, "field");
    const { parent: set } = g.v(Node, "node");
    const { kind, parent: declaration } = g.v(Node, "setNode");

    return r
      .match(recordFields, { package: pkg, path, start, value: identifier })
      .match(Node, { package: pkg, parent: set, path, start })
      .match(Node, { kind, package: pkg, parent: declaration, path, start: set })
      .match(DeclarationCardinality, { code: "record", package: pkg, path, start: declaration })
      .where(r.in(kind, valueSetKinds))
      .find({ identifier: keyedIdentifier(identifier), package: pkg, path, set, start });
  }),
);

/**
 * Each value of a record's set, by the value's place: a `qti-value` node whose parent is a value
 * set of a declaration whose {@link DeclarationCardinality} is `record`. "Value cardinality" holds
 * each to its field, a `field-identifier` and a `base-type` both, since a record is "a set of
 * independent values each identified by its own identifier and having its own base-type"
 * (information model §8.17, CardinalityEnum).
 */
const RecordSetValue = g.derived(
  "RecordSetValue",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: set, path, start } = g.v(Node, "value");
    const { kind, parent: declaration } = g.v(Node, "setNode");

    return r
      .match(Node, { kind: "qti-value", package: pkg, parent: set, path, start })
      .match(Node, { kind, package: pkg, parent: declaration, path, start: set })
      .match(DeclarationCardinality, { code: "record", package: pkg, path, start: declaration })
      .where(r.in(kind, valueSetKinds))
      .find({ package: pkg, path, start });
  }),
);

/**
 * Each mapping beside its declaration's cardinality, by its `qti-mapping` node's place, where the
 * declaration has one: `cardinality`, the declaration's {@link DeclarationCardinality}'s, the
 * declaration its node's parent. "MappableBaseType" holds it to no record. A mapping of a
 * declaration with no cardinality has no row, and no law reads a cardinality it does not have
 * (spec reading `unspelled-declaration`).
 */
const MappingCardinality = g.derived(
  "MappingCardinality",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: declaration, path, start } = g.v(Node, "mapping");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(Node, { kind: "qti-mapping", package: pkg, parent: declaration, path, start })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start: declaration })
      .find({ cardinality, package: pkg, path, start });
  }),
);

/**
 * Each area mapping beside its declaration's cardinality, by its `qti-area-mapping` node's place,
 * where the declaration has one, as {@link MappingCardinality} holds a mapping's: "AreaMapping base
 * type" holds it to no record.
 */
const AreaMappingCardinality = g.derived(
  "AreaMappingCardinality",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: declaration, path, start } = g.v(Node, "mapping");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(Node, { kind: "qti-area-mapping", package: pkg, parent: declaration, path, start })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start: declaration })
      .find({ cardinality, package: pkg, path, start });
  }),
);

/**
 * Each lookup table beside its outcome declaration's cardinality, by its `qti-match-table` or
 * `qti-interpolation-table` node's place, where the declaration has one, as
 * {@link MappingCardinality} holds a mapping's: "Lookup table cardinality" holds it to single.
 */
const LookupTableCardinality = g.derived(
  "LookupTableCardinality",
  g.query(QtiViews).rule((r) => {
    const { kind, package: pkg, parent: declaration, path, start } = g.v(Node, "table");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(Node, { kind, package: pkg, parent: declaration, path, start })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start: declaration })
      .where(r.in(kind, lookupTableKinds))
      .find({ cardinality, package: pkg, path, start });
  }),
);

/**
 * Each mapping beside its declaration's base type, by its `qti-mapping` node's place, where the
 * declaration has one: `baseType`, the declaration's {@link DeclarationBaseType}'s, the declaration
 * its node's parent. "MappableBaseType" holds it to a mappable type. A record has none, and its
 * mapping no row (lane NIL's audit, B12).
 */
const MappingBaseType = g.derived(
  "MappingBaseType",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: declaration, path, start } = g.v(Node, "mapping");
    const { code: baseType } = g.v(DeclarationBaseType, "base");

    return r
      .match(Node, { kind: "qti-mapping", package: pkg, parent: declaration, path, start })
      .match(DeclarationBaseType, { code: baseType, package: pkg, path, start: declaration })
      .find({ baseType, package: pkg, path, start });
  }),
);

/**
 * Each area mapping beside its declaration's base type, by its `qti-area-mapping` node's place,
 * where the declaration has one, as {@link MappingBaseType} holds a mapping's: "AreaMapping base
 * type" holds it to `point`.
 */
const AreaMappingBaseType = g.derived(
  "AreaMappingBaseType",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, parent: declaration, path, start } = g.v(Node, "mapping");
    const { code: baseType } = g.v(DeclarationBaseType, "base");

    return r
      .match(Node, { kind: "qti-area-mapping", package: pkg, parent: declaration, path, start })
      .match(DeclarationBaseType, { code: baseType, package: pkg, path, start: declaration })
      .find({ baseType, package: pkg, path, start });
  }),
);

/**
 * Each map key beside the base type it is read in, by its `qti-map-entry` node's place, where its
 * mapping's declaration has one: `key`, its text ({@link TableKeyText}'s) where it is within
 * `literalTextBytes`, cast as `MapKey` (`#pantry/qti/mapping.ts`) casts it, a longer key no row, so
 * it breaks "Key text bound" alone and never this view's law through the cast's empty arm; and
 * `baseType`, the declaration's
 * {@link DeclarationBaseType}'s, the mapping its node's parent and the declaration the mapping's.
 * "Typed attribute value" holds the key to the type's lexical forms. A record's mapping reads its
 * keys in no base type, and they have no row.
 */
const MapKeyType = g.derived(
  "MapKeyType",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start, text } = g.v(TableKeyText, "key");
    const { parent: mapping } = g.v(Node, "entry");
    const { parent: declaration } = g.v(Node, "mapping");
    const { code: baseType } = g.v(DeclarationBaseType, "base");

    return r
      .match(TableKeyText, { name: "map-key", package: pkg, path, start, text })
      .match(Node, { package: pkg, parent: mapping, path, start })
      .match(Node, {
        kind: "qti-mapping",
        package: pkg,
        parent: declaration,
        path,
        start: mapping,
      })
      .match(DeclarationBaseType, { code: baseType, package: pkg, path, start: declaration })
      .where(g.Num.within(g.Text.octetLength(text), 0, literalTextBytes))
      .find({ baseType, key: keyedLiteral(text), package: pkg, path, start });
  }),
);

/**
 * Each lookup value beside the base type it is read in, by the place of the element that carries
 * it, where its table's outcome declaration has one: `value`, its text ({@link TableKeyText}'s)
 * within `literalTextBytes`, cast as {@link MapKeyType} casts a key, a longer one no row; and
 * `baseType`, the declaration's {@link DeclarationBaseType}'s. A table entry's target's table is
 * its node's parent, and a table's default value's table its own node; the declaration is the
 * table's node's parent. "Typed attribute value" holds the value to the type's lexical forms.
 */
const LookupValueType = g.derived(
  "LookupValueType",
  g
    .query(QtiViews)
    .rule((r) => {
      const { package: pkg, path, start, text: value } = g.v(TableKeyText, "value");
      const { kind, parent: table } = g.v(Node, "entry");
      const { kind: tableKind, parent: declaration } = g.v(Node, "table");
      const { code: baseType } = g.v(DeclarationBaseType, "base");

      return r
        .match(TableKeyText, { name: "target-value", package: pkg, path, start, text: value })
        .match(Node, { kind, package: pkg, parent: table, path, start })
        .match(Node, { kind: tableKind, package: pkg, parent: declaration, path, start: table })
        .match(DeclarationBaseType, { code: baseType, package: pkg, path, start: declaration })
        .where(r.in(kind, lookupEntryKinds))
        .where(r.in(tableKind, lookupTableKinds))
        .where(g.Num.within(g.Text.octetLength(value), 0, literalTextBytes))
        .find({ baseType, package: pkg, path, start, value: keyedLiteral(value) });
    })
    .rule((r) => {
      const { package: pkg, path, start, text: value } = g.v(TableKeyText, "value");
      const { kind, parent: declaration } = g.v(Node, "table");
      const { code: baseType } = g.v(DeclarationBaseType, "base");

      return r
        .match(TableKeyText, { name: "default-value", package: pkg, path, start, text: value })
        .match(Node, { kind, package: pkg, parent: declaration, path, start })
        .match(DeclarationBaseType, { code: baseType, package: pkg, path, start: declaration })
        .where(r.in(kind, lookupTableKinds))
        .where(g.Num.within(g.Text.octetLength(value), 0, literalTextBytes))
        .find({ baseType, package: pkg, path, start, value: keyedLiteral(value) });
    }),
);

/**
 * Each table a declaration holds, by the declaration's place and the table's kind: a mapping, an
 * area mapping, a match table or an interpolation table, a child of the declaration's node. A
 * placed map response or map response point ("Mapped response") and a placed lookup ("Lookup type")
 * is held to one of these. The content model holds a declaration to at most one table of each slot
 * (N7).
 */
const DeclarationTable = g.derived(
  "DeclarationTable",
  g.query(QtiBase).rule((r) => {
    const { kind, package: pkg, parent: declaration, path } = g.v(Node, "table");

    return r
      .match(Node, { kind, package: pkg, parent: declaration, path })
      .where(r.in(kind, referencedTables))
      .find({ declaration, kind, package: pkg, path });
  }),
);

/**
 * The tables of one kind a declaration holds. Exported for the interpolation table a lookup of a
 * value a match table does not map reads (`#pantry/qti/queries.ts`).
 *
 * @param kind - The table's kind.
 * @returns The selection of {@link DeclarationTable}.
 */
export const declarationTables = (kind: (typeof referencedTables)[number]) =>
  g.select(DeclarationTable, (t) => t.eq(t.kind, kind));

/**
 * State that each declared placed reference of a reader's kind by `identifier` reads a table its
 * declaration holds, one its kind reads (`tableReaders` of `#pantry/grammar/expression.ts`): its
 * declaration, in its assembly's root, is one that holds such a table.
 *
 * @param kind - The reader's kind.
 * @returns The containment.
 */
const readsItsTable = (kind: (typeof tableReaders)[number]["kind"]) => {
  const tables = tableReaders.flatMap((reader) => (reader.kind === kind ? [reader.table] : []));

  return g.contained(
    g.on(placedTableReaders(kind), "package", "assembly", "declaration"),
    g.on(
      g.select(DeclarationTable, (t) => t.in(t.kind, tables)),
      "package",
      "path",
      "declaration",
    ),
  );
};

/**
 * Each declaration's cardinality beside its base type, by the declaration's place, where it has
 * both: `cardinality`, its {@link DeclarationCardinality}'s code. "Declaration base type" holds it
 * to no record, since a record has no base type.
 */
const BaseTypeCardinality = g.derived(
  "BaseTypeCardinality",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start } = g.v(DeclarationBaseType, "base");
    const { code: cardinality } = g.v(DeclarationCardinality, "declared");

    return r
      .match(DeclarationBaseType, { package: pkg, path, start })
      .match(DeclarationCardinality, { code: cardinality, package: pkg, path, start })
      .find({ cardinality, package: pkg, path, start });
  }),
);

/**
 * The declarations whose cardinality is other than a record's: each's
 * {@link DeclarationCardinality} that is not `record`, every one of which writes a base type.
 */
const nonRecordDeclarations = g.select(DeclarationCardinality, (c) => c.ne(c.code, "record"));

/**
 * The `base-type` of each declaration that writes one, whether or not it spells a code.
 */
const baseTypeAttributes = attributesOf("base-type", declarationKinds);

/**
 * Each outcome declaration that has both a normal minimum, written or the XSD's default, and a
 * mastery value, by its declaration's place: the two doubles, its {@link NormalMinimum}'s and its
 * {@link MasteryValue}'s, which `Mastery_range` orders (spec readings `schematron-intent` and
 * `normal-minimum-default`: each pair judged where both have a value).
 */
export const MasteryFloor = g.derived(
  "MasteryFloor",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start, value: normalMinimum } = g.v(NormalMinimum, "minimum");
    const { value: masteryValue } = g.v(MasteryValue, "mastery");

    return r
      .match(NormalMinimum, { package: pkg, path, start, value: normalMinimum })
      .match(MasteryValue, { package: pkg, path, start, value: masteryValue })
      .find({ masteryValue, normalMinimum, package: pkg, path, start });
  }),
);

/**
 * Each outcome declaration that has both a mastery value and a normal maximum, by its
 * declaration's place, as {@link MasteryFloor} holds the other pair: its {@link MasteryValue}'s and
 * its {@link NormalMaximum}'s doubles.
 */
export const MasteryCeiling = g.derived(
  "MasteryCeiling",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start, value: masteryValue } = g.v(MasteryValue, "mastery");
    const { value: normalMaximum } = g.v(NormalMaximum, "maximum");

    return r
      .match(MasteryValue, { package: pkg, path, start, value: masteryValue })
      .match(NormalMaximum, { package: pkg, path, start, value: normalMaximum })
      .find({ masteryValue, normalMaximum, package: pkg, path, start });
  }),
);

/**
 * A `MasteryFloor` row as a check reads it.
 */
type MasteryFloorRow = g.RowScalars<typeof MasteryFloor>;

/**
 * A `MasteryCeiling` row as a check reads it.
 */
type MasteryCeilingRow = g.RowScalars<typeof MasteryCeiling>;

/**
 * State `Mastery_range` over a mastery value and a normal minimum, written or the XSD's default
 * (readings `schematron-intent` and `normal-minimum-default`): the minimum is no greater than the
 * mastery value, each the double its attribute names, `NaN` ordered against nothing, so a pair with
 * `NaN` holds. In `float8`'s order `NaN` equals `NaN` and is above every other value, so its arms
 * stand beside the comparison.
 *
 * @param r - The row.
 * @returns The predicate.
 */
const floorCheck = (r: MasteryFloorRow) =>
  r.or([
    r.eq(r.normalMinimum, Number.NaN),
    r.eq(r.masteryValue, Number.NaN),
    r.le(r.normalMinimum, r.masteryValue),
  ]);

/**
 * State `Mastery_range` over a mastery value and a normal maximum, each read as {@link floorCheck}
 * reads the other pair.
 *
 * @param r - The row.
 * @returns The predicate.
 */
const ceilingCheck = (r: MasteryCeilingRow) =>
  r.or([
    r.eq(r.masteryValue, Number.NaN),
    r.eq(r.normalMaximum, Number.NaN),
    r.le(r.masteryValue, r.normalMaximum),
  ]);

/**
 * Each named declaration beside its document's root kind, by the declaration's place: what the
 * reserved names' laws read, an item's and a test's apart (spec readings `score-rules` and
 * `test-reserved-names`).
 */
const RootedDeclaration = g.derived(
  "RootedDeclaration",
  g.query(QtiViews).rule((r) => {
    const {
      declarationKind,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(NamedDeclaration, "name");
    const { rootKind } = g.v(Document, "document");

    return r
      .match(NamedDeclaration, { declarationKind, identifier, package: pkg, path, start })
      .match(Document, { package: pkg, path, rootKind })
      .find({ declarationKind, identifier, package: pkg, path, rootKind, start });
  }),
);

/**
 * The declaration and mapping overlays' rules over their node, each named by its oracle law:
 *
 * - **AreaMapping base type:** an area mapping's declaration is no record, where it has a
 *   cardinality, and its base type, where it has one, is `point`;
 * - **Declaration base type:** a record has no base type, and every declaration of another
 *   cardinality writes one; one that spells nothing is its value domain's alone (spec reading
 *   `unspelled-declaration`);
 * - **Declaration key** (spec reading `identifier-names-one-variable`): a document's declared names
 *   are distinct;
 * - **Declaration not reserved** (readings `completion-status-name` and `test-reserved-names`): no
 *   declaration names one of an item's three built-in session variables (information model table
 *   4.5.1; §2.2.2);
 * - **Lookup type** and **Mapped response:** a declared placed lookup, map response or map response
 *   point reads a table its declaration holds, one its kind reads (spec reading
 *   `test-prefixed-response-reads`);
 * - **Lookup table cardinality:** a match or interpolation table's outcome is single, where it has a
 *   cardinality;
 * - **Mastery range** (C2, G-parse): the mastery value lies in the normal range, each pair judged
 *   where both have a value: written, or a normal minimum's XSD default (reading
 *   `normal-minimum-default`);
 * - **MappableBaseType:** a mapping's declaration is no record, where it has a cardinality, and its
 *   base type, where it has one, is in `MappableBaseType`;
 * - **Typed attribute value:** a map key, a table entry's target and a table's default are lexical
 *   forms of their declaration's base type, where it has one: read as written for `string`, and for
 *   every other base type after XML Schema's `collapse`, the whitespace facet each typed simple
 *   type fixes (XML Schema 1.0 Part 2 §4.3.6), so `" 3 "` is the integer 3 (reading
 *   `typed-value-whitespace`). QTI bounds neither text: each is a `LiteralText` within
 *   `literalTextBytes`, as a base value's text is ("Key text bound", over `TableKeyText` of
 *   `#pantry/qti/mapping.ts`), which PostgreSQL's regex engine reads whole;
 * - **Typed value:** each value's text is a lexical form of its base type, its declaration's or, a
 *   record's field's, its own, each value its node's string value, its set its parent and its
 *   declaration its grandparent;
 * - **Record field key:** a set's fields are distinct by name;
 * - **Reserved type:** QTI_CONTEXT keeps its built-in shape: it is declared as a context and, where
 *   it has a cardinality, is a record (reading `identifier-names-one-variable`). SCORE, MAXSCORE
 *   and PASSED are typed by no normative rule: §4.5's "needs to be a float" and "needs to be a
 *   boolean" use no RFC 2119 keyword (§1.3), §2.2.2.3's "MUST" is NOT NORMATIVE, and no XSD or
 *   Schematron rule types them, so a declaration of any type is admitted (J1);
 * - **Value cardinality:** a single variable's set holds one value, and every value of a record's set
 *   is a field, with its `field-identifier` and its `base-type` both; a value of any other set may
 *   write either attribute, which types and names nothing there (information model §7.46.1,
 *   §7.46.2: each "is only used for" a value that forms part of a record).
 */
export const declarationOverlayLawsByName = {
  "AreaMapping base type": declared("AreaMapping base type", [
    g.check("AreaMapping_base_type", AreaMappingCardinality, (a) => a.ne(a.cardinality, "record")),
    g.check("AreaMapping_base_type", AreaMappingBaseType, (a) => a.eq(a.baseType, "point")),
  ]),
  "Declaration base type": declared("Declaration base type", [
    g.check("Declaration_base_type", BaseTypeCardinality, (c) => c.ne(c.cardinality, "record")),
    g.contained(
      g.on(nonRecordDeclarations, "package", "path", "start"),
      g.on(baseTypeAttributes, "package", "path", "start"),
    ),
  ]),
  "Declaration key": declared("Declaration key", [
    g.key(g.on(NamedDeclaration, "package", "path", "identifier")),
  ]),
  "Declaration not reserved": declared("Declaration not reserved", [
    g.check("Declaration_not_reserved", RootedDeclaration, (d) =>
      d.or([
        d.and([d.eq(d.rootKind, testKind), d.not(d.in(d.identifier, testSessionVariables))]),
        d.and([d.ne(d.rootKind, testKind), d.not(d.in(d.identifier, itemSessionVariables))]),
      ]),
    ),
  ]),
  "Key text bound": declared("Key text bound", [
    g.check("Key_text_bound", DeclaredIdentifierText, (t) =>
      t.le(g.Text.octetLength(t.text), identifierBytes),
    ),
    g.check("Key_text_bound", TableKeyText, (t) =>
      t.le(g.Text.octetLength(t.text), literalTextBytes),
    ),
    g.check("Key_text_bound", FieldIdentifierBytes, (f) => f.le(f.bytes, identifierBytes)),
  ]),
  "Lookup table cardinality": declared("Lookup table cardinality", [
    g.check("Lookup_table_cardinality", LookupTableCardinality, (t) =>
      t.eq(t.cardinality, "single"),
    ),
  ]),
  "Lookup type": declared("Lookup type", [readsItsTable("qti-lookup-outcome-value")]),
  MappableBaseType: declared("MappableBaseType", [
    g.check("MappableBaseType", MappingCardinality, (m) => m.ne(m.cardinality, "record")),
    g.contained(g.on(MappingBaseType, "baseType"), g.on(MappableBaseType, "baseType")),
  ]),
  "Mapped response": declared("Mapped response", [
    readsItsTable("qti-map-response"),
    readsItsTable("qti-map-response-point"),
  ]),
  "Mastery range": declared("Mastery range", [
    g.check("Mastery_range", MasteryFloor, floorCheck),
    g.check("Mastery_range", MasteryCeiling, ceilingCheck),
  ]),
  "Record field key": declared("Record field key", [
    g.key(g.on(SetFieldName, "package", "path", "set", "identifier")),
  ]),
  "Reserved type": declared("Reserved type", [
    g.check("Reserved_type", NamedDeclaration, (d) =>
      d.or([
        d.ne(d.identifier, contextVariable.identifier),
        d.eq(d.declarationKind, contextVariable.kind),
      ]),
    ),
    g.check("Reserved_type", DeclarationName, (d) =>
      d.or([
        d.ne(d.identifier, contextVariable.identifier),
        d.eq(d.cardinality, contextVariable.cardinality),
      ]),
    ),
  ]),
  "Typed attribute value": declared("Typed attribute value", [
    g.check("Typed_attribute_value", MapKeyType, (k) =>
      k.or([
        k.and([
          k.eq(k.baseType, "string"),
          g.Text.matches(k.key, BaseTypePattern.at("pattern", k.baseType)),
        ]),
        k.and([
          k.ne(k.baseType, "string"),
          g.Text.matches(g.Text.collapse(k.key), BaseTypePattern.at("pattern", k.baseType)),
        ]),
      ]),
    ),
    g.check("Typed_attribute_value", LookupValueType, (l) =>
      l.or([
        l.and([
          l.eq(l.baseType, "string"),
          g.Text.matches(l.value, BaseTypePattern.at("pattern", l.baseType)),
        ]),
        l.and([
          l.ne(l.baseType, "string"),
          g.Text.matches(g.Text.collapse(l.value), BaseTypePattern.at("pattern", l.baseType)),
        ]),
      ]),
    ),
  ]),
  "Typed value": declared("Typed value", [
    g.check("Typed_value", TypedValueText, (t) =>
      t.or([
        t.eq(t.cardinality, "record"),
        t.in(t.baseType, unjudgedBaseTypes),
        g.Text.matches(t.text, BaseTypePattern.at("pattern", t.baseType)),
      ]),
    ),
    g.check("Typed_value", FieldValueText, (f) =>
      f.or([
        f.ne(f.cardinality, "record"),
        f.in(f.baseType, unjudgedBaseTypes),
        g.Text.matches(f.text, BaseTypePattern.at("pattern", f.baseType)),
      ]),
    ),
  ]),
  "Value cardinality": declared("Value cardinality", [
    g.check("Value_cardinality", SetCardinality, (c) =>
      c.or([c.ne(c.cardinality, "single"), c.eq(c.elementChildren, 1n)]),
    ),
    g.contained(
      g.on(RecordSetValue, "package", "path", "start"),
      g.on(fieldIdentifiers, "package", "path", "start"),
    ),
    g.contained(
      g.on(RecordSetValue, "package", "path", "start"),
      g.on(fieldBaseTypes, "package", "path", "start"),
    ),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const declarationOverlayRelations = [
  RootedDeclaration,
  AreaMappingBaseType,
  AreaMappingCardinality,
  BaseTypeCardinality,
  DeclarationTable,
  FieldIdentifierBytes,
  FieldValueText,
  LookupTableCardinality,
  LookupValueType,
  MapKeyType,
  MappingBaseType,
  MappingCardinality,
  MasteryCeiling,
  MasteryFloor,
  RecordSetValue,
  SetCardinality,
  SetFieldName,
  TypedValueText,
] as const;

/**
 * The rules of this module, {@link declarationOverlayLawsByName} flattened.
 */
export const declarationOverlayLaws = Object.values(declarationOverlayLawsByName).flat();
