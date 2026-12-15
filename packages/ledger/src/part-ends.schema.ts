/**
 * A sitting's test parts in turn, in the delivery level: what each part's end (`PartEnd`,
 * `#ledger/sittings.schema.ts`) means for its sitting and its members, each read from QTI 3.0.1's
 * information model (`info301.txt`), its normative clauses:
 *
 * - **One sequence** (§5.98, Ordering, the XSD's `OrderingDType` annotation): "The sequence starts
 *   with the first item of the first section of the first test part and continues through to the
 *   last item of the last section of the last test part. This sequence is constant throughout the
 *   test." A delivered test holds no pre-condition and no branch rule (`#ledger/delivery.ts`
 *   undeliveredKinds; §5.159.7), so its parts are taken in document order: **Parts in turn**, a
 *   presentation of a member of a part has the end of the part before it, and **Ends in turn**, a
 *   part's end has the end of the part before it. A forced end writes every remaining part's end,
 *   in order, at its one instant, so the law is a containment, never a strict order of instants.
 * - **The sitting's end** (`SittingEnd`): the end of its test's last part, derived, never stored. A
 *   test of one part has one end, its sitting's. Its outcomes turn final only after it (**Final
 *   after the end**), and its test's outcome processing runs only after it (**Run after the end**):
 *   run after every submission (§5.102), it resets the test's outcomes to their defaults each time,
 *   so while a delivered test holds no test feedback, pre-condition or branch rule that reads them
 *   mid-test, its one run at the sitting's end leaves the same values.
 * - **An ended part is closed** (§5.79, ItemBody: in the closed or review state "the interactions
 *   must be disabled so as to prevent the candidate from setting or updating the values of the
 *   associated response variables"; §7.19.3, allow-review false: "the candidate can not review the
 *   qti-item-body or their responses once they have submitted their last attempt"): **Ended part
 *   never presented**, every presentation of a member of a part (its item session entering the
 *   interacting state) before the part's end, and **Ended part never saved**, every response
 *   snapshot of a member of a part at or before it, the close's own attempt stamped with it. A
 *   review is no presentation: it shows the closed session read-only, and allow-review false
 *   withholds it (`#ledger/served-item.ts` reviewShowsOf).
 * - **Each member's part's end** ({@link endedMembersOf}): an item session of a member whose part has
 *   ended, which takes no attempt and no save after it (`#ledger/session-control.schema.ts`
 *   ItemSessionOpen).
 *
 * Each law is one or two key probes a write: a member's part by `(package, path, document)`, then a
 * part's end by `(child, stage, part)`, and the part before it by `(package, path, part)`.
 */
import * as g from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts";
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
 * The item sessions of a sitting's members whose part has ended, by the item session's key: the
 * member's item ref's part (`TestMember.part`) holds a `PartEnd` in the sitting. A query, so each
 * reader of the ledger level matches it in its own rules.
 *
 * @param ledger - The Ledger level.
 * @returns The query.
 */
export const endedMembersOf = <const Root extends string, const Learner extends AnyLearnerBinding>(
  queryName: string,
  ledger: SessionsLevel<Root, Learner>,
) => {
  const { ItemSession, PartEnd, TestMember, TestSession } = ledger.relations;

  return g.query(queryName, ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage } = r.vars({ endedSession: ItemSession }).endedSession;
    const { package: testPackage, path: test } = r.vars({ endedSitting: TestSession }).endedSitting;
    const { part } = r.vars({ endedMember: TestMember }).endedMember;

    return r
      .atom(ItemSession, { child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .atom(PartEnd, { child, part, stage })
      .project({ child, package: pkg, path, stage });
  });
};

/**
 * Each presentation of a sitting's member made while its part was open: its part has no end, or an
 * end after it. A presentation after its part's end is refused by "Ended part never presented"
 * alone, so every other law over presentations reads these, and none of them reads a presentation
 * that law refuses: one refusal per state (two reds of one cause, t5139 and t5192, 2026-11-28). A
 * query, so each reader of the ledger level matches it in its own rules.
 *
 * @param ledger - The Ledger level.
 * @returns The query, by the presentation's key and its member's item document.
 */
export const openPresentationsOf = <
  const Root extends string,
  const Learner extends AnyLearnerBinding,
>(
  queryName: string,
  ledger: SessionsLevel<Root, Learner>,
) => {
  const { PartEnd, TestMember, TestPresented, TestSession } = ledger.relations;

  return g
    .query(queryName, ledger.layer)
    .rule((r) => {
      const {
        child,
        stage,
        package: pkg,
        path,
        at,
        k,
      } = r.vars({ openUnended: TestPresented }).openUnended;
      const { package: testPackage, path: test } = r.vars({
        openUnendedSitting: TestSession,
      }).openUnendedSitting;
      const { part } = r.vars({ openUnendedMember: TestMember }).openUnendedMember;

      return r
        .atom(TestPresented, { at, child, k, package: pkg, path, stage })
        .atom(TestSession, { child, package: testPackage, path: test, stage })
        .atom(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .select(r.antijoin(PartEnd, { child, part, stage }))
        .project({ at, child, k, package: pkg, path, stage });
    })
    .rule((r) => {
      const {
        child,
        stage,
        package: pkg,
        path,
        at,
        k,
      } = r.vars({ openBefore: TestPresented }).openBefore;
      const { package: testPackage, path: test } = r.vars({
        openBeforeSitting: TestSession,
      }).openBeforeSitting;
      const { part } = r.vars({ openBeforeMember: TestMember }).openBeforeMember;
      const { at: ended } = r.vars({ openBeforeEnd: PartEnd }).openBeforeEnd;

      return r
        .atom(TestPresented, { at, child, k, package: pkg, path, stage })
        .atom(TestSession, { child, package: testPackage, path: test, stage })
        .atom(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .atom(PartEnd, { at: ended, child, part, stage })
        .select(g.lt(at, ended))
        .project({ at, child, k, package: pkg, path, stage });
    });
};

/**
 * The Delivery level's relations of a sitting's parts and their ends, and the laws over them, for
 * the level to spread.
 *
 * @param ledger - The Ledger level.
 * @returns The derived relations and their laws, and the query of each sitting's end
 *   (`sittingEnds`) for the level's relations to read, and every query built here (`declarations`).
 */
export const partEndsOf = <const Root extends string, const Learner extends AnyLearnerBinding>(
  ledger: SessionsLevel<Root, Learner>,
) => {
  const {
    PartEnd,
    ResponseSnapshot,
    SittingFinal,
    TestMember,
    TestOutcomeRun,
    TestPart,
    TestPresented,
    TestSession,
  } = ledger.relations;

  /**
   * Each part of a test but its first, by its place, `part`, beside the place of the part just
   * before it, `prior`: the greatest place of a part of the test before it (§5.98, one sequence in
   * document order), over the parts' places as distinct values, which the fold reads once each.
   * A query, as every relation here reads it: a derived relation of a level reads none of its own
   * level's.
   */
  const partPlaces = g.query("partPlaces", ledger.layer).rule((r) => {
    const { package: pkg, path, start } = r.vars({ partPlace: TestPart }).partPlace;

    return r.atom(TestPart, { package: pkg, path, start }).project({ package: pkg, path, start });
  });
  const priorParts = g.query("priorParts", ledger.layer).rule((r) => {
    const {
      package: pkg,
      path,
      start: part,
    } = r.vars({ laterPart: partPlaces.bind({}) }).laterPart;
    const { start: before } = r.vars({ earlierPart: partPlaces.bind({}) }).earlierPart;

    return r
      .atom(partPlaces.bind({}), { package: pkg, path, start: part })
      .atom(partPlaces.bind({}), { package: pkg, path, start: before })
      .select(g.lt(before, part))
      .project({ package: pkg, part, path, prior: r.max(before) });
  });

  /**
   * Each test's last part, by its place: the part no part follows.
   */
  const finalParts = g.query("finalParts", ledger.layer).rule((r) => {
    const { package: pkg, path, start: part } = r.vars({ finalPart: TestPart }).finalPart;

    return r
      .atom(TestPart, { package: pkg, path, start: part })
      .select(r.antijoin(priorParts.bind({}), { package: pkg, path, prior: part }))
      .project({ package: pkg, part, path });
  });

  /**
   * Each sitting's end: the end of its test's last part ({@link finalParts}), at its instant, in
   * its candidate session `k` and by whom (`by`). Derived, never stored: a test of one part has one
   * `PartEnd`, its sitting's end. The query every relation of the level reads; {@link SittingEnd}
   * is its relation, which the programs and readers above the level read.
   */
  const sittingEnds = g.query("sittingEnds", ledger.layer).rule((r) => {
    const { child, stage, part, at, by, k } = r.vars({ lastEnd: PartEnd }).lastEnd;
    const { package: pkg, path } = r.vars({ endedSitting: TestSession }).endedSitting;

    return r
      .atom(PartEnd, { at, by, child, k, part, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(finalParts.bind({}), { package: pkg, part, path })
      .project({ at, by, child, k, stage });
  });

  /**
   * {@link sittingEnds} as a relation of the Delivery level.
   */
  const SittingEnd = g.derivedRelation("SittingEnd", (r) => {
    const source = sittingEnds.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { at: row.at, by: row.by, child: row.child, k: row.k, stage: row.stage })
      .project({ at: row.at, by: row.by, child: row.child, k: row.k, stage: row.stage });
  });

  /**
   * {@link priorParts} as a relation of the Delivery level: the part after an ended one, where a
   * resumption enters (`#ledger/sitting-programs.schema.ts` lastEntries).
   */
  const PriorPart = g.derivedRelation("PriorPart", (r) => {
    const source = priorParts.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { package: row.package, part: row.part, path: row.path, prior: row.prior })
      .project({ package: row.package, part: row.part, path: row.path, prior: row.prior });
  });

  /**
   * Each part's end with its sitting's test: `test` the test's path, `part` the part's place.
   */
  const EndedPart = g.derivedRelation("EndedPart", (r) => {
    const { child, stage, part } = r.vars({ endedPart: PartEnd }).endedPart;
    const { package: pkg, path: test } = r.vars({ endedTest: TestSession }).endedTest;

    return r
      .atom(PartEnd, { child, part, stage })
      .atom(TestSession, { child, package: pkg, path: test, stage })
      .project({ package: pkg, part, test });
  });

  /**
   * Each presentation of a member of a part after the first, by its sitting, with the place of the
   * part before the member's (`part`): what "Parts in turn" holds ended.
   */
  const PresentedPrior = g.derivedRelation("PresentedPrior", (r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
    } = r.vars({ presentedInPart: TestPresented }).presentedInPart;
    const { package: testPackage, path: test } = r.vars({
      presentedSitting: TestSession,
    }).presentedSitting;
    const { part } = r.vars({ presentedMember: TestMember }).presentedMember;
    const { prior } = r.vars({ presentedPrior: priorParts.bind({}) }).presentedPrior;

    return r
      .atom(TestPresented, { child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .atom(priorParts.bind({}), { package: testPackage, part, path: test, prior })
      .project({ child, part: prior, stage });
  });

  /**
   * Each end of a part after the first, by its sitting, with the place of the part before it
   * (`part`): what "Ends in turn" holds ended.
   */
  const EndedPrior = g.derivedRelation("EndedPrior", (r) => {
    const { child, stage, part } = r.vars({ endedLater: PartEnd }).endedLater;
    const { package: pkg, path: test } = r.vars({
      endedLaterSitting: TestSession,
    }).endedLaterSitting;
    const { prior } = r.vars({ endedPrior: priorParts.bind({}) }).endedPrior;

    return r
      .atom(PartEnd, { child, part, stage })
      .atom(TestSession, { child, package: pkg, path: test, stage })
      .atom(priorParts.bind({}), { package: pkg, part, path: test, prior })
      .project({ child, part: prior, stage });
  });

  /**
   * Each presentation of a member of a part that has ended, beside that end: `presented` the
   * presentation's instant, `ended` the end's, each of the sitting's one clock.
   */
  const PartPresentation = g.derivedRelation("PartPresentation", (r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
      at,
    } = r.vars({ presentedEnded: TestPresented }).presentedEnded;
    const { package: testPackage, path: test } = r.vars({
      presentedEndedSitting: TestSession,
    }).presentedEndedSitting;
    const { part } = r.vars({ presentedEndedMember: TestMember }).presentedEndedMember;
    const { at: ended } = r.vars({ presentedEnd: PartEnd }).presentedEnd;

    return r
      .atom(TestPresented, { at, child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .atom(PartEnd, { at: ended, child, part, stage })
      .project({ child, ended, presented: at, stage });
  });

  /**
   * Each response snapshot of a member of a part that has ended, a save or an attempt, beside that
   * end: `saved` the snapshot's instant, its item session's clock, and `ended` the end's, the
   * sitting's, compared as readings of the one database clock.
   */
  const PartSnapshot = g.derivedRelation("PartSnapshot", (r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ partSnapshot: ResponseSnapshot }).partSnapshot;
    const { package: testPackage, path: test } = r.vars({
      partSnapshotSitting: TestSession,
    }).partSnapshotSitting;
    const { part } = r.vars({ partSnapshotMember: TestMember }).partSnapshotMember;
    const { at: ended } = r.vars({ partSnapshotEnd: PartEnd }).partSnapshotEnd;

    return r
      .atom(ResponseSnapshot, { at, child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .atom(PartEnd, { at: ended, child, part, stage })
      .project({
        child,
        ended: ended,
        package: pkg,
        path,
        saved: at,
        stage,
      });
  });

  const relations = [
    PriorPart,
    SittingEnd,
    EndedPart,
    PresentedPrior,
    EndedPrior,
    PartPresentation,
    PartSnapshot,
  ] as const;

  const laws = [
    named(
      "Part of its test",
      g.inclusion(
        "EndedPart_package_test_part_in_TestPart_package_path_start",
        g.hidden,
        g.on(EndedPart, (x) => [x.package, x.test, x.part]),
        g.on(TestPart, (x) => [x.package, x.path, x.start]),
      ),
    ),
    named(
      "Parts in turn",
      g.inclusion(
        "PresentedPrior_child_stage_part_in_PartEnd_child_stage_part",
        g.hidden,
        g.on(PresentedPrior, (x) => [x.child, x.stage, x.part]),
        g.on(PartEnd, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Ends in turn",
      g.inclusion(
        "EndedPrior_child_stage_part_in_PartEnd_child_stage_part",
        g.hidden,
        g.on(EndedPrior, (x) => [x.child, x.stage, x.part]),
        g.on(PartEnd, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Ended part never presented",
      g.tupleConstraint("Ended_part_never_presented", g.hidden, PartPresentation, (p) =>
        g.lt(p.presented, p.ended),
      ),
    ),
    named(
      "Ended part never saved",
      g.tupleConstraint("Ended_part_never_saved", g.hidden, PartSnapshot, (p) =>
        g.le(p.saved, p.ended),
      ),
    ),
    named(
      "Final after the end",
      g.inclusion(
        "SittingFinal_child_stage_in_SittingEnd_child_stage",
        g.hidden,
        g.on(SittingFinal, (x) => [x.child, x.stage]),
        g.on(SittingEnd, (x) => [x.child, x.stage]),
      ),
    ),
    named(
      "Run after the end",
      g.inclusion(
        "TestOutcomeRun_child_stage_in_SittingEnd_child_stage",
        g.hidden,
        g.on(TestOutcomeRun, (x) => [x.child, x.stage]),
        g.on(SittingEnd, (x) => [x.child, x.stage]),
      ),
    ),
  ] as const;

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    partPlaces,
    priorParts,
    finalParts,
    sittingEnds,
  ];

  return { declarations, laws, priorParts, relations, sittingEnds } as const;
};
