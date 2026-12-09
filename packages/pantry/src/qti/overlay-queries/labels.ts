/**
 * The labels that ask for their tool, as the database derives them (spec reading `label-tool`):
 * each `label` of a kind whose declared type takes it from a characteristic that states the
 * sentence (`toolLabelKinds`), beside its document's root kind, which says whether "Label tools"
 * binds it: QTI 3.0.1's §4.1.3 says of the item's `label` "If an item uses labels then values for
 * the associated toolName and toolVersion attributes must also be provided".
 */
import * as g from "@bjornpagen/grizzle";
import { grammar } from "#pantry/grammar/production.ts";
import { Attribute } from "#pantry/qti/attributes.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { toolNames, toolVersions } from "#pantry/qti/identity.ts";
import { itemKind } from "#pantry/vocab/terms/tests.ts";

/**
 * Each `label` that asks for its tool, by its element, with its document's root kind.
 */
const labelUses = g.query(QtiBase).rule((r) => {
  const { kind, package: pkg, path, start } = g.v(Attribute, "label");
  const { rootKind } = g.v(Document, "document");

  return r
    .match(Attribute, { kind, name: "label", package: pkg, path, start })
    .where(r.in(kind, grammar.toolLabelKinds))
    .match(Document, { package: pkg, path, rootKind })
    .find({ package: pkg, path, rootKind, start });
});

/**
 * {@link labelUses} as a relation of `Qti`, which "Label tools" judges.
 */
export const LabelUse = g.derived("LabelUse", labelUses);

/**
 * The labels "Label tools" binds: those in a document whose root is an item's.
 */
const itemLabels = g.select(LabelUse, (l) => l.eq(l.rootKind, itemKind));

/**
 * The derived relations of the labels, each carrying its own name.
 */
export const labelRelations = [LabelUse] as const;

/**
 * "Label tools" over the labels: an item that labels an element of its content names its tool
 * and the tool's version.
 */
export const labelLawsByName = {
  "Label tools": declared("Label tools", [
    g.contained(g.on(itemLabels, "package", "path"), g.on(toolNames, "package", "path")),
    g.contained(g.on(itemLabels, "package", "path"), g.on(toolVersions, "package", "path")),
  ]),
} as const;
