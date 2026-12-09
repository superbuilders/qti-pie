/**
 * The second check's records, held to what a stop leaves known: a watchdog's stop in a part of a
 * measurement is a stopped record naming the part and the call, with no measured number beside it,
 * and the log line and the verdict say so; a stopped repeat measures nothing a verdict reads. A
 * verdict reads only its action's records: with none it fails, and its pages' slope is measured
 * only over two or more measured scales.
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { stoppedRecordOf } from "#plan-budget/actions.ts";
import type { ActionRecord, StoppedRecord } from "#plan-budget/actions.ts";
import { recordLine, verdictOf } from "#plan-budget/run-actions.ts";

/**
 * Every field a measurement reads, which a stop never does.
 */
type MeasuredOnly =
  | "execMs"
  | "pages"
  | "pid"
  | "planMs"
  | "queuedMs"
  | "samples"
  | "statements"
  | "waits"
  | "wallMs";

/**
 * True only where a stopped record has none of the measured fields: the old zero-filled form, its
 * placeholders among the fields, makes this `false` and the typecheck fails below.
 */
type StoppedHoldsNoMeasurement = [Extract<keyof StoppedRecord, MeasuredOnly>] extends [never]
  ? true
  : false;

/**
 * The typecheck's oracle: a stopped record carries no measured field.
 */
const stoppedHoldsNoMeasurement: StoppedHoldsNoMeasurement = true;

describe("a stopped record", () => {
  it("is the stop in a preparation and nothing else: the part, the call and its CPU", () => {
    const record = stoppedRecordOf(
      { action: "start", child: "pbf1x0r0", size: 1 },
      { call: "takeSitting", cpuMs: 100.7, during: "prepare" },
      3.5,
    );

    assert.isTrue(stoppedHoldsNoMeasurement);
    assert.deepStrictEqual(record, {
      action: "start",
      call: "takeSitting",
      child: "pbf1x0r0",
      cpuMs: 100.7,
      during: "prepare",
      kind: "stopped",
      load: 3.5,
      size: 1,
    });
    assertThat(
      Object.keys(record),
      multisetOf(["action", "call", "child", "cpuMs", "during", "kind", "load", "size"]),
    );
  });

  it("logs as the stop it is, against the bar its part is held to, never as a measurement", () => {
    const bars = { actionMs: 100, callMs: 80 };
    const stopped = (during: "act" | "prepare" | "warm", call: string): ActionRecord =>
      stoppedRecordOf(
        { action: "start", child: "pbf1x0r0", size: 1 },
        { call, cpuMs: 100.7, during },
        0,
      );

    assert.strictEqual(
      recordLine("ledger-result", stopped("prepare", "takeSitting"), bars),
      "ledger-result start at 1x: STOPPED in its preparation's call takeSitting at 100.7 ms CPU (bar 80); the action did not run",
    );
    assert.strictEqual(
      recordLine("ledger-result", stopped("warm", "endPartGraded"), bars),
      "ledger-result start at 1x: STOPPED in its warming call endPartGraded at 100.7 ms CPU (bar 80); the action did not run",
    );
    assert.strictEqual(
      recordLine("ledger-result", stopped("act", "startTest"), bars),
      "ledger-result start at 1x: STOPPED in its own call startTest at 100.7 ms CPU (bar 100); the action did not finish",
    );
  });
});

/**
 * A measured record of an action.
 *
 * @param action - The action.
 * @param size - The scale.
 * @param cpuMs - Its CPU.
 * @param pages - Its pages.
 * @returns The record.
 */
const measured = (action: string, size: number, cpuMs: number, pages: number): ActionRecord => ({
  action,
  child: `pbf${String(size)}x0r0`,
  cpuMs,
  execMs: 1,
  kind: "measured",
  load: 0,
  pages,
  pid: 1,
  planMs: 1,
  queuedMs: 0,
  samples: 0,
  size,
  statements: 1,
  waits: {},
  wallMs: cpuMs,
});

/**
 * A record of an action stopped.
 *
 * @param action - The action.
 * @param size - The scale.
 * @param stop - Where, in which call, at what CPU.
 * @returns The record.
 */
const stopped = (
  action: string,
  size: number,
  stop: Parameters<typeof stoppedRecordOf>[1],
): ActionRecord => stoppedRecordOf({ action, child: `pbf${String(size)}x0r0`, size }, stop, 0);

/**
 * The stop in a preparation every case here makes.
 */
const inPreparation = { call: "takeSitting", cpuMs: 100.7, during: "prepare" } as const;

describe("verdictOf over stopped records", () => {
  it("fails a scale whose first connection was stopped in its preparation, naming the call", () => {
    assert.deepStrictEqual(
      verdictOf({ barMs: 100, name: "start" }, [
        measured("start", 1, 40, 400),
        stopped("start", 10, inPreparation),
        measured("start", 10, 41, 400),
      ]),
      {
        action: "start",
        barMs: 100,
        byScale: [
          {
            cpuMs: 40,
            kind: "measured",
            leastCpuMs: 40,
            pages: 400,
            scale: 1,
            waits: {},
            wallMs: 40,
          },
          { call: "takeSitting", cpuMs: 100.7, during: "prepare", kind: "stopped", scale: 10 },
        ],
        kind: "fail",
        reasons: ["stopped at 10x in its preparation's call takeSitting at 100.7 ms, past its bar"],
        slope: Option.none(),
      },
    );
  });

  it("reads no pages, wall time or CPU from a stopped repeat of a measured scale", () => {
    assert.deepStrictEqual(
      verdictOf({ barMs: 100, name: "start" }, [
        measured("start", 1, 40, 400),
        stopped("start", 1, { call: "startTest", cpuMs: 100.4, during: "act" }),
        measured("start", 1, 45, 410),
      ]),
      {
        action: "start",
        barMs: 100,
        byScale: [
          {
            cpuMs: 40,
            kind: "measured",
            leastCpuMs: 40,
            pages: 400,
            scale: 1,
            waits: {},
            wallMs: 40,
          },
        ],
        kind: "pass",
        slope: Option.none(),
      },
    );
  });
});

describe("verdictOf over the records read", () => {
  it.effect(
    "fails an action with no record, and measures its slope only over two or more measured scales",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an action measured at none, one, two or three scales, its first scale stopped or not, beside another action's records or alone",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"none" | "one" | "slope" | "stopped">([
              "none",
              "one",
              "slope",
              "stopped",
            ] as const),
            generator: (source) => ({
              beside: source.draw(element([false, true] as const)),
              scales: source.draw(element([[], [1], [1, 10], [1, 10, 100]] as const)),
              stopsFirst: source.draw(element([false, true] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "run-actions.ts's verdictOf: no measurement passes an action, and a slope needs two points",
            },
            suite: "plan-budget/verdict-records",
          },
          ({ beside, scales, stopsFirst }, c) =>
            Effect.sync(() => {
              const records = [
                ...scales.map((size, at) =>
                  stopsFirst && at === 0
                    ? stopped("start", size, inPreparation)
                    : measured("start", size, 40, 400),
                ),
                ...(beside
                  ? [measured("other", 1, 900, 10), measured("other", 10, 900, 1000)]
                  : []),
              ];
              const verdict = verdictOf({ barMs: 100, name: "start" }, records);
              const measuredScales = scales.length - (stopsFirst && scales.length > 0 ? 1 : 0);

              if (scales.length === 0) {
                c.note("none");
                assert.deepStrictEqual(verdict, {
                  action: "start",
                  barMs: 100,
                  byScale: [],
                  kind: "fail",
                  reasons: ["no record of start in the records read"],
                  slope: Option.none(),
                });
              } else {
                c.note(stopsFirst ? "stopped" : measuredScales > 1 ? "slope" : "one");
                assert.deepStrictEqual(
                  { kind: verdict.kind, slope: verdict.slope },
                  {
                    kind: stopsFirst ? "fail" : "pass",
                    slope: measuredScales > 1 ? Option.some(0) : Option.none(),
                  },
                );
              }
            }),
        ),
      ),
  );
});
