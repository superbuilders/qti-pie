/**
 * A test session's laws (IMPL-TESTOP, after D2:
 * `out/grading-sql/alphatest/02-test-outcome-processing.md` §2.2), in the delivery level: rules
 * over queries of the ledger's stored relations (`#ledger.ts`, `#sittings.ts`) and pantry's test
 * views (`#test-content.ts`), each read from QTI 3.0.1's information model (`info301.txt`), its
 * class texts:
 *
 * - A sitting's item sessions are exactly its test's members by construction: each is derived from
 *   its test session and its test's members (`#ledger/item-sessions.schema.ts` ItemSession), one
 *   per item ref, each named by the item its ref names, in the item's own package (IMPL-TESTS'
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
 *   write could close ("Ended part never saved", `#ledger/part-ends.schema.ts`).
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
 *   (`#ledger/part-ends.schema.ts`) alone. Sound while a delivered test holds no qti-selection,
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
 *   shown, `#ledger/sitting-queries.schema.ts`, the close rule).
 *
 * Every relation here is derived and stores nothing; each law reads its query at commit.
 */
import { NavigationMode, SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";
import * as g from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts";
import type { openPresentationsOf } from "#ledger/part-ends.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";

import type { itemSessionsOf } from "#ledger/item-sessions.schema.ts";
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The Sessions level of the installation whose root is `Root`: the ledger's stored relations with
 * its derived item sessions (`#ledger/item-sessions.schema.ts`).
 *
 * MERGE: lane LV exports `SessionsLevel` beside itemSessionsOf; import it from there and drop this.
 */
type SessionsLevel<Root extends string, Learner extends AnyLearnerBinding> = ReturnType<
  typeof itemSessionsOf<Root, Learner>
>;

/**
 * The Delivery level's laws of a test's sittings over the sessions level.
 *
 * @param ledger - The sessions level.
 * @param openPresented - Each presentation made while its part was open (`#ledger/part-ends.schema.ts`
 *   openPresentationsOf), the one query of that name the delivery level builds: what every law here
 *   reads of a presentation, so a presentation after its part's end is refused by "Ended part never
 *   presented" alone.
 * @returns The derived relations, the laws, PoolPlace, and every query built here (`declarations`).
 */
export const testLawsOf = <const Root extends string, const Learner extends AnyLearnerBinding>(
  ledger: SessionsLevel<Root, Learner>,
  openPresented: ReturnType<typeof openPresentationsOf<Root, Learner>>,
) => {
  const {
    AdaptivePoolItem,
    AdaptiveSection,
    CatSessionEnd,
    MemberPlace,
    PartEnd,
    ResponseSnapshot,
    SectionShuffle,
    ShuffleRank,
    TestMember,
    TestPart,
    TestPresented,
    TestSession,
    UnlimitedMember,
    SittingMember,
  } = ledger.relations;

  /**
   * Each member of each sitting, by the item its ref names (IMPL-TESTS' `TestMember.itemPackage`
   * and `TestMember.document`, SV-KEY-01: an item is `(package, path)`): `package` and `path` the
   * item's, its own package, the test's or the one a `qti-package:` ref names (spec reading
   * `package-item-ref`); `testPackage` and `test` the test's; `part` its part's start.
   */
  const sittingMembers = g.query("sittingMembers", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: testPackage,
      path: test,
    } = r.vars({ sitting: TestSession }).sitting;
    const { document, itemPackage, part } = r.vars({ member: TestMember }).member;

    return r
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, { document, itemPackage, package: testPackage, part, path: test })
      .project({ child, package: itemPackage, part, path: document, stage, test, testPackage });
  });

  /**
   * Each member of each sitting with an adaptive section before it in its test that is still open
   * in the sitting, by its item ref's place, `start`: neither the section's candidate session
   * (`CatSessionEnd`) nor its part (`PartEnd`) has ended, so the sequence up to the member is still
   * its engine's to draw. A pool item is after its own section, so every pool item of an open
   * section is one.
   */
  const pastOpenSection = g.query("pastOpenSection", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path: test,
    } = r.vars({ openSectionSitting: TestSession }).openSectionSitting;
    const { start } = r.vars({ pastOpenMember: TestMember }).pastOpenMember;
    const { part, section } = r.vars({ openSection: AdaptiveSection }).openSection;

    return r
      .atom(TestSession, { child, package: pkg, path: test, stage })
      .atom(TestMember, { package: pkg, path: test, start })
      .atom(AdaptiveSection, { package: pkg, part, path: test, section })
      .select(
        g.and(
          g.lt(section, start),
          r.antijoin(CatSessionEnd, { child, section, stage }),
          r.antijoin(PartEnd, { child, part, stage }),
        ),
      )
      .project({ child, package: pkg, stage, start, test });
  });

  /**
   * Each member each sitting owes a place in its order, by the item its ref names, its package and
   * its document: every member of its test but a pool item (`AdaptivePoolItem`), once no adaptive
   * section before it is open ({@link pastOpenSection}); `section` its section's place,
   * `testPackage` and `test` the test's.
   */
  const owedMembers = g.query("owedMembers", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: testPackage,
      path: test,
    } = r.vars({ owingSitting: TestSession }).owingSitting;
    const { document, itemPackage, section, start } = r.vars({ owedMember: TestMember }).owedMember;

    return r
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document,
        itemPackage,
        package: testPackage,
        path: test,
        section,
        start,
      })
      .select(
        g.and(
          r.antijoin(AdaptivePoolItem, { package: testPackage, path: test, start }),
          r.antijoin(pastOpenSection.bind({}), { child, package: testPackage, stage, start, test }),
        ),
      )
      .project({ child, package: itemPackage, path: document, section, stage, test, testPackage });
  });
  const OwedMember = g.derivedRelation("OwedMember", (r) => {
    const source = owedMembers.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        child: row.child,
        package: row.package,
        path: row.path,
        section: row.section,
        stage: row.stage,
        test: row.test,
        testPackage: row.testPackage,
      })
      .project({
        child: row.child,
        package: row.package,
        path: row.path,
        section: row.section,
        stage: row.stage,
        test: row.test,
        testPackage: row.testPackage,
      });
  });

  /**
   * Each place of each sitting of a member that is no pool item of its test: what only an owed
   * member may hold.
   */
  const PlacedStatic = g.derivedRelation("PlacedStatic", (r) => {
    const {
      child,
      stage,
      package: testPackage,
      path: test,
    } = r.vars({ staticSitting: TestSession }).staticSitting;
    const { package: pkg, path, ref } = r.vars({ staticPlace: MemberPlace }).staticPlace;

    return r
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(MemberPlace, { child, package: pkg, path, ref, stage })
      .select(r.antijoin(AdaptivePoolItem, { package: testPackage, path: test, start: ref }))
      .project({ child, package: pkg, path, stage });
  });

  /**
   * Each place of each sitting of a pool item of its test (`AdaptivePoolItem`): what only a
   * presentation of it may have made.
   */
  const PoolPlace = g.derivedRelation("PoolPlace", (r) => {
    const {
      child,
      stage,
      package: testPackage,
      path: test,
    } = r.vars({ poolSitting: TestSession }).poolSitting;
    const { package: pkg, path, ref } = r.vars({ poolPlace: MemberPlace }).poolPlace;

    return r
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(MemberPlace, { child, package: pkg, path, ref, stage })
      .atom(AdaptivePoolItem, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        path: test,
        start: ref,
      })
      .project({ child, package: pkg, path, stage });
  });

  /**
   * Each owed member of each sitting in a section whose ordering shuffles, by the item document its
   * ref names: `section` the section's place, `test` the test's, the members its sitting ranks
   * (`ShuffleRank`). An adaptive section's members are its pool items, which no sitting owes, so
   * its engine's order is never a rank's.
   */
  const shuffledMembers = g.query("shuffledMembers", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
      section,
      test,
      testPackage,
    } = r.vars({ shuffledMember: owedMembers.bind({}) }).shuffledMember;

    return r
      .atom(owedMembers.bind({}), { child, package: pkg, path, section, stage, test, testPackage })
      .atom(SectionShuffle, { package: testPackage, path: test, section })
      .project({ child, package: pkg, path, section, stage, test });
  });
  const ShuffledMember = g.derivedRelation("ShuffledMember", (r) => {
    const source = shuffledMembers.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        child: row.child,
        package: row.package,
        path: row.path,
        section: row.section,
        stage: row.stage,
        test: row.test,
      })
      .project({
        child: row.child,
        package: row.package,
        path: row.path,
        section: row.section,
        stage: row.stage,
        test: row.test,
      });
  });

  /**
   * Each attempt of a sitting's item session, with its stage.
   */
  const testAttempts = g.query("testAttempts", ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ attempt: ResponseSnapshot }).attempt;

    return r
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .atom(TestSession, { child, stage })
      .project({ at, child, package: pkg, path, stage });
  });

  /**
   * Each attempt of a sitting's member that takes at most one: every member's but an unlimited
   * one's.
   */
  const LimitedTestAttempt = g.derivedRelation("LimitedTestAttempt", (r) => {
    const {
      at,
      child,
      package: pkg,
      path,
      stage,
    } = r.vars({ limitedAttempt: testAttempts.bind({}) }).limitedAttempt;
    const { package: testPackage, path: test } = r.vars({
      limitedSitting: TestSession,
    }).limitedSitting;
    const { start } = r.vars({ limitedMember: TestMember }).limitedMember;

    return r
      .atom(testAttempts.bind({}), { at, child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        path: test,
        start,
      })
      .select(r.antijoin(UnlimitedMember, { package: testPackage, path: test, start }))
      .project({ at, child, package: pkg, path, stage });
  });

  /**
   * Each response snapshot of a sitting's member that takes one attempt, beside that attempt:
   * `saved` the snapshot's instant and `attempted` the attempt's, both its item session's clock. An
   * unlimited member's next attempt begins when its last ends, so it has no row.
   */
  const ClosedSnapshot = g.derivedRelation("ClosedSnapshot", (r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ closedSnapshot: ResponseSnapshot }).closedSnapshot;
    const { at: attempted } = r.vars({ closingAttempt: testAttempts.bind({}) }).closingAttempt;
    const { package: testPackage, path: test } = r.vars({
      closedSitting: TestSession,
    }).closedSitting;
    const { start } = r.vars({ closedMember: SittingMember }).closedMember;

    return r
      .atom(ResponseSnapshot, { at, child, package: pkg, path, stage })
      .atom(testAttempts.bind({}), { at: attempted, child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(SittingMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        path: test,
        start,
      })
      .select(r.antijoin(UnlimitedMember, { package: testPackage, path: test, start }))
      .project({
        attempted: attempted,
        child,
        package: pkg,
        path,
        saved: at,
        stage,
      });
  });

  /**
   * Each sitting's member that has its attempt.
   */
  const attemptedMembers = g.query("attemptedMembers", ledger.layer).rule((r) => {
    const { child, stage, package: pkg, path } = r.vars({ attempt: testAttempts.bind({}) }).attempt;

    return r
      .atom(testAttempts.bind({}), { child, package: pkg, path, stage })
      .project({ child, package: pkg, path, stage });
  });
  const AttemptedMember = g.derivedRelation("AttemptedMember", (r) => {
    const source = attemptedMembers.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Each sitting's member the candidate has been shown.
   */
  const presentedMembers = g.query("presentedMembers", ledger.layer).rule((r) => {
    const { child, stage, package: pkg, path } = r.vars({ presented: TestPresented }).presented;

    return r
      .atom(TestPresented, { child, package: pkg, path, stage })
      .project({ child, package: pkg, path, stage });
  });
  const PresentedMember = g.derivedRelation("PresentedMember", (r) => {
    const source = presentedMembers.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Each sitting's member with a save.
   */
  const savedMembers = g.query("savedMembers", ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage } = r.vars({ save: ResponseSnapshot }).save;

    return r
      .atom(ResponseSnapshot, { child, kind: "save", package: pkg, path, stage })
      .atom(TestSession, { child, stage })
      .project({ child, package: pkg, path, stage });
  });
  const SavedMember = g.derivedRelation("SavedMember", (r) => {
    const source = savedMembers.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Each sitting with an attempt of a member of a simultaneous part, by that part's place.
   */
  const simultaneousAttempts = g.query("simultaneousAttempts", ledger.layer).rule((r) => {
    const { child, stage, package: pkg, path } = r.vars({ attempt: testAttempts.bind({}) }).attempt;
    const { test, testPackage, part } = r.vars({ member: sittingMembers.bind({}) }).member;

    return r
      .atom(testAttempts.bind({}), { child, package: pkg, path, stage })
      .atom(sittingMembers.bind({}), { child, package: pkg, part, path, stage, test, testPackage })
      .atom(TestPart, {
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.value.simultaneous,
      })
      .project({ child, part, stage });
  });
  const SimultaneousAttempt = g.derivedRelation("SimultaneousAttempt", (r) => {
    const source = simultaneousAttempts.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, part: row.part, stage: row.stage })
      .project({ child: row.child, part: row.part, stage: row.stage });
  });

  /**
   * Each presented member of a simultaneous part of a sitting that has ended (its `PartEnd`).
   */
  const endedPresentations = g.query("endedPresentations", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
    } = r.vars({ presented: openPresented.bind({}) }).presented;
    const { test, testPackage, part } = r.vars({ member: sittingMembers.bind({}) }).member;

    return r
      .atom(openPresented.bind({}), { child, package: pkg, path, stage })
      .atom(sittingMembers.bind({}), { child, package: pkg, part, path, stage, test, testPackage })
      .atom(PartEnd, { child, part, stage })
      .atom(TestPart, {
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.value.simultaneous,
      })
      .project({ child, package: pkg, path, stage });
  });
  const EndedPresentation = g.derivedRelation("EndedPresentation", (r) => {
    const source = endedPresentations.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Each presented member of an individual nonlinear part of a sitting that has ended (its
   * `PartEnd`): the end ends the attempt each began when it was presented
   * (`#ledger/sitting-queries.schema.ts`, the close rule; §4.6), closed and graded in every write
   * of such an end (`#ledger/grading/writes.schema.ts` closeOf), and none leaves a member it
   * submits open past it, which no later write could close ("Ended part never saved").
   */
  const closedPresentations = g.query("closedPresentations", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
    } = r.vars({ presentedNonlinear: openPresented.bind({}) }).presentedNonlinear;
    const { test, testPackage, part } = r.vars({
      nonlinearMember: sittingMembers.bind({}),
    }).nonlinearMember;

    return r
      .atom(openPresented.bind({}), { child, package: pkg, path, stage })
      .atom(sittingMembers.bind({}), { child, package: pkg, part, path, stage, test, testPackage })
      .atom(PartEnd, { child, part, stage })
      .atom(TestPart, {
        navigation: NavigationMode.value.nonlinear,
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.value.individual,
      })
      .project({ child, package: pkg, path, stage });
  });
  const ClosedPresentation = g.derivedRelation("ClosedPresentation", (r) => {
    const source = closedPresentations.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Each member of an individual linear part the candidate moved on from: presented before a later
   * presentation of another member of the sitting. The two instants are the sitting's one clock
   * (`TestMoment`), so their order is the order the presentations were committed.
   */
  const movesOn = g.query("movesOn", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
      at,
    } = r.vars({ before: openPresented.bind({}) }).before;
    const later = r.vars({ later: openPresented.bind({}) }).later;
    const { test, testPackage, part } = r.vars({ member: sittingMembers.bind({}) }).member;

    return r
      .atom(openPresented.bind({}), { at, child, package: pkg, path, stage })
      .atom(openPresented.bind({}), {
        at: later.at,
        child,
        package: later.package,
        path: later.path,
        stage,
      })
      .select(g.lt(at, later.at))
      .select(g.or(g.ne(pkg, later.package), g.ne(path, later.path)))
      .atom(sittingMembers.bind({}), { child, package: pkg, part, path, stage, test, testPackage })
      .atom(TestPart, {
        navigation: NavigationMode.value.linear,
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.value.individual,
      })
      .project({ child, package: pkg, path, stage });
  });
  const MovedOn = g.derivedRelation("MovedOn", (r) => {
    const source = movesOn.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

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
   * "Parts in turn" (`#ledger/part-ends.schema.ts`).
   */
  const linearPreceding = g.query("linearPreceding", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
    } = r.vars({ presentedLater: openPresented.bind({}) }).presentedLater;
    const { package: testPackage, path: test } = r.vars({
      linearSitting: TestSession,
    }).linearSitting;
    const { prior } = r.vars({ shownPlace: MemberPlace }).shownPlace;
    const before = r.vars({ beforePlace: MemberPlace }).beforePlace;
    const { part } = r.vars({ laterPart: TestMember }).laterPart;

    return r
      .atom(openPresented.bind({}), { child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(MemberPlace, { child, package: pkg, path, prior, stage })
      .atom(MemberPlace, {
        child,
        package: before.package,
        path: before.path,
        place: before.place,
        stage,
      })
      .select(g.eq(before.place, prior))
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .atom(TestMember, {
        document: before.path,
        itemPackage: before.package,
        package: testPackage,
        part,
        path: test,
      })
      .atom(TestPart, {
        navigation: NavigationMode.value.linear,
        package: testPackage,
        path: test,
        start: part,
      })
      .project({ child, package: before.package, path: before.path, stage });
  });
  const LinearPreceding = g.derivedRelation("LinearPreceding", (r) => {
    const source = linearPreceding.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Each two members of a sitting placed one after the other (`MemberPlace`), the earlier's place
   * the later's prior, so a step is one key probe from either: `from` and `to` the places of their
   * item refs in the test, `section` and `next` their sections', each read from its place's own row
   * (held to the test's rows by "Placed at its item ref"), never from the test's members by
   * document.
   */
  const placeSteps = g.query("placeSteps", ledger.layer).rule((r) => {
    const {
      child,
      stage,
      package: testPackage,
      path: test,
    } = r.vars({ steppedSitting: TestSession }).steppedSitting;
    const later = r.vars({ laterPlaced: MemberPlace }).laterPlaced;
    const earlier = r.vars({ earlierPlaced: MemberPlace }).earlierPlaced;

    return r
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(MemberPlace, {
        child,
        package: later.package,
        path: later.path,
        prior: later.prior,
        ref: later.ref,
        section: later.section,
        stage,
      })
      .atom(MemberPlace, {
        child,
        package: earlier.package,
        path: earlier.path,
        place: earlier.place,
        ref: earlier.ref,
        section: earlier.section,
        stage,
      })
      .select(g.eq(earlier.place, later.prior))
      .project({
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
   * The rules of RefSteps, one per arm of its union.
   */
  const RefStepsRules = g
    .query("RefStepsRules", ledger.layer)
    .rule((r) => {
      const { child, stage, from, to, section, next } = r.vars({
        crossingStep: placeSteps.bind({}),
      }).crossingStep;
      const { earlier, earlierPackage, later, laterPackage, test, testPackage } = r.vars({
        crossingMembers: placeSteps.bind({}),
      }).crossingMembers;

      return r
        .atom(placeSteps.bind({}), {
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
        .select(g.ne(section, next))
        .project({ child, from, later, laterPackage, stage, to });
    })
    .rule((r) => {
      const { child, stage, from, to, section } = r.vars({
        sectionStep: placeSteps.bind({}),
      }).sectionStep;
      const { earlier, earlierPackage, later, laterPackage, test, testPackage } = r.vars({
        sectionMembers: placeSteps.bind({}),
      }).sectionMembers;

      return r
        .atom(placeSteps.bind({}), {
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
        .select(
          g.and(
            r.antijoin(SectionShuffle, { package: testPackage, path: test, section }),
            r.antijoin(AdaptiveSection, { package: testPackage, path: test, section }),
          ),
        )
        .project({ child, from, later, laterPackage, stage, to });
    });

  /**
   * Each step of a sitting's places ({@link placeSteps}) but between two members of one shuffling
   * section, by the places of their item refs in the test: the test's own order (§5.98: "If no
   * ordering rule is given, assume that the elements are to be ordered in the order in which they
   * are defined"). A shuffling section holds item refs alone, so its members are one run of places,
   * and a step into or out of it compares as any other.
   */
  const RefSteps = g.derivedRelation("RefSteps", (r) => {
    const source = RefStepsRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        child: row.child,
        from: row.from,
        later: row.later,
        laterPackage: row.laterPackage,
        stage: row.stage,
        to: row.to,
      })
      .project({
        child: row.child,
        from: row.from,
        later: row.later,
        laterPackage: row.laterPackage,
        stage: row.stage,
        to: row.to,
      });
  });

  /**
   * Each step of a sitting's places ({@link placeSteps}) between two members of one shuffling
   * section, by their ranks in the sitting (`ShuffleRank`): the section presents its members in
   * ascending rank (§5.98.1).
   */
  const RankSteps = g.derivedRelation("RankSteps", (r) => {
    const { child, stage, section } = r.vars({ rankedStep: placeSteps.bind({}) }).rankedStep;
    const { earlier, earlierPackage, from, later, laterPackage, test, testPackage, to } = r.vars({
      rankedMembers: placeSteps.bind({}),
    }).rankedMembers;
    const fromRank = r.vars({ earlierRank: ShuffleRank }).earlierRank;
    const toRank = r.vars({ laterRank: ShuffleRank }).laterRank;

    return r
      .atom(placeSteps.bind({}), {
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
      .atom(SectionShuffle, { package: testPackage, path: test, section })
      .atom(ShuffleRank, {
        child,
        package: earlierPackage,
        path: earlier,
        rank: fromRank.rank,
        stage,
      })
      .atom(ShuffleRank, { child, package: laterPackage, path: later, rank: toRank.rank, stage })
      .project({ child, from: fromRank.rank, later, laterPackage, stage, to: toRank.rank });
  });

  /**
   * Each place of a sitting with its sitting's test: `testPackage` and `test` the test's package
   * and path, `ref` and `section` the place's item ref and section, `package` and `path` its item's
   * package and document.
   */
  const PlacedRef = g.derivedRelation("PlacedRef", (r) => {
    const {
      child,
      stage,
      package: testPackage,
      path: test,
    } = r.vars({ placedSitting: TestSession }).placedSitting;
    const { package: pkg, path, ref, section } = r.vars({ placedRef: MemberPlace }).placedRef;

    return r
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(MemberPlace, { child, package: pkg, path, ref, section, stage })
      .project({ package: pkg, path, ref, section, test, testPackage });
  });

  /**
   * Each rank of a sitting with its sitting's test: `test` the test's path, `section` the
   * section the rank orders.
   */
  const RankedSection = g.derivedRelation("RankedSection", (r) => {
    const {
      child,
      stage,
      package: pkg,
      path: test,
    } = r.vars({ rankedSitting: TestSession }).rankedSitting;
    const { section } = r.vars({ rankedSection: ShuffleRank }).rankedSection;

    return r
      .atom(TestSession, { child, package: pkg, path: test, stage })
      .atom(ShuffleRank, { child, section, stage })
      .project({ package: pkg, section, test });
  });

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
    g.key(
      "LimitedTestAttempt_key",
      g.hidden,
      g.on(LimitedTestAttempt, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * Submitted together: a simultaneous part's attempts exist only with that part's end.
   */
  const submittedWithTheEnd = named(
    "Submitted together",
    g.inclusion(
      "SimultaneousAttempt_child_stage_part_in_PartEnd",
      g.hidden,
      g.on(SimultaneousAttempt, (x) => [x.child, x.stage, x.part]),
      g.on(PartEnd, (x) => [x.child, x.stage, x.part]),
    ),
  );

  /**
   * Submitted together: a simultaneous part's end submits every member the candidate was shown.
   */
  const endSubmitsPresented = named(
    "Submitted together",
    g.inclusion(
      "EndedPresentation_child_stage_package_path_in_AttemptedMember",
      g.hidden,
      g.on(EndedPresentation, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(AttemptedMember, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * Closed with its part: an individual nonlinear part's end submits every member of it the
   * candidate was shown.
   */
  const endClosesPresented = named(
    "Closed with its part",
    g.inclusion(
      "ClosedPresentation_child_stage_package_path_in_AttemptedMember",
      g.hidden,
      g.on(ClosedPresentation, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(AttemptedMember, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * In turn: an attempt is of a member the candidate was shown, in any part.
   */
  const attemptedWhenPresented = named(
    "In turn",
    g.inclusion(
      "AttemptedMember_child_stage_package_path_in_PresentedMember",
      g.hidden,
      g.on(AttemptedMember, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(PresentedMember, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * Shown before saved: a save is of a member the candidate was shown, in any part.
   */
  const savedWhenPresented = named(
    "Shown before saved",
    g.inclusion(
      "SavedMember_child_stage_package_path_in_PresentedMember",
      g.hidden,
      g.on(SavedMember, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(PresentedMember, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * Linear in order: in a linear part every member before a presented member was presented.
   */
  const presentedInOrder = named(
    "Linear in order",
    g.inclusion(
      "LinearPreceding_child_stage_package_path_in_PresentedMember",
      g.hidden,
      g.on(LinearPreceding, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(PresentedMember, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * In turn: an individual linear part's member the candidate moved on from has its attempt.
   */
  const movingOnSubmits = named(
    "In turn",
    g.inclusion(
      "MovedOn_child_stage_package_path_in_AttemptedMember",
      g.hidden,
      g.on(MovedOn, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(AttemptedMember, (x) => [x.child, x.stage, x.package, x.path]),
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
    g.tupleConstraint("Closed_answer_never_rewritten", g.hidden, ClosedSnapshot, (s) =>
      g.le(s.saved, s.attempted),
    ),
  );

  /**
   * Members placed: every member a sitting owes a place has it in the sitting's order, and every
   * place of a member that is no pool item is owed.
   */
  const membersPlaced = named(
    "Members placed",
    g.inclusion(
      "OwedMember_child_stage_package_path_in_MemberPlace",
      g.hidden,
      g.on(OwedMember, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(MemberPlace, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );
  const placedOwed = named(
    "Members placed",
    g.inclusion(
      "PlacedStatic_child_stage_package_path_in_OwedMember",
      g.hidden,
      g.on(PlacedStatic, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(OwedMember, (x) => [x.child, x.stage, x.package, x.path]),
    ),
  );

  /**
   * Adaptive members are presented: a pool item's place is of a member its sitting presented, so
   * with "Presented item session" (`#ledger/item-sessions.schema.ts`: a presentation is of an item
   * session, a pool item's only once placed) the write that first presents it places it.
   */
  const poolPlacedPresented = named(
    "Adaptive members are presented",
    g.inclusion(
      "PoolPlace_child_stage_package_path_in_PresentedMember",
      g.hidden,
      g.on(PoolPlace, (x) => [x.child, x.stage, x.package, x.path]),
      g.on(PresentedMember, (x) => [x.child, x.stage, x.package, x.path]),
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
    g.inclusion(
      "PlacedRef_testPackage_test_ref_package_path_in_TestMember",
      g.hidden,
      g.on(PlacedRef, (x) => [x.testPackage, x.test, x.ref, x.package, x.path]),
      g.on(TestMember, (x) => [x.package, x.path, x.start, x.itemPackage, x.document]),
    ),
  );
  const placedAtRefSection = named(
    "Placed at its item ref",
    g.inclusion(
      "PlacedRef_testPackage_test_ref_section_in_TestMember",
      g.hidden,
      g.on(PlacedRef, (x) => [x.testPackage, x.test, x.ref, x.section]),
      g.on(TestMember, (x) => [x.package, x.path, x.start, x.section]),
    ),
  );

  /**
   * Placed in order: a member placed after another is after it in the test's order, by item ref
   * outside a shuffling section, by rank within one.
   */
  const placedByRef = named(
    "Placed in order",
    g.tupleConstraint("Placed_by_ref", g.hidden, RefSteps, (p) => g.lt(p.from, p.to)),
  );
  const placedByRank = named(
    "Placed in order",
    g.tupleConstraint("Placed_by_rank", g.hidden, RankSteps, (p) => g.lt(p.from, p.to)),
  );

  /**
   * Shuffled members ranked: every member of a sitting's shuffling section has its rank in the
   * sitting.
   */
  const shuffledRanked = named(
    "Shuffled members ranked",
    g.inclusion(
      "ShuffledMember_child_stage_package_path_section_in_ShuffleRank",
      g.hidden,
      g.on(ShuffledMember, (x) => [x.child, x.stage, x.package, x.path, x.section]),
      g.on(ShuffleRank, (x) => [x.child, x.stage, x.package, x.path, x.section]),
    ),
  );

  /**
   * Ranked members only: a sitting's rank is in a section of its test that shuffles; that the
   * ranked member is a member of that section is the ledger's ("Ranked members only" in
   * `#ledger/sittings.schema.ts`: its rank's section is its place's).
   */
  const rankedOnlyShuffled = named(
    "Ranked members only",
    g.inclusion(
      "RankedSection_package_test_section_in_SectionShuffle",
      g.hidden,
      g.on(RankedSection, (x) => [x.package, x.test, x.section]),
      g.on(SectionShuffle, (x) => [x.package, x.path, x.section]),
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

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    sittingMembers,
    pastOpenSection,
    owedMembers,
    shuffledMembers,
    testAttempts,
    attemptedMembers,
    presentedMembers,
    savedMembers,
    simultaneousAttempts,
    endedPresentations,
    closedPresentations,
    movesOn,
    linearPreceding,
    placeSteps,
    RefStepsRules,
  ];

  return { PoolPlace, declarations, laws, relations } as const;
};
