/**
 * Tests, sections, and the assemblies their section refs and includes make (plan §1.7 O7, N11 and
 * D13; the W5 amendment's C2, C15, C17, C18 and C21; `representation-gaps.md` RG3; spec readings
 * `section-document`, `inclusion-cycles`, `test-identifier-namespace`, `branch-rule-targets`,
 * `numbered-reference`, `include-as-information-model`, `include-target`, `fragment-root` and
 * `fragment-placement`).
 *
 * Pantry stores every valid QTI 3.0.1 document (owner, 2026-11-20: "we follow the spec"; the
 * database never refuses valid QTI, conformance §3 and §4.4). A **test** is a test document, whose
 * root is a `qti-assessment-test` (information model §4.4), the head of its own assembly. A
 * **section document** is a document whose root is a `qti-assessment-section`, which a test's
 * section refs may place (§7.5: "The only documents that can be refered to by
 * qti-assessment-section-ref are XML documents that contain a single qti-assessment-section as a
 * single root. There are no other restrictions on the referenced qti-assessment-section document");
 * a **bank** is such a document, read by its path and the item refs it holds. A test's section refs
 * and the includes its sections hold are sites that place their target in the test's assembly
 * (reading `inclusion-cycles`), so the test a law reads is the assembled test (reading
 * `section-document`): its documents' names, branch rules and references are judged across every
 * placement (`#pantry/qti/overlay-queries/tests.ts`).
 *
 * A bank is `(package, path)`, its section document, as an item is (SV-KEY-01): QTI makes a
 * section's identifier unique only within its test (§4.2.1), so two banks of one package may share
 * one. Its members are the query `BankMember` (`#pantry/qti/queries.ts`), by the bank's path and
 * the item ref's identifier, whose **Item ref identifier** is QTI §4.1.1's own MUST, that an item
 * ref's identifier is its item's: a member is the item.
 *
 * **The documents.** Every assembled document has a {@link AssembledDocument} row, the owner of its
 * sites' targets, a counted family ({@link SiteTarget}, each `xi:include` that names a document),
 * each a row at it, and its names are derived from its structure's identifiers (`Named`,
 * `#pantry/qti/overlay-queries/tests.ts`). Each
 * href of an item ref or a site resolves, against its document's path or the `xml:base` in scope,
 * to an entry of the package through its `ReferencePath` (`#pantry/qti/package.ts` `hrefPaths`,
 * spec readings `href-resolution` and `file-references`).
 *
 * **The assembly** (RG3, reading `fragment-placement`). {@link Instance} is a tree: its root is a
 * document that heads an assembly, every assembled document no include splices in place
 * ({@link splicingParents}), and each instance has exactly one child per site of its document that
 * places its target, the instance of the document that include names, whatever its parent
 * ({@link sitesFold}). A chain of includes that returns to a document already on it would need
 * infinitely many instances, so no finite tree holds it: the count law `children = sites` refuses
 * one a head reaches, and the containment of every `AssembledDocument` into the documents some
 * instance places (the query `InstanceDocument`, `#pantry/qti/queries.ts`) one no head reaches
 * (reading `inclusion-cycles`). A bank heads a trivial assembly of its own.
 *
 * Beside them: an item's stimulus refs ({@link StimulusRef}), keyed by its element with its law a
 * key, and the item each item ref names ({@link ItemRefHref} and {@link ItemRefDocument}, with the
 * query `ItemRefResource` of `#pantry/qti/queries.ts`, B2 and B3), or, for an item ref whose `href`
 * names another package's item, its `PackageItemRef` (`#pantry/qti/package.ts`, spec reading
 * `package-item-ref`), whose item "Package item ref target" holds to be an item document of another
 * package the database holds.
 *
 * Every identifier a law compares is its attribute's `value`, read where it stands and copied by no
 * row (C18), its lexical form collapsed, as every QTI identifier type collapses whitespace: a rule
 * over a query reads it (`TestIdentifier`, `#pantry/qti/overlay-queries/tests.ts`), and no index
 * holds it (the addendum's "Text in keys").
 *
 * Every check is named by the oracle law it states, its spaces written as underscores. The hrefs
 * this module reads resolve under `#pantry/qti/package.ts`'s stated limit `Href form`, never a law
 * of QTI.
 */
import * as g from "@bjornpagen/grizzle";
import type { Kind } from "#pantry/grammar/compose.ts";
import {
  Flag,
  IncludeMember,
  IncludeSetOf,
  NodeKind,
  SplitRoot,
  anyText,
  natural,
} from "#pantry/grammar/install.ts";
import { Attribute, namedOn } from "#pantry/qti/attributes.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { Node } from "#pantry/qti/node.ts";
import { hrefPaths, PackageItemRef, Reference } from "#pantry/qti/package.ts";
import {
  assembledRoots,
  includeKind,
  itemKind,
  itemRefKind,
  mappingKind,
  sectionKind,
  sectionRefKind,
  splicingParents,
  weightKind,
} from "#pantry/vocab/terms/tests.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * An assembled document, keyed by its `(package, path)`, its `Document`'s key: the counts of its
 * families. Its root kind is its `Document`'s alone (decision S3), which every law that reads it
 * matches at `(package, path)`. Its hrefs resolve against its path or the `xml:base` in scope
 * (`#pantry/qti/package.ts` `ReferencePath`).
 *
 * - **the host's:** `package` and `path`, its `Document`'s key;
 * - **drawn:** `targets`, the count of {@link siteFamily}, which {@link sitesFold} folds over; and
 *   `instances`, its placements in every assembly, the count of {@link documentInstanceFamily},
 *   which a placed share's and a placed catalog's `placements` copy (`#pantry/qti/mathml-share.ts`,
 *   `#pantry/qti/catalog.ts`);
 * - **accumulated:** `sites`, the count of its sites that place their target ({@link sitesFold}), the
 *   children each of its instances holds.
 */
export const AssembledDocument = g.law(
  entryOf("Test overlay"),
  g.relation(
    "AssembledDocument",
    {
      instances: g.drawn(natural),
      package: PackageName,
      path: EntryPath,
      sites: g.accumulated(natural, 0n),
      targets: g.drawn(natural),
    },
    ["package", "path"],
  ),
);

/**
 * The `SitePlacement` roster: how a site places the document it names (spec readings
 * `inclusion-cycles` and `fragment-placement`). `unplaced`: it names it and places nothing, a
 * section ref whose target's root is no section, or an include that may not stand for its target's
 * root. `placed`: it places it whole, a section ref its section document, or an include that may
 * stand for its target's root under no one of {@link splicingParents}. `spliced`: an include that
 * may stand for its target's root under one of them, which places it and splices it in place, so it
 * heads no assembly. A site that splices its target places it, so no row says one without the
 * other.
 */
export const SitePlacement = g.closed.ordered("SitePlacement", ["unplaced", "placed", "spliced"]);

/**
 * A site's target, keyed by the site's element: the document its href names, a row only where the
 * href names a document of the package, so a site whose href names none has no row, and "Include
 * target" refuses it (spec readings `include-as-information-model` and `include-target`), unless it
 * is an include that holds an `xi:fallback`, which XInclude puts in its place, admitted and
 * unplaced (`UnplacedInclude`). It is the member of the family of the sites that name a document
 * ({@link siteTargetFamily}), so every member's owner is a document the package writes, and of its
 * own document's ({@link siteFamily}), so a site that names none places nothing.
 *
 * - **the host's:** `target`, the document's path, with its root kind (`targetRoot`) and its
 *   context's nearest interaction, the document and position that hold it and its kind
 *   (`targetNearestPath`, `targetNearest`, `targetNearestKind`);
 * - **the site's copies:** its {@link SitePath}'s `target`; its `kind` and `parentKind`; its own
 *   context's nearest interaction (`nearest`, `nearestKind`), in its own document; and its
 *   `ancestry`, its part of the target's context (`Document.context`, the union over the sites that
 *   name a document, spec reading `fragment-placement`): the flags the site stands under, its
 *   node's ancestry within its document with its own document's context, which the query
 *   `ContextNode` unites (`#pantry/qti/overlay-queries/chardata.ts`);
 * - **its placement:** `placement`, how it places its target ({@link SitePlacement}), an include's
 *   its {@link Inclusion}'s.
 */
export const SiteTarget = g.law(
  entryOf("Test overlay"),
  g.relation(
    "SiteTarget",
    {
      ancestry: g.bit(Flag),
      kind: g.closedId(NodeKind),
      nearest: natural,
      nearestKind: g.closedId(NodeKind),
      package: PackageName,
      parentKind: g.closedId(NodeKind),
      path: EntryPath,
      placement: g.closedId(SitePlacement),
      start: natural,
      target: EntryPath,
      targetNearest: natural,
      targetNearestKind: g.closedId(NodeKind),
      targetNearestPath: EntryPath,
      targetRoot: g.closedId(NodeKind),
    },
    ["package", "path", "start"],
  ),
);

/**
 * An include's site as an include, keyed by its element: its parent's kind, which keys its family's
 * `IncludeSetOf` row, its target's root kind, the kind the include stands for (spec reading
 * `include-as-information-model`), and its {@link SitePlacement} `placement`, as the law oracle's
 * `standsFor` judges: `spliced` where its parent is one of {@link splicingParents} and it may stand
 * for the root (`IncludeRoot`); `placed` where it may stand for the root under any other parent;
 * and `unplaced` where it may not, so its target is judged as no fragment of its document's.
 * "Include root" refuses an unplaced include, unless its root is the name of a kind the composition
 * splits by context whose split kind it may stand for (spec reading `fragment-root`), admitted and
 * `UnplacedInclude`'s `root`.
 */
export const Inclusion = g.law(
  entryOf("Test overlay"),
  g.relation(
    "Inclusion",
    {
      package: PackageName,
      parentKind: g.closedId(NodeKind),
      path: EntryPath,
      placement: g.closedId(SitePlacement),
      root: g.closedId(NodeKind),
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * One placement of a document in an assembly, the tree of RG3 (`representation-gaps.md` §3.3): its
 * root an assembly's own document, and each other row the document one include of its parent's
 * document names. An assembly is named by its head document's path, so each `(package, assembly)`
 * is one tree, and an instance by its pre-order position in it.
 *
 * - **the host's:** `package` and `assembly`, the root fields, on the root alone; `document`, the
 *   path of the document it places, and `rootKind`, that document's root kind; `assemblyKind`, its
 *   root's; and its site, `(siteDocument, site)`, the document of its parent and the start of the
 *   include there it is placed at (the root's own document and 0, its document node);
 * - **drawn:** the tree's `parent`, `at`, `children`, `start` and `end`; and the counts of its
 *   document's rows it places (spec reading `fragment-placement`): `bindings`, Q5.09's
 *   `PlacedBinding` rows, under an item's assembly alone; `choices` and `hottexts`, Q5.09's
 *   `PlacedChoice` and `PlacedHottext` rows; and `ids`, Q5.07's `PlacedId` rows, its document's
 *   count. What a placement types, its expressions and references, is a rule over a query
 *   (`PlacedExpressionSite` and `PlacedReferenceSite`, `#pantry/qti/overlay-queries/expression.ts`
 *   and `reference.ts`), since an item's own placement types the template it locates beside its own
 *   document.
 */
export const Instance = g.law(
  entryOf("Inclusion cycle"),
  g.relation(
    "Instance",
    {
      assembly: EntryPath,
      assemblyKind: g.closedId(NodeKind),
      at: g.drawn(natural),
      bindings: g.drawn(natural),
      children: g.drawn(natural),
      choices: g.drawn(natural),
      document: EntryPath,
      end: g.drawn(natural),
      hottexts: g.drawn(natural),
      ids: g.drawn(natural),
      package: PackageName,
      parent: g.drawn(natural),
      rootKind: g.closedId(NodeKind),
      site: natural,
      siteDocument: EntryPath,
      start: g.drawn(natural),
    },
    ["package", "assembly", "start"],
  ),
);

/**
 * The href of an item ref that writes one, keyed by the item ref's element: `target`, the entry
 * path its href resolves to in the ref's own package (its `ReferencePath`, `#pantry/qti/package.ts`
 * `hrefPaths`). What it names is the query `ItemRefResource` (`#pantry/qti/queries.ts`): the type
 * of a resource of the package whose href's path that is, of the item type or else an LTI type,
 * which "Item ref target" judges. An item ref with no target (`UntargetedItemRef` there) must name
 * a path a resource of an unread type names (`UnreadTypeHref`, spec reading `manifest-profile`):
 * the type of what it names is unread, so the law oracle names it no target to judge (its
 * `itemRefTargetOf`). An unread type is itself a refusal, AL1's value domain, so this narrows the
 * law set, never a verdict. An item ref that writes no href has none, which AL3 alone refuses (spec
 * reading `item-ref-without-href`), and so has one whose href resolves to no entry, an empty one,
 * which names its own document (reading `href-resolution`), an external one or one the importer
 * cannot resolve: "Item ref target" refuses it through its href's containment here.
 */
export const ItemRefHref = g.law(
  entryOf("Item ref target"),
  g.relation(
    "ItemRefHref",
    { package: PackageName, path: EntryPath, start: natural, target: EntryPath },
    ["package", "path", "start"],
  ),
);

/**
 * The item document an item ref names, keyed by the item ref's element: `target`, the item
 * document's path, a row only where the package holds a document at the path of an item ref's
 * target of the item type (`ItemRefResource`, `#pantry/qti/queries.ts`), and none for an LTI
 * link's, so an item resource whose file the package lacks has none, which "Item ref target"
 * refuses.
 */
export const ItemRefDocument = g.law(
  entryOf("Test overlay"),
  g.relation(
    "ItemRefDocument",
    { package: PackageName, path: EntryPath, start: natural, target: EntryPath },
    ["package", "path", "start"],
  ),
);

/**
 * The item each item ref names, resolved and stored at its package's founding, keyed by the item
 * ref's element, `(package, path, start)`: the item's identity (SV-KEY-01: an item is `(package,
 * path)`), `itemPackage` and `itemPath`. An item ref names an item document of its own package by
 * its {@link ItemRefDocument} (`itemPackage` the ref's `package`, `itemPath` its `target`), or one
 * of another package by its `PackageItemRef` (`#pantry/qti/package.ts`, spec reading
 * `package-item-ref`); an item ref that names an LTI link, or whose href lies outside the package,
 * names no item and has no row.
 *
 * It is a fact the import derives and stores (`insertWrite`'s resolution, `#pantry/qti/logins.ts`),
 * never one a reader derives again: every reader of a test's items reads its item here, so an item
 * is delivered, scored and served from its own package, whichever package holds its test, and a
 * reader of the test's package reads the item's package as a column of the test's own row. Its
 * laws hold it to both sources, sound and complete: "Foreign item ref resolved" and "Own item ref
 * resolved" (every source row has its row, with its item) and "Item ref target named" (every row
 * is of a source row, `#pantry/qti/overlay-queries/tests.ts`).
 */
export const ItemRefTarget = g.law(
  entryOf("Test overlay"),
  g.relation(
    "ItemRefTarget",
    {
      itemPackage: PackageName,
      itemPath: EntryPath,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * The traits of an item that a delivery of a test reads of its members, each a fact of the item's
 * own document (`ItemTrait`, `#pantry/qti/overlay-queries/tests.ts`):
 *
 * - `adaptive`: its `adaptive` read true (`ItemMode`), an item whose response processing runs again
 *   at each attempt (§4.1.1);
 * - `templateProcessing`: it holds a `qti-template-processing`;
 * - `upload`: it holds a `qti-upload-interaction`;
 * - `fileDeclaration`: it declares a variable of base type `file`;
 * - `unscored`: it declares no `SCORE` outcome of cardinality `single` and base type `float` (reading
 *   `cat-score-declared`).
 *
 * A later trait appends, since codes are history; a trait the roster lists that `ItemTrait` states
 * no rule for fails the build (`itemTraitRule`'s exhaustive switch).
 */
export const itemTraitKinds = [
  "adaptive",
  "templateProcessing",
  "upload",
  "fileDeclaration",
  "unscored",
] as const;

/**
 * {@link itemTraitKinds} as a closed roster, the type of {@link ItemRefTrait}'s `trait`.
 */
export const ItemTraitKind = g.closed.ordered("ItemTraitKind", itemTraitKinds);

/**
 * Each trait of the item an item ref names ({@link ItemRefTarget}), by the item ref's element and
 * the trait ({@link ItemTraitKind}), stored at the founding of the item ref's package beside its
 * {@link ItemRefTarget}, own-package and foreign item alike (`insertWrite`'s resolution,
 * `#pantry/qti/logins.ts`). A reader of a test reads its members' traits here, in the test's own
 * package, so a fact of a test is stated at the test's package alone, never by a read of another
 * package. "Trait of its item" holds every row to a trait of its item, and "Every trait stated"
 * every trait of its item to a row (`#pantry/qti/overlay-queries/tests.ts`).
 */
export const ItemRefTrait = g.law(
  entryOf("Trait of its item"),
  g.relation(
    "ItemRefTrait",
    {
      package: PackageName,
      path: EntryPath,
      start: natural,
      trait: g.closedId(ItemTraitKind),
    },
    ["package", "path", "start", "trait"],
  ),
);

/**
 * Why an include of a valid package is admitted but places its target nowhere the database judged,
 * so a player cannot deliver the item that holds it (QTI 3.0 Conformance §3: an application "must
 * be able to ignore or remove the unsupported data"): `external`, an href outside the package,
 * whose resource pantry never fetches (reading `include-target`); `fallback`, an href naming an
 * entry that is no document, which XInclude replaces by its `xi:fallback`'s content on that
 * resource error (XInclude 1.0 §3.2), which no site places; `root`, a fragment rooted at a kind the
 * composition splits by context, under a parent that admits only the split kind (reading
 * `fragment-root`); and `context`, a placement under another nearest interaction than the one the
 * fragment's rows were judged under (reading `fragment-placement`). `UnplacedInclude`
 * (`#pantry/qti/overlay-queries/tests.ts`) names each such include.
 */
export const UnplacedCause = g.closed.ordered("UnplacedCause", [
  "external",
  "fallback",
  "root",
  "context",
]);

/**
 * The roles of an adaptive section's references beside its engine's (CAT 1.0's `Section`, IM
 * §7.1.14; QTI 3.0.1 §5.3.2–4): `settings` for `qti-adaptive-settings-ref`, handed to the engine as
 * `sectionConfiguration`; `usagedata` for `qti-usagedata-ref`, as `qtiUsagedata`; `metadata` for
 * `qti-metadata-ref`, as `qtiMetadata`. Each stands at most once in its selection (the XSD's
 * `maxOccurs="1"`). `AdaptiveRef` (`#pantry/qti/overlay-queries/tests.ts`) holds each by its role.
 */
export const AdaptiveRefRole = g.closed.ordered("AdaptiveRefRole", [
  "settings",
  "usagedata",
  "metadata",
]);

/**
 * Why an adaptive section's test is not delivered, `AdaptiveRefusal`'s causes
 * (`#pantry/qti/overlay-queries/tests.ts`), each a CAT 1.0 rule a valid QTI 3.0.1 test may break
 * (docs/cat/resources.md): `nestedSection`, `notTopLevel` and `emptyPool` (reading
 * `cat-adaptive-section`), `noSettings` and `configOutside` (reading `cat-config-files`),
 * `usagedataNotUsageData` (reading `cat-usagedata`), `metadataNotQtiMetadata` (reading
 * `cat-metadata-file`) and `scoreUndeclared` (reading `cat-score-declared`). A later cause appends,
 * since codes are history.
 */
export const AdaptiveRefusalCause = g.closed.ordered("AdaptiveRefusalCause", [
  "nestedSection",
  "notTopLevel",
  "emptyPool",
  "noSettings",
  "configOutside",
  "usagedataNotUsageData",
  "metadataNotQtiMetadata",
  "scoreUndeclared",
]);

/**
 * The `NavigationMode` roster, whose order means nothing: the modes a test part's `navigation-mode`
 * takes, QTI 3.0.1's `NavigationModeEnum`, an `xs:string` enumeration (Table 5.159.4: "A testPart
 * in linear mode restricts the candidate to attempt each item in turn. Once the candidate moves on
 * they are not permitted to return"; in nonlinear mode the candidate may attempt them in any
 * order).
 */
export const NavigationMode = g.closed.unordered("NavigationMode", ["linear", "nonlinear"]);

/**
 * `NavigationModeLexical`: code → lexical, each {@link NavigationMode}'s lexical form (C17), which a
 * `navigation-mode`'s `value` spells as written (`whiteSpace` preserve), as `TestPart` reads it
 * (`#pantry/qti/overlay-queries/tests.ts`).
 */
export const NavigationModeLexical = g.closed.relation(
  "NavigationModeLexical",
  { code: g.closedId(NavigationMode), lexical: anyText },
  ["code"],
  NavigationMode.handles.map((code) => ({ code, lexical: code })),
);

/**
 * The `SubmissionMode` roster, whose order means nothing: the modes a test part's `submission-mode`
 * takes, QTI 3.0.1's `SubmissionModeEnum`, an `xs:string` enumeration (Table 5.159.5: "A testPart
 * in individual mode requires the candidate to submit their responses on an item-by-item basis. In
 * simultaneous mode the candidate's responses are all submitted together at the end of the
 * testPart").
 */
export const SubmissionMode = g.closed.unordered("SubmissionMode", ["individual", "simultaneous"]);

/**
 * `SubmissionModeLexical`: code → lexical, each {@link SubmissionMode}'s lexical form (C17), which a
 * `submission-mode`'s `value` spells as written (`whiteSpace` preserve), as `TestPart` reads it.
 */
export const SubmissionModeLexical = g.closed.relation(
  "SubmissionModeLexical",
  { code: g.closedId(SubmissionMode), lexical: anyText },
  ["code"],
  SubmissionMode.handles.map((code) => ({ code, lexical: code })),
);

/**
 * This module's relations, in one list, as `#pantry/qti/schema.ts` composes them.
 */
export const testRelations = [
  UnplacedCause,
  AdaptiveRefRole,
  AdaptiveRefusalCause,
  SitePlacement,
  NavigationMode,
  NavigationModeLexical,
  SubmissionMode,
  SubmissionModeLexical,
  Inclusion,
  Instance,
  ItemRefDocument,
  ItemRefHref,
  ItemTraitKind,
  ItemRefTarget,
  ItemRefTrait,
  SiteTarget,
  AssembledDocument,
] as const;

/**
 * Each document's sites that name a document, counted by `AssembledDocument.targets`. A site that
 * names none places nothing, and "Include target" alone refuses it (reading `include-target`),
 * unless it is an include that holds an `xi:fallback`.
 */
const siteFamily = g.counted(
  g.on(SiteTarget, "package", "path"),
  g.fin(AssembledDocument, "targets"),
);

/**
 * The sites that place their target, every {@link SitePlacement} but `unplaced`: each section ref
 * whose target's root is a section, and each include that may stand for its target's root
 * (`IncludeRoot`, reading `include-as-information-model`), whatever its parent.
 */
const placingSites = g.select(SiteTarget, (s) => s.ne(s.placement, "unplaced"));

/**
 * Each document's sites that place their target, counted into `AssembledDocument.sites`: the
 * children each of its instances holds (reading `inclusion-cycles`), one per site that places its
 * target. An include that may not stand for its target's root names it (`Document.targetedBy`,
 * reading `fragment-placement`'s context) but places nothing, and "Include root" alone refuses it,
 * unless its root names a kind split by context (reading `fragment-root`), admitted and
 * `UnplacedInclude`'s `root`. A family's member is a whole relation, which no selection narrows, so
 * the count is a fold over {@link siteFamily}.
 */
const sitesFold = g.fold(
  siteFamily,
  g.Monoid.count,
  g.on(placingSites, "package", "path"),
  g.on(AssembledDocument, "package", "path", "sites"),
);

/**
 * The sites that name each document, counted by `Document.targetedBy` (spec reading
 * `fragment-placement`).
 */
const siteTargetFamily = g.counted(
  g.on(SiteTarget, "package", "target"),
  g.fin(Document, "targetedBy"),
);

/**
 * A document's context: the union of the ancestries of the sites that name it, `Document.context`,
 * empty where none does. Every node below the document node inherits it, so the existing N6 judges
 * an included fragment's content under every placement at once: a ban is a disjointness, and a
 * flag no placement holds is banned under none (spec reading `fragment-placement`).
 */
const contextFold = g.fold(
  siteTargetFamily,
  g.Monoid.or,
  g.on(SiteTarget, "package", "target", "ancestry"),
  g.on(Document, "package", "path", "context"),
);

/**
 * The placements of every assembly, each `(package, assembly)` one tree, its root its own
 * document's instance, each row keyed by its pre-order `start` and its `parent` its parent's.
 */
const instanceTree = g.tree(Instance, "parent", "at", "children");

/**
 * Each assembled document's placements in every assembly, counted by `AssembledDocument.instances`.
 */
const documentInstanceFamily = g.counted(
  g.on(Instance, "package", "document"),
  g.fin(AssembledDocument, "instances"),
);

/**
 * The documents in an assembly: each has its `AssembledDocument` row, and its IDREFs resolve per
 * instance (spec reading `fragment-placement`).
 */
const assembledDocuments = g.select(Document, (d) => d.assembled);

/**
 * The instances of an item's assembly, each of which places its document's bindings (Q5.09's
 * `PlacedBinding`, spec reading `fragment-placement`).
 */
export const itemInstances = g.select(Instance, (i) => i.eq(i.assemblyKind, itemKind));

/**
 * The item refs' `href` references that resolve inside the package, or that the importer resolves
 * nowhere, one per element: each names an entry path its {@link ItemRefHref} holds, or is refused
 * for want of one. An item ref whose href resolves outside the package (a scheme, a leading `/`, a
 * climb above the root, reading `href-resolution`) names an item no package entry holds: "The URI
 * used to refer to the item's file (e.g., elsewhere in the same content package)" (§5.6.5) gives
 * the package as an example only, so it is stored as written and never fetched, as a stimulus ref's
 * external href is (reading `absolute-hrefs`), and no law reads its item (SV-LAW-02). One of the
 * scheme `qti-package:` names another package's item, its `PackageItemRef` (reading
 * `package-item-ref`), which "Package item ref target" judges.
 */
const internalItemRefHrefs = g.select(Reference, (r) =>
  r.and([
    r.eq(r.name, "href"),
    r.eq(r.kind, itemRefKind),
    r.ne(r.scope, "external"),
    r.ne(r.scope, "package"),
  ]),
);

/**
 * The includes' targets, each its include's {@link Inclusion}.
 */
const includeTargets = g.select(SiteTarget, (s) => s.eq(s.kind, includeKind));

/**
 * An `Inclusion` row as a row check reads it.
 */
type InclusionRow = g.RowScalars<typeof Inclusion>;

/**
 * State that an include may stand for its target's root (spec reading
 * `include-as-information-model`): the root is among the kinds its parent's family's include set
 * holds, `{root} ⊆ IncludeMember.row(IncludeSetOf.at("set", parent))`, and a family of no set holds
 * none.
 *
 * @param i - The include's row.
 * @returns The predicate.
 */
const standsFor = (i: InclusionRow) =>
  g.Logic.whenHolds(
    IncludeSetOf.has(i.parentKind),
    () =>
      g.Bit.subset(
        g.Bit.singleton(i.root),
        IncludeMember.row(IncludeSetOf.at("set", i.parentKind)),
      ),
    false,
  );

/**
 * State that an include's target root is a kind the composition splits by context whose split kind
 * its parent's include set holds (spec reading `fragment-root`, {@link SplitRoot}): the fragment,
 * read by its name at its document's root, is the kind of that name, which the parent does not
 * admit, though a valid package may write it, since XInclude merges the fragment's infoset in the
 * include's place (XInclude 1.0 §4) and the merged element is then of the split kind. Such an
 * include places nothing and is admitted, unplaced (QTI 3.0 Conformance §3: an application "must be
 * able to ignore or remove the unsupported data"), as `UnplacedInclude` reads it
 * (`#pantry/qti/overlay-queries/tests.ts`).
 *
 * @param i - The include's row.
 * @returns The predicate.
 */
const standsSplit = (i: InclusionRow) =>
  g.Logic.whenHolds(
    SplitRoot.has(i.root),
    () =>
      g.Logic.whenHolds(
        IncludeSetOf.has(i.parentKind),
        () =>
          g.Bit.subset(
            g.Bit.singleton(SplitRoot.at("split", i.root)),
            IncludeMember.row(IncludeSetOf.at("set", i.parentKind)),
          ),
        false,
      ),
    false,
  );

/**
 * Select the nodes of one kind, a constant selection, whose containments share `Node`'s one
 * `UNIQUE (package, path, start, kind)`.
 *
 * @param kind - The kind.
 * @returns The selection.
 */
const nodesOf = (kind: Kind) => g.select(Node, (n) => n.eq(n.kind, kind));

/**
 * The tree's members, every instance but each assembly's root.
 */
const instanceMembers = g.select(Instance, (i) => i.gt(i.start, 0n));

/**
 * The roots of the assemblies, one per document that heads one (the query `HeadDocument`,
 * `#pantry/qti/queries.ts`, whose rules hold the two to each other).
 */
export const instanceRoots = g.select(Instance, (i) => i.eq(i.start, 0n));

/**
 * The documents whose root is an item, the documents an item ref's item may be: the documents whose
 * `rootKind`, a field beyond the target's terms, is fixed to an item, so `Document`'s key
 * `(package, path)` holds it (grizzle's fixed target, at `3cc8fbd`) and it needs no key of its own.
 */
const itemDocuments = g.select(Document, (d) => d.eq(d.rootKind, itemKind));

/**
 * Every statement over banks and assemblies, each `check` named by its law:
 *
 * - (the stated limits on a test's structure are gone: every valid structure is stored, and its laws
 *   read the assembled test): containments of elements and attributes into the documents of a type,
 *   by their `(package, path)`, since a document's type is its `Document`'s alone (spec reading
 *   `document-type-total`, decision S3);
 * - **"Item ref identifier"** (QTI §4.1.1): a bank member's identifier is its item's, a rule over the
 *   query `BankMember`, stated under the same name in `#pantry/qti/queries.ts`;
 * - **"Structure identifier"** (A4): no two names of one document share an identifier, so no two
 *   members of one bank do;
 * - **"Test overlay"**: each overlay its element's row, each there exactly where its element is; a
 *   name's and a stimulus ref's identifier its attribute's value, and a name's element a bank's
 *   root section or an item ref, which read the attribute and the node, rules over a query
 *   (`#pantry/qti/overlay-queries/tests.ts`);
 * - **the hrefs:** each include that writes one ({@link SitePath}) has its href's `ReferencePath`
 *   (`#pantry/qti/package.ts` `hrefPaths`), an entry of the package ("File exists"), under the
 *   stated limit `Href_form`, but an include whose href resolves outside the package, marked
 *   `external` as its href's `Reference` proves; an item ref's is its target's (below);
 * - **the sites** ({@link Site}, {@link SiteTarget}): each names a document of the package, its
 *   target, a row of its own ("Include target", reading `include-target`), but an external include,
 *   stored as written and never fetched, and an include holding an `xi:fallback` whose href names
 *   an entry that is no document, admitted unplaced (`UnplacedInclude`);
 * - **the stimulus refs** ({@link StimulusRef}): one per stimulus ref that writes an identifier
 *   (reading `unidentified-parts`), no two of one item sharing an identifier (B16);
 * - **the assembly** ({@link Instance}): one tree per assembled document that heads one, one child
 *   per site that places its target, so an inclusion cycle has no finite tree (reading
 *   `inclusion-cycles`);
 * - **the items** ({@link ItemRefHref}, {@link ItemRefDocument}): each item ref's href resolved, and
 *   the item document it names (B2, B3, "Item ref target"); what it names, an item document of the
 *   package or an LTI link unless only a resource of an unread type names it, is a rule over the
 *   query `ItemRefResource`, stated under the same name in `#pantry/qti/queries.ts`.
 *
 * The statements of reading `inclusion-cycles`'s law, "Inclusion cycle": the instance tree, each
 * instance's copy of its site, one child per site that places its target ({@link sitesFold}), one
 * root per head and none for any other document, and two counts that make a chain returning to a
 * document on it unrepresentable.
 *
 * - **A chain a head reaches:** the deferred foreign key `Instance(package, document, children) →
 *   AssembledDocument(package, path, sites)`, since no finite tree has one child per site that
 *   places its target under it; and `Instance(package, document, rootKind) → Document(package,
 *   path, rootKind)`, each instance's root kind its document's.
 * - **A chain no head reaches**, such as two fragments each of which includes the other, which no
 *   head places, and any fragment only they place: every `AssembledDocument` is a document some
 *   instance places, a rule over the query `InstanceDocument` (`#pantry/qti/queries.ts`), since
 *   none of them is placed in any assembly. Its converse, every `Instance` row's document an
 *   assembled one's, is the foreign key above.
 *
 * The heads are {@link splicingParents}'s, through each `Inclusion` whose `placement` is `spliced`:
 * the query `HeadDocument` (`#pantry/qti/queries.ts`), each assembled document no include splices
 * in place, mirrored with the roots both ways by its rules there. Its `E1_derived` pins the root's
 * fields.
 *
 * The statements of B2's and B3's law, "Item ref target": each item ref that writes an href has one
 * {@link ItemRefHref}, its href's path, and no other element has one; and each
 * {@link ItemRefDocument} is the document at its path, whose root is an item. Its target, named by
 * a resource of the package of the item type or an LTI type, is the query `ItemRefResource`, whose
 * rules (`#pantry/qti/queries.ts`) hold an item ref with none to a path a resource of an unread
 * type names, and an item ref names an item exactly where it has its {@link ItemRefDocument}. An
 * item ref that writes no href names nothing, and AL3 alone refuses it (spec reading
 * `item-ref-without-href`), named or not (reading `unidentified-parts`).
 *
 * The statements of reading `package-item-ref`'s law, "Package item ref target": each
 * `PackageItemRef` (`#pantry/qti/package.ts`) names an item document of a package the database
 * holds, `(itemPackage, itemPath)` an item document's `(package, path)`, and never one of its own
 * package, which a relative href names. The containment reaches across packages: the named package
 * is sealed ("Package sealed"), so it was published before the test or in the same transaction,
 * and stands as it was for as long as the test does.
 *
 * Of "Trait of its item", the statement over stored rows alone: every {@link ItemRefTrait} is of
 * an item ref that names an item, an {@link ItemRefTarget}, both written in the publish's second
 * stratum. The laws that hold an {@link ItemRefTarget} to its sources, "Foreign item ref resolved",
 * "Own item ref resolved" and "Item ref target named", and the rule of "Trait of its item" over
 * the item's traits, are rules over queries (`#pantry/qti/overlay-queries/tests.ts`), judged at
 * the COMMIT: a source row is written in the publish's first stratum, before its target, which a
 * foreign key, checked at the source row's statement, would refuse.
 */
export const testLawsByName = {
  "E1 derived": declared("E1 derived", [
    siteTargetFamily,
    contextFold,
    g.check("E1_derived", Inclusion, (i) =>
      i.or([
        i.and([i.eq(i.placement, "spliced"), i.in(i.parentKind, splicingParents), standsFor(i)]),
        i.and([
          i.eq(i.placement, "placed"),
          i.not(i.in(i.parentKind, splicingParents)),
          standsFor(i),
        ]),
        i.and([i.eq(i.placement, "unplaced"), i.not(standsFor(i))]),
      ]),
    ),
    g.check("E1_derived", SiteTarget, (s) =>
      s.or([
        s.ne(s.kind, sectionRefKind),
        s.and([s.eq(s.placement, "placed"), s.eq(s.targetRoot, sectionKind)]),
        s.and([s.eq(s.placement, "unplaced"), s.ne(s.targetRoot, sectionKind)]),
      ]),
    ),
    g.contained(
      g.on(AssembledDocument, "package", "path"),
      g.on(assembledDocuments, "package", "path"),
    ),
    g.contained(
      g.on(Instance, "package", "document", "ids", "choices", "hottexts"),
      g.on(Document, "package", "path", "ids", "choices", "hottexts"),
    ),
    g.contained(
      g.on(itemInstances, "package", "document", "bindings"),
      g.on(Document, "package", "path", "bindings"),
    ),
    g.check("E1_derived", Instance, (i) =>
      i.and([
        i.or([i.eq(i.assemblyKind, itemKind), i.eq(i.bindings, 0n)]),
        i.or([
          i.and([
            i.eq(i.start, 0n),
            i.eq(i.document, i.assembly),
            i.eq(i.assemblyKind, i.rootKind),
            i.eq(i.siteDocument, i.document),
            i.eq(i.site, 0n),
          ]),
          i.gt(i.start, 0n),
        ]),
      ]),
    ),
  ]),
  "Include root": declared("Include root", [
    g.check("Include_root", Inclusion, (i) => i.or([standsFor(i), standsSplit(i)])),
  ]),
  "Include target": declared("Include target", [
    g.contained(
      g.on(
        SiteTarget,
        "package",
        "target",
        "targetRoot",
        "targetNearestPath",
        "targetNearest",
        "targetNearestKind",
      ),
      g.on(
        Document,
        "package",
        "path",
        "rootKind",
        "contextPath",
        "contextNearest",
        "contextNearestKind",
      ),
    ),
  ]),
  "Inclusion cycle": declared("Inclusion cycle", [
    instanceTree,
    g.contained(
      g.on(instanceMembers, "package", "assembly", "parent", "assemblyKind", "siteDocument"),
      g.on(Instance, "package", "assembly", "start", "assemblyKind", "document"),
    ),
    g.contained(
      g.on(instanceMembers, "package", "siteDocument", "site", "document"),
      g.on(placingSites, "package", "path", "start", "target"),
    ),
    g.key(g.on(instanceMembers, "package", "assembly", "parent", "site")),
    g.contained(
      g.on(Instance, "package", "document", "children"),
      g.on(AssembledDocument, "package", "path", "sites"),
    ),
    g.contained(
      g.on(Instance, "package", "document", "rootKind"),
      g.on(Document, "package", "path", "rootKind"),
    ),
    g.key(g.on(instanceRoots, "package", "document")),
    documentInstanceFamily,
  ]),
  "Item ref target": declared("Item ref target", [
    g.contained(
      g.on(ItemRefHref, "package", "path", "start"),
      g.on(nodesOf(itemRefKind), "package", "path", "start"),
    ),
    g.contained(
      g.on(internalItemRefHrefs, "package", "path", "start"),
      g.on(ItemRefHref, "package", "path", "start"),
    ),
    g.contained(
      g.on(ItemRefHref, "package", "path", "start", "target"),
      g.on(hrefPaths, "package", "path", "start", "target"),
    ),
    g.contained(g.on(ItemRefDocument, "package", "target"), g.on(itemDocuments, "package", "path")),
  ]),
  "Package item ref target": declared("Package item ref target", [
    g.contained(
      g.on(PackageItemRef, "itemPackage", "itemPath"),
      g.on(itemDocuments, "package", "path"),
    ),
    g.check("Package_item_ref_target", PackageItemRef, (p) => p.ne(p.itemPackage, p.package)),
  ]),
  "Section ref target": declared("Section ref target", [
    g.check("Section_ref_target", SiteTarget, (s) =>
      s.or([s.ne(s.kind, sectionRefKind), s.eq(s.targetRoot, sectionKind)]),
    ),
  ]),
  "Test overlay": declared("Test overlay", [
    g.contained(
      g.on(
        g.select(Document, (d) => d.in(d.rootKind, assembledRoots)),
        "package",
        "path",
      ),
      g.on(AssembledDocument, "package", "path"),
    ),
    siteFamily,
    sitesFold,
    g.contained(
      g.on(Inclusion, "package", "path", "start", "parentKind", "placement", "root"),
      g.on(SiteTarget, "package", "path", "start", "parentKind", "placement", "targetRoot"),
    ),
    g.contained(
      g.on(includeTargets, "package", "path", "start"),
      g.on(Inclusion, "package", "path", "start"),
    ),
    g.contained(
      g.on(assembledDocuments, "package", "path"),
      g.on(AssembledDocument, "package", "path"),
    ),
  ]),
  "Trait of its item": declared("Trait of its item", [
    g.contained(
      g.on(ItemRefTrait, "package", "path", "start"),
      g.on(ItemRefTarget, "package", "path", "start"),
    ),
  ]),
  "Variable mapping target": declared("Variable mapping target", [
    g.key(
      g.on(
        g.select(Attribute, (a) => namedOn(a, "target-identifier", [mappingKind])),
        "package",
        "path",
        "parent",
        "valueDigest",
      ),
    ),
  ]),
  "Weight key": declared("Weight key", [
    g.key(
      g.on(
        g.select(Attribute, (a) => namedOn(a, "identifier", [weightKind])),
        "package",
        "path",
        "parent",
        "valueDigest",
      ),
    ),
  ]),
} as const;

/**
 * {@link testLawsByName}'s statements in one list, the module's laws as the schema composes them.
 */
export const testLaws = Object.values(testLawsByName).flat();
