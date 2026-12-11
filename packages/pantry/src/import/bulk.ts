/**
 * A bulk load: many packages imported in phases (design T; metis's and QTI-service's weekend
 * runbook), the one driver of every published write a load runs, pantry's own insert writes and a
 * level's above them (Timeback's `load*Published` on its loader login) alike, through the import's
 * seam (`ImportCalls` of `#pantry/import/package.ts`), so the phases, the statistics, the split of
 * a batch the transport refuses as too large, the names and the resume are one implementation.
 *
 * - **Phases.** Stimuli, then items, then tests, each phase's batches committed by every writer
 *   before the next starts, since a test's `qti-package:` members name items stored before it.
 * - **Statistics.** Refreshed by grizzle's typed `vacuumAnalyze` as the installation's owner, early
 *   in each phase, once its writers have committed the caller's number of packages, and again once
 *   every writer of the phase has joined: without them PostgreSQL plans the phase's reads over a
 *   table's empty statistics, which can stick at 0, and PlanetScale plans without advice (grizzle,
 *   e03-6).
 * - **Names.** Every package is stored under the name its caller gives it (`Loaded.name`, the
 *   converter's manifest's): the driver mints none, so a load re-run after a crash names each
 *   document as before, and each package it stored already is `unchanged`.
 * - **Split.** A batch grizzle's transport refuses as past its bound is written in halves
 *   (`importAdmittedThrough`), never restating the bound.
 * - **Admission.** On a pool of worker threads (`#pantry/import/pool.ts`), one per CPU the loader's
 *   process may run on, a lane's next batch while its current one is written: a loader on this host
 *   is bound by its own CPU, not by the database (BULK-LOAD).
 *
 * @module
 */
import type { Array as Arr, FileSystem, Path } from "effect";
import * as gDeploy from "@bjornpagen/grizzle/deploy";
import { Effect, Fiber, Ref } from "effect";
import { importAdmittedThrough } from "#pantry/import/package.ts";
import type { Admitted, ImportCalls, Imported, PackagesRefused } from "#pantry/import/package.ts";
import { admissionPool } from "#pantry/import/pool.ts";
import type { AdmissionPool, Loaded } from "#pantry/import/pool.ts";

/**
 * One phase of a load: its writers' lanes, each lane its batches in ascending order of names over
 * a range no other lane holds, each batch at most one call.
 */
export type LoadPhase<P extends Loaded = Loaded> =
  readonly (readonly Arr.NonEmptyReadonlyArray<P>[])[];

/**
 * The phases of a load, in the order they run: the stimuli and the items, which name no other
 * package, then the tests, whose `qti-package:` members name items stored before them.
 */
export interface LoadPhases<P extends Loaded = Loaded> {
  readonly items: LoadPhase<P>;
  readonly stimuli: LoadPhase<P>;
  readonly tests: LoadPhase<P>;
}

/**
 * How a load refreshes the planner's statistics: grizzle's typed `vacuumAnalyze` of the
 * installation `schema` over `deployment` (`@bjornpagen/grizzle/deploy`), which vacuums and
 * ANALYZEs every table (an immutable one frozen too) as the installation's owner, the role that
 * holds MAINTAIN on them (a login's `Db` or pool holds none and is refused 42501, so the type takes
 * a `Deployment`, which no login's handle is), and states any it counted empty of unknown size; and
 * `earlyAfter`, the number of packages a phase's writers commit before its early refresh, the
 * caller's (grizzle: "after the first few thousand").
 */
export interface LoadStatistics {
  readonly deployment: gDeploy.Deployment;
  readonly earlyAfter: number;
  readonly schema: string;
}

/**
 * A load's two statistics refreshes, by phase: `early`, while the phase's lanes still insert, which
 * corrects the planner's counts and must leave pages still being filled alone; and `end`, once
 * every lane has joined (the last of them the load's final refresh), which may also vacuum and
 * freeze the phase's settled tables. Two hooks, so each could take its own grizzle call; both take
 * `vacuumAnalyze`, which grizzle measured safe beside inserting lanes (F-XID, E3).
 */
export interface Refreshes<E, R> {
  readonly early: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
  readonly end: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>;
}

/**
 * The statistics refresh a load runs, by phase: grizzle's `vacuumAnalyze` over the load's
 * deployment.
 *
 * @param statistics - How the load refreshes the statistics.
 * @returns The refresh.
 */
const vacuumAnalyzeOf =
  (statistics: LoadStatistics) =>
  (
    phase: keyof LoadPhases,
  ): Effect.Effect<
    void,
    gDeploy.DeploymentError<gDeploy.VacuumAnalyzeReason>,
    FileSystem.FileSystem | Path.Path
  > =>
    gDeploy
      .vacuumAnalyze(statistics.deployment, statistics.schema)
      .pipe(
        Effect.asVoid,
        Effect.withSpan("import.bulkLoad.vacuumAnalyze", { attributes: { phase } }),
      );

/**
 * Write a lane's batches one after another, admitting each next batch on the pool while the one
 * before it is written, and refreshing the statistics once when the phase's committed packages
 * reach `statistics.earlyAfter` (`early`, the phase's own count and flag).
 *
 * @param pool - The admission pool.
 * @param calls - The write's calls.
 * @param lane - The lane's batches, in order.
 * @param early - Refresh the statistics once the phase has committed enough packages.
 * @returns What each batch did.
 */
const laneOf = <P extends Loaded, E, R, C>(
  pool: AdmissionPool,
  calls: ImportCalls<P, C>,
  lane: readonly Arr.NonEmptyReadonlyArray<P>[],
  early: (done: readonly Imported[]) => Effect.Effect<void, E, R>,
) =>
  Effect.gen(function* writeLane() {
    const done: (readonly Imported[])[] = [];
    const first = lane[0];
    let next: Fiber.Fiber<Arr.NonEmptyReadonlyArray<Admitted<P>>, PackagesRefused> | undefined =
      first === undefined ? undefined : yield* Effect.forkChild(pool.admit(first));
    for (let at = 0; next !== undefined; at += 1) {
      const admitted: Arr.NonEmptyReadonlyArray<Admitted<P>> = yield* Fiber.join(next);
      const following = lane[at + 1];
      next = following === undefined ? undefined : yield* Effect.forkChild(pool.admit(following));
      const written = yield* importAdmittedThrough(calls, admitted);
      yield* early(written);
      done.push(written);
    }

    return done;
  });

/**
 * Load documents in phases ({@link LoadPhases}) through a published write's calls: every document
 * admitted on a pool of worker threads, one per CPU the process may run on, a lane's next batch
 * while its current one is written; in each phase, its lanes at once and each lane's batches one
 * after another; the statistics refreshed once early, in the lane whose batch brings the phase's
 * committed packages to `statistics.earlyAfter`, and again once every lane has joined, whether the
 * phase's batches all committed or one was refused, so no committed row is left to plans over
 * empty statistics; then the next phase, only where this one committed whole. A phase with no
 * batch refreshes nothing.
 *
 * @param calls - The calls of the write the load drives: pantry's insert writes
 *   (`importCallsOf`), or a level's that unions its own rows with the batch's.
 * @param phases - The load's phases, every document's entries under its caller's name.
 * @param statistics - How the load refreshes the planner's statistics.
 * @returns What each batch did, phase by phase, lane by lane. Fails with the first refused batch's
 *   error, admission's or the write's, once its phase's statistics are refreshed, every phase
 *   before it committed and refreshed, or with the refresh's own error.
 */
export const bulkLoad = <P extends Loaded, C>(
  calls: ImportCalls<P, C>,
  phases: LoadPhases<P>,
  statistics: LoadStatistics,
) =>
  loadRefreshing(calls, phases, statistics.earlyAfter, {
    early: vacuumAnalyzeOf(statistics),
    end: vacuumAnalyzeOf(statistics),
  });

/**
 * {@link bulkLoad} with its refresh given: the driver itself, which a test of its order drives with
 * a refresh of its own.
 *
 * @param calls - The write's calls.
 * @param phases - The load's phases.
 * @param earlyAfter - The packages a phase commits before its early refresh.
 * @param refresh - The early and the end refresh, by phase.
 * @returns What each batch did, as {@link bulkLoad}.
 */
export const loadRefreshing = <P extends Loaded, E, R, C>(
  calls: ImportCalls<P, C>,
  phases: LoadPhases<P>,
  earlyAfter: number,
  refresh: Refreshes<E, R>,
) =>
  Effect.scoped(
    Effect.flatMap(admissionPool, (pool) =>
      Effect.forEach(["stimuli", "items", "tests"] as const, (phase) =>
        Effect.gen(function* loadPhase() {
          const lanes = phases[phase];
          if (lanes.every((lane) => lane.length === 0)) {
            return [];
          }

          const committed = yield* Ref.make(0);
          const refreshed = yield* Ref.make(false);
          const early = (done: readonly Imported[]) =>
            Effect.gen(function* earlyRefresh() {
              const total = yield* Ref.updateAndGet(committed, (sum) => sum + done.length);
              if (total >= earlyAfter && !(yield* Ref.getAndSet(refreshed, true))) {
                yield* refresh.early(phase);
              }
            });

          return yield* Effect.forEach(lanes, (lane) => laneOf(pool, calls, lane, early), {
            concurrency: Math.max(1, lanes.length),
          }).pipe(
            Effect.matchCauseEffect({
              onFailure: (cause) =>
                Effect.andThen(Effect.ignore(refresh.end(phase)), Effect.failCause(cause)),
              onSuccess: (done) => Effect.as(refresh.end(phase), done),
            }),
            Effect.withSpan("import.bulkLoad.phase", { attributes: { phase } }),
          );
        }),
      ),
    ),
  );
