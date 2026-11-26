/**
 * The second check over a whole composition: its seed children written through its own programs,
 * its population grown to each scale, and every student action measured at each, on fresh children,
 * its verdict read from the bar and the growth.
 *
 * @module
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Array as Arr, Effect, Layer, Record as Rec, Schema } from "effect";
import type pg from "pg";
import { backendsGone, measurePrepared, prepareAction } from "#plan-budget/actions.ts";
import type {
  ActionMeasureFailed,
  ActionRecord,
  Ended,
  ActionsSubject,
  StudentAction,
  StudentCallFailed,
} from "#plan-budget/actions.ts";
import { descentSlope, slopeOf } from "#plan-budget/growth.ts";
import type { Grow, PopulationRefused } from "#plan-budget/population.ts";

/**
 * A student action a composition declares that its programs do not hold yet: it is listed, and
 * fails, until they do.
 */
export interface PendingAction {
  readonly name: string;
  readonly barMs: number;
  readonly reason: string;
}

/**
 * A composition as the second check measures it: where, its unit, its seed, its population at 1x,
 * its actions, and the actions it declares but does not hold yet.
 */
export interface ActionsComposition<R, E> {
  readonly composition: string;
  readonly subject: ActionsSubject<R, E>;
  /**
   * The installation's superuser session, which grows the population.
   */
  readonly admin: pg.Client;
  /**
   * How the population grows (#plan-budget/population.ts): the shared copy of a unit column,
   * `copyUnits("child")`, or the composition's own.
   */
  readonly grow: Grow;
  /**
   * A unit's value from a name of letters and digits the check draws (`pbseed3`, `pbf10x2r0n0`).
   */
  readonly unitOf: (name: string) => string;
  readonly seedUnits: number;
  /**
   * A seed unit written through the composition's programs: the unit, and its ordinal among the
   * seed units from 0.
   */
  readonly seed: (unit: string, ordinal: number) => Effect.Effect<void, StudentCallFailed, R>;
  readonly unitsAt1x: number;
  readonly scales: readonly number[];
  readonly repeats: number;
  readonly actions: readonly StudentAction<R>[];
  /**
   * The bar each call of an action's preparation and warming is held to (`prepareAction`,
   * `measurePrepared`): a call
   * over it is a student write over its cold bar, so the action is stopped there, over.
   */
  readonly callBarMs: number;
  readonly pending: readonly PendingAction[];
  /**
   * Where the population's state is kept between runs: the seed written and the copies made.
   */
  readonly state: string;
}

/**
 * The population's state between runs: the copies made, whether the seed is written, and the runs
 * that measured it, whose count names each run's fresh children, so two runs of one tree on fresh
 * installations name the same children and touch the same keys.
 */
const PopulationStateSchema = Schema.Struct({
  copies: Schema.Number,
  runs: Schema.Number,
  seeded: Schema.Boolean,
});

/**
 * The population's state between runs.
 */
type PopulationState = typeof PopulationStateSchema.Type;

/**
 * A state file's text, decoded.
 */
const populationStateOf = Schema.decodeUnknownSync(Schema.fromJsonString(PopulationStateSchema));

/**
 * One action's verdict over every scale.
 */
export interface ActionVerdict {
  readonly action: string;
  readonly barMs: number;
  readonly verdict: "fail" | "pass";
  readonly reasons: readonly string[];
  readonly slope: number;
  readonly byScale: readonly {
    readonly scale: number;
    /**
     * The first fresh connection's CPU at the scale: the bar's number.
     */
    readonly cpuMs: number;
    /**
     * The least CPU of the scale's repeats, beside it.
     */
    readonly leastCpuMs: number;
    readonly pages: number;
    readonly wallMs: number;
    readonly waits: Readonly<Record<string, number>>;
    /**
     * Where the first fresh connection's measurement ended: a stop is over the bar.
     */
    readonly ended: Ended;
  }[];
}

/**
 * The prefix of every copied unit, before its copy's number.
 */
const copyPrefix = "pbc";

/**
 * The population's state as the last run left it.
 *
 * @param file - The state's file.
 * @returns The state; none written is an empty installation's.
 */
const stateOf = (file: string): PopulationState =>
  existsSync(file)
    ? populationStateOf(readFileSync(file, "utf-8"))
    : { copies: 0, runs: 0, seeded: false };

/**
 * The copies a scale needs: enough copies of the seed units that the installation holds the scale's
 * units.
 *
 * @param composition - The composition.
 * @param scale - The scale.
 * @returns The last copy's number.
 */
const copiesAt = <R, E>(composition: ActionsComposition<R, E>, scale: number): number =>
  Math.max(0, Math.ceil((scale * composition.unitsAt1x) / composition.seedUnits) - 1);

/**
 * One measured record, as a verdict reads it: the action, the population's size, and the action's
 * CPU, pages, wall time and waits there.
 */
export interface MeasuredAt {
  readonly action: string;
  readonly size: number;
  readonly cpuMs: number;
  readonly pages: number;
  readonly wallMs: number;
  readonly waits: Readonly<Record<string, number>>;
  readonly ended: Ended;
}

/**
 * The part of a measurement a stop was in, as a reason names it.
 */
const partNames = {
  act: "own call",
  prepare: "preparation's call",
  warm: "warming call",
} as const;

/**
 * An action's verdict over the scales it was measured at, in order of scale: at each, the first
 * fresh connection's CPU, the bar's number (edullm-bd, 2026-11-23), with the least of its repeats
 * beside it, and the least pages and wall time; over them, the pages' log-log slope; a reason for
 * every scale whose first connection is over its bar or was stopped (a stopped measurement is over
 * its bar, its CPU the watchdog's reading), and for a slope past the descents' bound.
 *
 * @param action - The action, by its name and bar.
 * @param records - Every record measured, of any action, each scale's in the order it was measured.
 * @returns The verdict.
 */
export const verdictOf = (
  action: { readonly name: string; readonly barMs: number },
  records: readonly MeasuredAt[],
): ActionVerdict => {
  const byScale = Rec.values(
    Arr.groupBy(
      records.filter((record) => record.action === action.name),
      (record) => String(record.size),
    ),
  )
    .map((runs) => ({
      cpuMs: Arr.headNonEmpty(runs).cpuMs,
      ended: Arr.headNonEmpty(runs).ended,
      leastCpuMs: Arr.reduce(runs, Number.POSITIVE_INFINITY, (least, { cpuMs }) =>
        Math.min(least, cpuMs),
      ),
      pages: Arr.reduce(runs, Number.POSITIVE_INFINITY, (least, { pages }) =>
        Math.min(least, pages),
      ),
      scale: Arr.headNonEmpty(runs).size,
      waits: Arr.lastNonEmpty(runs).waits,
      wallMs: Arr.reduce(runs, Number.POSITIVE_INFINITY, (least, { wallMs }) =>
        Math.min(least, wallMs),
      ),
    }))
    .toSorted((a, b) => a.scale - b.scale);
  const slope =
    byScale.length > 1 ? slopeOf(byScale.map(({ pages, scale }) => ({ pages, size: scale }))) : 0;
  const over = byScale.filter(
    ({ cpuMs, ended }) => ended.kind === "stopped" || cpuMs > action.barMs,
  );
  const reasons = [
    ...over.map(({ cpuMs, ended, scale }) =>
      ended.kind === "stopped"
        ? `stopped at ${String(scale)}x in its ${partNames[ended.during]} ${ended.call} at ${ended.cpuMs.toFixed(1)} ms, past its bar`
        : `${cpuMs.toFixed(1)} ms of database time at ${String(scale)}x, over ${String(action.barMs)} ms`,
    ),
    ...(slope > descentSlope
      ? [
          `pages grow with the data: log-log slope ${slope.toFixed(2)} over ${byScale.map(({ pages, scale }) => `${String(pages)} at ${String(scale)}x`).join(", ")}, past the descents' ${descentSlope.toFixed(2)}`,
        ]
      : []),
  ];

  return {
    action: action.name,
    barMs: action.barMs,
    byScale,
    reasons,
    slope,
    verdict: reasons.length === 0 ? "pass" : "fail",
  };
};

/**
 * One action's record at one scale, with the scale.
 */
export type ScaledRecord = ActionRecord & { readonly size: number };

/**
 * A run's records, each action's at each scale in the order measured, and every action's verdict,
 * the pending ones' among them.
 */
export interface MeasuredRun {
  readonly records: readonly ScaledRecord[];
  readonly verdicts: readonly ActionVerdict[];
}

/**
 * No table of the measured database autovacuums during the run: a background ANALYZE replans the
 * statements a measured action plans and moves its pages, and a background VACUUM's blocks land in
 * its relations' counts. The population's own VACUUM ANALYZE at each scale (`copyUnits`) stands it
 * as production's autovacuum keeps it.
 *
 * @param admin - The installation's superuser session.
 * @returns Completes once every table is set.
 */
const quiet = (admin: pg.Client) =>
  Effect.promise(() =>
    admin.query(`DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT c.oid::regclass AS name, c.reltoastrelid <> 0 AS toasted FROM pg_class AS c
      JOIN pg_namespace AS n ON n.oid = c.relnamespace
     WHERE c.relkind = 'r' AND n.nspname <> 'information_schema' AND n.nspname !~ '^pg_' LOOP
    EXECUTE format('ALTER TABLE %s SET (autovacuum_enabled = false)', t.name);
    IF t.toasted THEN
      EXECUTE format('ALTER TABLE %s SET (toast.autovacuum_enabled = false)', t.name);
    END IF;
  END LOOP;
END $$`),
  );

/**
 * Every action measured at every scale of a composition, its records appended to `out`, and its
 * verdicts.
 *
 * @param composition - The composition.
 * @param out - The records' file.
 * @returns The run's records and verdicts.
 */
export const measureActions = <R, E>(
  composition: ActionsComposition<R, E>,
  out: string,
): Effect.Effect<MeasuredRun, ActionMeasureFailed | E | PopulationRefused | StudentCallFailed> =>
  Effect.scoped(
    Effect.gen(function* measureActionsOf() {
      mkdirSync(path.dirname(composition.state), { recursive: true });
      yield* quiet(composition.admin);

      let state = stateOf(composition.state);
      const run = state.runs;

      state = { ...state, runs: run + 1 };
      writeFileSync(composition.state, JSON.stringify(state));

      if (!state.seeded) {
        yield* Effect.logInfo(
          `seeding ${String(composition.seedUnits)} units through the composition's programs`,
        );

        yield* Effect.scoped(
          Effect.flatMap(Layer.build(composition.subject.layer()), (seeding) =>
            Effect.provide(
              Effect.forEach(
                Array.from({ length: composition.seedUnits }, (_, n) => n),
                (n) => composition.seed(composition.unitOf(`pbseed${String(n)}`), n),
                { discard: true },
              ),
              seeding,
            ),
          ),
        );
        state = { ...state, copies: 0, seeded: true };
        writeFileSync(composition.state, JSON.stringify(state));
      }

      const records: ScaledRecord[] = [];

      for (const scale of composition.scales) {
        const last = copiesAt(composition, scale);
        const label = `${String(scale)}x`;

        if (last > state.copies) {
          yield* Effect.logInfo(
            `growing to ${String(scale)}x: copies ${String(state.copies + 1)} to ${String(last)}`,
          );

          yield* composition.grow(composition.admin, {
            first: state.copies + 1,
            last,
            prefix: copyPrefix,
          });
          state = { ...state, copies: last };
          writeFileSync(composition.state, JSON.stringify(state));
        }

        /**
         * Every action's children readied first, on one connection, as a warm server's would:
         * setup is not what is measured. The connection is closed, and its backend gone with its
         * statistics flushed, before any action is measured, so no reading of the relations' blocks
         * holds a preparation's.
         */
        const prepared = yield* Effect.scoped(
          Effect.gen(function* prepareEvery() {
            const preparation = yield* Layer.build(composition.subject.layer());
            const parts = [];

            for (const [at, action] of composition.actions.entries()) {
              for (let repeat = 0; repeat < composition.repeats; repeat += 1) {
                const child = composition.unitOf(
                  `pbf${String(scale)}x${String(at)}r${String(repeat)}n${String(run)}`,
                );

                parts.push({
                  action,
                  child,
                  part: yield* prepareAction(
                    composition.subject,
                    action,
                    label,
                    child,
                    composition.callBarMs,
                    preparation,
                  ),
                });
              }
            }

            return parts;
          }),
        );

        yield* backendsGone(composition.subject.statistics, composition.subject.loginRole);

        for (const { action, child, part } of prepared) {
          const record =
            part.kind === "stopped"
              ? part.record
              : yield* measurePrepared(
                  composition.subject,
                  action,
                  label,
                  child,
                  composition.callBarMs,
                  part.value,
                );

          records.push({ ...record, size: scale });
          appendFileSync(
            out,
            `${JSON.stringify({ composition: composition.composition, ...record, size: scale })}\n`,
          );
          yield* Effect.logInfo(
            `${composition.composition} ${action.name} at ${String(scale)}x: CPU ${record.cpuMs.toFixed(1)} ms (bar ${String(action.barMs)}), wall ${record.wallMs.toFixed(1)} ms, ${String(record.pages)} pages, ${String(record.relationPages)} of its relations, ${String(record.planned)} statements planned (${String(record.plannedBytes)} bytes), ${String(record.statements)} statements, waits ${JSON.stringify(record.waits)}`,
          );
        }
      }

      const measured = composition.actions.map((action) => verdictOf(action, records));
      const pending = composition.pending.map(({ barMs, name, reason }): ActionVerdict => ({
        action: name,
        barMs,
        byScale: [],
        reasons: [`not built: ${reason}`],
        slope: 0,
        verdict: "fail",
      }));

      return { records, verdicts: [...measured, ...pending] };
    }),
  );
