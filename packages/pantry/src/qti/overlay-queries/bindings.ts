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
import {
  InteractionAttribute,
  ItemMode,
  itemBindings,
  responseIdentifiers,
} from "#pantry/qti/interactions.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { keyedIdentifier } from "#pantry/qti/limits.ts";
import { bindingAttributes } from "#pantry/vocab/terms/interactions.ts";
import { itemKind } from "#pantry/vocab/terms/tests.ts";

/**
 * Each binding of an item's interaction to a response variable, keyed by the interaction's place
 * and the attribute that binds it: `identifier`, the attribute's value collapsed, and `adaptive`,
 * whether its item is adaptive ({@link ItemMode}). Its interaction's kind is its node's, which the
 * laws read through `Node`; the variable it binds is the item's response declaration of its name,
 * which "Binding declared" reads (`#pantry/qti/overlay-queries/reference.ts`).
 */
export const boundVariables = g.query(QtiBase).rule((r) => {
  const { kind, name, package: pkg, path, start, value } = g.v(InteractionAttribute, "binding");
  const { adaptive } = g.v(ItemMode, "item");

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
    .match(ItemMode, { adaptive, package: pkg, path })
    .find({
      adaptive,
      attribute: name,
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
export const bindingRelations = [BoundVariable] as const;

/**
 * The laws over an item's bound variables, by the law each states:
 *
 * - **Binding unique:** an item binds each variable once;
 * - **E1 derived:** each binding of an item that names a variable is a bound variable, so an item
 *   with no mode binds none unrefused, and each bound variable's interaction has its read
 *   `response-identifier`.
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
  ]),
} as const;
