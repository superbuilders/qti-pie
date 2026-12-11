/**
 * The declaration facts of items and tests (design.md §(a), "Declaration and processing facts"):
 * each variable declaration by its element's position, its type, an outcome's normal maximum and
 * whether it is scored outside, and each item's mode. The extractor writes them under item and
 * test documents alone (`processingRoots` of `#pantry/qti/rosters.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName, QtiIdentifier } from "#pantry/qti/limits.ts";
import { Document } from "#pantry/qti/package.ts";
import {
  BaseType,
  Cardinality,
  DeclarationKind,
  DocumentRoot,
  ExternalScored,
  natural,
} from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Each variable declaration of a document, by its element's position: its `identifier`, its kind
 * and its cardinality (QTI 3.0.1 §4.5). `(package, path, identifier)` is a key too, QTI's
 * declaration key, which interactions and references name a declaration by. The ledger's item
 * variables, session variable names and snapshots' declared types read it.
 */
export const DeclarationName = g.law(
  entryOf("Declaration facts"),
  g.relation(
    "DeclarationName",
    {
      cardinality: g.closedId(Cardinality),
      declarationKind: g.closedId(DeclarationKind),
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each declaration that is not a record's, with its base type: a record has none (QTI 3.0.1 Table
 * 4.5.3). It restates its declaration's name, kind and cardinality, which a containment holds equal
 * to its {@link DeclarationName}'s, so a reader of a typed declaration reads one row.
 */
export const TypedDeclarationName = g.law(
  entryOf("Declaration facts"),
  g.relation(
    "TypedDeclarationName",
    {
      baseType: g.closedId(BaseType),
      cardinality: g.closedId(Cardinality, { except: ["record"] }),
      declarationKind: g.closedId(DeclarationKind),
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each outcome declaration's `normal-maximum`, the double it names (QTI 3.0.1 Table 4.5.7), which
 * has no default: a declaration that writes none has no row. It is positive and finite (spec
 * reading `normal-maximum-positive`).
 */
export const NormalMaximum = g.law(
  entryOf("Declaration facts"),
  g.relation(
    "NormalMaximum",
    {
      declarationKind: g.closedId(DeclarationKind, { only: ["outcome"] }),
      package: PackageName,
      path: EntryPath,
      start: natural,
      value: g.float8,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each outcome declaration whose `external-scored` is written, with who scores it: its value is set
 * outside the delivery's processing (QTI 3.0.1 Table 4.5.7), which delivery's `externallyScored`
 * reads.
 */
export const OutcomeExternalScored = g.law(
  entryOf("Declaration facts"),
  g.relation(
    "OutcomeExternalScored",
    {
      declarationKind: g.closedId(DeclarationKind, { only: ["outcome"] }),
      package: PackageName,
      path: EntryPath,
      scoredBy: g.closedId(ExternalScored),
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each outcome declaration whose `view` is written and names no `candidate` (QTI 3.0.1 Table
 * 4.5.7): a candidate is shown no value of it. The ledger's candidate outcomes read it.
 */
export const OutcomeHiddenFromCandidate = g.law(
  entryOf("Declaration facts"),
  g.relation(
    "OutcomeHiddenFromCandidate",
    {
      declarationKind: g.closedId(DeclarationKind, { only: ["outcome"] }),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each item's mode: whether it is `adaptive` and `time-dependent` (QTI 3.0.1 §5.1, both required);
 * whether it holds template processing; whether it can score partial credit, a `qti-mapping` or
 * `qti-area-mapping` it declares or a `qti-map-response` or `qti-map-response-point` its response
 * processing applies (`hasPartialCredit`); and whether any of its audio or video elements writes
 * `autoplay` (`hasAutoplay`). Every item has one row, and only an item has one.
 */
export const ItemMode = g.law(
  entryOf("Declaration facts"),
  g.relation(
    "ItemMode",
    {
      adaptive: g.bool,
      hasAutoplay: g.bool,
      hasPartialCredit: g.bool,
      hasTemplateProcessing: g.bool,
      package: PackageName,
      path: EntryPath,
      root: g.closedId(DocumentRoot, { only: ["item"] }),
      timeDependent: g.bool,
    },
    ["package", "path"],
  ),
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
const itemDocuments = g.select(Document, (d) => g.Logic.eq(d.root, "item"));

/**
 * The declarations that are not a record's, the side every typed declaration is held complete over.
 */
const typedDeclarations = g.select(DeclarationName, (d) => g.Logic.ne(d.cardinality, "record"));

/**
 * Every law of this module.
 */
export const declarationLaws = declared("Declaration facts", [
  g.contained(g.on(DeclarationName, "package", "path"), g.on(Document, "package", "path")),
  g.key(g.on(DeclarationName, "package", "path", "identifier")),
  g.contained(
    g.on(
      TypedDeclarationName,
      "package",
      "path",
      "start",
      "identifier",
      "declarationKind",
      "cardinality",
    ),
    g.on(
      DeclarationName,
      "package",
      "path",
      "start",
      "identifier",
      "declarationKind",
      "cardinality",
    ),
  ),
  g.contained(
    g.on(typedDeclarations, "package", "path", "start"),
    g.on(TypedDeclarationName, "package", "path", "start"),
  ),
  g.contained(
    g.on(NormalMaximum, "package", "path", "start", "declarationKind"),
    g.on(DeclarationName, "package", "path", "start", "declarationKind"),
  ),
  g.check("Normal_maximum_positive", NormalMaximum, (m) =>
    g.Logic.and([g.Logic.gt(m.value, 0), g.Logic.le(m.value, Number.MAX_VALUE)]),
  ),
  g.contained(
    g.on(OutcomeExternalScored, "package", "path", "start", "declarationKind"),
    g.on(DeclarationName, "package", "path", "start", "declarationKind"),
  ),
  g.contained(
    g.on(OutcomeHiddenFromCandidate, "package", "path", "start", "declarationKind"),
    g.on(DeclarationName, "package", "path", "start", "declarationKind"),
  ),
  g.contained(g.on(ItemMode, "package", "path", "root"), g.on(Document, "package", "path", "root")),
  g.contained(g.on(itemDocuments, "package", "path"), g.on(ItemMode, "package", "path")),
]);
