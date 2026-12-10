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
import * as g from "@bjornpagen/grizzle";
import { Chars } from "@qti-pie/pantry/grammar/install.ts";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { asMicros, Micros, Moment, PartEndedBy, toMicros } from "#ledger/sittings.ts";

/**
 * The arms of {@link PartTitle}.
 */
export const PartTitleKind = g.closed.unordered("PartTitleKind", ["untitled", "titled"]);

/**
 * A part's title as its reader gives it: `titled` with the `title` its `qti-test-part` states, or
 * `untitled` where it states none (the attribute is optional, Table 7.19.1).
 */
export const PartTitle = g.variant("PartTitle", PartTitleKind, {
  titled: { title: Chars },
  untitled: {},
});

/**
 * The arms of {@link PartQuestions}.
 */
export const PartQuestionsKind = g.closed.unordered("PartQuestionsKind", ["memberless", "placed"]);

/**
 * Where a part's members stand in the sitting's order (`PartRange`): `placed`, the first and last
 * place they take, each of `PartRange`'s own type (`first` its exact integer, `last` its count),
 * so nothing is cast where a read makes it, or `memberless`, a part with no item ref, which takes
 * no place.
 */
export const PartQuestions = g.variant("PartQuestions", PartQuestionsKind, {
  memberless: {},
  placed: { first: g.exactInteger, last: g.natural },
});

/**
 * The arms of {@link PartLimit}.
 */
export const PartLimitKind = g.closed.unordered("PartLimitKind", [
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
export const PartLimit = g.variant("PartLimit", PartLimitKind, {
  budgeted: { micros: Micros },
  ranOut: { at: g.numeric, micros: Micros },
  unlimited: {},
  untimed: {},
});

/**
 * The arms of {@link PartFloor}.
 */
export const PartFloorKind = g.closed.unordered("PartFloorKind", ["unfloored", "floored"]);

/**
 * A part's minimum time (`PartMinimum`, its `min-time`, Table 7.40.1): `floored` with its
 * microseconds, or `unfloored`, a part with no `min-time`, whether or not it is on screen yet.
 */
export const PartFloor = g.variant("PartFloor", PartFloorKind, {
  floored: { micros: g.numeric },
  unfloored: {},
});

/**
 * The arms of {@link PartStanding}.
 */
export const PartStandingKind = g.closed.ordered("PartStandingKind", [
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
export const PartStanding = g.variant("PartStanding", PartStandingKind, {
  ended: { at: g.instant, by: g.closedId(PartEndedBy) },
  entry: {},
  open: {},
  openFloored: { unlockAt: g.numeric },
  openTimed: { endsAt: g.numeric },
  openTimedFloored: { endsAt: g.numeric, unlockAt: g.numeric },
});

/**
 * The parts of a sitting with their clocks, the read an application attaches under its own read of
 * a sitting, by the sitting's key its row carries (`#ledger/saved-rows.ts` SittingTerms): one row a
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
 * @returns The read of a sitting's parts, by the sitting's key.
 */
export const partClockOf = (delivery: DeliveryLevel) => {
  const {
    Attribute,
    PartBudget,
    PartClock,
    PartEnd,
    PartEndBy,
    PartMinimum,
    PartRange,
    PartRunOut,
    PartStop,
    PartUnlimited,
    PriorPart,
    TestPart,
    TestSession,
    TestVisit,
  } = delivery.relations;

  /**
   * Each part of each sitting's test, with the sitting and its test: what each read restricts to
   * its own sitting, by its parent's key, in its own rules.
   */
  const sittingParts = g.query(delivery).rule((r) => {
    const { child, stage, package: pkg, path } = g.v(TestSession, "clockTest");
    const { start: part, part: identifier, navigation, submission } = g.v(TestPart, "clockPart");

    return r
      .match(TestSession, { child, package: pkg, path, stage })
      .match(TestPart, {
        navigation,
        package: pkg,
        part: identifier,
        path,
        start: part,
        submission,
      })
      .find({ child, identifier, navigation, package: pkg, part, path, stage, submission });
  });

  /**
   * Each part the sitting entered: its first at its first candidate
   * session, a later one at the end of the part before it (`PriorPart`), each by its key.
   */
  const enteredParts = g
    .query(delivery)
    .rule((r) => {
      const parts = sittingParts;
      const { child, stage, package: pkg, path, part } = g.v(parts, "enteredFirst");

      return r
        .match(parts, { child, package: pkg, part, path, stage })
        .match(TestVisit, { child, k: 0n, stage })
        .where(r.not(PriorPart, { package: pkg, part, path }))
        .find({ child, part, stage });
    })
    .rule((r) => {
      const parts = sittingParts;
      const { child, stage, package: pkg, path, part } = g.v(parts, "enteredLater");
      const { prior } = g.v(PriorPart, "enteredAfter");

      return r
        .match(parts, { child, package: pkg, part, path, stage })
        .match(PriorPart, { package: pkg, part, path, prior })
        .match(PartEnd, { child, part: prior, stage })
        .find({ child, part, stage });
    });

  /**
   * Each ended part whose time ran out by its stop (`PartStop`, its end or a later sign of presence
   * committed before it): the end by time.
   */
  const endedByTime = g.query(delivery).rule((r) => {
    const { child, stage, part, at } = g.v(PartStop, "timedOutStop");
    const { at: ranOut } = g.v(PartRunOut, "timedOutRunOut");

    return r
      .match(PartStop, { at, child, part, stage })
      .match(PartRunOut, { at: ranOut, child, part, stage })
      .where(r.le(ranOut, g.Num.numeric(at)))
      .find({ child, part, stage });
  });

  /**
   * Each ended part's end: its instant and how it ended, `time` where its time ran out by its stop,
   * else its writer's `by`, three rules apart by the negation of the end by time.
   */
  const partEnds = g
    .query(delivery)
    .rule((r) => {
      const { at, child, part, stage } = g.v(PartEnd, "endByTime");

      return r
        .match(PartEnd, { at, child, part, stage })
        .match(endedByTime, { child, part, stage })
        .find({ at, by: PartEndedBy.handle("time"), child, part, stage });
    })
    .rule((r) => {
      const { at, child, part, stage } = g.v(PartEnd, "endByCandidate");

      return r
        .match(PartEnd, { at, by: PartEndBy.handle("candidate"), child, part, stage })
        .where(r.not(endedByTime, { child, part, stage }))
        .find({ at, by: PartEndedBy.handle("candidate"), child, part, stage });
    })
    .rule((r) => {
      const { at, child, part, stage } = g.v(PartEnd, "endByEvent");

      return r
        .match(PartEnd, { at, by: PartEndBy.handle("event"), child, part, stage })
        .where(r.not(endedByTime, { child, part, stage }))
        .find({ at, by: PartEndedBy.handle("event"), child, part, stage });
    });

  /**
   * Each sitting's part's standing and counted time, its nine rules apart by negations: entry,
   * open with no clock, open with a clock by whether it holds an applied limit and a minimum time,
   * and ended with no clock, an untimed clock or a timed one.
   */
  const standings = g
    .query(delivery)
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "entryPart");

      return r
        .match(sittingParts, { child, part, stage })
        .where(r.not(enteredParts, { child, part, stage }))
        .find({
          child,
          counted: g.Type.literal(Micros, toMicros(0n)),
          part,
          stage,
          standing: PartStanding.make("entry", {}),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "unclockedOpenPart");
      const key = { child, part, stage };

      return r
        .match(sittingParts, key)
        .match(enteredParts, key)
        .where(r.not(PartEnd, key), r.not(PartClock, key))
        .find({
          ...key,
          counted: g.Type.literal(Micros, toMicros(0n)),
          standing: PartStanding.make("open", {}),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "untimedOpenPart");
      const key = { child, part, stage };
      const { banked, during } = g.v(PartClock, "untimedOpenClock");

      return r
        .match(sittingParts, key)
        .match(PartClock, { ...key, banked, during })
        .where(r.not(PartEnd, key), r.not(PartBudget, key), r.not(PartMinimum, key))
        .find({
          ...key,
          counted: asMicros(
            g.Num.add(
              g.Type.base(banked),
              g.Num.numeric(
                g.Num.sub(
                  g.Num.sub(
                    g.Type.base(g.Range.upper(during, Moment)),
                    g.Type.base(g.Range.lower(during, Moment)),
                  ),
                  1n,
                ),
              ),
            ),
          ),
          standing: PartStanding.make("open", {}),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "flooredOpenPart");
      const key = { child, part, stage };
      const { banked, during } = g.v(PartClock, "flooredOpenClock");
      const { micros: floor } = g.v(PartMinimum, "flooredOpenMinimum");

      return r
        .match(sittingParts, key)
        .match(PartClock, { ...key, banked, during })
        .match(PartMinimum, { ...key, micros: floor })
        .where(r.not(PartEnd, key), r.not(PartBudget, key))
        .find({
          ...key,
          counted: asMicros(
            g.Num.add(
              g.Type.base(banked),
              g.Num.numeric(
                g.Num.sub(
                  g.Num.sub(
                    g.Type.base(g.Range.upper(during, Moment)),
                    g.Type.base(g.Range.lower(during, Moment)),
                  ),
                  1n,
                ),
              ),
            ),
          ),
          standing: PartStanding.make("openFloored", {
            unlockAt: g.Num.add(
              g.Num.numeric(g.Type.base(g.Range.lower(during, Moment))),
              g.Num.sub(floor, g.Type.base(banked)),
            ),
          }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "timedOpenPart");
      const key = { child, part, stage };
      const { banked, during } = g.v(PartClock, "timedOpenClock");
      const { micros } = g.v(PartBudget, "timedOpenBudget");

      return r
        .match(sittingParts, key)
        .match(PartClock, { ...key, banked, during })
        .match(PartBudget, { ...key, micros })
        .where(r.not(PartEnd, key), r.not(PartMinimum, key))
        .find({
          ...key,
          counted: asMicros(
            g.Logic.least(
              g.Num.add(
                g.Type.base(banked),
                g.Num.numeric(
                  g.Num.sub(
                    g.Num.sub(
                      g.Type.base(g.Range.upper(during, Moment)),
                      g.Type.base(g.Range.lower(during, Moment)),
                    ),
                    1n,
                  ),
                ),
              ),
              g.Num.numeric(g.Type.base(micros)),
            ),
          ),
          standing: PartStanding.make("openTimed", {
            endsAt: g.Num.add(
              g.Num.numeric(g.Type.base(g.Range.lower(during, Moment))),
              g.Num.sub(g.Type.base(micros), g.Type.base(banked)),
            ),
          }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "timedFlooredOpenPart");
      const key = { child, part, stage };
      const { banked, during } = g.v(PartClock, "timedFlooredOpenClock");
      const { micros } = g.v(PartBudget, "timedFlooredOpenBudget");
      const { micros: floor } = g.v(PartMinimum, "timedFlooredOpenMinimum");

      return r
        .match(sittingParts, key)
        .match(PartClock, { ...key, banked, during })
        .match(PartBudget, { ...key, micros })
        .match(PartMinimum, { ...key, micros: floor })
        .where(r.not(PartEnd, key))
        .find({
          ...key,
          counted: asMicros(
            g.Logic.least(
              g.Num.add(
                g.Type.base(banked),
                g.Num.numeric(
                  g.Num.sub(
                    g.Num.sub(
                      g.Type.base(g.Range.upper(during, Moment)),
                      g.Type.base(g.Range.lower(during, Moment)),
                    ),
                    1n,
                  ),
                ),
              ),
              g.Num.numeric(g.Type.base(micros)),
            ),
          ),
          standing: PartStanding.make("openTimedFloored", {
            endsAt: g.Num.add(
              g.Num.numeric(g.Type.base(g.Range.lower(during, Moment))),
              g.Num.sub(g.Type.base(micros), g.Type.base(banked)),
            ),
            unlockAt: g.Num.add(
              g.Num.numeric(g.Type.base(g.Range.lower(during, Moment))),
              g.Num.sub(floor, g.Type.base(banked)),
            ),
          }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "unclockedEndedPart");
      const key = { child, part, stage };
      const { at, by } = g.v(partEnds, "unclockedEnd");

      return r
        .match(sittingParts, key)
        .match(partEnds, { ...key, at, by })
        .where(r.not(PartClock, key))
        .find({
          ...key,
          counted: g.Type.literal(Micros, toMicros(0n)),
          standing: PartStanding.make("ended", { at, by }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "untimedEndedPart");
      const key = { child, part, stage };
      const { at, by } = g.v(partEnds, "untimedEnd");
      const { banked, during } = g.v(PartClock, "untimedEndedClock");

      return r
        .match(sittingParts, key)
        .match(partEnds, { ...key, at, by })
        .match(PartClock, { ...key, banked, during })
        .where(r.not(PartBudget, key))
        .find({
          ...key,
          counted: asMicros(
            g.Num.add(
              g.Type.base(banked),
              g.Num.numeric(
                g.Num.sub(
                  g.Num.sub(
                    g.Type.base(g.Range.upper(during, Moment)),
                    g.Type.base(g.Range.lower(during, Moment)),
                  ),
                  1n,
                ),
              ),
            ),
          ),
          standing: PartStanding.make("ended", { at, by }),
        });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "timedEndedPart");
      const key = { child, part, stage };
      const { at, by } = g.v(partEnds, "timedEnd");
      const { banked, during } = g.v(PartClock, "timedEndedClock");
      const { micros } = g.v(PartBudget, "timedEndedBudget");

      return r
        .match(sittingParts, key)
        .match(partEnds, { ...key, at, by })
        .match(PartClock, { ...key, banked, during })
        .match(PartBudget, { ...key, micros })
        .find({
          ...key,
          counted: asMicros(
            g.Logic.least(
              g.Num.add(
                g.Type.base(banked),
                g.Num.numeric(
                  g.Num.sub(
                    g.Num.sub(
                      g.Type.base(g.Range.upper(during, Moment)),
                      g.Type.base(g.Range.lower(during, Moment)),
                    ),
                    1n,
                  ),
                ),
              ),
              g.Num.numeric(g.Type.base(micros)),
            ),
          ),
          standing: PartStanding.make("ended", { at, by }),
        });
    });

  /**
   * Each test part's title, two rules apart by the negation of its `title` attribute.
   */
  const titles = g
    .query(delivery)
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "titledPart");
      const { value } = g.v(Attribute, "partTitle");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(Attribute, {
          kind: "qti-test-part",
          name: "title",
          package: pkg,
          path,
          start: part,
          value,
        })
        .find({ package: pkg, part, path, title: PartTitle.make("titled", { title: value }) });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "untitledPart");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .where(
          r.not(Attribute, {
            kind: "qti-test-part",
            name: "title",
            package: pkg,
            path,
            start: part,
          }),
        )
        .find({ package: pkg, part, path, title: PartTitle.make("untitled", {}) });
    });

  /**
   * Each test part's place in its sitting's order, two rules apart by the negation of its range.
   */
  const placements = g
    .query(delivery)
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "placedPart");
      const { first, last } = g.v(PartRange, "partQuestions");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .match(PartRange, { first, last, package: pkg, part, path })
        .find({
          package: pkg,
          part,
          path,
          questions: PartQuestions.make("placed", { first, last }),
        });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = g.v(TestPart, "memberlessPart");

      return r
        .match(TestPart, { package: pkg, path, start: part })
        .where(r.not(PartRange, { package: pkg, part, path }))
        .find({ package: pkg, part, path, questions: PartQuestions.make("memberless", {}) });
    });

  /**
   * Each sitting's part's limit, four rules apart: an applied limit that ran out or did not, the
   * unlimited grant, and neither, which "One budget a part" keeps apart.
   */
  const limits = g
    .query(delivery)
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "budgetedPart");
      const key = { child, part, stage };
      const { micros } = g.v(PartBudget, "partBudget");

      return r
        .match(sittingParts, key)
        .match(PartBudget, { ...key, micros })
        .where(r.not(PartRunOut, key))
        .find({ ...key, limit: PartLimit.make("budgeted", { micros }) });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "ranOutPart");
      const key = { child, part, stage };
      const { micros } = g.v(PartBudget, "ranOutBudget");
      const { at } = g.v(PartRunOut, "partRanOut");

      return r
        .match(sittingParts, key)
        .match(PartBudget, { ...key, micros })
        .match(PartRunOut, { ...key, at })
        .find({ ...key, limit: PartLimit.make("ranOut", { at, micros }) });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "unlimitedPart");
      const key = { child, part, stage };

      return r
        .match(sittingParts, key)
        .match(PartUnlimited, key)
        .find({ ...key, limit: PartLimit.make("unlimited", {}) });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "untimedPart");
      const key = { child, part, stage };

      return r
        .match(sittingParts, key)
        .where(r.not(PartBudget, key), r.not(PartUnlimited, key))
        .find({ ...key, limit: PartLimit.make("untimed", {}) });
    });

  /**
   * Each sitting's part's minimum time, two rules apart by the negation of `PartMinimum`.
   */
  const floors = g
    .query(delivery)
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "flooredPart");
      const key = { child, part, stage };
      const { micros } = g.v(PartMinimum, "partMinimum");

      return r
        .match(sittingParts, key)
        .match(PartMinimum, { ...key, micros })
        .find({ ...key, minimum: PartFloor.make("floored", { micros }) });
    })
    .rule((r) => {
      const { child, part, stage } = g.v(sittingParts, "unflooredPart");
      const key = { child, part, stage };

      return r
        .match(sittingParts, key)
        .where(r.not(PartMinimum, key))
        .find({ ...key, minimum: PartFloor.make("unfloored", {}) });
    });

  return (sitting: SittingTerms) =>
    g
      .query(delivery)
      .rule((r) => {
        const row = g.v(sittingParts, "clockSittingPart");
        const key = { child: row.child, part: row.part, stage: row.stage };
        const { counted, standing } = g.v(standings, "clockStanding");
        const { title } = g.v(titles, "clockTitle");
        const { questions } = g.v(placements, "clockQuestions");
        const { limit } = g.v(limits, "clockLimit");
        const { minimum } = g.v(floors, "clockMinimum");

        return r
          .match(sittingParts, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(standings, { ...key, counted, standing })
          .match(titles, { package: row.package, part: row.part, path: row.path, title })
          .match(placements, { package: row.package, part: row.part, path: row.path, questions })
          .match(limits, { ...key, limit })
          .match(floors, { ...key, minimum })
          .find({ ...row, counted, limit, minimum, questions, standing, title });
      })
      .orderBy(["part", "asc"]);
};
