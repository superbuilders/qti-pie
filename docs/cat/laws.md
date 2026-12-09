# CAT laws

Every law over the relations of [resources.md](resources.md). Each has a name, its kind, its statement, its source, and
the oracle that tests it ([properties.md](properties.md)). The kinds:

- **key**, **containment**, **check**: a law the database states and refuses every write that breaks it, as the ledger
  states its own (a key, a containment, a row check);
- **empty**: a derived relation of violations that a law holds empty, checked by the write that could make it
  non-empty;
- **program**: a law of what qti-pie's programs do (when a call is made, what it carries), which no single row can
  show: its oracle drives the programs and checks every history they make.

A law over a session holds of every candidate session; one over a registration, of every registration. "Its section"
is the session's adaptive section, "its registration" the one its `CatSessionRequest` names.

## Content

- **"Pool of its section"** (containment). Every `AdaptivePoolItem`, `AdaptiveRef` and `AdaptiveRefusal` row is of an
  `AdaptiveSection`, and every `AdaptiveRefTarget` of an `AdaptiveRef`. _Source:_ QTI 3.0.1 §5.3; IG §2.1. _Oracle:_
  content oracle.
- **"Pool item a member"** (containment). Every pool item's `(package, path, document)` is a `TestMember`'s, so it
  meets every clause the delivery level holds a member to. _Source:_ IG §2.2 ("resolvable to deliverable assessment
  items"); reading `cat-adaptive-section`. _Oracle:_ content oracle.
- **"Refused not delivered"** (empty). No test of `DeliveredTest` has an `AdaptiveRefusal` row. _Source:_ the
  reading each cause names ([resources.md](resources.md), `AdaptiveRefusalCause`): reading `cat-adaptive-section`,
  reading `cat-config-files`, reading `cat-usagedata`, reading `cat-metadata-file` and reading
  `cat-score-declared`. _Oracle:_ content oracle.
- **"Adaptive only where delivered"** (empty). No test of `DeliveredTest` has an adaptive section in a part whose
  navigation mode is not `linear` or whose submission mode is not `individual`. _Source:_ IG §2.3, §2.4; reading
  `cat-linear-individual`. _Oracle:_ content oracle.
- **"One engine an href"** (key). `CatEngineRef (href)`, the key of the closed relation the roster installs, so a
  roster that gives one href two engines is refused when the schema compiles. _Source:_ reading `cat-engine-ref`.
  _Oracle:_ law oracle.
- **"Engine ref rostered"** (containment). Every `CatEngineRef.engine` is a `CatEngine`, the roster's closed id.
  _Source:_ reading `cat-engine-ref`. _Oracle:_ law oracle.

## Registrations

- **"Registered delivered"** (containment). Every `CatSectionRequest`'s `(testPackage, path)` is a `DeliveredTest`'s;
  its `(testPackage, path, section)` is an `AdaptiveSection`'s and none an `UnrosteredEngine`'s, since "Engine of its
  ref" holds it to a `CatSectionEngine` row. _Source:_ IG §2, §2.2 ("When a QTI assessment test containing adaptive
  sections is registered"); reading `cat-registration`. _Oracle:_ law oracle.
- **"Engine of its ref"** (containment). A request's `engine` is its section's `CatSectionEngine.engine`, the
  `CatEngineRef.engine` of its `AdaptiveSection.engine`. _Source:_ IG §2.2 ("The URL prefix of the CAT engine");
  reading `cat-engine-ref`. _Oracle:_ law oracle.
- **"Registrations in turn"** (check, containment). A section's registrations run gapless from `n` = 1, and
  request `n` + 1 is of a `CatSectionEnd` of `n`, so it is written after it, at a later moment ("Every moment the
  registration's"), and a section has at most one registration that has not ended. _Source:_ reading
  `cat-registration`. _Oracle:_ law oracle.
- **"Section answers its request"** (containment). A `CatSectionRequest` says whether `createSection` answered a
  section (`created`). Every `CatSection` is of a request of the same `engine` that says it did, and every such
  request has one; every request that says it did not has a `CatSectionEnd` by `failed`. Neither answer can be
  written before its request or left out of its write, so every request is answered in that write. _Source:_ IM
  §5.2.1; [engine-seam.md](engine-seam.md), "The writes of a call". _Oracle:_ law oracle.
- **"Section LUID unique"** (key). `CatSection (engine, identifier)`: an engine never hands out one section identifier
  twice. _Source:_ IM §7.2.2 ("must be unique for the set of Section and Session interactions"); reading
  `cat-luid`. _Oracle:_ law oracle.
- **"Section and session LUIDs disjoint"** (empty). No `CatSession (engine, identifier)` equals a
  `CatSection (engine, identifier)`. _Source:_ IM §7.2.2; reading `cat-luid`. _Oracle:_ law oracle.
- **"LUID bound"** (check). Every `CatSection.identifier` and `CatSession.identifier` is non-empty and at most 503
  UTF-8 bytes. _Source:_ reading `cat-luid`; reading `key-text-length`. _Oracle:_ schema oracle.
- **"Read after registration"** (containment, check). Every `CatSectionRead` is of a `CatSection`, at a write of its
  registration ("Nothing after a registration's end") and so at or after its request's instant (the first read is
  made in the write of its `createSection`), its reads gapless from `r` = 1; every `CatSectionReadItem`,
  `CatSectionReadSection`, `CatSectionReadUsagedata` and `CatSectionReadMetadata` row is of a read, and every read has
  a `CatSectionReadSection` and at least one item. _Source:_ IM §5.2.2 ("may be made at any time after a successful
  Create Section request"), §7.1.6.1 [1..unbounded], §7.1.14.3 [1]. _Oracle:_ law oracle.
- **"Nothing after a registration's end"** (containment). Each write of a registration after its first is of the
  write before it, which did not end the registration, so the write that ends it is its last; a `CatSectionEnd` is at
  the write that ended its registration, which every such write has, and a `CatSectionRead` at one that did not. So no
  read is at or after its registration's `CatSectionEnd`, and no `CatSectionIncident` is after it, the incident of the
  call that ends it being at its instant. Nor is any engine call of a session on the registration claimed after its
  end commits: a `CatSessionRequest`, a `CatSubmission`, and a `CatSessionEnd` qti-pie wrote at a call (`abandoned`,
  `platform`, `withdrawn`) are each at a `CatSessionCall` of their session, which its write holds only where it read
  the registration's `CatSectionEnd` absent at the end row's whole key, under that row's own lock, borrowed shared,
  which every write of an end borrows exclusive ([open-questions.md](open-questions.md), "The end read absent"). A call
  whose registration ends after its step's read is so refused at its write, which the graded write answers as stale,
  and its retry reads the registration ended: the session ends `section` with no call. _Source:_ IM §5.2.3 ("should
  not make any further requests related to the section or any session for the section"). _Oracle:_ law oracle; the
  race of a retirement and a submission (`cat-sessions.db.test.ts`).
- **"Usage data and metadata as referenced"** (containment, both ways). A registration has a
  `CatSectionRequestUsagedata` exactly where its section has an `AdaptiveRef` of role `usagedata`, and a
  `CatSectionRequestMetadata` exactly where it has one of role `metadata`. _Source:_ IM §7.1.14.1–2 [0..1]; IG §2.2,
  §4.1. _Oracle:_ law oracle.
- **"Section sent as written"** (program). The `Section` each `createSection` carries is: `sectionConfiguration` the
  Base64 of the settings file's content, `qtiUsagedata` that of the usage data file's, `qtiMetadata` the metadata
  file's record (reading `cat-config-files`, reading `cat-usagedata` and reading `cat-metadata-file`), and
  the request's digests are theirs. _Source:_ IG §4.1; IM §7.1.14. _Oracle:_ request oracle.
- **"Registration ended once"** (key, containment). `CatSectionEnd (path, section, testPackage, n)`, of a
  `CatSectionRequest`; one `retired` or `unknown` is of a `CatSection`, one `failed` of a request that says
  `createSection` answered none, so of no `CatSection`. _Source:_ IM §5.2.3; reading `cat-unknownobject`, reading
  `cat-engine-failure`. _Oracle:_ law oracle.
- **"Incident of a registration"** (containment, check). Every `CatSectionIncident` is of a `CatSectionRequest` and of
  a section's operation (`createSection`, `getSection`, `endSection`), its incidents gapless from `i` = 1, each detail
  row of an incident. _Source:_ reading `cat-status`. _Oracle:_ law oracle.
- **"Every moment the registration's"** (key, check, containment). A `CatSectionMoment` is the moment of one write of
  one registration of its section, of its `CatSectionRequest`, the write `w` of registration `n`, numbered from
  `w` = 1 (`(n, w)` a key); a request is at its registration's first write, and every other `at` of a registration
  relation is a moment of its own registration. Each moment is stamped by the write that adds it above every moment
  its section holds, one to a write, so a section's moments are ordered as their writes committed, and a write that
  references another's row is above it. _Source:_ the ledger's clock; open question 1, decided (a): in no unit.
  _Oracle:_ law oracle.

## Statuses

- **"Status of its kind"** (containment). Over registration and session incidents alike: an incident says whether it
  carries a status (`status`), and has one exactly where it says so; an incident of kind `warning` has the status
  `success`/`warning`; of kind `failure`, `failure` or `unsupported` with `status` or `error`; of kind `invalid`, a
  `CatInvalidRule` row, which no other kind has, and a status exactly where its rule is not `statusTerm`, a status
  outside the IM's vocabularies having none to record. A `CodeMinor` row and a description are of a status.
  _Source:_ IM App. B Table B1.1, §7.3.8–10; reading `cat-status`. _Oracle:_ status oracle.
- **"Answer valid or an incident"** (program). Every answer either passes every rule of [engine-seam.md](engine-seam.md)
  and is recorded whole, or is an incident naming the first rule it broke, and nothing else of it is kept. _Source:_
  IM §6, §7; IG §3, §4; reading `cat-status`. _Oracle:_ schema oracle.

## Candidate sessions

- **"Session in an adaptive section of its test"** (containment). Every `CatSessionRequest`'s sitting is a
  `TestSession` whose `(package, path)`, with the request's `section`, is an `AdaptiveSection`'s. _Source:_ IG §3.3
  ("when each candidate enters the adaptive section"); reading `cat-session-scope`. _Oracle:_ law oracle.
- **"Session on a usable registration"** (program, containment). A `CatSessionRequest` names a registration of
  its section that answered (`CatSection`, the containment), the one its step's read found `CatSectionUsable`:
  answered, not ended, its latest read agreeing with the pool; and every `CatSessionCall` of a session is on its
  request's registration (the containment). That the registration had not ended by a call's write is "Nothing after a
  registration's end"'s, and a session whose registration its step's read finds ended calls nothing more and ends
  `section` ([open-questions.md](open-questions.md), "Retiring a registration with live sessions"). _Source:_ IG §2.2
  ("must be in agreement"); IM §5.2.2; reading `cat-pool-agreement`. _Oracle:_ sequence oracle; law oracle (the
  containments). The take reads no registration: a section none of whose registrations is usable when its sitting
  enters it ends its session `unavailable`, with no request and no call, and the candidate moves past it (a take's
  read of `CatSectionUsable` binds no key of a unit, so grizzle refuses it, and the law that would hold a take to it
  needs a row the take writes).
- **"Session answers its request"** (containment). Every `CatSession` is of a `CatSessionRequest`, at a later
  instant, with its registration's `engine`. _Source:_ IM §5.3.1. _Oracle:_ law oracle.
- **"Session LUID unique"** (key). `CatSession (engine, identifier)`. _Source:_ IM §7.2.2; reading `cat-luid`.
  _Oracle:_ law oracle.
- **"First stage at creation"** (containment, both ways). A session has a `CatStage` with `s` = 0 exactly where it has
  a `CatSession`. _Source:_ IG §3.3 (`nextItems` "Required"), §4.2 ("one Create Session request returning at minimum a
  one-item stage"); reading `cat-session-end`. _Oracle:_ law oracle.
- **"Submissions in turn"** (containment). Submission `s` = 1 is of a `CatSession`, and submission `s` + 1 of a
  `CatSubmissionAnswer` of `s`, each claimed at a later instant. _Source:_ IG §3.4; IM §4.4; reading
  `cat-one-outstanding`. _Oracle:_ law oracle.
- **"Submission answers its claim"** (containment). Every `CatSubmissionAnswer` is of a `CatSubmission`, at a later
  instant. _Source:_ IM §5.3.3. _Oracle:_ law oracle.
- **"Stage of an answer"** (containment). A `CatStage` with `s` ≥ 1 is of a `CatSubmissionAnswer` of `s` whose
  submission is not a `CatSubmissionClosing`. _Source:_ IM §5.3.3; reading `cat-part-end`. _Oracle:_ law oracle.
- **"Stage holds items"** (check). A stage's `CatStageItem` rows run gapless from `i` = 1, at least one, and every
  `CatStageItem`, `CatStageLength` and `CatSessionState` is of a `CatStage`. _Source:_ IM §7.1.8.1 [1..unbounded];
  reading `cat-all-parameters`. _Oracle:_ law oracle.
- **"Staged from the pool"** (containment). Every `CatStageItem.item` is an `AdaptivePoolItem.item` of its section.
  _Source:_ IG §2.2 (the engine's pool is the section's); IM §7.1.8.1. _Oracle:_ stage oracle.
- **"Stage length bound"** (check). A `CatStageLength.length` is at most the number of its stage's items. _Source:_
  IG §4.2 ("It must be less than or equal to the itemIdentifiers list length"); reading `cat-stage-length`.
  _Oracle:_ law oracle.
- **"New item in every stage"** (empty). Every `CatStage` has at least one `CatEffectiveItem`. _Source:_ IG §4.2 ("It
  is an error for a CAT engine to return a stage which contains only items which the candidate has previously skipped
  or to which the candidate has previously responded"); reading `cat-repeats`. _Oracle:_ stage oracle.
- **"State returned"** (program). Submission `s` carries stage `s` − 1's `CatSessionState` exactly, and no state where
  that stage had none. _Source:_ IG §3.3, §3.4 ("must be sent back ... in the request body of the next Submit Results
  request"); reading `cat-session-state`. _Oracle:_ request oracle.
- **"Presented from the current stage"** (empty). The pool items presented between stage `s`'s arrival and the claim
  of submission `s` + 1 (or the session's end) are its `CatEffectiveItem`s from `k` = 1, in order, at most
  `CatStageCount` of them: `CatPresented (…, s, k).path` is `CatEffectiveItem (…, s, k).path`. _Source:_ IG §4.2 ("they
  must be the first N items"); reading `cat-stage-order`, reading `cat-stage-length`. _Oracle:_ stage oracle.
- **"Stage after prior complete"** (program). A submission that is not closing is claimed in the first write at which
  the `CatStageCount`-th item presented from the stage before it has closed and every closing attempt the submission
  reports is a `ProcessedAttempt`, and in no other write. _Source:_ IG §2.4 ("The results sent to the CAT engine
  include the values set in the Step 2 processing"), §4.2; reading `cat-flow`, reading
  `cat-processed-before-submit`. _Oracle:_ stage oracle.
- **"No instancing"** (empty). No pool item is presented twice in a sitting. _Source:_ IG §4.2 ("support of multiple
  selection of items and instancing ... is not required"); reading `cat-repeats`. _Oracle:_ stage oracle.
- **"Adaptive members are presented"** (containment). A pool item's `MemberPlace` is written by the write that first
  presents it, at that write's moment, and never otherwise. _Source:_ IM §7.1.1.3; reading
  `cat-selected-presented`. _Oracle:_ law oracle.
- **"Unpresented not selected"** (empty). No pool item that a sitting has not presented has a `MemberPlace`, a
  snapshot, an attempt or a place in a report. _Source:_ IM §7.1.1.3; IG §4.3.1; reading `cat-selected-presented`.
  _Oracle:_ law oracle.
- **"Sequence index is the place"** (program). Every `ItemResult` qti-pie sends carries `sequenceIndex` equal to its
  item's `MemberPlace.place`, at least 1. _Source:_ IM §7.1.5.2; reading `cat-sequence-index`. _Oracle:_ request
  oracle.
- **"No stage after part end"** (check). No `CatStage` with `s` ≥ 1 is of an answer at or after its part's
  `PartEnd`. _Source:_ reading `part-end-closes`; reading `cat-part-end`. _Oracle:_ law oracle.
- **"Reported attempt processed"** (containment). Every `CatSubmissionAttempt (child, stage, package, path) → section,
  s, at` is of a `ProcessedAttempt` of that item at `at` (a skip's `DefaultSubmission` among them), its item's last,
  committed at or before its submission's claim; and its item is a pool item of `section`. _Source:_ IG §2.4, §4.3.1
  (a reported item's values are those after its processing); reading `cat-processed-before-submit`, reading
  `cat-skipped-item`. _Oracle:_ law oracle.
- **"Reported once"** (key). `CatSubmissionAttempt (child, stage, package, path)`: an item's closing attempt is first
  reported by one submission. _Source:_ reading `cat-flow`. _Oracle:_ law oracle.
- **"Every closed item reported"** (empty). Every pool item closed before a submission's claim has a
  `CatSubmissionAttempt` of that submission or an earlier one; and every item presented in a session that ended
  `engine` or `platform` has one. _Source:_ IG §4.3.1 (minimal report: "all items ... attempted"); reading
  `cat-maximal-report`, reading `cat-part-end`. _Oracle:_ request oracle.
- **"Report is maximal"** (program). Each `submitResults` carries exactly the maximal report the ledger's facts give
  at its claim's instant. _Source:_ IG §4.3.1 ("A platform must not include variables beyond those included in a
  maximal results report"); reading `cat-maximal-report`, reading `cat-builtins`, reading
  `cat-skipped-item`, reading `cat-datestamps`, reading `cat-value-forms`, reading `cat-primitive-types`
  and reading `cat-context-variables`. _Oracle:_ request oracle.
- **"Closing at part end"** (program). A part ending by the candidate or by time (`PartEndedBy` `candidate` or `time`)
  with its session open and some closed pool item unreported claims one `CatSubmissionClosing` in the first write at
  which no request of the session is outstanding and every closing attempt it reports is a `ProcessedAttempt`, and no
  other submission follows it. _Source:_ IG §2.4, §4.2; reading `cat-part-end`, reading
  `cat-processed-before-submit`. _Oracle:_ sequence oracle.
- **"Withdrawn at an administration's end"** (check). A `CatSessionEnd` by `withdrawn` is of a session whose part
  ended by an administration (`PartEndedBy` `event`), at or after that end; and no `CatSubmissionClosing` is of a
  session whose part ended so. _Source:_ IG §3.5 ("a candidate session should be aborted, exceptionally"); IM §5.3.2,
  §2.4; reading `cat-part-end` (the lead's ruling, 2026-12-09, for metis SERVE row 1b). _Oracle:_ law oracle.
- **"Session ended once"** (key, containment). `CatSessionEnd (child, stage, section)`; one `unavailable` has no
  `CatSessionRequest`, every other is of one; its `s` is the number of the session's submissions. _Source:_ IG §4.2;
  reading `cat-session-end`, reading `cat-engine-failure`. _Oracle:_ law oracle.
- **"End by engine at an answer"** (check). A `CatSessionEnd` by `engine` is of the `CatSubmissionAnswer` of its `s`,
  at that answer's instant, and that answer has no `CatStage`. _Source:_ IG §4.2; reading `cat-session-end`.
  _Oracle:_ law oracle.
- **"Nothing after a session's end"** (check). No `CatSubmission`, and no presentation of a pool item of the section,
  is after its `CatSessionEnd`. _Source:_ IG §4.2 ("the sessionIdentifier becomes invalid and no further requests
  should be made"); IM §5.3.2. _Oracle:_ law oracle.
- **"Abort only what qti-pie ended"** (check). A `CatSessionAbort` is of a `CatSession` whose `CatSessionEnd` is by
  `platform`, `abandoned` or `withdrawn`. _Source:_ IG §3.5, §4.2; reading `cat-end-operations`, reading
  `cat-part-end`. _Oracle:_ law oracle.
- **"Session ends with its part"** (program). Once a session's part has ended, the session has a `CatSessionEnd` as
  soon as no request of it is outstanding and, at an end by the candidate or by time, no closed item it has not
  reported awaits processing; at an administration's end the end's write ends it `withdrawn` where no request of it is
  outstanding, and ends no session that is not live (ended by its engine, `lost`, `abandoned` or `unavailable`). At
  either end, a session whose registration the end's read finds ended ends `section`, with no call. _Source:_ reading
  `cat-part-end`, reading `cat-processed-before-submit`. _Oracle:_ sequence oracle; every way a session is not live at
  an administration's end (`cat-sessions.db.test.ts`).
- **"Test ends with its last section"** (containment). Every `CatSessionEnd` of the session of its test's last
  adaptive section, one no member outside it and no part follows, is of its part's `PartEnd`, the test's last, written
  by the same write or before it: the session of such a section ends only with its part, and the write that ends it on
  its own (by its engine, `lost`, `abandoned`, `section`, `unavailable`) ends the part and the test, by `event`, at its
  instant, so a sitting is never left live with nothing to present. Such a write makes its sitting final where nothing
  else holds it ("Final after the engines"). _Source:_ IG §4.2 ("the sessionIdentifier becomes invalid and no further
  requests should be made"); reading `cat-session-end`; the coordinator's ruling C1 (2026-12-09). _Oracle:_ law
  oracle; a write that leaves the session live past the last section refused (`cat-sessions.db.test.ts`).
- **"Owed abort settled"** (program). Every `CatAbortOwed` is settled: `endSession` is sent, and sent again only
  while its outcome is unknown, until an answer settles it. _Source:_ IG §3.5; reading `cat-not-idempotent`,
  reading `cat-engine-failure`. _Oracle:_ crash oracle.
- **"Incident of a session"** (containment). Every `CatSessionIncident` is of a `CatSessionRequest`, gapless from
  `i` = 1, each detail row of an incident. _Source:_ reading `cat-status`. _Oracle:_ law oracle.

## Requests

- **"One outstanding request"** (program). No request of a session is sent while another of it awaits its answer
  (`CatOutstanding` holds at most one row a session), and none of a registration while another of it does. _Source:_
  IM §4.4; reading `cat-one-outstanding`. _Oracle:_ sequence oracle.
- **"Claimed before sent, never resent"** (program). Every `createSection`, `createSession` and `submitResults` is sent
  only after its claim commits, and a claim is sent again only where its earlier sending came back `notSent`,
  `server_busy` or `unauthorisedrequest`. _Source:_ IM §5.2.1, §5.3 ("This request is NOT idempotent"); IG §3.1;
  reading `cat-not-idempotent`. _Oracle:_ crash oracle.
- **"Every moment the sitting's"** (containment). Every `at` of a session relation is a `TestMoment` of its sitting.
  _Source:_ the ledger's clock. _Oracle:_ law oracle.

## The engine's outcomes

- **"Outcome of an answer"** (containment). Every `CatOutcome` is of a `CatSubmissionAnswer`, gapless from `o` = 1;
  every `CatOutcomeItem`, `CatOutcomeBaseType`, `CatOutcomeView`, `CatOutcomeInterpretation`,
  `CatOutcomeLongInterpretation`, `CatOutcomeNormalMaximum`, `CatOutcomeNormalMinimum`, `CatOutcomeMasteryValue` and
  `CatOutcomeValue` of a `CatOutcome`, and every `CatOutcomeValueField` of a `CatOutcomeValue`; every
  `CatEngineContext` of a `CatSubmissionAnswer`. _Source:_ IM §7.1.9; IG §4.3.2. _Oracle:_ law oracle.
- **"Outcome of a pool item"** (containment). Every `CatOutcomeItem.path` is a pool item document of the session's
  section. _Source:_ IG §4.3.1 ("must never include ... items outside the adaptive section"); reading
  `cat-engine-outcomes`. _Oracle:_ law oracle.
- **"Values of an outcome"** (check). An outcome's values run gapless from `v` = 0; a `single` one has at most one; a
  `record` one's every value has a `CatOutcomeValueField`, and no other's does; a non-record outcome has a
  `CatOutcomeBaseType` and a record one has none, and every value of a non-record outcome has its base type as its
  tag. _Source:_ IM §7.1.9.3, §7.1.19, §7.3.2; reading `cat-value-forms`. _Oracle:_ schema oracle.
- **"Feeds its scope"** (empty). Every `CatOutcomeFeeds.target` is either an outcome declaration of the outcome's
  scope (its item's document, or the test) with `external-scored="externalMachine"`, or a name no variable of that
  scope bears; and no ignored outcome feeds. _Source:_ IG §4.3.2; reading `cat-outcome-merge`. _Oracle:_ merge
  oracle.
- **"One owner a test outcome"** (key). `CatTestOutcomeOwner (child, stage, target)`; its engine is that of the
  earliest answer whose report fed the target. _Source:_ IG §4.3.2 ("may not be overwritten by a different CAT engine
  for a later adaptive section"); reading `cat-outcome-merge`. _Oracle:_ merge oracle.
- **"One latest engine value"** (key). `CatTestOutcomeLatest (child, stage, target)` and
  `CatItemOutcomeLatest (child, stage, path, target)`, each the latest feed of its target. _Source:_ reading
  `cat-engine-value-in-force`. _Oracle:_ merge oracle.
- **"Processing sees the engine"** (program). Every run of a test's outcome processing, stored or carried in a
  report, starts each fed variable at the engine's latest value of it, and the run of each answer's write, a stored
  run after the end, and the test outcomes a report carries each equal one run over the item sessions and the engine's
  latest values at that instant. _Source:_ IG §4.3.2; reading `cat-processing-order`, reading
  `cat-engine-value-in-force`. _Oracle:_ reference engine.

## Amended laws of the ledger

Each of these replaces or adds to a law the ledger states now ([qti-bridge.md](qti-bridge.md)).

- **"Members placed"** (amended, containment). A sitting's places are exactly its placed members, one each: every
  member before the test's first adaptive section, placed by the take; every presented pool item, placed by the write
  that presents it; and every static member with no open adaptive section before it, open meaning neither its session
  nor its part has ended, placed by the write that ends the last such session or part, which presents the first of
  them only where the part goes on. _Source:_ reading `cat-selected-presented`. _Oracle:_ law oracle.
- **"Placed in order"** (amended, check). A member placed after another is after it in the sitting's order: within a
  run of static members by the test's order and ranks, as now; within an adaptive section by presentation; and an
  adaptive section's members after every member before the section and before every member after it. _Source:_
  IM §7.1.5.2; reading `cat-sequence-index`. _Oracle:_ law oracle.
- **"Delivered shape"** (amended, containment). A test with a pool item whose response processing can await an
  evaluation, one holding an application of a recorded class (`RecordedApplication`, a handoff's among them), is not
  delivered: a submission reports an item only once its attempt is processed, and no write claims the submission when
  the evaluation arrives. The refusal keys on what the processing can await, not on an interaction's kind. _Source:_
  reading `cat-processed-before-submit`; [open-questions.md](open-questions.md), "Pool items whose processing may
  await an evaluation". _Oracle:_ content oracle; the sitting of such a test refused (`cat-sessions.db.test.ts`).
- **"Scored by its engine"** (containment, added). Every item session of an item that declares an `externalMachine`
  outcome is its sitting's place of a pool item of its test (`PoolPlace`): such an item, no bar to service as a pool
  item ("Served for credit", amended), is served only where its section's engine scores it, never taken alone or as a
  static member. _Source:_ IG §4.3.2 ("If an outcome variable is to be provided by the CAT engine then the outcome
  variable should be declared as external-scored ... with a value of externalMachine"); reading
  `cat-engine-value-in-force`. _Oracle:_ law oracle.
- **"Sitting order"** (amended, check). A sitting's end by the candidate is after the sitting's last visit, as now; an
  end by the delivery's event may share the visit's instant: a start that leaves nothing to present opens the visit
  and ends the test in one write ("Test ends with its last section"). _Source:_ the coordinator's ruling C1
  (2026-12-09). _Oracle:_ law oracle; a start whose `createSession` fails in a test nothing follows the section of
  (`cat-sessions.db.test.ts`).
- **"Final after the engines"** (check, added). A `SittingFinal` is of a sitting every `CatSessionRequest` of which has
  a `CatSessionEnd`, and none of which has a `CatOutstanding` row. _Source:_ IG §4.3.2 (processing "may refer to the
  outcome variables reported by the CAT engine"); reading `cat-processing-order`. _Oracle:_ law oracle.
