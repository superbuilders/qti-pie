/**
 * A test session's laws (IMPL-TESTOP, after D2:
 * `out/grading-sql/alphatest/02-test-outcome-processing.md` §2.2), in the delivery level: rules
 * over queries of the ledger's stored relations (`#ledger.ts`, `#sittings.ts`) and pantry's test
 * views (`#test-content.ts`), each read from QTI 3.0.1's information model (`info301.txt`), its
 * class texts:
 *
 * - **Members, completely** and **Members only**: a sitting's item sessions are exactly its test's
 *   members, one per item ref, each named by the item document its ref names (IMPL-TESTS'
 *   `TestMember.document`; SV-KEY-01: an item is `(package, path)`), which no other ref of the test
 *   names, its identifier its item's (§4.1.1) and unique within the test (§4.2.1). "If no selection
 *   rules are given it must be assumed that all elements are to be selected" (Table 5.129,
 *   info:42753), and a delivered test selects nothing (`DeliveredTest`).
 * - **One attempt**: at most one attempt per member's item session, but an unlimited member's. In a
 *   simultaneous part "By definition the candidate can take one and only one attempt at each item"
 *   (the overview, info:5376, from TestPart's `submission-mode`, Table 5.159.5); in an individual
 *   part a non-adaptive item's `max-attempts` is 1 by default (Table 7.19.1), and only an item
 *   ref's own `max-attempts` 0, "no limit", lifts it (`#ledger/member-controls.ts`).
 * - **Submitted together**: in a simultaneous part, "the candidate's responses are all submitted
 *   together at the end of the qti-test-part" (TestPart's `submission-mode`, Table 5.159.5:
 *   "simultaneous ... all submitted together at the end"): every attempt of such a member has its
 *   sitting's end, and an ended sitting's every presented member has its attempt (an item session's
 *   attempt begins when it is presented, so a presented member goes to the end with one).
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
 *   presentation; a delivered test has one part, so that is its predecessor in its part. Sound
 *   while a delivered test holds no qti-selection, qti-pre-condition or qti-branch-rule
 *   (`#ledger/delivery.ts` undeliveredKinds; a pre-condition skips an item and a branch rule jumps,
 *   §2.8.3, §5.23).
 * - **Members placed** and **Placed at its item ref**: a sitting's places are exactly its members,
 *   one each, which its take writes, each place's item ref and section its member's, held by the
 *   test's own rows' keys so no law over places reads a test's members by document.
 * - **Placed from the first** and **Placed in order**: a sitting's places run from 1 with no gap, and
 *   each member placed after another is after it in the test's order: by its item ref's place, but
 *   within one shuffling section by its rank. A sitting's places are a total order of its members
 *   (One member a place), so every step in order makes them the one order its test and ranks give,
 *   each place held by its neighbour's alone, one key probe a member (its `prior`), never by a
 *   comparison of every pair.
 * - **Shuffled members ranked** and **Ranked members only**: a sitting's ranks are exactly the
 *   members of its test's shuffling sections, one each, which its take draws (§5.98.1: "If 'true'
 *   causes the order of the child elements to be randomized"; §5.98: "If no ordering rule is given,
 *   assume that the elements are to be ordered in the order in which they are defined").
 * - **Shown before saved**: a save is of a presented member, in any part. An item session is in its
 *   initial state "before the delivery has taken place" (§2.2.1), and the candidate sets or updates
 *   its response variables only in the interacting state, in which "The body must be presented to
 *   the candidate" (§2.3); so a save of a member never shown is no response the candidate gave, and
 *   is refused at its write, never admitted for the end to drop (the end submits only what was
 *   shown, `#ledger/finish.ts`).
 *
 * Every relation here is derived and stores nothing; each law reads its query at commit.
 */
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";

export const testLawsOf = (ledger: LedgerLevel) => {
  const {
    ItemRefDocument,
    ItemSession,
    MemberPlace,
    NavigationMode,
    Node,
    ResponseSnapshot,
    SectionShuffle,
    ShuffleRank,
    SubmissionMode,
    TestEnd,
    TestMember,
    TestPart,
    TestPresented,
    TestSession,
    UnlimitedMember,
  } = ledger.relations;

  /**
   * Each member of each sitting, by the item document its ref names (IMPL-TESTS'
   * `TestMember.document`, SV-KEY-01: an item is `(package, path)`): `path` the item's, `test` the
   * test's, `part` its part's start.
   */
  const sittingMembers = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path: test } = g.v(TestSession, "sitting");
    const { document, part } = g.v(TestMember, "member");

    return r
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestMember, { document, package: pkg, part, path: test })
      .find({ child, package: pkg, part, path: document, stage, test });
  });
  const SittingMember = g.derived("SittingMember", sittingMembers);

  /**
   * Each member of each sitting in a section whose ordering shuffles, by the item document its ref
   * names: `section` the section's place, `test` the test's, the members its sitting ranks
   * (`ShuffleRank`).
   */
  const shuffledMembers = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path: test } = g.v(TestSession, "shuffledSitting");
    const { document, section } = g.v(TestMember, "shuffledMember");

    return r
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestMember, { document, package: pkg, path: test, section })
      .match(SectionShuffle, { package: pkg, path: test, section })
      .find({ child, package: pkg, path: document, section, stage, test });
  });
  const ShuffledMember = g.derived("ShuffledMember", shuffledMembers);

  /**
   * Each item session of a sitting's stage, with its sitting's test: `package` and `path` the item
   * session's, `testPackage` and `test` the sitting's.
   */
  const sittingSessions = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(ItemSession, "session");
    const { package: testPackage, path: test } = g.v(TestSession, "sitting");

    return r
      .match(ItemSession, { child, package: pkg, path, stage })
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .find({ child, package: pkg, path, stage, test, testPackage });
  });
  const SittingSession = g.derived("SittingSession", sittingSessions);

  /**
   * Each attempt of a sitting's item session, with its stage.
   */
  const testAttempts = g.query(ledger).rule((r) => {
    const { child, package: pkg, path, n, at } = g.v(ResponseSnapshot, "attempt");
    const { stage } = g.v(ItemSession, "session");

    return r
      .match(ResponseSnapshot, { at, child, kind: "attempt", n, package: pkg, path })
      .match(ItemSession, { child, n, package: pkg, path, stage })
      .match(TestSession, { child, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });

  /**
   * Each attempt of a sitting's member that takes at most one: every member's but an unlimited
   * one's.
   */
  const LimitedTestAttempt = g.derived(
    "LimitedTestAttempt",
    g.query(ledger).rule((r) => {
      const { at, child, n, package: pkg, path, stage } = g.v(testAttempts, "limitedAttempt");
      const { path: test } = g.v(TestSession, "limitedSitting");
      const { start } = g.v(TestMember, "limitedMember");

      return r
        .match(testAttempts, { at, child, n, package: pkg, path, stage })
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(TestMember, { document: path, package: pkg, path: test, start })
        .where(r.not(UnlimitedMember, { package: pkg, path: test, start }))
        .find({ at, child, n, package: pkg, path, stage });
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
    const { child, package: pkg, path, n } = g.v(ResponseSnapshot, "save");
    const { stage } = g.v(ItemSession, "savedSession");

    return r
      .match(ResponseSnapshot, { child, kind: "save", n, package: pkg, path })
      .match(ItemSession, { child, n, package: pkg, path, stage })
      .match(TestSession, { child, stage })
      .find({ child, package: pkg, path, stage });
  });
  const SavedMember = g.derived("SavedMember", savedMembers);

  /**
   * Each sitting with an attempt of a member of a simultaneous part.
   */
  const simultaneousAttempts = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(testAttempts, "attempt");
    const { test, part } = g.v(sittingMembers, "member");

    return r
      .match(testAttempts, { child, package: pkg, path, stage })
      .match(sittingMembers, { child, package: pkg, part, path, stage, test })
      .match(TestPart, {
        package: pkg,
        path: test,
        start: part,
        submission: SubmissionMode.handle("simultaneous"),
      })
      .find({ child, stage });
  });
  const SimultaneousAttempt = g.derived("SimultaneousAttempt", simultaneousAttempts);

  /**
   * Each presented member of a simultaneous part of a sitting that has ended.
   */
  const endedPresentations = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(TestPresented, "presented");
    const { test, part } = g.v(sittingMembers, "member");

    return r
      .match(TestPresented, { child, package: pkg, path, stage })
      .match(TestEnd, { child, stage })
      .match(sittingMembers, { child, package: pkg, part, path, stage, test })
      .match(TestPart, {
        package: pkg,
        path: test,
        start: part,
        submission: SubmissionMode.handle("simultaneous"),
      })
      .find({ child, package: pkg, path, stage });
  });
  const EndedPresentation = g.derived("EndedPresentation", endedPresentations);

  /**
   * Each member of an individual linear part the candidate moved on from: presented before a later
   * presentation of another member of the sitting. The two instants are the sitting's one clock
   * (`TestMoment`), so their order is the order the presentations were committed.
   */
  const movesOn = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path, at } = g.v(TestPresented, "before");
    const later = g.v(TestPresented, "later");
    const { test, part } = g.v(sittingMembers, "member");

    return r
      .match(TestPresented, { at, child, package: pkg, path, stage })
      .match(TestPresented, {
        at: later.at,
        child,
        package: later.package,
        path: later.path,
        stage,
      })
      .where(r.lt(at, later.at))
      .where(r.or([r.ne(pkg, later.package), r.ne(path, later.path)]))
      .match(sittingMembers, { child, package: pkg, part, path, stage, test })
      .match(TestPart, {
        navigation: NavigationMode.handle("linear"),
        package: pkg,
        path: test,
        start: part,
        submission: SubmissionMode.handle("individual"),
      })
      .find({ child, package: pkg, path, stage });
  });
  const MovedOn = g.derived("MovedOn", movesOn);

  /**
   * Each member of a linear sitting placed just before a presented member, by its item document:
   * the member whose place (`MemberPlace`) is the presented member's prior. Every presented
   * member's predecessor presented is every member before it presented, each in turn back to the
   * first, so one probe a presentation states the law. A delivered test has one part, and selects,
   * skips and branches nothing (`#ledger/delivery.ts` undeliveredTests, undeliveredKinds), so a
   * test whose part is linear holds every member in it, and the law reads the test's part and two
   * places, never the test's members.
   */
  const linearPreceding = g.query(ledger).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(TestPresented, "presentedLater");
    const { path: test } = g.v(TestSession, "linearSitting");
    const { prior } = g.v(MemberPlace, "shownPlace");
    const before = g.v(MemberPlace, "beforePlace");

    return r
      .match(TestPresented, { child, package: pkg, path, stage })
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(TestPart, { navigation: NavigationMode.handle("linear"), package: pkg, path: test })
      .match(MemberPlace, { child, package: pkg, path, prior, stage })
      .match(MemberPlace, { child, package: pkg, path: before.path, place: before.place, stage })
      .where(r.eq(g.Type.base(before.place), prior))
      .find({ child, package: pkg, path: before.path, stage });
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
    const { child, stage, package: pkg, path: test } = g.v(TestSession, "steppedSitting");
    const later = g.v(MemberPlace, "laterPlaced");
    const earlier = g.v(MemberPlace, "earlierPlaced");

    return r
      .match(TestSession, { child, package: pkg, path: test, stage })
      .match(MemberPlace, {
        child,
        package: pkg,
        path: later.path,
        prior: later.prior,
        ref: later.ref,
        section: later.section,
        stage,
      })
      .match(MemberPlace, {
        child,
        package: pkg,
        path: earlier.path,
        place: earlier.place,
        ref: earlier.ref,
        section: earlier.section,
        stage,
      })
      .where(r.eq(g.Type.base(earlier.place), later.prior))
      .find({
        child,
        earlier: earlier.path,
        from: earlier.ref,
        later: later.path,
        next: later.section,
        package: pkg,
        section: earlier.section,
        stage,
        test,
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
        const { earlier, later, package: pkg, test } = g.v(placeSteps, "crossingMembers");

        return r
          .match(placeSteps, {
            child,
            earlier,
            from,
            later,
            next,
            package: pkg,
            section,
            stage,
            test,
            to,
          })
          .where(r.ne(section, next))
          .find({ child, from, later, stage, to });
      })
      .rule((r) => {
        const { child, stage, from, to, section } = g.v(placeSteps, "sectionStep");
        const { earlier, later, package: pkg, test } = g.v(placeSteps, "sectionMembers");

        return r
          .match(placeSteps, {
            child,
            earlier,
            from,
            later,
            next: section,
            package: pkg,
            section,
            stage,
            test,
            to,
          })
          .where(r.not(SectionShuffle, { package: pkg, path: test, section }))
          .find({ child, from, later, stage, to });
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
      const { earlier, from, later, package: pkg, test, to } = g.v(placeSteps, "rankedMembers");
      const fromRank = g.v(ShuffleRank, "earlierRank");
      const toRank = g.v(ShuffleRank, "laterRank");

      return r
        .match(placeSteps, {
          child,
          earlier,
          from,
          later,
          next: section,
          package: pkg,
          section,
          stage,
          test,
          to,
        })
        .match(SectionShuffle, { package: pkg, path: test, section })
        .match(ShuffleRank, { child, package: pkg, path: earlier, rank: fromRank.rank, stage })
        .match(ShuffleRank, { child, package: pkg, path: later, rank: toRank.rank, stage })
        .find({ child, from: fromRank.rank, later, stage, to: toRank.rank });
    }),
  );

  /**
   * Each place of a sitting with its sitting's test: `test` the test's path, `ref` and `section`
   * the place's item ref and section, `path` its item document.
   */
  const PlacedRef = g.derived(
    "PlacedRef",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path: test } = g.v(TestSession, "placedSitting");
      const { path, ref, section } = g.v(MemberPlace, "placedRef");

      return r
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(MemberPlace, { child, package: pkg, path, ref, section, stage })
        .find({ package: pkg, path, ref, section, test });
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
        .match(ShuffleRank, { child, package: pkg, section, stage })
        .find({ package: pkg, section, test });
    }),
  );

  const relations = [
    SittingMember,
    ShuffledMember,
    SittingSession,
    LimitedTestAttempt,
    AttemptedMember,
    PresentedMember,
    SavedMember,
    SimultaneousAttempt,
    EndedPresentation,
    MovedOn,
    LinearPreceding,
    RefSteps,
    RankSteps,
    PlacedRef,
    RankedSection,
  ] as const;

  /**
   * Members, completely: every member of a sitting's test has its item session in the sitting's
   * stage.
   */
  const membersCompletely = named(
    "Members, completely",
    g.contained(
      g.on(SittingMember, "child", "stage", "package", "path"),
      g.on(ItemSession, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Members only, its package: every item session of a sitting's stage is in its test's package.
   */
  const memberPackage = named(
    "Members only, its package",
    g.check("MemberPackage", SittingSession, (s) => s.eq(s.package, s.testPackage)),
  );

  /**
   * Members only: every item session of a sitting's stage is of a member of its test.
   */
  const membersOnly = named(
    "Members only",
    g.contained(
      g.on(SittingSession, "package", "test", "path"),
      g.on(TestMember, "package", "path", "document"),
    ),
  );

  /**
   * One attempt: at most one attempt per member's item session, an unlimited member's aside.
   */
  const oneAttempt = named(
    "One attempt",
    g.key(g.on(LimitedTestAttempt, "child", "package", "path", "n")),
  );

  /**
   * Submitted together: a simultaneous part's attempts exist only with its sitting's end.
   */
  const submittedWithTheEnd = named(
    "Submitted together",
    g.contained(g.on(SimultaneousAttempt, "child", "stage"), g.on(TestEnd, "child", "stage")),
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
   * Members placed: every member of a sitting has its place in the sitting's order.
   */
  const membersPlaced = named(
    "Members placed",
    g.contained(
      g.on(SittingMember, "child", "stage", "package", "path"),
      g.on(MemberPlace, "child", "stage", "package", "path"),
    ),
  );

  /**
   * Placed at its item ref: a sitting's place is of an item ref of its test, `ref`, whose item
   * document is the place's and whose section is `section` (pantry's ItemRefDocument and Node, each
   * by its key, the item ref's element), so a place is of a member of its test, and its `ref` and
   * `section` are its member's, one key probe each.
   */
  const placedAtRefDocument = named(
    "Placed at its item ref",
    g.contained(
      g.on(PlacedRef, "package", "test", "ref", "path"),
      g.on(ItemRefDocument, "package", "path", "start", "target"),
    ),
  );
  const placedAtRefSection = named(
    "Placed at its item ref",
    g.contained(
      g.on(PlacedRef, "package", "test", "ref", "section"),
      g.on(Node, "package", "path", "start", "parent"),
    ),
  );

  /**
   * Placed in order: a member placed after another is after it in the test's order, by item ref
   * outside a shuffling section, by rank within one.
   */
  const placedByRef = named(
    "Placed in order",
    g.check("Placed_by_ref", RefSteps, (p) => p.lt(p.from, p.to)),
  );
  const placedByRank = named(
    "Placed in order",
    g.check("Placed_by_rank", RankSteps, (p) => p.lt(p.from, p.to)),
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
    membersCompletely,
    membersPlaced,
    placedAtRefDocument,
    placedAtRefSection,
    placedByRef,
    placedByRank,
    shuffledRanked,
    rankedOnlyShuffled,
    memberPackage,
    membersOnly,
    oneAttempt,
    submittedWithTheEnd,
    endSubmitsPresented,
    attemptedWhenPresented,
    movingOnSubmits,
    savedWhenPresented,
    presentedInOrder,
  ] as const;

  return { laws, relations } as const;
};
