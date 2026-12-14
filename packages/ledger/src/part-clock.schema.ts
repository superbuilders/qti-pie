import * as g from "@bjornpagen/grizzle/schema"
import { Micros, PartEndedBy } from "#ledger/sittings.schema.ts"
import { TestPartTitle } from "@qti-pie/qti/qti/tests.schema.ts"

/**
 * The arms of {@link PartTitle}.
 */
export const PartTitleKind = g.unorderedEnumeration("PartTitleKind", ["untitled", "titled"]);

/**
 * A part's title as its reader gives it: `titled` with the `title` its `qti-test-part` states, or
 * `untitled` where it states none (the attribute is optional, Table 7.19.1), typed as pantry's
 * `TestPartTitle` holds it.
 */
export const PartTitle = g.sum("PartTitle", PartTitleKind, {
  titled: { title: TestPartTitle.heading.title },
  untitled: {},
}, { titled: g.noCheck, untitled: g.noCheck });

/**
 * The arms of {@link PartQuestions}.
 */
export const PartQuestionsKind = g.unorderedEnumeration("PartQuestionsKind", ["memberless", "placed"]);

/**
 * Where a part's members stand in the sitting's order (`PartRange`): `placed`, the first and last
 * place they take, each of `PartRange`'s own type (`first` its exact integer, `last` its count),
 * so nothing is cast where a read makes it, or `memberless`, a part with no item ref, which takes
 * no place.
 */
export const PartQuestions = g.sum("PartQuestions", PartQuestionsKind, {
  memberless: {},
  placed: { first: g.integral, last: g.natural },
}, { memberless: g.noCheck, placed: g.noCheck });

/**
 * The arms of {@link PartLimit}.
 */
export const PartLimitKind = g.unorderedEnumeration("PartLimitKind", [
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
export const PartLimit = g.sum("PartLimit", PartLimitKind, {
  budgeted: { micros: Micros },
  ranOut: { at: g.numeric, micros: Micros },
  unlimited: {},
  untimed: {},
}, { budgeted: g.noCheck, ranOut: g.noCheck, unlimited: g.noCheck, untimed: g.noCheck });

/**
 * The arms of {@link PartFloor}.
 */
export const PartFloorKind = g.unorderedEnumeration("PartFloorKind", ["unfloored", "floored"]);

/**
 * A part's minimum time (`PartMinimum`, its `min-time`, Table 7.40.1): `floored` with its
 * microseconds, or `unfloored`, a part with no `min-time`, whether or not it is on screen yet.
 */
export const PartFloor = g.sum("PartFloor", PartFloorKind, {
  floored: { micros: g.numeric },
  unfloored: {},
}, { floored: g.noCheck, unfloored: g.noCheck });

/**
 * The arms of {@link PartStanding}.
 */
export const PartStandingKind = g.enumeration("PartStandingKind", [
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
export const PartStanding = g.sum("PartStanding", PartStandingKind, {
  ended: { at: g.timestamp, by: PartEndedBy.one },
  entry: {},
  open: {},
  openFloored: { unlockAt: g.numeric },
  openTimed: { endsAt: g.numeric },
  openTimedFloored: { endsAt: g.numeric, unlockAt: g.numeric },
}, { ended: g.noCheck, entry: g.noCheck, open: g.noCheck, openFloored: g.noCheck, openTimed: g.noCheck, openTimedFloored: g.noCheck });
