/**
 * The keys one pairing read (`versionDigestsOf` of `#qti-history/writes.schema.ts`) may ask,
 * checked before any SQL: at most {@link versionDigestsMax}, the least of the read's three bounds
 * (the coordinator's ruling, 2026-12-11).
 *
 * - The login's `sla` over twice the measured cost a key: {@link versionDigestsMax}, 1,666,172 keys
 *   at today's 48,319 ms. It sets the bound.
 * - Grizzle's `bulkKeys` (`@bjornpagen/grizzle/locks`): the keys of a bulk unit one call of a change
 *   member may take before it escalates. The read is no change member and borrows no unit, so no
 *   key of it is locked and this bound does not apply.
 * - PostgreSQL's Bind message limit, which grizzle holds every call to before it leases a session
 *   (its `fit`, refusing the call whole, "split the input across calls"). A key's encoded size is
 *   at most its identifier's bytes (`DocumentIdentifier`'s bound), its kind and its number, so the
 *   keys {@link versionDigestsMax} names fit within it.
 *
 * @module
 */
import { Effect, Schema } from "effect";
import { versionDigestsMax } from "#qti-history/logins.schema.ts";

/**
 * A pairing read asked more keys than one call may hold, refused whole before any SQL: split the
 * keys across calls of at most `limit`.
 */
export class VersionDigestsPastBound extends Schema.TaggedError<VersionDigestsPastBound>()(
  "VersionDigestsPastBound",
  { keys: Schema.Number, limit: Schema.Number },
) {
  /**
   * The count asked and the bound, in one sentence.
   */
  override get message(): string {
    return `A pairing read of ${String(this.keys)} keys is past its bound of ${String(this.limit)} a call. Split the keys across calls of at most ${String(this.limit)}.`;
  }
}

/**
 * The keys of one pairing read, refused before any SQL where they are past its bound.
 *
 * @param keys - The keys asked.
 * @returns The keys, or {@link VersionDigestsPastBound}.
 */
export const versionDigestKeys = <K>(keys: readonly K[]) =>
  keys.length > versionDigestsMax
    ? Effect.fail(VersionDigestsPastBound.make({ keys: keys.length, limit: versionDigestsMax }))
    : Effect.succeed(keys);
