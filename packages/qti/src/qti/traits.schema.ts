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
import * as gSchema from "@bjornpagen/grizzle/schema";
import { DeclarationName, ItemMode, TypedDeclarationName } from "#qti/qti/declarations.schema.ts"
import { Interaction } from "#qti/qti/interactions.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import type { QtiStoredLevel } from "#qti/qti/stored.schema.ts"
import { ItemTraitKind } from "#qti/qti/rosters.schema.ts"
import { ItemRefTrait, TestMember } from "#qti/qti/tests.schema.ts"

/**
 * Each stated trait of a test member, beside the item the member names: the side "Trait of its
 * item" holds to {@link ItemTrait}.
 */
export const ItemRefTraitItem = gSchema.derivedRelation(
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
 * The traits level's own relations and laws over a stored level: {@link ItemRefTraitItem}, and the
 * derived relations and laws that read the stored level's item traits, each a stored fact of the level:
 * `ScoredItem`, the item documents that declare `SCORE` an outcome of cardinality `single` and base
 * type `float`; `ItemTrait`, each trait of an item document, one rule per trait; and `ItemRefItemTrait`,
 * each trait of the item a test member names.
 *
 * @param stored - The stored level the traits are read over.
 * @returns The traits level's relations, in its order, and its laws.
 */
export const traitsOf = <const Root extends string>(stored: QtiStoredLevel<Root>) => {
  /**
   * The item documents that declare `SCORE` an outcome of cardinality `single` and base type `float`
   * (reading `cat-score-declared`, CAT 1.0 IG §4.3.1: "The SCORE outcome variable must be declared
   * in the item"). An item that declares none is `unscored`.
   */
  const ScoredItem = gSchema.derivedRelationKeyed("ScoredItem", (r) => {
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
  }, (r) => [r.package, r.path]);

  /**
   * Each trait of an item document, by the document and the trait, one rule per trait: `adaptive`, `templateProcessing`,
   * `partialCredit` and `autoplay` from its `ItemMode`, `upload` where it holds an upload
   * interaction, `fileDeclaration` where it declares a variable of base type `file`, and `unscored`
   * where it declares no `SCORE` ({@link ScoredItem}).
   */
  const ItemTrait = gSchema
    .derivedRelationKeyed(
      "ItemTrait",
      (r) => {
        const { package: pkg, path } = r.vars({ adaptiveItem: ItemMode }).adaptiveItem;

        return r
          .atom(ItemMode, { adaptive: true, package: pkg, path })
          .project({ package: pkg, path, trait: ItemTraitKind.value.adaptive });
      },
      (r) => [r.package, r.path, r.trait],
    )
    .rule((r) => {
      const { package: pkg, path } = r.vars({ templatedItem: ItemMode }).templatedItem;

      return r
        .atom(ItemMode, { hasTemplateProcessing: true, package: pkg, path })
        .project({ package: pkg, path, trait: ItemTraitKind.value.templateProcessing });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ partialCreditItem: ItemMode }).partialCreditItem;

      return r
        .atom(ItemMode, { hasPartialCredit: true, package: pkg, path })
        .project({ package: pkg, path, trait: ItemTraitKind.value.partialCredit });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ autoplayItem: ItemMode }).autoplayItem;

      return r
        .atom(ItemMode, { hasAutoplay: true, package: pkg, path })
        .project({ package: pkg, path, trait: ItemTraitKind.value.autoplay });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ uploadItem: Interaction }).uploadItem;

      return r
        .atom(Interaction, { kind: "qti-upload-interaction", package: pkg, path })
        .project({ package: pkg, path, trait: ItemTraitKind.value.upload });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ fileItem: TypedDeclarationName }).fileItem;

      return r
        .atom(TypedDeclarationName, { baseType: "file", package: pkg, path })
        .project({ package: pkg, path, trait: ItemTraitKind.value.fileDeclaration });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ unscoredItem: Document }).unscoredItem;

      return r
        .atom(Document, { package: pkg, path, root: "item" })
        .select(r.antijoin(ScoredItem, { package: pkg, path }))
        .project({ package: pkg, path, trait: ItemTraitKind.value.unscored });
    });

  /**
   * Each trait of the item a test member names, by the member: the side "Every trait stated" holds
   * to `ItemRefTrait`. It reads the item's package, sealed at its founding, at the key the member's
   * containment into `Document` names.
   */
  const ItemRefItemTrait = gSchema.derivedRelation(
    "ItemRefItemTrait",
    (r) => {
      const { document, itemPackage, package: pkg, path, start } = r.vars({ member: TestMember }).member;
      const { trait } = r.vars({ itemTrait: ItemTrait }).itemTrait;

      return r
        .atom(TestMember, { document, itemPackage, package: pkg, path, start })
        .atom(ItemTrait, { package: itemPackage, path: document, trait })
        .project({ package: pkg, path, start, trait });
    },
  );

  /**
   * The traits level's laws by the law each states: a test's stated member traits are exactly its
   * members' items' traits.
   */
  const lawsByName = {
    "Every trait stated": declared("Every trait stated", [
      gSchema.inclusion(
        "ItemRefItemTrait_package_path_start_trait_in_ItemRefTrait", gSchema.hidden, gSchema.on(ItemRefItemTrait, (x) => [x.package, x.path, x.start, x.trait]),
        gSchema.on(ItemRefTrait, (x) => [x.package, x.path, x.start, x.trait]),
      ),
    ]),
    "Trait of its item": declared("Trait of its item", [
      gSchema.inclusion(
        "ItemRefTraitItem_itemPackage_document_trait_in_ItemTrait", gSchema.hidden, gSchema.on(ItemRefTraitItem, (x) => [x.itemPackage, x.document, x.trait]),
        gSchema.on(ItemTrait, (x) => [x.package, x.path, x.trait]),
      ),
    ]),
  } as const;

  return {
    laws: Object.values(lawsByName).flat(),
    relations: [ScoredItem, ItemTrait, ItemRefTraitItem, ItemRefItemTrait] as const,
  };
};

