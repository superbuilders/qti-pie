# Changelog

## Unreleased: admission refuses a package the stored level's laws refuse, under their names

- `qti/stored.ts` exports `storedLawsByName`, every module's laws by the law table's name each is stated under, and
  `storedLaws`, the one list `QtiStored` states. `packageLaws` and `testLaws` are no longer read by the schema.
- `import/fact-laws.ts` (new) judges a package's own facts by every key whose fields hold `package` and every
  containment whose source keeps its package, read from `storedLawsByName`; `admitPackage` refuses the first breach
  under `stored-fact`, its origin `Judge` naming the law. An interaction bound to a response the item does not
  declare (spec reading `response-identifier-declared`), which admission admitted and the database then refused under
  "Interaction facts", is refused at admission.
- `import/refusal.ts` exports `isLawName`.

## Unreleased: bulkLoad holds every batch to its call's bounds

- `import/bulk.ts`: `bulkLoad` takes the write's `CallLimits` (a new export: its member's `locks`, the locks and bulk
  keys a document takes, its login's served sla, the measured server rate, the declared wire rate, and the bytes an
  admitted batch's call sends, `inputBytesOf`, of which `contentBytesOf`, a new export, is the documents' canonical
  texts) and reads the server's `max_locks_per_transaction` from the required setting `QTI_PIE_LOAD_MAX_LOCKS`
  (`maxLocksSetting`). Before any SQL of the load it refuses a batch past grizzle's `bulkKeys` or past the documents
  the lock table holds (`documentBoundOf`, `boundedPhases`); before a batch's write, one whose call sends more bytes
  than its sla carries (`bytesBoundOf`); each as `BatchPastBound` (a new export) naming the bound, its unit, the
  measure, the limit and the batch's first and last documents. `loadRefreshing` takes the limits too. The bind bound
  stays grizzle's (`InputTooLarge`).
- `package.json` exports `./import/pool.ts`.

## Unreleased: the admission pool is sized by the heap its process shares with every worker thread

- `import/pool.ts`: `admissionPool` takes the largest reservation of a document it will admit (`reservationOf`, a new
  export) and starts at most `poolSizeOf` (a new export) workers: a worker per CPU as far as half the process's one
  pointer-compression cage holds them beside that reservation. Each document reserves its heap before it is posted,
  in the order documents came. A drained job's worker is terminated and replaced past its deadline. It started a
  worker per CPU, which exhausted the cage at 35 workers and aborted the process.
- `import/budget.ts` (new) holds admission's measured budgets: `admissionMsPer5KB`, `heapPerXmlByte` (moved from
  `test/admission.ts`), `workerHeapBytes` and `workerColdStartCpuMs`.
- `import/bulk.ts`: `bulkLoad` starts one pool per phase, sized from that phase's largest document.
- `import/answer.ts` (new) holds `answerOf`, what an admission worker answers for one package.

## Unreleased: bulkLoad pairs every admission with its own document and records each refusal as the document's own

- `import/pool.ts`: `AdmissionPool.admit` answers each document with an `Admission` (a new export), its program or its
  `PackagesRefused`, and never fails for a refusal. Every request carries an id each reply echoes, one listener per
  worker hands each reply to the job it owes, and a worker returns to the idle ones only once it has delivered the
  reply it owes; one that errors, exits or replies out of turn is terminated. It paired answers by arrival, so an
  interrupted batch left busy workers idle and later jobs took their predecessors' answers.
- `import/bulk.ts`: `bulkLoad` records each document admission or the database refuses as a `DocumentRefusal` (a new
  export: its name and its cause, a `PackagesRefused` or a `DocumentRejected`, a new export for a call's `input`,
  `paramRejected` or `outsideWorld` error on one document), writes every other document of its phase, and fails with
  `PhaseRefused` (a new export: the phase and every refusal) before the next phase. It failed with the first refused
  batch's error and wrote none of that batch.
- `import/package.ts`: `importCallsOf` is generic in the documents it is handed, which it never reads.
- `import/wire.ts` exports `WorkerRequest` and `WorkerReply`.

## Unreleased: one admission run admits any number of documents in one heap

- `test/admission.ts` `admitPackage` reserves each package's memory before it reads it: `heapPerXmlByte` (128, a new
  export, held by `src/test/admission.db.test.ts`) for each byte of its XML files and a byte for each byte of every
  other file, against half the heap its process has when the module loads, beside one lane of `availableParallelism()`;
  a package past that runs alone, as a write judged alone does. Both are taken through one turnstile, so no admission
  overtakes another. It admitted one package for each CPU at once, so a process held that many of the largest
  packages and ran out of a 4 GiB heap on a roster of forms.
- `scripts/admit.ts` streams each step, its command line unchanged: `packages` reads, packages and drops each
  document, keeping each digest's places in the run's directory (`places/`, `firsts.jsonl`, removed when it ends);
  `import` appends each verdict to `verdicts.jsonl` as it is decided, in that order; `write` reads a document's rows at
  a time and keeps the roster on disk (`roster/`, removed when it ends). `write` takes the admitted documents from the
  stored packages (`documents.raw.jsonl`, which `scripts/admit-rows.sql` now exports with each document's nodes and open
  attributes, every file in code point order) and no longer reads `verdicts.jsonl`.

## Unreleased: a WebM file's type is the kind its references fix, never its extension

- `qti/media-policy.ts` exports `extensionMediaTypes` in place of `mediaPolicy`, without `webm`: an extension that
  cannot tell `audio/webm` from `video/webm` fixes no type. `qti/kinded-media-policy.ts` (a new export) holds
  `kindedMediaTypes`, `{ "audio/webm": "webm", "video/webm": "webm" }`.
- `qti/media.ts`: `QtiMediaPolicy` adds `KindedMediaType`, `KindedExtensionName`, `MediaElement` and `DeclaredType`;
  `QtiMedia` adds `KindedFile`, `FileKind`, `KindedDeclaration` and `AgreedDeclaration` and states three laws
  (`mediaLawsByName`, rule `media-kind`): Media kind fixed, Media kind one and Media type declared. `ServedFile.type`
  of a `.webm` is `audio/webm` or `video/webm` by its references (an `<audio>` or `<video>` `src`, a `source` as its
  parent, a declared `type` or `mime-type`); a `.webm` of no kind, of both, or declared otherwise is refused at
  publish, naming the file.

## Unreleased: an item ref names an item of another package, and the database holds it published

- An item ref's `href` of the scheme `qti-package:` (`qti-package:<name>/<path>`, spec reading `package-item-ref`)
  names the item document at `<path>` of the package stored as `<name>`. The importer reads it (`packageItemRefOf` of
  `import/overlays/package.ts`) as `PackageItemRef (package, path, start) → itemPackage, itemPath`
  (`qti/package.ts`, exported), beside the href's `Reference` of the new `HrefScope` `package`, the two mirrored
  ("Reference overlay"); one it reads no item from is refused under "Href form", its limit `package` or the one its
  name meets.
- "Package item ref target" (`qti/tests.ts`) holds each `PackageItemRef` to an item document of another package the
  database holds: one published before the test, sealed, never the test's own. "Item ref identifier" holds the item
  ref's identifier to the item's in its own package (`NamedPackageItemRef`, `qti/overlay-queries/tests.ts`), so
  "Structure identifier" keeps two refs of one test from naming one item across packages too. "Item ref target"
  reads no `package` href, and a test that names another package's item is stored, not delivered as one document
  (`DeliverableTest`). The export writes the href as written.
- `src/qti/package-item-ref.db.test.ts` holds the reading on the lease: a published pool's item named, a missing item,
  an unpublished package and the test's own package refused, and the test package's round trip through the export.

## Unreleased: a package is published through the uploader login, and the author login only reads

- `Uploader` (`qti/roles.ts`) inserts every stored relation of `Qti`, holding `Qti` whole as grizzle requires of a role
  that runs a program over it, and `UploaderApp` (`qti/logins.ts`, `uploader_app`) serves it with one workload,
  `insertWrite`. `Author` is a read role, and `AuthorApp` serves `authorReads` and `cnParts` alone: `insertWrite` is no
  longer one of its members. `authorWrites` is now `uploaderWrites`. On the media level, `MediaUploader` and
  `MediaUploaderApp` publish, and `MediaAuthor` and `MediaAuthorApp` only read.
- The committed migrations serve both logins (`served/uploader_app.*`, `openapi/uploader_app.json`). The command line
  imports through the uploader login and exports through the author login (`withUploaderApp`, `withAuthorApp`,
  `withUploaderAndAuthorApps` of `cli/engine.ts`); `db/layer.ts` builds `UploaderAppLayer` beside `AuthorAppLayer`,
  `ImportLive` over the first and `ExportLive` over the second, and opens `uploaderDb` beside `authorDb`.

## Unreleased: the database derives each label that asks for its tool, and the importer writes no LabelUse row

- `LabelUse` is derived (`qti/overlay-queries/labels.ts`): each `label` of a kind `toolLabelKinds` names, beside its
  document's root kind. "Label tools"'s containments of an item's labels in its root's `tool-name` and `tool-version`
  move, unchanged, to the query level; the keys of those two stay in `qti/identity.ts`.
- The import writes no `LabelUse` row. Removed: "Label tools"'s containments of the labels in `LabelUse`, back, and of
  `LabelUse`'s root kind in `Document`, each held by construction.

## Unreleased: every identifier a derived relation keys is held to Key text bound, and the database derives each stimulus ref

- A derived relation that keys an identifier casts it by `keyedIdentifier`, whose other arm, the empty text, must never
  stand: `Named`, `StimulusRef`, `BoundVariable` and an item's own content references (`FeedbackRef`, `TemplateRef`,
  `PrintedVariableRef`, `ContextRef`) now carry the identifier's UTF-8 `bytes`, and "Key text bound" checks each within
  `identifierBytes`. Deriving `Named` and the own references (4541f403, 0695be83) had left an identifier past the bound,
  which the stored relations' `QtiIdentifier` domain refused, to key as the empty text; it is refused again under
  "Key text bound". `import/program.oracle.db.test.ts` holds a binding and a feedback outcome past the bound refused.
- `StimulusRef` is derived (`qti/overlay-queries/structure-names.ts`): each stimulus ref's `identifier`, collapsed.
  "Stimulus ref key" keys it as before, at the query level. Removed, each held by construction: "Test overlay"'s
  containments of `StimulusRef` in its node, of each stimulus ref's identifier attribute in it, and of its identifier
  in `TestIdentifier`, with `TestIdentifier`, which only that containment and `Named`'s read.

## Unreleased: the database derives each bound's counts, and the importer writes no count row

- `CountBound`, `LeastCount` and `MostCount` are derived (`qti/overlay-queries/counts.ts`): each element of a kind
  `ChoiceBound` pairs, with its pair's names and whether it writes each; and each count's value where it has one, the
  count written, collapsed, where it is an `xs:nonNegativeInteger` within the signed 64-bit range (`countSign`,
  `bigintForm`), its integer by the guarded cast, else, unwritten, its XSD default from the new closed `CountDefault`
  (`qti/interactions.ts`). Rules over `QtiBase` and `QtiViews` read the queries `countBounds`, `leastCounts` and
  `mostCounts`.
- The import writes none of the three. Removed with them, each held by construction now: "E1 derived"'s containments of
  each bound in `Node`, of each count in its bound, of every bounded interaction and choice in its bound, the mirrors of
  the written counts in their bounds' marks and values, the checks of a count's form and integer and of a bound's names
  and an unwritten count's default, and the key-text list's two copies of a written count into `InteractionAttribute`.
  `test/count-forms.oracle.test.ts` no longer reads host count rows; `qti/attribute-views.db.test.ts` holds the
  database's counts of a choice interaction, a written signed most and a defaulted least.

## Unreleased: the database derives each item's mode, and the importer writes no ItemMode row

- `ItemMode` is derived (`qti/overlay-queries/bindings.ts`): each item document, adaptive where its `adaptive` reads
  one of `xs:boolean`'s true forms, else false, the XSD's default. `boundVariables` reads the query `itemModes`;
  "E1 derived"'s containment of a placed binding's `adaptive` in its item's mode moves, unchanged, to the query level.
- The import writes no `ItemMode` row; the host reads its items' modes (`itemModesOf`, `import/overlays/interactions.ts`)
  only to place their bindings, until the placed tier. Removed: "E1 derived"'s containments of the adaptive modes in
  the items' `adaptive` read true and back, which hold by construction. The key of an item's `adaptive` read true
  stays.

## Unreleased: the database derives each node's processing language, and the importer writes no Expression or Processing row

- `Node.language` is generated (`qti/node.ts`): the language a processing root opens (`RootLanguage`,
  `qti/expression-types.ts`), else its parent's (`parentLanguage`, which the tree's owner axis copies) under a rule or
  an expression, else `none`. `Expression` and `Processing` are derived from it (`qti/overlay-queries/processing.ts`):
  each node of an expression kind, and of a rule kind, with its language. Rules over `QtiBase` read the queries
  `expressions` and `processings`.
- The import writes no `Expression` or `Processing` row. Removed with them, each held by construction now: "E1
  derived"'s containments of every expression and rule node in its row and back, the language checks over
  `ExpressionNode` and `ProcessingNode` and the containments of a child's language in its parent's, and the view
  `ProcessingNode`, which only they read. `VariableRef.language`, still the host's until the expressions tier, stays
  held to its element's.

## Unreleased: the database derives an item's own content references, and the importer writes none

- `FeedbackRef`, `TemplateRef`, `PrintedVariableRef` and `ContextRef` are derived
  (`qti/overlay-queries/content-references.ts`): each attribute of a class's names on its kinds, in an item or a test,
  whose value is an NCName, beside its document's root kind. `contentReferences` moves there with them, each class's
  query (`rows`) beside its relation (`own`); the type and resolution reads (`referenceCardinalityOf`,
  `referenceBaseTypeOf`) take the query. Each law's check over an item's own references moves with them; its placed
  half, a fragment's placed references in its names and their built-in check, stays in `qti/interactions.ts` under
  the same law names.
- The import writes none of the four. Removed with them: "E1 derived"'s containment of each class's sources in its
  relation, which holds by construction, `referenceSources`, and the key-text list's four copies into their
  `identifier`s. The derivation is exact both ways, where the
  containment held the rows forward only.

## Unreleased: the database derives an item's bound variables, and the importer writes none

- `BoundVariable` is derived (`qti/overlay-queries/bindings.ts`): each `response-identifier` or `string-identifier`
  of an item's interaction whose value is an NCName, beside its item's `ItemMode`. "Binding unique" keys it as before,
  and "E1 derived" still holds every binding of an item that names a variable to a `BoundVariable` (so an item
  written with no `ItemMode` is refused, not silently unbound) and each `BoundVariable` to its interaction's
  `response-identifier`, now at the query level. Rules over `QtiBase` and `QtiViews` read the query `boundVariables`.
- The import writes no `BoundVariable` row. Removed with it: "E1 derived"'s containment of its `adaptive` in
  `ItemMode`, which holds by construction.

## Unreleased: the database derives a structure's names, and the importer writes none

- `Named` is derived (`qti/overlay-queries/structure-names.ts`): each part's, section's, section ref's and item ref's
  `identifier` in an assembled document, its value collapsed. AL1's value domain refuses an identifier that is no
  NCName at its own insert, so every committed one names something (reading `ncname-names`). Rules over `QtiBase`
  read the query `namedRows`; "Structure identifier" keys `Named` as before, at the query level.
- The import writes no `Named` row. Removed with it, each held by construction now: "Test overlay"'s containments of
  `Named` in `AssembledDocument` and in `TestIdentifier`, and of `StructureNaming` (every structure identifier of an
  assembled document) in `Named`, with `StructureNaming` itself. The host's readings pass reads its names from
  `structureNamesOf` (`import/overlays/tests.ts`) until its own car.

## Unreleased: the database derives each site and its href path, and the importer writes neither

- `Site` and `SitePath` are derived (`qti/overlay-queries/sites.ts`): a site is each section ref and each `xi:include`
  under a parent whose model holds an explicit include particle that writes no `xpointer` and no `parse` of `text`,
  with its node's context from `Node` and `external` from its href's `Reference`; its href path is its href's
  `ReferencePath`, `entry` where an `Entry` holds it. Rules over `QtiBase` read the queries `sites` and `sitePaths`.
- The import writes no `Site` or `SitePath` row (`import/overlays/tests.ts` reads its sites only to write each
  `SiteTarget`). Removed with them, each held by construction now: `Site`'s "E1 derived" kind check, "Test overlay"'s
  containments of `Site` in `Node` and of `SitePath` in `Site` and `ReferencePath`, the external mark's proof in
  `Reference`, every section ref's `Site`, `ReadInclude` and its two containments, and "File exists"'s containment of
  an entry path in `Entry`. "File exists", "Include target", "Section ref target" and the containments of `SiteTarget`
  in `Site` and `SitePath` move, unchanged, to `qti/overlay-queries/sites.ts`.
- `test/gen/sites.test.ts`, which judged the host's site rows, is `test/gen/sites.db.test.ts`: PostgreSQL judges each
  of the 25 site packages against the case table and the law oracle.

## Unreleased: the database cuts each MathML number's parts, and the importer writes no cn row

- "MathML cn form" (MathML 3 §4.2.1) is a rule over queries of `Node` and `Attribute`
  (`qti/overlay-queries/mathml-cn.ts`): each `m:cn` whose content holds only text and `m:sep` is judged under its `type`
  (`real` where it writes none) and its `base` (10 where it writes none); `CnPartText` holds each part's text, cut from
  the running texts the tree folds over the `cn`'s children (`m:cn` is among `copiedTextKinds`) by `r.rest`.
  `CnCount`, the part count the law holds to `CnParts`, moves with the law from `qti/overlay-queries/expression.ts`.
- `CnPartText` is derived, no longer stored, and `MathCn` is removed: `CnCount` counts the parts of every `cn` of a
  listed type, so `MathCn`'s count, the judged `cn`s' among them, was a copy its containment in `CnCount` held to it.
  Their host builder (`import/overlays/mathml-cn.ts`), its test, the wrapper `import/overlays/mathml.ts` and the
  statements of "E1 derived" that held their rows to the tree are removed. A part's place in `CnForm` holds by
  construction (its form is read from `CnForm`), and a `cn` with a part past its type's places is refused by its count.

## Unreleased: the database walks each table cell, and the importer writes no alignment row

- "MathML maction selection", "MathML align placement" and "MathML align first" are rules over queries of `Node` and
  `Attribute` (`qti/overlay-queries/mathml-align.ts`): `AlignWalk`, a walk down each `m:mtd` that carries each element's
  state, direction and what it passes, its steps read from the closed `AlignKindClass` and `AlignPassOf`
  (`qti/mathml-align.ts`); `ActionCount`, `AlignScope` and `FirstLeaf` carry the checks.
- `MathAction`, `MathAlignScope`, `MathAlignGroup`, `MathCell` and `CellLeaf` are removed with their host builder
  (`import/overlays/mathml-align.ts`), the queries `MathActionNode`, `ScopeNode`, `CellLeafNode`, `CellChild` and
  `ScopedDir`, and the statements of "E1 derived" that held their rows to the tree.

## Unreleased: the database walks a share's dominators, and the host writes no rank

- "MathML share cycle" (MathML 3 §4.2.7, "An element may not dominate itself") reads `ShareDominator` and
  `PlacedShareDominator` (`qti/overlay-queries/expression.ts`): each element that dominates a share, found by a walk up
  from the share through its parents, an include that splices its instance in place and each share that names an
  element reached, MathML or not, beside the share's target, which none may be. A share naming the HTML element that
  holds its `m:math`, which the database accepted, is refused, as the law oracle refuses it.
- `MathRank` and `PlacedMathRank` (`qti/mathml-share.ts`) are removed, with the host's ranks, the queries
  `MathRankNode`, `MathRankStep`, `ShareRanks`, `PlacedMathRankNode`, `PlacedMathRankStep` and `PlacedShareRanks`, and
  the statements of "E1 derived" and the containments that held a rank's row and order. `placedShareRowsOf`
  (`import/overlays/mathml-share.ts`) resolves shares and takes no nodes or sites.

## Unreleased: the media policy is a leaf

- `mediaPolicy` moves, unchanged, from `qti/media.ts` to `qti/media-policy.ts`, a module that imports nothing and
  declares no schema, so an application that reads the policy (an upload's `Content-Type`, a converted file's name)
  loads no level at import. `qti/media.ts` no longer exports it: import it from `qti/media-policy.ts`.

## Unreleased: a media store computes the digest it holds bytes under

- `MediaStore.put` (`package/media.ts`) takes the bytes alone and returns their SHA-256, which it computes itself
  (`digestOf`, the one function the importer's `Media` row is read from too): `put(bytes): Effect<Sha256,
  MediaUnstored>`. The `put(digest, bytes)` form is removed, so a store can no longer be handed bytes under a digest
  that is not theirs. A host's store implements the new form.
- `package/media-laws.ts`: `mediaStoreBreaches(bytes)`, the laws every store holds (put returns the bytes' SHA-256 as
  Web Crypto computes it, get gives them back, a second put returns the same digest), for a host to run over its own
  store as pantry runs them over its folder and memory stores.

## Unreleased: one program per command

- `import`, `export` and `roundtrip` are programs of their own, each loading its engine statically:
  `qti-import` (`src/qti-import.ts`), `qti-export` (`src/qti-export.ts`) and `qti-roundtrip`
  (`src/qti-roundtrip.ts`), with the same arguments, flags, output and exit codes. `qti` (`src/cli.ts`) loads no
  engine: it prints the help of every command (`qti import --help`), `qti schema` and `qti completions <program>
  <shell>`, and refuses `qti import`, `qti export` and `qti roundtrip` as a usage error that names the program.
- The command line holds no dynamic `import()`: `withAuthorApp` (`cli/engine.ts`) takes the effect to run on the pool,
  `requireName` moves from `cli/args.ts` to `cli/engine.ts`, and `runCli` and `runMain` (`cli/run.ts`) take a
  `Program`, the command tree and the command its failures are shown as.

## Unreleased: the operator and usage copies are views

- `RoundingModeFigures` and `ToleranceToken` (`qti/overlay-queries/expression.ts`) and `UsageValueBaseType`
  (`qti/queries.ts`) are derived relations over `Attribute` and `Node`: no import writes them. `Rounding`,
  `RoundingHolds`, `RoundingFigures`, `Tolerance` (`qti/operators.ts`) and `UsageValue` (`qti/metadata.ts`) are
  removed, with the statements of "E1 derived" that held their copies. A rounding operator's `figures` or a tolerance
  value past `matchedTextBytes` is refused under "Rounding figures" or "Equal tolerance". The three are plain derived
  relations: a check over a stored one that reads a pattern does not compile at the pin (`docs/grizzle-findings.md`).

## Unreleased: no --timeout

- The command line has no `--timeout` and reads no `QTI_TIMEOUT`: a command runs until it ends or its operator stops
  it. The error kind `timeout` and the errors `CommandTimedOut`, `WriteStopped` and `WriteUnsettled` are removed.
- An export dies on rows the laws exclude: `DocumentRowCount` (`export/pages.ts`) is removed, `assembleScan` and
  `readDocument` (`model/assemble.ts`) return the document, and `exportEntries`, `exportPackage` and `documentXml`
  fail with no `AssembleError` or crust `EncodeError`.
- `QTI_PIE_MEDIA` (the command line's media store, `localMediaStore` of `package/media.ts`), `QTI_PIE_PG_SECRETS`
  (the logins' password folder, where no `QTI_PIE_PG_PASSWORD_COMMAND` is set) and `HOME` (the home folder no export
  replaces) are required, each with no default. A consumer of `localMediaStore` sets `QTI_PIE_MEDIA` itself, as
  metis's content admission (`packages/content-admission/scripts/admit.ts`) must, and so does an operator who runs
  pantry's command line through edullm's `pnpm db qti <command>`.

## Unreleased: the mapping, catalog and table copies are views

The importer writes no copy of an attribute a view reads. Breaking changes:

- `MapKey` and `LookupValue` (`qti/mapping.ts`), `CatalogId`, `HeaderToken` and `CellTable` (`qti/names.ts`),
  `AssembledCatalog` (`qti/overlay-queries/catalog.ts`) and `TableHeader` (`qti/overlay-queries/html.ts`) are stored
  derived relations, which grizzle keeps equal to their definitions over `Attribute`, `Node` and `PlacedId`: no import
  writes them, and the author role reads each whole. `CellHeaders` and `TableScope` are removed; a cell's table is
  `CellTable`'s, and a `th` no `table` holds has no `TableHeader`.
- The law "Mapping overlay" is removed, with the statements of "E1 derived" that held those copies to their sources.
  A map key or a lookup value is held to no byte bound; one past `matchedTextBytes` is refused under "Typed attribute
  value" where its declaration has a base type.

## Unreleased: one spelling of unchanged

- `importPackage`'s outcome (`import/package.ts` `Imported`) and `--output json`'s `outcome` (`schema/import.json`) say
  `unchanged`, grizzle's own name for a write that finds its package stored, in place of `no-change`. `qti import`
  still prints `unchanged`.

## Unreleased: no document store

The database holds no file's bytes: a document is its tree alone, and a media file the SHA-256 of its bytes, which a
content-addressed store holds. A package's name is one revision. Breaking changes:

- `Entry` (`qti/package.ts`) loses `content` and `digest` and gains `kind`, `EntryKind`'s `document` or `media`. A new
  relation, `Media`, holds each media entry's `digest`, which the importer states, and the law "Entry kind"
  (`alternatives`) holds every entry to exactly one `Document` or `Media` row, in place of "Document entry"'s
  `Document` ⊆ `Entry`.
- `importWrite` (`qti/logins.ts`) is removed. `AuthorApp`'s and `MediaAuthorApp`'s workloads serve `insertWrite`
  alone: a package is closed, never changed or removed. Another package under a stored name is refused.
- `importRowsOf` (`import/program.ts`) answers `media` beside `insert`: each media file's path, bytes and digest,
  which the writer puts in its store before it writes the rows.
- `importPackage` (`import/package.ts`) takes its workload's `insertWrite` alone and needs a `MediaStore`
  (`package/media.ts`). It applies its write once: a commit with no answer fails it with grizzle's `commitUnknown`,
  and importing the package again answers `unchanged` where it committed, so `CommitUnresolved`,
  `settleCommitUnknown`, `holdsPackage` and `EntryDigest` are removed.
- `exportEntries` and `exportPackage` (`export/package.ts`) read each media file from the `MediaStore` by its digest;
  `compareExported` and `compareWithRecord` are removed, and `compareRecord` (`export/compare.ts`) is
  `compareSource`, the package the import read against the export.
- The command line puts media in a folder, `QTI_PIE_MEDIA`, else `~/.local/var/qti-pie/media-store`.

## Unreleased: just grizzle

pantry's API is plain grizzle values. Breaking changes:

- `Qti` is one schema constant (`qti/schema.ts`). `qtiSchema(policy)` and `qtiLevelsOf(policy)` take no policy: a
  call with `Option.some(policy)` is a type error. `QtiSchema`, `authorAppOf`, `authorRoleOf`, `authorWorkloadsOf`
  and `exportQueriesOf` stay callable and return `Qti`'s one value.
- The package-media laws are a level, `QtiMedia` (`qti/media.ts`), stacked with `schema.extend`. The policy is data:
  `MediaType` rows (`extension`, `type`, one extension per type) in the level `QtiMediaPolicy`, which an application
  writes. `Attribute` gains three generated columns its laws read (`data_scheme`, `data_token`, `style_fetch`).
- `importRowsOf(pkg)` (`import/program.ts`) returns `{ insert, packageId }` for `importWrite`, so an application
  writes a package with its own `Db`. `importPackage` stays, built on it.
- `migrationConnection`, `loginConnection` and `primedLoginConnection` (`db/connection.ts`), and `ImportLive` and
  `AuthorAppLayer` (`db/layer.ts`), are no longer exported: the `"exports"` map lists neither module, which the
  command line and the tests alone import. `connectionServices`, `servedPathOf`, `QtiInstall`, `installFolder`,
  `readInstall`, `InstallPolicyError` and `installedPolicy` are deleted, and `QTI_PIE_QTI_INSTALL` is read nowhere.
- `db/install.ts` holds only the media policy file's schema: `MediaExtension`, `MediaType`, `MediaPolicySchema` and
  `MediaPolicy`; an extension is at most 127 characters.
- New exports: `qti/media.ts`, `import/program.ts`, `import/refusal.ts`, `vocab/laws.ts` and `db/served.ts`
  (`AuthorLogin`). `"sideEffects": false`.
- One migration, regenerated from zero: `migrations/qti/<timestamp>_sterling-standard`.
- New export: `documentScanOf(document)` (`export/scan.ts`), `documentScan`'s arms over a document term an
  application's attachment mints, unpaged: `.attach("document", (served) => documentScanOf(served.item), "array")`.
  `documentScan`'s served SQL is unchanged.
