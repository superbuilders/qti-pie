/**
 * The sitting queries of a part's end and its close (`#ledger/grading/writes.schema.ts` closeOf)
 * and of the sitting programs (`#ledger/sitting-programs.schema.ts`). A read of a close is written
 * once, as rules over its sources, in two forms: a transition's (`…ParamsOf`), over the `sittings`
 * (and `parts`) relation parameters ({@link sittingHeading}, {@link partHeading}) a write binds to
 * its own; and a served read's (`…Of` over a `SittingsSource`), over the application's sittings
 * (and parts) query, bound at its parameters, which the read declares first, declared at the
 * source's layer, since a served query takes no relation parameter. Every rule's learner is the
 * session's, pinned through the application's binding (`learnerPinOf`): a sitting is matched by
 * (that learner, its `stage`), so another learner's sitting yields nothing, and no head names a
 * learner, since every row a read sees is that learner's: a reader takes `child` from its own pin.
 */
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel, perLevelNamed } from "#ledger/declaring.schema.ts";
import { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.schema.ts";
import { DecisionSeed, SittingKey } from "#ledger/keys.schema.ts";
import { learnerPinOf } from "#ledger/ledger.schema.ts";
import type { DeliveryLevel, DeliveryNames } from "#ledger/sitting-programs.schema.ts";
import {
  partRowsAt,
  type PartRows,
  rowsAt,
  type RowsOf,
  type SittingPartsSource,
  type SittingRows,
  sittingRowsAt,
  type SittingsSource,
} from "#ledger/sittings-query.schema.ts";
import { SittingStanding } from "#ledger/sittings.schema.ts";
import { NavigationMode, SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";

/**
 * The ledger's subject sittings, the `sittings` relation parameter every sitting builder reads and
 * the head of the sittings query every read factory takes: a sitting by its key, the stage that
 * holds it (TestSession's for a test, ItemSession's for an item's stage). It names no learner: a
 * program's learner is the session's own, pinned through the application's binding
 * (`learnerPinOf`), and a sitting is matched to it by (that learner, `stage`), so a sitting that is
 * not the session's learner's reaches nothing. Each application binds it once per program to its
 * own query (metis's claim-pinned `sessionOpenSitting`).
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
  const pin = learnerPinOf(delivery.learner);
  const unsuspended = g.query(`${queryName}Unsuspended`, delivery.layer).rule((r) => {
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage, k } = r.vars({ unsuspendedVisit: TestVisit }).unsuspendedVisit;

    return r
      .atom(pin.mapping, bindings)
      .atom(TestVisit, { child, k, stage })
      .select(r.antijoin(TestSuspension, { child, k, stage }))
      .project({ stage });
  });

  const built = g
    .query(queryName, delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ unstartedSitting: sittings }).unstartedSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(TestSession, { child, stage })
        .select(r.antijoin(TestVisit, { child, stage }))
        .project({ stage, standing: SittingStanding.value.unstarted });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ openSitting: sittings }).openSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(unsuspended.bind({}), { stage })
        .select(r.antijoin(SittingEnd, { child, stage }))
        .project({ stage, standing: SittingStanding.value.open });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ suspendedSitting: sittings }).suspendedSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(TestSuspension, { child, stage })
        .select(
          g.and(
            r.antijoin(unsuspended.bind({}), { stage }),
            r.antijoin(SittingEnd, { child, stage }),
          ),
        )
        .project({ stage, standing: SittingStanding.value.suspended });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ endedSitting: sittings }).endedSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(SittingEnd, { child, stage })
        .select(r.antijoin(SittingFinal, { child, stage }))
        .project({ stage, standing: SittingStanding.value.ended });
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ finalSitting: sittings }).finalSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(SittingFinal, { child, stage })
        .project({ stage, standing: SittingStanding.value.final });
    });

  return declaring(built, [built, unsuspended]);
});

/**
 * The sitting of the item session a call names by its `stage`, `package` and `path`, of the
 * session's learner (pinned, `learnerPinOf`), where the session is one: what a write over one
 * attempt binds `sittings` to (an evaluation, a person's value, an assertion), so it settles that
 * attempt's sitting.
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
        .project({ stage });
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

  const pin = learnerPinOf(delivery.learner);
  const built = g.query("unendedSittings", delivery.layer).rule((r) => {
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage, package: pkg, path } = r.vars({ unendedSitting: UnendedSitting }).unendedSitting;

    return r
      .atom(pin.mapping, bindings)
      .atom(UnendedSitting, { child, package: pkg, path, stage })
      .project({ package: pkg, path, stage });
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
 * A rule's start over the delivery level's relations with the parameters `P`: what a read's rules
 * are written on in both of its forms, a served read's (`P` its sittings query's parameters, and
 * its parts query's) and a transition's (`P` its relation parameters).
 */
export type ReadStart<P extends g.ParamSpecs> = g.QueryBody<DeliveryNames, P>;

/**
 * A rule's parameters as a read over `P` hands them to it.
 */
export type ReadParams<P extends g.ParamSpecs> = Parameters<
  g.RuleBody<DeliveryNames, P, object>
>[1];

/**
 * A rule over the delivery level's relations, as a read hands it to its body: what a body shared by
 * a read's two forms is written on, its rows given to it by each form (a served read's by its
 * parameters, a transition's by `.over`).
 */
type DeliveryRule = Parameters<g.RuleBody<DeliveryNames, g.NoParams, object>>[0];

/**
 * Where a read's sittings come from, in either form: a served read's bound sittings query
 * ({@link sittingRowsAt}), or a transition's `sittings` relation parameter.
 */
export type SittingsOf<P extends g.ParamSpecs> = (p: ReadParams<P>) => SittingRows;

/**
 * The layer a served read over `source` is declared at, as the delivery level's layer types it:
 * its rules read delivery's relations, the learner's binding and the source's queries, each of
 * which that layer reaches (grizzle's describe checks the reach); a grizzle query names no layer
 * of its own, so the source states it.
 *
 * @param source - The read's source.
 * @returns The layer.
 */
export const servedLayer = <N extends string, S extends g.AnyQueryProgram>(
  source: SittingsSource<N, S>,
): DeliveryLevel["layer"] => source.layer as unknown as DeliveryLevel["layer"];

/**
 * Each item session of the read's sittings that has a save, with its latest save's instant.
 *
 * @param start - The read's start.
 * @param delivery - The delivery level.
 * @param sittingsOf - Where its sittings come from.
 * @returns The read.
 */
const latestSavesRules = <P extends g.ParamSpecs>(
  start: ReadStart<P>,
  delivery: DeliveryLevel,
  sittingsOf: SittingsOf<P>,
) => {
  const { ResponseSnapshot } = delivery.relations;

  return start.rule((r, p) => {
    const sittings = sittingsOf(p);
    const pin = learnerPinOf(delivery.learner);
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage } = r.vars({ savedSitting: sittings }).savedSitting;
    const { package: pkg, path, at } = r.vars({ save: ResponseSnapshot }).save;

    return r
      .atom(pin.mapping, bindings)
      .atom(sittings, { stage })
      .atom(ResponseSnapshot, { at, child, kind: "save", package: pkg, path, stage })
      .project({ at: r.max(at), package: pkg, path, stage });
  });
};

/**
 * Each item session of the sittings of a served read's source that has a save, with its latest
 * save's instant ({@link latestSavesRules}): its parameters are its sittings query's.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name.
 * @param delivery - The delivery level.
 * @param source - The sittings it reads and the layer it is declared at.
 * @returns The read.
 */
export const latestSavesOf = <N extends string, S extends g.AnyQueryProgram>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) => {
  const query = latestSavesRules(
    g.query(queryName, servedLayer(source)).params({ ...source.sittings.params }),
    delivery,
    (p) => sittingRowsAt(source.sittings, p),
  );

  return declaring(query, [query]);
};

/**
 * Each item session of a transition's `sittings` that has a save, with its latest save's instant
 * ({@link latestSavesRules}): the form a write binds (`saves.bind({ sittings: p.sittings })`).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name.
 * @param delivery - The delivery level.
 * @returns The read.
 */
export const latestSavesParamsOf = (queryName: string, delivery: DeliveryLevel) => {
  const query = latestSavesRules(
    g.query(queryName, delivery.layer).params({ sittings: g.relationParam(sittingHeading) }),
    delivery,
    (p) => p.sittings,
  );

  return declaring(query, [query]);
};

/**
 * The rows of the latest saves a read composes, in either form.
 */
type SavesRows = RowsOf<ReturnType<typeof latestSavesParamsOf>>;

/**
 * Each item session of the one sitting a call names by its key, `stage`, of the session's learner
 * (pinned, `learnerPinOf`), that has a save, with its latest save's instant: {@link latestSavesOf}'s
 * derivation at one sitting, which a read nested under a sitting's row binds to that row's key (a
 * nested read binds a query's scalar parameters, never its relation parameters).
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
        .project({ at: r.max(at), package: pkg, path, stage: p.stage });
    });

  return declaring(built, [built]);
});

/**
 * The instant of each of the read's sittings' latest presentation.
 *
 * @param start - The read's start.
 * @param delivery - The delivery level.
 * @param sittingsOf - Where its sittings come from.
 * @returns The read.
 */
const lastShownRules = <P extends g.ParamSpecs>(
  start: ReadStart<P>,
  delivery: DeliveryLevel,
  sittingsOf: SittingsOf<P>,
) => {
  const { TestPresented } = delivery.relations;

  return start.rule((r, p) => {
    const sittings = sittingsOf(p);
    const pin = learnerPinOf(delivery.learner);
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage } = r.vars({ shownSitting: sittings }).shownSitting;
    const { at } = r.vars({ shown: TestPresented }).shown;

    return r
      .atom(pin.mapping, bindings)
      .atom(sittings, { stage })
      .atom(TestPresented, { at, child, stage })
      .project({ at: r.max(at), stage });
  });
};

/**
 * The instant of each of a served read's sittings' latest presentation ({@link lastShownRules}):
 * its parameters are its sittings query's.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name.
 * @param delivery - The delivery level.
 * @param source - The sittings it reads and the layer it is declared at.
 * @returns The read.
 */
export const lastShownOf = <N extends string, S extends g.AnyQueryProgram>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) => {
  const query = lastShownRules(
    g.query(queryName, servedLayer(source)).params({ ...source.sittings.params }),
    delivery,
    (p) => sittingRowsAt(source.sittings, p),
  );

  return declaring(query, [query]);
};

/**
 * The instant of each of a transition's `sittings`' latest presentation ({@link lastShownRules}).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name.
 * @param delivery - The delivery level.
 * @returns The read.
 */
const lastShownParamsOf = (queryName: string, delivery: DeliveryLevel) => {
  const query = lastShownRules(
    g.query(queryName, delivery.layer).params({ sittings: g.relationParam(sittingHeading) }),
    delivery,
    (p) => p.sittings,
  );

  return declaring(query, [query]);
};

/**
 * The rows of the latest presentations a read composes, in either form.
 */
type LastShownRows = RowsOf<ReturnType<typeof lastShownParamsOf>>;

/**
 * The member on screen in each of the read's sittings, the item of its latest presentation: what a
 * resumption presents again, and the member a linear part's end submits.
 *
 * @param delivery - The delivery level.
 * @returns The read's rule, given the rule and its sittings' latest presentations.
 */
const shownMemberRule = (delivery: DeliveryLevel) => {
  const { TestPresented } = delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  return (r: DeliveryRule, lastShownAt: LastShownRows) => {
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage, at } = r.vars({ lastShown: lastShownAt }).lastShown;
    const { package: pkg, path } = r.vars({ onScreen: TestPresented }).onScreen;

    return r
      .atom(pin.mapping, bindings)
      .atom(lastShownAt, { at, stage })
      .atom(TestPresented, { at, child, package: pkg, path, stage })
      .project({ package: pkg, path, stage });
  };
};

/**
 * The member on screen in each of a served read's sittings ({@link shownMemberRule}): its
 * parameters are its sittings query's.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name; its latest presentations' read is `<queryName>LastShown`.
 * @param delivery - The delivery level.
 * @param source - The sittings it reads and the layer it is declared at.
 * @returns The read.
 */
export const shownMemberOf = <N extends string, S extends g.AnyQueryProgram>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
) => {
  const lastShown = lastShownOf(`${queryName}LastShown`, delivery, source);
  const rule = shownMemberRule(delivery);
  const query = g
    .query(queryName, servedLayer(source))
    .params({ ...source.sittings.params })
    .rule((r, p) => rule(r, rowsAt(lastShown, p) as LastShownRows));

  return declaring(query, [query, lastShown]);
};

/**
 * The member on screen in each of a transition's `sittings` ({@link shownMemberRule}), read over
 * its latest presentations (`.over`).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name; its latest presentations' read is `<queryName>LastShown`.
 * @param delivery - The delivery level.
 * @returns The read.
 */
export const shownMemberParamsOf = (queryName: string, delivery: DeliveryLevel) => {
  const lastShown = lastShownParamsOf(`${queryName}LastShown`, delivery);
  const rule = shownMemberRule(delivery);
  const query = g
    .query(queryName, delivery.layer)
    .over([lastShown], {})
    .rule((r, _p, [lastShownAt]) => rule(r, lastShownAt));

  return declaring(query, [query, lastShown]);
};

/**
 * The rows of the members on screen a read composes, in either form.
 */
type ShownRows = RowsOf<ReturnType<typeof shownMemberParamsOf>>;

/**
 * The test parts the close rule tells apart, by their test's document and their place: an
 * individual linear part, whose end submits only the member on screen, and a part whose end submits
 * every presented member, an individual nonlinear part's and a simultaneous part's alike (the close
 * rule, {@link closingOf}).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const testPartsOf = perLevel((delivery: DeliveryLevel) => {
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
 * Each item session of the read's sittings with an attempt at or after its latest save.
 *
 * @param delivery - The delivery level.
 * @returns The read's rule, given the rule and its sittings' latest saves.
 */
const attemptedSinceRule = (delivery: DeliveryLevel) => {
  const { ResponseSnapshot } = delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  return (r: DeliveryRule, savesAt: SavesRows) => {
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { package: pkg, path, stage, at: saved } = r.vars({ sinceSave: savesAt }).sinceSave;
    const { at } = r.vars({ attemptSince: ResponseSnapshot }).attemptSince;

    return r
      .atom(pin.mapping, bindings)
      .atom(savesAt, { at: saved, package: pkg, path, stage })
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .select(g.ge(at, saved))
      .project({ package: pkg, path, stage });
  };
};

/**
 * The rows of the attempts since a save a read composes, in either form.
 */
type AttemptedSinceRows = RowsOf<ReturnType<typeof attemptedSinceParamsOf>>;

/**
 * Each item session of the read's sittings whose attempt is in progress, what a submission ends:
 * one with no attempt, one rule; and an unlimited member's (`UnlimitedMember`, its item ref's
 * `max-attempts` 0) whose latest save is later than its every attempt, a response given since its
 * last submission, the other. A member under QTI's default `max-attempts`, 1, is closed by its one
 * attempt (Table 7.19.1, §2.2.1); an unlimited member's next attempt begins when its last ends.
 *
 * @param delivery - The delivery level.
 * @returns The read's two rules, each given the rule and its sittings: the one of a member with no
 *   attempt, and the one of an unlimited member saved since its last attempt, given its sittings'
 *   latest saves and attempts since them too.
 */
const inProgressRules = (delivery: DeliveryLevel) => {
  const { ItemSession, ResponseSnapshot, TestMember, TestSession, UnlimitedMember } =
    delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  return {
    unattempted: (r: DeliveryRule, sittings: SittingRows) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ unattemptedSitting: sittings }).unattemptedSitting;
      const { package: pkg, path } = r.vars({ unattempted: ItemSession }).unattempted;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(ItemSession, { child, package: pkg, path, stage })
        .select(r.antijoin(ResponseSnapshot, { child, kind: "attempt", package: pkg, path, stage }))
        .project({ package: pkg, path, stage });
    },
    resaved: (
      r: DeliveryRule,
      sittings: SittingRows,
      savesAt: SavesRows,
      attemptedSinceAt: AttemptedSinceRows,
    ) => {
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
        .atom(savesAt, { package: itemPackage, path: document, stage })
        .select(r.antijoin(attemptedSinceAt, { package: itemPackage, path: document, stage }))
        .project({ package: itemPackage, path: document, stage });
    },
  } as const;
};

/**
 * The item sessions in progress of a served read's sittings ({@link inProgressRules}), over the
 * served latest saves `saves` of the same source: its parameters are its sittings query's.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name; its attempts since a save are `<queryName>AttemptedSince`.
 * @param delivery - The delivery level.
 * @param source - The sittings it reads and the layer it is declared at.
 * @param saves - The source's latest saves ({@link latestSavesOf}).
 * @returns The read.
 */
export const inProgressOf = <N extends string, S extends g.AnyQueryProgram>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingsSource<N, S>,
  saves: ReturnType<typeof latestSavesOf<N, S>>,
) => {
  const savesOf = (p: Readonly<Record<string, unknown>>) => rowsAt(saves, p) as SavesRows;
  const attemptedSinceAt = attemptedSinceRule(delivery);
  const attemptedSince = g
    .query(`${queryName}AttemptedSince`, servedLayer(source))
    .params({ ...source.sittings.params })
    .rule((r, p) => attemptedSinceAt(r, savesOf(p)));
  const rules = inProgressRules(delivery);
  const query = g
    .query(queryName, servedLayer(source))
    .params({ ...source.sittings.params })
    .rule((r, p) => rules.unattempted(r, sittingRowsAt(source.sittings, p)))
    .rule((r, p) =>
      rules.resaved(
        r,
        sittingRowsAt(source.sittings, p),
        savesOf(p),
        rowsAt(attemptedSince, p) as AttemptedSinceRows,
      ),
    );

  return declaring(query, [query, attemptedSince, saves]);
};

/**
 * The attempts since a save of a transition's `sittings` ({@link attemptedSinceRule}), over the
 * latest saves `saves` of the same form.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name.
 * @param delivery - The delivery level.
 * @param saves - The latest saves ({@link latestSavesParamsOf}).
 * @returns The read.
 */
const attemptedSinceParamsOf = (
  queryName: string,
  delivery: DeliveryLevel,
  saves: ReturnType<typeof latestSavesParamsOf>,
) => {
  const rule = attemptedSinceRule(delivery);
  const query = g
    .query(queryName, delivery.layer)
    .over([saves], {})
    .rule((r, _p, [savesAt]) => rule(r, savesAt));

  return declaring(query, [query, saves]);
};

/**
 * The item sessions in progress of a transition's `sittings` ({@link inProgressRules}), over the
 * latest saves `saves` of the same form.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name; its attempts since a save are `<queryName>AttemptedSince`.
 * @param delivery - The delivery level.
 * @param saves - The latest saves ({@link latestSavesParamsOf}).
 * @returns The read.
 */
const inProgressParamsOf = (
  queryName: string,
  delivery: DeliveryLevel,
  saves: ReturnType<typeof latestSavesParamsOf>,
) => {
  const attemptedSince = attemptedSinceParamsOf(`${queryName}AttemptedSince`, delivery, saves);
  const rules = inProgressRules(delivery);
  const query = g
    .query(queryName, delivery.layer)
    .over([saves, attemptedSince], { sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => rules.unattempted(r, p.sittings))
    .rule((r, p, [savesAt, attemptedSinceAt]) =>
      rules.resaved(r, p.sittings, savesAt, attemptedSinceAt),
    );

  return declaring(query, [query, attemptedSince, saves]);
};

/**
 * The rows of the item sessions in progress a close composes, in either form.
 */
type InProgressRows = RowsOf<ReturnType<typeof inProgressParamsOf>>;

/**
 * The item sessions the ends of the read's parts submit, by the close rule (QTI 3.0.1 §4.6, Table
 * 5.159.4-5), each by its key, as the sitting stands: what a grade's read reads before the end and
 * the end's write holds its attempts to, one rule per way a part's end submits, each a member of
 * one of those parts (`TestMember.part`) whose attempt is in progress ({@link inProgressRules}),
 * over the close's one latest saves:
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
 * @param delivery - The delivery level.
 * @returns The read's two rules, each given the rule, its sittings, the parts whose ends it reads
 *   and its sittings' item sessions in progress: the one of a part whose every presented member
 *   its end submits, and the one of a linear part's member on screen, given those members too.
 */
const closingRules = (delivery: DeliveryLevel) => {
  const { TestMember, TestPresented, TestSession } = delivery.relations;
  const parts = testPartsOf(delivery);
  const pin = learnerPinOf(delivery.learner);

  return {
    presented: (
      r: DeliveryRule,
      sittings: SittingRows,
      ending: PartRows,
      inProgressAt: InProgressRows,
    ) => {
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
        .atom(inProgressAt, { package: itemPackage, path: item, stage })
        .project({ package: itemPackage, path: item, stage });
    },
    linear: (
      r: DeliveryRule,
      sittings: SittingRows,
      ending: PartRows,
      inProgressAt: InProgressRows,
      shownAt: ShownRows,
    ) => {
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
        .atom(shownAt, { package: itemPackage, path: item, stage })
        .atom(TestMember, { document: item, itemPackage, package: pkg, part, path: test })
        .atom(inProgressAt, { package: itemPackage, path: item, stage })
        .project({ package: itemPackage, path: item, stage });
    },
  } as const;
};

/**
 * The item sessions the ends of a served read's parts submit ({@link closingRules}), over the
 * served latest saves `saves` of the same source: its parameters are its sittings query's, then
 * its parts query's.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name; the reads it composes are `<queryName>InProgress`,
 *   `<queryName>InProgressAttemptedSince`, `<queryName>Shown` and `<queryName>ShownLastShown`.
 * @param delivery - The delivery level.
 * @param source - The sittings and parts it reads and the layer it is declared at.
 * @param saves - The source's latest saves ({@link latestSavesOf}).
 * @returns The read.
 */
export const closingOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  Q extends g.AnyQueryProgram,
>(
  queryName: string,
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, Q>,
  saves: ReturnType<typeof latestSavesOf<N, S>>,
) => {
  const inProgress = inProgressOf(`${queryName}InProgress`, delivery, source, saves);
  const shown = shownMemberOf(`${queryName}Shown`, delivery, source);
  const rules = closingRules(delivery);
  const query = g
    .query(queryName, servedLayer(source))
    .params({ ...source.sittings.params, ...source.parts.params })
    .rule((r, p) =>
      rules.presented(
        r,
        sittingRowsAt(source.sittings, p),
        partRowsAt(source.parts, p),
        rowsAt(inProgress, p) as InProgressRows,
      ),
    )
    .rule((r, p) =>
      rules.linear(
        r,
        sittingRowsAt(source.sittings, p),
        partRowsAt(source.parts, p),
        rowsAt(inProgress, p) as InProgressRows,
        rowsAt(shown, p) as ShownRows,
      ),
    );

  return declaring(query, [query, testPartsOf(delivery), inProgress, shown]);
};

/**
 * The item sessions the ends of a transition's `parts` submit ({@link closingRules}), of its
 * `sittings`, over the latest saves `saves` of the same form: the form a write binds
 * (`closing.bind({ sittings: p.sittings, parts: p.parts })`).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param queryName - The read's name; the reads it composes are `<queryName>InProgress`,
 *   `<queryName>InProgressAttemptedSince`, `<queryName>Shown` and `<queryName>ShownLastShown`.
 * @param delivery - The delivery level.
 * @param saves - The latest saves ({@link latestSavesParamsOf}).
 * @returns The read.
 */
export const closingParamsOf = (
  queryName: string,
  delivery: DeliveryLevel,
  saves: ReturnType<typeof latestSavesParamsOf>,
) => {
  const inProgress = inProgressParamsOf(`${queryName}InProgress`, delivery, saves);
  const shown = shownMemberParamsOf(`${queryName}Shown`, delivery);
  const rules = closingRules(delivery);
  const query = g
    .query(queryName, delivery.layer)
    .over([inProgress, shown], {
      parts: g.relationParam(partHeading),
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p, [inProgressAt]) => rules.presented(r, p.sittings, p.parts, inProgressAt))
    .rule((r, p, [inProgressAt, shownAt]) =>
      rules.linear(r, p.sittings, p.parts, inProgressAt, shownAt),
    );

  return declaring(query, [query, testPartsOf(delivery), inProgress, shown]);
};

/**
 * What a served read of a close reads, each once: the latest saves of its source's sittings
 * ({@link latestSavesOf}, `servedSaves`), the one value its in-progress members and every copy of
 * a save read, and the members the ends of its source's parts submit ({@link closingOf},
 * `servedClosing`), each a served query whose parameters are the source's queries'.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The delivery level.
 * @param source - The sittings and parts it reads and the layer it is declared at.
 * @returns The reads.
 */
export const closeReadsOf = <
  N extends string,
  S extends g.AnyQueryProgram,
  Q extends g.AnyQueryProgram,
>(
  delivery: DeliveryLevel,
  source: SittingPartsSource<N, S, Q>,
) => {
  const saves = latestSavesOf("servedSaves", delivery, source);
  const reads = { closing: closingOf("servedClosing", delivery, source, saves), saves } as const;

  return declaring(reads, [reads.closing, reads.saves]);
};

/**
 * What a write's close reads, each once, in the transition form: the latest saves of its
 * `sittings` ({@link latestSavesParamsOf}, `saves`), and the members the ends of its `parts` submit
 * ({@link closingParamsOf}, `closing`), each bound to the write's own relation parameters.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The delivery level.
 * @returns The reads.
 */
export const closeReadsParamsOf = perLevel((delivery: DeliveryLevel) => {
  const saves = latestSavesParamsOf("saves", delivery);
  const reads = { closing: closingParamsOf("closing", delivery, saves), saves } as const;

  return declaring(reads, [reads.closing, reads.saves]);
});

/**
 * A write's close reads ({@link closeReadsParamsOf}).
 */
export type CloseReads = ReturnType<typeof closeReadsParamsOf>;
