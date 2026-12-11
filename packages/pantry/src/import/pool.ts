/**
 * Admission on worker threads (BULK-LOAD's attribution: a bulk loader on this host is bound by its
 * own CPU, admission and encoding, not by the database): a pool of `node:worker_threads` workers,
 * one per CPU the loader's process may run on (`availableParallelism()`), each admitting one
 * package at a time (`#pantry/import/admit.worker.ts`: `admitEntries`, then `admitPackage`) and
 * handing back its program, so the writers write one batch while the pool admits the next.
 *
 * A program crosses threads as `#pantry/import/wire.ts` writes it.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { Array as Arr, Effect, Option, Queue, Semaphore } from "effect";
import type { Scope } from "effect";
import type { Admitted } from "#pantry/import/package.ts";
import { PackagesRefused } from "#pantry/import/package.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { programOf, wireOf } from "#pantry/import/wire.ts";
import type { WorkerAnswer } from "#pantry/import/wire.ts";
import type { PackageFile } from "#pantry/package/read.ts";

/**
 * A document a load admits on the pool: its entries, as the package reader read them, and the
 * caller's label for it, which a refusal names it by (its directory, its Timeback key): a package
 * has its name only once admitted, from its content.
 */
export interface Loaded {
  readonly entries: readonly PackageFile[];
  readonly label: string;
}

/**
 * The pool's workers' script.
 */
const workerScript = new URL("./admit.worker.ts", import.meta.url);

/**
 * Admit one document on a worker.
 *
 * @param worker - An idle worker.
 * @param doc - The document.
 * @returns Its program with the document. Fails with `PackagesRefused` naming it where admission
 *   refuses it.
 */
const admitOn = <P extends Loaded>(
  worker: Worker,
  doc: P,
): Effect.Effect<Admitted<P>, PackagesRefused> =>
  Effect.flatMap(
    Effect.callback<WorkerAnswer>((resume) => {
      const onMessage = (answer: WorkerAnswer) => {
        worker.off("error", onError);
        resume(Effect.succeed(answer));
      };
      const onError = (error: unknown) => {
        worker.off("message", onMessage);
        resume(Effect.die(error));
      };
      worker.once("message", onMessage);
      worker.once("error", onError);
      worker.postMessage(wireOf(doc.entries), []);
    }),
    (answer): Effect.Effect<Admitted<P>, PackagesRefused> => {
      if (answer._tag === "Admitted") {
        return Effect.sync(() => ({ program: programOf(answer.program), source: doc }));
      }

      if (answer._tag === "Refused") {
        return Effect.fail(
          new PackagesRefused({
            packages: [doc.label],
            refusal: new ImportRefused(answer.refusal),
          }),
        );
      }

      return Effect.die(new Error(`admitting ${doc.label} on a worker: ${answer.message}`));
    },
  );

/**
 * A pool of admission workers.
 */
export interface AdmissionPool {
  /**
   * Admit a batch on the pool's workers, each document on the first idle one, in the batch's
   * order.
   */
  readonly admit: <P extends Loaded>(
    batch: Arr.NonEmptyReadonlyArray<P>,
  ) => Effect.Effect<Arr.NonEmptyReadonlyArray<Admitted<P>>, PackagesRefused>;
}

/**
 * Start a pool of admission workers, at most one per CPU the process may run on, each started the
 * first time a document finds no idle one, so a small load starts few; every started worker is
 * terminated when the pool's scope closes.
 *
 * @returns The pool.
 */
export const admissionPool: Effect.Effect<AdmissionPool, never, Scope.Scope> = Effect.gen(
  function* admissionPool() {
    const width = availableParallelism();
    const started: Worker[] = [];
    yield* Effect.addFinalizer(() =>
      Effect.promise(() => Promise.all(started.map((worker) => worker.terminate()))),
    );
    const permits = yield* Semaphore.make(width);
    const idle = yield* Queue.unbounded<Worker>();
    const workerOf = Effect.flatMap(Queue.poll(idle), (held) =>
      Option.match(held, {
        onNone: () =>
          Effect.sync(() => {
            const worker = new Worker(workerScript);
            started.push(worker);

            return worker;
          }),
        onSome: Effect.succeed,
      }),
    );

    return {
      admit: (batch) =>
        Effect.forEach(
          batch,
          (doc) =>
            Semaphore.withPermit(
              permits,
              Effect.acquireUseRelease(
                workerOf,
                (worker) => admitOn(worker, doc),
                (worker) => Queue.offer(idle, worker),
              ),
            ),
          { concurrency: width },
        ),
    };
  },
);
