/**
 * A test session's laws (IMPL-TESTOP, after D2:
 * `out/grading-sql/alphatest/02-test-outcome-processing.md` §2.2), in the delivery level: rules
 * over queries of the ledger's stored relations (`#ledger.ts`, `#sittings.ts`) and pantry's test
 * views (`#test-content.ts`), each read from QTI 3.0.1's information model (`info301.txt`), its
 * class texts:
 *
 * - A sitting's item sessions are exactly its test's members by construction: each is derived from
 *   its test session and its test's members (`#ledger/item-sessions.ts` ItemSession), one per item
 *   ref, each named by the item its ref names, in the item's own package (IMPL-TESTS'
 *   `TestMember.itemPackage` and `TestMember.document`; SV-KEY-01: an item is `(package, path)`),
 *   the test's or the one a `qti-package:` ref names (spec reading `package-item-ref`), its
 *   identifier its item's (§4.1.1) and unique within the test (§4.2.1). So every row keyed by an
 *   item session (a place, a rank, a presentation, a snapshot) is keyed by the item's package, and
 *   every rule that reads the test's rows beside it reads them at its sitting's test session's. "If
 *   no selection rules are given it must be assumed that all elements are to be selected" (Table
 *   5.129, info:42753), and a delivered test selects nothing (`DeliveredTest`).
 * - **One attempt**: at most one attempt per member's item session, but an unlimited member's. In a
 *   simultaneous part "By definition the candidate can take one and only one attempt at each item"
 *   (the overview, info:5376, from TestPart's `submission-mode`, Table 5.159.5); in an individual
 *   part a non-adaptive item's `max-attempts` is 1 by default (Table 7.19.1), and only an item
 *   ref's own `max-attempts` 0, "no limit", lifts it (`#ledger/member-controls.ts`).
 * - **Submitted together**: in a simultaneous part, "the candidate's responses are all submitted
 *   together at the end of the testPart" (TestPart's `submission-mode`, Table 5.159.5): every
 *   attempt of such a member has its part's end (`PartEnd`), and an ended part's every presented
 *   member has its attempt (an item session's attempt begins when it is presented, so a presented
 *   member goes to its part's end with one).
 * - **Closed with its part**: an individual nonlinear part's end ends the attempt of every member of
 *   it the candidate was shown, each begun at its presentation, so every write of such an end
 *   closes them in its own statement (§4.6: an attempt ends "in response to some expected event,
 *   such as the end of a test"), and no member it submits is left open past it, which no later
 *   write could close ("Ended part never saved", `#ledger/part-ends.ts`).
 * - **Closed answer never rewritten**: no response snapshot of a member that takes one attempt
 *   follows that attempt (§5.79: in the closed state "the interactions must be disabled so as to
 *   prevent the candidate from setting or updating the values of the associated response
 *   variables"; Table 7.19.1), so a submitted answer, the move on's in an individual linear part,
 *   is fixed, a law over the item session and its item ref's control alone.
 * - **In turn**: an attempt is of a presented member, in any part; and in an individual linear part,
 *   where "the candidate [is restricted] to attempt each item in turn. Once the candidate moves on
 *   they are not permitted to return" (Table 5.159.4, `navigation-mode`), a member presented before
 *   a later presentation of another member has its attempt: moving on submits, and a skip is a
 *   submission of NULL responses (Table 7.19.6, `allow-skipping`). In a simultaneous part moving on
 *   submits nothing: "each item session passes between the interacting and suspended states only"
 *   (Table 5.159.5), its attempts the end's ("Submitted together").
 * - **Linear in order**: in a linear part every member before a presented member was presented, so
 *   with "Linear never back" its presentations run in member order from the first: "each item in
 *   turn" (Table 5.159.4) is every item, a skipped one presented and submitted with no response
 *   (Table 7.19.6). The members' order is the sitting's, the places its take writes
 *   (`MemberPlace`): the test's own order, but a section whose `qti-ordering` shuffles presents its
 *   members in their sitting's ranks (§5.98.1, `ShuffleRank`). It is stated as each presented
 *   member's predecessor presented, which is every member before it in turn, one probe a
 *   presentation, its predecessor where both are of one linear part: the places are one chain
 *   through every part, and a part's first member is held to the part before it by "Parts in turn"
 *   (`#ledger/part-ends.ts`) alone. Sound while a delivered test holds no qti-selection,
 *   qti-pre-condition or qti-branch-rule (pantry's `UndeliverableTest`, rule
 *   `test-undelivered-element`; a pre-condition skips an item and a branch rule jumps, §5.159.7,
 *   §5.23).
 * - **Members placed** and **Placed at its item ref**: a sitting's places are exactly its placed
 *   members, one each, each place's item ref and section its member's, held by the test's own rows'
 *   keys so no law over places reads a test's members by document. A member is owed its place once
 *   no adaptive section before it is still open in its sitting (`AdaptiveSection`; open: neither
 *   its candidate session nor its part ended, `CatSessionEnd`, `PartEnd`), so the take places the
 *   members before the test's first adaptive section, and the write that ends an adaptive section's
 *   session, or its part, places the members after it up to the next one: the sequence past an
 *   adaptive section is unknown until its engine is done with it. A pool item is placed by the
 *   write that first presents it and never otherwise (**Adaptive members are presented**; reading
 *   `cat-selected-presented`), so an item its engine staged and its candidate never saw is no
 *   member of the sitting.
 * - **Placed from the first** and **Placed in order**: a sitting's places run from 1 with no gap, and
 *   each member placed after another is after it in the test's order: by its item ref's place, but
 *   within one shuffling section by its rank, and within an adaptive section by presentation, the
 *   order its engine staged (reading `cat-sequence-index`). A sitting's places are a total order of
 *   its members (One member a place), so every step in order makes them the one order its test and
 *   ranks give, each place held by its neighbour's alone, one key probe a member (its `prior`),
 *   never by a comparison of every pair.
 * - **Shuffled members ranked** and **Ranked members only**: a sitting's ranks are exactly the owed
 *   members of its test's shuffling sections, one each, which the write that places them draws
 *   (§5.98.1: "If 'true' causes the order of the child elements to be randomized"; §5.98: "If no
 *   ordering rule is given, assume that the elements are to be ordered in the order in which they
 *   are defined").
 * - **Shown before saved**: a save is of a presented member, in any part. An item session is in its
 *   initial state "before the delivery has taken place" (§2.2.1), and the candidate sets or updates
 *   its response variables only in the interacting state, in which "The body must be presented to
 *   the candidate" (§2.3); so a save of a member never shown is no response the candidate gave, and
 *   is refused at its write, never admitted for the end to drop (the end submits only what was
 *   shown, `#ledger/sitting-queries.ts`, the close rule).
 *
 * Every relation here is derived and stores nothing; each law reads its query at commit.
 */
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";
import { openPresentationsOf } from "#ledger/part-ends.ts";

export const testLawsOf = (ledger: LedgerLevel) => {
  const {
    AdaptivePoolItem,
    AdaptiveSection,
    CatSessionEnd,
    MemberPlace,
    NavigationMode,
    PartEnd,
    ResponseSnapshot,
    SectionShuffle,
    ShuffleRank,
    SubmissionMode,
    TestMember,
    TestPart,
    TestPresented,
    TestSession,
    UnlimitedMember,
    SittingMember,
  } = ledger.relations;

  /**
   * Each presentation made while its part was open (`#ledger/part-ends.ts` openPresentationsOf):
   * what every law here reads of a presentation, so a presentation after its part's end is refused
   * by "Ended part never presented" alone.
   */
  const openPresented = openPresentationsOf(ledger);

  /**
   * Each member of each sitting, by the item its ref names (IMPL-TESTS' `TestMember.itemPackage`
   * and `TestMember.document`, SV-KEY-01: an item is `(package, path)`): `package` and `path` the
   * item's, its own package, the test's or the one a `qti-package:` ref names (spec reading
   * `package-item-ref`); `testPackage` and `test` the test's; `part` its part's start.
   */
  const sittingMembers = g.query(ledger).rule((r) => {
    const { child, stage, package: testPackage, path: test } = g.v(TestSession, "sitting");
    const { document, itemPackage, part } = g.v(TestMember, "member");

    return r
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .match(TestMember, { document, itemPackage, package: testPackage, part, path: test })
      .find({ child, package: itemPackage, part, path: document, stage, test, testPackage });
  });

  /**
   * Each member of each sitting with an adaptive section before it in its test that is still open
   * in the sitting, by its item ref's place, `start`: neither the section's candidate session
   * (`CatSessionEnd`) nor its part (`PartEnd`) has ended, so the sequence up to the member is still
   * its engine's to draw. A pool item is after its own section, so every pool item of an open
   * section is one.
   */
  const pastOpenSection = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path: test } = g.v(TestSession, "openSectionSitting");
    const { start } = g.v(TestMember, "pastOpenMember");
    const { part, section } = g.v(AdaptiveSection, "openSection");

    return r
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestMember, { package: pkg, path: test, start })
      .match(AdaptiveSection, { package: pkg, part, path: test, section })
      .where(
        g.Logic.lt(section, start),
        r.not(CatSessionEnd, { child, section, stage }),
        r.not(PartEnd, { child, part, stage }),
      )
      .find({ child, package: pkg, stage, start, test });
  });

  /**
   * Each member each sitting owes a place in its order, by the item its ref names, its package and
   * its document: every member of its test but a pool item (`AdaptivePoolItem`), once no adaptive
   * section before it is open ({@link pastOpenSection}); `section` its section's place,
   * `testPackage` and `test` the test's.
   */
  const owedMembers = g.query(ledger).rule((r) => {
    const { child, stage, package: testPackage, path: test } = g.v(TestSession, "owingSitting");
    const { document, itemPackage, section, start } = g.v(TestMember, "owedMember");

    return r
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .match(TestMember, {
        document,
        itemPackage,
        package: testPackage,
        path: test,
        section,
        start,
      })
      .where(
        r.not(AdaptivePoolItem, { package: testPackage, path: test, start }),
        r.not(pastOpenSection, { child, package: testPackage, stage, start, test }),
      )
      .find({ child, package: itemPackage, path: document, section, stage, test, testPackage });
  });
  const OwedMember = g.derived("OwedMember", owedMembers);

  /**
   * Each place of each sitting of a member that is no pool item of its test: what only an owed
   * member may hold.
   */
  const PlacedStatic = g.derived(
    "PlacedStatic",
    g.query(ledger).rule((r) => {
      const { child, stage, package: testPackage, path: test } = g.v(TestSession, "staticSitting");
      const { package: pkg, path, ref } = g.v(MemberPlace, "staticPlace");

      return r
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(MemberPlace, { child, package: pkg, path, ref, stage })
        .where(r.not(AdaptivePoolItem, { package: testPackage, path: test, start: ref }))
        .find({ child, package: pkg, path, stage });
    }),
  );

  /**
   * Each place of each sitting of a pool item of its test (`AdaptivePoolItem`): what only a
   * presentation of it may have made.
   */
  const PoolPlace = g.derived(
    "PoolPlace",
    g.query(ledger).rule((r) => {
      const { child, stage, package: testPackage, path: test } = g.v(TestSession, "poolSitting");
      const { package: pkg, path, ref } = g.v(MemberPlace, "poolPlace");

      return r
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(MemberPlace, { child, package: pkg, path, ref, stage })
        .match(AdaptivePoolItem, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          path: test,
          start: ref,
        })
        .find({ child, package: pkg, path, stage });
    }),
  );

  /**
   * Each owed member of each sitting in a section whose ordering shuffles, by the item document its
   * ref names: `section` the section's place, `test` the test's, the members its sitting ranks
   * (`ShuffleRank`). An adaptive section's members are its pool items, which no sitting owes, so
   * its engine's order is never a rank's.
   */
  const shuffledMembers = g.query(ledger).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
      section,
      test,
      testPackage,
    } = g.v(owedMembers, "shuffledMember");

    return r
      .match(owedMembers, { child, package: pkg, path, section, stage, test, testPackage })
      .match(SectionShuffle, { package: testPackage, path: test, section })
      .find({ child, package: pkg, path, section, stage, test });
  });
  const ShuffledMember = g.derived("ShuffledMember", shuffledMembers);

  /**
   * Each attempt of a sitting's item session, with its stage.
   */
  const testAttempts = g.query(ledger).rule((r) => {
    const { child, package: pkg, path, stage, at } = g.v(ResponseSnapshot, "attempt");

    return r
      .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .match(TestSession, { child, stage })
      .find({ at, child, package: pkg, path, stage });
  });

  /**
   * Each attempt of a sitting's member that takes at most one: every member's but an unlimited
   * one's.
   */
  const LimitedTestAttempt = g.derived(
    "LimitedTestAttempt",
    g.query(ledger).rule((r) => {
      const { at, child, package: pkg, path, stage } = g.v(testAttempts, "limitedAttempt");
      const { package: testPackage, path: test } = g.v(TestSession, "limitedSitting");
      const { start } = g.v(TestMember, "limitedMember");

      return r
        .match(testAttempts, { at, child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          path: test,
          start,
        })
        .where(r.not(UnlimitedMember, { package: testPackage, path: test, start }))
        .find({ at, child, package: pkg, path, stage });
    }),
  );

  /**
   * Each response snapshot of a sitting's member that takes one attempt, beside that attempt:
   * `saved` the snapshot's instant and `attempted` the attempt's, both its item session's clock. An
   * unlimited member's next attempt begins when its last ends, so it has no row.
   */
  const ClosedSnapshot = g.derived(
    "ClosedSnapshot",
    g.query(ledger).rule((r) => {
      const { child, package: pkg, path, stage, at } = g.v(ResponseSnapshot, "closedSnapshot");
      const { at: attempted } = g.v(testAttempts, "closingAttempt");
      const { package: testPackage, path: test } = g.v(TestSession, "closedSitting");
      const { start } = g.v(SittingMember, "closedMember");

      return r
        .match(ResponseSnapshot, { at, child, package: pkg, path, stage })
        .match(testAttempts, { at: attempted, child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(SittingMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          path: test,
          start,
        })
        .where(r.not(UnlimitedMember, { package: testPackage, path: test, start }))
        .find({
          attempted: g.Type.base(attempted),
          child,
          package: pkg,
          path,
          saved: g.Type.base(at),
          stage,
        });
    }),
  );

  /**
   * Each sitting's member that has its attempt.
   */
  const attemptedMembers = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(testAttempts, "attempt");

    return r
      .match(testAttempts, { child, package: pkg, path, stage })
      .find({ child, package: pkg, path, stage });
  });
  const AttemptedMember = g.derived("AttemptedMember", attemptedMembers);

  /**
   * Each sitting's member the candidate has been shown.
   */
  const presentedMembers = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(TestPresented, "presented");

    return r
      .match(TestPresented, { child, package: pkg, path, stage })
      .find({ child, package: pkg, path, stage });
  });
  const PresentedMember = g.derived("PresentedMember", presentedMembers);

  /**
   * Each sitting's member with a save.
   */
  const savedMembers = g.query(ledger).rule((r) => {
    const { child, package: pkg, path, stage } = g.v(ResponseSnapshot, "save");

    return r
      .match(ResponseSnapshot, { child, kind: "save", package: pkg, path, stage })
      .match(TestSession, { child, stage })
      .find({ child, package: pkg, path, stage });
  });
  const SavedMember = g.derived("SavedMember", savedMembers);

  /**
   * Each sitting with an attempt of a member of a simultaneous part, by that part's place.
   */
  const simultaneousAttempts = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(testAttempts, "attempt");
    const { test, testPackage, part } = g.v(sittingMembers, "member");

    return r
      .match(testAttempts, { child, package: pkg, path, stage })
      .match(sittingMembers, { child, package: pkg, part, path, stage, test, testPackage })
      .match(TestPart, {
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.handle("simultaneous"),
      })
      .find({ child, part, stage });
  });
  const SimultaneousAttempt = g.derived("SimultaneousAttempt", simultaneousAttempts);

  /**
   * Each presented member of a simultaneous part of a sitting that has ended (its `PartEnd`).
   */
  const endedPresentations = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(openPresented, "presented");
    const { test, testPackage, part } = g.v(sittingMembers, "member");

    return r
      .match(openPresented, { child, package: pkg, path, stage })
      .match(sittingMembers, { child, package: pkg, part, path, stage, test, testPackage })
      .match(PartEnd, { child, part, stage })
      .match(TestPart, {
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.handle("simultaneous"),
      })
      .find({ child, package: pkg, path, stage });
  });
  const EndedPresentation = g.derived("EndedPresentation", endedPresentations);

  /**
   * Each presented member of an individual nonlinear part of a sitting that has ended (its
   * `PartEnd`): the end ends the attempt each began when it was presented
   * (`#ledger/sitting-queries.ts`, the close rule; §4.6), closed and graded in every write of such
   * an end (`#ledger/grading/writes.ts` closeOf), and none leaves a member it submits open past
   * it, which no later write could close ("Ended part never saved").
   */
  const closedPresentations = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(openPresented, "presentedNonlinear");
    const { test, testPackage, part } = g.v(sittingMembers, "nonlinearMember");

    return r
      .match(openPresented, { child, package: pkg, path, stage })
      .match(sittingMembers, { child, package: pkg, part, path, stage, test, testPackage })
      .match(PartEnd, { child, part, stage })
      .match(TestPart, {
        navigation: NavigationMode.handle("nonlinear"),
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.handle("individual"),
      })
      .find({ child, package: pkg, path, stage });
  });
  const ClosedPresentation = g.derived("ClosedPresentation", closedPresentations);

  /**
   * Each member of an individual linear part the candidate moved on from: presented before a later
   * presentation of another member of the sitting. The two instants are the sitting's one clock
   * (`TestMoment`), so their order is the order the presentations were committed.
   */
  const movesOn = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path, at } = g.v(openPresented, "before");
    const later = g.v(openPresented, "later");
    const { test, testPackage, part } = g.v(sittingMembers, "member");

    return r
      .match(openPresented, { at, child, package: pkg, path, stage })
      .match(openPresented, {
        at: later.at,
        child,
        package: later.package,
        path: later.path,
        stage,
      })
      .where(g.Logic.lt(at, later.at))
      .where(g.Logic.or([g.Logic.ne(pkg, later.package), g.Logic.ne(path, later.path)]))
      .match(sittingMembers, { child, package: pkg, part, path, stage, test, testPackage })
      .match(TestPart, {
        navigation: NavigationMode.handle("linear"),
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.handle("individual"),
      })
      .find({ child, package: pkg, path, stage });
  });
  const MovedOn = g.derived("MovedOn", movesOn);

  /**
   * Each member of a sitting placed just before a presented member of a linear part, in the same
   * part, by its item document: the member whose place (`MemberPlace`) is the presented member's
   * prior, where both members' item refs are of that one linear part (`TestMember.part`). Every
   * presented member's predecessor presented is every member of its part before it presented, each
   * in turn back to the part's first, so one probe a presentation states the law. A delivered test
   * selects, skips and branches nothing (`#ledger/delivery.ts` undeliveredTests,
   * undeliveredKinds), so a linear part holds every member of it in the sitting's one chain of
   * places, and the law reads two places and each member's part, never the test's members. A
   * part's first member has its predecessor in the part before it, so no row: the order of parts is
   * "Parts in turn" (`#ledger/part-ends.ts`).
   */
  const linearPreceding = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(openPresented, "presentedLater");
    const { package: testPackage, path: test } = g.v(TestSession, "linearSitting");
    const { prior } = g.v(MemberPlace, "shownPlace");
    const before = g.v(MemberPlace, "beforePlace");
    const { part } = g.v(TestMember, "laterPart");

    return r
      .match(openPresented, { child, package: pkg, path, stage })
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .match(MemberPlace, { child, package: pkg, path, prior, stage })
      .match(MemberPlace, {
        child,
        package: before.package,
        path: before.path,
        place: before.place,
        stage,
      })
      .where(g.Logic.eq(g.Type.base(before.place), prior))
      .match(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .match(TestMember, {
        document: before.path,
        itemPackage: before.package,
        package: testPackage,
        part,
        path: test,
      })
      .match(TestPart, {
        navigation: NavigationMode.handle("linear"),
        package: testPackage,
        path: test,
        start: part,
      })
      .find({ child, package: before.package, path: before.path, stage });
  });
  const LinearPreceding = g.derived("LinearPreceding", linearPreceding);

  /**
   * Each two members of a sitting placed one after the other (`MemberPlace`), the earlier's place
   * the later's prior, so a step is one key probe from either: `from` and `to` the places of their
   * item refs in the test, `section` and `next` their sections', each read from its place's own row
   * (held to the test's rows by "Placed at its item ref"), never from the test's members by
   * document.
   */
  const placeSteps = g.query(ledger).rule((r) => {
    const { child, stage, package: testPackage, path: test } = g.v(TestSession, "steppedSitting");
    const later = g.v(MemberPlace, "laterPlaced");
    const earlier = g.v(MemberPlace, "earlierPlaced");

    return r
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .match(MemberPlace, {
        child,
        package: later.package,
        path: later.path,
        prior: later.prior,
        ref: later.ref,
        section: later.section,
        stage,
      })
      .match(MemberPlace, {
        child,
        package: earlier.package,
        path: earlier.path,
        place: earlier.place,
        ref: earlier.ref,
        section: earlier.section,
        stage,
      })
      .where(g.Logic.eq(g.Type.base(earlier.place), later.prior))
      .find({
        child,
        earlier: earlier.path,
        earlierPackage: earlier.package,
        from: earlier.ref,
        later: later.path,
        laterPackage: later.package,
        next: later.section,
        section: earlier.section,
        stage,
        test,
        testPackage,
        to: later.ref,
      });
  });

  /**
   * Each step of a sitting's places ({@link placeSteps}) but between two members of one shuffling
   * section, by the places of their item refs in the test: the test's own order (§5.98: "If no
   * ordering rule is given, assume that the elements are to be ordered in the order in which they
   * are defined"). A shuffling section holds item refs alone, so its members are one run of places,
   * and a step into or out of it compares as any other.
   */
  const RefSteps = g.derived(
    "RefSteps",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, from, to, section, next } = g.v(placeSteps, "crossingStep");
        const { earlier, earlierPackage, later, laterPackage, test, testPackage } = g.v(
          placeSteps,
          "crossingMembers",
        );

        return r
          .match(placeSteps, {
            child,
            earlier,
            earlierPackage,
            from,
            later,
            laterPackage,
            next,
            section,
            stage,
            test,
            testPackage,
            to,
          })
          .where(g.Logic.ne(section, next))
          .find({ child, from, later, laterPackage, stage, to });
      })
      .rule((r) => {
        const { child, stage, from, to, section } = g.v(placeSteps, "sectionStep");
        const { earlier, earlierPackage, later, laterPackage, test, testPackage } = g.v(
          placeSteps,
          "sectionMembers",
        );

        return r
          .match(placeSteps, {
            child,
            earlier,
            earlierPackage,
            from,
            later,
            laterPackage,
            next: section,
            section,
            stage,
            test,
            testPackage,
            to,
          })
          .where(
            r.not(SectionShuffle, { package: testPackage, path: test, section }),
            r.not(AdaptiveSection, { package: testPackage, path: test, section }),
          )
          .find({ child, from, later, laterPackage, stage, to });
      }),
  );

  /**
   * Each step of a sitting's places ({@link placeSteps}) between two members of one shuffling
   * section, by their ranks in the sitting (`ShuffleRank`): the section presents its members in
   * ascending rank (§5.98.1).
   */
  const RankSteps = g.derived(
    "RankSteps",
    g.query(ledger).rule((r) => {
      const { child, stage, section } = g.v(placeSteps, "rankedStep");
      const { earlier, earlierPackage, from, later, laterPackage, test, testPackage, to } = g.v(
        placeSteps,
        "rankedMembers",
      );
      const fromRank = g.v(ShuffleRank, "earlierRank");
      const toRank = g.v(ShuffleRank, "laterRank");

      return r
        .match(placeSteps, {
          child,
          earlier,
          earlierPackage,
          from,
          later,
          laterPackage,
          next: section,
          section,
          stage,
          test,
          testPackage,
          to,
        })
        .match(SectionShuffle, { package: testPackage, path: test, section })
        .match(ShuffleRank, {
          child,
          package: earlierPackage,
          path: earlier,
          rank: fromRank.rank,
          stage,
        })
        .match(ShuffleRank, { child, package: laterPackage, path: later, rank: toRank.rank, stage })
        .find({ child, from: fromRank.rank, later, laterPackage, stage, to: toRank.rank });
    }),
  );

  /**
   * Each place of a sitting with its sitting's test: `testPackage` and `test` the test's package
   * and path, `ref` and `section` the place's item ref and section, `package` and `path` its item's
   * package and document.
   */
  const PlacedRef = g.derived(
    "PlacedRef",
    g.query(ledger).rule((r) => {
      const { child, stage, package: testPackage, path: test } = g.v(TestSession, "placedSitting");
      const { package: pkg, path, ref, section } = g.v(MemberPlace, "placedRef");

      return r
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(MemberPlace, { child, package: pkg, path, ref, section, stage })
        .find({ package: pkg, path, ref, section, test, testPackage });
    }),
  );

  /**
   * Each rank of a sitting with its sitting's test: `test` the test's path, `section` the
   * section the rank orders.
   */
  const RankedSection = g.derived(
    "RankedSection",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path: test } = g.v(TestSession, "rankedSitting");
      const { section } = g.v(ShuffleRank, "rankedSection");

      return r
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(ShuffleRank, { child, section, stage })
        .find({ package: pkg, section, test });
    }),
  );

  const relations = [
    OwedMember,
    PlacedStatic,
    PoolPlace,
    ShuffledMember,
    LimitedTestAttempt,
    AttemptedMember,
    PresentedMember,
    SavedMember,
    ClosedSnapshot,
    SimultaneousAttempt,
    EndedPresentation,
    ClosedPresentation,
    MovedOn,
    LinearPreceding,
    RefSteps,
    RankSteps,
    PlacedRef,
    RankedSection,
  ] as const;

  /**
   * One attempt: at most one attempt per member's item session, an unlimited member's aside.
   */
  const oneAttempt = named(
    "One attempt",
    g.key(g.on(LimitedTestAttempt, "child", "stage", "package", "path")),
  );

  /**
   * Submitted together: a simultaneous part's attempts exist only with that part's end.
   */
  const submittedWithTheEnd = named(
    "Submitted together",
    g.contained(
      g.on(SimultaneousAttempt, "child", "stage", "part"),
      g.on(PartEnd, "child", "stage", "part"),
    ),
  );

  /**
   * Submitted together: a simultaneous part's end submits every member the candidate was shown.
   */
  const endSubmitsPresented = named(
    "Submitted together",
    g.contained(
      g.on(EndedPresentation, "child", "stage", "package", "path"),
      g.on(AttemptedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Closed with its part: an individual nonlinear part's end submits every member of it the
   * candidate was shown.
   */
  const endClosesPresented = named(
    "Closed with its part",
    g.contained(
      g.on(ClosedPresentation, "child", "stage", "package", "path"),
      g.on(AttemptedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * In turn: an attempt is of a member the candidate was shown, in any part.
   */
  const attemptedWhenPresented = named(
    "In turn",
    g.contained(
      g.on(AttemptedMember, "child", "stage", "package", "path"),
      g.on(PresentedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Shown before saved: a save is of a member the candidate was shown, in any part.
   */
  const savedWhenPresented = named(
    "Shown before saved",
    g.contained(
      g.on(SavedMember, "child", "stage", "package", "path"),
      g.on(PresentedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Linear in order: in a linear part every member before a presented member was presented.
   */
  const presentedInOrder = named(
    "Linear in order",
    g.contained(
      g.on(LinearPreceding, "child", "stage", "package", "path"),
      g.on(PresentedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * In turn: an individual linear part's member the candidate moved on from has its attempt.
   */
  const movingOnSubmits = named(
    "In turn",
    g.contained(
      g.on(MovedOn, "child", "stage", "package", "path"),
      g.on(AttemptedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Closed answer never rewritten: no response snapshot of a member that takes one attempt follows
   * that attempt, so once the candidate moves on (an individual linear part's move on submits, "In
   * turn") its answer is fixed, keyed on the item session and its item ref's control, never on a
   * marker of what is on screen.
   */
  const closedNeverRewritten = named(
    "Closed answer never rewritten",
    g.check("Closed_answer_never_rewritten", ClosedSnapshot, (s) =>
      g.Logic.le(s.saved, s.attempted),
    ),
  );

  /**
   * Members placed: every member a sitting owes a place has it in the sitting's order, and every
   * place of a member that is no pool item is owed.
   */
  const membersPlaced = named(
    "Members placed",
    g.contained(
      g.on(OwedMember, "child", "stage", "package", "path"),
      g.on(MemberPlace, "child", "stage", "package", "path"),
    ),
  );
  const placedOwed = named(
    "Members placed",
    g.contained(
      g.on(PlacedStatic, "child", "stage", "package", "path"),
      g.on(OwedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Adaptive members are presented: a pool item's place is of a member its sitting presented, so
   * with "Presented item session" (`#ledger/item-sessions.ts`: a presentation is of an item
   * session, a pool item's only once placed) the write that first presents it places it.
   */
  const poolPlacedPresented = named(
    "Adaptive members are presented",
    g.contained(
      g.on(PoolPlace, "child", "stage", "package", "path"),
      g.on(PresentedMember, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Placed at its item ref: a sitting's place is of an item ref of its test, `ref`, whose item, its
   * package and its document, is the place's and whose section is `section` (pantry's
   * `TestMember`, by its key, the item ref's element), so a place is of a member of its test, and
   * its `ref` and `section` are its member's, one key probe. The item's package is the test's,
   * or the one a `qti-package:` item ref names (spec reading `package-item-ref`).
   */
  const placedAtRefDocument = named(
    "Placed at its item ref",
    g.contained(
      g.on(PlacedRef, "testPackage", "test", "ref", "package", "path"),
      g.on(TestMember, "package", "path", "start", "itemPackage", "document"),
    ),
  );
  const placedAtRefSection = named(
    "Placed at its item ref",
    g.contained(
      g.on(PlacedRef, "testPackage", "test", "ref", "section"),
      g.on(TestMember, "package", "path", "start", "section"),
    ),
  );

  /**
   * Placed in order: a member placed after another is after it in the test's order, by item ref
   * outside a shuffling section, by rank within one.
   */
  const placedByRef = named(
    "Placed in order",
    g.check("Placed_by_ref", RefSteps, (p) => g.Logic.lt(p.from, p.to)),
  );
  const placedByRank = named(
    "Placed in order",
    g.check("Placed_by_rank", RankSteps, (p) => g.Logic.lt(p.from, p.to)),
  );

  /**
   * Shuffled members ranked: every member of a sitting's shuffling section has its rank in the
   * sitting.
   */
  const shuffledRanked = named(
    "Shuffled members ranked",
    g.contained(
      g.on(ShuffledMember, "child", "stage", "package", "path", "section"),
      g.on(ShuffleRank, "child", "stage", "package", "path", "section"),
    ),
  );

  /**
   * Ranked members only: a sitting's rank is in a section of its test that shuffles; that the
   * ranked member is a member of that section is the ledger's ("Ranked members only" in
   * `#ledger/sittings.ts`: its rank's section is its place's).
   */
  const rankedOnlyShuffled = named(
    "Ranked members only",
    g.contained(
      g.on(RankedSection, "package", "test", "section"),
      g.on(SectionShuffle, "package", "path", "section"),
    ),
  );

  const laws = [
    membersPlaced,
    placedOwed,
    poolPlacedPresented,
    placedAtRefDocument,
    placedAtRefSection,
    placedByRef,
    placedByRank,
    shuffledRanked,
    rankedOnlyShuffled,
    oneAttempt,
    submittedWithTheEnd,
    endSubmitsPresented,
    endClosesPresented,
    attemptedWhenPresented,
    movingOnSubmits,
    savedWhenPresented,
    presentedInOrder,
    closedNeverRewritten,
  ] as const;

  return { PoolPlace, laws, relations } as const;
};
