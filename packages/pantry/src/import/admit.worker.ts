/**
 * An admission worker of the pool (`#pantry/import/pool.ts`): each message one package's entries
 * and name; each answer its program on the wire (`wireOf`), admission's refusal of it, or the
 * defect that ended its admission.
 *
 * @module
 */
import { parentPort } from "node:worker_threads";
import { Cause, Effect, Exit } from "effect";
import { admitEntries } from "#pantry/import/admit.ts";
import { wireOf } from "#pantry/import/wire.ts";
import type { WorkerAnswer } from "#pantry/import/wire.ts";
import { admitPackage } from "#pantry/import/program.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import type { StoredName } from "#pantry/qti/limits.ts";

/**
 * Admit one package and answer for it.
 *
 * @param job - The package's entries and name.
 * @param job.entries - Its entries.
 * @param job.name - Its name.
 * @returns The answer.
 */
const answerOf = (job: {
  readonly entries: readonly PackageFile[];
  readonly name: StoredName;
}): Promise<WorkerAnswer> =>
  Effect.runPromise(
    Effect.exit(Effect.flatMap(admitEntries(job.entries, job.name), admitPackage)),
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

parentPort?.on(
  "message",
  (job: { readonly entries: readonly PackageFile[]; readonly name: StoredName }) => {
    void answerOf(job).then((answer) => parentPort?.postMessage(answer, []));
  },
);
