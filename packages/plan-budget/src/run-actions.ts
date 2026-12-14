/**
 * The second check over a whole composition: its seed children written through its own programs,
 * its population grown to each scale, and every student action measured at each, on fresh children,
 * its verdict read from the bar and the growth.
 *
 * @module
 */
import { existsSync } from "node:fs";
import { Array as Arr, Effect, Layer, Option, Record as Rec, Schema } from "effect";
import type pg from "pg";
import { ActionRecord, measureAction } from "#plan-budget/actions.ts";
import type {
  ActionMeasureFailed,
  ActionsSubject,
  StoppedPart,
  StudentAction,
  StudentCallFailed,
} from "#plan-budget/actions.ts";
import type { WatchFailed } from "#plan-budget/backend.ts";
import { descentSlope, slopeOf } from "#plan-budget/growth.ts";
import type { Grow, PopulationRefused } from "#plan-budget/population.ts";
import { store, storedIn, storeLine } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * An action's bar: its name and the milliseconds of database time it is held to.
 */
export interface Bar {
  readonly name: string;
  readonly barMs: number;
}

/**
 * A student action a composition declares that its programs do not hold yet: it is listed, and
 * fails, until they do.
 */
interface PendingAction {
  readonly name: string;
  readonly barMs: number;
  readonly reason: string;
}

/**
 * A composition as the second check measures it: where, its unit, its seed, its population at 1x,
 * its actions, and the actions it declares but does not hold yet.
 */
interface ActionsComposition<R, E> {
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
   * A unit's value from a name of letters and digits the check draws (`pbseed3`, `pbf10x2r0t…`).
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
   * The bar each call of an action's preparation and warming is held to (`measureAction`): a call
   * over it is a student write over its cold bar, so the action is stopped there, over.
   */
  readonly callBarMs: number;
  readonly pending: readonly PendingAction[];
  /**
   * Where the population's state is kept between runs: the seed written and the copies made. It
   * is a file of the installation's secrets folder, which a fresh installation makes anew
   * (#plan-budget/install.ts), so no state outlives the installation whose population it counted.
   */
  readonly state: string;
}

/**
 * The population's state between runs, kept once its seed is written: how many copies of the seed
 * units it holds. No state kept is an installation with no seed.
 */
const Seeded = Schema.Struct({ copies: Schema.Number });

/**
 * One action's verdict over every scale: a pass, every scale measured within its bar and its pages
 * flat; or a fail, with its reasons. The slope is the pages' log-log slope over the scales whose
 * first connection was measured, where two or more were.
 */
export type ActionVerdict =
  | {
      readonly kind: "pass";
      readonly action: string;
      readonly barMs: number;
      readonly slope: Option.Option<number>;
      readonly byScale: Arr.NonEmptyReadonlyArray<ScaleVerdict>;
    }
  | {
      readonly kind: "fail";
      readonly action: string;
      readonly barMs: number;
      readonly reasons: Arr.NonEmptyReadonlyArray<string>;
      readonly slope: Option.Option<number>;
      readonly byScale: readonly ScaleVerdict[];
    };

/**
 * One scale of an action's verdict, as its first fresh connection's measurement ended: measured,
 * with the least of the scale's measured repeats beside it, or stopped, of which only the stop is
 * known.
 */
export type ScaleVerdict =
  | {
      readonly kind: "measured";
      readonly scale: number;
      /**
       * The first fresh connection's CPU at the scale: the bar's number.
       */
      readonly cpuMs: number;
      /**
       * The least CPU of the scale's measured repeats, beside it.
       */
      readonly leastCpuMs: number;
      readonly pages: number;
      readonly wallMs: number;
      readonly waits: Readonly<Record<string, number>>;
    }
  | {
      readonly kind: "stopped";
      readonly scale: number;
      readonly during: StoppedPart;
      readonly call: string;
      /**
       * The stopped call's CPU at the stop.
       */
      readonly cpuMs: number;
    };

/**
 * The prefix of every copied unit, before its copy's number.
 */
const copyPrefix = "pbc";

/**
 * The population's state as the last run left it.
 *
 * @param file - The state's file.
 * @returns The copies its seed holds, or none where no seed was written.
 */
const stateOf = (file: string): Effect.Effect<Option.Option<number>, StoreFailed> =>
  existsSync(file)
    ? Effect.map(storedIn(Seeded, file), ({ copies }) => Option.some(copies))
    : Effect.succeed(Option.none());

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
 * One line of the second check's records: the composition, and one action's record at one
 * population.
 */
export const RecordLine = Schema.Struct({ composition: Schema.String, record: ActionRecord });

/**
 * The part of a measurement a stop was in, as a reason names it.
 */
export const partNames = {
  act: "own call",
  prepare: "preparation's call",
  warm: "warming call",
} as const;

/**
 * What a stop in each part left of the action, as a log line says it.
 */
const partOutcomes = {
  act: "the action did not finish",
  prepare: "the action did not run",
  warm: "the action did not run",
} as const;

/**
 * A record's log line: a measured record's numbers, or a stopped one's part, call and CPU at the
 * stop, against the bar that part is held to, and what the stop left of the action.
 *
 * @param composition - The composition's name.
 * @param record - The record.
 * @param bars - The action's bar, which its own calls are held to, and the call bar, which each
 *   call of its preparation and warming is.
 * @returns The line.
 */
export const recordLine = (
  composition: string,
  record: ActionRecord,
  bars: { readonly actionMs: number; readonly callMs: number },
): string => {
  const at = `${composition} ${record.action} at ${String(record.size)}x`;

  switch (record.kind) {
    case "measured": {
      return `${at}: CPU ${record.cpuMs.toFixed(1)} ms (bar ${String(bars.actionMs)}), wall ${record.wallMs.toFixed(1)} ms, ${String(record.pages)} pages, ${String(record.statements)} statements, waits ${JSON.stringify(record.waits)}`;
    }
    case "stopped": {
      return `${at}: STOPPED in its ${partNames[record.during]} ${record.call} at ${record.cpuMs.toFixed(1)} ms CPU (bar ${String(record.during === "act" ? bars.actionMs : bars.callMs)}); ${partOutcomes[record.during]}`;
    }
  }
};

/**
 * One scale's verdict from its records, in the order they were measured: the first fresh
 * connection's ending, the bar's number (edullm-bd, 2026-11-23); where it was measured, the least
 * CPU, pages and wall time of the scale's measured repeats beside it, a stopped repeat measuring
 * nothing.
 *
 * @param runs - The scale's records, the first measured first.
 * @returns The scale's verdict.
 */
const scaleVerdictOf = (runs: Arr.NonEmptyReadonlyArray<ActionRecord>): ScaleVerdict => {
  const first = Arr.headNonEmpty(runs);

  switch (first.kind) {
    case "stopped": {
      return {
        call: first.call,
        cpuMs: first.cpuMs,
        during: first.during,
        kind: "stopped",
        scale: first.size,
      };
    }
    case "measured": {
      const measured = Arr.prepend(
        Arr.filter(Arr.tailNonEmpty(runs), (run) => run.kind === "measured"),
        first,
      );
      const least = (of: (run: (typeof measured)[number]) => number) =>
        Arr.reduce(measured, of(first), (smallest, run) => Math.min(smallest, of(run)));

      return {
        cpuMs: first.cpuMs,
        kind: "measured",
        leastCpuMs: least(({ cpuMs }) => cpuMs),
        pages: least(({ pages }) => pages),
        scale: first.size,
        waits: Arr.lastNonEmpty(measured).waits,
        wallMs: least(({ wallMs }) => wallMs),
      };
    }
  }
};

/**
 * A scale's reasons to fail: its stop, a stopped measurement over its bar whatever else is true,
 * or its first connection's CPU over the bar.
 *
 * @param scale - The scale's verdict.
 * @param barMs - The action's bar.
 * @returns Its reasons, none for a measured scale within the bar.
 */
const scaleReasonsOf = (scale: ScaleVerdict, barMs: number): readonly string[] => {
  switch (scale.kind) {
    case "stopped": {
      return [
        `stopped at ${String(scale.scale)}x in its ${partNames[scale.during]} ${scale.call} at ${scale.cpuMs.toFixed(1)} ms, past its bar`,
      ];
    }
    case "measured": {
      return scale.cpuMs > barMs
        ? [
            `${scale.cpuMs.toFixed(1)} ms of database time at ${String(scale.scale)}x, over ${String(barMs)} ms`,
          ]
        : [];
    }
  }
};

/**
 * An action's verdict over the scales it was measured at, in order of scale (`scaleVerdictOf`);
 * over the scales measured, where two or more were, the pages' log-log slope; a reason for every
 * scale whose first connection is over its bar or was stopped (a stopped measurement is over its
 * bar, its CPU the watchdog's reading), for a slope past the descents' bound, and for an action
 * with no record at all, which no measurement passed.
 *
 * @param action - The action, by its name and bar.
 * @param records - Every record, of any action, each scale's in the order it was measured.
 * @returns The verdict.
 */
export const verdictOf = (action: Bar, records: readonly ActionRecord[]): ActionVerdict => {
  const byScale = Rec.values(
    Arr.groupBy(
      records.filter((record) => record.action === action.name),
      (record) => String(record.size),
    ),
  )
    .map(scaleVerdictOf)
    .toSorted((a, b) => a.scale - b.scale);
  const paged = byScale.flatMap((scale) =>
    scale.kind === "measured" ? [{ pages: scale.pages, size: scale.scale }] : [],
  );
  const slope = slopeOf(paged);

  if (!Arr.isReadonlyArrayNonEmpty(byScale)) {
    return {
      action: action.name,
      barMs: action.barMs,
      byScale,
      kind: "fail",
      reasons: [`no record of ${action.name} in the records read`],
      slope,
    };
  }

  const reasons = [
    ...byScale.flatMap((scale) => scaleReasonsOf(scale, action.barMs)),
    ...Option.match(
      Option.filter(slope, (pages) => pages > descentSlope),
      {
        onNone: () => [],
        onSome: (grows) => [
          `pages grow with the data: log-log slope ${grows.toFixed(2)} over ${paged.map(({ pages, size }) => `${String(pages)} at ${String(size)}x`).join(", ")}, past the descents' ${descentSlope.toFixed(2)}`,
        ],
      },
    ),
  ];

  return Arr.isReadonlyArrayNonEmpty(reasons)
    ? { action: action.name, barMs: action.barMs, byScale, kind: "fail", reasons, slope }
    : { action: action.name, barMs: action.barMs, byScale, kind: "pass", slope };
};

/**
 * Every action measured at every scale of a composition, its records appended to `out`, and its
 * verdicts.
 *
 * @param composition - The composition.
 * @param out - The records' file.
 * @returns Every action's verdict, the pending ones' among them.
 */
export const measureActions = <R, E>(
  composition: ActionsComposition<R, E>,
  out: string,
): Effect.Effect<
  readonly ActionVerdict[],
  ActionMeasureFailed | E | PopulationRefused | StoreFailed | StudentCallFailed | WatchFailed
> =>
  Effect.scoped(
    Effect.gen(function* measureActionsOf() {
      /**
       * The run's one long-lived connection the seed and every action's preparation run on, as a
       * warm server's would: setup is not what is measured, and each timed call has a fresh
       * connection.
       */
      const preparation = yield* Layer.build(composition.subject.layer());
      const seedWritten = Effect.gen(function* seedWrittenOf() {
        yield* Effect.logInfo(
          `seeding ${String(composition.seedUnits)} units through the composition's programs`,
        );
        yield* Effect.provide(
          Effect.forEach(
            Array.from({ length: composition.seedUnits }, (_, n) => n),
            (n) => composition.seed(composition.unitOf(`pbseed${String(n)}`), n),
            { discard: true },
          ),
          preparation,
        );
        yield* store(Seeded, composition.state, { copies: 0 });

        return 0;
      });
      let copies = yield* Option.match(yield* stateOf(composition.state), {
        onNone: () => seedWritten,
        onSome: (held) => Effect.succeed(held),
      });
      const records: ActionRecord[] = [];

      for (const scale of composition.scales) {
        const last = copiesAt(composition, scale);

        if (last > copies) {
          yield* Effect.logInfo(
            `growing to ${String(scale)}x: copies ${String(copies + 1)} to ${String(last)}`,
          );

          yield* composition.grow(composition.admin, {
            first: copies + 1,
            last,
            prefix: copyPrefix,
          });
          copies = last;
          yield* store(Seeded, composition.state, { copies });
        }

        for (const [at, action] of composition.actions.entries()) {
          for (let repeat = 0; repeat < composition.repeats; repeat += 1) {
            const child = composition.unitOf(
              `pbf${String(scale)}x${String(at)}r${String(repeat)}t${Date.now().toString(36)}`,
            );
            const record = yield* measureAction(
              composition.subject,
              action,
              scale,
              child,
              composition.callBarMs,
              preparation,
            );

            records.push(record);
            yield* storeLine(RecordLine, out, { composition: composition.composition, record });
            yield* Effect.logInfo(
              recordLine(composition.composition, record, {
                actionMs: action.barMs,
                callMs: composition.callBarMs,
              }),
            );
          }
        }
      }

      const measured = composition.actions.map((action) => verdictOf(action, records));
      const pending = composition.pending.map(({ barMs, name, reason }): ActionVerdict => ({
        action: name,
        barMs,
        byScale: [],
        kind: "fail",
        reasons: [`not built: ${reason}`],
        slope: Option.none(),
      }));

      return [...measured, ...pending];
    }),
  );
