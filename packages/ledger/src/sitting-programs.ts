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
 *   once. Its template processing is the TypeScript grade's and render's (`@qti-pie/processing`
 *   takeItem), under the seed it draws from the sitting's decision seed, and nothing of it is
 *   stored. The application binds `taken` to its query of what its decision wrote, in the stratum
 *   after it, its guard in that query (`ChangeSet.sequence(appDecide, take.bind({ taken: appTaken
 *   }))`).
 * - `startTest`, `resumeTest` { sittings, entries }: a sitting's candidate session (§1.5, §2.2.1),
 *   presenting the member its entry names by its item document, the application binding `entries`
 *   to the entries its call makes (`firstEntries`, the member its sitting places first;
 *   `lastEntries`, where its candidate left it; `namedEntries`, the member a call names by its item
 *   ref's identifier): in a nonlinear part "the candidate is free to navigate to any item in the
 *   test at any time" (the overview, from TestPart's `navigation-mode`, Table 5.159.4), and in a
 *   linear part the delivery level's laws hold it to the member order ("Linear in order", "Linear
 *   never back") and, in an individual part, to the member the candidate is on ("In turn"). A start
 *   opens a sitting never entered, its first session (`k` 0), and a timed start's budget is the
 *   application's applied limit, which it unions in; a resumption opens a suspended sitting's next,
 *   its `k` the count of the sessions before it, with what the suspended session left
 *   (`NextBudget`) as a timed sitting's budget. They are two writes, each its own statement, so a
 *   start never plans a resumption's budget and a resumption never plans a start. Each answers the
 *   member it presented (`entered`), so the application's first show of it presents it no second
 *   time.
 * - `presentItem` { sittings, item }: the candidate moves to the member whose item ref is `item`,
 *   ending every part the move leaves: the first stratum of the graded presentation
 *   (`#ledger/grading/writes.ts` presentGradedOf), every presentation's one path, never served
 *   alone, since a part it ends is closed and graded in that write ("Ended on a read").
 * - `saveTestItem` { sittings, item, given, …values }: a response given and not submitted, QTI's
 *   suspended values (§2.2.4). Its values are four lists, one a cardinality, each row a cell
 *   (`QtiValue`) with its variable and where it stands: `singles` { variable, value }, `multiples`
 *   { variable, value, count }, each distinct value once, `ordereds` { variable, place, value } and
 *   `fields` { variable, field, value }, a record's.
 * - `answerAttempt` { sittings, item, given, next } with `snapshotValues` { …values }: an individual
 *   part's attempt (Table 7.19.1: one attempt for a non-adaptive item, any number for an item ref
 *   whose `max-attempts` is 0) with its values, and the member `next` names presented where it
 *   names one: the rows of an answer and of a skip, which the graded answer write
 *   (`#ledger/grading/writes.ts` answerGradedOf) writes once its TypeScript grade admitted it.
 * - `beaconTest` { sittings, now }: the open candidate session's presence beacon at `now`, the
 *   database's clock (served `clocked(…, { now: "micros" })`), the application's sign that its
 *   candidate is there: one put of the sitting's presence window, grown or opened (`Presence`),
 *   which the session's time is charged up to (`#delivery.ts`, H10) and time credit is read from,
 *   served through a role of its own ({@link presenceWrites}).
 * - `suspendTest` { sittings }: the open candidate session suspended. A pause the candidate makes is
 *   `beaconTest`, then `suspendTest`, in one transaction, charged to the pause, served through the
 *   presence role ({@link presenceWrites}); an application that finds a session abandoned suspends
 *   it alone, charged to its last sign of presence.
 * - `endPart` { sittings, part }: every part of the sitting's test through the part `part` names (its
 *   `qti-test-part` identifier) that has not ended, ended in order at one instant (`PartEnd`): the
 *   candidate's submission of a part, or a forced end through the test's last part. The end of the
 *   last part is the sitting's (`SittingEnd`). A move into a later part (`presentItem`,
 *   `answerTestItem`, `skipTestItem` with `next`) ends every part it leaves itself, at its instant:
 *   parts are one sequence (§5.98), with nothing between them. No part's end is ever stored
 *   ungraded ("Ended on a read"): each program that may end a part is written only inside a graded
 *   write (`#ledger/grading/writes.ts` endPartGradedOf, presentGradedOf, answerGradedOf), which
 *   closes what each end submits, grades it, and settles the sitting once its last part has ended.
 *
 * `sittings` is the relation parameter every builder but the take reads
 * (`#ledger/sitting-queries.ts` sittingHeading), which the application binds once per program to
 * its own query of the sittings it may act on, edullm's the authenticated child's, so a sitting it
 * names nothing of is unreachable, and every rule matches each with its test session. An item is
 * named by its `qti-assessment-item-ref`'s identifier, resolved through the sitting's test to its
 * document and item session; a candidate session's `k` is read in
 * the statement, never passed. A move of a sitting's candidate sessions (entering, presenting,
 * suspending, ending) whose sitting is not in the state it needs writes nothing and answers
 * `unchanged`: a second tab, a double start. A response is the delivery level's to judge: one
 * outside a candidate session, or arriving past its time and the in-flight grace, is refused,
 * naming "Inside a candidate session" or "Response in time" (`#delivery.ts`), whoever writes it.
 * Each program reads back what it wrote, and `standing`, each of its sittings' standing after it
 * (`#ledger/sitting-queries.ts` sittingStandingOf), so a caller maps an `unchanged` outcome in the
 * call's own transaction.
 *
 * Why builders over the delivery level, not a role's: grizzle checks a write against its role
 * (WritableCheck), and that check defers over a role type parameter, so a helper generic over the
 * application's role does not typecheck, and a write-permission token threaded through it was
 * rejected as a second, weaker statement of the role's grants. A ChangeSet over the level below
 * every application's role is one any of them takes; an application's own facts (its decision, its
 * applied limit, its bookmarks) union in from its own level. A level's rule reads no level above
 * it, so an application's guard enters these statements through the relation parameters it binds
 * (`ChangeSet.bind`), its query run inside each statement with no read before it.
 *
 * Instants are microseconds on the database's clock, which stamps every row these programs write;
 * `given` is the browser's reading, recorded beside a response, never ordered by and never
 * admitting one: what arrives by a timed session's deadline and the in-flight grace, by the
 * database's stamp, is admitted, the latest save winning.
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
import { BrowserReading, Moment, momentKey, Reading } from "#ledger/sittings.ts";

/**
 * The relations the test runtime's programs write of a sitting beside its item sessions, by name
 * and by the mode a role writes each by: its test session, its moments, candidate sessions,
 * suspensions, budgets, presentations and end, a snapshot's given reading, the close's
 * `DefaultSubmission` of a presented member with no save, and its take's ranks of a shuffling
 * section's members, each closed, so a role's insert list names it. A save is its snapshot alone,
 * of kind `save`; a snapshot, a default submission and a grade's predecessor are the graded writes'
 * (`#ledger/grading/writes.ts` gradeWrites), which every role that writes a sitting's programs
 * holds beside these, since every attempt is graded in the write that records it.
 */
export const sittingWrites = {
  insert: [
    "TestSession",
    "TestMoment",
    "TestVisit",
    "TestSuspension",
    "TestBudget",
    "TestPresented",
    "PartEnd",
    "SnapshotGiven",
    "SubmittedSave",
    "SavedOn",
    "SavedFirst",
    "ShuffleRank",
    "MemberPlace",
  ],
  write: [],
} as const;

/**
 * The grants of a presence role, the one declaration every composition spreads into a role of its
 * own, by name and by the mode a role writes each by: `Presence`, the ledger's one open relation,
 * whose window a beacon's put displaces (`beaconTest`), so its write list names it; and what a
 * pause's suspension inserts after its beacon in the same transaction (`suspendTest`'s moment and
 * suspension), so its insert list names them.
 *
 * A role of its own, never beside a composition's other writes: an insert into `Presence`, whose
 * primary key holds a span, has no READ COMMITTED form (its exclusion constraint arbitrates by ON
 * CONFLICT DO NOTHING alone), so the role that serves it runs SERIALIZABLE (grizzle's generate:
 * "move each ChangeSet that inserts into a relation whose primary key holds a span to a role of
 * its own"). A role that holds it with every other write runs all of them SERIALIZABLE, a
 * package's publish and grading with the beacons; one that leaves it out runs READ COMMITTED.
 */
export const presenceWrites = {
  insert: ["TestMoment", "TestSuspension"],
  write: ["Presence"],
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
  const ItemRef = f.Named.fields.identifier;

  /**
   * A test part as a call names it, by its `qti-test-part` identifier (`TestPart.part`), an
   * element's identifier as `Named` holds it.
   */
  const PartRef = f.Named.fields.identifier;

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
    const { document } = g.v(f.TestMember, "member");

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, package: pkg, path: test, stage })
      .match(f.TestMember, { document, item: r.param("item", ItemRef), package: pkg, path: test })
      .find({ child, package: pkg, path: document, stage });
  });

  /**
   * The member a call names ({@link sittingMember}) in its sitting's open candidate session: what
   * a presentation shows, in that session's `k`.
   */
  const memberTarget = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const open = openVisit.bind({ sittings });
    const member = sittingMember.bind({ item: r.param("item", ItemRef), sittings });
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
      item: r.param("item", ItemRef),
      sittings: r.relation("sittings", sittingHeading),
    });
    const { child, stage, k, package: pkg, path } = g.v(member, "crossingTo");
    const { path: test } = g.v(f.TestSession, "crossingTest");
    const { part } = g.v(f.TestMember, "crossingMember");
    const { start: before } = g.v(f.TestPart, "crossedPart");

    return r
      .match(member, { child, k, package: pkg, path, stage })
      .match(f.TestSession, { child, package: pkg, path: test, stage })
      .match(f.TestMember, { document: path, package: pkg, part, path: test })
      .match(f.TestPart, { package: pkg, path: test, start: before })
      .where(r.lt(before, part), r.not(f.PartEnd, { child, part: before, stage }))
      .find({ child, k, part: before, stage });
  });

  /**
   * The item session a response is given in, while it takes another attempt: the member's ({@link
   * sittingMember}), one rule per way. A member under QTI's default `max-attempts`, 1, has no
   * attempt yet, since its one attempt closes it (Table 7.19.1) and "Once in the closed state the
   * values of the response variables are fixed" (§2.2.1); an unlimited member (`UnlimitedMember`,
   * its item ref's `max-attempts` 0: "A value of 0 indicates no limit", Table 7.19.1) takes one
   * after each. Its sitting's state is the delivery level's laws': a response lies inside a
   * candidate session, and a timed one's arrives within its time and the in-flight grace
   * (`#delivery.ts`), each refused, naming it, where it does not.
   */
  const responseTarget = g
    .query(delivery)
    .rule((r) => {
      const member = sittingMember.bind({
        item: r.param("item", ItemRef),
        sittings: r.relation("sittings", sittingHeading),
      });
      const { child, stage, package: pkg, path } = g.v(member, "response");

      return r
        .match(member, { child, package: pkg, path, stage })
        .where(r.not(f.ResponseSnapshot, { child, kind: "attempt", package: pkg, path, stage }))
        .find({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const item = r.param("item", ItemRef);
      const member = sittingMember.bind({
        item,
        sittings: r.relation("sittings", sittingHeading),
      });
      const { child, stage, package: pkg, path } = g.v(member, "unlimitedResponse");
      const { path: test } = g.v(f.TestSession, "unlimitedTest");

      return r
        .match(member, { child, package: pkg, path, stage })
        .match(f.TestSession, { child, package: pkg, path: test, stage })
        .match(f.UnlimitedMember, { item, package: pkg, path: test })
        .find({ child, package: pkg, path, stage });
    });

  /**
   * Each of the call's sittings with its standing after the call ({@link sittingStandingOf}): the
   * read-back every program carries as `standing`.
   */
  const standing = sittingStandingOf(delivery);

  /**
   * Each of the call's timed sittings' latest suspended session, by its `k`, bound to the call's
   * sittings before its maximum, so it reads their budgets alone.
   */
  const lastNext = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "budgetedSitting");
    const { k, left } = g.v(f.NextBudget, "lastNextBudget");

    return r
      .match(sittings, { child, stage })
      .match(f.NextBudget, { child, k, left, stage })
      .find({ child, k: r.max(k), stage });
  });

  /**
   * What each of the call's timed sittings' last candidate session left ({@link lastNext}).
   */
  const lastLeft = g.query(delivery).rule((r) => {
    const lastAt = lastNext.bind({ sittings: r.relation("sittings", sittingHeading) });
    const { child, stage, k } = g.v(lastAt, "lastNext");
    const { left } = g.v(f.NextBudget, "lastLeft");

    return r
      .match(lastAt, { child, k, stage })
      .match(f.NextBudget, { child, k, left, stage })
      .find({ child, left, stage });
  });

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
   * The ranks of the take's members in shuffling sections, each with its section's place: each
   * member's from its decision's seed over the test's package and its item ref's identifier (the
   * `#ledger/ordering.ts` orderingRank, keyed as plate's digests are), so its sitting presents the
   * section in a draw of its own, the same at every read of the sitting.
   */
  const takenRanked = g.query(delivery).rule((r) => {
    const taken = r.relation("taken", takenHeading);
    const { child, stage, package: pkg, path: test, seed: decision } = g.v(taken, "rankedSitting");
    const { document, item, section, start: ref } = g.v(f.TestMember, "rankedMember");

    return r
      .match(taken, { child, package: pkg, path: test, seed: decision, stage })
      .match(f.TestMember, { document, item, package: pkg, path: test, section, start: ref })
      .match(f.SectionShuffle, { package: pkg, path: test, section })
      .find({
        child,
        package: pkg,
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
   * shuffling section (`predecessor`, by its item document): every member of the test whose place
   * is before the section's, and every member of the section whose rank ({@link takenRanks}) is at
   * or below its own, itself among them. A shuffling section holds item refs alone, so its members
   * are one run of places and no member outside it is placed between two of them.
   */
  const takenPredecessors = g
    .query(delivery)
    .rule((r) => {
      const taken = r.relation("taken", takenHeading);
      const { child, stage, package: pkg, path: test } = g.v(taken, "precededSitting");
      const { document, section, start: ref } = g.v(f.TestMember, "precededMember");
      const before = g.v(f.TestMember, "beforeSection");

      return r
        .match(taken, { child, package: pkg, path: test, stage })
        .match(f.TestMember, { document, package: pkg, path: test, section, start: ref })
        .match(f.SectionShuffle, { package: pkg, path: test, section })
        .match(f.TestMember, {
          document: before.document,
          package: pkg,
          path: test,
          start: before.start,
        })
        .where(r.lt(before.start, section))
        .find({
          child,
          package: pkg,
          path: document,
          predecessor: before.document,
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
        .match(ranked, { child, package: pkg, path: lower.path, rank: lower.rank, section, stage })
        .where(r.le(lower.rank, rank))
        .find({ child, package: pkg, path, predecessor: lower.path, ref, section, stage });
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
          package: pkg,
          part: placed.part,
          path: test,
          section: placed.section,
          start: placed.start,
          test: placed.test,
        })
        .match(f.TestMember, {
          document: earlier.document,
          item: earlier.item,
          package: pkg,
          part: earlier.part,
          path: test,
          section: earlier.section,
          start: earlier.start,
          test: placed.test,
        })
        .where(
          r.not(f.SectionShuffle, { package: pkg, path: test, section: placed.section }),
          r.le(earlier.start, placed.start),
        )
        .find({
          child,
          package: pkg,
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
        ref,
        section,
      } = g.v(predecessors, "placedShuffled");

      return r
        .match(predecessors, { child, package: pkg, path, predecessor, ref, section, stage })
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
   * the item document of the member its next candidate session presents, the member as the ledger
   * names it (`TestPresented`, `MemberPlace`, `ItemSession`). An application binds it to the
   * entries its call makes: {@link firstEntries} or {@link namedEntries} at a start,
   * {@link lastEntries} or {@link namedEntries} at a resumption.
   */
  const entryHeading = { ...sittingHeading, path: f.TestPresented.fields.path } as const;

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
    const { path } = g.v(f.MemberPlace, "firstPlaced");

    return r
      .match(sittings, { child, stage })
      .match(f.MemberPlace, { child, path, place: 1n, stage })
      .find({ child, path, stage });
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
      const { path: test } = g.v(f.TestSession, "resumedTest");
      const { part } = g.v(f.TestMember, "resumedMember");

      return r
        .match(shown, { child, package: pkg, path, stage })
        .match(f.TestSession, { child, package: pkg, path: test, stage })
        .match(f.TestMember, { document: path, package: pkg, part, path: test })
        .where(r.not(f.PartEnd, { child, part, stage }))
        .find({ child, path, stage });
    })
    .rule((r) => {
      const shown = lastPresented.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage, package: pkg, path: left } = g.v(shown, "leftEnded");
      const { path: test } = g.v(f.TestSession, "leftTest");
      const { part: ended } = g.v(f.TestMember, "leftMember");
      const { part: next } = g.v(f.PriorPart, "nextPart");
      const first = g.v(f.MemberPlace, "firstOfNext");
      const before = g.v(f.MemberPlace, "lastOfEnded");

      return r
        .match(shown, { child, package: pkg, path: left, stage })
        .match(f.TestSession, { child, package: pkg, path: test, stage })
        .match(f.TestMember, { document: left, package: pkg, part: ended, path: test })
        .match(f.PartEnd, { child, part: ended, stage })
        .match(f.PriorPart, { package: pkg, part: next, path: test, prior: ended })
        .match(f.MemberPlace, { child, package: pkg, path: first.path, prior: first.prior, stage })
        .match(f.TestMember, { document: first.path, package: pkg, part: next, path: test })
        .match(f.MemberPlace, {
          child,
          package: pkg,
          path: before.path,
          place: before.place,
          stage,
        })
        .where(r.eq(g.Type.base(before.place), first.prior))
        .match(f.TestMember, { document: before.path, package: pkg, part: ended, path: test })
        .find({ child, path: first.path, stage });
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
    const { document } = g.v(f.TestMember, "namedMember");

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, package: pkg, path: test, stage })
      .match(f.TestMember, { document, item: r.param("item", ItemRef), package: pkg, path: test })
      .find({ child, path: document, stage });
  });

  /**
   * A sitting of `sittings` the call starts: one never entered (no candidate session) and not
   * ended, with the member its entry names (`entries`, {@link entryHeading}), by its item document.
   */
  const startingSitting = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const entries = r.relation("entries", entryHeading);
    const { child, stage } = g.v(sittings, "startingSitting");
    const { package: pkg } = g.v(f.TestSession, "startingTest");
    const { path } = g.v(entries, "startEntry");

    return r
      .match(sittings, { child, stage })
      .match(f.TestSession, { child, package: pkg, stage })
      .match(entries, { child, path, stage })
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
    const { child, stage, package: pkg, path: test } = g.v(closed, "resumingTest");
    const { path } = g.v(entries, "resumeEntry");

    return r
      .match(closed, { child, package: pkg, path: test, stage })
      .match(f.TestVisit, { child, k: 0n, stage })
      .match(entries, { child, path, stage })
      .find({ child, package: pkg, path, stage, test });
  });

  /**
   * A sitting's start: its moment, its first candidate session (`k` 0) and the member its entry
   * names ({@link startingSitting}) presented in it, read back (`entered`) with that member's item
   * ref, so the application's first show of it presents it no second time. A timed start's budget
   * is the application's applied limit, which it unions in. A sitting entered before, or ended, is
   * no start's: its call writes nothing and answers `unchanged`.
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
        const { path: test } = g.v(f.TestSession, "enteredTest");
        const { item } = g.v(f.TestMember, "enteredRef");

        return r
          .match(delta.added(f.TestVisit), { at, child, k, stage })
          .match(delta.added(f.TestPresented), { at, child, k, package: pkg, path, stage })
          .match(f.TestSession, { child, package: pkg, path: test, stage })
          .match(f.TestMember, { document: path, item, package: pkg, path: test })
          .find({ at, child, item, k, stage });
      }),
    )
    .read("standing", () => standing);

  /**
   * A sitting's resumption: its moment, its next candidate session, its `k` the count of the
   * sessions before it (they run gapless from 0, each after the one before it was suspended), the
   * member its entry names ({@link resumingSitting}) presented in it, and a timed sitting's budget,
   * what its suspended session left (`NextBudget`), read back (`entered`) with the presented
   * member's item ref as a start's is. A sitting never entered, open or ended is no resumption's:
   * its call writes nothing and answers `unchanged`. Each fold binds its source's whole key.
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
        const { child, stage, package: pkg, path, test } = g.v(resuming, "resumedVisit");
        const { k: visited, at } = g.v(f.TestVisit, "visited");

        return r
          .match(resuming, { child, package: pkg, path, stage, test })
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
        const { child, stage, package: pkg, path, test } = g.v(resuming, "resumedMember");
        const { k: visited, at } = g.v(f.TestVisit, "resumedVisit");

        return r
          .match(resuming, { child, package: pkg, path, stage, test })
          .match(f.TestVisit, { at, child, k: visited, stage })
          .find({ child, k: r.count(), package: pkg, path, stage });
      }),
    )
    .insert(
      f.TestBudget,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const resuming = resumingSitting.bind({
          entries: r.relation("entries", entryHeading),
          sittings,
        });
        const leftOf = lastLeft.bind({ sittings });
        const { child, stage, package: pkg, path, test } = g.v(resuming, "resumedBudget");
        const { k: visited, at } = g.v(f.TestVisit, "budgetVisit");
        const { left } = g.v(leftOf, "left");

        return r
          .match(resuming, { child, package: pkg, path, stage, test })
          .match(f.TestVisit, { at, child, k: visited, stage })
          .match(leftOf, { child, left, stage })
          .find({
            child,
            k: r.count(),
            remaining: left,
            stage,
          });
      }),
    )
    .read("entered", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, k, at } = g.v(delta.added(f.TestVisit), "enteredVisit");
        const { package: pkg, path } = g.v(delta.added(f.TestPresented), "enteredMember");
        const { path: test } = g.v(f.TestSession, "enteredTest");
        const { item } = g.v(f.TestMember, "enteredRef");

        return r
          .match(delta.added(f.TestVisit), { at, child, k, stage })
          .match(delta.added(f.TestPresented), { at, child, k, package: pkg, path, stage })
          .match(f.TestSession, { child, package: pkg, path: test, stage })
          .match(f.TestMember, { document: path, item, package: pkg, path: test })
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, k, part } = g.v(crossed, "crossed");

        return r.match(crossed, { child, k, part, stage }).find({ child, k, part, stage });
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
   * session it found abandoned: charged up to the session's last sign of presence, and refused
   * where that ran past its deadline and the test allows no late submission ("Suspended in time").
   * A pause the candidate makes sequences `beaconTest` before it, so it is charged to the
   * pause.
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
   * What a beacon at `now`, the database's clock as the call reads it, joins into one window, each
   * by its ends, half-open in microseconds: its reading, `[now, now + 1 µs)`, and every window of
   * its sitting within the grace of it on either side (`presenceGraceMicros`). Only an open
   * candidate session's sitting has any.
   */
  const beaconNear = g
    .query(delivery)
    .rule((r) => {
      const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage } = g.v(open, "beaconReading");
      const now = g.Type.base(r.param("now", Reading));

      return r.match(open, { child, stage }).find({
        child,
        end: g.Type.cast(g.Num.add(now, 1n), Moment, momentKey),
        stage,
        start: g.Type.cast(now, Moment, momentKey),
      });
    })
    .rule((r) => {
      const open = openVisit.bind({ sittings: r.relation("sittings", sittingHeading) });
      const { child, stage } = g.v(open, "beaconNearWindow");
      const { during } = g.v(f.Presence, "nearWindow");
      const now = g.Type.base(r.param("now", Reading));
      const start = g.Range.lower(during, Moment);
      const end = g.Range.upper(during, Moment);

      return r
        .match(open, { child, stage })
        .match(f.Presence, { child, during, stage })
        .where(
          r.gt(g.Num.add(g.Type.base(end), presenceGraceMicros), now),
          r.lt(g.Type.base(start), g.Num.add(now, 1n + presenceGraceMicros)),
        )
        .find({ child, end, stage, start });
    });

  /**
   * The window a beacon puts, by its sitting: the hull of what it joins ({@link beaconNear}), from
   * the least start to the greatest end.
   */
  const beaconHull = g.query(delivery).rule((r) => {
    const near = beaconNear.bind({
      now: r.param("now", Reading),
      sittings: r.relation("sittings", sittingHeading),
    });
    const { child, stage, start, end } = g.v(near, "hullOf");

    return r
      .match(near, { child, end, stage, start })
      .find({ child, end: r.max(end), stage, start: r.min(start) });
  });

  /**
   * The open candidate session's presence beacon at `now`, the database's clock as the call reads
   * it (an application serves it `clocked(…, { now: "micros" })`): the application's sign that its
   * candidate is there, which a session's time is charged up to (`#delivery.ts`'s presence signs,
   * H10) and every application's time credit is read from (`#delivery.ts` PresentTime). One put of
   * the sitting's window (`Presence`), the hull of its reading and every window within the grace of
   * it ({@link beaconHull}), which displaces each window it covers: with its readings in order, it
   * grows the latest window to `now` where that window's last beacon is within the grace, and
   * opens `[now, now + 1 µs)` otherwise, so a sitting holds one row a stretch of presence, never
   * one a beacon; with a reading out of order (a call's clock is read at its BEGIN, before its
   * borrow), it still keeps every reading inside a window and none overlapping. A window is no
   * moment of the sitting's clock, so it ends no presentation's span; a sitting with no open
   * candidate session writes nothing and reads back `unchanged`.
   */
  const beaconTest = g.ChangeSet.empty(delivery)
    .put(
      f.Presence,
      g.query(delivery).rule((r) => {
        const hull = beaconHull.bind({
          now: r.param("now", Reading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, start, end } = g.v(hull, "beaconWindow");

        return r
          .match(hull, { child, end, stage, start })
          .find({ child, during: r.range(start, end), stage });
      }),
    )
    .read("presence", (delta) =>
      g.query(delivery).rule((r) => {
        const { child, stage, during } = g.v(delta.added(f.Presence), "beaconed");

        return r.match(delta.added(f.Presence), { child, during, stage }).find({
          child,
          end: g.Range.upper(during, Moment),
          stage,
          start: g.Range.lower(during, Moment),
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
        part: r.param("part", PartRef),
        path: test,
        start: through,
      })
      .match(f.TestPart, { package: pkg, path: test, start: part })
      .where(r.le(part, through), r.not(f.PartEnd, { child, part, stage }))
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
          part: r.param("part", PartRef),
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
          part: r.param("part", PartRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, k, part } = g.v(ending, "ended");

        return r.match(ending, { child, k, part, stage }).find({ child, k, part, stage });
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .find({ child, given: r.param("given", BrowserReading), package: pkg, path, stage });
      }),
    )
    .insert(
      f.SavedOn,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: r.param("item", ItemRef),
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
          .where(r.eq(g.Type.base(prior), read))
          .find({ child, package: pkg, path, prior, stage });
      }),
    )
    .insert(
      f.SavedFirst,
      g.query(delivery).rule((r) => {
        const response = responseTarget.bind({
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, package: pkg, path, stage } = g.v(response, "given");

        return r
          .match(response, { child, package: pkg, path, stage })
          .find({ child, given: r.param("given", BrowserReading), package: pkg, path, stage });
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
          item: r.param("item", ItemRef),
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
        const { path: test } = g.v(f.TestSession, "answeredTest");
        const { part: answeredPart } = g.v(f.TestMember, "answeredMember");

        return r
          .match(response, { child, package: pkg, path })
          .match(next, { item: nextItem })
          .match(crossed, { child, k, part, stage })
          .match(f.TestSession, { child, package: pkg, path: test, stage })
          .match(f.TestMember, { document: path, package: pkg, part: answeredPart, path: test })
          .match(f.TestPart, {
            package: pkg,
            path: test,
            start: answeredPart,
            submission: f.SubmissionMode.handle("individual"),
          })
          .find({ child, k, part, stage });
      }),
    );

  return {
    answerAttempt: attemptAndMove,
    beaconTest,
    crossedParts,
    endPart,
    firstEntries,
    lastEntries,
    memberTarget,
    namedEntries,
    openVisit,
    presentItem,
    responseTarget,
    resumeTest,
    saveTestItem,
    snapshotValues,
    startTest,
    suspendTest,
    take,
  };
};
