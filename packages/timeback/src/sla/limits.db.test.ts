/**
 * `timebackLoaderLimitsOf` (`#timeback/sla/limits.ts`) over the loader's own served login, opened
 * on the run's database: the oracle is grizzle's PEAK-LOCKS measure of a loader call. The served
 * loader borrows the bulk units the measure counted; its served reserve covers the relations and
 * TOAST relations the call locked; the model the guard bounds a call by (the reserve, each
 * document's locks, each bulk unit's own lock) covers the measured peak at its 100 documents; and
 * the guard passes the most documents the lock table holds at `max_locks_per_transaction` 1024 and
 * refuses one more.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { documentBoundOf } from "@qti-pie/pantry/import/bulk.ts";
import type { Loaded } from "@qti-pie/pantry/import/pool.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Array as Arr, Effect, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import { loaderPeakLocks, timebackLoaderLimitsOf } from "#timeback/sla/limits.ts";

/**
 * A batch of `documents` documents, by label alone: the lock bounds count documents.
 *
 * @param documents - How many.
 * @returns The batch.
 */
const batchOf = (documents: number): Arr.NonEmptyReadonlyArray<Loaded> => {
  const batch = Array.from({ length: documents }, (_, at) => ({
    entries: [],
    label: `l${String(at).padStart(7, "0")}`,
  }));

  return Arr.isReadonlyArrayNonEmpty(batch) ? batch : assert.fail("an empty batch");
};

describe("sla/limits.ts, on the run's database", () => {
  it.effect(
    "bounds a loader call by its served reserve and bulk units, which cover PEAK-LOCKS' measured peak, and holds a batch to the lock table at max_locks_per_transaction 1024",
    () =>
      Effect.gen(function* servedLimits() {
        const { connection } = yield* fileConnections("load_limits");
        const limits = yield* Effect.provide(
          Effect.map(gRuntime.Db.open(loaderLogin.roles.loader, {}), (db) =>
            timebackLoaderLimitsOf(db.workload.loadItemPublished, () => 0),
          ),
          gRuntime.DbLayer.make({
            ...connection,
            login: loaderLogin,
            pool: { instances: 1, kind: "kept" },
          }),
        );
        const { bulk, reserve } = limits.locks;
        assert.strictEqual(
          bulk.length,
          loaderPeakLocks.bulkUnits,
          "the bulk units the measure counted",
        );
        assert.isAtLeast(
          reserve,
          loaderPeakLocks.relations + loaderPeakLocks.toast,
          "the served reserve covers the relations and TOAST relations the call locked",
        );
        assert.isAtLeast(
          reserve + limits.locksPerDocument * loaderPeakLocks.documents + bulk.length,
          loaderPeakLocks.total,
          "the guard's model covers the measured peak at its documents",
        );
        const maxLocks = 1024;
        const lockable = Math.floor((maxLocks - reserve - bulk.length) / limits.locksPerDocument);
        assert.deepStrictEqual(documentBoundOf(limits, maxLocks, batchOf(lockable)), Option.none());
        assert.deepStrictEqual(
          Option.map(
            documentBoundOf(limits, maxLocks, batchOf(lockable + 1)),
            ({ measured }) => measured,
          ),
          Option.some(lockable + 1),
        );
      }).pipe(Effect.provide(NodeServices.layer)),
  );
});
