/**
 * The catalog laws over attributes' tokens and IDs (`#pantry/qti/catalog.ts`): a
 * `data-catalog-idref`'s tokens are its `Idref` pieces (C18), and a catalog's `id` its attribute's
 * `value` ({@link CatalogId}, a view of `#pantry/qti/names.ts`); a reference resolves in its
 * document, or under each instance of it in its assembly, which only `Document` and `Instance`
 * hold. A card's catalog and an entry's card are each its node's parent, which its attribute holds
 * (`Attribute.parent`), so those keys are the stored level's (`#pantry/qti/catalog.ts`).
 */
import * as g from "@bjornpagen/grizzle";
import { Idref } from "#pantry/qti/attributes.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { PlacedId } from "#pantry/qti/identity.ts";
import { CatalogId, QtiViews } from "#pantry/qti/names.ts";
import { Instance } from "#pantry/qti/tests.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * Every token of a `data-catalog-idref`, by its element's place and the token's SHA-256, since an
 * `xs:IDREF` has no bound and every reader resolves a token by its digest: its `Idref` piece's
 * `token`, the tokens "Idref target" reads. Every typed `data-catalog-idref` is an `xs:IDREF`, so a
 * lawful one holds one token, its value collapsed. One the schema does not check as an IDREF (an
 * open one a wildcard admits) has no piece, and neither has an empty or blank one, which names
 * nothing.
 */
const catalogReferences = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, token } = g.v(Idref, "reference");

  return r
    .match(Idref, { name: "data-catalog-idref", package: pkg, path, start, token })
    .find({ package: pkg, path, start, tokenDigest: g.Crypto.sha256(token) });
});

/**
 * Each token of a document in no assembly, by its document and the token's SHA-256: a
 * {@link catalogReferences} token of a document whose `assembled` is
 * false, which resolves among the document's own catalogs by its digest. A document is assembled
 * exactly where an `Instance` places it, both ways stated laws (`#pantry/qti/tests.ts`,
 * `#pantry/qti/queries.ts`): every instance's document has its
 * `AssembledDocument` (the family counted by `AssembledDocument.instances`, "Inclusion cycle") and
 * every `AssembledDocument`'s document is assembled ("E1 derived"); every assembled document has
 * its `AssembledDocument` ("Test overlay") and every `AssembledDocument` is a document some
 * instance places (`InstanceDocument`, "Inclusion cycle"). So these tokens and
 * {@link PlacedReference}'s are of disjoint documents, and every token of every document is in one
 * of the two.
 */
const UnassembledReference = g.derived(
  "UnassembledReference",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, tokenDigest } = g.v(catalogReferences, "reference");

    return r
      .match(catalogReferences, { package: pkg, path, tokenDigest })
      .match(Document, { assembled: false, package: pkg, path })
      .find({ package: pkg, path, tokenDigest });
  }),
);

/**
 * Each token of an instance's document under the instance's assembly (spec reading
 * `fragment-placement`), by the instance, the token's element's place and the token's SHA-256:
 * every {@link catalogReferences} token of the document each `Instance` places, which resolves among
 * its assembly's catalogs. A document is assembled exactly where an instance places it (the laws
 * {@link UnassembledReference} cites), so every token of an assembled document is here once for each
 * instance that places it, keyed by the instance and the token as each holds it, and no two
 * placements' tokens are one row. It resolves among {@link AssembledCatalog} by its assembly and
 * digest.
 */
const PlacedReference = g.derived(
  "PlacedReference",
  g.query(QtiBase).rule((r) => {
    const { assembly, document, package: pkg, start: instance } = g.v(Instance, "instance");
    const { start, tokenDigest } = g.v(catalogReferences, "reference");

    return r
      .match(Instance, { assembly, document, package: pkg, start: instance })
      .match(catalogReferences, { package: pkg, path: document, start, tokenDigest })
      .find({ assembly, instance, package: pkg, start, tokenDigest });
  }),
);

/**
 * Each catalog's binding in its assembly's ID table (spec reading `fragment-placement`), by the
 * assembly and the id's SHA-256: every `PlacedId` of the assembly whose owner is a
 * {@link CatalogId}'s element, so a catalog of a fragment two items include is bound in each item's
 * assembly, and a catalog placed twice in one assembly is one binding. Its `idDigest` is the
 * catalog's.
 */
export const AssembledCatalog = g.derived(
  "AssembledCatalog",
  g.query(QtiViews).rule((r) => {
    const { assembly, owner, package: pkg, path } = g.v(PlacedId, "placed");
    const { idDigest } = g.v(CatalogId, "catalog");

    return r
      .match(PlacedId, { assembly, owner, package: pkg, path })
      .match(CatalogId, { idDigest, package: pkg, path, start: owner })
      .find({ assembly, idDigest, package: pkg });
  }),
);

/**
 * The catalog laws over the views (`#pantry/qti/catalog.ts`): a document's catalogs carry distinct
 * IDs, its `id`s by their SHA-256 ("DocumentId key", which an ID held twice in a document already
 * breaks); and each reference's token is a catalog's `id` of its document where the document is in
 * no assembly ({@link UnassembledReference}), and a catalog's binding in each assembly that places
 * the document otherwise ({@link PlacedReference}, {@link AssembledCatalog}), as "Idref target"
 * resolves an IDREF.
 */
export const catalogOverlayLawsByName = {
  "Catalog reference": declared("Catalog reference", [
    g.contained(
      g.on(UnassembledReference, "package", "path", "tokenDigest"),
      g.on(CatalogId, "package", "path", "idDigest"),
    ),
    g.contained(
      g.on(PlacedReference, "package", "assembly", "tokenDigest"),
      g.on(AssembledCatalog, "package", "assembly", "idDigest"),
    ),
  ]),
  "DocumentId key": declared("DocumentId key", [
    g.key(g.on(CatalogId, "package", "path", "idDigest")),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const catalogOverlayRelations = [
  AssembledCatalog,
  PlacedReference,
  UnassembledReference,
] as const;

/**
 * The rules of this module, {@link catalogOverlayLawsByName} flattened.
 */
export const catalogOverlayLaws = Object.values(catalogOverlayLawsByName).flat();
