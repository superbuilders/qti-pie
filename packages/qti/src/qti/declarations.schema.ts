import * as g from "@bjornpagen/grizzle/schema"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "#qti/qti/limits.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import { BaseType, Cardinality, DeclarationKind, ExternalScored, natural } from "#qti/qti/rosters.schema.ts"
import type { DocumentRoot } from "#qti/qti/rosters.ts"

/**
 * Each variable declaration of a document, by its element's position: its `identifier`, its kind
 * and its cardinality (QTI 3.0.1 §4.5). `(package, path, identifier)` is a key too, QTI's
 * declaration key, which interactions and references name a declaration by. The ledger's item
 * variables, session variable names and snapshots' declared types read it.
 */
export const DeclarationName = g.relation(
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
export const TypedDeclarationName = g.relation(
    "TypedDeclarationName",
    {
      baseType: BaseType.one,
      cardinality: __v1_g_closedId__awaits_port(/* v1: g.closedId(Cardinality, { except: ["record"] }) */),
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
export const NormalMaximum = g.relation(
    "NormalMaximum",
    {
      declarationKind: __v1_g_closedId__awaits_port(/* v1: g.closedId(DeclarationKind, { only: ["outcome"] }) */),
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
 */
export const OutcomeExternalScored = g.relation(
    "OutcomeExternalScored",
    {
      declarationKind: __v1_g_closedId__awaits_port(/* v1: g.closedId(DeclarationKind, { only: ["outcome"] }) */),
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
export const OutcomeHiddenFromCandidate = g.relation(
    "OutcomeHiddenFromCandidate",
    {
      declarationKind: __v1_g_closedId__awaits_port(/* v1: g.closedId(DeclarationKind, { only: ["outcome"] }) */),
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
export const ItemMode = g.relation(
    "ItemMode",
    {
      adaptive: g.bool,
      hasAutoplay: g.bool,
      hasPartialCredit: g.bool,
      hasTemplateProcessing: g.bool,
      package: PackageName,
      path: EntryPath,
      root: __v1_g_closedId__awaits_port(/* v1: g.closedId(DocumentRoot, { only: ["item"] }) */),
      timeDependent: g.bool,
    },
    (r) => [r.package, r.path],
  );

/**
 * The relations of this module.
 */
export const declarationRelations = [
  DeclarationName,
  TypedDeclarationName,
  NormalMaximum,
  OutcomeExternalScored,
  OutcomeHiddenFromCandidate,
  ItemMode,
] as const;

/**
 * The item documents, the side every item's mode is held complete over.
 */
export const itemDocuments = g.select(Document, (d) => g.eq(d.root, "item"));

/**
 * The declarations that are not a record's, the side every typed declaration is held complete over.
 */
export const typedDeclarations = g.select(DeclarationName, (d) => g.ne(d.cardinality, "record"));

/**
 * Every law of this module.
 */
export const declarationLaws = declared("Declaration facts", [
  g.inclusion("DeclarationName_package_path_in_Document_package_path", g.hidden, g.on(DeclarationName, (x) => [x.package, x.path]), g.on(Document, (x) => [x.package, x.path])),
  g.key("DeclarationName_package_path_identifier_key", g.hidden, g.on(DeclarationName, (x) => [x.package, x.path, x.identifier])),
  g.inclusion(
    "TypedDeclarationName_package_path_start_identifier_declarationKind_cardinality_in_DeclarationName_package_path_start_identifier_declarationKind_cardinality", g.hidden, g.on(
      TypedDeclarationName, (x) => [x.package, x.path, x.start, x.identifier, x.declarationKind, x.cardinality]),
    g.on(
      DeclarationName, (x) => [x.package, x.path, x.start, x.identifier, x.declarationKind, x.cardinality]),
  ),
  g.inclusion(
    "typedDeclarations_package_path_start_in_TypedDeclarationName_package_path_start", g.hidden, g.on(typedDeclarations, (x) => [x.package, x.path, x.start]),
    g.on(TypedDeclarationName, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "NormalMaximum_package_path_start_declarationKind_in_DeclarationName_package_path_start_declarationKind", g.hidden, g.on(NormalMaximum, (x) => [x.package, x.path, x.start, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  g.tupleConstraint("Normal_maximum_positive", g.hidden, NormalMaximum, (m) =>
    g.and(g.gt(m.value, 0), g.le(m.value, Number.MAX_VALUE)),
  ),
  g.inclusion(
    "OutcomeExternalScored_package_path_start_declarationKind_in_DeclarationName_package_path_start_declarationKind", g.hidden, g.on(OutcomeExternalScored, (x) => [x.package, x.path, x.start, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  g.inclusion(
    "OutcomeHiddenFromCandidate_package_path_start_declarationKind_in_DeclarationName_package_path_start_declarationKind", g.hidden, g.on(OutcomeHiddenFromCandidate, (x) => [x.package, x.path, x.start, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.start, x.declarationKind]),
  ),
  g.inclusion("ItemMode_package_path_root_in_Document_package_path_root", g.hidden, g.on(ItemMode, (x) => [x.package, x.path, x.root]), g.on(Document, (x) => [x.package, x.path, x.root])),
  g.inclusion("itemDocuments_package_path_in_ItemMode_package_path", g.hidden, g.on(itemDocuments, (x) => [x.package, x.path]), g.on(ItemMode, (x) => [x.package, x.path])),
]);
