/**
 * Admission: a document judged alone by the database, as a one-document package
 * (`#pantry/package/admission.ts` writes one). The admission run (`scripts/admit.ts`) and qti-pie's
 * specimen database suite admit documents so, each package's import at full width beside every
 * other of the process, and again alone where it met a concurrent one.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { Effect, Schema, Semaphore } from "effect";
import { importPackage } from "#pantry/import/package.ts";
import { readPackage } from "#pantry/import/read.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * The roots plate opens, an item, a section and a stimulus: the documents an admission run admits.
 * A test is none (plate leaves one unchecked, and pantry stores none).
 */
export const openedRoots: ReadonlySet<string> = new Set([
  "qti-assessment-item",
  "qti-assessment-section",
  "qti-assessment-stimulus",
]);


/**
 * The database's verdict on one admission package: admitted, refused with the rules and the detail
 * its refusal names, or not judged, the import having failed otherwise (a package it could not
 * read, a call that failed), with the failure's message.
 */
export const AdmissionVerdict = Schema.Union([
  Schema.TaggedStruct("Admitted", { name: Schema.String }),
  Schema.TaggedStruct("Refused", {
    detail: Schema.String,
    name: Schema.String,
    rules: Schema.Array(Schema.String),
  }),
  Schema.TaggedStruct("Unjudged", { failure: Schema.String, name: Schema.String }),
]);

/**
 * Import one admission package into the database under a name, once, and give the verdict that
 * import met: `Unjudged` where it failed otherwise than by the database's refusal.
 *
 * @param workload The uploader role's workload (`uploaderDb`'s).
 * @param folder The package's folder.
 * @param name The name it is imported under.
 * @returns The verdict; it never fails.
 */
const importOnce = Effect.fn("admission.importOnce")(function* importOnce(
  workload: Parameters<typeof importPackage>[0],
  folder: string,
  name: StoredName,
) {
  return yield* readPackage(PackageLocation.Directory({ path: folder }), name).pipe(
    Effect.flatMap((pkg) => importPackage(workload, pkg)),
    Effect.as<typeof AdmissionVerdict.Type>({ _tag: "Admitted", name }),
    Effect.catchTag("ImportRefused", (refused) =>
      Effect.succeed<typeof AdmissionVerdict.Type>({
        _tag: "Refused",
        detail: refused.detail,
        name,
        rules: refused.rules,
      }),
    ),
    Effect.catch((error) =>
      Effect.succeed<typeof AdmissionVerdict.Type>({
        _tag: "Unjudged",
        failure: error.message,
        name,
      }),
    ),
  );
});

/**
 * The writes this process's admissions hold: one each, as many at once as the machine runs, and
 * all of them for a write judged alone.
 */
const width = availableParallelism();

/**
 * The lanes every admission of this process shares, so a write judged alone waits until no other
 * admission writes.
 */
const lanes = Semaphore.makeUnsafe(width);

/**
 * The turnstile every admission passes before it queues for a lane, and a write judged alone holds
 * for as long as it waits and writes. A semaphore lets a smaller take overtake a larger one waiting
 * (Effect's `Semaphore.take`), so without it the writes that keep arriving would hold the lanes
 * from a write judged alone until they stop; with it, that write waits only for the writes already
 * past the turnstile.
 */
const turnstile = Semaphore.makeUnsafe(1);

/**
 * Give the database's verdict on one admission package: its import at full width beside every other
 * admission of the process, and, where that import met a concurrent one (a serialization failure,
 * the lock table full) and so was not judged, its import again alone. The verdict is the package's
 * own, never its neighbours': `Admitted`, `Refused` by the database's laws, or `Unjudged` only for
 * a failure that recurs alone. The admission run and qti-pie's specimen database suite both judge
 * through it.
 *
 * @param workload The uploader role's workload (`uploaderDb`'s).
 * @param folder The package's folder.
 * @param name The name it is imported under.
 * @returns The verdict; it never fails.
 */
export const admitPackage = Effect.fn("admission.admit")(function* admitPackage(
  workload: Parameters<typeof importPackage>[0],
  folder: string,
  name: StoredName,
) {
  yield* Semaphore.withPermit(turnstile)(Effect.void);

  const first = yield* Semaphore.withPermit(lanes)(importOnce(workload, folder, name));

  return first._tag === "Unjudged"
    ? yield* Semaphore.withPermit(turnstile)(
        Semaphore.withPermits(lanes, width)(importOnce(workload, folder, name)),
      )
    : first;
});
