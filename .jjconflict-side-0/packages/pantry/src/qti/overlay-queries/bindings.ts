/**
 * An item's bound variables as the database derives them (spec reading `ncname-names`): each
 * binding of an item's interaction, its `response-identifier` or its `string-identifier`'s second
 * variable, whose value names a variable, an NCName ({@link namePattern}), beside its item's mode.
 * Any other value binds nothing, and its value domain refuses it alone.
 *
 * {@link boundVariables} is the query any rule over `QtiBase` or `QtiViews` reads; {@link
 * BoundVariable} is the same rows as a relation of `Qti`, which the laws judge.
 */
import * as g from "@bjornpagen/grizzle";
import { interactionKinds } from "#pantry/grammar/install.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { namePattern } from "#pantry/qti/declarations.ts";
import { booleanTrue } from "#pantry/grammar/domains.ts";
import { Document } from "#pantry/qti/chardata.ts";
import {
  InteractionAttribute,
  itemBindings,
  PlacedBinding,
  responseIdentifiers,
} from "#pantry/qti/interactions.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { identifierBytes, keyedIdentifier } from "#pantry/qti/limits.ts";
import { adaptiveName, bindingAttributes } from "#pantry/vocab/terms/interactions.ts";
import { itemKind } from "#pantry/vocab/terms/tests.ts";

/**
 * Each item's `adaptive` read true, by its document: its value one of `xs:boolean`'s true forms
 * (`booleanTrue`). A written form that is no boolean is no true form, and its attribute's value
 * domain refuses it.
 */
const adaptiveItems = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, value } = g.v(InteractionAttribute, "adaptive");

  return r
    .match(InteractionAttribute, { kind: itemKind, name: adaptiveName, package: pkg, path, value })
    .where(r.in(value, booleanTrue))
    .find({ package: pkg, path });
});

/**
 * Each item document's mode, by the document: whether it is adaptive, its root's `adaptive` read
 * true, else its XSD default, false (`imsqti_asiv3p0p1_v1p0.xsd`, `qti-assessment-item`:
 * `<xs:attribute name="adaptive" use="optional" default="false" type="xs:boolean" />`).
 */
export const itemModes = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path } = g.v(Document, "item");

    return r
      .match(Document, { package: pkg, path, rootKind: itemKind })
      .match(adaptiveItems, { package: pkg, path })
      .find({ adaptive: g.Type.literal(g.bool, true), package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(Document, "item");

    return r
      .match(Document, { package: pkg, path, rootKind: itemKind })
      .where(r.not(adaptiveItems, { package: pkg, path }))
      .find({ adaptive: g.Type.literal(g.bool, false), package: pkg, path });
  });

/**
 * {@link itemModes} as a relation of `Qti`, which a placed binding's `adaptive` is held to.
 */
export const ItemMode = g.derived("ItemMode", itemModes);

/**
 * Each binding of an item's interaction to a response variable, keyed by the interaction's place
 * and the attribute that binds it: `identifier`, the attribute's value collapsed, and `adaptive`,
 * whether its item is adaptive ({@link ItemMode}). Its interaction's kind is its node's, which the
 * laws read through `Node`; the variable it binds is the item's response declaration of its name,
 * which "Binding declared" reads (`#pantry/qti/overlay-queries/reference.ts`).
 */
export const boundVariables = g.query(QtiBase).rule((r) => {
  const { kind, name, package: pkg, path, start, value } = g.v(InteractionAttribute, "binding");
  const { adaptive } = g.v(itemModes, "item");

  return r
    .match(InteractionAttribute, {
      kind,
      name,
      package: pkg,
      path,
      rootKind: itemKind,
      start,
      value,
    })
    .where(r.in(name, bindingAttributes))
    .where(r.in(kind, interactionKinds))
    .where(g.Text.matches(value, namePattern))
    .match(itemModes, { adaptive, package: pkg, path })
    .find({
      adaptive,
      attribute: name,
      bytes: g.Text.octetLength(value),
      identifier: keyedIdentifier(value),
      package: pkg,
      path,
      start,
    });
});

/**
 * {@link boundVariables} as a relation of `Qti`, which "Binding unique", "Binding declared" and
 * "Adaptive feedback" judge.
 */
export const BoundVariable = g.derived("BoundVariable", boundVariables);

/**
 * The derived relations of the bindings, each carrying its own name.
 */
export const bindingRelations = [BoundVariable, ItemMode] as const;

/**
 * The laws over an item's bound variables, by the law each states:
 *
 * - **Binding unique:** an item binds each variable once;
 * - **E1 derived:** each binding of an item that names a variable is a bound variable, so an item
 *   with no mode binds none unrefused, each bound variable's interaction has its read
 *   `response-identifier`, and each placed binding's `adaptive` is its assembly's item's mode.
 */
export const bindingLawsByName = {
  "Binding unique": declared("Binding unique", [
    g.key(g.on(BoundVariable, "package", "path", "identifier")),
  ]),
  "E1 derived": declared("E1 derived", [
    g.contained(
      g.on(itemBindings, "package", "path", "start", "name", "value"),
      g.on(BoundVariable, "package", "path", "start", "attribute", "identifier"),
    ),
    g.contained(
      g.on(BoundVariable, "package", "path", "start"),
      g.on(responseIdentifiers, "package", "path", "start"),
    ),
    g.contained(
      g.on(PlacedBinding, "package", "assembly", "adaptive"),
      g.on(ItemMode, "package", "path", "adaptive"),
    ),
  ]),
  "Key text bound": declared("Key text bound", [
    g.check("Key_text_bound", BoundVariable, (b) => b.le(b.bytes, identifierBytes)),
  ]),
} as const;
