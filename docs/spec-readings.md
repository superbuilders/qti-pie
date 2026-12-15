# Specification readings

How this repository reads QTI 3.0.1 and the languages it embeds where a specification is silent, ambiguous or split
between its schema and its prose. Every package follows these readings: the qti package when it accepts or refuses a
document, and the renderer when it renders one, so the two never disagree about the same file. Each reading is an
operator ruling. A new reading lands here by pull request, and a package that needs one asks the operator first.
The readings under "CAT 1.0" read 1EdTech's Computer Adaptive Testing 1.0 for the adaptive sections a test delivers
through an external engine.

Each reading is a bulleted list item that opens with its slug, its permanent name, in backticks inside brackets, then
its headline in bold. A reading has no number: a citation names it by its slug alone, the word reading and the
slug in backticks, so two lanes that add a reading at once each take a slug of their own and neither fights the other
over a number nor renumbers a ruling another lane or a host already cites. A new reading takes a slug no reading bears,
stands at the end, and has its entry in pantry's census (`readingEntries` in `packages/qti/src/test/alignment.ts`).
The root's `tools/reading-census.test.ts` holds the register to that form, each slug named once and every reading held
by the census, and `tools/reading-citations.test.ts` holds every file git tracks to citing a reading by a slug this
list holds.

## Validity

- [`nothing-valid-refused`] **Nothing valid is refused, except under a stated limit listed here.** Content that is valid QTI 3.0.1, including
  every language QTI embeds, is accepted, and content that is not valid is refused. The only exceptions are the
  stated limits below, each with its cause and the reading that states it, and reading `no-advisory-reading` has each say what would
  lift it. A limit not on this list is not one: a package that refuses valid content, or accepts invalid content, for
  a reason this list does not give breaks this reading. A case that is both outlandish and absent from 1EdTech's
  official example packages may sit on the list, with a sensible default recorded plainly rather than built for. The
  list licenses neither accepting what QTI bans nor refusing ordinary valid content: each limit is narrow, refusing
  only what a package cannot represent or accepting only what it cannot check, for the cause it names.

  Limits that refuse valid content:
  - **Key-text bound** (`key-text-bound`): a text a key holds is at most what the widest key it stands in leaves it,
    a text a query reads by a pattern at most what PostgreSQL's regex engine reads, and a decimal a query parses at
    most what the parse reads, one bound per kind of text, each in reading `key-text-length`'s one table
    (`packages/qti/src/qti/limits.ts`). A longer one is valid QTI the store cannot hold. An href, a target that
    names no entry and a `srcset` value meet no bound, and the served AlphaTest item whose string correct response is
    433 bytes is admitted.
  - **Element depth** (`element-depth`): at most 256 elements are open at once, the bound `@qti-pie/crust`'s reader
    keeps for pantry and plate alike (`defaultElementDepth`, as in `xmllint`). XML and QTI set no depth; the bound
    protects the recursive walks over a read tree, and nesting that deep is outlandish and absent from the official
    packages (decision 445, stated here).
  - **Href form** (`href-form`): an href, or a `srcset` image candidate's URL, that the importer reads no name from,
    such as a `%` that starts no percent-encoding, since the representation states no path for it (reading `href-resolution`).
  - Admissions by schema set: a wildcard reads an element or an attribute as a declaration of any schema set its
    kind's documents use, and an `xsi:type` as a type of any schema the grammar pins, not only its own document's set,
    so such an element is judged, and may be refused, where XML Schema would not assess it, since one grammar serves
    every schema set (readings `wildcard-global-declarations` and `wildcard-xsi-type`).
  - **Astral identifiers**: an identifier holding a character from U+10000 up, such as U+1D538, is outside
    `xs:NCName` and refused by "value domain" on both sides. XML 1.0 Fifth Edition admits characters from U+10000 up
    in names, so this refusal rests on our reading `ncname-characters` (XML Schema 1.0's NCName) and is a stated limit of ours, not a
    ban in the standard. The import still writes the derived row or the key such an identifier would have, so it also
    breaks "E1 derived" on a section identifier, "Section identifier target" or "Choice identifier key", which the law
    oracle does not raise, and the rule named first may differ. Outlandish and absent from the official packages;
    lifted by reading names from XML 1.0 Fifth Edition (reading `ncname-characters`), or by writing no row for a value outside its
    domain (decision 463, stated here).
  - **Package size** (`zip-format`): a package of more than 10,000 entries, one entry past 64 MiB once inflated, a
    package past 256 MiB inflated in all, or an entry past 1 MiB that inflates more than 100 times its stored size,
    is refused (`packageBudget`, `src/package/zip.ts`): budgets against a decompression bomb, each well past the
    corpus (99 entries, a 5 MiB file and an 11 MiB package at most) and production (a 76 MB package, a 16 MB file).
    A package with one 70 MB video is refused. Lifted by raising a budget, or by streaming an entry to its digest
    rather than holding it whole.
  - **ZIP containers** (`zip-format`): a ZIP64 archive, an archive split across disks, an encrypted entry, and an
    entry compressed by any method but store and deflate (`src/package/zip.ts`). IMS Content Packaging names a "zip"
    with no profile; these are the parts of PKWARE's APPNOTE the reader does not implement. Lifted by implementing
    each.
  - **Entity expansion** (`entity-expansion`): a document whose entity references open replacement text nested more
    than 20 deep, or more characters of it than the larger of 1,000,000 and five times the document, each reference
    counting 20 more (`packages/crust/src/dtd.ts`, libxml2's own budget). Such a document is well-formed XML; the
    budget refuses amplification ("billion laughs"), and nothing that deep or that large is in the official packages.
    Lifted only by a larger budget, which `xmllint` does not offer either.
  - **Counts** (`attribute-lexical`): a count attribute and `figures` beyond the signed 64-bit range, a limit XML
    Schema lets a processor document (reading `count-range`).
  - **PNP `xsi:type`** (`xsi-type`): an `xsi:type` on a PNP element of an AfA PNP document (an extension's content is
    its own schema's), which `@qti-pie/afa-pnp`
    does not follow; the XSD admits one that names the declared type or a type derived from it (reading
    `afa-pnp-profile`). No example the guide gives carries one. Lifted by reading the element as the named type.
  - **PNP integers** (`safe-integer`): an AfA PNP `xs:integer` beyond ±(2^53 − 1) (reading `afa-pnp-safe-integer`).
    Lifted by holding the integer as a `bigint`.

  Limits that accept content without a check:
  - MathML prose rules no structural law reads, such as the definition a `definitionURL` names, and the importer's
    `cn` and row checks that stop short of the law oracle's, where no row carries what the oracle reads (reading `mathml-validity`).
  - A complex `xsi:type` under a wildcard, which needs a general XML Schema validator, and `xs:ENTITY`, which needs
    the DTD's unparsed entities (reading `unchecked-xsi-type`); plate's text under a wildcard, open for plate's own goal (reading `wildcard-xsi-type`).
  - An external include's content, which pantry never fetches (reading `include-target`), and a fragment's `xml:lang` forms and a
    rule fragment's processing language, read in its own document until each is stated in place, and a fragment a
    located template itself includes, typed in the template's own assembly (reading `fragment-placement`). A rule fragment's types are
    its item's: every expression is typed per placement (reading `fragment-placement`), so a fragment spliced into one item is typed in
    that item, its composite expressions (rules `set-type` to `weighted-base`) and a condition reference to a record among them, and the type
    errors there that the law oracle already refused, typing the fragment in its item, the database now refuses too
    (decisions 465 and 466's limit, lifted 2026-11-20).
  - An `xi:fallback` in wildcard content, until a law holds a fallback to its parent (reading `include-fallback`).
  - An AfA PNP extension element's content, which its own schema judges under the PNP XSD's strict wildcard and
    `@qti-pie/afa-pnp` never fetches (reading `afa-pnp-profile`).
  - **Unplaced includes** (`UnplacedInclude`, `src/qti/overlay-queries/tests.ts`): an include of a valid package
    whose result no row places where XInclude's result infoset holds it is admitted and stored as written, and named
    with its cause (`UnplacedCause`), so the Delivery verdict serves an item whose assembly holds one as not
    deliverable rather than refusing the package, as QTI 3.0 Conformance §3 asks ("the applications must be able to
    ignore or remove the unsupported data"). Its placement is judged by no law. `external`: an href outside the package, whose resource pantry never
    fetches, so its assembly's IDREFs go unjudged by "Idref target", since an ID only that resource could hold is
    indistinguishable from one it lacks (reading `include-target`); `fallback`: an `xi:fallback` holder whose href names an entry
    that is no document, which XInclude replaces with the fallback's contents (XInclude 1.0 §3.2; reading `include-target`);
    `root`: a fragment rooted at a kind the composition splits by context, under a parent that admits only the split
    kind there (reading `fragment-root`); `context`: a placement under another nearest interaction than the one the fragment's
    rows are judged under (reading `fragment-placement`), which moves a verdict: the import accepts such a placement whose merged item
    breaks a law, which the law oracle, judging each merged item, refuses. Absent from the official packages; lifted
    by placing each: the fallback's children where the include stands, the split kind
    read from the include's parent, a row per placement, and, for an external include, a fetch, which an importer of
    a package does not do.
  - A name whose only readings are two numbered ones (`A.1.B.1.C` through item refs `A` and `A.1.B`, each repeatable),
    which the database cannot enumerate, since no text operation it has splits a name at a period in a query; the
    importer tells them apart (reading `numbered-reference`). Absent from the corpus and AlphaTest; lifted by the grizzle split asked
    2026-11-20.
  - A branch rule's order through a shuffle's pool that mixes in the invisible, not-kept-together root of a section
    document or fragment another document places: the blocks that root mixes in are read as one unfixed block at its
    site, so a `fixed` among them that would hold a backward pair is not read (reading `branch-rule-targets`). Absent from the corpus
    and AlphaTest; lifted by reading each placement's blocks into its placing pool.
  - A URL's syntax and a `srcset` candidate's descriptors beyond a file reference, since the URL and HTML Standards
    are living documents that no pinned source holds (reading `source-attributes`).
  - A `’` that closes a quote around a `q`, since it is as often an apostrophe (reading `quotation-around-q`).
  - A language tag's validity and a MIME type's registration, since IANA's registries are dated datasets that no
    pinned source holds (readings `language-tags` and `mime-type`).
  - A `data-ssml` whose rows a ChangeSet written without the importer states, since the database judges the rows
    and no grizzle term derives them from the attribute's text (reading `data-ssml-judgement`).
  - A QName value's prefix, an `xsi:type`'s, an SSML `role`'s and an `xs:QName` element text's, which the codec
    resolves against the bindings in scope and no law over the stored rows does, since the rows hold each element's
    own declarations and no walk of its ancestors' (reading `prefix-binding`).

  Limits that change no verdict, only the laws a refused package is found to break, and at most the rule it is named
  by:
  - Where a manifest's path breaks two laws, the refusal names the CHECK PostgreSQL judges first (reading `path-document-type`).
  - A record file (`resourcemetadata/xml`) whose root is a `cp:manifest` and whose `cp:resource` owns a LOM record
    also breaks "E1 derived", which the law oracle does not raise: the import writes a `LomResource` for the package
    manifest's resources alone, while the record that resource owns is still read, and is held to a `LomResource`.
    A learning resource type the LOM vocabulary forbids in that record also breaks "LOM learning resource type",
    which the law oracle does not raise either: it reads a type only in a record's document, and a record file whose
    root is a `cp:manifest` is none (reading `lom-learning-resource-type`). The record read so also breaks "E1 derived" on its general object
    and "LomObjectIdentifier" on its identifier, which the law oracle does not raise either. "RootOfType" refuses the
    file on both sides, since such a file's root is a `lom:lom`, though the import can name the refusal
    `lom-identifier` where the law oracle names `root-type-reverse`. Outlandish and absent from the official packages;
    lifted by reading no record a record file's `cp:resource` owns (decision 449, stated here; decision 460, on the
    learning resource type; decision 463, on the general object, the identifier and the rule named).
  - An inclusion cycle closed only by an include that may not stand for its target's root breaks "Inclusion cycle"
    in the law oracle and not in the import: XInclude still recurses through such an include (reading `inclusion-cycles`), but the
    import places a child instance only at a site that places its target. Both refuse the package under "Include
    root" (reading `fragment-root`), so the rule stays "Include root"; a cycle every edge of which is a standing include breaks
    "Inclusion cycle" on both sides. Outlandish and absent from the official packages; lifted by counting a
    non-standing include as an edge of the import's cycle (decision 451, stated here).
  - An element the grammar admits under its own parent, nested inside a forbidden element, such as a `cpx:variant`
    inside a `cpx:variant`'s metadata, binds its ID in the import, though the law oracle drops the forbidden element's
    whole subtree. An ID it duplicates then breaks "DocumentId key" beside the ancestor's "N5 admitted", which refuses
    the package on both sides, so the refusal can be named "DocumentId key", which ranks first, where the law oracle
    names another rule. Outlandish and absent from the official packages; lifted by binding only an ID whose every
    ancestor the grammar admits (decision 452, stated here).
  - An empty value, such as an item ref's or a metadata object's `identifier=""` or a branch rule's `target=""`,
    still writes its derived row in the import, which then breaks "E1 derived" (an object identifier, a test token)
    or "Branch target", which the law oracle does not raise: it leaves the value to "value domain". "Value domain"
    refuses each on both sides, though the rule named first may differ. Outlandish and absent from the official
    packages; lifted by writing no derived row for a value outside its domain (decision 463, stated here).
  - Two identifiers outside their domain that share a value, such as two resources' or two hottexts'
    `identifier="0"`, are keyed by the import, which then breaks "DocumentId key" or "Choice identifier key", while
    the law oracle reads each as no identifier. "Value domain" refuses the package on both sides, though the rule
    named first may differ. Outlandish and absent from the official packages; lifted by keying only identifiers inside
    their domain, as decision 457 (2) does for one key (decision 463, stated here).
  - A required attribute or child left unwritten, such as a selection's `select`, a variable mapping's source or
    target, a template default's expression, or a slider's lower or upper bound, writes no row in the import, while a
    containment wants one per node, so the import breaks "Test overlay", "Template default target" or "E1 derived",
    which the law oracle does not raise. "AL3 required" refuses the package on both sides, though the rule named first
    may differ. It is kin to lane NIL's "(6) the absence defaults": an absent required attribute writes no row.
    Outlandish and absent from the official packages; lifted by a law that wants the row only where the attribute or
    child is written (decision 463, stated here).
  - A second child the content model forbids, such as two expressions under a template default or two mappings under
    one declaration, also breaks a per-parent key ("E1 derived") or a typing law ("Template default type") in the
    import, which the law oracle does not raise. The reverse holds for a record's repeated field whose values write no
    base type: the law oracle raises "Record field key", while the import writes no field row. "Arity", "N7 Last" or
    "Value cardinality" refuses the package on both sides, though the rule named first may differ. Outlandish and
    absent from the official packages; lifted by keying or typing only the child the content model admits (decision
    463, stated here).
  - Under an inclusion cycle or a banned ancestor, one side reads less than the other. The law oracle drops content
    the import still reads: a test that places itself as a section loses its sections, so the oracle alone raises
    "Section identifier target", and a fragment that includes itself has its identifiers held to "value domain" by
    the import alone. A forbidden `cpx:variant`'s `identifierref` is still checked under "Idref target" by the import,
    though the oracle drops the forbidden subtree (decision 452's limit above). The reverse holds for a context
    variable in a section document, which stands only in a PCI in a rubric, where "N6 ancestry" bans the PCI: the
    import writes no reference for it, and the oracle alone raises "Context variable reference". "Inclusion cycle", "N5
    admitted" or "N6 ancestry" refuses the package on both sides, though the rule named first may differ. It is kin to
    decisions 451 and 452. Outlandish and absent from the official packages; lifted by the import dropping that content
    as the law oracle does, and by the import writing a section document's context references as the oracle reads them
    (decision 463, stated here).
  - One fragment placed in two items, once inside feedback and once outside, breaks "Adaptive feedback" in the
    import, which the law oracle does not raise: the import judges an interaction's feedback context per written node,
    not per placement, as reading `fragment-placement` judges a fragment under one nearest interaction. "Binding declared" refuses the package on both
    sides, though the rule named first may differ. Outlandish and absent from the official packages; lifted by judging
    a fragment's feedback context per placement (decision 463, stated here).
  - `xml:base` on a `cp:resource` makes the import and the law oracle attach the resource's LOM record differently,
    so one side raises "LomObjectTitle" where the other does not. Any `xml:base` on a `cp:resource` breaks "Href
    listed" on both sides, which refuses the package, though the rule named first may differ. Outlandish and absent
    from the official packages; lifted by resolving a resource's `xml:base` alike on both sides (decision 463, stated
    here).
  - Two documents that fail the codec differently, such as a binary file typed as a fragment beside a document whose
    root has no namespace, are refused on both sides, and each side names the first in manifest order, so the rule
    named moves with resource order. Outlandish and absent from the official packages; lifted by a codec precedence
    that names one rule whatever the order (decision 463, stated here).

  Limits on what the engine computes:
  - **Computation bound** (`computation-bound`): a run that computes an integer of more than 1,000,000 bits or a
    container of more than 1,000,000 values fails, `computation-bound` (`integerBitBound` and `containerMemberBound`,
    `#processing/run.ts`), so one processing run's memory and time stay bounded and the attempt stays ungraded (reading
    `failed-run-typed`); no value, NULL included, stands for its result. No integer or container as written is
    held to it (reading `engine-size-limit`). No corpus item computes near either bound; lifted by a processing budget in time and
    memory that the host gives per run.

  (2026-10-30, restated without exceptions 2026-11-03. Amended under the operator's ruling of 2026-11-07, register D1,
  to defer to this list; the element-depth limit added by decision 445; the three limits that change no verdict after
  reading `path-document-type`'s added by decisions 449, 451 and 452; the limits added by decision 463; the rule fragment limit that
  moves a verdict stated by decisions 465 and 466; the include content limit stated by decision 470; the computation
  bound stated by reading `engine-size-limit`; the filtered collection limit stated by reading `unweighted-test-variables-type` and lifted the same day; decision
  463's limit for a document whose root its type refuses lifted 2026-11-15 by pantry 80c970baf, a section ref placing
  its target only where its root is a test's or a section's (`assembledRoots`); the assembly limit and the external
  include stated by reading `include-before-judgement`, both withdrawn 2026-11-18 with plate's package checker; the include limits that
  refused valid content, fragment context, include root, an IDREF beside an external include, include content and
  include fallback, lifted 2026-11-20 under the lead's J1 ruling by lane PANTRY-CONFORM: each such include is
  admitted, and named by `UnplacedInclude` where pantry cannot place it.)

- [`mathml-validity`] **MathML validity is the MathML 3 Recommendation**: its RelaxNG schema and its prose rules, not only the MathML XSD
  that QTI's schema imports. MathML that breaks a rule of the Recommendation, such as an operator applied to the wrong
  number of arguments or a piecewise expression with two `otherwise` parts, is invalid even when the QTI XSD accepts
  it.
  (2026-11-02.)
  Where the RelaxNG and the XSD differ, the RelaxNG, the normative schema, is followed in both directions (2026-11-05,
  with §2.1.5.1's notation below). The two were compared on 2026-11-05 (the RelaxNG at
  https://www.w3.org/Math/RelaxNG/mathml3/): their attributes agree name for name, use and type, and their content
  models differ in exactly the cases below. MathML's own rules are enforced where they are unambiguous:
  - the RelaxNG's two element interleaves, `bvar` (one annotated variable and at most one `degree`, in either order,
    `mathml3-content.rnc` line 23) and `piecewise` (at most one `otherwise`, anywhere among its pieces, line 60), which
    the XSD widens to repetitions;
  - `interval` among the qualifiers: the RelaxNG's `DomainQ` is `(domainofapplication|condition|interval|(lowlimit,
    uplimit?))*` (line 41), and trang drops `interval` from it ("Ambiguous content model altered (interval)",
    `mathml3-content.xsd` line 92). So in `apply` and `bind` (lines 29 and 31), `lambda` (103), `set` and `list` (230
    and 231) and `vector`, `matrix` and `matrixrow` (325 to 327) an interval a qualifier follows is a qualifier, and an
    interval is otherwise an argument;
  - `annotation-xml` holds `(MathExpression|anyElement)*` (`mathml3-common.rnc` lines 59 and 61): any number of
    children, no text, each a math expression or an element in a namespace other than MathML's. The XSD's one lax
    element ("content model altered for libxml (annotation-xml)", `mathml3-common.xsd` line 42) is set aside. A QTI
    element directly inside is still read by its declaration, as reading `qti-in-annotation-xml` reads the wildcard;
  - `semantics` is a content expression: the RelaxNG's `ContExp` names `semantics-contexp`, whose first child is a
    content expression (`mathml3-strict-content.rnc` lines 14 and 23), and the XSD drops it ("Ambiguous content model
    altered (ContExp)", `mathml3-strict-content.xsd` line 8). So a `semantics` stands wherever a content expression
    does, and there its first child is one. A bound variable's `semantics` is `semantics-ci` (line 20), whose first
    child is `ci` or another of its own, in the XSD as in the RelaxNG;
  - `math` is MathML's one root: the RelaxNG's only start pattern is `math` (`mathml3-common.rnc` line 15), and §2.2
    says "All other MathML content must be contained in a math element … it is an error for one math element to
    contain another". The XSD declares every MathML element globally, so its lax wildcards admit a bare `m:mi`. Here a
    wildcard admits no MathML element but `math`, and no `math` sits inside another. With `anyElement`, this bars
    MathML anywhere inside foreign content in `annotation-xml`;
  - the notation types of §2.1.5.1 over the XSD's: `unsigned-integer` is "a string of decimal-digits",
    `positive-integer` one "not consisting solely of "0"s", `integer` "an optional "-" (U+002D), followed by a string
    of decimal digits", and `number` "an optional prefix of "-" (U+002D), followed by an unsigned number", an unsigned
    number being "a string of decimal digits with up to one decimal point (U+002E)". The XSD types them
    `xs:unsignedLong`, `xs:positiveInteger`, `xs:integer` and `xs:decimal` (`mathml3-presentation.xsd` lines 93, 133,
    96 and 99, as `mathml3-presentation.rnc` does at lines 60, 75, 61 and 62), which admit a `+`, and `-0` for the
    first (reading `unsigned-sign`), where §2.1.5.1 says "An explicit plus sign ('+') is not allowed as part of a numerical value
    except when it is specifically listed in the syntax". A value meets both, so `length`, `columnspan`, `rowspan`,
    `selection`, `position`, `shift`, `index` and `scriptsizemultiplier` take the notation's lexical space within the
    type's bounds, whitespace collapsed as the type collapses it (§2.1.5.1 asks only that outer whitespace "should be
    avoided"): `scriptsizemultiplier="+0.5"` is refused, and `-0.5`, `.5` and `5.` are admitted. `scriptlevel`, of the
    XSD's `m:integer` too, keeps its sign, because its own row states `( "+" | "-" )? unsigned-integer` (§3.3.4.2). A
    content `cn`'s `base`, which the XSD leaves untyped and the RelaxNG types `text` (`mathml3-content.xsd` line 18,
    `mathml3-content.rnc` line 34), "is a base 10 positive integer giving the value of base in which the text content
    of the cn is to be interpreted" (§4.2.1.3), so it takes `positive-integer`'s notation over the XSD's
    `m:positive-integer`, whitespace collapsed likewise: `base="16"` and `base=" 2 "` are admitted, and `base="+10"`
    and `base="0"` refused. "The base attribute should only be used on elements with type "integer" or "real"" is
    advice and is not read;
  - `mscarries` is not the last element of an `mstack` or `mlongdiv`: "It is an error for mscarries to be the last
    element of an mstack or mlongdiv element" (§3.6.5.1);
  - a `bind` holds at least one `bvar`: "a non-empty list of bvar elements denoting the bound variables" (§4.2.6.1);
  - qualifiers appear in the order "bvar, lowlimit, uplimit, interval, condition, domainofapplication, degree,
    momentabout, logbase" (§4.3.3), and a `condition` only after a `bvar`: "condition qualifiers always contain
    instances of the bound variable, and thus require a preceding bvar" (§4.3.3.1);
  - `selector` takes at least one argument ("It accepts one or more arguments", §4.4) and `partialdiff` without a
    `bvar` two;
  - an `maction`'s `selection` names one of its children: "If the value specified is out of range, it is an error"
    (§3.7.1.1);
  - an `mglyph` is accepted with or without `src`, `alt` and `index`. The Recommendation states the two as an
    unenforced recommendation: "Note that the src and alt attributes are required for correct usage in MathML 3,
    however this is not enforced by the schema due to the deprecated usage described below" (§3.2.1.2). Appendix A's
    `mglyph.attributes` makes `src` and `alt` optional and `mglyph.deprecatedattributes` makes `index` optional, so
    pantry refuses none of them (operator decision 327);
  - an `maligngroup` inside a table cell stands only where §3.5.5.2 lets it (an `mrow` or `mstyle` that changes no
    direction, `mphantom`, `mfenced`, the selected child of an `maction`, `semantics`) and the cell's first complete
    element is a group, while a group outside a cell is ignored and an `mrow dir="ltr"` in an LTR formula is no change
    of direction (decision 321);
  - a `share`'s `#id` names an element of its document, and no element dominates itself: "An element may not dominate
    itself" (§4.2.7);
  - `cn`'s content has the form its `type` implies (§4.2.1: integer, real, double, hexdouble, e-notation, rational,
    complex-cartesian and complex-polar; every other type is text), split at `m:sep`, with digits read in `base` from 2
    to 36;
  - `xref` names an `id` of its document, an `xs:IDREF`;
  - a MathML element whose RelaxNG content is `empty` (`mspace`, `mglyph`, `none`, `mprescripts`, `malignmark`,
    `maligngroup`, and the empty Content MathML elements) admits whitespace-only text. §2 says "The RelaxNG Schema is
    normative", RELAX NG matches a whitespace-only text against `empty`, and QTI's bundled XSD, whose empty types
    refuse it, is set aside here (decision 321: "MathML's own schema wins where QTI's bundled copy is stricter
    (accept)"). `<m:mspace> </m:mspace>` is accepted; text other than whitespace stays refused;
  - each operator's argument count under `apply`, by its class (MathML 3 §4.1.5, §4.3.4.5 and §4.3.4.6), for an
    `apply` that holds no qualifier but its operator's own. `moment` is left out, because the Recommendation's own
    example (§4.4.8.6) applies it to five arguments.

  The Recommendation's prose rules this package does not check are these, each a recorded limit (reading `no-advisory-reading`), with
  its cause and what would lift it:
  - `indenttarget` naming an element (§2.1.5.1's `idref`, "an identifier referring to another element within the
    document"; §3.2.5.2.3, "it must appear before being referenced"): the RelaxNG types it `text` and the XSD
    leaves it untyped. Reading it as `xs:IDREF`, as `xref` is read (`mathmlXrefReading`), would put it under Idref
    target;
  - the cells a `rowspan` or `columnspan` covers, which "must be omitted" (§3.5.4.2): a count of a row's cells
    against the spans above it, which no law states;
  - a space inside an `mpadded` length, "Formally, spaces are not allowed within these values" (§3.3.6.2), where
    both schemas' `mpadded-length` admits one: a notation reading, as §2.1.5.1's above, would lift it;
  - `mglyph`'s `src` and `alt`, "required for correct usage in MathML 3" though "not enforced by the schema due to
    the deprecated usage" (§3.2.1.2.2): the deprecated `fontfamily` and `index` form leaves them out;
  - the rules that turn on what an expression means: a `sum`'s or a `product`'s last argument "must be a function"
    where no bound variable is given (§4.4.6.1, §4.4.6.2), the coordinate names of `divergence`, `grad`, `curl` and
    `laplacian` "must be provided as bound variables" where the functions are defined implicitly (§4.4.4.4 to
    §4.4.4.7), and `definitionURL` and `cd` naming a definition (§4.2.3). No structural law reads a meaning.

  The importer's checks of some of the rules above stop short of the law oracle's in these cases, each a known limit
  (reading `no-advisory-reading`), with its cause. Where the two differ the database may judge a document otherwise than the oracle does:
  - formerly, a `cn` whose parts the database counted but did not read: one whose content held an element other than
    `m:sep` or an entity reference, or whose `base` was outside 2 to 36, had only its part count judged, and its
    `double` and `hexdouble` parts went unread under such a `base`, which the oracle's "MathML cn form" reads in any
    base. (Amended 2026-12-11: admission's judge reads a `cn` as the oracle does, part by part, `cnPartsOf` and
    `cnPattern` in `#qti/grammar/judge-rules.ts` beside `cnPartsOf` in `src/test/oracle.ts`, so the two no longer
    differ here.)
  - a cell's alignment where the database and the oracle read the tree differently
    (the database's walk, `src/qti/overlay-queries/mathml-align.ts`,
    `contentOfCell` and `placeOfGroup` in `src/test/oracle.ts`): an empty `m:mtd` nested in a cell is a cell of its
    own with no leaf, where the oracle counts it a leaf of the outer cell; a `dir` that is neither `ltr` nor `rtl`
    (HTML's `auto`) is no direction and the cell's root takes the nearest ancestor's `ltr` or `rtl`, where the oracle
    compares the raw nearest written `dir`. A non-integer or negative `selection` is refused by the database under
    "MathML maction selection" and the attribute domain, where the oracle skips it, a difference of the law's name
    only;
  - formerly, a `share` cycle that crosses a foreign element, as a share naming the HTML element that holds its
    `m:math` does: the host's `MathRank` rows ended at the nearest `m:math`, so the database did not follow the cycle,
    where the oracle's "MathML share cycle" follows each child. (Amended 2026-12-01: the database walks up from each
    share through every element that dominates it, `ShareWalk` and `PlacedShareWalk` in
    `src/qti/overlay-queries/expression.ts`, MathML or not, and refuses a share its target dominates, as the oracle
    does; the host writes no rank.)

  Every other normative sentence of chapters 2 to 4 is one of the laws above, the content models and value domains of
  the XSD under this reading's edits, or binds a processor rather than a document (§2.3). (Listed 2026-11-06 by
  RV seat I, on the review of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)

## Scope of names and references

- [`ssml-document-is-fragment`] **In SSML, "the document" is each `speak` fragment.** An item may hold several `speak` fragments. SSML's rules
  that speak of the document (a `mark` name defined once, `startmark` and `endmark` naming a defined mark, a `lookup`
  naming a `lexicon`) apply within one fragment. Two fragments may each define `mark name="a"`. A reference from one
  fragment to a mark or lexicon in another does not resolve. (2026-11-03.)
  A `mark` name may repeat within a fragment. Only a `startmark` or `endmark` must name a mark defined once in its
  fragment (SSML 1.1, §3.1.1.1).
  A name is an `xsd:token` (`mark`'s `name`, `speak`'s `startmark` and `endmark`, SSML 1.1 §3.3.2 and
  `synthesis-nonamespace.xsd`), whose whiteSpace is `collapse` (XML Schema Part 2, §4.3.6), so names are compared by
  their collapsed value: `startmark="a  b"` names `<mark name="a b"/>`, and two marks named `a b` and `a  b` define
  one name twice. (Names compared collapsed, decided 2026-11-06 by RV seat I, on the review of PR #46, under
  Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`prefixed-variable-references`] **Prefixed variable references** (`ITEMREF.N.VAR`) are valid in a test's pre-conditions and branch rules as well as
  in its outcome processing, as QTI's information model and 1EdTech's own examples use them. (2026-11-03.) (Restored
  2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port needs implemented
  exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of
  tests.)

- [`section-document`] **A section document** may hold prefixed references and `section-identifier`. They resolve once for each test that
  includes the section, not once for the section on its own. (2026-11-03.) (Restored 2026-11-20 by lane IMPL-TESTS: the
  owner ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no
  valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

## Foreign content

- [`nested-root-in-wildcard`] **A QTI root, processing root or manifest global nested inside wildcard content** (where QTI admits elements from
  any namespace under lax validation) is valid. It is kept as foreign content like any other element: it is not
  refused, and it is not read as QTI. (2026-11-03.)

## Typed values

- [`text-nfc`] **Every text value is in Unicode Normalization Form C: a learner's answer, a grader's feedback
  and a CAT engine's free text are read as their NFC, and an identifier or a LUID in another form is refused.**
  QTI says nothing of normalization; grizzle's CHECK on every stored text column refuses a text in no NFC, so a
  text from outside is either normalized where it is decoded or refused there. processing's `Text`, the type of
  every string, identifier and URI value, is NFC by construction (`textOf`), plate's `PostedResponses`
  normalizes each posted text, and the ledger's `feedbackOf` and CAT's free text readers normalize theirs, so a
  response typed or pasted in another form (a decomposed accent, as macOS pastes it) is scored, matched,
  measured and stored as its NFC, which can be shorter or longer than what was posted; a case-insensitive
  comparison compares folds normalized again. A response identifier, a record's field name, a CAT QTI
  identifier and an engine's LUID are opaque, so one in another form is refused, never rewritten. Known gap: an
  `xhtml` Extended Text answer is normalized as one string, so a text node whose first character is U+0338
  COMBINING LONG SOLIDUS OVERLAY composes with the `>` before it into U+226F, and the markup no longer reads;
  closing it needs plate's XHTML escaping and reader to carry a numeric reference for a leading combining mark.
  (Lane REPIN-5, 2026-12-11, on the coordinator's ruling.)

- [`typed-value-whitespace`] **A typed value in element text is trimmed; in an attribute it is collapsed; a string is read in its own type's
  whitespace class.** A typed value written
  as element content (`qti-value`, `qti-base-value` and the like) has its outer whitespace read as formatting,
  not meaning, because authoring tools and pretty-printers indent and wrap element content. It is read with
  outer whitespace removed for every non-string base type: `" completed "` is the identifier `completed` and
  `" true "` is `true`. For base type string, whitespace is part of the value and is kept, as the text's type reads
  it: `qti-value` is a `ValueDType`, an extension of `xs:normalizedString` (the ASI XSD, line 34905), whose
  `whiteSpace` is `replace`, so each tab, line feed and carriage return in it is a space and nothing is trimmed
  (XML Schema 1.0 Part 2, §4.3.6); `qti-base-value` is an `xs:string`, kept as written. pantry's codec stores an
  element of a `replace` type, `qti-value` and `ud:value` among them, as that normalized value, so the database,
  plate and the grader read one value, and its export writes it back; every other text is stored, and round
  trips, byte for byte. Where the XSD types a typed-value attribute as a string, the value is still a value of
  its declaration's base type, whose simple type fixes its whitespace facet: every atomic type but `string` has
  `whiteSpace` `collapse` (XML Schema 1.0 Part 2 §4.3.6: "For all atomic datatypes other than string (and types
  derived by restriction from it) the value of whiteSpace is collapse and cannot be changed by a schema
  author"), so such a value is read collapsed, its XML whitespace at either end removed and each inner run one
  space: `map-key=" 3 "` is the integer 3 and `target-value=" true "` is `true`, admitted, and "Typed attribute
  value" judges the collapsed text, as plate and the grader read it. The attributes this covers are exactly
  these: `map-key` of a map entry (`xs:normalizedString`); a match table's and an interpolation table's
  `default-value` (`xs:string`); and their entries' `target-value` (`xs:string`, and reading `match-table-target-value`'s).
  Where the value is of base type string, as for a `map-key` or `target-value` of a string variable, its
  whitespace is part of the value and is kept, in its type's class: a `map-key`'s tabs, line feeds and carriage
  returns are spaces (`replace`), a `target-value`'s and a `default-value`'s are kept as written. An attribute the XSD itself types is read as the XSD
  reads it, outer whitespace collapsed, under reading `nothing-valid-refused`: `normal-maximum` (`NonNegativeDoubleDType`),
  `max-choices` (`xs:nonNegativeInteger`), and the typed-value attributes the XSD types `xs:double`, which are
  `mapped-value` of a map entry and of an area map entry; a mapping's and an area mapping's `lower-bound`,
  `upper-bound` and `default-value`; an interpolation table entry's `source-value`; and the usage-data
  mapping's `defaultValue`, `lowerBound` and `upperBound` and its `ud:mapEntry` entries' `mappedValue`
  (XML Schema 1.0 Part 2 §4.3.6: `xs:double`'s `whiteSpace` is `collapse`, fixed), so `mapped-value=" 1 "` maps
  to 1. Free-text attributes such as `title` or `label` keep their text as written, spaces included. The split
  is a ruling because QTI's schema types the text of `qti-value` as `xs:normalizedString`, of `qti-base-value`
  as `xs:string`, and of the string-typed attributes above as strings, never as the value's base type, and its
  information model lists each base type's values without saying how written text maps to them. The XSD's own
  whitespace class decides a string value (above); what it leaves open, outer whitespace around a value of
  another base type, the operator rules here. (2026-11-04; the `xs:double` attributes
  moved to the XSD's reading on 2026-11-15 by lane R0-EXPR, survey row RQ-m, under Bjorn's standing ruling
  that the specification wins: the XSD types them, so refusing them padded refused valid content. Restated
  2026-11-20 by lane PANTRY-CONFORM, SV-VALUE-01: the earlier text called the specification silent on a string's
  whitespace and kept tabs and line breaks, but the XSD types `qti-value` and `map-key` `xs:normalizedString`, so
  they are replaced. Amended 2026-11-20 by the lead's ruling, lane PANTRY-CONFORM: a typed value padded in such an attribute was
  refused as written; the base type's simple type collapses it, so it is admitted and read collapsed.)

- [`typed-value-one-reader`] **Admission and plate read a typed value through one reader, so no value admission
  keeps is one plate refuses.** A `qti-value` of a declaration's `qti-correct-response` or `qti-default-value` is
  a value of the declaration's base type (§7.46, Value; §8.14, BaseTypeEnum), or, in a record, of the base type
  the value writes; a `qti-map-entry`'s `map-key` is a value of its response's. processing's `readTypedText` and
  `readTypedAttribute` (`@qti-pie/processing/lexical.ts`) are that law, under reading `typed-value-whitespace`:
  pantry's admission refuses a document whose value either refuses ("Typed value", `typed-copy`; "Typed
  attribute value", `attribute-lexical`), and plate's model reads every such value through them. An empty
  `qti-value` is NULL of a string (§2.2.2) and no value of any other base type, so an empty `qti-value` in an
  identifier's correct response is refused at admission, where plate refused it before (606 of 96,642 converted
  TimeBack items). A file has no lexical form, so no `qti-value` of a file declaration is admitted. A
  declaration that writes no base type, or one outside the list, types none of its values: the grammar judges its
  `base-type`. (Lane PLATE-ADMIT-AGREE, 2026-12-11.) processing's compile reads each such value through the same
  reader and refuses one that reads as none (`attribute`), so a document admitted with it (QTI-service's ruling for
  LOAD: admission takes every TimeBack item) is stored and never served for credit, as upstream's compile refused
  it. (Lane HC-READINGS, 2026-12-11.)

- [`plate-details-admission`] **Admission keeps plate's disclosure pair only where plate reads it, by plate's own
  law; a pair in an interaction's prompt is refused.** The pair (`div.plate-details` led by `div.plate-summary`,
  read by plate as HTML's `details` and `summary`) is valid QTI wherever a `div` is, but plate renders a document
  only where every use of its classes is a lawful pair, and leaves any other unchecked (reason `plate-details`).
  pantry's admission refuses such a document under the strict subset's rule `plate-details`, judged by
  `strayDetailsOf` of `@qti-pie/plate/stray-details` over the tree plate reads from the same canonical text, so
  the two never disagree. QTI 3.0.1's XSD admits `div` and `details` in a prompt (`PromptDType`), yet a pair
  there is refused: plate names an interaction's control group by its prompt (`aria-labelledby`), and a
  disclosure in the prompt puts a control, its summary, inside the text that names the interaction, and hides
  its body from that name while closed (accessible name computation, steps 2A and 2F), so the converter writes
  the pair before the interaction. (Lane PLATE-ADMIT-AGREE, 2026-12-11, on a Neon review; 79 of 96,642
  converted TimeBack items held a pair in a prompt.)

## Where QTI's own documents conflict

Where QTI's own documents conflict, the information model wins over the XSD, with the implementation guide's examples
as supporting evidence.

Each reading below names the document it follows and the one it sets aside, so a later 1EdTech erratum can be checked
against it. A reading that is not an information-model-over-XSD case says which document it follows instead and why.

- [`match-table-target-value`] **A match table entry's `target-value` is a value of the outcome's base type.** The XSD, and the information model's
  own attribute table for the entry, type `qti-match-table-entry/@target-value` as one of the base-type names
  (`boolean`, `directedPair` and so on). The information model's description of the same attribute calls it "the target
  value that is used to set the outcome when a match is found", as an interpolation table entry's `target-value` is,
  and the implementation guide's own examples write numbers there (`0.5`). This follows the information model's
  description and sets aside the XSD and the attribute table that matches it, with the guide's examples as supporting
  evidence: the base-type-name reading would make 1EdTech's examples invalid. (2026-11-04.) Checked 2026-12-01
  with `xmllint --schema` against the 3.0.1 XSD (`imsqti_asiv3p0p1_v1p0.xsd`): a test whose integer
  outcome declares `<qti-match-table default-value="1"><qti-match-table-entry source-value="37" target-value="7"/>`
  fails strict validation ("The value '7' is not an element of the set {'boolean', 'directedPair', ..., 'uri'}", the
  enumeration facet), the same entry with `target-value="integer"` validates, and the same mapping as
  `<qti-interpolation-table-entry source-value="37" target-value="7"/>` validates (`xs:string`). So content that a
  strict validator must also accept writes a numeric lookup as an interpolation table; this reading still grades a
  match table's numeric targets.
- [`schematron-intent`] **The Schematron's rules are read by their intent, not their text.** QTI's Schematron has rules that cannot do what
  they say: misspelled element names, rules that omit an ancestor, base-type tests that run against any declaration in
  the document instead of the one the content is bound to, an inline-choice rule whose test can never fail, a media
  rule that rejects `max-plays="0"` (unlimited), and a test of `@templateIdentifier` where the attribute is
  `template-identifier`. Each rule is implemented as its intent states it, over the bound declaration and the real
  ancestors, and the Schematron's text is not copied. This follows the intent that the information model's prose states
  for each rule and sets the Schematron's text aside, because a rule that never fires or always fails is a defect, not
  a requirement. (2026-11-04.)
  The Schematron's two ARIA role rules bind, as its extension-attribute lists do (reading `extension-attribute-lists`). The ASI binding says "5.
  The Schematron Rules. This Section is NORMATIVE" (`bind.txt` lines 431722 to 431724), and that its section 5.3, The
  Explicit Rule Definitions, is "the set of schematron rules used to enforce the features of the Information Model that
  are otherwise not enforced in the XSD" (lines 432272 to 432274). Its first rule set, `RULE_SET_ARIA_ROLES_1`
  (section 5.3.1, embedded in the ASI XSD at line 21870), states two rules, and each is stricter than the XSD, so it is
  the rule (readings `normal-maximum-positive` and `rubric-view-list`):
  - RULE ARIA ROLE 1a: "The 'source' tag must not have an ARIA role attribute" (`count(@role)=0`). The XSD declares an
    optional `role` on `source`. A `source` that carries one is refused under `attribute-admission`: the extension
    lists cover `source`, so reading `extension-attribute-lists` leaves it no open name in no namespace that could admit it;
  - RULE ARIA ROLE 1b: "The 'h1' tag may have an ARIA role value of 'heading' or 'tab' or 'presentation' only". The XSD
    lists 74 ARIA roles for `h1`'s `role`, as for every other element's. An `h1`'s `role` other than those three is
    refused under `attribute-lexical`, compared as written, as the rule's test and the XSD's `preserve` compare it.
    `h2` to `h6` keep every role the XSD lists.

  Both rules hold by the element's name, so an `h1` or a `source` that an `xsi:type` governs is held to them too
  (reading `governing-type`). Main enforced both, as `AriaRoleH1` and `AriaRoleNotSource` at 2b276d76. These rules were set aside on
  2026-11-05, under the ruling that attributes follow the XSD exactly. Bjorn's ruling of 2026-11-06, to take
  Aiden's review of PR #46, withdrew that ruling wherever a normative source is stricter than the XSD, and Aiden ruled
  on 2026-11-06 that both rules come back, normative where the binding's Schematron states them. No corpus package
  carries a `role` on `source` or on `h1`, so no verdict moves. (Aiden's ruling of 2026-11-06, under Bjorn's
  ruling of that day; from RV seat X.)
  The Schematron's extension-attribute lists bind, read by their intent as reading `extension-attribute-lists` states.

- [`aria-keyshorts`] **On the empty element families the attribute is `aria-keyshorts`, and `aria-keyshortcuts` is refused there.**
  The information model gives the eleven classes over ARIABaseEmpty (`br`, `col`, `hr`, `img`, `source`, `track`,
  `qti-associable-hotspot`, `qti-end-attempt-interaction`, `qti-gap`, `qti-hotspot-choice` and
  `qti-text-entry-interaction`) the characteristic `aria-keyshorts` (section 7.1.44, "Description of the
  "aria-keyshorts" characteristic for the "ARIABaseEmpty" class"), the XSD declares `aria-keyshorts` and no
  `aria-keyshortcuts` on them, and the Schematron's attribute allow-list of each of those eleven elements names
  `aria-keyshorts` alone, while its rules of every other element name `aria-keyshortcuts` alone (the 3.0.1 ASI XSD's
  embedded Schematron: 11 rules and 104 rules). The three normative texts agree, so the spelling is the
  specification's, misspelt or not: on the eleven, `aria-keyshorts` is admitted and `aria-keyshortcuts` refused as an
  attribute their declarations and the Schematron do not name (reading `extension-attribute-lists`), and every other element admits
  `aria-keyshortcuts` alone. ARIA's own spelling is a rendering matter: plate writes the eleven's `aria-keyshorts` as
  HTML's `aria-keyshortcuts`, so a screen reader announces it. This binds pantry and plate. No corpus document writes
  `aria-keyshortcuts` on an empty element, so no verdict moves. This is not a case of documents in conflict. (Stated
  2026-11-04, when both spellings were accepted; amended 2026-11-20 by lane PANTRY-CONFORM, SV-READ-06: the
  information model's characteristic table names `aria-keyshorts` alone, so the second spelling was admitted on no
  normative text.)
- [`pci-secondary-configuration`] **A PCI's secondary module configuration is `secondary-configuration`.** The implementation guide calls the
  attribute `fallback-configuration`. The XSD and the information model call it `secondary-configuration`. This
  follows the XSD and the information model, which agree, and sets aside the implementation guide, so a document that
  writes `fallback-configuration`, as an item in 1EdTech's PCI example package does, is refused. The guide is the
  document that disagrees with both normative definitions. (2026-11-04.)
- [`companion-material-names`] **Companion-material names are lowercase.** The implementation guide's examples write `Basic`, `Standard`,
  `Scientific` and `Graphing`, and the elements `qti-rule-system-SI` and `qti-increment-US`. The XSD and the
  information model write them in lowercase (`basic`, `qti-rule-system-si`, `qti-increment-us`). This follows the
  information model and the XSD, which agree, and sets aside the guide's examples, which are invalid against both.
  (2026-11-04.)
- [`data-attribute-name`] **A `data-*` attribute name is `data-[a-z0-9_.-]+`, with no namespace.** The information model states the name
  twice, both normatively (section 7.11, DataHTML5Extension): its prose says the name "starts with the string
  'data-', has at least one character after the hyphen, is XML-compatible, and contains no uppercase ASCII letters",
  and its `pattern`, "the regular expression for the name of the attrubute", is `(data-)[a-zA-Z0-9_\-\.]+`. The prose
  bars upper case, which the pattern admits, and the pattern bars every character outside ASCII letters, digits, `_`,
  `-` and `.`, such as `é` and `·`, which "XML-compatible" and HTML's custom data attribute rule admit. Where two
  normative sources differ the stricter is the rule (readings `normal-maximum-positive` and `rubric-view-list`), and each is the stricter on one point, so a
  name holds to both: `data-x`, `data-a.b-c` and `data-_` are valid, and `data-A`, `data-`, `data-é` and `data-x·y`
  are
  not. The XSD admits any attribute from any namespace and the Schematron checks only the `data-` prefix, both looser,
  and both are set aside. (2026-11-04; narrowed 2026-11-06, decision 324; restored 2026-11-07 by the Mind on audit
  b61b8f14's A4, the information model's pattern being normative: `data-é` and `data-x·y` are refused again.) Pantry
  holds this over its stored rows, not only when it reads a document: an attribute stored as a
  `data-*` attribute has a name in this form, an attribute in no namespace stored under no other class on an element
  that is not foreign does not begin `data-`, and a `data-` name an element's type declares as its own attribute
  (`data-catalog-idref`, `data-ssml` and the other seven of the ASI XSD) is that attribute there and never a `data-*`
  attribute. The name's length is bounded only by the storage limits reading `key-text-length` tabulates.
- [`text-entry-idrefs`] **A text-entry interaction's `response-identifier` and `string-identifier` are `xs:IDREF`s, as the XSD types them.**
  The XSD, and the information model's attribute table for this interaction, type both as `xs:IDREF`
  (UniqueIdentifierRef). A response declaration's `identifier` is `UniqueIdentifierDType`, a restriction of `xs:ID`
  (line 30814), so each reference resolves to the declaration it names, as the information model describes, and an
  element `id` equal to a response identifier is a duplicate ID and invalid. This follows the XSD exactly. _(Restated
  by Bjorn, 2026-11-05: the earlier reading's premise, that a response declaration's identifier is not an `xs:ID`,
  contradicted both XSDs.)_
- [`variable-identifier-ref-idref`] **A `variable-identifier-ref` is an `xs:IDREF`.** The XSD types `variable-identifier-ref` as
  `UniqueIdentifierRefDType`, an `xs:IDREF` (lines 24140 and 30152), which must match an `xs:ID` in the same
  document, and the information model's attribute table types it the same way, `UniqueIdentifierRef` (§4.5.11).
  Its description, "the identifier for an external variable that will be used to provide the external scoring
  value", is no type, and both normative sources type it an IDREF, so a dangling one is refused under "Idref
  target". (2026-11-04; restated 2026-11-20 by lane PANTRY-CONFORM, SV-READ-03: the earlier reading set the XSD and
  the attribute table aside on the description alone and read it as an NCName, which admitted a dangling
  reference.)
- [`normal-maximum-positive`] **`normal-maximum` is greater than zero.** The information model's prose says `normal-maximum` is positive. The
  XSD's type allows zero. This follows the information model and sets the XSD aside, because a normal maximum of zero
  cannot normalize a score, and where two normative sources differ the stricter one is the rule a valid document must
  meet. (2026-11-04.)
- [`score-above-maximum`] **No run of an item's response processing sets SCORE above its maximum, decided in exact
  arithmetic.** SCORE's `normal-maximum` bounds the item's credit (§5.108), and a grade already refuses a SCORE past it.
  The compile bounds SCORE over every path of the processing, each branch taken or not (one whose test is the literal
  `true` always, one whose test is `false` never), each exit joining the bound,
  in exact rational arithmetic: a number literal names the double it reads as and may mean any real that rounds to
  that double, so SCORE's bound sums the least such reals, `qti-sum` of SCORE and literals adds them, and anything
  else (a mapping, another outcome) leaves SCORE unbounded and the law silent. An item whose bound exceeds the most
  its maximum may mean is refused `undeclared-scoring`. Nine ninths written `0.1111111111111111` (which float
  addition takes to 1.0000000000000002), five fifths written `0.2` and thirteen thirteenths written
  `0.07692307692307693` each stay within 1, as TimeBack graded them; three ones do not. The run's score bound judges
  SCORE the same way: each set of SCORE carries the least real it may stand for (literals, SCORE, numbers and their
  sums as the law reads them; any other expression its value as computed), and a SCORE past the maximum whose least
  real is within the most the maximum may mean is full credit, SCORE kept as computed, so an item the law admits
  never fails the bound by float addition (nine ninths summing to 1.0000000000000002 grade full). (QTI-service's ruling for LOAD; lane HC-READINGS, 2026-12-11.)
- [`key-short-under-repair`] **An item whose processing a repair of its shape wrote, and whose own key earns less
  than full credit or which declares no key, is refused.** Upstream's reader could not read such a processing (`qti-response-rule`, a
  `qti-response-then` or `qti-response-if` out of place, a bare response rule, a `qti-correct` with no identifier)
  and refused the item, so a key graded short there is no grade upstream gave, and a child's correct key graded 0
  would be worse than none. Whether a shape repair wrote the processing is a fact of the version's record, not of
  its tree, so the caller holding the record decides it with the compile's own `key-short` warning, or with the
  item's declaring no key (no correct response and no mapping entry above 0), where every answer scores 0
  (`keyGradedUnderRepair`, `undeclared-scoring`); an item with no such repair, or whose key earns full credit,
  compiles as it does. (QTI-service's ruling for LOAD, amended; lane HC-READINGS, 2026-12-11.)
- [`rubric-view-list`] **A rubric block's `view` list has at least one view; an outcome declaration's may have none.** The information
  model
  gives an item's rubric block's `view` (section 5.120.2) and a test's (section 5.160.1) the multiplicity [1], "A list
  from an enumerated value set", and an outcome declaration's `view` (section 4.5.4) the multiplicity [0..1]: "If no
  view is specified the outcome is treated as relevant to all views." The XSD admits an empty list on all three. This
  follows the information model, with the stricter source deciding where both are normative: a rubric block's `view`
  holds at least one view, and an outcome declaration's keeps the XSD's list, an empty one included
  (`specReadings`, `src/grammar/attributes.ts`). (2026-11-04; its headline narrowed to the rubric blocks on
  2026-11-19 by lane VALIDGONE under DECISIONS 56, which pantry already read so; no verdict moves.)
- [`order-min-choices`] **An order or graphic-order interaction's `min-choices`, where written, is from 1 to its number of choices, and a
  `max-choices` written beside it is from `min-choices` to its number of choices.** The information model says of
  both interactions: "If specified, min-choices must be 1 or greater but must not exceed the number of choices
  available. If unspecified, all of the choices must be ordered and max-choices is ignored", and "Used in
  conjunction with min-choices, if specified, max-choices must be greater than or equal to min-choices and must not
  exceed the number of choices available" (sections 5.97.2 and 5.97.3, OrderInteraction; sections 5.61.1 and 5.61.2,
  GraphicOrderInteraction). The XSD allows `min-choices="0"`. This follows the information model and sets the XSD
  aside. The number of choices is the interaction's `qti-simple-choice` or `qti-hotspot-choice` children. A
  `max-choices` with no `min-choices` beside it is ignored, so no rule reads it. Neither interaction gives `0` the
  meaning "no restriction" that the choice interaction's `max-choices` has (section 5.30.2), so a `max-choices="0"`
  beside a written `min-choices` is below it and is refused. The Schematron's rules for the two (5Ba and 8Ba,
  `not(not(@max-choices=0) and @max-choices < @min-choices)`) exempt 0: they skip the comparison with `min-choices`
  when `max-choices` is 0. The Schematron is a normative source here (reading `schematron-intent`) and the looser one, while the
  information model's comparison, which has no exemption, is the stricter. Readings `normal-maximum-positive` and `rubric-view-list` let the stricter
  source decide where both are normative, so the skip loses and the exemption is set aside. Decision 321 (6d) of
  2026-11-06 asked whether this reversal
  refuses any document whose `max-choices="0"` means unlimited, and found none. (1) No text gives `0` that meaning
  for either interaction: sections 5.97.3 and 5.61.2 describe `max-choices` as the most the candidate may select
  and order, with "If unspecified, all of the choices may be ordered" and nothing on `0`; the implementation guide's
  tables give the attribute as a non-negative number with the same unspecified sentence; rules 5Ba and 8Ba say only
  that the value, "provided it is not 0", must not be less than `min-choices`, which skips the comparison without
  saying what `0` means; and the sentence "If max-choices is 0 then there is no restriction" appears only for the
  choice, hotspot and hottext interactions (sections 5.30.2, 5.68.2 and 5.66.1). (2) The corpus (the 1EdTech
  examples tarball the verdict file names) holds 12 order or graphic-order interactions, and none writes
  `max-choices="0"`: 11 write neither bound and one writes `min-choices="1" max-choices="5"`. The reversal stands.
  An author who writes `max-choices="0"` beside a `min-choices` on one of these two interactions has the document
  refused, because `0` is below the least; with no `min-choices` beside it, nothing reads `max-choices` and the
  document is accepted. Against `main`, which exempted `max-choices="0"` as unlimited, such a document was accepted
  and now is not, and the author who meant no limit leaves `max-choices` out, which the information model gives the
  same meaning, "all of the choices may be ordered". (2026-11-04; restated 2026-11-05 under "the spec wins": the
  earlier text exempted `max-choices="0"` by the Schematron's rule, without the information model's sentence, which
  has no exemption, and did not bound either count by the choices.)
- [`extended-text-max-strings`] **An extended-text interaction bound to a container has `max-strings`.** The XSD makes `max-strings` optional. The
  information model's prose requires it when the interaction is bound to a container (multiple or ordered
  cardinality). This follows the information model and sets the XSD aside, because the prose states the rule and the
  XSD cannot see the binding. (2026-11-04.)
- [`pci-interaction-markup`] **A PCI has exactly one `qti-interaction-markup`, which may be empty.** The information model's description calls
  the markup optional, while its multiplicity is `[1..1]`, the XSD requires it, and the implementation guide's
  examples write an empty one. This follows the multiplicity, which the information model and the XSD agree on, over
  the description's word "optional". This is not an information-model-over-XSD case: the conflict is inside the
  information model, and the XSD and the guide's examples show which half is meant. (2026-11-04.)
- [`repeat-operands`] **`qti-repeat` has one or more operands.** The information model says `qti-repeat` takes "0 or more" sub-expressions
  in its operator overview and in two attribute descriptions, and "one or more" in its data definition, which states
  that at least one is required. The XSD requires at least one. This follows the information model's data definition,
  which the XSD agrees with, and sets aside the looser sentences. (2026-11-04.)
- [`template-constraint-placement`] **A `qti-template-constraint` is a direct child of `qti-template-processing`.** The XSD admits
  `qti-template-constraint` inside `qti-template-if` and `qti-template-else`. The information model's prose allows it
  only as a direct child of `qti-template-processing`. This follows the information model's prose and sets the XSD
  aside, because the prose states the placement and the XSD is wider than it. (2026-11-04.)
- [`outcome-only-expressions`] **The eight outcome-only expressions are forbidden outside outcome processing.** The information model's prose says
  `qti-number-*`, `qti-outcome-minimum`, `qti-outcome-maximum` and `qti-test-variables` can be used only in outcome
  processing. The XSD admits them anywhere, and the Schematron forbids only three of them, and only under response
  processing. This follows the information model's prose and sets aside both the XSD and the Schematron's partial
  rule, because the prose is the only source that states the whole rule. (2026-11-04.)
- [`context-declaration-in-test`] **A test may hold a `qti-context-declaration`; the per-root profile XSDs are not a second validity test.** The test
  profile XSD drops `qti-context-declaration` from a test, and it rejects `qti-feedback-inline` inside
  `qti-test-feedback` content, where 1EdTech's own feedback test examples put it, although the full ASI XSD and the
  prose admit both. The full QTI 3.0.1 ASI XSD (`imsqti_asiv3p0p1_v1p0.xsd`) is the validator for every file, and
  the per-root profiles are not a second bar. This follows the full ASI XSD and the information model's prose and
  sets the profile XSDs aside, because content the information model admits must not be refused by a subset schema
  (reading `nothing-valid-refused`). (2026-11-04.)
- [`test-rubric-feedback-content`] **A test's rubric and feedback hold no interactions or templates, and may print variables.** The full ASI XSD admits
  interactions and template content inside test rubric blocks and test feedback. The information model's prose and the
  test profile XSD forbid them. This follows the prose, with the test profile XSD agreeing, over the full XSD's wider
  type. Printed variables are allowed although the information model's description of test rubric content excludes
  them: its own test rubric class has a printed-variable child, the test profile XSD admits them, and the
  implementation guide's test rubric example prints one. This is the one place the profile XSD is followed.
  (2026-11-04.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port
  needs implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which lifts reading
  `tests-stored-as-defined`'s refusal of tests.)

- [`section-without-parts`] **An assessment section may hold no part.** The information model gives an `AssessmentSection`'s `sectionPart`,
  its item refs, sections, section refs and includes, the multiplicity "[0.. unbounded]" (section 4.2.15,
  https://www.imsglobal.org/spec/qti/v3p0/info#RootAttribute_AssessmentSection_sectionPart), and the XSD's choice of
  a section's parts is `minOccurs="0"` (`AssessmentSectionDType`). Both are normative. The sentence "A Section must
  contain at least one other Section or Item" stands in section 2.8, Tests, Testparts and Sections, inside section
  2, Key Data Model Features, which the information model marks "This Section is NOT NORMATIVE"
  (the 3.0.1 information model's text). So it states no
  requirement, as reading `response-processing-resource-type` reads the implementation guide's informative text, and a section that holds nothing is
  valid under reading `nothing-valid-refused`. No law counts a section's parts. This binds pantry and plate alike. This is not a case of
  documents in conflict: the normative sources agree. (2026-11-04; amended 2026-11-06 by RV seat VD (`7858a46c`), on
  the corpus verdict review, the earlier rule, that a section holds at least one child, withdrawn because its one
  source is non-normative; under Bjorn's standing ruling of 2026-11-05 that the spec wins. The earlier rule was
  upstream's, so the change is recorded in PR #46's decisions for Sterling and Aiden.)
- [`count-attempt-boolean`] **`count-attempt` is a boolean.** The information model's description of `count-attempt` on
  `qti-end-attempt-interaction` reads as a count of attempts. Its type is boolean in both the XSD and the information
  model's own attribute table. This is not an information-model-over-XSD case: the conflict is inside the information
  model, and the type is followed because two sources give it and only one sentence reads otherwise. (2026-11-04.)
- [`lookup-operand`] **A lookup operand is a single integer, float or duration, and an integer when the table is a match table.** The
  implementation guide's examples feed a lookup (`qti-match-table`, `qti-interpolation-table`) a string field. The
  information model's prose says the operand is a single integer, float or duration, and an integer for a match table.
  This follows the information model's prose and sets aside the guide's examples, which the type rules of the
  information model do not allow. (2026-11-04.)
- [`duration-variable-type`] **The built-in `duration` variable's type depends on where it is read.** The information model says an item's
  `duration` is a single float and a test, part or section's `duration` has base type duration. The results reporting
  specification's example reports a test's `duration` with the identifier and the base type swapped, and a section's
  `duration` as a float. Both information model sentences are followed, each at its own level: seconds as a float in
  an item, base-type duration in a test, part or section. The example is not followed. This is not an
  information-model-over-XSD case: the XSD does not type the variable, and the conflict is between the information
  model and an example in the results reporting specification. (2026-11-04.)
- [`qti-in-annotation-xml`] **QTI elements are admitted inside `m:annotation-xml`, and nowhere else beneath MathML.** `annotation-xml` is
  MathML's carrier for other XML vocabularies, and the XSD gives it a single lax wildcard (`mathml3-common.xsd`
  lines 42-44, `xs:any processContents="lax"`), so a QTI element there is valid. The implementation guide says so
  too: "At present, QTI's qti-printed-variable can be used within MathML and HTML." (`impl.txt` line 1045). Lax
  processing recognises only an element with a global declaration, and `qti-printed-variable` has none, so written
  directly inside `annotation-xml` it is accepted and kept as foreign content, while inside a `div` or `p` in the
  annotation it is read as a printed variable. An author who wants it interpreted wraps it in a `div` or `p`. A nested
  QTI root, processing root or manifest global stays foreign content, as reading `nested-root-in-wildcard` says. Outside
  `annotation-xml`, a `qti-` element beneath MathML is refused, because MathML's own content model does not admit it
  there. That is a MathML validity refusal (reading `mathml-validity`), not a rule of this reading. The information model's sentence,
  "Although it is impossible to embed objects such as printed variable ... within a math object" (`info301.txt` line
  4875), is not a prohibition. It describes why the section that follows offers the math-variable technique, and it
  states no rule that conflicts with the wildcard or the guide, so there is nothing for the information model to
  outrank. The rule is: if the standard does not ban it, do not refuse it. (Corrected 2026-11-04 by decision 214,
  replacing the earlier reading, which refused every `qti-` element beneath MathML.)
  (Refined 2026-11-04 by decision 217.)
- [`card-content`] **A card holds an HTML content node, file hrefs, both, or nothing.** The implementation guide says a card holds a
  single `qti-html-content`, or any number of `qti-file-href` nodes. The XSD admits both together and neither. One of
  the guide's own examples has both. This follows the XSD and the guide's example over the guide's "or", so both
  together is admitted, and the XSD's empty card is admitted too: the guide is not normative (decision 216), so its
  sentence that a card must contain at least some content binds nothing. The same holds for each `qti-card-entry`. A
  card or card entry may hold an HTML content node, file hrefs, both, or nothing, the XSD's model. This is not an
  information-model-over-XSD case: the guide's sentence and its example disagree, and the XSD settles one side each.
  (2026-11-04.) (Amended 2026-11-06, decision 324.)
- [`qti-metadata-placement`] **`qtiMetadata` is accepted as a `cp:metadata` child or inside `lom`.** The XSD places `qtiMetadata` as a child of
  `cp:metadata`. The metadata specification and the metadata binding place it inside `lom`. Both forms validate.
  Neither document outranks the other, so both are accepted and the form is recorded and exported as it was imported,
  because reading `nothing-valid-refused` refuses nothing valid. (2026-11-04.)
- [`packaged-xsds`] **Packaged XSDs are listed as files, like every other file, and a `controlfile` resource is admitted.** The IMS
  Content Packaging 1.2 specification says a manifest shall describe all control files, and QTI's packaging rules
  require every file to be described. The implementation guide says packaged XSDs should not be described as separate
  resources. This follows Content Packaging, the specification the package is built on, and the QTI rule that every
  file is listed, with the guide's sentence read as advice ("should"), not a ban. A packaged XSD must be listed as a
  file, as every file must, and the `controlfile` resource type is admitted but not required. (2026-11-04.)
- [`boolean-lexical`] **A boolean written in `qti-value` is `xs:boolean`'s: `true`, `false`, `1` or `0`.** The information model's
  boolean base type is "the same as the set of values defined by the boolean primitiveType" (§8.14, BaseTypeEnum,
  normative), and the binding types that primitive `xs:boolean`, whose lexical space is "{true, false, 1, 0}" (XML
  Schema Part 2, §3.2.2.1). `1` is `true` and `0` is `false`, in a `qti-value`, a `qti-base-value`, a `map-key` and
  a lookup table's typed values alike. Appendix A1.3's "permitted values of "true" and "false"" is not normative
  (information model §1.2). (2026-11-04; restated 2026-11-20 by lane PANTRY-CONFORM, SV-READ-04: the earlier reading
  refused `1` and `0` on Appendix A alone.)
- [`absolute-hrefs`] **Absolute `file/@href` and `template-location` values are admitted, stored as URIs and never fetched.** The sources
  do not say whether an absolute `href` or `template-location` is acceptable in a valid package. Content Packaging
  allows external files, and the implementation guide says an absolute `template-location` is supported, with
  in-package templates as best practice. This follows the packaging specifications and the guide, which admit them,
  and the best-practice sentence is not read as a ban (reading `nothing-valid-refused`). They are stored and never fetched on import.
  (2026-11-04.)
- [`repeated-file-listings`] **One file may be listed by several resources, and a resource may list a file twice.** The sources say nothing about
  duplicate `file` entries or about one file listed by several resources, and the packages of 1EdTech's own examples
  do both. This follows the packaging specifications, which do not forbid either, so both are admitted (reading `nothing-valid-refused`).
  (2026-11-04.)
- [`identifier-dot`] **An identifier may contain `.`.** The normative prose reserves `.` for prefixing (`ITEMREF.VAR`) but does not say a
  declared identifier must not contain one, and the XSD's identifier type allows it. This follows the information
  model and the XSD, which admit it, and reads "reserved" as stated, not as a prohibition, because reading `nothing-valid-refused` refuses
  nothing valid. (2026-11-04.)
- [`gap-and-hottext-placement`] **A `qti-gap` appears only within a gap-match interaction, and a `qti-hottext` may appear in any flow or inline
  content.** The information model's normative prose says a `qti-gap` must only appear within a gap-match
  interaction (section 5.55). The XSD admits it in any phrasing container. This follows the information model's prose
  and sets the XSD aside. The rule also refuses a gap inside the gap text of a graphic gap-match interaction. A
  hottext is not confined to a hottext interaction. Section 5.65 says "A HotText area is used within the content of an
  hotTextInteraction to provide the individual choices", which describes what a hottext is for and states no
  requirement. Its next sentence says a hottext "must not contain any nested interactions or other hottext areas",
  and the grammar's ancestry holds that one. The class tables give HotText the parents FlowGroup, InlineGroup,
  InlineStaticGroup and FeedbackFlowStaticGroup (section 5.65). FlowGroup's entry for it says only "used within the
  content" (section 6.15.3), and the XSD agrees. No normative source confines the hottext, so there is no stricter
  source to follow, and a hottext anywhere else is accepted, owned by no interaction (reading `nothing-valid-refused`). Nothing is refused
  for a gap text that contains gaps either, because the prose says nothing about it. (2026-11-04. Amended 2026-11-06
  by RV seat VD, on the review of the import's sentinel values: the hottext sentence is reasoned from section 5.65
  rather than called silent; nothing it admits changed.)
- [`ssml-speak-version`] **An SSML `speak/@version` is `1.1`.** The SSML 1.1 Recommendation says `speak` "must have the value "1.1"". QTI's
  core XSD types the attribute as `xs:NMTOKEN`. This follows the SSML Recommendation and sets the XSD aside, because
  the Recommendation defines the language and the XSD's type is wider than it. (2026-11-04.)
- [`ssml-head-order`] **SSML `meta`, `metadata` and `lexicon` come before everything else in `speak`.** The SSML 1.1 Recommendation says
  they "MUST occur before all other elements and text contained within the root `speak` element". The XSD's sequence
  orders the elements but cannot order text. This follows the SSML Recommendation, which defines the language, and
  sets aside the XSD, which is looser than it: they come before every other SSML child and before any text that is not
  whitespace. (2026-11-04.)
- [`ssml-meta-name`] **An SSML `meta` has exactly one of `name` and `http-equiv`.** The SSML 1.1 Recommendation says either a name or an
  `http-equiv` attribute is required, and that providing both is an error. The XSD makes both optional. This follows
  the SSML Recommendation, which defines the language, and sets aside the XSD, which is looser than it. (2026-11-04.)
- [`ssml-voice-languages`] **An SSML `voice/@languages` holds language ranges, and `und` and `zxx` are refused.** The SSML 1.1 Recommendation
  defines the value as the empty string or a space-separated list of languages, each written `language` or
  `language:accent`, where each part is an Extended Language Range, and disallows `und` and `zxx`. The XSD types it as
  `xs:NMTOKENS` or the empty string. SSML's own conformance criteria make a document adhere to the Recommendation
  "including the constraints expressed in the" schema of its Appendix D, which "is normative" (sections 2.2.1 and
  2.2.2), and that schema's `languages.datatype` is the same union (`ssml/synthesis-nonamespace.xsd` lines 338-340,
  as in the W3C's own copy). So a value is valid only where both admit it. The Recommendation narrows each NMTOKEN to
  a range, compared without regard to case (RFC 4647, section 2), so `UND` and `Zxx` are refused too. The schema
  refuses the `*` subtag an Extended Language Range allows (RFC 4647, section 2.2), since `*` is no XML name
  character, so `*`, `en-*` and `*-US` are refused. (2026-11-04; restated 2026-11-05 under "the spec wins": the
  earlier text said the XSD was looser than the Recommendation, which it is not for `*`.)
- [`ssml-voice-prosody-attributes`] **An SSML `voice` or `prosody` has at least one attribute that survives fragment removal.** The SSML 1.1
  Recommendation says it is an error if no attributes are specified on `voice` or `prosody`. The XSD makes every
  attribute optional. This follows the SSML Recommendation, which defines the language, and sets aside the XSD, which
  is looser than it. The attribute counted is one the Recommendation's fragment removal keeps: an SSML attribute,
  `xml:lang` or `xml:base`. (2026-11-04.)
- [`ssml-token-without-voice`] **An SSML `token` or `w` holds no `voice`.** The SSML 1.1 Recommendation says "The token element can only contain
  text to be rendered and the following elements: audio, break, emphasis, mark, phoneme, prosody, say-as, sub", and
  "The w element is an alias for the token element" (section 3.1.8.2). The XSD's `tokenType`, which both elements
  take, also admits `voice` (`ssml/synthesis-nonamespace.xsd` lines 541-552). This follows the SSML Recommendation,
  which defines the language, and sets aside the XSD, which is looser than it. So `token` and `w` read one restated
  model, `tokenType` less `voice`. Its `##other` lax wildcard stays, because the Recommendation admits other
  namespaces: "Language-specific (i.e. non-SSML) elements and attributes may be inserted into SSML using an
  appropriate namespace" (section 2.2.3), and its fragment conformance removes them before judging (section 2.2.1). A
  `voice` inside a `token` or a `w` names no kind its parent admits, so the codec refuses it as
  `unmodeled-vocabulary`, as it refuses every element its parent's model does not name; a `token` inside a `voice`
  stays valid. (2026-11-04. Its law was stated 2026-11-06 by RV seat K, on the review of PR #46, which found that no
  law read it.)
- [`integer-unbounded`] **An integer has no largest or smallest value.** QTI's integer base type is "the same as the set of values
  defined by the integer primitiveType", and the information model's data types define Integer as "derived from
  the 'decimal' data-type i.e. no decimal places", beside Int, "with a numeric value from -2147483648 to
  2147483647". Neither the information model nor the XSD bounds the integer base type. So every integer written as
  a value of base type integer, in `qti-value`, in `qti-base-value` or in a typed-value attribute of reading `typed-value-whitespace` such
  as `map-key`, is accepted and kept exactly, however many digits it has: `9007199254740993` and
  `9007199254740992` are two values, and so are `1000000000000000000000000000000` and
  `1000000000000000000000000000001`. A package never refuses an integer for its size, never rounds one to a float and
  never stores one as an infinity, and it compares and computes integer results exactly. A value a key holds is the
  one exception, as a text rather than an integer: a `qti-value`'s or `qti-base-value`'s folded text and a `map-key`
  are each a `matchedText`, which a query reads by a pattern, and so are held to its bound in reading
  `key-text-length`'s table. This reading is about values. A count attribute such as `max-choices` is not a value of the integer base type: a shared reading of its own
  holds counts to the signed 64-bit range, read exactly, and refuses a count beyond it with its rule and location. An
  attribute the XSD types `xs:int`, such as `base`, keeps `xs:int`'s range. Where QTI's types make a result a float,
  an integer operand becomes the nearest float, and an integer beyond the largest finite float becomes the largest
  finite float of its sign. This is not a case of documents in conflict: the sources agree that the type is unbounded
  and say nothing of overflow, and this reading forbids a package to add a bound beyond reading `key-text-length`'s stated limit of
  the representation. (2026-11-04.)
- [`count-range`] **A count attribute holds a signed 64-bit integer.** The count attributes (`max-choices`, `min-choices`,
  `max-associations`, `min-associations`, `match-max`, `match-min`, `max-plays` and `min-plays` on the interactions
  and choices that carry them, the order interactions' `min-choices` among them) and `figures` on `qti-round-to` and
  `qti-equal-rounded` are typed by the XSD as integers with no largest value (`xs:nonNegativeInteger`, and
  `xs:integer` for `figures`). A package holds each of them to the signed 64-bit range, -9223372036854775808 to
  9223372036854775807, read exactly, and refuses a count beyond it with its rule and its location. XML Schema permits
  this: a processor may set a limit on the number of digits it supports if it documents that limit, and must support
  at least 18 (XML Schema Part 2, section 3.2.3), and this reading is that documentation. Values are not counts: a
  value of base type integer stays unbounded and exact (reading `integer-unbounded`). An attribute the XSD types `xs:int`, such as
  `base`, `colspan` or `qti-index`'s `n`, keeps `xs:int`'s range. This is not a case of documents in conflict: the
  XSD leaves the counts unbounded and XML Schema lets a processor document a limit, which reading `nothing-valid-refused` lists among its
  stated limits ("Counts"). (2026-11-04; amended 2026-11-14, which lists the limit in reading `nothing-valid-refused`.)
- [`xsi-attributes`] **`xsi:type`, `xsi:nil` and `xsi:noNamespaceSchemaLocation` are accepted as XML Schema judges them, stored and
  exported byte for byte.** A document may carry the schema-instance attributes wherever XML Schema allows them, and
  it is valid QTI when it carries them validly. `xsi:type` is valid only when it names the declared type or a type
  derived from it. `xsi:nil` is valid only on an element that is nillable. Where QTI admits wildcard content, the
  wildcard's processing mode is the XSD's: under `skip` the content is not assessed, and under `lax` it is assessed
  only where a declaration is found. Each attribute is stored with its spelling and exported byte for byte. This
  follows reading `nothing-valid-refused`: these attributes are valid wherever XML Schema allows them, so a document that carries them
  validly is valid QTI, and refusing it would refuse valid content. `xsi:schemaLocation` is already accepted. The
  sources are XML Schema Part 1 (W3C Recommendation, 28 October 2004): section 2.6 and its subsections 2.6.1
  (`xsi:type`), 2.6.2 (`xsi:nil`) and 2.6.3 (`xsi:schemaLocation` and `xsi:noNamespaceSchemaLocation`) define the
  attributes; section 3.3.4 (Element Locally Valid (Element)) holds the `xsi:nil` rule (clause 3, which needs
  `{nillable}`) and the `xsi:type` rule (clause 4, which needs a type derived from the declared one); section 3.10.1
  (the Wildcard Schema Component, `{process contents}`) and section 3.10.4 (Item Valid (Wildcard)) define `skip` and
  `lax`. This is not a case of documents in conflict: QTI's XSD is itself an XML Schema, so the XML Schema
  Recommendation decides what is valid in it. (2026-11-04.)
- [`dotted-reference`] **A dotted reference is accepted when exactly one reading names a real item ref, test part or section and its
  variable.** Reading `identifier-dot` lets an identifier contain `.`, so a prefixed reference such as `ITEMREF.VAR` can be split at
  more than one dot. Take a test whose item refs include `a` and `a.b`: `a.b.SCORE` could be item ref `a.b` with
  variable `SCORE`, or item ref `a` with variable `b.SCORE`. When only one of those readings names a real item ref and
  a variable that item has, that reading is meant, and the reference is accepted. The same holds when a reading's
  prefix names a test part or a section, as in a section's `duration`: every reading that resolves counts. When both
  resolve, QTI itself leaves the case ambiguous, and the document is refused with a refusal that names both readings.
  This binds the renderer the same way as the qti package, so the two never read the same file differently. This is
  not a case of documents in conflict: the specification reserves `.` for prefixing and says nothing of splitting a
  reference at a dot, so this reading fills the gap and keeps every unambiguous reference valid, as reading `nothing-valid-refused`
  requires. (2026-11-04.)
  The unsplit reading counts among them: a test-level reference also names the test's own variable of that whole
  identifier, declared in the test or built in, because a variable expression first "looks up the value of an item
  variable that has been declared in a corresponding variable declaration or is one of the built-in variables", and
  only then describes prefixing (information model, section 2.11.1.2). So in a test that declares `a.b` and holds an
  item ref `a` whose item declares `b`, the reference `a.b` is ambiguous and is refused. Not counting it would leave
  a test variable named `a.b`, which reading `identifier-dot` admits, with no reference that reaches it. A numbered reading counts
  only as reading `numbered-reference` says, and a name a test reaches through two placements of one section document has one
  resolution for each placement (reading `test-identifier-namespace`). (Restated 2026-11-05 under "the spec wins".) In pantry the database
  enumerates every unsplit and split reading itself (`TestReading`, `src/qti/overlay-queries/readings.ts`); a numbered
  reading, and a split one through an item ref that names no item document, it proves once the importer states it
  (`NumberedReading`, `LinkReading`), since no text operation it has takes what follows a prefix in a query (the
  grizzle ask of 2026-11-20); reading `numbered-reference` records what that leaves. (Restored 2026-11-20 by lane IMPL-TESTS: the owner
  ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid
  QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`foreign-in-mathml-and-cards`] **QTI and foreign elements beneath MathML and in card content are admitted wherever the schema admits them.**
  Inside `m:annotation-xml` this is reading `qti-in-annotation-xml`. In card content (`qti-html-content` of a `qti-card` or
  `qti-card-entry`) the same basis applies: an element is accepted wherever the schema admits it and no normative text
  bans it, and refused only where the schema or a normative rule refuses it. In the XSD, card content has no wildcard
  of its own: `HTMLContentDType` lists only HTML, MathML and SSML elements (`imsqti_asiv3p0p1_v1p0.xsd` lines
  28247-28330). QTI elements are admitted there where the HTML the schema admits there declares them: a block-level
  `div` (`DivDType`, lines 26673-26794) declares 28, every block interaction among them, and text-level HTML
  (`HTMLTextDType`, lines 28332-28401) declares 9, the inline ones, `qti-printed-variable` (line 28344) among them. A
  foreign or QTI element placed directly in `qti-html-content`, or anywhere else no declaration or wildcard reaches,
  is refused because the schema refuses it. Beneath `m:math` the only wildcard is `annotation-xml`'s, so MathML's
  content model refuses
  any other placement. This binds the renderer the same way as the qti package, so the two accept and refuse the same
  file. (Corrected 2026-11-04 by decision 214, replacing the version merged earlier that day under decision 212.)
  (Wording corrected 2026-11-04, decision 218; the rule is decision 216's.)
- [`unchecked-xsi-type`] **Two `xsi:type` cases are accepted without a check: a complex type under a lax wildcard, and `xs:ENTITY`.** This
  extends reading `xsi-attributes`. Under a `lax` wildcard, foreign content whose `xsi:type` names a resolved complex type is
  accepted without being checked against that type. Checking it would take a general XML Schema validator, which is
  its own phase, so this is a known limit, to be revisited if a real package needs it. `xsi:type="xs:ENTITY"` is
  accepted as written, unverified. XML Schema requires the value to be a declared entity name, one of the DTD's
  unparsed entities, and neither package reads the DTD's unparsed-entity declarations, so neither can tell. The rule
  behind both is the operator's, decision 227: "if the standard does not ban it, do not refuse it"; where we cannot
  tell, prefer accepting over refusing and record the limit. Refusing what cannot be shown invalid would refuse
  content that may be valid, and reading `nothing-valid-refused` forbids that. Both limits bind pantry and plate alike, so the two never
  read the same file differently. The sources are XML Schema Part 1 (W3C Recommendation, 28 October 2004): section
  3.10.4 (Item Valid (Wildcard), clause 1) defines `lax` as assessing an item only where a declaration is found,
  and section 3.14.4 (String Valid, clause 2.1) holds the declared-entity-name constraint on `ENTITY`, defined
  just after it as "declared entity name". This is not a case of documents in conflict: the XML Schema Recommendation
  decides what is valid, and what it requires is beyond what this package can read. (Decision 227, 2026-11-05.)
- [`built-in-templates`] **The six response-processing templates the information model publishes are built in, named by file name under
  either published prefix.** The information model lists six standard templates (section 2.5.1, Response Processing
  Templates): `match_correct`, `map_response` and `map_response_point`, and the Common Cartridge templates
  `CC2_match`, `CC2_match_basic` and `CC2_map_response`, each with its full URL under
  `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/`. It says an engine that does not run general response
  processing can implement these templates instead. The implementation guide's examples address them under
  `https://www.imsglobal.org/question/qti_v3p0/rptemplates/`. A `template` URI names a built-in template when, with
  its whitespace collapsed (the XSD types it `xs:anyURI`, whose whitespace facet is `collapse`: XML Schema Part 2,
  section 4.3.6), it is one of those two prefixes followed by the template's name, with or without `.xml`.
  `@qti-pie/processing` holds each template's rules compiled in from its published file
  (`packages/processing/templates/`), and never fetches the URI, so no package of templates is published and no law
  waits for one. Any other `template` URI names no built-in template, and a response processing that writes no rule
  of its own under one is refused, `unknown-template`, so no item is graded with its outcomes left at their defaults
  (`#processing/compile/document.ts`). This binds `@qti-pie/processing`, which runs response processing. pantry runs
  none: it records which published template a `template` URI names, and it names the same six under the same two
  prefixes, so the two agree.
  This is not a case of documents in conflict: the information model names the templates, and the guide's examples
  use a second spelling of their address. (The renderer's phase-3 default, delivery spec section 5.1, applied in
  plate; 2026-11-04.)
- [`area-mapping`] **An area mapping holds a point on a shape's boundary, maps a point by the first area listed that holds it, maps
  each area once, and adds `default-value` once for each distinct point in no area.** The information model says
  `qti-map-response-point` tests the points "against each area in turn" and that, when mapping containers, "each area
  can be mapped once only" (section 2.11.1.6, Map Response Point Expression), and that areas listed first take
  priority where areas overlap and a point falls in the intersection (section 5.5.4, the `qti-area-map-entry`
  attribute of AreaMapping). An area mapping's attributes mean what a mapping's do (section 5.5), and a mapping's
  `default-value` is used "when no explicit mapping for a source value is given" (section 5.88.3). The information
  model says nothing of a point on an area's edge, nor of how often a point in no area adds `default-value`. This
  reading fills both. A point on the boundary of a `rect`, `circle`, `ellipse` or `poly` is inside it, and `default`
  holds every point, as "the entire area of the associated image" (section 8.29, ShapeEnum). Areas are tried in
  document order, the first that holds a point maps it, and each area is mapped at most once. Each distinct point
  that falls in no area adds `default-value` once, as `qti-map-response` counts a repeated value once (section
  2.11.1.5). The sum is then held to `lower-bound` and `upper-bound` (a container's sum alone, by reading `mapping-bounds`), and a
  NULL response maps to 0 before the bounds apply (`mappedPointsOf`, `#processing/operators/mapping.ts`). This binds
  `@qti-pie/processing`, which scores; pantry scores nothing. This is not a case of documents in conflict: the
  information model is silent on these points, and no other document speaks to them. (The renderer's phase-3 default,
  delivery spec section 5.1, applied in plate; 2026-11-04; bound to `@qti-pie/processing` 2026-12-08, plate's engine
  being deleted.)
- [`max-strings-zero`] **`max-strings="0"` places no limit on the number of strings.** For an extended-text interaction bound to a
  container, the information model says a delivery engine "must use the value of this attribute to control the
  maximum number of separate strings accepted from the candidate" (section 5.48.6), and gives `0` no meaning. The
  XSD types `max-strings` as `xs:nonNegativeInteger`, so `0` is valid. Read literally, `0` accepts no string and
  leaves an interaction no candidate can answer. The information model's other counts read `0` as no restriction:
  "If max-choices is 0 then there is no restriction" (section 5.30.2), and `max-associations` (section 5.8.2) and
  `match-max` (section 5.7.8) say the same. This reading reads `max-strings` the same way, so a response is never
  refused for the number of its strings when `max-strings` is `0`. This binds plate, which delivers; pantry stores
  `max-strings` as written and delivers nothing. This is not a case of documents in conflict: the information model
  is silent on `0` here, and this follows its own reading of `0` for every other count. (The renderer's phase-3
  default, delivery spec section 5.1, applied in plate; 2026-11-04.)
- [`pattern-mask-numeric`] **A `pattern-mask` on an `integer` or `float` binding is matched against the value, written in one form, not the
  text as typed.** The information model says the mask "specifies a regular expression that the candidate's response
  must match in order to be considered valid" (sections 5.48.4 and 5.162.5), and does not say whether, for a numeric
  response, that is the text the candidate typed or the number it names. This reading matches the number: the posted
  text is read as the binding's base type, written back in one form, and that form is matched. An integer is written
  as its decimal digits, with `-` for a negative and no `+` or leading zero, which is XML Schema's canonical integer
  form (Part 2, section 3.3.13.2). A float is written as the shortest decimal that reads back to the same double, as
  JavaScript writes a number (`1.5`, `100`, `1e+21`), with `INF`, `-INF` and `NaN` by name. That is not XML
  Schema's canonical double form (section 3.2.5.2), which writes `1.0E2`. A `string` binding is matched as the
  candidate typed it, its line breaks made LF (an `xhtml` Extended Text's on its text, reading `xhtml-pattern-mask-text`), and each member
  of a container is matched on its own. The form is
  weaker than an author's mask in one direction and stricter in the other. On a `float` binding `1e2` is matched as
  `100` and `+5` as `5`, so a mask that forbids `e` and `+` admits both. On an `integer` binding `007` is matched as
  `7`, so `[0-9]{3}` refuses what the candidate typed. This binds plate, which checks responses; pantry stores
  `pattern-mask` as written and checks no response. This is not a case of documents in conflict: the information
  model leaves the matched text open. (The renderer's phase-3 default, delivery spec section 5.1, applied in plate;
  2026-11-04.)
- [`pattern-mask-key`] **A `pattern-mask` never judges an item's key: a correct response or a crediting map entry past its box's
  mask is graded as written.** The information model gives the mask to "the candidate's response", which "must match in
  order to be considered valid" (sections 5.48.4 and 5.162.5), and says nothing of the key; the core's key gate
  (`compile/key.ts`) refuses a key no candidate can enter, and a mask decides only what a candidate can type, not what
  value is graded, since grading compares values. So a key `2.49e-15` under `[0-9]+(\.[0-9]+)?`, which
  `0.00000000000000249` enters, a key `-10` under that mask, and a key `352` under the literal word `NUMERIC` as a mask
  are all graded as written, as TimeBack's old service graded them, and the mask stays in the content as delivery.
  QTI-service's ruling of 2026-12-11 on 26 census items that scored lower than upstream. A point off its image or
  stage still makes a key unenterable.
- [`service-posting`] **An answer TimeBack's grading service posts is graded as any item delivered alone is, and one admission
  refuses is replied 0 and incorrect, out of the item's full marks.** TimeBack's client posts what no conforming
  interaction produces (`0.5` to an inline choice offering `zero-point-five`, `option_9` where the item offers
  `option_0` to `option_2`, tiles to gaps the item does not hold). The old service graded with the item kind, so
  admission's tier (a) refused such an answer whole, before any rule ran, and it replied SCORE 0 and MAXSCORE its
  full marks, score 0, incorrect, feedback `incorrect` (beyond-qti-2 9d08345 `process.ts` `refusedReply`), whatever
  the item's other responses held; an unoffered identifier posted beside an offered one is dropped by the binding
  (`timeBackResponses`), and the answer is graded. `timeBackSummary` replies a refused answer so. QTI-service's
  grading suite (`gradingIsUpstreams`, its recorded `OAS-ELA-_a`: `option_9` alone in one response, the other
  correct, 0) showed the earlier reading, processing such an answer as posted, crediting what the old service never
  did; held by `alpha/timeback-posting.test.ts`.
- [`pattern-mask-escapes`] **In a `pattern-mask`, a category escape follows the Unicode version the engine ships, and `\i` and `\c` follow
  XML 1.0 Second Edition's name characters, as XML Schema 1.0 reads them.** The information model takes
  `pattern-mask`'s language from Appendix F of XML Schema Part 2 (sections 5.48.4 and 5.162.5). In XML Schema Part 2
  (W3C Recommendation, 28 October 2004), Appendix F defines `\p{X}` and `\P{X}` by the Unicode Database's General
  Category property (section F.1.1, production [25]), and `\d` and `\w` through them; its normative reference is the
  Unicode Character Database 3.1. It says a minimally conforming processor must support the version current when it
  became a Recommendation, and "implementors are encouraged to support the character properties defined in any
  future version". So a category escape follows the Unicode version of the JavaScript engine plate runs on. A block
  escape (`\p{IsBasicLatin}`) keeps Part 2's own block table, and `\s` keeps its four characters. `\i` and `\c` are
  no Unicode property: Part 2 defines `\i` as "the set of initial name characters, those ·match·ed by Letter | '_' |
  ':'" and `\c` as "the set of name characters, those ·match·ed by NameChar" (section F.1.1), both linked to its
  normative reference "XML 1.0 (Second Edition)", http://www.w3.org/TR/2000/WD-xml-2e-20000814 (Appendix H.1), whose
  `Letter` is `BaseChar | Ideographic` (Appendix B). XML 1.0 Fifth Edition replaced those productions with
  `NameStartChar` and `NameChar` ([4] and [4a]) and says in its Appendix B that "the productions in this Appendix are
  now orphaned and not used anymore in determining name characters", and that a specification referring to them
  should cite "the relevant production(s) in the Fourth Edition", which keeps the Second Edition's tables. So `\i` is
  the Second Edition's `Letter | '_' | ':'` and `\c` its `NameChar`, the tables an `xs:NCName` takes (reading `ncname-characters`),
  and in an XML Schema 1.0 regular expression they take no later edition's name characters. This binds plate, which
  checks responses against `pattern-mask`; pantry stores the pattern as written and checks none. This is not a case
  of documents in conflict: XML Schema encourages the later Unicode version for its properties, and defines `\i` and
  `\c` by the edition it cites. (The renderer's phase-3 default, delivery spec section 5.1, applied in plate;
  2026-11-04. Amended 2026-11-19 by the readings clerk, on UNIFY-EDU's census: `\i` and `\c` had followed XML 1.0
  Fifth Edition's `NameStartChar` and `NameChar`; they follow the Second Edition, as reading `ncname-characters`'s `xs:NCName` does,
  and the category escapes keep the later Unicode version.)
- [`double-overflow`] **An `xs:double` literal beyond the largest finite double names the largest finite double of its sign; only `INF`
  and `-INF` name the infinities.** XML Schema Part 2 says a literal representing a decimal number d "maps to the
  normalized value in the value space of double that is closest to d" (section 3.2.5), and gives the infinities the
  lexical representations `INF` and `-INF` (section 3.2.5.1). The value closest to `1e400` is the largest finite
  double, about 1.8 × 10^308, so `1e400` names it, and `-1e400` names its negative. JavaScript's `Number` reads
  `1e400` as an infinity, so a package that reads some doubles with it and others by XML Schema's mapping reads one
  literal two ways; this reading picks XML Schema's. It holds wherever a package reads an `xs:double` literal: an
  attribute the XSD types `xs:double`, such as `normal-maximum`, and a value of base type float, which both packages
  read in `xs:double`'s lexical space. It agrees with reading `integer-unbounded`, under which an integer beyond the largest finite
  float becomes the largest finite float of its sign. This binds pantry and plate alike, so the two never read the
  same file differently; plate is the only implementation so far. This is not a case of documents in conflict: XML
  Schema decides how its own literal maps to a value. (The renderer's phase-3 default, delivery spec section 5.1,
  applied in plate; 2026-11-04.)

  The limit this reading recorded in pantry on 2026-11-06 (from W5 Q5.11), under which a float map key outside
  grizzle's bounded lexical form of `double precision` was distinct from every other key by its text alone, is
  lifted by reading `float-map-keys`, which compares every float key by the double reading `bounded-double` maps it to.

  Reading `bounded-double` sets this reading aside in both packages: a double's value is the one XML Schema 1.1's doubleLexicalMap
  gives (Part 2 §3.3.5.2), so `1e400` is `+INF` and `-1e400` is `-INF`, never the largest finite double. XML Schema
  1.1 states its mapping as IEEE 754's: "Any lexical mapping that maps the lexical space just described onto the value
  space, is a function, satisfies the requirements of [IEEE 754-2008], and correctly handles the mapping of the
  literals 'INF', 'NaN', etc., to the special values, satisfies the conformance requirements of this specification",
  and its floatingPointRound, which doubleLexicalMap calls with (53, −1074, 971), returns on overflow ("when eMax < e
  (overflow)") "positiveInfinity when s is positive, and negativeInfinity otherwise". plate reads a float and a
  duration value (`parseLexical` in `src/model/values.ts`), and so every reader built on it (a float or duration
  `qti-value` or `qti-base-value`, a typed `xs:double` attribute through `doubleAttribute`, a float operand of an
  expression through `floatOrRefOf`, a posted float or record), through that mapping, as it already read bounds and
  float map keys (`readIeeeDouble`). So the two packages read one literal one way, which this reading's first
  paragraph requires ("so the two never read the same file differently"). XML Schema 1.0's own text (section 3.2.5: a
  literal "maps to the normalized value in the value space of double that is closest to d", the infinities being
  "special values" beside "the basic value space") is what this reading's first sentence read; XML Schema 1.1 notes
  that "The Schema 1.0 version of this datatype did not permit rounding algorithms whose results differed from
  [Clinger, WD (1990)]", and states the IEEE mapping the double datatype "is designed to implement". (Decided
  2026-11-14 by R0-VALUES under Bjorn's standing ruling of 2026-11-05 that the spec wins, closing the follow-up this
  paragraph named.)

- [`lax-content-prose-rules`] **In lax wildcard content, every prose rule judges the QTI elements the structural walk checks there, as it judges
  them anywhere else.** Under a `lax` element wildcard, such as the content of `qti-custom-interaction`, XML Schema
  assesses an element against its declaration when one is found, and only then (XML Schema Part 1, section 3.10.1,
  the Wildcard Schema Component's `{process contents}`, and section 3.10.4, Item Valid (Wildcard), clause 1). A QTI
  element with a global declaration there is checked as QTI, except a nested QTI root, which stays foreign content
  (reading `nested-root-in-wildcard`). A QTI element declared only locally, such as `qti-choice-interaction`, has no declaration lax
  processing can find, so it is passed over and its children are assessed in turn, as reading `qti-in-annotation-xml` says of
  `qti-printed-variable` in `annotation-xml`. The information model does not say whether the rules it states in
  prose, beyond the XSD, reach the elements lax content checks, in particular whether the item-wide rules reach into
  a custom interaction's content. This reading says they do: the prose rules judge exactly the elements the walk
  checks, no more and no fewer. An interaction checked there must bind a declared response of a fitting type, its
  identifiers count toward the item's unique identifiers, and every other rule applies as it does anywhere in the
  item. Content the walk passes over is not judged. Rendering does not change: a custom interaction's content is
  still not rendered. This binds pantry and plate alike, so the two never judge the same file differently; plate is
  the only implementation so far. This is not a case of documents in conflict: XML Schema decides which elements
  lax content checks, and the information model's rules for a QTI element do not depend on where it sits. (The
  renderer's phase-3 default, delivery spec section 5.1, applied in plate; 2026-11-04.)
- [`pattern-mask-braces`] **A `pattern-mask`, and a `qti-pattern-match`'s literal `pattern`, is a regular expression of Appendix F, in which a
  `{` or `}` that does not open or close a repetition count is none: the author writes `\{` or `\}`; pantry refuses
  any other.** The information model takes `pattern-mask`'s language from Appendix F of XML Schema Part 2 (sections
  5.48.4 and 5.162.5: "The regular expression language used is defined in Appendix F of [XSCHEMA, 01]"), and a
  pattern match's (section 5.104.1: "The syntax for the regular expression language is as defined in Appendix F"),
  normative text (section 1.3) that narrows the XSD's `xs:string`, so a pattern outside the language makes its
  document invalid QTI 3.0.1. Appendix F defines a metacharacter as one of `.`, `\`, `?`, `*`, `+`, `{`, `}`, `(`,
  `)`, `[` or `]`, and a normal character as any XML character that is not a metacharacter. Its production [10]
  `Char`, `[^.\?*+()|#x5B#x5D]`, leaves `{` and `}` out of the characters it excludes, so the definition refuses a
  lone `{` and the production admits it. This follows the definition, as XML Schema 1.1 does: its Part 2 (W3C
  Recommendation, 5 April 2012) excludes `{` and `}` in production [73] `NormalChar` (Appendix G.3). Production [24]
  `SingleCharEsc` lets `\{` and `\}` stand for the characters themselves. pantry refuses a document that writes a
  pattern outside the language under "Pattern language" (`PatternText` of `src/qti/overlay-queries/interaction.ts`,
  grizzle's `Xml.isPattern`), and the law oracle reads it with grizzle-text's own grammar (`xsdPattern`). A pattern
  match's `pattern` is a `StringOrVariableRef`: one that names a variable in braces, an NCName between `{` and `}`,
  is a reference, judged by the variable it names, and no pattern, where a declared variable bears that name; where
  none does, the document is refused (reading `braced-pattern-string`).
  plate reads every pattern by the same grammar,
  so it never meets one outside it in stored content. (2026-11-05; restated 2026-11-21 by PANTRY-CONFORM for
  SV-PATTERN-03: a pattern outside the language was kept with a notice, which admitted invalid QTI.)
- [`area-coords-fit`] **An area's `coords` that do not fit its shape are read as the HTML Standard's image-map processing reads an
  `area`'s.** The information model gives each shape's coordinates (section 7.9, Coords, and section 8.29,
  ShapeEnum): `rect` is left-x, top-y, right-x, bottom-y; `circle` is center-x, center-y, radius; `poly` is x1, y1
  to xN, yN, closed when its last pair differs from its first; `ellipse` is center-x, center-y, h-radius, v-radius,
  and is deprecated "as it is not defined by XHTML"; and `default` takes none. It takes the lengths from XHTML 1.1.
  The XSD requires `coords` on every area and admits three, four, or an even number of six or more non-negative
  integers or percentages (`CoordsDType`), whatever the shape, and nothing says what an area means whose
  coordinates do not fit it. This reading follows the HTML Standard's image-map processing model (section 4.8.14.2,
  Processing model). An area with fewer coordinates than its shape needs (four for `rect`, three for `circle`, six
  for `poly`, and four for `ellipse`) holds no point. Coordinates beyond those are ignored, a `default` area's among
  them, and a `poly` with an odd count drops its last. A `rect`'s corners may come in either order. A `circle`
  whose radius is 0 holds no point, and so does an `ellipse` with either radius 0. A `poly` is filled by the
  even-odd rule, and a point on its edge is inside (reading `area-mapping`). This binds plate, which scores; pantry scores
  nothing. This is not a case of documents in conflict: QTI is silent, and HTML, where its shapes come from, decides.
  (The renderer's phase-3 default, delivery spec section 5.1, applied in plate; 2026-11-05.)
- [`wildcard-xsi-type`] **Under a `lax` or `strict` wildcard, an element no global declaration checks is judged by its `xsi:type`: a
  simple type it names governs its text and is checked, a complex one is reading `unchecked-xsi-type`'s limit, and a name the schemas
  do not define leaves it to lax assessment under `lax` and makes it invalid under `strict`.** This extends reading
  `unchecked-xsi-type`, which accepts such an element without a check when its `xsi:type` names a complex type. XML Schema assesses an
  element that has no declaration but carries an `xsi:type` whose value is a QName resolving to a type definition
  strictly against that type (XML Schema Part 1, section 3.3.4, Schema-Validity Assessment (Element), clause 1.2). The
  types it can name are XML Schema's built-ins and those of the document's schema set (reading `wildcard-global-declarations`). Reading `wildcard-global-declarations`'s
  refusal under `strict` is of an element that carries no such `xsi:type`: the wildcard requires "a top-level
  declaration for the item available, or the item must have an xsi:type, and the item must be valid as appropriate"
  (section 3.10.1), and an element that clause 1.2 assesses has a known validity. So:
  - A simple type, built into XML Schema or defined by the schema set: the element holds no attribute but the four
    `xsi:` ones, no element child, and text valid for the type (section 3.3.4, Element Locally Valid (Type), clause
    3.1). All three are checked, the text through the type's own domain.
  - A complex type: reading `unchecked-xsi-type` holds, under `strict` as under `lax`, and the element is accepted without a check
    against the type. `xsi:type="xs:anyType"` names the ur-type, so its element is assessed as the lax walk assesses
    it, its children laxly in turn.
  - A QName, with a bound prefix or none, that names no type of the schemas: clause 1.2 fails. Under `lax` the
    element is laxly assessed against the ur-type definition (section 3.3.4, after clause 2), which is the lax walk
    itself, so it is valid and its children are assessed laxly in turn. libxml2, whose `xmllint` is the validity
    oracle, refuses it ("does not resolve to a type definition"); that verdict is recorded against this reading, not
    counted as a defect. Under `strict` the element's declaration is `mustFind`, and an element of unknown validity
    there makes its parent invalid (section 3.3.5, [validity], clause 1.1.3), so the document is refused.

  A prefix that no declaration in scope binds makes the `xsi:type` attribute itself invalid (reading `prefix-binding`).

  Two limits remain in pantry, each an exception to reading `nothing-valid-refused`, stated here as a known limit:
  - An element of a kind reads its `xsi:type` against every type the pinned schemas define, not only those of its
    document's schema set, because `XsiType` holds one set of types for every schema set. So
    `<qti-description xsi:type="ud:ValueDType">` in an item is accepted and governed by the usage-data type, though
    the item's set does not import usage data and its `xsi:type` names no type there (section 3.3.4, Element Locally
    Valid (Element), clause 4.2). This is reading `wildcard-global-declarations`'s limit, one grammar for every schema set, extended to the types
    an `xsi:type` names, and it closes with that limit.
  - A simple-content string value is folded into `Node.stringValue` only where its governor's `TextDomain` checks
    something or an overlay copies the text. A domain whose pattern admits every string of XML characters and that
    states no facet (`xs:anySimpleType` and `xs:normalizedString`) can fail no text, so its elements' text is not
    folded unless their kind is one of `copiedTextKinds` (`src/qti/node.ts`: the LOM leaves a view or a law reads,
    `lom:catalog`, `lom:entity`, `lom:entry`, `lom:id`, `lom:language`, `lom:source` and `lom:value`, and `qti-value`,
    `qti-base-value`, `qti-resource-icon` and `ud:value`, whose text an overlay compares or checks against another
    row) or the element is a `lom:string` of a LOM title, a taxon path's source or a taxon's entry
    (`copiedLangStringText`: `lom-title` compares a title's, reading `identity-from-lom`, and the typed LOM views of `src/qti/lom.ts`
    read the others). A description's string is not folded, since it may pass the bound below. The fold's step is
    selected by a closed read over the copies the child carries, `TextDomain(GoverningOf(parentKind,
    parentGoverns))` outside those domains, or `parentKind` among the copied kinds, or a folded
    LangString's string; a copied kind gets no TextDomain law from it. The fold's running text rides the tree's
    predecessor and last axes, so it is a column of their keys,
    and grizzle refuses at compile a key whose B-tree entry can pass PostgreSQL's `BTMaxItemSize`
    (`UnrepresentableKey`). So the running text and `stringValue` are `matchedText`, bounded as reading
    `key-text-length`'s table bounds one (the regex engine's bytes), and a folded value past the bound is refused by
    its type on the fold's text, by name: a
    stated limit of the representation, not this reading's law. The corpus (28 packages, 353
    documents) holds 3,095 simple-content elements; the 227 under a checked domain are at most 92 code points; of the
    copied kinds, `qti-base-value` is at most 102 (1,208 elements), `lom:entry` 86 (59), `qti-value` 45 (898) and
    `lom:language` 2 (44), a LOM title's `lom:string` 121 (66), a learning resource type's `lom:value` 15 and
    `lom:source` 11 (18 each), and no `ud:value` is read (the corpus's 77 are in the `usageData` package's
    documents, whose root is in a namespace no vocabulary is in, refused `unmodeled-vocabulary`); and the two over the
    bound (`lom:string`, 967 and 723 code points, past it in bytes too) are descriptions, `xs:normalizedString` and
    not copied, so not folded. (Recorded 2026-11-06, from W5 Q5.03; the copied kinds brought up to date at the
    readings merge, and the learning resource type's terms added by RV seat M, measured over the 1EdTech corpus at
    0a92fbb.)

  This binds pantry and plate alike. pantry checks all of it but those two limits. plate does not yet check the
  text: under a `lax` wildcard it refuses element children and attributes other than the four `xsi:` ones, and
  accepts the text unchecked, and what a `strict` wildcard admits it keeps without walking; that is plate's open
  limit against this reading, for plate's own goal to close, not a second reading. This is not a case of documents in
  conflict: XML Schema decides what is valid. (The renderer's phase-3 default, delivery spec section 5.1, applied in
  plate, narrowed to the text by XML Schema Part 1, section 3.3.4; 2026-11-05. Restated 2026-11-05 under "the spec
  wins": the text is checked, which closes the limit the reading first recorded, and the `strict` wildcard and an
  `xsi:type` naming no type are decided. The first limit is recorded 2026-11-05, from seat QS's findings, beside one
  on `xs:NOTATION` that closed 2026-11-06 when its domain was stated empty (C47). plate's part is corrected
  2026-11-06, as upstream's reading `wildcard-xsi-type` records it.)

- [`ordering-extension-slot`] **An element in QTI's own namespace inside `qti-ordering`'s extension slot is valid.** The information model says
  the slot's child tags "may be new tags and reused QTI ASI tags" (section 5.98.3, the `extensions` characteristic of
  the Ordering class, line 36355 of `info.txt`), though the XSD admits only other namespaces there (`any
    namespace="##other" processContents="lax"`, `imsqti_asiv3p0p1_v1p0.xsd` lines 29976 and 24031, the same in 3.0.0).
  Where the information model says child tags may reuse QTI ASI tags elsewhere, the XSD writes `##any`: the custom
  interaction's (section 5.36.2, XSD line 26364) and the template's (section 5.144.1, line 32555); where it says they
  "must be new tags" it writes `##other` (sections 5.33.6, 5.37.5 and 5.129.4). So the slot is read as `##any`, laxly.
  An element in QTI's namespace that no global declaration names, such as `qti-variable` or `qti-foo`, is kept as the
  slot's extension content, a foreign element, not read as QTI ordering; a QTI root stays foreign (reading `nested-root-in-wildcard`); and an
  HTML, MathML, SSML or XInclude global is read as its declaration. `qti-selection`'s slot is not covered: its
  information model text says the child tags "must be new tags i.e. not reused QTI ASI tags" (section 5.129.4).
  libxml2 2.9.13's `xmllint` follows the XSD's `##other` and refuses these families, and its verdicts are recorded
  against this reading. This follows the information model and sets the XSD aside, because the information model
  outranks the XSD and the XSD's own mapping of the same sentence elsewhere is `##any`. The looser source holds here,
  where readings `normal-maximum-positive` and `rubric-view-list` take the stricter, because section 5.98.3's "may be new tags and reused QTI ASI tags"
  refuses nothing the standard allows: it is a permission, so the slot read as `##any` still admits every family the
  XSD's `##other` admits, and reading the XSD instead would refuse the reused tags the information model allows
  (reading `nothing-valid-refused`). This is upstream's reading of 2026-11-06. (2026-11-06, merged by W5 seat PG from the UP audit's C65.)
  So an interaction in the slot is judged by its own rules and nothing else, since no sentence bars one there, as the
  information model bars one from a prompt, a rubric block, a template block, a choice or modal feedback: a
  `qti-text-entry-interaction` written straight in the slot is QTI-namespace content no global declaration names,
  which the slot keeps unread, so it is admitted; one inside an HTML `a` there is read through `a`'s declaration,
  whose children are the information model's `inlineGroup` (section 5.1) and the XSD's `ADType`, which admits inline
  interactions (`imsqti_asiv3p0p1_v1p0.xsd` line 24164), so its `response-identifier` is read as the XSD types it,
  `UniqueIdentifierRefDType`, a restriction of `xs:IDREF` (line 24140), which must match an `xs:ID` of the document
  (XML 1.0 section 3.3.1, Validity constraint: IDREF; XML Schema Part 1, cvc-id clause 1). A test declares no response
  variable, whose identifier is the `xs:ID` `UniqueIdentifierDType` (line 24136), so that IDREF names nothing and
  "Idref target" refuses it, the XSD's rule. (The verdict stated 2026-11-20 by lane IMPL-TESTS on the lead's order
  that the normative text decides.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature
  the AlphaTest port needs implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4,
  which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`identity-from-lom`] **An item's or test's identifier and title are those its package's LOM metadata gives it, where that metadata
  gives them; a package where they differ is invalid and is refused.** The information model says of the item's
  identifier that "If an identifier is assigned in the corresponding item's resource metadata ... then the two MUST
  be the same" (section 4.1.1), of its title that "if the accompanying packaging metadata for this resource
  includes the title then these two MUST be the same" (section 4.1.2), of the test's identifier that "the unique
  identifier supplied in that metadata MUST be the same as for the 'qti-assessment-test' instance" (section 4.4.1),
  and of its title that "If the 'title' attribute in IEEE LOM is used it must match the value of this attribute"
  (section 4.4.2). The metadata binding they point to says how (QTI 3.0 Metadata, section 2.7.1, the General
  category of its LOM profile, normative by its section 1.2):
  - "One of the values given for the identifier must have an entry that matches the identifier of the associated
    item, test or object bank" (section 2.7.1.1). So when the resource's `lom:general` lists `identifier` entries,
    one of them names the document, and the others may name anything; a record that lists none is outside the
    rule. An entry is LOM's `CharacterString`, but it names the document, so it is compared in the identifier's
    value space, `UniqueIdentifierDType`, a restriction of `xs:ID` whose whitespace is collapsed: an entry
    of `item1` padded with spaces names `item1`.
  - "The title must have a value that matches the value of the title attribute of the associated item, test or
    object bank. The language used to interpret the title is taken from the language attribute of the associated
    item, test or object bank" (section 2.7.1.2). So when the resource's `lom:general` has a `title`, one of its
    `lom:string` values in the document's language equals the document's `title`: a string whose `language` is
    the root's `xml:lang`, compared as a language tag without regard to case, or a string with no `language`; and
    any string where the root states no `xml:lang`. A record with no general title is outside the rule. The
    comparison is in the title's value space, `xs:normalizedString`, so a tab, line feed or carriage return on
    either side reads as a space and nothing else changes.

  The record is the resource's own: a `lom:lom` of the resource's `cp:metadata`. A record a `cp:file` of the resource
  carries describes the file, not the item: "The scope of Metadata is the parent container class only" (IMS Content
  Packaging 1.2, section 6.7, Metadata), and "A File holds meta-data describing a computer file" (section 6.6.3,
  File). So its identifier entries and its title are outside the rule, whatever they name.

  The implementation guide's LOM profile says the same as a recommendation ("should", section 2.1.2), and the
  information model and the binding make it a requirement, so this reading is no exception to reading `nothing-valid-refused`. This
  binds pantry and plate alike. This is not a case of documents in conflict: the information model and the binding
  agree, and the XSDs say nothing of it. (Upstream's reading `identity-from-lom` of 2026-11-06, merged with this repository's 62 of
  2026-11-05, which read the identifier only and from the guide; merged 2026-11-06 under Bjorn's standing
  ruling of 2026-11-05 that the spec wins. Amended 2026-11-07 by RV seat PG (`0ed523e1`), on the law oracle's LOM
  records: the record the rule reads named, as the schema reads it; no verdict moved.)

- [`item-session-control-resolution`] **A test member's item session is delivered under each setting of the nearest
  scope that writes it: its item ref's own `qti-item-session-control`, then each section that holds it, innermost
  first, then its test part; QTI's default holds where none writes it.** The information model says "a setting at
  qti-test-part level affects all items in that part unless the setting is overridden at the qti-assessment-section
  level or ultimately at the individual qti-assessment-item-ref. The defaults for an qti-Item-session-control are used
  only in the absence of any applicable constraint" (section 7.19, ItemSessionControl). It resolves each setting
  apart: a section that writes `show-feedback` alone leaves `max-attempts` to the scope above it. So pantry stores
  each setting a control writes by its scope, a boolean by its value in `xs:boolean`'s lexical space (reading
  `boolean-lexical`), and `max-attempts` as the limit it writes, 1 or more, or as no limit where it writes 0 (`SessionControl`,
  `MaxAttempts` and `UnlimitedAttempts`, `#qti/qti/tests.ts`), and the ledger takes, for each member of a delivered test, the setting of
  the nearest scope that writes it, else QTI's default: `max-attempts` 1 for a non-adaptive item and `show-feedback`
  and `show-solution` false (Tables 7.19.1, 7.19.2 and 7.19.4; `#ledger/member-controls.ts`), which a served item and
  the delivery's laws read. This binds pantry, which stores the settings, and the ledger, which resolves them. This is
  not a case of documents in conflict. (Re-enacted 2026-12-08: withdrawn 2026-11-17 when plate's test-delivery engine
  was deleted and pantry stored no test, a premise reading `tests-stored-as-defined` reversed on 2026-11-20.)
- [`test-time-limits`] **Withdrawn.** It read how a test's `min-time` and `max-time` relate. The placement cutover deleted plate's
  test-delivery engine (plate, 2026-11-17) and pantry stores no test (reading `tests-stored-as-defined`); a stage states its own time limit
  instead (the placement mandate, ruling 9), so no package this repository admits holds what it read.
- [`section-rubric-display`] **A section's rubric is shown with each item the section holds.** The information model says section rubric "is
  presented to the candidate with each item contained (directly or indirectly) by the section", and, as sections nest,
  that "the rubric presented for each item is the concatenation of the rubric blocks from the top-most section down to
  the item's immediately enclosing section" (section 4.2.14, the `qti-rubric-block` attribute of the AssessmentSection
  class). Each block is shown only to the views its `view` names. The implementation guide says rubric at test, part
  and section level is presented when the candidate first enters the structure that holds it, and that test- and
  part-level rubric need not stay visible after that but must remain available (section 4.6.1, Rubric Blocks). That
  relief names test and part rubric, not section rubric, and showing a section's rubric with each of its items also
  shows it on entry, so the guide's rule is met. This binds plate, which delivers tests; pantry stores rubric blocks
  and delivers nothing. plate shows a test's and a test part's rubric blocks whose `view` names the candidate through
  `<Rubric>` (`@qti-pie/plate/ui`), which the host renders as the candidate enters the structure and keeps within the
  candidate's reach after: plate accepts a test document (`acceptedTest`), holding those blocks alone, each read by
  the one reader of a rubric block an item body's is read by (`#plate/content/rubric.ts`), redacted by the item's walk
  and written by the item's renderer under the same root attributes; the document's catalogs are one set, every
  candidate block's `qti-catalog-info` and, in an item, the root's and each body block's, since catalog ids are unique
  in a document (implementation guide section 3.7.10.2), so a part's block may name a card the test's block holds; a
  catalog's `spoken` card is never presented, as in an item body (reading `read-aloud-controls`), the block's
  read-aloud controls are named by the page's one namer, and its content is said (`saidOf`) as an item body's is; a test and a test part write no
  `xml:lang` admission admits, so a block's language is its own; and a printed variable, in the content or the block's
  own last child, prints the test outcome the host hands as the test session holds it. plate does not show section
  rubric yet: a section's block is read by no page, an accepted test marks each section block for the candidate
  `qti-rubric-block` at its path, so a host learns that the test holds instructions plate will not show, and plate
  follows this reading when it shows one. This is not a case of documents in conflict: the two documents' rules hold
  together, and only the information model says what happens after entry. (The operator's ruling, accepting the
  renderer's default; 2026-11-04. Test and part rubric shown, 2026-11-30; section rubric marked, 2026-12-01.)
- [`fixed-child-placement`] **Withdrawn.** It read where a `fixed` child stands after a section's selection and ordering. The placement cutover
  deleted plate's test-delivery engine (plate, 2026-11-17), and pantry stores no test and a bank no selection,
  ordering or `fixed` (reading `tests-stored-as-defined`), so no package this repository admits holds what it read.
- [`manifest-profile`] **A package's manifest is judged against the QTI 3.0.1 content-packaging profile, and its resource types are that
  profile's spellings.** The profile, `imsqtiv3p0p1_imscpv1p2_v1p0.xsd`, enumerates one `schemaversion`, `3.0.1`
  (line 308), and requires it (`minOccurs="1"`, line 305). Content Packaging says the schema version declares the
  version of the profile that governs the manifest (IMS Content Packaging 1.2, section 6.4.4, SchemaVersion). The
  enumeration is the value domain the grammar reads `cp:schemaversion`'s text under, so a manifest that states any
  other value is refused under `text-copy` (`TextDomain`), as every text its XSD's enumeration leaves out is, and one
  that states none breaks the manifest's content model. No law restates it. The profile lists the LTI resource types
  `imslti_xmlv1p1` and `imsltia_xmlv1p0` (lines 360 and 361), lists no `imsbasiclti_xmlv1p3`, and forbids
  `cpx:variant` (`maxOccurs="0"`, line 344). A resource's `type` is one the profile enumerates, spelled as the profile
  spells it, and that enumeration is the rule's one statement: it is the value domain the grammar reads
  `cp:resource`'s `type` under, so a type outside it is refused under `attribute-lexical`, the refusal of every value
  an XSD's enumeration leaves out, and the explanation lists the values the profile admits. No law restates it. The
  implementation guide names another schema version (section 6.1.1, Manifest), which the profile refuses, and spells
  the response-processing type `imsqti_responseprocessing_xmlv3p0` (section 6.2, Content), where the profile spells it
  `imsqti_resprocessing_xmlv3p0`. The packaging section of the 3.0.1 XSD binding, which marks itself not normative,
  says the schema version must be `3.0.1` (section 8, ASI Packaging), and spells the response-processing type as the
  profile does. This follows the profile XSD, the schema a manifest is validated against, and sets aside the
  implementation guide's version and spelling. This binds pantry and plate alike, so the two never read the same
  package differently, and both implement it. (The operator's ruling, accepting the renderer's default; applied in
  plate by its phase-4 delivery spec, section 4.3; 2026-11-04. Amended 2026-11-07 by RV seat VD (`6fd1d67d`), on the
  corpus verdict review: the rule was stated twice, by the enumeration and by a `ResourceTypeOf` relation read from it
  under the rule `resource-type`; the coordinator ruled the XSD's enumeration its home, as reading `section-without-parts`'s withdrawal
  leaves the content grammar the XSD's own, and the relation is deleted.)
- [`results-duration`] **A duration in a results report is a number of seconds.** Every duration a report writes, an item's built-in
  `duration` (a float) and a test's, part's or section's (base type duration, reading `duration-variable-type`), is its seconds in
  `xs:double`'s lexical form: `90.5`, never `PT1M30.5S`. Results Reporting defines a duration value as a time period
  "represented as a single float that records time in seconds", represented with `xsd:double` (QTI Results Reporting
  3.0, section 2.7.3, BaseTypeEnum), as the information model does (section 8.13, BaseTypeEnum), and the information
  model gives an item's `duration` as "a single float that records the accumulated time (in seconds)" (section
  2.2.2.2, Response Variable). The Results Reporting XSD types `value` as `xs:normalizedString` (`ValueDType`), so it
  cannot tell the two forms apart: one of 1EdTech's results examples writes its durations as ISO 8601 strings and
  still validates. Results Reporting's own basic example writes `100` (section 5.3.8.1). No package of this
  repository writes a results report today; this binds the value's text wherever one is written in Results
  Reporting's form, as CAT reading `cat-value-forms` writes a value (`docs/cat/readings.md`), and plate's own reading
  of a duration's text (`#plate/model/item.test.ts` holds it); pantry neither writes nor reads a report. This is not
  a case of documents in conflict: both specifications define the value as seconds, and an example the XSD cannot
  check is not followed. (The operator's ruling, accepting the renderer's default; applied in plate by its phase-4
  delivery spec, section 4.9; 2026-11-04. Rebound 2026-12-08, plate's results reports being deleted.)
- [`results-extensions`] **Withdrawn.** It read what extension content plate's results reports carried. The placement cutover deleted
  plate's results reports with its test-delivery engine (plate, 2026-11-17), and no package this repository admits
  writes a results report, so none holds what it read.
- [`skipping-responses`] **Withdrawn.** It read which responses count toward skipping under a test part's `allow-skipping="false"`, which
  plate delivered. The placement cutover deleted that engine (plate, 2026-11-17) and pantry stores no test (reading
  `tests-stored-as-defined`), so no package this repository admits holds what it read.
- [`anyuri-lexical`] **`xs:anyURI` is XML Schema 1.0's: a value is valid when XLink's escaping makes it an RFC 2396 URI reference
  as RFC 2732 amends it, and libxml2's verdict, which follows RFC 3986, is set aside where the two differ.**
  QTI's information model cites XML Schema Part 2 of 2 May 2001 ([XSCHEMA, 01]) and RFC 2396 ([URI, 98]),
  and QTI's XSDs use nothing of XML Schema 1.1, so XML Schema 1.0 decides. Its Part 2 (W3C Recommendation, 28
  October 2004, section 3.2.17.1) makes the lexical space the strings that, once XLink 1.0's section 5.4 escapes
  their disallowed characters, "result in strings which are legal URIs according to [RFC 2396], as amended by
  [RFC 2732]". That is RFC 2396's `URI-reference` (Appendix A) with RFC 2732's three changes (section 3), judged
  on the collapsed value (section 4.3.6). RFC 2732 takes `IPv6address` from RFC 2373 without saying whether
  its Appendix B rule or its section 2.2 text forms are meant, and the rule cannot derive the section's own
  example `::13.1.68.3`. So both are admitted, `::` standing for one or more zero groups and a dotted part
  allowed leading zeros (reading `nothing-valid-refused`, decision 227). libxml2, whose `xmllint` is the validity oracle, judges
  anyURI by RFC 3986 instead, with departures of its own, so the oracle and this reading disagree on these
  values, and each disagreement is recorded against this reading rather than counted as a defect. Nothing after
  the scheme (`foo:`) and a query with no path (`?q`): RFC 2396 refuses them, and libxml2 accepts them. A `[`
  or `]` in a query (`p?a[0]=1`) or after the first character of an opaque part (`foo:a[b]`): RFC 2732 admits
  it, and libxml2 refuses it. An authority that is a registry name holding a `:` or `@` beyond a host and a
  port (`http://h:abc/`, `http://a@b@c/`), and an empty port (`http://h:/`): RFC 2396 admits them, and libxml2
  refuses them. A port above 2,147,483,647: libxml2 refuses it. An IP literal that is not an RFC 2373 IPv6
  address (`[v1.x]`, `[zz]`, `[]`): libxml2 accepts it without reading it. Square brackets in a fragment
  (`#[x]`) are admitted by both. This binds pantry and plate alike, so the two never read the same URI
  differently. This is not a case of documents in conflict: XML Schema 1.0 decides, and libxml2 is a second
  implementation that reads the RFC that later replaced XML Schema 1.0's references. (Bjorn's ruling "the spec
  wins", 2026-11-05.)
- [`completion-status-name`] **The built-in outcome variable is `completionStatus`, spelled exactly; `completion_status` and
  `completion-status` name variables nothing declares.** The information model defines one built-in outcome
  variable, "'completionStatus', that is declared implicitly and must not appear in an outcome declaration"
  (section 2.2.2.3), and lists the reserved identifiers of the built-in session variables as "completionStatus,
  numAttempts and duration" (the `identifier` of OutcomeDeclaration, ResponseDeclaration and TemplateDeclaration,
  tables 4.5.1, 5.115.1 and 5.151.1). Every other variable must be declared (section 2.2.2), and identifiers "are
  always compared case-sensitively" (section 7.16). The implementation guide's examples and the results reporting
  specification's examples all write `completionStatus`. No QTI document writes `completion_status`, which is the
  CMI data model's element name (SCORM's `cmi.completion_status`), a data model QTI does not cite. The
  `max-attempts` description (table 7.19.1) twice writes "completion-status" beside `max-attempts` and
  `show-feedback`: prose converted to kebab case with its neighbours, not a second definition. So a set rule or a
  variable reference that names `completion_status` or `completion-status` names a variable nothing declares, and the
  document is refused under `variable-declared`. 1EdTech's `adaptive.xml` in the `maxfiles` and `test_package_minfiles` example
  packages is refused this way; the same item in its `items` package writes `completionStatus` and is not. The
  underscore in the value `not_attempted` belongs to a value of the identifier base type, not to a variable's name,
  and does not bear on it. This is not a case of documents in conflict: the XSD types the identifier as an `xs:NCName`
  and names no built-in, the information model defines the name, and every other QTI source agrees with it; one
  example disagrees with all of them. (Bjorn's ruling "the spec wins", 2026-11-05.)
- [`unsigned-sign`] **`xs:unsignedLong`, `xs:unsignedInt`, `xs:unsignedShort` and `xs:unsignedByte` admit a sign as
  `xs:nonNegativeInteger` does: `+` before any value, `-` only before zero.** XML Schema Part 2 (W3C
  Recommendation, 28 October 2004) says each "has a lexical representation consisting of a finite-length sequence
  of decimal digits" (sections 3.3.21.1 to 3.3.24.1). The same Recommendation derives each from the one before by
  `maxInclusive` alone, down from `xs:nonNegativeInteger` (sections 3.3.21 to 3.3.24, and Appendix A, where section
  3.3 says "the complete definitions of the built-in derived datatypes are provided"). Each therefore carries
  `xs:integer`'s pattern `[\-+]?[0-9]+` and `xs:nonNegativeInteger`'s `minInclusive` of 0 (section 4.1.2.1).
  Datatype Valid (section 4.1.4), the rule schema validity applies (Part 1, section 3.14.4), tests a literal
  against those facets and against no prose, so `+0`, `+1` and `-0` are valid and `-1` is not. XML Schema 1.0
  thus contradicts itself, and the derivation is followed for three reasons. Validity is computed from it. The
  Working Group settled the same contradiction for `xs:nonPositiveInteger` by correcting the prose to the
  derivation, and stated `xs:nonNegativeInteger`'s signs in the same erratum (E2-27, Rec issue R-149). And XML
  Schema 1.1 (Appendix I.2) revised the four types' prose "to agree with the schema for schemas by allowing for
  the possibility of a leading sign", keeping 1.0's schema for datatypes as it was. So this is XML Schema 1.0's
  own answer and is consistent with reading `anyuri-lexical`. `xs:nonNegativeInteger` (section 3.3.20.1) and
  `xs:positiveInteger` (section 3.3.25.1) need no ruling: their prose and their derivation agree, `+` before any
  value and `-` before zero for the first, `+` before a positive value for the second. libxml2 2.9.13, whose
  `xmllint` is the validity oracle, refuses every sign on the four unsigned types, as the uncorrected prose says.
  libxml2 2.13.0 and later accept them. The oracle's verdict is recorded against this reading rather than counted
  as a defect. A value keeps its spelling through a round trip. Under QTI's XSDs these four types appear only as
  MathML's `m:unsigned-integer`, and whether MathML's own notation (MathML 3, section 2.1.5.1) narrows it is
  reading `mathml-validity`'s question, not this one's. This binds pantry and plate alike. This is not a case of documents in
  conflict: XML Schema decides its own types, and where its prose and its derivation disagree, the derivation it
  validates by is followed. (Bjorn's ruling "the spec wins", 2026-11-05.)
- [`identifier-names-one-variable`] **An identifier names one variable among the declarations of its document.** The information model says "The
  purpose of the declaration is to associate an identifier with the variable" (section 2.2.2, Item Variables,
  https://www.imsglobal.org/spec/qti/v3p0/info#Variables). Each declaration's `identifier` adds "All item
  variables declared in an item share the same namespace" (section 4.5.1,
  `#RootCharacteristic_OutcomeDeclaration.Attr_identifier`,
  and sections 5.34.1, 5.115.1 and 5.151.1). A response's and a context's identifier is a UniqueIdentifier,
  "unique within the scope of the instance" (sections 5.115.1, 5.34.1 and 7.43). The XSD types the response's
  `UniqueIdentifierDType`, an `xs:ID`, and the context's `IdentifierDType`, an `xs:NCName`; the information model
  outranks the XSD, so a context declaration's identifier is unique among its document's IDs as a response
  declaration's is. An outcome's and a template's is an Identifier, which neither document makes unique. One
  identifier declared twice in one namespace would stand for two variables, and a variable expression that names it
  (section 2.11.1.2) could not tell which. So no two declarations of a document, of any of the four kinds, share an
  identifier. This is implied, not stated: no sentence calls an outcome's or a template's identifier unique.
  Across the four kinds this is not a case of
  documents in conflict: the information model implies the rule, and the XSD states it only for the response kind,
  which it types `xs:ID`. For a context's identifier among the document's IDs it is one, and the information model
  is followed over the XSD. (2026-11-05; the law `Declaration key`. Restated 2026-11-05 under "the spec wins": the
  earlier text said the XSD types a context's identifier `xs:ID`, which it does not.)
- [`response-identifier-declared`] **An interaction's `response-identifier` names a declared response variable.** The information model says each
  interaction "must be bound to a response variable" of the types it lists (section 2.4,
  https://www.imsglobal.org/spec/qti/v3p0/info#Main2p4; for example section 2.4.1.1, "The qti-choice-interaction
  must be bound to a response variable with a base-type of identifier and single or multiple cardinality"). It says
  "Response variables are declared by response declarations and bound to interactions in the itemBody" (section
  2.2.2.2, `#IV_Response`) and "All variables must be declared except for the built-in session variables" (section
  2.2.2). So a `response-identifier` that names no response declaration binds its interaction to nothing, and the
  item is refused. The built-in response variables `numAttempts` and `duration` are "declared implicitly", and the
  delivery engine maintains them (section 2.2.2.2), so an interaction bound to one is refused too. For the text
  entry interaction, whose reference the XSD types `xs:IDREF` (reading `text-entry-idrefs`), the XSD already resolves it; the
  extended text interaction's is an `IdentifierDType`, as every other interaction's is, and this rule resolves it.
  This is implied: the binding sentence and the declaration sentence together state it, and no single sentence does.
  This is not a case of documents in conflict. (2026-11-05; the law `Binding declared`. Corrected 2026-11-05: the
  earlier text called the extended text interaction's reference an IDREF.)
- [`least-at-most-most`] **A least count is at most its most, unless the most is 0.** The information model states this for each pair:
  - "min-choices must be less than or equal to the limit imposed by max-choices" (section 5.30.3,
    https://www.imsglobal.org/spec/qti/v3p0/info#DataCharacteristic_ChoiceInteraction.Attr_min-choices), with "If
    max-choices is 0 then there is no restriction" (section 5.30.2);
  - the same sentence for `min-associations` (sections 5.8.3, 5.57.2, 5.59.1, 5.60.1, 5.89.3), `match-min`
    (sections 5.7.9, 5.56.6, 5.58.6, 5.131.7), the hottext, hotspot, position object and select point
    interactions' `min-choices` (sections 5.66.2, 5.68.1, 5.107.2, 5.128.1), and an extended text interaction's
    `min-strings` (section 5.48.7: "min-strings must be less than or equal to the limit imposed by max-strings").
    A limit of 0 imposes none, so any least meets it, and reading `max-strings-zero` reads `max-strings="0"` the same way. The order
    and graphic order interactions state their own rule, with no 0 exemption, since neither gives 0 that meaning:
    reading `order-min-choices` reads it. The media interaction's plays have no such sentence. The Schematron states it (rule 13Ba),
    and reading `schematron-intent` reads it by intent, with `max-plays="0"` as no limit (section 5.92.3: "A value of 0 (the default)
    indicates that there is no limit"). This is stated, and is not a case of documents in conflict. (2026-11-05; the
    law `Choice bounds`. Corrected 2026-11-05: the earlier text said the order interactions have no sentence, which
    sections 5.61.2 and 5.97.3 are.)
- [`feedback-and-printed-variable-names`] **A feedback element names an outcome variable, and a printed variable an outcome or a template variable, the
  built-in `completionStatus` among them.** The information model states both:
  - Every feedback element's `outcome-identifier` is "The identifier of an outcome variable that must have a
    base-type of identifier and be of either single or multiple cardinality" (sections 5.49.1, 5.52.1, 5.93.1,
    5.148.1 and 5.157.2,
    https://www.imsglobal.org/spec/qti/v3p0/info#DataCharacteristic_FeedbackBlock.Attr_outcome-identifier).
  - A printed variable's `identifier` says "The outcome variable or template variable must have been defined. The
    values of response variables cannot be printed directly" (section 7.30.6,
    `#DerivedCharacteristic_PrintedVariable.Attr_identifier`).
    `completionStatus` is an outcome variable "declared implicitly", "a single identifier" (section 2.2.2.3), so a
    feedback element or a printed variable may name it. A response variable, declared or built in, is refused for
    both, and so is a feedback outcome of another base type or cardinality. This is stated, and is not a case of
    documents in conflict. (2026-11-05; the laws `Feedback reference` and `Printed
    variable reference`, which refused `completionStatus` until RD's patch and do not yet read the outcome's base
    type and cardinality.)
- [`mapping-base-type`] **A mapping maps a base type other than `file` and `duration`, of a variable that is not a record.** The
  information model's Mapping class is "A special class used to create a mapping from a source set of any
  base-type (except file and duration) to a single 'float'" (section 5.88,
  https://www.imsglobal.org/spec/qti/v3p0/info#Data_Mapping). Its map response expression "cannot be applied to
  variables of record cardinality" (section 2.11.1.5). The map response template's sentence "The template applies
  to responses of any base-type and cardinality" (section 2.5.1) says where the template may be used, not what a
  mapping maps, and is read with the class definition, which is the narrower and the more specific. This is stated.
  It is a sentence inside the information model read beside its class definition, not a case of documents in
  conflict. (2026-11-05; the law `MappableBaseType`.)
- [`selection-without-replacement`] **A selection without replacement selects at most its section's parts.** The information model says of `select`
  "The number of children to select may exceed the number of child elements defined only if with-replacement is
  true", and "Sub-sections always count as 1, regardless of how many child elements they have and whether or not
  they are visible" (section 5.129.1,
  https://www.imsglobal.org/spec/qti/v3p0/info#DataCharacteristic_Selection.Attr_select). So a section's parts
  (item references, sections and section references) are counted once each, and `select` above their number is
  refused unless `with-replacement` is true. `with-replacement` is an `xs:boolean`, so `1` is true; reading `boolean-lexical`
  binds `qti-value` only. This is stated, and is not a case of documents in conflict. (2026-11-05; the law `Selection
    bound`.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port needs
  implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s
  refusal of tests.)

- [`default-hotspot`] **A default hotspot is the last hotspot choice of its interaction, and a graphic gap match interaction has
  none.** The information model says "The default hotspot, if defined, must appear last":
  - in the HotspotChoice class (section 5.67, https://www.imsglobal.org/spec/qti/v3p0/info#Data_HotspotChoice),
    whose choices the hotspot and graphic order interactions hold;
  - in the hotspot interaction's `qti-hotspot-choice` (section 5.68.6).
    Of the graphic gap match interaction's hotspots it says "The default hotspot must not be defined" (section
    5.60.9). "Last" is last among the interaction's hotspots, which its content model places after its image, so it
    is its last element child: whitespace, comments and processing instructions after it are no hotspots and do not
    count. Of the graphic associate interaction's `qti-associable-hotspot` children, and of the AssociableHotspot
    class, it says no such thing (sections 5.59.4 and 5.7), so there a default hotspot may stand anywhere (reading
    `nothing-valid-refused`). This is stated, and is not a case of documents in conflict. (2026-11-05; the law `default hotspot last slot`,
    over `qti-hotspot-choice`, and `Graphic gap match default hotspot`. Corrected 2026-11-05: the earlier text cited
    the AssociableHotspot class for the rule, which it does not state, and the law that followed it refused valid
    graphic associate interactions.)
- [`wildcard-global-declarations`] **An element wildcard reads an element as a global declaration only where the schema set of the element's
  document declares it, and a `strict` wildcard refuses any other element unless its `xsi:type` names a type of
  that set or a built-in.** XML Schema 1.0 Part 1 (W3C Recommendation, 28 October 2004) defines `strict` as
  "There must be a top-level declaration for the item available, or the item must have an xsi:type, and the item
  must be valid as appropriate" (section 3.10.1). A `strict` wildcard's element has the context-determined
  declaration `mustFind` (section 3.10.4, Item Valid (Wildcard), clause 2). It is assessed strictly when its name
  resolves to a declaration in the schema the document is assessed against (section 3.3.4, Schema-Validity
  Assessment (Element), clause 1.1.1.3.2), or when its `xsi:type` resolves to a type definition there (clause
  1.2). A parent with a `mustFind` child that neither assesses, whose validity is unknown, is invalid (section
  3.3.5, Assessment Outcome (Element), [validity] clause 1.1.3). Under `lax` the element is assessed only where a
  declaration is found (section 3.10.4, clause 1), and otherwise against nothing. Which schema a document is
  assessed against is the application's to direct (section 4.3.2: an instance's `xsi:schemaLocation` hints are used
  "unless directed otherwise, for example by the invoking application"). QTI directs it. The full QTI 3.0.1 ASI XSD
  is the validator for every ASI file (reading `context-declaration-in-test`), and a manifest's is the 3.0.1 content-packaging XSD. Each XSD's
  `grpStrict.any` group says "the schema must be imported" (`imsqti_asiv3p0p1_v1p0.xsd` line 24013, the CP XSD line
  165, the DRD XSD line 102). So a document's schema set is its root XSD and every XSD that XSD imports, transitively,
  and an `xsi:schemaLocation` in the document adds nothing to it. The sets are four:
  - an item, section, stimulus, test, outcome declaration or response-processing template: the ASI XSD, with
    `xml.xsd`, XInclude, MathML 3 and SSML 1.1 (the ASI XSD, lines 12 to 15);
  - a manifest: the content-packaging XSD, with `xml.xsd`, LOM, the curriculum standards metadata, the QTI metadata
    and the content-packaging extension (the CP XSD, lines 12 to 16), which imports XLink and the AfA DRD (the
    `cpext/` XSD, lines 10 and 11);
  - an external LOM metadata file (`resourcemetadata/xml`): the loose LOM binding, which imports nothing;
  - a usage-data file (`qtiusagedata/xml`): the usage-data XSD, which imports nothing.

  So beneath `qti-companion-materials-info`, whose model ends in the `strict` `##other` wildcard of
  `grpStrict.any` (`imsqti_asiv3p0p1_v1p0.xsd` line 26275), an element of MathML, SSML or XInclude is assessed against
  its global declaration. An element of the DRD, such as `drd:educationalComplexityOfAdaptation`, has no declaration
  there, because the ASI XSD imports no DRD, and neither does one of LOM, the curriculum standards metadata, the QTI
  metadata, the content-packaging extension or usage data. In a manifest, the `strict` wildcards of the file metadata
  (`imsqtiv3p0p1_imscpv1p2_v1p0.xsd` line 251) and of the DRD's `accessForAllResource` (the DRD XSD, line 409) find no
  declaration for an element of the ASI namespace, MathML, SSML, XInclude or usage data. Under those wildcards such an
  element, like any element no declaration of the set names, stands only with an `xsi:type` that names a type of the
  document's set, or one of XML Schema's own (a built-in, or `xs:anyType`). It is then assessed against that type, as
  reading `wildcard-xsi-type` says. With no `xsi:type`, or with one that resolves to no type of the set, the element is refused: a DRD
  type is no type of an item's set. libxml2 2.9.13, whose `xmllint` is the validity oracle, refuses every element
  under a `strict` wildcard that has no declaration before it reads the `xsi:type`, so it refuses `<f:x
    xmlns:f="urn:f" xsi:type="xs:string">a</f:x>` there, which XML Schema assesses and accepts. Its verdict is recorded
  against this reading rather than counted as a defect. Under a `lax` wildcard, an element the document's set does not
  declare is foreign content, assessed laxly as readings `nested-root-in-wildcard` and `lax-content-prose-rules` say, and is not read as the declaration another set
  gives it. One limit follows from the grammar being one for every schema set, not one per set. A kind that stands in
  documents of more than one set has one set of wildcard admissions for all of them, and its `lax` wildcards read an
  element as its declaration when any of those sets declares it. Such kinds are LOM's, in a manifest and in an
  external LOM file, and the foreign kinds, in every document. That keeps reading `lax-content-prose-rules`'s walk beneath a foreign element
  in an item, where MathML, SSML and QTI's own global elements are read and judged. It also reads, in the same places,
  an element that the document's own set does not import. Beneath a foreign element in an item, a `lom:lom` is judged
  as LOM, where XML Schema would assess it against nothing, and beneath a LOM element in an external LOM file, a
  `drd:hazard` is judged as DRD's. Such an element is refused when it breaks its declaration. That is an exception to
  reading `nothing-valid-refused`, stated here as a known limit. It is closed when the grammar keys its admissions by schema set. The same
  limit holds for attributes. An attribute wildcard reads an attribute against a global declaration only where the
  schema set of the element's document holds one: `xml.xsd`'s four in the ASI and content-packaging sets, whose root
  XSDs import it, and XLink's ten in the content-packaging set alone, through the content-packaging extension
  (`cpext/imsqtiv3p0p1_cpextv1p2_v1p0.xsd` line 10); the loose LOM binding and the usage-data XSD import neither. An
  attribute is assessed only against "a declaration resolved to by its [local name] and [namespace name]", and under
  `lax` one with none is not assessed (sections 3.10.4 and 3.4.4, clause 3.2). One grammar serves all of a kind's
  documents, so a kind's `xml:` and XLink names are typed by the union of the sets its documents may be assessed
  against (`holdsGlobals` and `attributeSchemaSets` in `src/vocab/open.ts`): a LOM kind stands both in a manifest and
  in an external LOM file, and a foreign element in documents of every set. So in an external LOM file a repeated
  `xml:id` is refused under "DocumentId key" and `xml:space="bogus"` under "value domain", which XML Schema accepts
  there, an exception to reading `nothing-valid-refused` of the same kind. The document's root kind names its set (`cp:manifest`, `lom:lom`,
  `ud:usageData`, the ASI roots), but no attribute row reads it: `AttributeGrammar` is keyed by (governor, name),
  and the governor, `GoverningOf` on Node, holds no schema set. It is closed by a schema-set digit on
  `GoverningOf`, from the root kind, and governors per set for the 62 LOM kinds that hold an attribute wildcard and
  for the three foreign kinds (UP audit C32). This binds pantry and plate alike. This is not a case of documents in
  conflict: XML Schema decides how a wildcard finds a declaration or a type, and QTI's XSDs and reading `context-declaration-in-test` fix the
  schema each document is assessed against. (The DRD finding of seat QF, with QD's correction for `xsi:type` under
  `strict`; "the spec wins", 2026-11-05.)

- [`response-processing-resource-type`] **A response-processing resource's type is `imsqti_resprocessing_xmlv3p0`, as the content-packaging XSD
  enumerates it, and the implementation guide's `imsqti_responseprocessing_xmlv3p0` is refused.** The
  content-packaging XSD enumerates the values of a `cp:resource`'s `type`, and among them is
  `imsqti_resprocessing_xmlv3p0` (`imsqtiv3p0p1_imscpv1p2_v1p0.xsd` line 353). The implementation guide's table of
  resource types spells the same type `imsqti_responseprocessing_xmlv3p0`, "QTI 3 ResponseProcessing" (section 6.2,
  `impl.txt` line 13291). The guide is "an informative resource in the Document Set" that "does not include any
  normative requirements" (section 1.3, `impl.txt` lines 818 to 821). The ASI XML binding's list of the vocabulary
  names neither spelling, and its section says "This Section is NOT NORMATIVE" (section 8, ASI Packaging, `bind.txt`
  lines 434905 and 434933). The information model does not speak to packaging. So the XSD is the one normative source
  that states the vocabulary, and it decides: a resource typed `imsqti_resprocessing_xmlv3p0` is accepted, and its
  file is a document whose root is `qti-response-processing`, as for `imsqti_rptemplate_xmlv3p0`, both paired with the
  guide's section 6.2.4. A resource typed `imsqti_responseprocessing_xmlv3p0` is refused, because the XSD's
  enumeration refuses it and reading `nothing-valid-refused` refuses content that is not valid. This follows the XSD and sets aside the
  guide's table, as readings `pci-secondary-configuration` and `companion-material-names` set the guide aside where it disagrees with a normative definition. This is not
  an information-model-over-XSD case: the information model is silent, and the conflict is between the XSD and an
  informative guide. ("The spec wins", 2026-11-05.)
- [`prefix-binding`] **A prefix names the namespace its nearest declaration binds, in element and attribute names and in values of type
  QName alike, and a prefix nothing binds makes the document invalid.** Namespaces in XML 1.0 (Third Edition, W3C
  Recommendation, 8 December 2009) requires every prefix but `xml` and `xmlns` to be declared on the element that
  uses it or on an ancestor ("Namespace constraint: Prefix Declared", section 5), scopes a declaration to its element
  less the scope of any inner declaration of the same prefix (section 6.1), and makes conformance require both
  (section 7). XML Schema 1.0 reads a value of type QName the same way: a prefixed value needs a namespace in its
  element's [in-scope namespaces] with that prefix, and an unprefixed one takes the default namespace in scope, or
  none (Part 1, section 3.15.3, QName Interpretation, clauses 1.1 and 2.2; Part 2, section 3.2.18, whose note says
  the mapping "requires a namespace declaration to be in scope"). The values of type QName that QTI's schemas hold
  are `xsi:type` and each item of SSML's `role`, a list of `xsd:QName` (`ssml/synthesis-nonamespace.xsd` line 308).
  So an `xsi:type` or a `role` item whose prefix no declaration in scope binds is refused. That holds for the
  `xsi:type` of a foreign element under a `lax` or `strict` wildcard as well: with no element declaration, XML
  Schema still assesses the attribute against its built-in declaration (Part 1, section 3.2.4, Schema-Validity
  Assessment (Attribute), clause 1.2, and section 3.2.7), which the ur-type's `lax` attribute wildcard lets it
  find. Under `skip` nothing is assessed (section 3.10.1), and the value is kept as written. Every element and
  attribute name resolves its prefix the same way, to the namespace that is the name's. pantry states each of these
  as a law over its stored rows, the names and the QName values alike, and does not leave the names to its reader:
  a row whose prefix resolves to no binding, or to another namespace than its name's, describes no document, and
  the model stores nothing that no valid document is (AGENTS.md, "QTI first": the spec and XSD decide).

  A QName value's prefix is bound by the element's ancestors, a fact the rows do not hold (they hold each element's
  own declarations, `Namespace`, keyed by element and prefix), so the codec reads every value of a QName type with the
  bindings in scope where it stands, from its domain alone (`Qualified` of `src/grammar/domains.ts`: an `xs:QName`, or
  a list of them), an attribute's value and an element's text through one check (shred's `resolvesIn`). It refuses a
  value one of whose QNames has a prefix none binds, as XML Schema 1.0 Part 2, section 3.2.18 says: "The mapping
  between literals in the lexical space and values in the value space of QName requires a namespace declaration to be
  in scope for the context in which QName is used". An `xsi:type` is refused as `type-unresolved`; SSML's `role`, a
  list of `xs:QName`, and the text of an element an `xsi:type` of `xs:QName` governs, as `prefix-unbound`; both are
  `unmodeled-vocabulary` refusals, so no stored row holds such a value. No kind's own text is of a QName type. An
  element's or an attribute's name is held by the reader's namespace well-formedness (Namespaces in XML 1.0, section
  5, "Namespace constraint: Prefix Declared"), since crust's reader refuses a prefix no declaration in scope binds as
  a `WellFormednessError` (`packages/crust/src/read.ts`, resolving each name in its own pass, `packages/crust/src/namespaces.ts`). The corpus holds no
  `xsi:type` and no `role`, so no verdict moves. (The limit recorded 2026-11-06 from W5 seat PN, C48 of the port's
  audit, a local record not in the repository, closed 2026-11-07 by
  GEN-B (`5cdc88e7`), after the lexical differential found `ssml:token`'s `role="a:b"` accepted where xmllint refuses
  it.)

  This binds pantry and plate alike in what they refuse; how each enforces it is its own. This is not a case of
  documents in conflict: Namespaces in XML and XML Schema agree. (Bjorn's ruling "the spec wins", 2026-11-05.)

- [`governing-type`] **An element is judged under its governing type for everything XML Schema decides, and under its name for every
  rule QTI adds.** An element whose valid `xsi:type` names a type derived from its declared one is validated against
  the named type, its "actual type definition", and not the declared one (XML Schema Part 1, section 3.3.4, Element
  Locally Valid (Element), clauses 4 and 5.2.1; reading `xsi-attributes`). So its admitted and required attributes, their value
  domains, its content model, the domain of its text, and which of its values are IDs and IDREFs are the governing
  type's. Under the QTI 3.0.1 XSDs that reaches three groups. `qti-null`, `qti-exit-response`, `qti-exit-template` and
  `qti-exit-test` are declared `EmptyPrimitiveTypeDType` (ASI 3.0.1 XSD line 24052, a restriction of `xs:anyType`
  with no content), which 41 types extend, each with attributes only. `qti-description`, `qti-physical-material`
  and `qti-minimum-length`, and the metadata's `interactionKind` and `customTypeIdentifier`, are declared
  `xs:normalizedString` or `xs:integer`, whose restrictions an `xsi:type` may name. SSML's `speak` and `mark` each
  admit one derived type. So `<qti-null xsi:type="VariableDType" identifier="SCORE"/>` is valid and is accepted;
  `<qti-null xsi:type="VariableDType"/>`, without the `identifier` `VariableDType` requires, is invalid and is
  refused; and a `qti-exit-response` typed `TrackDType` needs `TrackDType`'s required `src`. The information model's
  own rules are stated of elements, not of types. It defines `qti-null` as the expression that "returns the NULL
  value" (section 6.9.19), and it states each interaction's rules of its element (section 2.4, as section 2.4.1.1's
  "The qti-choice-interaction must be bound to a response variable"). So a rule QTI adds to the XSD, stated by the
  information model or by a reading here, follows the element's name, and a type never carries it onto another
  element. `<qti-null xsi:type="TextEntryInteractionDType" response-identifier="R"/>` is a null expression: it binds
  no response and no interaction rule judges it, while its `response-identifier`, an `xs:IDREF` under that type,
  must still name an ID of its document, as XML Schema requires. This binds pantry and plate alike. This is not a
  case of documents in conflict: XML Schema decides validity against a type, and the information model names the
  elements its rules are about. (Bjorn's ruling "the spec wins", 2026-11-05.)
- [`inclusion-cycles`] **An inclusion never reaches itself, and an included fragment is read in place; an include pantry does not read is
  stored and never included.** A
  `qti-assessment-section-ref` "functions as a facade for the qti-assessment-section to which it refers", and the
  document that holds it, "with the refered-to section merged in, should behave exactly the same as a document that
  has all the same sections aggregated in one document" (information model, section 7.5, AssessmentSectionRef). An
  `xi:include` "is treated as if it was actually an instance of the root element of the fragment referred to"
  (section 2.12, Items and Test Fragments). A chain of section refs and includes that returns to a document already
  on it would merge that document into itself without end, which no aggregated document is, and "unbounded
  repetition is not supported" (section 2.8.3.2). For `xi:include` XInclude makes the same chain "a fatal error"
  (XInclude 1.0 Second Edition, W3C Recommendation, 15 November 2006, section 4.2.7, Inclusion Loops, and the same
  section of XInclude 1.1, the W3C Working Group Note of July 2016 that the information model cites). So a test or
  item whose section refs and includes, in any mix, reach a document already on their chain is refused, the refusal
  naming the chain. Two refs or includes of one document that are not nested are no loop (XInclude's own example in
  section 4.2.7), and reading `test-identifier-namespace` says what two placements mean. An included fragment is judged as part of the
  document that includes it, its interactions binding that item's responses and its identifiers counting among
  that document's, since XInclude's output "is a new infoset which merges the source infoset with the infosets of
  resources" its includes name (XInclude 1.0 Second Edition, §4, its result infoset), and the information model's
  Include is "the use of the XInclude feature" (§9.4.1, normative). An `xi:include` with an `xpointer` attribute,
  or with `parse="text"`, is valid: XInclude and its XSD admit both (`w3/XInclude.xsd` lines 22 to 24), and the
  sentences of section 2.12 that would forbid them ("the xpointer mechanism ... MUST NOT be used", "all included
  fragments must be treated as parsed xml") stand in a section the information model marks "NOT NORMATIVE" (§2).
  pantry neither evaluates an XPointer nor holds the bytes a text inclusion would include, so such an include is
  ignored, never refused (QTI 3.0 Conformance §3: "the applications must be able to ignore or remove the
  unsupported data"): it is stored as written, it is no site (`ReadInclude`), and it places nothing. XInclude's own
  rules still bind it: "The xpointer attribute must not be present when parse="text"" ("Include parse"), and a
  fragment identifier in its `href` is a fatal error ("Include fragment identifier"). This binds pantry and plate
  alike. (Bjorn's ruling "the spec wins", 2026-11-05; restated 2026-11-20 by lane PANTRY-CONFORM, SV-READ-05: the
  earlier reading refused `xpointer` and `parse="text"` on section 2.12's text alone.)
- [`test-identifier-namespace`] **The identifiers of a test's parts, sections, section refs and item refs are one namespace across the assembled
  test, and a section document a test places twice is written once.** The information model says "The identifier of
  the section or item reference must be unique within the test and must not be the identifier of any testPart"
  (section 4.2.1, AssessmentSection) and "The identifier of the test part must be unique within the test and must not
  be the identifier of any qti-assessment-section or qti-assessment-item-ref" (section 5.159.1, TestPart). The XSD
  types each `IdentifierDType`, an `xs:NCName` with no uniqueness, so this follows the information model. The test is
  the assembled test (reading `section-document`): the test document and every section document its section refs and includes reach
  (reading `inclusion-cycles`). So no two of those elements written in its documents share an identifier, whatever their roles: an
  item ref and a section named alike are refused, and so are a test part and an item ref, or a section ref and a
  section. Of a section ref's `href` the information model says "There is no requirement that this be unique. A test
  may refer to the same section multiple times within a test. Note however that each reference must have a unique
  identifier" (section 7.5.3). A section document placed twice is one document, and its identifiers do not collide
  with themselves: refusing it would refuse what section 7.5.3 calls valid (reading `nothing-valid-refused`). So the test is read as copies:
  an instance a section ref places, and the assembly's root, each anchor a copy, and an include splices its fragment
  into its parent's copy (`instanceAnchors`, `src/qti/overlay-queries/tests.ts`). "Test name key" keys the names
  within each copy (`AnchoredName`) and the distinct elements across the copies (`AssembledName`, two copies of one
  section document holding its elements once), so a fragment included twice into one copy holds its identifiers twice,
  as XInclude's merged document does, and is refused, while a section document referenced twice is not. The XML IDs of
  a test's documents are keyed the same way ("DocumentId key", `AnchoredId` and `CopiedId`,
  `src/qti/overlay-queries/identity.ts`): an ID of a section document referenced twice is held once, where each
  placement held it before and refused it. An item has no section ref, so its whole assembly is one copy and its keys
  are unchanged. Each placement is still an instance of everything the document holds, so a reference that names an
  item ref or a section through such a document, or one of their variables, resolves once for each placement. Reading
  `dotted-reference` accepts a reference only when exactly one reading resolves, so it is refused, its refusal naming both placements.
  A section ref, the facade of its placement (section 7.5), keeps its own distinct identifier and names that placement
  as a section does. This is a conflict inside the information model, between section 4.2.1's general sentence read
  across placements and section 7.5.3's specific one, and the specific one is followed for the case it names. (Bjorn's
  ruling "the spec wins", 2026-11-05.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1
  feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and
  §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests. The copies and the ID keys stated the same day on the lead's order
  that the normative text decides: section 4.2.1's uniqueness within the test, and section 7.5.3's permission to refer
  to one section many times.)

- [`branch-rule-targets`] **A branch rule names a reserved exit, or a later part of its own kind in its own test part, never inside a
  section a ref places from outside it, and never an item a replacement can repeat.** The information model says a
  branch rule "is evaluated after the item, section or part has been presented to the candidate. If the expression
  evaluates to 'true' the test jumps forward to the item, section or part referred to by the target identifier. In
  the case of an item or section, the target must refer to an item or section in the same test-part that has not
  yet been presented. For test-parts, the target must refer to another test-part" (section 5.23, BranchRule, and
  section 2.8.3.2), and reserves `EXIT_SECTION`, `EXIT_TESTPART` and `EXIT_TEST` (section 5.23.1). Of section refs
  it says "branching rules should treat referred sections as leaf nodes, that have no children that are amenable to
  branching separately from their immediate parent" (section 7.5). Of selection with replacement it says it "enables
  two or more instances of an item referred to by the same assessment-item-ref to appear in the sequence of items
  for a test. It is therefore an error to make such an item the target of a branch-rule" (section 5.98, Ordering).
  Read over the assembled test (reading `section-document`), each sentence is a rule a document can be judged by:
  - A target is one of the three reserved values, which are admitted on every branch rule, or the identifier of a
    test part, section, section ref or item ref of the assembled test.
  - On a test part a target names another test part, after it. On an item ref, section or section ref it names an
    item ref, section or section ref of the same test part, after the source's end: so neither the source, nor an
    ancestor of it, nor a descendant of it.
  - "After" is document order, which is the test's sequence wherever no shuffle can reorder the two. Where the
    section that orders them shuffles (`qti-ordering shuffle="true"` on their nearest common section, or on the
    section that an invisible common section with `keep-together="false"` mixes its children into, section 5.98),
    their order is drawn at delivery, and is judged only where `fixed` holds it in every draw. The information model
    says of `fixed` "If a child element is fixed it must never be shuffled. When used in combination with a
    selection rule fixed elements do not have their position fixed until after selection has taken place. For
    example, selecting 3 elements from {A,B,C,D} without replacement might result in the selection {A,B,C}. If the
    section is subject to shuffling but B is fixed then permutations such as {A,C,B} are not allowed whereas
    permutations like {C,B,A} are permitted" (sections 4.2.3 and 5.6.3). So a fixed block keeps its place among
    the selected blocks, which keep document order, and the unfixed blocks take the other places. A pool is a
    shuffling section with the invisible, not-kept-together sections it mixes in, and its blocks are their children
    that are no such section. A target is refused as backward where, in its pool, both blocks are fixed, or the
    target's block is fixed and every unfixed block follows it, or the source's block is fixed and every unfixed
    block precedes it (`fixedBackwardRows`, `src/qti/overlay-queries/tests.ts`). Every other drawn order is
    admitted in either direction. A pool any of whose sections selects with replacement is drawn too, since an
    element may stand in its sequence more than once and the sentence speaks of a selection without replacement.
    A site in a pool (a section ref or an include) is a block, and unfixed, since neither writes `fixed`. A pool
    that mixes in a section another document holds is read in its own document only, its order there drawn.
    (The `fixed` reading stated 2026-11-20 by lane IMPL-TESTS on the lead's order that the normative text decides,
    closing reading `nothing-valid-refused`'s recorded limit.)
  - An included fragment's root is a target, standing where its include stands: an include "is treated as if it
    was actually an instance of the root element of the fragment referred to" (section 2.12), and "Adaptive test
    branch rules can only refer to included or directly referenced sections" (section 7.5). Its order is the
    include's place, and its part and its repetition are its placed root's, so a root in another part, before the
    source, or under a replacement is refused as any target is (`branchCandidateRows`).
  - From outside a section document a ref places, no target lies inside it: the ref is the leaf. The information
    model both says "branching rules should treat referred sections as leaf nodes" and binds: "Adaptive test branch
    rules can only refer to included or directly referenced sections, they can not refer to sections that are in
    their turn included or referenced within the referenced section" (section 7.5, `info.txt:67325`). A branch rule
    written inside that document resolves within its own placement and may name what the document holds.
  - No target is an item ref under a section whose `qti-selection` has `with-replacement` true, anywhere above it.
  - The target names exactly one element that meets these conditions; one that two placements of a section document
    supply twice (reading `test-identifier-namespace`) is refused as ambiguous. This applies only to a rule outside the section document,
    whose target two placements can supply; a rule inside the document resolves within its own placement.
  - Each placed rule is judged per candidate, since the sentence names one: "the test jumps forward to the item,
    section or part referred to by the target identifier" and "the target must refer to an item or section in the
    same test-part that has not yet been presented" (section 5.23). Reading `test-identifier-namespace`'s "Test name key" leaves each placed
    rule at most one candidate: its own instance and its ancestors' are distinct copies or one copy's distinct
    elements, whose identifiers it holds apart, and from outside a referenced section nothing inside it is a
    candidate. So "Branch forward" over a rule's candidates, as `commonSectionCandidates` reads them, is the judgment
    of that one candidate. (Stated 2026-11-20 by lane IMPL-TESTS on the lead's order that the normative text
    decides.)
  - One fault, one rule. A target that names no element of an instance holding the rule's, or names one of the
    wrong kind, of another test part, or an item ref a replacement can repeat, breaks "Branch target" alone; only a
    target that rule admits by its name is judged by "Branch forward". The law oracle already reads the bullets in
    that order (`src/test/oracle-laws/tests.ts` `branchLawsOf`), and the schema states it: the resolution's target is
    a row of its own (`BranchTarget`), absent where nothing resolves, so its existence law refuses it; and
    `Branch_forward` holds of every target `Branch_target` refuses by its name. Before, an unresolved rule wrote a
    stand-in target, which broke both CHECKs, and PostgreSQL reported the one whose name sorts first,
    `branch_forward`.
  - Where a shuffle orders the two, that shuffle is a row of its own too (`BranchShuffle`): written only where the
    nearest name of the target's document holding the source and the target draws its children's order and its
    child holding the target does not hold the source, its `Branch_forward` proving exactly that, and counted by
    the target (`BranchTarget.shuffles`). A rule no shuffle orders has none, rather than a common element standing
    in as the target itself.

  Pre-conditions and branch rules are ignored in nonlinear mode (section 2.8.3), but the target rules are stated
  without that condition, so they hold in every mode. This binds pantry and plate alike. This is not a case of
  documents in conflict. (Bjorn's ruling "the spec wins", 2026-11-05; amended in phase 15, 2026-11-06, for the
  operator; decision 321.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the
  AlphaTest port needs implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which
  lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`numbered-reference`] **A numbered reference such as `Q01.2.SCORE` names an instance of an item ref that a selection with replacement can
  repeat, and nothing else.** The information model says "In adaptive tests that contain items that are allowed to
  be replaced (i.e. that have the with-replacement attribute set to "true"), the same item can be instantiated more
  than once. In order to access the outcome variable values of each instantiation, a number that denotes the
  instance's place in the sequence of the item's instantiation is inserted between the item variable identifier
  and the item variable" (section 2.11.1.2, Variable Expression). So reading `dotted-reference`'s numbered reading (item ref, number,
  variable) counts only where its item ref lies under a section whose `qti-selection` has `with-replacement` true,
  anywhere above it in the assembled test (reading `section-document`), and where its number is all digits and at least 1, the
  first instance being 1. No bound is set on the number: how many instances a selection draws is decided at
  delivery, and a number beyond them names an instance that was never drawn, which no static rule refuses. Elsewhere
  the numbered form names nothing, so a reference whose only resolving reading would be numbered names no declared
  variable and is refused (`variable-declared`). An unnumbered reference to a repeatable item ref, `Q01.SCORE`, is valid; the same
  section says which instance's value it reads. This binds pantry and plate alike. This is not a case of documents
  in conflict. (Bjorn's ruling "the spec wins", 2026-11-05.) In pantry the importer states each numbered reading that
  resolves (`NumberedReading`) and the database proves each: its spelling, its item ref one a replacement can repeat
  in its placement, its number at least 1, and its variable one its item names. The database cannot enumerate a
  numbered reading itself, so a name whose only readings are two numbered ones, through two item refs whose
  identifiers hold periods such as `A` and `A.1.B`, is the importer's to tell apart, a recorded under-refusal, absent
  from the corpus and from AlphaTest's served tests; it goes when grizzle splits a name at a period (the ask of
  2026-11-20). (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port
  needs implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which lifts reading
  `tests-stored-as-defined`'s refusal of tests.)

- [`root-namespace-refusal`] **Withdrawn.** It refused a document by its root's namespace before any of its names was read. A root in a namespace
  no vocabulary is in is refused as every unknown name is, under `unmodeled-vocabulary`.
- [`extension-attribute-lists`] **On an element the Schematron's extension-attribute lists cover, an attribute its XSD does not declare is a
  `data-` attribute, or the document is refused.** QTI's ASI binding says "5. The Schematron Rules. This Section is
  NORMATIVE" (`bind.txt` lines 431722 to 431724), and that its section 5.2, The Constrained Namespace Extension Rule
  Definitions, is "the set of schematron rules used to enforce the constraints on the naming convention for
  extensions to the list of XML attributes for an element", the convention being `(data-)[a-zA-Z0-9_\-\.]+`. The
  information model gives the same elements a `dataExtension` characteristic, "a characteristic in no namespace
  whose name starts with the string 'data-'" (for example section 4.1.9). The rules are the
  `RULESET_ROOTELEMENT_DATAEXTENSIONRULES`, `RULESET_GLOBALELEMENT_DATAEXTENSIONRULES` and
  `RULESET_LOCALELEMENT_DATAEXTENSIONRULES` patterns that the ASI XSD embeds, over 127 elements (from line 130). Read
  by their intent (reading `schematron-intent`), they bind: on those elements every attribute the XSD does not declare is an extension,
  and an extension is a `data-` attribute in no namespace, in reading `data-attribute-name`'s form. So an undeclared attribute in no
  namespace (`foo="x"`, or `patternMask` for `pattern-mask`), one in another namespace (`f:x`), and an `xml:`
  attribute the element does not declare (`xml:id`, `xml:space`) are refused there, though the XSD's `##any` `lax`
  attribute wildcard admits them. The information model and the normative binding agree, and both outrank the XSD's
  wildcard. Two things are no extension and are not refused: XML Schema's `xsi:` attributes, which "need not be
  declared to be allowed in instances, but must not be declared" (XML Schema Part 1, section 3.2.7) and which reading
  `xsi-attributes` governs; and namespace declarations, which are not attributes. `aria-keyshortcuts` on the empty
  element families is an undeclared attribute like any other and is refused there (reading `aria-keyshorts`). The lists' text is read by its intent, not copied: they test the name as written, so they
  are applied to expanded names, and they test only as many attribute positions as each list has names, so here every
  attribute is checked. On an element the lists do not cover, the XSD's wildcards admit what they admit. One
  covered element's class states a second extension characteristic: `qti-custom-interaction`'s `extension`, a
  `NamespaceLax`, "an extension point to enable any set of characteristics to be entered to support the definition
  of the custom interaction(s)", [0..unbounded] (information model §5.36.1), bound by the XSD's
  `extensionNamespaceLax.Attr`, an `##other` `lax` wildcard. Its Schematron list names `extension` as though it
  were an attribute, which no attribute is; read by its intent, the list admits that characteristic's attributes, so
  on `qti-custom-interaction` an attribute in a namespace other than QTI's (`f:config`), and an `xml:` attribute,
  is admitted beside the `data-` ones (lane PANTRY-CONFORM, SV-LAW-05, 2026-11-20). This binds pantry and plate
  alike. One corpus package's verdict moves:
  `qtiv3-examples/items/shared-vocabulary/shared-vocabulary-imsmanifest.zip`, which the oracle otherwise accepts, is
  refused `attribute-admission`, for `object@alt` (120 occurrences; `object` declares no `alt` in the ASI XSD) and
  `qti-extended-text-interaction@patternMask` (one, for `pattern-mask`). The committed verdict file's row stays
  `refused`; only its rule moves, from `unmodeled-vocabulary` to `attribute-admission`. (Bjorn's ruling "the spec
  wins", 2026-11-05.)
- [`no-advisory-reading`] **No reading is advisory.** Every rule a reading here states is enforced wherever a package decides validity, as
  every rule of the XSDs is. In pantry that is a law PostgreSQL checks over the stored rows: "Every rule QTI states
  becomes a rule PostgreSQL enforces through grizzle, so invalid QTI cannot be stored", including "every structure
  and rule of the languages QTI embeds", the intent the deleted `docs/qti-intent.md` recorded and AGENTS.md's "QTI
  first" keeps. So
  the eight readings that had no law, `mathml-validity` (MathML), `ssml-document-is-fragment` (SSML fragments), `schematron-intent` (the Schematron by intent), `ssml-speak-version`, `ssml-meta-name`, `ssml-voice-languages` and
  `ssml-voice-prosody-attributes` (SSML's `version`, `meta`, `voice` languages and surviving attributes) and `xsi-attributes` (the `xsi:` attributes), are each
  a law, as every reading after them is. A rule a package cannot yet check is a recorded limit with its reason, as
  readings `unchecked-xsi-type`, `wildcard-xsi-type` and `wildcard-global-declarations` record theirs, never a rule followed only where it is convenient. This rules how the
  readings bind, not what the specification says, and it changes no verdict. (Bjorn's ruling "the spec wins",
  2026-11-05.)
- [`binding-and-count-sentences`] **The information model's binding and count sentences that no other reading restates hold as written.** Each is
  stated, and each admits content the XSD accepts, so a package that lacks it under-refuses:
  - "If max-choices is greater than 1 (or 0) then the interaction must be bound to a response with multiple
    cardinality", of the `max-choices` of the choice (section 5.30.2), hottext (5.66.1), hotspot (5.68.2), position
    object (5.107.3) and select point (5.128.2) interactions, and the same sentence of `max-associations` on the
    associate (5.8.2), gap match (5.57.3), graphic associate (5.59.2), graphic gap match (5.60.2) and match (5.89.2)
    interactions. An unwritten count is read as its XSD default.
  - "Each response variable declared may be bound to one and only one interaction" (section 2.2.2.2): no two
    interactions of an item, its included fragments among them (reading `inclusion-cycles`), name one response variable. "May"
    makes the binding optional, and "one and only one" bounds it.
  - A position object interaction's `min-choices`, where written, is at least 1: "If specified, min-choices must be
    1 or greater" (section 5.107.2). The XSD allows 0.
  - A PCI's `qti-context-variable` names a context variable: it "allows an item author to bind a context variable
    to the PCI instance" (section 5.106.6), the context variables are the declared ones and the built-in
    `QTI_CONTEXT` (section 2.2.2.1), and "All variables must be declared except for the built-in session variables"
    (section 2.2.2). The Schematron's rule 20Ba states the same.

  The other rules found with these live in the reading that states their kind: `min-strings` at most `max-strings`
  in reading `least-at-most-most`, a feedback outcome's base type and cardinality in reading `feedback-and-printed-variable-names`, no default hotspot in a graphic gap
  match in reading `default-hotspot`, the order interactions' counts against their choices in reading `order-min-choices`, and the XInclude rules in
  reading `inclusion-cycles`. This binds pantry and plate alike. This is not a case of documents in conflict. (Bjorn's ruling "the
  spec wins", 2026-11-05.)

- [`resource-href`] **A resource names a document only through its `href`, and a resource with no `href` names none: its files are
  files.** IMS Content Packaging 1.2 makes a resource's `href` the locator of its content, and its files mere
  locators: "A value declared for Manifest.Resources.Resource{Href} represents a URL that can be used to locate and
  access the content described by the resource", and "A value declared for Manifest.Resources.Resource.File{Href}
  shall be a locator for a single digital resource, with no other implication as to the use of the resource so
  identified" (Information Model, Version 1.2 Public Draft v2.0, section 6.11.3, the Href class; line 3303 of the
  published `imscp_infov1p2pd2.html`); "A value declared by a Resource{ Href } object is a launchable URI" (section
  6.6.2, the Resource class; line 2383). So a resource of a type `RootOfType` maps names the document at its `href`,
  which is read as a document of that type, and the `href` is one of its own files (the same section 6.6.2: "A file
  reference declared in a Resource{ Href } shall have an associated declaration in a File object in the same
  Resource"). A resource with no `href` names no document, whatever its type and however many files it lists, and
  each of its files is an entry like any other, which a `cp:file` must still list (reading `packaged-xsds`). This sets aside the
  sole-file convention no source states: the old importer read an hrefless outcome, response-processing or metadata
  resource through its one file and refused one listing several as `record-unnamed`, and the oracle's
  `documentsOf` read every hrefless document-typed resource through its one file. The corpus moves no verdict: one
  package, `qtiv3-examples/packaging/maxfiles/maxfiles.zip`, has hrefless document-typed resources (two
  `imsqti_rptemplate_xmlv3p0` resources of one file each), and the oracle judges it refused under `variable-declared` with those two
  files read as documents and without them. This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-06 by W5 Q5.06 under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`ncname-characters`] **An `xs:NCName` takes its name characters from XML 1.0 Second Edition, as XML Schema 1.0 reads them, and the
  production states no length.** XML Schema Part 2 (W3C Recommendation, 28 October 2004) gives `NCName` the lexical
  space of the `NCName` production of Namespaces in XML (section 3.3.7), whose 1999 Recommendation writes it as
  `(Letter | '_') (NCNameChar)*` over XML 1.0's `Letter`, `Digit`, `CombiningChar` and `Extender` (productions [4] and
  [5]). Part 2's schema for schemas states the same type as the pattern `[\i-[:]][\c-[:]]*`, and its Appendix F
  defines `\i` as the characters `Letter | '_' | ':'` match and `\c` as those `NameChar` matches (section F.1.1),
  citing XML 1.0 Second Edition, whose `Letter` is `BaseChar | Ideographic` (Appendix B). XML 1.0 Fifth Edition's
  `NameStartChar` and `NameChar` (productions [4] and [4a]) hold every one of those characters and more, so the two
  readings differ in two cases, and both are refused here:
  - a character no Second Edition table holds, anywhere in the name: a letter Unicode assigned after version 2.0,
    such as `㐀` (U+3400), a character of the supplementary planes, such as `𐀀` (U+10000), or one the Second
    Edition leaves out on purpose, such as `Ĳ` (U+0132);
  - a character the Second Edition admits only after the first, written first: an `Extender` such as `ː`
    (U+02D0), so `ːa` is refused and `aː` is accepted.

  libxml2 2.15.2's `xmllint` accepts each of these, since it reads the name types by XML 1.0 Fifth Edition's
  `NameStartChar` and `NameChar`, so the lexical oracle records that departure (`fifthEditionNames`,
  `src/test/lexical-harness.ts`), as 0b107afeb re-derived the records on 2.15.2; libxml2 2.9.13 gave this reading's
  verdict. The production states no length, so a name of any length is valid. A name is bounded only where a key
  or a query holds it, as reading `key-text-length`'s table states (a foreign element's namespace name and local
  name, `foreignNameBytes`, among them): a stated limit of the representation, not of `xs:NCName`. No read orders by
  a name or a prefix (an element's attributes and namespace declarations are sets, which the model orders on the
  host). Every type
  derived from `xs:NCName` reads it so: `xs:ID`, `xs:IDREF`, `xs:ENTITY` and QTI's identifier types, and the bare
  variable reference that names a declaration, and every name an XML Schema 1.0 regular expression's `\i` and `\c`
  judge: a `pattern-mask`'s (reading `pattern-mask-escapes`, as amended) and a value pattern the schema states over QTI's identifier
  types, such as a pair's two identifiers. Part 2 defines `\i` as "the set of initial name characters, those ·match·ed
  by Letter | '_' | ':'" and `\c` as "the set of name characters, those ·match·ed by NameChar" (section F.1.1), linked
  to its normative reference "XML 1.0 (Second Edition)", http://www.w3.org/TR/2000/WD-xml-2e-20000814 (Appendix H.1),
  and XML 1.0 Fifth Edition's Appendix B says "the productions in this Appendix are now orphaned and not used anymore
  in determining name characters", a specification referring to them to cite "the relevant production(s) in the Fourth
  Edition". A name a document's markup writes (an element's or an attribute's name, an entity reference's, a
  processing instruction's target, a namespace prefix) is no value of a type: XML 1.0 Fifth Edition's well-formedness
  judges it, by `NameStartChar` and `NameChar`. This binds pantry and plate alike. This is not a case of documents in
  conflict: QTI's XSDs are XML Schema 1.0 (reading `anyuri-lexical`), and XML Schema 1.0 decides the lexical space of its own types.
  (Decided 2026-11-06 under Bjorn's standing ruling of 2026-11-05 that the spec wins. Restated 2026-11-19 by the
  readings clerk, on UNIFY-EDU's census: this reading stands, and reading `pattern-mask-escapes`'s `\i` and `\c` now follow it.)

- [`entity-reference-name`] **An entity reference's name is an `NCName`: no entity name holds a colon.** Namespaces in XML 1.0 (Third
  Edition), section 7, Conformance of Documents: in a namespace-well-formed document, "No entity names, processing
  instruction targets, or notation names contain any colons." XML 1.0's `EntityRef` production takes any `Name`, a
  colon included, and crust's reader reads `&a:b;` where an external subset could declare it, so the document layer
  refuses it: a node of kind `entityRef` holds `&` and an `NCName` and `;` (the `entityRef_arm` check of
  `src/qti/chardata.ts`). The rule binds every entity name, an unexpanded reference inside an attribute value too.
  The corpus moves no verdict: its 28 packages' 395 XML files hold 70 entity references, none whose name has a
  colon, counted by a byte scan of every `.xml`, `.xhtml`, `.html`, `.svg` and `.xsd` file of each package's
  directory form for `&name;` with a colon in `name`. This binds pantry and plate alike. This is not a case of
  documents in conflict: Namespaces in XML decides the names a namespace-well-formed document holds, and every QTI
  document is read under it. (Decided 2026-11-06 by W5 Q5.04 under Bjorn's standing ruling of 2026-11-05 that
  the spec wins.)
- [`repeated-wildcard-order`] **A repeated wildcard keeps its sequence's order: after a child the wildcard holds, no element of an earlier
  particle follows.** XML Schema 1.0 Part 1 (W3C Recommendation, 28 October 2004), section 3.8.4, Validation Rule:
  Element Sequence Valid, accepts a sequence's children only where "there is a partition of the sequence into n
  sub-sequences such that n is equal to the cardinality of {particles}", each sub-sequence valid, in order, against
  the corresponding particle. So once a child falls to a later particle, no child after it falls to an earlier
  one. `CompanionMaterialsInfoDType` is the sequence `qti-calculator*`, `qti-rule*`, `qti-protractor*`,
  `qti-digital-material*`, `qti-physical-material*`, then `grpStrict.any`'s `##other` `strict` wildcard, repeated
  (`imsqti_asiv3p0p1_v1p0.xsd` lines 26269 to 26275 and 24018). A `##other` wildcard matches no element of the ASI
  namespace (section 3.10.4, Wildcard allows Namespace Name), so `qti-companion-materials-info` refuses a
  `qti-physical-material` after an `ssml:speak`, an `ssml:audio` or an `m:math`. The DRD's
  `Access_For_All_Resource.Type` ends the same way, with `drd:isPartialAdaptationOf*` and then `grpStrict.any` (the
  DRD XSD, lines 408 and 409, the wildcard at line 107). So `drd:accessForAllResource` refuses a
  `drd:isPartialAdaptationOf` after a child its wildcard holds.

  libxml2 2.9.13's `xmllint`, the validity oracle, accepts both. Its automaton for a wildcard that may repeat
  returns to the state the wildcard starts in (`xmlschemas.c` lines 12852 and 12924), which is the state its
  preceding particle ends in. An element particle that repeats without bound from at most one occurrence ends in a
  state that repeats it (line 12791). So the element just before the wildcard is admitted again after any child
  the wildcard holds. An element of an earlier particle, such as `qti-digital-material` or
  `drd:isFullAdaptationOf`, stays refused. Every content model of the pinned XSDs was walked through that
  construction, and these two are the only ones it widens. Its verdict is recorded against this reading rather
  than counted as a defect of the grammar, which keeps the XSD's order. The corpus moves no verdict: its one
  `qti-companion-materials-info` (`testWithLti.zip`'s `elements.xml`) holds a lone `qti-digital-material`, and no
  corpus document holds an `accessForAllResource`. This binds pantry and plate alike. This is not a case of
  documents in conflict: XML Schema decides how a sequence partitions its children. (Decided 2026-11-06 by W5 seat GX
  under Bjorn's standing ruling of 2026-11-05 that the spec wins.)

- [`variable-mapping-target`] **A variable mapping's target names no other variable its item ref's item holds.** The information model says
  "Variable mappings allow outcome variables declared with the name source-identifier in the corresponding item to
  be treated as if they were declared with the name target-identifier during outcome processing" (section 7.48,
  VariableMapping, https://www.imsglobal.org/spec/qti/v3p0/info#Data_VariableMapping), and of every declaration's
  identifier "The identifiers of the built-in session variables are reserved. They are completionStatus, numAttempts
  and duration. All item variables declared in an item share the same namespace" (section 4.5.1, and sections
  5.115.1 and 5.151.1). Reading `identifier-names-one-variable` gives one variable per identifier. A mapping's target is a name of the item's
  variables in the test's view of them, so a target that another variable of the item already holds would make two
  variables of one name there: one the item declares, other than the mapping's own source; one another mapping of
  the same item ref names; or a built-in session variable. Each is refused, the identifiers compared collapsed. A
  mapping whose target is its own source maps nothing away and is valid. This binds pantry and plate alike. This is
  not a case of documents in conflict. (Decided 2026-11-06 by W5 seats UP and Q5.13 under Bjorn's standing
  ruling of 2026-11-05 that the spec wins.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1
  feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and
  §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`map-key-repeats`] **A mapping's map keys may repeat, and a response that several entries match takes the first one listed.** The
  information model says "The map is defined by a set of mapEntries, each of which maps a single value from the
  source set onto a single float" (section 5.88.4, https://www.imsglobal.org/spec/qti/v3p0/info#Data_Mapping, and
  section 7.21). That describes each entry; it bans no two entries that name one value, and no XSD carries a
  uniqueness constraint over them (no `xs:unique` or `xs:key` in `imsqti_asiv3p0p1_v1p0.xsd`). Where QTI states a
  tie-break it is order: an area mapping's areas are checked with "those listed first taking priority" (section
  5.115), and a mapping is read the same way (reading `string-map-key-case`). So a repeat is lawful and well defined, whatever its form:
  a key written twice, `1` and `01` in an integer mapping, `1` and `1.0` in a float mapping, `A B` and `B A` in a pair
  mapping, `1 2` and `01 +2` in a point mapping, and `York` and `york` in a string mapping, whatever each entry's
  `case-sensitive` says ("Used to control whether or not a qti-map-entry string is matched case sensitively. The
  default value is false", section 7.21.3). An entry a value an earlier entry matches never reaches is never used, as
  BG010 (`QTI3_BeginnersGuide_Examples/items/BG010.xml`) shows, writing `York` with `case-sensitive="true"` mapped to
  1 before `york` with the default mapped to 0.5. pantry holds every entry as one `MapKey` row, a view of its
  `map-key`, under no key, and refuses only a key its base type spells no value of (`Typed_attribute_value`, readings
  `typed-value-whitespace` and `match-table-target-value`); plate takes the first listed entry that matches. The corpus holds no exact or typed repeat, and four
  case-only pairs, which both sides accept. This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-06 by W5 seat Q5.11; restated 2026-11-14 by the operator's ruling on the conformance
  sweep's F5, "repeated map keys are admitted, and the first match wins", which lifts the uniqueness the 2026-11-06
  reading, decision 321 (6), readings `map-key-base-type` and `string-map-key-case` held.)
- [`area-mapping-points`] **An area mapping maps points.** The information model says of AreaMapping "A special class used to create a
  mapping from a source set of point values to a target set of float values" (section 5.5,
  https://www.imsglobal.org/spec/qti/v3p0/info#Data_AreaMapping), so a `qti-area-mapping`'s response declaration is
  of base type point, and one under a declaration of any other base type is refused. The XSD admits the element
  under any response declaration and does not decide this. This binds pantry and plate alike. This is not a case of
  documents in conflict. (Decided 2026-11-06 by W5 seat Q5.11 under Bjorn's standing ruling of 2026-11-05 that
  the spec wins.)
- [`lookup-sets-single-outcome`] **A lookup table sets a single outcome.** The information model says a lookup table maps "a numeric source value
  to a single outcome value in the declared value set" (section 4.5.13,
  https://www.imsglobal.org/spec/qti/v3p0/info#DataAttribute_OutcomeDeclaration_lookupTable), so a
  `qti-match-table` or `qti-interpolation-table` belongs to an outcome declaration of single cardinality, and one
  under a multiple, ordered or record outcome is refused. Its entries' `target-value` and its own `default-value`
  are values of that outcome's base type (reading `match-table-target-value`), read collapsed unless the base type is string (reading `typed-value-whitespace`). The XSD does not decide this. This
  binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06 by W5 seat Q5.11
  under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`text-id-binding`] **An ID that an element's text carries is bound to that element's parent.** XML Schema 1.0 Part 1 (§3.15.5,
  Schema Information Set Contribution: ID/IDREF Table) enters in the table "every attribute or element information
  item" validated by a type that "is the built-in ID, IDREF or IDREFS simple type definition or a type derived from
  one of them", and gives each id a `[binding]`: "A set consisting of every element information item for which …
  it has an attribute information item in its [attributes] or an element information item in its [children] which
  was ·validated· by the built-in ID simple type definition or a type derived from it whose [schema normalized
  value] is the [id] of this ID/IDREF binding". Validation Root Valid (ID/IDREF) (§3.3.4, cvc-id clause 2) refuses
  a binding "whose [binding] has more than one member". So an ID that an element's own text carries, where the
  element's governing type reads its text as an `xs:ID` (in the pinned grammar only an `xsi:type` gives one, on
  `qti-description`, `qti-physical-material`, `csmd:GUID`, `csmd:label`, the DRD and QTI metadata kinds of string
  content, and the three foreign element classes), is bound to the element's parent. Two ID-typed children of one
  element with one value are one binding of one member, and valid; so are an element's ID attribute and its
  ID-typed child of one value; two such children under different parents are refused, as two elements with one ID
  attribute value are. XML Schema 1.1 (§3.17.5.2) keeps the same `[binding]`, "an attribute information item in
  its [attributes] or an element information item in its [children] whose ·actual value· is or contains the [id]",
  and differs only in reading the `[schema actual value]`, so a default or fixed value takes part, and an id inside
  a list. A text of an `xs:IDREF` or `xs:IDREFS` type names ids of its document as an attribute's does. libxml2
  2.9.13's `xmllint`, the validity oracle, enters no element-typed ID or IDREF in its table: on a schema whose
  `parent` holds `id` children of type `xs:ID` and `ref` children of type `xs:IDREF` beside an `xs:ID` attribute,
  it accepts two parents each holding the id `a`, and a `ref` that names no id, while it refuses two attributes
  of the one value `a`. Its verdict is recorded against this reading. No corpus document writes an `xsi:type`, so
  no verdict moves. This binds pantry and plate alike. This is not a case of documents in conflict: XML Schema
  decides its own ID table. (Decided 2026-11-06 by W5 seat PI under Bjorn's standing ruling of 2026-11-05 that
  the spec wins.)
- [`href-resolution`] **An href is read as its path and its params, and the importer resolves its path before any row is written:
  merged with its base, its dot segments removed and each segment percent-decoded, so a law compares resolved
  paths.** IMS Content Packaging 1.2 (Information Model, Version 1.2 Public Draft v2.0, section 6.6.2, the Resource
  class; line 770 of `imscp_infov1p2pd2.txt`, line 2384 of the published `.html`): "A file reference declared in a
  Resource{ Href } shall have an associated declaration in a File object in the same Resource. The Href of the
  associated File object shall reference the same file as the Resource{ Href }. The Resource{ Href } and associated
  File{ Href } URIs may differ in that the Resource{ Href } may contain “launch” parameters in the URI." RFC 3986
  (section 3.3, line 1204): "The path is terminated by the first question mark ("?") or number sign ("#")
  character, or by the end of the URI." So every href is read in two written pieces, `path ‖ params`: `path` up to
  its first `?` or `#`, and `params`, empty or the query and fragment from there. Only the path names a file: a
  resource's launch parameters, a reference's query or media fragment (`#t=00:00:01`) name no other file.

  Every href is resolved by the importer before its row is written (`src/import/overlays/package.ts` `resolveIn`),
  a `cp:file`'s and a `cp:resource`'s as much as a document's reference, by RFC 3986's reference resolution
  (sections 5.2.2 to 5.2.4, lines 1701 to 1844) in these steps:
  - The value is read by its attribute's whitespace class (XML Schema Part 2, section 4.3.6): an `xs:anyURI`, every
    QTI `href`, every manifest href and every `xml:base`, collapses; HTML's `URLDType` (`src`, `srcset`, `poster`),
    an `xs:normalizedString`, replaces each tab, line feed and carriage return with a space; `object@data`, an
    `xs:string`, is kept as written. The spaces around it are then set aside, as an `xs:anyURI` collapses them and
    an HTML URL may be "potentially surrounded by spaces".
  - A path that starts with a scheme (an absolute URI, reading `absolute-hrefs`) or with `/` is external, admitted and never
    resolved where a `cp:file` or a content reference holds it, and refused where a law needs it to name an entry
    (a document-typed resource's href, "Document entry"). The second is a judgment: RFC 3986 (section 4.2,
    line 1440) calls a reference that begins with `//` a network-path reference and one that begins with a single `/`
    an absolute-path reference, and both resolve against the authority and root of the location a package is read
    from, not against the package's own root; Content Packaging binds only "a URI that resolves to a location
    within the InterchangePackage" (InterchangePackage (b) and (d), lines 409 and 411), says that "The files
    described by a resource may be local or remote" (line 276), and has the references from the root manifest to
    files in a package interchange file be relative references, "relative to the root of the PIF" (PIF (d), line
    416).
  - A path that is empty, as the empty reference, a query alone and a fragment alone have, names its own document
    (RFC 3986, section 4.4: such a reference's "dereference should not result in a new retrieval action"), even in
    the scope of an `xml:base`, and is never resolved.
  - Any other path is merged with its base (section 5.2.3): the `xml:base` in scope (reading `file-references`), each resolved
    against the one above it, or else the document's own path, the manifest's directory being the package root.
    Its dot segments are then removed (section 5.2.4), a segment written `%2E` or `%2e` counting as a `.`, since a
    percent-encoded unreserved character is the character itself (sections 2.3 and 6.2.2.2). A path whose `..`
    segments climb above the package root resolves outside it, external and admitted, as `../../a.png` from
    `items/` is: the package root is a directory of the location the package is read from, not the URI's root.
  - Each segment that remains is percent-decoded (section 2.1), its octets read as UTF-8 (section 2.5, and XLink
    1.0's section 5.4, which escapes a character outside the URI set as its UTF-8 octets). The importer decodes
    after it splits the path at `/`, so a `%2F` stays data within its segment (section 2.2: a percent-encoded
    reserved character is not equivalent to the character). The path names the entry it spells: `my%20sign.png`
    and `my sign.png` from `items/i.xml` both name `items/my sign.png` (Aiden's ruling of 2026-11-06, PR #46
    comment 3: an href is percent-decoded before it is resolved, RFC 3986 sections 2.1 and 5.2, which goes past
    main, whose resolver never decoded), `images/../images/sign.png` names `items/images/sign.png`, `a/./b.png`
    names `items/a/b.png`, and `a/b/..` names the directory `items/a/`, which no entry is (`file-exists`). A segment
    may be empty: RFC 3986 (section 3.3) writes a relative path from the root as `path-rootless = segment-nz *( "/"
    segment )`, with `segment = *pchar`, so its first segment holds a character and a later one may hold none, and
    dot-segment removal (section 5.2.4) keeps an empty segment as it finds it. So `media//a.png` from `item.xml`
    names the entry `media//a.png`, which a zip may hold and the importer stores (`resolvedPathPattern`, "the first
    nonempty"). plate keys a file's address by the same path (`isPackagePath` in `src/model/url.ts`, which
    `configure` brands each `assets` key through): not empty, its first segment and its last not empty (a path ending
    in `/` names a directory, which no entry is), and no `.` or `..` segment, an empty segment between two others
    admitted. So a package the importer stores renders: a reference to such an entry names a file `assets` can give
    an address. (Decided 2026-11-14 by main on S7's probe, under Bjorn's standing ruling of 2026-11-05 that the spec
    wins.)

  A resource's href names the document at its resolved path (reading `resource-href`); `href-listed` compares it with its own
  files' resolved paths, and an external href with its files' hrefs as written, since the representation resolves
  no URI outside the package. No relation can percent-decode a name, so the resolution is the importer's: the
  database holds each href's outcome (`HrefScope`: `entry`, `external`, `document` or `unresolved`) and the path it
  names, compares the path with `Entry`, and proves what a row can (a resolved path holds no dot segment, a target
  with a scheme or a leading `/` is external, only an empty target names its document); the law oracle resolves by
  a second implementation of RFC 3986 that shares no code with the importer (`src/test/resolution.ts`), the
  differential that holds the importer to the RFC.

  What the importer reads no name from is refused under the stated limit "Href form" (`href-form`), never under a
  law of Content Packaging or QTI, each for a cause the representation cannot state, and each lifted by what is
  named:
  - a `%` that starts no percent-encoding (`a%zz.png`, a `%` at the end): RFC 3986 (section 2.1) gives it no octet,
    so the path names nothing, while the URL Standard keeps it as written, as a validation error; an `xs:anyURI`'s
    value domain refuses it first (reading `anyuri-lexical`). A ruling that a URL-typed attribute follows the URL Standard there
    would lift it.
  - percent-encoded octets that spell no UTF-8 (`%FF`, a lone `%C3`): an entry's path is Unicode text, so the
    octets name no entry the representation can compare with; which file they name depends on the archive's own
    name encoding (a zip without its UTF-8 flag names in code page 437). Reading an entry's name as the octets the
    archive stores would lift it.
  - a segment that decodes to a `/` or U+0000 (`a%2Fb.png`, `%00`): the `/` is data in its segment, naming a file
    whose name holds `/`, and a resolved path is one text whose segments are separated by `/`, so it cannot hold
    that segment apart (a path held as one row per segment would lift it); PostgreSQL text holds no U+0000, so that
    one stays.
  - a backslash: XLink's escaping makes it the name's octet `%5C`, while the URL Standard, which HTML resolves its
    URL attributes by, reads it as `/` in a URL of a special scheme, so the two sources a QTI document's hrefs
    answer to name different files by it. A ruling of which reading governs each attribute type would lift it.
  - a tab, line feed or carriage return a preserving type keeps in the path (`object@data`): XLink's escaping makes
    it the name's octet, while the URL Standard removes it. The same ruling would lift it. Under the other types the
    whitespace class has turned each into a space first, so there it is resolved.
  - a `:` in the first segment of a path with no scheme (`1:a.png`; `./1:a.png` is resolved): RFC 3986 (section
    4.2) makes it no relative reference, since it "would be mistaken for a scheme name", while the URL Standard
    reads it as a path; an `xs:anyURI`'s value domain refuses it first. The same ruling would lift it.

  A `srcset` is its image candidates (HTML Standard, "parse a srcset attribute", section 4.8.4.3.10): whitespace and
  commas, then a candidate's URL, a run of non-whitespace characters whose trailing commas end it, then, where it
  ends at whitespace, its descriptors up to a comma outside parentheses. Each candidate's URL is an href, resolved
  and limited as any is, and one resolved in the package names an entry (`file-exists`); its descriptors are kept as
  written and not read (reading `source-attributes`). The importer splits it (`srcsetCandidatesOf`, `src/import/pieces.ts`), and the
  database proves the split spells the value: a `Srcset` row per attribute and its candidates' ordered family,
  whose pieces concatenate to it, each candidate resolved in the package with its `CandidatePath`
  (`src/qti/package.ts`). The value is a concatenation fold's text, so it is bounded whole (reading `nothing-valid-refused`, "Key-text
  bound"); a candidate's URL is not.

  Lifted from the earlier limit: dot segments anywhere in a path, a climb above the root (now external), any
  percent-encoding that decodes to UTF-8, whitespace inside a path that its type replaces or collapses, an
  `xml:base` in a document, and an `xml:base` on a `cp:manifest`, `cp:resources` or `cp:resource`, which IMS
  Content Packaging 1.2 resolves by RFC 3986 (section 6.11.1, the Base class: "Relative references appearing
  within the scope of a Base object shall then be interpreted according to the rules defined in RFC3986").

  The corpus moves no verdict, counted by a scan of every manifest and every XML document of its 28 packages, and
  again on 2026-11-06 over the 1,657 file-reference and `xml:base` attributes of every XML entry of its zips: no
  `cp:resource` href holds a query or a fragment; every `cp:file` href is a plain relative path; no element anywhere
  holds an `xml:base`; no relative href holds a `%`, a space, a tab, a backslash or a dot segment after a plain one.
  Among the documents' references, `BPIG_22April` holds two media fragments (`asl/item123.mp4#t=00:00:01,00:00:10.0`
  and `asl/item123.mp4#t=00:00:16.0`, whose path is an entry) and three stimulus refs
  `../passages/unbelievableNight.xml` from `items/`, which name the entry `passages/unbelievableNight.xml`;
  `maxfiles` holds three response-processing `template-location`s `../rptemplates/match_correct.xml` and
  `../rptemplates/map_response.xml`, which name entries; no reference climbs above the root; `BBQsTest` holds
  thirteen absolute `http:` references in `a@href` and `img@src`, external; the four `srcset` values are each one URL
  with no descriptor. This binds pantry and plate alike. This is not a case of documents in conflict: Content
  Packaging states the launch parameters and the base, and RFC 3986 decides where a path ends and what it names.
  (Decided 2026-11-06 by W5 seat HP under Bjorn's standing ruling of 2026-11-05 that the spec wins; restated
  2026-11-06 by RV seat P, on the review of PR #46, under Aiden's ruling of 2026-11-06 on percent-decoding.)

- [`file-references`] **A document's file references are the attributes its vocabularies define as the location of a file, and each one
  that resolves within the package names a file the manifest describes; an `xml:base` is a base, resolved and never
  a file reference.** IMS Content Packaging 1.2 (Information Model, Version 1.2 Public Draft v2.0, section 6.3, the
  InterchangePackage class; lines 409 and 411 of `imscp_infov1p2pd2.txt`) says "b) Any file described in the
  Manifest using a URI that resolves to a location within the InterchangePackage shall be included in the
  InterchangePackage" and "d) Files contained in the InterchangePackage may contain internal references to other
  files (e.g., a HTML content file may reference a JPEG content file ...). When a file contained in an
  InterchangePackage references another file using a URI that resolves to a location within the InterchangePackage,
  the referenced file shall be described in the InterchangePackage’s Manifest." Content Packaging does not say which
  attributes of a file are its references to other files. Each vocabulary's own specification does, so the census
  reads them there:
  - QTI's HTML subset: `a@href`, a hyperlink; `blockquote@cite` and `q@cite`, the quotation's source; `img@src`,
    `img@longdesc`, `object@data`, `audio@src`, `video@src`, `video@poster`, `source@src` and `track@src`, HTML's URL
    attributes; and `source@srcset`, HTML's list of image candidate strings, each candidate's URL one reference.
  - QTI's own attributes: the `href` of `qti-stylesheet`, `qti-assessment-item-ref`, `qti-assessment-section-ref`,
    `qti-assessment-stimulus-ref`, `qti-adaptive-engine-ref`, `qti-adaptive-settings-ref`, `qti-metadata-ref` and
    `qti-usagedata-ref`; `qti-interaction-modules@primary-configuration` and `@secondary-configuration`, module
    configuration files (the implementation guide's `modules/maths_config.js`, line 8500 of `impl.txt`);
    `qti-response-processing@template-location`, a template file (the guide's `../rptemplates/match_correct.xml`,
    line 13693); and `qti-outcome-declaration@long-interpretation`, which points to a fuller description of the
    outcome.
  - XInclude 1.0's `xi:include@href` (section 3.1); MathML 3's `href` on every element (section 2.1.6), `math@altimg`
    and `math@cdgroup` (section 2.2.1), `mglyph@src`, `share@src`, `annotation@src` and `annotation-xml@src`; and
    SSML 1.1's `audio@src` and `lexicon@uri`.

  Left out, each because its value names no file as written: `cp:file@href` and `cp:resource@href`, the manifest's
  own description of its files, which (b) binds; `qti-response-processing@template`, a template's identifier (reading
  `built-in-templates`); and the URIs that identify rather than locate, `qti-custom-operator@definition`,
  `qti-portable-custom-interaction@custom-interaction-type-identifier`, MathML's `definitionURL`, and the usage
  data's `context` and `glossary`. A `qti-interaction-module`'s `primary-path` and `fallback-path`, left out here at
  first as a module location the AMD loader extends with `.js` (the guide's `modules/lib/handlebarsV2.min`, line
  8501), are file references by reading `pci-module-locations`, which names the file they locate and resolves them, and the two
  configuration attributes, against the package root.

  An `xml:base` is left out too, as a base and not a reference: xml.xsd says it "provides a URI to be used as the
  base for interpreting any relative URIs in the scope of the element on which it appears; its value is inherited"
  (the W3C's `xml.xsd`, which QTI's XSDs import), and the information model's `base` is "An optional URI
  used to change the base for resolving relative URI for the scope of this object" (section 5.15.6). So it names no
  file of its own: each `xml:base` is resolved against the base above it, the innermost in scope having "the highest
  precedence" (RFC 3986, section 5.1), and every reference in its scope, the element's own attributes included,
  resolves against it; in the manifest, IMS Content Packaging 1.2's Base class (section 6.11.1) does the same for a
  `cp:file`'s and a `cp:resource`'s href.

  A census attribute's value, and a manifest href, is resolved as reading `href-resolution` resolves an href: only its path names a
  file, merged with the `xml:base` in scope or the document's own path, its dot segments removed and each segment
  percent-decoded. Upstream's census, from its own specification's section 4.6, holds the HTML attributes, the `href`
  of `qti-stylesheet` and the four other `qti-*-ref` files above, and `xi:include@href`; the rest are added here by
  the same rule, and the three refs' `href` is the one path their targets are read through. This binds pantry and
  plate alike. This is not a case of documents in conflict: Content Packaging states the rule, each vocabulary says
  which of its attributes name files, and XML Base says what a base is. (Decided 2026-11-06 by W5 seat PG under
  Bjorn's standing ruling of 2026-11-05 that the spec wins; the `xml:base` clause restated 2026-11-06 by
  RV seat P, on the review of PR #46.)

- [`choice-identifier-scope`] **A choice's identifier is used by no other element of its own noun in its document, a "choice" by no other choice of
  any class, and none names an item variable.** Each of the nine choice classes says of its identifier "This
  identifier must not be used by any other X or item variable", and X is each class's own noun: "any other gap"
  (section 5.55.1, Gap), "any other image" (5.56.1, GapImg), "any other text" (5.58.1, GapText), "any other
  hotspot" (5.7.1, AssociableHotspot), "any other hottext choice" (5.65.1, HotText), and "any other choice" for the
  four classes whose row begins "The identifier of the choice" (5.132.1 SimpleChoice,
  https://www.imsglobal.org/spec/qti/v3p0/info#DataCharacteristic_SimpleChoice.Attr_identifier, and 5.73.1, 5.67.1
  and 5.131.1 of InlineChoice, HotspotChoice and SimpleAssociableChoice). Each sentence bars what its noun names, and
  no more. So two elements of one class never share an identifier. A "choice" names every element the information
  model calls a choice: the four classes' own; a gap text and a gap image, the "gap choices" (section 6.17,
  GapChoice; a gap match interaction's gaps are filled "from an associated set of choices", 5.57); an associable
  hotspot, one of "a corresponding set of choices that are defined as areas of the graphic image" (5.59, the graphic
  associate interaction); and a hottext, a "hottext choice" (5.65.1). So an element of the four shares its
  identifier with none of those, of any class. A gap is no choice, and the five other sentences bar only their own
  class, so a gap and a gap text of one gap match interaction may share an identifier, as a gap and a simple choice,
  a gap text and a hottext, or a gap text and a gap image may. The sentence names no interaction, and its other
  term, "item variable", is the item's. So the scope is the document, whichever interactions hold the elements, and
  no two hottexts share an identifier, inside a hottext interaction or not (reading `gap-and-hottext-placement`). The item variables are an
  item's declared variables, of all four kinds, and its built-in variables, which "are declared implicitly" (section
  2.2.2): `completionStatus`, `numAttempts` and `duration`, and `QTI_CONTEXT` (section 2.2.2.1). So in an item no
  choice and no hottext bears the identifier of a declaration of its document or of a built-in variable. A document
  that is no item, such as a stimulus, has no built-in variables, and its choices are judged against its
  declarations, of which it has none. Identifiers are compared collapsed (reading `typed-value-whitespace`). The schema states it with
  "Choice identifier key": the per-class keys, and a key over `ChoiceSpaceName`, every element of the four with
  every other choice or hottext that bears one of their names, in the document and over its assembly (an included
  fragment's choices count among its item's, reading `fragment-placement`); and "Choice not variable", a check on `UnclaimedName`. In
  the corpus, the 28 packages hold 1,266 elements of the nine classes, and none shares an identifier with an element
  of another class; 16 items of `shared-vocabulary` repeat choice identifiers across the interactions each one
  replicates (`Item_QTI3_Hotspot_01` holds two hotspot interactions whose choices are both `A` to `D`), and that
  package is refused already; no item gives a choice the identifier of a declaration or of a built-in variable. So
  no corpus verdict moves. Of AlphaTest's served items, three (four versions, all three current) give a gap and a
  gap text one identifier, nine identifiers in all, and no served item shares one across any other two classes
  (production Silver, 2026-11-20): those three were refused and are admitted. This binds pantry and plate; plate
  keeps a gap match's gaps and its gap choices apart, so it needs no change. This is not a case of documents in
  conflict: the XSD types a choice's identifier `IdentifierDType` and decides nothing of its uniqueness. (Decided
  2026-11-06 by W5 seat PM under Bjorn's standing ruling of 2026-11-05 that the spec wins. Amended 2026-11-08 by the
  overseer under the operator's delegation, mail 7a7e6287, ruling 1, which read the nine classes as one space of
  identifiers. Amended 2026-11-20 by lane PANTRY-CONFORM, SV-READ-02: one space refused a gap and a gap text that
  share an identifier, which no sentence bars, so each sentence's noun now scopes it; the four classes' "any other
  choice" still reaches every class the information model calls a choice, the strictest reading its text bears.)
- [`usage-statistic-value`] **A usage statistic's value is typed by the base type it names, and untyped where it names none.** The usage data
  binding (QTI 3.0 Usage Data Information Model and XSD Binding 1.0, section 2.6.5, the Value class,
  https://www.imsglobal.org/sites/default/files/spec/qti/v3/ud-bind/index.html) describes `ud:value` as "A class that can represent a single value of any
  baseType", an `xs:normalizedString` with an optional `baseType` of BaseTypeEnum (section 2.7.1), whose terms give
  each base type the values the information model gives it (section 8.13). Its `baseType` row adds "This attribute is
  only used for specifying the base-type of a value that forms part of a record" (line 2694), and its
  `fieldIdentifier` row says the same of the field identifier, "only used for specifying the field identifier for a
  value that forms part of a record" (section 2.6.5.1). A value forms part of a record where it writes a
  `fieldIdentifier`. A `baseType` outside a record has no base type to state and is not read as one: a `ud:value`
  that writes no `fieldIdentifier` is its type's `xs:normalizedString` text whatever `baseType` it writes, neither
  refused nor typed (decision 321 (6): "usage-data baseType outside a record accepted untyped"). Read as the
  attribute's purpose, not as a ban (reading `nothing-valid-refused`), a `baseType` written on a value inside a record states that value's
  base type. So a `ud:value` inside a record that writes `baseType` holds a lexical form of that base type, read as a
  `qti-value`'s text is: outer
  whitespace is formatting but for string (reading `typed-value-whitespace`), a boolean is `true` or `false` (reading `boolean-lexical`), an integer is
  unbounded (reading `integer-unbounded`), a float or a duration is an `xs:double`, an identifier an `IdentifierDType`, a uri an
  `xs:anyURI` (reading `anyuri-lexical`), a point two integers and a pair or a directed pair two identifiers, each with one
  whitespace character between, and a string or a file any text. The Value class's other sentence, "The base-type is
  defined by the baseType attribute of the declaration", has no declaration to read in usage data, so a value that
  writes no `baseType` is its type's `xs:normalizedString` text and nothing more, as the implementation guide's own
  usage-data file writes every value (section 6.5, `<value>0.87</value>`). The corpus holds no usage data pantry
  reads (its `usageData` package's files are in a namespace no vocabulary is in, refused `unmodeled-vocabulary`), so
  no verdict moves; of the fixtures, `usage3-integer-float` (`<value baseType="integer">0.87</value>`, outside a
  record) is accepted untyped, as are `usage3-typed` and `usage3-float-padded`. This binds pantry and plate alike.
  This is not a case of documents in conflict: the XSD types the text `xs:normalizedString` and the binding types the
  value by the base type it names where it forms part of a record. (Decided 2026-11-06 by W5 seat PM under Bjorn's
  standing ruling of 2026-11-05 that the spec wins; amended by decision 321 (6).) (Proposed in phase 15, 2026-11-06,
  for the operator; decision 321.)
- [`prefixed-built-in-variables`] **A prefixed reference reaches every built-in variable its item ref's item holds, `QTI_CONTEXT` among them.** The
  information model says "Item variables are declared by variable declarations: context, response, outcome or
  template variables" (section 2.2.2), "QTI_CONTEXT is a built-in variable and so any references within an item or
  an assessment to the QTI_CONTEXT variable, or to the three built-in fields, must succeed" (section 2.2.2.1), and
  that during outcome processing "values taken from an individual item session can be looked up by prefixing the
  name of the item variable with the identifier assigned to the item in the qti-assessment-item-ref" (section
  2.11.1.2). So `Q01.numAttempts`, `Q01.duration`, `Q01.completionStatus` and `Q01.QTI_CONTEXT` each name a
  variable of item ref `Q01`'s item, the built-ins the installed `BuiltInVariable` lists under an item's root with
  the types reading `duration-variable-type` gives them, and each counts as a resolving reading under reading `dotted-reference`. The upstream rule set
  this repository ported (the UP audit's A55) reached only the three session variables; `QTI_CONTEXT` is admitted
  here because section 2.2.2.1 says a reference to it must succeed (reading `nothing-valid-refused`). A `duration` read so is the item's
  whether or not the item is time dependent (reading `duration-without-time-dependence`), and an item ref
  that names an LTI link has no item whose declarations a prefix reads, so a prefixed reference through it is
  accepted unchecked, a recorded limit (reading `mapping-and-default-names`). In the corpus, the one test package that prefixes names,
  `test_package_minfiles`, reads `item034.SCORE`,
  `item063.SCORE`, `item065.SCORE` and `item160.SCORE`, each declared and each resolving once, and every test
  package is refused at the codec today, so no verdict moves. This binds pantry and plate alike. This is not a case
  of documents in conflict. (Decided 2026-11-06 by W5 seat PE under Bjorn's standing ruling of 2026-11-05 that
  the spec wins; its LTI clause amended by decision 321 (6); amended 2026-11-07 by the coordinator from seat FIX-A1,
  the bar on a `duration` read so, which section 2.2.2.2 alone carried, withdrawn by reading `duration-without-time-dependence`.) (Proposed in
  phase 15, 2026-11-06, for the operator; decision 321.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered
  every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid QTI,
  conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`variable-mapping-adds-name`] **A variable mapping adds a name for an item's outcome, and the outcome's own name still names it.** The
  information model says "Variable mappings allow outcome variables declared with the name source-identifier in the
  corresponding item to be treated as if they were declared with the name target-identifier during outcome
  processing" (section 7.48), and of the source "The identifier of the outcome variable to identify the name of the
  source identifier during outcome processing variable mapping" (section 7.48.1). It does not say the source name
  stops naming the variable, and section 2.11.1.2's prefixed lookup names "the item variable" by its declared
  identifier. So under an item ref `Q01` whose mapping maps `SCORE` to `S2`, both `Q01.SCORE` (declared) and
  `Q01.S2` (mapped) resolve, each to the item's `SCORE`, with that declaration's type. A mapping's source names an
  outcome declaration of the item its item ref names, and reading `variable-mapping-target` keeps its target from naming any other
  variable the item declares, so no name of an item ref reaches two variables. Refusing `Q01.SCORE` would refuse
  what section 2.11.1.2 states (reading `nothing-valid-refused`). The corpus holds no variable mapping, so no verdict moves. This binds
  pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06 by W5 seat PE under
  Bjorn's standing ruling of 2026-11-05 that the spec wins.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner
  ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid
  QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`template-default`] **A template default names a template variable of its item, and its expression is a value of that variable's
  type.** The information model says of TemplateDefault "The default value of a template variable in an item can be
  overridden based on the test context in which the template is instantiated. The value is obtained by evaluating
  an expression defined within the reference to the item at test level and which may therefore depend on the
  values of variables taken from other items in the test or from outcomes defined at test level itself" (section
  5.152), and of `template-identifier` "The identifier of the template variable affected" (section 5.152.1). So the
  identifier, compared collapsed (reading `typed-value-whitespace`), names a template declaration of the item its item ref names, and the
  expression's value becomes that variable's default value, a value of its declared base type and cardinality, as
  a setter's expression "must have an effective value type which is compatible with the variable's base-type and
  cardinality" (section 2.5.1.3; the old checker's P20), a type no declaration says passing (reading `prefixed-variable-references`). Its
  references resolve against the test, prefixed ones included, as reading `prefixed-variable-references` states once its text names template
  defaults beside pre-conditions and branch rules (the UP audit's A38). An item ref that names an LTI link has no
  template variable, so a template default under one is refused. The corpus holds no template default, so no
  verdict moves. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06
  by W5 seat PE under Bjorn's standing ruling of 2026-11-05 that the spec wins.) (Restored 2026-11-20 by lane
  IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI
  database refuses no valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`wildcard-xml-id`] **An element whose type has an ID attribute use holds no wildcard `xml:id`.** XML Schema 1.0 Part 1 (section 3.4.4,
  Element Locally Valid (Complex Type), clause 5) calls "wild IDs" the attributes an attribute wildcard admits whose
  declaration's "{type definition} is or is derived from ID", and requires: "5.1 There must be no more than one item
  in wild IDs" and "5.2 If wild IDs is non-empty, there must not be any attribute uses among the {attribute uses}
  whose {attribute declaration}'s {type definition} is or is derived from ID". `xml:id`, which `xml.xsd` declares of
  type `xs:ID`, is the only global attribute of an ID type the pinned XSDs hold, so it is the only wild ID and clause
  5.1 always holds. Under a `lax` or `strict` attribute wildcard it is assessed against that declaration and is a
  wild ID; under `skip` it is not assessed and is not one; an `xml:id` the type declares itself is an attribute use,
  not a wild ID. So on an element whose type, its kind's declared type or the type an `xsi:type` makes govern it
  (reading `governing-type`), has an attribute use of an ID-derived type, such as `id` of `UniqueIdentifierDType`, a wildcard's
  `xml:id` is refused under attribute admission, even with no `id` written: `<qti-null xsi:type="ImgDType"
     xml:id="b"/>` is invalid, as is `<qti-null xsi:type="ImgDType" id="a" xml:id="b"/>`. In the pinned grammar the rule
  bars `xml:id` under 52 governors, the empty-content `qti-null`, `qti-exit-response`,
  `qti-exit-template` and `qti-exit-test` each under the thirteen `xsi:type`s that declare `id` (`ImgDType`,
  `BRDType`, `ColDType` and ten more); no kind's own type is barred, since every kind whose wildcard validates
  `xml:id` declares no ID attribute, and the HTML and QTI kinds that declare `id` admit no `xml:id` they do not
  declare (reading `extension-attribute-lists`). libxml2 2.9.13's `xmllint`, the validity oracle, does not implement clause 5.2
  (`xmlschemas.c` lines 25642 to 25656, "URGENT VAL TODO: implement"): it prints "Unimplemented block" and accepts
  such an element, and its verdict is recorded against this reading. No corpus document writes an `xsi:type`, so no
  corpus verdict moves. This binds pantry and plate alike. This is not a case of documents in conflict: XML Schema
  decides its own validity. (Decided 2026-11-06 by W5 seats UP and PG under Bjorn's standing ruling of
  2026-11-05 that the spec wins.)
- [`mapping-and-default-names`] **A variable mapping and a template default name variables an item declares; under an item ref that names an LTI
  link a variable mapping is accepted unchecked, a recorded limit, and a template default is refused.** The
  information model says "Variable mappings allow outcome variables declared with the name source-identifier in the
  corresponding item to be treated as if they were declared with the name target-identifier during outcome
  processing" (section 7.48), and "The default value of a template variable in an item can be overridden based on the
  test context in which the template is instantiated" (section 5.152), its `template-identifier` being "The
  identifier of the template variable affected" (section 5.152.1). Each names a variable declared in the
  corresponding item. An item ref may name an LTI link instead of an item (the implementation guide's section 6.2.9,
  informative; the UP audit's B3), and an LTI link is no QTI item: the package holds no declaration of what the
  external tool reports, so a mapping's source under such an item ref names a variable nothing in the package lists,
  and a prefixed reference through it names one too (reading `prefixed-built-in-variables`). Both are accepted unchecked. This is a recorded
  limit, not a law of the specification: the cause is that the package states no declaration to check the name
  against (audit F13), and what would lift it is a source that lists the outcomes an LTI link reports, against which
  the source and the prefixed name would be checked as they are under an item. A template default stays refused
  under such an item ref, under `template-default-target`, as a template its item does not declare is: an LTI link
  is no QTI item and has no template variables to override, whatever outcomes it reports. A variable mapping under
  an item ref that names an item is still refused under `variable-mapping-source` where its source is a variable the
  item does not declare, and never as a derived field. The item is the one the item ref names wherever it is held,
  its own package's for a relative `href` or another package's for a `qti-package:` one (reading
  `package-item-ref`), so both laws read the declarations of the item in its own package, and so does "Variable
  declared" for a test's prefixed reference through such an item ref: its name is one the item declares in its own
  package, one of an item's built-ins, or one a variable mapping of the ref gives. The corpus's LTI item refs (testWithLti) hold neither, so no
  verdict moves. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06
  by W5 seat PE under Bjorn's standing ruling of 2026-11-05 that the spec wins; amended by decision 321 (6).)
  (Proposed in phase 15, 2026-11-06, for the operator; decision 321.) (Restored 2026-11-20 by lane IMPL-TESTS: the
  owner ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no
  valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`processing-identifier-kind`] **A processing element's `identifier` names a variable of the kind the element reads or sets.** The information
  model defines each: a correct value is of "the associated response variable" (section 7.10.1), a map response's
  and a map response point's variable a response (sections 7.22.1, 6.9.46), a lookup's "the outcome variable to be
  set" (section 5.87.1), a set outcome value's an outcome (sections 6.32.3, 6.39.4), a set template value's a
  template (section 6.50.1), a set default value's "The response variable or outcome variable" (section 6.50.4),
  a set correct response's a response (section 6.50.5), and a variable's and a default's any item variable,
  context, response, outcome or template (sections 7.47.1, 7.12.1, 2.2.2). A built-in variable stands as the
  declaration kind `BuiltInVariable` gives it under its document's root (reading `duration-variable-type`), so setting `numAttempts`
  by a set outcome value is refused and setting `completionStatus` is not. In the corpus, 2,462 such references name
  a variable, each of a kind its element admits, so no verdict moves. This binds pantry and plate alike. This is not
  a case of documents in conflict. (Decided 2026-11-06 by W5 seat PE under Bjorn's standing ruling of 2026-11-05 that
  the spec wins.)
- [`test-setter-scope`] **A test's setter sets a variable of its own document, so a prefixed reading never resolves it.** The
  information model names a setter's `identifier` "The identifier of the variable to be set" (section 5.130.1,
  SetValue) and a lookup's "The identifier of the outcome variable to be set" (section 5.87.1), each rule setting
  "the value of an outcome variable" or of "a template variable" (sections 6.32.3, 6.39.4, 6.50.1) or the default
  or correct value of a response (sections 6.50.4, 6.50.5); and an item's variables reach a test only to be read:
  "values taken from an individual item session can be looked up by prefixing the name of the item variable with
  the identifier assigned to the item in the qti-assessment-item-ref" (section 2.11.1.2). So of a
  `qti-set-outcome-value`, `qti-set-template-value`, `qti-set-correct-response`, `qti-set-default-value` or
  `qti-lookup-outcome-value` only the unsplit reading resolves, a declaration of the setter's own document
  (reading `processing-identifier-kind` types it), and its split and numbered readings count for nothing under reading `dotted-reference`: a test that
  declares `a.SCORE` and sets it is not ambiguous beside an item ref `a` whose item declares `SCORE`, and a test
  that sets `a.SCORE` without declaring it is refused (`variable-kind`), since it would set an item's variable. In
  the corpus, the 27 setters of the 14 test and section documents name `SCORE`, `TEST_total`, `TEST_FEEDBACK`,
  `SECTION_1_total` to `SECTION_4_total` and `s1FB` to `s4FB`, none prefixed, so no verdict moves. This binds
  pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06 by W5 seat PE under
  Bjorn's standing ruling of 2026-11-05 that the spec wins.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner
  ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid
  QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`foreign-root-under-strict`] **A root that reading `nested-root-in-wildcard` keeps foreign stands under a `strict` wildcard that finds its declaration.** Reading `nested-root-in-wildcard`
  keeps a QTI root, a processing root or the manifest, nested inside wildcard content, as foreign content: it is not
  refused and not read as QTI. A `strict` wildcard requires "a top-level declaration for the item available, or the
  item must have an xsi:type" (XML Schema 1.0 Part 1, section 3.10.1). The wildcard finds that declaration in the
  document's schema set (section 3.10.4, Item Valid (Wildcard), clause 2; section 3.3.4, clause 1.1.1.3.2; reading
  `wildcard-global-declarations`), and the root is then assessed against it. So a root that set declares is an element the wildcard holds by its
  declaration, and it stands, kept foreign as it is under `lax`, rather than being refused as `strict-undeclared`
  (`HeldRootsUnder`). One wildcard of the pinned XSDs is such today: the DRD's `accessForAllResource`, whose
  `grpStrict.any` is `##other` `strict` (the DRD XSD, line 409) and whose documents' set, the manifest's,
  declares `cp:manifest`. A root that set does not declare, such as a `qti-assessment-item` there, has no
  declaration, so with no `xsi:type` naming a type of the set it is refused as before. A root in the wildcard's own
  namespace is no element `##other` admits. libxml2 agrees on every arm of the box: two roots under the three
  `strict` wildcards. No corpus document holds a root under a `strict` wildcard, so no verdict
  moves. This binds pantry and plate alike. This is not a case of documents in conflict. (The UP audit's C13, decided
  2026-11-06 by W5 seat PX under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`include-as-information-model`] **An `xi:include` is the information model's Include only where its parent's model holds one, and there it stands
  for its fragment's root, one of that include's alternatives.** The information model lists the classes that hold
  Include (Table 9.4.1, Include's parent classes: `BlockGroup`, `FlowGroup`, `FlowStaticGroup`, `InlineGroup`,
  `InlineStaticGroup`, `OutcomeRule`, `ResponseRuleGroup`, `SectionPart` and the rest), says that "the instance of
  include is treated as if it was actually an instance of the root element of the fragment referred to by the 'href'
  characteristic of the 'Include' class" and that "a fragment may appear anywhere in the model where one of the
  following abstract classes may appear: flowStatic, inlineStatic, blockStatic, responseRule, sectionPart or
  outcomeRule" (section 2.12, Items and Test Fragments). The pinned XSDs state each class as a `choice` group holding
  an explicit `xi:include` particle beside the class's members, so an include under a parent whose model holds that
  particle is Include, and the kinds it may stand for are the element kinds of that particle's choice group, nested
  choices flattened (`IncludeRoot`: 4,163 (parent, kind) rows over 78 parent families and 112
  kinds). Each of them takes a position of the parent's content automaton that follows and is followed by the same
  positions as the include's own, so N5, stepping the include at its own position, judges the merged document; a
  fragment whose root is no alternative there is refused under "Include root", though the XSD admits the include
  (an interaction included into a simple choice, a response rule into an item body). An include a wildcard admits
  (a custom interaction's markup, `qti-ordering`'s extension slot, HTML's `template`, `qti-companion-materials-info`,
  a custom operator, `qti-selection`) is no Include, since no class of Table 9.4.1 is a wildcard: it is kept as
  written, as reading `nested-root-in-wildcard` keeps a root nested in wildcard content, and is no site of reading `inclusion-cycles`'s inclusion chains. A
  fragment's document is listed by a resource of type `imsqti_fragment_xmlv3p0` (QTI 3.0 Best Practice and
  Implementation Guide, section 6.2: "QTI 3 inclusion (XInclude)", its example `tests/rtest01-set01`), and its root
  is any kind an include stands for, so `RootOfType` is a set of (type, root) pairs and the document node's model
  admits those roots. The XSDs declare most of them locally, so `xmllint` cannot validate a fragment's document on
  its own; it is judged where it is included (reading `fragment-placement`). No corpus zip holds an include or a fragment resource, so
  no verdict moves; the examples' loose `tests/rtest01-set01.xml` to `rtest01-set03.xml`, packaged with
  `rtest01-fragment.xml`, are accepted. This follows the information model. This binds pantry and plate alike. This
  is not a case of documents in conflict. (Decided 2026-11-06 by W5 seat IN under Bjorn's standing ruling of
  2026-11-05 that the spec wins.)
- [`include-target`] **An include names a document of its package or a resource outside it, by an href with no fragment identifier.**
  The information model says
  "Fragments are packaged as separate resources and can be transported independently" (section 2.12), and XInclude
  says "If the href attribute is absent when parse="xml", the xpointer attribute must be present" and "Fragment
  identifiers must not be used; their appearance is a fatal error" (XInclude 1.0 Second Edition, W3C Recommendation,
  15 November 2006, section 3.1). Reading `inclusion-cycles` refuses `xpointer`, so an include the information model reads
  (reading `include-as-information-model`) whose href is absent or empty, or names no document the manifest lists, is refused under "Include
  target", and one whose href holds a `#` after its path, with or without a query before it, is refused under
  "Include fragment identifier", wherever the include stands. A query is admitted and names no other file (reading
  `href-resolution`). `XInclude.xsd` types `href` an optional `xs:anyURI`, which admits all of these; XInclude itself makes them
  fatal errors. An include whose href is external (reading `href-resolution`: it starts with a scheme or with `/`) names a resource
  the package does not hold, and is admitted: it is stored as written, with its element, and never fetched, and its
  content is judged by no law, since there is no document to judge. That is a recorded under-check, not a law of the
  specification: the information model says an included fragment's content "must satisfy the requirements of the
  specification in the context of the item in which it is being included" (section 2.12, reading `fragment-placement`), which a
  fragment pantry never reads cannot be checked against. What would lift it is a fetch of the resource, which an
  importer of a package does not do (audit C B2). An IDREF of an assembly that holds such an include is judged by no
  law: the merged document holds the resource's content, "a new infoset which merges the source infoset with the
  infosets of resources identified by URI references" (XInclude 1.0 Second Edition, section 4), which pantry never
  reads, so an ID only that resource could hold cannot be told from one it lacks, and the assembly's IDREFs are
  admitted unjudged (`JudgedPlacedIdref`, `src/qti/overlay-queries/identity.ts`): an under-check with the same cause
  as the one above, which the same fetch would lift. Such an include is `UnplacedInclude`'s `external`, so the
  Delivery verdict serves its item as not deliverable, as QTI 3.0 Conformance §3 asks of what an application does
  not support ("ignore or remove the unsupported data"). The corpus holds no external include, so no verdict moves. The
  schema states it with one cause per fault. A site's href is a row of its own (`SitePath`), written only where the
  href resolves to a path of the package, with `entry`, whether the package holds an entry there, and its target is
  another row (`SiteTarget`):
  - An href naming a path no entry holds breaks `SitePath`'s `File_exists` CHECK, which PostgreSQL meets as the row
    is inserted, so it is refused under "File exists" alone, whether its site is an include or a section ref. The
    include's and the section ref's document laws read only paths an entry holds.
  - An include with no href or an empty one has no `SitePath`, and breaks "Include target" alone, whether or not it
    holds an `xi:fallback`, since a fallback stands only for a resource error; an external one has no `SitePath`
    either and is admitted (`Site.external`, above).
  - An include whose path names an entry that is no document the manifest lists breaks "Include target" alone,
    unless it holds an `xi:fallback`. XInclude makes such a resource a resource error, "Resources that are
    unavailable for any reason (for example ... the resource is determined through implementation-specific
    mechanisms not to be XML) result in a resource error" (section 4.2), and "When a resource error is encountered,
    the xi:include element is replaced with the contents of the xi:fallback element" (section 3.2), so one that
    holds a fallback is valid: it is admitted and stored as written, its fallback judged where it is written, and
    `UnplacedInclude` names it `fallback`, since the representation places no fallback's contents where the include
    stands.
  - A section ref, which must write an href (AL3 refuses one that doesn't), names a section document the package
    lists. One that names an entry that is no section document breaks "Document entry" alone, and one that is
    external breaks the stated limit "Remote section ref" alone (reading `external-section-ref`).

  This binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06 by W5 seat IN
  under Bjorn's standing ruling of 2026-11-05 that the spec wins; amended by the audit of PR #46, C B2.
  Amended 2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from RV seat NIL
  (`25d16460`), on the review of the import's sentinel values: the schema's statement recorded; nothing it refuses
  changed.) (Amended 2026-11-07 by the Mind, decision 416, on audit e8db90e1's F9: the refusal of an IDREF into an
  external include's content recorded; nothing it refuses changed.) (Proposed in phase 15, 2026-11-06, for the
  operator; decision 321.) (Amended 2026-11-20 by lane PANTRY-CONFORM under the lead's J1 ruling, that what valid QTI
  allows is admitted and an include the runtime cannot place is served as not deliverable: an IDREF beside an
  external include is admitted unjudged, and an include that holds a fallback and names an entry that is no document
  is admitted; each is named by `UnplacedInclude`.)

- [`fragment-root`] **A fragment's root is read by its name at its document's root, so the three kinds the composition splits by
  context never root a fragment, and an include that stands for one is admitted, placed nowhere.** The composition gives three element names two kinds each, by the
  context the XSDs declare them in: `qti-template-block` and `qti-template-block.rubric`, `qti-template-inline` and
  `qti-template-inline.rubric`, `qti-feedback-block` and `qti-feedback-block.template`, whose content models differ
  (a rubric's template inline admits no hottext, gap, feedback inline or nested template inline, and each block's
  content body is its own kind). A fragment's root stands at its own document's root, which reads an element by its
  expanded name alone, so a fragment rooted at one of those names is read as the kind whose handle is the name, and
  an include whose parent admits only the split kind there (a template inside a rubric block, a feedback block inside
  a template block) places it nowhere. Such a package is valid: XInclude's result "is a new infoset which merges the
  source infoset with the infosets of resources identified by URI references" (XInclude 1.0 Second Edition, section
  4), and in it the fragment's root stands where its parent admits the split kind. So "Include root" admits the
  include (`SplitRoot`, `src/grammar/install.ts`), and `UnplacedInclude` names it `root`, so the Delivery verdict
  serves its item as not deliverable (QTI 3.0 Conformance §3: "ignore or remove the unsupported data"). One written
  element is one row of one kind, so the fragment is judged as its own document holds it and its placement by no
  law, a limit of the representation (reading `nothing-valid-refused`), lifted by reading the split kind from the include's parent. A root
  invalid wherever it stands, such as a rules fragment in an item body, is still refused under "Include root". No
  corpus document includes such a fragment. This binds pantry. This is not a case of documents in conflict.
  (Recorded by W5 seat IN, 2026-11-06. Amended 2026-11-20 by lane PANTRY-CONFORM under the lead's J1 ruling: such an
  include, refused till then, is admitted, unplaced.)
- [`fragment-placement`] **An included fragment is judged in place, as its merged document holds it, under one nearest interaction: a
  placement under another is admitted, unplaced.** The information model's Include is "the use of the XInclude feature" (§9.4.1,
  normative), and XInclude's output "is a new infoset which merges the source infoset with the infosets of
  resources identified by URI references" its includes name (XInclude 1.0 Second Edition, §4), so the item a
  package delivers is that merged infoset, and the information model's rules bind it as they bind any item. Section
  2.12 says the same ("the content of the fragment must satisfy the requirements of the specification in the
  context of the item in which it is being included"), but section 2 is not normative, and nothing here rests on it
  alone. So a fragment's content is judged as XInclude's result infoset holds it:
  - its nodes inherit the ancestry of the includes that place it, the union over its placements, which is exact for
    every ban, a ban being a disjointness: an interaction a fragment brings into a simple choice is refused (N6), and
    a gap a fragment brings into a gap match's text stands;
  - its nodes' nearest interaction is the one its includes stand in (N8), so a fragment's hottexts and gaps are that
    interaction's choices;
  - under each item that places it, its interactions bind that item's response variables ("Binding declared",
    "BindingFit", "Binding cardinality", "Adaptive feedback", and "Binding unique" over the item and every
    placement);
  - its IDs and IDREFs are its assembly's: an item's IDREF may name an ID its fragment holds, a fragment's IDREF one
    its item holds, and a fragment's IDs are distinct from its item's ("Idref target" and "DocumentId key" over the
    assembly);
  - its catalog references are its assembly's: a `data-catalog-idref` in a fragment names a `qti-catalog` of the
    item that places it, and a test's names one of the test or of a section document it places ("Catalog reference"
    over the assembly, as "Idref target");
  - its `m:share` elements are its assembly's: a share's `src` names an element of the assembly, and "MathML share
    cycle" follows the merged document's edges per placement, so a fragment placed in two items is judged in each,
    apart, and the walk enters an element an include splices from the include's parent, so a cycle that closes
    through an include is refused by both judges; under a test's assembly, a share naming an element of another
    document the test places whole is ranked by the schema, while the law oracle reads shares in the document and
    its splices alone, a recorded difference on a cycle across such documents (no corpus test holds a share);
  - its choices and hottexts are its item's: their identifiers are distinct from the item's and from every other
    placed fragment's ("Choice identifier key" over the assembly), and name no variable of the item ("Choice not
    variable" against the item's declarations and built-in variables);
  - its feedback, template, printed-variable and context-variable references resolve in the declarations of each
    item that places it ("Feedback reference", "Feedback outcome type", "Template reference", "Printed variable
    reference" and "Context variable reference"), once per placement, as a section document's feedback and printed
    variables resolve once per test that places it (reading `section-document`);
  - its `xml:lang` forms are its item's, so each is listed by every general category of the item's records ("Document
    lang" over the assembly);
  - a response or outcome rule fragment's variable references name its item's variables, a declaration or a built-in
    ("Variable declared" over the assembly), of a declaration kind its element may name.

  A fragment placed twice in one item is merged twice: its interactions bind their responses twice and its IDs
  appear twice, so it is refused, as its merged document is. Reading `test-identifier-namespace`'s rule that a section document a test places
  twice is written once is the information model's for section documents in a test's assembly (section 7.5.3, "A
  test may refer to the same section multiple times"), a different construct, and includes in a section follow it.
  A fragment's nodes are one written element each, one row each, so a fragment is judged under one nearest
  interaction, the one the first site that names it stands in: a site that places it inside another interaction, or
  one inside an interaction where the first stands outside every interaction, or the reverse, is admitted, and
  `UnplacedInclude` names it `context`, so the Delivery verdict serves its item as not deliverable (QTI 3.0
  Conformance §3: "ignore or remove the unsupported data"). The merged document under that placement is judged by
  no law that reads the nearest interaction, a limit of the representation (reading `nothing-valid-refused`), lifted by a row per
  placement; no corpus document places a fragment inside an interaction. Every expression is typed, and every
  variable reference resolved, once per placement: a placement is an instance of an assembly, or a document in no
  assembly as its own one, and an item's own placement places beside the item the response processing template it
  locates, whose rules run as the item's (information model §4.6.1 and §4.6.2). Each reference of a placed
  document resolves in the placement's assembly, among its root's declarations, else its root's built-in variables,
  else, under a test, the one reading of its name through a scope (reading `weighted-test-variables`), else nothing; and each expression
  is typed bottom-up over its operands, its attributes and those references there. Every type law is stated once
  over the placed rows ("Operand fit", "One base", "Condition type", "Set type", "Lookup type", "Reference type",
  "Mapped response", "Variable declared", "Variable kind", "Template reads", and the typing of "E1 derived"). So a
  fragment spliced into one item is typed in that item: its composite expressions, such as a `qti-sum` of its
  variables under a `qti-response-if`, and a condition reference to a record are judged there, and the type errors
  there that the law oracle already refused, typing the fragment in its item, the database now refuses too. A
  document placed in two assemblies is judged in each on its own: two tests that place one section document, two
  items that splice one rules fragment, and an item and the template it locates, each refused under the law its
  expression breaks there (`PlacedExpression` and `PlacedVariableRef`, `src/qti/expressions.ts`; `placedDocuments`,
  `src/qti/overlay-queries/expression.ts`; the importer's `placedRowsOf`, `src/import/overlays/expressions.ts`). A
  reference read through an LTI link stays unchecked (reading `mapping-and-default-names`). These read a fragment's content in its own
  document alone, each a known under-refusal and never an over-refusal: the `xml:lang` forms of a fragment a section
  document or a test places, listed by the test's records; the processing language a rule fragment's rules are
  written in (O4), which reads as none; and a fragment a located template itself includes, typed in the template's
  own assembly and not in its item's. This binds pantry and plate alike. This is not a case of documents in
  conflict.
  An include pantry does not read, one with an `xpointer` or `parse="text"` (reading `inclusion-cycles`), places nothing, so no
  fragment is judged through it. (Decided 2026-11-06 by W5 seat IN under Bjorn's standing ruling of 2026-11-05 that
  the spec wins; re-cited 2026-11-20 by lane PANTRY-CONFORM, SV-READ-05, to §9.4.1 and XInclude's result infoset
  in place of section 2.12. Amended
  2026-11-07 by the Mind, decision 416, on audit e8db90e1's F2, and decision 417, on its F3. Amended 2026-11-07 by
  the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FIX-ASM: the content references of
  a fragment a section document or a test places resolve in the test, reading `spliced-fragment`. Amended 2026-11-09 by the Mind,
  decision 463, on research aeced65a's O18 and O38: a placed reference's mapping and its type as a condition, typed
  in its item; and decisions 465 and 466: a rule fragment's composite expressions and its condition references to a
  record, stated as a limit that moves a verdict. Amended 2026-11-20 by lane PANTRY-CONFORM under the lead's J1
  ruling: a placement under another nearest interaction, refused till then under "Fragment context", is admitted,
  unplaced; and a fragment included under an ancestry flag, such as a paragraph in a rubric block or hottexts in a
  hottext interaction, is no longer refused under "E1 derived" at its document node, whose ancestry is its
  context, not its root copy's start.; amended the same day by lane IMPL-117 on the lead's order from Bjorn's rulings: every expression typed per placement as a hard cutover, its planned goal, which lifts decisions 465 and 466's limit; the per-document typing is gone.)

- [`include-fallback`] **An include holds at most one fallback, and its `accept` and `accept-language` hold header characters alone,
  though `XInclude.xsd` admits more.** XInclude says "The children property of the xi:include element may include a
  single xi:fallback element; the appearance of more than one xi:fallback element, an xi:include element, or any
  other element from the XInclude namespace is a fatal error", and of `accept` and `accept-language`, "Values
  containing characters outside the range #x20 through #x7E must be flagged as fatal errors" (XInclude 1.0 Second
  Edition, section 3.1). `XInclude.xsd`'s `includeType` admits any number of `xi:fallback` children, and types the
  two attributes `xs:string`. So `xi:include`'s content model is restated as the elements it ignores, of another
  namespace or of none, with at most one `xi:fallback` among them, and the two attributes take the pattern `[ -~]*`.
  Of the rest XInclude says "Other content (text, processing instructions, comments, elements not in the XInclude
  namespace, descendants of child elements) is not constrained by this specification and is ignored by the XInclude
  processor, that is, it has no effect on include processing" (section 3.1), and no QTI text bans it, so the content
  of an include other than its `xi:fallback` is ignored: skipped, never assessed laxly, as `XInclude.xsd`'s wildcard
  would assess it, and never refused, by the importer (`ignoredContent`, `src/grammar/facets.ts`) and the law oracle
  alike. XInclude also says "It is
  a fatal error for an xi:fallback element to appear in a document anywhere other than as the direct child of the
  xi:include" (section 3.2). The pinned XSDs name `xi:fallback` only under `xi:include`, but a wildcard reads
  XInclude's globals as their kinds, so a fallback in wildcard content is read as XInclude's element and not refused:
  a known under-refusal, until a law holds a fallback to its parent. No corpus document holds an include. This binds
  pantry and plate alike. This is not a case of documents in conflict.
  (Decided 2026-11-06 by W5 seat IN under Bjorn's standing ruling of 2026-11-05 that the spec wins. Amended
  2026-11-09 by the operator under delegation, decision 470: the content of a resolving include other than its
  fallback is ignored, not assessed laxly. Amended 2026-11-20 by lane PANTRY-CONFORM under the lead's J1 ruling: the
  importer skips it too, which lifts reading `nothing-valid-refused`'s include content limit, issue #66.)
- [`rounding-figures`] **A rounding operator's integer `figures` is at least 1 under significant figures and at least 0 under decimal
  places.** The information model says of EqualRounded's `figures` "If roundingMode= 'significantFigures', the
  value of figures must be a non-zero positive integer. If roundingMode='decimalPlaces', the value of figures must
  be an integer greater than or equal to zero" (§5.47.2), and of RoundTo's the same
  with `rounding-mode` (§5.119.2). `rounding-mode` defaults to `significantFigures` on `qti-equal-rounded`
  (§5.47.1) and is required on `qti-round-to` (§5.119.1, `[1]`, where AL3 refuses its absence and this reading
  reads no mode). `figures` is `IntegerOrVariableRef`, a union of `xs:integer` and a variable's name (the XSD's
  `VariableStringDType`, an NCName): an integer is read collapsed, as the union's `xs:integer` member collapses
  whitespace, so `" 0 "` is 0, within reading `count-range`'s signed 64-bit range, and `-0` is 0; a name is read at run time
  and is not judged. A mode outside the enumeration is AL1's and binds neither bound. The XSD types `figures` as
  that union and does not decide this. This follows the information model and sets the XSD aside (readings `normal-maximum-positive` and `rubric-view-list`). Law "Rounding figures" (rule `rounding-figures`, main's), a check on `Rounding`, one row per rounding operator that copies
  its `figures` and its `rounding-mode` and holds the mode in force (`src/qti/operators.ts`). (Decided 2026-11-06 by
  RV seat O, on the review of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`index-n-positive`] **A `qti-index`'s `n` is at least 1 where it is a number.** The information model says of Index "'n' must be a
  positive integer. If 'n' exceeds the number of values in the container (or the sub-expression is NULL) then the
  result of the index operator is NULL. If 'n' is an identifier, it is the value of 'n' at runtime that is used"
  (section 5.72), and types `n` as `IntOrIdentifier`, "The union consists of values of
  data-type(s): NCName (Primitive-type), Int (Primitive-type)" (section 5.72.1). The XSD types it as a union of
  `xs:NCName` and `xs:int`, which admits `0` and negative integers. This follows the information model and sets the
  XSD aside, with the stricter source deciding where both are normative (readings `normal-maximum-positive` and `rubric-view-list`): the union's `xs:int`
  member is held to 1 and above, and keeps `xs:int`'s largest value (reading `count-range`). An NCName never begins with a
  digit or a sign, so `0`, `+0`, `-0` and `-1` meet only the integer member and are refused under
  `attribute-lexical`, while `1`, `+1`, `n=" 2 "` and `2147483647` are admitted. An `n` that is an NCName names a
  variable whose value is read at run time; that its value is positive is the renderer's, and pantry checks only
  that the variable is declared. (Decided 2026-11-06 by RV seat G, on the review of PR #46, under Bjorn's
  standing ruling of 2026-11-05 that the spec wins.)
- [`tolerance`] **Under `tolerance-mode` absolute or relative, a `qti-equal` carries a `tolerance`; every `tolerance` is one or two
  values, each number among them above 0.** The information model says of Equal's `tolerance` "If the tolerance
  mode is absolute or relative then the tolerance must be specified. The tolerance consists of two positive
  numbers, t0 and t1, that define the lower and upper bounds. If only one value is given it is used for both"
  (§5.46.2), with `tolerance-mode` `exact` by default (§5.46.1). Its type,
  ToleranceList, is "a space separated list of either strings (must not contain a space) or numbers. Each value
  must either be of primitiveType String or primitiveType double" (§9.1.5). A value written in `xs:double`'s lexical
  space (XML Schema 1.0 Part 2 §3.2.5.1) is a number; any other value is a string, which names a variable read at
  run time and is not judged. "Positive" excludes zero, as reading `normal-maximum-positive` reads `normal-maximum`, so `0`, `-0` and
  `0e5` are refused, and so are `NaN` and `-INF`; `INF` is a positive number, and `+INF` is no `xs:double` under
  XML Schema 1.0, so a string. Positivity is read off the number as written, its sign and a mantissa digit other
  than 0, not off its nearest double: `-0.1234567890123456` is refused though a double precision holds fewer
  significant digits, and `1e-400` is accepted though binary64 rounds it to 0. The count and the values bind every
  `tolerance`, in exact mode too, since the sentence says what a tolerance is, so `tolerance=""` holds no value and
  is refused. Both modes are `xs:string` enumerations under whiteSpace `preserve`, read as written. The XSD types
  `tolerance` as an unbounded list of a union of `xs:string` and `xs:double`, which admits any value, and does not
  decide this; main bounded neither the count nor the sign. This follows the information model and sets the XSD
  aside (readings `normal-maximum-positive` and `rubric-view-list`). Law "Equal tolerance" (rule `equal-tolerance`, main's): the containment of an `absolute` or
  `relative` mode's `Attribute` selection in `Tolerance(node)`, a check on `Tolerance` for the count, and a check
  on `ToleranceToken` for each value's sign, the values split as `TextIdref` splits a text
  (`src/qti/operators.ts`). (Decided 2026-11-06 by RV seat O, on the review of PR #46, under Bjorn's standing
  ruling of 2026-11-05 that the spec wins.)
- [`lom-learning-resource-type`] **A LOM `learningResourceType` of the LOM vocabulary is neither `exam` nor `self assessment`.** The QTI 3.0
  Metadata binding says: "QTI objects are designed to be reusable in a variety of assessment scenarios. Therefore,
  the LOM-defined values self assessment and exam are forbidden. If the standard LOM vocabulary is used then only
  the values exercise or questionnaire should be used to describe an item" (section 2.7.5.1,
  https://www.imsglobal.org/sites/default/files/spec/qti/v3/md-bind/index.html, normative by its section 1.2). The
  ban is of the _LOM-defined_ values, so it binds a term of the LOM vocabulary. A term is the LOM vocabulary's when
  its `source` is `LOMv1.0`; when its `source` is empty, which the loose binding's `default="LOMv1.0"` fills
  (`imsmd_loose_v1p3p2.xsd` line 1288, `LearningResourceType.Type`); or when it writes no `source`, which this
  reading reads as the same default. A term of any other source is another vocabulary's, which the loose binding
  "does not enforce" (section 3.6), so its `exam` is not refused (reading `nothing-valid-refused`). Source and value are compared
  collapsed, so `<value> self  assessment </value>` is refused and `<source> LOMv1.0 </source>` is the LOM's source;
  a source of whitespace alone collapses to the empty source and is read as it is, as reading `identity-from-lom` reads an `xml:lang`
  of whitespace alone. The comparison keeps case, so `Exam` is no LOM-defined value, and `self-assessment` is none
  either. "Should" (exercise, questionnaire) is advice and is not read. The binding's Schematron caps a type at one
  `source` and one `value` (lines 529 and 533, reading `lom-repetition`), so a second is refused under `child-set` before this law
  reads the first. A `value` of another LOM vocabulary (an interactivity type's `exam`) and an element of another
  namespace inside the type are not read. The law is `lom-learning-resource-type` (`src/qti/queries.ts`,
  `ForbiddenResourceType` contained in `OtherVocabularyType`, both views over the type's folded `lom:value` and
  `lom:source`): a type whose value collapses to a forbidden one has a source naming another vocabulary. It holds
  over the records: a resource's metadata and the manifest's own, in the package manifest, and an external record
  file. A `cp:metadata` of any other document describes no part of the package, so a `learningResourceType` there is
  no record's and is not read (the ruling of `170356bd`; `recordDocumentTypes`, `src/qti/metadata.ts`). The 1EdTech
  corpus holds 18 `learningResourceType`s, every one of source `RDNLTSNType`, so no verdict moves. Main refused the
  two values whatever the source; this reading refuses only the LOM vocabulary's. This binds pantry and plate alike.
  This is not a case of documents in conflict. (Decided 2026-11-06 by RV seat M, on the review of PR #46, under
  Bjorn's standing ruling of 2026-11-05 that the spec wins.) (Amended 2026-11-09 by the Mind, decision 460, on
  gr2-close's class B: the records the law reads stated, as the import already read them; nothing the import refuses
  changed.) (Amended 2026-11-18 by the content cutover, decision S5: the law reads the tree through views, its
  overlays deleted; no verdict moved.)
- [`bdo-dir`] **A `bdo` carries `dir`, and its value is `ltr` or `rtl`.** The information model says of BDO "Authors must
  specify the dir attribute on this tag, with the value ltr to specify a left-to-right override and with the value
  rtl to specify a right-to-left override. The auto value must not be specified" (section 5.11).
  The XSD declares `bdo`'s `dir` optional, with the values `ltr`, `rtl` and `auto` and the default `auto`. This
  follows the information model and sets the XSD aside, the information model being the stricter source (readings
  `normal-maximum-positive` and `rubric-view-list`): a `bdo` with no `dir` is refused under `required-attribute`, and `dir="auto"` under
  `attribute-lexical`. The XSD's default is never read, since a valid `bdo` always writes the attribute. Every other
  element's `dir` keeps `auto`. The rule holds by the element's name, so a `bdo` an `xsi:type` governs carries `dir`
  too (reading `governing-type`). This restores the rule that the ruling of 2026-11-05 that attributes follow the XSD (reading `schematron-intent`)
  had removed; Bjorn's ruling of 2026-11-06 overrules that ruling wherever the information model is stricter.
  (Decided 2026-11-06 by RV seat G, on the review of PR #46, under Bjorn's standing ruling of 2026-11-05 that
  the spec wins.)
- [`source-attributes`] **A `source` in a `picture` carries `srcset`, and one in an `audio` or a `video` carries `src`.** The information
  model's Source class says of `srcset` "This attribute is required when 'source' is used in 'picture'" (§5.135.3),
  and of `src` "The value must be a valid non-empty URL potentially surrounded by spaces. This characteristic must
  be present" (§5.135.1), while it gives `src` the multiplicity `[0..1]` and the class the parents Audio, Picture
  and Video. Read alone, §5.135.1's last sentence contradicts §5.135.3, since a `picture`'s source then needs both.
  The HTML Standard the class restates splits the two by the parent: where "The source element's parent is a
  picture element", "The srcset attribute must be present" and "The src attribute must not be present"; where it
  "is a media element", `src` "must be present" (HTML, the source element). So §5.135.1's sentence is read in a
  media element alone: a `source` whose parent is an `audio` or a `video` carries `src`, and one whose parent is a
  `picture` carries `srcset`. A `source` QTI admits elsewhere, in a `template`'s content or an open wildcard, is
  bound by neither. HTML's two prohibitions, no `src` in a `picture` and no `srcset` or `sizes` in a media element,
  are not stated by the information model and are not read. This follows the information model, with the HTML
  Standard deciding §5.135.1 by context, and sets aside the XSD, whose `src` and `srcset` are both optional
  `URLDType` (an `xs:normalizedString`). Laws "Picture source srcset" (rule `source-srcset`, main's) and "Media
  source src" (rule `source-src`), each a check on `Node` that the attribute's slot is in `attrs`
  (`src/qti/html.ts`).
  Each media URL the information model describes as "a valid non-empty URL potentially surrounded by spaces" holds
  a character other than a space: an `audio`'s and a `video`'s `src` ("The attribute, if present, must contain a
  valid non-empty URL potentially surrounded by spaces", sections 5.9.1 and 5.166.1), a `video`'s `poster` (the same
  sentence, section 5.166.9), and a `source`'s `src` ("The value must be a valid non-empty URL potentially
  surrounded by spaces", section 5.135.1). A `source`'s `srcset` holds one too: the information model says it
  "specifies the URL of the image to use in different situations" (section 5.135.3), and the HTML Standard, which the
  class restates, that a `srcset` "must consist of one or more image candidate strings", each holding "A valid
  non-empty URL" (the HTML Standard, srcset attributes, as published 5 November 2026). The XSD types each of them
  `URLDType`, an `xs:normalizedString`, so it admits the empty and the blank value; this follows the information
  model and the HTML Standard, the stricter sources. Spaces around the URL are admitted, and a tab or a line break
  counts as a space, since `replace` maps each to one before the value is read; so `src=""`, `src=" "` and
  `poster="&#9;"` are refused under `attribute-lexical`, and `src=" v.mp4 "` is admitted. The URL Standard's syntax
  of a valid URL string, and a `srcset` candidate's descriptors, are not checked beyond what readings `href-resolution` and `file-references`
  read of a file reference: a `srcset` is split into its image candidates, each candidate's URL a file reference
  (reading `href-resolution`), and its descriptors kept as written. That is this reading's stated limit. Its cause is that the URL
  Standard and the HTML Standard are living documents that no pinned source holds. What would lift it is a dated
  copy of each pinned beside the XSDs, with a domain for the valid URL string and one for a candidate's
  descriptors. (Decided 2026-11-06 by RV seats H and G, on the review of PR #46, under Bjorn's standing ruling of
  2026-11-05 that the spec wins; amended 2026-11-14, F3: a `srcset` of several candidates is admitted.)
- [`track-srclang`] **A `track` in the subtitles state carries `srclang`, and a `track` with no `kind` is in that state.** The
  information model's Track class says of `srclang` "This attribute must be present if the tag's kind attribute is
  in the subtitles state" (§5.163.3), and maps `kind`'s keywords to HTML's states with no default of its own
  (§5.163.1). The HTML Standard it restates gives the state of a `track` that writes no `kind`: "The attribute's
  missing value default is the subtitles state, and its invalid value default is the metadata state" (HTML, the
  track element). So a `track` that writes no `kind`, or writes `kind="subtitles"`, carries `srclang`, and one of
  any other state need not. `kind`'s value domain is an enumeration under whiteSpace `preserve`, so a written `kind`
  is in the subtitles state exactly where its lexical form is `subtitles`, and an invalid keyword, HTML's metadata
  state, is refused by its domain before its state is read. This follows the information model with HTML's missing
  value default, and sets aside the XSD's optional `srclang` and its `kind` with no default. Law "Track srclang"
  (rule `track-srclang`, main's): a check on `Node` for a `track` that writes no `kind`, and a containment of the
  `track`s whose `kind` is `subtitles` in those that write `srclang`, by element (`src/qti/html.ts`).
  A `track`'s `src`, which the XSD already requires, holds a character other than a space: "The 'src'
  characteristic gives the address of the text track data. The value must be a valid non-empty URL potentially
  surrounded by spaces. This attribute must be present" (section 5.163.2). Its type is `URLDType`, read as reading
  `source-attributes` reads a media URL, with reading `source-attributes`'s limit on the URL's own syntax. A `track`'s `srclang`, where written, is
  a BCP 47 language tag and never empty (reading `language-tags`), so `srclang="english language"` and `srclang=""` are refused
  under `attribute-lexical`. (Decided 2026-11-06 by RV seats H and G, on the review of PR #46, under Bjorn's
  standing ruling of 2026-11-05 that the spec wins.)
- [`cell-headers`] **Each token of a `td`'s or a `th`'s `headers` is the `id` of a `th` of the cell's own table, and no token is
  written twice.** The information model's TDH class says of `headers`: "This is a string consisting of an
  unordered set of unique space-separated tokens that are case-sensitive, each of which must have the value of an
  ID of a 'th' tag taking part in the same table as the 'td' or 'th' tag" (§5.140.1). The XSD types it a list of
  `IdentifierDType`, an `xs:NCName`, with no reference rule. A cell takes part in its nearest `table`, a nested
  table's cell in the nested table, as the HTML Standard's table model reads them; a cell no `table` holds, which
  QTI admits in a custom interaction's open content or in a `template`, takes part in no table, so no `th` is its
  header and every token it writes is refused. A token names a `th` by the value of its `id` (an `xs:ID`, collapsed),
  compared case-sensitively; a token that names no element, a `td`, any other element or a `th` of another table,
  enclosing or nested, is refused, and so is a token written twice. This follows the information model and sets
  aside the XSD's plain identifier list, the stricter source being the rule (readings `normal-maximum-positive` and `rubric-view-list`); it restores the
  rule Bjorn's ruling of 2026-11-05 (question 3) removed, which Bjorn's ruling of 2026-11-06 on
  Aiden's review reverses. HTML's further rule, "A th element must not be targeted by itself", is not stated by the
  information model and is not read. Law "Table headers" (rule `table-headers`): each `HeaderToken(table, token)` is
  a `(table, id)` of the `th`s that take part in a table, and `HeaderToken` is keyed by `(node, token)` (the views
  `HeaderToken` and `CellTable`, `src/qti/names.ts`, and `TableHeader`, `src/qti/overlay-queries/html.ts`). (Decided 2026-11-06 by RV seat H,
  on the review of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`quotation-around-q`] **No quotation punctuation stands immediately before, after or inside a `q`.** The information model says of Q:
  "Quotation punctuation (such as quotation marks) that is quoting the contents of the tag must not appear
  immediately before, after, or inside q tags; they will be inserted into the rendering by the user agent" (section
  5.111, https://www.imsglobal.org/spec/qti/v3p0/info#Data_Q). The ASI XSD states it only as the documentation of
  `QDType`, whose mixed content admits any text. So a `q` is refused where any one of four characters is a quotation
  mark, each alone, as the sentence's "or" says: the last character of its sibling before it, the first character of
  its sibling after it, and the first and last characters of its own content. A mark inside the content but not at
  its start or its end does not quote the contents, and is not judged. The quotation marks are the double quote `"`
  (U+0022), the curly and low quotes `‘` `‚` `‛` `“` `”` `„` `‟`, and the guillemets `«` `»` `‹` `›`. The ASCII
  apostrophe (U+0027) and the right single quotation mark `’` (U+2019) are left out: each is an apostrophe as often
  as a quote, and a possessive or an elision beside a `q` (`the students’<q>…</q>`) quotes nothing, so a `’` that
  does close a quote around a `q` is not refused, a known under-refusal; an opening `‘` is refused. A character is
  read only off a neighbour that holds characters, a text: an element beside a `q`, or at the start or end of its
  content, holds none and is not judged, a space between a mark and a `q` keeps the mark from being immediately
  beside it, and so does a comment or a processing instruction between them. A predefined entity is read as its
  character, since the reader substitutes it (XML 1.0 section 4.6), so `&quot;` beside a `q` is refused and `&apos;`
  is not; a reference to an entity the document does not declare is read as written, `&` and `;`, since its
  replacement text is unknown. A `q` inside a `q` is judged by its own neighbours and content. This binds pantry and
  plate alike. This is not a case of documents in conflict. (Decided 2026-11-06 by RV seat Q, on the review of PR
  #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`label-tool`] **A `label` asks for the tool that labelled it where its own characteristic's description says so: a body
  element's, and an item's own.** The QTI 3.0.1 information model states the sentence "If an item uses labels then
  values for the associated toolName and toolVersion characteristics must also be provided" in the description of
  one `label` characteristic per class, and each label is read by its own:
  - it states it of BasePromptInteraction's `label` (section 5.15.5), of the BaseSequence family's (sections 5.16.5
    to 5.21.5) and of ItemBody's (section 5.79.4), so a `label` on any kind whose type takes it from one of those
    classes asks for tools;
  - it states it of the item's own `label` too ("The label characteristic provides authoring systems with a
    mechanism for labelling elements of the content model with application specific data. If an item uses labels
    then values for the associated toolName and toolVersion attributes must also be provided", section 4.1.3,
    https://www.imsglobal.org/sites/default/files/spec/qti/v3/info/imsqti_asi_v3p0p1_infomodel_v1p0.html;
    `info301.txt` line 6420);
  - four descriptions state no such sentence, and their labels ask for nothing: the stimulus's ("A human readable
    label that can be used to describe the Stimulus", section 4.3.3), ItemFileInfo's, the type of
    `qti-calculator-info` and `qti-digital-material` ("A human readable label/short description for the file",
    section 5.80.2; ItemFileInfo derives from no class and is no body element), and PrintedVariable's ("The label
    attribute represents information for the element that can be used to identify it or its functionality, such as
    would be appropriate for a tooltip", section 7.30.4).

  So an item one of whose elements carries a `label` its characteristic asks a tool for, or whose root carries one,
  carries both `tool-name` and `tool-version` on its root, and is refused under `label-tool` otherwise. A digital
  material's, a calculator's info's and a printed variable's `label` ask for nothing. The kinds are read from the
  types the ASI XSD declares: a kind's `label` asks for its tool exactly when its declared type is one of the eight
  above or derives from one, which is also exactly the kinds whose `label` the XSD declares inside one of them
  (`src/grammar/labels.ts`), and the item root's own `label` is read beside them (`src/qti/identity.ts`). The
  sentence binds an item, so no stimulus, section or test is asked for tools. In the corpus, `testWithLti`'s
  labelled `qti-digital-material` asks for nothing. This binds pantry and plate alike. This is not a case of
  documents in conflict: each characteristic's text is read for its own elements. (Decided 2026-11-06 by RV seat I,
  on the review of PR #46; amended 2026-11-06 by RV seat VD (`d389fca9`) on the corpus verdict review, the
  ItemFileInfo and printed-variable labels read by their own descriptions; both under Bjorn's standing ruling of
  2026-11-05 that the spec wins.)

- [`language-tags`] **`xml:lang`, `lang` and a track's `srclang` hold BCP 47 language tags, well-formed as RFC 5646 defines them.**
  XML 1.0 says of `xml:lang` "The values of the attribute are language identifiers as defined by [IETF BCP 47], Tags
  for the Identification of Languages; in addition, the empty string may be specified" (section 2.12). The
  information model says of each `lang` "Its value must be a valid [BCP 47] language tag, or the empty string"
  (sections 5.15.3 to 5.21.3), and the same of the deprecated `language` rows, which are `xml:lang` (sections 5.15.4
  to 5.21.4, and 7.30.3); of the item's and the stimulus's `language`, their `xml:lang`, "Natural language
  identifiers as defined by [BCP 47]" (sections 4.1.4 and 4.3.4); and of a track's `srclang` "The value must be a
  valid ]BCP 47] [sic] language tag" (section 5.163.3). The XSD types `lang` and `srclang` as `xs:normalizedString`,
  which admits any value, and `xml.xsd` types `xml:lang` as a union of `xs:language`, whose pattern is RFC 3066's
  (XML Schema Part 2, section 3.3.3), and the empty string. Each is read as its stricter source states it:
  - `xml:lang`, on every element, the document layer's included, is a tag or empty (XML 1.0, section 2.12), its
    whitespace collapsed as `xs:language` collapses it. Under a `skip` wildcard, as MathML's are, no declaration
    types it, and XML 1.0's sentence, a rule of XML itself, still holds: the value as written is a tag or empty;
  - on `qti-assessment-item` and `qti-assessment-stimulus`, `xml:lang` is a tag and never empty, since sections
    4.1.4 and 4.3.4 state no empty value;
  - `lang`, on every element that declares it, is a tag or empty. Its `replace` whitespace stays, so `lang="en "` is
    refused, since whitespace is no part of a tag;
  - `srclang` on `track` is a tag and never empty, since section 5.163.3 states no empty value.

  A tag is RFC 5646's `Language-Tag` (section 2.1, Figure 1): a `langtag`, a private-use tag, or one of the 26
  grandfathered tags. Tags "are to be treated as case insensitive" (section 2.1.1), the ABNF's repetitions are
  unbounded, and "Whitespace is not permitted in a language tag" (section 2.1). So `en`, `zh-Hant-TW`, `de-CH-1996`,
  `x-none`, `i-klingon`, `en-GB-oed`, `sgn-BE-FR` and `EN-us` are admitted, and `en_US x`, `english language`,
  `a-value` (section 2.2.6, rule 1), `en--x`, `1a` and `en-` are refused under `attribute-lexical`. RFC 5646 calls a
  tag that conforms to the ABNF well-formed, and a well-formed tag valid when its subtags appear in the IANA Language
  Subtag Registry as of a registry date and it repeats no variant and no singleton subtag (section 2.2.9).
  Well-formedness is checked, and validity is this reading's stated limit, so `qq-ZZ` and `de-1996-1996` are
  admitted. Its cause is that the registry is a dated external dataset that no pinned source holds, and a repeated
  subtag is a comparison between a tag's subtags that no pattern over the value states. What would lift it is a
  closed relation of a pinned registry's subtags, with each tag split into its subtags as `Idref` splits tokens, so
  a law can look each subtag up and key a tag's variants and singletons. (Decided 2026-11-06 by RV seat G, on the
  review of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)

- [`lom-repetition`] **A LOM element repeats no more than the loose binding's Schematron allows.** QTI 3.0 packages bind LOM with IMS
  Metadata v1.3.2, "a 'loose' binding of the IEEE LOM information model i.e. it permits extensions and does not
  enforce any of the default enumerated vocabularies" (QTI 3.0 Metadata binding, section 3.6), the binding
  `lom/imsmd_loose_v1p3p2.xsd`. The binding's own header says "This is a Loose binding of LOMv1.0. The strict
  multiplicity of elements has been imposed, there is no vocabulary validation and extensions are permitted as
  elements and attributes" (lines 18-21). Its XSD writes each category as an unbounded choice of its elements (line
  984, `AggregationLevel.Type`, and its siblings), so the XSD alone admits any number of each, and each element's own
  particle states its multiplicity, `maxOccurs="1"` or `unbounded`. Its embedded Schematron is "the set of
  Schematron rules that have been created to enforce the use of the "Unordered" stereotype. These rules ensure that
  the number of entries in an unordered complexType of an element obey the multiplicity constraints" (lines 85-92):
  43 rules and 94 asserts, each `count(lom:X) = 0 or count(lom:X) = 1` (lines 93-911), and they cap exactly the
  elements the XSD bounds to one inside an unbounded choice. They are 86 pairs of a parent and an element, since
  `date` and `identifier` stand in three contexts, and every context asserts the same caps of each; `contribute`
  and `role` are each two kinds, a lifeCycle's (`ContributeLifeCycle.Type`, `RoleLifeCycle.Type`) and a
  metaMetadata's (`ContributeMetaMetadata.Type`, `RoleMetaMetadata.Type`), each capped in its own context. So a `lom` holds at most one `general`, `lifeCycle`, `metaMetadata`, `technical` and `rights`
  (lines 567-583), a `general` at most one `title`, `structure` and `aggregationLevel` (lines 387-395), and a
  `classification` at most one `purpose` and `description` (lines 145-149), through all 94; `keyword`, `language`,
  `educational`, `classification`, `contribute`, `identifier` and every element the XSD leaves unbounded repeat
  freely. A `duration` in `technical` is the binding's `Duration.Type` (line 1583), capped at one there (line 883),
  and the `duration` inside it is its character string, capped at one there (line 333). The Schematron is the
  binding's own statement of LOM's multiplicities, and it binds, read by its intent as reading `schematron-intent` reads QTI's: each
  assert counts the children of one element at its context's place. The Metadata binding's section 3.5, "There are
  no schematron rules used in this XSD binding of the specification", is about its own QTI metadata XSD, not the LOM
  binding of its section 3.6. This is not a case of documents in conflict: the binding's XSD and its Schematron are
  one binding, and where they differ the stricter part is the rule (readings `normal-maximum-positive` and `rubric-view-list`). The law is N7 Counted, rule
  `child-set`: `Counted` holds each cap as at most one child at the capped element's position, and in the database a
  key over each family's children at a capped position holds it. (Decided 2026-11-06 by RV seat K, on the review of
  PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`namespace-uri`] **A namespace declaration's value is an RFC 3986 URI reference, or empty; pantry admits a relative one nowhere.** Namespaces in XML 1.0 (Third Edition)
  says "The attribute's normalized value MUST be either a URI reference — the namespace name identifying the
  namespace — or an empty string" (section 3), and "An XML namespace is identified by a URI reference [RFC3986]"
  (section 2.1). The URI reference is RFC 3986's `URI-reference` (section 4.1, Appendix A), which this package
  reads off Appendix A's grammar, and not reading `anyuri-lexical`'s `xs:anyURI`, the RFC 2396 language that binds only values of
  that type. A relative reference is one: "The use of relative URI references, including same-document references,
  in namespace declarations is deprecated" (section 2.2), and a deprecated form is still valid, but pantry refuses
  it, a stated limit of its subset: Canonical XML 1.0 says "implementations of XML canonicalization MUST report an
  operation failure on documents containing relative namespace URIs" (section 2.1), so a document that declares one
  has no canonical form and its export could not be held canonical-equal to it. pantry admits a namespace name that
  is empty or begins with a scheme (an RFC 3986 `URI`, section 3), so `a/b` is refused under `namespace-name`, by
  crust's `uriScheme`, the one test canonicalization refuses such a name by. The empty string is one, a `relative-ref` of an empty path, and stands only where the reader admits it,
  where an unprefixed declaration undeclares the default namespace. The value is the attribute's normalized value
  (section 2.3), so a space the document writes is kept and refused, as are a `%` that two hex digits do not follow,
  a character beyond US-ASCII, an IP literal that is no IPv6 or IPvFuture address, and a port of anything but
  digits: `xmlns:x="http://[bad"`, `"a b"`, `"%zz"` and `"http://h:x/"` are refused under `namespace-name`, and
  `"urn:x:y"`, `"http://a/b?c#d"`, `"http://[::1]/"` and `"http://[V1.x]/"` are admitted (RFC 5234 section 2.3
  reads ABNF's quoted `"v"` without regard to case). Section 8 says a processor "is not REQUIRED to check that
  namespace names are URI references", which frees a processor and leaves the document's constraint standing.
  libxml2 2.9.13's `xmllint` reports `namespace error : xmlns:x: 'http://[bad' is not a valid URI` for each of the
  four refused names above, says nothing of `a/b`, and exits 0 for all five: it warns where this reading refuses,
  so its verdict is not this reading's. A foreign element's or attribute's namespace comes from a
  declaration, so each holds a name this law has judged. The grammar binds pantry and plate alike; the refusal of a
  relative reference binds pantry, which exports what it stores, and plate, which exports nothing, reads one as
  crust's reader does. This is not a case of documents in conflict. (Decided 2026-11-06 by RV seat I, on the review
  of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins. Amended 2026-12-10 by lane PANTRY-FIX
  under Bjorn's ruling that pantry admits a strict subset of QTI, refusing valid content by a named rule: a relative
  reference is refused, since `qti-roundtrip` died on one.)
- [`printed-variable-format`] **A printed variable's `format` is a printf format string of at most one conversion, over the information
  model's conversion codes.** The information model says "The syntax of the format attribute is based on the format
  conversion specifiers defined in the C programming language [ISO 9899] for use with printf and related functions.
  Each conversion specifier starts with a '%' character and is followed by zero or more flag characters (#, 0, -, "
  " [space] and +), an optional digit string indicating the minimum field width, an optional precision (consisting
  of a "." followed by zero or more digits) and finally one of the conversion type codes: E, e, f, G, g, r, R, i, o,
  X, or x" (section 2.3.4), and of `format` "The format conversion specifier to use when converting numerical values
  to strings" (section 7.30.7). The XSD types `format` as `xs:normalizedString`, which admits any value. A format is
  read as a C format string, whose conversion specifiers the information model restricts: characters other than
  `%`, the escape `%%`, which is C's one way to write a `%`, and conversion specifiers with the listed codes. A
  format holds at most one conversion specifier, and may hold none. C says of `fprintf` "If there are insufficient
  arguments for the format, the behavior is undefined" (ISO/IEC 9899:2011, section 7.21.6.1), and a printed variable
  formats its one value, so a second specifier would read an argument that is not there. `%%` converts no argument,
  and a format of text alone prints its text. So `%.2f`, `%.f`, `%5.2e`, `Score: %i%%`, `%#x` and `100%%` are
  admitted, and `%q`, `2f%`, `%`, `%d`, `%i of %i` and `%%%e%%%G` are refused under `attribute-lexical`: `d` is no
  listed code, though the implementation guide's informative example writes `format="%d"`. "Float values should
  only be formatted in the e, E, f, g, G, r or R styles" (section 7.30) is advice and is not read. (Decided
  2026-11-06 by RV seat G, on the review of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec
  wins; at most one conversion is Bjorn's decision of 2026-11-06 on item L4.)

  Reading `format-conversion-count` sets aside this reading's rule that a format holds at most one conversion specifier, and with it
  Bjorn's decision on item L4: a format of any number of specifiers is accepted and stored as written, so
  `%i of %i` and `%%%e%%%G` are admitted. The rest of this reading stands: each specifier ends in one of the listed
  codes, and `%q`, `2f%` and `%` are still refused under `attribute-lexical`; reading `format-d-conversion` adds `d` to the listed
  codes.

- [`key-text-length`] **Each text a key holds has one byte bound, what the widest key it stands in leaves it; a text a query matches is
  at most what the regex engine reads, and a decimal a query parses what the parse reads; this reading is the one
  table of those bounds.** No QTI specification bounds the length of an identifier, an ID, an IDREF, an `xml:lang`,
  a title, an href, a map key or a value's lexical form (readings `integer-unbounded` and `ncname-characters` state
  that the productions state no length). PostgreSQL refuses a B-tree entry above `BTMaxItemSize`, 2,704 bytes at
  `BLCKSZ` 8192 (`nbtree.h`), and grizzle hashes no key behind its author's back: it refuses at compile a key whose
  entry a text could make outgrow `BTMaxItemSize` (`UnrepresentableKey`), so each kind of text a key holds is
  bounded by what the widest key it stands in leaves it beside the key's other columns, by grizzle's `keyTextBytes`.
  Each bound is a stated limit of the representation (reading `nothing-valid-refused`, the key-text bound), stated
  once in `packages/qti/src/qti/limits.ts`, where each names its owner and derivation, and a longer text is
  refused at import under `key-text-bound`. In UTF-8 bytes:
  - a package's name, 32 bytes, no text: the SHA-256 of its content (`nameBytes`, reading `package-name`); the
    bounds below were derived beside a name of 255 bytes, so each key holds them with bytes to spare;
  - an entry's path, 790 (`entryPathBytes`);
  - a QTI identifier, or an item variable's name, 503 (`identifierBytes`);
  - a LOM text, 804 (`lomTextBytes`);
  - a language tag, 1,607 (`langTextBytes`);
  - a pattern, 1,607 (`patternTextBytes`);
  - a URI response value, in the ledger's keys, 792 (`uriBytes`);
  - an element's namespace name, in the keys over an open attribute, 1,604 (`namespaceNameBytes`);
  - a `qti-base-value`'s text, 1,501 (`literalTextBytes`);
  - a published response processing template's URI, the longest of the spellings that name one (`templateUriBytes`,
    reading `built-in-templates`);
  - a text a query reads by a pattern (`matchedText`), 268,435,454 (`matchedTextBytes`, grizzle's
    `regexTextMaxBytes`, the longest text PostgreSQL's regex engine reads): an element's string value
    (`Node.stringValue`, which every `qti-value`, `qti-base-value`, LOM string and text reference copies), a mastery
    value, a normal bound and an interaction attribute's value, and, under "Typed attribute value", a map key and a
    lookup table's value, which past it are no form that law can read;
  - a foreign element's namespace name and local name, each 134,217,726 (`foreignNameBytes`), half of what the regex
    engine reads less the `}` between them, since a query matches the two as one expanded name
    (`OpenElementName.expanded`);
  - a decimal a query parses (`Text.parseNumeric`), grizzle's `numericTextMaxBytes` (`parsedNumericBytes`), within
    which every decimal text names a value PostgreSQL's numeric holds: an `xs:decimal` ARIA bound of an element
    that writes both, which "Aria value range" parses under its own guard, so a longer decimal, which may name a
    value numeric does not hold, is refused.

  These are every bound `limits.ts` states; a key over an unbounded text would be refused at compile, so no other
  text is bounded, and no read orders by a prefix or an open attribute's name (the model orders them on the host). Every other reading
  that names a text's bound cites this table. The served AlphaTest item whose string correct response is 433 bytes
  (one of 82,352, measured 2026-11-20 on production Silver) is admitted. (Restated 2026-11-20 by PANTRY-CONFORM on
  LIMITS6, 2026-11-21 under REPRKEY, which ended the keys that held a text by its image, and 2026-12-08 as the one
  table, each bound checked against `packages/qti/src/qti/limits.ts`.)

- [`languages-by-records`] **An item's or a test's languages are listed by its records' general categories, compared as language tags.** The
  QTI 3.0 Metadata binding says "There must be one value for each of the languages referred to by the language
  attributes on the associated assessmentItem, test or object bank and its 'bodyElements'" (section 2.7.1.3,
  normative by its section 1.2), and RFC 5646 says "At all times, language tags and their subtags, including private
  use and extensions, are to be treated as case insensitive" (section 2.1.1) and "Whitespace is not permitted in a
  language tag" (section 2.1). `xml:lang` is an `xs:language`, whose whiteSpace is `collapse` (XML Schema Part 2,
  section 3.3.3; `xml.xsd`), so it is compared by its value, its form collapsed, its ASCII letters folded to small
  ones. A LOM `language` is a `CharacterString`, an `xs:string` whose whitespace is preserved (the loose binding,
  `imsmd_loose_v1p3p2.xsd`, `general/language`), so it is compared as written, its ASCII letters folded. So
  `xml:lang="en-GB"` is listed by `en-gb`, `EN` by `en`, and `" en "` by `en`; and a LOM `language` with spaces
  around it is no tag and lists no language, so `<imsmd:language> en </imsmd:language>` does not list the `en` an
  `xml:lang` states, and the item is refused under `document-lang`. An empty `xml:lang` states no language (XML 1.0,
  section 2.12) and asks for no listing; one of whitespace alone is no value of its type and is refused by reading
  `language-tags` before this reading reads it. Each general category of each record that names the document (reading `resource-href`) lists
  every language its item or test, and the item's body elements, state; a document no such category describes is not
  judged. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-06 by RV
  seat I, on the review of PR #46, under Bjorn's standing ruling of 2026-11-05 that the spec wins.)
- [`mime-type`] **A MIME type is RFC 2045's type and subtype: two tokens joined by a slash.** The information model types eight
  characteristics `MimeType` (the `type` of `a`, `object`, `param`, `source` and `qti-stylesheet`, and the
  `mime-type` of `qti-file-href`, `qti-calculator-info` and `qti-digital-material`) and the upload interaction's
  `type` `MimeTypeList`, a list of them (sections 5.165.1 and 9.1.3), nine attributes in all. It defines the type as
  "The mime type (type and subtype), as defined by [RFC 2045]" (section 7.25), and says of `a`'s and `source`'s
  `type` "The value must be a valid MIME type" and "If specified, its value must be a valid MIME type" (sections
  5.1.2 and 5.135.2). RFC 2045 writes the type `type "/" subtype`, each a `token`, "1*<any (US-ASCII) CHAR except
  SPACE, CTLs, or tspecials>", the tspecials being `(`, `)`, `<`, `>`, `@`, `,`, `;`, `:`, `\`, `"`, `/`, `[`, `]`,
  `?` and `=` (section 5.1). The XSD types them `MimeTypeDType`, an `xs:normalizedString` whose pattern, the same as
  the information model's `pattern` for MimeType (section 7.25.1), takes any Basic Latin character but the tspecials
  on either side of one slash, and so admits a space and the control character `U+007F`. This follows the information
  model and RFC 2045 and sets the XSD aside where it admits more, the information model being the stricter source
  (readings `normal-maximum-positive` and `rubric-view-list`): a value meets both patterns, so it is exactly RFC 2045's two tokens and the slash. So
  `image/png`, `IMAGE/PNG`, `image/svg+xml`, `application/vnd.ms-excel`, `x-world/x-vrml` and `*/*` are admitted, and
  ` image/png`, `image/png `, `image /png`, `image/ png`, `a b/c`, a tab or a line break, which the type's `replace`
  makes a space, `image/png` followed by `U+007F`, `image`, `/png`, `image/` and `a/b/c` are refused under
  `attribute-lexical`. The value is the type itself, not a Content-Type header field, so the header's whitespace and
  comments between tokens (RFC 2045, section 5.1, after RFC 822's structured fields) have no place in it. A parameter
  is no part of "type and subtype", and the XSD refuses its `;` and `=` already, so `text/html;charset=utf-8` is
  refused as it was. Each item of the upload interaction's list is read the same way, the list's `collapse`
  separating its items, so `type=" image/png text/plain "` is admitted and `type="image/png a(b)/c"` is refused. Main
  at 2b276d76 read these attributes as `^[^/ \t\r\n]{1,127}/[^ \t\r\n]{1,255}$` in place of the XSD's pattern: the
  same refusal of whitespace, but it admitted `a/b/c`, `é/x` and `text/html;charset=utf-8`, which the XSD refuses,
  and bounded the lengths, which no source does. RFC 2045's names are not bounded, so neither are these.

  This reading's stated limit is registration. RFC 2045's type is one it lists (`text`, `image`, `audio`, `video`,
  `application`, `message`, `multipart`), an `X-` name, or "An extension token defined by a standards-track RFC and
  registered with IANA", and its subtype is registered with IANA or an `X-` name. So `foo/bar` is a well-formed type
  that is not a valid one, and it is admitted. The cause is that IANA's media type registry is a dated external
  dataset that no pinned source holds. What would lift it is a closed relation of a pinned registry's types and
  subtypes, with each value split at its slash, as reading `language-tags`'s limit would be lifted for language tags. The reading
  holds by the element's name, as reading `governing-type` has every reading do: it reads the nine attributes on their own
  elements, whatever type governs them, and the XSD's type alone elsewhere, so a `qti-null` or an exit element that
  an `xsi:type` gives a `type` (24 governed rows in all), and a foreign element whose `xsi:type` names
  `MimeTypeDType` (reading `wildcard-xsi-type`), are judged by XML Schema's pattern only. No corpus package carries a MIME type this
  refuses, so no verdict moves. This restores the rule that the ruling of 2026-11-05 that attributes follow the XSD
  (reading `schematron-intent`) had removed; Bjorn's ruling of 2026-11-06 overrules that ruling wherever the information model
  is stricter. (Decided 2026-11-06 by RV seat X, on the review of PR #46, under Bjorn's standing ruling of
  2026-11-05 that the spec wins.)

- [`upload-type-ranges`] **An upload interaction's `type` item whose subtype is `*` is the range of every subtype of its
  type, and `*/*` the range of every type; any other item names one type, compared without regard to case.** The
  information model types `type` a `MimeTypeList` and says only "The expected set of mime-types for the uploaded
  file" (section 5.165.1), each item "The mime type (type and subtype), as defined by [RFC 2045]" (section 7.25).
  RFC 2045 compares a type's and subtype's names case-insensitively (section 5.1), and its token admits `*`, so
  reading `mime-type` admits `image/*` and `*/*`, but RFC 2045 gives `*` no meaning. HTML's `accept`, the attribute
  a browser's file chooser reads, takes `audio/*`, `video/*` and `image/*` as "any audio file", "any video file" and
  "any image file", and HTTP's media ranges read `type/*` as "all subtypes of that type" and `*/*` as "all media
  types" (RFC 9110, section 12.5.1). An author who writes `image/*` in a list of types a file must have means the
  range, never a type named `*` no file has. So an Upload accepts a file of a type its list names or one of its
  ranges holds, and one of any type where `type` is absent, as the information model's multiplicity [0..1] leaves it.
  An item `*/png` is no range in either source, and names no type a file has. The check binds plate's Upload, whose
  file chooser offers the list as its `accept` and whose island refuses a file of another type before it sends it,
  and the host's server, which reads the stored octets' type itself and refuses one the list does not accept
  (`FileUploads` in `#plate/ui/responses.tsx`); a file whose browser reports no type is sent for the server to
  decide. This is not a case of documents in conflict. (Decided 2026-12-11 by lane UPLOAD-PLATE, under the upload
  design round's u-upload review.)

- [`default-shape-coords`] **A `default` shape carries `coords`, as every shape does, and they are a `CoordsDType`.** The information model
  says of the Coords type "(e) default: no coordinates should be given" (section 7.9, and the Inside class's
  `coords`, section 5.75.2), and of the shape "The default shape refers to the entire area of the associated image"
  and "A value of a shape is always accompanied by coordinates" (section 8.29, ShapeEnum). It gives `coords` the
  multiplicity [1] on every class that has a shape: AssociableHotspot, HotspotChoice, Inside and AreaMapEntry
  (sections 5.7.6, 5.67.5, 5.75.2 and 7.4.2). The XSD declares `coords` required on `qti-associable-hotspot`,
  `qti-hotspot-choice`, `qti-inside` and `qti-area-map-entry`, and types it `CoordsDType`, whose pattern admits
  three, four, or an even number of six or more non-negative integers or percentages, whatever the shape. The
  sentence for `default` is a "should", and the information model says that "SHOULD/SHOULD NOT/RECOMMENDED statements
  constitute a best practice; ignoring a best practice does not violate conformance" (section 1.3). The multiplicity,
  the ShapeEnum sentence and the XSD are requirements, and all three require coordinates. Read as a requirement, the
  "should" would contradict them and leave no valid `default` area, since the XSD refuses an element without `coords`
  and the pattern refuses an empty value. So this follows the XSD and the information model's requirements, and reads
  the "should" as the best practice it states: a `default` hotspot, hotspot choice, inside test or area map entry
  carries `coords`, a `CoordsDType`, and one without `coords` is refused under `required-attribute`, as on main
  (`CoordsDefault` at 2b276d76 holds the `CoordsDType` pattern). What a `default` area's coordinates mean is reading
  `area-coords-fit`'s: they are ignored, and the area is the whole image. `qti-media-interaction`'s `coords`, which no shape reads,
  stays optional, as the XSD declares it. This is no departure from the XSD, so the attribute grammar states nothing
  for it. (Decided 2026-11-06 by RV seat X, on the review of PR #46, under Bjorn's standing ruling of
  2026-11-05 that the spec wins.)
- [`attribute-sets`] **Superseded by the operator's ruling of 2026-11-11: an element's attributes and its namespace declarations are
  sets, with no source-order position, and the export writes them in Canonical XML's order.** The XML Information
  Set gives an element its [attributes], "An unordered set of attribute information items, one for each of the
  attributes (specified or defaulted from the DTD) of this element. Namespace declarations do not appear in this
  set", and its [namespace attributes], "An unordered set of attribute information items, one for each of the
  namespace declarations" (section 2.2), and XML 1.0 says "Note that the order of attribute specifications in a
  start-tag or empty-element tag is not significant" (section 3.1). So pantry stores neither order: `Attribute` is
  keyed by its element and its name, `(package, path, start, name)`, `OpenAttribute` by its element and its
  expanded name, `(package, path, start, uri, local)`, and `Namespace` by its element and its prefix, `(package,
     path, start, prefix)`, each a counted family of its element with no `at`. The export writes an element's
  namespace declarations by prefix, then its attributes by namespace name and then local name, Canonical XML 1.0's
  order ("Lexicographic order ... on the namespace declarations and attributes of each element", section 1.1, every
  namespace node before every attribute node, section 2.2), so a round trip is equal to its source under Canonical
  XML, and byte-identical only where the source wrote that order. No law reads either order: a package's verdict,
  the rule its refusal is named by and the breaches it is refused for are functions of each element's attributes and
  declarations as sets. Where several of an element's attributes have no representation, the codec refuses the
  first of them by namespace name and then local name, Canonical XML's keys, so `<div foo="1" data-="x">` and `<div
     data-="x" foo="1">` are both refused under `unmodeled-vocabulary`, for `data-`. This binds pantry and plate alike.
  This is not a case of documents in conflict. (The operator's ruling of 2026-11-11, under the QTI-identity cutover,
  superseding Bjorn's ruling of 2026-11-06, from RV seat AO, that attribute and namespace-declaration order was kept
  as written and exported in that order.)

- [`entry-path-backslash`] **An entry path that holds a backslash or begins with a drive prefix is refused under `href-path`, in a zip and in
  a directory alike.** The ZIP format's file name field says "The path stored MUST NOT contain a drive or device
  letter, or a leading slash. All slashes MUST be forward slashes '/'", rather than backslashes (PKWARE APPNOTE
  6.3.10, section 4.4.17.1). A manifest's `href` is an RFC 3986 URI reference: its grammar has no `\` (section 2),
  and a reference that begins `C:` parses as one whose scheme is `C` (section 3.1), so neither names an entry of the
  package. A zip and a directory are read alike: one rule refuses both forms in either, with the reason it gives, and
  the import names it `href-path`, as it names every entry path outside the package. This binds pantry and plate
  alike. (Decided 2026-11-07 by the coordinator, ruling P-7, under Bjorn's standing ruling of 2026-11-05, from
  RV seat REP-B (`5502d569`): the zip reader refused both forms, and the directory reader read a `\` as a character
  of a file name and a drive prefix as the start of a relative path, so one package was read two ways by its form.)
- [`zip-central-directory`] **A package zip's central directory ends where its end record begins: other bytes between them are refused under
  `zip-format`.** APPNOTE 6.3.10 lays a zip out as its local headers and data, then the central directory, then the
  ZIP64 end of central directory record and locator, then the end of central directory record (section 4.3.6), and
  the end record's "size of the central directory" is "The size (in bytes) of the entire central directory" beside
  its "Offset of the start of the central directory" (sections 4.4.23 and 4.4.24). So the directory's offset and size
  name the end record's own offset, and only the ZIP64 records, which pantry does not read and refuses as such, may
  stand there. An archive with any other bytes there is no zip, and its central directory does not parse where its
  offsets say; Python's `zipfile` and Info-ZIP's `unzip` both refuse or repair it. Content Packaging 1.2 names no zip
  format of its own: "Physical encapsulation shall be as a compressed binary file conforming to RFC1951" (section
  6.3, condition a), so the container's form is APPNOTE's. Refusing a malformed container is no refusal of valid QTI:
  reading `nothing-valid-refused` protects valid content, and these bytes make the file no valid package interchange file. This binds
  pantry and plate alike. (Decided 2026-11-07 by the coordinator, on GEN-B/zip's finding, under Bjorn's
  standing ruling of 2026-11-05, from RV seat REP-B (`8558cbaa`, its comments renumbered in `bcafe951`).)
- [`undetermined-infoset`] **A reader refuses where the infoset the specification defines is undetermined.** crust checks no DTD validity in
  general, since QTI validity is XSD validity, but a default that references a general entity the internal subset
  declares only after the attribute-list declaration is refused everywhere:
  - In WFC Entity Declared's scope, the document is not well-formed. That scope is a document with no DTD, one whose
    internal subset references no parameter entity, or one with `standalone='yes'`. XML 1.0 (Fifth Edition) section
    4.1 says: "The declaration of a general entity MUST precede any reference to it which appears in a default value
    in an attribute-list declaration."
  - Outside that scope, the same rule is VC Entity Declared ("the declaration of a general entity MUST precede any
    attribute-list declaration containing a default value with a direct or indirect reference to that general
    entity"), so the document is not valid.
  - There, too, the default's value is undetermined. A reader taking the subset in order has not seen the entity at
    the attribute-list declaration, and neither section 4.4 nor 5.1 fixes what a reader that does not validate
    supplies. libxml2 2.9.13 supplies the empty string.
  - Refusing is the one choice that neither invents an infoset nor follows one implementation. Reading `nothing-valid-refused` ("Content
    that is not valid is refused") covers it.
  - The same scope decides an undeclared reference elsewhere: refused inside the WFC's scope, kept as an unexpanded
    reference outside it. A parameter-entity reference in the internal subset takes a document out of the scope, as
    an external subset does.
  - A reference kept unexpanded is its reference as written, `&name;`, wherever an element's text is read: in the
    string value the database judges and copies, and in the element tree the ledger grades from, both read from one
    host function (pantry's `nodeCharactersOf`), so what is admitted of an element's text and what is scored of it
    are one text.

  This binds pantry and plate alike. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of
  2026-11-05, from RV seat GEN-B/codec (`3fe6a888`, `bb71b197`; its guard `2e4d053b`).)

- [`document-encoding`] **A document's encoding is the row of XML 1.0 Appendix F.1 its first bytes are in, and the label it is read as must
  name an encoding of that row: UTF-16 with a byte order mark is `UTF-16` alone, UTF-16 without one is `UTF-16BE` or
  `UTF-16LE` in its own order, and the writer gives each scheme the opening it is read by.** XML 1.0 (Fifth Edition)
  section 4.3.3 says "it is a fatal error for an entity including an encoding declaration to be presented to the XML
  processor in an encoding other than that named in the declaration, or for an entity which begins with neither a
  Byte Order Mark nor an encoding declaration to use an encoding other than UTF-8", and Appendix F.1's note says that
  where the opening bytes settle the encoding "section 4.3.3 still requires that the encoding declaration, if
  present, be read and that the encoding name be checked to match the actual encoding of the entity". Section 4.3.3
  also says "The terms "UTF-8" and "UTF-16" in this specification do not apply to related character encodings,
  including but not limited to UTF-16BE, UTF-16LE", and "Entities encoded in UTF-16 MUST ... begin with the Byte
  Order Mark". Unicode 16.0 section 3.10 says "In UTF-16BE, an initial byte sequence <FE FF> is interpreted as U+FEFF
  ZERO WIDTH NO-BREAK SPACE" (D96), and likewise `<FF FE>` in UTF-16LE (D97); RFC 2781 says "Systems labelling
  UTF-16BE text MUST NOT prepend a BOM to the text", and likewise UTF-16LE (section 3.3), and that "The detection of
  an initial BOM does not affect de-serialization of text labelled as UTF-16BE" (sections 4.1 and 4.2). So `FE FF` or
  `FF FE` (not followed by `00 00`, the table's `##` rule) is UTF-16 and reads only under the label `UTF-16` or none;
  `EF BB BF` is UTF-8 and reads only under `UTF-8` or none; `00 3C 00 3F` and `3C 00 3F 00` are UTF-16BE and UTF-16LE
  and read only under that label, so `UTF-16`, which must open with a mark, the other order, and no encoding
  declaration at all (which makes the document UTF-8) are each refused; anything else writes ASCII as single bytes
  and reads under any label but a UTF-16 one, `UTF-8` when it names none. UCS-4 in its four orders, with a mark or
  without, and EBCDIC are encodings crust's reader "is unable to process", a fatal error of section 4.3.3. A label
  the bytes rule out is refused under crust's rule `encoding-mismatch` (`decode.ts`), which replaces the narrower
  `bare-utf16`. The declaration is read in the row's code units however far its white space runs ([3] S bounds none),
  so no declaration is unread for its length. crust's writer gives `UTF-16` the mark `FF FE` and little-endian units,
  and `UTF-16LE` and `UTF-16BE` no mark (`encode.ts`), so every document it writes in its own label reads back under
  that label. libxml2 2.9.13's `xmllint` reads a UTF-16 mark under `UTF-16LE` or `UTF-16BE`, and unmarked UTF-16
  under `UTF-8` or with no encoding declaration, in the encoding its first bytes say, and a UTF-8 mark under
  `ISO-8859-1` in the declared label, so `é` reads as `Ã©`; it exits 0 for each, and this reading refuses each, so
  its verdict is not this reading's. The 1EdTech example corpus holds no document with a mark or in UTF-16, and of
  the QTI schema set only `w3/XInclude.xsd` opens with one (`FF FE`, no declaration), which reads as `UTF-16` as
  before. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-07 by the
  coordinator, under Bjorn's standing ruling of 2026-11-05, from RV seat CRUST (`23329950`), on GEN-B/codec's
  findings N3 and N4.)
- [`namespace-declaration-value`] **crust's reader holds a namespace declaration's normalized value to RFC 3986's `URI-reference` in an XML 1.0
  document and to RFC 3987's `IRI-reference` in an XML 1.1 one, and an XML 1.1 document is one whose version is
  `1.1`.** Reading `namespace-uri` holds pantry and plate to Namespaces in XML 1.0 (Third Edition) section 3, "The attribute's
  normalized value MUST be either a URI reference — the namespace name identifying the namespace — or an empty
  string", with section 2.1's "An XML namespace is identified by a URI reference [RFC3986]"; crust's reader now
  refuses such a declaration itself, as a well-formedness error, so neither reader of the codec sees a namespace name
  outside the grammar, and pantry's `NamespaceUri` pattern takes its source from crust's (`@qti-pie/crust/uri.ts`),
  byte for byte the pattern it held. Namespaces in XML 1.0 says "This specification applies to XML 1.0 documents" and
  Namespaces in XML 1.1 (Second Edition) "applies to XML 1.1 documents" (each section 7), and the latter's section 3
  asks "either an IRI reference ... or an empty string" (RFC 3987 section 2.2, which widens `unreserved` by `ucschar`
  and `query` by `iprivate` and changes nothing else). XML 1.1's [26] VersionNum is `1.1` alone, and XML 1.0 section
  2.8 has an XML 1.0 processor read a document that "specifies a 1.x version number other than '1.0'" as a 1.0
  document; so a document declaring `1.1` is held to Namespaces 1.1, IRIs and prefix undeclaring included, and every
  other one, one declaring no version or `1.5` among them, to Namespaces 1.0. The value is the one attribute-value
  normalization leaves: "replacement of XML character and entity references has already been done before any
  comparison" (Namespaces 1.0 section 2.3), so `xmlns:p="&#x20;"` holds a space, which no URI reference holds, and is
  refused as no URI reference, not as the empty value an undeclaration would be; a literal tab becomes a space and is
  refused the same way. A value that keeps a reference to an entity only an unread external subset may declare names
  a namespace no reader knows (XML 1.0 section 4.4.3); crust does not judge its grammar, and pantry refuses it under
  `namespace-entity`. libxml2 2.9.13's `xmllint` reports `namespace error : xmlns:p: '…' is not a valid URI` for
  `&#x20;`, `&#x20;urn:x`, `a b`, `%zz`, `urn:a#b#c`, `&quot;`, `urn:é`, `&#9;` and `http://[bad` alike, as this
  reading refuses them; with `--noout` it reports nothing for `&#38;f;http://x`, whose first segment holds a colon
  (RFC 3986 section 4.2), which this reading refuses, and only `--c14n` refuses it. This binds pantry and plate
  alike, which read through crust. This is not a case of documents in conflict. (Decided 2026-11-07 by the
  coordinator, under Bjorn's standing ruling of 2026-11-05, from RV seat CRUST (`daed3e96`), on GEN-B/codec's
  finding N2.)

- [`interaction-in-template`] **An interaction is banned at any depth of a template block, and in a template inline only as its own content model
  bans it, so the four inline interactions are admitted inside a template inline's HTML.** The information model says
  "A qti-template-block must not contain any interactions, either directly or indirectly" (section 5.145,
  TemplateBlock). That is stricter than its own class tables and the XSD, which reach the four
  inline interactions through the HTML of a template block's content body (sections 5.147, 6.10, 6.14 and 5.64
  HTMLText, whose children are inlineGroup, section 6.26; the XSD's HTMLTextDType), so the stricter source is the
  rule (readings `normal-maximum-positive` and `rubric-view-list`). The information model states no such rule of a template inline (section 5.155). Its own
  content, InlineStaticGroup (section 6.27), holds no interaction, and neither does the XSD's TemplateInlineDType, so
  the content model refuses an interaction as its child. Its HTML, span and its kin of HTMLText (section 6.25), holds
  inlineGroup's four interactions, which are admitted there. So the grammar's `tmpl` ancestry flag, which carries the
  ban, is entered under the template block and its rubric variant alone (`templateBlockKinds`), and every other
  template facet still reads all four template kinds. Lane GEN-B's XSD search found the grammar refusing an XSD-valid
  interaction inside a template inline's span. This is a case of documents in conflict: the information model's prose
  against its tables and the XSD, for the template block. (Decided 2026-11-07 by the coordinator, under
  Bjorn's standing ruling of 2026-11-05, from seat FIX-TMPL, on lane VD's ruling.)

- [`bounded-double`] **A bounded `xs:double` is judged on its IEEE value: a `NonNegativeDoubleDType` value is not below 0, and a
  `normal-maximum` is above 0, each as XML Schema's value bound states it, held by a typed value beside the lexical
  form.** The QTI 3.0.1 ASI XSD derives `NonNegativeDoubleDType` from `xs:double` by
  `<xs:minInclusive value="0.0" />` (`imsqti_asiv3p0p1_v1p0.xsd` lines 24120 to 24124). It types with it
  `qti-time-limits`' `min-time` and `max-time`, the slider interaction's `lower-bound`, `upper-bound` and `step`, and
  the outcome declaration's `normal-maximum` (lines 34861, 34862, 31988 to 31990 and 30136), and an `xsi:type` may
  give the type to a foreign element's text. The
  information model types each as NonNegativeDouble, "the data-type for numbers that are of the data-type 'double'
  but must not be negative i.e. the minimum value is 0.0" (sections 7.26, 7.40.1 and 5.134.3). Of `normal-maximum`
  it says further "it must be a positive value" (section 4.5.7), the stricter source, which reading `normal-maximum-positive` follows over
  the XSD's `minInclusive`. A bound judges the value, and a literal's value is its IEEE double, rounded to nearest
  (XML Schema 1.1 Part 2 §3.3.5.2, doubleLexicalMap), a magnitude below 2^-1075 rounding to a zero of its sign; -0
  equals 0. So `-0` and `-1e-400` meet `minInclusive 0.0`, `1e-400` and `-0` fail reading `normal-maximum-positive`'s `minExclusive 0`,
  `4.9e-324` meets both, and `-1`, `-INF` and `NaN` (which meets no bound) are refused under `attribute-lexical`.
  Whether a literal clears a bound turns on that rounding, which no regular language decides, so the domain's
  pattern states the lexical space alone, XML Schema 1.0's (reading `anyuri-lexical`'s edition, in which `+INF` is outside it)
  less `NaN`, since a datatype's lexical space is "the prescribed set of strings which the lexical mapping for that
  datatype maps to values of that datatype" (XML Schema 1.1 Part 2 §2.3) and NaN meets no bound, so it is no value
  of the bounded type; the database reads the value from the lexical form or the text, collapsed, by grizzle's
  `Compute.parseDouble`, where the form is in the lexical space, and the bound is a check on that value
  (`Double bound`) on the attribute or the element itself, read from the domain's `DoubleBound`; no row holds the
  value (Bjorn, 2026-11-09). PostgreSQL's `float8` orders `-0` equal to 0, so no bound tells them apart. G1-2 found
  the database accepting `min-time="-1"`, `step="-1"` and `normal-maximum="0"` while the law oracle refused them: the
  bound had been an unread `facets` column. (Decided 2026-11-07 by the coordinator, under Bjorn's standing
  ruling of 2026-11-05, from seat FIX-G12.)
- [`spliced-fragment`] **A fragment a test or a section document splices is judged in the test that places it, once per placement: its
  content references name the test's variables, and a rule fragment's variable references are the test's own.**
  Reading `fragment-placement` reads an included fragment as XInclude's result holds it, "in the context of the item in which it is
  being included" (information model section 2.12), and a section document's references resolve once for each test
  that places it (reading `section-document`). A fragment that a test's or a section document's include splices is read in that
  test's context the same way:
  - its feedback, template, printed-variable and context-variable references each name a variable the test declares,
    or one of its built-in variables, of a kind its element may name ("Feedback reference", "Feedback outcome type",
    "Template reference", "Printed variable reference" and "Context variable reference"), once per placement, as
    the section document's own content references do;
  - a rule fragment spliced into the test's outcome processing makes the test's variable references, each read as
    readings `dotted-reference` and `numbered-reference` read a test-level reference ("Prefixed reference"), an unprefixed one that resolves nowhere
    naming nothing ("Variable declared").

  A content reference names its variable whole, in a test as in an item, and never through a prefix: a printed
  variable's "outcome variable or template variable must have been defined" (section 7.30.6), a feedback element's
  outcome is "an outcome variable" (reading `feedback-and-printed-variable-names`), and prefixing is the Variable expression's, by which "During
  outcomes processing, values taken from an individual item session can be looked up" (section 2.11.1.2). An item's
  references resolve in its
  own declarations, and no test places an item. This lifts reading `fragment-placement`'s known under-refusal of the content
  references of a fragment a section document or a test places; that fragment's `xml:lang` forms, and a rule
  fragment's types and language, stay the under-refusals reading `fragment-placement` lists. This binds pantry and plate alike. This
  is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's standing
  ruling of 2026-11-05, from seat FIX-ASM.) In pantry the rule fragment's half holds (a fragment's variable
  references are read over the test's assembly, `TestReading`), and so does the content references' half: a test,
  like an item, resolves its own content references in its own declarations (`referringRoots`,
  `src/vocab/terms/interactions.ts`: a test feedback's `outcome-identifier`, section 5.157.2, and a printed variable
  in a test's rubric block, section 7.30.6), and every fragment and section document a test places resolves its
  feedback, template, printed-variable and context-variable references once per placement in the test's
  declarations (`FragmentScope`, `src/qti/interactions.ts`). (Restored 2026-11-20 by lane IMPL-TESTS: the owner
  ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid
  QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests; the content references' half closed the
  same day, on the lead's order to close the recorded under-refusal.)

- [`manifest-document`] **The manifest is the package's one document at `imsmanifest.xml`, and no resource's: a document-typed resource
  whose `href` names it names no document of its type, and the manifest is read once.** IMS Content Packaging 1.2
  sets the manifest apart from the files it describes: "The InterchangePackage shall include a Manifest object and
  may include content files and control files", and a package interchange file "shall contain a single 1EdTech
  manifest document object at the root of the PIF. That object shall be bound as an XML document named
  imsmanifest.xml" (Information Model, Version 1.2 Public Draft v2.0, section 6.3, the InterchangePackage class).
  "Resource and File are used to reference content files and control files" (section 6.4.1, the Manifest class),
  and the manifest is neither: a content file embodies "the content described by the logical package" (section
  3.1.3), and a control file "governs the binding of the information model" (section 3.1.4), of which the manifest
  is the bound instance. QTI's implementation guide says the same: "a single manifest called imsmanifest.xml MUST be
  present at the root of the content package", and "each resource is declared using a resource element which
  references a single separate XML instance file. All files in the Content Package other than the manifest must be
  referenced in a resource declaration" (implementation guide, sections 6.1 and 6.1.1). So the manifest is the one
  document of its path, of no resource type (`none`), and a path is one document, of one type (reading `resource-href`). A
  resource of a type `RootOfType` maps whose `href` names `imsmanifest.xml` names no document of its type, and
  "Document entry" (`entry-kind`) refuses it, as it refuses the href of a second type at a path a first type names.
  The manifest is never read again as that resource's document: the importer and the law oracle each read it once, as
  the manifest. A `cp:file` that names it is a locator "with no other implication as to the use of the resource so
  identified" (section 6.11.3, the Href class), and is admitted, as is the `href` of a resource of a type
  `RootOfType` does not map, which names no document (reading `resource-href`); no `cp:file` need list the manifest. A site whose
  href names the manifest names no document (readings `include-as-information-model` and `include-target`), whatever resource names it. This sets aside the
  reading of the manifest as the document of each document-typed resource that named it, under which the importer and
  the oracle read it twice: the copy wrote the manifest overlays again, a second `ManifestId` of the package
  ("Manifest overlay"), broke "DocumentId key", "E1 derived" and `RootOfType`, and a site could target it. The corpus
  moves no verdict: no resource or file of any manifest of its 29 zips names `imsmanifest.xml`, by a scan of their
  1,100 `resource` and `file` elements. This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat
  FIX-MANIFEST.)
- [`unidentified-parts`] **A section, item ref or stimulus ref that writes no `identifier` names nothing: it holds
  no place in its document's namespace, and AL3 alone refuses it.** The ASI XSD requires the identifier of each,
  with no default: `<xs:attribute name="identifier" use="required" type="IdentifierDType" />` in `TestPartDType`,
  `AssessmentSectionDType`, `AssessmentSectionRefDType`, `AssessmentItemRefDType` and `AssessmentStimulusRefDType`
  (`imsqti_asiv3p0p1_v1p0.xsd`), and `IdentifierDType` restricts `xs:NCName`, so no identifier is empty. An element
  that writes none has no identifier, not the empty one: it shares no identifier with another element ("Structure
  identifier", "Test name key", "Stimulus ref key", reading `test-identifier-namespace`), and no branch rule names it (reading `branch-rule-targets`). It has
  no `Named` or `StimulusRef` row, and the importer's laws that require one require it only of an element that
  writes its identifier; AL3 ("required-attribute") refuses the element under its own rule. A branch rule whose
  owner names nothing resolves from no source, and "Branch target" refuses it beside AL3, as the law oracle refuses
  a rule whose owner it holds no name for. This sets aside the reading of an unwritten identifier as the empty one:
  the importer's, under which "Test overlay"'s copy of the identifier broke beside AL3, and the law oracle's
  (`testDocumentOf`'s empty default, `src/test/oracle-laws/assembly.ts`), under which two such elements of one
  document broke "Structure identifier". This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-07
  by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FB-TESTS.)
- [`unidentified-roots`] **An assessment item or test that writes no `identifier` or no `title` has none for its LOM record to match: no
  entry or title string names it, the empty one included, and AL3 refuses the root while `lom-identifier` or
  `lom-title` refuses a record that lists an entry or a title.** The ASI XSD requires both, with no default:
  `<xs:attribute name="identifier" use="required" type="IdentifierDType" />` and `<xs:attribute name="title"
     use="required" type="xs:normalizedString" />` in `AssessmentItemDType` and `AssessmentTestDType`
  (`imsqti_asiv3p0p1_v1p0.xsd`). QTI 3.0 Metadata §2.7.1.1 asks that "One of the values given for the identifier must
  have an entry that matches the identifier of the associated item, test or object bank", and §2.7.1.2 that "The
  title must have a value that matches the value of the title attribute of the associated item, test or object bank".
  A root that writes no `identifier` or `title` has no value to match, not the empty one, so an empty `lom:entry` or
  `lom:string` matches nothing (reading `identity-from-lom`). Each attribute an item's root writes is its `Attribute` row, read as a
  selection of that relation's `value` with no row of its own (`ObjectIdentifier` and `objectTitles`,
  `src/qti/queries.ts`, C18), at most one per document, and a root that writes neither has neither; a record none of
  whose entries or strings names its document writes no witness row, so the law's existence refuses it under its own
  name. This sets aside the reading of an unwritten identifier or title as
  the empty one: the importer's, under which a root missing either had no `AssessmentObject`, so "E1 derived" broke
  beside AL3 and an empty entry matched an unwritten identifier; and the law oracle's (`lomTitleLawsOf`'s empty
  default, `src/test/oracle-laws/documents.ts`), under which an empty title string matched an unwritten title. This
  binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator,
  under Bjorn's standing ruling of 2026-11-05, from seat FB-META.)
- [`normal-minimum-default`] **An outcome declaration's `normal-minimum` is 0.0 where a document writes none, so `Mastery range` judges a
  mastery value against 0.0.** QTI 3.0.1's information model gives the characteristic a default: its value space
  reads "See Appendix A1.3. Default = "0.0".", and its description "It is set to 0 by default" (section 4.5.8, Table
  4.5.8). Its ASI XSD agrees: `<xs:attribute name="normal-minimum" use="optional" default="0.0" type="xs:double" />`
  (`imsqti_asiv3p0p1_v1p0.xsd` line 30137). It gives `normal-maximum` and `mastery-value` no default: the table
  states none, and the XSD declares both `use="optional"` with no `default` (lines 30136 and 30138). The information
  model and the XSD agree, so neither is the stricter. An outcome declaration that writes a `mastery-value` and no
  `normal-minimum` has 0.0 as the floor of its normal range, and the Schematron's RULE SPECIFIC CLASS OUTCOMEDEC 1,
  "The mastery-value attribute value must not be less than the normal-minimum value" (reading `schematron-intent`), judges it:
  `mastery-value="-1"` with no `normal-minimum` is refused under `mastery-range`. No source orders `normal-minimum`
  against `normal-maximum`, so the default reaches no other law. The importer writes a `NormalMinimum` row for every
  outcome declaration that has a row, the form it writes or else the inventory leaf's default
  (`normalMinimumDefaults`, `src/vocab/terms/declarations.ts`), with whether it is written, and `E1_derived` holds
  one not written to the default; `MasteryFloor` is written where the declaration has a normal minimum and a mastery
  value. The law oracle states the default in its own words (`normalMinimumByDefault`,
  `src/test/oracle-laws/documents.ts`). This sets aside, for the floor, the law catalog's reading of reading `schematron-intent`, "each
  pair judged where both are written", under which the importer and the law oracle admitted a mastery value below
  its default floor. The corpus moves no verdict: no document of its 29 zips writes a `mastery-value`. This binds
  pantry and plate alike: an outcome that writes no `normal-minimum` has 0.0 wherever its minimum is read. This is
  not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of
  2026-11-05, from seat FIX-NORMALMIN.)
- [`duration-without-time-dependence`] **An item's built-in `duration` may be read whether or not the item is time dependent.** The one sentence that bars
  it, "The value of duration for items that are not time dependent must not be used in any item or test-level
  expression, though systems should still report it in itemResults when it is known" (section 2.2.2.2,
  `info301.txt` line 4704), stands in section 2, Key Data Model Features, which the information model marks "This
  Section is NOT NORMATIVE" (`info301.txt` line 4599). So it states no requirement, as reading `section-without-parts` reads section 2.8's
  sentence on a section's parts. The normative sources require and type the attribute and say nothing of the
  expressions that read `duration`: the information model's `time-dependent` "Denotes if the Item must be answered
  within some defined time limit", a Boolean of multiplicity [1] (section 4.1.8, `info301.txt` line 6605), and the
  XSD declares `<xs:attribute name="time-dependent" use="required" type="xs:boolean" />` (`AssessmentItemDType`,
  `imsqti_asiv3p0p1_v1p0.xsd` line 24717). So no law reads an item's `time-dependent`: its `duration`, read in the
  item, is a single float (reading `duration-variable-type`) whatever the attribute says, and `time-dependent` stays an attribute the
  grammar admits by the XSD and AL3 requires. This sets aside the "Item duration" law (the UP audit's A62), under
  which a read of the `duration` of an item that is not time dependent was refused: the importer's, which contained
  each such read, in the item and through an item ref, in the time-dependent items' `ItemTiming` rows, and the law
  oracle's, which judged a read in the item. This binds pantry and plate alike. This is not a case of documents in
  conflict: the normative sources agree. The earlier rule was upstream's, so the change is recorded in PR #46's
  decisions. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FIX-A1.)
- [`item-lang-outside-domain`] **An item's `xml:lang` outside its value domain is refused by AL1; an empty one states no language, so
  `lom-title` judges the record's title without one, and any other is the language `lom-title` reads, so it may name
  a breach beside AL1.** QTI 3.0 Metadata says "The title must have a value that matches the value of the
  title attribute of the associated item, test or object bank. The language used to interpret the title is taken
  from the language attribute of the associated item, test or object bank" (section 2.7.1.2). Reading `identity-from-lom` reads a
  root that states no `xml:lang` as admitting a string in any language. An item's `xml:lang` is a BCP 47 tag and
  never empty (reading `language-tags`), and a form outside that domain names no language. Of the empty value, XML 1.0 says
  "it is considered that there is no language information available, just as if xml:lang had not been
  specified" (section 2.12). A form RFC 5646's ABNF does not produce is no language tag (sections 2.1 and 2.2.9),
  so it identifies no language either. Such a form states no language, and `lom-title` reads the item as it reads
  one that writes none: a string with the title's value names the document, whatever its `language`. That holds
  for the empty form, one of whitespace alone and an ill-formed tag such as `en_GB`. AL1 (`attribute-lexical`)
  refuses the attribute under its own rule, and `lom-title` refuses a record none of whose strings holds the
  title, as reading `unidentified-roots` has AL3 and `lom-title` each refuse under its own. This reading is exact on the unknown
  language: no record is refused that some tag the item could have written would admit, and a record with no
  string holding the title is refused under every such tag. It sets aside two readings. The law oracle's
  (`typedOr`'s none, `lomTitleLawsOf`, `src/test/oracle-laws/documents.ts`) did not judge `lom-title` where the
  `xml:lang` lay outside its domain, so a record titled otherwise passed beside AL1. The importer's compared an
  ill-formed tag as written (`LomObjectTitle`'s check, `src/qti/metadata.ts`), so a string in `en` failed against
  `xml:lang="en_GB"`, a breach no tag the item could have written gives. The schema now reads the compared form
  as a language only where it states one: `LangValue`'s value is not empty (`src/qti/names.ts`), which on every
  form AL1 admits is the tag test, since AL1 refuses every other form where it is written, so no pattern restates
  it. The law oracle reads the attribute through its own AL1 reading (`typedValueOf`). (Amended 2026-11-19 by
  RF-PANTRY, the readings clerk, with C18 group (iv) v3, which deleted `languageTagPattern`: a non-empty form AL1
  refuses, such as `en_GB`, is now compared as written, so `lom-title` may name a breach beside AL1, where this
  reading first read it as stating no language; the verdict, a refusal under AL1, is unchanged. The headline restated
  2026-12-08 to that mechanism.) It reads `lom-title` alone: `document-lang`'s reading of
  the same attribute is reading `languages-by-records`'s. This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat
  FIX-LOMLANG.)
- [`ncname-names`] **A value names something only where it is an NCName: a variable reference's, an interaction's binding, a
  declaration's `identifier`, a record field's `field-identifier`, a test part's, section's, section ref's or item
  ref's `identifier` and a `cp:dependency`'s `identifierref`. Any other value names nothing: no row holds it as a
  name, and its value domain alone refuses it.** The ASI XSD types each such attribute `IdentifierDType`,
  which restricts `xs:NCName` (`imsqti_asiv3p0p1_v1p0.xsd` line 24104), or, in a literal-or-reference union, holds
  the variable by its `VariableStringDType` member, an `xs:NCName` too (a printed variable's `base` and `index`, a
  random integer's `min` and `max`, a rounding's `figures`), or by `EncVariableStringDType`, an NCName between
  braces. IMS Content Packaging 1.2's binding types a `cp:dependency`'s `identifierref` `xs:IDREF`, which restricts
  `xs:NCName` (`imsqtiv3p0p1_imscpv1p2_v1p0.xsd` line 222). A form outside a type's lexical space denotes no value of
  it (XML Schema Part 2, §2.3), so `""`, a form of whitespace alone, `1a`, `a b`, or a name only XML 1.0's fifth
  edition admits, such as one that starts with ARABIC-INDIC DIGIT ZERO, which the `Letter` tables `\i` and `\c` read
  (XML Schema Part 2, Appendix F) hold as a digit, names no variable, declaration, field, test structure or resource.
  It shares no name with another, no reference resolves to it, and the law a reference, a binding or a name is held
  to does not judge it; the attribute's value domain refuses it under its own rule. The grammar states the NCName
  once (`ncNamePattern`, `src/grammar/domains.ts`), and the schema's sources and the importer's readers each read it.
  This sets aside the importer's reading of any string as a name: a content reference or a binding by its collapsed
  value, so `template-identifier=""` was a template reference no declaration held, a declaration's or a field's
  identifier by any form not whitespace alone, and a processing reference by the fifth edition's names. Its rows
  broke the reference's law, "Binding declared", "Variable declared" or "E1 derived" beside the value domain the law
  oracle alone raised (`referenced`, `typedValueOf`, `src/test/oracle.ts`). A declaration whose identifier names
  nothing has no `Declaration` row, so "Declaration overlay"'s copies of its cardinality and base type, which ask a
  row of every declaration, still break beside its value domain, as they did for an empty identifier before; that
  wants the declaration's name as a row of its own, as a record field's is its `RecordField` row's. This binds pantry
  and plate alike. This is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's
  standing ruling of 2026-11-05, from seat FIX-NCNAME.) (Amended 2026-11-09, decision 457 (2).)
- [`record-without-base-type`] **A record has no base type, so no value stands for one: a law about a record's whole value judges its cardinality,
  and a law over a base type reads the declaration's own, where it writes one.** The information model says
  "Variables with record cardinality have no base-type" (tables 4.5.3, 5.34.3, 5.115.3 and 5.151.3,
  https://www.imsglobal.org/spec/qti/v3p0/info#RootCharacteristic_OutcomeDeclaration.Attr_base-type), and of a value
  "The base-type is defined by the 'base-type' attribute of the declaration except in the case of variables with
  record cardinality" (section 7.46). So a record's value is a field, read in its own base type, never in its
  declaration's, even where a record writes one, which Declaration base type refuses. A mapping is of no record
  (reading `mapping-base-type`: its map response "cannot be applied to variables of record cardinality", section 2.11.1.5); an area
  mapping maps "a source set of point values" (section 5.5); a feedback element's outcome is "of either single or
  multiple cardinality" (section 5.49.1); a string identifier's variable is "of base-type string" (section 5.48.2);
  and SCORE, MAXSCORE and PASSED are typed (section 2.2.2.3): each refuses a record by its cardinality, as the
  specification states it, and judges any other variable's base type where it has one. A variable that is no
  record and writes no base type is refused by Declaration base type alone, never by a law over a type it does not
  have (the orchestrator's ruling of 2026-11-06: one cause is refused under one rule), and an expression reads its
  type as `unknown`. A declaration's base type is a row of its own (`DeclarationBaseType`), every row that names a
  declaration copies only its count of them, and each row that reads one copies it from that row, so only where it
  is. This sets aside the importer's reading of a record's base type as `none`, a code no lexical form spells,
  which every row that named a declaration copied (lane NIL's audit, B12), under which a record's mapping was
  refused as a base type `MappableBaseType` does not hold and a record's values were read in `none`, every text;
  and the law oracle's reading of an unwritten base type as empty or `none`, under which it refused a single
  variable that writes none under each law over a type, read a single variable's values in their own base type,
  and a record's in its declaration's. This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat
  FIX-B12.)
- [`float-map-keys`] **A float mapping's map keys are compared by the doubles reading `bounded-double` maps them to, and every key in the float
  domain has one: `1e400`, `2e400` and `INF` name one value, as do `0`, `-0` and `1e-400`, and two `NaN`s, so each
  group is a repeat, which reading `map-key-repeats` admits.** Reading `map-key-repeats`
  makes a mapping's keys distinct as values of its base type, a float's as the double it names, and reading `bounded-double`
  settles that double: XML Schema 1.1's doubleLexicalMap (Part 2 §3.3.5.2), the decimal of any digits and any
  exponent rounded once to the nearest double, ties to even, an infinity of its sign at or past the overflow
  threshold and a zero of its sign at or below half the least subnormal. A key is in the float domain when it is in
  `xs:double`'s lexical space as XML Schema 1.0 writes it (reading `anyuri-lexical`'s edition, so `+INF` is no key of a float
  mapping and is refused under `attribute-lexical`), and every such key has its value, at the database ("Typed
  attribute value") and in the law oracle. Two keys repeat where their values are "pairwise equal or identical", as XML Schema 1.1 compares the
  values of an identity constraint's keys (Part 1 §3.11.4, Identity-constraint Satisfied): "0 = −0 (although they
  are not identical) and NaN ≠ NaN (although NaN is of course identical to itself)", so "0 and −0 are thus
  equivalent for purposes of enumerations, identity constraints, and minimum and maximum values" (Part 2
  §3.3.5.1). So `0` and `-0` repeat, as reading `bounded-double` reads them, and two `NaN` keys repeat, as their one spelling
  already does by its text. A repeat is admitted, and a response that several entries match takes the first listed
  (reading `map-key-repeats`, which sets aside this reading's first refusal of a repeated key). This sets aside reading `double-overflow` where it read `1e400` as the largest
  finite double, and the limit it recorded for pantry, under which a key outside grizzle's former bounded form of
  `double precision` (15 significant digits on each side of the point, an exponent of at most 293, zero runs of at
  most 255) had no typed value and was distinct by its text alone, so a mapping keyed `1e400` and `2e400` was
  accepted. The corpus holds no float mapping, so no verdict moves. This binds pantry and plate alike; plate's own
  reading of a double is the renderer team's follow-up. This is not a case of documents in conflict. (Decided
  2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FIX-FLOATKEY.)
- [`item-ref-without-href`] **An item ref that writes no `href` names nothing, so AL3 alone refuses it; and the laws over what an item ref
  names judge every item ref, whether or not it or its sections write an `identifier`.** The ASI XSD
  requires the href, with no default: `<xs:attribute name="href" use="required" type="xs:anyURI" />` in
  `AssessmentItemRefDType` (`imsqti_asiv3p0p1_v1p0.xsd`), and the information model gives it multiplicity `[1]`:
  "The URI used to refer to the item's file (e.g., elsewhere in the same content package)" (§5.6.5,
  `info301.txt:12566`). An item ref that writes none refers to no file, so it has no `ReferencePath`, `ItemRefTarget`
  or `ItemRefDocument`: the importer's laws require a target only of an item ref that writes an href ("Item ref
  target", `src/qti/tests.ts`), and copy a target's type into an assembly's lookup only where the lookup names a
  resource (`src/qti/expressions.ts`), so AL3 ("required-attribute") refuses the item ref under its own rule. An item
  ref whose href names no item or LTI link of the package, an empty URI included, breaks "Item ref target", as
  before; one whose href resolves outside the package is stored as written, as a stimulus ref's external href is
  (reading `absolute-hrefs`), since §5.6.5 gives the package only as an example ("e.g., elsewhere in the same content package"),
  no law reads its item, and its test is no deliverable one (SV-LAW-02, 2026-11-20, lane IMPL-TESTS). Reading `unidentified-parts`
  takes an item ref that writes no identifier out of its document's namespace, not
  out of its other laws: its href still names its item, and its variable mappings and template defaults still read
  that item ("Item ref target", "Variable mapping source", "Variable mapping target", "Template default target"), as
  the importer's rows, keyed by the item ref's node, judge them. This sets aside the importer's demand of a target
  and a resolved href of every item ref, under which an item ref with no href broke "Item ref target" and "Test
  overlay" beside AL3, and the law oracle's reading of an item ref's laws through its name (`itemRefLawsOf` and
  `documentLawsOf`, `src/test/oracle-laws/tests.ts`), under which an item ref that writes no identifier escaped them.
  The corpus moves no verdict: each of the 209 item refs of its 29 zips writes an href and an identifier, by a scan
  of their XML entries. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided
  2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FIX-ITEMREF.)

- [`id-is-ncname`] **An ID-typed attribute or text whose value is no NCName is refused by its value domain (AL1); every ID-typed form,
  whatever it is, has its `DocumentId` row, and an IDREF or a cell's `headers` token names the ID whose value it
  equals.**
  `xs:ID` restricts `xs:NCName`, whose lexical space it keeps (XML Schema Part 2, §3.3.8), as does the
  `IdentifierDType` a context declaration's `identifier` holds (reading `identifier-names-one-variable`), and a form outside a type's lexical
  space denotes no value of it (§2.3). So `""`, a form of whitespace alone, `1a`, `a b` or `٠a`, written as an
  `id`, a response or context declaration's `identifier`, a manifest's or a resource's `identifier`, or an
  ID-typed element's text, is no ID value, as reading `ncname-names` reads the names. An IDREF written to the same form names
  no ID, and cvc-id clause 1 ("There must be no ID/IDREF binding in the item's [ID/IDREF table] whose [binding] is
  the empty set", XML Schema 1.0 Part 1, Validation Root) refuses it under "Idref target"; a cell's `headers` token
  written to it names no `th`, since each token "must have the value of an ID of a 'th' tag taking part in the
  same table" (info §5.140.1, reading `cell-headers`), and "Table headers" refuses it. Every ID-typed attribute or text
  has its `DocumentId` row, whatever its form, and the row holds no copy of the value: the database's `IdValue`
  reads it where it stands (`src/qti/names.ts`), as it reads each `th`'s `id`. An IDREF or `headers` token names
  the ID whose value it equals, whatever that ID's form. Both sides are typed by `xs:NCName`'s lexical space
  (`xs:ID`, `xs:IDREF`, `xs:IDREFS`), so a form outside it, on either side, is refused by its value domain (AL1)
  where it is written, and no row or pattern restates the NCName test. "Idref target" and "Table headers" refuse a
  token that names no ID at all. The verdict is the specification's either way: XML Schema judges the ID/IDREF
  table (cvc-id) over ID values, and a form outside `xs:NCName`'s lexical space denotes none (§2.3), so it is
  refused for its datatype alone. (Amended 2026-11-19 by RF-PANTRY, the readings clerk, with C18 group (iv) v2,
  which removed the copy where the form names something, `namingPattern` and the importer's `isNcName`: an IDREF
  written to a form outside `xs:NCName` now names an ID of that form, where this reading first bound none; the
  verdict, a refusal under AL1 where either is written, is unchanged. The headline restated 2026-12-08 to that
  mechanism.) This sets aside the importer's reading of every ID-typed form as an ID, under
  which an empty identifier, or one with whitespace inside, had a `DocumentId` row that "E1 derived" refused beside
  its value domain, and `1a` was an ID an IDREF of `1a` resolved to; and the law oracle's reading of a `th`'s
  `id` as a header whatever its form, under which `headers="1a"` named `<th id="1a">`. This binds pantry and plate
  alike. This is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under
  Bjorn's standing ruling of 2026-11-05, from seat FIX-IDNCNAME.)
- [`unnamed-declaration`] **A declaration whose identifier names nothing is still a declaration: its type, its values, its mapping and its
  tables are judged by their own laws, and only its name is missing.** The ASI XSD requires a declaration's
  `identifier`, typed `IdentifierDType`, an `xs:NCName` (`imsqti_asiv3p0p1_v1p0.xsd`, each of
  `qti-response-declaration`, `qti-outcome-declaration`, `qti-template-declaration` and `qti-context-declaration`),
  so one that writes none breaks AL3, and one whose value is no NCName once collapsed names nothing and breaks its
  value domain (reading `ncname-names`). The information model states the rest of a declaration apart from its identifier: its
  cardinality and base type (§4.5.2 and §4.5.3, and §5.34, §5.115 and §5.151 alike), its default value and correct
  response (§5.41, §5.35), its mapping and area mapping (§5.88, §5.5) and its lookup tables (§4.5.13). The laws over
  them read the declaration's type and its children, never its name: Declaration base type, Value cardinality,
  Typed value, Mastery range, MappableBaseType, AreaMapping base type, Typed attribute value, Lookup table
  cardinality and Key text bound. So each judges a declaration whose identifier is unwritten or names nothing as it
  judges any other, which is also the stricter reading. Only the laws over a name do not read it: Declaration key
  (reading `identifier-names-one-variable`), Declaration not reserved (reading `completion-status-name`), Reserved type, and every reference's and binding's
  resolution, since such a declaration holds no place in its document's namespace, and two of them share no name.
  The importer writes the declaration's row and every row below it, and its name as a row of its own,
  `DeclarationIdentifier` (`src/qti/declarations.ts`), only where the identifier names something, as a record
  field's name is its `RecordField` row's: a missing value is a row of its own relation, never a sentinel. Every law
  that reads the name beside the declaration reads it through a name view of the level `QtiViews`
  (`src/qti/names.ts`, decision S3), which has a row only where the name has one. This sets aside reading
  `ncname-names`'s leaving such a declaration no `Declaration` row, under which the importer's rows broke "Declaration
  overlay"'s copy of its cardinality and "Mapping overlay"'s copy of each map key beside the value domain, and judged
  none of its values, map keys or tables, so a map key past the key-text bound went unrefused where the law oracle
  named "Key text bound"; and it sets aside the law oracle's reading, which judged such a declaration's mapping and
  tables but not its type and values, and read two declarations that name nothing as one name under Declaration key.
  A declaration whose cardinality is unwritten or spells nothing, or whose base type spells nothing, still has no row
  (lane NIL's audit, B11), and the copies its children ask still break beside its own law; that is a case of its own,
  which `known.ts` records. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided
  2026-11-07 by the coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FIX-DECLNAME.)
- [`unspelled-declaration`] **A declaration whose cardinality or base type spells nothing is still a declaration: each law over it judges what
  it does spell, and the attribute that spells nothing is refused by AL3 or its value domain alone.** The ASI XSD
  requires a declaration's `cardinality` and types it, and its `base-type`, by enumerations that restrict
  `xs:string` (`imsqti_asiv3p0p1_v1p0.xsd`, each declaration kind's `cardinality` and `base-type`), whose whiteSpace
  is `preserve`, so a `cardinality` left unwritten breaks AL3, and one written empty, padded or as no code (`many`),
  like such a `base-type`, lies outside its value domain and denotes no cardinality or base type (XML Schema Part 2,
  §2.3). The information model states the rest of a declaration apart from both (§4.5, §5.34, §5.115, §5.151), and
  each law over it reads one attribute or neither: Declaration key, Declaration not reserved, Mastery range, Record
  field key read neither; Typed attribute value, a reserved name's base type and MappableBaseType's and
  AreaMapping base type's halves over a base type read the base type alone; Lookup table cardinality, a record's
  mapping or area mapping, a typed name's cardinality and Value cardinality read the cardinality alone, but for Value
  cardinality's rule that a value writes a `field-identifier` and a `base-type` both or neither, which reads
  neither; and Declaration base type and Typed value read both. So each judges a declaration where the attributes it
  reads spell something, and nowhere else, which is also the stricter reading: a declaration of `base-type="bogus"`
  whose single correct response holds two values breaks Value cardinality beside its value domain. A base type that spells nothing types nothing,
  as an unwritten one does, so a value is read in no base type and a reference to the declaration resolves and is
  judged by its cardinality alone; Declaration base type reads the attribute as written, so a variable of another
  cardinality than record that writes a `base-type` spelling nothing is its value domain's alone. A cardinality that
  spells nothing types the declaration's name nothing, so no reference resolves to it, as reading `unnamed-declaration` reads a
  declaration with no name. The importer writes every declaration's row and every row below it, and its cardinality
  as a row of its own, `DeclarationCardinality`, beside `DeclarationBaseType` and `DeclarationIdentifier`
  (`src/qti/declarations.ts`), only where it spells a code: a missing value is a row of its own relation, never a
  sentinel. Each law over a cardinality reads that row, through a query that joins it (decision S3): a table's and a
  value set's and a value's by the declaration's node's children (`MappingCardinality`, `AreaMappingCardinality`,
  `LookupTableCardinality`, `SetCardinality`, `src/qti/overlay-queries/declaration.ts`), a name's by the name view
  `DeclarationName` (`src/qti/names.ts`), or from it (Declaration base type). This sets aside lane NIL's B11 reading,
  under which such a declaration had no `Declaration` row and nothing below it, so the importer's rows broke
  "Declaration overlay"'s copy of its cardinality and "Mapping overlay"'s copy of each map key beside the value
  domain, and judged none of its values, map keys or tables; and it sets aside the law oracle's reading, which judged
  no law of such a declaration's own, and none of its mapping's but its map keys. This binds pantry and plate alike.
  This is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's standing ruling
  of 2026-11-05, from seat FIX-DECLCARD.)
- [`binding-by-name`] **A binding or a reference resolves by name to every declaration whose identifier names something, whatever its
  cardinality spells, and each law over it judges what the declaration does spell.** The information model reads a
  binding and a reference by the variable's name and kind: "Response variables are declared by response
  declarations and bound to interactions in the itemBody" (section 2.2.2.2, reading `response-identifier-declared`), and a feedback element or
  a printed variable names "an outcome variable" or "a template variable" (reading `feedback-and-printed-variable-names`). A response declaration whose
  `cardinality` is unwritten or spells nothing still declares its name (reading `unspelled-declaration`: it is still a declaration, and
  AL3 or its value domain refuses the attribute alone). So each law over a binding or a reference reads the
  declaration's name and kind, its cardinality, or its base type, and judges it where what it reads spells
  something, as reading `unspelled-declaration` has each law over the declaration itself do: Binding declared, Binding unique and every
  reference's existence and kind laws read the name and the kind, so a binding to such a response declaration is
  declared, and a feedback element naming such a response declaration still breaks Feedback reference; BindingFit,
  RecordBindingFit, Binding cardinality, Max strings required and the laws over a referenced variable's type read
  its cardinality, and judge nothing where it has none. This is also the stricter reading, since every law that does
  not read the cardinality judges the binding or the reference as any other. It narrows reading `unspelled-declaration`'s "no reference
  resolves to it" to the type: such a name types nothing, so no law over a type reads one from it. The importer
  writes no resolution: every law over a binding or a reference resolves its name through a name view of the level
  `QtiViews` (`src/qti/names.ts`, decision S3), by `(package, path, identifier)`, the key Declaration key holds, and
  a law over the referenced declaration's cardinality reads `DeclarationName`, which has a row only where the
  declaration has a `DeclarationCardinality`: a missing value is a row of its own relation, never a sentinel. This
  sets aside lane NIL's B11 reading, under which a binding or a reference to a name only such a declaration holds
  resolved to nothing, so the importer's rows broke Binding declared, or held no reference row and broke "E1
  derived"'s copy of the attribute, beside the AL3 or value domain the law oracle alone raised. This binds pantry and
  plate alike. This is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under Bjorn's
  standing ruling of 2026-11-05, from seat FIX-BINDCARD.)
- [`map-key-base-type`] **A mapping's keys are read in its declaration's base type only where it spells one.** A mapping's keys are read
  as values of its base type where the declaration's `base-type` spells a code, and as written where it spells
  nothing (reading `unspelled-declaration`: a law reads neither the cardinality nor the base type of a declaration that spells none).
  Either way a key may repeat (reading `map-key-repeats`), so no comparison of keys is made: a mapping under `base-type=" string "`
  that writes the key `a` twice breaks its value domain alone, as one under `base-type=" integer "` keyed `1` and
  `01` does. (Decided 2026-11-07 by the coordinator, from seat FIX-MAPKEYDUP; restated 2026-11-14 by the operator's
  ruling on F5, which admits a repeat and with it drops the two keys this reading held, `key(MapKey(mapping, key))`
  and `key(mapping, value)` over the typed keys, and the queries `MapKeyInteger`, `MapKeyFloat`, `MapKeyPoint`,
  `MapKeyPair`, `MapKeyDirectedPair` and the split `MapKeyItems` that served them.)
- [`format-conversion-count`] **A printed variable's `format` may hold any number of conversion specifiers, two or more included, and pantry
  stores it as written; each specifier is still one reading `printed-variable-format` admits.** The upstream reviewer of PR #46 ruled
  "`qti-printed-variable@format` with two or more conversions, such as `%d %d`: our side has ruled it should be
  accepted and stored as written. QTI defines `format` by reference to printf for one value, but it doesn't ban a
  second conversion, and C's undefined behaviour isn't a QTI prohibition. Pantry never renders, so it can store the
  value. How a renderer prints the extra conversion is the renderer's call" (comment 6701102861, 2026-11-07,
  https://github.com/aidenzepp/qti-pie/pull/46#issuecomment-6701102861), and Bjorn's standing steer takes that
  reviewer's advice. The information model defines `format` as "The format conversion specifier to use when
  converting numerical values to strings" (section 7.30.7) and the syntax of a specifier (section 2.3.4), and states
  no count; ISO/IEC 9899:2011's "If there are insufficient arguments for the format, the behavior is undefined"
  (section 7.21.6.1) says what a C program that prints such a format does, not what a QTI document may write. So a
  format is a printf format string over the listed codes: characters other than `%`, the escape `%%`, and conversion
  specifiers, any number of them, none included (`printfFormat`, `src/grammar/attributes.ts`). `%i of %i`, `%%%e%%%G`
  and `%i, %.2f and %#x` are admitted and kept as the attribute's lexical form; `%i of %d` and `%d %d` are admitted
  since reading `format-d-conversion`, and `%i of %` is still
  refused under `attribute-lexical`, since a `%` at the end ends in no code at all. (Before reading `format-d-conversion` the first
  two were refused too, since reading `printed-variable-format` read `d` as no listed code.) The law oracle reads
  the composed grammar's domain, so both sides judge by the one pattern. This sets aside reading `printed-variable-format`'s rule of at
  most one specifier, and Bjorn's decision of 2026-11-06 on item L4 that it recorded. The corpus writes only
  `%.1f`, so no verdict moves. This binds pantry and plate alike in what a document may write; how a renderer prints
  a second conversion is plate's own reading. This is not a case of documents in conflict. (Decided 2026-11-07 by the
  coordinator, under Bjorn's standing ruling of 2026-11-05, from seat FIX-PRINTFMT.)
- [`path-document-type`] **A path two document types name is the document its root bears out: of the types its resources name, the first in
  the manifest's order whose `RootOfType` pair holds its root's kind, and the first of all where none does.** Reading
  `resource-href` has a resource of a type `RootOfType` maps name the document at its `href`, "read as a document of that type",
  and a path is one document, of one type (readings `resource-href` and `manifest-document`), so two resources that name one path under two
  document types are refused under "Document entry" (`entry-kind`): the `href` of the type the document is not read
  as names no document of its type. IMS Content Packaging 1.2 gives the resources no order: "The order of the child
  Resource and IPointer objects is not significant" (Information Model, Version 1.2 Public Draft v2.0, section 6.6.1,
  the Resources class; line 744 of `imscp_infov1p2pd2.txt`). So the type the document is read as cannot turn on which
  resource is listed first, as it did when the importer and the law oracle read it as the first type listed:
  `simple`'s item path listed as a stimulus and then as an item was read as a stimulus, a type its item root does not
  bear out, and broke `RootOfType` beside "Document entry", while listed the other way round it broke "Document
  entry" alone. The document is read as a type whose `RootOfType` pair holds its root's kind, the first in the
  manifest's order where two do (an included fragment's type holds every kind an include stands for, reading `include-as-information-model`),
  and as the first type of all where none does, since no reading then bears its root out (`documentTypeOf`,
  `src/import/program.ts`; `typingResource`, `src/test/oracle.ts`). A path two types name then breaks `RootOfType`
  only where its root bears out neither, in either order, and "Document entry" alone otherwise. The records of each
  item or test resource that names the path still describe the document, whatever type it is read as (reading `identity-from-lom`;
  `resourceNamer`, `src/import/overlays/metadata.ts`), and the law oracle's `lom-identifier` and `document-lang` read
  each such resource's records, not the first listing's alone. The database judges `RootOfType` over `Document` as a
  CHECK on the row the import writes, at its insert, and this "Document entry" as the deferred containment of the
  other `href` in `Document`, so under the first-type reading it refused the stimulus-first package under
  `root-type-reverse` where the catalog's precedence, entry-kind ahead of root-type-reverse (ee28115f), names
  entry-kind; read this way, it names entry-kind, as the law oracle does. Where the root bears out neither type both
  laws break, and the database names the CHECK it judges first, a stated limit of naming a refusal by the laws
  PostgreSQL reports (`src/import/package.ts`). This sets aside the first-type reading the importer and the law
  oracle held (NS4, `src/test/gen/genetic/known.ts`). This reading moves no corpus verdict: no manifest of the
  corpus's 29 packages names one `href` under two types, by a scan of their resources. This binds
  pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-07 by the coordinator, under
  Bjorn's standing ruling of 2026-11-05, from seat DBLANE-1.)
- [`score-rules`] **SCORE's and MAXSCORE's float rule binds items only; PASSED's boolean rule binds items and tests.** The
  information
  model's section 4.5, OutcomeDeclaration (https://www.imsglobal.org/spec/qti/v3p0/info#Root_OutcomeDeclaration),
  says
  of SCORE "Items that declare a numeric outcome variable representing the candidate's overall performance on the
  item
  should use the outcome name 'SCORE' for the variable. SCORE needs to be a float." (`info301.txt:8922`), and of
  MAXSCORE "Items that declare a maximum score (in multiple response choice interactions, for example) should do so
  by declaring the 'MAXSCORE' variable. MAXSCORE needs to be a float." (`info301.txt:8922`). Both sentences are about
  items. It says of PASSED "Items or tests that want to make the fact that the candidate scored above a predefined
  threshold available as a variable should use the 'PASSED' variable. PASSED needs to be a boolean."
  (`info301.txt:8922`), which covers a test as well. Section 2.2.2.3, which is not normative, says the same with
  "MUST". So an outcome declaration named SCORE or MAXSCORE of an item is refused unless its base type is float, a
  test's of any base type is accepted, and one named PASSED is refused unless it is a boolean, in an item and in a
  test alike (`RootedTypedDeclaration`, `src/qti/overlay-queries/declaration.ts`). This refuses nothing the
  specification states; reading `nothing-valid-refused` protects valid content. No corpus test declares a SCORE or MAXSCORE of another base
  type. This binds
  pantry and plate alike. (Decided 2026-11-07 by the operator, mail `e64ace73` from the renderer; the law `Reserved
     type`. Re-cited 2026-11-07 by the Mind on audit b61b8f14's D2: §4.5 for the non-normative §2.2.2.3. Its test half,
  a test's SCORE or MAXSCORE of any base type, went with the test, 2026-11-18, and came back with it, 2026-11-20,
  lane IMPL-TESTS.)
- [`mathml-direction`] **A MathML formula's direction starts at its `m:math`: `ltr`, unless the `math` element writes `rtl`, whatever the
  HTML around it says.** MathML 3 section 2.2.1, Attributes
  (https://www.w3.org/TR/MathML3/chapter2.html#interf.toplevel.atts), says "Note that the dir attribute defaults to
  "ltr" on the math element (but inherits on all other elements which accept the dir attribute); this provides for
  backward compatibility with MathML 2.0 which had no notion of directionality.", and section 3.1.5.1 says "The
  overall directionality for a formula, basically the direction of the Layout Schemata, is specified by the dir
  attribute on the containing math element (see Section 2.2 The Top-Level <math> Element). The default is ltr." So
  the direction an element of a formula inherits is the `dir` of its nearest ancestor that writes `ltr` or `rtl`, up
  to and including its `m:math`, and `ltr` where none does; an HTML ancestor's `dir`, `rtl` or `auto`, is not read.
  The alignment laws read that direction (section 3.5.5.2: an `mrow` or `mstyle` lets a group through only where it
  changes no direction), so `<div dir="rtl"><m:math>…<m:mrow dir="ltr"><m:maligngroup/>…` keeps its group in its cell
  and is accepted. By the same rule `<div dir="rtl"><m:math>…<m:mrow dir="rtl"><m:maligngroup/>…` is refused: the
  formula starts at `ltr`, so the `mrow`'s `rtl` changes direction and the group cannot pass it; a formula meant to
  run right to left writes `dir="rtl"` on its `m:math`. A `dir` that spells neither `ltr` nor `rtl` changes no
  direction (MathML 3 lists only those two; the value domain refuses another on a MathML element). This binds pantry
  and plate alike. This is not a case of documents in conflict. (Proposed by the Mind (audit e8db90e1's F6), for
  the operator's acceptance; 2026-11-07, decision 416.)
- [`string-map-key-case`] **Two string map keys that differ only by case are two keys, and a response that matches several entries takes the
  first one listed.** A string mapping whose entries leave `case-sensitive` at its default writes `York` (mapped to 2)
  and `york` (mapped to 1); the document is accepted, and the response `york` matches both. The standard bans
  nothing here: no XSD carries a uniqueness constraint (no `xs:unique` or `xs:key` in `imsqti_asiv3p0p1_v1p0.xsd` or
  `imsqti_itemv3p0p1_v1p0.xsd`), and `case-sensitive` is "Used to control whether or not a qti-map-entry string is
  matched case sensitively" (section 7.21.3), which governs how a response is matched, not what a key is. Section
  5.88 says each entry "maps a single value from the source set onto a single float", which describes each entry,
  not a rule that no two may overlap. The standard already lets entries overlap: the official example BG010 writes
  `York` with `case-sensitive="true"` beside `york` with the default, and the response `York` matches both. Where
  QTI states a tie-break it is order: AreaMapping's areas are checked with "those listed first taking priority"
  (section 5.115). Mapping states none, so the same rule applies to it: the first listed entry that matches gives
  the value. The same holds of a key written twice, whatever each entry's `case-sensitive` says, and of two forms of
  one typed value: the first entry that matches gives the value, and a later one is lawful and unreached (reading
  `map-key-repeats`). A reader that picks among several matching entries, plate's score included, takes the lowest start (the
  first listed) and invents no other policy. This binds pantry and plate alike. This is not a case of documents in
  conflict. (Decided 2026-11-07 by the Mind, decision 425, delegated by the operator in mail 69fd02ec; register row
  B11. Decision 433's amendment, which refused a key written twice, is set aside by the operator's ruling of
  2026-11-14 on F5.)
- [`test-prefixed-response-reads`] **A test's prefixed `qti-map-response` names a response variable whose declaration holds a `qti-mapping`, and a
  test's prefixed `qti-correct` names a response variable.** A test's outcome processing may name an item's variable
  through its item ref (reading `dotted-reference`), `I.RESPONSE`. The information model's section 7.22, MapResponse
  (https://www.imsglobal.org/spec/qti/v3p0/info#Derived_MapResponse), says "This expression looks up the value of a
  response variable and then transforms it using the associated mapping, which must have been declared."
  (`info.txt:69185`), and section 7.10, Correct (https://www.imsglobal.org/spec/qti/v3p0/info#Derived_Correct), says
  "This expression looks up the declaration of a response variable and returns the associated correctResponse or NULL
  if no correct value was declared. When used in outcomes processing item identifier prefixing (see variable) may be
  used to obtain the correct response from an individual item." (`info.txt:67866`). Neither sentence is limited to an
  item's own processing. So a test's `<qti-map-response identifier="I.RESPONSE"/>` is refused where the item's
  `RESPONSE` declares no `qti-mapping` ("Mapped response"), and so is one that reads a built-in response variable,
  such as `I.numAttempts`, which has no declaration and so no mapping. A prefixed `qti-map-response` or `qti-correct`
  that names anything but a response variable, such as the item's outcome `I.SCORE`, is refused by "Variable kind",
  which already judged every resolving reading by the declaration kinds its element may name (sections 7.10.1 and
  7.22.1); this reading records that it binds a prefixed name as it binds an unprefixed one. A dotted map response of
  a mapped response, a dotted correct of a response, and a name read through an LTI link (reading `mapping-and-default-names`) are accepted.
  Between the two packages the stricter normative reading wins. This binds pantry and plate alike, as plate's
  readings `slider-step` and `response-limits` hold. This is not a case of documents in conflict. (Decided 2026-11-07 by the Mind,
  decisions 429 and 430 (1), on operator mails b4df4b29 and 526fbbd9.) In pantry each prefixed reading through an
  item ref that names an item document, split (reading `dotted-reference`) or numbered (reading `numbered-reference`), is held to its item variable's
  table: a map response's reading to a `qti-mapping`, a map response point's to a `qti-area-mapping` ("Mapped
  response", `PrefixedMapResponse`, `PrefixedMapResponsePoint` into `ItemRefTable`,
  `src/qti/overlay-queries/readings.ts`), the table a declaration of the ref's item holds under its own identifier,
  or under the target of a variable mapping of the ref whose source it declares (section 7.48); an item built-in,
  which has no declaration, holds none. (Implemented 2026-11-20 by lane IMPL-TESTS, closing the under-refusal reading
  `nothing-valid-refused` recorded.)

  The same holds for a test's prefixed `qti-map-response-point` and for a map response of a built-in response
  variable (decision 431). The information model states MapResponsePoint in section 6.9.46, the
  `qti-map-response-point` attribute
  (https://www.imsglobal.org/spec/qti/v3p0/info#AbstractAttribute_ExpressionGroup_qti-map-response-point):
  "The mapResponsePoint expression looks up the value of a response variable that must be of base-type point, and
  transforms it using the associated areaMapping." (`info.txt:53022`; section 2.11.1.6 says the same, "transforms it
  using the associated qti-area-mapping", `info.txt:9314`). That text does not repeat section 7.22's "which must have
  been declared", but the expression presupposes an area mapping exactly as a map response presupposes its mapping,
  and pantry already refuses an unprefixed `qti-map-response-point` whose response holds no `qti-area-mapping` under
  "Mapped response". So a test's `<qti-map-response-point identifier="I.POINT"/>` is held the same way: refused under
  "Mapped response" where the item's `POINT` declares no `qti-area-mapping`, and so is one that reads a built-in
  response. An unprefixed `qti-map-response` or `qti-map-response-point` that names a built-in response variable,
  an item's `numAttempts` or `duration` or a test's `duration`, is refused under "Mapped response" too: a built-in
  has no declaration, so no mapping or area mapping has been declared (section 7.22). A built-in of another kind,
  such as `completionStatus`, stays "Variable kind"'s alone. A dotted map response point of a response with an area
  mapping is accepted. (Decided 2026-11-07 by the Mind, decision 431.) In pantry "Variable kind" holds a prefixed
  reference by `identifier` to the kind of the item declaration it names (`PrefixedDeclaration`); the claim of the
  declaration's `qti-mapping` or `qti-area-mapping` by a prefixed map response is a recorded under-refusal until a
  placed table claim is stated over a test's readings. (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered
  every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid QTI,
  conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`weighted-test-variables`] **A weighted `qti-test-variables` is float: with no `base-type` it is typed float, and with a `base-type` other
  than float it is refused. A prefixed reference is typed under each test by its one reading. One expression type
  stays a stated limit.** The information model's section 7.39.5,
  TestVariables `weight-identifier`
  (https://www.imsglobal.org/spec/qti/v3p0/info#DerivedCharacteristic_TestVariables.Attr_weight-identifier), says
  "The behaviour of this characterisic is only defined if the base-type attribute is float or omitted . When a
  weighting is specified the result of the expression always has base-type float. Note that this option is
  incomptable with base-type integer.", and section 7.39.6, its `base-type`, says "If specified, matches only
  variables declared with this base-type. This also becomes the base-type of the result (subject to type promotion
  through weighting, as described below). If omitted, variables declared with base-type integer or float are matched.
  The base-type of the result is integer if all matching values have base-type integer, otherwise it is float and
  integer values are subject to type promotion." So a `qti-test-variables` that writes a `weight-identifier` and no
  `base-type` is float multiple, whether or not an item ref holds the named weight: `<qti-test-variables
     variable-identifier="RAW" weight-identifier="W"/>` set into an integer multiple outcome is refused under "Set
  type", and a `qti-gcd` of it under "Operand fit", while `rtest04.xml`'s weighted sum into its float `SCORE` is
  accepted. One that writes a `base-type` has that base, and weighted only float is admitted: with `integer` the
  section calls the option incompatible, and with any other base it leaves the behaviour undefined, so both are
  refused under "Weighted base", the stricter reading. `qti-outcome-minimum` and `qti-outcome-maximum` are float
  multiple, weighted or not (sections 6.9.63 and 6.9.64: "The result has cardinality multiple and base-type float.";
  section 7.28.5 gives their `weight-identifier` "As per the 'weight-identifier' characteristic of
  'qti-test-variables'."). A prefixed reference is typed by its reading (reading `dotted-reference`), under each test that places
  its document (reading `fragment-placement`): a reference whose name the test neither declares nor holds as a built-in, read through
  a scope, is `read`, typed as the variable its one reading names there, an item's variable through an item ref that
  names an item document (its declaration, a variable mapping's source, or a built-in), a scope's `duration`, or a
  numbered reading's item variable (`PlacedVariableRef`, `src/qti/expressions.ts`; the importer's
  `scopedReadingsOf`, `src/import/overlays/readings.ts`, read by `placedRowsOf`,
  `src/import/overlays/expressions.ts`). A document two tests place is typed in each. Its expressions are then typed
  over it, so "Operand fit",
  "One base", "Condition type", "Set type" and "Lookup type" judge a test's outcome processing over real types: a
  `qti-gt` over an identifier response read as `Q01.RESPONSE` is refused, and an integer outcome set from an item's
  float `Q01.SCORE` is too. A weighted read is promoted: a `qti-variable` that writes a `weight-identifier` "has the
  base-type and cardinality declared for the variable subject to the type promotion of weighted outcomes" (section
  7.47), float where the variable is integer ("When applying a weight to the value of a variable with base-type
  integer the value is subject to type promotion and the result of the expression has base-type float", section
  7.47.2), and any other base as declared, since "If the item variable is of any other type the weight is ignored".
  So a weighted sum of integer `Q01.SCORE`s set into a float outcome is accepted, and set into an integer outcome
  refused under "Set type" (`WeightedRead`, `src/qti/overlay-queries/reference.ts`). The database proves each read
  type by its reading, `TestReading` ("E1 derived", `src/qti/overlay-queries/readings.ts`): a placed reference is
  read exactly where its one reading types it (`SoleReading`, held to the read references both ways, so a host
  that leaves such a reference unresolved is refused too), and is typed as its declaration's cardinality and base
  type where the reading names a declaration (`readDeclarations`, typed by `PlacedVariableDeclaration`,
  `src/qti/overlay-queries/reference.ts`), as an item's built-in stands where it names one (`ItemRead`), and as the
  test's `duration` through a scope's (`ScopeDurationRead`). A reference read through an item ref that names no
  item document (reading `mapping-and-default-names`), or read twice, which "Prefixed reference" refuses (reading `test-identifier-namespace`), is `unresolved`,
  `unknown`. A name the test declares whole and also reads through a scope is read twice too, and refused under
  "Prefixed reference"; it resolves to the test's declaration first, so a type law that declaration breaks, such
  as "Operand fit", refuses it beside, in every document the test places as in the test's own. (Stated 2026-11-20
  by lane IMPL-TESTS on the lead's order to close reading `nothing-valid-refused`'s recorded limit, typed then in each reference's
  document where every reading gave one type; restated 2026-11-20 by lane IMPL-117 per placement, which lifts the
  limit of a reference whose readings in two tests give two types, its proofs reading `TestReading` directly.)

  One type stays `unknown`, a stated limit (reading `no-advisory-reading`): an unweighted `qti-test-variables` with no `base-type`. By
  section 7.39.6 its base turns on which items the assembled test's sections and categories match, and, where they
  mix integer and float, on which values are present at run time. What would lift it is the matched declarations'
  bases folded under each test's placement, judging only the uniform case. Until then it is accepted wherever
  `unknown` is, and a renderer evaluating real values may judge more. Between the two packages the stricter
  normative reading wins. This binds pantry and plate alike, and pairs with plate's readings `template-rules` and `weight-identifier-placement`. This is
  not a case of documents in conflict.

  Plate types both cases when it checks a whole package: a prefixed `qti-variable` takes the type of the declaration
  of the item the item ref names, weighted as its reading `template-rules` says, and an unweighted `qti-test-variables` with no
  `base-type` is integer only when every item variable it can match is integer, and float otherwise. A test checked
  alone keeps `unknown`, as pantry does. Pantry types a prefixed read the same way, under each test that places it
  (above), so only where the unweighted `qti-test-variables` decides a type check does plate refuse what would fail
  at run time and pantry accept it. This is a known acceptance difference between the packages, recorded under
  decision 436, not a different reading of the text. What would lift it is the fold above. (Decided 2026-11-08 by
  the Mind, decisions 434 and 435, on research ba1a2d84, relay 4da02d14 of plate readings `template-rules` and `weight-identifier-placement`, under the
  operator's delegation; FYI to the operator. Decision 436 (2026-11-08) records plate's package-level typing.) A
  prefixed reference is typed in each test that places its document (`TestReading` resolves it, and its
  `PlacedVariableRef` there types it), since a section document a test places, and a rule fragment it splices, take
  their item variables' types from each placing test. (Restored
  2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port needs implemented
  exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of
  tests.)

- [`test-reserved-names`] **A test may declare a variable named `numAttempts` or `completionStatus`; in a test only `duration` is reserved.**
  The information model says of an item's variables "All variables must be declared except for the built-in session
  variables referred to below which are declared implicitly and must not be declared" (section 2.2.2, not
  normative), and the identifier rows of the declaration classes list "completionStatus, numAttempts and duration"
  and go on "All item variables declared in an item share the same namespace" (tables 4.5.1, 5.115.1 and 5.151.1).
  Section 2.2.2.2 makes `numAttempts` "the number of attempts at each item", and a test's processing holds
  `duration` and `QTI_CONTEXT` as built-ins and neither of the other two (reading `duration-variable-type`). So a test's declaration of
  `numAttempts` or `completionStatus` shadows no built-in of the test and is accepted, a test's declaration of
  `duration` stays refused under "Declaration not reserved", and so does an item's declaration of any of the three.
  An unprefixed `numAttempts` in a test's processing names the test's own declaration where it has one, and a
  prefixed `Q01.numAttempts` still names the item's built-in (reading `prefixed-built-in-variables`). This narrows "Declaration not
  reserved", which held the three names reserved in every document (reading `completion-status-name`'s law). In the corpus, none of the
  28 packages' tests or sections declares any of the three, so no verdict moves. This binds pantry and plate alike.
  (Decided 2026-11-08 by the overseer under the operator's delegation, mail 7a7e6287, ruling 2:
  the refusal in a test rests on the non-normative section 2.2.2.) (Restored 2026-11-20 by lane IMPL-TESTS: the owner
  ordered every QTI 3.0.1 feature the AlphaTest port needs implemented exactly, and the QTI database refuses no valid
  QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s refusal of tests.)

- [`gap-match-cardinality`] **A gap match interaction with two or more gaps binds a response of multiple cardinality.** The information model
  says "The GapMatchInteraction must be bound to a response variable with base-type directedPair and either single or
  multiple cardinality, depending on the number of gaps" (section 5.57). Each gap takes a pair of its own, and a
  single response holds one pair, so with one gap either cardinality may bind, and with two or more only `multiple`
  may. Reading `binding-and-count-sentences`'s sentence on `max-associations` (section 5.57.3) still holds beside it. The gaps counted are the
  interaction's own `qti-gap` elements, an included fragment's among them (reading `fragment-placement`). The law is "Binding
  cardinality" (rule `binding-fit`). In the corpus, 13 gap match interactions hold two or more gaps and each binds a
  `multiple` response, so no verdict moves. Plate refuses the case already. This binds pantry and plate alike.
  (Decided 2026-11-08 by the overseer under the operator's delegation, mail 7a7e6287, ruling 3, on the
  operator's review of PR #46, comment 6716564108.)

- [`external-section-ref`] **A section ref whose href is external is stored as written, and its test is no deliverable one.** pantry imports a
  package offline and never fetches a resource (reading `include-target`), so a section ref whose href resolves outside the
  package places nothing in its test's assembly: its section is the test's content, which no document of the package
  holds. The information model makes a section ref a facade "for the qti-assessment-section to which it refers"
  (section 7.5) and bans no remote one, and the QTI database refuses no valid QTI (conformance §3; owner,
  2026-11-20), so such a test is stored as written, and `DeliverableTest` (`src/qti/overlay-queries/tests.ts`) leaves
  it out, as conformance §4.4 lets a system leave valid material it does not process unaltered. Its laws read what
  the package holds. This replaces the stated limit "Remote section ref". (Restated 2026-11-20 by lane IMPL-TESTS.)

- [`format-d-conversion`] **A printed variable's `format` may use `d` as a conversion code.** The code list of the information model's
  section 2.3.4 (E, e, f, G, g, r, R, i, o, X, x) is in a section the information model marks not normative; the
  normative section 7.30.7 says only "The format conversion specifier to use when converting numerical values to
  strings"; the implementation guide's own example writes `format="%d"`; and C reads `d` as it reads `i` (ISO/IEC
  9899:2011, section 7.21.6.1: "d,i The int argument is converted to signed decimal"). So `%d`, `%5d`, `%d %d` and
  `%i of %d` are admitted and stored as written, and `%q`, `2f%` and `%` stay refused under `attribute-lexical`.
  This adds `d` to the codes of readings `printed-variable-format` and `format-conversion-count`. In the corpus, the only `format` is `%.1f`, so no verdict
  moves. This binds pantry and plate alike. (Decided 2026-11-08 by the overseer under the operator's
  delegation, mail 7a7e6287, ruling 8, on the operator's ruling in his comment on PR #46, 6722164084: admit `d`.)

- [`order-binding`] **An order interaction may be bound to a response variable of any base type and cardinality: its class description
  states no binding.** The one sentence that binds it, "The qti-order-interaction must be bound to a response
  variable with a base-type of identifier and ordered cardinality only" (section 2.4.1.2, `info301.txt` line 4970),
  stands in section 2, Key Data Model Features, which the information model marks "This Section is NOT NORMATIVE"
  (`info301.txt` line 4599). So it states no requirement. The normative sources state none: the OrderInteraction
  class description (section 5.97, `info301.txt` line 36148) gives the candidate's task and nothing of the variable
  it is bound to, where the GraphicOrderInteraction class description states its own: "The order hotspot interaction
  must be bound to a response variable with a base-type of identifier and ordered cardinality" (section 5.61,
  `info301.txt` line 28293). Under the operator's rule that what the standard does not ban is not refused, an order
  interaction binds a declared response variable of any base type and cardinality, as the custom and portable custom
  interactions do (reading `response-identifier-declared`), and the graphic order interaction keeps its (identifier, ordered) row. Neither
  `BindingFit` nor `RecordBindingFit` holds a row of the order interaction, which makes it one of `anyTypeKinds`
  (`typedFits`, `src/grammar/facets.ts`; `src/qti/interactions.ts`), and "Binding declared" and "Binding unique"
  judge it as any other interaction (readings `response-identifier-declared` and `binding-and-count-sentences`); the law oracle's "Binding unique" reads every interaction,
  as the schema's key over `BoundVariable` does (`src/test/oracle.ts`). This sets aside the (identifier, ordered,
  `qti-order-interaction`) row, under which an order interaction bound to a variable of another type was refused
  under "BindingFit", and one bound to a record under "RecordBindingFit". In the corpus, each of the 9 order
  interactions, in 5 zips, binds an identifier response of ordered cardinality, so no verdict moves. This binds
  pantry and plate alike. It matches reading `string-map-key-case` of PR #55, which this reading now holds. That reading adds: the
  sentence states no requirement as reading `duration-without-time-dependence` reads section 2.2.2.2's sentence on `duration`; every other
  interaction class with a binding states it in its own (section 5.30, ChoiceInteraction, "must be bound to a
  response variable with a base-type of identifier and single or multiple cardinality", and the others `BindingFit`'s
  law source cites); the XML binding's `OrderInteractionDType` states none (section 4.5.97, `bind.txt` line 328632);
  and the ASI XSD's Schematron rules for it state only the attributes it admits, the interactions it may not hold
  (8Aa) and its counts (8Ba). With it, the law oracle's "Binding unique", which read only the interactions a fit
  relation names, reads every interaction, the custom ones among them. This is not a case of documents in conflict:
  the normative sources agree. (Decided 2026-11-09 by the overseer under the operator's delegation, decision 448,
  overseer mail f74ee547; and, as PR #55's reading `string-map-key-case`, decided 2026-11-07 by the coordinator, under Bjorn's standing
  ruling of 2026-11-05, from seat SWEEP-A1ORDER.)
- [`section-visibility`] **A section's visibility is its own `visible` alone: a section that writes none is neither visible nor invisible,
  so AL3 alone refuses it, and no law reads a visibility it never wrote.** The ASI XSD requires the attribute, with
  no default: `<xs:attribute name="visible" use="required" type="xs:boolean" />` in `AssessmentSectionDType`
  (`imsqti_asiv3p0_v1p0.xsd` line 24711), and the information model gives it multiplicity `[1]`: "The visibility of
  each section is determined solely by the value of its own visible attribute" (section 4.2.6, line 12755 of
  `info301.txt`). The one rule that reads it is the ordering's: "an invisible sub-section is only treated as a single
  block if its keep-together characteristic is 'true'. Otherwise, the child elements of the invisible sub-section are
  mixed into the parent's selection prior to shuffling" (section 5.98, Ordering, line 51976). So a section is loose,
  its children mixed into its parent's order, only where it writes `visible` and that value reads false (a malformed
  one, which AL1 refuses, reads false as every `TestFlag` value that does not spell true does) and it is not kept
  together. One that writes no `visible` is never loose, whatever its `keep-together`, and AL3 ("required-attribute")
  refuses it under its own rule. In the importer a section's visibility is its `visible` flag, a row of its own
  (`TestFlag`), and `Section.loose` holds exactly where that row reads false and `keepTogether` is false ("Test
  overlay" and `E1_derived`, `src/qti/tests.ts`; `sectionsOf`, `src/import/overlays/tests.ts`); the law oracle reads
  the same (`testDocumentOf`, `src/test/oracle-laws/assembly.ts`). This sets aside the importer's `Section.visible`,
  false where the section writes none, under which such a section broke "Test overlay"'s copy of it beside AL3, and
  both sides' reading of an unwritten `visible` as false, under which a section not kept together mixed its children
  into a shuffling parent's order on a value it never wrote. The corpus moves no verdict: each of the 38 sections of
  the 14 zips that hold one writes `visible` (4 of them false, none of them with `keep-together="false"`), by a scan
  of their XML entries. This binds pantry and plate alike. This is not a case of documents in conflict. (Proposed in
  PR #55, 2026-11-07, for the operator; from seat SWEEP-VISIBLE, under Bjorn's standing ruling of 2026-11-05.)
  (Restored 2026-11-20 by lane IMPL-TESTS: the owner ordered every QTI 3.0.1 feature the AlphaTest port needs
  implemented exactly, and the QTI database refuses no valid QTI, conformance §3 and §4.4, which lifts reading `tests-stored-as-defined`'s
  refusal of tests.)

- [`lang-outside-tag`] **An `xml:lang` that is no language tag once collapsed is refused by its value domain (AL1); an empty one asks
  no record to list a language, and any other form is the language `document-lang` asks the records to list, so it
  may name a breach beside AL1.** QTI 3.0 Metadata asks for "one value for each of the languages
  referred to by the language attributes on the associated assessmentItem, test or object bank and its
  'bodyElements'" (section 2.7.1.3, normative by its section 1.2). An `xml:lang` refers to a language by a language
  identifier as BCP 47 defines it (XML 1.0, section 2.12), read by its value, its form collapsed (reading `languages-by-records`). A
  form whose value RFC 5646's ABNF does not produce is no language tag (sections 2.1 and 2.2.9), so it identifies no
  language, as reading `item-lang-outside-domain` reads it for `lom-title`, and refers to none a record could list. Reading `language-tags` refuses it
  under `attribute-lexical`, since a form outside a type's lexical space denotes no value of it (XML Schema Part 2,
  section 2.3), as reading `ncname-names` reads a name that names nothing. So `en_GB`, `a-value` and `english language`, on a
  root or on a body element, ask no record for a language, as the empty form and one of whitespace alone already did
  not, and AL1 alone refuses them. This sets aside reading `languages-by-records`'s listing of every other form, under which the
  importer, the schema (`statedLangs`, `src/qti/identity.ts`) and the law oracle (`documentLangBreaches`,
  `src/test/oracle.ts`) asked each record for `en_gb` beside AL1, a value no tag has, and the last sentence of
  reading `item-lang-outside-domain`, which left `document-lang` to reading `languages-by-records`. A form states a language where `LangValue`'s value is not
  empty (`src/qti/names.ts`), which on every form AL1 admits is the tag test, since AL1 refuses every other form
  where it is written and no such form reaches a rule over a query; the witnesses of "Document lang" are of those forms only, and no
  pattern or importer test restates it. (Amended 2026-11-19 by RF-PANTRY, the readings clerk, with C18 group (iv)
  v3, which deleted `statedLanguagePattern`: a non-empty form AL1 refuses is now listed as written, so
  `document-lang` may name a breach beside AL1, where this reading first asked no record for it; the verdict, a
  refusal under AL1, is unchanged. The headline restated 2026-12-08 to that mechanism.) This binds pantry and
  plate alike. This is not a case of documents in conflict. (Proposed in PR #55, 2026-11-08, for the operator; from
  seat SWEEP-DELETELANG, under Bjorn's standing ruling of 2026-11-05.)
- [`unresolved-reference-kind`] **A reference that names no declaration holds no declaration row, and stands as no declaration kind: a test's
  reading of a built-in variable, of nothing, or through a variable mapping whose source its item declares nothing
  under has no declaration, and a processing reference whose declaration holds no table it reads has none.** The
  information model maps a name to the item's own variable: "Variable mappings allow outcome variables declared with
  the name source-identifier in the corresponding item to be treated as if they were declared with the name
  target-identifier during outcome processing" (section 7.48, line 112601 of `info301.txt`), so a mapped name stands
  as the item's declaration of its source, and where the item declares nothing under the source there is no variable
  to stand as, and "Variable mapping source" refuses the mapping (A34). A built-in variable stands as the declaration
  kind `BuiltInVariable` gives it under its scope's root (section 2.2.2, section 2.2.2.1; reading `duration-variable-type`), which
  "Variable kind" judges as it judges a declaration's, and which "Reference type" refuses in place of a literal,
  which is "replaced with the value of a template or outcome variable of base-type integer and single cardinality"
  (line 9889, `reference-type`); neither reads a declaration it does not have. A map response, a map response point and a lookup
  read the table their declaration holds of those they read (sections 2.11.3.29, 2.11.3.30, 2.5.1.4), and one whose
  declaration holds none is refused by "Mapped response" or "Lookup type". AGENTS.md's Schema intent settles the
  representation: a value that may be missing is a row of its own relation, never a sentinel. A resolving reading's
  declaration is a row of a query only where its variable is declared, or mapped from a declared source
  (`readDeclarations`, `src/qti/overlay-queries/readings.ts`), and the table a declared reference reads is its
  declaration's own child, read under each placement (`readsItsTable`, `src/qti/overlay-queries/declaration.ts`),
  so no row stands for a table a declaration lacks; the law oracle reads the same (`readingsOf`,
  `src/test/oracle-laws/tests.ts`, a mapped name standing as its source's declaration kind, none where its item
  declares nothing under the source; `referenceBreachesOf`, `src/test/oracle-laws/expressions.ts`, a reference's
  table and declaration kind none where it has none). This sets aside the null-object declaration codes a reading
  held where it named no declaration (its lookup document, `qti-outcome-declaration`, no cardinality and no base
  type), the table `none` a reference held where it claimed none, the claim row that followed it (amended
  2026-11-20 by lane IMPL-117: the per-placement laws read the declaration's tables), and both sides' reading of a name mapped from an
  undeclared source as an outcome, under which a reading of it by an element that names no outcome, a correct, broke
  "Variable kind" beside "Variable mapping source" on a kind no declaration gave it. The corpus moves no verdict:
  none of its 29 zips writes a variable mapping, by a scan of their XML entries. This binds pantry and plate alike.
  This is not a case of documents in conflict. (Proposed in PR #55, 2026-11-08, for the operator; from seat
  SWEEP-REFNONE, under Bjorn's standing ruling of 2026-11-05.)
- [`document-type-total`] **A document's type in its package is total: the manifest is of type `manifest`, every other document of the type
  of
  the resource that lists it, and a document's resource type, where a resource lists it, is a row of its own.** IMS
  Content Packaging 1.2 gives a package two roles of document: "The InterchangePackage shall include a Manifest
  object and may include content files and control files" (Information Model, Version 1.2 Public Draft v2.0,
  section 6.3, the InterchangePackage class), and "Resource and File are used to reference content files and control
  files" (section 6.4.1, the Manifest class). A Resource "is a container for information relating to a particular
  collection of files used by the ancestor Manifest object" (section 6.6.2, the Resource class), and its Type
  "indicates the type of resource being described by the parent Resource object", one per resource (section 6.11.13,
  the Type class, multiplicity 1..1). So a resource's file has the type of the resource that lists it, and the
  manifest, the bound instance of the information model (reading `manifest-document`), has the role of the manifest and no resource
  type: no resource describes it. A law tells the manifest's content packaging elements and records from another
  document's (170356bd's reading) by that type, the document's role, `manifest` or a resource type (`DocumentType`,
  `src/grammar/install.ts`), which its `Document` row alone holds (`Document.documentType`) and a law reads there at
  the element's `(package, path)`, or for the manifest by its path, `imsmanifest.xml`, the manifest's exactly
  (`RootOfType`). The resource type alone may be absent, so it is a row of its own, `ResourceDocument`, keyed by the
  document node, which "RootOfType" and "Document entry" read and "E1 derived" ties to the document's type
  (`ResourceDocumentType`, `src/qti/package.ts`); the manifest has none. This sets aside the `ResourceType` handle
  `none` as every manifest row's type (reading `manifest-document`'s "of no resource type (`none`)"), a null object of a type the
  manifest does not have, which the manifest attributes' selections, the record documents' (`recordDocumentTypes`)
  and the manifest's identifier copy-backs read. It moves no law and no
  verdict: each selection reads `manifest` where it read `none`. `NameLookup`'s `none` for a name that is no item ref
  of a resource, and the records' `named`, are join copies of another kind, which grizzle's rules over queries
  delete. This binds pantry and plate alike. This is not a case of documents in conflict. (Proposed in PR #55,
  2026-11-08, for the operator; from seat SWEEP-NODESENT, under Bjorn's standing ruling of 2026-11-05.) (Amended
  2026-11-18 by the content cutover, decision S3: no node, attribute or site copies its document's type; no verdict
  moved.)
- [`data-ssml-judgement`] **The database judges a closed `data-ssml` against Data-SSML 1.0, over the rows the importer reads the value into;
  the importer judges nothing of it.** Reading `data-ssml-value` states what a `data-ssml` value must be (one JSON
  object that Data-SSML 1.0's normative JSON Schema admits, section 3.4). This moves its check into the database, as Bjorn's ruling that the
  database checks everything requires (no host judge of what a law can state). The rows a value holds are not a law
  grizzle can state, since grizzle has no JSON type and no term that splits a text into rows, so the importer reads
  the value once, before any row exists, as it reads a document's XML: one JSON object of objects of
  strings, each member and each property in the order written and each name and value decoded, a name written twice
  kept twice (`dataSsmlOf`, `src/vocab/data-ssml.ts`). It decides nothing else. The schema is the database's, law
  "Data SSML" under `attribute-lexical` (`src/qti/data-ssml.ts`): every closed `data-ssml` has its `DataSsml` row,
  so a value that is no such JSON has none and is refused; every member is one the schema lists, every property one
  its
  member lists, an enumerated value one of the schema's, and a normalized value (`time`, `rate`) free of tab, line
  feed
  and carriage return, each a check (`Data_SSML`) over the schema's table (`dataSsmlMembers`); and each required
  property (`ph`, `interpret-as`, `alias`) written, a rule over a query (`RequiredSsmlProperty`,
  `src/qti/queries.ts`). The database judges the rows, and nothing proves them the attribute's own: no grizzle term
  derives rows from a text, so a ChangeSet written without the importer may pair a `data-ssml` the schema refuses
  with rows it admits. That is this reading's stated limit, which reading `nothing-valid-refused` lists. Each text a
  law compares is of its type's bound in a key (reading `key-text-length`). The value as written is still the
  document's attribute, exported as written. The
  law oracle judges the same values with its own reader as before (`src/test/oracle-laws/data-ssml.ts`), now as the
  law "Data SSML" over a document's rows, not a refusal before any row. This binds pantry and plate alike as to what
  is valid. This is not a case of documents in conflict. (Proposed in PR #55, 2026-11-09, for the operator; Bjorn's
  direction that the database checks everything, with no checker outside it.) A JSON string decodes a `\u` escape as
  one UTF-16 code unit (RFC 8259 §7), so a value may decode to U+0000 or an unpaired surrogate, which Data-SSML
  refuses nowhere, but which no text of the store holds (PostgreSQL's text holds no U+0000; UTF-8 encodes no
  surrogate). Such a value is its element's `DataSsml` row marked `unheld`, with no member, and is refused under the
  law "Data SSML text" (rule `data-ssml-text`), a stated limit of the representation, never a law of the
  specification and never a failed call (Amended 2026-12-09, Neon round 3 pantry-vocab-1 a2a).
- [`package-name`] **A package is named by the SHA-256 of its content, which its writer computes and no caller
  chooses, and its manifest's identifier and version are its data.** IMS Content Packaging 1.2 says of a manifest's
  `identifier` "An identifier, provided by an author or authoring tool, that is unique within the Manifest" (section
  6.11.4), and of its `version` that it "Is used to distinguish between manifests with the same identifier"; its best
  practice expects identifiers to meet when packages are aggregated. No QTI or IMS Content Packaging text makes the
  identifier unique across packages, and 1EdTech's examples share four (`simple` and `svg`, `CASE` and
  `externalMetadata`, and two other groups). So the store does not key a package by it. A package's name
  (`PackageName`, a `g.sha256`, `src/qti/limits.ts`) is the digest of everything its rows hold: pantry's own import
  names a package by its `Package.digest`, the SHA-256 of its sorted (path, entry digest) list (`packageNameOf`,
  `src/import/extract.ts`); a level above pantry that stores more of a package names it by the digest of all it
  stores (Timeback's bundle, `bundleDigestOf` of `@qti-pie/qti-history`'s `bundle.ts`, which adds the extractor and the
  external references' targets). The name is the key `Package` and every row of the package hold. So two imports of
  one content are one name, the second stating exactly the first's facts, which insert nothing; two contents are two
  names, so a changed package is another package and no import replaces one; and two concurrent writers of one
  content cannot leave two packages. A different package under a stored name would take a SHA-256 collision, and
  were one met, "Package key" and "Package sealed" refuse the second package's differing rows, so a stored package is
  never replaced or merged. Admission reads no name (`admitEntries`); the writer names the admitted package
  (`admitPackage(pkg, name)`), and a level that names it by more than its entries re-states its rows under the
  digest it computes from them (`programNamed`), which reads no name but to state it. The command line prints a
  name as its 64 lowercase hex digits and `export` takes it so. No import touches a package because its manifest
  shares an identifier. The manifest's `identifier` is data, its attribute's `value` (collapsed, decision 457 (3)),
  held by its own laws: AL3 requires it, its value domain reads it as an `xs:ID`, and "DocumentId key" holds it apart
  from the resources' identifiers, all IDs of the manifest; a derived manifest (a one-document package's) is
  identified as `M-` and the name's hex, an NCName. Its `version` is its `Attribute` row as written, which no law
  reads, IMS Content Packaging giving it no constraint. A manifest that writes no identifier, or one that is no
  `xs:ID`, is refused by those laws in the database, as any attribute is. This binds pantry and the levels above it:
  plate names no package. This is not a case of documents in conflict. (Decided 2026-11-14 by the operator's ruling
  on the conformance sweep's F1, "a package is keyed by the name it's imported under", which replaced the
  manifest-identifier key of the identity cutover, `96119f9f`; amended 2026-11-18 by the content cutover, decision
  S1/S2. Superseded 2026-12-11 by Bjorn's approval, relayed by the coordinator, of lane PKG-NAMING's measurement: a
  package is named by its content's SHA-256, a raw 32-byte key, no longer by its caller; measured at 3,474,328
  packages, +30% of the package-keyed relations' bytes over sequential names and one more B-tree level on
  `Package`'s key, against a name no caller can mint twice for one content.)
- [`match-group-both-sides`] **A choice's `match-group` binds on both sides of every pair.** The information model says of `matchGroup`: "A
  set of choices that this choice may be associated with, all others are excluded. If no matchGroup is given, or if
  it is empty, then all other choices may be associated with this one subject to their own matching constraints."
  So in a match, a gap match, an associate and each graphic association kind (graphic associate, graphic gap match),
  a pair of two choices is lawful only where each choice's group admits the other: a choice may be associated only
  with a choice its own `match-group` lists, and only if that choice's own `match-group` lists it in turn, an
  absent or empty group admitting any. Today plate's gap match validation, taken from upstream,
  enforces the gap-text side alone, and is to enforce both. This binds pantry and plate alike. This is not a case of
  documents in conflict. (Decided 2026-11-14 by the operator, ruling R-2, unruled until then.)

- [`circle-percentage-radius`] **A circle's percentage radius is a percentage of the smaller of the image's width and height.** The information
  model says of a circle's `coords`: "When the radius value is a percentage value, user agents should calculate the
  final radius value based on the associated object's width and height. The radius should be the smaller value of
  the two" (7.9, Coords; 8.29, ShapeEnum). Plate reads the "should" as binding wherever it draws or hit-tests an area
  (`#plate/graphic/geometry.ts`), and scoring resolves a percentage against the image's size as reading
  `area-percent-resolved` reads it. Where an author gives only one of an image's width
  and height, the other comes from the image's natural aspect, as a browser draws it. This is not a case of
  documents in conflict. (Decided 2026-11-14, ruling R6.)

- [`pnp-sets`] **A PNP's sets decide which of its features are active: a feature `activate-at-initialization-set` names is active
  at start whether or not the profile assigns it, a feature `activate-as-option-set` alone names is off at start
  even where the profile assigns it, and `prohibit-set` wins over both sets and over an assignment.** The AfA PNP 3.0
  information model says of `activate-at-initialization-set` "This attribute is used to define the set of features
  that MUST be activated during initalization of the system i.e. the default settings at the start of the learning
  activity." (4.1.49), of `activate-as-option-set` "This attribute is used to define the set of features that MAY
  be activated during the learning activity by the user" (4.1.50), and of `prohibit-set` "This attribute is used to
  define the set of features that MUST be prohibited during initalization of the system i.e. the features that will
  not be available during the learning activity." (4.1.51). So `pnpSupportsOf` (`packages/afa-pnp/src/supports.ts`) gives each
  feature one state: a feature the at-initialization set names is `active`, with the settings its element gives, or
  the guide's defaults or none where the profile gives it no element of its own; a feature the option set names and
  the at-initialization set does not is `available` to the candidate and off at start, its element's settings
  unread; a feature the profile assigns and no set names is `active`; a feature `prohibit-set` names is
  `prohibited`, with no settings; and any other is `unstated` (reading `afa-pnp-unstated`). A feature both activating sets name is `active`, as an
  option too (`asOption`). The model says nothing of a feature two sets name; that a prohibition wins is this
  reading, since a feature that "will not be available" cannot be activated. This binds `@qti-pie/afa-pnp`, which
  reads a PNP for plate; pantry reads none. This is not a case of documents in conflict. (Decided 2026-11-14, ruling
  D17 adopted; amended 2026-12-08 by lane AFA-FIX.)

- [`associate-pairs`] **An associate's or a graphic associate's pair joins two different choices, and a response holds each pair once,
  in either order.** The information model says an associate interaction "presents candidates with a number of
  choices and allows them to create associations between them" (5.8), and that in a graphic associate "The
  candidate's task is to associate the areas (hotspots) with each other" (5.59). It says of a `pair` that "The
  association is undirected so (A,B) and (B,A) are equivalent" (8.13), and of a choice's or a hotspot's
  `match-max` that it is "The maximum number of choices this choice may be associated with" (5.131.6, 5.7.8). It
  says nothing of a choice paired with itself, or of one pair given twice. Plate reads an association as made
  between two different choices, so `A A` is no pair, and reads a choice's associations as the other choices it is
  associated with, so a pair given a second time, in either order, makes no association and is refused. So the
  associate and graphic associate cores refuse a response holding a self pair or a pair given twice in tier (a),
  whatever `validateResponses` says (`#plate/interactions/associate.ts`,
  `#plate/interactions/graphic-associate.ts`), and count `match-max` and `match-min` over the distinct pairs of two
  different choices alone. The board of boxes both islands stand on refuses either before the child's response
  changes, and announces it (`selfPair`, `pairMade`, `#plate/placement/machine.ts`). This binds plate alone:
  pantry stores no response. This is not a case of documents in conflict. (Decided 2026-11-14 with the Milestone 2
  plan's Associate row, adopting the upstream planner's defaults for ei-04, as issue #205 asked.)

- [`response-default`] **A response's default is the value it starts at, which the candidate sees and may change, and no secret: every
  interaction starts at its response's default but a Choice and an End Attempt, which start empty.** The information
  model says of a response variable: "Their values are always initialized to NULL (no value) regardless of whether or
  not a default value is given in the declaration. ... If a default value has been provided for a response variable
  then the variable is set to this value at the start of the first attempt. If the candidate never attempts the item,
  ... then the response variable remains NULL and the default value is never used", and "If the associated
  interaction is left in the default state (i.e., representing the default value) then it is important that the
  system is confident that the candidate intended to submit this value and has not simply failed to notice that a
  default has been provided" (2.2.2.2). The kinds' own texts agree: a Hot Text "is initialized from the
  qti-default-value of the associated response variable" (2.4.2.4, 5.66; implementation guide 3.2.7), an Order's
  default "should be used to override the order of the choices" (2.4.1.2), and a Slider "does not have a default or
  initial position except where specified by a default value for the associated response variable" (5.134; guide
  3.2.18). No document makes a default confidential: only the solution state shows correct values, where "the
  candidate's responses are temporarily replaced by the correct values supplied in the corresponding response
  declarations" (2.2.1), and only under `show-solution` (7.19.4). Two kinds' own rules say otherwise, and each
  governs its kind over the general rule, the specific over the general: a Choice "is always initialized with no
  choices selected" (2.4.1.1, 5.30), and of an End Attempt's response "The default value of the response variable is
  always ignored" (2.4.5, 5.45). So plate's redaction keeps a response's default, the one its template processing set
  else its declared one, where the first interaction the page shows that binds it starts at it (`bindingsShown`,
  `#plate/redact/walk.ts`), and `startingResponses` (`#plate/starting.ts`) starts it there, which a host's
  `<Responses>` starts a fresh attempt from: the island shows the default and the item posts it until the candidate
  changes it. A Choice starts NULL and an End Attempt false, so an attempt they end untouched leaves the Choice's
  response NULL and the End Attempt's false. Restored values win: a host that holds a saved selection or a record's
  values lays those over the start, so a default the candidate cleared stays cleared. A posted default replaces the
  response's value as any posted value does, so it is scored once. This binds plate, which delivers; pantry stores a
  `qti-default-value` as written. This is a case of documents in conflict within the information model: it follows
  2.4.1.1 and 2.4.5 for Choice and End Attempt, and 2.2.2.2 with the kinds' own texts for every other kind. (Decided
  2026-11-14 by the operator's ruling on lane R-DEFAULT: Choice by its own rule, as End Attempt.)

- [`image-coordinate-space`] **An image's authored size is the coordinate space of its areas, and the size the stage renders it at is the one
  that makes every area a target WCAG 2.2 accepts.** The information model gives an area's `coords` in the image's
  own pixels, a percentage of its `width` and `height` (7.9, Coords), and says nothing of the size the image is
  shown at. WCAG 2.2 asks a pointer target to be at least 24 by 24 CSS px (2.5.8 Target Size (Minimum)), and 44 by
  44 for its enhanced level (2.5.5 Target Size (Enhanced)). So plate keeps the authored `width`, `height` and
  `coords` as the overlay's `viewBox`, and scales the image, its overlay and every area together by one factor,
  taken from the smallest tap region's inscribed diameter `d` in authored pixels: what each area keeps of its shape
  on the image once the areas listed before it take the points they share, since the first listed holds a shared
  point (5.67) and an overlap counts toward neither target (WCAG 2.2, 2.5.8's note on targets) (`tapDiameterOf`,
  `#plate/graphic/geometry.ts`; `#plate/graphic/scale.ts`). The stage renders at the larger of `W·44/d` and the
  smallest of `W`, the container's width and `B·W/H`, `W` and `H` the authored width and height and `B` the host's
  height budget for the picture (`--plate-stage-block-size`, the screen's height in base). So every area is at least
  44 px across, 2.5.5's size, without leaning on 2.5.8's exception for an equivalent control; the picture is
  otherwise at the author's own size where its room and the budget allow, and smaller where they do not, never
  larger, as an image in the body is never drawn past its own size; and the 44 px floor outranks both the budget and
  the author's size. Where the container is narrower
  than the floor, the stage's own region scrolls across, keyboard reachable, and the page never does (1.4.10
  Reflow). A mark that must read at one size, a badge, a point's marker, a placed choice, is drawn in CSS px pinned
  to its point by percentages of the image, so it needs no measure of the stage. An area that holds no point is no
  target. This binds plate alone: pantry renders nothing. This is not a case of documents in conflict. (Decided
  2026-11-14 by the operator: "small hotspot images must be fully compliant against accessibility standards. that
  is a hard constraint." The floor's move from `W·max(1, 24/d)` to `W·44/d` and the budget: 2026-11-18, PLATE-LIMITS
  #4. Never larger than `W`: 2026-11-22, edullm-bd from metis's PLAYER-PARITY, whose 478 by 325 area model drew
  662 by 450 by filling the budget, where AlphaTest drew it at its own size.)

- [`media-plays-non-negative`] **A media interaction's count of plays is a number of times, so a negative count is no response.** The
  information model says the media interaction "allows the number of times the media object was experienced to be
  reported in the value of the associated response variable, which must be of base-type integer and single
  cardinality" (5.92). Plate reads a negative integer as no number of times: Media's validation refuses it in tier
  (a), whatever `validateResponses` says, with the message a text that is no number earns
  (`#plate/interactions/media.ts`). This binds plate alone: pantry stores no response. This is not a case of
  documents in conflict. (Decided 2026-11-14, ruling R7, adopting upstream's proposed reading for ei-03b, #364.)

- [`media-no-play`] **A media interaction's response that reports no play has played none, so `min-plays` refuses it.** The
  information model says of `min-plays`: "The min-plays attribute indicates that the media object should be played
  a minimum number of times by the candidate. The techniques required to enforce this will vary from system to
  system, in some systems it may not be possible at all. By default there is no minimum. Failure to play the media
  object the minimum number of times constitutes an invalid response" (5.92.2). Plate reads a NULL response as no
  play: under `validateResponses`, Media's validation refuses a count, NULL as 0, below `min-plays` in tier (b)
  (`#plate/interactions/media.ts`). Upstream's proposed reading for ei-03b (#364), that a NULL count carries no
  evidence of the candidate's plays and meets `min-plays`, rested on a page with no script, which posts no count;
  plate's page posts the count, and that reading is not adopted. This binds plate alone: pantry stores no response.
  This is not a case of documents in conflict. (Decided 2026-11-14, ruling R7.)

- [`media-max-plays`] **A media interaction's count above `max-plays` is none a candidate can have played, so it is refused
  always.** The information model says of `max-plays`: "The max-plays attribute indicates that the media object can
  be played at most max-plays times - it must not be possible for the candidate to play the media object more than
  max-play times. A value of 0 (the default) indicates that there is no limit" (5.92.3). Plate reads that
  obligation of the delivery as making a larger count impossible: Media's validation refuses a count above a
  `max-plays` that is not 0 in tier (a), whatever `validateResponses` says (`#plate/interactions/media.ts`), and the
  page stops a play past it. Upstream's proposed reading for ei-03b (#364), that such a count is an invalid
  response judged under `validateResponses` alone, is not adopted. This binds plate alone: pantry stores no
  response. This is not a case of documents in conflict. (Decided 2026-11-14, ruling R7.)

- [`media-play-counting`] **A media interaction's play is a playback begun at rest, counted when it first sounds, or a return to the media's
  start from past it; the start is the media's first second, or the first half of a media shorter than two seconds;
  and only the candidate's press starts the media (reading `media-starts-at-a-press`).** The information model says
  of `max-plays` that "it must not be possible for the candidate to play the media object more than max-play times"
  (5.92.3), of `loop` that the media "should play continuously (subject to max-plays)" (5.92.4), and of `autostart`
  that the media "should begin as soon as the candidate starts the attempt" (5.92.1); it never says what one play is.
  So plate's island (`#plate/media/plays.ts`, `#plate/ui/player/player.tsx`) counts a play when a playback begun at
  rest, before its first playback or once it has ended, first sounds (its first `playing`), wherever the candidate
  moved the position to (upstream #359), a playback paused before it sounded being no play, and when its position
  comes back to the start from past it, a rewind (upstream #452) or a loop's wrap; a paused playback resumed is the
  same play. A play past `max-plays` is refused as it begins, before it sounds: paused at once and announced, and the
  media stays at rest. The start is the first second so that restarting a play just begun spends none, and half of a
  media shorter than two seconds so that every wrap of a short loop counts; a seek through the start costs a play
  even where it ends past it, since 5.92.3 forbids the extra play and allows none it cannot see. The page writes no
  `autoplay` and the island starts nothing by itself: `autostart` is read as nothing (reading
  `media-starts-at-a-press`), so every play the island counts is one the candidate began. This binds plate,
  which delivers; pantry stores `autostart`, `loop`, `min-plays` and `max-plays` as written and counts no play. This
  is not a case of documents in conflict. (Decided 2026-11-14 by the Mind, lane U5's decisions 1 and 2. Amended
  2026-11-25 by lane FORM-AUDIO on edullm-bd's question (reading `media-play-under-one-voice`): a play is counted when it first sounds, since
  the count is of the times the media object "was experienced" (5.92), so one paused while it still loads is none.
  Amended 2026-12-10 by lane PLATE-UX: `autostart` no longer starts the media, reading `media-starts-at-a-press`.)

- [`index-and-delete-operands`] **A `qti-index` takes an ordered container, and neither operand of a `qti-delete` is a duration.** The
  information model says of Index "The index operator takes a sub-expression with an ordered container value
  and any base-type. The result is the nth value of the container" (§6.9.22; §2.11.3.6 says the same), and of
  Delete "The restrictions that apply to the member operator also apply to the delete operator" (§6.9.20),
  where Member "must not be used on sub-expressions with a base-type of duration" (§6.9.33). A multiple
  container is a bag and has no nth value, so a `qti-index` whose operand is a multiple container is refused
  under "Operand fit" (plate's `expression-type`), as one of a single operand is; and a `qti-delete` either of
  whose operands has base type duration is refused, as a `qti-member` of one is. Member's "should not be used
  on sub-expressions with a base-type of float" is advice, not a ban, so a float `qti-delete` stays accepted,
  as a float `qti-member` does. `qti-random`, which "takes a sub-expression with a multiple or ordered
  container value" (§6.9.16), keeps both. The XSD types every operand as an expression and decides neither.
  This binds pantry and plate alike; plate refuses both, and pantry refuses both under "Operand fit"
  (`expressionTypings`, `src/grammar/expression.ts`). This is not a case of documents in conflict. (Decided
  2026-11-15 by lane R0-EXPR under Bjorn's standing ruling that the specification wins, survey row RQ-o.)

- [`max-associations`] **An unwritten `max-associations` is 1, and a response holding more associations than its `max-associations` is
  refused whatever `validate-responses` says; a response holding fewer than its `min-associations` is refused only
  under `validate-responses`.** The ASI XSD gives every association interaction the same default: `<xs:attribute
     name="max-associations" use="optional" default="1" type="xs:nonNegativeInteger" />` on `AssociateInteractionDType`
  (`imsqti_asiv3p0p1_v1p0.xsd` line 24927), `GapMatchInteractionDType` (27805), `GraphicAssociateInteractionDType`
  (27926), `GraphicGapMatchInteractionDType` (27969) and `MatchInteractionDType` (29597). The information model's
  tables agree: each
  `max-associations` characteristic (sections 5.8.2, 5.57.3, 5.59.2, 5.60.2 and 5.89.2) reads "Default = "1"".
  Reading `binding-and-count-sentences` already reads the unwritten count as this default for the binding. The two counts are worded apart. Of
  `max-associations`: "The maximum number of associations that the candidate is allowed to make. If max-associations
  is 0 then there is no restriction." Of `min-associations`: "The minimum number of associations that the candidate
  is required to make to form a valid response." The first limits what the candidate may do at all, as Choice's
  `max-choices` does in the same words ("The maximum number of choices that the candidate is allowed to select",
  section 5.30.2), and `data-max-selections-message` is "rendered by the delivery platform upon violation of the
  max-associations constraint" (section 5.57.5 and its peers). The second defines a valid response, the response
  `validate-responses` governs: "An invalid response is defined to be a response which does not satisfy the
  constraints imposed by the interaction ... When validate-responses is turned on (true) then the candidates are not
  allowed to submit the item until they have provided valid responses for all interactions. When turned off (false)
  invalid responses may be accepted by the system" (section 7.19.7, ItemSessionControl's `validate-responses`). So
  the most is a hard limit, as `max-choices` is, which no control lets a candidate pass and no post may pass, and the
  least is a judgement made under `validate-responses`. A written count and an unwritten one are the same limit: no
  other value stands in for the default. Reading `max-strings-zero` keeps `0` as no limit.

  Consequence: an item that writes no `max-associations` and whose correct response holds two or more pairs cannot be
  answered correctly, and `score` refuses that correct response under the cap, as it refuses any response over the
  cap. The item stays accepted: no source makes a correct response that breaks the interaction's own limit invalid.
  In the 1EdTech corpus, gap match and graphic gap match items write no
  `max-associations` and declare a correct response of several pairs (R2 counted 6 of the 13 gap matches, such as
  `jumble-gapMatch.xml` and `multi-input.xml`). No verdict moves, and no code changes: plate's association kinds hold
  this already. Cameron's 1,057 gap match and 1,409 match interactions all write `max-associations`, so none of his
  items is affected. This binds pantry and plate alike. pantry stores the count as written and stores no response.
  This is not a case of documents in conflict: the XSD, the information model's tables and its descriptions agree.
  (Decided 2026-11-15 by lane R0-INTERACT under Bjorn's standing ruling that the specification wins, survey row
  RQ-a.)

- [`record-number-fields`] **A record response's number fields count the digits the candidate wrote.** The information model says that a
  string interaction bound to a record response holds "stringValue - the string, as typed by the candidate;
  floatValue - the numeric value of the string typed by the candidate, as a float; integerValue - the numeric value
  of the string typed by the candidate if no fractional digits or exponent were specified, otherwise NULL. An
  integer; leftDigits - the number of digits to the left of the point. An integer; rightDigits - rightDigits: the
  number of digits to the right of the point. An integer; ndp- the number of fractional digits specified by the
  candidate. If no exponent was given this is the same as rightDigits. An integer; nsf - the number of significant
  digits specified by the candidate. An integer; exponent - the integer exponent given by the candidate or NULL if
  none was specified." (2.4.2.2). It says nothing of trailing zeros, of a zero value, or of how an exponent moves
  `ndp`. Plate reads "specified by the candidate" as what the candidate wrote. `integerValue` is given when no
  fractional digit and no exponent is written, so `5.` gives 5: a point alone specifies no fractional digit. `ndp` is
  `rightDigits` minus the exponent, the decimal place of the last digit written, so `1.5e3` has `ndp` −2 and `1.50`
  has 2. `nsf` counts from the first non-zero digit to the last digit written, trailing zeros included, so `100` and
  `1.50` each have 3. A zero value has no non-zero digit, and its `nsf` is its digits after the point, at least one:
  `0` has 1 and `0.000` has 3. Text that is no decimal number, `INF` and `NaN` among it, gives `stringValue` alone
  (`readRecord` in `#plate/model/typed-text.ts`). This binds plate alone: pantry stores no response. It accepts and refuses
  nothing; a response processing that reads `nsf` or `ndp` scores by these counts. This is not a case of documents in
  conflict. (Decided 2026-11-14 with the plate core survey's CODEC#18, replacing the form codec's "G-R4, pending".)

- [`pnp-low-vision`] **A PNP shows low-vision indications when it makes magnification, inverted display polarity or the `high-contrast`
  catalog support active, and a Graphic Gap Match's `qti-unselected-hidden` is ignored for such a candidate.** The
  shared vocabulary says, of Graphic Gap Match's `qti-unselected-hidden` (1.2.10.3, "Graphic Gap Match Hotspot
  Selections Theming"): "If a candidate is known to have low-vision indications in their PNP, the class should be
  ignored", so its associable hotspots stay visible. Neither the vocabulary nor the AfA PNP 3.0 information model
  names a "low-vision" feature, so this reading names the PNP features whose descriptions concern sight alone:
  `magnification`, "Describes the use of the magnification settings for the user." (4.1.23);
  `invert-display-polarity`, "To control the foreground and background color settings." (4.1.22); and
  `high-contrast`, "A resource offering an alternative visual version of another resource, with visual presentation
  of text and images of text that has a contrast ratio of at least 7:1, or, for larger text, a contrast ratio of at
  least 4.5:1 (WCAG2 Guideline 1.4.6)" (4.1.36), WCAG's criterion for low vision. `text-appearance` (4.1.38, "the set
  of characteristics that describe the appearance of displayed text") is not among them: its settings serve readers
  whose need is not sight. A feature is active as reading `pnp-sets` decides. So `<Item>` leaves `qti-unselected-hidden` off
  a Graphic Gap Match's root for a candidate whose supports show any of the three (`carriedClass` in
  `#plate/vocabulary.ts`), and keeps it for every other candidate. Hotspot's and Hot Text's sections of the same
  class (1.2.5.1, 1.2.6.3) say nothing of the PNP, so plate keeps the class on them as written. This binds plate,
  which reads a PNP and writes the class onto the island's root; pantry stores `class` as written and reads no PNP.
  This is not a case of documents in conflict: the vocabulary leaves "low-vision indications" undefined, and this
  reading defines it from the AfA PNP's own feature descriptions. (Decided 2026-11-15 by lane E1 at the Mind's
  direction: main assigned E1 the qti-unselected-hidden low-vision rule and asked for a reading where no PNP feature
  maps cleanly.)

- [`extended-text-min-strings`] **An extended-text interaction bound to a response that is not a container, of `single` or `record` cardinality,
  has a `min-strings` of 0 or 1.** The information model says of `min-strings`: "The min-strings attribute specifies
  the minimum number separate (non-empty) strings required from the candidate to form a valid response. If
  min-strings is 0 then the candidate is not required to enter any strings at all. min-strings must be less than or
  equal to the limit imposed by max-strings. If the interaction is not bound to a container then there is a special
  case in which min-strings may be 1. In this case the candidate must enter a non-empty string to form a valid
  response." (section 5.48.7, Table 5.48.7). It says of `max-strings`: "The max-strings characteristic is required
  when the interaction is bound to a response variable that is a container. A Delivery Engine must use the value of
  this attribute to control the maximum number of separate strings accepted from the candidate." (section 5.48.6). A
  response that is not a container holds one string, so its limit is one, and the special case names 1 as the one
  value above 0 such an interaction may take. The XSD types `min-strings` `xs:nonNegativeInteger` with `default="0"`
  (`imsqti_asiv3p0p1_v1p0.xsd` line 27163) and states no bound, so a document with `min-strings="2"` on a `single`
  binding is schema-valid. The information model's sentence is the stricter source and holds (reading `binding-and-count-sentences`: "The
  information model's binding and count sentences that no other reading restates hold as written"). Such an
  interaction can never be answered: under `validate-responses` every response has at most one string, fewer than it
  asks. So `open` refuses it under `count-range`, as reading `least-at-most-most` refuses a least above its most, and pantry refuses it
  under the same law. This changes acceptance: a document that was accepted is refused. In the 1EdTech corpus, the
  one `min-strings` on a non-container binding is `min-strings="1"` on a `single` string
  (`qtiv3-examples/packaging/sharedStimulus/exemplar06.xml`), which stays valid, so no verdict moves. Cameron's items
  hold no extended-text interaction. This binds pantry and plate alike. This is not a case of documents in conflict:
  the XSD states no bound, and the information model states one. (Decided 2026-11-15 by lane R0-INTERACT under
  Bjorn's standing ruling that the specification wins, survey row RQ-p, INT#49.)

- [`slider-step`] **A slider interaction bound to a `float` response that writes no `step` moves on an approximately continuous
  scale; one bound to an `integer` response that writes none moves in steps of 1.** The information model's table for
  `step` reads "Default = "1.0"" (section 5.134.3, Table 5.134.3), and the ASI XSD declares `<xs:attribute
     name="step" use="optional" default="1.0" type="NonNegativeDoubleDType" />` on `SliderInteractionDType`
  (`imsqti_asiv3p0p1_v1p0.xsd` line 31990). The same table's description says: "The steps that
  the control moves in. For example, if the lower-bound and upper-bound are [0,10] and step is 2 then the response
  would be constrained to the set of values {0,2,4,6,8,10}. If the response variable is bound to an integer, and the
  step attribute is not declared, the default step is 1. If the response variable is bound to a float, and the step
  attribute is not declared, the slider is assumed to operate on an approximately continuous scale." The description
  names the case an unwritten `step` is, and gives it a meaning per base type. A default of 1.0 would leave its float
  sentence nothing to apply to. So this follows the information model's description and sets aside the XSD default
  and the attribute table that matches it, as reading `match-table-target-value` does for `target-value`, under the rule that the information
  model wins over the XSD where QTI's own documents conflict. Under a float binding, a response between two multiples
  of 1.0 is on the scale and no step refuses it. A written `step="1.0"` steps by 1.0. Plate's Slider reads it so
  already (`#plate/interactions/slider.ts`), so no code changes and no verdict or score moves. In the 1EdTech corpus,
  both sliders bind integer responses (`QTI3_BPIG_Examples/items/slider-1.xml`, and
  `qtiv3-examples/packaging/items/slider.xml`, which writes `step="1"`). Cameron's items hold no slider. pantry
  stores `step` as written. This binds pantry and plate alike. This is a case of documents in conflict: the
  information model's description is followed, and its table's default and the XSD's are set aside. (Decided
  2026-11-15 by lane R0-INTERACT under Bjorn's standing ruling that the specification wins, survey row RQ-p, INT#50.)

- [`response-limits`] **A response past a limit on what the candidate is allowed to give is refused whatever `validate-responses` says;
  `validate-responses` decides only whether a response that misses what a valid response requires is refused.** The
  information model defines the response `validate-responses` governs: "This attribute controls the behaviour of
  delivery engines when the candidate submits an invalid response. An invalid response is defined to be a response
  which does not satisfy the constraints imposed by the interaction with which it is associated (see interaction for
  more information). When validate-responses is turned on (true) then the candidates are not allowed to submit the
  item until they have provided valid responses for all interactions. When turned off (false) invalid responses may
  be accepted by the system" (section 7.19.7, ItemSessionControl's `validate-responses`). Its interactions word two
  kinds of limit apart. One bounds what the candidate may give at all: a Choice's task is "to select one or more of
  the choices, up to a maximum of max-choices" (5.30), its `max-choices` is "The maximum number of choices that the
  candidate is allowed to select. If max-choices is 0 then there is no restriction" (5.30.2), an Inline Choice's task
  is "to select one of the choices" (5.74), and of an Extended Text's `max-strings` "A Delivery Engine must use the
  value of this attribute to control the maximum number of separate strings accepted from the candidate" (5.48.6).
  The other states what a valid response needs: `min-choices` is "The minimum number of choices that the candidate is
  required to select to form a valid response" (5.30.3), and `min-strings` "the minimum number separate (non-empty)
  strings required from the candidate to form a valid response" (5.48.7). With `validate-responses` false the
  information model permits a delivery to accept an invalid response ("may be accepted") and obliges none to. So
  plate reads the first kind as tier (a): a response no interaction's controls let the candidate give, an identifier
  no presented choice carries, a choice selected twice, more choices than a nonzero `max-choices` or more strings
  than a nonzero `max-strings`, is refused under either setting. `checkResponses` gives its message whatever
  `configuration.validateResponses` says, and `score` refuses it with `ResponsesRefused` and records nothing, so no
  response processing ever reads such a value. The second kind is tier (b), judged only under `validateResponses`
  (`min-choices`, `min-strings`, `pattern-mask`). Each module kind's own tier (a) limits are settled by its kind's
  readings (`associate-pairs`, `media-plays-non-negative`, `media-max-plays`, `max-associations`). The page's controls never post past a tier (a) limit, so a refusal answers a post no
  candidate made through the page. This binds plate alone: pantry stores no response. This is not a case of documents
  in conflict. (Decided 2026-11-15 by lane R0-SCORE under Bjorn's standing ruling that the specification wins, survey
  row PAY Q5, part of RQ-s.)

- [`version-default`] **Withdrawn.** It read which version a document that states none is judged as. pantry and plate hold one grammar,
  QTI 3.0.1's, and judge every document by it.

- [`lookup-outcome-table`] **A `qti-lookup-outcome-value` names an outcome whose declaration holds a `qti-match-table` or a
  `qti-interpolation-table`, so a lookup of the built-in `completionStatus` is refused.** The information model says
  "The lookupOutcomeValue rule sets the value of an outcome variable to the value obtained by looking up the value of
  the associated expression in the lookupTable associated with the outcome's declaration" (section 5.87,
  LookupOutcomeValue). The built-in outcome `completionStatus` "is declared implicitly and must not appear in an
  outcome declaration" (section 2.2.2.3), so it has no declaration and no lookup table, and a lookup of it has
  nothing to look the value up in. This is the case reading `test-prefixed-response-reads` settles for a mapping of a built-in response, which
  "has no declaration, so no mapping ... has been declared". Plate refuses it as `template-requirements`, with
  `child` naming both tables, as it already refuses a lookup of a declared outcome that holds neither. This changes
  acceptance: a lookup of `completionStatus` was accepted. No corpus document holds one. Pantry refuses both under
  "Lookup type", over `VariableRef` and `PlacedVariableRef` (`src/qti/expressions.ts`): a declared outcome with no
  table as it did already, and a built-in one, which has no declaration. This binds pantry and plate alike. This is
  not a case of documents in conflict. (Decided 2026-11-15 by lane R0-VALIDATE under Bjorn's standing ruling that the
  specification wins, survey row RQ-l, VR#4.)

- [`template-rules`] **A built-in response-processing template is held to what its published rules read, the Common Cartridge templates
  as the three canonical ones.** Reading `built-in-templates` makes six templates built in, `match_correct`, `map_response`,
  `map_response_point`, `CC2_match`, `CC2_match_basic` and `CC2_map_response`, and plate "holds each template's
  rules, taken from its published file". The published `CC2_map_response` runs `<qti-map-response
     identifier="RESPONSE"/>`, as `map_response` does, and sets `FEEDBACK` and reads `MAXSCORE` besides; `CC2_match` and
  `CC2_match_basic` read `qti-correct` of `RESPONSE`, as `match_correct` does, and `CC2_match_basic` sets
  `FEEDBACKBASIC` and reads `MAXSCORE`. The information model lists each Common Cartridge template under the
  canonical one it varies, with that one's needs: under MATCH CORRECT, "A response variable with called RESPONSE must
  have been declared and have an associated correct value. Similarly, the outcome variable SCORE must also have been
  declared", beside the URLs of `CC2_match_basic` and `CC2_match`; under MAP RESPONSE, "Both variables must have been
  declared and RESPONSE must have an associated mapping", beside the URL of `CC2_map_response` (section 2.5.1,
  Response Processing Templates, which also says "a template file can be parsed directly while processing the
  assessmentItem that refers to it"). Section 2 is not normative, so its needs decide nothing (reading
  `template-declares-variables`, which supersedes this reading's first statement of them): a template's rules run as
  the item's, so an item that names a `CC2_*` template is held, as one that names a canonical template is, to what
  its own published rules read and set, the variables they read and set declared and a `RESPONSE` that
  `qti-map-response` maps holding a mapping, and to nothing more: no template needs a correct response, and
  `map_response_point` needs no area mapping. Plate once held only the three canonical templates to §2.5.1's needs
  and let any `CC2_*` template pass, so a `CC2_map_response` item whose `RESPONSE` holds no mapping was accepted while
  the same item under `map_response` was refused; such an item is refused under either. In the corpus, the 10 `ccPackage` items that name
  a `CC2_*` template each declare `RESPONSE` with its correct response or mapping, `SCORE`, `MAXSCORE` and the
  `FEEDBACK` outcomes, so no verdict moves. This binds pantry and plate alike, as reading
  `template-declares-variables` does. This is not a case of documents in conflict. (Decided 2026-11-15 by lane
  R0-VALIDATE under Bjorn's standing ruling that the specification wins, survey row RQ-l, VR#5; reconciled 2026-12-08
  with reading `template-declares-variables`, DECISIONS 56 and 60.)

- [`weight-identifier-placement`] **A `qti-variable` that writes `weight-identifier` stands only in a test's outcome processing.** The information
  model says of `weight-identifier`: "An optional weighting to be applied to the value of the variable. Weights are
  defined only in the test context (and hence only in outcomes processing) and only when the item identifier
  prefixing technique (see above) is being used to look up the value of an item variable" (section 7.47.2, Variable).
  So a weighted `qti-variable` in an item, in its response or template processing or anywhere else, is refused as
  `expression-placement` at its `weight-identifier`, as reading `outcome-only-expressions` refuses the eight outcome-only expressions there.
  Plate already refused each, citing reading `outcome-only-expressions`, whose text names only the eight expressions; this reading states the
  refusal, and plate cites it. It moves no verdict in plate. Pantry, which accepted each, refuses each under "Outcome
  only" (rule `outcome-only`), its containment of `WeightedVariable` in the outcome-language expressions (`src/qti/queries.ts`).
  The corpus's two weighted variables stand in tests' outcome processing (`rtest02.xml`,
  `test_package_minfiles/example/rtest.xml`), so no verdict moves. This binds pantry and plate alike. This is not a
  case of documents in conflict. (Decided 2026-11-15 by lane R0-VALIDATE under Bjorn's standing ruling that the
  specification wins, survey row RQ-l, VR#6.) The sentence's second half, "only when the item identifier prefixing
  technique ... is being used", binds a test's
  weighted `qti-variable` to a reading through an item ref: "Weighted variable" refuses one whose name resolves only
  unsplit, to a variable of the test, or to a part's or section's `duration` (`PlacedWeightedVariable` into
  `ItemScopedReading`, `src/qti/overlay-queries/readings.ts`). (Amended 2026-11-20 by lane IMPL-TESTS.)

- [`shared-vocabulary-data-attributes`] **QTI's shared-vocabulary data attributes, `data-qti-aria-*` and `data-qti-a11y-content-role`, are an author's, and
  plate keeps them.** The shared vocabulary says of `data-qti-aria-*`: "This custom attribute is a backup for
  instances where the QTI element does not support the use of ARIA attributes (but does support data-attributes), or
  where the QTI version may lag behind the W3C's updated versions of WAI-ARIA, or to implement proposed ARIA
  attributes for upcoming releases of WAI-ARIA. To use this shared vocabulary, use the "data-qti-aria-" prefix, then
  add the new ARIA attribute name to the custom attribute" (QTI 3.0 Shared Vocabulary, section 1.1.1.4,
  Data-attribute = data-qti-aria-*). Of `data-qti-a11y-content-role` it says: "This custom attribute is used to
  provide semantic indicators for accessibility specific content", and it gives the values
  `screen-reader-orientation` and `long-description`. Objects with `long-description` "are referenced via
  aria-describedBy or data-qti-aria-details" (section 1.1.1.5, Data-attribute = data-qti-a11y-content-role). Both are
  author content that QTI itself defines. The ASI XSD declares neither, and its attribute wildcard admits them as it
  admits any `data-*`.

  Plate reserves the `data-qti-` prefix for its own markers (Bjorn's ruling of 2026-11-10 on author `data-*`). So
  securing removed both attributes and marked each `attribute:<name>`, which left an accessible item without the
  accessibility content its author wrote. Plate writes no `data-qti-*` name of its own. A scan of `src/ui/**` finds
  none; `data-qti-suppress-tts` is the XSD's and is kept where the XSD declares it.

  So plate's reservation leaves out QTI's own shared vocabulary. An author's `data-qti-aria-<name>`, with any ARIA
  name in `data-*`'s form, and `data-qti-a11y-content-role` stay on their element, and securing does not mark them.
  Every other `data-qti-*` name stays reserved, as the ruling gives it.

  This changes verdicts. An item whose only unsupported features were these attributes goes from
  `accepted-with-unsupported` to `accepted`, and nothing that was accepted is refused. No corpus item carries either
  attribute (the corpus's only `data-qti-*` name is `data-qti-suppress-tts`, 11 times), so no corpus verdict moves.
  Pantry admits and stores every `data-*` the wildcard admits, so the two agree. Whether the shell writes
  `data-qti-aria-<name>` to the page as `aria-<name>` is the UI's question, not this reading's. This binds plate.
  This is not a case of documents in conflict. (Decided 2026-11-15 by lane R1-VERDICT under Bjorn's standing ruling
  that the specification wins, survey row RQ-r, VV Vc6.)

- [`pci-module-locations`] **A PCI's module locations are file references: a `qti-interaction-module`'s `primary-path` and `fallback-path`
  name the file at their path with `.js` appended, unless the path already ends in `.js`. These two and
  `qti-interaction-modules`' `primary-configuration` and `secondary-configuration` all resolve against the content
  package's root, not against their item's directory or an `xml:base`.**

  The information model types each of the four as `AnyURI`.
  - `primary-path` "provides the primary location from which to load the Javascript module" (section 7.17.2,
    InteractionModule).
  - `fallback-path` "provides the location from which to load the Javascript module if the module can't be loaded
    from the primary location" (section 7.17.3).
  - Each configuration attribute "Provides a URL which is a reference to a JSON configuration file which describes
    the PCI module configuration to use for this interaction instance. Relative URLs indicate relative paths in the
    QTI content package" (sections 5.77.1 and 5.77.2, InteractionModules; `info301.txt` lines 32183 and 32220).

  The implementation guide sets both the extension and the base.
  - **The extension.** Section 3.7.12.2 says: "The paths object provides a collection of AMD module name to URL
    mappings. The path supplied should not contain a file extension." Section 3.7.12.4, for `"exampleLikertScale":
    "modules/likert"`, says the delivery engine "will attempt to dynamically load "modules/likert.js" from the QTI
    content package". Appendix D says: "The URL should not include the file extension, '.js' will be assumed"
    (`impl.txt` lines 7784, 7845 and 15961).
  - **The base.** Section 3.7.12.2 says: "If the location starts with a protocol (e.g. https://) then the module
    should be fetched from that location. Otherwise it should be assumed to be a QTI content package relative path."
    It also says the engine "would first read the module resolution configuration from "<content package base
    href>/modules/module_resolution.js"" (`impl.txt` lines 7786 and 7792). Section 3.7.12.1 puts that file "in the
    QTI content package which defines the item in a directory called "modules"".

  So the file a module location names is its path with `.js` appended, resolved against the package root, the
  manifest's directory. The value's other pieces (whitespace, query and fragment) are read as reading `href-resolution` reads any
  href. The guide says the path "should not" carry the extension, which is a recommendation, not a requirement, so a
  path that already ends in `.js` names that file. This is how the corpus writes its locations: `pci_item_examples`
  writes `primary-path="modules/lib/eve.js"` and `fallback-path="modules/shading.js"`, and its manifest lists exactly
  `modules/lib/eve.js` and `modules/shading.js`. Plate's resolver reads the extension this way
  (`#plate/pci/resolve.ts`, R1, `scriptLocationOf`): it appends `.js` to the location's path, before its query and
  fragment, unless the file that path names, resolved and percent-decoded, already ends in `.js`, so
  `modules/a?v=1` and `modules/a%2Ejs` both name `modules/a.js`, as the importer resolves them; a path whose last
  segment is a dot segment names a directory, so its `.js` names a file of it, `modules/b/..` naming `modules/.js`.
  (Amended 2026-11-25 by lane MODULE-HELD: plate appended `.js` to the whole written value, so a query, a fragment,
  an encoded `.js` or a final dot segment named another file than the importer's.)

  `primary-path` and `fallback-path` join reading `file-references`'s census and leave its "Left out" list. The two configuration
  attributes are already in the census, and now resolve against the package root too. Reading `file-references`'s rule then holds
  all four like any other file reference: a location that resolves within the package names a file the manifest
  describes (IMS Content Packaging 1.2, InterchangePackage (d)). One with a scheme
  (`https://code.jquery.com/jquery-2.2.3.min`) is external.

  This reading covers only the attributes an item writes. The census does not read the module locations inside a
  configuration file, which are JSON in a package file, and a `module` attribute names a module id, not a location.
  Nor does it read the configurations' defaults (`modules/module_resolution.js` and
  `modules/fallback_module_resolution.js`) where an item writes no configuration attribute.

  Corpus: every PCI item stands at its package root, so the base moves no verdict. `pci_item_examples` stays refused:
  reading `pci-secondary-configuration` already refuses its `fallback-configuration`, and its `primary-path` values `modules/shadingXX.js`,
  `modules/shading_depsXX.js` and `modules/lib/raphael.js` name no file the package holds (its manifest lists
  `modules/lib/raphael.js`, and its zip holds no such file). `pci_simple_example` writes no module location and stays
  accepted. This binds pantry and plate alike. This is not a case of documents in conflict. (Decided 2026-11-15 by
  lane P-SCHEMA under Bjorn's standing ruling that the specification wins, survey row RQ-t, from QAPP-PCI's open on
  the path base.)
  Amended 2026-12-15 by Bjorn's ruling ("Only reviewed digest-pinned, approved hosted modules may use our media
  origin. A signed URL alone never grants executable trust. No third-party runtime downloads"): the guide's "If the
  location starts with a protocol (e.g. https://) then the module should be fetched from that location" is read
  under its own "A delivery engine MAY apply security rules to the URLs from which it will load Javascript files"
  (section 3.7.12.2), so a module location or a configuration with a scheme or a leading `/` names no file and is
  refused (`pci-module-location`), the exemption of QTI-service's ruling of 2026-12-11 for `https` locations ending;
  a module hosted in the media store is written as the package path `media/<sha256>.js`. The rule is stated once, in
  `@qti-pie/crust/pci.ts`, which admission (`#qti/import/admit.ts`) and plate's frame host (`#plate/pci/resolve.ts`)
  both call, each held to the conformance cases of `@qti-pie/crust/test/pci-conformance.ts`.

- [`param-variable-containers`] **A `param-variable` template variable of a container cardinality passes its members joined by `;`, and one holding
  NULL passes the empty string.** The information model's Param `value` says how a single value of each base type
  converts: "Numeric types are converted to strings using the "%i" or "%G" formats as appropriate (see
  printedVariable for a discussion of numeric formatting)", and so on through "Values of base-type file cannot be
  used in parameter expansion" (section 7.29.2, Param). TemplateDeclaration's `param-variable` says only that it
  "determines whether or not the template variable's value should be substituted for object parameter values that
  match its name" (section 5.151.4). Neither gives a form for a container or for NULL. Plate reads the gap by the
  printed variable, which the Param text itself points to and which is the one place the information model writes a
  template value as text. For a container it says "an ordered list of the values within the container is printed,
  delimited by the string value of the delimiter attribute", and of `delimiter` it says "";" is default when
  delimiter is not declared" (section 7.30.12, PrintedVariable). For NULL it says "If the variable's value is NULL
  then the element is ignored", so nothing prints. So a container passes its members joined by `;`, each converted as
  the Param text converts a single value of its base type, and NULL passes `value=""`. It moves no verdict and no
  score: it decides only the text an `object`'s `param` passes. This binds plate only. Pantry stores a `param`'s
  `value` as written and expands no template variable. This is not a case of documents in conflict. (Decided
  2026-11-15 by lane R2-CONTRACT, survey row PAY D5; the information model is silent, so this fills the gap by the
  printed variable's rule.)

- [`media-unplayed`] **A Media interaction whose media is never played leaves its response where the attempt started it: at its default,
  else NULL, never at 0.** The information model says the interaction "allows the number of times the media object
  was experienced to be reported in the value of the associated response variable, which must be of base-type integer
  and single cardinality" (5.92). It gives no value for a media that was never played, as it does for an End Attempt,
  whose response "is set to 'false'" when "response processing is invoked in any other way", and of which "The
  default value of the response variable is always ignored" (5.45). So the general rule of response variables
  governs: "Their values are always initialized to NULL (no value) regardless of whether or not a default value is
  given in the declaration. A response variable with a NULL value indicates that the candidate has not offered a
  response, either because they have not attempted the item at all or because they have attempted it and chosen not
  to provide a response. If a default value has been provided for a response variable then the variable is set to
  this value at the start of the first attempt" (2.2.2.2), and reading `response-default` starts the response at its default. The
  definition of a skipped item agrees: "An item is defined to be skipped if the candidate has not provided any
  response. In other words, all response variables are submitted with their default value or are NULL" (7.19.6,
  `allow-skipping`). A 0 that no play reported would make an untouched Media item one the candidate responded to. So
  plate's Media island posts nothing until the first counted play (`#plate/ui/player/player.tsx`), and the Media module
  gives no `absentValue` (`#plate/interactions/media.ts`), so its response starts NULL (`startingResponses`), and
  response processing reads NULL. Validation is apart: reading `media-no-play` judges `min-plays` with NULL as no play, so under
  `validateResponses` a NULL response is still refused when `min-plays` is above 0. It moves no verdict and no score:
  plate already reads so. This binds plate alone: pantry stores no response. This is not a case of documents in
  conflict. (Decided 2026-11-15 by lane R2-MODEL, survey row INT#33, which asked whether a never-played Media's
  response is 0 or NULL; the information model is silent for Media, so the general rule of 2.2.2.2 fills it.)

- [`end-attempt-count`] **An End Attempt's `count-attempt` decides only whether the attempt the candidate ends through it counts: true or
  absent, it counts as every attempt does; false, `numAttempts` stays where it was.** Reading `count-attempt-boolean` reads the attribute
  as the boolean its types give. The information model's description is "Defines the number of attempts that a user
  can make using the 'endAttemptInteraction' mechanism (this can be used to limit the number of hints, etc.)"
  (5.45.3), with multiplicity [0..1] and no default, and the XSD declares `<xs:attribute name="count-attempt"
     use="optional" type="xs:boolean" />`, with no default either (`imsqti_asiv3p0p1_v1p0.xsd` line 26930). As a
  boolean, the description's purpose reads one way: an End Attempt written `false`, such as a hint button, ends an
  attempt without spending one. Where the attribute is absent nothing sets the attempt apart, so the general rule of
  `numAttempts` holds: "The value defaults to '0' initially and then increases by '1' at the start of each attempt"
  (2.2.2.2). A submission that does not press the button is no use of "the 'endAttemptInteraction' mechanism", so it
  counts whatever `count-attempt` says. The response keeps the interaction's own rule: "If the candidate invokes
  response processing using an endAttemptInteraction then the associated response variable is set to 'true'. If
  response processing is invoked in any other way, either through a different endAttemptInteraction or through the
  default method for the delivery engine, then the associated response variable is set to 'false'" (5.45). So plate
  reads `count-attempt` as `xs:boolean`, true when absent (`#plate/interactions/end-attempt.ts`), and
  `@qti-pie/processing` counts an attempt unless an End Attempt written `false` set its response to the button's
  `true`, keeping `numAttempts` where it was (`countsAttempt`, `#processing/session.ts`). It moves no verdict and no
  score. This binds plate, which reads the attribute, and `@qti-pie/processing`, which counts the attempt: pantry
  stores `count-attempt` as written and runs no attempt. This is not a case of
  documents in conflict. (Decided 2026-11-15 by lane R2-MODEL; neither the information model nor the XSD gives a
  default, so an absent attribute takes the general rule of 2.2.2.2.) Amended 2026-12-08 by lane FX-LEDGER (Neon
  round 3, ledger-core a5a): since one press sets every other End Attempt's response false, no submission holds two
  of them true, and one that did would be counted or not by which button was read; so `@qti-pie/processing`'s
  admission refuses an answer holding more than one shown End Attempt response true, a tier (a) refusal
  (`endAttemptMany`, `packages/processing/src/admission.ts`) whatever `validate-responses` says, at each one true.

- [`numeric-outcome-default`] **A numeric outcome with no default starts at 0 only when its cardinality is single; a numeric container starts
  NULL.** The information model says: "If no default value is given in the declaration then the outcome variable is
  initialized to NULL unless the outcome is of a numeric type (integer or float) in which case it is initialized to
  0" (2.2.2.3). The 0 it gives is one value, and a container's value is a list: "A container contains a list of
  values, this list may be empty in which case it is treated as NULL" (8.16, CardinalityEnum), and "Empty containers
  and empty strings are always treated as NULL values" (2.2.2). A `multiple` or `ordered` outcome started as a
  container holding one 0 would hold a member no declaration and no processing wrote, and a `record` outcome has no
  base type, so no numeric type. So plate reads the sentence for a single outcome: `startingValue` gives the declared
  default, else 0 for a single integer or float, else NULL (`#plate/model/record.ts`), and an item's and a test's
  outcomes start alike, so the record and the results report read the same value. It moves no verdict and no score:
  plate already reads so. This binds plate alone: pantry stores an outcome declaration as written and runs no
  processing. This is not a case of documents in conflict. (Decided 2026-11-15 by lane R2-MODEL, survey row MI#28;
  the sentence names no cardinality, and this fills the gap by what a container's value is.)

- [`math-variable`] **A `math-variable` template variable replaces each MathML `mi` and `ci` whose content is its identifier by an `mn`
  or a `cn` holding its value, written as a printed variable with no `format` writes it; the token keeps its
  attributes, NULL leaves it empty, and a token the values cannot give stays as written.** The information model
  says: "If mathVariable is set in a template variable's declaration then all instances of 'mi' and 'ci' that match
  the name of the template variable must be replaced by 'mn' and 'cn' respectively with the template variable's value
  as their content" (section 2.3.3, MathML), and of `math-variable` that it "determines whether or not the template
  variable's value should be substituted for identifiers that match its name in MathML expressions" (section
  5.151.5). A token matches by its content without the whitespace at its ends, which MathML strips: "All whitespace
  at the beginning and end of the content is removed" (MathML 3, section 2.1.7). Neither text gives the value's
  written form, so plate writes it as reading `param-variable-containers` writes a `param-variable` value, by the printed variable, the one
  place the information model writes a template value as text: a number with no `format`, a container's members
  joined by `;`, since "";" is default when delimiter is not declared" (section 7.30.12), and NULL as nothing, since
  "If the variable's value is NULL then the element is ignored" (section 7.30). The replacing `mn` or `cn` keeps the
  token's attributes, which the replacement sentence does not touch. When the redaction has no values of the
  variable, as for an item whose template processing runs shown with no record, the token stays as written: MathML
  holds no place for the notice a printed variable is withheld behind. So the MathML module's `redact` replaces each
  such token (`substituted` in `#plate/content/mathml.ts`), through the text the redaction's kit gives (`mathText`,
  `#plate/content/contract.ts`), which the print walk writes within the output budget as it writes a printed variable
  (`mathValueOf` and `mathText` in `#plate/redact/print.ts`, `contentKit` in `#plate/redact/walk.ts`). It moves no
  verdict and no score: it decides only the MathML a page shows. Before it, plate showed the variable's name, such as
  `CALC0` in `QTI3_BPIG_Examples/items/mc_calc3.xml`, with no mark. This binds plate only. Pantry stores
  `math-variable` and the MathML as written and expands no template variable. This is not a case of documents in
  conflict. (Decided 2026-11-15 by lane R2-MODEL, survey row MI#3; the information model gives no written form for
  the value, so this fills the gap by the printed variable's rule, as reading `param-variable-containers` does.)

- [`mapping-bounds`] **A mapping's `lower-bound` and `upper-bound` hold the sum a container maps to, and a single response maps to its
  entry's value, unbounded.** The information model says of the map response expression: "If the response variable
  has single cardinality then the value returned is simply the mapped target value from the map. If the response
  variable has multiple or ordered cardinality then the value returned is the sum of the mapped target values"
  (section 2.11.1.5), and of the bounds: "The lower bound for the result of mapping a container. If unspecified there
  is no lower-bound." and "The upper bound for the result of mapping a container. If unspecified there is no
  upper-bound." (sections 5.88.1 and 5.88.2, Mapping). An area mapping's "attributes have the same meaning as the
  similarly named attributes on mapping" (section 5.5, AreaMapping), and the map response point expression's
  "transformation is similar to qti-map-response" (section 2.11.1.6). The XSD's `MappingDType` documentation repeats
  "When mapping containers the result is the sum of the mapped values from the target set". So `lower-bound` and
  `upper-bound` clamp the sum a `multiple` or `ordered` response maps to, its NULL's 0 included, and a `single`
  response's value is its entry's `mapped-value`, or the `default-value`, as written. A NULL single response, which
  maps no value, gives 0, as before, and is not clamped. This narrows reading `area-mapping`'s "The sum is then held to
  `lower-bound` and `upper-bound`" to a container's sum. `@qti-pie/processing` maps so (`mappedResponseOf` and
  `mappedPointsOf` hold only a container's sum to the bounds, through `bounded`, in `#processing/operators/mapping.ts`).
  This changed scores when plate's deleted engine adopted it: a single response whose entry's value, or the
  `default-value`, falls outside the bounds had kept its clamped value. No corpus item is affected. This binds
  `@qti-pie/processing`, which scores; pantry stores the bounds as written and scores nothing. This is not a case of documents in conflict. (Decided 2026-11-15 by lane R3-ENGINE, survey rows RQ-d and
  EX#20, R4 gap 8.)

  A mapping need not write its bounds, and the scoring law reads an absent one as no bound, then holds the values the
  mapping can give within [0, the item's maximum]. Both bounds are optional, of multiplicity [0..1], and "If
  unspecified there is no lower-bound" and "If unspecified there is no upper-bound" (sections 5.88.1 and 5.88.2);
  `default-value` is "the default value from the target set to be used when no explicit mapping for a source value
  is given", default 0 (section 5.88.3); and "If a container contains multiple instances of the same value then that
  value is counted once only. To continue the example above {B,B,C} would still map to 1.5 and not 2.5" (section
  2.11.1.5). So a container's sum adds each distinct value's mapped value once, a value no entry maps adding
  `default-value` once, whether the container is `multiple` or `ordered`. Each entry is reached at most once where
  the response's distinctness is the entry's matching, as it is for every base type but `string`: an integer, a
  float (`-0` is `0`, NaN matches nothing), a pair in either order, a directed pair and a point are distinct exactly
  where no entry tells them apart. A string entry that is not case-sensitive, its default (section 7.21.3), matches
  every case form of its key, and `York` and `YORK` are two distinct values, so it is reached once for each case
  form the response holds, as `default-value` is once for each distinct value no entry maps. So the bound a mapping
  meets depends on the response's values as well as on its entries, and the alphatest content lane's proposal, an
  absent upper bound taken as the sum of the positive entries and an absent lower bound as the least of 0, the
  default and the sum of the negative entries, holds only where the default is 0 and no string entry folds case.
  Processing proves the range from what the item says (`mappedRangeOf`, `#processing/compile/mapped-range.ts`):
  where the response's one interaction presents its values (a Choice's, Hotspot's, Hottext's, Order's or Inline
  Choice's choices, a Graphic Order's areas, the pairs of an Associate's choices or a Graphic Associate's areas, the
  directed pairs of a Match's sources and targets, a Gap Match's sources and gaps or a Graphic Gap Match's choices
  and areas), each presented value maps once by its entry or the default, and a response holds at most its
  `max-choices` or `max-associations` of them where above 0 ("If max-choices is 0 then there is no restriction",
  section 5.30.2), since admission refuses any other response (reading `response-limits`); the extremes are the sums
  of the most positive and the most negative values it can hold, exactly. Elsewhere the values are open: each entry
  an earlier one does not shadow is reached once, the default and a case-folding string entry as often as the
  response holds values, which a Select Point's or Position Object's `max-choices` above 0 limits and nothing else
  does; an area mapping maps each area once and its default once for each distinct point in no area (reading
  `area-mapping`). A container's range is then held to the bounds it writes, and a single response's is not; a
  `min-choices` narrows no extreme, since a response that misses it may be accepted. An item whose range leaves [0,
  maximum] is refused as `undeclared-scoring`, its detail naming the response, the range and, where an extreme is
  endless, that nothing limits how many values the response holds. So a Choice's multiple response mapped by
  non-negative entries with `default-value` 0 and no bounds, its most `max-choices` entries summing to at most
  SCORE's `normal-maximum`, is admitted, as is a negative default no presented choice is left to reach; a Portable
  Custom interaction's container with a default other than 0 and no bound on that side is refused. A mapping a
  response can reach a `mapped-value` of NaN through, or of `INF` and `-INF` both, maps it to NaN, which no bound
  holds, and is refused. This admits items the law refused, among them an Inline Choice's or a Choice's single
  response whose default no choice is left to reach, and newly refuses only a container bounded within [0, maximum]
  whose sum can be NaN, which the law admitted and which scored NaN. Plate's and processing's scores do not change. This binds processing's scoring law; pantry stores the mapping as
  written. This is not a case of documents in conflict. (Decided 2026-12-09 by lane MAPPING-BOUNDS, on the alphatest
  content lane's defect report.)

- [`infinite-rounding-operand`] **An infinite operand of `qti-round`, `qti-truncate`, or a `qti-math-operator` `floor` or `ceil` gives the integer
  NULL.** The information model says of `qti-round` "The result is a value of base-type integer formed by rounding
  the value of the sub-expression ... If the sub-expression is INF, then the result is INF. If the sub-expression is
  -INF, then the result is -INF" (section 2.11.3.37), of `qti-truncate` the same (section 2.11.3.38), and of `floor`
  and `ceil` "If the argument is INF, then the result is INF. If the argument is -INF, then the result is -INF" while
  "The result is a single float, except for the functions signum, floor and ceil, which return a single integer"
  (Table 8.21, MathOperatorNameEnum; section 2.11.3.39). The integer base type holds no infinity: "The set of integer
  values is the same as the set of values defined by the integer primitiveType" (Table 8.13, BaseTypeEnum), and
  reading `integer-unbounded` never stores an integer as an infinity. So the two sentences cannot both hold: a result of base type
  integer cannot be INF. `@qti-pie/processing` keeps the base type, which every rule that reads the result is typed
  by, and gives NULL, the one value of the integer base type that is no number, as the same sentences give for NaN
  ("If the sub-expression is NaN, then the result is NULL"). It computes so (`roundOf` and `truncateOf` in
  `#processing/operators/arithmetic.ts`, `integral` in `#processing/operators/functions.ts`). It moves no verdict and
  no score. This binds `@qti-pie/processing`, which scores; pantry runs no processing. This is
  a case of documents in conflict, within the information model: the operator's result type against its result for an
  infinity, and the base type's value set decides. (Decided 2026-11-15 by lane R3-ENGINE, survey rows RQ-e and
  EX#19.)

- [`format-float-rounding`] **A `format` conversion of a float rounds the double's exact binary value, an exact tie to the even digit, as C's
  `printf` does; `power-form` rewrites the exponent of any printed float, under a `format` or in the default form;
  and the points the information model leaves open are filled as below.** The information model says the format
  conversion specifiers "are interpreted according to the C standard with the exception of i, which may be used to
  format numbers in bases other than 10 using the base attribute, and r/R which round to the number of significant
  figures given by the precision in the same way as g/G except that scientific format is only used if the requested
  number of significant figures is less than the number of digits to the left of the decimal point" (section 2.3.4).
  C's `printf` converts the value of its `double` argument, which is the double's exact binary value: ISO 9899 asks
  the e, f and g conversions to be "correctly rounded" (section 7.21.6.1), and under IEC 60559's default rounding
  direction, which its Annex F binds, that is to the nearest, a tie to the even digit. So `%.2f` of 2.675, whose
  double is 2.67499999999999982236431605997495353221893310546875, prints `2.67`; `%.0f` of 0.5 prints `0` and of 2.5
  prints `2`; `%.1f` of 0.25 prints `0.2`; `%.20f` of 0.1 prints `0.10000000000000000555`; and `%e` of 5e-324 prints
  `4.940656e-324`. Every row of the implementation guide's worked table (Appendix E, "Format Attribute of Printed
  Variable") prints the same either way. `qti-round-to` and `qti-equal-rounded` round the same exact binary value by
  their own rule, no printf conversion: the deciding digit of sections 2.11.3.43 and 2.11.3.4, read from the exact
  expansion ("If the deciding digit is 5 or greater, the nth digit is increased by 1"). So `qti-round-to` of 0.175 to
  2 decimal places, whose double is 0.174999999999999988897769753748434595763683319091796875, is 0.17, and of 0.125,
  an exact tie, 0.13; over a non-negative double that is ECMAScript's `toFixed`. (The round-to basis restated
  2026-11-20 from the shortest decimal by lane GRADING-SQL on the lead's ruling under Bjorn's bar: the grader is
  literal QTI on the binary64 value, reading `float-binary64`.)

  Of `power-form` the information model says "If the variable value is a float and powerForm is set to 'false', the
  variable will be rendered using the 'e' or 'E' format. If the powerform is set to 'true', the form "e+n" is changed
  to "x 10 to the power n"" (section 7.30.10). It names the form, not the conversion that wrote it, so with
  `power-form` true every exponent a float prints in is written `x 10 to the power n`: the default form's (`1e+21` as
  `1 x 10 to the power 21`) and a `%e`, `%E`, `%g`, `%G`, `%r` or `%R` conversion's (`%e` of 12345 as `1.234500 x 10
     to the power 4`), its power an integer with no `+` and no leading zero. It decides how an exponent is written,
  never whether one is: the first sentence describes a float in exponent form, and a fixed-form float prints as
  written.

  The information model leaves these open, and plate fills them so:
  - With no `format`, an integer prints its decimal digits and a float its shortest decimal, as reading `pattern-mask-numeric` writes
    one; `INF`, `-INF` and `NaN` by name.
  - A duration prints as a float of its seconds: "Variables of base-type duration are treated as floats, representing
    the duration in seconds" (section 7.30).
  - `index` counts the members of an `ordered` value from 1, as `qti-index` does ("The first value of a container has
    index 1", section 2.11.3.6); an index outside the container prints every member, as an unset index does ("if the
    attribute index is set, the single value corresponding to the indexed member is printed, otherwise an ordered
    list", section 7.30).
  - A `base` outside 2 to 36, which no digits write, converts in base 10.
  - A negative integer under `o`, `x` or `X`, which C reads as unsigned, prints `-` and its magnitude's digits: an
    unbounded integer (reading `integer-unbounded`) has no two's complement.
  - An infinity or NaN under `i`, `o`, `x` or `X` prints as C prints it under a floating conversion, `inf`, `-inf` or
    `nan`, in upper case under `X`.
  - A float under an integer conversion converts its exact value truncated toward zero, as C converts a `double` to
    an integer type (ISO 9899 section 6.3.1.4), so `%i` of 1e23 prints `99999999999999991611392`.

  Plate prints so (`formatPrinted` in `#plate/redact/format.ts`: `exactDecimal` gives a double's exact value,
  `rounded` rounds it ties to even, and `powerFormed` rewrites an exponent). This moves no verdict and no score: it
  changes only text a page shows. Before it, plate rounded the shortest decimal halves away from zero, so `%.2f` of
  2.675 printed `2.68`, padded past the shortest decimal with zeros, and applied `power-form` only with no `format`.
  This binds plate, which prints; pantry stores the attributes as written. This is not a case of documents in
  conflict: the information model defers the conversions to C and leaves the points above open. (Decided 2026-11-15
  by lane R3-ENGINE, survey rows RQ-f, EC A3, A4 and I1.)

- [`relative-equal-range`] **In `relative` mode a `qti-equal`'s range runs from `x − |x|·t0/100` to `x + |x|·t1/100`, so `t0` bounds it below
  and `t1` above whatever the sign of `x`.** The information model says "The tolerance consists of two positive
  numbers, t0 and t1, that define the lower and upper bounds. If only one value is given it is used for both. In
  absolute mode the result of the comparison is true if the value of the second expression, y is within the following
  range defined by the first value, x: x-t0,x+t1. In relative mode, t0 and t1 are treated as percentages and the
  following range is used instead: x*(1-t0/100),x*(1+t1/100)." (section 5.46.2), and that `include-lower-bound`
  "Controls whether or not the lower bound is included in the comparison" (section 5.46.3), `include-upper-bound` the
  upper (section 5.46.4). For `x ≥ 0` the written range is `[x − x·t0/100, x + x·t1/100]`. For `x < 0` its first end
  is the greater, so read as written `t0` would bound the range above and `t1` below, against the first sentence's
  "t0 and t1, that define the lower and upper bounds". `@qti-pie/processing` keeps the first sentence for every `x`: with x = −100,
  t0 = 10 and t1 = 20 the range is [−110, −80], where the written ends as a range would give [−120, −90]. The two
  agree when `t0` equals `t1`, as when one value is written. `include-lower-bound` closes the end `t0` gives, and
  `include-upper-bound` the end `t1` gives. `@qti-pie/processing` compares so (`withinTolerance` in
  `#processing/operators/comparison.ts`). It moves no verdict and no score. This binds `@qti-pie/processing`, which
  scores; pantry stores the tolerance as written. This is a case of documents in conflict, within the
  information model: the formula for a negative `x` against the sentence that gives `t0` the lower bound and `t1` the
  upper, and the sentence decides. (Decided 2026-11-15 by lane R3-ENGINE, survey rows RQ-g and EX#21.)

- [`engine-size-limit`] **A stated limit of the engine: a run that computes an integer of more than 1,000,000 bits, or a container of
  more than 1,000,000 values, fails, and the attempt it scores stays ungraded.** Reading `integer-unbounded` says "An
  integer has no largest or smallest value" and that a package "compares and computes integer results exactly",
  and reading `nothing-valid-refused` admits only stated limits. The
  information model bounds neither an integer nor a container. An item's processing can still ask for an integer or a
  container no host can hold: a rule that squares an outcome, run rule after rule, doubles its size each time, and a
  `qti-repeat` whose `number-repeats` is 2147483647 asks for 2^31 passes. So `@qti-pie/processing` states this limit,
  which reading `nothing-valid-refused` lists: the **computation bound** (`computation-bound`). A run that computes an
  integer past 1,000,000 bits (`integerBitBound`) or a container past 1,000,000 values (`containerMemberBound`, both
  in `#processing/run.ts`), or a drawing `qti-repeat` of more than 1,000,000 passes, fails with the failure
  `computation-bound`, a `Failed` result and never a thrown error (reading `failed-run-typed`), so the attempt it
  scores stays ungraded. It never gives NULL there. NULL is a QTI value,
  which a condition reads as false and a sum as nothing, so it would score the attempt as if the candidate had
  answered so, where QTI's integer is unbounded (Table A1.3, "Integer - the integer data-type (this is derived from
  the "decimal" data-type i.e. no decimal places)"). Its cause is the cost of scoring: an integer
  of 1,000,000 bits is 125 KB and a product of two takes milliseconds, so each bound keeps one processing run's
  memory and time bounded. No integer or container as written, as a literal, a declared default or a stored value, is
  held to it: it bounds only what processing computes, which reading `integer-unbounded`'s "computes integer results exactly" keeps
  below the bound. What would lift it is a processing budget in time and memory, given per run by the host, in place
  of the two sizes. No corpus item computes near either bound. It moves no verdict and no score. (Restated
  2026-11-20 under Bjorn's ruling "we follow the spec. mandate the spec compliant fix", SV-BOUND-01: the run aborts
  where it gave NULL. Bound to `@qti-pie/processing` 2026-12-08, plate's engine being deleted: the run fails as a
  typed result where the engine threw.) This binds `@qti-pie/processing`, which scores; pantry runs no processing.
  This is not a case of documents in conflict: the information model sets no bound, and this states one the engine
  needs. (Decided 2026-11-15 by lane
  R3-ENGINE, survey rows RQ-h and EX#22.)

- [`container-operands`] **A container built over a `qti-field-value` or a `qti-custom-operator` holds its operands' values, and one whose
  values differ in base type at run time is NULL.** The information model says of `qti-multiple` "Although the
  sub-expressions may be of any base-type they must all be of the same base-type. The result is a container with
  multiple cardinality containing the values of the sub-expressions ... All sub-expressions with NULL values are
  ignored. If no sub-expressions are given (or all are NULL) then the result is NULL." (section 2.11.3.8), of
  `qti-ordered` the same (section 2.11.3.9), and of `qti-repeat` "The container is filled sequentially by evaluating
  each sub-expression in turn and adding the resulting single values to the container ... Any sub-expressions
  evaluating to NULL are ignored." (section 2.11.3.42). A `qti-field-value` gives "the value of the field with the
  specified field-identifier" (section 2.11.3.5), of the field's base type, which only the run knows. So the
  container holds the field's value: `qti-multiple` over a `qti-field-value` that gives `"hello"` is `{"hello"}`, not
  NULL. A `qti-custom-operator` that gives NULL is ignored, so `qti-multiple` over one that gives NULL and `A` is
  `{A}`. When the non-NULL values differ in base type at run time, which the static check cannot see through
  an untyped operand, the sub-expressions break "they must all be of the same base-type", and the container is NULL,
  as every kind gives NULL for an operand of a type its rule refuses (an operand that is not a single integer or
  float of `qti-math-operator`, for one). A rule that sets the container into an outcome then judges its base type
  against the outcome's, as a rule setting a `qti-field-value` does. `@qti-pie/processing` builds so (`containerOf`,
  `builtOf` and `repeatOf` in `#processing/operators/containers.ts`). This changed outcomes when plate's deleted engine
  adopted it: such a container was NULL. No corpus item builds a container over either kind. This binds
  `@qti-pie/processing`, which scores; pantry runs no processing. This is not a case of documents in conflict. (Decided 2026-11-15 by lane R3-ENGINE, survey rows G12,
  RQ-j and EX#8.)

- [`completion-status-values`] **A `qti-set-outcome-value` of the built-in `completionStatus` to anything but `completed`, `incomplete`,
  `not_attempted` or `unknown`, NULL included, fails the processing run.** The information model says "Delivery
  Engines must maintain the value of the built-in outcome variable completionStatus, a single identifier ... There
  are four permitted values: 'completed' ... 'incomplete' ... 'not_attempted' ... 'unknown' ... Any one of these
  values may be set during response processing." (section 2.2.2.3). A value outside the four is no value of the
  variable, as a value of another base type is none of a declared outcome's. So a set of `completionStatus` to
  another identifier, or to NULL, fails the run, `completion-status`, naming the value, rather than store it or keep
  the old value. Storing it would report a status QTI does not have; keeping the old value would hide the item's
  error. A value a rule computes, such as a `qti-variable` of an identifier response, and a literal outside the four
  alike fail so. A `qti-lookup-outcome-value` of `completionStatus` is refused (reading `lookup-outcome-table`).
  `@qti-pie/processing` sets so (`assigned` in `#processing/engine.ts`). This changes outcomes only for an item that
  sets `completionStatus` outside the four: a run that computes such a value fails where it stored the value. Every
  corpus set of `completionStatus` is a literal of the four. This binds `@qti-pie/processing`, which scores. Pantry
  checks no `completionStatus` value, a literal included: the information model states the four values only in
  section 2.2.2.3, and of section 2 it says "This Section is NOT NORMATIVE"; no normative section enumerates them,
  and section 4.5.1, which is normative, says only that "The identifiers of the built-in session variables are
  reserved. They are completionStatus, numAttempts and duration". A law rests on normative text (DECISIONS 57), so
  pantry states none here. This is not a case of documents in conflict. (Decided 2026-11-15 by lane R3-ENGINE, survey
  rows RQ-k, EC A2 and G15; pantry's part stated 2026-11-19 by lane VALIDGONE under DECISIONS 60.)

- [`adaptive-simultaneous`] **An adaptive item may stand in a test part whose `submission-mode` is `simultaneous`; it
  takes the one attempt the mode allows, and `@qti-pie/processing` processes that attempt as an adaptive item's
  first.** The information model says of the submission mode "In simultaneous mode the candidate's responses are all
  submitted together at the end of the testPart ... By definition the candidate can take one and only one attempt at
  each item and feedback cannot be seen during the test. For this reason, adaptive items are not compatible with the
  simultaneous mode." (section 5.159.5, TestPart `submission-mode`). The sentence gives the mode's consequence for an
  adaptive item, which "must maintain a suitable value and should set completionStatus to "completed" to indicate
  when the cycle of interaction, response processing and feedback must stop" (section 2.2.2.3): the cycle cannot run,
  since the mode allows one attempt and shows no feedback. It states no rule an item or a test breaks, and the XSD
  admits the combination. So the test is valid, and the item takes its one attempt: its response processing starts
  from its outcomes' defaults, as an adaptive item's first attempt does ("the outcome variables are not reset" only
  between attempts), and the item closes when the mode closes it, whatever `completionStatus` its processing sets.
  The package starts an attempt's outcomes from where the session's last processed attempt left them only where one
  exists (`startingVariables` in `src/session.ts`), so a simultaneous part's one attempt starts from the defaults;
  how many attempts a part gives is the delivery's. It moves no verdict and no score: plate's deleted engine read so.
  This binds `@qti-pie/processing`, which processes the attempt, and the delivery that closes the part. This is not a
  case of documents in conflict. (Decided 2026-11-15 by lane R3-ENGINE for plate's engine; restored for the grading
  package 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`unweighted-test-variables-type`] **The base type an unweighted `qti-test-variables` with no `base-type` collects
  is integer when every value its filters keep is an integer, otherwise float; an item its filters drop does not
  count.** The information model says of its filters "If specified, only variables from items in the
  qti-assessment-section with matching identifier are matched. Items in sub-sections are included in this
  definition." (section 7.39.1, `section-identifier`), "If specified, only variables from items with a matching
  category are included." (section 7.39.2) and "If specified, only variables from items with no matching category are
  included." (section 7.39.3), and of its `base-type` "If omitted, variables declared with base-type integer or float
  are matched. The base-type of the result is integer if all matching values have base-type integer, otherwise it is
  float" (section 7.39.6). So a variable of an item the filters drop is not matched, and its declaration does not
  make the result float. `@qti-pie/processing` types the expression from the declarations of the items its filters
  keep (a test's compiled item refs carry their sections and categories, `src/compile/document.ts`), and its run
  keeps the same items (`members` in `src/engine.ts`), so a run never gives a value of another type than the compiler
  typed. This binds `@qti-pie/processing`. This is not a case of documents in conflict. (Decided 2026-11-15 by lane
  R3-ENGINE for plate's engine; restored for the grading package 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`null-results`] **Where the information model gives a read or an operator no value, `@qti-pie/processing` gives NULL, and it settles these
  open points so.** The information model says "An item variable may have no value at all, in which case it is said
  to have the special value NULL" (section 2.2.2), and gives most operators NULL for an operand they cannot use.
  `@qti-pie/processing` reads the points below the same way, each the value the run can give:

  1.  **A test reads an item variable that holds no value as NULL of its declared type.** Through an item ref, a
      template variable of an item not yet presented, or whose template processing does not run, reads NULL of its
      declaration's type, one of base type `file` included, since the value model holds every base type; a record
      outcome or template variable, which the record never holds and whose record type has no base type, reads NULL
      too, as `qti-null`'s NULL is read; a context variable reads its declared default, else NULL (a reference's
      resolved type, `VariableRef` in `#processing/ir.ts`).
  2.  **A numbered read of an occurrence that does not exist is NULL.** Through an item ref a selection with
      replacement can repeat (reading `numbered-reference`), `ITEMREF.N.VAR` with `N` other than 1 names an occurrence the session does
      not hold, and reads NULL of the variable's type, the NULL record of a record response (an item reference's
      `occurrence`, `#processing/ir.ts`, read in `#processing/engine.ts`).
  3.  **A `qti-template-default` reads the test's `duration` as NULL of a single duration.** A template default alters
      a template variable's default "based on an expression evaluated at test-level" (section 5.6.14,
      AssessmentItemRef `qti-template-default`), and it is evaluated before the item's first attempt, when the scope
      holds no time (the template defaults of `#processing/grade.ts`).
  4.  **One shared category is enough to include an item, and one to exclude it.** "only variables from items with a
      matching category are included" and "only variables from items with no matching category are included" (sections
      7.39.2 and 7.39.3, and the same words for each `qti-number-*` and `qti-outcome-*` filter): an item ref whose
      `category` list shares one name with `include-category` matches it, and one that shares one with
      `exclude-category` is dropped (`keeps` in `#processing/operators/test-level.ts`).
  5.  **`qti-number-correct` and `qti-number-incorrect` judge no item that declares no response.** "Only items for
      which all declared response variables have correct responses defined are considered" (sections 2.11.2.1 and
      2.11.2.2). An item that declares none has no response to judge correct or incorrect, so it is not considered,
      rather than counted correct by an empty "all"; an item whose record response declares no correct response is not
      considered either (`judged` in `#processing/operators/test-level.ts`).
  6.  **`qti-outcome-minimum` and `qti-outcome-maximum` read a name that names no outcome as declaring no bound.** A
      name that names a response, a template variable or an item-session built-in through an item ref names nothing
      with a `normal-minimum` or `normal-maximum`, so the minimum ignores the item ("Items with no declared minimum
      are ignored") and the maximum is NULL ("If any of the items within the given subset have no declared maximum the
      result is NULL", sections 2.11.2.6 and 2.11.2.7; `outcomeBoundsOf` in `#processing/operators/test-level.ts`).
  7.  **Template processing's constraints share one budget of 100 restarts per run.** "The maximum number of times
      that the operations preceding the qti-template-constraint can be expected to be performed is assumed to be 100;
      implementations may permit more iterations, but there must be a finite maximum number of iterations", and when
      it is reached "any default values provided for the variables during declaration are used. Processing then
      continues with the next qti-template-rule after the qti-template-constraint" (section 5.150,
      TemplateConstraint). The restarts of one run of template processing count together, whichever constraint
      fails, so a run takes at most 101 passes (`restartBudget` in `#processing/engine.ts`).
  8.  **`qti-random-integer` and `qti-random-float` give NULL, drawing nothing, for a range that holds no value.** The
      integer kind "Selects a random integer from the specified range [min,max] satisfying min + step * n for some
      integer n" (section 6.9.38): with `max` below `min`, or a `step` of 0 or below, no integer satisfies it. The
      float kind's range holds no float when `max` is below `min` or a bound is NaN or infinite. An attribute that
      names a variable holding NULL gives NULL too, and an integer bound past reading `engine-size-limit`'s computation bound
      fails the run, after those NULLs (`randomIntegerOf` and `randomFloatOf` in `#processing/operators/random.ts`). Each NULL is settled
      before the
      first draw, so the stream is left where it was.
  9.  **A duration comparison compares the seconds as the doubles they are.** The information model says "Given that
      duration values are obtained by truncation rather than rounding it makes sense to test only less-than or
      greater-than-equal inequalities" (section 2.11.3.21): the truncation is the measuring system's, which reports a
      duration to its own resolution, so `qti-duration-lt` and `qti-duration-gte` compare the reported values exactly,
      89.95 shorter than 90 (`durationOrderOf` in `#processing/operators/comparison.ts`).
  10. **`qti-field-value` of a NULL record, or of an operand that is not a record, is NULL**, as "If there is no
      field with that identifier then the result of the operator is NULL" (section 2.11.3.5) gives for a record with
      no such field (`fieldValueOf` in `#processing/operators/containers.ts`).

  The information model itself settles two points the engine's comments once marked as drafts: an item ref's
  undefined weight is 1.0 ("If no matching definition is found the weight is assumed to be 1.0", section 7.47.2,
  `weightOf`), and a weight applies only to a prefixed read of an item variable ("Weights are defined only in the
  test context (and hence only in outcomes processing) and only when the item identifier prefixing technique ... is
  being used", section 7.47.2).

  It moves no verdict and no score. This binds `@qti-pie/processing`, which scores; pantry runs no processing. This
  is not a case of documents in conflict: the information model is silent on each point, and this fills each by the
  value the run can give. (Decided 2026-11-15 by lane R3-ENGINE, survey row EC I1, the engine's "G-R1", "G-R2",
  "G-R3" and "G-R4" marks; bound to `@qti-pie/processing` 2026-12-08, plate's engine being deleted.)

- [`include-before-judgement`] **No package performs an include: pantry places each one against the package's documents, and a document
  that holds one is delivered by none, plate leaving it unchecked and the delivery opening an item document
  alone.** The information model says "The instance of include is treated as if it was actually an instance of the
  root element of the fragment referred to by the 'href' chracteristic of the 'Include' class" and "Fragments are
  packaged as separate resources and can be transported independently" (section 2.12, Items and Test Fragments).
  So an include that stands for an Include (reading `include-as-information-model`) means its fragment's root in its
  place, and pantry places each against the documents of its package (reading `include-target`), naming one it
  cannot place `UnplacedInclude`, a fallback's included, as XInclude reads a resource error ("When a resource error
  is encountered, the xi:include element is replaced with the contents of the xi:fallback element", section 3.2;
  XInclude 1.0 Second Edition, W3C Recommendation, 15 November 2006). Neither plate nor the delivery merges a
  fragment into the document that includes it: plate's verdict leaves a document holding an XInclude `include`
  unchecked, reason `xinclude`, so no host redacts, scores or renders it (`#plate/validate/verdict.ts`), and
  admission keeps no document that holds one (`xi-include`, `strictSubset` in `#qti/import/admit.ts`), so the
  delivery performs no include and no module of a fragment's portable custom interaction is ever loaded. It moves no verdict of pantry's. What would lift it is a
  delivery that serves the merged document pantry's placement states. This binds plate and the delivery; pantry
  places as reading `include-target` reads. This is not a case of documents in conflict. (Proposed by lane
  E2-SESSION from upstream #215, under ruling R7, "decided by the spec", 2026-11-15; restated 2026-12-08, plate's
  `openPackage`, which performed the includes, being deleted.)

- [`max-time-end`] **Withdrawn.** It read how plate's test session ended a scope whose `max-time` had run out. The placement cutover
  deleted that engine (plate, 2026-11-17) and pantry stores no test (reading `tests-stored-as-defined`); a stage states its own time limit
  instead (the placement mandate, ruling 9), so no package this repository admits holds what it read.

- [`negative-max-attempts`] **A negative `max-attempts` sets no limit, as 0 does; pantry stores it as written, and
  the delivery delivers no test whose control writes one.** The information model says of `max-attempts` "A value of
  0 indicates no limit. If it is unspecified it is treated as 1 for non-adaptive items" (Table 7.19.1), and the XSD
  types it `xs:int`, so a negative value is valid. Read as a count, a negative limit admits no attempt and leaves an
  item no candidate can answer, which no sentence asks for; the information model's own counts read a value that
  bounds nothing as no restriction (reading `max-strings-zero`). So a negative `max-attempts` limits nothing. pantry
  stores no limit of it (`MaxAttempts`, `#qti/qti/tests.ts`, holds a limit of 1 or more) and keeps no test that
  writes one deliverable: a test is undeliverable unless every control's `max-attempts` is 1, or 0 on an individual
  ref's own control (the `UndeliverableTest` rows `test-max-attempts-value` and
  `test-unlimited-attempts-outside-individual`, `#qti/import/extract-test.ts`), so a negative one never reaches a
  candidate. This binds pantry and the ledger. This is not a case of documents in conflict. (Re-enacted 2026-12-08:
  withdrawn 2026-11-17 when plate's test-delivery engine was deleted and pantry stored no test, a premise reading
  `tests-stored-as-defined` reversed on 2026-11-20.)

- [`adaptive-attempts`] **An adaptive item in an individual part takes attempts until its processing completes it, whatever `max-attempts`
  says, and its results are its last attempt's outcomes; its `numAttempts` counts the same in its results and in a
  test's outcome processing.** The information model says of `max-attempts` "For adaptive items, the value
  of max-attempts is ignored as the number of attempts is limited by the value of the completion-status built-in
  outcome variable" (section 7.19.1), of response processing "For an Adaptive Item the values of the outcome
  variables are not reset to their defaults. A Delivery Engine that supports Adaptive Items must allow the candidate
  to revise and submit their responses for response processing and must only report the last set of outcomes
  produced", while of a non-adaptive item an engine "must only report the first set of outcomes produced or limit the
  number of attempts to some predefined limit agreed outside the scope of this specification" (section 2.5), and of
  `numAttempts` "The value defaults to '0' initially and then increases by '1' at the start of each attempt" (section
  2.2.2.2). Results Reporting gives `final` as "The value to use when the item variables represent the values at the
  end of an attempt after response processing has taken place" and `pendingSubmission` as "The value to use when the
  item variables represent a snapshot of the current values during an attempt (in other words, while interacting or
  suspended)" (QTI Results Reporting 3.0, section 2.7.7, SessionStatusEnum). So in a test part whose submission mode
  is individual, a processed attempt of an adaptive item that leaves `completionStatus` short of `completed` starts
  the next attempt at once: the item's `numAttempts` is one past its processed attempts and its session
  `pendingSubmission`. Once its processing sets `completed`, its `numAttempts` is the processed count and its session
  `final`, whatever `max-attempts` its item ref resolves. In a simultaneous part it takes the one attempt the mode
  allows (reading `adaptive-simultaneous`), so its session is `final` once the part's submission processes it. Its
  results give an adaptive item's outcomes as its last attempt left them, and a non-adaptive item's first attempt's
  only where no attempt limit applies, `max-attempts` 0 in an individual part. The ledger counts the attempts once
  for both (`CountedAttempt` and `CompletedSession`, `#ledger/session-attempts.ts`, which a served item's control
  reads, `#ledger/session-control.ts`), and `@qti-pie/processing` starts an adaptive item's attempt from its last
  processed attempt's outcomes (`#processing/session.ts`), so its results and a test's processing agree. It moves no
  verdict. Of 1EdTech's examples, `BPIGtest.xml` and its packaged copy place six adaptive items in individual parts
  under no `max-attempts`, and no example test's processing reads `numAttempts`. A delivered test refers to no
  adaptive item (`#ledger/delivery.ts`), so today this binds an adaptive item delivered alone, in an item stage. This
  binds the ledger, which counts the attempts and states their results (`#ledger/results.ts`), and
  `@qti-pie/processing`, which runs the processing; pantry runs none. This is not a case of documents in conflict.
  (Decided 2026-11-16 by lane R3-RESULTS, from a probe of `fixtures/m5/items/adaptive.xml` in a test; bound to the
  ledger and `@qti-pie/processing` 2026-12-08, plate's results reports being deleted.)

- [`file-value-reference`] **A file value is its octets' SHA-256 digest, its content type and its name, all three required, and two files are
  the same exactly where all three agree.** Results Reporting says "A file value is any sequence of octets (bytes)
  qualified by a content-type and an optional filename given to the file (for example, by the candidate when
  uploading it as part of an interaction)" (QTI Results Reporting 3.0, section 2.7.3, BaseTypeEnum), and QTI gives a
  file no lexical form. So a value never holds its octets: the host stores them under their digest, and the value
  names them by it, so evaluating, digesting and storing a file reads no octet and a value is a few characters
  however large the file. The name is required where the specification calls it optional: the one producer of a
  file value is an upload, whose client gives a name, and a value without one would give every stored file cell a
  second form, or a relation of its own, for an absence nothing makes. Sameness compares all three (`QtiFile`'s
  `sameness`, `#processing/value.ts`), as does the cell the ledger stores (`QtiValue`'s `file` arm), so two uploads of
  one octet string under two names are two values and a container of files keeps both. A file still has no lexical
  form: `readValue` refuses one (`no-lexical-form`), so a posted text for a file response is NULL. This binds
  `@qti-pie/processing`, which holds and compares the value, and the ledger, which stores it; pantry stores no
  response. This is not a case of documents in conflict: it narrows an optional part the specification allows to
  the form every producer makes. (Decided 2026-12-11 by lane UPLOAD-CORE, from the upload design round's naming
  decision.)

- [`standalone-item-session-control`] **Withdrawn.** It read the item session control plate's results report gave an item delivered alone, which no test
  governs. The placement cutover deleted plate's results reports with its test-delivery engine (plate, 2026-11-17),
  and a stage states its own delivery settings instead (the placement mandate, ruling 9), so no package this
  repository admits holds what it read.

- [`results-file-value`] **A file value written as Results Reporting's text is its file name.** Results Reporting says "A file value is any
  sequence of octets (bytes) qualified by a content-type and an optional filename given to the file (for example,
  by the candidate when uploading it as part of an interaction)" (QTI Results Reporting 3.0, section 2.7.3,
  BaseTypeEnum), and its XSD types a value as `xs:normalizedString` (`ValueDType`), so a report's `value` holds text
  and no octets. A file value's bytes are the host's, so its text is its name, the one of its name, size and media
  type a reader can find the file by, with no size or media type. A URI the host serves the file at would need a
  value no package holds. A delivered item's file value is an Upload's (reading `file-value-reference`), and its
  name is required, so every file value has this text. This binds the value's text wherever one is written in Results
  Reporting's form, as CAT reading `cat-value-forms` writes a value (`docs/cat/readings.md`); pantry neither writes
  nor reads a report. This is not a case of documents in conflict. (Decided 2026-11-16 by lane R3-RESULTS; rebound
  2026-12-08, plate's results reports being deleted; rebound 2026-12-11 by lane UPLOAD-PLATE, plate delivering the
  upload interaction.)

- [`entry-path-names`] **A package's file is named by its entry path as written: a path rooted at `/` or holding a `..` segment names no
  entry inside the package and is refused, and a `.` segment is a character of the name, never removed.** The ZIP
  format says of an entry's name: "The name of the file, with optional relative path. The path stored MUST NOT
  contain a drive or device letter, or a leading slash" (PKWARE APPNOTE 6.3.10, section 4.4.17.1). The name is a
  file's, not a URI reference: RFC 3986 says "The path segments "." and "..", also known as dot-segments, are defined
  for relative reference within the path name hierarchy", and "unlike in a file system, these dot-segments are only
  interpreted within the URI path hierarchy and are removed as part of the resolution process" (section 3.3). So a
  manifest's `href` loses its dot segments when it resolves (reading `href-resolution`), and an entry's name is compared as written
  with the path the `href` resolves to: `./items/a.xml` and `items//a.xml` are files of those names, which no `href`
  resolving to `items/a.xml` names. A package that holds only `./items/a.xml` and lists `items/a.xml` lists a file it
  does not hold (`package-file-missing`) and holds one it does not list (`package-file-unlisted`), Content Packaging
  1.2 saying "All files included in an InterchangePackage shall be described in the Manifest" (section 6.3, condition
  c). A name rooted at `/`, which APPNOTE forbids, or holding a `..` segment, which would name a file outside the
  folder it stands in whether or not it climbs above the root, is no entry path and is refused `package-path-outside`
  at the whole package, its detail the name as written, in a zip and in a directory alike, as reading `entry-path-backslash` refuses a
  backslash and a drive prefix; pantry refuses the same names under `href-path` (`entryPathFault`,
  `src/qti/limits.ts`). Since no name is rewritten, two entries never stand for one file. pantry refuses more at
  its reader, under `href-path`: a name with a `.` segment or an empty segment, and one holding U+0000, which no
  `href` resolves to, so a package holding one is refused either way, and which a stored path may not spell, since
  a directory export joins `a//b` and `a/./b` into the one file `a/b`; its stored `EntryPath` holds that one
  language, so no row's path leaves the folder an export writes it under (lane FX-PANTRY-IO, from Neon round 3's
  pantry-edges 4a and pantry-qti-1 10a, 2026-12-08). plate still names such a package by the files it does not
  hold and does not list. Before, plate removed an
  entry name's dot segments, so `items/sub/../a.xml` named `items/a.xml`, a `..` was refused only where it climbed
  above the root, and of two names of one normal form the first was read and the second dropped unread. No package
  of the 1EdTech corpus writes such a name, so no corpus verdict moves. This binds plate, and agrees with pantry.
  This
  is not a case of documents in conflict. (Proposed by lane R3-PACKAGE on the survey's PKG#7, under ruling R7,
  "decided by the spec", 2026-11-16.)

- [`test-delivery`] **A test's outcome processing runs once after each submission and at no other time, from the
  test's outcome defaults every time.** The information model says "Outcome processing takes place each time the
  candidate submits the responses for an item (when in individual submission mode) or a group of items (when in
  simultaneous submission mode). It happens after any (item level) response processing triggered by the submission.
  The values of the test's outcome variables are always reset to their defaults prior to carrying out the
  instructions described by the outcome rules" (section 2.9; section 5.102 says the same of OutcomeProcessing). It
  ties every run to a submission and names no run at a part's end or at the test's close. So a grade of a submission
  is the response processing of what it submits and then one run of the test's outcome processing, from the test's
  outcome defaults, over every item session's outcomes in force: a grade keeps no running test outcomes, so the
  test's outcomes are a function of the item sessions alone. An end that submits nothing runs none.
  `@qti-pie/processing`'s `gradeSitting` and `gradeAnswer` grade so (`src/grade.ts`). This binds
  `@qti-pie/processing` and the delivery that names a submission. This is not a case of documents in conflict.
  (Decided 2026-11-16 by lane R3-SESSION for plate's delivery; restored for the grading package 2026-11-26 by lane
  QP-PROC-CORE, D11.)

- [`test-session-parts`] **An item ref's template defaults are evaluated before its item's template processing, at
  the start of the item's first attempt, and a place its pre-conditions skip evaluates none.** The information model
  says of a template default "When the assessmentItemRef occurs in a testPart navigated in linear mode the expression
  is evaluated immediately prior to the start of the first attempt, after any pre-conditions are evaluated and acted
  upon but before the templateProcessing rules of the item itself are followed. In nonlinear mode the expression is
  evaluated at the start of the testPart" (section 5.152, TemplateDefault). So the template defaults' values are
  handed to the item's take, which starts its template variables at them before template processing runs (`takeWith`
  in `src/session.ts`), and the test's `duration` they read is NULL (reading `null-results`, its item 3). When a
  place is entered is the delivery's. This binds `@qti-pie/processing` and the delivery. This is not a case of
  documents in conflict. (Decided 2026-11-16 by lane R3-SESSION for plate's delivery; restored for the grading
  package 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`test-pre-conditions`] **A pre-condition or a branch rule holds only when its expression is the single boolean
  true: NULL, any other value and an evaluation that fails do not hold.** The information model gives pre-conditions
  as "An optional set of conditions evaluated during the test, that determine if the item or section is to be
  skipped" (sections 4.2.9, 5.6.8 and 5.159.7), a branch rule as one whose target the test jumps to "If the
  expression evaluates to true" (section 2.8.3.2), and names no case for NULL. Its processing conditions read the
  same expressions with a rule for it: "If the expression is true then the sub-rules are processed, otherwise they
  are skipped (including if the expression is NULL)" (sections 5.99, 5.114 and 5.149). `@qti-pie/processing` reads a
  condition so (`isTrue` in `src/engine.ts`), and a pre-condition or branch rule it evaluates holds the same way.
  This binds `@qti-pie/processing` and the delivery. This is not a case of documents in conflict. (Decided 2026-11-16
  by lane R3-SESSION for plate's delivery; restored for the grading package 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`test-outcome-processing`] **A simultaneous test part is graded as one submission when it ends: each item it
  presented processed once with the responses it holds, then the test's outcome processing once; a part that
  presented no item, and an individual part, submit nothing as they end.** The information model says "In
  simultaneous mode the candidate's responses are all submitted together at the end of the qti-test-part" (section
  2.8.2; section 5.159.5 says the same of `submission-mode`), and "Outcome processing takes place each time the
  candidate submits the responses for an item (when in individual submission mode) or a group of items (when in
  simultaneous submission mode)" (section 2.9). So the end of a simultaneous part, by a submit or by a skip or an
  exit that leaves it, is one grade: `gradeSitting` over the part's presented items as its closing members, each on
  its last save or its default submission, then the test's outcome processing (reading `test-delivery`). An
  individual part's items were each graded as they were answered (`gradeAnswer`, D14). This binds
  `@qti-pie/processing` and the delivery that ends the part. This is not a case of documents in conflict. (Decided
  2026-11-16 by lane R3-SESSION-3 for plate's delivery; restored for the grading package 2026-11-26 by lane
  QP-PROC-CORE, D11.)

- [`tests-stored-as-defined`] **pantry stores tests, sections and banks as QTI 3.0.1 defines them, and a deliverable test is a reading, never a
  law.** The owner's placement mandate (rulings 1 to 3 and 7, 2026-11-17) once held QTI to content and banks, and
  refused every test. The owner's orders of 2026-11-20 lift that: every QTI 3.0.1 feature the AlphaTest port needs is
  implemented exactly to the specification, and the QTI database refuses no valid QTI (conformance §3), leaving valid
  material it does not deliver unaltered (§4.4). So a test document (`imsqti_test_xmlv3p0`), its section refs, the
  section documents they place, and the fragments a section includes are stored, and their laws read the assembled
  test (readings `section-document`, `inclusion-cycles`, `test-identifier-namespace`, `branch-rule-targets` and `numbered-reference`): "Test structure", "Test assembly", "Bank shape" and "Bank key" are gone. A bank is
  a section document, `(package, path)` as an item is (SV-KEY-01), since QTI makes a section's identifier unique only
  within its test (§4.2.1); its members are the item refs it holds at any depth (`BankMember`), and "Item ref
  identifier" holds every named item ref's identifier to its item's, the information model's own MUST (§4.1.1). What
  a delivery that serves one test document's item refs in order can serve is the view `DeliverableTest`
  (`src/qti/overlay-queries/tests.ts`): no section ref and no section include, no selection with replacement, no
  adaptive selection, and every item ref naming an item document of the package. (Decided 2026-11-17 by the owner,
  the placement cutover; lifted 2026-11-20 by the owner, J1 and the mandate "we follow the spec"; stated by lane
  IMPL-TESTS.)

- [`review-media-replay`] **A review and a solution replay a Media through plate's own controls, counting and posting nothing.** Every rule
  the information model gives a Media's plays is the attempt's: `autostart` "determines if the media object should
  begin as soon as the candidate starts the attempt", `min-plays` "indicates that the media object should be played
  a minimum number of times by the candidate", and of `max-plays` "it must not be possible for the candidate to play
  the media object more than max-play times" (5.92.1 to 5.92.3); the response reports "the number of times the media
  object was experienced" (5.92). A review or a solution is no attempt, so none of them binds it, and nothing a
  reader does there is a play the response reports. So a review and a solution render the Media's replay island
  (`MediaReplay`, `#plate/ui/player/player.tsx`): the attempt's parts and its Play, Pause and Captions controls, which
  start nothing by themselves, play as often as anyone likes, ask for no play and count none, and are handed no
  entry name, so they post nothing; the count the review shows is the one the response recorded (reading `media-no-play` reads
  none as 0), and a replay never changes it. The browser's own player, which review and solution showed until now
  in its place, is gone, so the Media looks the same in every mode. Plate's UI suite's J1 states the exception:
  review and solution ship no island but this one, and it posts nothing. It moves no verdict and no score. This
  binds plate alone. This is not a case of documents in conflict. (Decided 2026-11-18 by the owner, Bjorn, "replay
  mode is fine", a hard cutover; stated by lane PLATE-CONTROLS.)

- [`review-without-solution`] **A review that withholds the solution marks the candidate's own answers, right or wrong, and reveals no correct
  response.** The information model leaves a review's marks to the delivery system. In the review state "the
  candidate's responses should be visible" and "the interactions must be disabled" (2.3); only in the solution state
  "the correct values of the response variables must be visible" (2.3; "the candidate's responses are temporarily
  replaced by the correct values", 2.2.1), and `show-solution` "controls whether or not the system may provide the
  candidate with a way of entering the solution state" (7.19.4). A mark on an answer the candidate gave says how that
  answer did, as the review's feedback does; a mark on a part of the correct response they did not give, a Control's
  right answer written after it, and a bank chip marked left behind each show a correct value, which is the solution
  state's. So a review the host hands the correct responses with `reveals: "own"` (`<Item>`'s `graded`, `Graded` in
  `#plate/ui/item/context.ts`) marks each answer given right or wrong and draws nothing the candidate did not give
  (`missedShown`, `#plate/ui/item/interactions/marks.ts`); one handed `reveals: "solution"`, where the host may show
  the solution, marks the missed parts too. The host hands no correct response to a review whose feedback is hidden
  and whose solution is not shown, so that review marks nothing (7.19.2). Plate's UI suite's M1 and M2 state it. It
  moves no score. This binds plate alone. This is not a case of documents in conflict. (Decided 2026-11-18 by the
  owner, Bjorn, restating M2: "a review that hides the solution marks only the candidate's own response, right or
  wrong, and never reveals a correct response"; stated by lane REVIEW-UI.)

- [`review-feedback-panels`] **A review's feedback is one panel per run of adjacent feedback blocks, opened by plate's verdict from the credit
  the host hands, and the item's explanation is titled "Why".** Integrated feedback "is integrated into the item's
  itemBody" (1.5, "Integrated Feedback"), so plate moves no feedback block: a run of blocks the record shows
  that stand next to one another, with nothing between them but whitespace, is one Feedback part in their place
  (`feedbackRunOf`, `#plate/ui/item/content.tsx`), each block's content and visibility as the item has them, and the
  modal feedback shown after the body is one more. Neither QTI document gives a verdict: the words "That's right.",
  "Part of it is right." and "Not quite." are plate's own, like a notice's, from the credit the host hands the review
  (`Graded.credit`, `#plate/ui/item/context.ts`), the attempt's own `SCORE` against its maximum (`creditOf`,
  `#processing/credit.ts`; 4.5), and stand at the head of the panel that holds the body's first feedback block at a flow
  position, else after the body, alone where the page shows no feedback (`verdictOf`, `#plate/ui/item/feedback.tsx`).
  A verdict says how the attempt did, so a host hands a credit only where it shows the review's feedback, which
  `show-feedback` decides ("If it is 'false' then feedback is not shown", 7.19.2); an item that declares no
  `MAXSCORE`, or whose scores cannot say, gets no credit and no verdict. A feedback block's `identifier` is "the
  identifier that determines the visibility of the feedback in conjunction with the show-hide attribute" (5.49.2) and
  nothing more, so the title "Why" over the block whose identifier is `explanation` reads the content's own
  convention, the general rule every answer shows (`isExplanation`); an item without one keeps its blocks in the
  author's order under the verdict, untitled. The redaction keeps a shown block's `identifier` for it, and no other
  attribute. It moves no score and shows nothing the record hides. This binds plate alone. This is not a case of
  documents in conflict. (Decided 2026-11-18 by the owner, Bjorn, who chose the panel's layout from a prototype;
  stated by lane REVIEW-UI.)

- [`center-point`] **A position object interaction's `center-point` is two integers, its horizontal offset then its vertical.** The
  information model types `center-point` "IntegerList", a list of `Int` values of multiplicity [0..1], and says it
  "defines the point on the image being positioned that is to be treated as the centre as an offset from the top-left
  corner of the image in horizontal, vertical order" (section 5.107.1, Table 5.107.1). A point has one horizontal and
  one vertical offset, so the list holds exactly two. The XSD's list of `IntegerListDType` (`xs:int`) admits any
  length, the empty list included. This follows the information model and narrows the XSD by a `length` facet of 2
  on the attribute's list (`specReadings`, `src/grammar/attributes.ts`), with the stricter source deciding where both
  are normative, as reading `rubric-view-list` does for `view`. Each item keeps `xs:int`'s lexical space, so `+1 2` is two integers.
  This changes acceptance: a `center-point` of one value or of three is refused by "value domain". No corpus document
  writes a `center-point`. This binds pantry and plate alike. This is not a case of documents in conflict. (Drafted
  2026-11-19 by lane VALIDGONE from plate's validator's position object rule; to be confirmed by the owner, Bjorn.)

- [`template-declares-variables`] **A response processing that names a published template and holds no rule of its own declares the variables the
  template's rules read and set.** The information model says of a response processing's `template`: "If a template
  identifier is given it may be used to locate an externally defined responseProcessing template. The rules obtained
  from the external template may be used instead of the rules defined within the item itself, though if both are
  given the internal rules are still preferred" (section 4.6.1). So an item's `qti-response-processing` that names
  one of reading `built-in-templates`'s published templates and holds no element runs that template's published rules, and they read
  and set the item's variables as written rules do: `qti-variable` "looks up the value of an itemVariable that has
  been declared in a corresponding variableDeclaration or is one of the built-in variables" (section 6.9.40),
  `qti-correct` "looks up the declaration of a response variable" (section 6.9.27), `qti-map-response` and
  `qti-map-response-point` look up "the value of a response variable" (sections 6.9.47, 6.9.46), and
  `qti-set-outcome-value` "sets the value of an outcome variable" (section 6.39.4). Every published template reads
  `RESPONSE` and sets `SCORE`; `CC2_map_response` also sets `FEEDBACK` and `CC2_match_basic` `FEEDBACKBASIC`, and
  both read `MAXSCORE` (the `rptemplates/` files, reading `template-rules`). `map_response` and `CC2_map_response` apply
  `qti-map-response` to `RESPONSE`, which "looks up the value of a response variable and then transforms it using
  the associated mapping, which must have been declared" (sections 6.9.47 and 7.22). So such an item declares
  `RESPONSE` as a response variable, `SCORE` and each feedback outcome as outcomes, and `MAXSCORE` as a variable,
  and, under those two templates, its `RESPONSE` holds a `qti-mapping` ("Template needs", rule `template-variables`,
  `src/qti/queries.ts`). A processing that holds a rule runs its own rules, and the template's are judged nowhere.
  `qti-map-response-point` "transforms it using the associated areaMapping" (section 6.9.46) and states no such
  requirement, so `map_response_point` needs no area mapping here; `qti-correct` returns "NULL if no correct value
  was declared" (section 6.9.27), so no template needs a correct response. Section 2.5.1's sentences on a template's
  needs are in a section the information model marks "This Section is NOT NORMATIVE", and decide nothing here. This
  changes acceptance for an item whose template reads or sets a variable it does not declare, or maps a `RESPONSE`
  that holds no mapping: 1EdTech's `QTI3_BPIG_Examples/items/slider-1.xml`, which names `map_response` and declares
  no mapping, is refused, in both of the corpus's copies, and no other corpus document moves. This binds pantry and
  plate alike. This is not a case of documents in conflict. (Decided 2026-11-19 by the owner, Bjorn, DECISIONS 56
  and 60; stated by lane VALIDGONE.)

- [`printed-variable-integer-ref`] **A printed variable's `base` or `index` that names a variable names a single integer one.** The information model
  types a printed variable's `base` and `index` `IntegerOrVariableRef` (sections 7.30.8, 7.30.9), "The type used for
  attributes of integer type that may be replaced with the value of a template or outcome variable of base type
  integer and single cardinality" (section 9.3.3). So a `base` or `index` that names an outcome or template
  declaration names one whose cardinality, where it spells one, is `single` and whose base type, where it spells one,
  is `integer` (readings `unspelled-declaration` and `binding-by-name`): an item's own reference against its own declarations, and a fragment's under
  each placement against its assembly's (reading `fragment-placement`) ("Printed variable type", rule `printed-variable-ref`, a check
  over the queries `PrintedIntegerCardinality` and `PrintedIntegerBaseType`, `src/qti/queries.ts`). A name no
  declaration bears is "Printed variable reference"'s. This changes acceptance only for an item whose printed
  variable's `base` or `index` names a variable of another type; no corpus item is one. This binds pantry and plate
  alike. This is not a case of documents in conflict. (Stated 2026-11-19 by lane VALIDGONE under DECISIONS 56.)

- [`float-binary64`] **A value of base type float is an IEEE 754 binary64 double, as the binding types every float of the model.** The
  information model's base type `float` is "the same as the set of values defined by the float primitiveType"
  (section 8.14, BaseTypeEnum), and its table of primitive data-types gives "Float - the float data-type (single
  precision floating point number - 32bit)" beside "Double - the double data-type (double precision floating point
  number - 64bit)" (Appendix A1.3). The binding maps no type to `xs:float`, and the ASI XSD holds none: every
  attribute that carries a float of the runtime model is an `xs:double` (`imsqti_asiv3p0p1_v1p0.xsd`: a mapping's
  `lower-bound`, `upper-bound` and `default-value`, lines 29575 to 29577; a map entry's `mapped-value`, line 34333;
  an outcome declaration's `normal-maximum`, a `NonNegativeDoubleDType` that restricts `xs:double` (line 24120),
  `normal-minimum` and `mastery-value`, lines 30136 to 30138; the binding's tables, `bind` lines 112591 and 124533 to
  124535). The information model's own `duration`, "represented as a single float", is "represented using the
  'xsd:double' datatype" (section 8.14). So a float, a duration's seconds included, is read in `xs:double`'s lexical
  space and computed as a binary64 double (readings `double-overflow` and `bounded-double`). A map entry's `mapped-value` and the float SCORE it
  sums into are then one type, which a 32-bit reading would split. This changes no verdict and no value: both
  packages and the SQL grader, which computes in `float8`, already read every float so. This binds pantry and plate
  alike. This is not a case of documents in conflict: Appendix A, which holds A1.3's "32bit", is one the information
  model marks "This Appendix is NOT NORMATIVE", so the binding, the XSD and section 8.14's duration
  decide. (Stated 2026-11-20 by lane SPEC-AUDIT, register SV-FLOAT-01, on the lead's routing; restated the same day
  on Appendix A's status; to be confirmed by the owner, Bjorn.)

- [`prompt-and-choice-catalogs`] **A `qti-prompt`'s and a choice's `data-catalog-idref` reference a catalog as a body element's does.** The
  information model gives an interaction's prompt and choices the characteristic: "This is used to provide the
  'identifier' of an alternative content catalog. The associated 'catalog' MUST be supplied in the same
  'assessmentItem' definition" (section 5.15.9, BasePromptInteraction, and the same text on the BaseSequence classes,
  sections 5.16.7 to 5.21.8), and the implementation guide says "Catalogs can be referenced from the qti-item-body
  element, from any element within the qti-item-body node" (section 3.7.10.2). So plate records the reference of an
  interaction's `qti-prompt` and of a choice (a `qti-simple-choice` of a Choice or an Order, a `qti-inline-choice`,
  a `qti-gap-text`, a `qti-gap-img`, a `qti-simple-associable-choice`, a `qti-hotspot-choice`, a
  `qti-associable-hotspot` and a `qti-hottext`) beside every HTML element's, and keeps the catalog it names, which
  it dropped as named by no element before. This binds plate; pantry already holds every such reference to its
  catalog ("Catalog reference"). This changes no verdict. This is not a case of documents in conflict. (Stated
  2026-11-20 by lane IMPL-READALOUD; its choices widened the same day by lane MM-PLATE-READALOUD.)

- [`read-aloud-controls`] **Read-aloud presents a play control on every said part the page shows, playing that part's
  recording, while the candidate answers with the spoken support's `computer-read-aloud` reading type.** "In QTI 3,
  any text or alternative text (including WAI-ARIA content) is by default expected to be read aloud to spoken
  candidates" (implementation guide section 5.2.1), and "The default assumption is that candidates have unrestricted
  spoken access to all content" (section 5.2.1.2), the only silence written, by `data-qti-suppress-tts` (section
  5.2.1.9). So plate reads each document the page shows, the item and each passage, into its said parts from its
  source (`#plate/speech/said.ts`): a prompt and each choice the page stands a control beside, its whole content one
  part, and each run of text and phrasing content among a body element's children, an End Attempt's title words of
  the run it stands in and an Inline Choice a blank there, each of its options a part of its own (READ-ALOUD contract
  67, as amended), and a `details`'s and a Portable Custom Interaction's markup's whole content one part, since no
  control can stand inside either. A `figure` that references a catalog and holds a
  block is one part too, its whole content read in order, each block a sentence of its own and each row of its table
  its cells' words joined by commas: QTI 3.0's schema documents a figure as content "that is self-contained (like a
  complete sentence) and is typically referenced as a single unit from the main flow of the document"
  (`FigureDType`), and the catalog it references is the alternative of that portion of the body (section 5.2.8.3; "A
  catalog is referenced from a specific portion of the content body", information model section 5.28; "Catalogs can
  be referenced from the qti-item-body element, from any element within the qti-item-body node", implementation guide
  section 3.7.10.2), so a picture and its credit, a table and its source, a quotation and its source are heard from
  one control. Such a figure holding an element that references a catalog too, or a part of its own (an interaction
  but a wordless answer box, a choice, a prompt, a hotspot, a feedback or a template's conditional content, a
  `details`), is refused by the read-aloud QC level's Recorded law; every other element that references a catalog,
  a `div` among them (HTML: it "represents its children"), keeps its runs, and a figure of text and phrasing alone
  is one run already. Each part's recording is its catalog's recorded `spoken` card's one file, WebM of Opus named by
  the SHA-256 of its own bytes, which the page plays at the address the configuration's `assets` gives it (reading
  `baked-audio-only`); a document the read-aloud QC level refuses has no sentences, and no host publishes it. Plate presents each part the page shows as one play control: a
  native toggle button whose name says what it reads, the part it reads and its place among the page's controls of
  that part, from 1 ("Listen to question 2", "Listen to choice 3", "Listen to text 1", "Listen to label 2"), the
  page's one namer counting across the item and its passages in the order the page writes them, a pane's passages
  before the question, each control named as the page writes it, never again from 1 at an interaction, a run or a
  document, so no two controls of the page share a name (WCAG 2.4.6), the page's namer being the host's
  (`pageNamer`), made once for the page and handed to every `<Item>` and `<Rubric>` it shows, an item's passages and
  a test's rubric beside the item among them, and whose pressed state
  says whether it plays, over an `audio` element with the recording's one `source`. The control stands before an
  element of the body at a flow position, at the top of what it reads, one for each run of its own text and then one
  for each option of an Inline Choice it holds, whose `option` admits only text, in document order, but for one
  inside a table cell and one whose parent fixes its place (a `figcaption`, a `dt` or `dd`, a `legend`, a
  `summary`, a table's structure), where a `span` before it would break its parent's content model; after its own
  words in every other element that may hold phrasing content and stands inside no element that bars a control (a
  link, a label, a media element), at any position: at a phrasing position of the body, in a list item, inside a
  table cell at any depth, so the word keeps its place in its cell and its row, and in a run of an interaction's own
  content that stands outside every control of the interaction, a Gap Match's sentence and a Hot Text's passage;
  each such control is a label's ("Listen to label 1"); before an interaction at a flow position, for the words of
  its picture and a Portable Custom Interaction's markup, and before a module's container, a Position Object
  stage's picture; after an interaction's prompt; and beside every choice the child picks, moves, orders or fills,
  each heard from one place and never inside a control: a Choice's choice in its row, a Hot Text's hottext after it
  in its line, a Match's group and a Graphic Gap Match's hotspot after its name in its target, and beside its chip in
  the bank an Order's, a Gap Match's and a Graphic Gap Match's gap text or gap image, a Match's first set, an
  Associate's choice, and a Graphic Order's and a Graphic Associate's hotspot, and a Hotspot's hotspot beside its
  row. A feedback block the page shows holds its control before it at a flow position, after its content elsewhere;
  a feedback inline, a template inline and a template block the page shows, each its own part, hold theirs where
  the element they stand in holds its own, beside it where that is a prompt or a choice, or, where it holds none (a
  body's root), before the first element of their content that holds one. An image's long description, a
  `qti-visually-hidden` element its `aria-details` or `aria-describedby` names (section 5.1.2), is said, visual
  hiding being no silence, and its controls stand right after the element that names it, beside the picture, never
  inside the hidden element, where none could be seen; a hidden element nothing names holds its controls before
  it. The said parts are cut so that each the page shows stands where a control can (plate's
  `#plate/read-aloud/placement.test.ts` holds it over every fixture item); a part the page does not show, a feedback
  the record hides, a template's content no template value shows, a part plate renders as its notice, has no
  control. A catalog's `spoken` card is never presented or listed apart from what it reads: read-aloud plays each
  said part's recording at that part's control, its catalog's recorded `spoken` card's one file (readings
  `read-aloud-recorded-cards` and `baked-audio-only`), and a recording heard apart from its text, or a link to it,
  presents nothing the candidate can follow. A review and a solution present no control: their page ships no island
  but a Media's replay (plate's UI suite's J1). Each control plays its own part alone, and only at its own press: the
  guide stores a recording as the alternative to the written text of the part that references its catalog (section
  5.2.8.3; "A catalog is referenced from a specific portion of the content body", information model section 5.28) and
  states no sequencing of spoken recordings, so a press presents its own part's alternative and no other's. The one
  order of play the guide gives, "determined by the order of reference from the qti-item-body content" (section
  5.1.2.4), is the sign-language support's: it orders the videos of an item's portions, and says nothing of what
  starts a play. A press of a control plays its recording from its start and stops the one playing, and a press of
  the control playing stops it, before its recording has begun to sound as after; nothing plays by itself, when the
  item opens or after a recording ends, stops or cannot play; and a stop by anything else and moving to another item
  leave the item at rest. The page has one voice: a press of a control stops whatever recording or media of the page
  sounds and is heard, another item's, a Media interaction's and a host's own, whether it began before any control
  was mounted or not, and a Media's play, or a host's own media, that starts stops a recording read aloud; a Media's
  play refused past `max-plays` stops nothing, and a muted media is no voice, taking nothing and losing nothing,
  until it is heard while it plays, unmuted or turned up, as its native controls let the candidate, when it takes the
  voice; the page is its document, so a media outside it, in a shadow root or another frame, is neither stopped nor
  heard
  (reading `media-play-under-one-voice` says what a stop does to a Media's count). A press that cannot play, where every `source` fails,
  `play()` is refused but with an `AbortError` or a `MediaError` but `MEDIA_ERR_ABORTED` arrives, is told so once at
  the control, in an assertive live region, in the words of plate's catalog for the configuration's `locale`. This
  changes no verdict. This is not a case of documents in conflict. (Stated 2026-11-20 by lane IMPL-READALOUD; widened
  from Choice and Order, AlphaTest's two, to every choice kind the same day by lane MM-PLATE-READALOUD, and given its
  session and its notice by lane PLATE-READALOUD; to be confirmed by the owner, Bjorn. Amended 2026-11-25 by lane
  FORM-AUDIO on edullm-bd's ruling, a hard cutover: the session's chain, AlphaTest's player's (mastery-track-player
  941a86a, `src/contexts/TtsSessionContext.tsx` lines 96–159), in which an item's first press of a prompt played the
  prompt and then every other control mounted, prompts before texts before choices, one after another, is gone, with
  the test's memory of first presses, `<ReadAloudSession>`. Amended again the same day by lane FORM-AUDIO on the
  reviews of that cutover: a press of the control playing stops it however soon it comes, the page has one voice,
  Media included, and the control's place before a body element is stated as it stands. Amended a third time the same
  day by lane FORM-AUDIO on the reviews: where plate presents a control is stated as it stands since 5e180b7, a Gap
  Match sentence's label, the control before an interaction, and a said word in a table cell, which now holds its
  control after its words, included; the one voice holds what sounded before a control mounted, takes nothing at a
  refused play and leaves muted media alone; and section 5.1.2.4 is read as it says. Amended a fourth time the same
  day by lane FORM-AUDIO on the reviews: a label's control is named by its place among all the page's labels, its
  passages' and its own, never restarting at a run or a document, and a muted media heard while it plays takes the
  voice. Amended a fifth time the same day by lane FORM-AUDIO on edullm-bd's car D: every control is named by its
  part and its place among the page's controls of that part, the stem's and a graph title's, a prompt's and a
  choice's among them, and plate's UI suite pins the rules in Chrome on plate's own items, hydrated, as RN1 and RN2
  pin the names. Amended a sixth time the same day by lane FORM-AUDIO on the reviews: a question's control and a
  label's are named as the page writes them, a passage the body places among them where it stands, the voice is held
  in each page, never in plate's module, so two pages one copy of plate serves each have their own, and the names are
  stated unique within one `<Item>`. Amended 2026-11-30 by lane RA-QC, a hard cutover: the control is no longer a
  catalog's `spoken` card's, one per catalog at its first placed reference, but one per said part the page shows,
  playing the recording the host keeps by the part's key, under the `computer-read-aloud` reading type, with no
  catalog support. Amended 2026-12-09 by lane QC-SPOKEN on Bjorn's ruling (reading `read-aloud-recorded-cards`),
  overturning that cutover's refusal of recorded cards: a part whose catalog's `spoken` card holds its author's
  recording plays that card's file at its own control; and again the same day by reading `baked-audio-only`: no
  host recording by key remains, every said part is carded or silenced.
  Amended 2026-12-01 by lane ISEE-CLOCK on the rubric car's reviews: the namer is the host's, one
  per page, handed to every `<Item>` and `<Rubric>` the page shows, so a test's rubric beside an item shares its
  names with no control of the item. Amended 2026-12-04 by lane GEO-FORMS, Bjorn approving through the coordinator: a
  `figure` that references a catalog and holds a block is one said part, its whole content read as one unit with one
  alternative (the QTI 3.0 schema's `FigureDType`; information model section 5.28; implementation guide sections
  5.2.8.3 and 3.7.10.2), a catalog referenced inside it or a part of its own inside it refused, and every other
  element that references a catalog keeps its runs.)

- [`tolerance-exact-binary`] **Under `tolerance-mode` absolute or relative, a `qti-equal` compares the exact binary values of its floats, the
  ends of its range computed exactly over them.** The information model gives the range, "In absolute mode the result
  of the comparison is true if the value of the second expression, y is within the following range defined by the
  first value, x: x-t0,x+t1. In relative mode, t0 and t1 are treated as percentages" (section 5.46.2), and the
  tolerance's purpose: "When comparing two floating point numbers for equality it is often desirable to have a
  tolerance to ensure that spurious errors in scoring are not introduced by rounding errors" (section 5.46.1). It
  names no arithmetic for the range's ends, and the values it compares are doubles (the float base type is binary64,
  reading `float-binary64`). So each float of the comparison, `x`, `y`, `t0` and `t1`, is its double's exact binary rational, and
  the ends `x - t0` and `x + t1`, or `x - |x|·t0/100` and `x + |x|·t1/100` (reading `relative-equal-range`), and the comparison with `y`,
  are computed in exact rational arithmetic. `include-lower-bound` and `include-upper-bound` close the ends (reading
  `relative-equal-range`), `tolerance-mode` exact compares the values themselves, and an infinity or a NaN is compared as a double. A
  value written at an end of its range compares by its double: `x = 0.123`, `t = 0.123` and `y = 0.246` is inside,
  since y's double is exactly the sum of the others', while `x = 1.0`, `t = 0.1` and `y = 1.1` is outside, since
  the exact sum of the doubles of 1.0 and 0.1 lies below the double of 1.1; an author who means that answer to be
  right states a tolerance that holds it. This binds `@qti-pie/processing` (`withinTolerance`,
  `#processing/operators/comparison.ts`); pantry stores the tolerance as written. (Restated 2026-11-20 by lane GRADING-SQL on the lead's ruling, reversing register
  J-EQUAL-01's shortest-decimal reading: Bjorn's bar keeps the grader literal QTI on binary64 values, a quirk
  cleaned into QTI's own semantics and never reinterpreted in decimal.)

- [`col-span-positive`] **A `col`'s and a `colgroup`'s `span` is at least 1.** The information model's Col says "The tag may have a span
  content attribute specified, whose value must be a valid non-negative integer greater than zero" (section 5.31),
  and ColGroup the same of its own (section 5.32), each class description normative; the XSD types both `xs:int`,
  which admits 0 and every negative. So the grammar reads `span` on `col` and `colgroup` as `xs:int` with
  `minInclusive` 1, and `span="0"` or `span="-2"` is refused under the attribute's value law. ColGroup's further
  rule, a `span` only where it holds no `col`, is HTML's, which the grammar already holds. No corpus document and no
  AlphaTest served item or stimulus writes a `span` below 1, so no verdict moves. This is a case of documents in
  conflict: the information model outranks the XSD (reading `nothing-valid-refused`). (Stated 2026-11-20 by lane PANTRY-CONFORM, SV-LAW-07.)

- [`col-or-colgroup`] **A table holds `col`s or `colgroup`s, never both.** The information model's Table says of `col` "If a table
  directly contains a col then it must not contain any colgroup elements" (section 5.142.3), and of `colgroup` "If a
  table contains a colgroup it must not directly contain any col elements" (section 5.142.4); the XSD's
  `TableDType` admits `col*` then `colgroup*` in one sequence. So the grammar restates `table`'s model with the two
  as one optional choice of one or more `col`s or one or more `colgroup`s, in the XSD's place and order, and a table
  that holds both is refused by the content order. A `col` inside a `colgroup` is the colgroup's, not the table's
  own. No corpus document and no AlphaTest served item or stimulus (70 tables) holds both, so no verdict moves. This
  is a case of documents in conflict: the information model outranks the XSD (reading `nothing-valid-refused`). (Stated 2026-11-20 by lane
  PANTRY-CONFORM, SV-LAW-08.)

- [`single-figcaption`] **A figure holds at most one `figcaption`.** The information model gives Figure's `figcaption` the multiplicity
  "[0..1]" (section 5.54.1), and the binding's normative Schematron rules agree ("5.1.1 Figure Unordered Class
  Rules": "figcaption ... Multiplicity must be: [0..1]"); the XSD's `FigureDType` repeats an unbounded choice that
  holds it. So the grammar caps `figcaption` at one in a `figure`, as reading `lom-repetition` caps the loose LOM binding's
  elements, a count `Counted` holds beside the automaton, and a second caption is refused. No corpus document and no
  AlphaTest served content holds two, so no verdict moves. This is a case of documents in conflict: the information
  model outranks the XSD (reading `nothing-valid-refused`). (Stated 2026-11-20 by lane PANTRY-CONFORM, SV-LAW-09.)

- [`math-operator-arity`] **A math operator named `atan2` takes two sub-expressions, and one of any other name takes one.** The information
  model's MathOperator says "The trigonometric functions, sin, cos and tan, take one argument in radians, which
  evaluates to a single float. Other functions take one numerical argument. Further functions might take more than
  one numerical argument, e.g. atan2 (two argument arc tan)" (section 5.91), and MathOperatorNameEnum gives `atan2`
  as "the 2-argument inverse trigonometric tangent obtained from the two arguments" and every other token as a
  function of "the argument" (section 8.25); its class's `logic` admits one or more sub-expressions. So "Arity"
  holds a math operator to two operands under `atan2` and to one under every other name, where its class's own
  bound held one or more. No corpus document and no AlphaTest served item holds a math operator, so no verdict
  moves. This is not a case of documents in conflict. (Stated 2026-11-20 by lane PANTRY-CONFORM, SV-EXPR-03.)

- [`weight-identifier-unique`] **No two weights of one item ref share an identifier.** The information model says of the Weight class's
  `identifier` "An item can have any number of weights, each one is given an identifier that is used to refer to the
  weight in outcomes processing (see the variable and test variables definitions)" (section 7.50.1), and of
  `weight-identifier` "The weight identifier refers to a weight definition in the corresponding
  qti-assessment-item-ref. If no matching definition is found the weight is assumed to be 1.0" (section 7.47.2).
  One identifier written on two weights of one item ref would give a `weight-identifier` two definitions to refer
  to, with two values, and the information model gives no rule that picks one, as reading `identifier-names-one-variable` found of two
  declarations of one name. So "Weight key" refuses two weights of one item ref, compared collapsed
  (`WeightName`, `src/qti/overlay-queries/tests.ts`). This is implied, not stated: no sentence calls a weight's
  identifier unique, and the XSD types it `IdentifierDType` with no key. No corpus test and no AlphaTest test writes
  two weights of one name. This binds pantry and every delivery alike. This is not a case of documents in conflict.
  (Stated 2026-11-20 by lane IMPL-TESTS; upheld by the lead the same day: a weight reference must name one
  definition, section 7.47.2, so the reading refuses only invalid content.)

- [`xhtml-pattern-mask-text`] **An `xhtml` Extended Text's `pattern-mask` is matched against the text the candidate entered, never against the
  markup its response holds.** The information model gives the format: "xhtml - indicates that the text to be
  entered by the candidate is structured text. The value of the response variable is text marked up in XHTML. The
  delivery engine should present an interface suitable for capturing structured text, this might be plain typed text
  interpreted with a set of simple text markup conventions such as those used in wiki page editors or a complete
  WYSIWYG editor" (section 8.42, TextFormatEnum), and says the mask "specifies a regular expression that the
  candidate's response must match in order to be considered valid" (section 5.48.4). It does not say whether, for an
  `xhtml` response, the mask judges the markup the value holds or the text the candidate entered. This reading judges
  the text: the value with each `br` read as a line feed, each boundary between two `p` elements as a blank line,
  each other boundary between two blocks (QTI 3.0.1's block content, `BlockContentModel` §6.3, and the structural
  children those blocks hold: a list's `li`, a definition list's `dt` and `dd`, a table's caption, row groups, rows
  and cells, a figure's `figcaption`) as a line feed, so words in separate blocks are separate words, every other
  tag removed and its character references resolved, which for a value plate writes is exactly the text typed. The
  mask constrains what the candidate enters, and the candidate enters text; the markup is how one editor
  encodes it (plate's textarea writes `p` and `br`, a WYSIWYG editor writes others), so a mask matched against markup
  would judge one entry differently by editor, and a mask that counts words would count tags as words. So
  `<p>one</p><p>two</p>` is matched as `one`, a blank line and `two`, and `<p>hel<b>lo</b></p>` as `hello`. A
  `plain` or `preformatted` Extended Text is matched as typed (reading `pattern-mask-numeric`). `@qti-pie/processing`'s
  admission of an answer reads the text (`textOfXhtml`, `#processing/xhtml.ts`) and matches the mask against it
  (`#processing/admission.ts`); plate's `textOfXhtml` (`#plate/interactions/xhtml-text.ts`), which its island's box
  shows and its hint judges, reads the same text. This binds `@qti-pie/processing`'s admission and plate; pantry
  stores `pattern-mask` as written. This changes no verdict: no item of the 1EdTech corpus or of AlphaTest's content
  holds a `pattern-mask` on an `xhtml` Extended Text. This is not a case of documents in conflict: the information
  model leaves the matched text open. (Decided 2026-11-22 by lane WORDCAP on the coordinator's ruling, for parity
  with AlphaTest's player, which counts an essay's words on its text: mastery-track-player 941a86a,
  `src/components/questions/ExtendedTextInteraction.tsx`, `getWordCount`.)

- [`media-play-under-one-voice`] **A media interaction that the page's one voice pauses keeps the play it counted where its playback had sounded,
  and its resumption is that play, spending none; a playback paused before it sounded is no play.** The information
  model binds the interaction to a count: it "allows the number of times the media object was experienced to be
  reported in the value of the associated response variable, which must be of base-type integer and single
  cardinality" (section 5.92), and the implementation guide says the same, that it "enables measurement of the number
  of times the media object was experienced" (section 3.2.15). Of `max-plays` it says "it must not be possible for
  the candidate to play the media object more than max-play times" (section 5.92.3), of `min-plays` that "the media
  object should be played a minimum number of times by the candidate" (section 5.92.2), and of `loop` that "In
  continuous play mode, once the media object has started to play it should play continuously (subject to max-plays)"
  (section 5.92.4). It names no unit of a play, never forbids a delivery to pause the media, and never says a play
  stopped part way is uncounted; the class "allows more control over the way the candidate interacts with a
  time-based media object" (section 5.92). Plate reads a media object as experienced once it sounds, and so counts as
  reading `media-play-counting` does, a play when a playback begun at rest first sounds, a paused playback resumed being the same play,
  and refuses a play past `max-plays` as it begins, before it sounds. The page's one voice (reading `read-aloud-controls`) pauses a
  Media sounding when the candidate presses another Media's control or a read-aloud control, or a host's own media
  starts. A pause of a playback that sounded is a pause within its play: the count the page posts stays as it was,
  the candidate's next press of the Media resumes where it stopped and spends no play, so under `max-plays` 1 the
  interrupted Media still plays, a pause makes no play and so can never carry the count past `max-plays`, and
  `min-plays` counts the play the pause interrupted. A pause of a playback that never sounded, a press while its data
  still loads followed by another press elsewhere or by the Media's own control, which is its Pause while the play
  loads and stops it, leaves the media at rest with no play counted: nothing of it was
  experienced, so its next press plays and counts, under `max-plays` 1 too. A play refused past `max-plays`, as the
  Media's native controls may start one, takes the voice from nothing. A play the candidate leaves paused, by a press
  elsewhere or by the Media's own Pause, ends when the item is left: the island holds no position across items, so on
  the candidate's return the media is at rest, and its next playback is a new play, which `max-plays` may refuse. A
  looping Media paused so stops playing continuously, which section 5.92.4 asks with "should", a best practice the
  specification's conventions say "does not violate conformance" when set aside (section 1.3); the candidate's own
  press of another player is the candidate's control of the media, as plate's Pause control already is (WCAG 2.2.2),
  and one voice keeps two recordings from sounding at once. So the one voice pauses a Media as it pauses a recording
  read aloud, and the count the page posts is the plays this reading counts. This binds plate, which delivers; pantry
  stores the four characteristics as written and counts no play. This is not a case of documents in conflict. (Stated
  2026-11-25 by lane FORM-AUDIO on edullm-bd's question; pinned in Chrome by plate's UI suite: RB19, two Media
  interactions, one stopping the other mid-play and a read-aloud press stopping one, each posting its one play, and
  one stopped while it loads posting none until its next press sounds; and RB20, a refused play stopping nothing.
  Amended the same day by lane FORM-AUDIO on the reviews: the Media's own Pause stops a play still loading, where its
  control had waited on the play, and RB25 pins it on plate's hydrated items; and a playback whose media cannot play,
  every `source` failed or a `MediaError` reached it, ends at rest, counting the play it counted where it had
  sounded, the Media telling the child beside its control, as RB27 pins.)
- [`pci-configuration-waits`] **A PCI's module configuration gives no load its location, the primary one at most the
  wait before a module's fallback (reading `pci-wait-before-fallback`), and every configuration an item's PCI writes
  is a file the delivery serves.** The information model gives `primary-configuration` and `secondary-configuration`
  one description: "Provides a URL which is a reference to a JSON configuration file which describes the PCI module
  configuration to use for this interaction instance. Relative URLs indicate relative paths in the QTI content
  package" (sections 5.77.1 and 5.77.2). It defines no member of the file. Only the implementation guide does
  (section 3.7.12.2): `waitSeconds` "defines how long the delivery engine should wait for each Javascript file to
  load before timing out. A setting of 0 indicates that no timeout should be used … If "waitSeconds" is not specified
  then a default of 7 seconds should be assumed", and `paths` "provides a collection of AMD module name to URL
  mappings"; the same section says "A delivery engine MAY apply security rules to the URLs from which it will load
  Javascript files". The guide "does not include any normative requirements" (section 1.3; reading
  `response-processing-resource-type`). So the configuration is one "to use", and this delivery uses it for what it
  can use without loading a script the content package's law has not held: it honours `waitSeconds` (0, no timeout;
  absent, 7) as the wait before a fallback, the primary configuration's timing a module's primary where a fallback
  follows it (reading `pci-wait-before-fallback`), so a stated wait is never dropped where it can time anything; and
  it reads no `paths`, a security rule on the URLs it loads script from, so a module loads only from its own
  `primary-path` and `fallback-path`, the locations admission holds to files the delivery serves (`pci-module-location`,
  plate's R2, `#plate/pci/resolve.ts`; `strictSubset` in `#qti/import/admit.ts`). Without it, a configuration's
  `paths` could stand in for a module's missing primary path and load another file than the one admission held,
  first. Admission holds the wait too (`pci-configuration-location`): every `primary-configuration` and `secondary-configuration` a PCI of an item document writes names a
  file among the item's served files (pantry's `ServedFile`), so the delivery can always read it, and a publish whose
  PCI names one it does not serve (outside the package, or of an extension the media policy withholds) is refused. A
  configuration the PCI does not write, the schema's default, is read where the item names that file and waits 7
  where it does not, as before. A configuration file that is not a JSON object with, where written, a non-negative
  finite `waitSeconds` gives plate's `pci-configuration-invalid` and the default wait; every other member is passed
  over. A wait longer than a browser's timer holds (2,147,483.647 seconds: HTML's `setTimeout` takes its delay as a
  WebIDL `long` of milliseconds, and a longer one wraps, firing early, at once just past the bound) is longer than
  any session, so the frame arms no timer for it, as for 0 (`#plate/ui/portable-custom/frame-boot.ts`). An empty
  configuration, valid as an `xs:anyURI`, names no file the item's media is served as, so it is refused too. This
  moves no admission of stored content and no served line: GOLDEN-INSTALL's one configured PCI (a-d6d95092,
  `counter.xml`, its configuration listed and served under edullm's policy) keeps its 30 seconds, and the K–2 forms
  write no configuration, so each of their modules waits 7, each file 29 to 38 KB. This is not a case of documents in
  conflict: the normative model leaves the file's members to the delivery. (Decided 2026-11-25 by edullm-bd on lane
  MODULE-HELD's proposal, after lane RED's counterexample: a configuration's `paths` routed a module held at its own
  fallback to another module's file. Amended 2026-11-26 by reading `pci-wait-before-fallback`: a wait times only a
  primary with a fallback after it, and the secondary configuration's wait, which timed a fallback load, times
  nothing.)
  Amended 2026-12-15 by Bjorn's ruling ("Keep package-local modules and configuration relative to the package,
  including paths maps and declared alternative paths per QTI ... Same admission and playback resolver"): a
  configuration's `paths` now give a location, under the same base and the same rule as a module's own paths
  (`@qti-pie/crust/pci.ts`, `moduleLocationsOf`), to a module that writes no location of its own: the primary
  configuration's `paths` its primary and the secondary's its fallback. A module that writes a `primary-path` or a
  `fallback-path` still loads from its own locations alone, so lane RED's counterexample (a configuration routing a
  module held at its own fallback to another file first) stays impossible, and every location a configuration gives
  names a file of the package, never an address outside it.

- [`integer-lexical`] **An integer's text is read in `xs:integer`'s lexical space, so `+7` and `007` name 7; a Text Entry bound to an
  integer reads the candidate's text in that space, in its `base`; and plate's codec, which carries an integer
  already read, writes and reads each integer in one spelling, its canonical digits.** The XSD types a value's text
  as a string and fixes no integer form in it: `qti-value` is a `ValueDType`, an extension of `xs:normalizedString`
  (`imsqti_asiv3p0p1_v1p0.xsd` line 34905), `qti-base-value` a `BaseValueDType`, an extension of `xs:string` (line
  34176), and `map-key` an `xs:normalizedString` (reading `typed-value-whitespace`). The information model decides: its integer base type is
  "the same as the set of values defined by the integer primitiveType" (section 8.14, BaseTypeEnum, normative), and
  wherever the XSD types that primitive itself, it is one of XML Schema's integers: IntegerOrVariableRef, whose super
  class is "Integer (PrimitiveType)" (section 9.3.3), is a union whose integer member is
  `<xs:restriction base="xs:integer" />` (`qti-random-integer`'s `min` and `max`, lines 24345 to 24361; `figures`,
  lines 27126 to 27130), and IntegerList, of which "Each integer value is of primitiveType Integer" (section 9.1.2),
  is `IntegerListDType`, a restriction of `xs:int` (line 23961). The two share one lexical space: "integer has a
  lexical representation consisting of a finite-length sequence of decimal digits (#x30-#x39) with an optional
  leading sign. If the sign is omitted, "+" is assumed. For example: -1, 0, 12678967543233, +100000." (XML Schema
  Part 2, section 3.3.13.1; `int`'s, section 3.3.17.1, says the same). The canonical representation, which prohibits
  "the preceding optional "+" sign" and "leading zeroes" (section 3.3.13.2), is the one form of each value a
  processor writes, never a bound on what it reads. The informative texts agree: Appendix A1.3 gives "Integer - the
  integer data-type (this is derived from the "decimal" data-type i.e. no decimal places)", and the binding's Table
  2.9, in a section marked "This Section is NOT NORMATIVE", "This is mapped to the XML "xs:integer" data-type". So,
  as reading `boolean-lexical` reads a boolean through its primitive's type, `+7`, `007` and `+007` are the integer 7 in a
  `qti-value`, a `qti-base-value`, a `map-key`, a default and a correct response alike, trimmed in element text and
  collapsed in an attribute (reading `typed-value-whitespace`), at any size (reading `integer-unbounded`); `7.0`, `1e3`, `0x7`, a fullwidth `７`, `7 7`, `+`
  and `-` are no integer. plate's attribute reader (`#plate/model/attributes.ts`), pantry's integer domain
  (`integerPattern`, `#qti/grammar/domains.ts`) and `@qti-pie/processing`'s lexical reader (`readInteger`,
  `#processing/lexical.ts`) read it so.

  A response variable's value is a value of its base type, an integer for an integer response, never text, and QTI
  3.0.1 states no form in which a candidate's client hands one to a delivery engine: the one binding for exchanging a
  variable, a PCI's JSON, writes an integer as a JSON number (`{ "base" : {"integer" : 123 } }`, the implementation
  guide's Appendix C, a guide that "does not include any normative requirements"). So how plate carries a value it
  holds is plate's own format, not a lexical form of QTI's, and policy: `PostedResponses` (`src/codec/values.ts`),
  the one codec of a posted answer, writes an integer, and each coordinate of a point, as its canonical decimal
  digits (`0`, or an optional `-` and digits whose first is not `0`, as `String` writes a `bigint`) and reads that
  form and no other (`IntegerFromDigits`), and it writes negative zero by its name `"-0"` alone, never as the number
  `-0` (`FloatNumber`), and a file's size, a count of bytes, writes zero as `0` alone. Each value then has one
  encoded form, as each float already had, and the codec reads exactly what it writes: its own output, never a
  candidate's text, which the next paragraph reads before any value is posted. It had decoded an integer by Effect's
  `BigIntFromString`, `^-?\d+$`, which took `007` and `-0` beside `7` and `0`.

  The information model says of a Text Entry's `base`: "If the string interaction is bound to a numeric response
  variable then the base attribute must be used to set the number base in which to interpret the value entered by the
  candidate" (section 5.162.2; of an Extended Text, section 5.48.1), and the XSD types it `xs:int` with
  `default="10"` (line 33540). It states no syntax for the entered text: white space around it, a sign and leading
  zeros are open, and section 2.4.2.2's "the numeric value of the string typed by the candidate" stands in a section
  marked "This Section is NOT NORMATIVE". This reading reads the text as a value of the base type the response is
  declared with, in the lexical space above, in the interaction's base: XML white space (space, tab, line feed,
  carriage return) at either end is shed, as `xs:integer`'s `collapse` sheds it, then an optional `+` or `-` and one
  or more digits below the base, `a` to `z` in either case from 10, leading zeros allowed, exact at any size (reading
  `integer-unbounded`). Blank text is no answer, and any other text is no value of the base type, of which the response holds none. So
  ` 7`, `7 `, `+7` and `007` are 7 in base 10, and `0x7`, `7.0`, `1e3`, a no-break space beside a digit and `1 000`
  are no integer. plate's `readTyped` (`src/model/typed-text.ts`), from which the typed islands derive their
  responses and which `@qti-pie/plate` exports for server code, is this reading's one implementation, and a record's
  `integerValue` (reading `record-number-fields`) reads its digits so.

  A grader that reads a candidate's typed text, AlphaTest's marked grader among them, reads it by the third
  paragraph, and a value an item writes by the first; neither is read by plate's codec, which reads no text.
  AlphaTest's marked grader at backend 0e52b86b read a typed integer by `^-?[0-9]+$`, untrimmed and within 32 bits,
  after plate's `BigIntFromString`, and so refused ` 7`, `7 ` and `+7`, which qti-pie's delivery grades as 7. This
  binds plate, pantry and the QTI database. It changes no verdict of qti-pie's: its readers of an item's integers and
  of a typed one already read so, and its islands post only canonical integers and negative zero by name, so the
  codec's one spelling refuses nothing a page posts. This is not a case of documents in conflict: the XSD fixes no
  integer form, the information model's primitive does, and a typed number's syntax and plate's own format are open,
  which the coordinator ruled. (Stated 2026-11-25 by lane SPEC-INTEGER, on metis's AT-GRADING differential, under the
  owner's rule that QTI 3.0.1's normative text decides; the codec's one spelling and the typed syntax decided the
  same day by the coordinator, edullm-bd.)

- [`string-match-substring`] **`qti-string-match` with the deprecated `substring` true is true where the first string
  contains the second; `qti-substring` is true where the first string is a substring of the second: the two run in
  opposite directions.** The information model says of StringMatch's `substring` "This attribute is now deprecated,
  the substring operator should be used instead. If true, then the comparison returns true if the first string
  contains the second one, otherwise it returns true only if they match entirely." (section 5.138.2), and of
  Substring "The result is a single boolean with a value of true if the first expression is a substring of the second
  expression and false if it isn't" (section 5.139). Both texts are normative and plain; the deprecation points to
  `qti-substring` for the same test with its operands the other way round. `@qti-pie/processing` keeps both
  directions, as the SQL grader did; primer read string-match's the substring's way, which this reading refuses. This
  binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-CORE,
  D11.)

- [`non-finite-result-null`] **A `qti-divide` or `qti-power` whose result is not a finite double is NULL, whatever
  its operands.** The information model says of divide "if it is zero or the resulting value is outside the value set
  defined by float (not including positive and negative infinity) then the operator should result in NULL" (section
  2.11.3.19) and of power "If the resulting value is outside the value set defined by float (not including positive
  and negative infinity) then the operator shall result in NULL" (section 2.11.3.30). The parenthesis takes the
  infinities out of the value set a result must lie in, and NaN is no number, so a result that is an infinity or NaN
  is NULL: `INF / 2`, `1 / 0`, `10 ** 400` and `(-1) ** 0.5` among them. An infinite operand is no NULL by itself: `1
     / INF` is 0. The SQL grader read so, and `@qti-pie/processing` does. This binds `@qti-pie/processing`. This is not
  a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`empty-is-null`] **An empty string and an empty container are NULL in every value `@qti-pie/processing` holds, and
  no value it holds is either.** The information model says "Empty containers and empty strings are always treated as
  NULL values" (section 2.2.2). The package's value model cannot represent either: a container holds at least one
  member and a string, identifier or URI at least one character, and every constructor gives NULL of the declared
  type in their place (`src/value.ts`). So a response posted as `""`, a container an operator empties (`qti-delete`
  of every member, a `qti-multiple` of NULLs alone), a custom operator's empty result and a `qti-base-value` of base
  type string with no text are each NULL, `qti-is-null` is true of each, and `qti-match` of two of them is NULL. This
  binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-CORE,
  D11.)

- [`failed-run-typed`] **A processing run that fails gives a typed failure, never a value: the attempt or the take it
  processed stays unprocessed.** Reading `engine-size-limit` aborts a run that passes the computation bound, and
  reading `completion-status-values` fails a run that sets a value of another type or `completionStatus` outside its
  four values. `@qti-pie/processing` gives such a run's result as a failure (`Failed` in `src/session.ts`:
  `computation-bound`, `set-type`, `completion-status`, each with the place of the expression or rule), which no
  write can take as a grade, since only the evaluator mints one (`Graded`). It never throws for an input: a failure
  is a value the caller matches. This binds `@qti-pie/processing` and its callers. This is not a case of documents in
  conflict. (Stated 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`exact-float-sum`] **A sum of floats is the exact sum of the doubles' values rounded once to the nearest double,
  ties to even: `qti-sum`, `qti-map-response`'s and `qti-map-response-point`'s sums, `qti-test-variables`', and a
  `qti-stats-operator`'s sums.** The information model states no order of summation (sections 2.11.3.16, 2.11.1.5,
  2.11.2.8, 2.11.3.42), and a fold in document order gives an order's rounding errors: 0.1 + 0.2 + 0.3 folds to
  0.6000000000000001 and reordered to 0.6. Summing the exact binary values and rounding once gives every order the
  same result, the one nearest the true sum; a mean or a variance is likewise computed on the exact values and
  rounded once. An integer operand of a float sum takes part at its exact value where it lies within the double range
  (reading `integer-unbounded` sets one beyond it to the largest finite double of its sign before any float
  arithmetic, which the SQL grader's exact over-range arithmetic did not). `qti-product` and `qti-subtract` are
  in-order IEEE arithmetic. The lead's ruling of 2026-11-20 for the SQL grader, registered here for
  `@qti-pie/processing` (its exact kernel, `src/numbers.ts`). This binds `@qti-pie/processing`. This is not a case of
  documents in conflict. (Stated 2026-11-26 by lanes QP-PROC-CORE and QP-PROC-OPS, D2, D11.)

- [`min-max-nan-null`] **`qti-min` and `qti-max` of a NaN operand are NULL.** The information model gives min and max
  "the smallest (largest) value of the sub-expressions" and NULL "If any of the sub-expressions is NULL" (sections
  2.11.3.12, 2.11.3.13), and states nothing of NaN, which no ordering of the doubles places. A NaN has no rank among
  the operands, so there is no smallest or largest to give, and the result is NULL, as the SQL grader read it. This
  binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-CORE,
  D11.)

- [`round-to-finite`] **A `qti-round-to` of a finite value gives a finite value: a decimal past the largest finite
  double rounds to it.** The information model gives round-to the value rounded to the figures it names (section
  2.11.3.43), and reading `format-float-rounding` reads the deciding digit from the double's exact decimal; rounding
  up a value near the largest finite double can name a decimal beyond it, which no double holds. The float base type
  holds no infinity a finite operand gives, so the result is the largest finite double of its sign. So, too, `1.005`
  rounded to three significant figures is `1`: the double nearest 1.005 is 1.00499999999999989…, whose deciding digit
  is 4. This binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated 2026-11-26 by lane
  QP-PROC-OPS through QP-PROC-CORE, D2, D11.)

- [`log-of-zero-null`] **A `qti-math-operator` `ln` or `log` of 0 is NULL.** The information model says of the math
  operator "if the argument is outside the domain of the function ... the result is NULL" (section 2.11.3.39), and 0
  is outside the domain of the logarithm, which is defined on the positive numbers. So `ln(0)` and `log(0)` are NULL,
  never the −INF JavaScript's `Math.log` gives; the SQL grader gave −INF. This binds `@qti-pie/processing`. This is
  not a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-OPS through QP-PROC-CORE, D11.)

- [`draw-stream`] **Template and response processing draw from one keyed stream, in evaluation order, the contract
  plate's engine and the SQL grader kept.** QTI states no algorithm for its random expressions (sections 2.11.3.36,
  6.9.38, 6.9.39). An item session's draws are a function of its seed alone: the item's processing seed is the
  lowercase hexadecimal HMAC-SHA-256, keyed by the decision's seed, of `processing`, the package and the item's
  identifier joined by U+001F; the stream is HMAC-SHA-256 in counter mode keyed by that seed, block b the tag of the
  label's UTF-8 bytes then b as four big-endian bytes, draw j the big-endian 32-bit word j mod 8 of block ⌊j / 8⌋;
  template processing draws under `served␟template␟<identifier>`, an attempt's response processing under
  `served␟response␟<numAttempts>`. A float is the top 27 bits of one draw above the top 26 of the next over 2^53; an
  integer below a count is drawn by rejection over the fewest 32-bit words that hold the count's bits. Draws are
  taken in evaluation order; a range that holds no value draws nothing (reading `null-results`, its item 8); each
  pass of `qti-repeat` draws anew. `@qti-pie/processing` computes the stream with its own SHA-256 (`src/sha256.ts`,
  `src/stream.ts`, `src/draws.ts`), since it loads no `node:crypto`, and its tests hold it to vectors computed with
  plate's code. This binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated 2026-11-26 by
  lane QP-PROC-CORE, QP-PROC-DIFF's contract, D11.)

- [`host-fold-and-math`] **A case-insensitive text comparison folds each text by JavaScript's `toUpperCase` then
  `toLowerCase`, and a math operator computes by JavaScript's `Math`, on the Node the package runs on.** The
  information model names no case folding for `case-sensitive="false"` (sections 5.138.1, 5.139.1, 7.21.3) and no
  precision for `qti-math-operator`'s functions (section 2.11.3.39). The owner's ruling D3 (2026-11-26) takes the
  host's: "use pure js Math libraries direct ... we hard assume node", so `@qti-pie/processing` folds and computes
  with the ECMAScript built-ins of the Node it runs on (its Unicode tables and its libm), and pins no table of its
  own; the SQL grader's port of V8's libm is deleted with nothing in its place. A last-bit difference from the SQL
  grader on a transcendental function is accepted; no served item uses `qti-math-operator` (reading
  `math-operator-arity`). This binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated
  2026-11-26 by lane QP-PROC-CORE, D3, D11.)

- [`any-n-empty-range`] **`qti-any-n` with `min` above `max` is false.** The information model says the result "is
  true if at least min of the sub-expressions are true and at most max of the sub-expressions are true ... If one or
  more sub-expressions are NULL then it is possible that neither of these conditions is satisfied, in which case the
  operator results in NULL" (section 2.11.3.1). Where `min` is above `max` no count of trues is at least `min` and at
  most `max`, so no reading of the NULLs makes the result true: it is false, not NULL. `@qti-pie/processing` reads so
  (`anyNOf` in `src/operators/logic.ts`); plate's engine gave NULL where NULLs stood. It moves a verdict only for a
  document that writes `min` above `max`. This binds `@qti-pie/processing`. This is not a case of documents in
  conflict. (Stated 2026-11-26 by lane QP-PROC-CORE, D11.)

- [`exact-comparison`] **A comparison of an integer with a float decides on their exact values, never on the
  integer's nearest double.** `qti-lt`, `qti-gt`, `qti-lte`, `qti-gte` and `qti-equal` in exact mode compare two
  numbers (sections 2.11.3.3, 2.11.3.22, 2.11.3.23, 2.11.3.26, 2.11.3.27), and the information model names no
  conversion for an integer beside a float. Converting the integer first would decide on a value neither operand
  holds: 9007199254740993 converts to the double 9007199254740992, so it would equal that float. The integer is
  compared at its exact value, and 9007199254740993 is greater than the float 9007199254740992. Arithmetic is another
  matter: an integer meets a float as its nearest finite double before any float operation (reading
  `integer-unbounded`, reading `exact-float-sum`). This binds `@qti-pie/processing` (its exact kernel,
  `src/numbers.ts`). This is not a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-OPS through
  QP-PROC-CORE, D2, D11.)

- [`exact-statistics`] **A `qti-stats-operator`'s mean, variances and deviations are computed on the members' exact
  values and rounded once.** The information model gives the five statistics (section 2.11.3.42, StatsOperatorEnum)
  and no order of computation. The mean and the two variances are the nearest doubles of their exact rationals over
  the members' binary values (n·Σx² − (Σx)² over n² for the population variance, over n(n − 1) for the sample
  variance), and a deviation is the correctly rounded square root of its exact variance, so no order of the members
  and no intermediate rounding moves a result. A NaN member gives NULL; an infinite member leaves only IEEE 754's
  mean; the variances and deviations need two members or more, a population's too (StatsOperatorEnum). Plate's engine
  scaled the members and folded in order. This binds `@qti-pie/processing`. This is not a case of documents in
  conflict. (Stated 2026-11-26 by lane QP-PROC-OPS through QP-PROC-CORE, D2, D11.)

- [`area-percent-resolved`] **An area's percentage coordinates are resolved when the document is compiled, against
  the size of the image the area lies on, and a document whose area has a percentage where that image states no size
  is refused.** QTI's Coords says a coordinate may be a percentage of the image's size (section 7.9), and reading
  `circle-percentage-radius` takes a circle's radius of the smaller of its width and height; an x coordinate's
  percentage is of the width and a y coordinate's of the height. `@qti-pie/processing` takes the image of the
  interaction the area's response binds (a Select Point's image, a Position Object's stage, at the size the document
  writes) and resolves every area once (`src/compile/area.ts`), so its reader meets an area whose coordinates are
  integers over one denominator: everywhere, nowhere, a rect with its corners ordered, a circle, an ellipse or a poly
  of three vertices or more, coordinates that fit no shape read as reading `area-coords-fit` reads them, a point on
  an edge inside (reading `area-mapping`). A percentage is no length without the image's size, so such a document has
  no value to grade and publication refuses it. The SQL grader and plate's engine read 50% as 50 pixels; this changes
  a verdict only for a document that writes a percentage. This binds `@qti-pie/processing` and publication. This is
  not a case of documents in conflict. (Stated 2026-11-26 by lanes QP-PROC-OPS and QP-PROC-CORE, D11.)

- [`match-multiset`] **`qti-match` compares a multiple as a multiset, an ordered value position by position, a pair
  unordered and a record field by field, each member by its value.** The information model says match "takes two
  sub-expressions which must both have the same base-type and cardinality. The result is a single boolean with a
  value of true if the two expressions represent the same value" (section 2.11.3.28); a multiple is an unordered
  container that may hold a value more than once (section 2.4.3.4's example counts duplicates), an ordered container
  a sequence, and a pair unordered (section 8.14). So two multiples match where each value occurs as often in one as
  in the other, two ordered values where each position holds the same value, two pairs in either order, and two
  records where they hold the same fields with the same values. Each member is compared by value (`sameScalar`,
  `src/value.ts`): a float by `===`, so NaN matches nothing and −0 matches 0, a file by its octets, content type and
  name. A duration operand is refused (reading `index-and-delete-operands`). This binds `@qti-pie/processing`. This
  is not a case of documents in conflict. (Stated 2026-11-26 by lane QP-PROC-OPS through QP-PROC-CORE, D11.)

- [`inline-choice-required`] **Under `validate-responses`, an Inline Choice whose `required` is true refuses an
  answer that selects no choice.** The information model says of InlineChoiceInteraction's `required` "If 'true' then
  a choice must be selected by the candidate in order to form a valid response to the interaction" (section 5.74.2),
  and of `validate-responses` that "the candidates are not allowed to submit the item until they have provided valid
  responses for all interactions" (section 7.19.7). So an inline choice with `required` true needs at least one
  choice, as its `min-choices` would ask, and an answer without one is refused before it is graded, under
  `validate-responses` alone, as a limit that needs a valid response (reading `response-limits` sets them apart from
  what no control lets the candidate give). `@qti-pie/processing`'s admission refuses so (`src/admission.ts`), as the
  SQL grader's did. This binds `@qti-pie/processing`. This is not a case of documents in conflict. (Stated 2026-11-26
  by lane QP-PROC-CORE, D6, D11.)

- [`end-attempt-validation`] **`validate-responses` refuses no answer whose attempt the candidate ended through an
  End Attempt written `count-attempt="false"`.** Reading `end-attempt-count` reads such an End Attempt, a hint
  button among them, as ending an attempt without spending one: `numAttempts` stays where it was. ItemSessionControl's
  `validate-responses` governs what a candidate submits as an attempt: "When validate-responses is turned on (true)
  then the candidates are not allowed to submit the item until they have provided valid responses for all
  interactions" (section 7.19.7). A press that spends no attempt submits no attempt of the item, so it is no
  submission that rule holds back: a hint asked for before the item is answered is given, and the responses the press
  carries are processed as they stand. A limit on what the candidate is allowed to give at all (reading
  `response-limits`) still refuses the answer, since no press makes such a response one a control could give. An End
  Attempt written `true` or unwritten ends a counted attempt, which `validate-responses` holds as it holds any
  submission. `@qti-pie/processing`'s `gradeAnswer` admits so: it applies `validate-responses` only where
  `countsAttempt` answers true (`src/grade.ts`, `src/session.ts`). This binds `@qti-pie/processing`. This is not a
  case of documents in conflict: neither the information model nor the XSD states how the two attributes meet, and
  the coordinator ruled. (Stated 2026-11-26 by lane QP-PROC-CORE, on QP-PROC-DIFF's differential, R1, ruled by
  edullm-bd.)

- [`pci-wait-before-fallback`] **A timeout means only "load the fallback": a PCI module's primary location is waited
  for its configuration's `waitSeconds` only where a fallback follows it, and a location with nothing after it, a
  primary with no fallback or any fallback, waits for its own script's load or error, never for a clock.** The
  information model gives a module its `primary-path`, "the primary location from which to load the Javascript
  module" (section 7.17.2), and its `fallback-path`, "the location from which to load the Javascript module if the
  module can't be loaded from the primary location" (section 7.17.3), and states no wait. Only the implementation
  guide does, and it "does not include any normative requirements" (section 1.3; reading
  `response-processing-resource-type`): `waitSeconds` "defines how long the delivery engine should wait for each
  Javascript file to load before timing out. A setting of 0 indicates that no timeout should be used (however this
  may prevent a fallback configuration from being used)" (section 3.7.12.2); the fallback locations are "those to be
  used if a timeout or a fatal error (such as a 403 error) is encountered when attempting to load the module from the
  primary location" (section 3.7.12.3); and Appendix D gives the wait as "how long the delivery engine should wait
  for a response from any of the URLs in the file before falling back to the fallback configuration, or reporting an
  error for a failure on a fallback url". So the guide's reason for a timeout is the fallback: its one caveat on 0 is
  that a fallback may then go unused. A timeout gains a delivery something only where a location follows; at the last
  location it turns a load that is slow, not failed, into a failure with nothing to load instead, and an interaction
  that would have run does not. This delivery reads `waitSeconds` as the wait before a fallback. The primary
  configuration's (7 when it states none; 0, and a wait past a timer's bound, no limit, as reading
  `pci-configuration-waits` says) times a module's primary where the module has a fallback, which then loads; nothing
  else is timed: a primary with no fallback, a fallback, and a fallback alone each wait for their script's `load` or
  `error`, the load failing at once when the script ran and defined no such module, so no location waits forever on a
  script that has already run. The secondary configuration's `waitSeconds`, which Appendix D would give a fallback
  load, times nothing; the file stays one the PCI writes and the delivery reads, plate naming one that is no
  configuration (`pci-configuration-invalid`), so reading `pci-configuration-waits`'s law, which holds it to a served
  file, does not move. plate holds this by construction: a route carries a wait only inside its fallback
  (`ModuleFallback`'s `primaryWaitSeconds`, R3 and R4 of `#plate/pci/resolve.ts`, and the frame protocol's
  `PciFrameFallback`), so a host that drops a fallback it does not serve drops its wait with it, and the frame
  (`#plate/ui/portable-custom/frame-boot.ts`) arms a clock for a primary with a fallback alone. This binds plate, and
  the ledger and specimen, which carry plate's routes; pantry stores both configuration attributes as written. It
  moves no admission and no stored line: a module with no fallback, as specimen's alpha items write theirs, waits for
  its script where it had failed once 7 seconds ran out. The reading sets aside two of the guide's own phrasings:
  §3.7.12.2's "how long the delivery engine should wait for each Javascript file to load before timing out", which,
  read alone, would time every file, a last one too, and Appendix D's "reporting an error for a failure on a fallback
  url"; it keeps the timeout where §3.7.12.2's own caveat and §3.7.12.3 put its purpose, before a fallback. A load is
  decided at its script's `load` event, as RequireJS decides it: its `completeLoad`, which `onScriptLoad` runs at the
  script's `load`, takes the `define` calls made by then, and under `enforceDefine` fails a module that made none,
  "No define call for" it, or loads its path fallback (RequireJS 2.3.7, `require.js`). So a module whose script
  defines it only in a later task, a timer's, or a promise's that settles in a later task (after a fetch, say), is
  refused by name, "defined no module", or falls back where it has a fallback: no clock waits on a script that has
  run. A promise that settles while the script runs defines the module in a microtask, at the script's own microtask
  checkpoint, before its `load`, and the module loads. This is not a case of documents in conflict: the normative
  model states no wait, and the guide that states one is informative. (Stated 2026-11-26 by lane FORM-AUDIO on
  edullm-bd's ruling, after a counter-tray item's module, which has no fallback, failed under load when its 7-second
  wait ran out before its script arrived.)

- [`class-keyed-operators`] **Three of TimeBack's custom operators are named by their `class`; every other operator by its
  `definition`, and the two never name different operators.** QTI 3.0.1 §5.37 gives `qti-custom-operator` a
  `definition`, "a URI that identifies the definition of the custom operator in the global namespace", and a `class`,
  which "allows simple sub-classes to be named. The definition of a sub-class is tool specific". The definition is the
  operator's identity, so `@qti-pie/processing`'s registry keys every operator by it (its `tag:` URI, or an outside
  grader's URL by the URL's SHA-256, reading `outside-grader-family`). Three operators TimeBack's store holds write no
  definition that names them: `com.alpha-1edtech.AlgebraicEquivalence` writes none, `com.alpha-1edtech.FRQGraderScore`'s
  is ignored (its host posts to its one free-response grader) and `com.alpha-1edtech.AsyncScore`'s is the URL of the
  grader each attempt is handed to. These three are sub-classes whose definition this tool supplies, its module, so the
  registry keys them by class, in a reverse-DNS namespace no operator of ours uses. An element whose definition names an
  operator means it, and is refused where its class names one of the three (the two would disagree); an element whose
  definition names none means the class-keyed operator its class names; any other is refused, `unknown-operator`. So no
  class changes what a definition-keyed operator means, and no URI reaches a class-keyed one (`customOperatorIn`,
  `src/registry.ts`). AsyncScore's presence anywhere in an item, reached or not, makes each attempt pending on its
  grader before any rule runs (`CompiledItem.handoff`), as TimeBack's service hands such an item off. (Stated
  2026-11-29 by lane QP-TB-OPS, on main's ruling C5 1 and REV-QTI's A5.)

- [`outside-grader-family`] **An outside grader is a recorded operator keyed by its full `definition`, one family, a closed
  set.** QTI 3.0.1 §5.37 anticipates custom operators linking processing "to instances of web-service based processing
  engines"; TimeBack's `com.alpha-1edtech.ExternalApiScore` names each instance by its URL in `definition`. Each URL
  is an operator of its own, recorded, never computed (D8): the run demands its answer with where it stands (its
  definition as written, the outcome its parent sets, the item's first response), the host fetches it, and the reply
  decoders (`src/alpha/operators/grader-replies.ts`) give the answer handed in: the grader's score, or a record of it
  and its feedback where the outcome it sets is a record; 0 where it gave no score, so the item's own rules grade the
  attempt, as TimeBack's service grades it. The URLs are endpoints this public repository must not hold, so each is
  keyed by its SHA-256; the set is the census of TimeBack's store with AlphaTest's essay graders, two of which are
  TimeBack URLs, one family (`src/alpha/operators/outside-graders.ts`); an item naming any other URL does not compile.
  The grader's score is the operator's value and nothing more: whether the answer is correct is the item's rules and
  its declared full marks (reading `reply-summary`). (Stated 2026-11-29 by lane QP-TB-OPS, on main's rulings C5 1-2 and
  REV-QTI's A11-A12.)

- [`reply-summary`] **A grading service's reply reports SCORE, full marks from declarations, and full credit, and shows
  the candidate only the outcomes a candidate may see.** `summaryOf` (`src/summary.ts`): the score is SCORE in points (0
  where NULL); full marks are the item's declared maximum, SCORE's `normal-maximum` or else its MAXSCORE (reading
  `declared-maximum`), else the scoring law's maximum, an all-or-nothing item's one positive SCORE constant read from
  the document (§5.108); the answer is correct where SCORE is at or above SCORE's `mastery-value`, where it declares one (§4.5.9's
  "above which" read as at or above; main's approval of 2026-11-29), else at or above full marks, full credit as
  TimeBack's old service read it (main's ruling of 2026-11-29: never exact float equality), a SCORE past the item's
  maximum, which the core refuses as no grade, summarised as correct. `candidateOutcomes` drops every outcome whose
  `view` (an `xs:list` of QTI's View vocabulary, each token refused where it names no view) does not list `candidate`, so `view="author"` and `view="author tutor"`
  working outcomes, which hold normalised answer keys, never reach a candidate's application, and sets MAXSCORE to full
  marks. (Stated 2026-11-29 by lane QP-TB-OPS, on main's score contract of 2026-11-29 11:05Z and REV-QTI's A1, A3,
  A4.)

## TimeBack fallbacks

- [`census-retired-timeback-fallbacks`] **What TimeBack's store holds that its old service tolerated and QTI 3.0.1
  does not say is repaired in the content, each repair recorded per item; nothing reads it at grading.** Each fallback
  below is a repair a converter writes into an item's text (`@qti-pie/processing/alpha/timeback-repairs.ts`: the
  text's rules, then the tree's, then the choices renamed, each naming itself in the item's record), and TimeBack's
  items are graded by the core's own `compileItem`, the one compile of an item: no other exists
  (`src/alpha/fallback-reach.test.ts`, "an item's compile"), so an item no repair was written into is judged as QTI
  3.0.1 judges it, keys a candidate cannot enter or that never earn the maximum refused with every other item's
  (QTI-service, relaying Bjorn, 2026-12-11: every TimeBack read-time path becomes a recorded content fix in its
  converter, and the TimeBack entry is deleted). A grading service's own policy beside the core (the grader hosts an
  AsyncScore may hand off to, the binding of its posted texts) is
  `@qti-pie/processing/alpha/service.ts`, which reaches no repair. A fallback is
  deleted only by a laneA fallback is
  deleted only by a lane that shows, over the store it serves, a count in which no item needs it (Bjorn, 2026-12-10:
  "(a) Delete each workaround when a count of the store shows zero items need it. Then: each one goes as soon as
  content is fixed; the two nothing needs go now; no child's answer goes ungradable."; it replaces his rulings of
  2026-11-29 and 2026-12-04, which removed every fallback on 2026-12-31). No clock or date decides one: the package
  reads none, and exports no removal day. Each fallback's count is a row of `fallbackCensus`
  (`src/alpha/timeback/census.ts`), keyed by its id, which `src/alpha/timeback/census.test.ts` holds to exactly the
  fallbacks the entry applies, so the lane that deletes a fallback deletes its row and cites its own count. A row holds
  two numbers: the items the fallback changes, and the items it is needed for, which the entry compiles with every
  fallback and refuses with that one skipped alone (refused, a child's answers to it go ungradable); a reading applied
  as a response is bound or graded rather than to the item (`outside-grader-held-score`, and `text-entry-normalise`
  and `typed-number-reading`, which the binding applied when the census was taken and the content now carries)
  refuses no item when skipped, so its second count is `unmeasured`. The rows are lane
  DEC31's census of 2026-12-09 (alphatest, `tb-summary.txt`): 3,474,328 items of TimeBack's store, at this package's
  vendored codemod build. It found two fallbacks that changed no item, `async-score-handoff` (an item holding an
  AsyncScore was its hand-off alone, whatever else it held) and `match-operand-run` (a `qti-match` of more than two
  operands read as the `qti-or` of its first matched with each other), and both went with the ruling: an item of
  either shape now meets the core's compile as written. `outside-grader-record-field` (a `qti-variable` of a record
  outcome writing a `field` attribute, no QTI attribute, read as the whole record) went on the same census, its row
  0 changed and 0 needed: STORE-DECLARE's content rule `grader-points` writes such a read as QTI's
  `qti-field-value` before it. The fallbacks:
  - `value-literal`: a `qti-value` written in response processing where an expression stands, with its `base-type`,
    is read as the `qti-base-value` it spells (`src/alpha/value-literals.ts`); QTI 3.0.1's expression group has no
    `qti-value`, and the old service bound both names to one `baseValue` (`expressions/built-in.ts:31-32`), which
    refuses one without a `base-type`, as the core still does.
  - `outside-grader-held-score` and `outside-grader-number` (DR-F3, `src/alpha/operators/grader-replies.ts`):
    the score an outside grader's operator hands the item's rules is held to [0, the grader's own scale]
    (`onScale`; the scale its contract states, from GRADER-FAMILY's registry: every ExternalApiScore instance 1,
    the free-response grader 100, `graderScale` by the census row's `scale`), NaN as 0, so a reply past its
    grader's contract (an 85 from a grader out of 1) never puts SCORE past what the item's rules scale it to,
    which the core would read as `score-bound`; held, not rescaled, because every rule
    TimeBack's items write on such a SCORE compares it with 1 or less (`SCORE >= 1`, `SCORE > 0`), which a held
    score passes exactly where the raw one did. A score that is no JSON number is read through ECMAScript's
    `Number`, as the old service read it (`external-api-score.ts:186-191`: `"0.85"` 0.85, `"85"` 85, `true` 1,
    `""` 0, `"abc"` NaN). The old service's 0.7 / 70 threshold reaches nothing: a record answer carries the grader's own text alone, and no Correct or Incorrect of the host's stands in for text the grader did not write. The reply itself is reading `reply-summary`'s, one rule for every
    item (main's binding ruling, 2026-11-29): SCORE in points, the item's full marks, correct at its
    `mastery-value` or full credit, an outside grader's own text as feedback where FEEDBACK holds none; an item
    that scores a grader's verdict out of N points says so in its rules (STORE-DECLARE's content rule
    `grader-points`). The permanent form is content: graders answering numbers within their scale.
  - `outside-grader-operands`: an ExternalApiScore's operands are dropped; its items write the grader's prompt there
    for the grader to read in the item's XML, and the old service never evaluated them (`custom-operator.ts`,
    `graderOperands`).
  - `outside-grader-unread-default`, `outside-grader-null-score`
    (`@qti-pie/processing/alpha/timeback/outside-grader-outcomes.ts`), in an item whose response processing holds an
    ExternalApiScore: an outcome whose default no grade reads declares none (a top-level rule sets it whichever way it runs, before
    which no rule may read it, by any attribute naming it, or end the processing; no `qti-default` reads it; not
    MAXSCORE), so a default no value of its type can be (a record's `qti-value` naming no field, a float with no
    number) no longer refuses the item; and SCORE left NULL by the rules is set to 0 before each `qti-exit-response`, in a condition's branches and in a fragment, and last, so on every path. The old service kept a record
    default's named fields alone and `parseFloat`ed a number's text (`assessment-item.ts`, `declaredDefault`), and
    read a NULL or record SCORE as 0 (`process.ts`, `summarize`); where the grader gave a score its verdict stood
    whatever SCORE was (`context.ts`, `scoredBy`), which TimeBack's reply no longer lets stand (one reply rule,
    above): the item's SCORE decides. TimeBack's AP essays set
    SCORE from the record's field `score`, which the grader's record (`SCORE`, `feedback`, `FEEDBACK`) never
    holds, so the core failed every attempt (score-bound) or refused the item for its defaults.
  - `text-entry-normalise` (DR-F1, DEV-RULINGS §1), a converter of the tree that writes the reading into the
    content (`src/alpha/timeback/text-entry.ts`): every read in the response processing of a string response bound
    to a text-entry or extended-text interaction (its `qti-variable`, and its `qti-correct`) is read through the
    registered operator `normalize-text` (`src/alpha/operators/normalize-text.ts`): the old service's text
    normalisation (zero-width characters deleted, white-space runs one space and trimmed, curly quotes straight,
    dashes as `-`) and, where the whole text is arithmetic-like, its arithmetic spelling (spaces around brackets and
    signs deleted, whole thousands groups without commas, `×` and `·` as `*`, `÷` as `/`) (`normalize-text.ts:18-40`,
    `:85-110`); a text that is blank, zero-width or empty math boxes alone is NULL, as the binding bound it, so a
    negated match or a null guard reads it as before; a container's texts are each read, the blank ones dropped. A
    published template reading the response is written out as its rules first, so the reads are in the content. The
    keys are normalised in the content (the old fallback `text-entry-keys`, now part of this converter): its map keys
    (the last of two keys that read as one standing, as the old service's maps kept it) and the string literals
    beside it in match, string-match (not a substring's), member, contains and delete; its correct response is left
    as written, the answer key a child is shown, and read through `normalize-text` instead (where a correct value
    is one `normalize-text` reads as no answer, an empty math box, each `qti-correct` is replaced by a literal of
    the correct response as the fallback read it, since `normalize-text` would make that value NULL; a correct
    response every value of which reads as no answer, 669 store items' empty `<qti-value/>` among them, declares no
    key, no answer having ever been credited by it, and is dropped, so the core's key gate admits the item:
    QTI-service's ruling of 2026-12-11). The essay operand of a recorded operator, as its registry entry places it
    (`rubric-score`'s response), is left the plain read of its response: the compile reads it as the essay the
    grader judges, and the operator checks a blank essay itself (QTICONVERT's sub17: 198 AI-rubric essays upstream
    graded were refused `operand-type` with the operand wrapped; lane HC-READINGS, 2026-12-11). The
    operator's operand is a string, single or container (`single-or-container`, a `TypeSpec` of
    `src/operator.ts`): the compile refuses it over any other type. A single response's
    `qti-map-response`, which reads the response by identifier alone, is written as the rules that compute it from
    the read text, entry by entry (`qti-match` for a case-sensitive key, `qti-string-match` without case for the
    others, NULL 0, else the default, as the core maps a single); inside an expression it sets a new float outcome
    `<response>_MAPPED`, `view="author"` so no candidate is shown it, at the head of the processing. A container's mapping is left as written. The binding reads
    no text (`timeBackResponses`): a converted item grades the posted text as the old binding graded it, held by a
    replay of every answer class against `text-entry-keys` and the binding's reading
    (`src/alpha/timeback/text-entry.test.ts`).
  - `typed-number-reading` (DR-F2, DEV-RULINGS §2), a converter of the tree that writes the reading into the content
    (`src/alpha/timeback/typed-number.ts`): a single integer or float response bound to a text-entry or
    extended-text interaction is declared `string`, what the interaction posts (QTI 3.0.1's binding reads an integer
    or float text by its lexical form, so `1,000` or `12.0` would be NULL before a rule ran), its correct response,
    mapping and default as written; every read of it in the item (`qti-variable`, `qti-correct`, `qti-default`; rules
    a store item writes outside its response processing among them) is read through `read-integer` or `read-number` (`src/alpha/operators/read-number.ts`, one
    reader, two registry entries, exactly the old service's `canonicalNumeric`, `values.ts:294-315`: a whole
    thousands grouping loses its commas, an integer with an all-zero fraction is that integer, a float is a finite
    decimal numeral, `1e400` none as `Number.isFinite` read it, an integer stays inside xs:int, after the text
    normalisation above); its `qti-map-response` is written as rules over the number read, as for a text; and at the
    head of the processing, where its text is not blank and reads as no number, SCORE is set to 0 and the processing
    ends: the old binding's refusal (`typed-number`, score 0, incorrect), never a NULL a negated match would credit.
    Measured over every integer/float text TimeBack graded in 90 days (40,485 answer keys, 11,306 items; 285,270
    fuzzed texts besides): the reading disagrees with the old service's verdict on 20 gradings, every one of student
    weight 0 (19 on items that do not compile); none lost partial credit. Each converted interaction is marked
    `plate-typed-integer` or `plate-typed-float`, so plate enters, keyboards and keys the string box as the number
    box it was (`typedNumberOf`, `enteredReading` in `@qti-pie/plate`'s `model/typed-text.ts`): nothing changes for a
    child. An item whose response processing would hold no rule to stand the refusal beside (none; a template the
    package does not hold; a published template, which scores RESPONSE alone, beside another converted response)
    is left as written: the core refuses each. So is a response whose declared type does not read a copy it writes
    (its correct response, default or a map key: `9.15 x 10^-19`, `2.6*10^2`, `The 3rd President`), which the core
    refuses `attribute` as upstream's compile refused it (QTI-service's ruling for LOAD: an item whose key cannot
    be graded refuses at compile, never at admission), and a response the response processing never reads, so the
    refusal is never its only read and an item of several parts that reads one not at all is refused
    `undeclared-scoring`, as upstream refused it. The base type changes only where the
    replay of the old service's handoff vectors and DEV-RULINGS §2's slack proves every verdict unchanged
    (`src/alpha/timeback/typed-number.test.ts`). A container number response, and one no typed interaction binds (a
    slider's), is left as written. A converted response, its interaction so marked, holds a number, not typed text:
    `text-entry-normalise` leaves it alone, and no read of it is left bare for a fallback that keys on a string
    declaration (`numeric-match-literal`), so a second pass of every repair changes nothing.
  - `rubric-essays` (lane PARETO-RUBRIC, 2026-12-12; QTI-service's rubric option (B) with ruling (c)), a converter
    of the tree (`src/alpha/timeback/rubric-essays.ts`): TimeBack's 198 AI-rubric essays (every item of the store
    that calls `rubric-score`, one shape) call it in its older operands, `(response, rubric block id, qti-default
    MAXSCORE, try)`, under a blank guard, `qti-is-null(normalize-space(markup-text(RESPONSE)))` sets SCORE 0, else the
    draw's record, SCORE its `score` field, the feedback outcome its `feedback` field, and SCORE 0 where NULL; the old
    service answered a blank essay 200 SCORE 0 of MAXSCORE 1 and any other 422, calling no grader. The core refuses
    the older operands and a call under a condition (the rubric law, `undeclared-scoring`), so it is written as the
    law's three top-level rules, the call in its current operands, `(response, family, 1, qti-null)`, against the
    version the item's own scorer blocks derive: their body (as the compile reads them), in the form their `use`
    names, one criterion `holistic` whose top is MAXSCORE's default (a whole number, SCORE's `normal-maximum` too),
    weighted 1, no cap, model AlphaTest's grader's, in the family named by its content's SHA-256
    (`timeback-rubric-<hex>`), so a content is one family whose one version is 1 and no store numbers one. The guard
    and the NULL check go: `rubric-score`'s own blank zero-check reads an essay as the binding then the guard did
    (`normalize-text`, then `markup-text` and `normalize-space`, the one reading of blank of `rubric-score.ts`), so
    the essays it scores 0 with no request are exactly those the guard scored 0 (held over a box of blanks against
    the guard compiled apart, `src/alpha/timeback/rubric-essays.test.ts`), and its score is never NULL. A store
    publishes the version beside the item (`timebackRubricsOf`, `@qti-pie/qti-history`'s `publishFactsOf`), which its
    grading compiles the item against; an item of any other shape, or whose blocks derive no version that fits,
    is left as it is.
  - `choice-identity-per-interaction`: an item whose interactions repeat one another's choice identifiers
    (`option_0`.. in each of several Inline Choice interactions), which QTI 3.0.1's document-wide law refuses
    (reading `choice-identifier-scope`, `repeatedChoice`), has every choice that repeats an earlier one's identifier
    in another pool renamed (`choiceIdentity`, `src/alpha/timeback/choice-identity.ts`): in document order, the
    first keeps its identifier and each later one is `tb_c_<interaction>_<identifier>`, past every identifier the
    item uses. A pool is where one response's value takes a choice: one interaction's choices, or one side of a
    directed pair (a match's first set and its last, a gap match's gap texts and its gaps), so the renames are
    recorded by the bound interaction's response and side, never by a declaration's base type. What names a renamed
    choice is rewritten with it: the key, default and mapping keys, `match-group`, and the literals compared with
    the response in `qti-match`, `qti-member` and `qti-contains` or set by `qti-set-correct-response` and
    `qti-set-default-value`; any other use of a renamed response's value, a choice repeated in its own pool, or a
    repeated choice no interaction holds refuses the rename, naming the place, since none would be exact. The old
    service bound each response to its own declaration and never compared choices (`process.ts`), so each response
    grades by its own interaction's key, as before; a recorded answer is read through the same table
    (`renamedAnswers`, by response and shape, unrenamed and unoffered texts kept).
  - `string-number-comparison`, a converter of the tree that writes the reading into the content
    (`src/alpha/timeback/string-number.ts`): an operand of `qti-equal`, `qti-equal-rounded`, `qti-gt`, `qti-lt`,
    `qti-gte` or `qti-lte` that is statically a single string is read as a number, as the old service read every
    numeric comparison's operands (`comparison.ts:233-248`, `values.ts:170-187`: JavaScript's `Number()`, `INF` and
    `-INF` the infinities, NaN NULL). A string `qti-base-value` is folded once, at conversion, to the float the old
    service read it as (`INF`, `-INF`), or `qti-null` where it read NaN; any other such operand (a `qti-variable`,
    `qti-correct` or `qti-default` naming a single string declaration, or `normalize-text` of one) is read through
    the core's `read-number`, the one reading of a number a child types. QTI 3.0.1 types those operands single float
    or integer (IM 6.9.13-6.9.18), so the core refuses such an item unconverted; most of the store's compare a MAPPED
    string response in a feedback branch, where retyping the declaration would break its mapping, so the operand is
    read, never the declaration. `read-number` and `Number()` read a typed text apart on these alone: `1,000` and a
    typographic minus are numbers to `read-number` and NaN to `Number()`; `0x10`, `0b101`, `Infinity` and white
    space alone (0) are numbers to `Number()` and none to `read-number` (a posted text reaches it after
    `normalize-text`, which makes white space alone NULL already). The TimeBack-only operator `timeback-number` is
    deleted. A `qti-equal` with a `tolerance-mode` keeps QTI 3.0.1's tolerance where the old service compared
    exactly, so it is as lenient or more, never stricter.
  - The operand readings (`src/alpha/timeback/operand-readings.ts`), each a shape of a live item students
    answered that the old service graded and qti-pie refused (TB-QTI-BACKTEST run b3ecde2c, class `new-refused`;
    lane EDGE-4, 2026-11-29: 238 student gradings on 47 items, every verdict the old one's but those of
    `match-operand-run`, since deleted, which credited more):
    `numeric-match-literal`, a `qti-match` or `qti-string-match` (no `substring`) of a single float or integer
    variable and a string literal reads the literal as the variable's number (`typed-number-reading`'s reading,
    `21,952` 21952), and of a single string variable and a float or integer literal reads the literal as its
    number's text; the old service compared both as text, a number literal written from its number
    (`comparison.ts:134-188`, `built-in.ts:55-79`), and the response's text is already its number.
    `unreadable-number-literal`, inside a `qti-or`, a match of a single numeric variable and a literal of its type
    no number spells (`$39` as an integer) is dropped where a sibling matches the same variable: the old service's
    text comparison was false where the variable had a value and NULL where it had none, as the sibling is.
    `match-container-member`, a `qti-match` of a multiple or ordered variable and a single expression of its base
    type reads as `qti-member`; the old service compared the single text with each of the container's
    (`comparison.ts:160-176`).
    `member-single-container`, a `qti-member` whose container is a single expression reads it as `qti-multiple`
    of it; the old service read a single value as a container of itself (`containers.ts:169-176`).
    `single-into-container-outcome`, a `qti-set-outcome-value` of a multiple or ordered outcome to a single
    expression of its base type sets the container of that value; the old service stored it unchecked
    (`response-rules.ts:95-135`); the store's are inline feedback outcomes.
    `later-response-if`, a condition's later `qti-response-if` reads as `qti-response-else-if`, and nothing past
    its `qti-response-else` stands; the old service ran the first true if or else-if, the else ending the walk
    (`response-rules.ts:56-66`).
    `fractional-point`, a point response with no mapping, bound by portable custom interactions alone, whose
    declared values hold a coordinate no integer is (`3.5 -2`), and which the rules read only as an operand of `qti-match` or `qti-is-null` (its value or correct
    response), is declared a string response; QTI 3.0.1's point is two integers, and the old service compared
    point values as text (`comparison.ts:203-215`).
  - Gaps that share an identifier, the repair `repeatedGaps` (`src/alpha/timeback/repeated-gaps.ts`): a Gap Match whose
    gaps share one identifier (`<qti-gap identifier="id"/>` before each blank, keyed `Kinetic id`, `Potential id`),
    which QTI 3.0.1 refuses (§5.66, a gap's identifier its own), has each later gap of the identifier renamed
    `tb_g_<interaction>_<k>_<identifier>`, in document order, and its key's grading written out as the old service
    read it: the old player posted the same pair whichever blank took the card, so `match_correct` credited the keyed
    cards in those blanks in any placement; the rules now credit a response holding exactly as many pairs as the key,
    each keyed card in one of the gaps that shared its identifier. The key a review shows takes the key's pairs in the
    gaps in document order (`display: "document-order"` in the record), and a recorded answer's k-th pair naming the
    identifier names its k-th gap (`repeatedGapAnswers`), which grades alike. It applies only to an item graded by
    `match_correct` over single-use cards; any other is listed for a person.
  - Keys no child can enter, the repair `enterableKeys` (`src/alpha/timeback/enterable-keys.ts`), the converter's
    last step: the core refuses an item whose correct response or crediting map entry its own interactions do not
    admit (`unenterable-key`). A correct response repeating a value (`A`, `B`, `A`) loses the repeat where that alone
    makes the key enterable. Otherwise, where TimeBack's old service compiled the item, an unenterable key is
    dropped: it compiled every such item and scored its posted key 0 (QTI-service's compile census: 23,607 stubs
    with no choices, 17,661 directed pairs written turned around, 4,000 keys naming nothing, 32 naming a choice's
    label, 16 a choice in another case, all 200 and 0), so every posting grades as before. Where the old service
    refused the item for a repeated choice (two of one kind with one identifier, a missing one counting as empty,
    in one interaction or among those outside every interaction: qti-pie 9b4f7067's dated fallback
    `choice-identity-per-interaction`), the key is left as written (fate `left`) whatever the choice repairs made of
    it, and the core refuses the item at compile, as the old service refused it (QTI-service's list A2, 30 items). A
    mapping is never left empty: one no processing reads is dropped whole, and one the processing reads keeps its
    entries, each mapping to the mapping's default (fate `defaulted`), so a posting maps as it would were they
    absent (list B1, 17 items, each graded as upstream). QTI-service's rulings of 2026-12-11; every fate is
    recorded in the item's record.
  - `gap-capacity`, now the repair `gapBins` (`src/alpha/timeback/gap-bins.ts`): a Gap Match whose gaps are bins
    (`<qti-gap identifier="g1" match-max="2"/>`, keyed `L2 g1`, `L3 g1`), which QTI 3.0.1 cannot write (the ASI XSD's
    `GapDType` declares no `match-max`, and admission refuses a second choice, `gapMatchGapFull`), is rewritten into
    the interaction QTI 3.0.1 gives bins, every identifier and pair kept, so its key, processing and recorded answers
    stand (QTI-service's ruling, 2026-12-11): where the key repeats a pair or the item draws its bins as boxes
    positioned over its own image, a Graphic Gap Match (§5.60, whose response may repeat a pair), each gap a hotspot
    of its bin's capacity, on that image, else on a plain SVG of labelled boxes drawn deterministically (`binsSvg`)
    and stored at `media/<sha256>.svg`; otherwise a Match (§5.88), the bins its second set. A gap is a bin where it
    writes a `match-max` other than 1, or where the key fills it more than once with distinct pairs and either
    compares the key whole (no mapping: STORE-DECLARE's `map-no-mapping` grades the item by `match_correct`, as the
    old service did) or places sources that may be placed more than once, or repeats a pair from an unbounded
    source; a key that repeats a pair into a gap writing no capacity from a bounded source is listed for a person,
    and alternatives (a mapping crediting either of two single-use cards in one gap) are left as written. The
    read-time slots (`tbcap.G.k`) and the answer's re-slotting it replaces are deleted.
  - At the text, before the item is parsed, the converter applies (`codemodContent`, then `codemodShims`;
    `codemodTimeBack` is both) STORE-DECLARE's composed codemod, vendored from its build and owned by qti-pie since 2026-12-11, its source being in
    no repository (`alpha/timeback-codemod.js`, one dependency-free module, edited in place, its SHA-256 pinned as
    `codemodSha256`): every STORE-DECLARE rule in the order its
    `compose.ts` composes them (`entities`, `qti2-attribute-names`, `identifiers`, `template-url`, `integer-lexical`,
    `condition-and`, `math-equal`, `body-close`, `rp-placement`, `dup-choice-within`, `rp-declare`,
    `score-from-verdict`, `part-read`, `null-not-correct`, `map-no-mapping`, `text-entry-single`, `multi-correct-single`, `string-numeric`,
    `empty-default`, `case-sensitive-explicit`, `score-decl`, `max-associations`, `match-value-list`), then the shims
    `multi-correct-outside` and `ggm-image`, and last the shim `full-marks`, which TimeBack's store write never carried
    and the converter now writes, as it writes the other two: SCORE's `normal-maximum` declared as the old
    service's inferred ceiling where the item declares none (MAXSCORE above 0, else the mapping's maximum, else the
    largest literal SCORE, else 1: `process.ts:317-332`, `:371-437`). Each rule is a pure function of the text that
    splices the original string, and keeps the old service's verdict on its own output; what each reads and why is in
    STORE-DECLARE's rule READMEs. The content rules are the very function TimeBack's store writes carry and are
    idempotent as a whole, so an item as written and the item as authored read alike, by construction, not by a port
    kept equal by a test. A change reaches TimeBack only as an edit of that file and a new pin. qti-pie's edits of
    2026-12-11, each held by `src/alpha/timeback-codemod.test.ts`: `full-marks` leaves a mapping as written where the
    program reads SCORE anywhere (a condition's `SCORE > 2` among them), since narrowing it could change a verdict;
    `full-marks` writes the old verdict's SCORE rule into an item that declares `normal-maximum` too; `grader-points`
    rewrites a non-positive `normal-maximum` in place rather than writing a second; `identifiers`, rebinding an
    interaction to the one declared response no interaction binds, renames every read of the old identifier too,
    and rebinds none where the processing reads both identifiers, which would merge two responses it reads apart
    (8 pcb-items whose RESPONSE4, keyed 7, would also have to match RESPONSE1's 2): the core refuses those
    `unknown-identifier`, as upstream refused them;
    `score-decl` declares an outcome set from SCORE in the pass that declares SCORE; and a character reference past
    U+10FFFF is kept as written, never decoded, so no rule throws (the repairs module's entries refuse such a text).
  - `entities`: an HTML entity name outside comments, CDATA sections and processing instructions (`&nbsp;`,
    `&minus;`) becomes the numeric character reference to its code point, and every C0 control character is deleted;
    an item is an XML 1.0 document, which needs no declaration only for its five entities (XML 1.0 §4.1, WFC Entity
    Declared) and admits no C0 control but tab, line feed and carriage return (§2.2 Char), and the QTI 3.0.1 XSD
    declares no entities; the old service made the same two repairs as it read the item, the names rewritten from
    sax's HTML table before its XML reader saw the text (`parse.ts:226-294`) and the controls deleted where the first
    read failed (`parse.ts:185-195`), so it reads one tree before and after.
  - `qti2-attribute-names`: an attribute of a `qti-*` element spelled in QTI 2's lower camel case
    (`responseIdentifier`, `maxChoices`, `outcomeIdentifier`, `showHide`, and the rest of a closed list of names the
    old grader never reads) is renamed to its kebab-case spelling, its value kept, where the element does not also
    carry the kebab name; select point and position object interactions keep theirs; QTI 3.0.1's ASI XSD
    (`imsqti_asiv3p0p1_v1p0.xsd`) names every multi-word attribute in kebab case, and an attribute name is exact, so
    a choice interaction written with `responseIdentifier` binds no response; the old service bound posted responses
    by declaration (`process.ts:441-465`) and read no interaction attribute when it graded but the
    `response-identifier` of select point and position object interactions, for image sizes (`areas.ts:156-195`).
  - `identifiers`: three binding repairs: an identifier response that only text interactions bind is declared
    `base-type="string"`, with the identifier base values its comparisons read; an interaction naming an undeclared
    response, where exactly one declared response fits it and nothing binds that one, binds it; and the undeclared
    response of a media or end-attempt interaction is declared; invalid identifiers themselves are not renamed, since
    answers post them; QTI 3.0.1 IM §2.2.2 ("All variables must be declared") and the base types each interaction
    binds (§5.162 text entry and §5.55 extended text: string, integer or float; §5.92 media: single integer; §5.53
    end attempt: single boolean); the old service bound posted responses by declaration and never checked a binding
    (`process.ts:441-465`), and compared an identifier response with its values as normalised text
    (`comparison.ts:203-215`, `normalize-text.ts:18-40`), so a text entry bound to an identifier response graded as a
    text comparison.
  - `template-url`: a `qti-response-processing` with no child element whose `template` names one of the six published
    templates by a spelling other than its QTI 3.0.1 URI (a QTI 2 or `http` URL, a bare name, a misspelt host, a
    doubled prefix) names it as `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/<name>.xml`, only the attribute
    value changing; QTI 3.0.1 IM §2.5.1 (the published templates' URIs) and the XSD's
    `ResponseProcessingDType/@template` (`xs:anyURI`); the old service named a template by the URI's last path
    segment without `.xml` (`templates.ts:42-53`), so it graded every such spelling with the published template, the
    same file both services hold.
  - `integer-lexical`: an integer `qti-base-value`, a direct operand of a numeric comparison (`qti-equal`,
    `qti-equal-rounded`, `qti-gt`, `qti-lt`, `qti-gte`, `qti-lte`), written outside xs:integer's lexical space but
    starting with what JavaScript's `parseInt(text, 10)` reads as a safe integer (`3/7`, `4 R 2`, `2.25`), gets that
    integer written in place of its text, nothing else changing; QTI 3.0.1 IM §6.9.2 BaseValue holds a value of its
    base type, and xs:integer's lexical space is `[+-]?[0-9]+`; the old service read every integer base value with
    `parseInt(value, 10)` (`built-in.ts:55-79`, `values.ts:233-235`), so it grades the same before and after.
  - `condition-and`: a `qti-response-if` or `qti-response-else-if` whose leading children are two or more boolean
    expressions (`qti-match`, `qti-equal`, ...) followed by response rules only gets them wrapped in one `qti-and`
    (two tags inserted), only where reaching the branch means SCORE is assigned (its condition has a
    `qti-response-else`, every branch sets SCORE among its own rules before any rule holding an exit, no condition
    holds an exit), every wrapped condition holds only boolean operators, variables, correct responses, base values
    and nulls at any depth, and response processing holds no prefixed element or namespace declaration; QTI 3.0.1 IM
    §6.39.6 ResponseIf takes exactly one expression, then response rules; the old service took the first child as the
    condition and ran the rest as actions, dropping their values (`response-rules.ts:69-94`), so it graded on the
    first condition alone: the conjunction is what the author wrote, and on every real request the two agree; where
    they would not (first blank right, a later one wrong) the old service gave full credit for a wrong answer.
  - `math-equal`: a `qti-custom-operator` of `class="math.equal"` with no `definition` and two operands has its class
    renamed `com.alpha-1edtech.AlgebraicEquivalence`, the registered operator of the same meaning (whether two
    expressions are mathematically equivalent), its operands kept; QTI 3.0.1 ASI §5.37 CustomOperator, whose `class`
    names a tool-specific sub-class, here one no grader implements; the old service refused the class as unsupported,
    answering 501 (`custom-operator.ts:51-60`), and graded `AlgebraicEquivalence` itself
    (`custom-operator.ts:21-28`), the operator qti-pie ports.
  - `body-close`: an item whose `qti-item-body` closes early, so that the interaction (with the stem around it and
    its feedback blocks) stands after it as children of the root, gets the body's end tag moved byte for byte to just
    after that run of root children (the run ends at the first child the root allows: a declaration, stylesheet,
    catalog info, response processing or modal feedback), only when the run holds every interaction outside the
    body; QTI 3.0.1 ASI ItemBody and the XSD's AssessmentItem sequence put interactions inside `qti-item-body`, never
    as children of `qti-assessment-item`; the old service bound each posted response by its declaration's identifier
    wherever its interaction stood (`process.ts:441-460`, `bindResponses`), so it graded the item, and it grades the
    same before and after, since no element is reordered.
  - `rp-placement`: an item's one `qti-response-processing`, written anywhere but as a child of the root (typically
    inside `qti-item-body`), moves byte for byte to its place: before the first root-level `qti-modal-feedback`, else
    before the item's end tag; QTI 3.0.1 ASI §5.113 ResponseProcessing, a child of `qti-assessment-item` after
    `qti-item-body` in the XSD's AssessmentItem sequence, and the item body's content model holds none; the old
    service collected every `qti-response-processing` wherever it stood (`assessment-item.ts:455-476`), so it runs
    the same program before and after.
  - `dup-choice-within`: in an interaction whose choices of one class are numbered `<prefix><n>` along one arithmetic
    progression, a later choice repeating an earlier one's identifier takes the identifier its position expects,
    where nothing else in the item bears it (an inline feedback inside it carrying the old identifier follows); the
    first bearer keeps the identifier, so what was posted grades as before; QTI 3.0.1 ASI §5.7.1 (and §5.55.1,
    §5.67.1, §5.131.1): a choice's identifier "must not be used by any other choice"; the old service never compared
    choices: a response was the posted identifier, bound by declaration (`process.ts:441-465`), so the two bearers
    were one answer.
  - `rp-declare`: an item with response declarations and no `qti-response-processing` gets the program the old
    service generated for it, after `qti-item-body`: the `match_correct` template by its QTI 3.0.1 URI where the one
    declared response is `RESPONSE`, else inline rules setting SCORE to 1 when every declared response matches its
    correct response and to 0 otherwise; QTI 3.0.1 ASI §5.113 (ResponseProcessing [0..1]: without one no rule runs
    and every answer scores 0) and §2.5.1 (the `match_correct` URI); the old service generated that program
    (`process.ts:203-221`, `templates.ts:82-121`). An item that writes response rules as its own children, in no
    `qti-response-processing`, has them dropped and gets that program: the old service never ran them (beyond-qti-2
    9d08345 over qti-pie 9b4f7067 graded the program alone), so the item holds one processing and declares no
    outcome its rules set. Declaring the rules its processing instead (lane HC-READINGS, 2026-12-11) gave the four
    such items of DEC31's and T0's stores the score upstream replied, but `score-decl` then declared the
    FEEDBACK-INLINE they set, and the reply reported the learner's answer back as an outcome upstream's never held
    (QTI-service, 2026-12-12; lane SCORE-DECL).
  - `score-from-verdict`: an inline program that sets SCORE nowhere and conditions a branch on a `qti-and` or
    `qti-or` gets `SCORE = 1` (a float base value) right after each such branch's condition, where an abstract
    interpretation of the program proves that this reproduces the old verdict on every run; an item it cannot prove
    is left; QTI 3.0.1 ASI §5.130 SetOutcomeValue and §5.108 SCORE: an item's score is what its rules set, so such a
    program scores 0 for every answer; the old service judged a run that set no SCORE by the last `qti-and` or
    `qti-or` it evaluated, 1 and correct where it held, else 0 (`boolean.ts:34`, `:56`, `process.ts:317-333`).
  - `part-read`: in an inline program with no custom operator that never reads a keyed response bound to an
    interaction, every unread keyed part joins the one deciding `qti-match` or `qti-and` as `qti-match(qti-variable
    P, qti-correct P)`, or, where the program reads no response and only sets literals, rules are appended giving one
    point a part (MAXSCORE equal to the number of parts) or SCORE 1 when every part matches (MAXSCORE 1); a forward
    change, not verdict-preserving: an answer with an unread part wrong loses full marks, and keyed answers to such a
    stub now score; QTI 3.0.1 ASI §5.113 (outcomes assigned from the responses) as qti-pie reads it: every scored
    part is read; the old service ignored a response no rule read, and scored a stub 0 for every answer, out of its
    MAXSCORE (`process.ts:371-383`).
  - `null-not-correct`: `if not(E) { lower SCORE } else { higher SCORE }` becomes `if E { higher } else { lower }`:
    the `qti-not` tags removed and the two branches' rules swapped, every other byte in place; a forward change:
    where E is NULL (a blank part) the lower score's rules now run; the stored form is valid QTI 3.0.1 that credits a
    blank answer (§4.2: NULL is no response; §6.9.3 `and` and §6.9.39 `not` keep NULL; §6.38.2 ResponseIf: a NULL
    condition is not true, so the else branch runs), a content defect, not a deviation; the old service read it the
    same way (`boolean.ts:17-37`, `:87-98`, `response-rules.ts:69-93`).
  - `map-no-mapping`: a `qti-map-response` (or the `map_response` template) over a response whose declaration has no
    `qti-mapping` grades by the item's key: a single response with a correct response gets a mapping of each distinct
    correct value to 1 (default 0, upper bound 1, each entry `case-sensitive="true"`); otherwise the template becomes
    `match_correct`, and an inline `qti-set-outcome-value` of O to `qti-map-response X` becomes `if match(X, correct
    X) then O = 1 else O = 0`; a forward change: the keyed answer now scores; QTI 3.0.1 IM §6.9.47
    (`qti-map-response` reads a mapping that "must have been declared"), §5.88 Mapping, §2.5 `match_correct`; the old
    service logged the missing mapping and returned 0 (`built-in.ts:141-152`), so every answer, the keyed one
    included, scored 0 and was incorrect.
  - `text-entry-single`: a string, integer or float response declared `multiple` or `ordered`, bound by exactly one
    `qti-text-entry-interaction`, and read only where a single value reads alike (a single-value comparison whose
    other operand is single-valued, `qti-is-null`, `qti-pattern-match`, `qti-map-response`, an outside grader's
    operand, or its `qti-correct` where the correct response holds one value), is declared `cardinality="single"`,
    every other byte kept; QTI 3.0.1 ASI §5.15.7 TextEntryInteraction: its response is of single cardinality; the old
    service bound a posted value by its posted shape, never the declared cardinality (`process.ts:441-465`), and read
    the declared container only where `qti-match` compared two operands both stating one (`comparison.ts:86-108`),
    which this class excludes.
  - `multi-correct-single`: a single response whose `qti-correct-response` holds several values keeps the first
    non-empty one, and each `qti-match` against its `qti-correct` (likewise a `qti-string-match` without `substring`,
    or a custom operator) becomes a `qti-or` of that match and a match against each other distinct non-empty value as
    a base value, in order; a template matching it (`match_correct`, `CC2_match`) is written inline with that
    expansion; an item an outside grader grades is left to `multi-correct-outside`; QTI 3.0.1 IM §8.17
    CardinalityEnum (single: "a single value"), §5.35 CorrectResponse, §2.11.3 `qti-or` and `qti-match`; the old
    service kept every non-empty correct value whatever the cardinality (`process.ts:267-305`), matched one posted
    value when it equalled any of them (`comparison.ts:163-177`), and read the first in numeric operators
    (`values.ts:170-177`).
  - `string-numeric`: a single string response with no mapping, every correct value a plain decimal numeral, read
    only as a direct operand of `qti-equal`, `qti-equal-rounded`, `qti-gt`, `qti-lt`, `qti-gte`, `qti-lte` or
    `qti-is-null`, is declared `base-type="float"`, nothing else changed (a mapped string response compared as a
    number is `string-number-comparison`'s, above); QTI 3.0.1 IM §6.9.13-6.9.18 (those operators take single float or
    integer operands), and a text entry may bind a float response; the old service read each string operand with
    JavaScript's `Number()`, NaN as NULL (`comparison.ts:233-248`, `values.ts:170-187`), so a posted text the two
    readings parse differently (a thousands comma, padding) may grade differently.
  - `empty-default`: a `qti-default-value` of an outcome or template declaration of any base type but string whose
    `qti-value`s are all empty or white space, or which holds none, is deleted, the white space around it kept; QTI
    3.0.1 ASI DefaultValue holds one or more values of the declaration's base type (XSD ValueDType), the empty text
    is in no such lexical space but xs:string's, and a declaration with no default starts NULL; the old service read
    an empty identifier value as NULL to every operator (`assessment-item.ts:524-555`, `values.ts:149-153`), as it
    reads an identifier declaration with no default (`process.ts:506-513`); an empty float or integer value it read
    as NaN, which no comparison holds, where a declaration with no default starts at 0 (`assessment-item.ts:548-554`,
    `values.ts:222-235`), and an empty boolean value it refused (`values.ts:237-242`).
  - `case-sensitive-explicit`: ` case-sensitive="true"` is written into a `qti-string-match` without the attribute,
    and into a `qti-map-entry` without it in the mapping of a string response whose `map-key` holds a cased
    character; QTI 3.0.1's XSD requires `case-sensitive` on `qti-string-match`, and ASI §7.21.3 MapEntry defaults it
    to false, which reads such a key case-insensitively; the old service read a missing attribute as case-sensitive
    in both places, only an explicit false insensitive (`comparison.ts:125-132`, `assessment-item.ts:627-631`), so it
    grades the same before and after.
  - `score-decl`: SCORE and MAXSCORE, where the program sets them, are declared once as single float outcomes: a
    missing declaration inserted after the last outcome declaration (else the last response or context declaration),
    an integer, numeric-string or untyped one made float, a missing cardinality made single, and the integer base
    values assigned to them made float; any other outcome a rule sets and nothing declares is declared with the one
    type its assignments give it; and a program that never sets SCORE and holds no `qti-and` or `qti-or` gets SCORE
    declared; QTI 3.0.1 ASI §5.130.2 SetOutcomeValue (the outcome "must have been declared", the expression's base
    type and cardinality matching it) and the XSD's AssessmentItem sequence for where a declaration stands; the old
    service set undeclared outcomes and stored a value of any base type unchecked (`response-rules.ts:108-139`), and
    read an unset SCORE as 0 (`process.ts:320`).
  - `max-associations`: an interaction bound to a `multiple` or `ordered` response whose key needs more than its
    count limit allows gets the interaction's structural most: `max-associations` on an association interaction (gap
    match: its gaps; match: the product of its two sets; associate: n(n-1)/2) where it is unwritten or below the
    key's pair count, `max-choices` on a choice, hottext or hotspot interaction (its choices) where it is unwritten
    or below the key's value count, and a choice's `match-max` below the key's uses of it raised to its possible
    partners; QTI 3.0.1's XSD defaults `max-associations` and `max-choices` to 1 (IM §5.8.2, §5.57.3, §5.59.2,
    §5.60.2, §5.89.2, §5.30.2, §5.66.2, §5.68.1; `match-max` §5.7.8), which qti-pie holds as limits (reading
    `max-associations`); the old service graded with none of them, checking only at write time that a maximum is not
    below its minimum (`interaction-limits.ts:35-60`).
  - `outside-grader-mastery`: in grader-points' class (an item whose every outside grader's verdict is SCORE, all on
    one scale S: ExternalApiScore 1, FRQGraderScore 100) where SCORE declares no `mastery-value`, SCORE gains
    `mastery-value` (t x N) / S, N its full marks and t the old service's passing mark on the grader's scale (0.7 of
    1, 70 of 100), computed with the very float operations grader-points scales the grader's score with, so a reply
    at t is mastered; QTI 3.0.1 ASI OutcomeDeclaration `mastery-value` states the threshold of mastery in SCORE's
    unit, which the stored item left unstated while the reply reads it (reading `reply-summary`); the old service let
    the grader's verdict stand, correct at 0.7 of a score in [0, 1] and at 70 of one in (1, 100]
    (`external-api-score.ts:188-191`), and never read `mastery-value` for a verdict, so its reply is unchanged.
  - `match-value-list`: a `qti-or` whose operands are exactly the correct values of a `multiple` identifier response,
    compared by `qti-match` with that response as the condition of a branch whose every SCORE it sets is a positive
    literal, where exactly one declaration names the response, exactly one choice interaction binds it, inside the
    item body and under no template or feedback element, whose counts admit the whole key and whose own untemplated
    simple choices offer it, and no other `qti-or` or `qti-and` stays in the item, is renamed `qti-multiple` (start
    and end tag, nothing else); it runs last of the content rules, so it reads the counts and choices the others
    leave; QTI 3.0.1 IM §6.9 (`qti-or` takes boolean operands), §6.9.21 (`qti-match`
    compares two operands of one base type and cardinality) and §6.9.27 (`qti-multiple`): the author listed the
    response's values, and a multiple key is matched as a set; the old service refused such an item, answering 422
    ("qti-or sub-expression is not a boolean", `boolean.ts` `toBooleanOrNull`), and on the rewritten item grades as
    qti-pie does; the engine that graded these answers in 2026-09 evaluated JavaScript `||` over the values and so
    credited the first-listed one alone.
  - `grader-points`: an item whose SCORE an outside grader sets directly, on the grader's scale S (ExternalApiScore
    1, FRQGraderScore 100), while the item declares its full marks N in points (MAXSCORE's default or SCORE's
    `normal-maximum`, N other than S), gains a last rule setting SCORE to SCORE times N over S, and SCORE's
    `normal-maximum` N where only MAXSCORE stated it; QTI 3.0.1 ASI OutcomeDeclaration `normal-maximum` gives full
    marks in SCORE's own unit, and the item's program left SCORE in another; the old service let the grader's reply
    decide the score and the verdict whatever SCORE held (`context.ts:136-153`, `scoredBy`), and required the grader
    operator's parent to name the outcome it sets (`custom-operator.ts:62-68`), which the rule keeps, so the reply is
    unchanged.
  - `multi-correct-outside` (shim: TimeBack's store write never carried it; the converter now writes it, `codemodShims`): `multi-correct-single`'s rewrite applied
    to an item an outside grader (`com.alpha-1edtech.ExternalApiScore`) grades, which the content rule leaves as
    stored; the stored form departs from the same clauses (IM §8.17, §5.35); the old service sent the outside grader
    the item's stored XML (`external-api-score.ts:126-141`), from which TimeBack's grader reads every correct value,
    while the old service itself read every `qti-correct` of such an item as NULL (`process.ts:267-274`). Written into
    the content, the grader no longer finds them in the text a host posts it; whether the host posts the stored text
    is QTI-service's to rule (open, with `outside-grader-operands`).
  - `ggm-image` (shim: TimeBack's store write never carried it; the converter now writes it, `codemodShims`): a `qti-graphic-gap-match-interaction` that TimeBack's
    renderer draws from its `data-*` attributes, with no image child, gets a transparent 1x1 GIF `img` with empty
    `alt` (sized by its layout attributes where both are counts) first after any `qti-prompt`, and, with no gap
    choice, one `qti-gap-text` per distinct source the key names, its `match-max` the key's pairs naming it; written
    into the content, the placeholder reaches every client that renders the item (whether an inline `data:` image
    fits the one hash-addressed media store is QTI-service's to rule); QTI 3.0.1 ASI XSD GraphicGapMatchInteractionDType (one
    image, one or more gap choices) and IM §5.60.7; the old service never read the body when it graded
    (`assessment-item.ts:455-484`, `process.ts:441-465`), so it graded the key literally. A background written as a
    `qti-object` (no QTI element) is written an HTML `object`, its `data` and size as written, and no second image is
    added, where the interaction writes its gap choices and repeats no choice identifier: the old service compiled
    exactly those (QTI-service's census over the 197 such items: 113 compiled, their keys graded as upstream graded
    them), and refused one with no gap choice (57, `element`) or a repeated hotspot (29, `duplicate-identifier`),
    which is left as written, so the core refuses it too (QTI-service's ruling of 2026-12-11, choice (a), narrowed).
  - `full-marks` (shim: TimeBack's store write never carried it; the converter now writes it, `codemodShims`): SCORE's declaration gets `normal-maximum` equal to
    the full marks the old service inferred, found by interpreting the program over every path (a positive MAXSCORE,
    else the first declared mapping's maximum where a `qti-map-response` ran, else the largest literal SCORE, else
    1), or an outside grader's scale (1, or 100 for the free-response grader); an item whose paths give different
    full marks is left; QTI 3.0.1 ASI OutcomeDeclaration `normalMaximum` (Float [0..1], "must be a positive value";
    XSD `qti-outcome-declaration/@normal-maximum`), which qti-pie reads as full marks (reading
    `normal-maximum-positive`); the old service inferred full marks per run (`process.ts:317-333`, `:371-383`,
    `:408-430`, `templates.ts:127-141`) and never read `normal-maximum`.

- [`timeback-overfull`] **In TimeBack's binding of its posted texts, several different texts for a single response refuse the answer:
  score 0, incorrect, never graded; texts that all read one value (`12` and `12.0`) are one answer, and beside a
  choice the response's interaction offers, an identifier it does not offer is no answer.** A single response has one value (IM
  §7.7), and a conforming player sends one (a choice interaction's `max-choices="1"`). The old service bound the list
  as posted and its `qti-match`, comparing a list with a lone key, credited it when ANY text was the key
  (beyond-qti-2 0f3d7b96 `process.ts:441-465`, `comparison.ts:163-177`): a child who marks every choice of a
  one-answer question got full marks. That is not reproduced (mom test, QPW-13, 2026-11-29): 90 days of TimeBack's
  real requests hold 5,399 such gradings the old service credited (658 items, 3,648 student gradings), choice and
  hot-text interactions of `max-choices="1"` posted two to four different choices, the key first or last alike, so no
  reading of the list recovers one answer. Where exactly one posted identifier is a choice the item offers and the rest
  are identifiers it does not have (905 student gradings; TimeBack's client posts other items' choice ids beside the
  child's: TB-QTI-BACKTEST JUDGE.md OV1), that choice is the child's answer and is graded, as the old service graded
  it; two offered choices stay refused. A refused answer is never NULL-bound either: a NULL scores full marks
  under a rule that negates a match (e.g. `not(and(match(R_HOUR, 12), match(R_MIN, 40)))`), so `timeBackResponses`
  returns a refusal that carries no values, and no host can grade it: the host replies score 0, incorrect, full marks
  the item's maximum (`maximum`, `#processing/program.ts`). A blank or unposted response is NULL in both services, so such a rule credits it in both: a
  content defect of the item (DEV-RULINGS deviation 14), not a binding.
- [`timeback-ref-identifier-key`] **A TimeBack test whose item ref's `identifier` is `""` or not in NFC is refused at publish,
  the whole test, by a typed refusal; upstream kept such a ref.** Timeback stores a ref's identifier as the item key
  `/questions` looks it up by (`StructureItemRef.identifier`, a `DocumentIdentifier`: non-empty, no C0 control, an NFC
  store text), so it holds no such value. Upstream kept every ref whose `identifier` attribute is present, `""`
  included, and never normalized it (beyond-qti-2 9d08345 `src/qti/assessment-test.ts`, `testStructure`). An
  empty identifier is not valid QTI: a ref's `identifier` is required and an `IdentifierDType`, an `xs:NCName` (QTI
  3.0.1 ASI XSD, `AssessmentItemRefDType`). A non-NFC one is valid QTI that this store refuses, a strict-subset refusal under Bjorn's
  ruling of 2026-12-10 that refusing valid QTI is fine where the trust rests elsewhere. TimeBack's T0 export holds
  none: 0 empty and 0 non-NFC ref identifiers among 1,334,400 live tests (QTI-service's GRADE census, 2026-12-12). A
  live writer's such test is a typed refusal, never a 500; that is when this reading is revisited. Every other
  upstream edge of a ref is kept: an absent `href` is no member and `""` stays `""`; a ref in an anonymous nested
  section serves section `""`; a nested ref at any depth carries its own rules. (Coordinator's ruling, 2026-12-12, lane
  READ-SPLIT.)

- [`timeback-item-ref-key`] **A TimeBack test names its item by the item ref's `identifier` attribute, never by its
  `href`, and the store keys every stored ref by it.** Upstream (beyond-qti-2 9d08345) derives a test's
  `item_identifiers` from each ref's `identifier` (`src/db/document-store.ts` 502-504), filters items' `subject=` and
  `grade=` by them (`src/db/list-predicates.ts` 225, 230), counts them (`qti-assessment-item-count`, `hasQuestions`),
  and maps `/questions` by them (`src/routes/assessment-tests/questions.ts` 130-141); it serves `href` and reads it for
  nothing. They differ often: over the census of record (dump-1211, every test and test-history shard, reconciled per
  shard), of 64,108,904 item refs in 1,374,633 test rows, 19,682 refs in 730 tests carry an `identifier` other than the
  key their `href` names (all in `assessment_tests`, none in history), and 21 refs carry no `identifier` (upstream
  skips them; the converter drops them, C-REF-NO-IDENTIFIER). Munge states each ref's key as the source's `identifier`
  (the converter's renames mapped back) and writes the converted text's `href` as that key's URN
  (`urn:timeback:<kind>:<identifier>`), and a publish refuses a document whose converted `href` is not the URN of the
  key munge states for it ("references"), so no stored ref can name another key than the one its text names, and a
  source whose `href` names another key loads keyed as upstream read it. Over the census converter's output
  (census-1211, every admitted item, test and history document, reconciled per shard) the check refuses 0 of
  2,834,580 refs; of the 730 tests, 663 were admitted and pass, 67 that converter refused.

## TimeBack's list search

- [`fold-nfc-1`] **A list's fold is Aurora's lowercase of the text's NFC, in NFC: it departs from upstream's
  `lower()` only where lowering composes a letter with a mark that follows.** TimeBack's `query=` and `search=` read
  `lower(title COLLATE "en_US.utf8")` (beyond-qti-2 `src/db/list-predicates.ts`), which Aurora computed by glibc
  2.26's `towlower`, one code point to one, and normalized nothing; the store holds every text in NFC, so a fold
  (`@qti-pie/qti-history/fold.ts` `folded`, stored as `DocumentKey.identifierFolded`, `VersionListing.titleFolded` and
  `VersionPrompt.promptFolded`) is that lowercase normalized to NFC. Lowering leaves NFC at 27 code points, each
  before a combining mark its lowercase composes with: `H` `J` `T` `W` `Y` `Ĥ` `İ` `Ȟ` `Ά` `Ή` `Ώ` `Α` `Η` `Ι` `Ρ` `Υ`
  `Ω` `Ϊ` `Ϋ` `Ḣ` `Ḧ` `Ὰ` `ᾼ` `Ὴ` `ῌ` `Ὼ` `ῼ` (`T` and U+0308 lowers to `t` and U+0308, whose NFC is `ẗ`;
  `src/fold-lower.test.ts` finds the set over every mark). There a pattern or term written decomposed misses a title
  upstream's matched, and one written composed matches where upstream's did not. In T0 (`dump-t0-1212`, every live
  key's current row: 4,692,725 items, 322,972 stimuli and 1,334,400 tests) no title, identifier or item prompt holds
  such a pair, and the fold differs from the one it replaced, JavaScript's `toLowerCase`, in one value: an item's
  prompt holding `İ` (lane BASE-REDS, 2026-12-12). A write is never refused for its
  fold, which refusing a document upstream stores would be (QTI-service, 2026-12-12, relayed by the release
  coordinator).

- [`title-order-prefix`] **A title's order key is the longest prefix of its bytes' codes within 2,048 bytes, so titles
  that agree on those bytes order by a list's tie-break, not by the rest of their bytes.** TimeBack ordered a list
  by `title COLLATE "C"`, every byte of the title (beyond-qti-2 `src/db/list-predicates.ts`); the store sorts by
  `titleOrderOf` (`@qti-pie/qti-history/fold.ts`), whose key is a B-tree's and so bounded (`listOrderMaxBytes`, 2,048,
  within PostgreSQL's 2,704-byte B-tree row with the key's other columns). A longer title is never refused for its key:
  its key keeps the codes of as many leading bytes as fit, wherever two titles differ within those bytes they order as
  upstream's did, and two that agree on them have one key (`src/fold.test.ts`, "titleOrderOf past its bound"). A title
  is refused only past `titleMaxBytes`, 59,652,323, a third of `nfcTextMaxBytes`, where its fold could outgrow the
  most bytes PostgreSQL checks as NFC (`titleBoundBreachOf`, `TitleTooLong`). In T0 (`dump-t0-1212`, every live key's
  current row) 11 item titles have a key past the bound (the longest 6,313 bytes of key, `question_797972`'s), and no
  two distinct titles of one kind share a key (lane BASE-REDS, 2026-12-12; QTI-service's ruling, 2026-12-12).
- [`call-pattern-backrefs`] **A list's call pattern may not hold a back-reference or a word-boundary escape, which
  upstream's `~*` answered; this is pending with grizzle (item 144), not a fate.** TimeBack's `query=` and `~` read
  `(col COLLATE "en_US.utf8") ~* $v` (beyond-qti-2 `src/db/list-predicates.ts`), PostgreSQL's ARE, which accepts the
  back-references `\1` to `\9` and the word-boundary escapes `\y`, `\Y`, `\m` and `\M` (on PostgreSQL 19,
  `'aa' ~* '(a)\1'` and `'a b' ~* 'a\y'` are both true). grizzle's call grammar (`Text.patternParam(..., "isu")`,
  from ce7cca23) refuses them, so a call holding one is refused here where upstream answered it; `(` and `a*+` are
  refused by both. grizzle closes the gap after the switch (item 144). None of the 24,151 recorded `query=` calls holds
  one (GRADE's query-calls.tsv, lane TIMEBACK-PERF, 2026-12-12).

- [`rawxml-scan-1`] **An unnarrowed `rawXml~` over TimeBack's items, a filter of `rawXml~` clauses alone with no
  `type=`, `subject=` or `grade=` beside it, reads every live item's stored source, so it is a dated gap after the
  switch, recorded as a fate and blocking nothing.** Upstream's `(raw_xml COLLATE "en_US.utf8") ~* p` had no index
  under it (beyond-qti-2 9d08345 indexes no `raw_xml`), and each list ran its page and `count(*)` under the same
  predicate (`src/db/document-store.ts`, `list`), so upstream scanned too: its 61 GB of `raw_xml` TOAST, by a
  parallel sequential scan. Ours tests each walked key's source (`@qti-pie/qti-history/filters.ts`, `sourceMatches`),
  4,692,725 live items and 77.9 GB, on one backend at the 100 to 190 MB/s measured on the full load
  (`edullm_tbutf8`, lane UTF8-RAWXML-2): over 300 s, against upstream's 39 to 90 s for the four such calls its
  access log timed at 200. In 90 days 111 calls had this shape (QTI-service, `~/.cache/qti-service/rawx/who.py`):
  `timeback-mcp-qti-readonly` 51 (400 13, 503 38, no success), masterytrack's admin client 49 (200 7, 403 13, 503
  29; its successes searched `math.equal`, `gapslot`, `tts-audio-option`, `max-choices="0"` and `enspace`), lukas 2
  (200 1, 503 1), and 9 more refused 400 or 401: developer and admin markup hunts, never a learner's read. The plan:
  grizzle's parallel-admissible count stream in F2a if it fits an hour there, else in F2b; otherwise stored trigram
  facts over the raw source after the switch, which make a pattern holding a literal of three or more characters a
  seek. Every narrowed `rawXml~` (a time or identifier range, `type=`, `subject=`, `grade=`, an owner) reads the sources
  of the keys its other clauses keep alone, once grizzle's UNION-ALL-EXISTS runs an existence test's rules in order
  (QTI-service's ruling, 2026-12-12, relayed by the release coordinator).

## TimeBack's metadata

- [`metadata-nfc-at-write`] **A document's metadata is stored exactly as sent, in one text in NFC: a string or member
  name sent in no NFC is spelled with escapes, reads back code point for code point, and two member names of one NFC
  are both kept; the strings a filter finds are stored in NFC.** TimeBack stored `metadata` as `jsonb` and normalized
  nothing (beyond-qti-2 `src/db/document-store.ts`), so a PUT of a string in no NFC answered 200 and read back as sent,
  and an object two of whose member names have one NFC held both. The store holds every text in NFC (grizzle refuses
  any other form and normalizes none), so the value's stored text (`DocumentMetadata.value`, `metadataTextOf` of
  `@qti-pie/qti-history/metadata.ts`, which `metadataFactsOf`, the one builder of every write's metadata facts, the
  loader's and the live PUT's alike, stores) is RFC 8785's canonical text of the value as sent but for one spelling: a
  string or member name in no NFC is written in ASCII, each UTF-16 code unit above U+007F its `\uXXXX` escape. The
  text is then in NFC, since every other token is a string's token in NFC or ASCII and the one character beside a
  string's characters is its `"`, an ASCII starter no character composes with and before which no mark reorders; it is
  a function of the value alone, and RFC 8259's parse of it is the value sent, so equal values are one text, every
  reply's `metadata` (QTI-service parses the text and writes it again) is the value sent, and a write compares
  metadata by its text. RFC 8785's own example name U+FB33, a composition exclusion and so in no NFC, is spelled
  `\ufb33`. `metadata.<path>=` and every comparison of a list's filter read `MetadataString`, whose paths and strings
  are each the NFC of the sent key or string, so a bound, a text parameter and so in NFC, finds a string sent in
  another form by canonical equivalence (where TimeBack's `jsonb_path_exists` compared code points and missed it), and
  the strings of two member names of one NFC are both under that path; a test's `subject` and `grade` facets are the
  NFC of the sent value's. The evidence (lane META-NFC, 2026-12-12): in T0 (`dump-t0-1212`, all six document tables,
  10,055,415 rows, 3,874,200 holding metadata) 254 item versions of 254 identifiers hold 255 strings in no NFC (at
  `title` 236, `explanation` 16, `old-xml` 2, `xml-from-2026-03-02` 1; each an `o`, `y` or `u` and a combining macron,
  circumflex or diaeresis), sub21's full scan finds the same, and no object holds two member names of one NFC; over
  the 86-day replay (`~/.cache/qti-service/replay/requests`, 596 parts, 430,475,941 requests) 0 requests carried a text
  in no NFC in any query parameter's name or value, and of the 2,274,461 writes whose body carried `metadata`, 8 held
  a text in no NFC (4 answered 200, 4 409) and 0 an object with two member names of one NFC. `src/metadata.test.ts`
  holds, over every value of a space of texts and names in NFC and not, two names one NFC apart among them, that the
  stored text is in NFC, parses back to the value sent and is one spelling whatever order the members were written
  in, and that the facts are those of the NFC of the value's JSON text over each way of keeping one of two colliding
  members, and T0's 255 shapes; `src/sent.db.test.ts` holds that the loader and a PUT store the same text, which
  PostgreSQL admits and which reads back as sent, and that `metadata.<path>=` finds both keys by the strings' NFC;
  `src/metadata.db.test.ts` holds the strings a filter finds against PostgreSQL's `jsonb_path_exists` over the NFC of
  the value's text (lane PARETO-SENT, 2026-12-12, replacing the NFC-at-write reading by QTI-service's and the release
  coordinator's ruling that every place the service answers worse than upstream is fixed).

- [`metadata-source-bound`] **A metadata value is stored whenever its canonical text fits the store's text,
  178,956,971 bytes; every value sent as at most 34,087,042 bytes of JSON fits, below upstream's 50 MiB request
  body.** TimeBack stored `metadata` as `jsonb` within a request body of at most 52,428,800 bytes
  (beyond-qti-2 9d08345 `src/http/request.ts` `MAX_BODY_BYTES`); the store holds a value's RFC 8785 canonical text
  in NFC (`DocumentMetadata.value`, `MetadataJson`), a stored text, so within grizzle's `nfcTextMaxBytes`, the most
  PostgreSQL checks as NFC. A canonical text grows at most 21/4 over any JSON source of its value (`canonicalGrowth`
  of `@qti-pie/qti-history/metadata.ts`: the number `1e20`, four bytes written as 21 digits; a string's character at
  most threefold, by the escape a text in no NFC is spelled with), so every source of at most ⌊178,956,971 × 4 / 21⌋ = 34,087,042 bytes
  (`metadataSourceBytesMax`) is stored, and a value whose canonical text is longer is refused whole as
  `MetadataTooLong` (exported by `@qti-pie/qti-history/metadata.ts`, naming its bytes and both bounds), where upstream
  could have stored a source up to 50 MiB. The evidence (lane META-NFC, 2026-12-12): T0's largest metadata is
  1,998,714 bytes as canonical text (sub21's full scan, a test of `playcademy`'s, refused under the 1 MiB bound this
  replaced), and over the 86-day replay the largest metadata a write carried is 161,233 bytes of compact JSON
  (`PUT /api/assessment-items/aphg-frq-v2-wip3-3-6-prod-1`, 1,240,247 write records scanned; lane TIMEBACK-PERF's
  `ds3/putmeta.json`). `src/metadata.test.ts` holds the growth by token class, exhaustively (every number of at most
  five bytes, every scalar value raw and escaped), and the bound at its byte and one past it.

## The scoring law's reach

- [`score-read-mappings`] **The scoring law bounds a mapping SCORE reads; a mapping SCORE reads by no path keeps its own
  bounds.** The information model gives a mapping's bounds to the value it maps a response to: "The lower bound for
  the result of mapping a container" and "The upper bound for the result of mapping a container" (sections 5.88.1
  and 5.88.2, Mapping), and SCORE's `normal-maximum` to the outcome (section 5.108); it relates the two nowhere. The
  scoring law (the ruling of 2026-11-28) relates them so that an item's credit cannot leave [0, `normal-maximum`]
  through a mapping (reading `mapping-bounds`). A mapping whose value reaches SCORE by no path cannot move credit, so
  the law has nothing to bound in it: a feedback bitmask (a container mapped to powers of two, compared in conditions
  that set a feedback outcome to a constant) keeps an `upper-bound` above the maximum. The reading is an allow-list,
  so what it does not know reaches SCORE by construction. A rule is inert, and what it reads is not read by SCORE,
  only where it sets an outcome the item declares (no built-in: `completionStatus` refuses most values) that SCORE
  does not read to a constant (`qti-base-value` or `qti-null`, whose type the compiler checks, so the set cannot
  fail the run), under conditions built only of operators that read and compare (`qti-variable`, `qti-correct`,
  `qti-default`, `qti-base-value`, `qti-null`, `qti-map-response`, `qti-map-response-point`, `qti-match`,
  `qti-equal`, `qti-member`, `qti-is-null`, `qti-gt`, `qti-gte`, `qti-lt`, `qti-lte`, `qti-and`, `qti-or`,
  `qti-not`), none of which draws from the run's one random stream, calls a grader, builds a container or computes
  a number that could fail the run; a branch is guarded by its own condition and every earlier branch's, an
  else by all of them, in the order QTI fixes (reading `condition-order`), and a condition's conditions are weighed
  together too, since the run may evaluate any of them either way. Every other rule reaches SCORE: an assignment of SCORE or of an outcome such
  a rule reads (closed over every outcome read, where every attribute value, each of its space-separated tokens and
  each `{X}` inside it counts as a name read, since `qti-index`'s `n`, `qti-repeat`'s `number-repeats`, a tolerance
  or a pattern can name a variable), a lookup, an exit, an unknown rule, and any rule or condition holding another
  operator; a fragment's rules are its parent's; every variable the item's body shows an interaction or a choice by is read
  like SCORE, since a gate reads the outcomes the last attempt left and so decides what the next attempt can answer
  (`gatesOf`); and every mapping template processing maps counts as read, since a template variable or a default it
  sets may reach SCORE (`src/compile/score-reads.ts`). The rest of the law is unchanged: an item that maps a response is partial-capable
  and declares its `normal-maximum`. This binds the processing package's compiler; plate and pantry score nothing by
  it. This is not a case of documents in conflict. (Lane QPW-10, 2026-11-29, main's ruling on STORE-DECLARE's
  question 1: 1,292 of TimeBack's graded items map a feedback bitmask.)

  A response's marks follow the same reads, narrowed to SCORE's own value: they are made by the reading SCORE
  credits the response by (METIS-CARRY's G60), by area where SCORE reads it by `qti-map-response-point`, by its
  mapping where SCORE reads it by `qti-map-response`, against its correct response where SCORE reads its
  `qti-correct`, else not at all. The rules SCORE's value flows from are its assignments, the assignments of every
  outcome they read (closed as above), lookups into them and exits, each with the conditions that guard it; a rule
  the law counts only because it could fail the run or move a draw is not among them, so a mapping that FEEDBACK or
  any other outcome reads, by conditions that set a constant or by the mapped sum itself, never marks a response:
  an item that maps a feedback bitmask and scores by `qti-match` against the correct response is marked against the
  correct response. The compiler fixes each response's reading once (`CompiledItem.marking`, from
  `scoreReadsOf`, `src/marking.ts`), so no grade looks a mapping up by response. This is not a case of documents in
  conflict. (Lane QP-SITTING-WRITE, 2026-12-01: c13125f3 marked by every mapping the rules read, and CAPTAIN's
  AlphaTest backtest found 5,833 positions marked right that SCORE marks wrong.)

- [`condition-order`] **A condition's parts stand in QTI's order: one if, then any else-if, then at most one else, last; any
  other order is refused, and no part is dropped.** The XSD gives each condition one sequence:
  `ResponseConditionDType` is `qti-response-if` (once), `qti-response-else-if` (zero or more), `qti-response-else`
  (optional) (`imsqti_asiv3p0p1_v1p0.xsd:30784-30787`), and `OutcomeConditionDType` and `TemplateConditionDType`
  the same of theirs (pantry holds those models, `vocab/inventory/models.ts`). The compiler had read the parts in
  any order, run an else last wherever it stood and kept only the last of several; such a condition is now refused
  (`element`, at the misplaced part) in response, outcome and template processing alike, so the order the
  document gives is the order the run follows (`src/compile/rules.ts`, `conditionOf`). This binds the processing
  package's compiler; pantry's vocabulary holds the same models. This is not a case of documents in
  conflict. (Lane QPW-10, 2026-11-29, from COLD and RED's fourth round on `score-read-mappings`.)

- [`parts-in-order`] **A test's parts are taken in document order, each ended before the next is entered, and a
  part once ended is never entered again.** The information model's normative text says, of the sequence of items
  the selection and ordering rules define, "The sequence starts with the first item of the first section of the
  first test part and continues through to the last item of the last section of the last test part. This sequence
  is constant throughout the test. Normally this is the logical sequence perceived by the candidate but the use of
  pre-conditions and/or branch-rules can affect the specific path taken" (section 5.98, Ordering; the XSD's
  `OrderingDType` annotation says the same). A delivered test holds no pre-condition and no branch rule (the
  ledger's `DeliveredTest`; section 5.159.7), so the path is that one sequence: a test's parts in document order.
  The ledger stores each part's end, `PartEnd (child, stage, part)`, and its laws hold the sequence: "Parts in
  turn", a presentation of a member of a part has the end of the part before it; "Ends in turn", a part's end has
  the end of the part before it, a forced end writing every remaining part's end at one instant; and "Ended part
  never presented" (`packages/ledger/src/part-ends.ts`). The sitting's end is its last part's (`SittingEnd`,
  derived). Nothing stands between two parts: the move from a part's last member to the next part's first is a
  move on like any other, and ends the part it leaves (`crossedParts`, `packages/ledger/src/sitting-programs.ts`).
  The informative section 2.8.3's "The overarching test parts are effectively navigated in nonlinear mode" speaks
  of pre-conditions and branch rules only, which a delivered test does not hold, and is no ground here. This binds
  the ledger and every delivery over it. This is not a case of documents in conflict. (Stated 2026-11-28 by lane
  QP-MULTIPART from G68-BUILD's research, QTI-EXACT (a) 2, on Bjorn's ruling of 2026-11-28, forward only.)

- [`linear-individual-move-on-closes`] **In an individual linear part, an item's session closes when the
  candidate moves on from it, and its responses are then fixed; a part's end closes only what is still open.** The
  information model's normative text says a linear part "restricts the candidate to attempt each item in turn.
  Once the candidate moves on they are not permitted to return" (section 5.159.4), an individual part "requires the
  candidate to submit their responses on an item-by-item basis" (section 5.159.5), `max-attempts` "If it is
  unspecified it is treated as 1 for non-adaptive items" (section 7.19.1), and of a closed item "the interactions
  must be disabled so as to prevent the candidate from setting or updating the values of the associated response
  variables" (section 5.79, ItemBody). So the move on from an item is its submission: its one attempt ends, its
  response processing runs, and its session is closed (the ledger's "In turn": a member moved on from has its
  attempt). The move into a later part is such a move on, so a part's last item is closed by it as any other is.
  A move on with no response is a skip: "An item is defined to be skipped if the candidate has not provided any
  response. In other words, all response variables are submitted with their default value or are NULL" (section
  7.19.6), and a response variable "attempted it and chosen not to provide a response" is NULL (section 5.115).
  A skip is the item's one attempt (`numAttempts` 1), at a move on and at a part's end alike: the end of a linear
  part submits the member on screen, answered or not, from its latest save or at its declared defaults
  (the close rule, `closingOf`, `packages/ledger/src/sitting-queries.ts`, closed and graded in the end's write,
  `closeOf`, `packages/ledger/src/grading/writes.ts`), so the
  last item of a part and of the test count their attempt as every other item does. A pause within an item does not
  close it: an item session in the suspended state "may have values for the response variables that have yet to be
  submitted for response processing" (section 4.6). This binds the ledger and every delivery over it. This is not
  a case of documents in conflict. (Stated 2026-11-28 by lane QP-MULTIPART from G68-BUILD's research, QTI-EXACT (a)
  3 and 4.)

- [`part-end-closes`] **A part's end ends every attempt it submits, so those item sessions are closed and their
  responses fixed; nothing of a member of an ended part is presented or saved after it.** The information model's
  normative text says "In simultaneous mode the candidate's responses are all submitted together at the end of the
  testPart" (section 5.159.5), "The end of an attempt, and therefore response processing, must only take place in
  direct response to a user action or in response to some expected event, such as the end of a test" (section
  4.6), of a closed item "the interactions must be disabled so as to prevent the candidate from setting or
  updating the values of the associated response variables" (section 5.79, ItemBody), and of `allow-review` false
  "the candidate can not review the qti-item-body or their responses once they have submitted their last attempt"
  (section 7.19.3). So the end of a simultaneous part submits every member of it the candidate was shown
  ("Submitted together"), the end of an individual nonlinear part every member of it shown and still open ("Closed
  with its part"), and the end of an individual linear part, a forced or abandoned end among them, its member on
  screen (reading `linear-individual-move-on-closes`); the close's attempt is stamped with the end, in its
  transaction. From the end on, the ledger refuses a presentation of a member of the part ("Ended part never
  presented"), the interacting state a closed session never re-enters, and a response snapshot after it ("Ended
  part never saved"), and serves no such member as open (`ItemSessionOpen`). This binds the ledger and every
  delivery over it. This is not a case of documents in conflict. (Stated 2026-11-28 by lane QP-MULTIPART from
  G68-BUILD's research, QTI-EXACT (a) 1 and 3.) Amended 2026-12-08 by lane FX-LEDGER (Neon round 3, spec-readings
  row 6): the reading said "Review is a state this runtime does not deliver, so `allow-review="false"` holds by
  construction", but the ledger serves a review of every attempt (`packages/ledger/src/served-item.ts` `reviewOf`)
  and read `allow-review` nowhere, so a test stating it false still showed the item and the candidate's responses
  after the last attempt. `allow-review` "applies only after the end of the last attempt. ... If set to 'false' the
  candidate can not review the qti-item-body or their responses once they have submitted their last attempt. The
  default is 'true'" (section 7.19.3). So the ledger derives each member's `allow-review` in force by the nearest
  scope that writes it, else true (`MemberControl`, `packages/ledger/src/member-controls.ts`), an item stage's from
  the `StageControl` the application's decision states, and serves it in the session's control
  (`ItemSessionControl`, `sessionControlOf`); `reviewShowsOf` and `reviewOf` give no review of a session closed
  under false, while one still open is reviewed as under true. The solution state is show-solution's alone (section
  7.19.4), so `solutionOf` and `correctOf` do not read `allow-review`.

- [`outcome-once-at-sitting-end`] **A test's outcome processing runs once its sitting has ended, and its run
  there leaves the values a run after each submission would, while a delivered test holds no test feedback,
  pre-condition or branch rule.** The information model's normative text says "Outcome processing takes place each
  time the candidate submits the responses for an item (when in individual submission mode) or a group of items
  (when in simultaneous submission mode). It happens after any (item level) response processing triggered by the
  submission. The values of the test's outcome variables are always reset to their defaults prior to carrying out
  the instructions" (section 5.102, OutcomeProcessing). Every run resets the test's outcomes and is a function of
  the item sessions' outcomes alone, so the value after the last submission is the value one run at the sitting's
  end gives, and no reader sees a value mid-test while a delivered test holds no `qti-test-feedback`, no
  pre-condition and no branch rule, the only readers of a test outcome during the test (the ledger's
  `DeliveredTest`). So the ledger runs it once the sitting has ended, its last part's end (`SittingEnd`), and on every
  later change of an outcome it reads, and the law "Run after the end" refuses a `TestOutcomeRun` before it. A part's
  end before the last closes and grades that part alone. This is exact by equivalence, not literally, and it binds
  only while `DeliveredTest` refuses those three; the runtime that delivers one of them runs outcome processing at
  each submission. This binds the ledger. This is not a case of documents in conflict. (Stated 2026-11-28 by lane
  QP-MULTIPART from G68-BUILD's research, QTI-EXACT (a) 5.)

- [`companion-materials-empty`] **An empty `qti-companion-materials-info` is valid and stored as written; one
  material set has one meaning however it is spelled.** The XSD gives `CompanionMaterialsInfoDType` children every
  one of which is `minOccurs="0"`, so `<qti-companion-materials-info/>` is valid, and the information model calls it
  "the set of companion materials that should be used when answering the questions presented during the
  assessment" (section 4.1.16): an empty element names the empty set, which means what its absence means. pantry
  stores a document as written (reading `tests-stored-as-defined`) and refuses no valid QTI, so it admits the empty
  element; plate lists no material for it. A rule that a form writes absence alone, so that one meaning has one
  spelling, is an author's audit, never the core's. Companion materials stand on the item alone (`AssessmentItemDType`,
  and no test, part, section or item ref), so a host shows a calculator exactly while the served item lists one, and
  nothing between two parts. This binds pantry and plate. This is not a case of documents in conflict. (Stated
  2026-11-28 by lane QP-MULTIPART from G68-BUILD's research, QTI-EXACT (a) 6.)

- [`afa-pnp-profile`] **A PNP document is the QTI 3.0 profile's: its XSD is the judge, and the information
  model's laws the XSD cannot state bind beside it.** QTI 3.0.1 reads a candidate's needs and preferences from an
  AfA PNP 3.0 document (IG §5, "A candidate's needs and preferences are transferred using a Personal Needs and
  Preferences file (PNP)"), and the QTI binding of PNP is the profile XSD `imsqtiv3p0_afa3p0pnp_v1p0.xsd`, namespace
  `http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0pnp_v1p0`, whose header states "This is a PROFILE OF THE BASE
  SPECIFICATION". The information model says "A profile must be a formal subset of the base specification ... a
  profile must only increase the constraints on the properties of the data model" (IM §10.2). So
  `@qti-pie/afa-pnp` (`readPnpDocument`, `packages/afa-pnp/src/read.ts`) refuses every document that XSD refuses,
  as libxml2 judges it (the package's `read.xsd.test.ts` holds the two to agree on every fixture and on more than
  5,000 mutants), and the eight attributes of IM §4.1 the profile does not declare (`access-mode-required` and the
  rest, `profileDroppedAttributes`) are refused as the XSD refuses them. Beside the XSD it holds what the XSD's
  repeating choices lose (reading `afa-pnp-multiplicity`), IG §5.3.3's prohibit-set, IG §5.5's records (reading
  `afa-pnp-records`), and readings `afa-pnp-additional-time` and `afa-pnp-language`. The guide's own examples are
  evidence only: every one is in a namespace the XSD does not declare (`.../xsd/qtiv3p0/...` or
  `.../xsd//qti/qti3p0/...`), and several carry other spellings the XSD lacks (`activate-at-initiation-set`,
  `assignment-id`, `fixed-time`, `color-theme`, `spell-checker`, `ext:iowa-reading`) or are not well-formed (an
  unclosed `<additional-testing-time>`, `<color-theme/>` for `</color-theme>`). Each is refused, never read as the
  schema's spelling; `packages/afa-pnp/src/fixtures/ig-examples.tsv` records every example's verdict as written and
  with its namespace corrected. The XSD's header lists what the profile changes, and among them "The "HazardValue"
  class/complexType has been modified by:- The "sound" attribute has been prohibited; The "olfactory-hazard"
  attribute has been prohibited", while its `hazard-avoidance` enumeration keeps both (IG Appendix A lists
  `flashing` and `motion-simulation` alone): the header is the stricter normative statement, so the reader refuses
  both under `profile-prohibited`, and the model's vocabulary holds `flashing` and `motion-simulation`. An extension
  element (IM §4.1.52, the XSD's `##other` strict wildcard) is read as written: its validity is its own schema's,
  which the reader never fetches (a limit of reading `nothing-valid-refused` that accepts content without a check).
  An `xsi:type` on a PNP element is refused, a stated limit of the same reading. Where libxml2 departs from XML
  Schema, XML Schema decides, and the tests judge the document as XML Schema reads it: libxml2 counts a CDATA
  section, even an empty one, as character content, where XML Schema reads only the characters (the XML Information
  Set has no CDATA boundary), and it does not collapse the whitespace around `NaN` and `INF` in an `xs:float`, which
  the type's `collapse` facet removes (`asLibxml2Reads`, `read.xsd.test.ts`). A set states the features it names
  (IM §5.9, §4.1.49 to §4.1.51), so one that names none and holds no extension states nothing: the reader reads it
  as no set, and the writer writes a set only where it names a feature or holds an extension. The model's types carry
  every law the reader holds: each checked leaf is a branded type only its Schema mints, an extension is branded
  whole, and a records file is made only by decoding or by `pnpRecords`, so a value of the model is one the reader
  could have read, and the writer (`writePnpDocument`) writes any such value whole and checks nothing. This follows
  the profile XSD over the guide's examples. This binds `@qti-pie/afa-pnp` and every reader of a PNP over it (its
  `pnpSupportsOf`). (Stated 2026-12-01; amended 2026-12-08 by lane AFA-FIX.)

- [`afa-pnp-multiplicity`] **A PNP class's multiplicities are the information model's, where the XSD's repeating
  choices lose them: an attribute of [0..1] is given at most once, and one of [1] is required.** The profile XSD
  writes nearly every class as `<xs:choice minOccurs="0" maxOccurs="unbounded">` over elements each declared
  `maxOccurs="1"` (and `reading-type`, `link-indication`, `typing-echo` and `generic-font-face` `minOccurs="1"`),
  so the choice repeats any element and requires none: libxml2 validates two `spoken` supports and a `spoken` with
  no child. The XSD's own embedded Schematron, "created to enforce the use of the "Unordered" stereotype ... so
  that the number of entries in an unordered complexType of an element obey the multiplicity constraints", states
  each of them (`count(apnp:spoken) = 0 or count(apnp:spoken) = 1`, `count(apnp:link-indication) = 1`,
  `count(apnp:typing-echo) = 1`, `count(apnp:generic-font-face) = 1`), as the information model gives them: every attribute of AccessForAllPNP but
  `hazard-avoidance` and `language-of-interface` is [0..1] (IM §4.1), Spoken's `reading-type`, `link-indication` and
  `typing-echo` are each [1] (IM §5.17.1, §5.17.6, §5.17.7), FontFace's `generic-font-face` is [1] (IM §5.10.2), and
  each child of a FeatureSet and a ReplacesAccessMode is [0..1] (IM §5.9, §5.16). The information model is normative
  ("Everything else in this specification is normative", IM §1.2) and a profile may only add constraints (IM §10.2),
  so these bind. The guide says otherwise of `spoken`: "the reading-type is the only required parameter for the
  spoken support in a PNP" (IG §5.2.1), and its spoken examples omit `link-indication` and `typing-echo`. That
  sentence, and IG Appendix A's [0..1], would loosen a [1] the base specification and the Schematron state, which no
  profile may do, so they are set aside: a `spoken`
  without `link-indication` or `typing-echo` is refused (`missing-element`). This follows the information model and the
  XSD's Schematron over its content models and the guide. This binds `@qti-pie/afa-pnp`. (Stated 2026-12-01.)

- [`afa-pnp-additional-time`] **An additional testing time adds time: a `time-multiplier` is a finite number of at
  least 1, and `fixed-minutes` is at least 0.** The information model says "If a test has a time limit, the user
  will be allowed additional time to complete the test" (IM §4.1.20), "Providing the additional testing time as a
  multiplier of the set time" (IM §5.6.1) and "as an additional number of minutes" (IM §5.6.2); the guide's example
  multiplies 60 minutes by 1.5 to "90 minutes of testing time" (IG §5.2.4). The XSD types them `xs:float` and
  `xs:integer`, which hold 0.5, -5, `NaN` and `INF`. A multiplier under 1 or negative minutes takes time away, which
  no reading of "additional" allows, and `NaN` or `INF` is no multiple of a time (the unlimited case is its own
  option, `unlimited`). So the reader refuses them under `additional-time`; a multiplier of 1 and 0 minutes add
  nothing and are kept as written. The multiplier is its `xs:float` value, a binary32 (XML Schema 1.1 Part 2
  §3.3.4), so `0.99999999` is 1 and `1e39`, past the largest binary32, is infinite. `maxTimeWithAdditionalTime` (`packages/afa-pnp/src/time.ts`) applies the option to
  a max-time alone: max-time × multiplier, max-time + 60 × minutes, no max-time for unlimited (SPEC-ANSWERS D4-ii,
  the part built). It states nothing of a min-time. This binds `@qti-pie/afa-pnp`. This is not a case of documents
  in conflict. (Stated 2026-12-01.)

- [`afa-pnp-language`] **A PNP's `xml:lang` names a language: the empty string is refused.** `xml.xsd` types
  `xml:lang` as the union of `xs:language` and the empty string: "The union allows for the 'un-declaration' of
  xml:lang with the empty string". A
  LanguageMode's language is [1], "Identification of the language" (IM §5.12.1), and Braille's is "The native
  language ... to which the Braille conversion will be applied" (IM §5.7.1); an empty value identifies none, so the
  reader refuses it under `empty-language`. A tag is read collapsed, as `xs:language`'s whitespace facet reads it.
  This follows the information model over `xml.xsd`'s union. This binds `@qti-pie/afa-pnp`. (Stated
  2026-12-01.)

- [`afa-pnp-safe-integer`] **A PNP integer is at most 2^53 − 1 in magnitude.** `speech-rate` and `fixed-minutes`
  are `xs:integer` (IM §5.17.3, §5.6.2), of no bound; `@qti-pie/afa-pnp` holds them as JavaScript numbers, which
  hold every integer within ±(2^53 − 1) exactly, and refuses one past it under `safe-integer`, a stated limit of
  reading `nothing-valid-refused`. No speech rate or minute count comes near it. (Stated
  2026-12-01.)

- [`afa-pnp-records`] **In a bulk records file a person is the pair of `source-system` and id, each person has at
  most one profile per context, and the profile for an appointment replaces the universal one wholesale in that
  context.** The guide says "Within each access-for-all-pnp-record node, you MUST include a person-sourced-id node.
  The source-system attribute ... is required, and it represents the system that generated the id value" (IG §5.5),
  so two systems may allocate one id to two persons, and a person is the pair. It says "if a record does not contain
  an assignment-id, the profile is considered a universal profile, and there can only be a single universal profile
  for an individual test taker within the bulk records file" and "A bulk records file should never contain multiple
  profiles for a specific candidate (same person-sourced-id) for the same appointment-id", so the reader refuses a
  second profile for a person in one context under `repeated-context`; a record that names one appointment twice
  is one profile for it, and is kept as written. And "the profile associated with the specific test assignment is intended to override the universal
  profile only in the context of that specific test assignment context", with its example's appointment profile
  that "has removed the keyword-translation support": the override is whole, never a merge. So `profileFor`
  (`packages/afa-pnp/src/profile.ts`) gives the record for the appointment when there is one, else the universal
  record, else none, and a record of several appointments applies in each ("the test taker's profile should apply to
  both assessment assignments"). This binds `@qti-pie/afa-pnp` and every host that chooses a profile. This is not a
  case of documents in conflict. (Stated 2026-12-01.)

- [`declared-maximum`] **An item's declared maximum is SCORE's `normal-maximum` or, failing that, the constant
  MAXSCORE holds, by its default or as its response processing sets it; where both are declared `normal-maximum`
  governs, and an item whose credit can be partial declares one.** The information model's OutcomeDeclaration
  (section 4.5) says "Items that declare a maximum score (in multiple response choice interactions, for example)
  should do so by declaring the MAXSCORE variable. MAXSCORE MUST be a float." (reading `score-rules` holds its
  float rule), and gives an outcome declaration an optional `normal-maximum` (section 5.108; above 0 by reading
  `normal-maximum-positive`). So QTI has two declarations of an item's maximum: MAXSCORE, its own mechanism for
  an item's declared maximum score, and SCORE's `normal-maximum`. The scoring law of 3a19a8e7 (`scoringOf`,
  `src/compile/document.ts`) read the second alone, and refused an item that declared its maximum by MAXSCORE as
  `undeclared-scoring`. It reads both now: the declared maximum is SCORE's `normal-maximum`, else what a MAXSCORE
  of cardinality `single` and base type `float` states (`maxScoreOf`, `declaredMaximumOf`). "Declaring the
  MAXSCORE variable" is not only its `qti-default-value`: an item whose response processing sets MAXSCORE to a
  constant (`qti-set-outcome-value identifier="MAXSCORE"` of one `qti-base-value`), with no default, states its
  maximum as surely as one that writes it as the default, and its maximum is that constant. A MAXSCORE states
  one maximum where its default, if it is a finite constant above 0, and every constant its response processing
  sets it to are one number; a default of 0 or none states nothing, so a default of 0 with a set of 3 states 3.
  A MAXSCORE states no maximum, the case named **an unstated MAXSCORE**, where its response processing computes
  it (any expression but one `qti-base-value`, or a `qti-lookup-outcome-value`) or sets it to different
  constants on different paths, a default above 0 that a set differs from being one such path, since a path that
  sets nothing leaves the default. An item whose credit can be partial and that declares no `normal-maximum` is
  refused `undeclared-scoring` for an unstated MAXSCORE, naming which; an item that needs no maximum from it (an
  all-or-nothing item, a writing item, one that scores no response, one that declares `normal-maximum`) takes
  none from it and is not refused. Any other MAXSCORE (an integer, a container, a default of 0, below 0 or
  infinite and no set, or a stated constant not above 0) declares no maximum. An item that declares both and
  disagrees is graded on `normal-maximum`, never refused (Bjorn's decision (b), edullm-bd): the fifteen such
  items found, each SCORE's `normal-maximum` 1 against MAXSCORE 2 or 3, are held for a content review after the
  cutover, and no live item is
  refused for it. qti-pie requires an item whose credit can be partial to declare a maximum above 0 (Bjorn's
  ruling of 2026-11-28: credit is declarative, the grader infers, defaults and patches none), and bounds every
  mapping SCORE reads within it (readings `mapping-bounds` and `score-read-mappings`); a writing item, or one
  that scores no response, takes it as its maximum. MAXSCORE bounds no all-or-nothing item: its maximum is the
  one positive constant its rules award, which a `normal-maximum` it declares must equal and a MAXSCORE it
  declares does not move, so such an item whose MAXSCORE differs from its award is neither refused nor graded
  out of MAXSCORE. The law's maximum is the item's maximum (`CompiledItem.maximum`) and its full marks
  (`summaryOf`, `#processing/summary.ts`). This binds the processing package's compiler; pantry, which scores nothing,
  still holds MAXSCORE to a float by reading `score-rules`. This is not a case of documents in conflict. (Stated
  2026-12-01 by lane QP-SITTING-WRITE, edullm-bd, on Bjorn's reading of OutcomeDeclaration and his decision (b);
  a MAXSCORE set by response processing read, on CAPTAIN's AlphaTest-grader backtest, 2,802 requests refused for
  it on 6fb43548.)

## A test's scoring laws

- [`test-scoring-laws`] **A test is compiled for grading only where its scoring is defined: its parts, sections and
  item refs are named once, every section filter names a section, every item a number-correct or number-incorrect
  counts carries its own key, and a count's declared bounds are its range.** The information model says "The
  identifier of the test part must be unique within the test and must not be the identifier of any
  qti-assessment-section or qti-assessment-item-ref" (section 5.159.1) and "The identifier of the section or item
  reference must be unique within the test and must not be the identifier of any testPart" (section 4.2.1; reading
  `test-identifier-namespace`); of a filter, "only variables from items in the qti-assessment-section with matching
  identifier are matched. Items in sub-sections are included in this definition" (sections 7.27.1, 7.28.1, 7.39.1);
  of number correct, it "calculates the number of items in a given sub-set, for which the all defined response
  variables match their associated qti-correct-response. Only items for which all declared response variables have
  correct responses defined are considered" (section 2.11.2.1, and 2.11.2.2 of number incorrect); of
  `normal-maximum`, it "optionally defines the maximum magnitude of numeric outcome variables, it must be a positive
  value" (section 4.5.7); of `normal-minimum`, "the minimum value of numeric outcome variables" (section 4.5.8); and
  an outcome's value is "reset to their defaults prior to carrying out the instructions" (section 5.102). The
  processing package's compiler (`src/compile/test-laws.ts`) refuses:
  - two of the test document's parts, sections, section refs and item refs that share an identifier, compared
    collapsed;
  - a `section-identifier` on any of the eight item-subset expressions that names no `qti-assessment-section` of the
    test document, since it counts nothing for every candidate. A section ref's identifier is none: `compileTest`
    grades the test document's own item refs and reads no section document (a stated limit of the grader; pantry's
    law reads the assembled test, reading `section-document`);
  - a `qti-number-correct` or `qti-number-incorrect` that keeps an item declaring no response, or one of whose
    responses declares no `qti-correct-response`, or one whose template processing sets that correct response
    anywhere (a set may give NULL, and a branch or an exit may pass it by, so the key would be fixed only at the
    take): the count would pass such an item over at run time and "right answers" would no longer be the items the
    count names. An item with no response is refused though the sentence reads vacuously of it, since the engine
    judges no such item (reading `null-results`, item 5);
  - an outcome every setter of which, at any depth of the outcome processing, is a `qti-number-correct` or a
    `qti-number-incorrect`, and which
    declares a `normal-maximum` other than the most item refs one setter's filter keeps (none where the filter keeps
    no item, since 0 is not positive), or a `normal-minimum` other than 0, or a default outside that range (the value
    it keeps where no setter runs; one that writes none starts at 0, reading `numeric-outcome-default`), or either
    bound over items a `qti-selection` of a section that holds them draws
    (its range is then the selection's, whatever it selects).
    The first follows the specification's "must"; the other three are qti-pie's grader laws over valid content, its
    delivery profile and not the specification's "must" (the filter and the key, where the specification passes the content over silently, and the declared range, where it
    says `normal-maximum` "has no affect on ... the values that the outcome variable itself can take"), by the lead's
    ruling of 2026-12-01 that scoring content the grader cannot define is refused, never defaulted. Such a test is
    valid QTI, which pantry stores (reading `nothing-valid-refused`), and this compiler does not grade.
    `normal-maximum`
    is read as the maximum, not a bound above it: "maximum magnitude". An outcome with any other setter, or none, is
    not held by the bounds law, since its range is no count's. This binds the processing package's compiler, so every
    host that grades a test through `compileTest` refuses the same tests; pantry's laws "section-identifier-target"
    and the test-identifier namespace hold the first two over the assembled test on import. This is not a case of
    documents in conflict. (2026-12-01.)

- [`lookup-table-reachable`] **Every entry of a lookup table is reachable, every table declares its default, and a
  lookup's value is one its table looks up.** The information model says "An interpolationTable transforms a source
  float (or integer) by finding the first interpolationTableEntry with a sourceValue that is less than or equal to
  (subject to includeBoundary) the source value" (section 5.78), `include-boundary` "Determines if an exact match
  of source-value matches this entry. If 'true', the default, then an exact match of the value is considered a
  match of this entry" (section 7.18.2), and a match table "transforms a source integer by finding the first
  qti-match-table-entry with an exact match to the source" (the XSD's `MatchTableDType`; section 5.90); of each
  table's `default-value`, "The default outcome value to be used when no matching table entry is found. If
  omitted, the NULL value is used" (sections 5.78.1 and 5.90.1). Under first-match an interpolation entry matches
  the values at or above its source-value (above it where it excludes its boundary), so an entry whose range lies
  within an earlier entry's is never reached, nor is one whose source-value is NaN, nor one above INF. The processing
  package's
  compiler (`lookupOf`, `src/compile/declarations.ts`) refuses an interpolation table whose entries do not stand in
  strictly descending source-value (the one equal pair it admits an entry that excludes its boundary followed by
  one of the same source-value that includes it, which then matches the value itself), an entry whose source-value
  is NaN, or INF excluding its boundary, a match table that repeats a source-value (read as an integer, so `3` and
  `+3` are one), a table of either
  kind without a `default-value`, and, as before, a target or default not of the outcome's base type. A lookup
  (`qti-lookup-outcome-value`, `src/compile/rules.ts`) of an expression whose static type no table looks up (reading
  `lookup-operand`), or that is the literal `qti-null`, is refused; a value of a dynamic expression that is no single
  integer, float
  or duration (an integer for a match table) fails the run as a set of the wrong type (`runLookup`,
  `src/engine.ts`), and a NULL maps to the default, since no entry matches it. Every one of these is a grader law
  over valid content: the specification makes such an entry dead and allows an omitted default, NULL, but forbids
  neither, so pantry stores such a table (reading `nothing-valid-refused`); they are qti-pie's grader laws, its
  delivery profile and not the specification's "must", and hold by the lead's ruling of
  2026-12-01 (reading `test-scoring-laws`) that a lookup never silently gives its default or NULL for content the
  author wrote. This binds the processing package's compiler and run, in items and tests alike. This is not a case
  of documents in conflict. (2026-12-01.)

- [`declared-outcome-views`] **A test's declared outcomes are reported with their views, an outcome that writes no
  view
  holding every view.** The information model says "The intended audience for an outcome variable can be set with
  the view attribute. If no view is specified the outcome is treated as relevant to all views ... Systems may
  exclude outcomes from result reports on the basis of their declared view if appropriate" (section 4.5.4), its
  value space "A list from an enumerated value set of: { author | candidate | proctor | scorer | testConstructor |
  tutor }", which the XSD writes as an `xs:list` of `ViewEnumDType`, space-separated, where the prose says "comma
  delimited" (reading `rubric-view-list`). The processing package's `declaredOutcomes` gives each outcome a test
  declares, in document order, its type, its views (every view where it writes none, in the vocabulary's order),
  its `interpretation` as written (section 4.5.5) and its `normal-minimum` and `normal-maximum`, so a host shows
  exactly the outcomes whose views hold its reader's audience, labelled by their interpretation, and reads no
  outcome by a fixed name. This binds the processing package and every host that reports a test's outcomes through
  it. This is not a case of documents in conflict. (2026-12-01.)

- [`results-after-the-test`] **A member of a simultaneous part shows the candidate nothing of its results, no
  feedback, marks, verdict or solution, open or closed, until its sitting's last part has ended; a member of an
  individual part is shown as its item-session control says.** The information model's normative text says of
  simultaneous submission "By definition the candidate can take one and only one attempt at each item and feedback
  cannot be seen during the test", and of individual submission "In individual mode response processing may take
  place during the test and the item session may pass through any of the states described in Items, subject to
  the itemSessionControl settings in force" (Table 5.159.5, TestPart's `submission-mode`; §2.8.2 says the same).
  "During the test" is while any of its parts remains: the test's sequence runs "through to the last item of the
  last section of the last test part" (§5.98). So a simultaneous part's results wait for the test to end, its
  sitting's last part's end (`SittingEnd`, reading `parts-in-order`), and never show while a later part runs,
  whatever that part's mode; show-feedback and show-solution (Tables 7.19.2, 7.19.4) decide what shows once they
  may. An individual part's members, and an item stage, which is no test, wait for nothing. The served review
  states it once (`sessionControlOf`'s `during`, `served-item.ts` reviewShowsOf and the record's feedback); the
  ledger's other reads of a sitting (its marks, its outcomes, an item's solution) are a host's to serve after the
  end. This binds the ledger. This is not a case of documents in conflict. (Stated 2026-12-01 by lane ISEE-PARTS,
  under ISEE-BUILD's ruling of that day.)

- [`outcome-part`] **A test's outcome is over one test part when every item-subset filter its processing depends
  on names a section of that part, and over the test otherwise.** The information model gives a test outcome no
  part of its own: an outcome is declared at the test (section 4.5) and set by the test's outcome processing,
  whose item-subset expressions select "only variables from items in the qti-assessment-section with matching
  identifier" where they write a `section-identifier` (sections 7.27.1, 7.28.1, 7.39.1), and a section stands in
  one test part (section 5.159). So the part an outcome reports on is a fact of its processing, read where the
  test is compiled, and no host guesses it: the processing package's `declaredOutcomes` gives each outcome `over`,
  the part when every filter it depends on names a section of that one part, nested or empty sections included,
  and the test when it depends on no section, on a filter that names none, or on sections of several parts. An
  outcome depends on the filters of the expressions that set it and of every condition that decides whether a
  setting of it runs (each branch's up to the one it stands in, every branch's for the else, at every depth, and
  those that decide whether an earlier `qti-exit-test` ends the processing first), and, through
  each test variable those read (a stanine's lookup reads its raw count), on that variable's; an item variable
  read through its item ref names no section. This is qti-pie's reading for reports, not the
  specification's "must"; it narrows nothing a test may write. This binds the processing package and every host
  that groups a test's outcomes by part. This is not a case of documents in conflict. (Stated 2026-12-01 by lane
  ISEE-LAWS, under ISEE-BUILD's ruling of that day.)

- [`rubric-use-optional`] **A test's, a test part's and a section's rubric block may leave out `use`.** The
  implementation guide says "In QTI 3, the use attribute is a required attribute for qti-rubric-block" (section 4.6.1,
  Rubric Blocks, `impl.txt` line 9692). The information model gives TestRubricBlock's `use` the multiplicity "[0..1]"
  (section 5.160.2), and the XSD declares it `use="optional"` on TestRubricBlockDType, the type of a test's, a part's
  and a section's block; an item's rubric block, RubricBlockDType, requires it in both (section 5.120.1, multiplicity
  [1]; `use="required"`). This follows the information model and the XSD, which agree, and sets aside the guide's
  sentence, an informative resource that "does not include any normative requirements" (section 1.3), whose own
  subject there is the rubric block of the item and the test alike. So pantry admits a test's block that writes no
  `use` (its attribute inventory gives the test block's `use` optional), and plate reads every block's `use` as an
  option (`#plate/content/rubric.ts`), none where a test's block writes none, when `<Rubric>` writes no `data-use`; an
  item's block always holds one, as admission requires. This binds pantry and plate alike. (Stated 2026-12-01 by lane
  ISEE-CLOCK, on the rubric car's review.)

- [`test-rubric-on-entry`] **A delivered test's and test part's rubric blocks are shown to the candidate as they
  enter that structure and kept within reach after; a section's rubric block, and a printed variable in a test, stay
  refused.** The implementation guide says "Test content rubric block content (including parts and sections) must be
  presented to the candidate (as indicated by the rubric block’s "view" attribute) when they initially enter the
  structure they are defined in. Test- or Part-level rubric blocks are not required to be visible after their initial
  presentation, but must remain available to candidates", and "a delivery system should only display rubric blocks to
  users who have role listed in the viewattribute of the block" (the guide's spelling) (section 4.6.1, Rubric
  Blocks); the information model's `view` is "The views in which the rubric block's content are to be shown" (section
  5.160.1). So the ledger delivers a test whose test or parts hold `qti-rubric-block`s, and serves, per structure
  that holds one whose `view` names the candidate, in document order (the test, then each part), plate's `<Rubric>`'s
  props: the test plate accepts, whose own walk lists those structures, the structure, the configuration, the
  instance, the outcome values and the supports (`openTestRubrics`, `served-item.ts`, over `testRowsOf`,
  `served-reads.ts`); a block for another view only is shown to no one, since this runtime writes the candidate's
  page alone. A section's rubric stays refused: no page shows one (reading `section-rubric-display`). A
  `qti-printed-variable` in a test, which stands only in a rubric block or test feedback there, stays refused: it
  reads a test outcome during the test, and the ledger runs outcome processing once, at the sitting's end, exact only
  while nothing reads a test outcome before it (reading `outcome-once-at-sitting-end`), so the served rubric's
  outcome values are none and no block prints one. An item body's rubric block is read by the same view: the
  information model's item `view` is the same "The views in which the rubric block's content are to be shown"
  (section 5.120.2), and the guide says "in a testing session, a candidate would not have any content in the
  qti-rubric-block where the view="scorer"" (section 3.7.5, Rubric Blocks). So a block whose `view` does not name the
  candidate, an AI grader's rubric (`view="scorer"`) among them, is neither shown nor said to the candidate: plate's
  model, redaction and said parts hold none (`candidateSees`, `#plate/content/rubric.ts`), Alpha's body flow cuts it
  from the shown body (`shownItemBody`, `#plate/alpha/body-flow.ts`), and Alpha's read-aloud check
  (`#plate/alpha/read-aloud-recorded.ts`) demands no recording of it and refuses no item for it, every Alpha
  Writing essay with its scorer rubric among them. This binds the ledger, and plate. This is not a case of
  documents in conflict. (Stated 2026-12-01 by lane ISEE-PARTS, car 2, under ISEE-BUILD's ruling of that day; the
  item body's block, 2026-12-09, lane RUBRIC-HIDDEN.)

- [`part-time-on-screen`] **A test part's time is its time on screen: the sitting's presence, cut to the part's span,
  from the part's start, each window counted from its first sign to its last.** The information model says "For
  qti-assessment-sections, qti-test-parts and whole qti-assessment-tests the time limits relate to the durations of
  all the item sessions plus any other time spent navigating that part of the test. In other words, the time includes
  time spent in states where no item is being interacted with, such as dedicated navigation screens" (section 2.8.5,
  Time Limits). So each part has one clock, which counts a review screen's time as it counts an item's. Time the
  candidate was away (the tab hidden or closed, the laptop shut, the connection lost) is neither an item session's
  time nor time spent navigating, and an item's duration excludes "any time the session was in the suspended state"
  (section 2.2.2.2), so the clock counts only the delivery's presence: the windows of the candidate's signs of
  presence (the ledger's `Presence`), cut to the part's span. A sign is a beacon, an entry, a resumption, a
  presentation, a save or an answer, each by one rule (`presenceAt`; the ruling of 2026-12-01); an end is none. A
  sign within the grace, three seconds, of the sitting's latest sign in the same candidate session grows that window
  to it; any other sign opens a window of its own, which credits nothing until a later sign within the grace grows
  it. So what holds today is: a client whose signs (beacons, saves, presentations) are each within the grace of the
  one before is on screen between them and runs out at its part's limit; a client that signs less often than the
  grace, a sparse saver that sends no beacon among them, is credited nothing between its signs and never runs out by
  them. Whether a sign should credit more is ISEE-BUILD's decision (B), put to it 2026-12-01. A window never spans a
  suspension: laws hold each window's first sign at or after its candidate session's start and its last at or before
  the session's suspension ("Window in its session"). A sign whose reading the sitting's latest window already
  reaches adds nothing, so the windows are the signs' in the order they commit; a sign is clamped to its open part's
  start and its candidate session's, so a sign whose call read the clock before an end or a resumption committed is
  placed at that part's or session's start, crediting the ended part the call's own time in flight, bounded by its
  latency and never more than the grace. A sign updates the sitting's latest window and its part clocks in place
  under the child's exclusive borrow, so a save, a presentation or an answer that overlaps a beacon of its sitting
  waits for it and adds nothing its window already reaches; none aborts, which is why ISEE-BUILD's decision (A), put
  to it 2026-12-01, is moot here; the decision itself is still Bjorn's to close. An application's close that began
  before a beacon committed first, the beacon's reading past the close's stamp, is refused ("Window in its session"):
  the close sent again is admitted, and no sign is refused for it. The part's span runs from its start (the sitting's
  first candidate session for its first part, the stop of the part before it for a later one: parts are one sequence,
  section 5.98) to its stop (`PartStop`): its end, or, where a sign committed before the end read a later instant (a
  sign is stamped by no clock, so a call that began after the end's may commit before it), that sign, so an end is
  never refused for a sign before it and no two parts count one microsecond. The ledger stores the sitting's windows
  by ordinal, its latest by key (`PresenceLatest`), and each part's clock as a fact every sign extends in its one put
  (`PartClock`, its banked time and its current stretch, and `PartStretch`, each earlier stretch, each naming its
  window; a part that started and ended between two signs gets its one stretch from the sign after it). Laws hold the
  clock equal to that definition (`OnScreenTime`) up to the part's limit, and its run-out to the definition's
  (`OnScreenRunOut`) always: each stretch is exactly its window's cut to the part, the stretches' windows run in turn
  from the part's anchor (the latest window at its start) to the latest, and no window credits the part outside them
  ("Clock on screen", "Windows in turn", "Latest window", "Stretches in turn", "Banked time"). A part whose time ran
  out banks no further stretch, so past its limit its counted time stays at the limit while the definition grows.
  Every law over a sitting's windows and stretches is a containment of fields each row stores of the one before it,
  or a check of one row, so every sign and every law over them is a few key probes whatever the sitting's history,
  and a read of a part's clock one probe. This binds the ledger and every delivery over it. This is not a case of
  documents in conflict. (Stated 2026-11-30 by lane ISEE-PARTS, car 1; restated 2026-12-01.)

- [`root-limit-multi-part`] **This runtime does not deliver a `qti-time-limits` on the root of a test of several
  parts; it times such a test on its parts.** The information model admits time limits on a test, a part, a section
  and an item ref (Table 7.40, "Parents: AssessmentItemRef, AssessmentSection, AssessmentTest, TestPart"), and a
  whole test's limit relates to "the durations of all the item sessions plus any other time spent navigating that
  part of the test" (section 2.8.5). The Implementation Guide, section 5.2.4 (Additional Testing Time), says of
  extended time: "In the case of an assessment with one or more TestPart(s), you can specify the additional time to
  each part. For example, if the assessment has two parts, both limited to 30 minutes each, you may apply 30 minutes
  of additional testing to each part for a total of 60 minutes. If you scope the time to the assessment level, the
  time will be evenly split between the parts. How the time is split is at the discretion of the delivery system.
  There may be cases where parts have unequal amounts of effort, and the additional time may divide proportionally."
  So QTI does define a root limit over several parts, and leaves the split of its extension to the delivery system.
  This runtime implements no split and no second clock over a whole test: that is this runtime's own scope limit, not
  a reading of QTI. It delivers a multi-part test's limits on its parts alone (`DeliveredTest`), and a test of one
  part's root limit times that part, the same span. pantry admits the test, which is valid QTI; the ledger does not
  open it, and a runtime that implements the split lifts the limit. This binds the ledger. This is not a case of
  documents in conflict. (Stated 2026-11-30 by lane ISEE-PARTS, car 1; restated 2026-12-01.)

- [`applied-limit-at-take`] **A timed part's applied limit is the application's, stated at the take by AfA PNP 3.0's
  one function, never restated in SQL.** "Note that the durations may be changed depending on the relevant
  accessibility values in the Personal Needs & Preferences settings for the learner" (section 2.8.5): the limit a
  part applies is its `max-time` with the candidate's additional testing time, which AfA PNP 3.0 states (Table 5.6,
  AdditionalTestingTime, whose options "Only one of the available options can be selected", among them `unlimited`).
  The application computes it with `@qti-pie/afa-pnp`'s one function, `maxTimeWithAdditionalTime` (reading
  `afa-pnp-additional-time`), and writes it at the take, a `PartBudget` of whole microseconds, the ceiling of the
  seconds it computes (the least microsecond at or above them: the nearest may lie below a fractional `max-time`), or
  a `PartUnlimited`, one of the two for every timed part of the sitting ("Timed part budgeted", "One budget a part"),
  never below the part's `max-time` ("Budget never below its limit": additional time is time "the user will be
  allowed" beyond it, Table 4.1.20). The ledger reads the stated limit and computes no multiplier of its own, so the
  formula has one statement. This binds the ledger and every application over it. This is not a case of documents in
  conflict. (Stated 2026-11-30 by lane ISEE-PARTS, car 1.)

- [`end-by-time-derived`] **A timed part ends by time the moment its counted time reaches its applied limit, a fact
  derived at read, written by no timer.** "This is the maximum duration, in seconds, allocated to the test" (Table
  7.40.2), and "The allow-late-submission attribute regulates whether a candidate's response that is beyond the
  max-time should still be accepted", `Default = "false".` (Table 7.40.3). So the part's run-out is the instant its
  clock (reading `part-time-on-screen`) reaches its limit, `PartRunOut`, one probe of its clock, and a part ended at
  or after it ended by time, whoever wrote its end: an end's writer is the candidate or the delivery's "expected
  event" (section 2.5, `PartEnd.by`), and "by time" is never stored. The attribute is each `qti-time-limits`
  element's, so late submission is each part's: the time limits whose `max-time` times the part (its own, or, in a
  test of one part, its test's) decide (`LatePart`). Unless they allow it, a response to a member of the part that
  arrives, by the database's stamp, past the run-out and the in-flight grace is refused ("Response in time"), and so
  is a presentation of one ("Presented in time"): the clock learns of the run-out at the first sign past it, at most
  the presence grace later, so a presentation is held to the same grace as a response, and none made before the
  run-out was known is refused when it becomes known. A clock that ran out banks no further stretch, so its run-out
  stands where it was first known. A resumption into a part whose time ran out opens a candidate session and presents
  nothing of the part, so the application ends it (its end is the end by time) and the sitting goes on or ends: a
  sitting suspended past its run-out is never wedged. This binds the ledger and every delivery over it. This is not a
  case of documents in conflict. (Stated 2026-11-30 by lane ISEE-PARTS, car 1; restated 2026-12-01.)

- [`max-time-zero`] **A `max-time` of 0, a limit of no time, is not delivered.** `max-time` is a `NonNegativeDouble`
  (Table 7.40.2), so 0 is valid QTI, and pantry admits it. This runtime reads a part limited to no time (its
  inference, which QTI does not state) as one that ends the moment it starts, before its first beacon can count
  anything, and its run-out (reading `end-by-time-derived`, the instant counted time reaches the limit) would precede
  every sign that the candidate was there. This runtime reads a run-out only of a positive limit, so it does not open
  a test that states `max-time="0"` on its root or a part (`DeliveredTest`). A `max-time` in `xs:duration` form
  (`PT20M`) is no `NonNegativeDouble` and is refused at import. This binds pantry and the ledger. This is not a case
  of documents in conflict. (Stated 2026-11-30 by lane ISEE-PARTS, car 1.)

- [`min-time-floor`] **While a part's counted time is below its `min-time`, the candidate cannot end it; its time
  running out, or the delivery's expected event, still ends it, and additional testing time never scales it.** The
  information model says of `min-time`: "This is the minimum duration, in seconds, allocated to the test" (Table
  7.40.1, TimeLimits), and of a section's or an item's that "Minimum times are applicable to qti-assessment-sections
  and qti-assessment-items only when linear navigation mode is in effect"; this runtime delivers time limits on a
  test's parts and on the root of a test of one part only (reading `root-limit-multi-part`). The part's time is its
  clock's (reading `part-time-on-screen`), so a part with a `min-time` is one the candidate cannot leave, by their
  submission or by moving on, until that clock has counted its minimum ("Ended past its minimum", `MinimumEnd`), and
  `partClockOf` gives the instant it will (`unlockAt`). Bjorn ruled it so, D4 = A (ISEE-BUILD, 2026-12-01): "while a
  part's counted time is below min-time, the candidate cannot end it; max-time expiry or staff still end it. Extra
  time scales max-time only." So an end by the delivery's expected event (`PartEnd.by` event, an administration's) is
  not bound, and the minimum is the `min-time` as written, never extended by AfA PNP 3.0's additional testing time,
  which "the user will be allowed" as more time, not more required (Table 4.1.20). A `min-time` past its scope's
  `max-time` is a minimum no standard time reaches, so this runtime does not deliver it (refuse, never default): with
  the minimum at most the `max-time` and the applied limit never below it, a part whose time ran out has counted its
  minimum, and the end by time meets the law with no exception of its own. An end names who sends it (`by`), the
  host's honest label, which no law confines: a candidate's click is sent as the candidate's, and only the delivery's
  own end as its event. The clock counts to the last sign and an end is no sign, so `partClockOf`'s `unlockAt` and
  `endsAt` are projections: an end the host sends as the candidate's at or after `unlockAt` is admitted only once a
  sign at or after that instant has committed, and refused while the last sign lies before it; so is one sent as the
  candidate's at the projected run-out where the part's `min-time` is its `max-time`. The host sends a beacon at or
  after the instant first, or sends the end at run-out as the delivery's event. This binds the ledger and every
  delivery over it. This is not a case of documents in conflict. (Stated 2026-12-01 by lane ISEE-PARTS, car 4, under
  ISEE-BUILD's ruling D4 = A.)

- [`stated-reading-lifts-refusal`] **Withdrawn.** It read how a `data-ssml` substitution's alias lifted plate's word
  reading's refusal at its words. No computer voices a document's text any more (reading `baked-audio-only`): plate
  reads no words, refuses every `data-ssml` as dialect, and each part's recording is written at authoring.
- [`read-aloud-prose-shapes`] **Withdrawn.** It read the shapes of English prose plate's word reading (`read`) said:
  ranges, glosses, years, states' codes, place-value units. The reading is deleted with every computer voice
  (reading `baked-audio-only`); a part's words are its recording's, written at authoring by metis's blueprint
  process.

- [`package-item-ref`] **An item ref's `href` names an item of another package by the scheme `qti-package:`, then the
  package's name as one percent-encoded segment, `/`, and the item document's path from that package's root; the
  database holds the pair to an item document of another package it holds, and the export writes the `href` as
  written.** QTI 3.0.1 says of an item ref's `href` only "The URI used to refer to the item's file (e.g., elsewhere
  in the same content package)" (information model §5.6.5), which gives the package as an example, and IMS Content
  Packaging resolves a relative `href` within its own package, so no source names a URI form for another package's
  item, nor a store's names. A pantry package is stored under its name, a `PackageName`, the SHA-256 of its content
  (reading `package-name`, `src/qti/limits.ts`), and sealed at founding, so a name is one content forever ("Package
  key", "Package sealed"): the stable identity another package can name, written in an `href` as its 64 lowercase
  hex digits (`nameHexOf`). This reading states a scheme of pantry's own for
  it. An item ref's `href` whose scheme, read without regard to ASCII case (RFC 3986 §3.1; the Kelvin sign is no
  `k`), is `qti-package` names the item of the package whose name is the text after the colon up to the first `/`,
  percent-decoded as UTF-8 (RFC 3986 §2.1), at the path that follows up to the first `?` or `#`, resolved against
  that package's root as a `package` value is (its dot segments removed and each segment decoded, reading
  `pci-module-locations`); a query and a fragment name nothing, as on any item ref. It is an absolute URI, so no
  `xml:base` in scope changes it, and a relative `href` never reaches another package (reading `href-resolution`).
  The importer writes the pair on the item ref's row, `PackageItemRef (package, path, start) → itemPackage, itemPath`
  (`src/qti/package.ts`), beside its `Reference` of the scope `package`, the two mirrored ("Reference overlay"). An
  `href` of the scheme with no `/` after the name, a name that is no 64 lowercase hex digits, or a path that is empty,
  absolute, has a scheme, climbs above the root or is the root itself names no item, and is refused under the stated
  limit "Href form" (limit `package`, or the limit its name meets as written or decoded), as any `href` this
  representation reads no name from; it is never `external`, since the scheme is pantry's. The database holds each
  `PackageItemRef` to an item document of another package it holds ("Package item ref target"): that package was
  published before the test, or in the same transaction, and is sealed, so the item stands as it was published for as
  long as the test does; a ref to an unpublished package, a path it lacks, a document that is no item, or the test's
  own package (whose items a relative `href` names) is refused. An item ref's identifier is its item's (QTI §4.1.1,
  "Item ref identifier") across packages as within one, read from the item in its own package, so with "Structure
  identifier" (A4) no two refs of one test name one item, whichever package holds it. The export writes the `href` as
  written, so the test package round-trips unchanged and names the same item when imported again beside the same
  store; a store that lacks the named package refuses it. On every other attribute the scheme is an ordinary absolute
  URI, read as any other (reading `absolute-hrefs`). A test that names another package's item is delivered
  (`DeliverableTest`): each member is served from its item's own package, its media and stimuli resolved there. What
  an item ref names, and what a test reads of that item, are stored at the founding of the item ref's package, by
  the publish's second stratum (`insertWrite`, `src/qti/logins.ts`), so no reader derives either again and no fact
  of a test reads another package: `ItemRefTarget (package, path, start) → itemPackage, itemPath` (`src/qti/tests.ts`),
  the item of every item ref that names one, its own package's from its `ItemRefDocument` and another's from its
  `PackageItemRef`; and `ItemRefTrait (package, path, start, trait)`, each trait of that item a delivery reads of a
  member (`ItemTraitKind`: `adaptive`, `templateProcessing`, `upload`, `fileDeclaration`, `unscored`), each an item
  document's fact (`ItemTrait`, `src/qti/overlay-queries/tests.ts`). An own item's traits are read by a query over the
  rows the first stratum wrote; another package's are read by the publish's caller before the write
  (`itemTraitsOf`, `foreignTraitsOf` of `src/import/program.ts`), since a write that founds a package reads no other
  package's rows. Laws hold both sound and complete, each a containment, the ones over a query judged at the COMMIT:
  every `PackageItemRef` an `ItemRefTarget` on all five fields ("Foreign item ref resolved"), every `ItemRefDocument`
  one whose `itemPackage` is its own package and whose `itemPath` is its target ("Own item ref resolved"), every
  `ItemRefTarget` of an item ref with one of the two ("Item ref target named"); every `ItemRefTrait` of an item ref
  that names an item and a trait of that item in its own package ("Trait of its item"), and every trait of the item an
  item ref names stated ("Every trait stated"). The ledger stores the same way, at the item ref's package, each item
  ref whose item holds an application of a recorded class (`RecordedItemRef`, "Recorded at its item", "Every recorded
  item stated"). Every reader of a test's items reads them through `ItemRefTarget` (`TestMember`, the ledger's
  "Placed at its item ref"), and every test-level fact of a member's item through `ItemRefTrait` or
  `RecordedItemRef` (pantry's `AdaptiveRefusal` `scoreUndeclared`, the ledger's `DeliveredTest`), so `DeliveredTest`
  stays a stored relation of the test's sealed package. The identity a reader joins on is `(itemPackage, itemPath)`,
  which is the ledger's item session's `(package, path)` (`@qti-pie/ledger` ItemSession), so a sitting's places,
  snapshots, attempts and grades are each the item's own, and a place's item is a document of its own package
  ("Placed item of its package"). This binds pantry's importer, schema and export, the ledger's publisher, and every
  reader of a test's members. This is not a case of documents in conflict. (Stated 2026-12-08 by lane QTI-PIE-PKGREF,
  for SERVE's cross-package test members; the stored target and traits added 2026-12-09 by lane ADAPTIVE-2.)

## Readings from earlier proposals

These stood as unnumbered proposals between readings `attribute-sets` and `entry-path-backslash`, each ruled by its
decision, and were added under their own slugs on 2026-12-08; the code that cites them cites those slugs.

- [`mathml-hexdouble`] **A MathML `cn` of type `hexdouble` holds exactly 16 hexadecimal digits, in either case, kept
  as written.** The definition of the type is the 64-bit pattern of a double, so 16 digits is what it means; the
  Recommendation's 8-digit example `7F800000` (the single-precision infinity pattern) is an error in an informative
  example, and a shorter or longer string is refused. The definition's "0-9, A-F" names the digit values and does not
  ban a spelling, hex case carries no meaning and the MathML schema puts no pattern on `cn` text, so `a-f` is
  admitted and the source spelling is kept (section 4.2.1.2, Strict uses of `cn`, of MathML 3). This binds pantry and
  plate alike. (The operator's ruling 346e70e2; 2026-11-06.)

- [`mathml-head-qualifiers`] **`degree`, `momentabout` and `logbase` stand only beside an operator whose MathML 3
  syntax table lists them.** `degree`, `momentabout` and `logbase` stand only beside an operator whose §4.4 syntax
  table lists them (`degree` beside `root` and `moment`, and, to refuse none of the Recommendation's own examples,
  `diff` and `partialdiff`; `momentabout` beside `moment`; `logbase` beside `log`); beside any head that is no
  built-in operator (`apply`, `ci`, `csymbol`, `fn`, `semantics`, `lambda`) nothing is judged; `BvarQ` and `DomainQ`
  are the RelaxNG's on every `apply`. This binds pantry and plate alike.

- [`braced-pattern-string`] **A braced `pattern` that names no declared variable is refused, under "Variable
  declared".** The information model says of `StringOrVariableRef` that "if a string attribute appears to be a
  reference to a template or outcome variable but there is no variable with the given name it should be treated
  simply as string value" (section 2.7.2; section 9.3.4 says it again). As a string value, a `pattern` written
  `{name}` is a regular expression of Appendix F, in which a `{` that opens no repetition count is no pattern (reading
  `pattern-mask-braces`), so the text could never be matched and the document would never compile. pantry admits a
  strict subset of what compiles, so it refuses such a document by the law a bare unresolved reference breaks, in an
  item and in a test alike, naming the reference. A name that matches a declared variable of the wrong kind or base
  type, one that is no template or outcome variable of base type string and single cardinality, is refused
  (`reference-type`), as a name that resolves more than one way in a test is. In a test, `{ITEMREF.VAR}` resolves
  where `VAR` is a declared outcome of the member item, as every prefixed reference does. This binds pantry, processing
  and plate alike. (Decision 331, 2026-11-06; restated 2026-12-10 by lane REPIN-5 on the coordinator's ruling.)

- [`pattern-variable-kinds`] **A `qti-pattern-match`'s braced `pattern` reads a variable only where that variable is
  a template or outcome variable of base type string and single cardinality; a braced name of any other variable, a
  response among them, is literal text.** The information model types `pattern` as `StringOrVariableRef` (section
  5.104.1), "the type used for characteristics of string type that may be replaced with the value of a template or
  outcome variable of base type string and single cardinality" (section 9.3.4), and a string that only looks like
  such a reference "should be treated simply as string value". processing resolves a reference by that rule alone
  (`stringOrVariable` of `packages/processing/src/operators/attributes.ts`), a member item's through its item ref in a
  test only where it is an outcome the item declares, so no response's text is ever read as a pattern, and a braced
  name of another variable is a literal its grammar judges, refused as no pattern of Appendix F. pantry refuses the
  same document at import, under `reference-type` or `variable-declared` (reading `braced-pattern-string`). An outcome that response processing sets from a response is legal QTI and is read as
  the spec says; what bounds any pattern, whatever its source, is the matcher's own limit. (Lane REPIN-5,
  2026-12-10.)

- [`template-identifier-type`] **A template element or a choice names a template variable of base type identifier, of
  single or multiple cardinality.** The information model says of the template identifier of a template block
  (section 5.145.1), a template inline (section 5.155.1), their rubric forms (sections 5.122.1 and 5.124.1) and the
  two hotspots (sections 5.67.2 and 5.7.2): "The identifier of a template variable that must have a base-type of
  identifier and be of either single or multiple cardinality"; and of the other seven choices (sections 5.132.3,
  5.131.3, 5.73.3, 5.65.2, 5.55.2, 5.56.2 and 5.58.2) the same rule, written "be either single of multiple
  cardinality". Pantry therefore refuses a template identifier that names a template variable of another base type or
  of record or ordered cardinality, under "Template variable type", beside "Template reference", which refuses a name
  that is no template variable. The type binds whatever `show-hide` says or defaults to. A portable custom
  interaction's `qti-template-variable` (section 7.38.1: "the identifier of a template variable defined in the item
  whose value should be passed to the PCI module on initialization") states no type and may name any template
  variable, and a test's template default (section 5.152.1) is "Template default type"'s. This is stated, and is not
  a case of documents in conflict. This binds pantry and plate alike. (Decision 383, 2026-11-07; the law `Template
     variable type`.)

- [`catalog-sentences`] **The catalog sentences of the information model hold as written.** A catalog holds one card
  per support ("Use only one card for any particular named support in a catalog", section 5.26.1); a card holds at
  most one entry with `default` true ("Only one of the CardEntry instances can have a default designation", section
  5.27.2); and a `data-catalog-idref` names a `qti-catalog` of its own document (section 5.28.1, "The unique
  identifier used to locate the catalog from a data-catalog-idref"; section 5.15.9, "The associated 'catalog' MUST be
  supplied in the same 'assessmentItem' definition"). The XSD states none of them. `support` is compared by its
  value, the form normalized in the class of the union member that holds it (XML Schema Part 2 §4.3.6): an `ext:`
  name's `SupportExtStringDType` (`replace`) admits no whitespace for its class to change, and a listed support is an
  `xs:string` (`preserve`), so the value is the form as written, and a padded support is no support the list names,
  which AL1 refuses alone. `default` designates where its collapsed value is `true` or `1`. This is not a case of
  documents in conflict; it has the same shape as reading `binding-and-count-sentences`.

- [`card-file-references`] **Card files and resource icons are file references.** Reading `file-references`'s census
  reads attributes; section 6.6 (CardSelection: "these files MUST be contained in the corresponding QTI content
  package") and section 5.80.4 (`qti-resource-icon`: "This file MUST be contained within the correponding QTI content
  package") name two element-text references. A `qti-file-href` of a card or card entry, and a `qti-resource-icon`,
  are read as reading `href-resolution` reads an href and join the census. So does the ItemFileInfo `qti-file-href`
  of a calculator or digital material: section 5.80.3 calls it "the URI for the associated content file", typed
  `FileHrefDType`, `<xs:restriction base="xs:anyURI" />` (xsd:24100-24102), and section 5.80 "the container for
  information about an external file". The information model does not require that file to be in the package, so an
  address outside it is stored unresolved, as reading `absolute-hrefs` stores an external href, and never refused. A
  path that resolves in the package names a file the package must hold, as IMS Content Packaging 1.2's
  InterchangePackage (d) holds every reference that resolves there. Leaving it out of the census made pantry's
  package-media install refuse every such file, valid QTI that QTI 3.0 Conformance §3 lets an application "ignore or
  remove" but never refuse. This stands beside reading `file-references`.

- [`catalog-lang-uncounted`] **The law "Document lang" counts the metadata binding's elements, and catalog content is
  not among them.** The binding's section 2.7.1.3 names "the associated assessmentItem, test or object bank and its
  'bodyElements'". A catalog is dormant alternative content outside the body (section 5.28: "A container of content
  or resource references that is outside the content body node"), so the `xml:lang` of a `qti-card`, a
  `qti-card-entry`, a `qti-html-content` and everything they hold is not counted. This is decision 85's reading,
  restated on the new model.

- [`pci-module-naming`] **A PCI names its module by `module`, by `qti-interaction-modules`, or by both.** The
  information model's section 5.106.2 (`module`) says "If this characteristic is provided the qti-interaction-modules
  child attribute is not required, if omitted then the modules child element is mandatory." The XSD makes both
  optional; this follows the information model. Pantry admits all three forms; the delivery serves an item's PCI only
  in the third, its `module` named and listed by `id` with a location the item's media is served from, and admission
  refuses any other (`pci-entry-module`, `#qti/import/admit.ts`; edullm-bd's ruling, 2026-11-25, lane
  MODULE-HELD, moved from the ledger's law "Module held" to admission by design T).

- [`data-ssml-value`] **A `data-ssml` value, on an element that declares the attribute, is one JSON object that
  Data-SSML 1.0's normative JSON Schema admits, judged as written.** QTI's information model types `data-ssml` as a
  String, "the container for the equivalent JSON value that is to be passed to the SSML processor" (section 5.20.10),
  and its implementation guide names the 1EdTech Data-SSML document as the definition of that JSON. That document's
  JSON Schema (section 3.4) is normative, and validation is required (section 3.1's MUST over section 1.3's SHOULD).
  So the value is one JSON text (RFC 8259) holding one object (the schema's root, over the prose's "one or more JSON
  objects") whose members are among `break`, `phoneme`, `prosody`, `say-as` and `sub`, each an object holding only
  the properties the schema lists for it (`strength` and `time`; `ph`, `alphabet` and `type`; `rate`; `interpret-as`;
  `alias`), each property a string, with `ph`, `interpret-as` and `alias` present, and `strength`, `alphabet`, `type`
  and `interpret-as` one of the schema's values. `time` and `rate` are any normalized string (OAS3, Appendix C and
  the information model's `RateUnion`, over OAS2 and the prose's percentage), so no tab, line feed or carriage return
  in their decoded value. Names and values are compared after JSON's escapes are decoded, so `"break"` is `break`. A
  name written twice in one object is accepted, since RFC 8259 section 4 says only that names "SHOULD be unique", and
  each of its values is judged. On an element that does not declare `data-ssml`, it is a custom `data-*` attribute
  (readings `data-attribute-name` and `extension-attribute-lists`). The value is judged as written. Where it is
  judged is reading `data-ssml-judgement`'s. This binds pantry and plate alike as to what is valid. (Decision 351;
  2026-11-06.)

## CAT 1.0

How this repository reads 1EdTech Computer Adaptive Testing (CAT) 1.0 where it is silent, ambiguous, or split between
its Information Model (IM), its Implementation Guide (IG) and QTI 3.0.1. [cat/README.md](cat/README.md) is the
specification these readings decide: its scope, its sources, the documents' normativity and how they are cited
("IM §7.1.5.2" is a section of the IM, "IG §4.3.1" one of the IG); [cat/readings.md](cat/readings.md) indexes the
readings by topic. Each headline is the rule and its body the sources and why. The readings were stated by lane CAT-SPEC
on 2026-12-08, under the operator's ruling that only CAT's semantics and its IM matter, and joined the register as code
landed (lane CAT-CODE, 2026-12-08; [cat/open-questions.md](cat/open-questions.md), "When the CAT readings join the
register"); readings `cat-not-idempotent`, `cat-status`, `cat-unknownobject` and `cat-engine-failure` are restated for
the owner's ruling of 2026-12-08 that an engine call is one write. They bind pantry, the registry, the ledger and every
delivery over them.

"Invalid" in these readings means an engine answer that breaks CAT: the call's outcome is an incident of kind `invalid`
([cat/engine-seam.md](cat/engine-seam.md)), nothing of the answer is kept, and the engine failure policy follows
(reading `cat-engine-failure`). "Not delivered" means pantry's `AdaptiveRefusal` or the delivery level's `DeliveredTest`
holds the test back: pantry still stores it as written ([cat/resources.md](cat/resources.md)).

- [`cat-documents`] **The IM's classes and multiplicities are the data; the IG's rules are the semantics of that
  data; the documents' status is no question.** The IM (Candidate Final, dated 2021-02-01) and the IG (Candidate
  Final Public, November 2020) are followed as they stand. The IG names the IM and the binding its normative
  documents (IG §1.6.1) and says "Everything else in this specification is normative" except what is marked
  non-normative, examples and notes (IG §1.6.3), so the IG's App. A and App. B (both "non-normative") bind nothing.
  Where the two conflict, the IM decides what a value is (its class, attributes, multiplicities, vocabularies), and
  the IG decides what a platform does with it; every conflict found is decided by a reading of its own, never by this
  rule alone. The IM forbids "should" in a document that defines an information model (IM §1.2) and still uses it
  (IM §5.2.3, §7.1.1.3, §7.1.12.4): qti-pie does what each such "should" says, so the conflict decides nothing.

- [`cat-binding-out-of-scope`] **The REST/JSON binding is reference only, and the IG's binding words are read as the
  IM concepts they stand for.** The operator's ruling (2026-12-08): only the semantics and the IM matter. The IG
  speaks in the binding's terms throughout: endpoints (`POST {prefix}/sections`), HTTP statuses ("400 Bad Request",
  "404 Not Found"), JSON types ("Array of String", "null"), OAuth flows and scopes (IG §5). qti-pie reads an endpoint
  as its IM operation, an HTTP status as the `imsx_StatusInfo` the IM pairs with it (IM §7.3.9: `invaliddata` with
  400, `unknownobject` with 404, `server_busy` with 429, `unauthorisedrequest` with 401, `forbidden` with 403,
  `internal_server_error` with 500), a JSON array as a multiplicity, and "omitted, null or empty" as an absent value.
  Authentication and the wire are an adapter's ([cat/engine-seam.md](cat/engine-seam.md));
  [cat/README.md](cat/README.md)'s scope note is the whole of what qti-pie says about them. The IG's listing of an
  assessment result's JSON fields (IG §4.3.3) is the binding's too, and where it differs from the IM's classes the
  classes govern: `contextVariables` is no attribute (reading `cat-context-variables`); `candidateResponse`,
  "Conditionally required" there, is [1] (IM §7.1.12.6), a NULL response being one with no value (IM §7.1.2.1); a
  "Conditionally required" `baseType` is present exactly when the cardinality is not `record` (reading
  `cat-value-forms`); `choiceSequence`, "Array of String", is one sequence of identifiers (reading
  `cat-maximal-report`); the numeric bounds, "Float" there, are `Double` (IM §7.1.9.7–9); `view`, "String", is any
  number of `ViewEnum` terms (IM §7.1.9.4).

- [`cat-roles`] **qti-pie is the consumer; the engine is the provider; the engine's internals are metis's.** The IM's
  service has a consumer, the Test Delivery System, and a provider, the CAT engine, treated as "a 'black box'"
  (IM §3, §4.2). qti-pie implements the consumer side of all six operations exactly. The provider is reached through
  the seam: metis's policy in process first, an adapter to a remote engine later. Selection, stopping, scoring, the
  section configuration's format, outcome naming, and whether the engine keeps state are the provider's (IG App. A.2,
  non-normative, describes both stateful and stateless engines; qti-pie serves either). `docs/cat` specifies the
  seam's contract and never the engine.

- [`cat-adaptive-section`] **An adaptive section is a section holding `qti-adaptive-selection`; its pool is its own
  item refs; it is delivered only at the top of its part, with no section, section ref or include inside it.**
  QTI 3.0.1 adds `qti-adaptive-selection` to a section (§4.2.13, §5.3), its XSD as the alternative to `qti-selection`
  and `qti-ordering` (`AssessmentSectionDType`: a choice of the one or the sequence of the two), which the IG
  restates (IG §2.1: "EITHER ... OR ..., but not both"). The section's item refs "are the items in the 'item pool'"
  (IG §2.1). QTI 3.0.1 §5.3 leaves "implementation issues that MUST be addressed to ensure consistent behavior with
  other QTI features such as Selection, Ordering, Branching" to CAT, and the IG addresses them: "An adaptive section
  must not have nested subsections and cannot be nested in another QTI assessment section ... must be one of the
  top-level sections in the QTI test part containing it, and must specify all the items in the item pool directly"
  (IG §2.3). The XSD admits both nestings, so a test that breaks the rule is valid QTI that CAT forbids: pantry
  stores it and does not deliver it (`AdaptiveRefusal` causes `nestedSection`, `notTopLevel`). A section ref or an
  include inside an adaptive section is a nested section by another route and is refused the same way. A pool of no
  item refs (the XSD admits it) can never stage the one item a session needs (IG §4.2, "At least one item stage,
  consisting of at least one item"), so it is refused too (`emptyPool`). Each pool item is a member of the test as
  any item ref is (pantry's `TestMember`) and meets every clause the delivery level holds an item to, so "the item
  references in the QTI XML are resolvable to deliverable assessment items" (IG §2.2) holds by the existing clauses.
  The QTI 2.x syntax (`adaptiveItemSelection` inside `selection`, IG §2.1) is out of scope: qti-pie holds QTI 3.0.1
  only.

- [`cat-engine-ref`] **The engine ref's href, as written, names the engine; qti-pie never reads, fetches or resolves
  what it points at.** QTI 3.0.1 says the href is "URI for the file that contains the data about the target adaptive
  engine" whose content "is proprietary" (§5.3.1); the IG says it is "Required. The URL prefix of the CAT engine
  service endpoints" (IG §2.2). Both make the href the engine's identity, and neither gives qti-pie anything to do
  with what it addresses: a file of proprietary data is the engine's, and an endpoint prefix is the binding's. So the
  deployment's roster states which hrefs name which engine (registry `CatEngineRef`), by the href's text exactly as
  written, and a section whose href no roster entry names is not registered (`UnrosteredEngine`). pantry still
  resolves the href as the file reference it reads every href as (reading `file-references`); the resolution plays no
  part here. The `identifier` attributes of the four ref elements carry no CAT meaning: nothing in CAT reads them.

- [`cat-config-files`] **The settings file is required, in the package, and handed to the engine as Base64 of its
  content; an external configuration file is not fetched, and its section is not delivered.** QTI 3.0.1 gives
  `qti-adaptive-settings-ref` the multiplicity [0..1] (§5.3.2); the IG says "Required" (IG §2.2, §4.1) and the IM
  gives `sectionConfiguration` the multiplicity [1] (IM §7.1.14.3). The IG and IM govern CAT's semantics, so a
  section with no settings ref is valid QTI that is not delivered (`noSettings`). "The content of the file ...
  base64-encoded" (IG §4.1) is, for a file pantry stores as media, its bytes; for a file pantry stores as a document
  (an XML file of a known kind), the document's canonical XML, the only text of it pantry keeps and the same infoset
  as the file. Base64 is "the Base64 variant specified by RFC 4648" (IG §1.5): its base64 alphabet with padding
  (RFC 4648 §4), written with no line breaks, which RFC 4648 adds only where a referring specification asks, since a
  `NormalizedString` holds none and one encoding serves every Base64 field. An href that resolves outside the package
  (reading `absolute-hrefs`) names a file qti-pie does not fetch: the IG allows it ("a configuration file URL which
  resolved to an external location", IG §2.6) but fetching at registration makes a section's configuration depend on
  a remote file's state at that moment, so such a section is not delivered (`configOutside`), a limit
  [cat/open-questions.md](cat/open-questions.md) offers to lift. A ref naming no entry of the package is refused as
  pantry refuses any dangling reference.

- [`cat-usagedata`] **The usage data file must be a QTI Usage Data document.** QTI 3.0.1 says the referenced file
  "conforms to the QTI Usage Data" (§5.3.3); the IG, "an XML file conforming to the 1EdTech QTI Usage Data model ...
  the file must conform to the Usage Data model" (IG §2.2); the IM, "Base64 encoded XML conforming to IMS QTI 3.0
  Usage Date data model [QTI, 20c]" (IM §7.1.14.2). So an entry that is not a pantry document whose root is
  `ud:usageData` is refused (`usagedataNotUsageData`), and one that is is handed over as Base64 of its canonical XML.
  The vocabulary inside is the engine's (IG §2.2: "the glossary or vocabulary used for the Usage Data is not
  constrained").

- [`cat-metadata-file`] **The metadata file must be one QTI Metadata record: a `qtiMetadata` XML document or a JSON
  object with the IM's attribute names; the IG's non-normative JSON shape is not one.** The IM types
  `Section.qtiMetadata` as the structured class `QTIMetadata` [0..1] (IM §6.6.1, §7.1.14.1), whose eleven attributes
  (§7.1.11) are exactly QTI 3.0 Metadata's `QTIMetadataDType` (root `qtiMetadata`, namespace
  `http://www.imsglobal.org/xsd/imsqti_metadata_v3p0`, the same names and vocabularies, `externalmachine` in lower
  case). QTI 3.0.1 says the file "conforms to the QTI Metadata [QTI-MD-BIND-30]" (§5.3.4), the XML binding, and the
  IG's own glossary agrees ("A file containing item metadata using this qtiMetadata XML syntax can optionally be sent
  to the CAT engine in the Create Section request", IG §1.5); its §2.2 says "a JSON file ... Refer to Appendix C"
  (the IG's App. C is its revision history, and its App. B, "QTI Metadata JSON Binding", is "non-normative") and
  describes an object of `externalMetadata` and per-item `itemMetadata` arrays, which is not a `QTIMetadata`. qti-pie
  hands the engine the IM's class, so it accepts the file in either form that is one: an XML document valid against
  `QTIMetadataDType`, or a JSON object whose members are the IM's attribute names with the IM's value spaces
  (`toolName`, `toolVersion`, `toolVendor` at most 256 characters, IM §7.2.4). Any other file is refused
  (`metadataNotQtiMetadata`); accepting the IG's App. B shape is an open question.

- [`cat-score-declared`] **Every pool item declares `SCORE`, single and float, or its test is not delivered.** "The
  SCORE outcome variable must be declared in the item, with its value provided via a defaultValue/default-value
  element and/or computed by response processing" (IG §4.3.1), and every report must carry it for each item
  attempted. Any pool item may be staged and attempted, so a pool holding an item without the declaration cannot meet
  the minimal report: `scoreUndeclared`.

- [`cat-required-fixed`] **`required` and `fixed` mean nothing in an adaptive section.** Both govern a parent's
  selection and ordering (QTI 3.0.1 §5.6.2, §5.6.3 on an item ref, §4.2.2, §4.2.3 on a section; selection §5.129,
  ordering §5.98), which an adaptive section cannot hold (the XSD's choice), and the engine is "delegate[d] item
  selection and item ordering in that section" (IG §2). So `required` or `fixed` on a pool item ref constrains
  nothing and is not refused, and the delivery level's clause that no shuffled section's ref is fixed does not reach
  an adaptive section. On the adaptive section itself they are equally inert: its parent is a test part, which
  neither selects nor orders.

- [`cat-branch-precondition`] **Branch rules and preconditions on pool item refs, and branch rules targeting them,
  are ignored, never refused.** "Though branch rules and preconditions are normally allowed in linear test parts,
  they are not allowed on items in adaptive sections. A delivery engine should ignore any branch rules and
  preconditions on items in adaptive sections. Branch rules which target items in an adaptive section are also not
  permitted, and such branch rules should also be ignored. Branch rules and preconditions are still allowed on the
  adaptive sections themselves" (IG §2.3). So they do not count toward the delivery level's "neither branches nor
  conditions" limit, and when branching is delivered, a rule targeting a pool item is skipped as if absent. Rules on
  the adaptive section itself and rules elsewhere remain under the delivery level's existing limits (readings
  `test-pre-conditions` and `branch-rule-targets` govern them when delivered).

- [`cat-linear-individual`] **An adaptive section is delivered only in a linear part of individual submission.** The
  IG allows nonlinear parts ("feasible, and is allowed") and simultaneous submission (with its own altered flow) but
  recommends linear ("it is recommended that test parts containing adaptive sections be linear test parts"), and says
  nonlinear CAT "is not generally supported by CAT engines" (IG §2.3, §2.4). qti-pie delivers the recommended form: a
  test holding an adaptive section in a nonlinear or simultaneous part is valid content the delivery level does not
  deliver (`DeliveredTest`), a stated limit lifted by the runtime that delivers it
  ([cat/open-questions.md](cat/open-questions.md)).

- [`cat-registration`] **Registering a test's adaptive sections is an application's act on a published test: one
  registration per adaptive section, which every sitting of the test uses.** "When a QTI assessment test containing
  adaptive sections is registered on a ... platform, the platform should use the Create Section endpoint" (IG §2.2),
  "typically ... when the assessment test is first deployed ... or first scheduled for delivery" (IG §2). Publication
  is sealed and calls nothing, so registration is a later act of its own: the application asks qti-pie to register a
  delivered test's adaptive sections, and each gets a `createSection` and a `getSection`. The IM's use case triggers
  initialization when the test driver "encounters 'adaptive callout' within content package" (IM §2.1): that names
  what prompts it, the adaptive section, and the IG's "typically" names no single moment, so the application's act
  meets both. An adaptive section is named by its package, its test's path and its identifier (identifiers are unique
  within a test, QTI 3.0.1 §4.2.1), so a section file two tests reference is registered once for each test. A
  registration lives until it ends (a later `endSection` by the application, or a failure); a new one may follow it.

- [`cat-pool-agreement`] **No candidate session opens on a registration until a `getSection` has returned exactly the
  pool's item identifiers, as a set.** "The list of items contained in the Item Pool must be determined and the CAT
  engine's version of the Item Pool and the list of assessment item references in the QTI XML for the adaptive
  section must be in agreement" (IG §2.2); `getSection` is "recommended ... to verify that the item pool, as
  configured by the CAT engine, corresponds exactly to the list of items in the QTI XML source" (IM §5.2.2, IG §3.2).
  The "must" binds the platform, and verifying is the only way a platform can know it holds, so qti-pie verifies
  before any session. "Exactly" is set equality: a pool has no order (the engine stages in its own), and an
  identifier listed twice in a pool is no pool, so an `ItemSet` with a repeated identifier is invalid. A read that
  disagrees is recorded and leaves the registration unusable for sessions until a later read agrees.

- [`cat-item-identifiers`] **An item's LUID is its item ref's identifier, which is its item's identifier.** The IM:
  an `ItemResult`'s identifier "is the identifier used to refer to the item in the test (see assessmentItemRef)"
  (IM §7.1.5.1); stage identifiers "should be the GUIDs that have been assigned to AssessmentItems" (IM §7.1.6.1,
  §7.1.8.1). pantry's law "Item ref identifier" makes a ref's identifier its item's, so both readings name the same
  string. The instanced forms `identifier.1`, `identifier.2` (IG §4.3.1) never arise: qti-pie instances nothing
  (reading `cat-repeats`).

- [`cat-luid`] **An engine's own LUIDs are opaque strings compared exactly, unique per engine across its sections and
  sessions; a LUID naming a QTI object is a QTI identifier.** The IM derives `LUID` from `NCName` yet says "The form
  of the LUID is unrestricted" and that it "must be unique for the set of Section and Session interactions between
  the consumer and the CAT Engine" (IM §7.2.2). The explicit sentence governs the identifiers an engine mints
  (`sectionIdentifier`, `sessionIdentifier`): any non-empty string, never parsed, compared by code points, at most
  503 UTF-8 bytes (the QTI identifier's key bound, reading `key-text-length`; a longer one is invalid, a limit lifted
  by keying on a digest). A LUID that names a QTI object (an item, a variable, a record field, the test) is that
  object's QTI identifier, the derivation from `NCName` holding where QTI already holds it. Uniqueness is the
  engine's obligation and qti-pie's check: one engine (as the roster names it) never hands out the same identifier
  twice, for a section or a session, and an answer that would is invalid.

- [`cat-get-section-section`] **The section `getSection` returns is checked for its shape and recorded by digest,
  never compared with what was sent.** "A CAT engine is not required to retain the exact parameters from the original
  Create Section request ... in effect, Get Section returns a description of the section as actually deployed"
  (IG §3.2). Only the pool must agree (reading `cat-pool-agreement`).

- [`cat-all-parameters`] **Out parameters are present on success except where CAT makes them optional, and an absent
  `nextItems` is the session's end.** The IM says "All parameters are mandatory" (IM §6), yet the IG makes
  `sessionState` and the returned `assessmentResult` optional and reads an omitted `nextItems` as session end
  (IG §3.3, §3.4, §4.2), and `NextItemSet.itemIdentifiers` is [1..unbounded] (IM §7.1.8.1), so an empty stage is no
  stage. qti-pie reads: on success, `createSection` returns `sectionIdentifier`; `getSection` returns `items` and
  `section`; `createSession` returns `sessionIdentifier` and a `nextItems` of at least one item, and may return
  `sessionState`; `submitResults` may return `nextItems`, `assessmentResult` and `sessionState`, an absent
  `nextItems` (or one the IG's end forms spell, reading `cat-session-end`) ending the session. An answer whose status
  is not success carries no out parameter qti-pie reads.

- [`cat-one-outstanding`] **One outstanding request per candidate session, and per registration.** "The CAT Service
  consists of a set of synchronous message exchanges ... a consumer can only have one outstanding request with a CAT
  Engine", while "a CAT Engine will be expected to support concurrent requests (perhaps hundreds to thousands) from
  many consumers" (IM §4.4). Read as one outstanding request per whole platform, the first sentence would serialize
  every candidate; the second shows a consumer is the party of one exchange sequence. So qti-pie never sends a
  candidate session's request while another of that session awaits its answer, nor a registration's while another of
  that registration does; sessions and registrations proceed concurrently.

- [`cat-not-idempotent`] **No request is sent twice: each is made once, inside the write that records its answer.**
  `createSection` "is NOT idempotent" (IM §5.2.1) "and should not be repeated, once it has succeeded" (IG §3.1);
  `createSession` creates a session and `submitResults` advances one (its state may count a stage once); `endSection`
  and `endSession` "should not be repeated once [they have] succeeded" (IG §3.6). qti-pie's engine is a pure,
  synchronous function called in process (owner ruling, 2026-12-08: one write;
  [cat/engine-seam.md](cat/engine-seam.md)), so a request is made inside the write that records it with its answer,
  and the write commits both or neither: no request is ever found without its answer, and a write lost to a crash
  leaves nothing of the call, as an engine that keeps nothing of its own keeps nothing of it either. Nor is a request
  repeated after a failure: `server_busy` ("Retry at a later time", IM §7.3.9) and `unauthorisedrequest` are an
  engine's answers like any other failure, and final (reading `cat-engine-failure`); an engine in process is neither
  busy nor unauthenticated. `getSection` is a read, made again whenever the application asks to verify a
  registration. A remote engine's adapter, whose request may act and then lose its answer, is out of scope
  ([cat/README.md](cat/README.md), "Scope").

- [`cat-session-scope`] **A candidate session is one candidate's passage through one adaptive section in one
  sitting.** The IM's glossary calls a session "The period in which the candidate is taking the test", but its
  operations create a session in a section (IM §5.3.1: "the Section ... to which this new Session is to be
  assigned"), and the IG creates it "when each candidate enters the adaptive section" (IG §3.3), "once per candidate"
  (IM §5.3). So a sitting opens at most one session per adaptive section of its test, keyed by the sitting and the
  section. A learner who sits the test again opens a new session in the new sitting: "once per candidate" forbids a
  second session in one passage, not a second passage, as the IG's own glossary says ("a candidate may have multiple
  sessions with the test or section, as when a candidate 'retakes' a test", IG §1.5), and an engine knows a candidate
  only through what a session carries (reading `cat-pnp-demographics-prior`).

- [`cat-end-operations`] **`endSession` only aborts a session the engine has not ended; `endSection` only retires a
  registration the application retires; neither is called in the normal course.** The IM's typical sequence ends
  every session and section (IM §4.4: "Once there ae no more Items to be presented the Test Delivery System deletes
  the Session ... Once all of the exminees have completed the adaptive Section, the Test Delivery System deletes the
  Section"), and its use case of termination is triggered when "No more items are available to present" (IM §2.4),
  but the sequence is "typical" and the use case says when termination may happen, not that it must; the IG states
  the rule: "Generally, it is not necessary for a delivery engine to make this request and under normal circumstances
  it should not be used ... provided ... so that an assessment platform or delivery engine can indicate to the CAT
  engine that a candidate session should be aborted, exceptionally" (IG §3.5), and the same of `endSection`
  (IG §3.6). After the engine ends a session, "the sessionIdentifier becomes invalid and no further requests should
  be made" (IG §4.2), so an engine-ended session is never sent `endSession`. qti-pie sends `endSession` when a part
  ends with the session open (reading `cat-part-end`) and under the failure policy, and `endSection` when the
  application retires a registration.

- [`cat-stage-order`] **A stage's items are presented in its order, from its first.** "The items listed for the stage
  must be presented to the candidate in order ... If N items from the list are presented to the candidate, they must
  be the first N items" (IG §4.2), read over the effective stage (reading `cat-repeats`).

- [`cat-stage-length`] **qti-pie presents N items of a stage, N being `stageLength` where it is at least 1 (but no
  more than the effective stage holds) and the whole effective stage otherwise, then submits.** The IM calls
  `stageLength` "The (minimum) number of items the CAT Engine can present before requesting next items"
  (IM §7.1.8.2); the IG, "A hint ... Delivery engines are not required to use this hint, and may submit results for
  more or less items ... It must be less than or equal to the itemIdentifiers list length" (IG §4.2). Presenting
  exactly `stageLength` items meets both: it is the hint, and it is the minimum. With no `stageLength`, or 0 in a
  stage that is not an end ("May be omitted, null, or zero in a session-end indication"), nothing bounds the stage
  below its length, and qti-pie presents it whole. A `stageLength` greater than the list's length is invalid.

- [`cat-repeats`] **No item is instanced or presented twice; a stage's effective items are its items not yet
  presented, each at its first listing; a stage with no effective item is invalid.** The IG lets an engine stage an
  item more than once and asks a delivery engine to instance it, but "support of multiple selection of items and
  instancing in adaptive sections is not required for conformance" (IG §4.2); pantry's tests name an item document
  once, and qti-pie instances nothing. So the effective stage is the list with every item already presented in the
  session, and every later listing of an item listed earlier in the same stage, removed; an item staged before but
  never presented is effective again. "It is an error for a CAT engine to return a stage which contains only items
  which the candidate has previously skipped or to which the candidate has previously responded ... such items may be
  included ... provided they are accompanied by at least one new item. How a delivery engine should present such
  items is beyond the scope of this specification" (IG §4.2). In a linear individual part every presented item was
  responded to or skipped by the time a stage arrives, so an empty effective stage is exactly the IG's error, and
  qti-pie's way to present a repeated item is not to. The IG's exception, "unless the item or items in question are
  template items and may be instanced", never arises: a pool item has no template processing (the delivery level's
  clause, "Pool item a member"), and qti-pie instances nothing.

- [`cat-session-end`] **A session ends when `submitResults` returns no stage: `nextItems` absent, empty, or with no
  item identifiers and a `stageLength` absent or 0; no `sessionState` may come with it; `createSession` cannot end
  one.** "The CAT engine indicates that the candidate session has ended by omitting the nextItems property ... or by
  giving it a null or empty value. A CAT engine may also indicate session-end by making itemIdentifiers null or
  empty, and setting stageLength to null or zero. At session-end, sessionState must also be null, empty, or omitted"
  (IG §4.2). A non-empty `sessionState` at the end, or an empty item list with a positive `stageLength`, is invalid.
  `createSession`'s `nextItems` is "Required" (IG §3.3) and a session "must consist, minimally, of ... one Create
  Session request returning at minimum a one-item stage" (IG §4.2), so a `createSession` answer with no item is
  invalid. "Zero items indicates implicit end of sectiontest" (IM §2.3) is the same end.

- [`cat-session-state`] **`sessionState` is opaque: kept verbatim, returned in the next `submitResults` exactly, and
  never decoded.** "If present, the value must be sent back to the CAT engine by the assessment platform in the
  request body of the next Submit Results request" (IG §3.3, §3.4); "the responsibility of ensuring that requests
  with sessionStates are sent in the correct sequence falls on assessment platforms" (IG §3.4). It is a
  `NormalizedString` holding Base64 "in general ... a proprietary format" (IM §7.2.3): one holding a carriage return,
  line feed or tab is invalid; its Base64 is never checked, since qti-pie never decodes it. The state sent with
  submission s is the one the answer to the request before it returned, or none if that answer carried none.

- [`cat-flow`] **A session opens when its candidate reaches the section, and a submission follows the close of the
  stage's Nth item.** `createSession` is made "when each candidate enters the adaptive section" (IG §3.3): when the
  candidate moves on from the last member before the section, or enters a part whose first section it is. The IG's
  individual flow (IG §2.4): the attempt ends, response and outcome processing run, then "Possibly, the delivery
  engine invokes the Submit Results endpoint ... If there remain unpresented items in the stage, this step may be
  deferred until there are no more unpresented items, or the delivery engine opts to proceed to the next stage"; then
  the item is submitted, "The delivery engine adds the new items ... to the end of the section", and presents the
  next. qti-pie submits when the candidate moves on from the stage's Nth presented item (reading `cat-stage-length`),
  once every item it reports is processed (reading `cat-processed-before-submit`): the item is closed by the move
  (reading `linear-individual-move-on-closes`), so its last attempt is final, and an item allowing several attempts
  is reported once, closed. Resuming a suspended sitting calls no engine: the ledger holds the current stage and what
  is presented.

- [`cat-processed-before-submit`] **A submission is claimed only once every item it reports has its closing attempt
  processed; no pool item whose processing can await an evaluation is delivered.** "The delivery engine runs Response and Outcome
  processing ... The results sent to the CAT engine include the values set in the Step 2 processing" (IG §2.4), and
  the minimal report's `SCORE` is the value "computed by response processing" (IG §4.3.1). An item's response
  processing may wait for the value of a recorded custom operator (the ledger's `ApplicationDemand`, answered by an
  `OperatorEvaluation`, asked again after a decline): its closing attempt stays `pendingResponseProcessing` (QTI
  Results Reporting, Table 2.7.7) until the write that processes it records a `ProcessedAttempt`. The IM's
  `SessionStatus` admits `pendingResponseProcessing` (IM §7.3.6), but sending it would hand the engine an item before
  the processing the IG's flow puts first, and the engine would choose a stage from a `SCORE` not yet computed. So a
  submission is claimed in the first write at which its stage's Nth item has closed and every closing attempt it
  reports is a `ProcessedAttempt` (a skip's default submission is processed as any attempt). So no report qti-pie
  sends holds an item whose status is not `final`. A pool item whose processing can await an evaluation (one holding
  an application of a recorded class, `RecordedApplication`) is not delivered ("Delivered shape"): the write that
  records an evaluation calls no engine, so nothing would claim the submission the item holds back, and the
  candidate would wait at the section for good. Every delivered pool item's closing attempt is processed in the
  write that closes it, so the move on itself claims the submission, and a closing submission at a part's end is
  the end's (reading `cat-part-end`). The lift is the evaluation's write taking the engine's step: the claim made by
  the write that processes the last such attempt, the candidate waiting at the section until then as for an
  engine's answer, nothing of it presented and the part's clock running (reading `cat-engine-time`). A static
  member's evaluation is no bar: it holds no submission. (Amended 2026-12-09, lane ADAPTIVE's commit 3, by the
  coordinator's ruling, metis confirming that no metis CAT pool can hold such an item: the candidate waited at the
  section, which no write could end; the refusal is [cat/open-questions.md](cat/open-questions.md)'s option (b),
  "Pool items whose processing may await an evaluation", held at delivery rather than as an `AdaptiveRefusalCause`.)

- [`cat-processing-order`] **Response and outcome processing run before `submitResults`, and outcome processing runs
  once more after the engine's outcomes are merged.** "The delivery engine runs Response and Outcome processing ...
  The results sent to the CAT engine include the values set in the Step 2 processing" (IG §2.4), so the run after the
  closing attempt is the one reading `test-delivery` already makes. Then "Subsequent processing in the delivery
  engine, such as ... outcome processing ... may refer to the outcome variables reported by the CAT engine"
  (IG §4.3.2): qti-pie runs the test's outcome processing again in the write that records the engine's answer, so
  test outcomes that read engine-fed variables hold the engine's latest values, including after the session's last
  answer, which no further item close would follow. This amends reading `test-delivery` (outcome processing once
  after each submission): an engine's answer is a submission's second event. The ledger stores a run only once its
  sitting has ended (reading `outcome-once-at-sitting-end`), exact while no reader sees a test outcome mid-test; a
  report is now such a reader, and it carries the test's outcomes as one run at its claim gives them, which is what
  the runs after each submission and each answer leave, every run being a function of the item sessions and the
  engine's latest values (reading `cat-engine-value-in-force`). Not running it leaves a test's final outcomes one
  answer behind; that alternative is in [cat/open-questions.md](cat/open-questions.md).

- [`cat-part-end`] **When a part ends with a session open, no stage is taken after the end and the session is
  aborted unless the engine ended it; every closed item not yet reported is reported in a closing submission, unless
  an administration ended the part, when nothing more is reported.** The part's end closes its presented items
  (reading `part-end-closes`), and the IG's minimal session ends with a submission whose answer is the end
  (IG §4.2). At an end by the candidate or by time (the ledger's `PartEndedBy` `candidate` or `time`), qti-pie makes
  a closing `submitResults` when any presented item's closing attempt is unreported, once every such attempt is
  processed (reading `cat-processed-before-submit`), merges its outcomes, records no stage from its answer (the part
  admits no presentation), and sends `endSession` unless that answer was the end: the session ends `engine` or
  `platform`. A part that ends while a submission awaits its answer is the same: the answer's outcomes are kept, its
  stage is not, and the session is aborted. At an administration's end (`PartEndedBy` `event`: an end of a sitting
  nobody finished, written before its part's time ran out), qti-pie claims no submission, then or once an item's
  processing completes: the end's write ends the session `withdrawn` after the submissions already made (where a
  submission awaits its answer, the answer write does, keeping the answer's outcomes and none of its stage), and
  `endSession` is sent once, in the write that records its answer (reading `cat-not-idempotent`). CAT provides the
  request for this, "so that an assessment platform or delivery engine can indicate to the CAT engine that a
  candidate session should be aborted, exceptionally" (IG §3.5); it takes the session's identifiers and returns
  nothing (IM §5.3.2), and terminating a session asks only that one be established (IM §2.4, CAT-04). The IG's
  minimal session binds the engine to administer a stage (reading `cat-session-end`), not a platform to submit
  before it aborts, and "all items selected for presentation should be reported" binds a report that is given
  ("When a test result is given", IM §7.1.1.3). A submission could not leave out an item the end closed, since it
  was presented (IG §4.3.1), and would send it as a skip, with no response variable and no `SCORE` (reading
  `cat-skipped-item`), which "A common approach for CAT engines ... is to treat such items the same as items which
  were incorrectly answered" (IG §4.3.1), nothing telling the engine that the end closed it, not the candidate; not
  submitting is the only way the engine never scores it. QTI's side is unchanged: the end closes the item on screen
  and its response processing scores it (reading `part-end-closes`), and it and every earlier closed item the
  session had not reported keep their sessions and their results; only the engine never sees them. The abort brings
  no outcome, and an engine's values already reported stay in force (reading `cat-engine-value-in-force`): a
  withdrawn session leaves no engine verdict ("No result") only where the engine's policy reports its verdict at a
  session's end alone (IM §5.3.3: the returned `assessmentResult` is "usually only at the end of the session"); a
  verdict reported in an earlier answer stays. (Amended 2026-12-09 by the lead's ruling, for metis SERVE row 1b: an
  administration's end claims no closing submission and ends the session `withdrawn`; the closing submission lane
  CAT-CODE had stated as its default stands for ends by the candidate and by time.)

- [`cat-engine-time`] **Time spent waiting for the engine is the candidate's time in the part.** CAT is silent on
  time. The candidate is in the part while the engine answers, and QTI's time limits are of the candidate's time in a
  scope (QTI 3.0.1 §7.40, TimeLimits): qti-pie's part clock runs on, as it does while a page loads.

- [`cat-selected-presented`] **An adaptive section's selected items are the items it presents; an item staged and
  never presented is not selected.** The IM: "When a test result is given the following item results must relate only
  to items that were selected for presentation ... all items selected for presentation should be reported"
  (IM §7.1.1.3). The IG lets a platform leave unpresented stage items out: they "should either not be included in the
  Assessment Result, or (if included) should have a sequenceIndex of 0" (IG §4.3.1). The engine proposes a stage and
  the platform decides how much of it to present (reading `cat-stage-length`), so selection completes at
  presentation: an item becomes a member of the sitting, with an item session and a place, when it is presented. An
  item staged and not presented has no session, counts in no QTI selection expression (`qti-number-selected` and the
  like), and is in no report; it may still be presented from a later stage. This keeps a linear part's laws whole
  (every member before a presented one was presented), and qti-pie never sends a `sequenceIndex` of 0: the maximal
  report's "items not presented to the candidate should have a sequenceIndex of 0" (IG §4.3.1) is the IG's second
  arm, which qti-pie does not take.

- [`cat-sequence-index`] **`sequenceIndex` is the item's position in the candidate's instance of the test, counting
  selected items in the sitting's order from 1, an adaptive section's items in the order presented.** "For item
  results that are reported as part of a test, this attribute must be used to indicate the position of the item
  within the specific instance of the test. The first item of the first part of the test is defined to have sequence
  index 1" (IM §7.1.5.2). The IG's "position of the item in the presentation sequence" (IG §4.3.1) agrees in a linear
  part, where presentation follows order. An adaptive section occupies its place in the test's order, its selected
  items in presentation order within it, so an item's position is fixed once it is presented and never changes.

- [`cat-maximal-report`] **qti-pie always sends a maximal report: every selected item of the section with the current
  values of its declared and built-in response, template and outcome variables, and a test result with the test's
  declared outcomes and the outcomes this engine set; nothing another engine set; no context.** "An assessment
  platform should make maximal results reports unless it recognizes the particular CAT engine" (IG §4.3.1); qti-pie
  recognizes none, so every report is maximal, and "A platform must not include variables beyond those included in a
  maximal results report in any results report". The maximal report's parts (IG §4.3.1), as qti-pie reads them:
  - "all items in the adaptive section, including items not in the current stage" are its selected items (reading
    `cat-selected-presented`), each an `ItemResult`;
  - "item-level context, template, response, and outcome variables": the IM's `ItemResult` holds response, template
    and outcome variables only, so context variables are not sent (reading `cat-context-variables`); response
    variables carry `choiceSequence` where the bound interaction has `shuffle="true"` (IM §7.1.12.4, "should be
    reported"): one sequence of identifiers, sent as one `IdentifierList` (the attribute is [0..*], IM §7.1.12.4, and
    one list holds the sequence), every choice of the interaction in the order the candidate was shown it, a match
    interaction's two sets one after the other in document order: plate's presented order of the item (its
    `choiceSequences`), under the item session's shuffle seed as the served opening draws it (`shuffleSeed` of the
    decision's seed, the item's package and its identifier), derived at each report and never stored, since the
    seed and the document fix it; a response is the first interaction's that binds it; they carry no
    `correctResponse` (optional, IM §7.1.12.5, and no current value); `candidateComment` is never sent (the delivery
    level holds `allow-comment` false);
  - every variable sent carries its declaration's cardinality and base type, no base type for a record (IM §7.1.9.3,
    §7.1.12.3, §7.1.17.3), and its value in the form reading `cat-value-forms` gives; an outcome carries its
    declaration's views ("must be copied to the report", IM §7.1.9.4) and its interpretation, long interpretation,
    normal maximum, normal minimum and mastery value where the declaration states them; an outcome an engine set and
    no declaration holds carries what that engine gave it;
  - "test-level context and outcome variables": the test's declared outcomes in a `TestResult` whose identifier is
    the test's and whose datestamp is the submission's instant, at the values one run of the test's outcome
    processing at the claim gives (reading `cat-processing-order`); tests declare no response or template variables,
    and the IM's `TestResult` holds no context;
  - "other than outcome variables already set by other CAT engines": an outcome another engine owns (reading
    `cat-outcome-merge`) is left out, at item and test level;
  - "item-level and test-level outcome variables previously reported in the candidate session by the CAT engine in
    question, even if not declared": every outcome this session's engine set and qti-pie kept, at its value in force.

  The IM's `Context` (`sourcedId`, `sessionIdentifiers`) is not a variable and is not sent: the engine knows the
  session by its identifier, and a candidate's `sourcedId` is personal data no rule asks for. A request's `context`
  is optional (IM §7.1.1.1 [0..1], IG §4.3), and the "should" of IM §7.1.3.2 and §7.1.16 (the system that creates a
  result "should assign a session identifier") says what a context's identifiers are when a system writes one;
  qti-pie writes none.

- [`cat-builtins`] **The three built-ins travel as QTI types them: `duration` and `numAttempts` as response
  variables, `completionStatus` as an outcome variable.** The IG lists "The built-in outcome variables duration,
  numAttempts, and completionStatus" (IG §4.3.1), but QTI declares the first two as response variables and the third
  as an outcome (reading `completion-status-name`). A duration is a number of seconds (reading `results-duration`).

- [`cat-skipped-item`] **A skipped item is reported `final`, with its built-ins and no declared response variable and
  no `SCORE`.** A skip, and an item closed unanswered by its part's end, is a default submission counted as an
  attempt (reading `linear-individual-move-on-closes`), so its `numAttempts` is 1. The IG says such items'
  `sessionStatus` "should be initial" (IG §4.3.1), but the IM's `initial` "can only be used to describe sessions for
  which the response variable numAttempts is 0" (IM §7.3.6): the IM's type governs and the IG's "should" yields, so
  the status is `final` (the values after response processing). The IG's "no response variables and no SCORE outcome
  variable" leaves out the item's declared response variables and `SCORE`; the built-ins stay, the minimal report
  requiring them of every presented item, and the item's other declared outcomes are sent at their values, as the
  maximal report requires. A `SCORE` its engine set on the item is left out too, whether the item declares it or
  not: the IG's rule for skipped items is the particular one and yields to no general rule, so it governs the
  maximal report's "outcome variables previously reported in the candidate session by the CAT engine in question",
  whose other outcomes the skip still carries. A skip is told by its closing attempt's submission, its
  `DefaultSubmission`, at the write that closes it and at every later report. Its datestamp is the instant of the
  skip.

- [`cat-datestamps`] **An `ItemResult`'s datestamp is the instant the step that closed its item read the sitting;
  a `TestResult`'s is the instant its submission's step read it. Both are stored, so an item is dated the same at
  every submission that reports it.** "The date stamp of when this result was recorded" (IM §7.1.5.3, §7.1.18.2). No
  writer states the instant of its own write: a grizzle write stamps its clock itself, and the engine answers
  between a step's read and its write, so no instant of that write is known when the report is made. The read's
  instant is: an item's values are its closing attempt's as the grade computed from that read left them, so the
  item's datestamp is that read's instant (`GradedRead.readAt`, a skip's the skip's, an item a part's end closes
  the end's), and the test's, whose values are one run at the claim, is the instant the claim's step read the
  sitting, stored with the claim (`CatSubmission.takenAt`). A maximal report sends every closed item again
  (reading `cat-maximal-report`), and the engine orders an item's results by datestamp (reading
  `cat-engine-outcomes`): a stored instant gives one item one datestamp across submissions `s` and `s` + 1, and
  the report stays a function of the ledger's facts. Successive writes of a sitting read it in their order, so
  items closed by successive writes are dated in that order, and the item a claim's own write closes shares the
  claim's instant. Each is written as reading `cat-primitive-types` writes a `DateTime`. An engine's datestamps are
  required and checked (IM [1]) and order its own results (reading `cat-engine-outcomes`); qti-pie keeps none.

- [`cat-value-forms`] **A value's text is its lexical form in its base type, as a QTI results report writes it.**
  `Value.value` is a `NormalizedString` (IM §7.1.19.3) in the base type's space (IM §7.3.1): `boolean`
  `true`/`false`, `integer` and `float` decimal, `duration` seconds (reading `results-duration`), `point` two
  integers, `pair` and `directedPair` two identifiers, space separated, `identifier`, `string`, `uri` as written,
  `file` its name (reading `results-file-value`). A variable's own `baseType` is present exactly when its cardinality
  is not `record`: "This value is omitted only for variables with record cardinality" (IM §7.1.9.3, §7.1.12.3,
  §7.1.17.3), which the IG's "Conditionally required" (IG §4.3.3) restates. A record's values each carry
  `fieldIdentifier` and `baseType` (IM §7.1.19.1–2), and no other value does. A container with no value is NULL
  (IM §7.3.2), as is a variable with no `value`. An engine value outside its base type's space, a single variable
  with two values, a record field without its identifier, a non-record variable without a base type, or a record
  variable with one is invalid. A `string` value is written as reading `cat-primitive-types` writes text into a
  `NormalizedString`.

- [`cat-primitive-types`] **The IM's primitive types are XML Schema's types of the same names; a `DateTime` qti-pie
  writes is UTC to the microsecond, and text it sends into a `NormalizedString` has each line break and tab replaced
  by a space.** Every attribute's type "See[s] Appendix A3.3", the only definition of the primitive types, in an
  appendix the IM marks non-normative (IM §1.2): `Boolean` "with permitted values of "true" and "false"";
  `NonNegativeInteger` "an integer that is zero or higher"; `Double` "double precision floating point number -
  64bit"; `AnyURI` "absolute or relative URI"; `DateTime` "using the [ISO 8601] format"; `NormalizedString` "strings
  with line feeds, carriage returns and tab characters removed"; `Integer`, typing only `String256`'s length facet
  (IM §7.2.4.1); and `String`, glossed "the normalized string data type", which repeats `NormalizedString`'s gloss
  for a type the IM names apart from it (`sectionConfiguration`, `imsx_description`, prior data's `key` and `value`),
  so a `String` is any string. The names are XML Schema's, as are the appendix's `NCName`, `ID` and `IDREF`, and each
  is read as its XML Schema type. A `NormalizedString` holds no carriage return, line feed or tab, so an engine's
  holding one is outside its type; text qti-pie sends into one (a `string` value of a variable, IM §7.1.19.3) has
  each such character replaced by a space, the replacement XML Schema's `normalizedString` makes (whiteSpace
  `replace`), since the type cannot carry it and a removal would join the words on either side. A `DateTime` is
  `xs:dateTime`'s form of ISO 8601, a date and a time of day: qti-pie writes one in UTC with six fractional digits,
  the ledger's resolution (`2026-12-08T17:04:05.123456Z`), and reads an engine's in that form at any precision, one
  without an offset as UTC. A `String256` holds at most 256 code points (IM §7.2.4). A value outside its type is
  invalid (`resultForm`, `sectionForm`), and qti-pie never sends one.

- [`cat-results-reference`] **The results the IM means are QTI 3.0 Results Reporting.** `Results.assessmentResult`
  "is equivalent to the IMS QTI 2.2 Results Reporting data model [QTI, 20b]" (IM §6.5.1, §7.1.13.1), and [QTI, 20b]
  is "IMS QTI 3.0 Results Reporting Information Model 1.0 ... June 2020" (IM References). The bibliography governs;
  "2.2" is a slip. The IG agrees: the structure "was obtained via mapping the QTI Results Reporting XML
  assessmentResult element" (IG §4.3.3).

- [`cat-context-variables`] **Context variables never travel either way.** The IG lists `contextVariables` in
  `TestResult` and `ItemResult` (IG §4.3.3), and its maximal report names context variables, but the IM's classes
  have no such attribute (IM §7.1.5, §7.1.18), and the IM is the data (reading `cat-documents`). An engine's context
  variables are ignored anyway (IG §4.3.2).

- [`cat-engine-outcomes`] **Of an engine's report qti-pie keeps outcome variables of this sitting's selected items
  and of the test, applied in the engine's datestamp order, and the engine's session identifiers; it checks and drops
  the rest.** "A CAT engine must return only outcome variables -- not context, template or response variables.
  Context, template, or response variables reported by the CAT engine should be ignored" (IG §4.3.2). The report "may
  be empty or null" (IG §4.3.2). qti-pie reads it so:
  - response and template variables are checked for shape (IM §7.1.12, §7.1.17) and dropped;
  - an `ItemResult` naming an item outside the pool is invalid; so is one, in an answer holding a `TestResult`, that
    names a pool item no stage of the session named: "When a test result is given the following item results must
    relate only to items that were selected for presentation" (IM §7.1.1.3, §7.1.18), and an engine's selection is
    its stages. One naming a pool item this sitting has not selected (staged and never presented, or, with no test
    result, never staged) is kept and ignored (`notMember`): the item-level results "must never include ... items
    outside the adaptive section" is the platform's rule (IG §4.3.1), an item the engine staged is selected in its
    sense if not in qti-pie's (reading `cat-selected-presented`), and an engine reporting on an item the candidate
    never saw sets nothing;
  - an `ItemResult`'s `sequenceIndex` and `sessionStatus` are checked and dropped, its `datestamp` orders it: several
    `ItemResult`s for one item apply in datestamp order, the later value of a name winning, and two with one
    datestamp are invalid (QTI Results Reporting: each result of one item has its own datestamp);
  - one name twice in one `ItemResult` or in the `TestResult` is invalid;
  - the `TestResult`'s identifier is checked as present and not compared: the operation's identifiers already fix the
    session's test;
  - `Context.sessionIdentifiers` are kept for the sitting's results (IG §4.3.2), and `sourcedId` is dropped;
  - `candidateComment` is dropped.

- [`cat-outcome-merge`] **An engine's outcome feeds the externalMachine declarations that map its name, or the
  externalMachine declaration that bears it, or, where no variable of its scope bears it, an undeclared outcome of
  that name; every other report of it is ignored; the first engine to set a test-level name owns it.** The IG's rules
  (IG §4.3.2): the platform "must process the result reported by the CAT engine by merging" it with declared and
  built-in variables and other engines'; a declaration expecting an engine's value "must have the attribute
  external-scored ... with a value of externalMachine", and "The variable-identifier-ref ... may also be used to map
  a variable reported by a CAT engine with a different name to the declared outcome variable"; "CAT engine reports of
  undeclared outcome variables should be accepted and handled by delivery engines as if there were an outcome
  declaration"; "If a CAT engine reports an outcome variable with the same identifier as a context, template, or
  response variable, or a declared outcome variable which does not have the external-scored=externalMachine
  attribute, that CAT engine-provided result value should be ignored. Likewise, outcome variables which have already
  been set by one CAT engine may not be overwritten by a different CAT engine for a later adaptive section". qti-pie
  decides each reported outcome by its scope (its item, or the test) and its name, in this order:
  1.  Every outcome declaration of the scope with `external-scored="externalMachine"` and a `variable-identifier-ref`
      whose text is the name is fed (several may map one name).
  2.  Else the scope's outcome declaration with `external-scored="externalMachine"`, no `variable-identifier-ref`, and
      the name as its identifier is fed.
  3.  Else, if no variable of the scope bears the name (declared or built-in: `numAttempts`, `duration`,
      `completionStatus`, context declarations), it is an undeclared outcome of that name, typed by the report.
  4.  Else it is ignored (`collision`): the name is a response, template or context variable's, or a declared
      outcome's that is not `externalMachine` (including `human`, and the built-in `completionStatus`), or an
      `externalMachine` outcome's that takes its value from another name.

  A fed declaration whose cardinality or base type differs from the report's is not fed (`typeMismatch`): the
  declaration's type is the variable's (IM §7.1.9.2: "taken from the corresponding declaration"). At test level a
  variable an engine has fed is that engine's (`CatTestOutcomeOwner`, the engine of the earliest answer whose report
  fed it): a later report by another engine feeds it no more, a report that would feed only such variables is
  ignored (`otherEngine`), and the owner's later reports replace its value. At item level an item is in one section,
  so one engine reports it. (Amended 2026-12-09, lane ADAPTIVE's commit 3, as the merge is written: a test-level
  owner is of each variable fed, not of a reported name, so a name two declarations map is owned declaration by
  declaration, each by the engine whose answer first fed it, "One owner a test outcome".)

- [`cat-variable-identifier-ref`] **A `variable-identifier-ref`'s text is the engine name it maps; the element it
  refers to plays no part.** pantry reads the attribute as an `xs:IDREF`, so its text names an `xs:ID` of the same
  document and a dangling one is refused (reading `variable-identifier-ref-idref`). QTI 3.0.1 describes it as "the
  identifier for an external variable that will be used to provide the external scoring value" (Table 4.5.11), and
  the IG uses it "to map a variable reported by a CAT engine with a different name" (IG §4.3.2). So the mapping reads
  the text, an NCName by the IDREF's type, and only the text: an engine name a declaration maps is therefore an
  NCName that some element of its document bears as its `xs:ID`, as pantry already requires.

- [`cat-engine-value-in-force`] **Every processing run starts an outcome an engine has fed at the engine's latest
  value instead of its default; what the run assigns it holds until the next run or the engine's next report.** The
  IG: processing "may refer to the outcome variables reported by the CAT engine" (IG §4.3.2), and an
  `external-scored` value "is produced by human or by machine scoring" (QTI 3.0.1 Table 4.5.10), not by the platform,
  so a run that reset it to its default (reading `test-delivery`) would discard the engine's value before any rule
  read it. The owner ruled on 2026-11-19 that an external-scored outcome's value in force is its latest assertion
  (cited at `packages/ledger/src/ledger.ts`): here the engine's latest kept report, or a run after it that assigned
  the outcome. A run starts from the engine's latest value, never from an earlier run's assignment, so every run is a
  function of the item sessions and the engine's latest values, as reading `test-delivery` makes it a function of the
  item sessions alone, and one run gives what any number of runs since the last change would (a run that adds 1 to a
  fed outcome leaves the engine's value plus 1, however often it runs). An item's fed outcomes are reported after the
  item closes, so they reach the test's outcome processing (which reads item variables) and reports, never the item's
  own response processing. Servable admits an `externalMachine` declaration of an adaptive section's pool item, the
  section's engine being its scorer, and serves such an item in its pool alone ("Scored by its engine": every
  session of it is its sitting's place of a pool item of its test), so a take of it alone, or as a static member,
  which no engine scores, is refused. A test's own `external-scored` declarations bar nothing at delivery, so a test
  holding an adaptive section needs no amendment for the test outcomes its engine feeds. A `human` declaration is
  still never served for credit. (Amended 2026-12-09, lane ADAPTIVE's commit 3: an `externalMachine` pool item was
  admitted wherever it stood.)

- [`cat-results-reporting`] **A sitting's results carry the engine's outcomes: a results report reports them as
  `externalMachine`, with the mapped name, and the engine's session identifiers in its context.** "CAT
  engine-reported outcome variables should be included with other variables in QTI Results Reporting ... the delivery
  engine should add the sourceIds and identifiers from the CAT engine result report to the context ... The
  external-scored attribute on CAT engine-reported outcome variable should be set to externalMachine, and the
  variable-identifier-ref attribute should also be included, if defined" (IG §4.3.2); platforms "Must capture outcome
  variables returned by the CAT engine ... including any QTI Results Reporting" (IG §6.2). qti-pie writes no Results
  Reporting document today: the ledger derives a sitting's results (`packages/ledger/src/results.ts`: each attempt's
  status, which sittings are final, which outcome processing run is in force), and they capture the engine's outcomes
  as the ledger's facts (`CatOutcome`, its values in force). Any results report qti-pie writes from them reports a
  fed declared outcome at its value in force, as `externalMachine` with its `variable-identifier-ref` where it has
  one, an undeclared engine outcome with the type, views, interpretation and bounds the engine gave it, and each
  engine session identifier in its context. An item's session status stays its attempt's (the ledger's
  `AttemptStatus`): Results Reporting's `pendingExternalScoring` is not used, since an engine may report nothing of
  an item and no item awaits it.

- [`cat-status`] **An answer's status is read through the IM's matrix and its own vocabulary: success is `success`
  with `status` or `warning`; `failure` and `unsupported` are failures; `processing` and the forbidden pairs are
  invalid.** IM App. B Table B1.1 pairs code major and severity: `success/status` completed, `success/warning` "Some
  of the request has been completed successfully", `success/error` "Not permitted"; `processing` is "used in
  asynchronous services", and CAT's exchanges are synchronous (IM §4.4); `failure/warning` and `unsupported/warning`
  are "Not permitted". qti-pie reads `success/status` as success, `success/warning` as success with a `warning`
  incident recorded, `failure` with `status` or `error` and `unsupported` with `status` or `error` as a `failure`
  incident, and anything else as invalid. Table B1.1 calls `failure/error` an undelivered request, while §7.3.9 pairs
  every code minor (`invaliddata`, `unknownobject`, ...) with `failure/error`: an answer is the engine's, so a
  `failure/error` answer is the engine's refusal, never a request that did not arrive, which an engine called in
  process cannot have ([cat/engine-seam.md](cat/engine-seam.md)). The code minor vocabulary is §7.3.9's seven terms,
  the attribute's type; App. B Table B1.4 is a generic list ("...tbc...") whose spellings (`serverbusy`,
  `readsuccess`) are not this service's, and "wrror" (Table B1.3) is `error`. A code minor field's name "should
  contain the identity of the system that has produced the code minor status code report" (IM §7.1.21.1) and is kept
  as text. The code minor refines a failure and never overrides the code major: each failure term "would be
  accompanied by the 'codeMajor/severity' values of 'failure/error'" (IM §7.3.9), which describes the usual pairing
  and binds none, so an answer is decided by its code major and severity, and its code minor fields only tell
  failures apart (`unknownobject`, `server_busy`, `unauthorisedrequest`, [cat/engine-seam.md](cat/engine-seam.md)); a
  success's code minor fields are kept with its warning where it has one, and read no further. App. B's other kind of
  status, the faults "reported by the underlying messaging and web service infrastructure", has no place in a call in
  process, which answers or throws: it is a remote adapter's, out of scope ([cat/README.md](cat/README.md), "Scope").

- [`cat-unknownobject`] **An `unknownobject` failure means the engine no longer holds the object: the session, or the
  registration, is over.** "The supplied identifier is unknown in the CAT Engine" (IM §7.3.9). To `getSection`,
  `endSection` or `createSession` it ends the registration `unknown`, and to `createSession` the session it would
  have opened (`section`); to `submitResults` it ends the session `lost`; to `endSession` it reads as the session
  already ended. To `createSection`, which sends no identifier, it is a failure like any other
  ([cat/engine-seam.md](cat/engine-seam.md)).

- [`cat-engine-failure`] **A failed or invalid answer never stops the sitting and is never repeated: the candidate
  leaves the section with what was presented.** CAT names the failures ("Section Initialization Failure", "Session
  Initialization Failure", "Adaptive Engine Response Failure", IM §2.1 to §2.4) and guarantees only that "The Test
  Driver does not start section unless a Candidate session can be established within the CAT Engine" (IM §2.2), and
  the same of a section's initialization (IM §2.1); what a platform does next it leaves open. qti-pie's policy (owner
  ruling, 2026-12-08, [cat/open-questions.md](cat/open-questions.md)): no request is repeated, whatever its failure
  (reading `cat-not-idempotent`). A session's failure or invalid answer abandons the session; `endSession` is sent
  once where the session may still live (never after a failed `createSession`, which kept no identifier), the section
  closes with the items presented, and the candidate moves on to what follows it. A section whose session never
  opened is passed by unstarted, as IM §2.2 requires. A failed or invalid `createSection` ends its registration
  `failed`, a failed creation starting nothing (IM §2.1), and the application registers the section anew, a new
  registration; a failed `getSection` or `endSection` leaves its registration as it was.

- [`cat-pnp-demographics-prior`] **The application supplies a candidate's PNP and prior data for a session; qti-pie
  invents none, sends what it is given, and never sends demographics.** "The request optionally provides the CAT
  engine with information related to the candidate" (IM §5.3.1). The PNP is "Base64 encoded XML ... AfA PNP 3.0 XML
  Binding" (IM §7.1.15.1): the application gives the child's profile, or none for a child it holds none for, and
  qti-pie writes it as an `access-for-all-pnp` document with `@qti-pie/afa-pnp`'s canonical writer, sends the Base64
  of its UTF-8 text (RFC 4648's alphabet, with padding and no line breaks), and keeps the SHA-256 of those bytes;
  a child with none is sent no PNP, and nothing is kept. Demographics, "Base64 encoding of the JSON ... OneRoster
  1.1" (IM §7.1.15.2), are never sent, by Bjorn's decision D1 of 2026-12-09: the attribute is optional, and an
  engine learns of a candidate only what the accessibility profile states. Prior data is "proprietary data ... as a
  key/value pairs" (IM §7.1.15.3), each pair the application gives a section's request sent as given; a pair's
  `glossaryURI` (IM §7.1.7, [0..1]) is never sent, since the application provides no glossary. The IG warns these
  narrow portability (IG §7.1); qti-pie sends them only when the application supplies them, at `createSession`, and
  records what it sent.

- [`cat-extensions`] **No proprietary operation or data element is sent or read, and qti-pie states no profile.** The
  IM permits proprietary operations in an interface of their own (IM §9.1.1) and "Currently, data extensions are NOT
  permitted" (IM §9.1.2). No proprietary operation is part of qti-pie's seam, and an adapter drops any field it does
  not recognize ("Must ignore unrecognized response fields", IG §6.2). A profile "is made by annotating the UML"
  (IM §9.2); qti-pie makes none: its limits are limits of what it delivers (`DeliveredTest`) and checks of engine
  answers within the IM's types, and it implements all six operations.

- [`cat-link-data`] **The IM's link data defines nothing.** IM §8 has no definitions; nothing lands.

- [`cat-clerical`] **The documents' slips are read as what they plainly mean.**
  - IM §1.1 labels the best practice guidance [CAT, 20a] and the binding [CAT, 20b]; its References, and §9.1.1's
    "Best Practices document [CAT, 20b]", label the binding [CAT, 20a] and the IG [CAT, 20b]. The References govern:
    [CAT, 20a] is the binding, [CAT, 20b] the IG.
  - IM §1.2 "consdier": consider.
  - IM §1.4 "adpative": adaptive; its "XML ... Exchange Markup Language": Extensible Markup Language.
  - IM §2.1 "The adaptive sectionTest Driver": the test driver.
  - IM §2.1 and §2.2 trigger on an "adaptive callout" "(see section 3.1)": the IM has no §3.1, and its conceptual
    model (§3) is the place meant.
  - IM §2.3 "implicit end of sectiontest": of the section's session.
  - IM §4.3 lists `ItemSet` as "the sequence of Items (as identifiers) to administer to this examinee", which is
    `NextItemSet` (§7.1.8), `ItemSet` being the pool's (§7.1.6), and `ResultSet`, which is the class `Results` (§6.5,
    §7.1.13).
  - IM §4.4 "identifer", "intyial", "submiteResults", "ae", "exminees": identifier, initial, `submitResults`, are,
    examinees.
  - IM §5.3.2 describes `endSession`'s `sectionIdentifier` and `sessionIdentifier` as identifying what is "to be
    deleted"; the section is the session's and is not deleted.
  - IM §6.5.1 and §7.1.13.1 "IMS QTI 2.2 Results Reporting": QTI 3.0 Results Reporting (reading
    `cat-results-reference`).
  - IM §6.6.2 and §7.1.14.2 "Usage Date": Usage Data.
  - IM §7.2.1 derives `IdentifierList` from `NCName`, which holds no space, and describes "a list of identifiers ...
    separated by a space": the list, each of its identifiers an NCName.
  - IM §7.3.4 describes `positionObjectInteraction` as "at least one 'positionOrderInteraction'": the position object
    interaction.
  - IM App. B Table B1.3 "wrror": `error`.
  - IG §2.2 "Refer to Appendix C": the IG's App. B (non-normative, reading `cat-metadata-file`); "See the CAT Service
    Information Model [[@@@]]": the IM.
  - IG §2.6 "qtiUsagedatRef": `qtiUsagedataRef`.
  - IG §4.2 "how many items from the state should be presented": from the stage.
  - IG §4.3 "assessmentResults property": the `assessmentResult` parameter.
  - IG §7.2 "qti-item-selection": `qti-adaptive-selection`.

## Keyed text entry

- [`response-domain`] **A keyed text entry's response domain is the parameterisation of one registered custom operator,
  `equivalent`, in the item's own response processing; new content states it for every keyed text entry, and states
  it in no other way.** QTI 3.0.1 compares a typed answer with its key only as strings (`qti-match`,
  `qti-string-match`, a `qti-mapping`'s map keys, §5.71 and §4.8), so a math entry keyed that way lists every
  spelling it credits (Regents Q21's 34 strings and 34 branches still refused correct forms) and nothing in the
  document says what the entry's answers are. QTI's extension point for an operation it does not define is the
  custom operator, "an extension mechanism for defining operations not currently supported by this specification"
  (§5.37), whose `definition` names it; Bjorn's ruling of 2026-11-20 makes every extension a custom operator,
  never an overloaded QTI operator. So the domain is stated once, inside the rule that grades the entry:

  ```xml
  <qti-response-condition>
    <qti-response-if>
      <qti-custom-operator class="equivalent"
          definition="tag:superbuilders.school,2026:qti/custom-operator/equivalent">
        <qti-variable identifier="RESPONSE"/>
        <qti-correct identifier="RESPONSE"/>
        <qti-base-value base-type="string">equation B|b either optional e-variable</qti-base-value>
      </qti-custom-operator>
      <qti-set-outcome-value identifier="SCORE">
        <qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum>
      </qti-set-outcome-value>
    </qti-response-if>
  </qti-response-condition>
  ```

  The operator's three operands are the response, the key and the domain. The key is the response declaration's one
  `qti-correct-response` value, a single string (the canonical key; §4.4's "the correct response"), read by
  `qti-correct`. The domain is a string literal, parsed when the document is compiled into one arm of a closed union,
  typed data and never prose: a literal outside the grammar below refuses the document, as any literal operand its
  operator's `parse` refuses does. Each domain has one spelling, its tokens separated by one space:

  - `number <form> <tolerance>`: an answer naming no variable whose value is a rational the key's is within
    `tolerance`, an `xs:double` lexical at least 0 in ECMAScript's `String` spelling (`0`, `0.01`), absolute, each
    value and the tolerance exact rationals as written, so `0.1+0.2` is `0.3` and `0.333333333333333` is not
    `\frac{1}{3}`; `form` is what the answer must be written as: `any` (any numeric expression), `integer` (a
    numeral of an integer value), `decimal` (a numeral), `fraction` (a quotient of two integer numerals) or
    `mixed-number` (a whole number and such a fraction). A value outside the rationals (`\sqrt{2}`, `\pi`) is
    outside the arm;
  - `expression <e>`: an answer that is the key's function, exactly (below): equal forms depend on the same
    variables, by name and case, and a variable written and cancelled (`x - x + 1`, `\sin^2\theta+\cos^2\theta`)
    is none the answer depends on;
  - `equation <dependent> <sides> <left> <e>`: the key is `V = E` (or `E = V`) with `V` one of `dependent`'s spellings,
    one ASCII letter each, joined by `|` (`B|b`); an answer is `V = E'`, with `V` any declared spelling, written as
    a name or in function notation over exactly `E`'s free variables (`B(t)`), and `E'` the function `E` is; its
    sides reversed only where `sides` is `either` (`as-keyed` keeps the key's order), and `E'` alone only where
    `left` is `optional` (`required` asks for the left side); `dependent` holds no `e` where `e` is `e-euler`;
  - `solutions`: the key is an equation in one free variable, an answer one in the same variable, and the answer
    is the key's equivalent exactly where their solution sets are equal. Each side is piecewise affine: rationals,
    the variable, sums, products by a constant, quotients by a constant that is not zero, and absolute values of
    affine terms (`|p·x + q|` is `|p|·|x + q/p|`, and `|q|` a constant); a product or quotient of two terms naming
    the variable, a power of it, an absolute value of a term that is not affine and every function are outside the
    class, and so are π, roots past the rationals and Euler's number, the constants of the number arm. Split at
    the breakpoints, the difference of the sides is affine on each closed piece, so it is zero at one point,
    nowhere or on the whole piece, and the solution set is a finite union of closed intervals with rational or
    infinite ends, written in one canonical form (sorted, those that meet merged): `|x - 72| = 8` is {64, 80}, as
    are `|72-x|=8`, `8=|x-72|` and `|2x-144|=16`; `|x-72|=-8` is empty, as `x=x+1` is; `|x-72|=x-72` is
    [72, ∞). `(x-64)(x-80)=0` is outside the class, and `x=64 \text{ or } x=80` is no equation;
  - `<e>`, of the expression and equation arms: what the letter `e` names, declared once for the entry and read
    the same way in its key and its answer: `e-euler`, Euler's number, so `e^{rt}`, `e^{r t}` and `\exp(rt)` are one
    form, as the math entry, whose students type `e^{…}`, needs; or `e-variable`, a letter like any other. No arm
    reads `e` one way in its key and another in its answer, and a number, tuple, interval or quantity arm reads it as
    a variable;
  - `tuple`: the key's brackets and member count, each member the function the key's is, in order;
  - `interval`: the key's two brackets, each end the key's (`\infty` and `-\infty` as written), in order;
  - `quantity <tolerance>`: a numeral and a unit, the unit the key's (the `quantity` operator's reading of both,
    `#processing/alpha/operators/quantity.ts`) and the value, the numeral as written, the key's within `tolerance`;
  - `exact-text <case>`: the key's text, white space collapsed and trimmed, its case compared where `case` is
    `case-sensitive` and folded where it is `case-insensitive` (reading `host-fold-and-math`'s fold). This is the
    one arm that is not math.

  Math is read as the live math entries are graded: tex-normal, then math-canonical's reader
  (`#processing/alpha/math-reading.ts`), so `x^23` is x²·3 there as here; `%` is a hundredth, `π` is the one constant
  name, Euler's number is `\exp` (and `e^{X}` where the arm declares `e-euler`), and a run of letters G reads as no function word (`sqrt`, `abs`, `mod`) is its
  letters' product, as the math entry's TeX never writes it otherwise (`\sqrt{x}`, `\left|x\right|`). A numeral of
  more than 15 significant digits is read as none, since G prints a numeral through binary64, which holds every
  decimal of 15 significant digits exactly (`DBL_DIG`). Every reader and walk keeps its own stack, so a text nested
  ten thousand deep reads in memory linear in its depth; math-canonical's reader, which AlphaTest grades with, is
  one of them.

  Two expressions are compared exactly, never at sample points: equality at fixed points is a probabilistic
  identity test, and an expression that vanishes at every point (`x` plus the product of `x` less each point) passes
  it. Each math arm admits one class, and decides it exactly (`#processing/alpha/exact-math.ts`): quotients of
  exponential polynomials, each term a rational times `π^k`, radicals of primes `p^f` (f in (0, 1)), integer powers
  of the variables, and `exp` of a sum of polynomials with no constant term times `ln b`, `b` a prime or Euler's
  number. Written as such terms, collected, a sum is zero exactly where it has no term: exponential polynomials
  with distinct exponents are linearly independent; `1` and the `ln p` are linearly independent over the rationals
  (Lindemann, and unique factorisation); and `π^k Π p^f` are linearly independent over the rationals (π
  transcendental over the algebraic numbers, Lindemann; products of rational powers of distinct primes with
  exponents in [0, 1), Besicovitch 1940 and Mordell 1953). Two quotients are equal wherever both are defined
  exactly where their cross products are, so `\frac{x^2-1}{x-1}` is `x+1`. The class holds every polynomial,
  rational function, radical of a rational, `π r^2` and exponential growth and decay (`100(2)^{t/30}`,
  `100(2^{1/30})^t` and `100\cdot4^{t/60}` are one form). A trigonometric function of one variable alone is in
  the class: `\sin v` and `\cos v` are atoms, and `\tan`, `\cot`, `\sec` and `\csc` of `v` their quotients;
  each `\sin^k v` with `k` at least 2 is written `\sin^{k mod 2} v (1 - \cos^2 v)^{k div 2}`, so a form keeps
  `\sin v` to degree at most 1, the normal form modulo `\sin^2 v + \cos^2 v - 1` (reading
  `trigonometry-of-a-variable`), and a divisor holding a trigonometric atom is kept a divisor. Through
  `e^{\pm iv}` the terms `\sin^\varepsilon v \cos^k v` are independent exponential polynomials, so such a sum,
  collected, is zero exactly where it has no term: `P\cos\theta-Q\sin\phi` is `-Q\sin\phi+P\cos\theta`,
  `1-\cos^2x` is `\sin^2x`, `1+\tan^2x` is `\sec^2x`. What it cannot decide exactly it refuses, at the arm, as
  no equivalent whoever writes it: a logarithm, a trigonometric function of anything but one variable
  (`\sin(2x)`, `\sin(x+y)`, `\sin\pi`) and an inverse one, a negative or unwritten power of one (`\sin^{-1}x`,
  which G reads as a reciprocal and a child writes for the arcsine), a trigonometric function in an exponent, an
  absolute value (outside the `solutions` arm) or factorial of anything but a constant, a root or non-integer power of a variable (`\sqrt{x}`: its sign), a variable or π in an
  exponential's base, π in an exponent, a constant power of Euler's number (`e` alone, `e^{2}` or `e^{rt+1}` under
  `e-euler`, `\exp(1)` under either: whether `e^r` and π are algebraically
  independent is open), a negative constant under a non-integer power, and a radical of an integer past
  3,317,044,064,679,887,385,961,981, below which Miller–Rabin with thirteen prime witnesses factors exactly
  (Sorenson and Webster 2017). A key outside the class makes its own key no equivalent, which the grading proof
  refuses.

  Deciding identities among expressions with powers is polynomial identity testing, for which no deterministic
  method short of expansion is known, and `(x+1)^n` expands to `n+1` terms. So an answer is held to its key: a power
  or factorial whose result would pass the key's own degree or coefficient bits by more than one per character the
  answer writes is outside the class, and is never computed. An equivalent answer reaches that far only by writing
  powers that cancel (`(x^{100}+1)-x^{100}` against `1`); every other is read exactly. The bound is derived, never
  chosen: a key's degree and coefficient bits are its own form's (`sizeOf`), a power's are its base's times its
  exponent, a factorial's are counted as it is built, and the check runs before the power or factorial is computed
  (`budgetOf`, `#processing/alpha/exact-math.ts`; the qti-pie coordinator's ruling of 2026-12-09, that it stands).
  So the cost of reading an answer is polynomial in its key's size and its own length. This is a pure, total function
  of the three operands (`#processing/alpha/operators/equivalent.ts`). An answer the reader cannot read, a NULL
  response (a blank entry, §2.11) and a relation where the arm wants an expression are never equivalent.

  QTI's own operators do the rest: the condition, the outcome it sets, and an item of several entries summing one
  condition each (`armedProcessingXml`, `#processing/alpha/response-domain.ts`, writes exactly this). The arm is
  read back from the document itself (`responseDomainsOf`), so a form-level law that needs the arm's kind (no exact
  text in a math form, which needs the form's subject, an item does not carry) reads it there.

  New content holds to a profile of this (ASI §10.2, "a profile must only increase the constraints"): Alpha's
  authored-item laws (`authoredRefusalsOf`, `#processing/alpha/authored.ts`; the attribute law in
  `#plate/alpha/attributes.ts`; both over one item, `#plate/alpha/authored.ts`), which a host runs on every item of
  every package it authors or adopts before it publishes it, from the compiler's input (the ledger's `treeInputOf`)
  and the bytes the export writes. Content outside the profile stays valid QTI, stored as written
  (reading `nothing-valid-refused`), and is graded as written: `math-canonical` and
  `com.alpha-1edtech.AlgebraicEquivalence` stay in the registry while live items call them. The laws, each a
  refusal of the item:

  - `legacy-equivalence`: a `qti-custom-operator` the registry resolves to `math-canonical` or to
    `com.alpha-1edtech.AlgebraicEquivalence`, anywhere in the item;
  - `unarmed-entry`: a `qti-text-entry-interaction` whose response is keyed (its declaration states a correct
    response, a mapping or an area mapping, or the response processing reads it or is a template) and no
    `equivalent` names it;
  - `arm-shape`: an arm whose response operand is no `qti-variable`, whose key operand is no `qti-correct` of that
    response, whose response is not declared single and string, or a response two arms name;
  - `math-string-list`: a math arm (every arm but `exact-text`) whose response declares a mapping or a correct
    response of other than one value, or whose response processing reads the response anywhere but its arm's two
    operands: a string list beside the arm;
  - `non-qti-attribute`: an attribute QTI does not define on any element of the item: on a QTI element, one its
    governing XSD declaration does not declare, but XML Schema's allowances, XML's own (`xml:lang`, `xml:base`), the shared
    vocabulary's `data-qti-aria-*` and `data-qti-a11y-content-role` (reading `shared-vocabulary-data-attributes`)
    and a portable custom interaction's `data-*` properties; on an element of another language, a `data-*` one or
    one in a namespace but its own, XML's, XLink's, XML Schema instance's and XMLNS's (`data-grading-mode`, `standards`);
  - `grading-proof`: the item does not grade its own key and the generated equivalents of it with its full marks,
    or grades a generated wrong form (a wrong value, a wrong variable, a wrong dependent variable, swapped sides
    where `sides` is `as-keyed`, a bare side where `left` is `required`, a wrong bracket or unit, a blank) with
    them: each entry probed with every other entry at its key, through the item's own compiled processing. Under
    `e-euler` the equivalents include each power of `e` written as `\exp` and each `\exp` as a power of `e`, and the
    wrong forms include `e` read as a variable (another letter in its place) and as a decimal; an item that
    declares `e` wrongly fails sooner, since its own key is then outside the class and earns nothing. Under
    `solutions` the equivalents are the sides reversed, both sides doubled and the equation moved to one side, and
    the wrong forms a wrong value, one side alone and a wrong variable.

  (Stated 2026-12-09 by lane C1-DOMAIN, from the content-cutover plan's L3 and Bjorn's ruling of 2026-11-20.)

## Custom operators' literals

- [`literal-operands`] **A custom operator's literal operand is spelled as its declared type is: a single as a `qti-base-value`, a
  multiple as a `qti-multiple` and an ordered as a `qti-ordered` of `qti-base-value`s, and any of them as a
  `qti-null`; a container's value is the one QTI gives it.** QTI 3.0.1 §5.37 gives `qti-custom-operator` no
  semantics of its own: its operands are expressions, and its definition decides what it reads (reading
  `class-keyed-operators`). An operator of `@qti-pie/processing`'s registry declares some operands literal, parsed
  once when the document is compiled, so a document whose literal its operator does not read is refused at
  publication. A literal is written as the constant expression QTI has for a value of its declared type: a
  `qti-base-value` for a single; `qti-multiple`, "a container with multiple cardinality containing the values of the
  sub-expressions ... All sub-expressions with NULL values are ignored. If no sub-expressions are given (or all are
  NULL) then the result is NULL" (section 2.11.3.8), for a multiple; and `qti-ordered` (section 2.11.3.9) for an
  ordered. So a container literal is a `qti-multiple` or `qti-ordered` whose every child is a `qti-base-value` of
  its base type, and its value is the container QTI gives it: its members in order, a NULL member (an empty string,
  section 2.2.2) ignored, NULL where none is present. A `qti-null` is the NULL of the declared type, which each
  operator reads as its definition says (`phrase-distance`'s and `unit-near`'s empty word lists, `translate`'s empty
  string). Any other spelling is refused, `attribute`: a single literal written as a `qti-multiple` of one member, a
  multiple one written as a bare `qti-base-value` or a `qti-ordered`, a member of another base type, a child that is
  no `qti-base-value`. This is the operators' definition, not a limit on QTI: what a custom operator accepts is its
  definition's to say. A literal is declared only in a type a document can spell (`LiteralType`,
  `src/operator.ts`): no record, which QTI writes as no constant expression, and no file, which has no lexical form;
  so no operator declares a literal that cannot be written, and the registry's test spells every literal operand it
  declares. (Stated 2026-12-10 by lane LITERAL-CARD, from metis's math items, whose `phrase-distance` and
  `unit-near` word lists had no admissible spelling while a literal was read only as a `qti-base-value` or a
  `qti-null`.)

## Keyed text entry's classes

- [`trigonometry-of-a-variable`] **The expression and equation arms decide a trigonometric function of one variable
  exactly, modulo `\sin^2 v + \cos^2 v = 1`, and an equation of absolute values of affine terms is armed by
  `solutions`, decided by its solution set.** metis's census of 93,858 live AlphaTest items found six keys the
  class of reading `response-domain` refused at publish: four `|x - 72| = 8`, two `P\cos\theta-Q\sin\phi`. Three
  statements of the trigonometric class were weighed: uninterpreted atoms with no identity, which admits
  `1-\cos^2\theta` against `\sin^2\theta` and decides it unequal, marking a correct answer wrong inside the class;
  uninterpreted atoms with the class cut narrow where an identity could matter, which scores those answers false
  all the same, since the operator has no third outcome; and the normal form modulo the one relation. The arm
  takes the last. For arguments that are one variable it is complete: `\sin v` and `\cos v` are `e^{\pm iv}`'s
  combinations, the normal forms of degree at most 1 in `\sin v` map one to one onto Laurent polynomials in
  `e^{iv}`, and exponential polynomials with distinct exponents are independent, so no other relation holds
  among them, the variables, π, the radicals and the exponentials. Every other argument (`2\theta`,
  `\theta+\phi`, `-\theta`, a constant), where the double-angle, sum and parity identities live, is outside the
  class, and so are `\sin^{-1}x` (an arcsine to the child who writes it), a trigonometric function in an exponent,
  and a divisor that reduces to zero. A variable that cancels is none the answer depends on, so
  `\sin^2\theta+\cos^2\theta` is `1`, as `x - x + 1` is.

  An equation such as `|x - 72| = 8` has no dependent variable and means no function, so it is armed by its own arm,
  `solutions`, never by `equation`, whose parameters only fit `V = E`. Its class is piecewise affine: no affine
  equation has two solutions, so every equivalent of `|x - 72| = 8` in it writes an absolute value, its roots and
  breakpoints are rational as the number arm's constants are, and a polynomial piece (`(x-64)(x-80)=0`, `x^2=2`)
  would ask for real-root isolation. `x=64 \text{ or } x=80` is a solved disjunction, no equation, and outside it.
  A solution set is a finite union of closed intervals in one canonical form, an isolated root `[r, r]` and no
  root the empty union, so `|x-72|=-8`, `x=x+1` and `|x-72|=x-72` are each decided, not refused. (Stated
  2026-12-10 by lane EQUIV-CLASSES, on Gemini 4 Neon's verdicts, which the lane's brief adopts: statement C of the
  three for trigonometry, and a new parameterless arm, piecewise-affine sides and interval unions for absolute
  value.)

## Read-aloud recordings

- [`read-aloud-recorded-cards`] **A said part whose element references a catalog whose one `spoken` card is its
  author's recording is said by that recording, and only a part the computer voices is held to the English and
  Sayable laws.** The implementation guide gives the prerecorded form: "The intended audience for the prerecorded
  sound files is the reading-type computer-read-aloud candidates, so the files are stored within a qti-card-entry,
  and a custom attribute is used to specify that the sound files are only for the reading-type
  "computer-read-aloud" candidates. The intent of the storage of the audio files is to present the audio as an
  alternative to the written text provided in the default content" (section 5.2.8.3, "Spoken (prerecorded or
  catalog pronunciation)"), and "A catalog is referenced from a specific portion of the content body" (information
  model section 5.28). Bjorn ruled on 2026-12-09: "I don't know why CutiePie is blocking our recorded Alara clips.
  That doesn't sound right to me." (relayed by the alphatest session at about 15:30Z, the decision recorded as its
  option (c): plate's `dialect` law accepts prerecorded `<qti-card support="spoken">` clips, the Elara recordings,
  the English and Sayable laws kept for computer-voiced text). So a part's reading is one of two
  (`SaidPart` in `#plate/speech/said.ts`): **recorded** (`RecordedPart`), where the part is the whole said content
  of an element that references a catalog holding a recording, a `qti-card` of `support` `spoken`, the catalog's
  only one, holding exactly one `qti-card-entry` of `data-reading-type` `computer-read-aloud` whose content is one
  or more `qti-file-href`s, each a file of the package (a package path, never a remote URL) of an `audio/` media
  type, formats of one recording ("use the mime-type attribute to differentiate between the file types, where the
  delivery system determines which file type is most appropriate", section 3.7.10); or **voiced** (`VoicedPart`),
  every other part, read by `read` into the script the host records by its key. Each law is stated over its arm:
  the English, Sayable and Stated laws judge a voiced part's text and the findings of how a computer reads words
  (a formula's `alttext`, a printed variable, a second text, a script, a language, a slot, an option, a picture's
  alternative) are dropped inside a recorded part; the new Recorded law (`recorded`, `#plate/speech/qc.ts`) holds
  that each element whose catalog holds a recording says exactly one part, its whole said content: such an element
  ends a run as a block does and, holding a block and being no part of its own, is read whole as a referencing
  `figure` is (reading `read-aloud-controls`), and one that stands inside a part said whole or a run of other words,
  holds more than one part, or stands inside another such element (two recordings for one part) is refused, its
  parts left voiced. A silenced element says nothing and is no refusal. The dialect law keeps refusing every other
  card for speech, a `spoken` card holding text for a speech engine (`qti-html-content`), one for another reading
  type, one naming a remote or a non-audio file, two in one catalog, and a `data-reading-type` anywhere else. The
  publish law asks the host for a voiced sentence's recording alone; a recorded part's recording is the package's
  own file, which the page plays at the address the configuration's `assets` gives it (`<Item>` refuses a page that
  reads aloud and names a recorded file `assets` gives none, `AssetMissing`), one `source` for each format, its
  control named and placed as every part's. This amends reading `read-aloud-controls`, whose 2026-11-30 cutover
  (lane RA-QC) refused every catalog card for speech as dialect. This binds plate's read-aloud and ledger's said
  sentences, which hold a voiced sentence's key alone. This is not a case of documents in conflict. (Stated
  2026-12-09 by lane QC-SPOKEN, on Bjorn's ruling as relayed. Amended the same day by reading `baked-audio-only`:
  no part is voiced, so each is carded or silenced; a recording is one `audio/webm` file named by its SHA-256; and
  the English and Sayable laws are withdrawn with plate's word reading.)
- [`baked-audio-only`] **Every sound a candidate hears is a package file the content names, played by one player
  through one resolver; a said part is either recorded by exactly one card or silenced, never both; and a Media
  interaction's source is such a file.** Bjorn ruled on 2026-12-09 (relayed by alphatest through the coordinator):
  "No just-in-time or real-time voiceover anywhere. Every sound a student hears is a pre-existing media link baked
  into the content," and "The explicit play button and the read-aloud accommodation use exactly the same audio,
  through one resolver: part -> catalog -> spoken card -> file"; and, on Media (with alphatest's reading, which the
  coordinator adopted): one resolver takes a digest reference, from a spoken card or from a Media interaction's
  source, and returns its signed address, and one player module plays both. So:
  - **Carded** (`carded`): each said part the page shows is read by exactly one recorded `spoken` card (reading
    `read-aloud-recorded-cards`) or silenced by `data-qti-suppress-tts` `computer-read-aloud` or `all`
    (implementation guide 5.2.1.9). A part with neither, a carded element that is silenced as well, and a recorded
    card no said part reads (an orphan) are refused.
  - **One file a card**: a recorded card's one `qti-card-entry` holds exactly one `qti-file-href` of `mime-type`
    `audio/webm`, a package path whose file name is `<sha256>.webm`, the SHA-256 of the file's bytes in lowercase
    hex (`media/<sha256>.webm`). Any other spoken card stays dialect.
  - **Dialect, an allowlist**: the speech markup a document may write is `data-qti-suppress-tts` and a recorded
    card's `support="spoken"` and `data-reading-type="computer-read-aloud"`. Every other piece of speech markup
    is refused: an SSML element, any `data-ssml` (pronunciation guidance for a computer voice, implementation
    guide 5.2.1.8, which no longer exists), `data-tts-*`, `data-audio-*`, `delivery-mode`, `data-speech`,
    `tts-audio` ids and files, PLS lexicons, and any other speech card.
  - **Media** (`media`): QTI 3.0.1 keeps a Media interaction's own media (information model 5.92: its `object` or
    its HTML5 `audio` or `video` with `source`s), and plate keeps that model. Each `source` of its `audio` or
    `video`, and its `object`'s `data`, must be a package path whose file name is `<sha256>` with its extension
    (`media/<sha256>.<ext>`); any other is refused. The file is addressed through the same `assets` lookup as a
    card's (`#plate/speech/spoken.ts`), signed by the host (ledger's `Host.mediaUrlOf`).
  - **The resolver** gives a file's one signed address; a file `assets` gives no address, or withholds, fails the
    page (`AssetMissing`, `RubricAssetMissing`), and nothing falls back: a recorded card's file, a Media's source
    and track, and any other media element's alike.
  - **One player** (`#plate/ui/player/player.tsx`) is the only module that draws an `audio` or a `video`: a
    Media's, handed to it as data (`PlayedMedia`, `#plate/ui/item/played.ts`), a said part's recorded card, and
    every other media element of the content, which the content walk hands it the same way (`Played`). It never
    writes `autoplay` and starts nothing by itself (reading `media-starts-at-a-press`). The lint rule `workspace/one-player` holds every other module of plate to no sounding
    global and no media element.
  - **Fail closed** (Bjorn's decision D5 of 2026-12-09: "always fail closed, because the silent fallbacks are the
    thing that kills everything else"): for a candidate who reads aloud, a document read-aloud refuses fails the
    page (`ReadAloudRefused`, `RubricReadAloudRefused`), never rendered silent.
  - The English, Sayable, Stated, Speech and `alike` laws are withdrawn, and with them reading
    `stated-reading-lifts-refusal` and reading `read-aloud-prose-shapes` and plate's word reading (`read`), since
    no computer voices a document's text. Each said part's recording is written at authoring, by metis's blueprint
    process (option M).
    This amends reading `read-aloud-recorded-cards`. This binds plate's read-aloud and Media and ledger's
    publication. This is not a case of documents in conflict. (Stated 2026-12-09 by lane QC-SPOKEN, on Bjorn's
    rulings as relayed.)

- [`hottext-take-back`] **A second press on a picked hottext takes it back, for one pick as for several; a hottext
  response with no pick is NULL.** The information model says a Hot Text's "candidate's task is to select one or
  more of the choices, up to a maximum of max-choices" (5.66), "Like choiceInteraction", and never that a pick, once
  made, must stand; the implementation guide's own example shows a vendor's `data-deselection-allowed` on a
  `qti-hottext-interaction` (section 2.3.1), so whether a candidate may deselect is the delivery's to decide.
  Plate's Hot Text takes a pick back at a second press of the hottext, a click or Space on its control, as its
  several picks' checkboxes already do and as a Hotspot's image takes back a ringed area, and as AlphaTest's player
  does; a Choice's list and a Hotspot's list of areas, radio groups that ARIA's radio group pattern governs, keep
  their one pick, as AlphaTest's list does (`PressAgain`, `#plate/ui/picks/picks-group.tsx`). One pick taken back
  leaves the response with no value: the island writes none, so the posted response is NULL, which "Empty
  containers and empty strings are always treated as NULL values" (section 4, item variables) makes the same
  value as AlphaTest's posted `[""]`, an empty string: under `qti-is-null` both are NULL, and a response
  processing that guards on it, or matches the correct response, or maps the response through a mapping whose
  `default-value` stands for no entry, scores the two alike. This binds plate's Hot Text island alone: pantry
  stores no response. This is not a case of documents in conflict. (Stated 2026-12-10 by lane PLATE-UX.)

- [`media-starts-at-a-press`] **A media plays only at the candidate's press: plate reads a content `audio`'s or
  `video`'s `autoplay` and a Media interaction's `autostart="true"` as nothing, accepting both as valid QTI.** Bjorn
  wants no sound a child did not ask for, and AlphaTest's player never starts a media by itself: its content audio
  sounds only at "Play the recording". The XSD declares an optional `autoplay` on `audio` and `video`, and HTML says of
  it that the user agent "will automatically begin playback", while urging authors to use it "rather than using
  script to trigger automatic playback, as this allows the user to override the automatic playback when it is not
  desired" and "to consider not using the automatic playback behavior at all"; a user agent may decline it (HTML's
  "allowed to play"). The information model says `autostart` "determines if the media object should begin as soon as
  the candidate starts the attempt (true) or if the media object should be started under the control of the
  candidate (false)" (5.92.1), a "should", where of `max-plays` it says "must" (5.92.3). So plate's delivery
  declines automatic playback, always: the one player (`#plate/ui/player/player.tsx`) has no way to start a media by
  itself, no `autoplay` it writes, no `autostart` it is handed and no `play()` but at the candidate's press of its
  control; plate's Media model holds no `autostart` (`#plate/interactions/media.ts`), the shell's HTML table holds no
  `autoplay` (`#plate/ui/item/html.ts`), and the lint rule `workspace/no-autoplay` holds every module of plate, the
  player among them, to no `autoplay` attribute, prop, key or property. Neither attribute is refused: each is valid
  QTI that the store keeps as written and round-trips, and refusing it would be a limit reading `nothing-valid-refused`
  does not license, since the store can hold it and only delivery declines it; nothing the author wrote is lost, as
  the media still plays at a press, and every play `min-plays` and `max-plays` count is one the candidate began, so
  no autostart spends a play before the child attends. This is a stated delivery behaviour that both documents
  permit, not a fallback: no path of plate's ever starts a media by itself, whatever the browser allows. Chosen by
  Gemini 4 Neon at the coordinator's direction over a refusal at upload, with Bjorn asleep. This binds plate, which
  delivers; pantry stores `autoplay` and `autostart` as written. This is not a case of documents in conflict. (Stated
  2026-12-10 by lane PLATE-UX.)

## AfA PNP features a profile does not state

- [`afa-pnp-unstated`] **A feature a PNP neither assigns nor names in a set is unstated: neither prohibited nor
  permitted, and written as nothing.** The profile XSD makes every feature of `AccessForAllPNPDType` optional
  (`minOccurs="0"`), and the guide says the sets "are containers that list which supports are part of the set" (IG
  §5.3) and that `prohibit-set` is "a set of supports that are specifically NOT available to the candidate" (IG
  §5.3.3). So a support is prohibited only where `prohibit-set` lists it, and one the profile writes no element of
  and no set lists is a support the profile says nothing about. `@qti-pie/afa-pnp` models each feature's listing
  as `unstated`, `prohibited` or `permitted` (`Listing`, `packages/afa-pnp/src/model.ts`), a permitted one always
  stating something: its element assigned, or an activating set naming it, or both (`Permitted`, its `assigned`
  the closed union `assigned` or `unassigned`). The reader reads an unlisted feature as `unstated`, the canonical
  writer writes no element and no set entry for it, `pnpSupportsOf` gives it the state `unstated`, and
  `profileStating` builds a profile from only the features a host states, every other one `unstated`. This binds
  `@qti-pie/afa-pnp` and every host that builds a profile. This is not a case of documents in conflict. (Stated
  2026-12-09, lane AFA-STATED.)

## Attributes the player shows

- [`shown-attributes-said`] **The text a player shows from an attribute QTI 3.0.1 declares is said: an inline
  choice interaction's `data-prompt` and a match interaction's `data-first-column-header` are said as an `img`'s
  `alt` is, in the part their interaction's words belong to, carried by that part's spoken card or silenced by
  `data-qti-suppress-tts`; `data-ssml` is refused by name; and a `"` in a value is refused under its own rule, not as
  markup.** The schema declares `data-prompt` (`xs:normalizedString`) on `InlineChoiceInteractionDType` and
  `data-first-column-header` (`xs:normalizedString`) on `MatchInteractionDType` (pantry's attribute inventory cites
  the lines), and QTI has no other markup for a drop-down's placeholder or a match table's header cell. QTI addresses
  a catalog to an element, never to one of its attributes: "A reference is made to the catalog using the attribute
  "data-catalog-idref" from within an element in the qti-item-body" (implementation guide 3.7.10.2), and "A catalog is
  referenced from a specific portion of the content body" (information model 5.28); and "any text or alternative
  text (including WAI-ARIA content) is by default expected to be read aloud" (implementation guide 5.2.1). So the
  attribute's text is part of its element's portion: the activation check `#plate/alpha/read-aloud-recorded.ts`
  reads a non-empty, unsilenced one as its interaction saying itself (`saidAttributes`), in the stem, recorded by
  the `audio-stem` card, where the interaction is not itself a label (an interaction naming a catalog of its own is a
  label the player draws no control for, refused as unplayable), and silenced by a `data-qti-suppress-tts` mark of
  `computer-read-aloud` or `all` on the interaction or around it. A converter either says the words in the stem's
  take or marks the interaction. The four attributes the player shows that QTI does not declare (a histogram's
  `data-x-axis-label` and `data-y-axis-label`, a graph's `data-line-ids` and `data-point-ids`) stay refused on any
  element, silenced or not, as `form-ambiguous` with the repair "remove it and write its words in the content":
  QTI says nothing of how a catalog or a silencing mark governs them. `data-ssml`, speech dialect under reading
  `baked-audio-only`, is refused before any rule of form reads its value, on any element of an item, a passage or
  the test, silenced or not, with the code `data-ssml-written` and the repair "remove data-ssml; the recorded card
  carries the speech". The rule that refused a `<`, `>` or `"` in a value as "markup" is split: a `"` is no markup
  and valid in any QTI string value, but the deployed serve delivers values unescaped, so the player ends a value at
  it and reads the rest as further attributes (rule `attribute-double-quote`: write the value without a straight
  double quote, as `“ ”` or `″`, or rephrase), and a `<` or `>` may end the tag or become shown text (rule
  `attribute-angle-bracket`: write it in words, as a symbol such as `≤`, or as `\lt` and `\gt` in a formula); both
  refuse their document as `form-ambiguous`, their rule and repair named in its `why`. Chosen by Gemini 4 Neon at the
  coordinator's direction, with Bjorn asleep, over a part kind addressed by the interaction's own catalog (which the
  deployed player plays no control for) and over a refusal of the attribute as unrecorded (which no QTI form could
  clear). This binds plate's AlphaTest activation check; plate's own said-part walk (`#plate/speech/said.ts`) is
  not amended here. This is not a case of documents in conflict. (Stated 2026-12-10 by lane SHOWN-ATTRS, on lane
  CARD-DERIVE's report.)

- [`shared-vocabulary-drawn`] **Every class QTI 3's shared vocabulary names in its section 1 keeps a label's play
  control drawn, but `qti-hidden`, `qti-visually-hidden` and `qti-header-hidden`, which hide content.** The
  Standardized Shared Vocabulary and CSS Classes document's section 1 names the classes an author may write, the
  general purpose ones (1.1) and every interaction's (1.2). Each lays content out or dresses it: alignment, indents,
  underline and italics, the layout grid, vertical writing, floats, text orientation, borders and a well, list
  styles, keyword emphasis, a choice's labels, orientation, stacking and hidden input control, input widths, an
  extended text's height and counter, an interaction's choices position, selection theming, a hot text's hidden
  input control and its unselected choices shown with "no visual indication" (1.2.6.3), which hides the selection
  indicator alone, and a tabular match. Three hide content: `qti-hidden` (`display: none`, 1.1.6.1),
  `qti-visually-hidden` (clipped to one pixel for assistive technology, 1.1.1.2), and `qti-header-hidden`, which
  hides a tabular match's header row (1.2.8.2). So the activation check `#plate/alpha/read-aloud-recorded.ts` keeps a
  label drawn under any class of the first kind (`vocabularyDrawn`), refuses one under a class of the second as
  unplayable, its `why` saying what the class hides (`hidingClasses`), and refuses one under any other class as one
  the player's own stylesheets may clip. Its suite walks every class section 1 names, read from the pinned rendering
  of the document plate's suite fetches, and holds each to one kind or the other, so no class of the vocabulary is
  refused as outside it. Section 2's utility classes (margins, padding, fixed heights and widths, display) are not
  the vocabulary an author's classes are drawn from, and a fixed height may let the control overflow onto other
  content, so they stay outside the list. This binds plate's AlphaTest activation check
  alone. This is not a case of documents in conflict. (Stated 2026-12-10 by lane
  SHOWN-ATTRS, on lane CARD-DERIVE's report of hot text held back by `qti-unselected-hidden`.)
