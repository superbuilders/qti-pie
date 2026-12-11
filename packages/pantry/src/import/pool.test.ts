/**
 * The admission pool (`#pantry/import/pool.ts`): the oracle is the pairing itself, read off each
 * answer: a program is named by its document's content, so the name the same admission gives the
 * document's entries in the test's own thread must be the name of the program the pool hands back
 * for it, and a refusal must name the document that cannot be admitted, by its label. A refused
 * document is its own outcome and interrupts no other; a job interrupted mid-way leaves no reply
 * behind for a later job (Neon's witness of the mis-pairing, 2026-12-11: four persistent mismatches
 * after one refused batch); a drained worker that never answers is replaced past its deadline; the
 * pool's measured worker budgets hold; its size keeps the workers' heap and the largest document
 * within what it may use; and lanes sharing one pool at the cases' full width, refusing and cut at
 * random, never pair a document with another's answer.
 */
import { Worker } from "node:worker_threads";
import { explore, drawn } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, constant, followed, int, map, option, weighted } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { getHeapStatistics } from "node:v8";
import { Array as Arr, Duration, Effect, Fiber, Option } from "effect";
import { workerColdStartCpuMs, workerHeapBytes } from "#pantry/import/budget.ts";
import {
  admissionPool,
  admissionPoolOn,
  poolSizeOf,
  reservationOf,
  workerScript,
} from "#pantry/import/pool.ts";
import type { Admission, AdmissionPool, Loaded } from "#pantry/import/pool.ts";
import type { WorkerReply, WorkerRequest } from "#pantry/import/wire.ts";
import { wireOf } from "#pantry/import/wire.ts";
import { admitEntries } from "#pantry/import/admit.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import { searchWidth } from "#pantry/test/settings.ts";
import { base, item, packageOf } from "#pantry/test/probe.ts";

/**
 * What a drawn document is: one admission admits at once, one it refuses (an unclosed paragraph),
 * or one it admits only after long work, which a cut interrupts mid-job.
 */
type Kind = "good" | "refused" | "slow";

/**
 * A slow document's body: enough markup that its admission is still running when a short cut
 * lands.
 */
const slowBody = Array.from(
  { length: 2000 },
  (_, at) => `<p>Paragraph ${at} <b>bold</b> <i>it</i></p>`,
).join("");

/**
 * A document of a kind under a label, its body naming it, so no two documents share a content.
 *
 * @param label - Its label.
 * @param kind - What admission makes of it.
 * @returns The document.
 */
const documentOf = (label: string, kind: Kind): Loaded => ({
  entries: packageOf({
    ...base,
    "item.xml": item.replace(
      `<p id="intro">Pick one.</p>`,
      kind === "refused"
        ? `<p>${label} unclosed`
        : `<p>${label}</p>${kind === "slow" ? slowBody : ""}`,
    ),
  }),
  label,
});

/**
 * The name the document's content gives it, by admission in the test's own thread, or none for a
 * document admission refuses.
 *
 * @param doc - The document.
 * @param kind - Its kind.
 * @returns Its name's hex, or none.
 */
const expectedNameOf = (doc: Loaded, kind: Kind): Effect.Effect<Option.Option<string>, unknown> =>
  kind === "refused"
    ? Effect.succeed(Option.none())
    : Effect.map(admitEntries(doc.entries), (pkg) =>
        Option.some(nameHexOf(packageNameOf(pkg))),
      ).pipe(Effect.provide(memoryMediaStore));

/**
 * Where an answer is not its document's: a program named otherwise than its document's content, a
 * refusal of a document admission admits or under another label, or an admission of one it refuses.
 *
 * @param admission - What the pool answered.
 * @param kind - The document's kind.
 * @param expected - The name its content gives it, none where admission refuses it.
 * @returns The mismatch, or none.
 */
const mismatchOf = (
  admission: Admission<Loaded>,
  kind: Kind,
  expected: Option.Option<string>,
): string | undefined => {
  if (admission._tag === "Refused") {
    return kind === "refused" && admission.refused.packages.join() === admission.source.label
      ? undefined
      : `${admission.source.label} (${kind}) refused as ${admission.refused.packages.join()}`;
  }

  const named = nameHexOf(admission.admitted.program.package);

  return kind !== "refused" && Option.contains(expected, named)
    ? undefined
    : `${admission.admitted.source.label} (${kind}) admitted as ${named}`;
};

/**
 * Admit a batch and check every answer against its document.
 *
 * @param pool - The pool.
 * @param batch - The documents with their kinds.
 * @returns Every mismatch, none where each answer is its document's.
 */
const admitChecked = (
  pool: AdmissionPool,
  batch: Arr.NonEmptyReadonlyArray<readonly [Loaded, Kind]>,
) =>
  Effect.gen(function* checkedAnswers() {
    const expected = yield* Effect.forEach(batch, ([doc, kind]) => expectedNameOf(doc, kind));
    const answers = yield* pool.admit(Arr.map(batch, ([doc]) => doc));

    return answers.flatMap((answer, at) => {
      const [doc, kind] = batch[at] ?? batch[0];
      const wrong = mismatchOf(answer, kind, expected[at] ?? Option.none());
      const source = answer._tag === "Refused" ? answer.source : answer.admitted.source;

      return [
        ...(wrong === undefined ? [] : [wrong]),
        ...(source === doc ? [] : [`answer ${at} is of ${source.label}, not ${doc.label}`]),
      ];
    });
  });

/**
 * One round of a lane: its batch's kinds, and the milliseconds after which it is cut, if it is.
 */
interface Round {
  readonly cut: Option.Option<number>;
  readonly kinds: Arr.NonEmptyReadonlyArray<Kind>;
}

/**
 * A document's kind: half admitted at once, a quarter refused, a quarter slow.
 */
const kindOf = weighted<Kind>([
  [2, constant("good")],
  [1, constant("refused")],
  [1, constant("slow")],
]);

/**
 * The most lanes a case runs, and the most documents a batch holds.
 */
const mostLanes = 3;
const mostBatch = 4;

/**
 * Lanes of rounds, two to three lanes of one to four rounds, each batch of one to four documents,
 * most cut between 0 and 60 ms.
 */
const lanes = array(
  array(
    map(
      followed(array(kindOf, { max: mostBatch, min: 1 }), () => option(int(0, 60))),
      ([drawnKinds, cut]): Round => ({
        cut,
        kinds: Arr.isReadonlyArrayNonEmpty(drawnKinds) ? drawnKinds : ["good"],
      }),
    ),
    { max: 4, min: 1 },
  ),
  { max: mostLanes, min: 2 },
);

/**
 * The largest reservation of the documents these tests admit: a slow one's.
 */
const largestHere = reservationOf(documentOf("largest", "slow"));

/**
 * Post a document to a worker of the pool's script and wait for its reply.
 *
 * @param worker - The worker.
 * @param id - The request's id.
 * @param doc - The document.
 * @returns The reply.
 */
const replyOf = (worker: Worker, id: number, doc: Loaded) =>
  Effect.callback<WorkerReply>((resume) => {
    const onMessage = (reply: WorkerReply) => resume(Effect.succeed(reply));
    worker.once("message", onMessage);
    const request: WorkerRequest = { entries: wireOf(doc.entries), id };
    worker.postMessage(request, []);

    return Effect.sync(() => worker.off("message", onMessage));
  });

describe("import/pool.ts", () => {
  it.effect(
    "answers a refused document as its own refusal beside its batch's admission, and pairs every later answer with its own document",
    () =>
      Effect.scoped(
        Effect.gen(function* witness() {
          const pool = yield* admissionPool(largestHere);
          assert.deepStrictEqual(
            yield* admitChecked(pool, [
              [documentOf("w1", "good"), "good"],
              [documentOf("w2", "good"), "good"],
            ]),
            [],
          );
          assert.deepStrictEqual(
            yield* admitChecked(pool, [
              [documentOf("bad", "refused"), "refused"],
              [documentOf("slow", "slow"), "slow"],
            ]),
            [],
            "a refusal is the document's own answer; its sibling is admitted",
          );
          for (let round = 0; round < 4; round += 1) {
            assert.deepStrictEqual(
              yield* admitChecked(pool, [
                [documentOf(`a${round}`, "good"), "good"],
                [documentOf(`b${round}`, "good"), "good"],
              ]),
              [],
              `round ${round}`,
            );
          }
        }),
      ),
  );

  it.live(
    "returns the workers of a batch a race interrupts mid-way only once each has delivered the reply it owed, so no later job receives it",
    () =>
      Effect.scoped(
        Effect.gen(function* interrupted() {
          const pool = yield* admissionPool(largestHere);
          yield* Effect.raceFirst(
            pool.admit([documentOf("s1", "slow"), documentOf("s2", "slow")]),
            pool.admit([documentOf("q1", "good")]),
          );
          for (let round = 0; round < 4; round += 1) {
            assert.deepStrictEqual(
              yield* admitChecked(pool, [
                [documentOf(`a${round}`, "good"), "good"],
                [documentOf(`b${round}`, "good"), "good"],
              ]),
              [],
              `round ${round}`,
            );
          }
        }),
      ),
  );

  it.effect(
    "starts a worker that spends at most workerColdStartCpuMs of its own CPU to its first answer and holds at most workerHeapBytes of heap once warm",
    () =>
      Effect.acquireUseRelease(
        Effect.sync(() => new Worker(workerScript)),
        (worker) =>
          Effect.gen(function* measured() {
            const first = yield* replyOf(worker, 1, documentOf("m0", "good"));
            assert.strictEqual(first.id, 1);
            const cold = yield* Effect.promise(() => worker.cpuUsage());
            assert.isAtMost(
              (cold.user + cold.system) / 1000,
              workerColdStartCpuMs,
              "a fresh worker's CPU to its first answer",
            );
            for (let id = 2; id <= 6; id += 1) {
              yield* replyOf(worker, id, documentOf(`m${id}`, "good"));
            }

            const heap = yield* Effect.promise(() => worker.getHeapStatistics());
            assert.isAtMost(
              heap.total_heap_size,
              workerHeapBytes,
              "a warm worker's committed heap",
            );
          }),
        (worker) => Effect.promise(() => worker.terminate()),
      ),
  );

  it.effect(
    "sizes the pool so its workers' heap and the largest document's reservation fit the heap it may use, whatever the CPUs",
    () =>
      Effect.sync(() => {
        const mebibyte = 1024 * 1024;
        for (let capacity = 0; capacity <= 4096 * mebibyte; capacity += 128 * mebibyte) {
          for (let largest = 1; largest <= capacity + 64 * mebibyte; largest += 64 * mebibyte) {
            for (let cpus = 1; cpus <= 256; cpus += 1) {
              const { documents, workers } = poolSizeOf(capacity, largest, cpus);
              const at = `capacity ${capacity}, largest ${largest}, cpus ${cpus}`;
              assert.isAtLeast(workers, 1, at);
              assert.isAtMost(workers, cpus, at);
              if (capacity - largest >= workerHeapBytes) {
                assert.isAtMost(workers * workerHeapBytes + largest, capacity, at);
                assert.isAtLeast(documents, largest, at);
              }

              if (workers < cpus && capacity - largest >= workerHeapBytes) {
                assert.isAbove(
                  (workers + 1) * workerHeapBytes + largest,
                  capacity,
                  `${at}: one more worker would not fit`,
                );
              }
            }
          }
        }
      }),
  );

  it.live(
    "terminates and replaces a drained worker that never answers once its drain deadline passes",
    () =>
      Effect.scoped(
        Effect.gen(function* silent() {
          const heap = getHeapStatistics();
          const capacity = Math.floor((heap.heap_size_limit - heap.used_heap_size) / 2);
          const pool = yield* admissionPoolOn(
            new URL("../test/silent-admission.worker.ts", import.meta.url),
            Math.max(1, capacity - Math.floor(2.5 * workerHeapBytes)),
          );
          yield* Effect.raceFirst(
            pool.admit([documentOf("silent0", "good")]),
            pool.admit([documentOf("q0", "good")]),
          );
          assert.deepStrictEqual(
            yield* admitChecked(pool, [
              [documentOf("q1", "good"), "good"],
              [documentOf("q2", "good"), "good"],
            ]),
            [],
            "both workers serve again: the silent one was replaced once its drain's deadline passed",
          );
        }),
      ),
  );

  it.live(
    "pairs every answer with its own document across lanes sharing one pool, refused and cut at random",
    (ctx) =>
      searched(
        ctx,
        Effect.scoped(
          Effect.flatMap(admissionPool(largestHere), (pool) => {
            /**
             * The cases started, so each case's documents carry a name no case running beside it on
             * the shared pool gives one of its own.
             */
            let cases = 0;

            return explore(
              {
                caseHang: Duration.minutes(2),
                concurrency: searchWidth,
                coverage: noCoverage,
                draw: drawn(lanes),
                floor: 6,
                kept: [],
                literal: (sketch) => JSON.stringify(sketch),
                oracle: {
                  kind: "universal",
                  name: "every answer names its own document: a program's package row is the name its document was posted under, a refusal names the one document admission refuses",
                },
                shrink: completeShrink,
                steerEvery: 16,
                suite: "pantry/import/pool-pairing",
              },
              (drawnLanes) =>
                Effect.gen(function* lanesShareOnePool() {
                  cases += 1;
                  const prefix = `c${cases}`;
                  const lanesOf = drawnLanes.map((rounds, lane) =>
                    rounds.map((round, at) => ({
                      batch: Arr.map(
                        round.kinds,
                        (kind, doc) =>
                          [documentOf(`${prefix}l${lane}r${at}d${doc}`, kind), kind] as const,
                      ),
                      cut: round.cut,
                    })),
                  );
                  const mismatches = yield* Effect.forEach(
                    lanesOf,
                    (rounds, lane) =>
                      Effect.gen(function* laneRounds() {
                        const found: string[] = [];
                        for (const { batch, cut } of rounds) {
                          const admitting = yield* Effect.forkChild(admitChecked(pool, batch));
                          const answered = Option.isSome(cut)
                            ? yield* Effect.timeoutOption(
                                Fiber.join(admitting),
                                Duration.millis(cut.value),
                              )
                            : Option.some(yield* Fiber.join(admitting));
                          if (Option.isNone(answered)) {
                            yield* Fiber.interrupt(admitting);
                          }
                          for (const mismatch of Option.getOrElse(answered, () => [])) {
                            found.push(mismatch);
                          }
                        }

                        const last = yield* admitChecked(pool, [
                          [documentOf(`${prefix}l${lane}x`, "good"), "good"],
                          [documentOf(`${prefix}l${lane}y`, "good"), "good"],
                        ]);

                        return [...found, ...last];
                      }),
                    { concurrency: "unbounded" },
                  );
                  assert.deepStrictEqual(mismatches.flat(), []);
                }),
            );
          }),
        ),
      ),
  );
});
