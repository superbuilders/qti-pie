/**
 * The delivery level, `delivery` in PostgreSQL, the top of qti-pie's QTI levels: every derived
 * relation and every rule over a query that reads the ledger's stored relations (`#ledger.ts`),
 * which a level states only over the levels below it (grizzle's README, "Derived tables" and
 * "Levels"). The test runtime's own (`#sittings.ts`):
 *
 * - **DeliveredTest**: the tests this runtime delivers, exactly to QTI 3.0.1, and the one stated
 *   limit of what it delivers, every test pantry wrote no `UndeliverableTest` row of (no section
 *   ref, include under a section, with-replacement selection, adaptive section CAT 1.0 does not
 *   admit, or item ref naming no item, beside the clauses below that are the test's own text), and
 *   beyond it a test of one part or of several taken in document order (§5.98: "The sequence starts
 *   with the first item of the first section of the first test part and continues through to the
 *   last item of the last section of the last test part"), each part ended in turn
 *   (`#ledger/part-ends.ts`), which neither selects, branches nor conditions, orders only by a
 *   section's shuffle, of a section of item refs none of which is fixed, its ordering extended by
 *   no element (each sitting's ranks and places, `#ledger/sittings.ts` ShuffleRank and MemberPlace;
 *   QTI's OrderingDType admits a foreign attribute only as its declaration validates it strictly,
 *   and pantry holds no such declaration, so it admits none), and controls item sessions only as
 *   `#ledger/member-controls.ts` reads them (each setting inherited from the nearest scope that
 *   writes it, its part, its sections, its item ref; show-feedback and show-solution at any scope,
 *   what a served item shows of them `#ledger/session-control.ts`'s; an item ref of an individual
 *   part may set `validate-responses` true and `max-attempts` 0 on its own control; allow-comment
 *   stays false, allow-skipping true and max-attempts at most 1), holds a rubric block only on the
 *   test and its parts, never on a section, and prints no variable in one (reading
 *   `test-rubric-on-entry`: the candidate's are shown on entering their structure,
 *   `#ledger/served-item.ts` openTestRubrics), holds no test feedback, stylesheet or template
 *   default, times only with a positive `max-time`, and a `min-time` at most pantry's longest
 *   `max-time` and at most its scope's `max-time`, on a test's parts or on the root of a test of
 *   one part (spec readings `root-limit-multi-part`, `max-time-zero`, `min-time-floor`), and refers
 *   to no adaptive item and no item with template processing (whose template values the take would
 *   draw: §2.7.3, "Template processing consists of one or more TemplateRules that are followed by
 *   the cloning engine or delivery system in order to assign values to the template variables"),
 *   and no pool item of an adaptive section whose response processing can await an evaluation
 *   (reading `cat-processed-before-submit`). Every other valid test is content pantry admits and
 *   this runtime does not open: "Delivered shape" holds every sitting's test to a key of
 *   DeliveredTest, which the sealed Package stores at publication, so no test is ever delivered
 *   half to its rules and no write of a sitting re-derives its test's clauses. Each construct it
 *   leaves out has no form in AlphaTest's 2,825 served tests (`qti-port/registry/tests.md`,
 *   T-ABSENT and T-FORM-01; 0 of 2,825 refused, QP-CONVERTER's count), and each is lifted by the
 *   runtime that delivers it.
 * - The laws of a sitting's candidate sessions and parts: nothing of the sitting follows its end (its
 *   last part's, `SittingEnd`), its end falls in an open candidate session, every presentation
 *   falls in its candidate session, and a linear part's presentations never go back (Table
 *   5.159.4).
 * - Each part's clock (§7.40: "the time limits relate to the durations of all the item sessions plus
 *   any other time spent navigating that part of the test"): its time on screen from its start, a
 *   fact every sign of presence (a beacon, a start, a resumption, a presentation, a save, an
 *   answer) extends in its one put (`PartClock`, `PartStretch`), each stretch naming its presence
 *   window by its ordinal, held equal to its definition over the windows (`OnScreenTime`), up to
 *   its limit, by laws each a few key probes from the rows a sign writes ("Windows in turn",
 *   "Latest window", "Banked time", "Stretches in turn", "Clock on screen": each stretch is its
 *   window's cut to the part, its windows in turn from the part's anchor to the latest, and no
 *   window credits the part outside them), each a containment of stored fields, a check of one row
 *   or a check read one part at a time, so no law reads the sitting's windows, held by the ledger's
 *   budget test; its end at its stop (`PartStop`), the later of its end and a sign committed before
 *   it; a timed part's applied limit (`PartBudget`, or `PartUnlimited`), the application's, stated
 *   at the take by AfA PNP 3.0's one function; and its run-out (`PartRunOut`), the instant its
 *   counted time reaches the limit, one probe of its clock, the part's end "by time", derived at
 *   read, written by no timer.
 * - Each item session's control and whether it takes another attempt (`#ledger/session-control.ts`):
 *   a member's from its test, an item stage's from the `StageControl` the application's decision
 *   states, the one statement of what a served item takes and shows.
 * - The laws of a sitting's responses: every response snapshot of a sitting's item session, a save or
 *   an attempt, lies inside one of its candidate sessions ("During each attempt the candidate
 *   interacts with the item through one or more candidate sessions", §2.2.1), and every response
 *   the candidate gave to a member of a timed part arrived, by the database's stamp, by the part's
 *   run-out and the in-flight grace past it ({@link inFlightGraceMicros}), and every presentation
 *   of one stands by them, unless the test allows late submission (Table 7.40.3). The browser's
 *   reading of when it was given decides nothing. Each is the sitting's state as a law, so a write
 *   outside it is refused, naming it, whoever writes.
 * - The readers of a sitting's presence, which store nothing (`Presence`, its windows of an
 *   application's beacons): **PresentTime**, the time the candidate was there in each question
 *   visit by UTC day, every application's time credit, and **LastPresence**, each sitting's last
 *   beacon, which an application reads absence from by its own threshold. Presence is no QTI
 *   duration: ItemDuration stays its presentations' (§2.2.2.2).
 *
 * Instants are microseconds on the database's clock; a duration is the difference of two instants
 * of the sitting's clock, read as the bigint it is (`Type.base`).
 */



import { itemSessionsOf } from "#ledger/item-sessions.ts";













/**
 * The Sessions level the delivery level extends: the ledger's stored relations with its derived
 * item sessions (`#ledger/item-sessions.ts`).
 */
import { PieceStart, PieceEnd, LastBeacon } from "./delivery.schema.ts"
export * from "./delivery.schema.ts"

export type LedgerLevel = ReturnType<typeof itemSessionsOf>;



/**
 * PresenceGrace: how long after a sitting's latest presence window ends a beacon still extends it,
 * in microseconds on the database's clock, three seconds, three beacon periods: a beacon later than
 * this opens a window of its own, so the gap between them is credited to nothing. A false split
 * only undercounts the gap, never overcounts.
 *
 * @limitKind published
 * @owner Bjorn, the owner, in the presence design he approved on 2026-11-23
 * @unit microseconds
 * @scope the longest gap, on the database's clock, between a sitting's latest window's last beacon
 *   and the beacon that extends it
 * @constraint protocol constant
 * @source edullm's out/rc-cutover/decisions-for-bjorn.html, items 1 and 2a, approved "1 yes (ii) ·
 *   2 a yes"; the design is out/rc-cutover/PRESENCE.md, "The write: the beacon"
 * @quote if the sitting's latest window ended within **3 s**, extend its range to now.
 * @verified 2026-11-23
 */
export const presenceGraceMicros = 3_000_000n;



/**
 * A sitting's last beacon ({@link LastPresence}): the last microsecond of a window, one before its
 * end, so never past the last microsecond of the clock's top; its lower end the one before a
 * window's earliest end (`Moment`, `#ledger/sittings.ts`).
 */
export const lastBeaconKey = Symbol("LastBeacon");



/**
 * The first microsecond of a piece of a sitting's presence ({@link presentPieces}): the later of
 * its window's first beacon and its presentation's instant, so never before the clock's 0, which a
 * window's start is not (`Moment`, `#ledger/sittings.ts`).
 */
export const pieceStartKey = Symbol("PieceStart");



/**
 * The end of a piece of a sitting's presence ({@link presentPieces}), one past its last
 * microsecond: the earlier of its window's last beacon and its presentation's end, so never past
 * the last microsecond of the clock's top, which a window's end is not (`Moment`,
 * `#ledger/sittings.ts`).
 */
export const pieceEndKey = Symbol("PieceEnd");




