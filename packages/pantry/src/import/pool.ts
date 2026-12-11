/**
 * Admission on worker threads (BULK-LOAD's attribution: a bulk loader on this host is bound by its
 * own CPU, admission and encoding, not by the database): a pool of `node:worker_threads` workers,
 * one per CPU the loader's process may run on (`availableParallelism()`) as far as the heap holds
 * them, each admitting one package at a time (`#pantry/import/admit.worker.ts`: `admitEntries`,
 * then `admitPackage`) and handing back its program or admission's refusal of it, so the writers
 * write one batch while the pool admits the next.
 *
 * The heap bounds the pool, by construction: every isolate of the process, each worker thread's
 * with the main thread's, shares this Node's one pointer-compression cage (4 GB), so the pool
 * starts no more workers than half of it holds beside the largest document's reservation, and each
 * document in flight reserves its heap (`#pantry/import/budget.ts`) before it is posted. A pool of
 * a worker per CPU exhausted the cage at 35 workers and aborted the process (SIGABRT).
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
import { getHeapStatistics } from "node:v8";
import { Worker } from "node:worker_threads";
import {
  Array as Arr,
  Clock,
  Deferred,
  Duration,
  Effect,
  Exit,
  Option,
  Queue,
  Semaphore,
} from "effect";
import type { Scope } from "effect";
import {
  admissionMsPer5KB,
  heapPerXmlByte,
  workerColdStartCpuMs,
  workerHeapBytes,
} from "#pantry/import/budget.ts";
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
export const workerScript = new URL("./admit.worker.ts", import.meta.url);

/**
 * The job a worker owes a reply to: its request's id, where its reply goes, when it was posted (the
 * clock's milliseconds) and the deadline a drain of it waits for (its {@link drainMillisOf}).
 */
interface Owed {
  readonly drainMillis: number;
  readonly id: number;
  readonly label: string;
  readonly posted: number;
  readonly reply: Deferred.Deferred<WorkerReply>;
}

/**
 * Whether an entry is XML, which admission reads into its heap.
 *
 * @param entry - The entry.
 * @returns Whether it is.
 */
const isXml = (entry: PackageFile): boolean =>
  entry.kind === "manifest" || entry.path.endsWith(".xml");

/**
 * The bytes of a document's XML entries.
 *
 * @param doc - The document.
 * @returns Their bytes.
 */
const xmlBytesOf = (doc: Loaded): number =>
  doc.entries.reduce(
    (sum, entry) => (isXml(entry) && "bytes" in entry ? sum + entry.bytes.byteLength : sum),
    0,
  );

/**
 * The heap one admission of a document reserves, in bytes, before it is posted: `heapPerXmlByte`
 * for each byte of its XML and a byte for each byte of every other entry it holds (a medium crosses
 * as its digest, holding none), at least one.
 *
 * @param doc - The document.
 * @returns Its reservation.
 */
export const reservationOf = (doc: Loaded): number =>
  Math.max(
    1,
    doc.entries.reduce(
      (sum, entry) =>
        "bytes" in entry ? sum + entry.bytes.byteLength * (isXml(entry) ? heapPerXmlByte : 1) : sum,
      0,
    ),
  );

/**
 * How long a drain of an interrupted job waits for the reply its worker owes, in milliseconds from
 * the job's post: twice admission's CPU budget for the document's XML (`admissionMsPer5KB`), and at
 * least a fresh worker's first admission (`workerColdStartCpuMs`). Past it the worker is terminated
 * and replaced. Only a drain is bounded: nothing reads a drained reply, so a drain that outlives a
 * slow host costs a fresh worker and no document's outcome.
 *
 * @param doc - The document.
 * @returns The deadline.
 */
const drainMillisOf = (doc: Loaded): number =>
  Math.max((xmlBytesOf(doc) / 5120) * admissionMsPer5KB * 2, workerColdStartCpuMs);

/**
 * How a pool divides the heap it may use: `workers`, the workers it starts at most, and
 * `documents`, the bytes the documents in flight on them may reserve.
 */
export interface PoolSize {
  readonly documents: number;
  readonly workers: number;
}

/**
 * The pool's size from the heap it may use: a worker for each CPU, at most as many as leave room
 * beside their heap (`workerHeapBytes` each) for the largest document's reservation, at least one;
 * the documents may reserve what the workers leave, at least the largest document's reservation
 * wherever one worker leaves it. A document that reserves more than `documents` takes all of it,
 * and runs alone.
 *
 * @param capacity - The heap the pool may use, in bytes.
 * @param largest - The largest reservation of a document it will admit.
 * @param cpus - The CPUs the process may run on.
 * @returns The size.
 */
export const poolSizeOf = (capacity: number, largest: number, cpus: number): PoolSize => {
  const workers = Math.max(
    1,
    Math.min(cpus, Math.floor((capacity - Math.min(largest, capacity)) / workerHeapBytes)),
  );

  return { documents: Math.max(1, capacity - workers * workerHeapBytes), workers };
};

/**
 * The heap a pool started now may use, in bytes: half of what V8 leaves the process's one
 * pointer-compression cage, which every worker thread's heap shares with the main thread's, the
 * other half the collectors' room for the garbage admission makes between collections.
 *
 * @returns The bytes.
 */
const capacityNow = (): number => {
  const heap = getHeapStatistics();

  return Math.floor((heap.heap_size_limit - heap.used_heap_size) / 2);
};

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
 * Start a pool of admission workers sized by the heap ({@link poolSizeOf}): at most one per CPU the
 * process may run on and as many as the heap holds beside the largest document's reservation, each
 * started the first time a document finds no idle one, so a small load starts few. Each document
 * takes a worker and its reservation ({@link reservationOf}) in the order it came, through one
 * turnstile, so small documents run wide and a large one waits only for the documents in flight
 * before it, and holds both until its worker is idle again. A worker goes back to the idle ones
 * once it has replied to its job, at once where the job read its reply, and after the reply, within
 * the job's drain deadline, where the job was interrupted first; one that fails, exits, replies out
 * of turn or misses a drain's deadline is terminated. Every worker still running is terminated when
 * the pool's scope closes.
 *
 * @param script - The workers' script: {@link workerScript}, or a test's worker that answers alike.
 * @param largest - The largest reservation of a document the pool will admit
 *   ({@link reservationOf}).
 * @returns The pool.
 */
export const admissionPoolOn = (
  script: URL,
  largest: number,
): Effect.Effect<AdmissionPool, never, Scope.Scope> =>
  Effect.gen(function* admissionPool() {
    const size = poolSizeOf(capacityNow(), largest, availableParallelism());
    const running = new Set<Worker>();
    const owed = new Map<Worker, Owed>();
    const broken = new Set<Worker>();
    yield* Effect.addFinalizer(() =>
      Effect.promise(() => Promise.all(Array.from(running, (worker) => worker.terminate()))),
    );
    const permits = yield* Semaphore.make(size.workers);
    const memory = yield* Semaphore.make(size.documents);
    const turnstile = yield* Semaphore.make(1);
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
      const worker = new Worker(script);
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
    const retire = (worker: Worker): Effect.Effect<void> =>
      Effect.asVoid(
        Effect.promise(() => {
          running.delete(worker);
          owed.delete(worker);
          broken.delete(worker);

          return worker.terminate();
        }),
      );
    const reuse = (worker: Worker): Effect.Effect<void> => Effect.asVoid(Queue.offer(idle, worker));
    const workerOf: Effect.Effect<Worker> = Effect.flatMap(Queue.poll(idle), (held) =>
      Option.match(held, {
        onNone: () => Effect.sync(started),
        onSome: (worker) =>
          broken.has(worker) ? Effect.andThen(retire(worker), workerOf) : Effect.succeed(worker),
      }),
    );
    const admitOn = <P extends Loaded>(worker: Worker, doc: P) =>
      Effect.flatMap(
        Effect.flatMap(Clock.currentTimeMillis, (posted) => {
          requests += 1;
          const reply = Deferred.makeUnsafe<WorkerReply>();
          const request: WorkerRequest = { entries: wireOf(doc.entries), id: requests };
          owed.set(worker, {
            drainMillis: drainMillisOf(doc),
            id: request.id,
            label: doc.label,
            posted,
            reply,
          });
          worker.postMessage(request, []);

          return Deferred.await(reply);
        }),
        (reply) => admissionOf(doc, reply),
      );
    const release = (worker: Worker, exit: Exit.Exit<unknown>): Effect.Effect<void> => {
      const job = owed.get(worker);
      if (broken.has(worker) || (Exit.isFailure(exit) && Exit.hasDies(exit))) {
        return retire(worker);
      }

      if (job === undefined) {
        return reuse(worker);
      }

      return Effect.flatMap(Clock.currentTimeMillis, (now) =>
        Effect.matchCauseEffect(
          Effect.timeoutOption(
            Deferred.await(job.reply),
            Duration.millis(Math.max(0, job.drainMillis - (now - job.posted))),
          ),
          {
            onFailure: () => retire(worker),
            onSuccess: (replied) => (Option.isSome(replied) ? reuse(worker) : retire(worker)),
          },
        ),
      );
    };

    return {
      admit: (batch) =>
        Effect.forEach(
          batch,
          (doc) =>
            Effect.scoped(
              Effect.andThen(
                Semaphore.withPermit(
                  turnstile,
                  Effect.andThen(
                    Semaphore.takeScoped(permits, 1),
                    Semaphore.takeScoped(memory, Math.min(reservationOf(doc), size.documents)),
                  ),
                ),
                Effect.acquireUseRelease(workerOf, (worker) => admitOn(worker, doc), release),
              ),
            ),
          { concurrency: size.workers },
        ),
    };
  });

/**
 * A pool of admission workers on {@link workerScript} ({@link admissionPoolOn}).
 *
 * @param largest - The largest reservation of a document the pool will admit.
 * @returns The pool.
 */
export const admissionPool = (largest: number): Effect.Effect<AdmissionPool, never, Scope.Scope> =>
  admissionPoolOn(workerScript, largest);
