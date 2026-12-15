/**
 * The sitting queries of a part's end and its close (`#ledger/grading/writes.ts` closeOf) and
 * of the sitting programs (`#ledger/sitting-programs.ts`): each over the call's subject sittings,
 * the `sittings` relation parameter ({@link sittingHeading}), which a rule that reads one passes on
 * to it as its own and a program binds once, to its caller's sittings (`t.bind`): an
 * application's own query, or the sitting of the item session a call names ({@link
 * sittingOfSessionOf}). Every rule's learner is the session's, pinned through the application's
 * binding (`learnerPinOf`): a sitting is matched by (that learner, its `stage`), so another
 * learner's sitting yields nothing.
 */
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel, perLevelNamed } from "#ledger/declaring.schema.ts";
import { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.schema.ts";
import { DecisionSeed, SittingKey } from "#ledger/keys.schema.ts";
import { learnerPinOf } from "#ledger/ledger.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";
import { SittingStanding } from "#ledger/sittings.schema.ts";
import { NavigationMode, SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";

/**
 * The ledger's subject sittings, the `sittings` relation parameter every sitting builder reads and the head of the
 * sittings query every read factory takes: a sitting by its key, the stage that holds it (TestSession's for a test,
 * ItemSession's for an item's stage). It names no learner: a program's learner is the session's own, pinned through the
 * application's binding (`learnerPinOf`), and a sitting is matched to it by (that learner, `stage`), so a sitting that
 * is not the session's learner's reaches nothing. Each application binds it once per program to its own query (metis's
 * claim-pinned `sessionOpenSitting`).
 */
export const sittingHeading = { stage: SittingKey } as const;

/**
 * The take's sittings, the `taken` relation parameter its writes read
 * (`#ledger/sitting-programs.schema.ts` take): a sitting an application's decision made, by its key
 * ({@link sittingHeading}), its test, the package and the path TestSession names it by, and its
 * decision's seed, which its item sessions' seeds derive from. The application binds it once, to
 * its query of what its decision wrote, for the take and its own writes of the same sittings alike.
 * Its learner is the session's, pinned, never a column.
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
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const sittingStandingOf = perLevelNamed((queryName: string, delivery: DeliveryLevel) => {
  const { SittingEnd, SittingFinal, TestSession, TestSuspension, TestVisit } = delivery.relations;

  /**
   * Each sitting's candidate session that is not suspended: its open one, or the one it ended in.
   */
  const unsuspended = g.query("unsuspended", delivery.layer).rule((r) => {
    const { child, stage, k } = r.vars({ unsuspendedVisit: TestVisit }).unsuspendedVisit;

    return r
      .atom(TestVisit, { child, k, stage })
      .select(r.antijoin(TestSuspension, { child, k, stage }))
      .project({ child, stage });
  });

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ unstartedSitting: sittings }).unstartedSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(TestSession, { child, stage })
        .select(r.antijoin(TestVisit, { child, stage }))
        .project({ child, stage, standing: SittingStanding.value.unstarted });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ openSitting: sittings }).openSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(unsuspended.bind({}), { child, stage })
        .select(r.antijoin(SittingEnd, { child, stage }))
        .project({ child, stage, standing: SittingStanding.value.open });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ suspendedSitting: sittings }).suspendedSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(TestSuspension, { child, stage })
        .select(
          g.and(
            r.antijoin(unsuspended.bind({}), { child, stage }),
            r.antijoin(SittingEnd, { child, stage }),
          ),
        )
        .project({ child, stage, standing: SittingStanding.value.suspended });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ endedSitting: sittings }).endedSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(SittingEnd, { child, stage })
        .select(r.antijoin(SittingFinal, { child, stage }))
        .project({ child, stage, standing: SittingStanding.value.ended });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ finalSitting: sittings }).finalSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(SittingFinal, { child, stage })
        .project({ child, stage, standing: SittingStanding.value.final });
    });

  return declaring(built, [built, unsuspended]);
});

/**
 * The sitting of the item session a call names by its `stage`, `package` and `path`, of the
 * session's learner (pinned, `learnerPinOf`), where the session is one: what a write over one attempt binds `sittings` to (an
 * evaluation, a person's value, an assertion), so it settles that attempt's sitting.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const sittingOfSessionOf = perLevel((delivery: DeliveryLevel) => {
  const { ItemSession, ResponseSnapshot } = delivery.relations;

  const built = g
    .query("sittingOfSession", delivery.layer)
    .params({
      package: ResponseSnapshot.heading.package,
      path: ResponseSnapshot.heading.path,
      stage: ResponseSnapshot.heading.stage,
    })
    .rule((r, p) => {
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ session: ItemSession }).session;

      return r
        .atom(pin.mapping, bindings)
        .atom(ItemSession, {
          child,
          package: p.package,
          path: p.path,
          stage,
        })
        .select(g.eq(stage, p.stage))
        .project({ child, stage });
    });

  return declaring(built, [built]);
});

/**
 * Each sitting that has not ended, by its key, with its test: a test session with no end. What a
 * take of a test is guarded by, matched at the child and the test the call names, in the state
 * before each of its strata (`r.not`): a take while the child's sitting of that test stands
 * unended writes nothing, so two concurrent takes, which both read none, conflict under
 * SERIALIZABLE, where one is refused and its retry writes nothing; and what the take reads back,
 * the sitting it made or the one that stood. The twin of an answer's guard on its session open.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const unendedSittingsOf = perLevel((delivery: DeliveryLevel) => {
  const { UnendedSitting } = delivery.relations;

  const built = g.query("unendedSittings", delivery.layer).rule((r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
    } = r.vars({ unendedSitting: UnendedSitting }).unendedSitting;

    return r
      .atom(UnendedSitting, { child, package: pkg, path, stage })
      .project({ child, package: pkg, path, stage });
  });

  return declaring(built, [built]);
});

/**
 * The parts a close reads the members of, the `parts` relation parameter: each a sitting's part by
 * its place (`PartEnd.part`, the part's `TestPart.start`), which a grade's read binds to the parts
 * the end it grades would end, and the end's write to the parts it has just ended. Its learner is
 * the session's, pinned, never a column.
 */
export const partHeading = { ...sittingHeading, part: g.natural } as const;

/**
 * Each item session of the call's sittings that has a save, with its latest save's instant.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const latestSavesOf = perLevelNamed((queryName: string, delivery: DeliveryLevel) => {
  const { ResponseSnapshot } = delivery.relations;

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ savedSitting: sittings }).savedSitting;
      const { package: pkg, path, at } = r.vars({ save: ResponseSnapshot }).save;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(ResponseSnapshot, { at, child, kind: "save", package: pkg, path, stage })
        .project({ at: r.max(at), child, package: pkg, path, stage });
    });

  return declaring(built, [built]);
});

/**
 * Each item session of the one sitting a call names by its key, `stage`, of the session's learner
 * (pinned, `learnerPinOf`), that has a save, with its latest save's instant: {@link latestSavesOf}'s derivation at one sitting, which
 * a read nested under a sitting's row binds to that row's key (a nested read binds a query's
 * scalar parameters, never its relation parameters).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const latestSavesAtOf = perLevelNamed((queryName: string, delivery: DeliveryLevel) => {
  const { ResponseSnapshot } = delivery.relations;

  const built = g
    .query(queryName, delivery.layer)
    .params(sittingHeading)
    .rule((r, p) => {
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { package: pkg, path, at } = r.vars({ save: ResponseSnapshot }).save;

      return r
        .atom(pin.mapping, bindings)
        .atom(ResponseSnapshot, {
          at,
          child,
          kind: "save",
          package: pkg,
          path,
          stage: p.stage,
        })
        .project({ at: r.max(at), child, package: pkg, path, stage: p.stage });
    });

  return declaring(built, [built]);
});

/**
 * The latest saves of the call's sittings ({@link latestSavesOf}), the one value every read of a
 * close shares.
 */
type LatestSaves = ReturnType<typeof latestSavesOf>;

/**
 * The instant of each of the call's sittings' latest presentation.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const lastShownOf = perLevelNamed((queryName: string, delivery: DeliveryLevel) => {
  const { TestPresented } = delivery.relations;

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ shownSitting: sittings }).shownSitting;
      const { at } = r.vars({ shown: TestPresented }).shown;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(TestPresented, { at, child, stage })
        .project({ at: r.max(at), child, stage });
    });

  return declaring(built, [built]);
});

/**
 * The member on screen in each of the call's sittings, the item of its latest presentation: what
 * a resumption presents again, and the member a linear part's end submits.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const shownMemberOf = perLevelNamed((queryName: string, delivery: DeliveryLevel) => {
  const { TestPresented } = delivery.relations;
  const lastShown = lastShownOf("lastShown", delivery);

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const lastShownAt = lastShown.bind({ sittings: p.sittings });
      const { child, stage, at } = r.vars({ lastShown: lastShownAt }).lastShown;
      const { package: pkg, path } = r.vars({ onScreen: TestPresented }).onScreen;

      return r
        .atom(lastShownAt, { at, child, stage })
        .atom(TestPresented, { at, child, package: pkg, path, stage })
        .project({ child, package: pkg, path, stage });
    });

  return declaring(built, [built, lastShown]);
});

/**
 * The test parts the close rule tells apart, by their test's document and their place: an
 * individual linear part, whose end submits only the member on screen, and a part whose end submits
 * every presented member, an individual nonlinear part's and a simultaneous part's alike (the close
 * rule, {@link closingOf}).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const partsOf = perLevel((delivery: DeliveryLevel) => {
  const { TestPart } = delivery.relations;

  const built = {
    linear: g.query("linear", delivery.layer).rule((r) => {
      const { package: pkg, path, start } = r.vars({ linearPart: TestPart }).linearPart;

      return r
        .atom(TestPart, {
          navigation: NavigationMode.value.linear,
          package: pkg,
          path,
          start,
          submission: SubmissionMode.value.individual,
        })
        .project({ package: pkg, path, start });
    }),
    presented: g
      .query("presented", delivery.layer)
      .rule((r) => {
        const { package: pkg, path, start } = r.vars({ nonlinearPart: TestPart }).nonlinearPart;

        return r
          .atom(TestPart, {
            navigation: NavigationMode.value.nonlinear,
            package: pkg,
            path,
            start,
            submission: SubmissionMode.value.individual,
          })
          .project({ package: pkg, path, start });
      })
      .rule((r) => {
        const {
          package: pkg,
          path,
          start,
        } = r.vars({ simultaneousPart: TestPart }).simultaneousPart;

        return r
          .atom(TestPart, {
            package: pkg,
            path,
            start,
            submission: SubmissionMode.value.simultaneous,
          })
          .project({ package: pkg, path, start });
      }),
  } as const;

  return declaring(built, [built.linear, built.presented]);
});

/**
 * Each item session of the call's sittings whose attempt is in progress, what a submission ends:
 * one with no attempt, one rule; and an unlimited member's (`UnlimitedMember`, its item ref's
 * `max-attempts` 0) whose latest save is later than its every attempt, a response given since its
 * last submission, the other. A member under QTI's default `max-attempts`, 1, is closed by its one
 * attempt (Table 7.19.1, §2.2.1); an unlimited member's next attempt begins when its last ends.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const inProgressOf = (queryName: string, delivery: DeliveryLevel, saves: LatestSaves) => {
  const { ItemSession, ResponseSnapshot, TestMember, TestSession, UnlimitedMember } =
    delivery.relations;
  /**
   * Each item session of the call's sittings with an attempt at or after its latest save.
   */
  const attemptedSince = g
    .query("attemptedSince", delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const savesAt = saves.bind({ sittings: p.sittings });
      const {
        child,
        package: pkg,
        path,
        stage,
        at: saved,
      } = r.vars({ sinceSave: savesAt }).sinceSave;
      const { at } = r.vars({ attemptSince: ResponseSnapshot }).attemptSince;

      return r
        .atom(savesAt, { at: saved, child, package: pkg, path, stage })
        .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .select(g.ge(at, saved))
        .project({ child, package: pkg, path, stage });
    });

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ unattemptedSitting: sittings }).unattemptedSitting;
      const { package: pkg, path } = r.vars({ unattempted: ItemSession }).unattempted;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(ItemSession, { child, package: pkg, path, stage })
        .select(r.antijoin(ResponseSnapshot, { child, kind: "attempt", package: pkg, path, stage }))
        .project({ child, package: pkg, path, stage });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const savesAt = saves.bind({ sittings });
      const attemptedSinceAt = attemptedSince.bind({ sittings });
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ resavedSitting: sittings }).resavedSitting;
      const { package: pkg, path: test } = r.vars({ resavedTest: TestSession }).resavedTest;
      const { document, item, itemPackage } = r.vars({ resavedMember: TestMember }).resavedMember;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(TestSession, { child, package: pkg, path: test, stage })
        .atom(TestMember, { document, item, itemPackage, package: pkg, path: test })
        .atom(UnlimitedMember, { item, package: pkg, path: test })
        .atom(savesAt, { child, package: itemPackage, path: document, stage })
        .select(
          r.antijoin(attemptedSinceAt, { child, package: itemPackage, path: document, stage }),
        )
        .project({ child, package: itemPackage, path: document, stage });
    });

  return declaring(built, [built, attemptedSince, saves]);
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
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const closingOf = (queryName: string, delivery: DeliveryLevel, saves: LatestSaves) => {
  const { TestMember, TestPresented, TestSession } = delivery.relations;
  const parts = partsOf(delivery);
  const inProgress = inProgressOf("inProgress", delivery, saves);
  /**
   * The member on screen, the sitting's latest presentation: in an individual linear part, the one
   * member of it whose attempt its end may find in progress.
   */
  const shown = shownMemberOf("shown", delivery);

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading), parts: g.relationParam(partHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const ending = p.parts;
      const inProgressAt = inProgress.bind({ sittings });
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, part } = r.vars({ presentedPart: ending }).presentedPart;
      const { package: pkg, path: test } = r.vars({ presentedTest: TestSession }).presentedTest;
      const { package: itemPackage, path: item } = r.vars({
        presentedShown: TestPresented,
      }).presentedShown;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(ending, { part, stage })
        .atom(TestSession, { child, package: pkg, path: test, stage })
        .atom(parts.presented.bind({}), { package: pkg, path: test, start: part })
        .atom(TestPresented, { child, package: itemPackage, path: item, stage })
        .atom(TestMember, { document: item, itemPackage, package: pkg, part, path: test })
        .atom(inProgressAt, { child, package: itemPackage, path: item, stage })
        .project({ child, package: itemPackage, path: item, stage });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const ending = p.parts;
      const shownAt = shown.bind({ sittings });
      const inProgressAt = inProgress.bind({ sittings });
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, part } = r.vars({ linearPart: ending }).linearPart;
      const { package: pkg, path: test } = r.vars({ linearTest: TestSession }).linearTest;
      const { package: itemPackage, path: item } = r.vars({ linearShown: shownAt }).linearShown;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(ending, { part, stage })
        .atom(TestSession, { child, package: pkg, path: test, stage })
        .atom(parts.linear.bind({}), { package: pkg, path: test, start: part })
        .atom(shownAt, { child, package: itemPackage, path: item, stage })
        .atom(TestMember, { document: item, itemPackage, package: pkg, part, path: test })
        .atom(inProgressAt, { child, package: itemPackage, path: item, stage })
        .project({ child, package: itemPackage, path: item, stage });
    });

  return declaring(built, [built, parts, inProgress, shown]);
};

/**
 * What a close reads, each once: the latest saves of the call's sittings ({@link latestSavesOf}),
 * the one value its in-progress members and every copy of a save read, and the members the ends of
 * the call's `parts` submit ({@link closingOf}).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const closeReadsOf = perLevel((delivery: DeliveryLevel) => {
  const saves = latestSavesOf("saves", delivery);

  const built = { closing: closingOf("closing", delivery, saves), saves } as const;

  return declaring(built, [built.closing, built.saves]);
});

/**
 * A close's reads ({@link closeReadsOf}).
 */
export type CloseReads = ReturnType<typeof closeReadsOf>;
