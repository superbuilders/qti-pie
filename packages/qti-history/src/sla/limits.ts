/**
 * The bounds one call of `loader_app`'s load keeps (pantry's `CallLimits`, which `bulkLoad` holds
 * every batch to as `BatchPastBound`), so no caller types a number: the login's sla, the rate and
 * the wire beside it (`#qti-history/logins.schema.ts`). Its locks are grizzle's own: each call is
 * admitted by its program's generated lock footprint before it is sent (`R.OverShare`), so no
 * measured count of locks is kept here.
 *
 * @module
 */
import type { Array as Arr } from "effect";
import { contentBytesOf } from "@qti-pie/qti/import/bulk.ts";
import type { CallLimits } from "@qti-pie/qti/import/bulk.ts";
import type { Admitted } from "@qti-pie/qti/import/package.ts";
import type { Loaded } from "@qti-pie/qti/import/pool.ts";
import {
  timebackLoaderRate,
  timebackLoaderSla,
  wireBytesPerMs,
} from "#qti-history/logins.schema.ts";

/**
 * The limits of a `loader_app` load's calls: its sla, the measured rate and the declared wire,
 * and a call's bytes, its documents' canonical texts and the level's texts its caller states of
 * them.
 *
 * @param levelBytesOf - The UTF-8 bytes of the texts the level adds to an admitted batch's call,
 *   its `ContentJson` texts and bodies, as the rate counts them.
 * @returns The limits.
 */
export const timebackLoaderLimitsOf = <P extends Loaded>(
  levelBytesOf: (admitted: Arr.NonEmptyReadonlyArray<Admitted<P>>) => number,
): CallLimits<P> => ({
  inputBytesOf: (admitted) => contentBytesOf(admitted) + levelBytesOf(admitted),
  rate: timebackLoaderRate,
  sla: { millis: timebackLoaderSla },
  wireBytesPerMs,
});
