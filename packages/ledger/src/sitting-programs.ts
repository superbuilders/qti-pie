/**
 * The test runtime's writes over a learner's sittings, as builders over the delivery level
 * (`#delivery.ts`), which an application's workload over its own role takes and composes with
 * `ChangeSet.union` and `ChangeSet.sequence`: what a candidate does to a sitting, exactly
 * to QTI 3.0.1, written once for every application (edullm's QTI app, metis).
 *
 * - `take` { taken }: each sitting the application's decision made (`taken`, its key, its test and
 *   its decision's seed), its test session with that seed, of which each member's item session "in
 *   the initial state for all items at the start of the test" (§2.2.1: "In effect") is derived,
 *   never written (`#ledger/ledger.ts` ItemSession), the rank each member of a shuffling section
 *   takes in the sitting's order (`ShuffleRank`, §5.98.1) and every member's place in it
 *   (`MemberPlace`), each with its item ref and section, all in one stratum, so `taken` is read
 *   once. The take places and ranks the members before the test's first adaptive section alone: a
 *   place past one follows its engine's order, a pool item's written by the write that presents it
 *   and a later static member's by the write that ends the section's candidate session
 *   (`#ledger/test-laws.ts` "Members placed"). It reads no registration: an adaptive section's is
 *   the one usable when the candidate reaches it (`#ledger/cat-sessions.ts` CatSessionRequest). Its
 *   template processing is the TypeScript grade's and render's (`@qti-pie/processing` takeItem),
 *   under the seed it draws from the sitting's decision seed, and nothing of it is stored. The
 *   application binds `taken` to its query of what its decision wrote, in the stratum after it, its
 *   guard in that query (`ChangeSet.sequence(appDecide, take.bind({ taken: appTaken }))`). Every
 *   program below that the candidate's screen makes (a start, a resumption, a presentation, a save,
 *   an answer) is also a sign of presence at `now`, the database's clock (each served `clocked(…, {
 *   now: "micros" })`), one rule for every sign, the beacon's (`presenceAt`; QTI 3.0.1 §2.8.5: a
 *   part's time is "the durations of all the item sessions plus any other time spent navigating
 *   that part of the test"; the ruling of 2026-12-01), so a client that saves and sends no beacon
 *   is on screen as one that beacons, and its part runs out at its `max-time`.
 * - `startTest`, `resumeTest` { sittings, entries, now }: a sitting's candidate session (§1.5,
 *   §2.2.1), presenting the member its entry names by its item document, the application binding
 *   `entries` to the entries its call makes (`firstEntries`, the member its sitting places first;
 *   `lastEntries`, where its candidate left it; `namedEntries`, the member a call names by its item
 *   ref's identifier): in a nonlinear part "the candidate is free to navigate to any item in the
 *   test at any time" (the overview, from TestPart's `navigation-mode`, Table 5.159.4), and in a
 *   linear part the delivery level's laws hold it to the member order ("Linear in order", "Linear
 *   never back") and, in an individual part, to the member the candidate is on ("In turn"). A start
 *   opens a sitting never entered, its first session (`k` 0), which starts its first part's clock;
 *   a resumption opens a suspended sitting's next, its `k` the count of the sessions before it. A
 *   timed part's applied limit is the application's, stated at the take (`PartBudget`), and its
 *   clock reads its presence alone (`presenceAt`). A resumption into a part whose time ran out
 *   presents nothing of it, so the application ends it. They are two writes, each its own
 *   statement, so a start never plans a resumption and a resumption never plans a start. Each
 *   answers the member it presented (`entered`), so the application's first show of it presents it
 *   no second time.
 * - `presentItem` { sittings, item, now }: the candidate moves to the member whose item ref is
 *   `item`, ending every part the move leaves: the first stratum of the graded presentation
 *   (`#ledger/grading/writes.ts` presentGradedOf), every presentation's one path, never served
 *   alone, since a part it ends is closed and graded in that write ("Ended on a read").
 * - `saveTestItem` { sittings, item, given, now, …values }: a response given and not submitted, QTI's
 *   suspended values (§2.2.4). Its values are four lists, one a cardinality, each row a cell
 *   (`QtiValue`) with its variable and where it stands: `singles` { variable, value }, `multiples`
 *   { variable, value, count }, each distinct value once, `ordereds` { variable, place, value } and
 *   `fields` { variable, field, value }, a record's.
 * - `answerAttempt` { sittings, item, given, next } with `snapshotValues` { …values }: an individual
 *   part's attempt (Table 7.19.1: one attempt for a non-adaptive item, any number for an item ref
 *   whose `max-attempts` is 0) with its values, and the member `next` names presented where it
 *   names one: the rows of an answer and of a skip, which the graded answer write
 *   (`#ledger/grading/writes.ts` answerGradedOf) writes once its TypeScript grade admitted it, with
 *   its sign of presence at `now`.
 * - `beaconTest` { sittings, now }: the open candidate session's presence beacon at `now`, the
 *   database's clock (served `clocked(…, { now: "micros" })`), the application's sign that its
 *   candidate is there: a sign of presence alone (`presenceAt`), one put of the sitting's presence
 *   window, grown or opened (`Presence`), and of its part clocks, which the session's time is
 *   charged up to (`#delivery.ts`, H10) and time credit is read from.
 * - `suspendTest` { sittings }: the open candidate session suspended. A pause the candidate makes is
 *   `beaconTest`, then `suspendTest`, in one transaction, charged to the pause; an application that
 *   finds a session abandoned suspends it alone, charged to its last sign of presence.
 * - `endPart` { sittings, part, by }: every part of the sitting's test through the part `part` names
 *   (its `qti-test-part` identifier) that has not ended, ended in order at one instant (`PartEnd`),
 *   by `by`: `candidate`, the candidate's submission of a part, or `event`, the delivery's
 *   "expected event" (§2.5), an administration's end through the test's last part. `by` is the
 *   host's honest label, which no law confines: a candidate's click is sent as `candidate`, and
 *   only the delivery's own end as `event`. A part with a `min-time` cannot be ended by the
 *   candidate below it (`#delivery.ts` "Ended past its minimum", spec reading `min-time-floor`);
 *   its clock counts to its last sign and an end is no sign, so an end sent as `candidate` at or
 *   after `partClockOf`'s `unlockAt` is admitted only once a sign at or after `unlockAt` has
 *   committed, and one at the projected run-out (`endsAt`) with no sign at or after it has not run
 *   out, refused where the part's `min-time` is its `max-time`: the host sends a beacon at or after
 *   the instant first, or the end at run-out as the delivery's `event`. A part whose time ran out
 *   ends by time whoever closes it (`#delivery.ts` PartRunOut). The end of the last part is the
 *   sitting's (`SittingEnd`). A move into a later part (`presentItem`, `answerTestItem`,
 *   `skipTestItem` with `next`) ends every part it leaves itself, at its instant: parts are one
 *   sequence (§5.98), with nothing between them. No part's end is ever stored ungraded ("Ended on a
 *   read"): each program that may end a part is written only inside a graded write
 *   (`#ledger/grading/writes.ts` endPartGradedOf, presentGradedOf, answerGradedOf), which closes
 *   what each end submits, grades it, and settles the sitting once its last part has ended.
 *
 * `sittings` is the relation parameter every builder but the take reads
 * (`#ledger/sitting-queries.ts` sittingHeading), which the application binds once per program to
 * its own query of the sittings it may act on, edullm's the authenticated child's, so a sitting it
 * names nothing of is unreachable, and every rule matches each with its test session. An item is
 * named by its `qti-assessment-item-ref`'s identifier, resolved through the sitting's test to its
 * document and item session; a candidate session's `k` is read in the statement, never passed. A
 * move of a sitting's candidate sessions (entering, presenting, suspending, ending) whose sitting
 * is not in the state it needs writes nothing and answers `unchanged`: a second tab, a double
 * start. A response is the delivery level's to judge: one outside a candidate session, or arriving
 * past its part's run-out and the in-flight grace, is refused, naming "Inside a candidate session"
 * or "Response in time" (`#delivery.ts`), whoever writes it. Each program reads back what it wrote,
 * and `standing`, each of its sittings' standing after it (`#ledger/sitting-queries.ts`
 * sittingStandingOf), so a caller maps an `unchanged` outcome in the call's own transaction.
 *
 * Builders over the delivery level, grizzle's design for a library's programs (`ChangeSet.over`):
 * each builds its program over the level below every application's role and is taken over the
 * role last, by `ChangeSet.over(role, program)` or by a workload, which accepts any level of its
 * role and judges the role's grants at the member. An application's own facts (its decision, its
 * applied limit, its bookmarks) union in from its own level. A level's rule reads no level above
 * it, so an application's guard enters these statements through the relation parameters it binds
 * (`ChangeSet.bind`), its query run inside each statement with no read before it.
 *
 * Instants are microseconds on the database's clock, which stamps every row these programs write;
 * `given` is the browser's reading, recorded beside a response, never ordered by and never
 * admitting one: what arrives by a timed part's run-out and the in-flight grace, by the database's
 * stamp, is admitted, the latest save winning.
 */
import * as g from "@bjornpagen/grizzle";
import { presenceGraceMicros } from "#ledger/delivery.ts";
import type { deliveryOf } from "#ledger/delivery.ts";
import { orderingRank } from "#ledger/ordering.ts";
import { SnapshotKind } from "#ledger/ledger.ts";
import {
  shownMemberOf,
  sittingHeading,
  sittingStandingOf,
  takenHeading,
} from "#ledger/sitting-queries.ts";
import {
  asMicros,
  BrowserReading,
  clockTop,
  Moment,
  momentKey,
  Reading,
  readingKey,
  toMicros,
} from "#ledger/sittings.ts";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";

/**
 * The relations the test runtime's programs write of a sitting beside its item sessions, by name
 * and by the mode a role writes each by: its test session, its moments, candidate sessions,
 * suspensions, budgets, presentations and end, a snapshot's given reading, the close's
 * `DefaultSubmission` of a presented member with no save, and its take's ranks of a shuffling
 * section's members, each closed, so a role's insert list names it; and its presence, since a
 * start, a resumption, a presentation, a save and an answer are each a sign of presence
 * ({@link presenceWrites}): the window, the sitting's and its session's latest window and the part
 * clocks a sign puts, `Presence`, `PresenceLatest`, `PresenceSessionLast` and `PartClock` its
 * write list names, and the stretch a roll banks. A save is its snapshot alone, of kind `save`; a
 * snapshot, a default submission and a grade's predecessor are the graded writes'
 * (`#ledger/grading/writes.ts` gradeWrites), which every role that writes a sitting's programs
 * holds beside these, since every attempt is graded in the write that records it. A sign updates
 * those open relations in place, under the child's exclusive borrow (the learner's unit), so a
 * save, a presentation or an answer that overlaps a beacon of its sitting waits for it and reads
 * what it committed: no sign aborts, and a sign whose reading the beacon's window already reaches
 * adds nothing. That is why the open decision on that abort (spec reading `part-time-on-screen`)
 * is moot here; the decision itself is still open. An application's close
 * (`suspendTest`) that began before a beacon committed first, the beacon's reading past the
 * close's stamp, is refused by "Window in its session": its session's last window would end after
 * its suspension. The close sent again is stamped after the beacon and admitted; no sign is ever
 * refused for it.
 */
export const sittingWrites = {
  MemberPlace: "insert",
  PartBudget: "insert",
  PartClock: "write",
  PartEnd: "insert",
  PartStretch: "insert",
  PartUnlimited: "insert",
  Presence: "write",
  PresenceLatest: "write",
  PresenceSessionLast: "write",
  SavedFirst: "insert",
  SavedOn: "insert",
  ShuffleRank: "insert",
  SnapshotGiven: "insert",
  SubmittedSave: "insert",
  TestMoment: "insert",
  TestPresented: "insert",
  TestSession: "insert",
  TestSuspension: "insert",
  TestVisit: "insert",
} as const;

/**
 * The grants of a role that serves the beacon and the pause alone, by name and by the mode a role
 * writes each by: the windows and the part clocks a sign of presence puts (`beaconTest`), so its
 * write list names them; the stretch a roll banks; and what a pause's suspension inserts after its
 * beacon in the same transaction (`suspendTest`'s moment and suspension), so its insert list names
 * them. Every sign of presence takes one rule (`presenceAt`), a beacon's and a save's alike.
 */
export const presenceWrites = {
  PartClock: "write",
  PartStretch: "insert",
  Presence: "write",
  PresenceLatest: "write",
  PresenceSessionLast: "write",
  TestMoment: "insert",
  TestSuspension: "insert",
} as const;

/**
 * The delivery level the builders write over.
 */
export type DeliveryLevel = ReturnType<typeof deliveryOf>;

/**
 * The test runtime's builders over a delivery level.
 *
 * @param delivery The delivery level, the installation's composition of qti-pie's levels, whose
 *   laws judge every response these programs write (`#delivery.ts`).
 * @returns The queries and ChangeSets of a sitting.
 */
export const sittingProgramsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const ItemRef = QtiIdentifier;

  /**
   * A test part as a call names it, by its `qti-test-part` identifier (`TestPart.part`), an
   * element's identifier as `Named` holds it.
   */
  const PartRef = QtiIdentifier;

  /**
   * Each sitting's open candidate session: its visit with no suspension, the sitting not ended.
   */
  const openVisit = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "openSitting");
    const { k } = g.v(f.TestVisit, "openVisit");

    return r
      .match(sittings, { child, stage })
      .match(f.TestVisit, { child, k, stage })
      .where(r.not(f.TestSuspension, { child, k, stage }), r.not(f.SittingEnd, { child, stage }))
      .find({ child, k, stage });
  });

  /**
   * The member a call names by its item ref's identifier, in its sitting, with its item session.
   */
  const sittingMember = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "memberSitting");
    const { package: pkg, path: test } = g.v(f.TestSession, "memberTest");
    const { document, itemPackage } = g.v(f.TestMember, "member");

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, package: pkg, path: test, stage })
      .match(f.TestMember, {
        document,
        item: g.param("item", ItemRef),
        itemPackage,
        package: pkg,
        path: test,
      })
      .find({ child, package: itemPackage, path: document, stage });
  });

  /**
   * The member a call names ({@link sittingMember}) in its sitting's open candidate session: what
   * a presentation shows, in that session's `k`.
   */
  const memberTarget = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const open = openVisit.bind({ sittings });
    const member = sittingMember.bind({ item: g.param("item", ItemRef), sittings });
    const { child, stage, k } = g.v(open, "memberOpen");
    const { package: pkg, path } = g.v(member, "memberShown");

    return r
      .match(open, { child, k, stage })
      .match(member, { child, package: pkg, path, stage })
      .find({ child, k, package: pkg, path, stage });
  });

  /**
   * The parts a move to the member a call names ({@link memberTarget}) crosses, in its sitting's
   * open candidate session, by their places: every part of the sitting's test before the member's
   * part that has not ended. A test's parts are one sequence (§5.98: "The sequence starts with the
   * first item of the first section of the first test part and continues through to the last item
   * of the last section of the last test part"), so the move into a later part is the end of every
   * part it leaves, written at the move's own instant, with nothing between them: no screen, no
   * call of its own. The graded write the move is part of closes what each end submits
   * (`#ledger/grading/writes.ts` closeOf): in an individual linear part nothing, its member on
   * screen having its attempt already ("In turn": moving on submits, a skip with no response).
   */
  const crossedParts = g.query(delivery).rule((r) => {
    const member = memberTarget.bind({
      item: g.param("item", ItemRef),
      sittings: r.relation("sittings", sittingHeading),
    });
    const { child, stage, k, package: pkg, path } = g.v(member, "crossingTo");
    const { package: testPackage, path: test } = g.v(f.TestSession, "crossingTest");
    const { part } = g.v(f.TestMember, "crossingMember");
    const { start: before } = g.v(f.TestPart, "crossedPart");

    return r
      .match(member, { child, k, package: pkg, path, stage })
      .match(f.TestSession, { child, package: testPackage, path: test, stage })
      .match(f.TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .match(f.TestPart, { package: testPackage, path: test, start: before })
      .where(g.Logic.lt(before, part), r.not(f.PartEnd, { child, part: before, stage }))
      .find({ child, k, part: before, stage });
  });

  /**
   * The part each of the call's sittings is in, in its open candidate session: the part it entered
   * (the first at the sitting's first candidate session, a later one at the stop of the part before
   * it, `PartStop`, `PriorPart`) that has not ended, with its start, in microseconds on the
   * database's clock: the test's parts, a few a test, each probed by its key.
   */
  const openPart = g
    .query(delivery)
    .rule((r) => {
      const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage } = g.v(open, "firstPartSitting");
      const { package: pkg, path } = g.v(f.TestSession, "firstPartTest");
      const { start: part } = g.v(f.TestPart, "firstOpenPart");
      const { at: start } = g.v(f.TestVisit, "firstPartVisit");

      return r
        .match(open, { child, stage })
        .match(f.TestSession, { child, package: pkg, path, stage })
        .match(f.TestPart, { package: pkg, path, start: part })
        .match(f.TestVisit, { at: start, child, k: 0n, stage })
        .where(
          r.not(f.PriorPart, { package: pkg, part, path }),
          r.not(f.PartEnd, { child, part, stage }),
        )
        .find({ child, part, stage, start: g.Type.base(start) });
    })
    .rule((r) => {
      const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage } = g.v(open, "laterPartSitting");
      const { package: pkg, path } = g.v(f.TestSession, "laterPartTest");
      const { part, prior } = g.v(f.PriorPart, "laterOpenPart");
      const { at: start } = g.v(f.PartStop, "priorOpenPartStop");

      return r
        .match(open, { child, stage })
        .match(f.TestSession, { child, package: pkg, path, stage })
        .match(f.PriorPart, { package: pkg, part, path, prior })
        .match(f.PartStop, { at: start, child, part: prior, stage })
        .where(r.not(f.PartEnd, { child, part, stage }))
        .find({ child, part, stage, start });
    });

  /**
   * Each of the call's sittings' latest presence window ((`PresenceLatest`)), by its ordinal, with
   * what it holds of the window before it: the one window a sign of presence grows or is stale
   * against, and the one an end reads its reach from. Two key probes.
   */
  const latestWindows = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "latestSitting");
    const { n } = g.v(f.PresenceLatest, "latestOrdinal");
    const { during, k, priorEnd, priorK } = g.v(f.Presence, "latestWindow");

    return r
      .match(sittings, { child, stage })
      .match(f.PresenceLatest, { child, n, stage })
      .match(f.Presence, { child, during, k, n, priorEnd, priorK, stage })
      .find({ child, during, k, n, priorEnd, priorK, stage });
  });

  /**
   * Each of the call's sittings' presence as an end writes it: `reach`, the end of its latest
   * window ({@link latestWindows}), one past its last sign, and `window`, that window's ordinal. A
   * sign of presence is stamped by no clock, so one committed before the end may read an instant
   * past the end's own stamp; the part's clock stops at the later (`#ledger/delivery.ts`
   * PartStop), so the end is never refused for a sign before it and the next part counts nothing
   * the ended part counted. A sitting is entered by a sign, so every sitting an end ends has a
   * window.
   */
  const endReaches = g.query(delivery).rule((r) => {
    const latest = latestWindows.bind({ sittings: r.relation("sittings", sittingHeading) });
    const { child, stage, during, n } = g.v(latest, "reach");

    return r
      .match(latest, { child, during, n, stage })
      .find({ child, reach: g.Range.upper(during), stage, window: n });
  });

  /**
   * The item session a response is given in, while it takes another attempt: the member's ({@link
   * sittingMember}), one rule per way. A member under QTI's default `max-attempts`, 1, has no
   * attempt yet, since its one attempt closes it (Table 7.19.1) and "Once in the closed state the
   * values of the response variables are fixed" (§2.2.1); an unlimited member (`UnlimitedMember`,
   * its item ref's `max-attempts` 0: "A value of 0 indicates no limit", Table 7.19.1) takes one
   * after each. Its sitting's state is the delivery level's laws': a response lies inside a
   * candidate session, and a timed part's arrives by the part's run-out and the in-flight grace
   * (`#delivery.ts`), each refused, naming it, where it does not.
   */
  const responseTarget = g
    .query(delivery)
    .rule((r) => {
      const member = sittingMember.bind({
        item: g.param("item", ItemRef),
        sittings: r.relation("sittings", sittingHeading),
      });
      const { child, stage, package: pkg, path } = g.v(member, "response");

      return r
        .match(member, { child, package: pkg, path, stage })
        .where(r.not(f.ResponseSnapshot, { child, kind: "attempt", package: pkg, path, stage }))
        .find({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const item = g.param("item", ItemRef);
      const member = sittingMember.bind({
        item,
        sittings: r.relation("sittings", sittingHeading),
      });
      const { child, stage, package: pkg, path } = g.v(member, "unlimitedResponse");
      const { package: testPackage, path: test } = g.v(f.TestSession, "unlimitedTest");

      return r
        .match(member, { child, package: pkg, path, stage })
        .match(f.TestSession, { child, package: testPackage, path: test, stage })
        .match(f.UnlimitedMember, { item, package: testPackage, path: test })
        .find({ child, package: pkg, path, stage });
    });

  /**
   * Each of the call's sittings with its standing after the call ({@link sittingStandingOf}): the
   * read-back every program carries as `standing`.
   */
  const standing = sittingStandingOf(delivery);

  /**
   * A sitting of `sittings` that has no open candidate session and has not ended, with its test.
   */
  const closedSitting = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "closedSitting");
    const { package: pkg, path } = g.v(f.TestSession, "closedTest");
    const open = openVisit.bind({ sittings });

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, package: pkg, path, stage })
      .where(r.not(open, { child, stage }), r.not(f.SittingEnd, { child, stage }))
      .find({ child, package: pkg, path, stage });
  });

  /**
   * Each member of a test with an adaptive section before it (`AdaptiveSection`), by its item
   * ref's place, `start`: what the take never places, since its place follows an engine's order
   * (a pool item's, its presentation's; a static member's, the end of the section's candidate
   * session; `#ledger/test-laws.ts` "Members placed"). A pool item is after its own section, so
   * every pool item is one.
   */
  const pastAdaptive = g.query(delivery).rule((r) => {
    const { package: pkg, path, start } = g.v(f.TestMember, "pastAdaptiveMember");
    const { section } = g.v(f.AdaptiveSection, "adaptiveBefore");

    return r
      .match(f.TestMember, { package: pkg, path, start })
      .match(f.AdaptiveSection, { package: pkg, path, section })
      .where(g.Logic.lt(section, start))
      .find({ package: pkg, path, start });
  });

  /**
   * The ranks of the take's members in shuffling sections, by each member's item, its package and
   * its document, each with its section's place: each member's from its decision's seed over the
   * test's package and its item ref's identifier (the
   * `#ledger/ordering.ts` orderingRank, keyed as plate's digests are), so its sitting presents the
   * section in a draw of its own, the same at every read of the sitting.
   */
  const takenRanked = g.query(delivery).rule((r) => {
    const taken = r.relation("taken", takenHeading);
    const { child, stage, package: pkg, path: test, seed: decision } = g.v(taken, "rankedSitting");
    const { document, item, itemPackage, section, start: ref } = g.v(f.TestMember, "rankedMember");

    return r
      .match(taken, { child, package: pkg, path: test, seed: decision, stage })
      .match(f.TestMember, {
        document,
        item,
        itemPackage,
        package: pkg,
        path: test,
        section,
        start: ref,
      })
      .match(f.SectionShuffle, { package: pkg, path: test, section })
      .where(r.not(pastAdaptive, { package: pkg, path: test, start: ref }))
      .find({
        child,
        package: itemPackage,
        path: document,
        rank: g.Fn.call(orderingRank, {
          decision: g.Type.base(decision),
          identifier: item,
          package: pkg,
        }),
        ref,
        section,
        stage,
      });
  });

  /**
   * {@link takenRanked} as `ShuffleRank` holds it, each rank with its item ref and section.
   */
  const takenRanks = g.query(delivery).rule((r) => {
    const ranked = takenRanked.bind({ taken: r.relation("taken", takenHeading) });
    const { child, stage, package: pkg, path, rank, ref, section } = g.v(ranked, "rank");

    return r
      .match(ranked, { child, package: pkg, path, rank, ref, section, stage })
      .find({ child, package: pkg, path, rank, ref, section, stage });
  });
  /**
   * Each member of the take's sittings that its sitting presents at or before a member of a
   * shuffling section (`predecessorPackage` and `predecessor`, by its item): every member of the
   * test whose place is before the section's, and every member of the section whose rank ({@link
   * takenRanks}) is at or below its own, itself among them. A shuffling section holds item refs
   * alone, so its members are one run of places and no member outside it is placed between two of
   * them.
   */
  const takenPredecessors = g
    .query(delivery)
    .rule((r) => {
      const taken = r.relation("taken", takenHeading);
      const { child, stage, package: pkg, path: test } = g.v(taken, "precededSitting");
      const { document, itemPackage, section, start: ref } = g.v(f.TestMember, "precededMember");
      const before = g.v(f.TestMember, "beforeSection");

      return r
        .match(taken, { child, package: pkg, path: test, stage })
        .match(f.TestMember, {
          document,
          itemPackage,
          package: pkg,
          path: test,
          section,
          start: ref,
        })
        .match(f.SectionShuffle, { package: pkg, path: test, section })
        .match(f.TestMember, {
          document: before.document,
          itemPackage: before.itemPackage,
          package: pkg,
          path: test,
          start: before.start,
        })
        .where(
          g.Logic.lt(before.start, section),
          r.not(pastAdaptive, { package: pkg, path: test, start: ref }),
        )
        .find({
          child,
          package: itemPackage,
          path: document,
          predecessor: before.document,
          predecessorPackage: before.itemPackage,
          ref,
          section,
          stage,
        });
    })
    .rule((r) => {
      const ranked = takenRanked.bind({ taken: r.relation("taken", takenHeading) });
      const { child, stage, package: pkg, path, rank, ref, section } = g.v(ranked, "rankedMember");
      const lower = g.v(ranked, "lowerMember");

      return r
        .match(ranked, { child, package: pkg, path, rank, ref, section, stage })
        .match(ranked, {
          child,
          package: lower.package,
          path: lower.path,
          rank: lower.rank,
          section,
          stage,
        })
        .where(g.Logic.le(lower.rank, rank))
        .find({
          child,
          package: pkg,
          path,
          predecessor: lower.path,
          predecessorPackage: lower.package,
          ref,
          section,
          stage,
        });
    });

  /**
   * The place of each member of the take's sittings in its sitting's order: a member of no
   * shuffling section at its test's own position, the count of the test's members at or before its
   * item ref's place (§5.98: "If no ordering rule is given, assume that the elements are to be
   * ordered in the order in which they are defined"; pantry's memberPositions counts the same, here
   * for the unshuffled members alone); a member of one at the count of the members its sitting
   * presents at or before it ({@link takenPredecessors}), so a shuffling section's members take the
   * positions its run holds, in ascending rank (§5.98.1). grizzle has no window function at run
   * time, so a place is the count it is, once, at the take. The query's key is not proven at the
   * type level, so each rule's count binds its sources' whole headings.
   */
  const takenCounts = g
    .query(delivery)
    .rule((r) => {
      const taken = r.relation("taken", takenHeading);
      const { child, stage, package: pkg, path: test, seed } = g.v(taken, "placedSitting");
      const placed = g.v(f.TestMember, "placedRef");
      const earlier = g.v(f.TestMember, "placedAfter");

      return r
        .match(taken, { child, package: pkg, path: test, seed, stage })
        .match(f.TestMember, {
          document: placed.document,
          item: placed.item,
          itemPackage: placed.itemPackage,
          package: pkg,
          part: placed.part,
          path: test,
          section: placed.section,
          start: placed.start,
        })
        .match(f.TestMember, {
          document: earlier.document,
          item: earlier.item,
          itemPackage: earlier.itemPackage,
          package: pkg,
          part: earlier.part,
          path: test,
          section: earlier.section,
          start: earlier.start,
        })
        .where(
          r.not(f.SectionShuffle, { package: pkg, path: test, section: placed.section }),
          r.not(pastAdaptive, { package: pkg, path: test, start: placed.start }),
          g.Logic.le(earlier.start, placed.start),
        )
        .find({
          child,
          package: placed.itemPackage,
          path: placed.document,
          place: r.count(),
          ref: placed.start,
          section: placed.section,
          stage,
        });
    })
    .rule((r) => {
      const predecessors = takenPredecessors.bind({ taken: r.relation("taken", takenHeading) });
      const {
        child,
        stage,
        package: pkg,
        path,
        predecessor,
        predecessorPackage,
        ref,
        section,
      } = g.v(predecessors, "placedShuffled");

      return r
        .match(predecessors, {
          child,
          package: pkg,
          path,
          predecessor,
          predecessorPackage,
          ref,
          section,
          stage,
        })
        .find({ child, package: pkg, path, place: r.count(), ref, section, stage });
    });

  /**
   * {@link takenCounts} as `MemberPlace` holds them, each with the place before it and its item
   * ref's place and section: written once, beside the ranks, so every reader of the order reads one
   * number by the sitting's key, a member's neighbour is one key probe, and a law over two
   * neighbours reads their item refs from their places. A count of a sitting's members is far
   * inside bigint; one past it would take prior -1, which "Placed from the first" refuses, so the
   * take fails rather than place a member wrongly.
   */
  const takenPlaces = g.query(delivery).rule((r) => {
    const counts = takenCounts.bind({ taken: r.relation("taken", takenHeading) });
    const { child, stage, package: pkg, path, place, ref, section } = g.v(counts, "counted");

    return r.match(counts, { child, package: pkg, path, place, ref, section, stage }).find({
      child,
      package: pkg,
      path,
      place,
      prior: g.Logic.when(
        g.Num.within(g.Num.sub(g.Type.base(place), 1n), 0n, 2n ** 62n),
        (before) => g.Type.cast(before, g.int8),
        -1n,
      ),
      ref,
      section,
      stage,
    });
  });

  const take = g.ChangeSet.empty(delivery)
    .insert(
      f.TestSession,
      g.query(delivery).rule((r) => {
        const taken = r.relation("taken", takenHeading);
        const { child, stage, package: pkg, path, seed } = g.v(taken, "takenTest");

        return r
          .match(taken, { child, package: pkg, path, seed, stage })
          .find({ child, package: pkg, path, seed, stage });
      }),
    )
    .insert(f.ShuffleRank, takenRanks)
    .insert(f.MemberPlace, takenPlaces);

  /**
   * The entries a call makes, the `entries` relation parameter a start or a resumption reads
   * ({@link startTest}, {@link resumeTest}): each a sitting by its key ({@link sittingHeading}) with
   * the item, its package and its document, of the member its next candidate session presents, the
   * member as the ledger names it (`TestPresented`, `MemberPlace`, `ItemSession`): the test's
   * package, or the one a `qti-package:` item ref names (spec reading `package-item-ref`). An
   * application binds it to the entries its call makes: {@link firstEntries} or {@link namedEntries}
   * at a start, {@link lastEntries} or {@link namedEntries} at a resumption.
   */
  const entryHeading = {
    ...sittingHeading,
    package: f.TestPresented.fields.package,
    path: f.TestPresented.fields.path,
  } as const;

  /**
   * Each of the call's sittings' member last presented: where {@link lastEntries} resumes it.
   */
  const lastPresented = shownMemberOf(delivery);

  /**
   * The entries that begin each of the call's sittings at the member its sitting places first
   * (`MemberPlace` 1: the test's first member, or, where that is a member of a shuffling section,
   * the section's least-ranked). QTI names no member a start opens at ("Test delivery systems are
   * free to implement their own user interface elements to facilitate navigation provided they
   * honour the navigation mode currently in effect", §2.8.2), so this is a delivery's choice,
   * stated once for every application that makes it, and the delivery level's laws judge it as any
   * other entry. It is a member of the sitting by the row it is read from, so it reads none of the
   * test's members.
   */
  const firstEntries = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "startedAt");
    const { package: pkg, path } = g.v(f.MemberPlace, "firstPlaced");

    return r
      .match(sittings, { child, stage })
      .match(f.MemberPlace, { child, package: pkg, path, place: 1n, stage })
      .find({ child, package: pkg, path, stage });
  });

  /**
   * The entries that resume each of the call's sittings where its candidate left it: the member its
   * last candidate session presented ({@link lastPresented}), where its part has not ended, the
   * same delivery's choice as {@link firstEntries}'; and where its part has ended (the candidate
   * ended it, `endPart`, and left), the first member of the part after it, the member its sitting
   * places just after the ended part's last (§5.98, one sequence; "Ended part never presented").
   */
  const lastEntries = g
    .query(delivery)
    .rule((r) => {
      const shown = lastPresented.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage, package: pkg, path } = g.v(shown, "resumedAt");
      const { package: testPackage, path: test } = g.v(f.TestSession, "resumedTest");
      const { part } = g.v(f.TestMember, "resumedMember");

      return r
        .match(shown, { child, package: pkg, path, stage })
        .match(f.TestSession, { child, package: testPackage, path: test, stage })
        .match(f.TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .where(r.not(f.PartEnd, { child, part, stage }))
        .find({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const shown = lastPresented.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage, package: pkg, path: left } = g.v(shown, "leftEnded");
      const { package: testPackage, path: test } = g.v(f.TestSession, "leftTest");
      const { part: ended } = g.v(f.TestMember, "leftMember");
      const { part: next } = g.v(f.PriorPart, "nextPart");
      const first = g.v(f.MemberPlace, "firstOfNext");
      const before = g.v(f.MemberPlace, "lastOfEnded");

      return r
        .match(shown, { child, package: pkg, path: left, stage })
        .match(f.TestSession, { child, package: testPackage, path: test, stage })
        .match(f.TestMember, {
          document: left,
          itemPackage: pkg,
          package: testPackage,
          part: ended,
          path: test,
        })
        .match(f.PartEnd, { child, part: ended, stage })
        .match(f.PriorPart, { package: testPackage, part: next, path: test, prior: ended })
        .match(f.MemberPlace, {
          child,
          package: first.package,
          path: first.path,
          prior: first.prior,
          stage,
        })
        .match(f.TestMember, {
          document: first.path,
          itemPackage: first.package,
          package: testPackage,
          part: next,
          path: test,
        })
        .match(f.MemberPlace, {
          child,
          package: before.package,
          path: before.path,
          place: before.place,
          stage,
        })
        .where(g.Logic.eq(g.Type.base(before.place), first.prior))
        .match(f.TestMember, {
          document: before.path,
          itemPackage: before.package,
          package: testPackage,
          part: ended,
          path: test,
        })
        .find({ child, package: first.package, path: first.path, stage });
    });

  /**
   * The entries that present, in each of the call's sittings, the member a call names by its item
   * ref's identifier, `item`, by its item document: a page that shows a member of a sitting outside
   * its candidate sessions. An identifier that names no member of the sitting's test names no
   * entry.
   */
  const namedEntries = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "namedAt");
    const { package: pkg, path: test } = g.v(f.TestSession, "namedTest");
    const { document, itemPackage } = g.v(f.TestMember, "namedMember");

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, package: pkg, path: test, stage })
      .match(f.TestMember, {
        document,
        item: g.param("item", ItemRef),
        itemPackage,
        package: pkg,
        path: test,
      })
      .find({ child, package: itemPackage, path: document, stage });
  });

  /**
   * A sitting of `sittings` the call starts: one never entered (no candidate session) and not
   * ended, with the member its entry names (`entries`, {@link entryHeading}), by its item document.
   */
  const startingSitting = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const entries = r.relation("entries", entryHeading);
    const { child, stage } = g.v(sittings, "startingSitting");
    const { package: pkg, path } = g.v(entries, "startEntry");

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, stage })
      .match(entries, { child, package: pkg, path, stage })
      .where(r.not(f.TestVisit, { child, stage }), r.not(f.SittingEnd, { child, stage }))
      .find({ child, package: pkg, path, stage });
  });

  /**
   * A sitting of `sittings` the call resumes ({@link closedSitting}: no open candidate session, not
   * ended), entered before (its first candidate session, `k` 0), with the member its entry names
   * (`entries`, {@link entryHeading}), by its item document.
   */
  const resumingSitting = g.query(delivery).rule((r) => {
    const closed = closedSitting.bind({ sittings: r.relation("sittings", sittingHeading) });
    const entries = r.relation("entries", entryHeading);
    const { child, stage, package: testPackage, path: test } = g.v(closed, "resumingTest");
    const { package: pkg, path } = g.v(entries, "resumeEntry");

    return r
      .match(closed, { child, package: testPackage, path: test, stage })
      .match(f.TestVisit, { child, k: 0n, stage })
      .match(entries, { child, package: pkg, path, stage })
      .find({ child, package: pkg, path, stage, test, testPackage });
  });

  /**
   * A sitting's start: its moment, its first candidate session (`k` 0) and the member its entry
   * names ({@link startingSitting}) presented in it, read back (`entered`) with that member's item
   * ref, so the application's first show of it presents it no second time. A timed part's applied
   * limit is the application's, stated at the take (`PartBudget`). A sitting entered before, or
   * ended, is no start's: its call writes nothing and answers `unchanged`.
   */
  const startTest = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g.query(delivery).rule((r) => {
        const starting = startingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage } = g.v(starting, "started");

        return r.match(starting, { child, stage }).find({ child, stage });
      }),
    )
    .insert(
      f.TestVisit,
      g.query(delivery).rule((r) => {
        const starting = startingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage } = g.v(starting, "startedVisit");

        return r.match(starting, { child, stage }).find({ child, k: 0n, stage });
      }),
    )
    .insert(
      f.TestPresented,
      g.query(delivery).rule((r) => {
        const starting = startingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, package: pkg, path } = g.v(starting, "startedMember");

        return r
          .match(starting, { child, package: pkg, path, stage })
          .find({ child, k: 0n, package: pkg, path, stage });
      }),
    )
    .read("entered", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, k, at } = g.v(delta.added(f.TestVisit), "enteredVisit");
        const { package: pkg, path } = g.v(delta.added(f.TestPresented), "enteredMember");
        const { package: testPackage, path: test } = g.v(f.TestSession, "enteredTest");
        const { item } = g.v(f.TestMember, "enteredRef");

        return r
          .match(delta.added(f.TestVisit), { at, child, k, stage })
          .match(delta.added(f.TestPresented), { at, child, k, package: pkg, path, stage })
          .match(f.TestSession, { child, package: testPackage, path: test, stage })
          .match(f.TestMember, {
            document: path,
            item,
            itemPackage: pkg,
            package: testPackage,
            path: test,
          })
          .find({ at, child, item, k, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * Each sitting's part whose time ran out (`PartRunOut`) and whose time limits allow no late
   * submission (`LatePart`): a part none of whose members is presented again past the in-flight
   * grace ("Presented in time"), so a resumption presents none of them.
   */
  const timedOutParts = g.query(delivery).rule((r) => {
    const { child, stage, part } = g.v(f.PartRunOut, "timedOutPart");
    const { package: pkg, path } = g.v(f.TestSession, "timedOutTest");

    return r
      .match(f.PartRunOut, { child, part, stage })
      .match(f.TestSession, { child, package: pkg, path, stage })
      .where(r.not(f.LatePart, { package: pkg, part, path }))
      .find({ child, part, stage });
  });

  /**
   * Each resumption's entry ({@link resumingSitting}, bound as `resuming`) whose member is of a
   * part whose time has not run out ({@link timedOutParts}): what a resumption presents.
   */
  const presentableResumptions = g.query(delivery).rule((r) => {
    const resuming = r.relation("resuming", {
      child: f.TestSession.fields.child,
      package: f.TestSession.fields.package,
      path: f.TestPresented.fields.path,
      stage: f.TestSession.fields.stage,
      test: f.TestSession.fields.path,
      testPackage: f.TestSession.fields.package,
    });
    const {
      child,
      stage,
      package: pkg,
      path,
      test,
      testPackage,
    } = g.v(resuming, "presentableEntry");
    const { part } = g.v(f.TestMember, "presentablePart");

    return r
      .match(resuming, { child, package: pkg, path, stage, test, testPackage })
      .match(f.TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .where(r.not(timedOutParts, { child, part, stage }))
      .find({ child, package: pkg, path, stage });
  });

  /**
   * A sitting's resumption: its moment, its next candidate session, its `k` the count of the
   * sessions before it (they run gapless from 0, each after the one before it was suspended), the
   * member its entry names ({@link resumingSitting}) presented in it, read back (`entered`) with
   * the presented member's item ref as a start's is, and its sign of presence. A resumption into a
   * part whose time ran out ({@link timedOutParts}) opens the candidate session and presents
   * nothing (`entered` empty): the part ended by time, and the application ends it (`endPart`,
   * whose end is the end by time) or moves the candidate out of it, so a sitting suspended past its
   * run-out is never wedged. A sitting never entered, open or ended is no resumption's: its call
   * writes nothing and answers `unchanged`. Each fold binds its source's whole key.
   */
  const resumeTest = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g.query(delivery).rule((r) => {
        const resuming = resumingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage } = g.v(resuming, "resumed");

        return r.match(resuming, { child, stage }).find({ child, stage });
      }),
    )
    .insert(
      f.TestVisit,
      g.query(delivery).rule((r) => {
        const resuming = resumingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const {
          child,
          stage,
          package: pkg,
          path,
          test,
          testPackage,
        } = g.v(resuming, "resumedVisit");
        const { k: visited, at } = g.v(f.TestVisit, "visited");

        return r
          .match(resuming, { child, package: pkg, path, stage, test, testPackage })
          .match(f.TestVisit, { at, child, k: visited, stage })
          .find({ child, k: r.count(), stage });
      }),
    )
    .insert(
      f.TestPresented,
      g.query(delivery).rule((r) => {
        const resuming = resumingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const presentable = presentableResumptions.bind({ resuming });
        const { child, stage, package: pkg, path } = g.v(presentable, "resumedMember");
        const { k: visited, at } = g.v(f.TestVisit, "resumedVisit");

        return r
          .match(presentable, { child, package: pkg, path, stage })
          .match(f.TestVisit, { at, child, k: visited, stage })
          .find({ child, k: r.count(), package: pkg, path, stage });
      }),
    )
    .read("entered", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, k, at } = g.v(delta.added(f.TestVisit), "enteredVisit");
        const { package: pkg, path } = g.v(delta.added(f.TestPresented), "enteredMember");
        const { package: testPackage, path: test } = g.v(f.TestSession, "enteredTest");
        const { item } = g.v(f.TestMember, "enteredRef");

        return r
          .match(delta.added(f.TestVisit), { at, child, k, stage })
          .match(delta.added(f.TestPresented), { at, child, k, package: pkg, path, stage })
          .match(f.TestSession, { child, package: testPackage, path: test, stage })
          .match(f.TestMember, {
            document: path,
            item,
            itemPackage: pkg,
            package: testPackage,
            path: test,
          })
          .find({ at, child, item, k, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * The candidate's move to the member `item` names, in its sitting's open candidate session, and
   * the end of every part the move leaves ({@link crossedParts}), at its instant: the graded
   * presentation's first stratum (`#ledger/grading/writes.ts` presentGradedOf), never served alone.
   */
  const presentItem = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g.query(delivery).rule((r) => {
        const member = memberTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage } = g.v(member, "moving");

        return r.match(member, { child, stage }).find({ child, stage });
      }),
    )
    .insert(
      f.TestPresented,
      g.query(delivery).rule((r) => {
        const member = memberTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, k, package: pkg, path } = g.v(member, "moved");

        return r
          .match(member, { child, k, package: pkg, path, stage })
          .find({ child, k, package: pkg, path, stage });
      }),
    )
    .insert(
      f.PartEnd,
      g.query(delivery).rule((r) => {
        const crossed = crossedParts.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const reaches = endReaches.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { child, stage, k, part } = g.v(crossed, "crossed");
        const { reach, window } = g.v(reaches, "crossedReach");

        return r
          .match(crossed, { child, k, part, stage })
          .match(reaches, { child, reach, stage, window })
          .find({ by: f.PartEndBy.handle("candidate"), child, k, part, reach, stage, window });
      }),
    )
    .read("presented", (delta) =>
      g.query(delivery).rule((r) => {
        const {
          child,
          stage,
          k,
          package: pkg,
          path,
        } = g.v(delta.added(f.TestPresented), "presentedMember");

        return r
          .match(delta.added(f.TestPresented), { child, k, package: pkg, path, stage })
          .find({ child, k, package: pkg, path, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * The open candidate session's suspension, AlphaTest's pause, or an application's close of a
   * session it found abandoned: charged up to the session's last sign of presence. A pause the
   * candidate makes sequences `beaconTest` before it, so its part's clock runs to the pause.
   */
  const suspendTest = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g.query(delivery).rule((r) => {
        const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { child, stage } = g.v(open, "suspending");

        return r.match(open, { child, stage }).find({ child, stage });
      }),
    )
    .insert(
      f.TestSuspension,
      g.query(delivery).rule((r) => {
        const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { child, stage, k } = g.v(open, "suspended");

        return r.match(open, { child, k, stage }).find({ child, k, stage });
      }),
    )
    .read("suspended", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, k } = g.v(delta.added(f.TestSuspension), "suspendedVisit");

        return r
          .match(delta.added(f.TestSuspension), { child, k, stage })
          .find({ child, k, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * The reading of a sign of presence at `now`, the database's clock as the call reads it, in each
   * of the call's sittings' open candidate session, by its open part ({@link openPart}): `now`, or
   * the later of the open part's start and the session's where `now` is earlier (a call that began
   * before an end or a resumption committed before it), so no sign lies before the part or the
   * session it is a sign of.
   */
  const signReadings = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const open = openPart.bind({ sittings });
    const visit = openVisit.bind({ sittings });
    const { child, stage, part, start } = g.v(open, "signedPart");
    const { k } = g.v(visit, "signedVisit");
    const { at: began } = g.v(f.TestVisit, "signedVisitStart");
    const now = g.param("now", Reading);

    return r
      .match(open, { child, part, stage, start })
      .match(visit, { child, k, stage })
      .match(f.TestVisit, { at: began, child, k, stage })
      .find({
        child,
        k,
        part,
        reading: g.Logic.when(
          g.Num.within(
            g.Logic.greatest(g.Type.base(now), start, g.Type.base(began)),
            0n,
            clockTop - 1n,
          ),
          (reading) => g.Type.cast(reading, Reading, readingKey),
          now,
        ),
        stage,
        start,
      });
  });

  /**
   * {@link signReadings} with no sitting whose latest window already reaches its reading, a call
   * that read the clock before a later one committed: a sign at or before the latest sign adds
   * nothing, so the windows are the signs' in the order they commit. One probe of the latest
   * window ({@link latestWindows}).
   */
  const staleReadings = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const signed = signReadings.bind({ now: g.param("now", Reading), sittings });
    const latest = latestWindows.bind({ sittings });
    const { child, stage, reading } = g.v(signed, "staleReading");
    const { during } = g.v(latest, "reachedWindow");

    return r
      .match(signed, { child, reading, stage })
      .match(latest, { child, during, stage })
      .where(g.Logic.gt(g.Type.base(g.Range.upper(during)), g.Type.base(reading)))
      .find({ child, stage });
  });

  const presenceReadings = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const signed = signReadings.bind({ now: g.param("now", Reading), sittings });
    const stale = staleReadings.bind({ now: g.param("now", Reading), sittings });
    const { child, stage, k, part, reading, start } = g.v(signed, "freshReading");

    return r
      .match(signed, { child, k, part, reading, stage, start })
      .where(r.not(stale, { child, stage }))
      .find({ child, k, part, reading, stage, start });
  });

  /**
   * The window a sign of presence at its reading ({@link presenceReadings}) puts, by its ordinal
   * `n` and its ends, half-open in microseconds: the sitting's latest window grown to the reading,
   * `[first, reading + 1 µs)`, where its last sign is within the grace of the reading
   * (`presenceGraceMicros`) in the same candidate session; else a window of its own, `[reading,
   * reading + 1 µs)`, at the ordinal after the latest, or 0 for the sitting's first. Each rule one
   * probe of the latest window: a window never spans a suspension, since a session's duration
   * excludes "any time the session was in the suspended state" (QTI 3.0.1 §2.2.2.2), so a
   * resumption opens a window of its own however soon it follows the pause.
   */
  const signWindows = g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const readings = presenceReadings.bind({ now: g.param("now", Reading), sittings });
      const latest = latestWindows.bind({ sittings });
      const { child, stage, k, reading } = g.v(readings, "grownReading");
      const { during, n, priorEnd, priorK } = g.v(latest, "grownWindow");
      const { at: began } = g.v(f.TestVisit, "grownVisit");

      return r
        .match(readings, { child, k, reading, stage })
        .match(latest, { child, during, k, n, priorEnd, priorK, stage })
        .match(f.TestVisit, { at: began, child, k, stage })
        .where(
          g.Logic.gt(
            g.Num.add(g.Type.base(g.Range.upper(during)), presenceGraceMicros),
            g.Type.base(reading),
          ),
        )
        .find({
          began,
          child,
          end: g.Type.cast(g.Num.add(g.Type.base(reading), 1n), Moment, momentKey),
          k,
          n,
          priorEnd,
          priorK,
          stage,
          start: g.Range.lower(during),
        });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const readings = presenceReadings.bind({ now: g.param("now", Reading), sittings });
      const latest = latestWindows.bind({ sittings });
      const { child, stage, k, reading } = g.v(readings, "nextReading");
      const { during, k: latestK, n } = g.v(latest, "nextAfter");
      const { at: began } = g.v(f.TestVisit, "nextVisit");

      return r
        .match(readings, { child, k, reading, stage })
        .match(latest, { child, during, k: latestK, n, stage })
        .match(f.TestVisit, { at: began, child, k, stage })
        .where(
          g.Logic.or([
            g.Logic.ne(latestK, k),
            g.Logic.le(
              g.Num.add(g.Type.base(g.Range.upper(during)), presenceGraceMicros),
              g.Type.base(reading),
            ),
          ]),
        )
        .find({
          began,
          child,
          end: g.Type.cast(g.Num.add(g.Type.base(reading), 1n), Moment, momentKey),
          k,
          n: g.Logic.when(
            g.Num.within(g.Num.add(g.Type.base(n), 1n), 0n, clockTop),
            (next) => g.Type.cast(next, f.Presence.fields.n),
            n,
          ),
          priorEnd: g.Range.upper(during),
          priorK: latestK,
          stage,
          start: g.Type.cast(g.Type.base(reading), Moment, momentKey),
        });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const readings = presenceReadings.bind({ now: g.param("now", Reading), sittings });
      const { child, stage, k, reading } = g.v(readings, "firstReading");
      const { at: began } = g.v(f.TestVisit, "firstVisit");

      return r
        .match(readings, { child, k, reading, stage })
        .match(f.TestVisit, { at: began, child, k, stage })
        .where(r.not(f.PresenceLatest, { child, stage }))
        .find({
          began,
          child,
          end: g.Type.cast(g.Num.add(g.Type.base(reading), 1n), Moment, momentKey),
          k,
          n: g.Type.literal(f.Presence.fields.n, 0n),
          priorEnd: g.Type.cast(g.Type.base(reading), Moment, momentKey),
          priorK: k,
          stage,
          start: g.Type.cast(g.Type.base(reading), Moment, momentKey),
        });
    });

  /**
   * The clock a sign of presence puts for each part it moves (`PartClock`), by the window it puts
   * ({@link signWindows}): the part's time on screen from its start, each stretch the cut of a
   * window to the part, `[from, last sign + 1 µs)`, naming the window by its ordinal, and its
   * banked time the credit of its earlier stretches, so each stretch is exactly its window's piece
   * of the part ("Clock on screen"). One rule a move, each probing a part's clock by its key:
   *
   * - **Open**: the open part with no clock yet, its first stretch from the later of the window's
   *   start and the part's.
   * - **Extend**: the window is the open part's current stretch's and reaches past it, so the stretch
   *   grows to the window's end, whether or not the part's time ran out: the run-out lies in the
   *   stretch and stands where it was.
   * - **Roll**: the window is a later one, the candidate away between them or a new candidate
   *   session, so the stretch is banked (`PartStretch`, {@link presenceStretches}) and the window's
   *   cut is the next one. A part whose time ran out rolls no more: its counted time is its limit.
   * - **Close**: an ended part whose stretch is in the window and has not reached its stop
   *   (`PartStop`) grows to the earlier of the window's end and one past its stop: the candidate
   *   was on screen to the end.
   * - **Closed**: an ended part with no clock whose span the window credits, a part that started and
   *   ended between two signs, gets the window's cut as its one stretch.
   */
  const presenceClocks = g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const now = g.param("now", Reading);
      const windows = signWindows.bind({ now, sittings });
      const readings = presenceReadings.bind({ now, sittings });
      const { child, stage, n, start, end } = g.v(windows, "openedWindow");
      const { part, start: partStart } = g.v(readings, "openedPart");

      return r
        .match(windows, { child, end, n, stage, start })
        .match(readings, { child, part, stage, start: partStart })
        .where(r.not(f.PartClock, { child, part, stage }))
        .find({
          banked: g.Type.literal(f.PartClock.fields.banked, toMicros(0n)),
          child,
          during: r.range(
            g.Logic.when(
              g.Num.within(g.Logic.greatest(g.Type.base(start), partStart), 0n, clockTop),
              (from) => g.Type.cast(from, Moment, momentKey),
              start,
            ),
            end,
          ),
          n: g.Type.literal(f.PartClock.fields.n, 0n),
          part,
          stage,
          window: n,
        });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const now = g.param("now", Reading);
      const windows = signWindows.bind({ now, sittings });
      const readings = presenceReadings.bind({ now, sittings });
      const { child, stage, n: window, end } = g.v(windows, "extendedWindow");
      const { part } = g.v(readings, "extendedPart");
      const { banked, during, n } = g.v(f.PartClock, "extendedClock");

      return r
        .match(windows, { child, end, n: window, stage })
        .match(readings, { child, part, stage })
        .match(f.PartClock, { banked, child, during, n, part, stage, window })
        .where(g.Logic.gt(g.Type.base(end), g.Type.base(g.Range.upper(during))))
        .find({
          banked,
          child,
          during: r.range(g.Range.lower(during), end),
          n,
          part,
          stage,
          window,
        });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const now = g.param("now", Reading);
      const windows = signWindows.bind({ now, sittings });
      const readings = presenceReadings.bind({ now, sittings });
      const { child, stage, n: window, start, end } = g.v(windows, "rolledWindow");
      const { part } = g.v(readings, "rolledPart");
      const { banked, during, n, window: was } = g.v(f.PartClock, "rolledClock");

      return r
        .match(windows, { child, end, n: window, stage, start })
        .match(readings, { child, part, stage })
        .match(f.PartClock, { banked, child, during, n, part, stage, window: was })
        .where(g.Logic.ne(was, window), r.not(f.PartRunOut, { child, part, stage }))
        .find({
          banked: asMicros(
            g.Num.add(
              g.Type.base(banked),
              g.Type.cast(
                g.Num.sub(
                  g.Num.sub(g.Type.base(g.Range.upper(during)), g.Type.base(g.Range.lower(during))),
                  1n,
                ),
                g.numeric,
              ),
            ),
          ),
          child,
          during: r.range(start, end),
          n: g.Logic.when(
            g.Num.within(g.Num.add(g.Type.base(n), 1n), 0n, clockTop),
            (next) => g.Type.cast(next, f.PartClock.fields.n),
            n,
          ),
          part,
          stage,
          window,
        });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const windows = signWindows.bind({ now: g.param("now", Reading), sittings });
      const { child, stage, n: window, end } = g.v(windows, "closingWindow");
      const { part, banked, during, n } = g.v(f.PartClock, "closedClock");
      const { at: stop } = g.v(f.PartStop, "closedPartStop");
      const to = g.Logic.least(
        g.Type.base(end),
        g.Logic.when(
          g.Num.within(g.Num.add(stop, 1n), 0n, clockTop),
          (next) => g.Type.cast(next, g.int8),
          stop,
        ),
      );

      return r
        .match(windows, { child, end, n: window, stage })
        .match(f.PartClock, { banked, child, during, n, part, stage, window })
        .match(f.PartStop, { at: stop, child, part, stage })
        .where(g.Logic.lt(g.Type.base(g.Range.upper(during)), to))
        .find({
          banked,
          child,
          during: r.range(
            g.Range.lower(during),
            g.Logic.when(
              g.Num.within(to, 0n, clockTop),
              (upper) => g.Type.cast(upper, Moment, momentKey),
              end,
            ),
          ),
          n,
          part,
          stage,
          window,
        });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const windows = signWindows.bind({ now: g.param("now", Reading), sittings });
      const { child, stage, n: window, start, end } = g.v(windows, "closedNewWindow");
      const { part, at: partStart } = g.v(f.PartStart, "closedNewStart");
      const { at: stop } = g.v(f.PartStop, "closedNewStop");
      const from = g.Logic.greatest(g.Type.base(start), partStart);
      const to = g.Logic.least(
        g.Type.base(end),
        g.Logic.when(
          g.Num.within(g.Num.add(stop, 1n), 0n, clockTop),
          (next) => g.Type.cast(next, g.int8),
          stop,
        ),
      );

      return r
        .match(windows, { child, end, n: window, stage, start })
        .match(f.PartStart, { at: partStart, child, part, stage })
        .match(f.PartStop, { at: stop, child, part, stage })
        .where(r.not(f.PartClock, { child, part, stage }), g.Logic.lt(g.Num.add(from, 1n), to))
        .find({
          banked: g.Type.literal(f.PartClock.fields.banked, toMicros(0n)),
          child,
          during: r.range(
            g.Logic.when(
              g.Num.within(from, 0n, clockTop),
              (lower) => g.Type.cast(lower, Moment, momentKey),
              start,
            ),
            g.Logic.when(
              g.Num.within(to, 0n, clockTop),
              (upper) => g.Type.cast(upper, Moment, momentKey),
              end,
            ),
          ),
          n: g.Type.literal(f.PartClock.fields.n, 0n),
          part,
          stage,
          window,
        });
    });

  /**
   * The stretch a sign's roll banks ({@link presenceClocks}, Roll): the open part's current
   * stretch, with the time banked before it, at its place `n`, in its window.
   */
  const presenceStretches = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const now = g.param("now", Reading);
    const windows = signWindows.bind({ now, sittings });
    const readings = presenceReadings.bind({ now, sittings });
    const { child, stage, n: window } = g.v(windows, "bankedWindow");
    const { part } = g.v(readings, "bankedPart");
    const { banked, during, n, window: was } = g.v(f.PartClock, "bankedClock");

    return r
      .match(windows, { child, n: window, stage })
      .match(readings, { child, part, stage })
      .match(f.PartClock, { banked, child, during, n, part, stage, window: was })
      .where(g.Logic.ne(was, window), r.not(f.PartRunOut, { child, part, stage }))
      .find({ before: banked, child, during, n, part, stage, window: was });
  });

  /**
   * A sign of presence at `now`, the database's clock as the call reads it (served
   * `clocked(…, { now: "micros" })`), in each of the call's sittings' open candidate session: the
   * one rule every sign takes, a beacon's, a start's, a resumption's, a presentation's, a save's
   * and an answer's alike (QTI 3.0.1 §2.8.5: a part's time is "the durations of all the item
   * sessions plus any other time spent navigating that part of the test"). One put of the window
   * it grows or opens ({@link signWindows}, `Presence`) and of the sitting's latest window
   * (`PresenceLatest`), and of the clock of every part the window moves ({@link presenceClocks}),
   * each a few key probes whatever the sitting's history. A sign whose reading the sitting's
   * latest window already reaches, or of a sitting with no open candidate session, writes nothing.
   * A window is no moment of the sitting's clock, so it ends no presentation's span.
   */
  const presenceAt = g.ChangeSet.empty(delivery)
    .put(
      f.Presence,
      g.query(delivery).rule((r) => {
        const windows = signWindows.bind({
          now: g.param("now", Reading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { began, child, stage, k, n, priorEnd, priorK, start, end } = g.v(
          windows,
          "signWindow",
        );

        return r
          .match(windows, { began, child, end, k, n, priorEnd, priorK, stage, start })
          .find({ began, child, during: r.range(start, end), k, n, priorEnd, priorK, stage });
      }),
    )
    .put(
      f.PresenceLatest,
      g.query(delivery).rule((r) => {
        const windows = signWindows.bind({
          now: g.param("now", Reading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, k, n } = g.v(windows, "signLatest");

        return r.match(windows, { child, k, n, stage }).find({ child, k, n, stage });
      }),
    )
    .put(
      f.PresenceSessionLast,
      g.query(delivery).rule((r) => {
        const windows = signWindows.bind({
          now: g.param("now", Reading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, k, n } = g.v(windows, "signSessionLast");

        return r.match(windows, { child, k, n, stage }).find({ child, k, n, stage });
      }),
    )
    .put(f.PartClock, presenceClocks)
    .insert(f.PartStretch, presenceStretches);

  /**
   * The open candidate session's presence beacon at `now` (an application serves it
   * `clocked(…, { now: "micros" })`): the application's sign that its candidate is there, which a
   * session's time is charged up to (`#delivery.ts`'s presence signs, H10) and every application's
   * time credit is read from (`#delivery.ts` PresentTime), a sign of presence ({@link presenceAt})
   * with nothing else, read back (`presence`, the window it put).
   */
  const beaconTest = presenceAt
    .read("presence", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, during } = g.v(delta.added(f.Presence), "beaconed");

        return r.match(delta.added(f.Presence), { child, during, stage }).find({
          child,
          end: g.Range.upper(during),
          stage,
          start: g.Range.lower(during),
        });
      }),
    )
    .read("standing", () => standing);

  /**
   * The parts an end through the part `part` names (its `qti-test-part` identifier) ends, in each
   * of the call's sittings' open candidate session, by their places: every part of its test up to
   * and including that one that has not ended, so a forced end of a sitting, through its last
   * part, ends every remaining part in order at one instant ("Ends in turn").
   */
  const endingParts = g.query(delivery).rule((r) => {
    const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
    const { child, stage, k } = g.v(open, "endingVisit");
    const { package: pkg, path: test } = g.v(f.TestSession, "endingTest");
    const { start: through } = g.v(f.TestPart, "endingThrough");
    const { start: part } = g.v(f.TestPart, "endingPart");

    return r
      .match(open, { child, k, stage })
      .match(f.TestSession, { child, package: pkg, path: test, stage })
      .match(f.TestPart, {
        package: pkg,
        part: g.param("part", PartRef),
        path: test,
        start: through,
      })
      .match(f.TestPart, { package: pkg, path: test, start: part })
      .where(g.Logic.le(part, through), r.not(f.PartEnd, { child, part, stage }))
      .find({ child, k, part, stage });
  });

  /**
   * The end of the sitting's parts through the part `part` names, in its open candidate session
   * ({@link endingParts}): the candidate's submission of a part, or the delivery's close of the
   * sitting through its last part, a forced end (§4.6: an attempt ends "in direct response to a
   * user action or in response to some expected event, such as the end of a test"). The end of the
   * test's last part is the sitting's (`SittingEnd`). What each end submits, its grade and the
   * sitting's settling are the graded end's (`#ledger/grading/writes.ts` endPartGradedOf); a
   * sitting with no part left to end writes nothing and answers `unchanged`.
   */
  const endPart = g.ChangeSet.empty(delivery)
    .insert(
      f.TestMoment,
      g.query(delivery).rule((r) => {
        const ending = endingParts.bind({
          part: g.param("part", PartRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage } = g.v(ending, "ending");

        return r.match(ending, { child, stage }).find({ child, stage });
      }),
    )
    .insert(
      f.PartEnd,
      g.query(delivery).rule((r) => {
        const ending = endingParts.bind({
          part: g.param("part", PartRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const reaches = endReaches.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { child, stage, k, part } = g.v(ending, "ended");
        const { reach, window } = g.v(reaches, "endedReach");

        return r
          .match(ending, { child, k, part, stage })
          .match(reaches, { child, reach, stage, window })
          .find({ by: g.param("by", f.PartEnd.fields.by), child, k, part, reach, stage, window });
      }),
    )
    .read("ended", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, k, part } = g.v(delta.added(f.PartEnd), "endedPart");

        return r
          .match(delta.added(f.PartEnd), { child, k, part, stage })
          .find({ child, k, part, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * A response snapshot's values: each cardinality's rows from its parameter list (`singles`,
   * `multiples`, `ordereds`, `fields`, each a cell with its variable and where it stands), of the
   * response's item session (`responseTarget`), at its stamped instant: a save's; an answer's are
   * the same rows.
   */
  const snapshotValues = g.ChangeSet.empty(delivery)
    .insert(
      f.SnapshotSingle,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "valued");
        const given = r.relation("singles", {
          value: f.SnapshotSingle.fields.value,
          variable: f.SnapshotSingle.fields.variable,
        });
        const { value, variable } = g.v(given, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .match(given, { value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      f.SnapshotMultiple,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "valued");
        const given = r.relation("multiples", {
          count: f.SnapshotMultiple.fields.count,
          value: f.SnapshotMultiple.fields.value,
          variable: f.SnapshotMultiple.fields.variable,
        });
        const { count, value, variable } = g.v(given, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .match(given, { count, value, variable })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      f.SnapshotOrdered,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "valued");
        const given = r.relation("ordereds", {
          place: f.SnapshotOrdered.fields.place,
          value: f.SnapshotOrdered.fields.value,
          variable: f.SnapshotOrdered.fields.variable,
        });
        const { place, value, variable } = g.v(given, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .match(given, { place, value, variable })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      f.SnapshotRecord,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "valued");
        const given = r.relation("fields", {
          field: f.SnapshotRecord.fields.field,
          value: f.SnapshotRecord.fields.value,
          variable: f.SnapshotRecord.fields.variable,
        });
        const { field, value, variable } = g.v(given, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .match(given, { field, value, variable })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    );

  /**
   * A save's response rows, every one reading the response's item session (`responseTarget`): its
   * snapshot, of kind `save`, and the browser's reading `given` beside it.
   */
  const saveSnapshot = g.ChangeSet.empty(delivery)
    .insert(
      f.ResponseSnapshot,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "snapshot");

        return r
          .match(response, { child, package: pkg, path, stage })
          .find({ child, kind: SnapshotKind.handle("save"), package: pkg, path, stage });
      }),
    )
    .insert(
      f.SnapshotGiven,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .find({ child, given: g.param("given", BrowserReading), package: pkg, path, stage });
      }),
    )
    .insert(
      f.SavedOn,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const admitted = r.relation("savedOn", { prior: g.int8 });
        const { child, package: pkg, path, stage } = g.v(response, "admittedSave");
        const { prior: read } = g.v(admitted, "admittedPrior");
        const { at: prior } = g.v(f.ResponseSnapshot, "admittedAttempt");

        return r
          .match(response, { child, package: pkg, path, stage })
          .match(admitted, { prior: read })
          .match(f.ResponseSnapshot, {
            at: prior,
            child,
            kind: "attempt",
            package: pkg,
            path,
            stage,
          })
          .where(g.Logic.eq(g.Type.base(prior), read))
          .find({ child, package: pkg, path, prior, stage });
      }),
    )
    .insert(
      f.SavedFirst,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const admitted = r.relation("savedFirst", { first: g.bool });
        const { child, package: pkg, path, stage } = g.v(response, "admittedFirst");

        return r
          .match(response, { child, package: pkg, path, stage })
          .match(admitted, { first: true })
          .find({ child, package: pkg, path, stage });
      }),
    )
    .read("snapshot", (delta) =>
      g.query(delivery).rule((r) => {
        const {
          child,
          package: pkg,
          path,
          stage,
          at,
        } = g.v(delta.added(f.ResponseSnapshot), "written");

        return r
          .match(delta.added(f.ResponseSnapshot), { at, child, package: pkg, path, stage })
          .find({ at, child, package: pkg, path, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * An answer's response rows: the snapshot of kind `attempt` and the browser's reading `given`
   * beside it.
   */
  const answerSnapshot = g.ChangeSet.empty(delivery)
    .insert(
      f.ResponseSnapshot,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "snapshot");

        return r
          .match(response, { child, package: pkg, path, stage })
          .find({ child, kind: SnapshotKind.handle("attempt"), package: pkg, path, stage });
      }),
    )
    .insert(
      f.SnapshotGiven,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .find({ child, given: g.param("given", BrowserReading), package: pkg, path, stage });
      }),
    )
    .read("snapshot", (delta) =>
      g.query(delivery).rule((r) => {
        const {
          child,
          package: pkg,
          path,
          stage,
          at,
        } = g.v(delta.added(f.ResponseSnapshot), "written");

        return r
          .match(delta.added(f.ResponseSnapshot), { at, child, package: pkg, path, stage })
          .find({ at, child, package: pkg, path, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * A response given and not submitted: a `save` snapshot with its values, which the delivery
   * level's laws hold inside a candidate session, in time, and to a member the candidate was shown
   * ("Shown before saved", `#ledger/test-laws.ts`), so a save of a member never presented is
   * refused, naming it, never stored for the end to drop. QTI's suspended values: "An item
   * session that enters the suspended state may have values for the response variables that have
   * yet to be submitted for response processing" (§2.2.4). The latest save of an item session is
   * its responses now: what a reopened item restores and what the end of a simultaneous part
   * submits. A save with no value is an answer the candidate cleared.
   */
  const saveTestItem = g.ChangeSet.union(saveSnapshot, snapshotValues);

  /**
   * The attempt an answer and a skip in an individual part record, which the delivery level's laws
   * hold inside a candidate session and in time; and, where the candidate moves on, the member
   * `next` names presented, at most one row. Its admission (QTI 3.0.1 §7.19.7) is the TypeScript
   * grade's (`@qti-pie/processing` gradeAnswer), which writes nothing of an answer it refuses. A
   * move into a later part ends every part it leaves ({@link crossedParts}), at the move's instant,
   * where the member answered is of an individual part: in a simultaneous part "the candidate's
   * responses are all submitted together at the end of the testPart" (Table 5.159.5, im:26511), so
   * an answer there is no submission and its move ends no part; its attempt, with no end of its
   * part, is refused ("Submitted together"), and the candidate leaves a simultaneous part by a
   * presentation, or by its end.
   */
  const attemptAndMove = answerSnapshot
    .insert(
      f.TestMoment,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child } = g.v(response, "movingOn");
        const next = r.relation("next", { item: ItemRef });
        const { item: nextItem } = g.v(next, "nextItem");
        const member = memberTarget.bind({
          item: nextItem,
          sittings: r.relation("sittings", sittingHeading),
        });
        const { stage } = g.v(member, "nextMember");

        return r
          .match(response, { child })
          .match(next, { item: nextItem })
          .match(member, { child, stage })
          .find({ child, stage });
      }),
    )
    .insert(
      f.TestPresented,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child } = g.v(response, "movedOn");
        const next = r.relation("next", { item: ItemRef });
        const { item: nextItem } = g.v(next, "nextPresented");
        const member = memberTarget.bind({
          item: nextItem,
          sittings: r.relation("sittings", sittingHeading),
        });
        const { stage, k, package: pkg, path } = g.v(member, "presentedNext");

        return r
          .match(response, { child })
          .match(next, { item: nextItem })
          .match(member, { child, k, package: pkg, path, stage })
          .find({ child, k, package: pkg, path, stage });
      }),
    )
    .insert(
      f.PartEnd,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: g.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path } = g.v(response, "movedAcross");
        const next = r.relation("next", { item: ItemRef });
        const { item: nextItem } = g.v(next, "nextAcross");
        const crossed = crossedParts.bind({
          item: nextItem,
          sittings: r.relation("sittings", sittingHeading),
        });
        const { stage, k, part } = g.v(crossed, "crossedOn");
        const { package: testPackage, path: test } = g.v(f.TestSession, "answeredTest");
        const { part: answeredPart } = g.v(f.TestMember, "answeredMember");
        const reaches = endReaches.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { reach, window } = g.v(reaches, "answeredReach");

        return r
          .match(response, { child, package: pkg, path })
          .match(next, { item: nextItem })
          .match(crossed, { child, k, part, stage })
          .match(reaches, { child, reach, stage, window })
          .match(f.TestSession, { child, package: testPackage, path: test, stage })
          .match(f.TestMember, {
            document: path,
            itemPackage: pkg,
            package: testPackage,
            part: answeredPart,
            path: test,
          })
          .match(f.TestPart, {
            package: testPackage,
            path: test,
            start: answeredPart,
            submission: f.SubmissionMode.handle("individual"),
          })
          .find({ by: f.PartEndBy.handle("candidate"), child, k, part, reach, stage, window });
      }),
    );

  return {
    answerAttempt: attemptAndMove,
    beaconTest,
    crossedParts,
    endPart,
    endReaches,
    firstEntries,
    lastEntries,
    memberTarget,
    namedEntries,
    openVisit,
    presenceAt,
    presenceClocks,
    presentItem: g.ChangeSet.sequence(presentItem, presenceAt),
    responseTarget,
    resumeTest: g.ChangeSet.sequence(resumeTest, presenceAt),
    saveTestItem: g.ChangeSet.sequence(saveTestItem, presenceAt),
    signWindows,
    snapshotValues,
    startTest: g.ChangeSet.sequence(startTest, presenceAt),
    suspendTest,
    take,
  };
};
