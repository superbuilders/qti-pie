# CAT open questions

What the operator decides before or as code lands. Each question states its options and the default the rest of this
folder assumes; a decision other than the default changes the files each question names, and nothing else. CAT's own
status is no question (reading `cat-documents`). Where code has landed on a question, it says so: **Taken** names
the option the code took, for the operator to confirm, and **Decided** an owner's ruling.

## Where the CAT relations live in the ledger

[resources.md](resources.md) states what each relation holds, not its level or unit. The ledger's facts are one level,
`Ledger`, over the registry's levels and pantry's, with one unit, the learner, whose keys lead with `child`.

- **Options.** (a) In the `Ledger` level: the session relations, keyed `(child, stage, section, …)`, in the learner
  unit; the registration relations, keyed `(package, path, section, n, …)`, in no unit, their calls serialized by the
  registration's lock ([engine-seam.md](engine-seam.md)). (b) As (a), with the registrations in a unit of their own
  keyed `(package, path, section)`, where grizzle admits one beside the learner unit (`docs/grizzle-findings.md`). (c)
  A level of their own over `Ledger`, which cannot hold the amended laws ("Members placed", "Placed in order", "Final
  after the engines"): they amend the ledger's own.
- **Default.** (a).
- **Decided.** (a), the coordinator's ruling (2026-12-09), after code had taken (b): the registration relations are in
  no unit. An engine call is one write (owner ruling, 2026-12-08), and a section's writes are serialized by its
  clock's head: `CatSectionMoment` sits in no unit, so its scope is its child, the section, whose head row every write
  of the section's registrations takes when it stamps its moment and holds until it commits. Six laws, which ordered
  a registration's instants or held a join of its rows empty, were a trigger's, which grizzle holds only over the rows
  of a unit the write holds (`docs/grizzle-findings.md`, "A trigger law over rows of no unit"). They are now keys and
  containments: each moment names its registration and its write, numbered from 1 with no gap, each write after the
  first follows one that did not end the registration, a request, a read, an end and an incident are each at a write
  of their own registration, and a request and an incident each say what their write holds of them, a section or a
  status ([resources.md](resources.md), [laws.md](laws.md)).
- **The end read absent.** The coordinator's ruling (b) of 2026-12-09, in place of its ruling (2), which had put
  `CatSectionEnd` in a unit of its own: the registration relations stay wholly in no unit, per (a). A session's
  engine-calling write (`catOpen`, `catStart`, `catAnswerGraded`, `catEndPartGraded`) guards its claim with a negated
  read of its registration's `CatSectionEnd` at the row's whole key, `(path, section, testPackage, n)`. A relation in
  no unit has a derived one, a lock at each key of its primary key (grizzle's `BorrowLock` `rows`), and a read that
  binds that whole key is held by it (`vendor/grizzle/packages/engine/src/analysis/isolation/borrows.ts`, `groupOf`):
  the four borrow the end row's lock shared, and every write of an end (the registration's, `catRecord`) borrows it
  exclusive (`groupPlaces`), so no claim is made after an end commits, and a race surfaces as `Stale` or a named refusal
  ("Nothing after a registration's end"). A section's writes still take turns at its clock's head, and the answers of
  its sessions still run in parallel.
- **A bulk unit (F-BORROW).** grizzle's F-BORROW refuses a borrow it cannot count of a unit that is not declared bulk,
  and the four engine-calling writes read the end of each registration their step calls at keys their rows name, a
  number the test sets: a session that ends enters the next adaptive section, and one whose entry fails moves past it
  to the one after, all in one write (`packages/ledger/src/cat-step.ts` `enter`, `movePast`). So the registration,
  `(testPackage, path, section, n)`, is a declared bulk unit, `CatRegistration` (`g.unit`'s `"bulk"`, the coordinator's
  ruling of 2026-12-11, after a Neon decision round, archived in ~/.cache/qti-pie/research/T-LEDGER/fborrow-cat). It
  keeps a borrow at each key, shared for a session's write and exclusive for `catRecord`, and escalates to the whole
  unit only past grizzle's budget. A section-keyed unit was weighed and not taken: `CatSectionMoment`'s clock head
  already serializes a section's writes, so it would buy nothing. `verifySection`'s reads now borrow their live
  registration exclusively, a brief wait for that registration's sessions alone.

## When the CAT readings join the register

The CAT readings lived in [readings.md](readings.md), cited as CAT reading `cat-slug`; the register
([spec-readings.md](../spec-readings.md)) takes a new reading by pull request, after the operator is asked.

- **Options.** (a) When code lands, each joins the register at its end with its slug, cited thereafter as the register
  cites its own, without the word CAT, and held by `tools/reading-citations.test.ts` and pantry's census. (b) They
  stay a register of their own here, with a citation test of their own.
- **Default.** (a).
- **Taken.** (a): they are the register's "CAT 1.0" readings, and [readings.md](readings.md) indexes them by topic.

## The IG's metadata JSON shape

IG §2.2 points a metadata ref at "a JSON file" in the shape of its non-normative App. B (`externalMetadata`,
`itemMetadata`), which is not one IM `QTIMetadata`.

- **Options.** (a) Refuse it: its section is not delivered (`metadataNotQtiMetadata`). (b) Accept it, sending the
  `QTIMetadata` a stated mapping of its fields gives.
- **Default.** (a), reading `cat-metadata-file`.

## Configuration files outside the package

A settings, usage data or metadata ref may resolve outside the package (IG §2.6).

- **Options.** (a) Its section is not delivered (`configOutside`). (b) qti-pie fetches the file at registration and
  sends it, recording the digest of what it sent, so a registration states which content it used.
- **Default.** (a), reading `cat-config-files`.

## Nonlinear parts and simultaneous submission

The IG allows an adaptive section in a nonlinear part and in a part of simultaneous submission (IG §2.3, §2.4).

- **Options.** (a) Neither is delivered ("Adaptive only where delivered"). (b) Nonlinear parts delivered, a presented
  item never taken back from the engine (IG §2.3). (c) Simultaneous submission delivered, with IG §2.4's flow: a stage's
  items submitted at the part's end.
- **Default.** (a), reading `cat-linear-individual`.

## Instancing and repeated selection

IG §4.2 does not require "multiple selection of items and instancing"; IG §4.3.1 names instanced identifiers
(`identifier.1`).

- **Options.** (a) None: an item is presented at most once, later listings dropped, a stage with nothing new invalid.
  (b) Instancing: a repeated listing is a new instance with its own item session, reported by its instanced identifier.
- **Default.** (a), reading `cat-repeats`.

## The engine failure policy, its retry bound and the seam's deadline

CAT names the failures and leaves the platform's response open (IM §2.1–§2.4).

- **Options.** (a) A failed, invalid or unanswered request abandons the session; the candidate moves on past the
  section with what was presented. (b) The sitting is suspended for administration to resume. (c) More failures are
  retried (`internal_server_error`, say), beside `notSent`, `server_busy` and `unauthorisedrequest`. The retry bound
  and the deadline after which a claim with no answer is `unknown` are values either way.
- **Default.** (a), with retries only of those three (reading `cat-engine-failure`, reading
  `cat-not-idempotent`); the bound and the deadline are deployment settings, no value fixed here.
- **Decided.** By owner ruling (2026-12-08: one write): (a), with no retry, no bound and no deadline. The engine is
  called in process inside the write that records its answer, so no request is unanswered or sent twice, and every
  failure is final, `server_busy` and `unauthorisedrequest` among them (reading `cat-engine-failure`, reading
  `cat-not-idempotent`, [engine-seam.md](engine-seam.md)).

## Verifying the pool before any session

IM §5.2.2 and IG §3.2 recommend `getSection`; IG §2.2's "must be in agreement" binds.

- **Options.** (a) Mandatory: no session opens until a read agrees with the pool. (b) Optional: an engine the
  deployment trusts is used unverified.
- **Default.** (a), reading `cat-pool-agreement`.

## Outcome processing after an engine's answer

- **Options.** (a) The test's outcome processing runs again in every answer write, so test outcomes read the engine's
  latest values. (b) It does not: a test's outcomes stay one answer behind until the next item closes or the sitting
  ends, and the session's last answer is read only by the run at the end.
- **Default.** (a), reading `cat-processing-order`.

## The bound on an engine's LUIDs

- **Options.** (a) An identifier an engine mints is at most 503 UTF-8 bytes, the ledger's key-text bound (reading
  `key-text-length`); a longer one is invalid (`luidForm`). (b) Identifiers are keyed by their digest, so any length is
  admitted and the text kept beside it, which waits on grizzle's digest keys (reading `key-text-length`).
- **Default.** (a), reading `cat-luid`.

## The places of an adaptive section's members

The ledger's take places every member of a test (`MemberPlace`); an adaptive section's members, and their number, are
known only as they are presented ([qti-bridge.md](qti-bridge.md), "Membership, item sessions and places").

- **Options.** (a) Deferred placing: each member is placed as the sitting reaches it, the take placing those before the
  first adaptive section, a presentation its pool item, a session's end the members after its section. (b) A
  composite place: the take places every static member and one slot per adaptive section, a pool item taking its
  presentation ordinal within its section's slot. (c) Reserved places: the take reserves as many places as each pool
  has items, which leaves gaps where fewer are presented, against the gapless order.
- **Default.** (a), with "Members placed" and "Placed in order" amended as [laws.md](laws.md) states.

## The candidate data provider

`createSession` may carry PNP, demographics and prior data (IM §7.1.15). Decided: the application gives the child's PNP
through the step's environment (`CatEnv.pnpOf`) and each section's prior data, with no glossary; demographics are never
sent (Bjorn's decision D1, 2026-12-09).

- **Options.** (a) A provider the application binds is asked at the section's entry; with none bound, the `Session` is
  empty. (b) The application supplies them with the take, and the sitting keeps them. (c) None is ever sent.
- **Default.** (a), reading `cat-pnp-demographics-prior`.

## What starts a registration

- **Options.** (a) The application's register, verify and retire programs, on a delivered test. (b) The first take of
  a test registers it, so a take calls an engine. (c) Publication registers, so publication calls an engine.
- **Default.** (a), reading `cat-registration`.

## Retiring a registration with live sessions

`endSection` "ends all candidate sessions for the section" (IM §5.2.3).

- **Options.** (a) Allowed: each live session ends `section` at its next step. (b) Refused while a session is open.
  (c) Deferred until the registration's sessions have ended, no new session opening meanwhile.
- **Default.** (a).

## Pool items whose processing may await an evaluation

An item whose response processing asks an operator delays the submission that reports it.

- **Options.** (a) The candidate waits at the section until the evaluation is written. (b) Such an item is refused as
  a pool item, a new `AdaptiveRefusalCause`. (c) The item is reported `pendingResponseProcessing` and the engine stages
  without its score.
- **Default.** (a), reading `cat-processed-before-submit`.
- **Decided.** (b), the coordinator's ruling (2026-12-09), after lane ADAPTIVE's commit 3 had taken it, with metis's
  confirmation that no metis CAT pool can hold such an item; at delivery rather than as an `AdaptiveRefusalCause`: a
  test with a pool item holding an application of a recorded class (`RecordedApplication`, every `ApplicationDemand`'s,
  a handoff's among them) is not delivered ("Delivered shape", [laws.md](laws.md)). (a) needs the evaluation's write to
  take the engine's step, claiming the submission the item held back, and that write calls no engine today, so under (a)
  the candidate would wait at the section for good. The lift is (a) with that step: the refusal's rule goes, and the
  stage oracle's pending cases return. A static member's evaluation is no bar: it holds no submission, and an
  administration's end while it is pending leaves the sitting final once the evaluation is written.

## Adaptive sections behind section refs

A section ref is not delivered today (reading `section-document`), so neither is an adaptive section a section ref
places.

- **Options.** (a) It follows section refs: when they are delivered, an adaptive section a ref places is at the top
  of its part where its ref is, and the ref's document is its document. (b) It stays undelivered after section refs
  are.
- **Default.** (a).

## Reporting at an administration's end

A part that ends with a session open closes the item on screen (reading `part-end-closes`). Reported in a closing
submission, it travels as a skip, which engines commonly score as incorrect (IG §4.3.1); CAT lets a platform abort a
session with no submission (IG §3.5, IM §5.3.2).

- **Options.** (a) Every part's end with an item unreported claims a closing submission. (b) An administration's end
  (`PartEndedBy` `event`) claims none and ends the session `withdrawn`, aborting it; ends by the candidate and by
  time claim one.
- **Default.** (a), as lane CAT-CODE first stated reading `cat-part-end`.
- **Decided.** By the lead's ruling (2026-12-09, for metis SERVE row 1b, Bjorn away): (b). The engine never sees what
  the end closed; its values already reported stay in force (reading `cat-engine-value-in-force`), so a withdrawn
  session leaves no engine verdict only where the engine reports its verdict at a session's end alone
  ([qti-bridge.md](qti-bridge.md), "Part ends"; [laws.md](laws.md), "Withdrawn at an administration's end").
