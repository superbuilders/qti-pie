/**
 * The traits of the items a test's members name (design.md §(a), `ItemRefTrait`): what each item
 * is, read off its own facts, and the two laws that hold a test's stated traits equal to them.
 * A test's publish states each member's traits at the test's own package, the item's package
 * sealed, so delivery's cross-document rules read the test's package alone; these laws hold that
 * statement sound ("Trait of its item") and complete ("Every trait stated"), whichever package
 * holds the item.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { DeclarationName, ItemMode, TypedDeclarationName } from "#pantry/qti/declarations.ts";
import { Interaction } from "#pantry/qti/interactions.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { Document } from "#pantry/qti/package.ts";
import { QtiStored } from "#pantry/qti/stored.ts";
import { ItemTraitKind } from "#pantry/qti/rosters.ts";
import { ItemRefTrait, TestMember } from "#pantry/qti/tests.ts";

/**
 * The item documents that declare `SCORE` an outcome of cardinality `single` and base type `float`
 * (reading `cat-score-declared`, CAT 1.0 IG §4.3.1: "The SCORE outcome variable must be declared
 * in the item"). An item that declares none is `unscored`.
 */
const scoredItems = g.query(QtiStored).rule((r) => {
  const { package: pkg, path, start } = g.v(DeclarationName, "score");

  return r
    .match(DeclarationName, {
      cardinality: "single",
      declarationKind: "outcome",
      identifier: "SCORE",
      package: pkg,
      path,
      start,
    })
    .match(TypedDeclarationName, { baseType: "float", package: pkg, path, start })
    .find({ package: pkg, path });
});

/**
 * Each trait of an item document, by the document and the trait: `adaptive`, `templateProcessing`,
 * `partialCredit` and `autoplay` from its `ItemMode`, `upload` where it holds an upload
 * interaction, `fileDeclaration` where it declares a variable of base type `file`, and `unscored`
 * where it declares no `SCORE` ({@link scoredItems}).
 */
const itemTraits = g
  .query(QtiStored)
  .rule((r) => {
    const { package: pkg, path } = g.v(ItemMode, "adaptiveItem");

    return r
      .match(ItemMode, { adaptive: true, package: pkg, path })
      .find({ package: pkg, path, trait: ItemTraitKind.handle("adaptive") });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(ItemMode, "templatedItem");

    return r
      .match(ItemMode, { hasTemplateProcessing: true, package: pkg, path })
      .find({ package: pkg, path, trait: ItemTraitKind.handle("templateProcessing") });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(ItemMode, "partialCreditItem");

    return r
      .match(ItemMode, { hasPartialCredit: true, package: pkg, path })
      .find({ package: pkg, path, trait: ItemTraitKind.handle("partialCredit") });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(ItemMode, "autoplayItem");

    return r
      .match(ItemMode, { hasAutoplay: true, package: pkg, path })
      .find({ package: pkg, path, trait: ItemTraitKind.handle("autoplay") });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(Interaction, "uploadItem");

    return r
      .match(Interaction, { kind: "qti-upload-interaction", package: pkg, path })
      .find({ package: pkg, path, trait: ItemTraitKind.handle("upload") });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(TypedDeclarationName, "fileItem");

    return r
      .match(TypedDeclarationName, { baseType: "file", package: pkg, path })
      .find({ package: pkg, path, trait: ItemTraitKind.handle("fileDeclaration") });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(Document, "unscoredItem");

    return r
      .match(Document, { package: pkg, path, root: "item" })
      .where(r.not(scoredItems, { package: pkg, path }))
      .find({ package: pkg, path, trait: ItemTraitKind.handle("unscored") });
  });

/**
 * {@link itemTraits} as a relation of `Qti`.
 */
export const ItemTrait = g.derived("ItemTrait", itemTraits);

/**
 * Each stated trait of a test member, beside the item the member names: the side "Trait of its
 * item" holds to {@link ItemTrait}.
 */
export const ItemRefTraitItem = g.derived(
  "ItemRefTraitItem",
  g.query(QtiStored).rule((r) => {
    const { package: pkg, path, start, trait } = g.v(ItemRefTrait, "stated");
    const { document, itemPackage } = g.v(TestMember, "statedItem");

    return r
      .match(ItemRefTrait, { package: pkg, path, start, trait })
      .match(TestMember, { document, itemPackage, package: pkg, path, start })
      .find({ document, itemPackage, package: pkg, path, start, trait });
  }),
);

/**
 * Each trait of the item a test member names, by the member: the side "Every trait stated" holds
 * to `ItemRefTrait`. It reads the item's package, sealed at its founding, at the key the member's
 * containment into `Document` names.
 */
export const ItemRefItemTrait = g.derived(
  "ItemRefItemTrait",
  g.query(QtiStored).rule((r) => {
    const { document, itemPackage, package: pkg, path, start } = g.v(TestMember, "member");
    const { trait } = g.v(itemTraits, "itemTrait");

    return r
      .match(TestMember, { document, itemPackage, package: pkg, path, start })
      .match(itemTraits, { package: itemPackage, path: document, trait })
      .find({ package: pkg, path, start, trait });
  }),
);

/**
 * The relations of the traits level.
 */
export const traitRelations = [ItemTrait, ItemRefTraitItem, ItemRefItemTrait] as const;

/**
 * The traits level's laws: a test's stated member traits are exactly its members' items' traits.
 */
export const traitLawsByName = {
  "Every trait stated": declared("Every trait stated", [
    g.contained(
      g.on(ItemRefItemTrait, "package", "path", "start", "trait"),
      g.on(ItemRefTrait, "package", "path", "start", "trait"),
    ),
  ]),
  "Trait of its item": declared("Trait of its item", [
    g.contained(
      g.on(ItemRefTraitItem, "itemPackage", "document", "trait"),
      g.on(ItemTrait, "package", "path", "trait"),
    ),
  ]),
} as const;

/**
 * Every law of the traits level, in one list.
 */
export const traitLaws = Object.values(traitLawsByName).flat();
