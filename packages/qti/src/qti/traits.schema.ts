import * as g from "@bjornpagen/grizzle/schema"
import { DeclarationName, ItemMode, TypedDeclarationName } from "#qti/qti/declarations.schema.ts"
import { Interaction } from "#qti/qti/interactions.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import { QtiStored } from "#qti/qti/stored.schema.ts"
import { ItemTraitKind } from "#qti/qti/rosters.schema.ts"
import { ItemRefTrait, TestMember } from "#qti/qti/tests.schema.ts"

/**
 * The item documents that declare `SCORE` an outcome of cardinality `single` and base type `float`
 * (reading `cat-score-declared`, CAT 1.0 IG §4.3.1: "The SCORE outcome variable must be declared
 * in the item"). An item that declares none is `unscored`.
 */
export const scoredItems = g.query("scoredItems", QtiStored).rule((r) => {
  const { package: pkg, path, start } = r.vars({ score: DeclarationName }).score;

  return r
    .atom(DeclarationName, {
      cardinality: "single",
      declarationKind: "outcome",
      identifier: "SCORE",
      package: pkg,
      path,
      start,
    })
    .atom(TypedDeclarationName, { baseType: "float", package: pkg, path, start })
    .project({ package: pkg, path });
});

/**
 * Each trait of an item document, by the document and the trait: `adaptive`, `templateProcessing`,
 * `partialCredit` and `autoplay` from its `ItemMode`, `upload` where it holds an upload
 * interaction, `fileDeclaration` where it declares a variable of base type `file`, and `unscored`
 * where it declares no `SCORE` ({@link scoredItems}).
 */
export const itemTraits = g
  .query("itemTraits", QtiStored)
  .rule((r) => {
    const { package: pkg, path } = r.vars({ adaptiveItem: ItemMode }).adaptiveItem;

    return r
      .atom(ItemMode, { adaptive: true, package: pkg, path })
      .project({ package: pkg, path, trait: ItemTraitKind.handle("adaptive") });
  })
  .rule((r) => {
    const { package: pkg, path } = r.vars({ templatedItem: ItemMode }).templatedItem;

    return r
      .atom(ItemMode, { hasTemplateProcessing: true, package: pkg, path })
      .project({ package: pkg, path, trait: ItemTraitKind.handle("templateProcessing") });
  })
  .rule((r) => {
    const { package: pkg, path } = r.vars({ partialCreditItem: ItemMode }).partialCreditItem;

    return r
      .atom(ItemMode, { hasPartialCredit: true, package: pkg, path })
      .project({ package: pkg, path, trait: ItemTraitKind.handle("partialCredit") });
  })
  .rule((r) => {
    const { package: pkg, path } = r.vars({ autoplayItem: ItemMode }).autoplayItem;

    return r
      .atom(ItemMode, { hasAutoplay: true, package: pkg, path })
      .project({ package: pkg, path, trait: ItemTraitKind.handle("autoplay") });
  })
  .rule((r) => {
    const { package: pkg, path } = r.vars({ uploadItem: Interaction }).uploadItem;

    return r
      .atom(Interaction, { kind: "qti-upload-interaction", package: pkg, path })
      .project({ package: pkg, path, trait: ItemTraitKind.handle("upload") });
  })
  .rule((r) => {
    const { package: pkg, path } = r.vars({ fileItem: TypedDeclarationName }).fileItem;

    return r
      .atom(TypedDeclarationName, { baseType: "file", package: pkg, path })
      .project({ package: pkg, path, trait: ItemTraitKind.handle("fileDeclaration") });
  })
  .rule((r) => {
    const { package: pkg, path } = r.vars({ unscoredItem: Document }).unscoredItem;

    return r
      .atom(Document, { package: pkg, path, root: "item" })
      .select(r.antijoin(scoredItems.bind({}), { package: pkg, path }))
      .project({ package: pkg, path, trait: ItemTraitKind.handle("unscored") });
  });

/**
 * {@link itemTraits} as a relation of `Qti`.
 */
export const ItemTrait = g.derivedRelation("ItemTrait", (r) => { const source = itemTraits.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { package: row.package, path: row.path, trait: row.trait }).project({ package: row.package, path: row.path, trait: row.trait }) });

/**
 * Each stated trait of a test member, beside the item the member names: the side "Trait of its
 * item" holds to {@link ItemTrait}.
 */
export const ItemRefTraitItem = g.derivedRelation(
  "ItemRefTraitItem",
  (r) => {
    const { package: pkg, path, start, trait } = r.vars({ stated: ItemRefTrait }).stated;
    const { document, itemPackage } = r.vars({ statedItem: TestMember }).statedItem;

    return r
      .atom(ItemRefTrait, { package: pkg, path, start, trait })
      .atom(TestMember, { document, itemPackage, package: pkg, path, start })
      .project({ document, itemPackage, package: pkg, path, start, trait });
  },
);

/**
 * Each trait of the item a test member names, by the member: the side "Every trait stated" holds
 * to `ItemRefTrait`. It reads the item's package, sealed at its founding, at the key the member's
 * containment into `Document` names.
 */
export const ItemRefItemTrait = g.derivedRelation(
  "ItemRefItemTrait",
  (r) => {
    const { document, itemPackage, package: pkg, path, start } = r.vars({ member: TestMember }).member;
    const { trait } = r.vars({ itemTrait: itemTraits.bind({}) }).itemTrait;

    return r
      .atom(TestMember, { document, itemPackage, package: pkg, path, start })
      .atom(itemTraits.bind({}), { package: itemPackage, path: document, trait })
      .project({ package: pkg, path, start, trait });
  },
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
    g.inclusion(
      "ItemRefItemTrait_package_path_start_trait_in_ItemRefTrait_package_path_start_trait", g.hidden, g.on(ItemRefItemTrait, (x) => [x.package, x.path, x.start, x.trait]),
      g.on(ItemRefTrait, (x) => [x.package, x.path, x.start, x.trait]),
    ),
  ]),
  "Trait of its item": declared("Trait of its item", [
    g.inclusion(
      "ItemRefTraitItem_itemPackage_document_trait_in_ItemTrait_package_path_trait", g.hidden, g.on(ItemRefTraitItem, (x) => [x.itemPackage, x.document, x.trait]),
      g.on(ItemTrait, (x) => [x.package, x.path, x.trait]),
    ),
  ]),
} as const;

/**
 * Every law of the traits level, in one list.
 */
export const traitLaws = Object.values(traitLawsByName).flat();
