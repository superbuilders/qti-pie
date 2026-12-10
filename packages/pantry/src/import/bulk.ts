/**
 * A bulk load: many packages imported in phases (design T; metis's and QTI-service's weekend
 * runbook), each phase's batches committed by every writer before the planner's statistics of what
 * it wrote are refreshed, and only then the next phase. A load is done when its last phase's
 * statistics are refreshed: without them PostgreSQL plans the next phase's reads over empty
 * statistics, 20 to 180 times worse where no plan advice holds the plan (PlanetScale), so the
 * refresh is a step of the load's own, which no caller can leave out: {@link bulkLoad} takes it as
 * an argument and runs it once per phase that wrote, after all of that phase's writers have joined,
 * and never between batches.
 *
 * @module
 */
import type { Array as Arr } from "effect";
import { Effect } from "effect";
import type { QtiPackage } from "#pantry/import/admit.ts";
import { importPackages } from "#pantry/import/package.ts";
import type { Imported, ImportWorkload } from "#pantry/import/package.ts";

/**
 * One phase of a load: its writers' lanes, each lane its batches in ascending order of names over
 * a range no other lane holds, each batch at most one call.
 */
export type LoadPhase = readonly (readonly Arr.NonEmptyReadonlyArray<QtiPackage>[])[];

/**
 * The phases of a load, in the order they run: the stimuli and the items, which name no other
 * package, then the tests, whose `qti-package:` members name items stored before them.
 */
export interface LoadPhases {
  readonly items: LoadPhase;
  readonly stimuli: LoadPhase;
  readonly tests: LoadPhase;
}

/**
 * Load packages in phases ({@link LoadPhases}): in each phase, its lanes at once and each lane's
 * batches one after another (`importPackages`); then, once every lane has joined, the phase's
 * statistics refreshed by `refreshStatistics`, whether the phase's batches all committed or one was
 * refused, wherever any batch of it ran, so no committed row is left to plans over empty
 * statistics; then the next phase, only where this one committed whole. A phase with no batch
 * refreshes nothing. The refresh is the installation's: grizzle's typed `analyze` of the
 * installation run as its migration identity (`@bjornpagen/grizzle/deploy`), which ANALYZEs every
 * table and restates any still counted empty; until it is published, the runbook's operations step
 * runs ANALYZE at each phase's end and passes that step here.
 *
 * @param workload - The uploader workload.
 * @param phases - The load's phases.
 * @param refreshStatistics - Refresh the planner's statistics of the installation, by phase name.
 * @returns What each batch did, phase by phase, lane by lane. Fails with the first refused batch's
 *   error once its phase's statistics are refreshed, every phase before it committed and
 *   refreshed, or with the refresh's own error.
 */
export const bulkLoad = <E, R>(
  workload: ImportWorkload,
  phases: LoadPhases,
  refreshStatistics: (phase: keyof LoadPhases) => Effect.Effect<void, E, R>,
) =>
  Effect.forEach(["stimuli", "items", "tests"] as const, (phase) => {
    const lanes = phases[phase];
    const load = Effect.forEach(
      lanes,
      (lane) => Effect.forEach(lane, (batch) => importPackages(workload, batch)),
      { concurrency: Math.max(1, lanes.length) },
    );

    return lanes.every((lane) => lane.length === 0)
      ? Effect.succeed<readonly (readonly (readonly Imported[])[])[]>([])
      : load.pipe(
          Effect.matchCauseEffect({
            onFailure: (cause) =>
              Effect.andThen(Effect.ignore(refreshStatistics(phase)), Effect.failCause(cause)),
            onSuccess: (done) => Effect.as(refreshStatistics(phase), done),
          }),
          Effect.withSpan("import.bulkLoad.phase", { attributes: { phase } }),
        );
  });
