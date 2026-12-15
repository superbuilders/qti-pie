# CAT properties

How qti-pie's CAT is tested: the engine every property calls, the cases it draws, the oracle each law of
[laws.md](laws.md) names, and the properties of each operation of [engine-seam.md](engine-seam.md). Every oracle is
written from CAT and QTI 3.0.1 as this folder reads them, apart from the code it tests: the specification, an exhaustive
search against stated invariants, or a fixture with a known answer (AGENTS.md). A property draws a case, runs qti-pie's
programs on it against a real cluster through a login's `DbLayer`, and compares what they wrote and sent with what its
oracle derives; a failure names the law it broke and shrinks to the smallest case that breaks it. qti-pie's conformance
to CAT is these properties (README, "Sources").

## The scripted engine

Every property calls the seam through the scripted engine: an engine of the seam that answers each call from a script
the property draws and records every call it receives, with its in parameters exactly. It chooses and computes
nothing, so a property tests qti-pie's half of CAT and never an engine's (reading `cat-roles`); metis's policy is
never under test here. A script draws, for each call:

- **the call**: an answer, or a throw, which fails the write the call is made in and leaves nothing of it;
- **the status**: each of the twelve pairs of `imsx_codeMajor` and `imsx_severity`, the six IM App. B Table B1.1
  permits and the six it does not; code minors none, each of the seven `CodeMinor` terms alone, two of them in either
  order, a term outside the vocabulary, or an `imsx_codeMinor` with no field; a code major or severity outside its
  vocabulary; a description or none;
- **the out parameters**: each present or absent; an identifier fresh, one the same engine returned before for a
  section or a session, empty, or of 1, 503 or 504 UTF-8 bytes, in ASCII and in multibyte characters;
- **the stages**: up to three identifiers of pool items in any order and with repeats, one outside the pool, one that
  is no QTI identifier; a `stageLength` absent, 0, each value from 1 to the list's length, or the length plus one;
  `nextItems` absent or empty; a `sessionState` absent, empty, plain, or holding a carriage return, a line feed or a
  tab;
- **the reports**: `ItemResult`s of presented items, of items staged and never presented, of pool items never staged,
  and of items outside the pool; a `TestResult` or none; outcome, response and template variables of every cardinality
  and base type, with values inside and outside their base type's lexical space; record values with and without field
  identifiers; one name twice in one result; names that collide with declarations of every kind; two results of one
  item with one datestamp; a `Context` with session identifiers and a `sourcedId`;
- **the sections** `getSection` returns: item sets of every form the rules name, and `Section`s with and without
  `sectionConfiguration`, with metadata attributes inside and outside their types.

A script is a value, so a failing case shrinks by shrinking its script.

## The generators

Cases are drawn from small spaces, exhaustively where a space is finite and small, at random beyond it:

- **Tests**, published through pantry: an adaptive section at the top of its part, nested in a section, or holding a
  section, a section ref or an include; zero to three pool items; its settings, usage data and metadata refs each
  absent, resolving in the package, resolving outside it, or naming no entry; a usage data target rooted at
  `ud:usageData` or not; a metadata target that is a `qtiMetadata` XML document, a JSON object with the IM's attribute
  names, the IG's App. B shape, another JSON value, another XML document, or neither; each pool item's `SCORE` declared
  single and float, of another cardinality or base type, or not at all; every navigation and submission mode of the
  part; pre-conditions and branch rules on pool item refs, branch rules targeting them, and both on the section;
  `externalMachine` and `human` declarations, with and without `variable-identifier-ref`, in pool items and in the
  test; one or two adaptive sections, of one engine or two, each href rostered or not.
- **Registrations**: register, verify and retire in every order, two programs of one registration at once, and two
  registrations at once.
- **Sittings**: a candidate's steps (enter, move on, skip; end the part by the candidate, by time or by
  administration; suspend and resume), a static member whose processing awaits an evaluation with the evaluation's
  write before, at or after the section and the part's end, two sittings of one test at once, and the process killed
  between any two writes and during any call.

The exhaustive spaces: pools of at most three items; at most three stages of at most three identifiers each, with every
`stageLength` and every pattern of repeats; every status pair with no code minor and with each one alone; every
operation's write, committed and lost before it commits.

## The oracles

### Content oracle

Tests "Pool of its section", "Pool item a member", "Refused not delivered" and "Adaptive only where delivered". From a
generated test's documents alone, the oracle derives by its own reading of QTI 3.0.1 §5.3, IG §2 and the readings each
`AdaptiveRefusalCause` names the test's adaptive sections, their refs, targets and pools, each refusal cause, and
whether the amended `DeliveredTest` delivers the test ([qti-bridge.md](qti-bridge.md), "What is delivered"), and
compares them with pantry's views after publication. Every cause is reached alone and beside each other cause. The
metadata verdict is the oracle's own parse of the target against the IM's `QTIMetadata` attributes (IM §7.1.11), apart
from publication's.

### Law oracle

Tests every law of kind key, containment, check or empty that names it, in two ways. First, every state the other
properties reach is read after each write, and every such law is asserted over it, so a law holds over every history
the programs make. Second, for each law, the write that breaks it is made directly against a state the programs
reached, and the database refuses it naming the law's constraint, while the nearest write that keeps the law is
admitted. The breaking writes, each drawn at every position its relation allows:

| Law                                          | A write that breaks it                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "One engine an href"                         | a roster giving an href it already holds a second engine, refused when the schema compiles                                                                                                                                                                                                                                     |
| "Engine ref rostered"                        | a `CatEngineRef` naming no `CatEngine`, which its closed id cannot spell                                                                                                                                                                                                                                                       |
| "Registered delivered"                       | a `CatSectionRequest` of a test not delivered, of a section that is not adaptive, or of an `UnrosteredEngine`'s section                                                                                                                                                                                                        |
| "Engine of its ref"                          | a request whose `engine` is not its section's ref's engine                                                                                                                                                                                                                                                                     |
| "Registrations in turn"                      | request `n` + 1 while `n` has no end, or with `n` missing                                                                                                                                                                                                                                                                      |
| "Section answers its request"                | a `CatSection` of no request, of another engine or of one that says it was answered with none; a request committed without the answer it says, its `CatSection` or a `failed` end                                                                                                                                              |
| "Section LUID unique"                        | a `CatSection` whose `(engine, identifier)` another holds                                                                                                                                                                                                                                                                      |
| "Section and session LUIDs disjoint"         | a `CatSession` whose `(engine, identifier)` a `CatSection` holds, and the converse                                                                                                                                                                                                                                             |
| "Read after registration"                    | a read of no `CatSection` or with `r` missing; an item or digest of no read; a read committed with no `CatSectionReadSection` or no item                                                                                                                                                                                       |
| "Nothing after a registration's end"         | a write of a registration after its ending write or after a gap in its writes; a read in its ending write; an end at no ending write, or an ending write with no end; a session's request, submission, or end by `abandoned`, `platform` or `withdrawn` at no `CatSessionCall`, as at a write that read its registration ended |
| "Usage data and metadata as referenced"      | a usage data or metadata digest of a request whose section has no such ref, or a request committed without one its section's ref calls for                                                                                                                                                                                     |
| "Registration ended once"                    | a second `CatSectionEnd`; an end of no request; `retired` or `unknown` with no `CatSection`; `failed` of a request that says it was answered with a section                                                                                                                                                                    |
| "Incident of a registration"                 | an incident of no request, of a session's operation, or with `i` missing; a rule row of no incident; a code minor with `m` missing                                                                                                                                                                                             |
| "Every moment the registration's"            | a registration row whose `at` is no moment of its own registration, or a request at no first write; a moment of no request, a second write of one number, or one numbered 0                                                                                                                                                    |
| "Session in an adaptive section of its test" | a `CatSessionRequest` whose section is no adaptive section of its sitting's test                                                                                                                                                                                                                                               |
| "Session on a usable registration"           | a `CatSessionRequest` naming a registration of its section that has no `CatSection`; a `CatSessionCall` on a registration other than its session's request's                                                                                                                                                                   |
| "Session answers its request"                | a `CatSession` of no request, of an engine other than its registration's, or at an instant not after its request                                                                                                                                                                                                               |
| "Session LUID unique"                        | a `CatSession` whose `(engine, identifier)` another holds                                                                                                                                                                                                                                                                      |
| "First stage at creation"                    | a `CatSession` committed without stage 0, or stage 0 of no `CatSession`                                                                                                                                                                                                                                                        |
| "Submissions in turn"                        | submission 1 of no `CatSession`; submission `s` + 1 with no answer to `s`; a claim not after the one it follows                                                                                                                                                                                                                |
| "Submission answers its claim"               | a `CatSubmissionAnswer` of no claim, or not after it                                                                                                                                                                                                                                                                           |
| "Stage of an answer"                         | a stage `s` ≥ 1 of no answer to `s`, or of a closing submission's answer                                                                                                                                                                                                                                                       |
| "Stage holds items"                          | a stage committed with no item or with `i` missing; an item, length or state of no stage                                                                                                                                                                                                                                       |
| "Stage length bound"                         | a `CatStageLength` above its stage's number of items                                                                                                                                                                                                                                                                           |
| "Adaptive members are presented"             | a pool item's `MemberPlace` written by a write that does not present it, or by one after the write that first did                                                                                                                                                                                                              |
| "Unpresented not selected"                   | a `MemberPlace`, a response snapshot or an attempt of a pool item the sitting has not presented                                                                                                                                                                                                                                |
| "No stage after part end"                    | a stage `s` ≥ 1 whose answer is at or after its part's `PartEnd`                                                                                                                                                                                                                                                               |
| "Reported attempt processed"                 | a `CatSubmissionAttempt` of an attempt with no `ProcessedAttempt`, not its item's last, committed after its submission's claim, or of an item outside the section's pool                                                                                                                                                       |
| "Reported once"                              | a second `CatSubmissionAttempt` of one item in one sitting                                                                                                                                                                                                                                                                     |
| "Session ended once"                         | a second `CatSessionEnd`; `unavailable` beside a request; any other end with none; an `s` other than the session's number of submissions                                                                                                                                                                                       |
| "End by engine at an answer"                 | an end by `engine` of no answer to its `s`, at another instant, or beside a stage of that answer                                                                                                                                                                                                                               |
| "Nothing after a session's end"              | a submission's claim, or a presentation of a pool item of the section, after its `CatSessionEnd`                                                                                                                                                                                                                               |
| "Abort only what qti-pie ended"              | a `CatSessionAbort` of no `CatSession`, of a session not ended, or of one ended `engine`, `lost` or `section`                                                                                                                                                                                                                  |
| "Withdrawn at an administration's end"       | a `withdrawn` end of a session whose part ended by the candidate or by time, or before its part's end; a `CatSubmissionClosing` of a session whose part an administration ended                                                                                                                                                |
| "Test ends with its last section"            | an end of the session of its test's last adaptive section, nothing following it, committed with its part not ended                                                                                                                                                                                                             |
| "Incident of a session"                      | an incident of no request, or with `i` missing; a detail row of no incident                                                                                                                                                                                                                                                    |
| "Every moment the sitting's"                 | a session row whose `at` is no `TestMoment` of its sitting                                                                                                                                                                                                                                                                     |
| "Outcome of an answer"                       | an outcome of no answer, or with `o` missing; a detail or value of no outcome; a field of no value; a context row of no answer                                                                                                                                                                                                 |
| "Outcome of a pool item"                     | a `CatOutcomeItem` naming a document outside the section's pool                                                                                                                                                                                                                                                                |
| "Members placed"                             | a `MemberPlace` of a member no write has yet made placeable (an unpresented pool item, a member after an open adaptive section), or a take, presentation, session end or part end committed without a place it owes                                                                                                            |
| "Placed in order"                            | a member placed out of its run's order, out of presentation order, or out of the order of the sections                                                                                                                                                                                                                         |
| "Final after the engines"                    | a `SittingFinal` of a sitting with a session that has no `CatSessionEnd` or has a request outstanding                                                                                                                                                                                                                          |
| "Delivered shape"                            | a sitting of a test with a pool item whose response processing holds an application of a recorded class                                                                                                                                                                                                                        |
| "Scored by its engine"                       | an item session of an item declaring an `externalMachine` outcome that is no place of a pool item of its sitting's test: a take of the item alone, or as a static member                                                                                                                                                       |
| "Sitting order"                              | a sitting's end by the candidate at its last visit's instant, or by `event` before it                                                                                                                                                                                                                                          |

### Schema oracle

Tests "LUID bound", "Answer valid or an incident" and "Values of an outcome". The oracle holds its own statement of the
validation rules of [engine-seam.md](engine-seam.md), written from the IM's classes, multiplicities and vocabularies
(IM §7) and the readings each rule cites, and for each operation:

- an answer breaking one rule alone is one incident of kind `invalid` naming the rule, and nothing else of the answer
  is written: no `CatSection`, read, `CatSession`, stage, outcome or context;
- an answer breaking two rules names the earlier in the rules' order;
- a valid answer is recorded whole: every attribute kept equals the script's, and reading the relations back gives the
  answer's kept parts again, outcomes in their order and values in their lexical forms;
- an answer whose status is not a success, with out parameters that break any rule, is read by its status alone;
- LUIDs of 0, 1, 503 and 504 UTF-8 bytes, in ASCII and in multibyte characters, and values of each base type at the
  edges of its lexical space and just outside them, land on the right side of `luidForm` and `valueForm`.

A direct write breaking "LUID bound" or "Values of an outcome" is refused, as the law oracle refuses any.

### Request oracle

Tests "Section sent as written", "State returned", "Sequence index is the place", "Every closed item reported" and
"Report is maximal". From the ledger's facts at a claim's instant, the oracle computes by its own reading the in
parameters the claim must send, and compares them with what the scripted engine received, byte for byte where the IM's
type is text:

- **`createSection`**: `sectionConfiguration` is the Base64 (RFC 4648 §4, padded, no line break) of the settings
  target's bytes, or of its canonical XML where pantry stores it as a document; `qtiUsagedata` that of the usage data
  document's canonical XML; `qtiMetadata` the metadata file's record; each digest the SHA-256 of the text sent.
- **`createSession`**: the child's PNP, the Base64 of afa-pnp's canonical text, and the prior data exactly as the
  application gave them (zero to two prior pairs, none with a `glossaryURI`), the PNP recorded by the digest of what was
  sent and each pair as sent, none where none was given, and never demographics (reading `cat-pnp-demographics-prior`).
- **`submitResults`**: `sessionState` stage `s` − 1's, byte for byte, and none where it had none; the results set the
  maximal report (reading `cat-maximal-report`), exactly:
  - an `ItemResult` for each item closed in the session up to the claim, named by its ref's identifier, with
    `sequenceIndex` its `MemberPlace.place`, its datestamp the instant the step that closed it read the sitting, the
    same at every submission (reading `cat-datestamps`), status `final`, and its declared and built-in response,
    template and outcome variables at the claim, typed as their declarations (reading `cat-builtins`), and the
    undeclared outcomes this session's engine set on it, at their values in force; `choiceSequence` where its
    interaction shuffles, the order plate presented its choices in under the item session's shuffle seed, derived and
    never stored; no `correctResponse`, no `candidateComment`, no context variable (reading `cat-context-variables`);
    a skipped item's with no declared response variable and no `SCORE` (reading `cat-skipped-item`);
  - a `TestResult` with the test's identifier, the instant the claim's step read the sitting, the test's declared
    outcomes at one run of its outcome processing at the claim, and the undeclared outcomes this session's engine
    set, at their values in force;
  - nothing another engine owns, at either level (reading `cat-outcome-merge`), and no `Context`;
  - every value in its lexical form (reading `cat-value-forms`), every `DateTime` in UTC with six fractional
    digits, and every `NormalizedString` sent with no carriage return, line feed or tab (reading
    `cat-primitive-types`).
- **`getSection`**, **`endSection`**, **`endSession`**: the identifiers the engine handed out, as text.

And every item presented in a session that ended `engine` or `platform` was reported by one of its submissions;
a session ended `withdrawn` sent nothing after its part's end.

### Status oracle

Tests "Status of its kind". For every operation, every status pair with no code minor, with each code minor alone and
with two in both orders, the oracle derives by its own statement of the seam's "Outcomes" the outcome and the writes
the answer makes, and compares: the incident's kind, its status, its code minor fields in order with their names, its
description and its rule, each exactly as the answer gave it; a success with severity `warning` writes the success and
a `warning` incident beside it; `server_busy` and `unauthorisedrequest` are failures like any other, recorded once and
never sent again. A direct write breaking the law (a `warning` incident with another status, a `failure` one with
`success`, an `invalid` one with no rule, a rule row of an incident of another kind, a code minor row or a description
of no status, an `invalid` incident under a rule other than `statusTerm` with no status, one under `statusTerm` with a
status, a status of an incident that says it carries none, or none of one that says it carries one) is refused.

### Sequence oracle

Tests "Session on a usable registration", "Closing at part end", "Session ends with its part" and "One outstanding
request". The oracle is a state machine of the protocol, written from IM §4.4's
typical sequence, IM §2's use cases, IG §3 and the readings of the flow: a registration is unregistered, created, read
in agreement or not, or ended by each `CatSectionEndBy` term; a session is unrequested, claimed, at stage `s`,
awaiting submission `s`, waiting for processing, ended by each `CatSessionEndBy` term, owing an abort, or aborted. Run
beside the programs over interleavings of registrations and sittings, it checks that every call the scripted engine
receives is one the machine allows at that point, and that every write leaves the machine's next state. Its cases:

- a take reads no registration, and a section's entry with none usable ends its session `unavailable` with no
  request; a verify that disagrees after one that agreed leaves the section unusable, and one that agrees again makes
  it usable;
- a retire, an `unknownobject` or a disagreeing verify landing between the take and the section's entry ends the
  session `unavailable` with no request; a retire or an `unknownobject` landing during the session ends it `section`
  at its next step with nothing sent, and a disagreeing verify leaves it as it was; a `createSession` answered
  `unknownobject` ends the session `section`, and the application's retire after the write ends the registration
  `unknown` (ruling B8), leaving `catUnknownSections` empty;
- a start, an open or a session's end that leaves nothing to present, the test's last adaptive section followed by
  nothing: the write ends the test, its parts by `event`, and `SittingFinal` holds after it (ruling C1);
- a part's end by the candidate and by time in every state of a session: no request outstanding with an item
  unreported (a closing submission), nothing unreported (`platform`), a request outstanding (the answer write
  proceeds, a remote seam's case);
- an administration's end in the same states: no submission is claimed, and a live session ends `withdrawn`, its
  `endSession` sent (reading `cat-part-end`); a session not live (ended by its engine, `lost`, `abandoned`,
  `unavailable`) is not touched, one whose registration was retired ends `section` with no call, and the static
  members after the section are placed; a static member's evaluation pending at the end holds `SittingFinal` until
  the evaluation's write, which calls no engine;
- two programs of one session, or of one registration, racing: the scripted engine's log shows no two calls of one
  session or registration outstanding at once (reading `cat-one-outstanding`).

### Stage oracle

Tests "Staged from the pool", "New item in every stage", "Presented from the current stage", "Stage after prior
complete" and "No instancing". From a session's stages and presentations, the oracle derives by reading
`cat-repeats`, reading `cat-stage-length` and reading `cat-stage-order` each stage's effective items and count,
the items to present and in what order, and the write that must claim each submission, and compares them with
`CatEffectiveItem`, `CatStageCount`, `CatPresented` and the submission's claim. It is exhaustive over the small spaces
above, with a static member's evaluation pending before the section's entry and after its end, and a suspension
between any two steps; no pool item's processing awaits an evaluation ("Delivered shape"). A stage naming an item outside the pool or holding no effective item is never
recorded (`stageOutsidePool`, `stageNothingNew`).

### Merge oracle

Tests "Feeds its scope", "One owner a test outcome" and "One latest engine value". From each answer's kept outcomes and
the declarations of their scopes, the oracle derives by reading `cat-outcome-merge`, reading
`cat-variable-identifier-ref` and reading `cat-engine-outcomes` each outcome's feed or cause of being ignored, each
test-level target's owner, and each variable's latest engine value, and compares them with `CatOutcomeFeeds`,
`CatOutcomeIgnored`, `CatTestOutcomeOwner`, `CatTestOutcomeLatest` and `CatItemOutcomeLatest`. Its cases: under the
reported name, a declaration of every kind (`externalMachine` with and without a `variable-identifier-ref`, `human`, an
outcome not externally scored, a response, template or context variable, a built-in, none); a name mapped by one
declaration, by two, by none; two engines reporting one test-level name, in either order of their answers; one item
reported twice in one answer, its datestamps in either order; a declaration whose type differs from the report's.

### Crash oracle

Tests "Owed abort settled" and "Claimed before sent, never resent". The process is killed at every point of the seam's
"Crashes" for every operation, the scripted engine having acted on the request or not, and the registration's or
sitting's programs are run again. Against its own statement of that table, the oracle checks:

- a claim with no answer is read as `unknown`, with its incident and its outcome, only once older than the seam's
  deadline (drawn), and never before;
- no claimed request reaches the scripted engine twice, except after `notSent`, `server_busy` or
  `unauthorisedrequest`;
- a `getSection`, `endSection` or `endSession` lost to a kill is made again, the last two only while their outcome is
  unknown, an `unknownobject` to a repeat reading as already ended;
- every `CatAbortOwed` is settled in the end, by a `CatSessionAbort` or by a failure or invalid incident of its
  `endSession`.

### Reference engine

Tests "Processing sees the engine". The reference engine is `@qti-pie/processing`'s public API, run outside the ledger
over a sitting's item sessions, each fed variable started at the engine's latest value of it as the merge oracle derives
it, not at its default. Processing itself is held to its own oracles (specimen's `src/graded.test.ts`, processing's
`src/alpha/operators/rubric-score-draws.test.ts`), so this property tests only what CAT adds: which values processing
starts from, and when it runs (reading `cat-processing-order`, reading `cat-engine-value-in-force`). The run of each
answer write, every stored `TestOutcomeRun` (a closing submission's after the end among them), and the test outcomes
each report carries each equal one reference run at their instant, and a run with nothing new since the last gives the
same values.

## The operations

Each operation's properties, beyond the laws: each row of the seam's "Outcomes" is reached in a case of its own.

| Operation       | Its properties                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createSection` | Called by register for each adaptive section with no live registration, never for an `UnrosteredEngine`'s, with the `Section` the request oracle computes, its request recorded by the write that records its answer; a success writes `CatSection` and calls `getSection` in the same write; a failure (`unknownobject` among them) or an invalid answer ends the registration `failed`, and the section stays unusable; an identifier the engine handed before is `luidReused`, so an engine that mints its identifier from the configuration never registers a retired configuration again; an engine that throws leaves nothing. |
| `getSection`    | Made in `createSection`'s write and by every verify. Agreement, exhaustive over pools of at most three items and reads of at most four identifiers (one outside the pool among them): `CatPoolAgreement` holds exactly where a read's items are the pool as a set, and the latest read decides `CatSectionUsable`; a repeated identifier is `itemSetForm`; `unknownobject` ends the registration `unknown` and its live sessions `section`; the `Section` returned is recorded by digest and compared with nothing (reading `cat-get-section-section`).                                                                              |
| `endSection`    | Called only by retire; a success ends the registration `retired`; `unknownobject` ends it `unknown`; a failure or invalid answer leaves it live with its incident, and nothing is sent again until the application retires it anew; its sessions end `section` at their next step, sending nothing more.                                                                                                                                                                                                                                                                                                                             |
| `createSession` | Called at the section's entry on its usable registration, never where none is usable (`unavailable`, no call); a success writes `CatSession` and stage 0 and presents the first effective item in the answer write; a failure, invalid, unknown or spent retry ends the session `abandoned`, sends no `endSession`, and moves the candidate on past the section; `unknownobject` ends the session `section`, with its incident, and the application's retire after the write ends the registration `unknown` (ruling B8).                                                                                                            |
| `submitResults` | Called by the write the stage oracle names, with the request oracle's report and state; a success merges the outcomes, runs the test's outcome processing, and records stage `s` or ends the session `engine`; a part ended during the call keeps the outcomes and no stage and ends the session `platform` unless the answer ended it; never called once an administration has ended the part, the session ending `withdrawn`; a failure, invalid, unknown or spent retry ends it `abandoned`, owing an `endSession`; `unknownobject` ends it `lost`.                                                                               |
| `endSession`    | Called only for a `CatAbortOwed`, never for a session ended `engine`, `lost`, `section` or `unavailable`; a success or an `unknownobject` writes `CatSessionAbort`; a failure or invalid answer settles it with an incident and is not sent again; an unknown one is sent again.                                                                                                                                                                                                                                                                                                                                                     |

## Coverage

A census test holds the properties to this folder, its oracle the folder's text: it reads the law names, rule names
and terms from these documents, and fails where:

- a law of [laws.md](laws.md) has no property under the oracle it names;
- a validation rule of [engine-seam.md](engine-seam.md) is broken alone by no case;
- a term of `CatSectionEndBy`, `CatSessionEndBy`, `CatIncidentKind`, `CatOutcomeIgnoreCause` or
  `AdaptiveRefusalCause` is reached by no case;
- a row of the seam's "Outcomes" is reached by no case.
