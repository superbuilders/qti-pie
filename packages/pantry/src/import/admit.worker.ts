/**
 * An admission worker of the pool (`#pantry/import/pool.ts`): each message one package's entries
 * under its request's id; each reply that id with its answer, the package named by its content
 * ({@link packageNameOf}): its program on the wire (`wireOf`), admission's refusal of it, or the
 * defect that ended its admission.
 *
 * @module
 */
import { parentPort } from "node:worker_threads";
import { Cause, Effect, Exit } from "effect";
import { admitEntries } from "#pantry/import/admit.ts";
import { entriesOf, wireOf } from "#pantry/import/wire.ts";
import type { WorkerAnswer, WorkerReply, WorkerRequest } from "#pantry/import/wire.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { packageNameOf } from "#pantry/import/extract.ts";

/**
 * Admit one package and answer for it.
 *
 * @param entries - The package's entries, on the wire.
 * @returns The answer.
 */
const answerOf = (entries: unknown): Promise<WorkerAnswer> =>
  Effect.runPromise(
    Effect.exit(
      Effect.flatMap(admitEntries(entriesOf(entries)), (pkg) =>
        admitPackage(pkg, packageNameOf(pkg)),
      ),
    ),
  ).then((exit): WorkerAnswer => {
    if (Exit.isSuccess(exit)) {
      return { _tag: "Admitted", program: wireOf(exit.value) };
    }

    const refused = Exit.findErrorOption(exit);
    if (refused._tag === "Some") {
      const { detail, origin, rules } = refused.value;

      return { _tag: "Refused", refusal: { detail, origin, rules } };
    }

    return { _tag: "Defect", message: Cause.pretty(exit.cause) };
  });

parentPort?.on("message", (job: WorkerRequest) => {
  void answerOf(job.entries).then((answer) => {
    const reply: WorkerReply = { answer, id: job.id };
    parentPort?.postMessage(reply, []);
  });
});
