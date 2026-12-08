# CAT readings

How qti-pie reads CAT 1.0 where it is silent, ambiguous, or split between the Information Model (IM), the
Implementation Guide (IG) and QTI 3.0.1. Each entry is decided: its headline is the rule, its body the sources and
why. Each bears a slug, its permanent name, and is cited as CAT reading `cat-slug`. The entries carry no numbers: these
readings join the repository's register ([spec-readings.md](../spec-readings.md)) when code lands, each taking its slug
with it ([open-questions.md](open-questions.md)), and until then nothing cites them but this folder.

"Invalid" below means an engine answer that breaks CAT: the call's outcome is an incident of kind `invalid`
([engine-seam.md](engine-seam.md)), nothing of the answer is kept, and the engine failure policy follows (CAT reading
`cat-engine-failure`). "Not delivered" means pantry's `AdaptiveRefusal` or the delivery level's `DeliveredTest` holds
the test back: pantry still stores it as written ([resources.md](resources.md)).

## The documents and the roles

- [`cat-documents`] **The IM's classes and multiplicities are the data; the IG's rules are the semantics of that data;
  the documents' status is no question.** The IM (Candidate Final, dated 2021-02-01) and the IG (Candidate Final
  Public, November 2020) are followed as they stand. The IG names the IM and the binding its normative documents
  (IG §1.6.1) and says "Everything else in this specification is normative" except what is marked non-normative,
  examples and notes (IG §1.6.3), so the IG's App. A and App. B (both "non-normative") bind nothing. Where the two
  conflict, the IM decides what a value is (its class, attributes, multiplicities, vocabularies), and the IG decides
  what a platform does with it; every conflict found is decided by an entry of its own here, never by this rule alone.
  The IM forbids "should" in a document that defines an information model (IM §1.2) and still uses it (IM §5.2.3,
  §7.1.1.3, §7.1.12.4): qti-pie does what each such "should" says, so the conflict decides nothing.

- [`cat-binding-out-of-scope`] **The REST/JSON binding is reference only, and the IG's binding words are read as the IM
  concepts they stand for.** The operator's ruling (2026-12-08): only the semantics and the IM matter. The IG speaks in
  the binding's terms throughout: endpoints (`POST {prefix}/sections`), HTTP statuses ("400 Bad Request",
  "404 Not Found"), JSON types ("Array of String", "null"), OAuth flows and scopes (IG §5). qti-pie reads an endpoint as
  its IM operation, an HTTP status as the `imsx_StatusInfo` the IM pairs with it (IM §7.3.9: `invaliddata` with 400,
  `unknownobject` with 404, `server_busy` with 429, `unauthorisedrequest` with 401, `forbidden` with 403,
  `internal_server_error` with 500), a JSON array as a multiplicity, and "omitted, null or empty" as an absent value.
  Authentication and the wire are an adapter's ([engine-seam.md](engine-seam.md)); README's scope note is the whole of
  what qti-pie says about them. The IG's listing of an assessment result's JSON fields (IG §4.3.3) is the binding's too,
  and where it differs from the IM's classes the classes govern: `contextVariables` is no attribute (CAT reading
  `cat-context-variables`); `candidateResponse`, "Conditionally required" there, is [1] (IM §7.1.12.6), a NULL
  response being one with no value (IM §7.1.2.1); a "Conditionally required" `baseType` is present exactly when the
  cardinality is not `record` (CAT reading `cat-value-forms`); `choiceSequence`, "Array of String", is one sequence of
  identifiers (CAT reading `cat-maximal-report`); the numeric bounds, "Float" there, are `Double` (IM §7.1.9.7–9);
  `view`, "String", is any number of `ViewEnum` terms (IM §7.1.9.4).

- [`cat-roles`] **qti-pie is the consumer; the engine is the provider; the engine's internals are metis's.** The IM's
  service has a consumer, the Test Delivery System, and a provider, the CAT engine, treated as "a 'black box'"
  (IM §3, §4.2). qti-pie implements the consumer side of all six operations exactly. The provider is reached through
  the seam: metis's policy in process first, an adapter to a remote engine later. Selection, stopping, scoring, the
  section configuration's format, outcome naming, and whether the engine keeps state are the provider's (IG App. A.2,
  non-normative, describes both stateful and stateless engines; qti-pie serves either). This folder specifies the
  seam's contract and never the engine.

## Content: the adaptive section in a test

- [`cat-adaptive-section`] **An adaptive section is a section holding `qti-adaptive-selection`; its pool is its own item
  refs; it is delivered only at the top of its part, with no section, section ref or include inside it.** QTI 3.0.1
  adds `qti-adaptive-selection` to a section (§4.2.13, §5.3), its XSD as the alternative to `qti-selection` and
  `qti-ordering` (`AssessmentSectionDType`: a choice of the one or the sequence of the two), which the IG restates
  (IG §2.1: "EITHER ... OR ..., but not both"). The section's item refs "are the items in the 'item pool'" (IG §2.1).
  QTI 3.0.1 §5.3 leaves "implementation issues that MUST be addressed to ensure consistent behavior with other QTI
  features such as Selection, Ordering, Branching" to CAT, and the IG addresses them: "An adaptive section must not
  have nested subsections and cannot be nested in another QTI assessment section ... must be one of the top-level
  sections in the QTI test part containing it, and must specify all the items in the item pool directly" (IG §2.3).
  The XSD admits both nestings, so a test that breaks the rule is valid QTI that CAT forbids: pantry stores it and
  does not deliver it (`AdaptiveRefusal` causes `nestedSection`, `notTopLevel`). A section ref or an include inside an
  adaptive section is a nested section by another route and is refused the same way. A pool of no item refs (the XSD
  admits it) can never stage the one item a session needs (IG §4.2, "At least one item stage, consisting of at least
  one item"), so it is refused too (`emptyPool`). Each pool item is a member of the test as any item ref is
  (pantry's `TestMember`) and meets every clause the delivery level holds an item to, so "the item references in the
  QTI XML are resolvable to deliverable assessment items" (IG §2.2) holds by the existing clauses. The QTI 2.x syntax
  (`adaptiveItemSelection` inside `selection`, IG §2.1) is out of scope: qti-pie holds QTI 3.0.1 only.

- [`cat-engine-ref`] **The engine ref's href, as written, names the engine; qti-pie never reads, fetches or resolves
  what it points at.** QTI 3.0.1 says the href is "URI for the file that contains the data about the target adaptive
  engine" whose content "is proprietary" (§5.3.1); the IG says it is "Required. The URL prefix of the CAT engine service
  endpoints" (IG §2.2). Both make the href the engine's identity, and neither gives qti-pie anything to do with what
  it addresses: a file of proprietary data is the engine's, and an endpoint prefix is the binding's. So the
  deployment's roster states which hrefs name which engine (registry `CatEngineRef`), by the href's text exactly as
  written, and a section whose href no roster entry names is not registered (`UnrosteredEngine`). pantry still resolves
  the href as the file reference it reads every href as (reading `file-references`); the resolution plays no part
  here. The `identifier` attributes of the four ref elements carry no CAT meaning: nothing in CAT reads them.

- [`cat-config-files`] **The settings file is required, in the package, and handed to the engine as Base64 of its
  content; an external configuration file is not fetched, and its section is not delivered.** QTI 3.0.1 gives
  `qti-adaptive-settings-ref` the multiplicity [0..1] (§5.3.2); the IG says "Required" (IG §2.2, §4.1) and the IM gives
  `sectionConfiguration` the multiplicity [1] (IM §7.1.14.3). The IG and IM govern CAT's semantics, so a section with
  no settings ref is valid QTI that is not delivered (`noSettings`). "The content of the file ... base64-encoded"
  (IG §4.1) is, for a file pantry stores as media, its bytes; for a file pantry stores as a document (an XML file of a
  known kind), the document's canonical XML, the only text of it pantry keeps and the same infoset as the file.
  Base64 is "the Base64 variant specified by RFC 4648" (IG §1.5): its base64 alphabet with padding (RFC 4648 §4),
  written with no line breaks, which RFC 4648 adds only where a referring specification asks, since a
  `NormalizedString` holds none and one encoding serves every Base64 field. An href that resolves outside the package
  (reading `absolute-hrefs`) names a file qti-pie does not fetch: the IG allows it ("a configuration file URL which
  resolved to an external location", IG §2.6) but fetching at registration makes a section's configuration depend on a
  remote file's state at that moment, so such a section is not delivered (`configOutside`), a limit
  [open-questions.md](open-questions.md) offers to lift. A ref naming no entry of the package is refused as pantry
  refuses any dangling reference.

- [`cat-usagedata`] **The usage data file must be a QTI Usage Data document.** QTI 3.0.1 says the referenced file
  "conforms to the QTI Usage Data" (§5.3.3); the IG, "an XML file conforming to the 1EdTech QTI Usage Data model ...
  the file must conform to the Usage Data model" (IG §2.2); the IM, "Base64 encoded XML conforming to IMS QTI 3.0 Usage
  Date data model [QTI, 20c]" (IM §7.1.14.2). So an entry that is not a pantry document whose root is `ud:usageData` is
  refused (`usagedataNotUsageData`), and one that is is handed over as Base64 of its canonical XML. The vocabulary
  inside is the engine's (IG §2.2: "the glossary or vocabulary used for the Usage Data is not constrained").

- [`cat-metadata-file`] **The metadata file must be one QTI Metadata record: a `qtiMetadata` XML document or a JSON
  object with the IM's attribute names; the IG's non-normative JSON shape is not one.** The IM types
  `Section.qtiMetadata` as the structured class `QTIMetadata` [0..1] (IM §6.6.1, §7.1.14.1), whose eleven attributes
  (§7.1.11) are exactly QTI 3.0 Metadata's `QTIMetadataDType` (root `qtiMetadata`, namespace
  `http://www.imsglobal.org/xsd/imsqti_metadata_v3p0`, the same names and vocabularies, `externalmachine` in lower
  case). QTI 3.0.1 says the file "conforms to the QTI Metadata [QTI-MD-BIND-30]" (§5.3.4), the XML binding, and the
  IG's own glossary agrees ("A file containing item metadata using this qtiMetadata XML syntax can optionally be sent
  to the CAT engine in the Create Section request", IG §1.5); its §2.2 says "a JSON file ... Refer to Appendix C" (the
  IG's App. C is its revision history, and its App. B, "QTI Metadata JSON Binding", is "non-normative") and describes
  an object of `externalMetadata` and per-item `itemMetadata` arrays, which is not a `QTIMetadata`. qti-pie hands the
  engine the IM's class, so it accepts the file in either form that is one: an XML document valid against
  `QTIMetadataDType`, or a JSON object whose members are the IM's attribute names with the IM's value spaces
  (`toolName`, `toolVersion`, `toolVendor` at most 256 characters, IM §7.2.4). Any other file is refused
  (`metadataNotQtiMetadata`); accepting the IG's App. B shape is an open question.

- [`cat-score-declared`] **Every pool item declares `SCORE`, single and float, or its test is not delivered.** "The
  SCORE outcome variable must be declared in the item, with its value provided via a defaultValue/default-value element
  and/or computed by response processing" (IG §4.3.1), and every report must carry it for each item attempted. Any
  pool item may be staged and attempted, so a pool holding an item without the declaration cannot meet the minimal
  report: `scoreUndeclared`.

- [`cat-required-fixed`] **`required` and `fixed` mean nothing in an adaptive section.** Both govern a parent's
  selection and ordering (QTI 3.0.1 §5.6.2, §5.6.3 on an item ref, §4.2.2, §4.2.3 on a section; selection §5.129,
  ordering §5.98), which an adaptive section cannot hold (the XSD's choice), and the engine is "delegate[d] item
  selection and item ordering in that section" (IG §2). So `required` or `fixed` on a pool item ref constrains nothing
  and is not refused, and the delivery level's clause that no shuffled section's ref is fixed does not reach an adaptive
  section. On the adaptive section itself they are equally inert: its parent is a test part, which neither selects nor
  orders.

- [`cat-branch-precondition`] **Branch rules and preconditions on pool item refs, and branch rules targeting them, are
  ignored, never refused.** "Though branch rules and preconditions are normally allowed in linear test parts, they are
  not allowed on items in adaptive sections. A delivery engine should ignore any branch rules and preconditions on
  items in adaptive sections. Branch rules which target items in an adaptive section are also not permitted, and such
  branch rules should also be ignored. Branch rules and preconditions are still allowed on the adaptive sections
  themselves" (IG §2.3). So they do not count toward the delivery level's "neither branches nor conditions" limit, and
  when branching is delivered, a rule targeting a pool item is skipped as if absent. Rules on the adaptive section
  itself and rules elsewhere remain under the delivery level's existing limits (readings `test-pre-conditions` and
  `branch-rule-targets` govern them when delivered).

- [`cat-linear-individual`] **An adaptive section is delivered only in a linear part of individual submission.** The
  IG allows nonlinear parts ("feasible, and is allowed") and simultaneous submission (with its own altered flow) but
  recommends linear ("it is recommended that test parts containing adaptive sections be linear test parts"), and
  says nonlinear CAT "is not generally supported by CAT engines" (IG §2.3, §2.4). qti-pie delivers the recommended
  form: a test holding an adaptive section in a nonlinear or simultaneous part is valid content the delivery level
  does not deliver (`DeliveredTest`), a stated limit lifted by the runtime that delivers it
  ([open-questions.md](open-questions.md)).

## Registration and the pool

- [`cat-registration`] **Registering a test's adaptive sections is an application's act on a published test: one
  registration per adaptive section, which every sitting of the test uses.** "When a QTI assessment test containing
  adaptive sections is registered on a ... platform, the platform should use the Create Section endpoint" (IG §2.2),
  "typically ... when the assessment test is first deployed ... or first scheduled for delivery" (IG §2). Publication
  is sealed and calls nothing, so registration is a later act of its own: the application asks qti-pie to register a
  delivered test's adaptive sections, and each gets a `createSection` and a `getSection`. The IM's use case triggers
  initialization when the test driver "encounters 'adaptive callout' within content package" (IM §2.1): that names
  what prompts it, the adaptive section, and the IG's "typically" names no single moment, so the application's act
  meets both. An adaptive section is named
  by its package, its test's path and its identifier (identifiers are unique within a test, QTI 3.0.1 §4.2.1), so a
  section file two tests reference is registered once for each test. A registration lives until it ends (a later
  `endSection` by the application, or a failure); a new one may follow it.

- [`cat-pool-agreement`] **No candidate session opens on a registration until a `getSection` has returned exactly the
  pool's item identifiers, as a set.** "The list of items contained in the Item Pool must be determined and the CAT
  engine's version of the Item Pool and the list of assessment item references in the QTI XML for the adaptive section
  must be in agreement" (IG §2.2); `getSection` is "recommended ... to verify that the item pool, as configured by the
  CAT engine, corresponds exactly to the list of items in the QTI XML source" (IM §5.2.2, IG §3.2). The "must" binds
  the platform, and verifying is the only way a platform can know it holds, so qti-pie verifies before any session.
  "Exactly" is set equality: a pool has no order (the engine stages in its own), and an identifier listed twice in a
  pool is no pool, so an `ItemSet` with a repeated identifier is invalid. A read that disagrees is recorded and leaves
  the registration unusable for sessions until a later read agrees.

- [`cat-item-identifiers`] **An item's LUID is its item ref's identifier, which is its item's identifier.** The IM: an
  `ItemResult`'s identifier "is the identifier used to refer to the item in the test (see assessmentItemRef)"
  (IM §7.1.5.1); stage identifiers "should be the GUIDs that have been assigned to AssessmentItems" (IM §7.1.6.1,
  §7.1.8.1). pantry's law "Item ref identifier" makes a ref's identifier its item's, so both readings name the same
  string. The instanced forms `identifier.1`, `identifier.2` (IG §4.3.1) never arise: qti-pie instances nothing
  (CAT reading `cat-repeats`).

- [`cat-luid`] **An engine's own LUIDs are opaque strings compared exactly, unique per engine across its sections and
  sessions; a LUID naming a QTI object is a QTI identifier.** The IM derives `LUID` from `NCName` yet says "The form of
  the LUID is unrestricted" and that it "must be unique for the set of Section and Session interactions between the
  consumer and the CAT Engine" (IM §7.2.2). The explicit sentence governs the identifiers an engine mints
  (`sectionIdentifier`, `sessionIdentifier`): any non-empty string, never parsed, compared by code points, at most
  503 UTF-8 bytes (the QTI identifier's key bound, reading `key-text-length`; a longer one is invalid, a limit lifted by
  keying on a digest). A LUID that names a QTI object (an item, a variable, a record field, the test) is that object's
  QTI identifier, the derivation from `NCName` holding where QTI already holds it. Uniqueness is the engine's
  obligation and qti-pie's check: one engine (as the roster names it) never hands out the same identifier twice, for a
  section or a session, and an answer that would is invalid.

- [`cat-get-section-section`] **The section `getSection` returns is checked for its shape and recorded by digest,
  never compared with what was sent.** "A CAT engine is not required to retain the exact parameters from the original
  Create Section request ... in effect, Get Section returns a description of the section as actually deployed"
  (IG §3.2). Only the pool must agree (CAT reading `cat-pool-agreement`).

## The operations

- [`cat-all-parameters`] **Out parameters are present on success except where CAT makes them optional, and an absent
  `nextItems` is the session's end.** The IM says "All parameters are mandatory" (IM §6), yet the IG makes
  `sessionState` and the returned `assessmentResult` optional and reads an omitted `nextItems` as session end (IG §3.3,
  §3.4, §4.2), and `NextItemSet.itemIdentifiers` is [1..unbounded] (IM §7.1.8.1), so an empty stage is no stage. qti-pie
  reads: on success, `createSection` returns `sectionIdentifier`; `getSection` returns `items` and `section`;
  `createSession` returns `sessionIdentifier` and a `nextItems` of at least one item, and may return `sessionState`;
  `submitResults` may return `nextItems`, `assessmentResult` and `sessionState`, an absent `nextItems` (or one the IG's
  end forms spell, CAT reading `cat-session-end`) ending the session. An answer whose status is not success carries
  no out parameter qti-pie reads.

- [`cat-one-outstanding`] **One outstanding request per candidate session, and per registration.** "The CAT Service
  consists of a set of synchronous message exchanges ... a consumer can only have one outstanding request with a CAT
  Engine", while "a CAT Engine will be expected to support concurrent requests (perhaps hundreds to thousands) from
  many consumers" (IM §4.4). Read as one outstanding request per whole platform, the first sentence would serialize
  every candidate; the second shows a consumer is the party of one exchange sequence. So qti-pie never sends a
  candidate session's request while another of that session awaits its answer, nor a registration's while another of
  that registration does; sessions and registrations proceed concurrently.

- [`cat-not-idempotent`] **A request that creates or advances is claimed before it is sent, sent again only after an
  outcome that shows it did not act, and never after an unknown one.** `createSection` "is NOT idempotent"
  (IM §5.2.1) "and should not be repeated, once it has succeeded" (IG §3.1). `createSession` creates a session and
  `submitResults` advances one (its state may count a stage once), so qti-pie treats both the same way. Each is
  recorded as a request before it is sent, in a write of its own, so a crash after sending leaves a request with no
  answer rather than no trace. An outcome shows the request did not act where the seam reports it never left
  (`notSent`) or the engine answered a failure: a failed exchange leaves "CAT Engine user session state ... returned to
  state prior to invocation" (IM §2.3, §2.4, the use cases' minimal guarantees), and a failed creation starts nothing
  (IM §2.1, §2.2). Of failures qti-pie repeats only those a repeat may cure: `server_busy` ("Retry at a later time",
  IM §7.3.9) and `unauthorisedrequest` (refused before processing, cured by authenticating again); any other failure
  is final (CAT reading `cat-engine-failure`), and repeating more of them is an open question. An unknown outcome (no
  answer) may be a success, so its request is never sent again: its registration or session is abandoned.
  `getSection` is a read and may be repeated freely; `endSection` and `endSession` "should not be repeated once [they
  have] succeeded" (IG §3.6) and are repeated only while their outcome is unknown, an `unknownobject` answer to a
  repeat reading as already ended.

- [`cat-session-scope`] **A candidate session is one candidate's passage through one adaptive section in one
  sitting.** The IM's glossary calls a session "The period in which the candidate is taking the test", but its
  operations create a session in a section (IM §5.3.1: "the Section ... to which this new Session is to be
  assigned"), and the IG creates it "when each candidate enters the adaptive section" (IG §3.3), "once per candidate"
  (IM §5.3). So a sitting opens at most one session per adaptive section of its test, keyed by the sitting and the
  section. A learner who sits the test again opens a new session in the new sitting: "once per candidate" forbids a
  second session in one passage, not a second passage, as the IG's own glossary says ("a candidate may have multiple
  sessions with the test or section, as when a candidate 'retakes' a test", IG §1.5), and an engine knows a candidate
  only through what a session carries (CAT reading `cat-pnp-demographics-prior`).

- [`cat-end-operations`] **`endSession` only aborts a session the engine has not ended; `endSection` only retires a
  registration the application retires; neither is called in the normal course.** The IM's typical sequence ends every
  session and section (IM §4.4: "Once there ae no more Items to be presented the Test Delivery System deletes the
  Session ... Once all of the exminees have completed the adaptive Section, the Test Delivery System deletes the
  Section"), and its use case of termination is triggered when "No more items are available to present" (IM §2.4),
  but the sequence is "typical" and the use case says when termination may happen, not that it must; the IG states the
  rule: "Generally, it is not necessary for a delivery
  engine to make this request and under normal circumstances it should not be used ... provided ... so that an
  assessment platform or delivery engine can indicate to the CAT engine that a candidate session should be aborted,
  exceptionally" (IG §3.5), and the same of `endSection` (IG §3.6). After the engine ends a session, "the
  sessionIdentifier becomes invalid and no further requests should be made" (IG §4.2), so an engine-ended session is
  never sent `endSession`. qti-pie sends `endSession` when a part ends with the session open (CAT reading
  `cat-part-end`) and under the failure policy, and `endSection` when the application retires a registration.

## Stages

- [`cat-stage-order`] **A stage's items are presented in its order, from its first.** "The items listed for the stage
  must be presented to the candidate in order ... If N items from the list are presented to the candidate, they must
  be the first N items" (IG §4.2), read over the effective stage (CAT reading `cat-repeats`).

- [`cat-stage-length`] **qti-pie presents N items of a stage, N being `stageLength` where it is at least 1 (but no more
  than the effective stage holds) and the whole effective stage otherwise, then submits.** The IM calls `stageLength`
  "The (minimum) number of items the CAT Engine can present before requesting next items" (IM §7.1.8.2); the IG, "A
  hint ... Delivery engines are not required to use this hint, and may submit results for more or less items ... It
  must be less than or equal to the itemIdentifiers list length" (IG §4.2). Presenting exactly `stageLength` items
  meets both: it is the hint, and it is the minimum. With no `stageLength`, or 0 in a stage that is not an end ("May be
  omitted, null, or zero in a session-end indication"), nothing bounds the stage below its length, and qti-pie
  presents it whole. A `stageLength` greater than the list's length is invalid.

- [`cat-repeats`] **No item is instanced or presented twice; a stage's effective items are its items not yet presented,
  each at its first listing; a stage with no effective item is invalid.** The IG lets an engine stage an item more than
  once and asks a delivery engine to instance it, but "support of multiple selection of items and instancing in
  adaptive sections is not required for conformance" (IG §4.2); pantry's tests name an item document once, and
  qti-pie instances nothing. So the effective stage is the list with every item already presented in the session, and
  every later listing of an item listed earlier in the same stage, removed; an item staged before but never presented
  is effective again. "It is an error for a CAT engine to return a stage which contains only items which the
  candidate has previously skipped or to which the candidate has previously responded ... such items may be included
  ... provided they are accompanied by at least one new item. How a delivery engine should present such items is
  beyond the scope of this specification" (IG §4.2). In a linear individual part every presented item was responded
  to or skipped by the time a stage arrives, so an empty effective stage is exactly the IG's error, and qti-pie's way
  to present a repeated item is not to. The IG's exception, "unless the item or items in question are template items
  and may be instanced", never arises: a pool item has no template processing (the delivery level's clause, "Pool item
  a member"), and qti-pie instances nothing.

- [`cat-session-end`] **A session ends when `submitResults` returns no stage: `nextItems` absent, empty, or with no
  item identifiers and a `stageLength` absent or 0; no `sessionState` may come with it; `createSession` cannot end
  one.** "The CAT engine indicates that the candidate session has ended by omitting the nextItems property ... or by
  giving it a null or empty value. A CAT engine may also indicate session-end by making itemIdentifiers null or empty,
  and setting stageLength to null or zero. At session-end, sessionState must also be null, empty, or omitted"
  (IG §4.2). A non-empty `sessionState` at the end, or an empty item list with a positive `stageLength`, is invalid.
  `createSession`'s `nextItems` is "Required" (IG §3.3) and a session "must consist, minimally, of ... one Create
  Session request returning at minimum a one-item stage" (IG §4.2), so a `createSession` answer with no item is
  invalid. "Zero items indicates implicit end of sectiontest" (IM §2.3) is the same end.

- [`cat-session-state`] **`sessionState` is opaque: kept verbatim, returned in the next `submitResults` exactly, and
  never decoded.** "If present, the value must be sent back to the CAT engine by the assessment platform in the
  request body of the next Submit Results request" (IG §3.3, §3.4); "the responsibility of ensuring that requests with
  sessionStates are sent in the correct sequence falls on assessment platforms" (IG §3.4). It is a `NormalizedString`
  holding Base64 "in general ... a proprietary format" (IM §7.2.3): one holding a carriage return, line feed or tab is
  invalid; its Base64 is never checked, since qti-pie never decodes it. The state sent with submission s is the one the
  answer to the request before it returned, or none if that answer carried none.

## The flow

- [`cat-flow`] **A session opens when its candidate reaches the section, and a submission follows the close of the
  stage's Nth item.** `createSession` is made "when each candidate enters the adaptive section" (IG §3.3): when the
  candidate moves on from the last member before the section, or enters a part whose first section it is. The IG's
  individual flow (IG §2.4): the attempt ends, response and outcome processing run, then "Possibly, the delivery engine
  invokes the Submit Results endpoint ... If there remain unpresented items in the stage, this step may be deferred
  until there are no more unpresented items, or the delivery engine opts to proceed to the next stage"; then the item
  is submitted, "The delivery engine adds the new items ... to the end of the section", and presents the next. qti-pie
  submits when the candidate moves on from the stage's Nth presented item (CAT reading `cat-stage-length`), once every
  item it reports is processed (CAT reading `cat-processed-before-submit`): the item is closed by the move (reading
  `linear-individual-move-on-closes`), so its last attempt is final, and an item allowing several attempts is reported
  once, closed. Resuming a suspended sitting calls no engine: the ledger holds the current stage and what is presented.

- [`cat-processed-before-submit`] **A submission is claimed only once every item it reports has its closing attempt
  processed; while one awaits an evaluation, the candidate waits.** "The delivery engine runs Response and Outcome
  processing ... The results sent to the CAT engine include the values set in the Step 2 processing" (IG §2.4), and
  the minimal report's `SCORE` is the value "computed by response processing" (IG §4.3.1). An item's response
  processing may wait for the value of a recorded custom operator (the ledger's `ApplicationDemand`, answered by an
  `OperatorEvaluation`, asked again after a decline): its closing attempt stays `pendingResponseProcessing` (QTI
  Results Reporting, Table 2.7.7) until the write that processes it records a `ProcessedAttempt`. The IM's
  `SessionStatus` admits `pendingResponseProcessing` (IM §7.3.6), but sending it would hand the engine an item before
  the processing the IG's flow puts first, and the engine would choose a stage from a `SCORE` not yet computed. So a
  submission is claimed in the first write at which its stage's Nth item has closed and every closing attempt it
  reports is a `ProcessedAttempt` (a skip's default submission is processed as any attempt): the move on itself where
  every such attempt is processed, else the write that processes the last of them. Until then the candidate waits at
  the section as for an engine's answer: nothing of it is presented, and the part's clock runs (CAT reading
  `cat-engine-time`). A closing submission at a part's end waits the same way (CAT reading `cat-part-end`). So no
  report qti-pie sends holds an item whose status is not `final`. Refusing pool items whose processing may await an
  evaluation, instead, is an open question ([open-questions.md](open-questions.md)).

- [`cat-processing-order`] **Response and outcome processing run before `submitResults`, and outcome processing runs
  once more after the engine's outcomes are merged.** "The delivery engine runs Response and Outcome processing ...
  The results sent to the CAT engine include the values set in the Step 2 processing" (IG §2.4), so the run after the
  closing attempt is the one reading `test-delivery` already makes. Then "Subsequent processing in the delivery engine,
  such as ... outcome processing ... may refer to the outcome variables reported by the CAT engine" (IG §4.3.2): qti-pie
  runs the test's outcome processing again in the write that records the engine's answer, so test outcomes that read
  engine-fed variables hold the engine's latest values, including after the session's last answer, which no further
  item close would follow. This amends reading `test-delivery` (outcome processing once after each submission): an
  engine's answer is a submission's second event. The ledger stores a run only once its sitting has ended (reading
  `outcome-once-at-sitting-end`), exact while no reader sees a test outcome mid-test; a report is now such a reader,
  and it carries the test's outcomes as one run at its claim gives them, which is what the runs after each submission
  and each answer leave, every run being a function of the item sessions and the engine's latest values (CAT reading
  `cat-engine-value-in-force`). Not running it leaves a test's final outcomes one answer behind; that
  alternative is in [open-questions.md](open-questions.md).

- [`cat-part-end`] **When a part ends with a session open, every closed item not yet reported is reported in a closing
  submission, no stage is taken after the end, and the session is aborted unless the engine ended it.** The part's end
  closes its presented items (reading `part-end-closes`), and the IG's minimal session ends with a submission whose
  answer is the end (IG §4.2). qti-pie makes a closing `submitResults` when any presented item's closing attempt is
  unreported, once every such attempt is processed (CAT reading `cat-processed-before-submit`), merges its outcomes,
  records no stage from its answer (the part admits no presentation), and sends `endSession` unless that answer was
  the end. A part that ends while a submission awaits its answer is the same: the answer's outcomes are kept, its stage
  is not, and the session is aborted.

- [`cat-engine-time`] **Time spent waiting for the engine is the candidate's time in the part.** CAT is silent on time.
  The candidate is in the part while the engine answers, and QTI's time limits are of the candidate's time in a scope
  (QTI 3.0.1 §7.40, TimeLimits): qti-pie's part clock runs on, as it does while a page loads.

## Membership and the report

- [`cat-selected-presented`] **An adaptive section's selected items are the items it presents; an item staged and
  never presented is not selected.** The IM: "When a test result is given the following item results must relate only
  to items that were selected for presentation ... all items selected for presentation should be reported"
  (IM §7.1.1.3). The IG lets a platform leave unpresented stage items out: they "should either not be included in the
  Assessment Result, or (if included) should have a sequenceIndex of 0" (IG §4.3.1). The engine proposes a stage and
  the platform decides how much of it to present (CAT reading `cat-stage-length`), so selection completes at
  presentation: an item becomes a member of the sitting, with an item session and a place, when it is presented. An
  item staged and not presented has no session, counts in no QTI selection expression (`qti-number-selected` and the
  like), and is in no report; it may still be presented from a later stage. This keeps a linear part's laws whole
  (every member before a presented one was presented), and qti-pie never sends a `sequenceIndex` of 0: the maximal
  report's "items not presented to the candidate should have a sequenceIndex of 0" (IG §4.3.1) is the IG's second
  arm, which qti-pie does not take.

- [`cat-sequence-index`] **`sequenceIndex` is the item's position in the candidate's instance of the test, counting
  selected items in the sitting's order from 1, an adaptive section's items in the order presented.** "For item results
  that are reported as part of a test, this attribute must be used to indicate the position of the item within the
  specific instance of the test. The first item of the first part of the test is defined to have sequence index 1"
  (IM §7.1.5.2). The IG's "position of the item in the presentation sequence" (IG §4.3.1) agrees in a linear part,
  where presentation follows order. An adaptive section occupies its place in the test's order, its selected items in
  presentation order within it, so an item's position is fixed once it is presented and never changes.

- [`cat-maximal-report`] **qti-pie always sends a maximal report: every selected item of the section with the current
  values of its declared and built-in response, template and outcome variables, and a test result with the test's
  declared outcomes and the outcomes this engine set; nothing another engine set; no context.** "An assessment platform
  should make maximal results reports unless it recognizes the particular CAT engine" (IG §4.3.1); qti-pie recognizes
  none, so every report is maximal, and "A platform must not include variables beyond those included in a maximal
  results report in any results report". The maximal report's parts (IG §4.3.1), as qti-pie reads them:
  - "all items in the adaptive section, including items not in the current stage" are its selected items (CAT reading
    `cat-selected-presented`), each an `ItemResult`;
  - "item-level context, template, response, and outcome variables": the IM's `ItemResult` holds response, template
    and outcome variables only, so context variables are not sent (CAT reading `cat-context-variables`); response
    variables carry `choiceSequence` where the bound interaction has `shuffle="true"` (IM §7.1.12.4, "should be
    reported"): one sequence of identifiers, sent as one `IdentifierList` (the attribute is [0..*], IM §7.1.12.4, and
    one list holds the sequence), every choice of the interaction in the order the candidate was shown it, a match
    interaction's two sets one after the other in document order; they carry no `correctResponse` (optional,
    IM §7.1.12.5, and no current value); `candidateComment` is never sent (the delivery level holds `allow-comment`
    false);
  - every variable sent carries its declaration's cardinality and base type, no base type for a record (IM §7.1.9.3,
    §7.1.12.3, §7.1.17.3), and its value in the form CAT reading `cat-value-forms` gives; an outcome carries its
    declaration's views ("must be copied to the report", IM §7.1.9.4) and its interpretation, long interpretation,
    normal maximum, normal minimum and mastery value where the declaration states them; an outcome an engine set and
    no declaration holds carries what that engine gave it;
  - "test-level context and outcome variables": the test's declared outcomes in a `TestResult` whose identifier is the
    test's and whose datestamp is the submission's instant, at the values one run of the test's outcome processing at
    the claim gives (CAT reading `cat-processing-order`); tests declare no response or template variables, and the
    IM's `TestResult` holds no context;
  - "other than outcome variables already set by other CAT engines": an outcome another engine owns (CAT reading
    `cat-outcome-merge`) is left out, at item and test level;
  - "item-level and test-level outcome variables previously reported in the candidate session by the CAT engine in
    question, even if not declared": every outcome this session's engine set and qti-pie kept, at its value in force.

  The IM's `Context` (`sourcedId`, `sessionIdentifiers`) is not a variable and is not sent: the engine knows the
  session by its identifier, and a candidate's `sourcedId` is personal data no rule asks for. A request's `context` is
  optional (IM §7.1.1.1 [0..1], IG §4.3), and the "should" of IM §7.1.3.2 and §7.1.16 (the system that creates a
  result "should assign a session identifier") says what a context's identifiers are when a system writes one; qti-pie
  writes none.

- [`cat-builtins`] **The three built-ins travel as QTI types them: `duration` and `numAttempts` as response variables,
  `completionStatus` as an outcome variable.** The IG lists "The built-in outcome variables duration, numAttempts, and
  completionStatus" (IG §4.3.1), but QTI declares the first two as response variables and the third as an outcome
  (reading `completion-status-name`). A duration is a number of seconds (reading `results-duration`).

- [`cat-skipped-item`] **A skipped item is reported `final`, with its built-ins and no declared response variable and no
  `SCORE`.** A skip, and an item closed unanswered by its part's end, is a default submission counted as an attempt
  (reading `linear-individual-move-on-closes`), so its `numAttempts` is 1. The IG says such items' `sessionStatus`
  "should be initial" (IG §4.3.1), but the IM's `initial` "can only be used to describe sessions for which the response
  variable numAttempts is 0" (IM §7.3.6): the IM's type governs and the IG's "should" yields, so the status is `final`
  (the values after response processing). The IG's "no response variables and no SCORE outcome variable" leaves out
  the item's declared response variables and `SCORE`; the built-ins stay, the minimal report requiring them of every
  presented item, and the item's other declared outcomes are sent at their values, as the maximal report requires.
  Its datestamp is the instant of the skip.

- [`cat-datestamps`] **An `ItemResult`'s datestamp is the instant its item closed; a `TestResult`'s is the
  submission's.** "The date stamp of when this result was recorded" (IM §7.1.5.3, §7.1.18.2): an item's values are
  those of its closing attempt as its processing left them, recorded at that attempt's instant (a skip's is the
  skip's), and the test's at the submission, each written as CAT reading `cat-primitive-types` writes a `DateTime`.
  An engine's datestamps are required and checked (IM [1]) and order its own results (CAT reading
  `cat-engine-outcomes`); qti-pie keeps none.

- [`cat-value-forms`] **A value's text is its lexical form in its base type, as a QTI results report writes it.**
  `Value.value` is a `NormalizedString` (IM §7.1.19.3) in the base type's space (IM §7.3.1): `boolean` `true`/`false`,
  `integer` and `float` decimal, `duration` seconds (reading `results-duration`), `point` two integers, `pair` and
  `directedPair` two identifiers, space separated, `identifier`, `string`, `uri` as written, `file` its name (reading
  `results-file-value`). A variable's own `baseType` is present exactly when its cardinality is not `record`: "This
  value is omitted only for variables with record cardinality" (IM §7.1.9.3, §7.1.12.3, §7.1.17.3), which the IG's
  "Conditionally required" (IG §4.3.3) restates. A record's values each carry `fieldIdentifier` and `baseType`
  (IM §7.1.19.1–2), and no other value does. A container with no value is NULL (IM §7.3.2), as is a variable with no
  `value`. An engine value outside its base type's space, a single variable with two values, a record field without
  its identifier, a non-record variable without a base type, or a record variable with one is invalid. A `string`
  value is written as CAT reading `cat-primitive-types` writes text into a `NormalizedString`.

- [`cat-primitive-types`] **The IM's primitive types are XML Schema's types of the same names; a `DateTime` qti-pie
  writes is UTC to the microsecond, and text it sends into a `NormalizedString` has each line break and tab replaced
  by a space.** Every attribute's type "See[s] Appendix A3.3", the only definition of the primitive types, in an
  appendix the IM marks non-normative (IM §1.2): `Boolean` "with permitted values of "true" and "false"";
  `NonNegativeInteger` "an integer that is zero or higher"; `Double` "double precision floating point number - 64bit";
  `AnyURI` "absolute or relative URI"; `DateTime` "using the [ISO 8601] format"; `NormalizedString` "strings with line
  feeds, carriage returns and tab characters removed"; `Integer`, typing only `String256`'s length facet (IM §7.2.4.1);
  and `String`, glossed "the normalized string data type", which repeats `NormalizedString`'s gloss for a type the IM
  names apart from it (`sectionConfiguration`, `imsx_description`, prior data's `key` and `value`), so a `String` is any
  string. The names are XML Schema's, as are the appendix's `NCName`, `ID` and `IDREF`, and each is read as its XML
  Schema type. A `NormalizedString` holds no carriage return, line feed or tab, so an engine's holding one is outside
  its type; text qti-pie sends into one (a `string` value of a variable, IM §7.1.19.3) has each such character
  replaced by a space, the replacement XML Schema's `normalizedString` makes (whiteSpace `replace`), since the type
  cannot carry it and a removal would join the words on either side. A `DateTime` is `xs:dateTime`'s form of ISO 8601,
  a date and a time of day: qti-pie writes one in UTC with six fractional digits, the ledger's resolution
  (`2026-12-08T17:04:05.123456Z`), and reads an engine's in that form at any precision, one without an offset as UTC.
  A `String256` holds at most 256 code points (IM §7.2.4). A value outside its type is invalid (`resultForm`,
  `sectionForm`), and qti-pie never sends one.

- [`cat-results-reference`] **The results the IM means are QTI 3.0 Results Reporting.** `Results.assessmentResult` "is
  equivalent to the IMS QTI 2.2 Results Reporting data model [QTI, 20b]" (IM §6.5.1, §7.1.13.1), and [QTI, 20b] is "IMS
  QTI 3.0 Results Reporting Information Model 1.0 ... June 2020" (IM References). The bibliography governs; "2.2" is a
  slip. The IG agrees: the structure "was obtained via mapping the QTI Results Reporting XML assessmentResult element"
  (IG §4.3.3).

- [`cat-context-variables`] **Context variables never travel either way.** The IG lists `contextVariables` in
  `TestResult` and `ItemResult` (IG §4.3.3), and its maximal report names context variables, but the IM's classes have
  no such attribute (IM §7.1.5, §7.1.18), and the IM is the data (CAT reading `cat-documents`). An engine's context
  variables are ignored anyway (IG §4.3.2).

## The engine's outcomes

- [`cat-engine-outcomes`] **Of an engine's report qti-pie keeps outcome variables of this sitting's selected items and
  of the test, applied in the engine's datestamp order, and the engine's session identifiers; it checks and drops the
  rest.** "A CAT engine must return only outcome variables -- not context, template or response variables. Context,
  template, or response variables reported by the CAT engine should be ignored" (IG §4.3.2). The report "may be empty
  or null" (IG §4.3.2). qti-pie reads it so:
  - response and template variables are checked for shape (IM §7.1.12, §7.1.17) and dropped;
  - an `ItemResult` naming an item outside the pool is invalid; so is one, in an answer holding a `TestResult`, that
    names a pool item no stage of the session named: "When a test result is given the following item results must
    relate only to items that were selected for presentation" (IM §7.1.1.3, §7.1.18), and an engine's selection is
    its stages. One naming a pool item this sitting has not selected (staged and never presented, or, with no test
    result, never staged) is kept and ignored (`notMember`): the item-level results "must never include ... items
    outside the adaptive section" is the platform's rule (IG §4.3.1), an item the engine staged is selected in its
    sense if not in qti-pie's (CAT reading `cat-selected-presented`), and an engine reporting on an item the candidate
    never saw sets nothing;
  - an `ItemResult`'s `sequenceIndex` and `sessionStatus` are checked and dropped, its `datestamp` orders it: several
    `ItemResult`s for one item apply in datestamp order, the later value of a name winning, and two with one datestamp
    are invalid (QTI Results Reporting: each result of one item has its own datestamp);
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
  external-scored ... with a value of externalMachine", and "The variable-identifier-ref ... may also be used to map a
  variable reported by a CAT engine with a different name to the declared outcome variable"; "CAT engine reports of
  undeclared outcome variables should be accepted and handled by delivery engines as if there were an outcome
  declaration"; "If a CAT engine reports an outcome variable with the same identifier as a context, template, or
  response variable, or a declared outcome variable which does not have the external-scored=externalMachine attribute,
  that CAT engine-provided result value should be ignored. Likewise, outcome variables which have already been set by
  one CAT engine may not be overwritten by a different CAT engine for a later adaptive section". qti-pie decides each
  reported outcome by its scope (its item, or the test) and its name, in this order:
  1. Every outcome declaration of the scope with `external-scored="externalMachine"` and a `variable-identifier-ref`
     whose text is the name is fed (several may map one name).
  2. Else the scope's outcome declaration with `external-scored="externalMachine"`, no `variable-identifier-ref`, and
     the name as its identifier is fed.
  3. Else, if no variable of the scope bears the name (declared or built-in: `numAttempts`, `duration`,
     `completionStatus`, context declarations), it is an undeclared outcome of that name, typed by the report.
  4. Else it is ignored (`collision`): the name is a response, template or context variable's, or a declared outcome's
     that is not `externalMachine` (including `human`, and the built-in `completionStatus`), or an `externalMachine`
     outcome's that takes its value from another name.

  A fed declaration whose cardinality or base type differs from the report's is not fed (`typeMismatch`): the
  declaration's type is the variable's (IM §7.1.9.2: "taken from the corresponding declaration"). At test level a name
  is owned by the first engine, as the roster names engines, whose report of it was not ignored for another cause; a
  later report of it by another engine is ignored (`otherEngine`), and the owner's later reports replace its value. At
  item level an item is in one section, so one engine reports it.

- [`cat-variable-identifier-ref`] **A `variable-identifier-ref`'s text is the engine name it maps; the element it
  refers to plays no part.** pantry reads the attribute as an `xs:IDREF`, so its text names an `xs:ID` of the same
  document and a dangling one is refused (reading `variable-identifier-ref-idref`). QTI 3.0.1 describes it as "the
  identifier for an external variable that will be used to provide the external scoring value" (Table 4.5.11), and the
  IG uses it "to map a variable reported by a CAT engine with a different name" (IG §4.3.2). So the mapping reads the
  text, an NCName by the IDREF's type, and only the text: an engine name a declaration maps is therefore an NCName
  that some element of its document bears as its `xs:ID`, as pantry already requires.

- [`cat-engine-value-in-force`] **Every processing run starts an outcome an engine has fed at the engine's latest
  value instead of its default; what the run assigns it holds until the next run or the engine's next report.** The
  IG: processing "may refer to the outcome variables reported by the CAT engine" (IG §4.3.2), and an `external-scored`
  value "is produced by human or by machine scoring" (QTI 3.0.1 Table 4.5.10), not by the platform, so a run that reset
  it to its default (reading `test-delivery`) would discard the engine's value before any rule read it. The owner ruled
  on 2026-11-19 that an external-scored outcome's value in force is its latest assertion (cited at
  `packages/ledger/src/ledger.ts`): here the engine's latest kept report, or a run after it that assigned the outcome.
  A run starts from the engine's latest value, never from an earlier run's assignment, so every run is a function of
  the item sessions and the engine's latest values, as reading `test-delivery` makes it a function of the item sessions
  alone, and one run gives what any number of runs since the last change would (a run that adds 1 to a fed outcome
  leaves the engine's value plus 1, however often it runs). An item's fed outcomes are reported after the item closes,
  so they reach the test's outcome processing (which reads item variables) and reports, never the item's own response
  processing. Servable admits `externalMachine` declarations in an adaptive section's items and in a test holding an
  adaptive section, the engine being their scorer; a `human` declaration is still never served for credit.

- [`cat-results-reporting`] **A sitting's results carry the engine's outcomes: a results report reports them as
  `externalMachine`, with the mapped name, and the engine's session identifiers in its context.** "CAT engine-reported
  outcome variables should be included with other variables in QTI Results Reporting ... the delivery engine should
  add the sourceIds and identifiers from the CAT engine result report to the context ... The external-scored attribute
  on CAT engine-reported outcome variable should be set to externalMachine, and the variable-identifier-ref attribute
  should also be included, if defined" (IG §4.3.2); platforms "Must capture outcome variables returned by the CAT
  engine ... including any QTI Results Reporting" (IG §6.2). qti-pie writes no Results Reporting document today: the
  ledger derives a sitting's results (`packages/ledger/src/results.ts`: each attempt's status, which sittings are
  final, which outcome processing run is in force), and they capture the engine's outcomes as the ledger's facts
  (`CatOutcome`, its values in force). Any results report qti-pie writes from them reports a fed declared outcome at
  its value in force, as `externalMachine` with its `variable-identifier-ref` where it has one, an undeclared engine
  outcome with the type, views, interpretation and bounds the engine gave it, and each engine session identifier in
  its context. An item's session status stays its attempt's (the ledger's `AttemptStatus`): Results Reporting's
  `pendingExternalScoring` is not used, since an engine may report nothing of an item and no item awaits it.

## Statuses and failure

- [`cat-status`] **An answer's status is read through the IM's matrix and its own vocabulary: success is `success`
  with `status` or `warning`; `failure` and `unsupported` are failures; `processing` and the forbidden pairs are
  invalid.** IM App. B Table B1.1 pairs code major and severity: `success/status` completed, `success/warning`
  "Some of the request has been completed successfully", `success/error` "Not permitted"; `processing` is "used in
  asynchronous services", and CAT's exchanges are synchronous (IM §4.4); `failure/warning` and `unsupported/warning`
  are "Not permitted". qti-pie reads `success/status` as success, `success/warning` as success with a `warning`
  incident recorded, `failure` with `status` or `error` and `unsupported` with `status` or `error` as a `failure`
  incident, and anything else as invalid. Table B1.1 calls `failure/error` an undelivered request, while §7.3.9 pairs
  every code minor (`invaliddata`, `unknownobject`, ...) with `failure/error`: an answer is the engine's, so a
  `failure/error` answer is the engine's refusal, and only the seam's own `notSent` says a request did not leave. The
  code minor vocabulary is §7.3.9's seven terms, the attribute's type; App. B Table B1.4 is a generic list ("...tbc...")
  whose spellings (`serverbusy`, `readsuccess`) are not this service's, and "wrror" (Table B1.3) is `error`. A code
  minor field's name "should contain the identity of the system that has produced the code minor status code report"
  (IM §7.1.21.1) and is kept as text. The code minor refines a failure and never overrides the code major: each
  failure term "would be accompanied by the 'codeMajor/severity' values of 'failure/error'" (IM §7.3.9), which
  describes the usual pairing and binds none, so an answer is decided by its code major and severity, and its code
  minor fields only tell failures apart (`unknownobject`, `server_busy`, `unauthorisedrequest`,
  [engine-seam.md](engine-seam.md)); a success's code minor fields are kept with its warning where it has one, and
  read no further. App. B's other kind of status, the faults "reported by the underlying messaging and web service
  infrastructure", is the seam's `notSent` and `unknown`.

- [`cat-unknownobject`] **An `unknownobject` failure means the engine no longer holds the object: the session, or the
  registration, is over.** "The supplied identifier is unknown in the CAT Engine" (IM §7.3.9). To `createSession`,
  `getSection` or `endSection` it ends the registration; to `submitResults` or `endSession` it ends the session
  (`abandoned` where qti-pie did not end it, already ended where `endSession` repeats one, CAT reading
  `cat-not-idempotent`).

- [`cat-engine-failure`] **A failed or invalid answer never stops the sitting: the candidate leaves the section with
  what was presented.** CAT names the failures ("Section Initialization Failure", "Session Initialization Failure",
  "Adaptive Engine Response Failure", IM §2.1 to §2.4) and guarantees only that "The Test Driver does not start
  section unless a Candidate session can be established within the CAT Engine" (IM §2.2), and the same of a section's
  initialization (IM §2.1); what a platform does next it leaves open. qti-pie's policy: a request a repeat may cure is
  repeated (CAT reading `cat-not-idempotent`) up to the deployment's bound; any other failure, an invalid answer, or
  an answer never received abandons the session, `endSession` is sent once where the session may still live, the
  section closes with the items presented, and the candidate moves on to what follows it. A section whose session
  never opened is passed by unstarted, as IM §2.2 requires. A registration's failure leaves the registration unusable
  and is the application's to retry with a new registration. The policy is an open question's default
  ([open-questions.md](open-questions.md)).

## Candidate data, extensions, and slips

- [`cat-pnp-demographics-prior`] **The application supplies a candidate's PNP, demographics and prior data for a
  session; qti-pie invents none and sends what it is given.** "The request optionally provides the CAT engine with
  information related to the candidate" (IM §5.3.1). The PNP is "Base64 encoded XML ... AfA PNP 3.0 XML Binding"
  (IM §7.1.15.1), which qti-pie writes from the application's preferences with `@qti-pie/afa-pnp`; demographics are
  "Base64 encoding of the JSON ... OneRoster 1.1" (IM §7.1.15.2), which the application supplies as JSON and qti-pie
  checks only as a JSON object; prior data is "proprietary data ... as a key/value pairs" (IM §7.1.15.3), each pair with
  an optional `glossaryURI` (IM §7.1.7). The IG warns these narrow portability (IG §7.1); qti-pie sends them only when
  the application supplies them, at `createSession`, and records what it sent.

- [`cat-extensions`] **No proprietary operation or data element is sent or read, and qti-pie states no profile.** The
  IM permits proprietary operations in an interface of their own (IM §9.1.1) and "Currently, data extensions are NOT
  permitted" (IM §9.1.2). No proprietary operation is part of qti-pie's seam, and an adapter drops any field it does not
  recognize ("Must ignore unrecognized response fields", IG §6.2). A profile "is made by annotating the UML"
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
  - IM §2.1 and §2.2 trigger on an "adaptive callout" "(see section 3.1)": the IM has no §3.1, and its conceptual model
    (§3) is the place meant.
  - IM §2.3 "implicit end of sectiontest": of the section's session.
  - IM §4.3 lists `ItemSet` as "the sequence of Items (as identifiers) to administer to this examinee", which is
    `NextItemSet` (§7.1.8), `ItemSet` being the pool's (§7.1.6), and `ResultSet`, which is the class `Results`
    (§6.5, §7.1.13).
  - IM §4.4 "identifer", "intyial", "submiteResults", "ae", "exminees": identifier, initial, `submitResults`, are,
    examinees.
  - IM §5.3.2 describes `endSession`'s `sectionIdentifier` and `sessionIdentifier` as identifying what is "to be
    deleted"; the section is the session's and is not deleted.
  - IM §6.5.1 and §7.1.13.1 "IMS QTI 2.2 Results Reporting": QTI 3.0 Results Reporting (CAT reading
    `cat-results-reference`).
  - IM §6.6.2 and §7.1.14.2 "Usage Date": Usage Data.
  - IM §7.2.1 derives `IdentifierList` from `NCName`, which holds no space, and describes "a list of identifiers ...
    separated by a space": the list, each of its identifiers an NCName.
  - IM §7.3.4 describes `positionObjectInteraction` as "at least one 'positionOrderInteraction'": the position object
    interaction.
  - IM App. B Table B1.3 "wrror": `error`.
  - IG §2.2 "Refer to Appendix C": the IG's App. B (non-normative, CAT reading `cat-metadata-file`); "See the CAT
    Service Information Model [[@@@]]": the IM.
  - IG §2.6 "qtiUsagedatRef": `qtiUsagedataRef`.
  - IG §4.2 "how many items from the state should be presented": from the stage.
  - IG §4.3 "assessmentResults property": the `assessmentResult` parameter.
  - IG §7.2 "qti-item-selection": `qti-adaptive-selection`.
