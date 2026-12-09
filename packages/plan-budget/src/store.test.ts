/**
 * The planning budget's files, held to what its codecs promise: a record kept as a JSON line reads
 * back as the record kept, whatever its kind and however the measurement ended, a blank line
 * holding none; a line not of its kind is refused naming its file and line, and a file that is not
 * there is refused as unread.
 *
 * @module
 */
import { appendFileSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import type { ActionRecord } from "#plan-budget/actions.ts";
import { MemoryRecord } from "#plan-budget/memory.ts";
import type { ActionPlans } from "#plan-budget/plans.ts";
import { RecordLine } from "#plan-budget/run-actions.ts";
import { storedLinesIn, storeLine } from "#plan-budget/store.ts";

/**
 * A fresh file in a folder of its own, under the test's temporary folder.
 *
 * @returns The file's path; nothing is there yet.
 */
const freshFile = (): string =>
  path.join(mkdtempSync(path.join(os.tmpdir(), "plan-budget-store-")), "records.jsonl");

/**
 * A planning of a step.
 *
 * @param usedKb - Its planner memory.
 * @returns The planning.
 */
const planning = (usedKb: number) => ({
  allocatedKb: usedKb * 2,
  cost: 12.5,
  cpuMs: 1.25,
  ms: 0.5,
  usedKb,
});

/**
 * Each way a first check's measurement ends, at its third step where it stops.
 */
const ends = {
  complete: { kind: "complete" },
  overBudget: {
    bytes: 900,
    kind: "overBudget",
    name: "s3",
    planning: "cold",
    source: "statement",
    step: 2,
  },
  refused: {
    bytes: 40,
    detail: 'ERROR: "quoted"\nsecond line',
    kind: "refused",
    name: "judge_x",
    planning: "warm",
    source: "judge",
    step: 2,
  },
} as const satisfies Record<string, ActionPlans["end"]>;

/**
 * A first check's record whose measurement ended as `end`, its two steps planned.
 *
 * @param action - The action.
 * @param end - How it ended.
 * @returns The record.
 */
const memoryRecord = (action: string, end: ActionPlans["end"]): MemoryRecord => ({
  action,
  budgetMs: 100,
  ceilingKb: 55_332,
  judges: 1,
  load: 3.25,
  measured: {
    end,
    plans: [
      {
        bytes: 120,
        cold: planning(300),
        name: "s1",
        source: "statement",
        step: 0,
        warm: planning(40),
      },
      {
        bytes: 80,
        cold: planning(220.5),
        name: "judge_y",
        source: "judge",
        step: 1,
        warm: planning(30),
      },
    ],
    wallMs: 18.75,
  },
  run: 0,
  statements: 2,
});

/**
 * Each way a second check's record ends.
 */
const actionRecords = {
  act: {
    action: "start",
    call: "startTest",
    child: "pbf10x0r0",
    cpuMs: 100.4,
    during: "act",
    kind: "stopped",
    load: 1,
    size: 10,
  },
  measured: {
    action: "start",
    child: "pbf1x0r0",
    cpuMs: 40.5,
    execMs: 3.5,
    kind: "measured",
    load: 2,
    pages: 400,
    pid: 4242,
    planMs: 1.5,
    queuedMs: 0.25,
    samples: 7,
    size: 1,
    statements: 9,
    waits: { CPU: 5, Client: 2 },
    wallMs: 44,
  },
  prepare: {
    action: "start",
    call: "takeSitting",
    child: "pbf100x0r0",
    cpuMs: 80.2,
    during: "prepare",
    kind: "stopped",
    load: 1,
    size: 100,
  },
  warm: {
    action: "beacon",
    call: "endPartGraded",
    child: "pbf1x1r0",
    cpuMs: 80.9,
    during: "warm",
    kind: "stopped",
    load: 1,
    size: 1,
  },
} as const satisfies Record<string, ActionRecord>;

describe("a kept record", () => {
  it.effect(
    "reads back as the record kept, for every kind and every end, blank lines holding none",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a first check's record under each end and a second check's record of each kind, kept once or twice, with and without blank lines between",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"action" | "blank" | "memory">([
              "action",
              "blank",
              "memory",
            ] as const),
            generator: (source) => ({
              blank: source.draw(element([false, true] as const)),
              kept: source.draw(
                element([
                  { check: "memory", end: "complete" },
                  { check: "memory", end: "overBudget" },
                  { check: "memory", end: "refused" },
                  { check: "actions", record: "measured" },
                  { check: "actions", record: "act" },
                  { check: "actions", record: "prepare" },
                  { check: "actions", record: "warm" },
                ] as const),
              ),
              twice: source.draw(element([false, true] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "a codec's round trip: what is written by a kind's codec reads back as itself",
            },
            suite: "plan-budget/store-round-trip",
          },
          ({ blank, kept: drawn, twice }, c) =>
            Effect.gen(function* roundTrip() {
              const file = freshFile();
              const gap = Effect.sync(() => {
                if (blank) {
                  c.note("blank");
                  appendFileSync(file, "\n  \n");
                }
              });

              switch (drawn.check) {
                case "memory": {
                  const kept = [
                    memoryRecord("start", ends[drawn.end]),
                    ...(twice ? [memoryRecord("answer", ends.complete)] : []),
                  ];

                  c.note("memory");
                  yield* Effect.forEach(
                    kept,
                    (record) => Effect.andThen(gap, storeLine(MemoryRecord, file, record)),
                    { discard: true },
                  );
                  assert.deepStrictEqual(yield* storedLinesIn(MemoryRecord, file), kept);
                  break;
                }
                case "actions": {
                  const kept = [
                    { composition: "ledger-result", record: actionRecords[drawn.record] },
                    ...(twice ? [{ composition: "pantry", record: actionRecords.measured }] : []),
                  ];

                  c.note("action");
                  yield* Effect.forEach(
                    kept,
                    (line) => Effect.andThen(gap, storeLine(RecordLine, file, line)),
                    { discard: true },
                  );
                  assert.deepStrictEqual(yield* storedLinesIn(RecordLine, file), kept);
                  break;
                }
              }
            }),
        ),
      ),
  );

  it.effect(
    "is refused where a line is not of its kind, naming the file and the line, and as unread where the file is not there",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a file missing, or holding a kept record then a line that is not JSON, JSON of no record, or a record of the other check",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"read" | "record">(["read", "record"] as const),
            generator: (source) => ({
              line: source.draw(
                element([
                  "missing",
                  '{"action":',
                  "[1,2]",
                  '{"composition":"x"}',
                  "the other check's",
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "store.ts: a file read is decoded as its kind or refused, rule read or record",
            },
            suite: "plan-budget/store-refusal",
          },
          ({ line }, c) =>
            Effect.gen(function* refusal() {
              const file = freshFile();

              if (line === "missing") {
                c.note("read");
                assert.deepStrictEqual(
                  (yield* Effect.flip(storedLinesIn(MemoryRecord, file))).rule,
                  "read",
                );
              } else {
                c.note("record");
                yield* storeLine(MemoryRecord, file, memoryRecord("start", ends.complete));
                appendFileSync(
                  file,
                  `${line === "the other check's" ? JSON.stringify({ composition: "x", record: actionRecords.measured }) : line}\n`,
                );

                const refused = yield* Effect.flip(storedLinesIn(MemoryRecord, file));
                const where = `${file} line 2:`;

                assert.deepStrictEqual(
                  { detail: refused.detail.slice(0, where.length), rule: refused.rule },
                  { detail: where, rule: "record" },
                );
              }
            }),
        ),
      ),
  );
});
