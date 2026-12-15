/**
 * A sitting's parts and their clocks, as a delivery reads them every second: each part of the
 * sitting's test with where it stands, its time on screen so far, its time limit and when its time
 * ran out or will. QTI 3.0.1's words for it:
 *
 * - **A part's time** (§7.40): "For qti-assessment-sections, qti-test-parts and whole
 *   qti-assessment-tests the time limits relate to the durations of all the item sessions plus any
 *   other time spent navigating that part of the test", so each part has one clock, which counts
 *   its time on screen from its start (`PartClock`; spec reading `part-time-on-screen`).
 * - **Its limit** (Table 7.40.2): "max-time … This is the maximum duration, in seconds, allocated to
 *   the test", which "may be changed depending on the relevant accessibility values in the Personal
 *   Needs & Preferences settings for the learner" (§2.8.5): the applied limit the application
 *   states at the take (`PartBudget`), or the candidate's unlimited time (`PartUnlimited`, AfA PNP
 *   3.0 Table 5.6.3).
 * - **Its end by time**: a timed part ends the moment its counted time reaches its applied limit
 *   (`PartRunOut`), a fact derived at read, written by no timer; an end at or after it is the end
 *   "by time", whoever wrote it.
 *
 * Every field is one probe by the part's key, of its sitting's facts or of its test's content
 * (`PartRange`), so a read of a sitting of `p` parts is `p` probes a field: its bound, held by the
 * ledger's suite (`#ledger/results.db.test.ts`, the part clock's budget).
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { declaring } from "#ledger/declaring.schema.ts";
import { asMicros, Micros, PartEndBy, PartEndedBy } from "#ledger/sittings.schema.ts";
import { TestPartTitle } from "@qti-pie/qti/qti/tests.schema.ts";
import type { SittingTerms } from "#ledger/saved-rows.schema.ts";
import type { DeliveryLevel } from "#ledger/delivery.schema.ts";
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The arms of {@link PartTitle}.
 */
export const PartTitleKind = gSchema.unorderedEnumeration("PartTitleKind", ["untitled", "titled"]);

/**
 * A part's title as its reader gives it: `titled` with the `title` its `qti-test-part` states, or
 * `untitled` where it states none (the attribute is optional, Table 7.19.1), typed as pantry's
 * `TestPartTitle` holds it.
 */
export const PartTitle = gSchema.sum("PartTitle", PartTitleKind, {
  titled: { title: TestPartTitle.heading.title },
  untitled: {},
}, { titled: gSchema.noCheck, untitled: gSchema.noCheck });

/**
 * The arms of {@link PartQuestions}.
 */
export const PartQuestionsKind = gSchema.unorderedEnumeration("PartQuestionsKind", ["memberless", "placed"]);

/**
 * Where a part's members stand in the sitting's order (`PartRange`): `placed`, the first and last
 * place they take, each of `PartRange`'s own type (`first` its exact integer, `last` its count),
 * so nothing is cast where a read makes it, or `memberless`, a part with no item ref, which takes
 * no place.
 */
export const PartQuestions = gSchema.sum("PartQuestions", PartQuestionsKind, {
  memberless: {},
  placed: { first: gSchema.integral, last: gSchema.natural },
}, { memberless: gSchema.noCheck, placed: gSchema.noCheck });

/**
 * The arms of {@link PartLimit}.
 */
export const PartLimitKind = gSchema.unorderedEnumeration("PartLimitKind", [
  "untimed",
  "unlimited",
  "budgeted",
  "ranOut",
]);

/**
 * A part's time limit as it stands (Table 7.40.2, AfA PNP 3.0 Table 5.6.3): `untimed`, a part with
 * no `max-time`; `unlimited`, a timed part whose candidate has unlimited time (`PartUnlimited`);
 * `budgeted`, a timed part's applied limit in microseconds (`PartBudget`) whose time has not run
 * out; `ranOut`, that limit and the instant its time ran out (`PartRunOut`), in microseconds on
 * the database's clock. "One budget a part" keeps the four apart.
 */
export const PartLimit = gSchema.sum("PartLimit", PartLimitKind, {
  budgeted: { micros: Micros },
  ranOut: { at: gSchema.numeric, micros: Micros },
  unlimited: {},
  untimed: {},
}, { budgeted: gSchema.noCheck, ranOut: gSchema.noCheck, unlimited: gSchema.noCheck, untimed: gSchema.noCheck });

/**
 * The arms of {@link PartFloor}.
 */
export const PartFloorKind = gSchema.unorderedEnumeration("PartFloorKind", ["unfloored", "floored"]);

/**
 * A part's minimum time (`PartMinimum`, its `min-time`, Table 7.40.1): `floored` with its
 * microseconds, or `unfloored`, a part with no `min-time`, whether or not it is on screen yet.
 */
export const PartFloor = gSchema.sum("PartFloor", PartFloorKind, {
  floored: { micros: gSchema.numeric },
  unfloored: {},
}, { floored: gSchema.noCheck, unfloored: gSchema.noCheck });

/**
 * The arms of {@link PartStanding}.
 */
export const PartStandingKind = gSchema.enumeration("PartStandingKind", [
  "entry",
  "open",
  "openTimed",
  "openFloored",
  "openTimedFloored",
  "ended",
]);

/**
 * Where a sitting's part stands, with what each standing knows:
 *
 * - `entry`, before the sitting entered it.
 * - `open`, from its start to its end, with no projection: no clock yet (before its first sign of
 *   presence, while its clock has counted nothing), or a clock with neither an applied limit nor a
 *   minimum time.
 * - `openTimed`, an open part with a clock and an applied limit (`PartBudget`): `endsAt`, the instant
 *   it ends by time if the candidate stays on screen, its current stretch's first microsecond and
 *   the time the limit has left after its banked time.
 * - `openFloored`, an open part with a clock and a minimum time (`PartMinimum`, never scaled by
 *   additional time): `unlockAt`, the instant its counted time reaches the minimum if the candidate
 *   stays on screen ("Ended past its minimum"), its current stretch's first microsecond and what
 *   the minimum has left after its banked time, at or before that stretch's start where an earlier
 *   stretch reached it already. A projection, as `endsAt` is: the clock counts to the last sign and
 *   an end is no sign, so the candidate's end after `unlockAt` is admitted only once a sign at or
 *   after `unlockAt` has committed. A host that unlocks its control at `unlockAt` sends a beacon at
 *   or after it before the end.
 * - `openTimedFloored`, both: `endsAt` and `unlockAt`.
 * - `ended`, once it ended (`PartEnd`): `at`, its end's instant, and `by` ({@link PartEndedBy}),
 *   `time` where its time ran out by its end, else who ended it (`PartEnd.by`).
 */
export const PartStanding = gSchema.sum("PartStanding", PartStandingKind, {
  ended: { at: gSchema.timestamp, by: PartEndedBy.one },
  entry: {},
  open: {},
  openFloored: { unlockAt: gSchema.numeric },
  openTimed: { endsAt: gSchema.numeric },
  openTimedFloored: { endsAt: gSchema.numeric, unlockAt: gSchema.numeric },
}, { ended: gSchema.noCheck, entry: gSchema.noCheck, open: gSchema.noCheck, openFloored: gSchema.noCheck, openTimed: gSchema.noCheck, openTimedFloored: gSchema.noCheck });

/**
 * The read a nested relation starts from, as a parent query's `.nest` hands it to each child with
 * the parent's parameters, over the layer whose relations `N` names: Next exports no name for it
 * (grizzle query.ts `Read`).
 */
type ChildRead<N extends string> = Parameters<
  Parameters<ReturnType<gSchema.QueryBody<N, gSchema.ParamSpecs>["rule"]>["nest"]>[0][string]
>[0];

/**
 * The parts of a sitting with their clocks, the read an application attaches under its own read of
 * a sitting, by the sitting's key its row carries (`#ledger/saved-rows.schema.ts` SittingTerms): one row a
 * part of the sitting's test, in its test's order, ordered by `part`, its element's place. Every
 * field is total, each a fact or a variant whose arms name what the part is, never a maybe:
 *
 * - `identifier`, its `qti-test-part` identifier; `navigation` and `submission`, its modes.
 * - `standing` ({@link PartStanding}): `entry`, an `open` arm by what its clock projects, or `ended`
 *   with its end's instant and who or what ended it.
 * - `counted`, its time on screen so far, in microseconds: its clock's banked time and its current
 *   stretch's credit, to its last sign of presence (an ended part's to its stop), at most its
 *   applied limit, where its time ran out; 0 for a part with no clock yet.
 * - `title` ({@link PartTitle}) and `questions` ({@link PartQuestions}), the first and last place its
 *   members take in the sitting's order (`MemberPlace`).
 * - `limit` ({@link PartLimit}): untimed, unlimited, its applied limit, or that limit and the instant
 *   its time ran out.
 * - `minimum` ({@link PartFloor}), its minimum time, whether or not it has a clock yet, so a reader
 *   tells a part with no minimum from one not yet on screen.
 *
 * Each facet is a union of rules that partition the sitting's parts by negations, matched inline
 * at the part's key, so each row holds exactly one of each.
 *
 * @param delivery The delivery level.
 * @returns The read of a sitting's parts, a nested relation of the parent's read of a sitting
 *   (`.nest({ parts: (child, sitting) => partsOf(child, sitting) }, g.many)`), by the sitting's key.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const partClockOf = <const Root extends string, const Learner extends AnyLearnerBinding>(delivery: DeliveryLevel<Root, Learner>) => {
  const {
    PartBudget,
    PartClock,
    PartEnd,
    PartMinimum,
    PartRange,
    PartRunOut,
    PartStop,
    PartUnlimited,
    PriorPart,
    TestPart,
    TestPartTitle: PartTitleRows,
    TestSession,
    TestVisit,} = delivery.relations;

  /**
   * Each part of each sitting's test, with the sitting and its test: what each read restricts to
   * its own sitting, by its parent's key, in its own rules.
   */
  const sittingParts = gSchema.query("sittingParts", delivery.layer).rule((r) => {
    const { child, stage, package: pkg, path } = r.vars({ clockTest: TestSession }).clockTest;
    const { start: part, part: identifier, navigation, submission } = r.vars({ clockPart: TestPart }).clockPart;

    return r
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(TestPart, {
        navigation,
        package: pkg,
        part: identifier,
        path,
        start: part,
        submission,
      })
      .project({ child, identifier, navigation, package: pkg, part, path, stage, submission });
  });

  /**
   * Each part the sitting entered: its first at its first candidate
   * session, a later one at the end of the part before it (`PriorPart`), each by its key.
   */
  const enteredParts = gSchema
    .query("enteredParts", delivery.layer)
    .rule((r) => {
      const parts = sittingParts.bind({});
      const { child, stage, package: pkg, path, part } = r.vars({ enteredFirst: parts }).enteredFirst;

      return r
        .atom(parts, { child, package: pkg, part, path, stage })
        .atom(TestVisit, { child, k: 0n, stage })
        .select(r.antijoin(PriorPart, { package: pkg, part, path }))
        .project({ child, part, stage });
    })
    .rule((r) => {
      const parts = sittingParts.bind({});
      const { child, stage, package: pkg, path, part } = r.vars({ enteredLater: parts }).enteredLater;
      const { prior } = r.vars({ enteredAfter: PriorPart }).enteredAfter;

      return r
        .atom(parts, { child, package: pkg, part, path, stage })
        .atom(PriorPart, { package: pkg, part, path, prior })
        .atom(PartEnd, { child, part: prior, stage })
        .project({ child, part, stage });
    });

  /**
   * Each ended part whose time ran out by its stop (`PartStop`, its end or a later sign of presence
   * committed before it): the end by time.
   */
  const endedByTime = gSchema.query("endedByTime", delivery.layer).rule((r) => {
    const { child, stage, part, at } = r.vars({ timedOutStop: PartStop }).timedOutStop;
    const { at: ranOut } = r.vars({ timedOutRunOut: PartRunOut }).timedOutRunOut;

    return r
      .atom(PartStop, { at, child, part, stage })
      .atom(PartRunOut, { at: ranOut, child, part, stage })
      .select(gSchema.le(ranOut, gSchema.cast(gSchema.numeric, at)))
      .project({ child, part, stage });
  });

  /**
   * Each ended part's end: its instant and how it ended, `time` where its time ran out by its stop,
   * else its writer's `by`, three rules apart by the negation of the end by time.
   */
  const partEnds = gSchema
    .query("partEnds", delivery.layer)
    .rule((r) => {
      const { at, child, part, stage } = r.vars({ endByTime: PartEnd }).endByTime;

      return r
        .atom(PartEnd, { at, child, part, stage })
        .atom(endedByTime.bind({}), { child, part, stage })
        .project({ at, by: PartEndedBy.value.time, child, part, stage });
    })
    .rule((r) => {
      const { at, child, part, stage } = r.vars({ endByCandidate: PartEnd }).endByCandidate;

      return r
        .atom(PartEnd, { at, by: PartEndBy.value.candidate, child, part, stage })
        .select(r.antijoin(endedByTime.bind({}), { child, part, stage }))
        .project({ at, by: PartEndedBy.value.candidate, child, part, stage });
    })
    .rule((r) => {
      const { at, child, part, stage } = r.vars({ endByEvent: PartEnd }).endByEvent;

      return r
        .atom(PartEnd, { at, by: PartEndBy.value.event, child, part, stage })
        .select(r.antijoin(endedByTime.bind({}), { child, part, stage }))
        .project({ at, by: PartEndedBy.value.event, child, part, stage });
    });

  /**
   * Each sitting's part's standing and counted time, its nine rules apart by negations: entry,
   * open with no clock, open with a clock by whether it holds an applied limit and a minimum time,
   * and ended with no clock, an untimed clock or a timed one.
   */
  const standings = gSchema
    .query("standings", delivery.layer)
    .rule((r) => {
      const { child, part, stage } = r.vars({ entryPart: sittingParts.bind({}) }).entryPart;

      return r
        .atom(sittingParts.bind({}), { child, part, stage })
        .select(r.antijoin(enteredParts.bind({}), { child, part, stage }))
        .project({
          child,
          counted: Micros.of(gSchema.Decimal.ofInteger(0n)),
          part,
          stage,
          standing: PartStanding.make.entry({}),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ unclockedOpenPart: sittingParts.bind({}) }).unclockedOpenPart;
      const key = { child, part, stage };

      return r
        .atom(sittingParts.bind({}), key)
        .atom(enteredParts.bind({}), key)
        .select(gSchema.and(r.antijoin(PartEnd, key), r.antijoin(PartClock, key)))
        .project({
          ...key,
          counted: Micros.of(gSchema.Decimal.ofInteger(0n)),
          standing: PartStanding.make.open({}),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ untimedOpenPart: sittingParts.bind({}) }).untimedOpenPart;
      const key = { child, part, stage };
      const { banked, during } = r.vars({ untimedOpenClock: PartClock }).untimedOpenClock;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartClock, { ...key, banked, during })
        .select(gSchema.and(r.antijoin(PartEnd, key), r.antijoin(PartBudget, key), r.antijoin(PartMinimum, key)))
        .project({
          ...key,
          counted: asMicros(
            gSchema.add(
              banked,
              gSchema.cast(gSchema.numeric, gSchema.sub(
                  gSchema.sub(gSchema.upper(during), gSchema.lower(during)),
                  1n,
                )),
            ),
          ),
          standing: PartStanding.make.open({}),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ flooredOpenPart: sittingParts.bind({}) }).flooredOpenPart;
      const key = { child, part, stage };
      const { banked, during } = r.vars({ flooredOpenClock: PartClock }).flooredOpenClock;
      const { micros: floor } = r.vars({ flooredOpenMinimum: PartMinimum }).flooredOpenMinimum;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartClock, { ...key, banked, during })
        .atom(PartMinimum, { ...key, micros: floor })
        .select(gSchema.and(r.antijoin(PartEnd, key), r.antijoin(PartBudget, key)))
        .project({
          ...key,
          counted: asMicros(
            gSchema.add(
              banked,
              gSchema.cast(gSchema.numeric, gSchema.sub(
                  gSchema.sub(gSchema.upper(during), gSchema.lower(during)),
                  1n,
                )),
            ),
          ),
          standing: PartStanding.make.openFloored({
            unlockAt: gSchema.add(
              gSchema.cast(gSchema.numeric, gSchema.lower(during)),
              gSchema.sub(floor, banked),
            ),
          }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ timedOpenPart: sittingParts.bind({}) }).timedOpenPart;
      const key = { child, part, stage };
      const { banked, during } = r.vars({ timedOpenClock: PartClock }).timedOpenClock;
      const { micros } = r.vars({ timedOpenBudget: PartBudget }).timedOpenBudget;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartClock, { ...key, banked, during })
        .atom(PartBudget, { ...key, micros })
        .select(gSchema.and(r.antijoin(PartEnd, key), r.antijoin(PartMinimum, key)))
        .project({
          ...key,
          counted: asMicros(
            gSchema.least(
              gSchema.add(
                banked,
                gSchema.cast(gSchema.numeric, gSchema.sub(
                    gSchema.sub(
                      gSchema.upper(during),
                      gSchema.lower(during),
                    ),
                    1n,
                  )),
              ),
              gSchema.cast(gSchema.numeric, micros),
            ),
          ),
          standing: PartStanding.make.openTimed({
            endsAt: gSchema.add(
              gSchema.cast(gSchema.numeric, gSchema.lower(during)),
              gSchema.sub(micros, banked),
            ),
          }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ timedFlooredOpenPart: sittingParts.bind({}) }).timedFlooredOpenPart;
      const key = { child, part, stage };
      const { banked, during } = r.vars({ timedFlooredOpenClock: PartClock }).timedFlooredOpenClock;
      const { micros } = r.vars({ timedFlooredOpenBudget: PartBudget }).timedFlooredOpenBudget;
      const { micros: floor } = r.vars({ timedFlooredOpenMinimum: PartMinimum }).timedFlooredOpenMinimum;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartClock, { ...key, banked, during })
        .atom(PartBudget, { ...key, micros })
        .atom(PartMinimum, { ...key, micros: floor })
        .select(r.antijoin(PartEnd, key))
        .project({
          ...key,
          counted: asMicros(
            gSchema.least(
              gSchema.add(
                banked,
                gSchema.cast(gSchema.numeric, gSchema.sub(
                    gSchema.sub(
                      gSchema.upper(during),
                      gSchema.lower(during),
                    ),
                    1n,
                  )),
              ),
              gSchema.cast(gSchema.numeric, micros),
            ),
          ),
          standing: PartStanding.make.openTimedFloored({
            endsAt: gSchema.add(
              gSchema.cast(gSchema.numeric, gSchema.lower(during)),
              gSchema.sub(micros, banked),
            ),
            unlockAt: gSchema.add(
              gSchema.cast(gSchema.numeric, gSchema.lower(during)),
              gSchema.sub(floor, banked),
            ),
          }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ unclockedEndedPart: sittingParts.bind({}) }).unclockedEndedPart;
      const key = { child, part, stage };
      const { at, by } = r.vars({ unclockedEnd: partEnds.bind({}) }).unclockedEnd;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(partEnds.bind({}), { ...key, at, by })
        .select(r.antijoin(PartClock, key))
        .project({
          ...key,
          counted: Micros.of(gSchema.Decimal.ofInteger(0n)),
          standing: PartStanding.make.ended({ at, by }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ untimedEndedPart: sittingParts.bind({}) }).untimedEndedPart;
      const key = { child, part, stage };
      const { at, by } = r.vars({ untimedEnd: partEnds.bind({}) }).untimedEnd;
      const { banked, during } = r.vars({ untimedEndedClock: PartClock }).untimedEndedClock;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(partEnds.bind({}), { ...key, at, by })
        .atom(PartClock, { ...key, banked, during })
        .select(r.antijoin(PartBudget, key))
        .project({
          ...key,
          counted: asMicros(
            gSchema.add(
              banked,
              gSchema.cast(gSchema.numeric, gSchema.sub(
                  gSchema.sub(gSchema.upper(during), gSchema.lower(during)),
                  1n,
                )),
            ),
          ),
          standing: PartStanding.make.ended({ at, by }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ timedEndedPart: sittingParts.bind({}) }).timedEndedPart;
      const key = { child, part, stage };
      const { at, by } = r.vars({ timedEnd: partEnds.bind({}) }).timedEnd;
      const { banked, during } = r.vars({ timedEndedClock: PartClock }).timedEndedClock;
      const { micros } = r.vars({ timedEndedBudget: PartBudget }).timedEndedBudget;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(partEnds.bind({}), { ...key, at, by })
        .atom(PartClock, { ...key, banked, during })
        .atom(PartBudget, { ...key, micros })
        .project({
          ...key,
          counted: asMicros(
            gSchema.least(
              gSchema.add(
                banked,
                gSchema.cast(gSchema.numeric, gSchema.sub(
                    gSchema.sub(
                      gSchema.upper(during),
                      gSchema.lower(during),
                    ),
                    1n,
                  )),
              ),
              gSchema.cast(gSchema.numeric, micros),
            ),
          ),
          standing: PartStanding.make.ended({ at, by }),
        });
    });

  /**
   * Each test part's title, two rules apart by the negation of its `TestPartTitle` (pantry's, a
   * row only for a part that writes `title`).
   */
  const titles = gSchema
    .query("titles", delivery.layer)
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ titledPart: TestPart }).titledPart;
      const { title } = r.vars({ partTitle: PartTitleRows }).partTitle;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(PartTitleRows, { package: pkg, path, start: part, title })
        .project({ package: pkg, part, path, title: PartTitle.make.titled({ title }) });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ untitledPart: TestPart }).untitledPart;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .select(r.antijoin(PartTitleRows, { package: pkg, path, start: part }))
        .project({ package: pkg, part, path, title: PartTitle.make.untitled({}) });
    });

  /**
   * Each test part's place in its sitting's order, two rules apart by the negation of its range.
   */
  const placements = gSchema
    .query("placements", delivery.layer)
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ placedPart: TestPart }).placedPart;
      const { first, last } = r.vars({ partQuestions: PartRange }).partQuestions;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(PartRange, { first, last, package: pkg, part, path })
        .project({
          package: pkg,
          part,
          path,
          questions: PartQuestions.make.placed({ first, last }),
        });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ memberlessPart: TestPart }).memberlessPart;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .select(r.antijoin(PartRange, { package: pkg, part, path }))
        .project({ package: pkg, part, path, questions: PartQuestions.make.memberless({}) });
    });

  /**
   * Each sitting's part's limit, four rules apart: an applied limit that ran out or did not, the
   * unlimited grant, and neither, which "One budget a part" keeps apart.
   */
  const limits = gSchema
    .query("limits", delivery.layer)
    .rule((r) => {
      const { child, part, stage } = r.vars({ budgetedPart: sittingParts.bind({}) }).budgetedPart;
      const key = { child, part, stage };
      const { micros } = r.vars({ partBudget: PartBudget }).partBudget;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartBudget, { ...key, micros })
        .select(r.antijoin(PartRunOut, key))
        .project({ ...key, limit: PartLimit.make.budgeted({ micros }) });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ ranOutPart: sittingParts.bind({}) }).ranOutPart;
      const key = { child, part, stage };
      const { micros } = r.vars({ ranOutBudget: PartBudget }).ranOutBudget;
      const { at } = r.vars({ partRanOut: PartRunOut }).partRanOut;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartBudget, { ...key, micros })
        .atom(PartRunOut, { ...key, at })
        .project({ ...key, limit: PartLimit.make.ranOut({ at, micros }) });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ unlimitedPart: sittingParts.bind({}) }).unlimitedPart;
      const key = { child, part, stage };

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartUnlimited, key)
        .project({ ...key, limit: PartLimit.make.unlimited({}) });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ untimedPart: sittingParts.bind({}) }).untimedPart;
      const key = { child, part, stage };

      return r
        .atom(sittingParts.bind({}), key)
        .select(gSchema.and(r.antijoin(PartBudget, key), r.antijoin(PartUnlimited, key)))
        .project({ ...key, limit: PartLimit.make.untimed({}) });
    });

  /**
   * Each sitting's part's minimum time, two rules apart by the negation of `PartMinimum`.
   */
  const floors = gSchema
    .query("floors", delivery.layer)
    .rule((r) => {
      const { child, part, stage } = r.vars({ flooredPart: sittingParts.bind({}) }).flooredPart;
      const key = { child, part, stage };
      const { micros } = r.vars({ partMinimum: PartMinimum }).partMinimum;

      return r
        .atom(sittingParts.bind({}), key)
        .atom(PartMinimum, { ...key, micros })
        .project({ ...key, minimum: PartFloor.make.floored({ micros }) });
    })
    .rule((r) => {
      const { child, part, stage } = r.vars({ unflooredPart: sittingParts.bind({}) }).unflooredPart;
      const key = { child, part, stage };

      return r
        .atom(sittingParts.bind({}), key)
        .select(r.antijoin(PartMinimum, key))
        .project({ ...key, minimum: PartFloor.make.unfloored({}) });
    });

  const built = (child: ChildRead<DeliveryLevel<Root, Learner>["layer"]["relationNames"][number]>, sitting: SittingTerms) =>
    child
      .rule((r) => {
        const row = r.vars({ clockSittingPart: sittingParts.bind({}) }).clockSittingPart;
        const key = { child: row.child, part: row.part, stage: row.stage };
        const { counted, standing } = r.vars({ clockStanding: standings.bind({}) }).clockStanding;
        const { title } = r.vars({ clockTitle: titles.bind({}) }).clockTitle;
        const { questions } = r.vars({ clockQuestions: placements.bind({}) }).clockQuestions;
        const { limit } = r.vars({ clockLimit: limits.bind({}) }).clockLimit;
        const { minimum } = r.vars({ clockMinimum: floors.bind({}) }).clockMinimum;

        return r
          .atom(sittingParts.bind({}), row)
          .select(gSchema.and(gSchema.eq(row.child, sitting.child), gSchema.eq(row.stage, sitting.stage)))
          .atom(standings.bind({}), { ...key, counted, standing })
          .atom(titles.bind({}), { package: row.package, part: row.part, path: row.path, title })
          .atom(placements.bind({}), { package: row.package, part: row.part, path: row.path, questions })
          .atom(limits.bind({}), { ...key, limit })
          .atom(floors.bind({}), { ...key, minimum })
          .project({ ...row, counted, limit, minimum, questions, standing, title });
      })
      .orderBy((h) => [gSchema.asc(h.part)]);

  return declaring(built, [
    sittingParts,
    enteredParts,
    endedByTime,
    partEnds,
    standings,
    titles,
    placements,
    limits,
    floors,
  ]);
};
