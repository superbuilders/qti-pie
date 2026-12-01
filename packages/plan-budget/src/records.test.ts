/**
 * The second check's records, held to what a stop leaves known: a watchdog's stop in a part of a
 * measurement is a stopped record naming the part and the call, with no measured number beside it,
 * and the log line and the verdict say so; a stopped repeat measures nothing a verdict reads.
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { stoppedRecordOf } from "#plan-budget/actions.ts";
import type { ActionRecord, StoppedRecord } from "#plan-budget/actions.ts";
import { recordLine, verdictOf } from "#plan-budget/run-actions.ts";
import type { MeasuredAt } from "#plan-budget/run-actions.ts";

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
      { action: "start", child: "pbf1x0r0", scale: "1x" },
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
      scale: "1x",
    });
    assertThat(
      Object.keys(record),
      multisetOf(["action", "call", "child", "cpuMs", "during", "kind", "load", "scale"]),
    );
  });

  it("logs as the stop it is, against the bar its part is held to, never as a measurement", () => {
    const bars = { actionMs: 100, callMs: 80 };
    const stopped = (during: "act" | "prepare" | "warm", call: string): ActionRecord =>
      stoppedRecordOf(
        { action: "start", child: "pbf1x0r0", scale: "1x" },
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

describe("verdictOf over stopped records", () => {
  /**
   * A measured record of the action `start`.
   *
   * @param size - The scale.
   * @param cpuMs - Its CPU.
   * @param pages - Its pages.
   * @returns The record.
   */
  const measured = (size: number, cpuMs: number, pages: number): MeasuredAt => ({
    action: "start",
    cpuMs,
    kind: "measured",
    pages,
    size,
    waits: {},
    wallMs: cpuMs,
  });

  it("fails a scale whose first connection was stopped in its preparation, naming the call", () => {
    const verdict = verdictOf({ barMs: 100, name: "start" }, [
      measured(1, 40, 400),
      {
        action: "start",
        call: "takeSitting",
        cpuMs: 100.7,
        during: "prepare",
        kind: "stopped",
        size: 10,
      },
      measured(10, 41, 400),
    ]);

    assert.strictEqual(verdict.verdict, "fail");
    assert.deepStrictEqual(verdict.reasons, [
      "stopped at 10x in its preparation's call takeSitting at 100.7 ms, past its bar",
    ]);
    assert.deepStrictEqual(verdict.byScale[1], {
      call: "takeSitting",
      cpuMs: 100.7,
      during: "prepare",
      kind: "stopped",
      scale: 10,
    });
  });

  it("reads no pages, wall time or CPU from a stopped repeat of a measured scale", () => {
    const verdict = verdictOf({ barMs: 100, name: "start" }, [
      measured(1, 40, 400),
      { action: "start", call: "startTest", cpuMs: 100.4, during: "act", kind: "stopped", size: 1 },
      measured(1, 45, 410),
    ]);

    assert.strictEqual(verdict.verdict, "pass");
    assert.deepStrictEqual(verdict.byScale, [
      {
        cpuMs: 40,
        kind: "measured",
        leastCpuMs: 40,
        pages: 400,
        scale: 1,
        waits: {},
        wallMs: 40,
      },
    ]);
  });
});
