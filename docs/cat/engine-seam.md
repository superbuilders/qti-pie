# The engine seam

The six operations between qti-pie, the consumer, and an engine, the provider (IM §5), stated in IM terms: what each
carries, what qti-pie checks in each answer, what each call writes, and what follows each outcome. The seam is the
whole of the engine as qti-pie sees it (reading `cat-roles`). Its first implementation is metis's policy, a pure
and synchronous function called in process inside the write that records its answer (owner ruling, 2026-12-08: one
write). A remote engine is reached through an adapter that implements the same seam over the binding, which this
folder does not specify (reading `cat-binding-out-of-scope`).

## The shape

The seam is six functions, one per operation, each taking the operation's in parameters and returning an answer. The
parameter and class names are the IM's (IM §5.2, §5.3, §6, §7); a class is its IM attributes at its IM multiplicities.

No attribute is optional in what an engine is handed or returns (Bjorn, 2026-12-09: no optional in what a host sees or
implements). A [0..1] attribute is a closed union decided where its value is made: `Stated` (`stated` with its value,
or `unstated`) where its absence only leaves it unsaid, and a union naming what its absence means elsewhere (a
`sessionState` `carried` or `stateless`, a `stageLength` `whole` or a `count`, a section's usage data and metadata
`referenced` or `unreferenced`, a session's PNP `stated` or `unstated`, a correct response `declared` or
`undeclared`, a result `reported` or `unreported`). A [0..*] attribute is a list, empty where it is absent. An
attribute the IM ties to another is a union over its class, so no combination the IM forbids can be written: a
variable is a `record`, with field values that carry their identifier and base type, or of another cardinality, with
its base type and plain values; a `submitResults` answer is a next `stage`, with its state, or the session's `end`,
which carries none; an answer is discriminated by its code major, out parameters on a `success` alone. CAT 1.0's JSON
form of these classes (an absent attribute omitted, the IG's "omitted, null or empty" read as absent) is
`#ledger/cat/json.ts`'s, for an adapter.

| Operation       | In parameters                                                                                  | Out parameters on success                                                                                         | IM     |
| --------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------ |
| `createSection` | `section: Section`                                                                             | `sectionIdentifier: LUID`                                                                                         | §5.2.1 |
| `getSection`    | `sectionIdentifier: LUID`, `section: Section`                                                  | `items: ItemSet`, `section: Section`                                                                              | §5.2.2 |
| `endSection`    | `sectionIdentifier: LUID`, `section: Section`                                                  | none                                                                                                              | §5.2.3 |
| `createSession` | `sectionIdentifier: LUID`, `section: Section`, `session: Session`                              | `sessionIdentifier: LUID`, `nextItems: NextItemSet`, `sessionState: SessionState` [0..1]                          | §5.3.1 |
| `submitResults` | `sectionIdentifier: LUID`, `section: Section`, `sessionIdentifier: LUID`, `resultSet: Results` | `nextItems: NextItemSet` [0..1], `assessmentResult: AssessmentResult` [0..1], `sessionState: SessionState` [0..1] | §5.3.3 |
| `endSession`    | `sectionIdentifier: LUID`, `section: Section`, `sessionIdentifier: LUID`                       | none                                                                                                              | §5.3.2 |

The multiplicities of out parameters are reading `cat-all-parameters`'s. `createSession` always carries a
`Session`, every attribute of which is optional in the IM (IM §7.1.15): one with no candidate data states no PNP and
no prior data. It
carries the child's PNP (`personalNeedsAndPreferences`, the Base64 of afa-pnp's canonical text) where the application
gives one, through the step's environment (`CatEnv.pnpOf`), and the prior data the application gives the section, each
pair with no `glossaryURI`; it never carries `demographics`, by Bjorn's decision D1 (reading
`cat-pnp-demographics-prior`).

Every call after `createSection` also carries the `Section` its registration was created with, which the IM's
operations do not: a pure engine keeps no registration of its own, so it reads the section's configuration, usage
data and metadata from the call. It is the `Section` the registration's `createSection` sent, byte for byte, as
`CatSectionRequest`'s digests record. An adapter to a remote engine, which keeps its registrations, drops it.

An **answer** is an engine's answer: its `imsx_StatusInfo` (IM §7.1.22: `imsx_codeMajor` and `imsx_severity` [1],
`imsx_description` and `imsx_codeMinor` [0..1]) and, where the status is a success, the operation's out parameters.
An engine called in process always answers. One that throws instead fails the write it was called in, which then
records nothing of the call.

## What qti-pie calls, and when

| Operation       | Called when                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createSection` | the application registers a delivered test's adaptive section that has no live registration                                                                  |
| `getSection`    | after every successful `createSection`, in the same write, and whenever the application asks to verify a live registration                                   |
| `endSection`    | the application retires a live registration                                                                                                                  |
| `createSession` | the candidate reaches the section and its registration is usable ([qti-bridge.md](qti-bridge.md))                                                            |
| `submitResults` | the candidate has moved on from a stage's last presented item, or the part has ended, and every item to report is processed ([qti-bridge.md](qti-bridge.md)) |
| `endSession`    | qti-pie ends a session the engine did not end                                                                                                                |

The rows follow reading `cat-registration` and reading `cat-pool-agreement` (the registration's calls),
reading `cat-flow`, reading `cat-processed-before-submit` and reading `cat-part-end` (the session's),
reading `cat-end-operations` (the two ends) and reading `cat-not-idempotent` (no request is sent twice).

## The writes of a call

A call is made inside one write, and the write is the whole of it:

1. **Read**: the write reads the facts its request is a function of: for a registration, the section's live
   registration and the digests of the files it sends; for a session, the sitting's facts the request carries.
2. **Call**: the engine is called with the in parameters, in process.
3. **Validate**: the answer is checked against the rules below, a pure function of the answer, the request and the
   facts the write read (the pool, the presented items, the engine's earlier identifiers). The identifiers other
   sections and sessions were handed are checked again by the write's laws under their keys ("Section LUID unique",
   "Session LUID unique").
4. **Record**: the same write records the request (`CatSectionRequest`, `CatSessionRequest`, `CatSubmission`) and
   its outcome (below) together, at one instant of the registration's or the sitting's clock.

The write commits whole or not at all. No request is ever recorded without its answer ("Section answers its
request"), so no claim is ever found unanswered, and none is ever sent again. A write refused by a law, or lost to a
crash, leaves nothing, and the application decides afresh whether to call. The engine was called, but a pure engine's
call leaves no trace of its own (reading `cat-not-idempotent`). A remote engine's adapter, where a request may
act and then lose its answer, is out of scope (README, "Scope").

A section's registrations' writes take turns at its clock's head (`CatSectionMoment`, in no unit, its scope the
section's path, place and test package), each numbered within its registration and following one that did not end
it, and a session's under its sitting's. A session's engine-calling write reads its registration's end absent under
the end row's own lock, which a write of the end takes exclusive, so no session call is claimed after its
registration's end commits ([open-questions.md](open-questions.md), "The end read absent"). Sessions and
registrations call concurrently (reading `cat-one-outstanding`).

## Validation

An engine's answer is **invalid** where it breaks one of these rules; qti-pie checks them in this order, records the
first broken as the incident's `CatInvalidRule`, and keeps nothing else of the answer (reading `cat-status`).
Each rule's name is its `CatInvalidRule` term.

| Rule                    | The answer breaks it where                                                                                                                                                                                                                                                      | Source                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `statusTerm`            | `imsx_codeMajor`, `imsx_severity` or a code minor value is no term of IM §7.3.8–10, or an `imsx_codeMinor` holds no field                                                                                                                                                       | IM §7.1.20–22, §7.3.8–10                                                  |
| `statusPair`            | the pair is `processing` with any severity, `success`/`error`, `failure`/`warning` or `unsupported`/`warning`                                                                                                                                                                   | IM App. B Table B1.1; reading `cat-status`                                |
| `outMissing`            | a success lacks an out parameter the operation requires                                                                                                                                                                                                                         | IM §5; reading `cat-all-parameters`                                       |
| `luidForm`              | a `sectionIdentifier` or `sessionIdentifier` returned is empty or longer than 503 UTF-8 bytes                                                                                                                                                                                   | IM §7.2.2; reading `cat-luid`                                             |
| `luidReused`            | a returned `sectionIdentifier` or `sessionIdentifier` is one the same engine returned before, for a section or a session                                                                                                                                                        | IM §7.2.2; reading `cat-luid`                                             |
| `itemSetForm`           | `items` holds no identifier, an identifier that is no QTI identifier, or one identifier twice                                                                                                                                                                                   | IM §7.1.6.1; reading `cat-pool-agreement`                                 |
| `sectionForm`           | `section` lacks `sectionConfiguration`, or an attribute is not of its IM type (reading `cat-primitive-types`: a `QTIMetadata` attribute outside its type or vocabulary, a `String256` over 256 code points)                                                                     | IM §7.1.11, §7.1.14, §7.2.4                                               |
| `stageMissing`          | `createSession`'s `nextItems` names no item                                                                                                                                                                                                                                     | IG §3.3, §4.2; reading `cat-session-end`                                  |
| `stageItemForm`         | a stage identifier is no QTI identifier                                                                                                                                                                                                                                         | IM §7.1.8.1; reading `cat-luid`                                           |
| `stageOutsidePool`      | a stage names an item that is no pool item of the section                                                                                                                                                                                                                       | IG §2.2; laws.md "Staged from the pool"                                   |
| `stageLength`           | `stageLength` exceeds the number of identifiers listed, or a stage with no identifier has a `stageLength` above 0                                                                                                                                                               | IG §4.2; reading `cat-stage-length`, reading `cat-session-end`            |
| `stageNothingNew`       | a stage has no effective item                                                                                                                                                                                                                                                   | IG §4.2; reading `cat-repeats`                                            |
| `stateForm`             | a `sessionState` holds a carriage return, line feed or tab                                                                                                                                                                                                                      | IM §7.2.3; reading `cat-session-state`                                    |
| `stateAtEnd`            | a `submitResults` answer that ends the session carries a non-empty `sessionState`                                                                                                                                                                                               | IG §4.2; reading `cat-session-end`                                        |
| `resultForm`            | an `AssessmentResult` class lacks a [1] attribute, holds more of one than its multiplicity, holds an attribute outside its IM type (reading `cat-primitive-types`) or vocabulary, has a `normalMaximum` that is not positive, or a `ResponseVariable` lacks `candidateResponse` | IM §7.1.1–7.1.19                                                          |
| `resultItemOutsidePool` | an `ItemResult` names an item that is no pool item of the section                                                                                                                                                                                                               | IG §4.3.1; reading `cat-engine-outcomes`                                  |
| `resultItemNotStaged`   | an answer holding a `TestResult` holds an `ItemResult` of a pool item no stage of the session named                                                                                                                                                                             | IM §7.1.1.3, §7.1.18; reading `cat-engine-outcomes`                       |
| `resultDatestampTie`    | two `ItemResult`s of one item have one datestamp                                                                                                                                                                                                                                | reading `cat-engine-outcomes`                                             |
| `resultNameTwice`       | one variable name appears twice in one `ItemResult`, or twice in the `TestResult`                                                                                                                                                                                               | reading `cat-engine-outcomes`                                             |
| `valueForm`             | a value is outside its base type's lexical space, a `single` variable has two values, a `record` value lacks its `fieldIdentifier`, a non-record value has one, a non-record variable has no `baseType`, or a record variable has one                                           | IM §7.1.9, §7.1.12, §7.1.17, §7.1.19, §7.3.1–2; reading `cat-value-forms` |

An answer whose status is not a success is checked only by `statusTerm` and `statusPair`: its out parameters are not
read (reading `cat-all-parameters`). What is checked and then dropped (response and template variables, sequence
indexes, session statuses, comments, `sourcedId`) is checked by `resultForm` and `valueForm` like what is kept.

## Outcomes

A valid answer's status decides its outcome, the first of these that applies (reading `cat-status`):

- **success** is `success`/`status`;
- **warning** is `success`/`warning`: a success, with a `warning` incident recorded beside it;
- **unknownobject** is a failure whose code minor fields include `unknownobject`;
- **failure** is every other `failure` or `unsupported`, `server_busy` and `unauthorisedrequest` among them;
- **invalid** is an answer that breaks a rule above.

Nothing is sent again. A failure is recorded with its status whole as an incident of kind `failure`, an invalid
answer as one of kind `invalid` naming its rule, and the outcome below follows.

| Operation       | Success, warning                                                                                                                                      | unknownobject                                                                                                                             | failure, invalid                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `createSection` | `CatSection`; then `getSection`, in the same write                                                                                                    | as a failure (no identifier was sent)                                                                                                     | incident; `CatSectionEnd` `failed`                                               |
| `getSection`    | `CatSectionRead` and its items and digests; agreement is derived                                                                                      | incident; `CatSectionEnd` `unknown`                                                                                                       | incident; the registration is as it was                                          |
| `endSection`    | `CatSectionEnd` `retired`                                                                                                                             | incident; `CatSectionEnd` `unknown`                                                                                                       | incident; the registration lives                                                 |
| `createSession` | `CatSession`, `CatStage` 0, its items, length and state; the first effective item is presented                                                        | incident; `CatSessionEnd` `section`; the registration's `CatSectionEnd` `unknown` by the application's retire after the write (ruling B8) | incident; `CatSessionEnd` `abandoned`; no `endSession`, no identifier being kept |
| `submitResults` | `CatSubmissionAnswer`, its outcomes and context; then `CatStage` `s` (with its length and state) or `CatSessionEnd` `engine`; outcome processing runs | `CatSessionEnd` `lost`                                                                                                                    | incident; `CatSessionEnd` `abandoned`; `endSession` owed                         |
| `endSession`    | `CatSessionAbort`                                                                                                                                     | `CatSessionAbort` (already ended)                                                                                                         | incident; settled, not sent again                                                |

The `submitResults` row is the normal case; when the session's part has ended during the call, the success records
the outcomes and the context, no stage and no state, and `CatSessionEnd` `platform` unless the answer was the end
(reading `cat-part-end`), `withdrawn` where an administration ended the part. An administration's end claims no
submission: it ends the session `withdrawn`, owing an `endSession` (reading `cat-part-end`, as amended by the lead's
ruling of 2026-12-09). Every `abandoned`, `lost` and `section` end moves the candidate on past the section with
what was presented (reading `cat-engine-failure`, [qti-bridge.md](qti-bridge.md)), and where nothing follows the
section the same write ends the test ("Test ends with its last section").

A session's write records no registration's row: a `createSession` answered `unknownobject` ends the session, and the
registration it names is the application's to retire after the write (`#ledger/cat-reads.schema.ts` catUnknownSectionsOf
reads every such section not yet ended), whose `endSection` the engine answers `unknownobject` too, ending the
registration `unknown` (ruling B8): the registration's writes are its own, at its section's clock.

A registration ended `failed` or `unknown` is over: the application registers the section again, a new
registration `n` + 1, and an engine that hands it an identifier it handed before is refused `luidReused` ("Section
LUID unique"). A pure engine that mints its identifier from the configuration (metis's `gate-<sha256 hex of the
configuration>`) therefore never registers a retired configuration again; a changed configuration registers anew.

## What CAT fixes, and what is the engine's

| CAT fixes, and the seam enforces                                                                                | The engine, and metis's policy, owns                                                     |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| the six operations, their parameters and classes, their multiplicities and vocabularies                         | which items a stage names, and how many                                                  |
| one outstanding request per session and per registration; the order of the requests                             | when a session ends                                                                      |
| the stage's semantics: from the pool, in order, a new item in each, `stageLength` at most the list              | `stageLength`, and whether to give one                                                   |
| the session's end forms, and no state at the end                                                                | the content and format of `sessionState`, and whether to keep state at all (IG App. A.2) |
| `sessionState` returned verbatim in the next request                                                            | the format of `sectionConfiguration`, and what it does with usage data and metadata      |
| the identifiers it mints are unique LUIDs                                                                       | how it mints them                                                                        |
| the reports it receives are the platform's maximal reports, of processed items, every value in its lexical form | what it computes from them                                                               |
| the reports it returns: outcome variables of pool items and of the test, well formed                            | which outcomes it reports, their names, types and values                                 |
| statuses from the IM's vocabularies, in the matrix's permitted pairs                                            | when it fails, and why                                                                   |

metis's policy implements the right-hand column within the left-hand one; nothing of it is specified here.

## The adapter

An adapter to a remote engine is out of scope (README, "Scope"). Whatever it is, it answers the seam in IM terms: it
maps the binding's requests and responses to the six operations and their classes, the binding's statuses to
`imsx_StatusInfo`, drops every field the IM does not define (IG §6.2: "Must ignore unrecognized response fields";
reading `cat-extensions`), and authenticates as the binding requires (IG §5). Where its request may act and then lose
its answer, it is no pure engine, and the one-write seam does not hold it: that adapter needs a seam of its own.
