/**
 * The delivery level, `delivery` in PostgreSQL, the top of qti-pie's QTI levels: every derived
 * relation and every rule over a query that reads the ledger's stored relations (`#ledger.ts`),
 * which a level states only over the levels below it (grizzle's README, "Derived tables" and
 * "Levels"). The test runtime's own (`#sittings.ts`):
 *
 * - **DeliveredTest**: the tests this runtime delivers, exactly to QTI 3.0.1, and the one stated
 *   limit of what it delivers: IMPL-TESTS' DeliverableTest (no section ref, include under a
 *   section, with-replacement selection, adaptive section CAT 1.0 does not admit, or item ref
 *   naming no item of the package), and beyond it a test of one part or of several taken in
 *   document order (§5.98: "The sequence starts with the first item of the first section of the
 *   first test part and continues through to the last item of the last section of the last test
 *   part"), each part ended in turn (`#ledger/part-ends.ts`), which neither selects, branches nor
 *   conditions, orders only by a section's shuffle, of a section of item refs none of which is
 *   fixed, its ordering extended by no element (each sitting's ranks and places,
 *   `#ledger/sittings.ts` ShuffleRank and MemberPlace; QTI's OrderingDType admits a foreign
 *   attribute only as its declaration validates it strictly, and pantry holds no such declaration,
 *   so it admits none), and controls item sessions only as `#ledger/member-controls.ts` reads them
 *   (each setting inherited from the nearest scope that writes it, its part, its sections, its item
 *   ref; show-feedback and show-solution at any scope, what a served item shows of them
 *   `#ledger/session-control.ts`'s; an item ref of an individual part may set `validate-responses`
 *   true and `max-attempts` 0 on its own control; allow-comment stays false, allow-skipping true
 *   and max-attempts at most 1), holds a rubric block only on the test and its parts, never on a
 *   section, and prints no variable in one (reading `test-rubric-on-entry`: the candidate's are
 *   shown on entering their structure, `#ledger/served-item.ts` openTestRubrics), holds no test
 *   feedback, stylesheet or template default, times only with a positive `max-time`, and a
 *   `min-time` at most {@link longestMaxTime} and at most its scope's `max-time`, on a test's parts
 *   or on the root of a test of one part (spec readings `root-limit-multi-part`, `max-time-zero`,
 *   `min-time-floor`), and refers to no adaptive item and no item with template processing (whose
 *   template values the take would draw: §2.7.3, "Template processing consists of one or more
 *   TemplateRules that are followed by the cloning engine or delivery system in order to assign
 *   values to the template variables"), and no item that holds a `qti-upload-interaction` or
 *   declares a variable of base-type `file`: this runtime's page posts no file and AlphaTest's
 *   served tests hold none, so no file value reaches a delivered session (authoring still admits
 *   them), and no pool item of an adaptive section whose response processing can await an
 *   evaluation (reading `cat-processed-before-submit`). Every other valid test is content pantry
 *   admits and this runtime does not open: "Delivered shape" holds every sitting's test to a key of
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
import * as g from "@bjornpagen/grizzle";
import { booleanTrue } from "@qti-pie/pantry/grammar/domains.ts";
import { nonElementKinds } from "@qti-pie/pantry/grammar/kinds.ts";
import { catSessionLawsOf } from "#ledger/cat-session-laws.ts";
import { gradedLawsOf } from "#ledger/graded-laws.ts";
import { itemSessionsOf } from "#ledger/item-sessions.ts";
import { named } from "#ledger/laws.ts";
import type { ledgerOf } from "#ledger/ledger.ts";
import {
  OutcomeBaseType,
  OutcomeBaseTypeKind,
  OutcomeInterpretation,
  OutcomeInterpretationKind,
  OutcomeLongInterpretation,
  OutcomeLongInterpretationKind,
  OutcomeMasteryValue,
  OutcomeMasteryValueKind,
  OutcomeNormalMaximum,
  OutcomeNormalMaximumKind,
  OutcomeNormalMinimum,
  OutcomeNormalMinimumKind,
} from "#ledger/cat-sessions.ts";
import { moduleHeldOf } from "#ledger/module-held.ts";
import {
  PartFloor,
  PartFloorKind,
  PartLimit,
  PartLimitKind,
  PartQuestions,
  PartQuestionsKind,
  PartStanding,
  PartStandingKind,
  PartTitle,
  PartTitleKind,
} from "#ledger/part-clock.ts";
import { openPresentationsOf, partEndsOf } from "#ledger/part-ends.ts";
import { applicationOperandRelationsOf } from "#ledger/operands.ts";
import { resultRelationsOf } from "#ledger/results.ts";
import { servableOf } from "#ledger/servable.ts";
import { sessionAttemptsOf } from "#ledger/session-attempts.ts";
import { sessionControlsOf } from "#ledger/session-control.ts";
import { asMicros, clockTop } from "#ledger/sittings.ts";
import { testLawsOf } from "#ledger/test-laws.ts";

/**
 * The Sessions level the delivery level extends: the ledger's stored relations with its derived
 * item sessions (`#ledger/item-sessions.ts`).
 */
export type LedgerLevel = ReturnType<typeof itemSessionsOf>;

/**
 * The elements a delivered test holds none of: what this runtime does not deliver, each a construct
 * of QTI 3.0.1's test whose rules it would have to keep (§2.8.1 selection, §2.8.3 pre-conditions
 * and branching, Table 7.19 item session control, Table 5.6 an item ref's template defaults, Table
 * 5.157 test feedback, a stylesheet anywhere in the test, the test's own or a rubric block's, and a
 * section ref or include whose sections the test does not hold itself). A test's and a part's
 * rubric blocks are delivered; a section's, and a printed variable in any, are refused by rules of
 * their own ({@link undeliveredTests}).
 */
const undeliveredKinds = [
  "qti-selection",
  "qti-pre-condition",
  "qti-branch-rule",
  "qti-template-default",
  "qti-test-feedback",
  "qti-stylesheet",
] as const;

/**
 * The greatest `max-time` a delivered test states, in seconds: its applied limit, at most four
 * times it, stays a bigint of microseconds. A test that states more is no test this runtime times,
 * a stated limit, never a cap of QTI's NonNegativeDouble: about 31,700 years.
 *
 * @limitKind derived
 * @owner the test runtime
 * @unit seconds
 * @scope a delivered test's root `max-time`
 * @derivation a bigint's 9.2e18 microseconds over the largest multiplier, 4, rounded down to a power of ten
 */
export const longestMaxTime = 1e12;

/**
 * InFlightGrace: how long after a timed part's run-out a response may still arrive, by the
 * database's stamp, in microseconds, ten seconds. The database is the clock: what arrives by the
 * run-out and this grace is admitted, the latest save winning, and what arrives after it is
 * refused, so the end submits the latest save admitted (`#ledger/sitting-queries.ts`, the close
 * rule); the browser's reading `given` (`BrowserReading`) is evidence and admits nothing.
 * allow-late-submission refuses "a candidate's response that is beyond the max-time" (Table
 * 7.40.3); a response the candidate made within it and still in flight is no such response, and the
 * grace bounds its flight. AlphaTest stamped a drill's final submit on its server a mean of 1.12 s
 * after the limit, on 24,266 clock-stopped drills in 60 days: 10.1 % within 0 s, 72.3 % 1 s, 15.1 %
 * 2 s, 2.5 % 3 to 10 s, and 92 more past 10 s (research/14 §3.6,
 * fastmath-evidence/overshoot.result.txt), so a database that took no grace would refuse the last
 * answer of most drills.
 *
 * @limitKind published
 * @owner AlphaTest's backend (trilogy-group/beyond-masterytrack-be 3a2119e9, app/backend/utils/cqpm.ts)
 * @unit microseconds
 * @scope each response to a member of a timed part whose time limits allow no late submission, arriving after the part's run-out
 * @constraint compile-time constant
 * @source https://github.com/trilogy-group/beyond-masterytrack-be/blob/3a2119e98419c5e04a9371bc8e0d9ee3c89a9a32/app/backend/utils/cqpm.ts#L146
 * @quote export const CQPM_WINDOW_GRACE_SECONDS = 10;
 * @verified 2026-11-22
 */
export const inFlightGraceMicros = 10_000_000n;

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
 * The microseconds of one UTC day, which has no leap second on the database's clock.
 */
const dayMicros = 86_400_000_000n;

/**
 * A sitting's last beacon ({@link LastPresence}): the last microsecond of a window, one before its
 * end, so never past the last microsecond of the clock's top; its lower end the one before a
 * window's earliest end (`Moment`, `#ledger/sittings.ts`).
 */
const lastBeaconKey = Symbol("LastBeacon");

const LastBeacon = named(
  "Last beacon",
  g.domain(lastBeaconKey, "LastBeacon", g.int8, (t) => g.Num.within(t, -1n, clockTop - 1n)),
);

/**
 * The first microsecond of a piece of a sitting's presence ({@link presentPieces}): the later of
 * its window's first beacon and its presentation's instant, so never before the clock's 0, which a
 * window's start is not (`Moment`, `#ledger/sittings.ts`).
 */
const pieceStartKey = Symbol("PieceStart");

const PieceStart = named(
  "Piece start",
  g.domain(pieceStartKey, "PieceStart", g.int8, (t) => g.Num.within(t, 0n, 2n ** 63n - 1n)),
);

/**
 * The end of a piece of a sitting's presence ({@link presentPieces}), one past its last
 * microsecond: the earlier of its window's last beacon and its presentation's end, so never past
 * the last microsecond of the clock's top, which a window's end is not (`Moment`,
 * `#ledger/sittings.ts`).
 */
const pieceEndKey = Symbol("PieceEnd");

const PieceEnd = named(
  "Piece end",
  g.domain(pieceEndKey, "PieceEnd", g.int8, (t) => g.Num.within(t, -(2n ** 63n), clockTop - 1n)),
);

/**
 * The delivery level over the ledger, above its derived item sessions (`#ledger/item-sessions.ts`).
 *
 * @param stored The Ledger level, the installation's composition of qti-pie's levels below this
 *   one.
 * @returns The Delivery level.
 */
export const deliveryOf = (stored: ReturnType<typeof ledgerOf>) => {
  const ledger = itemSessionsOf(stored);
  const {
    AdaptivePoolItem,
    AdaptiveSection,
    Attribute,
    DeliverableTest,
    CatSectionRequest,
    MaxAttempts,
    MaxTime,
    MinTime,
    MemberPlace,
    NavigationMode,
    Node,
    PartBudget,
    PartClock,
    PartEnd,
    PartEndBy,
    PartStretch,
    PartUnlimited,
    ResponseSnapshot,
    SectionShuffle,
    SessionControl,
    SnapshotGiven,
    SubmissionMode,
    Presence,
    PresenceLatest,
    PresenceSessionLast,
    ItemRefTarget,
    ItemRefTrait,
    RecordedItem,
    RecordedItemRef,
    TestMember,
    TestMoment,
    TestPart,
    TestPresented,
    TestRoot,
    TestSession,
    TestSuspension,
    TestVisit,
  } = ledger.relations;

  /**
   * The test documents this runtime does not deliver, by their document: one holds an element of
   * {@link undeliveredKinds}, a time limit on a section or item ref, a `min-time` past
   * {@link longestMaxTime} or past its scope's `max-time` (a minimum no candidate standard time
   * could reach), a time limit on the root of a test of more than one part (spec reading
   * `root-limit-multi-part`: a root limit would cap the total its parts' extended limits add to), a
   * `max-time` of 0 (spec reading `max-time-zero`) or past {@link longestMaxTime}, an item ref to an
   * adaptive item, to one with template processing, or to one that holds a `qti-upload-interaction`
   * or declares a variable of base-type `file` (this runtime's page posts no file, and AlphaTest's
   * served tests hold none, so no file value ever reaches a delivered item's session; authoring
   * still admits them), each read as the member's item ref's trait at the test's own package
   * (pantry's `ItemRefTrait`, stored at the package's founding, whichever package holds the item),
   * a rubric block of a section (no page shows one: a test's and a part's are served to a renderer
   * by `openTestRubrics`, reading `section-rubric-display`), a `qti-printed-variable` anywhere in
   * the test (one stands only in a rubric block or test feedback there, and prints a test outcome
   * during the test, which outcome processing run once at the sitting's end does not serve: reading
   * `outcome-once-at-sitting-end`), an ordering extended by an element of any namespace or none
   * (§5.98.3: its character data, comments and instructions extend nothing), a shuffling section
   * that holds a section or a fixed item ref (§5.98.1, §5.6.3: a fixed one's place, a section's
   * visibility and keep-together, which the sitting's ranks do not keep), an adaptive section
   * (`AdaptiveSection`) in a part whose navigation mode is not `linear` or whose submission mode is
   * not `individual` (reading `cat-linear-individual`, "Adaptive only where delivered": the IG
   * allows both, CAT 1.0 IG §2.3, §2.4, and qti-pie delivers the recommended form alone), or a pool
   * item of an adaptive section (`AdaptivePoolItem`) whose response processing can await an
   * evaluation: one holding an application of a recorded class (`RecordedApplication`, every
   * `ApplicationDemand`'s, a handoff's among them), read as its pool ref's `RecordedItemRef` at the
   * test's own package. So every clause reads the test's package alone, and `DeliveredTest` is a
   * stored relation of the sealed Package unit with exactly its test-level meaning. A submission
   * reports an item only once its attempt is processed, and no write yet claims the submission when
   * the evaluation arrives, so the candidate would wait at the section for good (reading
   * `cat-processed-before-submit`; the lift, the evaluation's write taking the engine's step, is
   * docs/cat/open-questions.md's). The refusal keys on what the processing can await, never on an
   * interaction's kind: a pool item that is machine-scored by its own processing is delivered
   * whatever it holds.
   */
  /**
   * The elements a delivered test's time limits may stand on, and the timed parts that allow late
   * submission, the Ledger's (`TimingScope`, `LatePart`).
   */
  const { LatePart, TimingScope } = ledger.relations;

  /**
   * The item refs whose own item-session-control a delivered test admits, the Ledger's
   * (`IndividualRef`, `#ledger/member-controls.ts`).
   */
  const { IndividualRef } = ledger.relations;

  /**
   * A sitting's parts in turn and their ends, and the sitting's end, its last part's
   * (`#ledger/part-ends.ts`).
   */
  const parts = partEndsOf(ledger);
  const { sittingEnds } = parts;

  /**
   * Each presentation made while its part was open (`#ledger/part-ends.ts`): what the linear laws
   * read, so a presentation after its part's end is refused by "Ended part never presented" alone.
   */
  const openPresented = openPresentationsOf(ledger);

  /**
   * Each item session's control, a member's from its test and an item stage's from its stage, and
   * whether it takes another attempt (`#ledger/session-control.ts`).
   */
  const sessionControls = sessionControlsOf(ledger);

  const undeliveredTests = g
    .query(ledger)
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { kind } = g.v(Node, "undeliveredNode");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind, package: pkg, path })
        .where(r.in(kind, undeliveredKinds))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, {
          kind: "qti-rubric-block.test",
          package: pkg,
          parentKind: "qti-assessment-section",
          path,
        })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind: "qti-printed-variable", package: pkg, path })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { parentKind } = g.v(Node, "undeliveredLimits");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind: "qti-time-limits", package: pkg, parentKind, path })
        .where(r.ne(parentKind, "qti-assessment-test"), r.ne(parentKind, "qti-test-part"))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path, scope: start } = g.v(TimingScope, "undeliveredMinimumScope");
      const { seconds } = g.v(MinTime, "undeliveredMinimum");

      return r
        .match(TimingScope, { package: pkg, path, scope: start })
        .match(MinTime, { package: pkg, path, scope: start, seconds })
        .where(r.gt(seconds, longestMaxTime))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path, scope: start } = g.v(TimingScope, "undeliveredOverScope");
      const { seconds: minimum } = g.v(MinTime, "undeliveredOverMinimum");
      const { seconds: maximum } = g.v(MaxTime, "undeliveredOverMaximum");

      return r
        .match(TimingScope, { package: pkg, path, scope: start })
        .match(MinTime, { package: pkg, path, scope: start, seconds: minimum })
        .match(MaxTime, { package: pkg, path, scope: start, seconds: maximum })
        .where(r.gt(minimum, maximum))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const first = g.v(TestPart, "undeliveredFirst");
      const second = g.v(TestPart, "undeliveredSecond");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestPart, { package: pkg, path, start: first.start })
        .match(TestPart, { package: pkg, path, start: second.start })
        .match(Node, {
          kind: "qti-time-limits",
          package: pkg,
          parentKind: "qti-assessment-test",
          path,
        })
        .where(r.lt(first.start, second.start))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path, scope: start } = g.v(TimingScope, "undeliveredScope");
      const { seconds } = g.v(MaxTime, "undeliveredLimit");

      return r
        .match(TimingScope, { package: pkg, path, scope: start })
        .match(MaxTime, { package: pkg, path, scope: start, seconds })
        .where(r.or([r.le(seconds, 0), r.gt(seconds, longestMaxTime)]))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { start } = g.v(TestMember, "undeliveredRef");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestMember, { package: pkg, path, start })
        .match(ItemRefTrait, { package: pkg, path, start, trait: "adaptive" })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { start } = g.v(TestMember, "undeliveredRef");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestMember, { package: pkg, path, start })
        .match(ItemRefTrait, { package: pkg, path, start, trait: "templateProcessing" })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { start } = g.v(TestMember, "uploadRef");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestMember, { package: pkg, path, start })
        .match(ItemRefTrait, { package: pkg, path, start, trait: "upload" })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { start } = g.v(TestMember, "fileRef");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(TestMember, { package: pkg, path, start })
        .match(ItemRefTrait, { package: pkg, path, start, trait: "fileDeclaration" })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { start: limits } = g.v(Node, "undeliveredRootLimits");
      const { start: partLimits } = g.v(Node, "undeliveredPartLimits");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, {
          kind: "qti-time-limits",
          package: pkg,
          parentKind: "qti-assessment-test",
          path,
          start: limits,
        })
        .match(Node, {
          kind: "qti-time-limits",
          package: pkg,
          parentKind: "qti-test-part",
          path,
          start: partLimits,
        })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { parent: ref } = g.v(Node, "undeliveredRefControl");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, {
          kind: "qti-item-session-control",
          package: pkg,
          parent: ref,
          parentKind: "qti-assessment-item-ref",
          path,
        })
        .where(r.not(IndividualRef, { package: pkg, path, start: ref }))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SessionControl, { package: pkg, path, setting: "allow-skipping", value: false })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SessionControl, { package: pkg, path, setting: "allow-comment", value: true })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { scope } = g.v(SessionControl, "undeliveredValidation");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SessionControl, {
          package: pkg,
          path,
          scope,
          setting: "validate-responses",
          value: true,
        })
        .where(r.not(IndividualRef, { package: pkg, path, start: scope }))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { attempts } = g.v(MaxAttempts, "undeliveredAttempts");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(MaxAttempts, { attempts, package: pkg, path })
        .where(r.ne(attempts, 1), r.ne(attempts, 0))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { scope } = g.v(MaxAttempts, "undeliveredNoLimit");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(MaxAttempts, { attempts: 0, package: pkg, path, scope })
        .where(r.not(IndividualRef, { package: pkg, path, start: scope }))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { kind } = g.v(Node, "orderingExtension");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(Node, { kind, package: pkg, parentKind: "qti-ordering", path })
        .where(g.Logic.not(r.in(kind, nonElementKinds)))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { section } = g.v(SectionShuffle, "undeliveredShuffle");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SectionShuffle, { package: pkg, path, section })
        .match(Node, { kind: "qti-assessment-section", package: pkg, parent: section, path })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { section } = g.v(SectionShuffle, "undeliveredShuffle");
      const { start: ref } = g.v(Node, "undeliveredFixedRef");
      const { value } = g.v(Attribute, "undeliveredFixed");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(SectionShuffle, { package: pkg, path, section })
        .match(Node, {
          kind: "qti-assessment-item-ref",
          package: pkg,
          parent: section,
          path,
          start: ref,
        })
        .match(Attribute, {
          kind: "qti-assessment-item-ref",
          name: "fixed",
          package: pkg,
          path,
          start: ref,
          value,
        })
        .where(r.in(value, booleanTrue))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { part } = g.v(AdaptiveSection, "nonlinearAdaptive");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(AdaptiveSection, { package: pkg, part, path })
        .match(TestPart, {
          navigation: NavigationMode.handle("nonlinear"),
          package: pkg,
          path,
          start: part,
        })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { part } = g.v(AdaptiveSection, "simultaneousAdaptive");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(AdaptiveSection, { package: pkg, part, path })
        .match(TestPart, {
          package: pkg,
          path,
          start: part,
          submission: SubmissionMode.handle("simultaneous"),
        })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(TestRoot, "undeliveredTest");
      const { start } = g.v(AdaptivePoolItem, "awaitingPoolItem");

      return r
        .match(TestRoot, { package: pkg, path })
        .match(AdaptivePoolItem, { package: pkg, path, start })
        .match(RecordedItemRef, { package: pkg, path, start })
        .find({ package: pkg, path });
    });

  /**
   * Each `RecordedItemRef` (`#ledger/ledger.ts`) with the item its item ref names (pantry's
   * `ItemRefTarget`): what "Recorded at its item" holds to an item that holds an application of a
   * recorded class (`RecordedItem`).
   */
  const RecordedRefItem = g.derived(
    "RecordedRefItem",
    g.query(ledger).rule((r) => {
      const { package: pkg, path, start } = g.v(RecordedItemRef, "statedRecorded");
      const { itemPackage, itemPath } = g.v(ItemRefTarget, "statedRecordedItem");

      return r
        .match(RecordedItemRef, { package: pkg, path, start })
        .match(ItemRefTarget, { itemPackage, itemPath, package: pkg, path, start })
        .find({ itemPackage, itemPath, package: pkg, path, start });
    }),
  );

  const DeliveredTest = g.derived(
    "DeliveredTest",
    g.query(ledger).rule((r) => {
      const { package: pkg, path } = g.v(DeliverableTest, "test");

      return r
        .match(DeliverableTest, { package: pkg, path })
        .where(r.not(undeliveredTests, { package: pkg, path }))
        .find({ package: pkg, path });
    }),
  );

  /**
   * Each presentation of a member, with the sitting's next moment after it, the instant its item
   * session stopped interacting: the candidate moved to another member, suspended the sitting, or
   * the part ended. A presentation with no moment after it is the one on screen now, whose span has
   * no end yet; it is read only from recorded instants, never the clock, so a read of a sitting is
   * a function of its facts.
   */
  const presentedSpans = g.query(ledger).rule((r) => {
    const { child, stage, at, k, package: pkg, path } = g.v(TestPresented, "spanPresented");
    const { at: next } = g.v(TestMoment, "spanNext");

    return r
      .match(TestPresented, { at, child, k, package: pkg, path, stage })
      .match(TestMoment, { at: next, child, stage })
      .where(r.gt(next, at))
      .find({ at, child, end: r.min(next), k, package: pkg, path, stage });
  });

  /**
   * Each response snapshot of a sitting's item session, with its stage: a save or an attempt, the
   * candidate's or the end's.
   */
  const testSnapshots = g.query(ledger).rule((r) => {
    const { child, package: pkg, path, stage, at } = g.v(ResponseSnapshot, "testSnapshot");

    return r
      .match(ResponseSnapshot, { at, child, package: pkg, path, stage })
      .match(TestSession, { child, stage })
      .find({ at, child, package: pkg, path, stage });
  });

  const TestSnapshot = g.derived("TestSnapshot", testSnapshots);

  /**
   * Each response snapshot of a sitting inside one of its candidate sessions, with that session's
   * `k` and the instant it began: at or after its beginning and, where it was suspended or the
   * sitting ended in it, at or before that. A snapshot's instant is its item session's clock and a
   * candidate session's the sitting's, so they compare as readings of one database clock (<=),
   * never as one clock's order; the end's attempts share the end's instant.
   */
  const sessionSnapshots = g
    .query(ledger)
    .rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(testSnapshots, "openSnapshot");
      const { k, at: began } = g.v(TestVisit, "openVisit");

      return r
        .match(testSnapshots, { at, child, package: pkg, path, stage })
        .match(TestVisit, { at: began, child, k, stage })
        .where(
          r.le(began, at),
          r.not(TestSuspension, { child, k, stage }),
          r.not(sittingEnds, { child, stage }),
        )
        .find({ at, began, child, k, package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(testSnapshots, "suspendedSnapshot");
      const { k, at: began } = g.v(TestVisit, "suspendedVisit");
      const { at: suspended } = g.v(TestSuspension, "suspension");

      return r
        .match(testSnapshots, { at, child, package: pkg, path, stage })
        .match(TestVisit, { at: began, child, k, stage })
        .match(TestSuspension, { at: suspended, child, k, stage })
        .where(r.le(began, at), r.le(at, suspended))
        .find({ at, began, child, k, package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(testSnapshots, "endedSnapshot");
      const { k, at: began } = g.v(TestVisit, "endedVisit");
      const { at: end } = g.v(sittingEnds, "end");

      return r
        .match(testSnapshots, { at, child, package: pkg, path, stage })
        .match(TestVisit, { at: began, child, k, stage })
        .match(sittingEnds, { at: end, child, k, stage })
        .where(r.le(began, at), r.le(at, end))
        .find({ at, began, child, k, package: pkg, path, stage });
    });

  const SessionSnapshot = g.derived("SessionSnapshot", sessionSnapshots);

  /**
   * Each candidate session's last sign of presence, by its instant in microseconds on the
   * database's clock: the last sign of its last presence window ({@link PresenceSessionLast}, one
   * microsecond before the window's end, a window being `[first, last + 1 µs)`), or its start where
   * it holds none, two key probes. Every sign of presence takes one rule (a beacon, an entry, a
   * resumption, a presentation, a save and an answer, `#ledger/sitting-programs.ts` presenceAt),
   * and a window lies in its session ("Window in its session"). A session is charged up to its last
   * sign: the time after it, a closed tab's or a lost connection's, is no time the candidate used
   * (H10), and an end is no sign, so an administration's end of an abandoned sitting charges
   * nothing past the candidate's last sign.
   */
  const lastPresences = g
    .query(ledger)
    .rule((r) => {
      const { child, stage, k } = g.v(TestVisit, "signedVisit");
      const { n } = g.v(PresenceSessionLast, "signedSessionLast");
      const { during } = g.v(Presence, "signedLastWindow");

      return r
        .match(TestVisit, { child, k, stage })
        .match(PresenceSessionLast, { child, k, n, stage })
        .match(Presence, { child, during, n, stage })
        .find({
          at: g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
          child,
          k,
          stage,
        });
    })
    .rule((r) => {
      const { child, stage, k, at } = g.v(TestVisit, "unsignedVisit");

      return r
        .match(TestVisit, { at, child, k, stage })
        .where(r.not(PresenceSessionLast, { child, k, stage }))
        .find({ at: g.Type.base(at), child, k, stage });
    });

  /**
   * Each member's part, by its test and its item, its package and its document, as distinct values,
   * which a fold binds whole: a test names an item once (pantry's TestMember).
   */
  const memberParts = g.query(ledger).rule((r) => {
    const { document, itemPackage, package: pkg, part, path } = g.v(TestMember, "memberPart");

    return r
      .match(TestMember, { document, itemPackage, package: pkg, part, path })
      .find({ document, itemPackage, package: pkg, part, path });
  });

  /**
   * Each timed part of a test, by its place `part`, with the `max-time` it is timed by, in seconds:
   * its own (Table 7.40: "Parents: AssessmentItemRef, AssessmentSection, AssessmentTest,
   * TestPart"), or its test's where its test states one, which a delivered test does only where it
   * has one part ({@link undeliveredTests}), so the root's limit times the same span: "the time
   * limits relate to the durations of all the item sessions plus any other time spent navigating
   * that part of the test" (§7.40).
   */
  const timedParts = g
    .query(ledger)
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "ownLimitPart");
      const { seconds } = g.v(MaxTime, "ownLimit");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(MaxTime, { package: pkg, path, scope: part, seconds })
        .find({ package: pkg, part, path, seconds });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "rootLimitPart");
      const { start: root } = g.v(TestRoot, "rootLimitTest");
      const { seconds } = g.v(MaxTime, "rootLimit");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(TestRoot, { package: pkg, path, start: root })
        .match(MaxTime, { package: pkg, path, scope: root, seconds })
        .find({ package: pkg, part, path, seconds });
    });

  /**
   * Each timed part of a sitting's test ({@link timedParts}), by the sitting and the part's place,
   * with its `max-time` in seconds.
   */
  const timedSittingParts = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(TestSession, "timedSitting");
    const { part, seconds } = g.v(timedParts, "timedSittingPart");

    return r
      .match(TestSession, { child, package: pkg, path, stage })
      .match(timedParts, { package: pkg, part, path, seconds })
      .find({ child, part, seconds, stage });
  });

  const TimedSittingPart = g.derived("TimedSittingPart", timedSittingParts);

  /**
   * Each part of a test with a minimum time, by its place, with the `min-time` that bounds it, in
   * seconds, as {@link timedParts} reads `max-time`: its own, or its test's where the test has one
   * part ("This is the minimum duration, in seconds, allocated to the test", Table 7.40.1). A
   * part's minimum is the standard time, never scaled: a candidate's additional testing time
   * extends the maximum alone (AfA PNP 3.0 Table 4.1.20; spec reading `min-time-floor`).
   */
  const minimumParts = g
    .query(ledger)
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "ownMinimumPart");
      const { seconds } = g.v(MinTime, "ownMinimum");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(MinTime, { package: pkg, path, scope: part, seconds })
        .find({ package: pkg, part, path, seconds });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "rootMinimumPart");
      const { start: root } = g.v(TestRoot, "rootMinimumTest");
      const { seconds } = g.v(MinTime, "rootMinimum");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(TestRoot, { package: pkg, path, start: root })
        .match(MinTime, { package: pkg, path, scope: root, seconds })
        .find({ package: pkg, part, path, seconds });
    });

  /**
   * PartMinimum: each sitting's part with a minimum time, in microseconds, its `min-time` exactly
   * ({@link minimumParts}), its own or, in a test of one part, its test's, one of the two, since a
   * delivered test states time limits on its root or on its part, never both: the counted time
   * below which the candidate cannot end the part ("Ended past its minimum"). Its rows are keyed by
   * the part, which the fold proves (grizzle keys a derived relation by what its definition proves,
   * and a union of the two scopes proves none), each folding the one `min-time` its part has.
   */
  const sittingMinimums = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(TestSession, "minimumSitting");
    const { part, seconds } = g.v(minimumParts, "minimumPart");

    return r
      .match(TestSession, { child, package: pkg, path, stage })
      .match(minimumParts, { package: pkg, part, path, seconds })
      .find({
        child,
        micros: r.max(g.Num.mul(g.Type.cast(seconds, g.numeric), 1_000_000n)),
        part,
        stage,
      });
  });

  const PartMinimum = g.derived("PartMinimum", sittingMinimums);

  /**
   * Each sitting's part the application stated an allowance of: its applied limit (`PartBudget`)
   * or the candidate's unlimited time (`PartUnlimited`), by the sitting and the part's place.
   */
  const PartAllowance = g.derived(
    "PartAllowance",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, part } = g.v(PartBudget, "budgetAllowance");

        return r.match(PartBudget, { child, part, stage }).find({ child, part, stage });
      })
      .rule((r) => {
        const { child, stage, part } = g.v(PartUnlimited, "unlimitedAllowance");

        return r.match(PartUnlimited, { child, part, stage }).find({ child, part, stage });
      }),
  );

  /**
   * Each sitting's part with both an applied limit and the unlimited grant, which "One budget a
   * part" refuses: AfA PNP 3.0 Table 5.6, "Only one of the available options can be selected".
   */
  const BudgetTwice = g.derived(
    "BudgetTwice",
    g.query(ledger).rule((r) => {
      const { child, stage, part, micros } = g.v(PartBudget, "twiceBudget");

      return r
        .match(PartBudget, { child, micros, part, stage })
        .match(PartUnlimited, { child, part, stage })
        .find({ child, micros, part, stage });
    }),
  );

  /**
   * Each timed part's applied limit beside its `max-time` in microseconds: additional testing time
   * is time "the user will be allowed" in addition (AfA PNP 3.0 Table 4.1.20), so the limit is
   * never below it.
   */
  const BudgetFloor = g.derived(
    "BudgetFloor",
    g.query(ledger).rule((r) => {
      const { child, stage, part, micros } = g.v(PartBudget, "flooredBudget");
      const { seconds } = g.v(timedSittingParts, "flooredLimit");

      return r
        .match(PartBudget, { child, micros, part, stage })
        .match(timedSittingParts, { child, part, seconds, stage })
        .find({
          child,
          floor: g.Num.mul(g.Type.cast(seconds, g.numeric), 1_000_000n),
          micros,
          part,
          stage,
        });
    }),
  );

  /**
   * Each ended part's stop, the instant its clock stops, in microseconds on the database's clock:
   * its end (`PartEnd.at`), or, where a sign of presence committed before the end read a later
   * instant (a sign is stamped by no clock, so a call that began after the end's may commit before
   * it), that sign's (`PartEnd.reach`, one past it). So every sign committed before an end lies by
   * its part's stop, and none after it lies before it: a sign committed after the end sees it, and
   * its reading is clamped to the next part's start (`#ledger/sitting-programs.ts` presenceAt).
   * One probe of the end by its key.
   */
  const partStops = g.query(ledger).rule((r) => {
    const { child, stage, part, at, reach } = g.v(PartEnd, "stoppedEnd");

    return r.match(PartEnd, { at, child, part, reach, stage }).find({
      at: g.Logic.greatest(g.Type.base(at), g.Type.cast(g.Num.sub(g.Type.base(reach), 1n), g.int8)),
      child,
      part,
      stage,
    });
  });

  /**
   * {@link partStops} as a relation: where each ended part's clock stops, which its pieces, the
   * next part's start, the clock's laws and the beacon read by the part's key.
   */
  const PartStop = g.derived("PartStop", partStops);

  /**
   * Each part's start, the instant its clock starts, in microseconds on the database's clock: the
   * first part's at the sitting's first candidate session, and each later part's at the stop of the
   * part before it ({@link PartStop}), since parts are one sequence with nothing between them
   * (§5.98). A part not yet entered has none. Its rules read the test's parts, a few per test, and
   * each part's stop by its key.
   */
  const partStarts = g
    .query(ledger)
    .rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestSession, "firstPartSitting");
      const { start: part } = g.v(TestPart, "firstPart");
      const { at } = g.v(TestVisit, "firstPartVisit");

      return r
        .match(TestSession, { child, package: pkg, path, stage })
        .match(TestPart, { package: pkg, path, start: part })
        .match(TestVisit, { at, child, k: 0n, stage })
        .where(r.not(parts.priorParts, { package: pkg, part, path }))
        .find({ at: g.Type.base(at), child, part, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestSession, "laterPartSitting");
      const { part, prior } = g.v(parts.priorParts, "laterPart");
      const { at } = g.v(partStops, "priorPartStop");

      return r
        .match(TestSession, { child, package: pkg, path, stage })
        .match(parts.priorParts, { package: pkg, part, path, prior })
        .match(partStops, { at, child, part: prior, stage })
        .find({ at, child, part, stage });
    });

  /**
   * {@link partStarts} as a relation: what the beacon reads the open part's start from
   * (`#ledger/sitting-programs.ts` beaconTest), and the part clock's laws and readers.
   */
  const PartStart = g.derived("PartStart", partStarts);

  /**
   * Each piece of a part's on-screen time, in microseconds on the database's clock: a presence
   * window of its sitting ({@link Presence}, from its first sign of presence to its last) cut to
   * the part's span, from its start ({@link partStarts}) to its stop ({@link partStops}), or, while
   * it is open, to the window's last sign. Time the candidate was away, the tab hidden or closed,
   * the connection lost, lies in no window, so no piece holds it: a part's time is the time it was
   * in front of the candidate (QTI counts "the durations of all the item sessions plus any other
   * time spent navigating that part of the test", §7.40, a navigation screen's time among it; spec
   * reading `part-time-on-screen`). The definition the stored clock is held to ({@link
   * OnScreenTime}).
   */
  const partPieces = g
    .query(ledger)
    .rule((r) => {
      const { at: start, child, part, stage } = g.v(partStarts, "openPieceStart");
      const { during } = g.v(Presence, "openPieceWindow");
      const from = g.Logic.greatest(g.Type.base(g.Range.lower(during)), start);
      const to = g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8);

      return r
        .match(partStarts, { at: start, child, part, stage })
        .match(Presence, { child, during, stage })
        .where(r.not(PartEnd, { child, part, stage }), r.lt(from, to))
        .find({ child, during, from, part, stage, to });
    })
    .rule((r) => {
      const { at: start, child, part, stage } = g.v(partStarts, "endedPieceStart");
      const { at: ended } = g.v(partStops, "endedPieceStop");
      const { during } = g.v(Presence, "endedPieceWindow");
      const from = g.Logic.greatest(g.Type.base(g.Range.lower(during)), start);
      const to = g.Logic.least(
        g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
        ended,
      );

      return r
        .match(partStarts, { at: start, child, part, stage })
        .match(partStops, { at: ended, child, part, stage })
        .match(Presence, { child, during, stage })
        .where(r.lt(from, to))
        .find({ child, during, from, part, stage, to });
    });

  /**
   * Each piece of a part's on-screen time with the part's time through it, `through`: the sum of
   * the part's pieces up to and including it, in order of their starts, and `before`, the sum of
   * those before it.
   */
  const piecesThrough = g.query(ledger).rule((r) => {
    const through = r.interior((s) => {
      const { child, stage, part, during, from, to } = g.v(partPieces, "throughPiece");
      const earlier = g.v(partPieces, "earlierPiece");

      return s
        .match(partPieces, { child, during, from, part, stage, to })
        .match(partPieces, {
          child,
          during: earlier.during,
          from: earlier.from,
          part,
          stage,
          to: earlier.to,
        })
        .where(s.le(earlier.from, from))
        .find({
          child,
          during,
          from,
          part,
          stage,
          through: s.sum(g.Type.cast(g.Num.sub(earlier.to, earlier.from), g.numeric)),
          to,
        });
    });
    const { child, stage, part, during, from, to, through: sum } = g.v(through, "pieceThrough");

    return r.match(through, { child, during, from, part, stage, through: sum, to }).find({
      before: g.Num.sub(sum, g.Type.cast(g.Num.sub(to, from), g.numeric)),
      child,
      during,
      from,
      part,
      stage,
      through: sum,
    });
  });

  /**
   * OnScreenTime: each part's on-screen time so far, in microseconds, the sum of its pieces ({@link
   * partPieces}): an ended part's to its stop, an open part's to its last sign of presence. A part
   * with no piece, entered and never on screen, has none: it counted nothing. The definition of a
   * part's counted time, linear in the sitting's windows, which no program and no law reads: the
   * stored clock ({@link PartClock}) is held equal to it up to the part's limit by laws of a few
   * key probes a write ("Clock on screen", "Banked time", "Stretches in turn", "Windows in turn":
   * each stretch is its window's cut to the part, no window credits the part before, between or
   * after them, and a part with none has no credited window), its run-out to {@link OnScreenRunOut}
   * always, and every reader reads the clock, one key probe. A part whose time ran out banks no
   * further stretch, so past the limit the clock stays at it while this definition grows.
   */
  const OnScreenTime = g.derived(
    "OnScreenTime",
    g.query(ledger).rule((r) => {
      const { child, stage, part, during, from, to } = g.v(partPieces, "countedPiece");

      return r
        .match(partPieces, { child, during, from, part, stage, to })
        .find({ child, micros: r.sum(g.Num.sub(to, from)), part, stage });
    }),
  );

  /**
   * OnScreenRunOut: each timed part whose on-screen time ({@link OnScreenTime}) reached its applied
   * limit, at the instant it did, in microseconds on the database's clock, the piece where the
   * part's time first reaches the limit: `before` it below the limit, `through` it at or above. The
   * definition of a part's run-out, which no program and no law reads ({@link PartRunOut} is the
   * clock's, one key probe).
   */
  const OnScreenRunOut = g.derived(
    "OnScreenRunOut",
    g.query(ledger).rule((r) => {
      const { child, stage, part, from, before, through } = g.v(piecesThrough, "runOutPiece");
      const { micros } = g.v(PartBudget, "runOutBudget");

      return r
        .match(piecesThrough, { before, child, from, part, stage, through })
        .match(PartBudget, { child, micros, part, stage })
        .where(r.lt(before, g.Type.base(micros)), r.le(g.Type.base(micros), through))
        .find({
          at: g.Num.add(g.Type.cast(from, g.numeric), g.Num.sub(g.Type.base(micros), before)),
          child,
          part,
          stage,
        });
    }),
  );

  /**
   * PartRunOut: each timed part whose clock reached its applied limit, at the instant it did, in
   * microseconds on the database's clock: the part ends there "by time", a fact derived at every
   * read, written by no timer. The clock is rolled only below its limit ("Rolled below its
   * budget"), so the run-out lies in its current stretch, `during`, and is one key probe of the
   * clock and its budget: the stretch's first microsecond and the time the limit had left after
   * the earlier stretches, `banked`. The beacon never changes a clock that ran out, so the instant
   * stands once known.
   */
  const clockRunOuts = g.query(ledger).rule((r) => {
    const { child, stage, part, banked, during } = g.v(PartClock, "runOutClock");
    const { micros } = g.v(PartBudget, "runOutClockBudget");
    const lower = g.Type.base(g.Range.lower(during));
    const last = g.Num.sub(g.Type.base(g.Range.upper(during)), 1n);

    return r
      .match(PartClock, { banked, child, during, part, stage })
      .match(PartBudget, { child, micros, part, stage })
      .where(
        r.le(
          g.Type.base(micros),
          g.Num.add(g.Type.base(banked), g.Type.cast(g.Num.sub(last, lower), g.numeric)),
        ),
      )
      .find({
        at: g.Num.add(
          g.Type.cast(lower, g.numeric),
          g.Num.sub(g.Type.base(micros), g.Type.base(banked)),
        ),
        child,
        part,
        stage,
      });
  });

  const PartRunOut = g.derived("PartRunOut", clockRunOuts);

  /**
   * Each sitting's latest window ({@link PresenceLatest}) beside a window past it: none stands, so
   * the latest is the window of the greatest ordinal, the one a sign grows or is stale against.
   * Driven by the latest window, one row a sitting, and one probe of the window whose `prior`, the
   * ordinal before its own, is the latest's, so the window past it is a probe of a stored field by
   * construction, never a filter over the sitting's windows.
   */
  const PastLatest = g.derived(
    "PastLatest",
    g.query(ledger).rule((r) => {
      const { child, stage, n } = g.v(PresenceLatest, "pastLatest");
      const { prior } = g.v(Presence, "pastWindow");

      return r
        .match(PresenceLatest, { child, n, stage })
        .match(Presence, { child, prior, stage })
        .where(r.eq(g.Type.base(n), prior))
        .find({ child, n, stage });
    }),
  );

  /**
   * Each part's end beside the window it recorded ({@link PartEnd}'s `window`): the presence's
   * reach the end recorded beside that window's first sign and its end. "End at a window" holds
   * the reach inside the window, past its first sign and at most its end, which a later sign in it
   * may grow. Driven by the sitting's part ends, one row a part, each a key probe.
   */
  const EndReach = g.derived(
    "EndReach",
    g.query(ledger).rule((r) => {
      const { child, part, reach, stage, window } = g.v(PartEnd, "reachedEnd");
      const { end, from } = g.v(Presence, "reachedWindow");

      return r
        .match(PartEnd, { child, part, reach, stage, window })
        .match(Presence, { child, end, from, n: window, stage })
        .find({
          child,
          end: g.Type.base(end),
          from: g.Type.base(from),
          part,
          reach: g.Type.base(reach),
          stage,
        });
    }),
  );

  /**
   * Each suspended candidate session beside its last window ({@link PresenceSessionLast}): the
   * suspension's instant beside the window's last sign. "Window in its session" holds the window
   * at or before the suspension, so no window spans a suspension (QTI 3.0.1 §2.2.2.2: a session's
   * duration excludes "any time the session was in the suspended state"); the windows run in turn,
   * so the session's last is its latest. Driven by the sitting's suspensions, one row a session it
   * suspended, each two key probes.
   */
  const WindowSuspension = g.derived(
    "WindowSuspension",
    g.query(ledger).rule((r) => {
      const { at: suspended, child, k, stage } = g.v(TestSuspension, "windowSuspension");
      const { n } = g.v(PresenceSessionLast, "suspendedSessionLast");
      const { during } = g.v(Presence, "suspendedSessionWindow");

      return r
        .match(TestSuspension, { at: suspended, child, k, stage })
        .match(PresenceSessionLast, { child, k, n, stage })
        .match(Presence, { child, during, n, stage })
        .find({
          child,
          k,
          last: g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
          stage,
          suspended: g.Type.base(suspended),
        });
    }),
  );

  /**
   * Each part's anchor: the latest window of its sitting when it started, by its ordinal, the one
   * window a sign committed before its start may have reached past it in. The first part's is the
   * sitting's first window, which the start's own sign opens at the part's start; a later part's
   * the window its predecessor's end recorded (`PartEnd.window`). Every window after the anchor
   * opened after the part's start, and every window before it ended before the start.
   */
  const partAnchors = g
    .query(ledger)
    .rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestSession, "anchoredSitting");
      const { start: part } = g.v(TestPart, "anchoredFirstPart");

      return r
        .match(TestSession, { child, package: pkg, path, stage })
        .match(TestPart, { package: pkg, path, start: part })
        .match(TestVisit, { child, k: 0n, stage })
        .where(r.not(parts.priorParts, { package: pkg, part, path }))
        .find({ child, part, stage, window: g.Type.literal(g.natural, 0n) });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestSession, "anchoredLaterSitting");
      const { part, prior } = g.v(parts.priorParts, "anchoredLaterPart");
      const { window } = g.v(PartEnd, "anchoredPriorEnd");

      return r
        .match(TestSession, { child, package: pkg, path, stage })
        .match(parts.priorParts, { package: pkg, part, path, prior })
        .match(PartEnd, { child, part: prior, stage, window })
        .find({ child, part, stage, window });
    });

  /**
   * Each part clock past its first stretch ({@link PartClock}), beside its last stretch before the
   * current one ({@link PartStretch}): `banked`, the time the clock holds before its current
   * stretch, beside `reached`, the earlier stretch's banked time and its own credit; and the
   * clock's window beside the earlier stretch's. The clock generates the place before its own
   * (`prior`), so the earlier stretch is one probe of its key by construction.
   */
  const ClockStep = g.derived(
    "ClockStep",
    g.query(ledger).rule((r) => {
      const {
        child,
        stage,
        part,
        n,
        banked,
        prior: before,
        window,
      } = g.v(PartClock, "steppedClock");
      const prior = g.v(PartStretch, "clockPriorStretch");

      return r
        .match(PartClock, { banked, child, n, part, prior: before, stage, window })
        .match(PartStretch, {
          child,
          n: before,
          part,
          reached: prior.reached,
          stage,
          window: prior.window,
        })
        .where(r.gt(n, 0n))
        .find({
          banked,
          child,
          part,
          priorWindow: prior.window,
          reached: prior.reached,
          stage,
          window,
        });
    }),
  );

  /**
   * Each part clock beside a stretch of its own place, `n`: none stands, so with the stretches
   * gapless from 0 ("Stretches in turn") a clock's stretches are exactly 0 to `n` - 1. Judged at
   * the part, one probe by the clock's key.
   */
  const ClockAhead = g.derived(
    "ClockAhead",
    g.query(ledger).rule((r) => {
      const { child, stage, part, n } = g.v(PartClock, "aheadClock");

      return r
        .match(PartClock, { child, n, part, stage })
        .match(PartStretch, { child, n, part, stage })
        .find({ child, n, part, stage });
    }),
  );

  /**
   * Each part clock's current stretch ({@link PartClock}) beside its window ({@link Presence}, by
   * the ordinal it names): `lower` and `upper`, its ends, beside `from` and `to`, the window cut
   * to the part, from the later of the window's first sign and the part's start ({@link
   * PartStart}) to the window's end, or, for an ended part, to the earlier of it and one past the
   * part's stop ({@link PartStop}). "Clock on screen" holds them equal, so the current stretch is
   * exactly its window's piece of the part ({@link partPieces}). Keyed probes of the window, the
   * start and the stop.
   */
  const ClockReach = g.derived(
    "ClockReach",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, part, during, window: n } = g.v(PartClock, "openReachClock");
        const { during: window } = g.v(Presence, "openReachWindow");
        const { at: start } = g.v(partStarts, "openReachStart");

        return r
          .match(PartClock, { child, during, part, stage, window: n })
          .match(Presence, { child, during: window, n, stage })
          .match(partStarts, { at: start, child, part, stage })
          .where(r.not(PartEnd, { child, part, stage }))
          .find({
            child,
            from: g.Logic.greatest(g.Type.base(g.Range.lower(window)), start),
            lower: g.Type.base(g.Range.lower(during)),
            part,
            stage,
            to: g.Type.base(g.Range.upper(window)),
            upper: g.Type.base(g.Range.upper(during)),
          });
      })
      .rule((r) => {
        const { child, stage, part, during, window: n } = g.v(PartClock, "endedReachClock");
        const { during: window } = g.v(Presence, "endedReachWindow");
        const { at: start } = g.v(partStarts, "endedReachStart");
        const { at: stop } = g.v(partStops, "endedReachStop");

        return r
          .match(PartClock, { child, during, part, stage, window: n })
          .match(Presence, { child, during: window, n, stage })
          .match(partStarts, { at: start, child, part, stage })
          .match(partStops, { at: stop, child, part, stage })
          .find({
            child,
            from: g.Logic.greatest(g.Type.base(g.Range.lower(window)), start),
            lower: g.Type.base(g.Range.lower(during)),
            part,
            stage,
            to: g.Logic.least(
              g.Type.base(g.Range.upper(window)),
              g.Logic.when(
                g.Num.within(g.Num.add(stop, 1n), 0n, clockTop),
                (next) => g.Type.cast(next, g.int8),
                stop,
              ),
            ),
            upper: g.Type.base(g.Range.upper(during)),
          });
      }),
  );

  /**
   * Each part's first earlier stretch ({@link PartStretch} at 0) beside its window, as {@link
   * ClockReach}: its first microsecond beside the window's cut to the part, the later of the
   * window's first sign and the part's start. A stretch ends at its window's end, and a later one
   * starts at its window's first sign, each held by a containment of their fields into the window
   * ("Clock on screen", `#ledger/sittings.ts`): a stretch is banked only when the clock rolls into
   * a later window while its part is open, so its window had ended, and a window after the part's
   * first stretch opened after the part's start, a sign's reading never before the open part's
   * start. Driven by the sitting's part starts, one row a started part, each a few key probes.
   */
  const StretchReach = g.derived(
    "StretchReach",
    g.query(ledger).rule((r) => {
      const { at: start, child, part, stage } = g.v(partStarts, "reachStretchStart");
      const { during, window: w } = g.v(PartStretch, "reachStretch");
      const { during: window } = g.v(Presence, "reachStretchWindow");

      return r
        .match(partStarts, { at: start, child, part, stage })
        .match(PartStretch, { child, during, n: 0n, part, stage, window: w })
        .match(Presence, { child, during: window, n: w, stage })
        .find({
          child,
          from: g.Logic.greatest(g.Type.base(g.Range.lower(window)), start),
          lower: g.Type.base(g.Range.lower(during)),
          part,
          stage,
        });
    }),
  );

  /**
   * Each part's first stretch (its earlier stretch 0, or its clock at 0) beside its anchor ({@link
   * partAnchors}): its window's ordinal `first`, the anchor's `anchor`, the anchor window's last
   * sign `anchorLast` and the part's start. "Clock on screen" holds the first stretch in the anchor
   * window, or in the one after it where the anchor window's last sign is at or before the part's
   * start, so no window before the first stretch credits the part: the windows before the anchor
   * ended before the start, and the windows run in turn. Keyed probes.
   */
  const FirstWindow = g.derived(
    "FirstWindow",
    g
      .query(ledger)
      .rule((r) => {
        const { at: start, child, part, stage } = g.v(partStarts, "firstStretchStart");
        const { window: first } = g.v(PartStretch, "firstStretchWindow");
        const { window: anchor } = g.v(partAnchors, "firstStretchAnchor");
        const { during } = g.v(Presence, "firstStretchAnchorWindow");

        return r
          .match(partStarts, { at: start, child, part, stage })
          .match(PartStretch, { child, n: 0n, part, stage, window: first })
          .match(partAnchors, { child, part, stage, window: anchor })
          .match(Presence, { child, during, n: anchor, stage })
          .find({
            anchor,
            anchorLast: g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
            child,
            first,
            part,
            stage,
            start,
          });
      })
      .rule((r) => {
        const { child, stage, part, window: first } = g.v(PartClock, "firstClockWindow");
        const { window: anchor } = g.v(partAnchors, "firstClockAnchor");
        const { during } = g.v(Presence, "firstClockAnchorWindow");
        const { at: start } = g.v(partStarts, "firstClockStart");

        return r
          .match(PartClock, { child, n: 0n, part, stage, window: first })
          .match(partAnchors, { child, part, stage, window: anchor })
          .match(Presence, { child, during, n: anchor, stage })
          .match(partStarts, { at: start, child, part, stage })
          .find({
            anchor,
            anchorLast: g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
            child,
            first,
            part,
            stage,
            start,
          });
      }),
  );

  /**
   * Each part the candidate ended (`PartEnd.by` candidate, their submission or a move out of it)
   * that has a minimum time ({@link PartMinimum}): its counted time at the end, its clock's banked
   * time and its current stretch's credit, or none where it has no clock, beside its minimum.
   * "Ended past its minimum" holds the counted time at or above it: "This is the minimum duration,
   * in seconds, allocated to the test" (Table 7.40.1), so the candidate cannot leave the part
   * sooner (spec reading `min-time-floor`). An end by the delivery's expected event, an
   * administration's, is not bound by it, and an end by time meets it: a delivered minimum is at
   * most its `max-time`, which the applied limit is never below, so a part whose time ran out has
   * counted its minimum. It reads `PartMinimum`'s stored table, the query its definition imports. A
   * clock only grows after its part's end, so a law the end met holds after it. Keyed probes.
   */
  const MinimumEnd = g.derived(
    "MinimumEnd",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, part } = g.v(PartEnd, "minimumEnd");
        const { micros } = g.v(sittingMinimums, "minimumOfEnd");
        const { banked, during } = g.v(PartClock, "minimumClock");

        return r
          .match(PartEnd, { by: PartEndBy.handle("candidate"), child, part, stage })
          .match(sittingMinimums, { child, micros, part, stage })
          .match(PartClock, { banked, child, during, part, stage })
          .find({
            child,
            counted: g.Num.add(
              g.Type.base(banked),
              g.Type.cast(
                g.Num.sub(
                  g.Num.sub(g.Type.base(g.Range.upper(during)), g.Type.base(g.Range.lower(during))),
                  1n,
                ),
                g.numeric,
              ),
            ),
            micros,
            part,
            stage,
          });
      })
      .rule((r) => {
        const { child, stage, part } = g.v(PartEnd, "minimumUnclockedEnd");
        const { micros } = g.v(sittingMinimums, "minimumOfUnclockedEnd");

        return r
          .match(PartEnd, { by: PartEndBy.handle("candidate"), child, part, stage })
          .match(sittingMinimums, { child, micros, part, stage })
          .where(r.not(PartClock, { child, part, stage }))
          .find({
            child,
            counted: g.Type.cast(g.Type.literal(g.int8, 0n), g.numeric),
            micros,
            part,
            stage,
          });
      }),
  );

  /**
   * Each open part's clock that has not run out ({@link PartRunOut}), beside its sitting's latest
   * window ({@link PresenceLatest}): "Clock on screen" holds its current stretch in the latest
   * window, so no window after it credits the part. A part whose time ran out rolls no more: its
   * counted time is its limit. Keyed probes.
   */
  const ClockLatest = g.derived(
    "ClockLatest",
    g.query(ledger).rule((r) => {
      const { child, stage, part, window } = g.v(PartClock, "latestClock");
      const { n: latest } = g.v(PresenceLatest, "clockLatest");

      return r
        .match(PartClock, { child, part, stage, window })
        .match(PresenceLatest, { child, n: latest, stage })
        .where(r.not(PartEnd, { child, part, stage }), r.not(clockRunOuts, { child, part, stage }))
        .find({ child, latest, part, stage, window });
    }),
  );

  /**
   * Each ended part's clock that has not run out, beside the window after its current stretch's,
   * where one stands: that window's first sign beside the part's stop. "Clock on screen" holds it
   * at or after the stop, so no later window credits the part. Keyed probes, the window after the
   * clock's one of the window whose `prior` is the clock's window.
   */
  const ClockNext = g.derived(
    "ClockNext",
    g.query(ledger).rule((r) => {
      const { child, stage, part, window } = g.v(PartClock, "nextClock");
      const { at: stop } = g.v(partStops, "nextClockStop");
      const { during, prior } = g.v(Presence, "nextWindow");

      return r
        .match(PartClock, { child, part, stage, window })
        .match(partStops, { at: stop, child, part, stage })
        .match(Presence, { child, during, prior, stage })
        .where(r.eq(g.Type.base(window), prior), r.not(clockRunOuts, { child, part, stage }))
        .find({ child, from: g.Type.base(g.Range.lower(during)), part, stage, stop });
    }),
  );

  /**
   * Each started part with no clock, beside its anchor window ({@link partAnchors}) and its
   * sitting's latest window: the anchor window's last sign beside the part's start, and, for an
   * open part, the latest window's ordinal beside the anchor's. "Clock on screen" holds an open
   * part with no clock to no window after its anchor and an anchor that does not reach past its
   * start, so no window credits it. Keyed probes.
   */
  const UnclockedOpen = g.derived(
    "UnclockedOpen",
    g.query(ledger).rule((r) => {
      const { at: start, child, part, stage } = g.v(partStarts, "unclockedOpenStart");
      const { window: anchor } = g.v(partAnchors, "unclockedOpenAnchor");
      const { during } = g.v(Presence, "unclockedOpenWindow");
      const { n: latest } = g.v(PresenceLatest, "unclockedOpenLatest");

      return r
        .match(partStarts, { at: start, child, part, stage })
        .match(partAnchors, { child, part, stage, window: anchor })
        .match(Presence, { child, during, n: anchor, stage })
        .match(PresenceLatest, { child, n: latest, stage })
        .where(r.not(PartClock, { child, part, stage }), r.not(PartEnd, { child, part, stage }))
        .find({
          anchor,
          anchorLast: g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
          child,
          latest,
          part,
          stage,
          start,
        });
    }),
  );

  /**
   * Each ended part with no clock, beside its anchor window and the window after it: for the
   * anchor, the credit it gives the part's span, from the later of its first sign and the part's
   * start to the earlier of its last sign and the part's stop; for the one after it, its first sign
   * in the span beside the part's stop. "Clock on screen" holds the anchor's credit at none and the
   * next window's first sign at or after the stop, so every later window opens after the stop and
   * no window credits the part, as {@link ClockNext} holds an ended clock's. Keyed probes.
   */
  const UnclockedEnded = g.derived(
    "UnclockedEnded",
    g
      .query(ledger)
      .rule((r) => {
        const { at: start, child, part, stage } = g.v(partStarts, "unclockedEndedStart");
        const { at: stop } = g.v(partStops, "unclockedEndedStop");
        const { window: n } = g.v(partAnchors, "unclockedEndedAnchor");
        const { during } = g.v(Presence, "unclockedEndedWindow");

        return r
          .match(partStarts, { at: start, child, part, stage })
          .match(partStops, { at: stop, child, part, stage })
          .match(partAnchors, { child, part, stage, window: n })
          .match(Presence, { child, during, n, stage })
          .where(r.not(PartClock, { child, part, stage }))
          .find({
            child,
            from: g.Logic.greatest(g.Type.base(g.Range.lower(during)), start),
            n,
            part,
            stage,
            to: g.Logic.least(
              g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
              stop,
            ),
          });
      })
      .rule((r) => {
        const { at: start, child, part, stage } = g.v(partStarts, "unclockedNextStart");
        const { at: stop } = g.v(partStops, "unclockedNextStop");
        const { window: anchor } = g.v(partAnchors, "unclockedNextAnchor");
        const { n, during, prior } = g.v(Presence, "unclockedNextWindow");

        return r
          .match(partStarts, { at: start, child, part, stage })
          .match(partStops, { at: stop, child, part, stage })
          .match(partAnchors, { child, part, stage, window: anchor })
          .match(Presence, { child, during, n, prior, stage })
          .where(r.not(PartClock, { child, part, stage }), r.eq(g.Type.base(anchor), prior))
          .find({
            child,
            from: g.Logic.greatest(g.Type.base(g.Range.lower(during)), start),
            n,
            part,
            stage,
            to: stop,
          });
      }),
  );

  /**
   * Each timed part's clock past its first stretch, with the time its earlier stretches banked,
   * beside the part's applied limit: the clock rolls only below the limit, so the run-out lies in
   * its current stretch ({@link PartRunOut}). The stretches bank in turn ("Banked time"), each its
   * credit, none negative, so the clock's banked time is the greatest any earlier stretch reached.
   * Judged at the part, one clock row and its budget's key probe.
   */
  const BankedBudget = g.derived(
    "BankedBudget",
    g.query(ledger).rule((r) => {
      const { banked, child, n, part, stage } = g.v(PartClock, "budgetedClock");
      const { micros } = g.v(PartBudget, "bankedBudget");

      return r
        .match(PartClock, { banked, child, n, part, stage })
        .match(PartBudget, { child, micros, part, stage })
        .where(r.gt(n, 0n))
        .find({
          banked: g.Type.cast(g.Type.base(banked), g.numeric),
          child,
          micros: g.Type.cast(g.Type.base(micros), g.numeric),
          part,
          stage,
        });
    }),
  );

  /**
   * Each test part's question range, by its test and its place: `first` and `last`, the first and
   * the last place its members take in a sitting's order (`MemberPlace`). A sitting's order is the
   * test's order but within a shuffling section (§5.98, §5.98.1), and a section lies inside one
   * part, so a part's members take the places after every earlier part's members, the same in
   * every sitting: `last` the count of the test's members in the part and the parts before it, and
   * `first` that less the part's own count, plus one. A test's content, known once its package is
   * published, which every reader probes by the part's key. A part holding an adaptive section
   * (`AdaptiveSection`), and every part after it, has none: how many of its pool items the
   * candidate is presented is its engine's to decide, so neither its places nor a later part's are
   * known before its candidate session ends.
   */
  const memberPlaces = g.query(ledger).rule((r) => {
    const { package: pkg, part, path, start } = g.v(TestMember, "placedMember");

    return r
      .match(TestMember, { package: pkg, part, path, start })
      .find({ package: pkg, part, path, start });
  });
  const adaptiveOnward = g.query(ledger).rule((r) => {
    const { package: pkg, path, start } = g.v(TestPart, "adaptiveOnward");
    const { part } = g.v(AdaptiveSection, "adaptiveBefore");

    return r
      .match(TestPart, { package: pkg, path, start })
      .match(AdaptiveSection, { package: pkg, part, path })
      .where(r.le(part, start))
      .find({ package: pkg, path, start });
  });
  const testParts = g.query(ledger).rule((r) => {
    const { package: pkg, path, start } = g.v(TestPart, "rangedPart");

    return r
      .match(TestPart, { package: pkg, path, start })
      .where(r.not(adaptiveOnward, { package: pkg, path, start }))
      .find({ package: pkg, path, start });
  });
  const throughCounts = g.query(ledger).rule((r) => {
    const { package: pkg, path, start: part } = g.v(testParts, "throughPart");
    const member = g.v(memberPlaces, "throughMember");

    return r
      .match(testParts, { package: pkg, path, start: part })
      .match(memberPlaces, { package: pkg, part: member.part, path, start: member.start })
      .where(r.le(member.part, part))
      .find({ package: pkg, part, path, through: r.count() });
  });
  const partSizes = g.query(ledger).rule((r) => {
    const { package: pkg, part, path, start } = g.v(memberPlaces, "sizedMember");

    return r
      .match(memberPlaces, { package: pkg, part, path, start })
      .find({ package: pkg, part, path, size: r.count() });
  });
  const PartRange = g.derived(
    "PartRange",
    g.query(ledger).rule((r) => {
      const { package: pkg, path, part, through } = g.v(throughCounts, "rangeThrough");
      const { size } = g.v(partSizes, "rangeSize");

      return r
        .match(throughCounts, { package: pkg, part, path, through })
        .match(partSizes, { package: pkg, part, path, size })
        .find({
          first: g.Num.add(g.Num.sub(through, size), 1n),
          last: through,
          package: pkg,
          part,
          path,
        });
    }),
  );

  /**
   * Each response the candidate gave to a member of a timed part whose time ran out and whose time
   * limits allow no late submission ({@link LatePart}; Table 7.40.3, its default false): its
   * snapshot ({@link TestSnapshot}, which carries the browser's reading `given`, so it is the
   * candidate's), with `arrived`, the database's stamp less the in-flight grace ({@link
   * inFlightGraceMicros}), beside the instant the part ran out ({@link PartRunOut}). The end's
   * attempts, which the browser gave nothing of, are none of these.
   */
  const TimedResponse = g.derived(
    "TimedResponse",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(testSnapshots, "timed");
      const { package: testPackage, path: test } = g.v(TestSession, "timedSitting");
      const { part } = g.v(TestMember, "timedMember");
      const { at: ranOut } = g.v(clockRunOuts, "timedRunOut");

      return r
        .match(testSnapshots, { at, child, package: pkg, path, stage })
        .match(SnapshotGiven, { at, child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .match(clockRunOuts, { at: ranOut, child, part, stage })
        .where(r.not(LatePart, { package: testPackage, part, path: test }))
        .find({
          arrived: g.Type.cast(g.Num.sub(g.Type.base(at), inFlightGraceMicros), g.numeric),
          at,
          child,
          package: pkg,
          path,
          ranOut,
          stage,
        });
    }),
  );

  /**
   * Each presentation of a member of a timed part whose time ran out and whose time limits allow no
   * late submission ({@link LatePart}), with `arrived`, its instant less the in-flight grace,
   * beside the instant the part ran out. A presentation is the browser's request as a response is,
   * and the clock learns of the run-out at the first beacon past it, at most the presence grace
   * later ({@link presenceGraceMicros}), within the in-flight grace, so no presentation made before
   * the run-out was known is refused when it becomes known.
   */
  const TimedPresentation = g.derived(
    "TimedPresentation",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(TestPresented, "timedPresented");
      const { package: testPackage, path: test } = g.v(TestSession, "timedPresentedSitting");
      const { part } = g.v(TestMember, "timedPresentedMember");
      const { at: ranOut } = g.v(clockRunOuts, "timedPresentedRunOut");

      return r
        .match(TestPresented, { at, child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .match(clockRunOuts, { at: ranOut, child, part, stage })
        .where(r.not(LatePart, { package: testPackage, part, path: test }))
        .find({
          arrived: g.Type.cast(g.Num.sub(g.Type.base(at), inFlightGraceMicros), g.numeric),
          at,
          child,
          ranOut,
          stage,
        });
    }),
  );

  /**
   * Each member's built-in `duration`, in microseconds, exactly, its seconds a millionth of it:
   * "the accumulated time (in seconds) of all Candidate Sessions for all Attempts … the time
   * between the beginning and the end of the item session minus any time the session was in the
   * suspended state" (§2.2.2.2), the sum of its presentations' spans on the sitting's one clock,
   * each from the later of the presentation and its part's start (a move into a part is stamped at
   * its end, which may precede the part's stop, `PartStop`), ending at the sitting's next moment,
   * never past its candidate session's last sign of presence (a closed tab's time is no time the
   * item was used, H10) and, in a timed part whose time limits allow no late submission, never past
   * its part's run-out ({@link PartRunOut}), each span at least 0: a presentation admitted within
   * the in-flight grace after the run-out spans none of the part's time. A member's next
   * presentation is stamped in the call that ends its predecessor's attempt, so a linear part's
   * spans meet with no gap and their sum is the part's time (research/14 §3.6). Every member has
   * one, read whether or not its item is time dependent (pantry's spec reading
   * `duration-without-time-dependence`; §2.2.2.2's "must not be used" stands in a section the
   * information model marks not normative, info:4599). Each rule sums a member's spans in an
   * interior stage and holds the sum as a {@link Micros} ({@link asMicros}): a sum of spans of one
   * sitting, each within the sitting's time.
   */
  /**
   * Each timed part's run-out ({@link clockRunOuts}) where its time limits allow no late submission
   * ({@link LatePart}): the parts whose members' durations stop at the run-out. A part that allows
   * late submission takes the candidate's work past it, so its members' durations do not stop.
   */
  const unlateRunOuts = g.query(ledger).rule((r) => {
    const { child, stage, part, at } = g.v(clockRunOuts, "unlateRunOut");
    const { package: pkg, path } = g.v(TestSession, "unlateSitting");

    return r
      .match(clockRunOuts, { at, child, part, stage })
      .match(TestSession, { child, package: pkg, path, stage })
      .where(r.not(LatePart, { package: pkg, part, path }))
      .find({ at, child, part, stage });
  });

  const ItemDuration = g.derived(
    "ItemDuration",
    g
      .query(ledger)
      .rule((r) => {
        const ranOut = r.interior((s) => {
          const {
            child,
            stage,
            at,
            k,
            package: pkg,
            path,
            end,
          } = g.v(presentedSpans, "ranOutSpan");
          const { package: testPackage, path: test } = g.v(TestSession, "ranOutSitting");
          const { part } = g.v(memberParts, "ranOutMember");
          const { at: out } = g.v(clockRunOuts, "ranOutAt");
          const { at: last } = g.v(lastPresences, "ranOutPresence");
          const { at: partStart } = g.v(partStarts, "ranOutPartStart");
          const from = g.Logic.greatest(g.Type.base(at), partStart);

          return s
            .match(presentedSpans, { at, child, end, k, package: pkg, path, stage })
            .match(TestSession, { child, package: testPackage, path: test, stage })
            .match(memberParts, {
              document: path,
              itemPackage: pkg,
              package: testPackage,
              part,
              path: test,
            })
            .match(clockRunOuts, { at: out, child, part, stage })
            .match(lastPresences, { at: last, child, k, stage })
            .match(partStarts, { at: partStart, child, part, stage })
            .where(s.not(LatePart, { package: pkg, part, path: test }))
            .find({
              child,
              micros: s.sum(
                g.Logic.greatest(
                  g.Logic.least(
                    g.Type.cast(g.Num.sub(g.Type.base(end), from), g.numeric),
                    g.Num.sub(out, g.Type.cast(from, g.numeric)),
                    g.Type.cast(g.Num.sub(last, from), g.numeric),
                  ),
                  g.Type.cast(g.Type.literal(g.int8, 0n), g.numeric),
                ),
              ),
              package: pkg,
              path,
              stage,
            });
        });
        const { child, micros, package: pkg, path, stage } = g.v(ranOut, "ranOutDuration");

        return r
          .match(ranOut, { child, micros, package: pkg, path, stage })
          .find({ child, micros: asMicros(micros), package: pkg, path, stage });
      })
      .rule((r) => {
        const inTime = r.interior((s) => {
          const {
            child,
            stage,
            at,
            k,
            package: pkg,
            path,
            end,
          } = g.v(presentedSpans, "inTimeSpan");
          const { package: testPackage, path: test } = g.v(TestSession, "inTimeSitting");
          const { part } = g.v(memberParts, "inTimeMember");
          const { at: last } = g.v(lastPresences, "inTimePresence");
          const { at: partStart } = g.v(partStarts, "inTimePartStart");
          const from = g.Logic.greatest(g.Type.base(at), partStart);

          return s
            .match(presentedSpans, { at, child, end, k, package: pkg, path, stage })
            .match(TestSession, { child, package: testPackage, path: test, stage })
            .match(memberParts, {
              document: path,
              itemPackage: pkg,
              package: testPackage,
              part,
              path: test,
            })
            .match(lastPresences, { at: last, child, k, stage })
            .match(partStarts, { at: partStart, child, part, stage })
            .where(s.not(unlateRunOuts, { child, part, stage }))
            .find({
              child,
              micros: s.sum(
                g.Logic.greatest(
                  g.Logic.least(
                    g.Type.cast(g.Num.sub(g.Type.base(end), from), g.numeric),
                    g.Type.cast(g.Num.sub(last, from), g.numeric),
                  ),
                  g.Type.cast(g.Type.literal(g.int8, 0n), g.numeric),
                ),
              ),
              package: pkg,
              path,
              stage,
            });
        });
        const { child, micros, package: pkg, path, stage } = g.v(inTime, "inTimeDuration");

        return r
          .match(inTime, { child, micros, package: pkg, path, stage })
          .find({ child, micros: asMicros(micros), package: pkg, path, stage });
      }),
  );

  /**
   * Each sitting's latest moment: the instant of its last visit, presentation, suspension or end.
   */
  const latestMoments = g.query(ledger).rule((r) => {
    const { child, stage, at } = g.v(TestMoment, "latestMoment");

    return r.match(TestMoment, { at, child, stage }).find({ at: r.max(at), child, stage });
  });

  /**
   * Each piece of a sitting's presence inside one of its question visits, half-open in microseconds
   * on the database's clock: a window's credit ({@link Presence}, from its first beacon to its
   * last, its width less 1 µs) cut to a presentation's span, from the presentation's instant to the
   * sitting's next moment (the candidate moved, suspended the sitting or its part ended), or, for
   * the presentation on screen now, the sitting's latest moment, to the window's last beacon. A
   * suspension's time lies in no presentation's span, and no window spans a suspension (each lies
   * in one candidate session), so a pause's time is credited to nothing.
   */
  const presentPieces = g
    .query(ledger)
    .rule((r) => {
      const { child, stage, at, k, package: pkg, path, end } = g.v(presentedSpans, "pieceSpan");
      const { during } = g.v(Presence, "pieceWindow");
      const from = g.Logic.greatest(g.Type.base(g.Range.lower(during)), g.Type.base(at));
      const to = g.Logic.least(
        g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8),
        g.Type.base(end),
      );

      return r
        .match(presentedSpans, { at, child, end, k, package: pkg, path, stage })
        .match(Presence, { child, during, stage })
        .where(r.lt(from, to))
        .find({
          at,
          child,
          from: g.Type.cast(from, PieceStart, pieceStartKey),
          k,
          package: pkg,
          path,
          stage,
          to: g.Type.cast(to, PieceEnd, pieceEndKey),
        });
    })
    .rule((r) => {
      const { child, stage, at, k, package: pkg, path } = g.v(TestPresented, "onScreen");
      const { during } = g.v(Presence, "onScreenWindow");
      const from = g.Logic.greatest(g.Type.base(g.Range.lower(during)), g.Type.base(at));
      const to = g.Type.cast(g.Num.sub(g.Type.base(g.Range.upper(during)), 1n), g.int8);

      return r
        .match(TestPresented, { at, child, k, package: pkg, path, stage })
        .match(latestMoments, { at, child, stage })
        .match(Presence, { child, during, stage })
        .where(r.lt(from, to))
        .find({
          at,
          child,
          from: g.Type.cast(from, PieceStart, pieceStartKey),
          k,
          package: pkg,
          path,
          stage,
          to: g.Type.cast(to, PieceEnd, pieceEndKey),
        });
    });

  /**
   * PresentTime: the time the candidate was there in each question visit, by UTC day, the reader
   * every application's time credit is read from (AlphaTest's question time, by day, which metis
   * rounds to whole seconds and rules over at its own level), stored nowhere. A question visit is a
   * presentation, by its instant `at`, with its candidate session `k` and its item's document;
   * `day` is the UTC day, its date, and `micros` the microseconds of the sitting's
   * presence inside the visit that day ({@link presentPieces}), cut at the sitting's next moment,
   * so at a move, a suspension and the end, and for the presentation on screen now running to its
   * latest window's last beacon. A window credits from its first beacon to its last, its width
   * less 1 µs, so a window of one beacon credits nothing, and a closed tab's or a lost
   * connection's time after the last beacon credits nothing. It is no QTI duration, which stays
   * its presentations' ({@link ItemDuration}).
   */
  const PresentTime = g.derived(
    "PresentTime",
    g.query(ledger).rule((r) => {
      const { child, stage, at, k, package: pkg, path, from, to } = g.v(presentPieces, "timePiece");
      const days = r.series(g.Num.div(from, dayMicros), g.Num.div(g.Num.sub(to, 1n), dayMicros));
      const { at: day } = g.v(days, "timeDay");
      const dayStart = g.Num.mul(day, dayMicros);

      return r
        .match(presentPieces, { at, child, from, k, package: pkg, path, stage, to })
        .match(days, { at: day })
        .find({
          at,
          child,
          day: g.Time.dateOfEpochDay(g.Type.cast(day, g.int8)),
          k,
          micros: r.sum(
            g.Num.sub(
              g.Logic.least(
                g.Type.cast(to, g.numeric),
                g.Type.cast(g.Num.add(dayStart, dayMicros), g.numeric),
              ),
              g.Logic.greatest(g.Type.cast(from, g.numeric), g.Type.cast(dayStart, g.numeric)),
            ),
          ),
          package: pkg,
          path,
          stage,
        });
    }),
  );

  /**
   * LastPresence: each sitting's last beacon, in microseconds on the database's clock, one before
   * its latest window's end, which an application reads its candidate's absence from, by its own
   * threshold: the time since it, never a stored state.
   */
  const LastPresence = g.derived(
    "LastPresence",
    g.query(ledger).rule((r) => {
      const { child, stage, n } = g.v(PresenceLatest, "lastLatest");
      const { during } = g.v(Presence, "lastWindow");

      return r
        .match(PresenceLatest, { child, n, stage })
        .match(Presence, { child, during, n, stage })
        .find({
          at: g.Type.cast(
            g.Num.sub(g.Type.base(g.Range.upper(during)), 1n),
            LastBeacon,
            lastBeaconKey,
          ),
          child,
          stage,
        });
    }),
  );

  /**
   * Two instants of a sitting, by what they are: `earlier` must come before `later`, or be the same
   * instant where `strict` is false. Every pair is of the sitting's one clock, so its order is the
   * order the calls were committed. A sitting's end by the delivery's event (`event`) may be at a
   * candidate session's own start: a CAT 1.0 start that leaves nothing to present opens the
   * sitting's session and ends the test in one write (`#ledger/grading/writes.ts`
   * catStartGradedOf; the coordinator's ruling C1); an end by the candidate is a call after its
   * session's start.
   */
  const SittingOrder = g.derived(
    "SittingOrder",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, k, at: earlier } = g.v(TestVisit, "visit");
        const { at: later } = g.v(TestSuspension, "suspension");

        return r
          .match(TestVisit, { at: earlier, child, k, stage })
          .match(TestSuspension, { at: later, child, k, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      })
      .rule((r) => {
        const next = g.v(TestVisit, "next");
        const { k, at: earlier } = g.v(TestSuspension, "suspension");

        return r
          .match(TestSuspension, { at: earlier, child: next.child, k, stage: next.stage })
          .match(TestVisit, { at: next.at, child: next.child, k: next.k, stage: next.stage })
          .where(r.eq(g.Type.base(next.k), g.Num.add(g.Type.base(k), 1n)))
          .find({
            child: next.child,
            earlier,
            later: next.at,
            stage: next.stage,
            strict: g.Type.literal(g.bool, true),
          });
      })
      .rule((r) => {
        const { child, stage, k, at: earlier } = g.v(TestVisit, "visit");
        const { at: later } = g.v(TestPresented, "presented");

        return r
          .match(TestVisit, { at: earlier, child, k, stage })
          .match(TestPresented, { at: later, child, k, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, false) });
      })
      .rule((r) => {
        const { child, stage, k, at: later } = g.v(TestSuspension, "suspension");
        const { at: earlier } = g.v(TestPresented, "presented");

        return r
          .match(TestSuspension, { at: later, child, k, stage })
          .match(TestPresented, { at: earlier, child, k, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      })
      .rule((r) => {
        const { child, stage, k, at: earlier } = g.v(TestVisit, "visit");
        const { at: later } = g.v(sittingEnds, "end");

        return r
          .match(TestVisit, { at: earlier, child, k, stage })
          .match(sittingEnds, { at: later, by: PartEndBy.handle("candidate"), child, k, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      })
      .rule((r) => {
        const { child, stage, k, at: later } = g.v(TestSuspension, "suspension");
        const { at: earlier } = g.v(sittingEnds, "end");

        return r
          .match(TestSuspension, { at: later, child, k, stage })
          .match(sittingEnds, { at: earlier, child, k, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = g.v(TestVisit, "visit");
        const { at: later } = g.v(sittingEnds, "end");

        return r
          .match(TestVisit, { at: earlier, child, stage })
          .match(sittingEnds, { at: later, by: PartEndBy.handle("candidate"), child, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = g.v(TestVisit, "visit");
        const { at: later } = g.v(sittingEnds, "eventEnd");

        return r
          .match(TestVisit, { at: earlier, child, stage })
          .match(sittingEnds, { at: later, by: PartEndBy.handle("event"), child, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, false) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = g.v(TestSuspension, "suspension");
        const { at: later } = g.v(sittingEnds, "end");

        return r
          .match(TestSuspension, { at: earlier, child, stage })
          .match(sittingEnds, { at: later, child, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = g.v(TestPresented, "presented");
        const { at: later } = g.v(sittingEnds, "end");

        return r
          .match(TestPresented, { at: earlier, child, stage })
          .match(sittingEnds, { at: later, child, stage })
          .find({ child, earlier, later, stage, strict: g.Type.literal(g.bool, true) });
      }),
  );

  /**
   * Each presentation of a member of a linear part of a sitting beside each presentation of the
   * member its sitting places next in the same part (`MemberPlace`, the next one's prior its place;
   * `TestMember.part`, both members' one part, linear): "Once the candidate moves on they are not
   * permitted to return" (Table 5.159.4), so every presentation of a member comes before every
   * presentation of the member after it. With "Linear in order" (each presented member's
   * predecessor in its part presented) that is every later presentation never of a member before
   * the earlier's: a later presentation of a member behind an earlier one's has, between the two,
   * the member after it presented no later than the earlier one, its predecessors all presented by
   * then. So one key probe a presentation, each way, states the law, where every earlier
   * presentation of the sitting would be read. The sitting's places are one chain through every
   * part, and a pair that crosses a part boundary is no pair of this relation: a part's order
   * against the part before it is "Parts in turn" (`#ledger/part-ends.ts`), so a nonlinear part is
   * free within itself, and a linear part's first member needs no member of the part before it.
   * Both places and both members' part are matched before either presentation: from either
   * presentation a judge reads its member's place by its path, the other member's by place and
   * prior, each member's part by its document, and the other's presentations by that member's path,
   * never the sitting's every presentation.
   */
  const LinearPresentations = g.derived(
    "LinearPresentations",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestSession, "sitting");
      const member = g.v(openPresented, "member");
      const after = g.v(openPresented, "after");
      const { place } = g.v(MemberPlace, "memberPlace");
      const { prior } = g.v(MemberPlace, "afterPlace");
      const { part } = g.v(TestMember, "memberPart");

      return r
        .match(TestSession, { child, package: pkg, path, stage })
        .match(MemberPlace, { child, package: member.package, path: member.path, place, stage })
        .match(MemberPlace, { child, package: after.package, path: after.path, prior, stage })
        .match(TestMember, {
          document: member.path,
          itemPackage: member.package,
          package: pkg,
          part,
          path,
        })
        .match(TestMember, {
          document: after.path,
          itemPackage: after.package,
          package: pkg,
          part,
          path,
        })
        .match(TestPart, {
          navigation: NavigationMode.handle("linear"),
          package: pkg,
          path,
          start: part,
        })
        .match(openPresented, {
          at: member.at,
          child,
          package: member.package,
          path: member.path,
          stage,
        })
        .match(openPresented, {
          at: after.at,
          child,
          package: after.package,
          path: after.path,
          stage,
        })
        .where(r.eq(prior, g.Type.base(place)))
        .find({ after: after.at, child, member: member.at, stage });
    }),
  );

  /**
   * A sitting's laws against its test (IMPL-TESTOP): members completely and only, one attempt each,
   * submitted together, in turn, each placed and a shuffling section's members ranked; that no
   * attempt follows its sitting's end is "Inside a candidate session".
   */
  const testLaws = testLawsOf(ledger);

  /**
   * A sitting's CAT candidate sessions' laws against its test and its adaptive sections' pools
   * (docs/cat/laws.md, "Candidate sessions").
   */
  const catLaws = catSessionLawsOf(ledger);

  /**
   * Each attempt's status and what it waits for, the sittings that are final, and each sitting's
   * run in force.
   */
  const results = resultRelationsOf(ledger, parts.sittingEnds);

  /**
   * What a recorded application's request is made of, and the laws that bound its answer.
   */
  const operands = applicationOperandRelationsOf(ledger);

  /**
   * The items served for credit: those no reason leaves unservable (IMPL-GRADABLE), each
   * engine-scored one in its pool alone.
   */
  const servable = servableOf(ledger, testLaws.PoolPlace);

  /**
   * The modules a package holds for its portable custom interactions: every one a PCI names is a
   * file of its package ("Module held").
   */
  const modules = moduleHeldOf(ledger);

  const graded = gradedLawsOf(ledger);

  const deliveryRelations = [
    DeliveredTest,
    RecordedRefItem,
    ItemDuration,
    TimedSittingPart,
    PartAllowance,
    BudgetTwice,
    BudgetFloor,
    PartStart,
    OnScreenTime,
    OnScreenRunOut,
    PartRunOut,
    PastLatest,
    WindowSuspension,
    EndReach,
    ClockStep,
    ClockAhead,
    PartStop,
    ClockReach,
    StretchReach,
    FirstWindow,
    ClockLatest,
    ClockNext,
    UnclockedOpen,
    UnclockedEnded,
    PartMinimum,
    MinimumEnd,
    BankedBudget,
    PartRange,
    TimedPresentation,
    SittingOrder,
    LinearPresentations,
    TestSnapshot,
    SessionSnapshot,
    TimedResponse,
    PresentTime,
    LastPresence,
    PartTitleKind,
    PartTitle,
    PartQuestionsKind,
    PartQuestions,
    PartLimitKind,
    PartLimit,
    PartFloorKind,
    PartFloor,
    PartStandingKind,
    PartStanding,
    OutcomeBaseTypeKind,
    OutcomeBaseType,
    OutcomeInterpretationKind,
    OutcomeInterpretation,
    OutcomeLongInterpretationKind,
    OutcomeLongInterpretation,
    OutcomeMasteryValueKind,
    OutcomeMasteryValue,
    OutcomeNormalMaximumKind,
    OutcomeNormalMaximum,
    OutcomeNormalMinimumKind,
    OutcomeNormalMinimum,
    ...parts.relations,
    ...testLaws.relations,
    ...catLaws.relations,
    ...servable.relations,
    ...modules.relations,
    ...results.relations,
    ...sessionAttemptsOf(ledger),
    ...sessionControls.relations,
    ...operands.relations,
    ...graded.relations,
  ] as const;
  /**
   * Inside a candidate session: every response snapshot of a sitting lies inside one of its
   * candidate sessions.
   */
  const testSnapshotOfItsSession = named(
    "Test snapshot of its session",
    g.contained(
      g.on(TestSnapshot, "child", "stage", "package", "path", "at"),
      g.on(SessionSnapshot, "child", "stage", "package", "path", "at"),
    ),
  );

  /**
   * Response in time: a response the candidate gave to a member of a timed part arrived, by the
   * database's stamp, by the instant the part's time ran out and the in-flight grace past it.
   */
  const responseInTime = named(
    "Response in time",
    g.check("Response_in_time", TimedResponse, (t) => t.le(t.arrived, t.ranOut)),
  );

  const deliveryLaws = [
    named(
      "Recorded at its item",
      g.contained(
        g.on(RecordedRefItem, "itemPackage", "itemPath"),
        g.on(RecordedItem, "package", "path"),
      ),
    ),
    named(
      "Delivered shape",
      g.contained(g.on(TestSession, "package", "path"), g.on(DeliveredTest, "package", "path")),
    ),
    named(
      "Registered delivered",
      g.contained(
        g.on(CatSectionRequest, "testPackage", "path"),
        g.on(DeliveredTest, "package", "path"),
      ),
    ),
    named(
      "Timed part budgeted",
      g.contained(
        g.on(TimedSittingPart, "child", "stage", "part"),
        g.on(PartAllowance, "child", "stage", "part"),
      ),
    ),
    named(
      "Budget of a timed part",
      g.contained(
        g.on(PartBudget, "child", "stage", "part"),
        g.on(TimedSittingPart, "child", "stage", "part"),
      ),
    ),
    named(
      "Budget of a timed part",
      g.contained(
        g.on(PartUnlimited, "child", "stage", "part"),
        g.on(TimedSittingPart, "child", "stage", "part"),
      ),
    ),
    named(
      "One budget a part",
      g.check("One_budget_a_part", BudgetTwice, (b) => b.lt(b.micros, b.micros)),
    ),
    named(
      "Budget never below its limit",
      g.check("Budget_never_below_its_limit", BudgetFloor, (b) =>
        b.ge(g.Type.base(b.micros), b.floor),
      ),
    ),
    named(
      "Presented in time",
      g.check("Presented_in_time", TimedPresentation, (p) => p.le(p.arrived, p.ranOut)),
    ),
    named(
      "Latest window",
      g.check("Latest_is_last", PastLatest, (l) => l.lt(l.n, l.n)),
    ),
    named(
      "Window in its session",
      g.check("Window_to_its_suspension", WindowSuspension, (w) => w.le(w.last, w.suspended)),
    ),
    named(
      "End at a window",
      g.check("End_within_its_window", EndReach, (e) =>
        e.and([e.lt(e.from, e.reach), e.le(e.reach, e.end)]),
      ),
    ),
    named(
      "Clock on screen",
      g.contained(
        g.on(PartClock, "child", "stage", "part"),
        g.on(ClockReach, "child", "stage", "part"),
      ),
    ),
    named(
      "Clock on screen",
      g.check("Clock_from_its_cut", ClockReach, (c) => c.eq(c.lower, c.from)),
    ),
    named(
      "Clock on screen",
      g.check("Clock_to_its_cut", ClockReach, (c) => c.eq(c.upper, c.to)),
    ),
    named(
      "Clock on screen",
      g.check("Stretch_from_its_cut", StretchReach, (c) => c.eq(c.lower, c.from)),
    ),
    named(
      "Clock on screen",
      g.check("Clock_from_its_anchor", FirstWindow, (f) =>
        f.or([
          f.eq(f.first, f.anchor),
          f.and([
            f.eq(g.Type.base(f.first), g.Num.add(g.Type.base(f.anchor), 1n)),
            f.le(f.anchorLast, f.start),
          ]),
        ]),
      ),
    ),
    named(
      "Clock on screen",
      g.check("Clock_at_the_latest_window", ClockLatest, (c) => c.eq(c.window, c.latest)),
    ),
    named(
      "Clock on screen",
      g.check("Clock_to_its_last_window", ClockNext, (c) => c.ge(c.from, c.stop)),
    ),
    named(
      "Clock on screen",
      g.check("Unclocked_open_part_unseen", UnclockedOpen, (u) =>
        u.and([u.eq(u.latest, u.anchor), u.le(u.anchorLast, u.start)]),
      ),
    ),
    named(
      "Clock on screen",
      g.check("Unclocked_ended_part_unseen", UnclockedEnded, (u) => u.ge(u.from, u.to)),
    ),
    named(
      "Stretches in turn",
      g.check("Clock_window_in_turn", ClockStep, (s) =>
        s.eq(g.Type.base(s.window), g.Num.add(g.Type.base(s.priorWindow), 1n)),
      ),
    ),
    named(
      "Stretches in turn",
      g.check("Clock_past_its_stretches", ClockAhead, (c) => c.lt(c.n, c.n)),
    ),
    named(
      "Banked time",
      g.check("Clock_banked", ClockStep, (s) => s.eq(s.banked, s.reached)),
    ),
    named(
      "Ended past its minimum",
      g.check("Ended_past_its_minimum", MinimumEnd, (m) => m.ge(m.counted, m.micros)),
    ),
    named(
      "Rolled below its budget",
      g.check("Rolled_below_its_budget", BankedBudget, (b) => b.lt(b.banked, b.micros)),
    ),
    named(
      "Sitting order",
      g.check("Sitting_order", SittingOrder, (o) =>
        o.or([o.gt(o.later, o.earlier), o.and([o.not(o.strict), o.eq(o.later, o.earlier)])]),
      ),
    ),
    named(
      "Linear never back",
      g.check("Linear_never_back", LinearPresentations, (p) => p.lt(p.member, p.after)),
    ),
    testSnapshotOfItsSession,
    responseInTime,
    ...parts.laws,
    ...testLaws.laws,
    ...catLaws.laws,
    ...servable.laws,
    ...modules.laws,
    ...results.laws,
    ...sessionControls.laws,
    ...operands.laws,
  ] as const;

  return g.schema.extend(
    [ledger],
    "Delivery",
    [...deliveryRelations],
    [...deliveryLaws, ...graded.laws],
  );
};
