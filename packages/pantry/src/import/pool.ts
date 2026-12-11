/**
 * Admission on worker threads (BULK-LOAD's attribution: a bulk loader on this host is bound by its
 * own CPU, admission and encoding, not by the database): a pool of `node:worker_threads` workers,
 * one per CPU the loader's process may run on (`availableParallelism()`), each admitting one
 * package at a time (`#pantry/import/admit.worker.ts`: `admitEntries`, then `admitPackage`) and
 * handing back its program or admission's refusal of it, so the writers write one batch while the
 * pool admits the next.
 *
 * A program crosses threads as `#pantry/import/wire.ts` writes it. Every request carries an id no
 * other request of the pool holds and every reply echoes it, so an answer is taken only for its own
 * request: a reply to another is a defect, never a pairing. Each worker has one listener for its
 * whole life, which hands each reply to the job it owes (a `Deferred` per job), so no reply is ever
 * lost or left to a later job's listener. A worker whose job is interrupted goes back to the idle
 * workers only once it has delivered the reply it owed, which nothing then reads; a worker that
 * fails, exits or replies out of turn is terminated, and the next job that finds no idle worker
 * starts a fresh one. An interrupted job is drained rather than its worker terminated: terminating
 * busy workers at the rate a cut load interrupts them aborted the process (V8's heap out of memory
 * in a fresh worker, SIGABRT, lane POOL-FIX's pool property, 2026-12-11).
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { Array as Arr, Deferred, Effect, Exit, Option, Queue, Semaphore } from "effect";
import type { Scope } from "effect";
import type { Admitted } from "#pantry/import/package.ts";
import { PackagesRefused } from "#pantry/import/package.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { programOf, wireOf } from "#pantry/import/wire.ts";
import type { WorkerReply, WorkerRequest } from "#pantry/import/wire.ts";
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
 * What admission made of one document of a batch: its program, or the refusal naming it. A refusal
 * is the document's own outcome, never the batch's failure, so one refused document neither
 * interrupts the admission of any other nor stops a lane.
 */
export type Admission<P extends Loaded> =
  | { readonly _tag: "Admitted"; readonly admitted: Admitted<P> }
  | { readonly _tag: "Refused"; readonly refused: PackagesRefused; readonly source: P };

/**
 * The pool's workers' script.
 */
const workerScript = new URL("./admit.worker.ts", import.meta.url);

/**
 * The job a worker owes a reply to: its request's id, and where its reply goes.
 */
interface Owed {
  readonly id: number;
  readonly label: string;
  readonly reply: Deferred.Deferred<WorkerReply>;
}

/**
 * What admission made of a document, from its worker's reply.
 *
 * @param doc - The document.
 * @param reply - The worker's reply to its request.
 * @returns The admission. Dies where the worker reported a defect.
 */
const admissionOf = <P extends Loaded>(
  doc: P,
  { answer }: WorkerReply,
): Effect.Effect<Admission<P>> => {
  if (answer._tag === "Admitted") {
    return Effect.sync(() => ({
      _tag: "Admitted",
      admitted: { program: programOf(answer.program), source: doc },
    }));
  }

  if (answer._tag === "Refused") {
    return Effect.succeed({
      _tag: "Refused",
      refused: new PackagesRefused({
        packages: [doc.label],
        refusal: new ImportRefused(answer.refusal),
      }),
      source: doc,
    });
  }

  return Effect.die(new Error(`admitting ${doc.label} on a worker: ${answer.message}`));
};

/**
 * A pool of admission workers.
 */
export interface AdmissionPool {
  /**
   * Admit a batch on the pool's workers, each document on the first idle one: what admission made
   * of each, in the batch's order.
   */
  readonly admit: <P extends Loaded>(
    batch: Arr.NonEmptyReadonlyArray<P>,
  ) => Effect.Effect<Arr.NonEmptyReadonlyArray<Admission<P>>>;
}

/**
 * Start a pool of admission workers, at most one per CPU the process may run on, each started the
 * first time a document finds no idle one, so a small load starts few. A worker goes back to the
 * idle ones once it has replied to its job, at once where the job read its reply and only after
 * the reply where the job was interrupted first; one that fails, exits or replies out of turn is
 * terminated. Every worker still running is terminated when the pool's scope closes.
 *
 * @returns The pool.
 */
export const admissionPool: Effect.Effect<AdmissionPool, never, Scope.Scope> = Effect.gen(
  function* admissionPool() {
    const width = availableParallelism();
    const running = new Set<Worker>();
    const owed = new Map<Worker, Owed>();
    const broken = new Set<Worker>();
    yield* Effect.addFinalizer(() =>
      Effect.promise(() => Promise.all(Array.from(running, (worker) => worker.terminate()))),
    );
    const permits = yield* Semaphore.make(width);
    const idle = yield* Queue.unbounded<Worker>();
    let requests = 0;

    /**
     * End the job a running worker owes with `outcome`, and mark the worker broken where it is a
     * failure; a retired worker's events are its termination's, and end nothing.
     */
    const settle = (worker: Worker, outcome: Effect.Effect<WorkerReply>, fails: boolean) => {
      if (!running.has(worker)) {
        return;
      }

      const job = owed.get(worker);
      owed.delete(worker);
      if (fails) {
        broken.add(worker);
      }

      if (job !== undefined) {
        Deferred.doneUnsafe(job.reply, outcome);
      }
    };
    const started = () => {
      const worker = new Worker(workerScript);
      running.add(worker);
      worker.on("message", (reply: WorkerReply) => {
        const job = owed.get(worker);
        if (job === undefined || job.id !== reply.id) {
          settle(
            worker,
            Effect.die(
              new Error(
                `admitting ${job?.label ?? "no document"} on a worker as request ${String(job?.id)}: the worker replied to request ${reply.id}, an answer that is not this document's`,
              ),
            ),
            true,
          );

          return;
        }

        settle(worker, Effect.succeed(reply), false);
      });
      worker.on("error", (error: unknown) => settle(worker, Effect.die(error), true));
      worker.on("exit", (code: number) =>
        settle(
          worker,
          Effect.die(new Error(`an admission worker exited (${code}) owing a reply`)),
          true,
        ),
      );

      return worker;
    };
    const retire = (worker: Worker) =>
      Effect.promise(() => {
        running.delete(worker);
        owed.delete(worker);
        broken.delete(worker);

        return worker.terminate();
      });
    const workerOf: Effect.Effect<Worker> = Effect.flatMap(Queue.poll(idle), (held) =>
      Option.match(held, {
        onNone: () => Effect.sync(started),
        onSome: (worker) =>
          broken.has(worker) ? Effect.andThen(retire(worker), workerOf) : Effect.succeed(worker),
      }),
    );
    const admitOn = <P extends Loaded>(worker: Worker, doc: P) =>
      Effect.flatMap(
        Effect.suspend(() => {
          requests += 1;
          const reply = Deferred.makeUnsafe<WorkerReply>();
          const request: WorkerRequest = { entries: wireOf(doc.entries), id: requests };
          owed.set(worker, { id: request.id, label: doc.label, reply });
          worker.postMessage(request, []);

          return Deferred.await(reply);
        }),
        (reply) => admissionOf(doc, reply),
      );
    const release = (worker: Worker, exit: Exit.Exit<unknown>) => {
      const job = owed.get(worker);
      if (broken.has(worker) || (Exit.isFailure(exit) && Exit.hasDies(exit))) {
        return retire(worker);
      }

      if (job === undefined) {
        return Queue.offer(idle, worker);
      }

      return Effect.matchCauseEffect(Deferred.await(job.reply), {
        onFailure: () => retire(worker),
        onSuccess: () => Queue.offer(idle, worker),
      });
    };

    return {
      admit: (batch) =>
        Effect.forEach(
          batch,
          (doc) =>
            Semaphore.withPermit(
              permits,
              Effect.acquireUseRelease(workerOf, (worker) => admitOn(worker, doc), release),
            ),
          { concurrency: width },
        ),
    };
  },
);
