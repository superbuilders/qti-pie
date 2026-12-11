/**
 * What an admission worker answers for one package (`#pantry/import/admit.worker.ts`), the package
 * named by its content ({@link packageNameOf}): its program on the wire, admission's refusal of it,
 * or the defect that ended its admission.
 *
 * @module
 */
import { Cause, Effect, Exit } from "effect";
import { admitEntries } from "#pantry/import/admit.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import { entriesOf, wireOf } from "#pantry/import/wire.ts";
import type { WorkerAnswer } from "#pantry/import/wire.ts";
import { admitPackage } from "#pantry/import/program.ts";

/**
 * Admit one package and answer for it.
 *
 * @param entries - The package's entries, on the wire.
 * @returns The answer.
 */
export const answerOf = (entries: unknown): Promise<WorkerAnswer> =>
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
