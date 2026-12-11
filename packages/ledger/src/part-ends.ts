/**
 * A sitting's test parts in turn, in the delivery level: what each part's end (`PartEnd`,
 * `#ledger/sittings.ts`) means for its sitting and its members, each read from QTI 3.0.1's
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
 *   ended, which takes no attempt and no save after it (`#ledger/session-control.ts`
 *   ItemSessionOpen).
 *
 * Each law is one or two key probes a write: a member's part by `(package, path, document)`, then a
 * part's end by `(child, stage, part)`, and the part before it by `(package, path, part)`.
 */
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";

/**
 * The item sessions of a sitting's members whose part has ended, by the item session's key: the
 * member's item ref's part (`TestMember.part`) holds a `PartEnd` in the sitting. A query, so each
 * reader of the ledger level matches it in its own rules.
 *
 * @param ledger - The Ledger level.
 * @returns The query.
 */
export const endedMembersOf = (ledger: LedgerLevel) => {
  const { ItemSession, PartEnd, TestMember, TestSession } = ledger.relations;

  return g.query(ledger).rule((r) => {
    const { child, package: pkg, path, stage } = g.v(ItemSession, "endedSession");
    const { package: testPackage, path: test } = g.v(TestSession, "endedSitting");
    const { part } = g.v(TestMember, "endedMember");

    return r
      .match(ItemSession, { child, package: pkg, path, stage })
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .match(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .match(PartEnd, { child, part, stage })
      .find({ child, package: pkg, path, stage });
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
export const openPresentationsOf = (ledger: LedgerLevel) => {
  const { PartEnd, TestMember, TestPresented, TestSession } = ledger.relations;

  return g
    .query(ledger)
    .rule((r) => {
      const { child, stage, package: pkg, path, at, k } = g.v(TestPresented, "openUnended");
      const { package: testPackage, path: test } = g.v(TestSession, "openUnendedSitting");
      const { part } = g.v(TestMember, "openUnendedMember");

      return r
        .match(TestPresented, { at, child, k, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .where(r.not(PartEnd, { child, part, stage }))
        .find({ at, child, k, package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, at, k } = g.v(TestPresented, "openBefore");
      const { package: testPackage, path: test } = g.v(TestSession, "openBeforeSitting");
      const { part } = g.v(TestMember, "openBeforeMember");
      const { at: ended } = g.v(PartEnd, "openBeforeEnd");

      return r
        .match(TestPresented, { at, child, k, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .match(PartEnd, { at: ended, child, part, stage })
        .where(g.Logic.lt(at, ended))
        .find({ at, child, k, package: pkg, path, stage });
    });
};

/**
 * The Delivery level's relations of a sitting's parts and their ends, and the laws over them, for
 * the level to spread.
 *
 * @param ledger - The Ledger level.
 * @returns The derived relations and their laws, and the query of each sitting's end
 *   (`sittingEnds`) for the level's relations to read.
 */
export const partEndsOf = (ledger: LedgerLevel) => {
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
  const partPlaces = g.query(ledger).rule((r) => {
    const { package: pkg, path, start } = g.v(TestPart, "partPlace");

    return r.match(TestPart, { package: pkg, path, start }).find({ package: pkg, path, start });
  });
  const priorParts = g.query(ledger).rule((r) => {
    const { package: pkg, path, start: part } = g.v(partPlaces, "laterPart");
    const { start: before } = g.v(partPlaces, "earlierPart");

    return r
      .match(partPlaces, { package: pkg, path, start: part })
      .match(partPlaces, { package: pkg, path, start: before })
      .where(g.Logic.lt(before, part))
      .find({ package: pkg, part, path, prior: r.max(before) });
  });

  /**
   * Each test's last part, by its place: the part no part follows.
   */
  const finalParts = g.query(ledger).rule((r) => {
    const { package: pkg, path, start: part } = g.v(TestPart, "finalPart");

    return r
      .match(TestPart, { package: pkg, path, start: part })
      .where(r.not(priorParts, { package: pkg, path, prior: part }))
      .find({ package: pkg, part, path });
  });

  /**
   * Each sitting's end: the end of its test's last part ({@link finalParts}), at its instant, in
   * its candidate session `k` and by whom (`by`). Derived, never stored: a test of one part has one
   * `PartEnd`, its sitting's end. The query every relation of the level reads; {@link SittingEnd}
   * is its relation, which the programs and readers above the level read.
   */
  const sittingEnds = g.query(ledger).rule((r) => {
    const { child, stage, part, at, by, k } = g.v(PartEnd, "lastEnd");
    const { package: pkg, path } = g.v(TestSession, "endedSitting");

    return r
      .match(PartEnd, { at, by, child, k, part, stage })
      .match(TestSession, { child, package: pkg, path, stage })
      .match(finalParts, { package: pkg, part, path })
      .find({ at, by, child, k, stage });
  });

  /**
   * {@link sittingEnds} as a relation of the Delivery level.
   */
  const SittingEnd = g.derived("SittingEnd", sittingEnds);

  /**
   * {@link priorParts} as a relation of the Delivery level: the part after an ended one, where a
   * resumption enters (`#ledger/sitting-programs.ts` lastEntries).
   */
  const PriorPart = g.derived("PriorPart", priorParts);

  /**
   * Each part's end with its sitting's test: `test` the test's path, `part` the part's place.
   */
  const EndedPart = g.derived(
    "EndedPart",
    g.query(ledger).rule((r) => {
      const { child, stage, part } = g.v(PartEnd, "endedPart");
      const { package: pkg, path: test } = g.v(TestSession, "endedTest");

      return r
        .match(PartEnd, { child, part, stage })
        .match(TestSession, { child, package: pkg, path: test, stage })
        .find({ package: pkg, part, test });
    }),
  );

  /**
   * Each presentation of a member of a part after the first, by its sitting, with the place of the
   * part before the member's (`part`): what "Parts in turn" holds ended.
   */
  const PresentedPrior = g.derived(
    "PresentedPrior",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestPresented, "presentedInPart");
      const { package: testPackage, path: test } = g.v(TestSession, "presentedSitting");
      const { part } = g.v(TestMember, "presentedMember");
      const { prior } = g.v(priorParts, "presentedPrior");

      return r
        .match(TestPresented, { child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .match(priorParts, { package: testPackage, part, path: test, prior })
        .find({ child, part: prior, stage });
    }),
  );

  /**
   * Each end of a part after the first, by its sitting, with the place of the part before it
   * (`part`): what "Ends in turn" holds ended.
   */
  const EndedPrior = g.derived(
    "EndedPrior",
    g.query(ledger).rule((r) => {
      const { child, stage, part } = g.v(PartEnd, "endedLater");
      const { package: pkg, path: test } = g.v(TestSession, "endedLaterSitting");
      const { prior } = g.v(priorParts, "endedPrior");

      return r
        .match(PartEnd, { child, part, stage })
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(priorParts, { package: pkg, part, path: test, prior })
        .find({ child, part: prior, stage });
    }),
  );

  /**
   * Each presentation of a member of a part that has ended, beside that end: `presented` the
   * presentation's instant, `ended` the end's, each of the sitting's one clock.
   */
  const PartPresentation = g.derived(
    "PartPresentation",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(TestPresented, "presentedEnded");
      const { package: testPackage, path: test } = g.v(TestSession, "presentedEndedSitting");
      const { part } = g.v(TestMember, "presentedEndedMember");
      const { at: ended } = g.v(PartEnd, "presentedEnd");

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
        .match(PartEnd, { at: ended, child, part, stage })
        .find({ child, ended, presented: at, stage });
    }),
  );

  /**
   * Each response snapshot of a member of a part that has ended, a save or an attempt, beside that
   * end: `saved` the snapshot's instant, its item session's clock, and `ended` the end's, the
   * sitting's, compared as readings of the one database clock.
   */
  const PartSnapshot = g.derived(
    "PartSnapshot",
    g.query(ledger).rule((r) => {
      const { child, package: pkg, path, stage, at } = g.v(ResponseSnapshot, "partSnapshot");
      const { package: testPackage, path: test } = g.v(TestSession, "partSnapshotSitting");
      const { part } = g.v(TestMember, "partSnapshotMember");
      const { at: ended } = g.v(PartEnd, "partSnapshotEnd");

      return r
        .match(ResponseSnapshot, { at, child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .match(PartEnd, { at: ended, child, part, stage })
        .find({
          child,
          ended: g.Type.base(ended),
          package: pkg,
          path,
          saved: g.Type.base(at),
          stage,
        });
    }),
  );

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
      g.contained(
        g.on(EndedPart, "package", "test", "part"),
        g.on(TestPart, "package", "path", "start"),
      ),
    ),
    named(
      "Parts in turn",
      g.contained(
        g.on(PresentedPrior, "child", "stage", "part"),
        g.on(PartEnd, "child", "stage", "part"),
      ),
    ),
    named(
      "Ends in turn",
      g.contained(
        g.on(EndedPrior, "child", "stage", "part"),
        g.on(PartEnd, "child", "stage", "part"),
      ),
    ),
    named(
      "Ended part never presented",
      g.check("Ended_part_never_presented", PartPresentation, (p) =>
        g.Logic.lt(p.presented, p.ended),
      ),
    ),
    named(
      "Ended part never saved",
      g.check("Ended_part_never_saved", PartSnapshot, (p) => g.Logic.le(p.saved, p.ended)),
    ),
    named(
      "Final after the end",
      g.contained(g.on(SittingFinal, "child", "stage"), g.on(SittingEnd, "child", "stage")),
    ),
    named(
      "Run after the end",
      g.contained(g.on(TestOutcomeRun, "child", "stage"), g.on(SittingEnd, "child", "stage")),
    ),
  ] as const;

  return { laws, priorParts, relations, sittingEnds } as const;
};
