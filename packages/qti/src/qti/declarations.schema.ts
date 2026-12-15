/**
 * The declaration facts of items and tests (design.md §(a), "Declaration and processing facts"):
 * each variable declaration by its element's position, its type, an outcome's normal maximum and
 * whether it is scored outside, and each item's mode. The extractor writes them under item and
 * test documents alone (`processingRoots` of `#qti/qti/rosters.ts`).
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { maxFloat8 } from "#qti/qti/limits.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "#qti/qti/limits.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import { BaseType, Cardinality, DeclarationKind, DocumentRoot, ExternalScored, natural } from "#qti/qti/rosters.schema.ts"

/**
 * Each variable declaration of a document, by its element's position: its `identifier`, its kind
 * and its cardinality (QTI 3.0.1 §4.5). `(package, path, identifier)` is a key too, QTI's
 * declaration key, which interactions and references name a declaration by. The ledger's item
 * variables, session variable names and snapshots' declared types read it.
 */
export const DeclarationName = gSchema.relation(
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
 */
export const TypedDeclarationName = gSchema.relation(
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
 */
export const NormalMaximum = gSchema.relation(
    "NormalMaximum",
    {
      declarationKind: DeclarationKind.only(["outcome"]),
      package: PackageName,
      path: EntryPath,
      start: natural,
      value: gSchema.float8,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each outcome declaration whose `external-scored` is written, with who scores it: its value is set
 * outside the delivery's processing (QTI 3.0.1 Table 4.5.7), which delivery's `externallyScored`
 * reads.
 */
export const OutcomeExternalScored = gSchema.relation(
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
 */
export const OutcomeHiddenFromCandidate = gSchema.relation(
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
 */
export const ItemMode = gSchema.relation(
    "ItemMode",
    {
      adaptive: gSchema.bool,
      hasAutoplay: gSchema.bool,
      hasPartialCredit: gSchema.bool,
      hasTemplateProcessing: gSchema.bool,
      package: PackageName,
      path: EntryPath,
      root: DocumentRoot.only(["item"]),
      timeDependent: gSchema.bool,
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
export const itemDocuments = gSchema.select(Document, (d) => gSchema.eq(d.root, DocumentRoot.value.item));

/**
 * The declarations that are not a record's, the side every typed declaration is held complete over.
 */
export const typedDeclarations = gSchema.select(DeclarationName, (d) => gSchema.ne(d.cardinality, Cardinality.value.record));

/**
 * Every law of this module.
 */
export const declarationLaws = declared("Declaration facts", [
  gSchema.inclusion("DeclarationName_package_path_in_Document_package_path", gSchema.hidden, gSchema.on(DeclarationName, (x) => [x.package, x.path]), gSchema.on(Document, (x) => [x.package, x.path])),
  gSchema.key("DeclarationName_key", gSchema.hidden, gSchema.on(DeclarationName, (x) => [x.package, x.path, x.identifier])),
  gSchema.inclusion(
    "TypedDeclarationName_in_DeclarationName", gSchema.hidden, gSchema.on(
      TypedDeclarationName, (x) => [x.package, x.path, x.start, x.identifier, x.declarationKind, x.cardinality]),
    gSchema.on(
      DeclarationName, (x) => [x.package, x.path, x.start, x.identifier, x.declarationKind, x.cardinality]),
  ),
  gSchema.inclusion(
    "typedDeclarations_package_path_start_in_TypedDeclarationName", gSchema.hidden, gSchema.on(typedDeclarations, (x) => [x.package, x.path, x.start]),
    gSchema.on(TypedDeclarationName, (x) => [x.package, x.path, x.start]),
  ),
  gSchema.inclusion(
    "NormalMaximum_in_DeclarationName", gSchema.hidden, gSchema.on(NormalMaximum, (x) => [x.package, x.path, x.start, x.declarationKind]),
    gSchema.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  gSchema.tupleConstraint("Normal_maximum_positive", gSchema.hidden, NormalMaximum, (m) =>
    gSchema.and(gSchema.gt(m.value, gSchema.float8.of("0.0")), gSchema.le(m.value, gSchema.float8.of(maxFloat8))),
  ),
  gSchema.inclusion(
    "OutcomeExternalScored_in_DeclarationName", gSchema.hidden, gSchema.on(OutcomeExternalScored, (x) => [x.package, x.path, x.start, x.declarationKind]),
    gSchema.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  gSchema.inclusion(
    "OutcomeHiddenFromCandidat_in_DeclaratName", gSchema.hidden, gSchema.on(OutcomeHiddenFromCandidate, (x) => [x.package, x.path, x.start, x.declarationKind]),
    gSchema.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  gSchema.inclusion("ItemMode_package_path_root_in_Document", gSchema.hidden, gSchema.on(ItemMode, (x) => [x.package, x.path, x.root]), gSchema.on(Document, (x) => [x.package, x.path, x.root])),
  gSchema.inclusion("itemDocuments_package_path_in_ItemMode_package_path", gSchema.hidden, gSchema.on(itemDocuments, (x) => [x.package, x.path]), gSchema.on(ItemMode, (x) => [x.package, x.path])),
]);
