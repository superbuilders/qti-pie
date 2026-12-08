# CAT resources

Every relation CAT adds to qti-pie, by its home: pantry's views over a test's content, the registry's roster of
engines, and the ledger's facts of registrations and candidate sessions. Each is written `Name (key fields) → value
fields`; a relation with no value fields is a set of its keys. The laws over them are [laws.md](laws.md); the calls that
write them, [engine-seam.md](engine-seam.md); how they join a sitting, [qti-bridge.md](qti-bridge.md). Where in the
ledger's levels and units each lives is the first of [open-questions.md](open-questions.md); this file states what
each holds.

## Names

- **`stage` is the ledger's sitting key**, as everywhere in the ledger (`TestSession (child, stage)`): the opaque key
  the application assigns a sitting. CAT's item stage, the list of items an engine names (IG §4.2), is `s` here, an
  ordinal of its session, and the relations that hold it are named `CatStage…`. The ledger's item stage (`ItemStage`,
  a sitting that serves items as no test's members) is a third thing and plays no part.
- **`section`** is an adaptive section's place in its test document, its element's `start` in pantry, the key
  `MemberPlace.section` already uses. An adaptive section's `identifier` is unique in its test (QTI 3.0.1 §4.2.1), so
  it names the section equally (CAT reading `cat-registration`).
- **`item`** in a pantry view is an item ref's identifier, which is its item's (pantry's law "Item ref identifier") and
  the LUID the engine knows it by (CAT reading `cat-item-identifiers`). In the ledger an item is named as the ledger
  names it, `(package, path)`, its document; a stage's items are kept as the text the engine sent.
- **Instants.** A sitting's every `at` is a moment of the sitting's clock (`TestMoment`), stamped by the insert that
  adds it, so a session's facts are ordered as they were committed. A registration's `at` is the registration's own
  clock, stamped by its insert, greater than every earlier instant of its registration.
- **Digests** are SHA-256, 32 raw bytes (grizzle's `sha256`), of the exact text sent or received. qti-pie keeps the
  digest of a document it sends or receives and never the document: the content is pantry's or the application's,
  and the digest proves which one travelled.
- **Optional values** are rows of their own, never nullable fields, as everywhere in the ledger: a value that may be
  missing is never an arm's field.
- **Rosters** are closed relations (grizzle's `g.closed`), each term spelled as its source spells it.

## pantry: the adaptive section in content

Derived views over a test's content, in pantry's `Qti` level beside `DeliverableTest`. They refuse nothing at
admission: a test that breaks CAT is valid QTI 3.0.1, stored as written, and held back from delivery
(CAT reading `cat-adaptive-section`).

- **AdaptiveSection** `(package, path, section) → part, identifier, engine`: a section of the test document `path`
  holding a `qti-adaptive-selection` (QTI 3.0.1 §5.3), with its part's place (`part`, the `TestPart.start`), its
  identifier, and the text of its `qti-adaptive-engine-ref`'s `href` exactly as written (CAT reading `cat-engine-ref`).
  The XSD requires the engine ref (`AdaptiveSelectionDType`, `minOccurs="1"`), so every adaptive section has one.
- **AdaptiveRef** `(package, path, section, role) → href`: the section's other refs, by role (`AdaptiveRefRole`):
  `settings` for `qti-adaptive-settings-ref`, `usagedata` for `qti-usagedata-ref`, `metadata` for `qti-metadata-ref`,
  each at most once (the XSD's `maxOccurs="1"`), with its `href` as written.
- **AdaptiveRefTarget** `(package, path, section, role) → target`: the package entry a ref's href resolves to, where it
  resolves inside the package (reading `file-references`), `target` the entry's path. A ref with an `AdaptiveRef` row
  and no target resolves outside the package (reading `absolute-hrefs`).
- **AdaptivePoolItem** `(package, path, section, item) → document, start`: the section's item pool, its own item refs
  (IG §2.1), by the ref's identifier, with the item document it names and the ref's place. Each is a `TestMember` of
  the test.
- **AdaptiveRefusal** `(package, path, section, cause)`: why the section's test is not delivered, by
  `AdaptiveRefusalCause`:

  | Cause                    | The section                                                                     | CAT reading            |
  | ------------------------ | ------------------------------------------------------------------------------- | ---------------------- |
  | `nestedSection`          | holds a section, a section ref, or an include                                   | `cat-adaptive-section` |
  | `notTopLevel`            | is not a child of its test part                                                 | `cat-adaptive-section` |
  | `emptyPool`              | holds no item ref                                                               | `cat-adaptive-section` |
  | `noSettings`             | has no `qti-adaptive-settings-ref`                                              | `cat-config-files`     |
  | `configOutside`          | has a settings, usage data or metadata ref resolving outside the package        | `cat-config-files`     |
  | `usagedataNotUsageData`  | has a usage data ref whose target is no document rooted at `ud:usageData`       | `cat-usagedata`        |
  | `metadataNotQtiMetadata` | has a metadata ref whose target is neither form of one `QTIMetadata`            | `cat-metadata-file`    |
  | `scoreUndeclared`        | has a pool item that declares no `SCORE` of cardinality single, base type float | `cat-score-declared`   |

  `metadataNotQtiMetadata` reads a JSON file's content, which no SQL view parses: publication decides it in
  TypeScript and stores the verdict with the package, as it stores each item's compile verdict, and the view reads
  the stored verdict. Every other cause is a view over pantry's rows.

- **DeliverableTest**, amended: `undeliverable` loses its rule that every `qti-adaptive-selection` makes its test
  undeliverable, and gains one that every test with an `AdaptiveRefusal` row is. A deliverable test's members are
  still its item refs, each once; an adaptive section's are delivered in the order its engine stages and the
  candidate is presented them, which no document order states (CAT reading `cat-selected-presented`).

## registry: the engines a deployment knows

The deployment's roster (`Roster` of `#registry/contract.ts`) gains its CAT engines, installed as `RegistryRoster`
constants. Which code answers for an engine (metis's policy in process, an adapter) is bound by the runtime, by the
engine's name, and is no relation.

- **CatEngine** `(engine)`: an engine the deployment calls, by its roster name. The name is the deployment's, never
  sent: the engine's identity in CAT is its ref's href.
- **CatEngineRef** `(href) → engine`: the engine an adaptive engine ref's `href` names, by the href's text exactly as
  a test writes it (CAT reading `cat-engine-ref`). An href names one engine; an engine may be named by several hrefs.
- **UnrosteredEngine** `(package, path, section)`: derived in the `Registry` level, an `AdaptiveSection` whose `engine`
  no `CatEngineRef` holds. Its section is never registered, so its test, still delivered as content, is never taken
  (laws.md, "Adaptive sections registered").

## ledger: rosters

- **CatOperation**: `createSection`, `getSection`, `endSection`, `createSession`, `submitResults`, `endSession`
  (IM §5.2, §5.3).
- **CatIncidentKind**: `warning` (success with severity `warning`), `failure` (the engine's failure or unsupported
  status), `transport` (no answer: the seam's `notSent` or `unknown`), `invalid` (an answer that breaks CAT). CAT
  reading `cat-status`, [engine-seam.md](engine-seam.md).
- **CatTransport**: `notSent`, `unknown`.
- **CodeMajor**: `success`, `processing`, `failure`, `unsupported` (IM §7.3.8). **Severity**: `status`, `warning`,
  `error` (IM §7.3.10). **CodeMinor**: `fullsuccess`, `forbidden`, `internal_server_error`, `invaliddata`,
  `server_busy`, `unauthorisedrequest`, `unknownobject` (IM §7.3.9). An answer is only admitted to these relations
  once its terms are these (a term outside them is `invalid`, its text not kept).
- **CatInvalidRule**: the names of the validation rules of [engine-seam.md](engine-seam.md), one term per rule.
- **CatSectionEndBy**: `retired` (the application's `endSection` succeeded), `unknown` (the engine answered
  `unknownobject`: it holds no such section), `failed` (`createSection` left no usable section: a failure, an invalid
  answer, no answer, or retries spent).
- **CatSessionEndBy**: `engine` (a `submitResults` answer staged nothing, CAT reading `cat-session-end`), `platform`
  (qti-pie ended it at its part's end, CAT reading `cat-part-end`), `abandoned` (the failure policy ended it, CAT
  reading `cat-engine-failure`), `lost` (the engine answered `unknownobject` to its `submitResults`, CAT reading
  `cat-unknownobject`), `section` (its registration ended `retired` or `unknown` while it lived: "This request ends all
  candidate sessions for the section", IM §5.2.3), `unavailable` (no usable registration when the candidate reached
  the section: no session was requested).
- **CatOutcomeIgnoreCause**: `notMember`, `collision`, `typeMismatch`, `otherEngine` (CAT reading
  `cat-engine-outcomes`, CAT reading `cat-outcome-merge`).
- `View`, `BaseType` and `Cardinality` are pantry's rosters, the IM's vocabularies being QTI's (IM §7.3.1, §7.3.2,
  §7.3.7).

## ledger: registrations

A registration is one `createSection` of one adaptive section of a delivered test, and what follows from it (CAT
reading `cat-registration`), keyed `(package, path, section, n)`: `n` counts the section's registrations from 1.

- **CatSectionRequest** `(package, path, section, n) → at, engine, configuration`: the claim, written before
  `createSection` is sent (CAT reading `cat-not-idempotent`): the engine called (its roster name), and the digest of
  the `sectionConfiguration` sent, the Base64 text (CAT reading `cat-config-files`).
- **CatSectionRequestUsagedata** `(package, path, section, n) → digest` and **CatSectionRequestMetadata**
  `(package, path, section, n) → digest`: the digests of the `qtiUsagedata` sent and of the `qtiMetadata` sent, in the
  form sent, each where the section references one.
- **CatSection** `(package, path, section, n) → at, engine, identifier`: `createSection` succeeded: the engine's
  `sectionIdentifier`, as text (CAT reading `cat-luid`), with the engine carried from the request.
- **CatSectionRead** `(package, path, section, n, r) → at`: the registration's `r`-th `getSection` that succeeded
  and was valid, `r` from 1.
- **CatSectionReadItem** `(package, path, section, n, r, item)`: each item identifier the read returned, as text; a
  set, a repeated identifier being invalid (CAT reading `cat-pool-agreement`).
- **CatSectionReadSection** `(package, path, section, n, r) → configuration`, **CatSectionReadUsagedata**
  `(package, path, section, n, r) → digest`, **CatSectionReadMetadata** `(package, path, section, n, r) → digest`:
  the digests of the `Section` the read returned, recorded and never compared (CAT reading `cat-get-section-section`).
- **CatSectionEnd** `(package, path, section, n) → at, by`: the registration ended, by `CatSectionEndBy`.
- **CatSectionIncident** `(package, path, section, n, i) → at, operation, kind`: the registration's `i`-th incident,
  `i` from 1, of a call of `operation`, of `CatIncidentKind`; with, where it applies:
  - **CatSectionIncidentStatus** `(…, i) → codeMajor, severity`: the answer's status, where it carried one in the
    vocabularies;
  - **CatSectionIncidentMinor** `(…, i, m) → field, value`: its code minor fields in order, `m` from 1, the field name
    as text (IM §7.1.21.1) and its value a `CodeMinor`;
  - **CatSectionIncidentDescription** `(…, i) → text`: its `imsx_description`;
  - **CatSectionIncidentTransport** `(…, i) → transport`: a `CatTransport`, for kind `transport`;
  - **CatSectionIncidentInvalid** `(…, i) → rule`: the first rule the answer broke, a `CatInvalidRule`, for kind
    `invalid`.

Derived:

- **CatPoolAgreement** `(package, path, section, n, r)`: read `r`'s items are, as a set, exactly the section's
  `AdaptivePoolItem` identifiers.
- **CatSectionUsable** `(package, path, section, n)`: the registration has a `CatSection`, no `CatSectionEnd`, and a
  read whose latest (greatest `r`) is a `CatPoolAgreement`. A section has at most one (laws.md, "Registrations in
  turn").

## ledger: candidate sessions

A candidate session is one sitting's passage through one adaptive section of its test (CAT reading
`cat-session-scope`), keyed `(child, stage, section)`; its test is its sitting's (`TestSession`'s `package` and
`path`).

- **CatSessionRequest** `(child, stage, section) → at, n`: the claim, written before `createSession` is sent, naming
  the registration `n` it is sent on.
- **CatSessionPnp** `(child, stage, section) → digest` and **CatSessionDemographics** `(child, stage, section) →
  digest`: the digests of the `personalNeedsAndPreferences` and `demographics` sent, where sent.
- **CatPriorData** `(child, stage, section, k) → key, value` and **CatPriorDataGlossary** `(child, stage, section, k)
  → uri`: each prior data pair sent, `k` from 1, and its `glossaryURI` where it had one (IM §7.1.7).
  CAT reading `cat-pnp-demographics-prior`.
- **CatSession** `(child, stage, section) → at, engine, identifier`: `createSession` succeeded: the engine's
  `sessionIdentifier`, as text, with the registration's engine.
- **CatStage** `(child, stage, section, s)`: stage `s` arrived: `s` = 0 is `createSession`'s, and `s` ≥ 1 the answer
  to submission `s`. Its instant is its answer's (`CatSession.at`, `CatSubmissionAnswer.at`).
- **CatStageItem** `(child, stage, section, s, i) → item`: the stage's `i`-th item identifier as the engine sent it,
  `i` from 1, repeats kept: the effective stage is derived from it (CAT reading `cat-repeats`).
- **CatStageLength** `(child, stage, section, s) → length`: the stage's `stageLength`, where the answer gave one.
- **CatSessionState** `(child, stage, section, s) → state`: the `sessionState` that came with stage `s`, verbatim
  (CAT reading `cat-session-state`). Submission `s + 1` sends it.
- **CatSubmission** `(child, stage, section, s) → at`: the claim of the `s`-th `submitResults`, `s` from 1, written
  before it is sent.
- **CatSubmissionClosing** `(child, stage, section, s)`: submission `s` is the closing submission of its part's end
  (CAT reading `cat-part-end`).
- **CatSubmissionAttempt** `(child, stage, package, path) → section, s, at`: the submission that first reported the
  item `path`, and the instant of the attempt that closed it, a `ProcessedAttempt`'s (CAT reading
  `cat-processed-before-submit`). One per item and sitting: an item is closed once and reported from then on (CAT
  reading `cat-flow`). What each submission sent is derived, never stored: the report of submission `s` is every item
  of the section whose `CatSubmissionAttempt.s` is at most `s`, each with its values as they stood at
  `CatSubmission.at` (CAT reading `cat-maximal-report`), and the state of stage `s − 1`.
- **CatSubmissionAnswer** `(child, stage, section, s) → at`: the answer to submission `s` was a success (with or without
  a warning) and valid, recorded at `at`.
- **CatOutcome** `(child, stage, section, s, o) → identifier, cardinality`: the `o`-th outcome variable the answer to
  submission `s` reported, `o` from 1 in the order qti-pie applies them (the `TestResult`'s, then the `ItemResult`s'
  in datestamp order, each in report order, CAT reading `cat-engine-outcomes`), its name as text and its cardinality;
  with, where the engine gave them (IM §7.1.9):
  - **CatOutcomeItem** `(…, s, o) → path`: the item document whose `ItemResult` held it; an outcome with none is the
    test's;
  - **CatOutcomeBaseType** `(…, s, o) → baseType`: present exactly where the cardinality is not `record`
    (IM §7.1.9.3);
  - **CatOutcomeView** `(…, s, o, view)`;
  - **CatOutcomeInterpretation** `(…, s, o) → text`; **CatOutcomeLongInterpretation** `(…, s, o) → uri`;
  - **CatOutcomeNormalMaximum**, **CatOutcomeNormalMinimum**, **CatOutcomeMasteryValue** `(…, s, o) → value`, each a
    double;
  - **CatOutcomeValue** `(…, s, o, v) → value`: its `v`-th value, `v` from 0 in report order, a ledger value cell
    (`QtiValue`, `#ledger/scalars.ts`) whose tag is its base type: the variable's, or for a record's field the value's
    own (CAT reading `cat-value-forms`); a variable with no value is NULL and has no row;
  - **CatOutcomeValueField** `(…, s, o, v) → fieldIdentifier`: a record value's field.
- **CatEngineContext** `(child, stage, section, s, j) → sourceId, identifier`: the `sessionIdentifiers` of the answer's
  `Context`, `j` from 1 (CAT reading `cat-engine-outcomes`), which the sitting's results carry (CAT reading
  `cat-results-reporting`).
- **CatSessionEnd** `(child, stage, section) → at, by, s`: the session is over for the sitting, by `CatSessionEndBy`,
  after `s` submissions.
- **CatSessionAbort** `(child, stage, section) → at`: `endSession` succeeded, or answered `unknownobject` to a repeat
  (CAT reading `cat-not-idempotent`).
- **CatSessionIncident** `(child, stage, section, i) → at, operation, kind`, with **CatSessionIncidentStatus**,
  **CatSessionIncidentMinor**, **CatSessionIncidentDescription**, **CatSessionIncidentTransport** and
  **CatSessionIncidentInvalid**, as a registration's.

Derived:

- **CatEffectiveItem** `(child, stage, section, s, k) → path`: stage `s`'s `k`-th effective item, `k` from 1: its
  listed items in order, less every item presented in the session before the stage arrived and every later listing of
  an item listed earlier in it (CAT reading `cat-repeats`), each named by its document through `AdaptivePoolItem`.
- **CatStageCount** `(child, stage, section, s) → count`: how many items qti-pie presents of stage `s`: its
  `stageLength` where at least 1, capped at its effective items, and else all of them (CAT reading
  `cat-stage-length`).
- **CatPresented** `(child, stage, section, s, k) → path, at`: the `k`-th item presented from stage `s`, and when, read
  from the sitting's presentations (`TestPresented`) between the stage's arrival and the next submission's claim.
- **CatOutcomeIgnored** `(child, stage, section, s, o) → cause`: an outcome kept and ignored, by
  `CatOutcomeIgnoreCause`.
- **CatOutcomeFeeds** `(child, stage, section, s, o, target)`: the variable of the outcome's scope it feeds, by the
  identifier `target`: an `externalMachine` declaration's, or the reported name where it is undeclared (CAT reading
  `cat-outcome-merge`).
- **CatTestOutcomeOwner** `(child, stage, target) → engine`: the engine that owns a test-level target, the first, by
  answer instant, whose report fed it.
- **CatTestOutcomeLatest** `(child, stage, target) → section, s, o` and **CatItemOutcomeLatest**
  `(child, stage, path, target) → section, s, o`: the engine report that last fed a variable, whose value every
  processing run starts the variable at, and which is its value in force unless a run since assigned it (CAT reading
  `cat-engine-value-in-force`).
- **CatAbortOwed** `(child, stage, section)`: an `endSession` qti-pie owes: the session has a `CatSession`, ended
  `platform` or `abandoned`, and has neither a `CatSessionAbort` nor an `endSession` incident that settles it
  ([engine-seam.md](engine-seam.md)).
- **CatOutstanding** `(child, stage, section) → operation`: the session's request that awaits its answer: a
  `CatSessionRequest` with neither `CatSession` nor `CatSessionEnd`, or a `CatSubmission` with neither its
  `CatSubmissionAnswer` nor a `CatSessionEnd` after it. At most one (CAT reading `cat-one-outstanding`).

## What is not stored

- The documents sent and received: their digests are.
- The report each submission sent: it is a function of the ledger's facts at the claim's instant (above).
- An engine answer's response and template variables, sequence indexes, session statuses, datestamps, comments, its
  `TestResult` identifier and its `Context.sourcedId`: checked and dropped (CAT reading `cat-engine-outcomes`).
- An invalid answer: nothing of it but its incident (CAT reading `cat-status`).
- The engine's internals: none reach qti-pie (CAT reading `cat-roles`).
