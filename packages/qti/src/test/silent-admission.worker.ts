/**
 * An admission worker for the pool's tests (`#qti/import/pool.test.ts`): it answers every
 * request as the pool's own worker does (`answerOf`), but one whose item says `silent` (a document
 * the tests label `silent*`, whose body names its label), which it never answers, as a worker whose
 * admission hangs.
 *
 * @module
 */
import { parentPort } from "node:worker_threads";
import { answerOf } from "#qti/import/answer.ts";
import { entriesOf } from "#qti/import/wire.ts";
import type { WorkerReply, WorkerRequest } from "#qti/import/wire.ts";

/**
 * Whether a request's item says `silent`.
 *
 * @param job - The request.
 * @returns Whether it does.
 */
const isSilent = (job: WorkerRequest): boolean =>
  entriesOf(job.entries).some(
    (entry) => "bytes" in entry && new TextDecoder().decode(entry.bytes).includes("<p>silent"),
  );

parentPort?.on("message", (job: WorkerRequest) => {
  if (isSilent(job)) {
    return;
  }

  void answerOf(job.entries).then((answer) => {
    const reply: WorkerReply = { answer, id: job.id };
    parentPort?.postMessage(reply, []);
  });
});
