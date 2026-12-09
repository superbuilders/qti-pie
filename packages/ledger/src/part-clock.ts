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
import type { SittingTerms } from "#ledger/saved-rows.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { asMicros, Micros, Moment, toMicros } from "#ledger/sittings.ts";

/**
 * The parts of a sitting with their clocks, the read an application attaches under its own read of
 * a sitting, by the sitting's key its row carries (`#ledger/saved-rows.ts` SittingTerms): one row a
 * part of the sitting's test, in its test's order, ordered by `part`, its element's place (an
 * array child arrives in its query's own order, else its key's, the whole row of a union of rules):
 *
 * - `identifier`, its `qti-test-part` identifier; `navigation` and `submission`, its modes.
 * - `state` ({@link DeliveryLevel} `PartState`): `entry`, `open` or `ended`.
 * - `counted`, its time on screen so far, in microseconds: its clock's banked time and its current
 *   stretch's credit, to its last sign of presence (an ended part's to its stop), at most its
 *   applied limit, where its time ran out; 0 for a part with no clock yet.
 * - `title`, its `title` where it states one; `questions`, the first and last place its members take
 *   in the sitting's order (`MemberPlace`).
 * - `budget`, its applied limit in microseconds, for a timed part; `unlimited`, for a timed part
 *   whose candidate has unlimited time.
 * - `ranOutAt`, the instant its time ran out, in microseconds on the database's clock; `endsAt`, for
 *   an open timed part with a clock, the instant it ends by time if the candidate stays on screen:
 *   its last sign and the time it has left (its current stretch's first microsecond and the limit
 *   less its banked time); none before its first sign, whose clock reads its start and its limit.
 * - `minimum`, its minimum time in microseconds (`PartMinimum`, its `min-time`, Table 7.40.1), for a
 *   part with one, whether or not it has a clock yet, so a reader tells a part with no minimum from
 *   one not yet on screen.
 * - `unlockAt`, for an open part with a minimum time (`PartMinimum`, its `min-time`, Table 7.40.1,
 *   never scaled by additional time), the instant its counted time reaches the minimum if the
 *   candidate stays on screen ("Ended past its minimum"): its current stretch's first microsecond
 *   and what the minimum has left after its banked time, at or before that stretch's start where an
 *   earlier stretch reached it already; none before the part's first sign of presence, while its
 *   clock has counted nothing. It is a projection, as `endsAt` is: the clock counts to the last
 *   sign and an end is no sign, so the candidate's end after `unlockAt` is admitted only once a
 *   sign at or after `unlockAt` has committed, and refused while the last sign lies before it. A
 *   host that unlocks its control at `unlockAt` sends a beacon at or after it before the end.
 * - `endedAt`, its end's instant; `endedBy` (`PartEndedBy`), `time` where its time ran out by its
 *   end, else who ended it (`PartEnd.by`): a list of at most one, its three rules disjoint (an end
 *   by time, or one by its writer with no run-out by it), which grizzle's evidence proves no option
 *   of (docs/grizzle-findings.md, "A union of disjoint rules proves no option").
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
    PartEndedBy,
    PartMinimum,
    PartRange,
    PartRunOut,
    PartState,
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

  const partsOf = (sitting: SittingTerms) =>
    g
      .query(delivery)
      .rule((r) => {
        const all = sittingParts;
        const entered = enteredParts;
        const row = g.v(all, "entryPart");

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .where(r.not(entered, { child: row.child, part: row.part, stage: row.stage }))
          .find({
            ...row,
            counted: g.Type.literal(Micros, toMicros(0n)),
            state: PartState.handle("entry"),
          });
      })
      .rule((r) => {
        const all = sittingParts;
        const entered = enteredParts;
        const row = g.v(all, "unclockedOpenPart");
        const key = { child: row.child, part: row.part, stage: row.stage };

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(entered, key)
          .where(r.not(PartEnd, key), r.not(PartClock, key))
          .find({
            ...row,
            counted: g.Type.literal(Micros, toMicros(0n)),
            state: PartState.handle("open"),
          });
      })
      .rule((r) => {
        const all = sittingParts;
        const row = g.v(all, "untimedOpenPart");
        const key = { child: row.child, part: row.part, stage: row.stage };
        const { banked, during } = g.v(PartClock, "untimedOpenClock");

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(PartClock, { ...key, banked, during })
          .where(r.not(PartEnd, key), r.not(PartBudget, key))
          .find({
            ...row,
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
            state: PartState.handle("open"),
          });
      })
      .rule((r) => {
        const all = sittingParts;
        const row = g.v(all, "timedOpenPart");
        const key = { child: row.child, part: row.part, stage: row.stage };
        const { banked, during } = g.v(PartClock, "timedOpenClock");
        const { micros } = g.v(PartBudget, "timedOpenBudget");

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(PartClock, { ...key, banked, during })
          .match(PartBudget, { ...key, micros })
          .where(r.not(PartEnd, key))
          .find({
            ...row,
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
            state: PartState.handle("open"),
          });
      })
      .rule((r) => {
        const all = sittingParts;
        const row = g.v(all, "unclockedEndedPart");
        const key = { child: row.child, part: row.part, stage: row.stage };

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(PartEnd, key)
          .where(r.not(PartClock, key))
          .find({
            ...row,
            counted: g.Type.literal(Micros, toMicros(0n)),
            state: PartState.handle("ended"),
          });
      })
      .rule((r) => {
        const all = sittingParts;
        const row = g.v(all, "untimedEndedPart");
        const key = { child: row.child, part: row.part, stage: row.stage };
        const { banked, during } = g.v(PartClock, "untimedEndedClock");

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(PartEnd, key)
          .match(PartClock, { ...key, banked, during })
          .where(r.not(PartBudget, key))
          .find({
            ...row,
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
            state: PartState.handle("ended"),
          });
      })
      .rule((r) => {
        const all = sittingParts;
        const row = g.v(all, "timedEndedPart");
        const key = { child: row.child, part: row.part, stage: row.stage };
        const { banked, during } = g.v(PartClock, "timedEndedClock");
        const { micros } = g.v(PartBudget, "timedEndedBudget");

        return r
          .match(all, row)
          .where(r.eq(row.child, sitting.child), r.eq(row.stage, sitting.stage))
          .match(PartEnd, key)
          .match(PartClock, { ...key, banked, during })
          .match(PartBudget, { ...key, micros })
          .find({
            ...row,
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
            state: PartState.handle("ended"),
          });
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

  return (sitting: SittingTerms) =>
    partsOf(sitting)
      .attach(
        "title",
        (p) =>
          g.query(delivery).rule((r) => {
            const { value } = g.v(Attribute, "partTitle");

            return r
              .match(Attribute, {
                kind: "qti-test-part",
                name: "title",
                package: p.package,
                path: p.path,
                start: p.part,
                value,
              })
              .find({ title: value });
          }),
        "option",
      )
      .attach(
        "questions",
        (p) =>
          g.query(delivery).rule((r) => {
            const { first, last } = g.v(PartRange, "partQuestions");

            return r
              .match(PartRange, { first, last, package: p.package, part: p.part, path: p.path })
              .find({ first, last });
          }),
        "option",
      )
      .attach(
        "budget",
        (p) =>
          g.query(delivery).rule((r) => {
            const { micros } = g.v(PartBudget, "partBudget");

            return r
              .match(PartBudget, { child: p.child, micros, part: p.part, stage: p.stage })
              .find({ micros });
          }),
        "option",
      )
      .attach(
        "unlimited",
        (p) =>
          g
            .query(delivery)
            .rule((r) =>
              r
                .match(PartUnlimited, { child: p.child, part: p.part, stage: p.stage })
                .find({ part: p.part }),
            ),
        "option",
      )
      .attach(
        "ranOutAt",
        (p) =>
          g.query(delivery).rule((r) => {
            const { at } = g.v(PartRunOut, "partRanOut");

            return r
              .match(PartRunOut, { at, child: p.child, part: p.part, stage: p.stage })
              .find({ at });
          }),
        "option",
      )
      .attach(
        "endsAt",
        (p) =>
          g.query(delivery).rule((r) => {
            const { banked, during } = g.v(PartClock, "endingClock");
            const { micros } = g.v(PartBudget, "endingBudget");

            return r
              .match(PartClock, { banked, child: p.child, during, part: p.part, stage: p.stage })
              .match(PartBudget, { child: p.child, micros, part: p.part, stage: p.stage })
              .where(r.not(PartEnd, { child: p.child, part: p.part, stage: p.stage }))
              .find({
                at: g.Num.add(
                  g.Num.numeric(g.Type.base(g.Range.lower(during, Moment))),
                  g.Num.sub(g.Type.base(micros), g.Type.base(banked)),
                ),
              });
          }),
        "option",
      )
      .attach(
        "minimum",
        (p) =>
          g.query(delivery).rule((r) => {
            const { micros } = g.v(PartMinimum, "partMinimum");

            return r
              .match(PartMinimum, { child: p.child, micros, part: p.part, stage: p.stage })
              .find({ micros });
          }),
        "option",
      )
      .attach(
        "unlockAt",
        (p) =>
          g.query(delivery).rule((r) => {
            const { banked, during } = g.v(PartClock, "unlockingClock");
            const { micros } = g.v(PartMinimum, "unlockingMinimum");

            return r
              .match(PartClock, { banked, child: p.child, during, part: p.part, stage: p.stage })
              .match(PartMinimum, { child: p.child, micros, part: p.part, stage: p.stage })
              .where(r.not(PartEnd, { child: p.child, part: p.part, stage: p.stage }))
              .find({
                at: g.Num.add(
                  g.Num.numeric(g.Type.base(g.Range.lower(during, Moment))),
                  g.Num.sub(micros, g.Type.base(banked)),
                ),
              });
          }),
        "option",
      )
      .attach(
        "endedAt",
        (p) =>
          g.query(delivery).rule((r) => {
            const { at } = g.v(PartEnd, "partEndedAt");

            return r
              .match(PartEnd, { at, child: p.child, part: p.part, stage: p.stage })
              .find({ at });
          }),
        "option",
      )
      .attach(
        "endedBy",
        (p) =>
          g
            .query(delivery)
            .rule((r) =>
              r
                .match(endedByTime, { child: p.child, part: p.part, stage: p.stage })
                .find({ by: PartEndedBy.handle("time") }),
            )
            .rule((r) =>
              r
                .match(PartEnd, {
                  by: delivery.relations.PartEndBy.handle("candidate"),
                  child: p.child,
                  part: p.part,
                  stage: p.stage,
                })
                .where(r.not(endedByTime, { child: p.child, part: p.part, stage: p.stage }))
                .find({ by: PartEndedBy.handle("candidate") }),
            )
            .rule((r) =>
              r
                .match(PartEnd, {
                  by: delivery.relations.PartEndBy.handle("event"),
                  child: p.child,
                  part: p.part,
                  stage: p.stage,
                })
                .where(r.not(endedByTime, { child: p.child, part: p.part, stage: p.stage }))
                .find({ by: PartEndedBy.handle("event") }),
            ),
        "array",
      )
      .orderBy(["part", "asc"]);
};
