/**
 * An admission worker of the pool (`#pantry/import/pool.ts`): each message one package's entries
 * under its request's id; each reply that id with its answer (`answerOf`), the package named by its
 * content: its program on the wire, admission's refusal of it, or the defect that ended its
 * admission.
 *
 * @module
 */
import { parentPort } from "node:worker_threads";
import { answerOf } from "#pantry/import/answer.ts";
import type { WorkerReply, WorkerRequest } from "#pantry/import/wire.ts";

parentPort?.on("message", (job: WorkerRequest) => {
  void answerOf(job.entries).then((answer) => {
    const reply: WorkerReply = { answer, id: job.id };
    parentPort?.postMessage(reply, []);
  });
});
