import * as g from "@bjornpagen/grizzle/schema"
import { named } from "#ledger/laws.schema.ts"
import type { toMicros, Reading, sittingTablesOf, NumericTerm } from "./sittings.ts"

export const Micros = named("Micros", g.refinement("Micros", g.numericOf(20, 0)));

/**
 * The reach of every span of microseconds the ledger computes, either way: a budget less the time
 * a candidate session ran, or the sum of a member's spans of one sitting, each within a sitting's
 * applied limit, about 4 × 10^18 microseconds, and its difference with an instant.
 *
 * @limitKind derived
 * @owner the test runtime's clock
 * @unit microseconds
 * @scope each span {@link asMicros} casts
 * @derivation the greatest power of ten {@link Micros}' twenty digits hold
 */
export const microsReach = 10n ** 19n;

/**
 * Cast a span of microseconds a query computes into {@link Micros}, under grizzle's range guard
 * (README, "A partial operation is guarded"). Every such span lies within {@link microsReach}, so
 * the guard's other arm, zero, stands in no committed state.
 *
 * @param micros - The span, a numeric.
 * @returns It, as a Micros.
 */
export const asMicros = (micros: NumericTerm) =>
  g.cond(g.between(micros, -microsReach, microsReach), g.cast(Micros, g.cast(g.numericOf(20, 0), (micros))), __v1_g_Type_literal__awaits_typed_literal(/* v1: g.Type.literal(Micros, toMicros(0n)) */));

/**
 * The top of the database's clock as a presence window holds it, in microseconds since the Unix
 * epoch: 10000-01-01T00:00:00Z, the first microsecond past the last date grizzle holds, so every
 * microsecond of a window falls in a calendar day, which PresentTime credits it to as a `date`. A
 * reading, the microsecond past it and the grace past that are each well inside a bigint.
 *
 * @limitKind derived
 * @owner the presence readers (#ledger/delivery.ts PresentTime)
 * @unit microseconds since the Unix epoch
 * @scope each end of a presence window ({@link Moment}) and each reading ({@link Reading})
 * @derivation grizzle's `date` holds 0001-01-01 to 9999-12-31; the day after the last, in
 *   microseconds since 1970-01-01T00:00:00Z
 * @from grizzle's README, `date`
 */
export const clockTop = 253_402_300_800_000_000n;

export const Moment = named(
  "Presence moment",
  g.checkedRefinement("Moment", g.int8, (t) => g.between(t, 0n, clockTop)),
);

export const BrowserReading = named(
  "Browser reading",
  g.refinement("BrowserReading", g.int8),
);

/**
 * Who ended a part ({@link sittingTablesOf} PartEnd): `candidate`, the candidate's own end, their
 * submission of the part or their move on out of it; `event`, the delivery's "expected event"
 * (§2.5), an administration's end of a sitting nobody finished, or the test's end a CAT 1.0 step
 * makes where the session of the test's last adaptive section ended and nothing is left to present
 * (`#ledger/grading/writes.ts` finishEndOf). An end by time is no writer's: it is derived, an end
 * at or after the part's time ran out (`#ledger/part-clock.ts` partClockOf).
 */
export const PartEndBy = g.enumeration("PartEndBy", ["candidate", "event"]);

/**
 * How a part ended, as its clock's reader gives it (`#ledger/part-clock.ts` partClockOf): `time`
 * where its time ran out by its end, the end "by time" whoever closed it, a fact derived at read;
 * else who ended it ({@link PartEndBy}).
 */
export const PartEndedBy = g.enumeration("PartEndedBy", ["candidate", "event", "time"]);
