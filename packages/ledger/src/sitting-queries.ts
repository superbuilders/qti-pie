/**
 * The sitting queries of a part's end and its close (`#ledger/grading/writes.ts` closeOf) and
 * of the sitting programs (`#ledger/sitting-programs.ts`): each over the call's subject sittings,
 * the `sittings` relation parameter ({@link sittingHeading}), which a rule that reads one passes on
 * to it as its own and a program binds once, to its caller's sittings (`ChangeSet.bind`): an
 * application's own query, or the sitting of the item session a call names ({@link
 * sittingOfSessionOf}).
 */
import * as g from "@bjornpagen/grizzle";
import { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { DecisionSeed, LearnerId, SittingKey } from "#ledger/keys.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";

/**
 * The ledger's subject sittings, the `sittings` relation parameter every sitting builder reads: a
 * sitting by its key, the learner and the stage that holds it (TestSession's for a test,
 * ItemSession's for an item's stage). Each application binds it once per program to its own query;
 * a write that names an item session binds it to {@link sittingOfSessionOf}.
 */
export const sittingHeading = { child: LearnerId, stage: SittingKey } as const;

/**
 * The take's sittings, the `taken` relation parameter its writes read
 * (`#ledger/sitting-programs.ts` take): a sitting an application's decision made, by its key
 * ({@link sittingHeading}), its test, the package and the path TestSession names it by, and its
 * decision's seed, which its item sessions' seeds derive from. The application binds it once, to
 * its query of what its decision wrote, for the take and its own writes of the same sittings alike.
 */
export const takenHeading = {
  ...sittingHeading,
  package: PackageName,
  path: EntryPath,
  seed: DecisionSeed,
} as const;

/**
 * Each of the call's sittings with its standing (`SittingStanding`): `unstarted` before its first
 * candidate session, `open` in one, `suspended` between two, `ended` once its last part has ended
 * (`SittingEnd`), and `final` once its outcomes are (`SittingFinal`). What every sitting program
 * reads back as `standing`, after its writes, so an application maps the call's outcome in its own
 * transaction: a write that found its sitting in no state it acts on answers `unchanged` with the
 * standing that explains it.
 */
export const sittingStandingOf = (delivery: DeliveryLevel) => {
  const { SittingEnd, SittingFinal, SittingStanding, TestSession, TestSuspension, TestVisit } =
    delivery.relations;

  /**
   * Each sitting's candidate session that is not suspended: its open one, or the one it ended in.
   */
  const unsuspended = g.query(delivery).rule((r) => {
    const { child, stage, k } = g.v(TestVisit, "unsuspendedVisit");

    return r
      .match(TestVisit, { child, k, stage })
      .where(r.not(TestSuspension, { child, k, stage }))
      .find({ child, stage });
  });

  return g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "unstartedSitting");

      return r
        .match(sittings, { child, stage })
        .match(TestSession, { child, stage })
        .where(r.not(TestVisit, { child, stage }))
        .find({ child, stage, standing: SittingStanding.handle("unstarted") });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "openSitting");

      return r
        .match(sittings, { child, stage })
        .match(unsuspended, { child, stage })
        .where(r.not(SittingEnd, { child, stage }))
        .find({ child, stage, standing: SittingStanding.handle("open") });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "suspendedSitting");

      return r
        .match(sittings, { child, stage })
        .match(TestSuspension, { child, stage })
        .where(r.not(unsuspended, { child, stage }), r.not(SittingEnd, { child, stage }))
        .find({ child, stage, standing: SittingStanding.handle("suspended") });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "endedSitting");

      return r
        .match(sittings, { child, stage })
        .match(SittingEnd, { child, stage })
        .where(r.not(SittingFinal, { child, stage }))
        .find({ child, stage, standing: SittingStanding.handle("ended") });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "finalSitting");

      return r
        .match(sittings, { child, stage })
        .match(SittingFinal, { child, stage })
        .find({ child, stage, standing: SittingStanding.handle("final") });
    });
};

/**
 * The sitting of the item session a call names by its key, `child`, `stage`, `package` and
 * `path`, where the session is one: what a write over one attempt binds `sittings` to (an
 * evaluation, a person's value, an assertion), so it settles that attempt's sitting.
 */
export const sittingOfSessionOf = (delivery: DeliveryLevel) => {
  const { ItemSession, ResponseSnapshot } = delivery.relations;

  return g.query(delivery).rule((r) => {
    const { child, stage } = g.v(ItemSession, "session");

    return r
      .match(ItemSession, {
        child,
        package: g.param("package", ResponseSnapshot.fields.package),
        path: g.param("path", ResponseSnapshot.fields.path),
        stage,
      })
      .where(
        g.Logic.eq(child, g.param("child", LearnerId)),
        g.Logic.eq(stage, g.param("stage", ResponseSnapshot.fields.stage)),
      )
      .find({ child, stage });
  });
};

/**
 * Each sitting that has not ended, by its key, with its test: a test session with no end. What a
 * take of a test is guarded by, matched at the child and the test the call names, in the state
 * before each of its strata (`r.not`): a take while the child's sitting of that test stands
 * unended writes nothing, so two concurrent takes, which both read none, conflict under
 * SERIALIZABLE, where one is refused and its retry writes nothing; and what the take reads back,
 * the sitting it made or the one that stood. The twin of an answer's guard on its session open.
 */
export const unendedSittingsOf = (delivery: DeliveryLevel) => {
  const { UnendedSitting } = delivery.relations;

  return g.query(delivery).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(UnendedSitting, "unendedSitting");

    return r
      .match(UnendedSitting, { child, package: pkg, path, stage })
      .find({ child, package: pkg, path, stage });
  });
};

/**
 * The parts a close reads the members of, the `parts` relation parameter: each a sitting's part by
 * its place (`PartEnd.part`, the part's `TestPart.start`), which a grade's read binds to the parts
 * the end it grades would end, and the end's write to the parts it has just ended.
 */
export const partHeading = { ...sittingHeading, part: g.natural } as const;

/**
 * Each item session of the call's sittings that has a save, with its latest save's instant.
 */
export const latestSavesOf = (delivery: DeliveryLevel) => {
  const { ResponseSnapshot } = delivery.relations;

  return g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "savedSitting");
    const { package: pkg, path, at } = g.v(ResponseSnapshot, "save");

    return r
      .match(sittings, { child, stage })
      .match(ResponseSnapshot, { at, child, kind: "save", package: pkg, path, stage })
      .find({ at: r.max(at), child, package: pkg, path, stage });
  });
};

/**
 * The latest saves of the call's sittings ({@link latestSavesOf}), the one value every read of a
 * close shares.
 */
type LatestSaves = ReturnType<typeof latestSavesOf>;

/**
 * The instant of each of the call's sittings' latest presentation.
 */
const lastShownOf = (delivery: DeliveryLevel) => {
  const { TestPresented } = delivery.relations;

  return g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "shownSitting");
    const { at } = g.v(TestPresented, "shown");

    return r
      .match(sittings, { child, stage })
      .match(TestPresented, { at, child, stage })
      .find({ at: r.max(at), child, stage });
  });
};

/**
 * The member on screen in each of the call's sittings, the item of its latest presentation: what
 * a resumption presents again, and the member a linear part's end submits.
 */
export const shownMemberOf = (delivery: DeliveryLevel) => {
  const { TestPresented } = delivery.relations;
  const lastShown = lastShownOf(delivery);

  return g.query(delivery).rule((r) => {
    const lastShownAt = lastShown.bind({ sittings: r.relation("sittings", sittingHeading) });
    const { child, stage, at } = g.v(lastShownAt, "lastShown");
    const { package: pkg, path } = g.v(TestPresented, "onScreen");

    return r
      .match(lastShownAt, { at, child, stage })
      .match(TestPresented, { at, child, package: pkg, path, stage })
      .find({ child, package: pkg, path, stage });
  });
};

/**
 * The test parts the close rule tells apart, by their test's document and their place: an
 * individual linear part, whose end submits only the member on screen, and a part whose end submits
 * every presented member, an individual nonlinear part's and a simultaneous part's alike (the close
 * rule, {@link closingOf}).
 */
const partsOf = (delivery: DeliveryLevel) => {
  const { NavigationMode, SubmissionMode, TestPart } = delivery.relations;

  return {
    linear: g.query(delivery).rule((r) => {
      const { package: pkg, path, start } = g.v(TestPart, "linearPart");

      return r
        .match(TestPart, {
          navigation: NavigationMode.handle("linear"),
          package: pkg,
          path,
          start,
          submission: SubmissionMode.handle("individual"),
        })
        .find({ package: pkg, path, start });
    }),
    presented: g
      .query(delivery)
      .rule((r) => {
        const { package: pkg, path, start } = g.v(TestPart, "nonlinearPart");

        return r
          .match(TestPart, {
            navigation: NavigationMode.handle("nonlinear"),
            package: pkg,
            path,
            start,
            submission: SubmissionMode.handle("individual"),
          })
          .find({ package: pkg, path, start });
      })
      .rule((r) => {
        const { package: pkg, path, start } = g.v(TestPart, "simultaneousPart");

        return r
          .match(TestPart, {
            package: pkg,
            path,
            start,
            submission: SubmissionMode.handle("simultaneous"),
          })
          .find({ package: pkg, path, start });
      }),
  } as const;
};

/**
 * Each item session of the call's sittings whose attempt is in progress, what a submission ends:
 * one with no attempt, one rule; and an unlimited member's (`UnlimitedMember`, its item ref's
 * `max-attempts` 0) whose latest save is later than its every attempt, a response given since its
 * last submission, the other. A member under QTI's default `max-attempts`, 1, is closed by its one
 * attempt (Table 7.19.1, §2.2.1); an unlimited member's next attempt begins when its last ends.
 */
const inProgressOf = (delivery: DeliveryLevel, saves: LatestSaves) => {
  const { ItemSession, ResponseSnapshot, TestMember, TestSession, UnlimitedMember } =
    delivery.relations;
  /**
   * Each item session of the call's sittings with an attempt at or after its latest save.
   */
  const attemptedSince = g.query(delivery).rule((r) => {
    const savesAt = saves.bind({ sittings: r.relation("sittings", sittingHeading) });
    const { child, package: pkg, path, stage, at: saved } = g.v(savesAt, "sinceSave");
    const { at } = g.v(ResponseSnapshot, "attemptSince");

    return r
      .match(savesAt, { at: saved, child, package: pkg, path, stage })
      .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .where(g.Logic.ge(at, saved))
      .find({ child, package: pkg, path, stage });
  });

  return g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "unattemptedSitting");
      const { package: pkg, path } = g.v(ItemSession, "unattempted");

      return r
        .match(sittings, { child, stage })
        .match(ItemSession, { child, package: pkg, path, stage })
        .where(r.not(ResponseSnapshot, { child, kind: "attempt", package: pkg, path, stage }))
        .find({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const savesAt = saves.bind({ sittings });
      const attemptedSinceAt = attemptedSince.bind({ sittings });
      const { child, stage } = g.v(sittings, "resavedSitting");
      const { package: pkg, path: test } = g.v(TestSession, "resavedTest");
      const { document, item, itemPackage } = g.v(TestMember, "resavedMember");

      return r
        .match(sittings, { child, stage })
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(TestMember, { document, item, itemPackage, package: pkg, path: test })
        .match(UnlimitedMember, { item, package: pkg, path: test })
        .match(savesAt, { child, package: itemPackage, path: document, stage })
        .where(r.not(attemptedSinceAt, { child, package: itemPackage, path: document, stage }))
        .find({ child, package: itemPackage, path: document, stage });
    });
};

/**
 * The item sessions the ends of the call's `parts` submit, by the close rule (QTI 3.0.1 §4.6, Table
 * 5.159.4-5), each by its key, as the sitting stands: what a grade's read reads before the end and
 * the end's write holds its attempts to, one rule per way a part's end submits, each a member of
 * one of those parts (`TestMember.part`) whose attempt is in progress ({@link inProgressOf}), over
 * the close's one `saves`:
 *
 * - A simultaneous part, in either navigation mode, and an individual nonlinear part: every presented
 *   member ("Submitted together", "Closed with its part"), from its latest save, or with its
 *   declared defaults where it has none. The end is no candidate's submission, so its item ref's
 *   validate-responses does not hold the end's attempt back (§4.6, Table 7.19.7).
 * - An individual linear part: only the member on screen, the sitting's latest presentation, where it
 *   is of the part, from its latest save, or with its declared defaults where it has none (a skip,
 *   Table 7.19.6: "all response variables are submitted with their default value or are NULL");
 *   every member before it has its attempt already ("In turn": moving on submits).
 * - A member never presented gets none ("In turn": an attempt is of a member the candidate was
 *   shown).
 *
 * A presentation after its part's end is refused ("Ended part never presented"), so every
 * presentation a close reads was made while its part was open.
 */
const closingOf = (delivery: DeliveryLevel, saves: LatestSaves) => {
  const { TestMember, TestPresented, TestSession } = delivery.relations;
  const parts = partsOf(delivery);
  const inProgress = inProgressOf(delivery, saves);
  /**
   * The member on screen, the sitting's latest presentation: in an individual linear part, the one
   * member of it whose attempt its end may find in progress.
   */
  const shown = shownMemberOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const ending = r.relation("parts", partHeading);
      const inProgressAt = inProgress.bind({ sittings });
      const { child, stage, part } = g.v(ending, "presentedPart");
      const { package: pkg, path: test } = g.v(TestSession, "presentedTest");
      const { package: itemPackage, path: item } = g.v(TestPresented, "presentedShown");

      return r
        .match(sittings, { child, stage })
        .match(ending, { child, part, stage })
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(parts.presented, { package: pkg, path: test, start: part })
        .match(TestPresented, { child, package: itemPackage, path: item, stage })
        .match(TestMember, { document: item, itemPackage, package: pkg, part, path: test })
        .match(inProgressAt, { child, package: itemPackage, path: item, stage })
        .find({ child, package: itemPackage, path: item, stage });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const ending = r.relation("parts", partHeading);
      const shownAt = shown.bind({ sittings });
      const inProgressAt = inProgress.bind({ sittings });
      const { child, stage, part } = g.v(ending, "linearPart");
      const { package: pkg, path: test } = g.v(TestSession, "linearTest");
      const { package: itemPackage, path: item } = g.v(shownAt, "linearShown");

      return r
        .match(sittings, { child, stage })
        .match(ending, { child, part, stage })
        .match(TestSession, { child, package: pkg, path: test, stage })
        .match(parts.linear, { package: pkg, path: test, start: part })
        .match(shownAt, { child, package: itemPackage, path: item, stage })
        .match(TestMember, { document: item, itemPackage, package: pkg, part, path: test })
        .match(inProgressAt, { child, package: itemPackage, path: item, stage })
        .find({ child, package: itemPackage, path: item, stage });
    });
};

/**
 * What a close reads, each once: the latest saves of the call's sittings ({@link latestSavesOf}),
 * the one value its in-progress members and every copy of a save read, and the members the ends of
 * the call's `parts` submit ({@link closingOf}).
 */
export const closeReadsOf = (delivery: DeliveryLevel) => {
  const saves = latestSavesOf(delivery);

  return { closing: closingOf(delivery, saves), saves } as const;
};

/**
 * A close's reads ({@link closeReadsOf}).
 */
export type CloseReads = ReturnType<typeof closeReadsOf>;
