/**
 * A bulk load: many packages imported in phases (design T; metis's and QTI-service's weekend
 * runbook), the one driver of every published write a load runs, pantry's own insert writes and a
 * level's above them (Timeback's `load*Published` on its loader login) alike, through the import's
 * seam (`ImportCalls` of `#pantry/import/package.ts`), so the phases, the statistics, the split of
 * a batch the transport refuses as too large, the names and the resume are one implementation.
 *
 * - **Phases.** Stimuli, then items, then tests, each phase's batches committed by every writer
 *   before the next starts, since a test's `qti-package:` members name items stored before it.
 * - **Statistics.** Refreshed early in each phase, once its writers have committed the caller's
 *   number of packages, and again once every writer of the phase has joined: without them
 *   PostgreSQL plans the phase's reads over a table's empty statistics, which can stick at 0, and
 *   PlanetScale plans without advice (grizzle, e03-6). A refresh is the caller's argument until
 *   grizzle's typed `analyze` reaches the pin.
 * - **Names.** Every package is stored under the name its caller gives it (`QtiPackage.name`, the
 *   converter's manifest's): the driver mints none, so a load re-run after a crash names each
 *   document as before, and each package it stored already is `unchanged`.
 * - **Split.** A batch grizzle's transport refuses as past its bound is written in halves
 *   (`importPackagesThrough`), never restating the bound.
 *
 * @module
 */
import type { Array as Arr } from "effect";
import { Effect, Ref } from "effect";
import type { QtiPackage } from "#pantry/import/admit.ts";
import { importPackagesThrough } from "#pantry/import/package.ts";
import type { ImportCalls, Imported } from "#pantry/import/package.ts";

/**
 * One phase of a load: its writers' lanes, each lane its batches in ascending order of names over
 * a range no other lane holds, each batch at most one call.
 */
export type LoadPhase<P extends QtiPackage = QtiPackage> =
  readonly (readonly Arr.NonEmptyReadonlyArray<P>[])[];

/**
 * The phases of a load, in the order they run: the stimuli and the items, which name no other
 * package, then the tests, whose `qti-package:` members name items stored before them.
 */
export interface LoadPhases<P extends QtiPackage = QtiPackage> {
  readonly items: LoadPhase<P>;
  readonly stimuli: LoadPhase<P>;
  readonly tests: LoadPhase<P>;
}

/**
 * How a load refreshes the planner's statistics: `refresh`, by phase name, and `earlyAfter`, the
 * number of packages a phase's writers commit before its early refresh, the caller's (grizzle:
 * "after the first few thousand").
 */
export interface LoadStatistics<E, R> {
  readonly earlyAfter: number;
  readonly refresh: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
}

/**
 * Load packages in phases ({@link LoadPhases}) through a published write's calls: in each phase,
 * its lanes at once and each lane's batches one after another (`importPackagesThrough`); the
 * statistics refreshed once early, in the lane whose batch brings the phase's committed packages
 * to `statistics.earlyAfter`, and again once every lane has joined, whether the phase's batches all
 * committed or one was refused, so no committed row is left to plans over empty statistics; then
 * the next phase, only where this one committed whole. A phase with no batch refreshes nothing.
 *
 * @param calls - The calls of the write the load drives: pantry's insert writes
 *   (`importCallsOf`), or a level's that unions its own rows with the batch's.
 * @param phases - The load's phases, every package under its caller's name.
 * @param statistics - How the load refreshes the planner's statistics.
 * @returns What each batch did, phase by phase, lane by lane. Fails with the first refused batch's
 *   error once its phase's statistics are refreshed, every phase before it committed and
 *   refreshed, or with the refresh's own error.
 */
export const bulkLoad = <P extends QtiPackage, E, R>(
  calls: ImportCalls<P>,
  phases: LoadPhases<P>,
  statistics: LoadStatistics<E, R>,
) =>
  Effect.forEach(["stimuli", "items", "tests"] as const, (phase) =>
    Effect.gen(function* loadPhase() {
      const lanes = phases[phase];
      if (lanes.every((lane) => lane.length === 0)) {
        return [];
      }

      const committed = yield* Ref.make(0);
      const early = yield* Ref.make(false);
      const batchOf = (batch: Arr.NonEmptyReadonlyArray<P>) =>
        Effect.tap(importPackagesThrough(calls, batch), (done: readonly Imported[]) =>
          Effect.gen(function* earlyRefresh() {
            const total = yield* Ref.updateAndGet(committed, (sum) => sum + done.length);
            const first = total >= statistics.earlyAfter && !(yield* Ref.getAndSet(early, true));
            if (first) {
              yield* statistics.refresh(phase);
            }
          }),
        );

      return yield* Effect.forEach(lanes, (lane) => Effect.forEach(lane, batchOf), {
        concurrency: Math.max(1, lanes.length),
      }).pipe(
        Effect.matchCauseEffect({
          onFailure: (cause) =>
            Effect.andThen(Effect.ignore(statistics.refresh(phase)), Effect.failCause(cause)),
          onSuccess: (done) => Effect.as(statistics.refresh(phase), done),
        }),
        Effect.withSpan("import.bulkLoad.phase", { attributes: { phase } }),
      );
    }),
  );
