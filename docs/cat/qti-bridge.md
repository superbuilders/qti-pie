# The bridge to QTI 3.0.1 delivery

How an adaptive section joins qti-pie's delivery of a test: what of it is delivered, how a registration and a
candidate session begin, how a stage's items are presented and become members, how processing and results take the
engine's outcomes in, and what a part's end, a suspension and a failure do. Everything not named here is QTI 3.0.1
delivery as the ledger does it now; every change to an existing rule is marked **amends**.

## What is delivered

- **pantry** stores every adaptive section as written and derives its views ([resources.md](resources.md)).
  `DeliverableTest` **amends** its blanket refusal of `qti-adaptive-selection` to the `AdaptiveRefusal` causes.
- **`DeliveredTest`** **amends** its clauses for a test holding an adaptive section:
  - the section is delivered only in a part of navigation mode `linear` and submission mode `individual` (reading
    `cat-linear-individual`); its own clauses otherwise stand: no rubric block on it, no time limit on it;
  - its `qti-adaptive-selection` is no selection in the clause "neither selects": that clause still refuses
    `qti-selection`, which an adaptive section cannot hold (the XSD's choice);
  - pre-conditions and branch rules on its pool item refs, and branch rules targeting them, count toward neither the
    clause "neither branches nor conditions" nor any other, since they are ignored (reading
    `cat-branch-precondition`); on the adaptive section itself they still count, so such a test is not delivered
    until branching and pre-conditions are;
  - the clause "of a section of item refs none of which is fixed" does not reach a pool item ref (reading
    `cat-required-fixed`);
  - every pool item meets every clause the delivery level holds an item to (no adaptive item, no template processing,
    no file), as a member does ("Pool item a member");
  - no pool item's response processing can await an evaluation (an application of a recorded class): a submission
    reports an item only once its attempt is processed, and no write would claim the submission when the evaluation
    arrives ("Delivered shape"; reading `cat-processed-before-submit`; [open-questions.md](open-questions.md), "Pool
    items whose processing may await an evaluation"). A static member's evaluation is no bar.
- **`Servable`** **amends** `ExternallyScored`: an `external-scored="externalMachine"` declaration in a pool item of an
  adaptive section is scored by the section's engine and is no bar to service, and such an item is served in its pool
  alone ("Scored by its engine"); one `external-scored="human"` still is a bar (reading `cat-engine-value-in-force`). A
  test's own declarations bar nothing at delivery, so a test's engine-fed outcomes need no amendment.

## Registration

Registration is the application's act on a delivered test (reading `cat-registration`), three programs of the
ledger, each serialized per registration ([engine-seam.md](engine-seam.md)):

- **register** `(package, path)`: for each adaptive section of the test that has no registration live, a
  `createSection` (claimed, [engine-seam.md](engine-seam.md)) and, on its success, a `getSection`. A section whose
  engine is unrostered (`UnrosteredEngine`) is not registered, and the program says so.
- **verify** `(package, path, section)`: a `getSection` of the live registration; its read decides
  `CatSectionUsable` (reading `cat-pool-agreement`).
- **retire** `(package, path, section)`: an `endSection` of the live registration. Its sessions end with it
  (IM §5.2.3; `CatSessionEnd` `section`, below).

A registration serves every sitting of its test while it is usable. A new registration of a section follows only the
end of the one before it ("Registrations in turn"); the sessions of an ended registration end with it only where it
ended `retired` or `unknown`.

**The take** is unchanged: it reads no registration and calls no engine. A session's registration is the one usable
when the candidate enters the section (below); none usable then ends the session `unavailable`. (A precondition at the
take, that every adaptive section have a `CatSectionUsable` registration, was dropped: the take's read of it binds no
key of a unit, which grizzle refuses.)

## Entering the section

A candidate session opens when the candidate reaches the section (reading `cat-flow`): the write that would
present the section's first member (a move on from the member before it, the start of its part, or the start of the
test) instead does this:

1. If the section has no usable registration now, it writes `CatSessionEnd` `unavailable`, and the candidate moves on
   past the section in the same write.
2. Otherwise `createSession` is called in process, between the step's read and its write, on the usable registration,
   with the candidate data the application gives for the sitting (the child's PNP where it holds one, and prior data;
   never demographics: reading `cat-pnp-demographics-prior`).
3. The write records the request (`CatSessionRequest`) with its answer ([engine-seam.md](engine-seam.md), "The writes
   of a call"): `CatSession` and stage 0, presenting the stage's first effective item; or, on failure, the session's
   end, the candidate moving on past the section ([engine-seam.md](engine-seam.md), "Outcomes"). An `unknownobject`
   ends the session `section`; the registration the engine holds no more is the application's to retire after the
   write, which ends it `unknown` (ruling B8).

A sitting opened in one write (metis's open: its pin, the take and the start) is entered in that write, from the read
before the take, under the seed its caller gives both. The candidate waits for the answer as for any page; the part's
clock runs (reading `cat-engine-time`).

## Within the section

The session's current stage is its latest `CatStage`. qti-pie presents `CatStageCount` of its effective items, from
the first, in order (reading `cat-stage-order`, reading `cat-stage-length` and reading `cat-repeats`):

- **The move on from the `k`-th presented item, `k` below the count**: the item closes (reading
  `linear-individual-move-on-closes`), its response processing and the test's outcome processing run as for any
  member (reading `test-delivery`), and the `k` + 1-th effective item is presented in the same write. No engine is
  called.
- **The move on from the last item of the count**: the item closes and is processed in the same way, and every item
  of the section closed since the last submission has its closing attempt processed, no pool item's processing
  awaiting an evaluation (What is delivered; reading `cat-processed-before-submit`). `submitResults` is called in
  process with the maximal report as of the step's read (reading `cat-maximal-report`) and stage `s` − 1's state, and
  the same write claims submission `s` (`CatSubmission`), with a `CatSubmissionAttempt` for each of those items, and
  records the answer, its outcomes and its context, runs the test's outcome processing over the merged values
  (reading `cat-processing-order`), and then:
  - with a stage: records `CatStage` `s` and presents its first effective item;
  - with the session's end: records `CatSessionEnd` `engine`, and the candidate moves on past the section, to the next
    member of the part or, where the section is its part's last, as a move on from the part's last member goes; where
    nothing follows the section, no member and no part, the write ends the test (below).
- **A skip** is a move on with a default submission (reading `linear-individual-move-on-closes`), reported as
  reading `cat-skipped-item` says: `final`, with `duration`, `numAttempts` and `completionStatus` and its other
  outcomes, no declared response and no `SCORE`, at every submission that reports it.
- **No item is presented twice**, and no item of the section is presented after its session's end ("No instancing",
  "Nothing after a session's end").

A sitting's next step at any point in the section first checks its registration: where it has ended `retired` or
`unknown`, the step writes `CatSessionEnd` `section` and moves the candidate on past the section with what was
presented; nothing more is sent for the session (IM §5.2.3). A registration that ends between the step's read and its
write refuses the write, which reads the end again under the end row's lock (`CatSessionCall`, "Nothing after a
registration's end"), as stale, and the retry reads it ended.

**Nothing left to present.** Where the session of the test's last adaptive section ends, no member outside it and no
part following it, on its own (`engine`, `lost`, `abandoned`, `section`, `unavailable`), at an answer, a start or an
open, the write that ends it ends the test too: every part not ended, by the delivery's expected event (`PartEnd.by`
`event`, QTI 3.0.1 §2.5), at the step's instant, graded as any end of the test's last part, so the sitting is final in
that write where nothing else holds it ("Test ends with its last section", the coordinator's ruling C1). No session
lives at it, so it withdraws none. A `candidate` end would claim a submission the candidate never made.

## Membership, item sessions and places

An adaptive section's selected items are the items it presents (reading `cat-selected-presented`):

- **Item sessions** **amends** the ledger's `ItemSession` ("one per member of its test", QTI 3.0.1 §2.2.1): a pool item
  is a member of the sitting, with an item session, from its first presentation; every other member's session exists
  from the start, as now.
- **Places** **amend** "Members placed" (the take writes every member's place) and "Placed in order" (by item ref, and
  by rank in a shuffling section). The default, until the operator decides the encoding
  ([open-questions.md](open-questions.md)): a sitting's members are placed in the order the sitting delivers them, as
  each becomes known. The take places every member before the test's first adaptive section; the write that presents
  a pool item places it next; the write that ends an adaptive section's session, or its part, places every member
  after it up to the next adaptive section, in the test's order and ranks, a part's end presenting none of them. "Placed from the first" and "One member a place" hold over
  the placed members, so the order is total and gapless over what is placed, a member's neighbour is one key probe,
  and every member before a placed one is placed. "Placed in order" holds within each run of static members, and an
  adaptive section's members are in presentation order.
- **`sequenceIndex`** is the place (reading `cat-sequence-index`): fixed when the item is presented, never 0.
- **Selection expressions**: `qti-number-selected`, `qti-number-presented`, `qti-test-variables`,
  `qti-outcome-maximum` and every other expression over a section's or test's items reads an adaptive section's
  presented items only (reading `cat-selected-presented`).

## Processing

- **Item response processing** is unchanged. An engine's item-level outcomes arrive after the item has closed, so they
  never reach its own response processing (reading `cat-engine-value-in-force`).
- **Test outcome processing** **amends** reading `test-delivery`: it runs after each submission, as now, and again in
  each answer write (reading `cat-processing-order`); every run starts a fed variable at the engine's latest value
  of it rather than its default, so the test's outcomes are a function of the item sessions and the engine's latest
  values (reading `cat-engine-value-in-force`).
- **Stored runs**: a `TestOutcomeRun` is stored, as now, at the end of the test's last part and by any later write that
  changes an outcome it reads (reading `outcome-once-at-sitting-end`). An engine answer recorded after the end (a
  closing submission's) is such a write: it stores a new run. A report reads the test's outcomes mid-test, the one
  reader that does; it carries them as one run at its claim gives them, so no run is stored for it.
- **Final outcomes** **amend** "Final after the end": a sitting's outcomes become final (`SittingFinal`) only once every
  candidate session of it has ended and none has a request outstanding ("Final after the engines",
  [laws.md](laws.md)). An owed `endSession` does not hold finality back: it sends nothing the outcomes read.
- **Undeclared engine outcomes** join reports only: processing reads variables through the declarations pantry
  resolves, and an undeclared outcome has none.

## Part ends

A part's end (by the candidate, by time, by administration) is written as now, and closes every presented item
(reading `part-end-closes`); its write places every static member it leaves after no open adaptive section, presenting
none ("Members placed"). A session whose registration the end's read finds ended ends `section`, with no call. With
the engine in process no request is ever outstanding, so the closing submission and its answer are the end's own
write; the cases below with a request outstanding are a remote seam's. For each candidate session open in the part at
an end by the candidate or by time (`PartEndedBy` `candidate` or `time`; reading `cat-part-end`):

- **No request outstanding, some closed item unreported**: the end's write claims a closing submission
  (`CatSubmission` with `CatSubmissionClosing`) of every item the session presented and had not reported, the items
  the end closes as the end's grade left them, each processed (no pool item awaits an evaluation); its answer records
  the outcomes and context, runs the test's outcome processing, records no stage, and ends the session `engine` where
  the answer was the end and `platform` otherwise, its `endSession` sent in the same write.
- **No request outstanding, nothing unreported**: the end's write records `CatSessionEnd` `platform`, owing an
  `endSession`.
- **A request outstanding**: the end's write records nothing of the session; the answer write, finding the part
  ended, keeps the answer's outcomes and context and no stage, and then proceeds as above: a closing submission where
  a closed item is unreported, else the session's end.

At an administration's end (`PartEndedBy` `event`, an end of a sitting nobody finished, written before its part's time
ran out), nothing more is reported (reading `cat-part-end`, as amended by the lead's ruling of 2026-12-09, for metis
SERVE row 1b): the end's write claims no submission, and none is claimed once a closed item's processing completes; it
records `CatSessionEnd` `withdrawn` after the submissions already made, owing an `endSession`, which is sent once, in
the write that records its `CatSessionAbort` or its incident. A request outstanding at the end has its answer write
keep the answer's outcomes and context and no stage, and end the session `withdrawn` (`engine` where the answer was
the end). The item on screen is still closed and scored, as every item the end closes (reading `part-end-closes`); it
and every earlier closed item the session had not reported keep their sessions and results, and the engine never sees
them. The abort brings no outcome, and the engine's values already reported stay in force (reading
`cat-engine-value-in-force`), so a withdrawn session leaves no engine verdict only where the engine reports its verdict
at a session's end alone. A session not live at the end (ended by its engine, `lost`, `abandoned` or `unavailable`)
is not touched, and nothing is sent. Where a static member's evaluation is pending at the end, the sitting turns final
with the evaluation's write, which calls no engine.

A failure of any of these calls ends the session `abandoned` ([engine-seam.md](engine-seam.md)).

## Suspension and resumption

A resumption calls no engine: the ledger holds the current stage, what of it was presented, and the state to send next
(reading `cat-flow`). A sitting does not suspend with a request outstanding: its suspension is written after the
answer write. No submission waits for an item's processing, since no delivered pool item's can await an evaluation
(What is delivered). With the engine in process no claim is ever found unanswered; a remote seam's claim unanswered
past its deadline (a crashed process) would be read as `unknown` by the sitting's next program, ending the session
`abandoned` and moving the candidate on past the section.

## Failure

A session that ends `abandoned`, `lost`, `section` or `unavailable` ends the candidate's passage through the section
with what was presented: every presented item keeps its session and its results, every engine value already fed stays
in force, and the candidate moves on to what follows the section (reading `cat-engine-failure`). The sitting is
never stopped by an engine.

## The sitting's results

A sitting's results are the ledger's derivation (`packages/ledger/src/results.schema.ts`: each attempt's status, the final
sittings, the outcome processing run in force); qti-pie writes no Results Reporting document today. They **amend**
so, and any results report qti-pie writes from them states them so (reading `cat-results-reporting`):

- a fed declared outcome is at its value in force, reported with `external-scored="externalMachine"` and its
  `variable-identifier-ref` where it has one; an undeclared engine outcome with the type, views, interpretation and
  bounds the engine reported;
- the test result's context holds each `CatEngineContext` row of the sitting as a session identifier;
- an adaptive section's unpresented pool items have no item result (they are not selected), and every item result's
  `sequenceIndex` is its place;
- an item's session status is its attempt's (`AttemptStatus`), never `pendingExternalScoring`.
