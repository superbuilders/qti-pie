/**
 * The declaration facts of items and tests (design.md §(a), "Declaration and processing facts"):
 * each variable declaration by its element's position, its type, an outcome's normal maximum and
 * whether it is scored outside, and each item's mode. The extractor writes them under item and
 * test documents alone (`processingRoots` of `#qti/qti/rosters.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { maxFloat8 } from "#qti/qti/limits.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "#qti/qti/limits.schema.ts"
import { Document, PackageUnit } from "#qti/qti/package.schema.ts"
import { BaseType, Cardinality, DeclarationKind, DocumentRoot, ExternalScored, natural } from "#qti/qti/rosters.schema.ts"

/**
 * Each variable declaration of a document, by its element's position: its `identifier`, its kind
 * and its cardinality (QTI 3.0.1 §4.5). `(package, path, identifier)` is a key too, QTI's
 * declaration key, which interactions and references name a declaration by. The ledger's item
 * variables, session variable names and snapshots' declared types read it.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const DeclarationName = g.relationUnder(
    PackageUnit,
    "DeclarationName",
    {
      cardinality: Cardinality.one,
      declarationKind: DeclarationKind.one,
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each declaration that is not a record's, with its base type: a record has none (QTI 3.0.1 Table
 * 4.5.3). It restates its declaration's name, kind and cardinality, which a containment holds equal
 * to its {@link DeclarationName}'s, so a reader of a typed declaration reads one row.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const TypedDeclarationName = g.relationUnder(
    PackageUnit,
    "TypedDeclarationName",
    {
      baseType: BaseType.one,
      cardinality: Cardinality.only(["single", "multiple", "ordered"]),
      declarationKind: DeclarationKind.one,
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each outcome declaration's `normal-maximum`, the double it names (QTI 3.0.1 Table 4.5.7), which
 * has no default: a declaration that writes none has no row. It is positive and finite (spec
 * reading `normal-maximum-positive`).
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const NormalMaximum = g.relationUnder(
    PackageUnit,
    "NormalMaximum",
    {
      declarationKind: DeclarationKind.only(["outcome"]),
      package: PackageName,
      path: EntryPath,
      start: natural,
      value: g.float8,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each outcome declaration whose `external-scored` is written, with who scores it: its value is set
 * outside the delivery's processing (QTI 3.0.1 Table 4.5.7), which delivery's `externallyScored`
 * reads.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const OutcomeExternalScored = g.relationUnder(
    PackageUnit,
    "OutcomeExternalScored",
    {
      declarationKind: DeclarationKind.only(["outcome"]),
      package: PackageName,
      path: EntryPath,
      scoredBy: ExternalScored.one,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each outcome declaration whose `view` is written and names no `candidate` (QTI 3.0.1 Table
 * 4.5.7): a candidate is shown no value of it. The ledger's candidate outcomes read it.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const OutcomeHiddenFromCandidate = g.relationUnder(
    PackageUnit,
    "OutcomeHiddenFromCandidate",
    {
      declarationKind: DeclarationKind.only(["outcome"]),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each item's mode: whether it is `adaptive` and `time-dependent` (QTI 3.0.1 §5.1, both required);
 * whether it holds template processing; whether it can score partial credit, a `qti-mapping` or
 * `qti-area-mapping` it declares or a `qti-map-response` or `qti-map-response-point` its response
 * processing applies (`hasPartialCredit`); and whether any of its audio or video elements writes
 * `autoplay` (`hasAutoplay`). Every item has one row, and only an item has one.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const ItemMode = g.relationUnder(
    PackageUnit,
    "ItemMode",
    {
      adaptive: g.bool,
      hasAutoplay: g.bool,
      hasPartialCredit: g.bool,
      hasTemplateProcessing: g.bool,
      package: PackageName,
      path: EntryPath,
      root: DocumentRoot.only(["item"]),
      timeDependent: g.bool,
    },
    (r) => [r.package, r.path],
  );

/**
 * The relations of this module, by name.
 */
export const declarationRelations = {
  DeclarationName,
  ItemMode,
  NormalMaximum,
  OutcomeExternalScored,
  OutcomeHiddenFromCandidate,
  TypedDeclarationName,
} as const;

/**
 * The item documents, the side every item's mode is held complete over.
 */
export const itemDocuments = g.select(Document, (d) => g.eq(d.root, DocumentRoot.value.item));

/**
 * The declarations that are not a record's, the side every typed declaration is held complete over.
 */
export const typedDeclarations = g.select(DeclarationName, (d) => g.ne(d.cardinality, Cardinality.value.record));

/**
 * Every law of this module.
 */
export const declarationLaws = declared("Declaration facts", [
  g.inclusion("DeclarationName_package_path_in_Document_package_path", g.hidden, g.on(DeclarationName, (x) => [x.package, x.path]), g.on(Document, (x) => [x.package, x.path])),
  g.key("DeclarationName_key", g.hidden, g.on(DeclarationName, (x) => [x.package, x.path, x.identifier])),
  g.inclusion(
    "TypedDeclarationName_in_DeclarationName", g.hidden, g.on(
      TypedDeclarationName, (x) => [x.package, x.path, x.start, x.identifier, x.declarationKind, x.cardinality]),
    g.on(
      DeclarationName, (x) => [x.package, x.path, x.start, x.identifier, x.declarationKind, x.cardinality]),
  ),
  g.inclusion(
    "typedDeclarations_package_path_start_in_TypedDeclarationName", g.hidden, g.on(typedDeclarations, (x) => [x.package, x.path, x.start]),
    g.on(TypedDeclarationName, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "NormalMaximum_in_DeclarationName", g.hidden, g.on(NormalMaximum, (x) => [x.package, x.path, x.start, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  g.tupleConstraint("Normal_maximum_positive", g.hidden, NormalMaximum, (m) =>
    g.and(g.gt(m.value, g.float8.of("0.0")), g.le(m.value, g.float8.of(maxFloat8))),
  ),
  g.inclusion(
    "OutcomeExternalScored_in_DeclarationName", g.hidden, g.on(OutcomeExternalScored, (x) => [x.package, x.path, x.start, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  g.inclusion(
    "OutcomeHiddenFromCandidat_in_DeclaratName", g.hidden, g.on(OutcomeHiddenFromCandidate, (x) => [x.package, x.path, x.start, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  g.inclusion("ItemMode_package_path_root_in_Document", g.hidden, g.on(ItemMode, (x) => [x.package, x.path, x.root]), g.on(Document, (x) => [x.package, x.path, x.root])),
  g.inclusion("itemDocuments_package_path_in_ItemMode_package_path", g.hidden, g.on(itemDocuments, (x) => [x.package, x.path]), g.on(ItemMode, (x) => [x.package, x.path])),
]);
