/**
 * The database's clock as a document's time: TimeBack's `createdAt` and `updatedAt` columns are
 * `timestamptz(3)`, so upstream stores `now()` rounded to the millisecond, and this store stamps
 * every write the same way.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { DocumentTime, documentTimeKey, timeTop } from "#qti-history/schema.ts";

/**
 * A write's reading of the database's clock, in microseconds since the Unix epoch (a clocked
 * member binds it, `{ now: "micros" }`).
 */
const clockMicros = g.param("now", g.int8);

/**
 * The reading rounded to the millisecond as PostgreSQL rounds a timestamp to precision 3: half
 * away from zero in its own epoch, 2000-01-01 (`AdjustTimestampForTypmod`, adding
 * `IntervalOffsets[3]`, 500, before dividing by `IntervalScales[3]`, 1000), which for every reading
 * of the clock, all after 2000, is half up; the Unix epoch lies a whole number of milliseconds
 * before PostgreSQL's, so the two count the same milliseconds.
 */
const roundedMicros = g.Num.mul(g.Num.div(g.Num.add(clockMicros, 500n), 1000n), 1000n);

/**
 * A write's time: the clock's reading as upstream's `timestamptz(3)` stores it, a
 * {@link DocumentTime}, whole milliseconds. A reading past the domain's last instant (the year
 * 10000) is none the clock gives; it falls to the epoch, which {@link DocumentTime} holds.
 */
export const stampedNow = g.Logic.when(
  g.Num.within(roundedMicros, 0n, timeTop - 1000n),
  (y) => g.Type.cast(y, DocumentTime, documentTimeKey),
  g.Type.cast(g.Type.literal(g.int8, 0n), DocumentTime, documentTimeKey),
);
