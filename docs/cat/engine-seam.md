# The engine seam

The six operations between qti-pie, the consumer, and an engine, the provider (IM §5), stated in IM terms: what each
carries, what qti-pie checks in each answer, what each call writes, and what follows each outcome. The seam is the
whole of the engine as qti-pie sees it (CAT reading `cat-roles`). Its first implementation is metis's policy, in
process; a remote engine is reached through an adapter that implements the same seam over the binding, which this
folder does not specify (CAT reading `cat-binding-out-of-scope`).

## The shape

The seam is six functions, one per operation, each taking the operation's in parameters and returning an answer. The
parameter and class names are the IM's (IM §5.2, §5.3, §6, §7); a class is its IM attributes at its IM multiplicities.

| Operation       | In parameters                                                              | Out parameters on success                                                                                         | IM     |
| --------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------ |
| `createSection` | `section: Section`                                                         | `sectionIdentifier: LUID`                                                                                         | §5.2.1 |
| `getSection`    | `sectionIdentifier: LUID`                                                  | `items: ItemSet`, `section: Section`                                                                              | §5.2.2 |
| `endSection`    | `sectionIdentifier: LUID`                                                  | none                                                                                                              | §5.2.3 |
| `createSession` | `sectionIdentifier: LUID`, `session: Session`                              | `sessionIdentifier: LUID`, `nextItems: NextItemSet`, `sessionState: SessionState` [0..1]                          | §5.3.1 |
| `submitResults` | `sectionIdentifier: LUID`, `sessionIdentifier: LUID`, `resultSet: Results` | `nextItems: NextItemSet` [0..1], `assessmentResult: AssessmentResult` [0..1], `sessionState: SessionState` [0..1] | §5.3.3 |
| `endSession`    | `sectionIdentifier: LUID`, `sessionIdentifier: LUID`                       | none                                                                                                              | §5.3.2 |

The multiplicities of out parameters are CAT reading `cat-all-parameters`'s. `createSession` always carries a
`Session`, every attribute of which is optional (IM §7.1.15): one with no candidate data is an empty `Session`.

An **answer** is exactly one of:

- **an engine's answer**: its `imsx_StatusInfo` (IM §7.1.22: `imsx_codeMajor` and `imsx_severity` [1],
  `imsx_description` and `imsx_codeMinor` [0..1]) and, where the status is a success, the operation's out parameters;
- **`notSent`**: the seam proves the request never reached the engine: in process, the engine was never called; over
  a wire, the request never left (IM App. B Table B1.1, `processing`/`error`: "the message has not left the local
  end-system", a status no engine can send, CAT reading `cat-status`);
- **`unknown`**: no answer, and no proof the request did not arrive: a deadline passed, a connection broke, the
  engine threw. The deadline is the deployment's.

## What qti-pie calls, and when

| Operation       | Called when                                                                                                                                                  | Claimed first | Repeated                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | ---------------------------------------------------------- |
| `createSection` | the application registers a delivered test's adaptive section                                                                                                | yes           | only after `notSent`, `server_busy`, `unauthorisedrequest` |
| `getSection`    | after every successful `createSection`, and whenever the application asks to verify                                                                          | no            | freely                                                     |
| `endSection`    | the application retires a registration                                                                                                                       | no            | while its outcome is unknown                               |
| `createSession` | the candidate reaches the section and its registration is usable ([qti-bridge.md](qti-bridge.md))                                                            | yes           | only after `notSent`, `server_busy`, `unauthorisedrequest` |
| `submitResults` | the candidate has moved on from a stage's last presented item, or the part has ended, and every item to report is processed ([qti-bridge.md](qti-bridge.md)) | yes           | only after `notSent`, `server_busy`, `unauthorisedrequest` |
| `endSession`    | qti-pie ended a session the engine did not (`CatAbortOwed`)                                                                                                  | no            | while its outcome is unknown                               |

The rows follow CAT reading `cat-registration` and CAT reading `cat-pool-agreement` (the registration's calls), CAT
reading `cat-flow`, CAT reading `cat-processed-before-submit` and CAT reading `cat-part-end` (the session's), CAT
reading `cat-end-operations` (the two ends) and CAT reading `cat-not-idempotent` (claims and repeats).

## The writes of a call

No database transaction spans a call. A call is made between writes, never inside one:

1. **Claim** (`createSection`, `createSession`, `submitResults`): one write records the request
   (`CatSectionRequest`, `CatSessionRequest`, `CatSubmission`) and commits before the call. The request's in parameters
   are a function of the ledger's facts at the claim's instant, so a repeat sends the same request.
2. **Call**: the seam is called with the in parameters, outside any transaction.
3. **Validate**: the answer is checked against the rules below, a pure function of the answer, the claim, and the
   facts the claim read (the pool, the presented items, the engine's earlier identifiers). It reads nothing that
   changes between the claim and the answer except the identifiers other sessions were handed, which the answer write
   checks again under its key ("Session LUID unique").
4. **Answer**: one write records the outcome (below). It re-reads the state the outcome depends on, and where that
   state moved during the call (the part ended, the sitting was ended by administration), records the outcome as the
   moved state requires (CAT reading `cat-part-end`).

`getSection`, `endSection` and `endSession` have no claim: a crash during one loses only its answer, and the call is
made again.

A registration's calls are serialized by a lock keyed by the registration, held across the call and outside every
transaction; a session's by its outstanding claim (`CatOutstanding`), which every program of the sitting reads before
it calls. Sessions and registrations call concurrently (CAT reading `cat-one-outstanding`).

## Validation

An engine's answer is **invalid** where it breaks one of these rules; qti-pie checks them in this order, records the
first broken as the incident's `CatInvalidRule`, and keeps nothing else of the answer (CAT reading `cat-status`).
Each rule's name is its `CatInvalidRule` term.

| Rule                    | The answer breaks it where                                                                                                                                                                                                                                                          | Source                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `statusTerm`            | `imsx_codeMajor`, `imsx_severity` or a code minor value is no term of IM §7.3.8–10, or an `imsx_codeMinor` holds no field                                                                                                                                                           | IM §7.1.20–22, §7.3.8–10                                                      |
| `statusPair`            | the pair is `processing` with any severity, `success`/`error`, `failure`/`warning` or `unsupported`/`warning`                                                                                                                                                                       | IM App. B Table B1.1; CAT reading `cat-status`                                |
| `outMissing`            | a success lacks an out parameter the operation requires                                                                                                                                                                                                                             | IM §5; CAT reading `cat-all-parameters`                                       |
| `luidForm`              | a `sectionIdentifier` or `sessionIdentifier` returned is empty or longer than 503 UTF-8 bytes                                                                                                                                                                                       | IM §7.2.2; CAT reading `cat-luid`                                             |
| `luidReused`            | a returned `sectionIdentifier` or `sessionIdentifier` is one the same engine returned before, for a section or a session                                                                                                                                                            | IM §7.2.2; CAT reading `cat-luid`                                             |
| `itemSetForm`           | `items` holds no identifier, an identifier that is no QTI identifier, or one identifier twice                                                                                                                                                                                       | IM §7.1.6.1; CAT reading `cat-pool-agreement`                                 |
| `sectionForm`           | `section` lacks `sectionConfiguration`, or an attribute is not of its IM type (CAT reading `cat-primitive-types`: a `QTIMetadata` attribute outside its type or vocabulary, a `String256` over 256 code points)                                                                     | IM §7.1.11, §7.1.14, §7.2.4                                                   |
| `stageMissing`          | `createSession`'s `nextItems` names no item                                                                                                                                                                                                                                         | IG §3.3, §4.2; CAT reading `cat-session-end`                                  |
| `stageItemForm`         | a stage identifier is no QTI identifier                                                                                                                                                                                                                                             | IM §7.1.8.1; CAT reading `cat-luid`                                           |
| `stageOutsidePool`      | a stage names an item that is no pool item of the section                                                                                                                                                                                                                           | IG §2.2; laws.md "Staged from the pool"                                       |
| `stageLength`           | `stageLength` exceeds the number of identifiers listed, or a stage with no identifier has a `stageLength` above 0                                                                                                                                                                   | IG §4.2; CAT reading `cat-stage-length`, CAT reading `cat-session-end`        |
| `stageNothingNew`       | a stage has no effective item                                                                                                                                                                                                                                                       | IG §4.2; CAT reading `cat-repeats`                                            |
| `stateForm`             | a `sessionState` holds a carriage return, line feed or tab                                                                                                                                                                                                                          | IM §7.2.3; CAT reading `cat-session-state`                                    |
| `stateAtEnd`            | a `submitResults` answer that ends the session carries a non-empty `sessionState`                                                                                                                                                                                                   | IG §4.2; CAT reading `cat-session-end`                                        |
| `resultForm`            | an `AssessmentResult` class lacks a [1] attribute, holds more of one than its multiplicity, holds an attribute outside its IM type (CAT reading `cat-primitive-types`) or vocabulary, has a `normalMaximum` that is not positive, or a `ResponseVariable` lacks `candidateResponse` | IM §7.1.1–7.1.19                                                              |
| `resultItemOutsidePool` | an `ItemResult` names an item that is no pool item of the section                                                                                                                                                                                                                   | IG §4.3.1; CAT reading `cat-engine-outcomes`                                  |
| `resultItemNotStaged`   | an answer holding a `TestResult` holds an `ItemResult` of a pool item no stage of the session named                                                                                                                                                                                 | IM §7.1.1.3, §7.1.18; CAT reading `cat-engine-outcomes`                       |
| `resultDatestampTie`    | two `ItemResult`s of one item have one datestamp                                                                                                                                                                                                                                    | CAT reading `cat-engine-outcomes`                                             |
| `resultNameTwice`       | one variable name appears twice in one `ItemResult`, or twice in the `TestResult`                                                                                                                                                                                                   | CAT reading `cat-engine-outcomes`                                             |
| `valueForm`             | a value is outside its base type's lexical space, a `single` variable has two values, a `record` value lacks its `fieldIdentifier`, a non-record value has one, a non-record variable has no `baseType`, or a record variable has one                                               | IM §7.1.9, §7.1.12, §7.1.17, §7.1.19, §7.3.1–2; CAT reading `cat-value-forms` |

An answer whose status is not a success is checked only by `statusTerm` and `statusPair`: its out parameters are not
read (CAT reading `cat-all-parameters`). What is checked and then dropped (response and template variables, sequence
indexes, session statuses, comments, `sourcedId`) is checked by `resultForm` and `valueForm` like what is kept.

## Outcomes

A valid answer's status decides its outcome, the first of these that applies (CAT reading `cat-status`): **success**
is `success`/`status`, or
`success`/`warning` with a `warning` incident recorded beside it; **unknownobject** is a failure whose code minor
fields include `unknownobject`; **retryable** is `notSent`, or a failure whose code minor fields include
`server_busy` or `unauthorisedrequest`; **failure** is every other `failure` or `unsupported`; **invalid** breaks a
rule above; **unknown** is the transport's. A retryable answer is sent again, the same request, up to the deployment's
bound of attempts, after which it is a failure; each retryable answer is recorded as an incident.

| Operation       | Success                                                                                                                                               | unknownobject                                                                        | failure, invalid, unknown                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `createSection` | `CatSection`; then `getSection`                                                                                                                       | as a failure (no identifier was sent)                                                | incident; `CatSectionEnd` `failed`                                               |
| `getSection`    | `CatSectionRead` and its items and digests; agreement is derived                                                                                      | `CatSectionEnd` `unknown`                                                            | incident; the registration is as it was                                          |
| `endSection`    | `CatSectionEnd` `retired`                                                                                                                             | `retired` where an earlier `endSection` of it had an unknown outcome, else `unknown` | failure, invalid: incident, the registration lives; unknown: sent again          |
| `createSession` | `CatSession`, `CatStage` 0, its items, length and state; the first effective item is presented                                                        | `CatSectionEnd` `unknown` of the registration; `CatSessionEnd` `section`             | incident; `CatSessionEnd` `abandoned`; no `endSession`, no identifier being kept |
| `submitResults` | `CatSubmissionAnswer`, its outcomes and context; then `CatStage` `s` (with its length and state) or `CatSessionEnd` `engine`; outcome processing runs | `CatSessionEnd` `lost`                                                               | incident; `CatSessionEnd` `abandoned`; `endSession` owed                         |
| `endSession`    | `CatSessionAbort`                                                                                                                                     | `CatSessionAbort` (already ended)                                                    | failure, invalid: incident, settled, not sent again; unknown: sent again         |

The `submitResults` row is the normal case; when the session's part has ended during the call, the success records
the outcomes and the context, no stage and no state, and `CatSessionEnd` `platform` unless the answer was the end
(CAT reading `cat-part-end`). Every `abandoned`, `lost` and `section` end moves the candidate on past the section with
what was presented (CAT reading `cat-engine-failure`, [qti-bridge.md](qti-bridge.md)).

## Crashes

A process may die at any point of a call. What each point leaves, and what the next program does:

| Dies                                                                     | Leaves                 | The next program of the registration or sitting                                                                                |
| ------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| before the claim commits                                                 | nothing                | decides afresh whether to call                                                                                                 |
| after the claim, before or during the call, or before the answer commits | a claim with no answer | once the claim is older than the seam's deadline, reads it as `unknown`: incident, and the outcome above; never sends it again |
| during a `getSection`, `endSection` or `endSession`                      | no trace of the call   | calls again (`endSection` and `endSession` while their outcome is unknown)                                                     |
| after the answer commits                                                 | a complete call        | proceeds                                                                                                                       |

The window between a claim and its call is the price of never sending a non-idempotent request twice: a claim
cannot record that it was sent, so a claim with no answer may have reached the engine (CAT reading
`cat-not-idempotent`).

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
`imsx_StatusInfo`, drops every field the IM does not define (IG §6.2: "Must ignore unrecognized response fields"; CAT
reading `cat-extensions`), authenticates as the binding requires (IG §5), and answers `notSent` only where the request
provably never left.
