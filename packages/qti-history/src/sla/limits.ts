/**
 * The bounds one call of `loader_app`'s load keeps (pantry's `CallLimits`, which `bulkLoad` holds
 * every batch to as `BatchPastBound`), so no caller types a number: the login's sla, the rate and
 * the wire beside it (`#qti-history/logins.schema.ts`), the lock reserve and bulk units its
 * caller's handle states, and the locks a document takes, derived from grizzle's PEAK-LOCKS
 * measure.
 *
 * PENDING(qti bulk.ts on Next): grizzle Next bounds a call's locks by its program's footprint (the
 * generated module's `footprint`, `R.admit` and `R.pack` over it), which supersedes the measured
 * locks here once pantry's `CallLimits` packs by it; until then the limits keep pantry's present
 * shape.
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
 * The lock table's entries one `loadItemPublished` call held at its peak, by kind: grizzle's
 * PEAK-LOCKS measure of a call of 100 documents of 3.08 MB each, relayed by QTI-service: 579
 * entries, 174 relations (with their indexes), 2 TOAST relations and 401 advisory locks, the call's
 * keys, one bulk unit's (`TimebackKey`) own lock among them.
 *
 * @limitKind measured
 * @owner Timeback's loader_app (`#qti-history/logins.schema.ts`)
 * @unit lock table entries
 * @scope one loadItemPublished call (transaction) of the login
 * @measure the call's pg_locks entries at its peak, by locktype
 * @evidence grizzle's PEAK-LOCKS measurement of loadItemPublished at 100 x 3.08 MB (relayed by QTI-service to lane POOL-FIX, 2026-12-11)
 * @observed 2026-12-11
 * @environment metis-box, PostgreSQL 19 local
 * @revalidate the PS-1280 run on Saturday 2026-12-13
 * @recorded 2026-12-11
 */
export const loaderPeakLocks = {
  advisory: 401,
  bulkUnits: 1,
  documents: 100,
  relations: 174,
  toast: 2,
  total: 579,
} as const;

/**
 * The lock table's entries one document of a loader call takes beside the call's reserve, its keys
 * of every unit: the peak's advisory locks less each bulk unit's own lock, over its documents,
 * (401 - 1) / 100 = 4.
 */
export const loaderLocksPerDocument =
  (loaderPeakLocks.advisory - loaderPeakLocks.bulkUnits) / loaderPeakLocks.documents;

/**
 * The keys of each bulk unit one document of a loader call takes: a document is one key of
 * `TimebackKey`, the one bulk unit the loader borrows.
 */
export const loaderBulkKeysPerDocument = 1;

/**
 * The limits of a `loader_app` load's calls: its sla, its member's locks, the
 * measured rate and the declared wire, the locks a document takes, and a call's bytes, its
 * documents' canonical texts and the level's texts its caller states of them.
 *
 * @param member - The load's write member's handle (`db.workload.loadItemPublished` of the
 *   loader's Db), whose `locks` are its served reserve and bulk units.
 * @param member.locks - Its locks.
 * @param levelBytesOf - The UTF-8 bytes of the texts the level adds to an admitted batch's call,
 *   its `ContentJson` texts and bodies, as the rate counts them.
 * @returns The limits.
 */
export const timebackLoaderLimitsOf = <P extends Loaded>(
  member: { readonly locks: CallLimits<P>["locks"] },
  levelBytesOf: (admitted: Arr.NonEmptyReadonlyArray<Admitted<P>>) => number,
): CallLimits<P> => ({
  bulkKeysPerDocument: loaderBulkKeysPerDocument,
  inputBytesOf: (admitted) => contentBytesOf(admitted) + levelBytesOf(admitted),
  locks: member.locks,
  locksPerDocument: loaderLocksPerDocument,
  rate: timebackLoaderRate,
  sla: { millis: timebackLoaderSla },
  wireBytesPerMs,
});
