/**
 * Admission: a document judged alone, by the host's admission and the database's laws over its
 * facts, as a one-document package
 * (`#pantry/package/admission.ts` writes one). The admission run (`scripts/admit.ts`) and qti-pie's
 * specimen database suite admit documents so, as many packages' imports at once as the process's
 * memory and CPUs hold, and each again alone where it met a concurrent one.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { getHeapStatistics } from "node:v8";
import { Effect, FileSystem, Option, Path, Schema, Semaphore } from "effect";
import { readPackage } from "#pantry/import/admit.ts";
import { importPackages } from "#pantry/import/package.ts";
import type { ImportWorkload } from "#pantry/import/package.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";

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
 * read, a call that failed), with the failure's message, each under the caller's label for the
 * package (its folder's name): the package's own name is its content's digest, which a refused
 * package never gets to.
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
 * Import one admission package into the database, once, and give the verdict that import met:
 * `Unjudged` where it failed otherwise than by the database's refusal.
 *
 * @param workload The uploader role's workload (`uploaderDb`'s).
 * @param folder The package's folder.
 * @param name The caller's label for the package, which its verdict names.
 * @returns The verdict; it never fails.
 */
const importOnce = Effect.fn("admission.importOnce")(function* importOnce(
  workload: ImportWorkload,
  folder: string,
  name: string,
) {
  return yield* readPackage(PackageLocation.Directory({ path: folder })).pipe(
    Effect.flatMap((pkg) => importPackages(workload, [pkg])),
    Effect.as<typeof AdmissionVerdict.Type>({ _tag: "Admitted", name }),
    Effect.catchTags({
      ImportRefused: (refused) =>
        Effect.succeed<typeof AdmissionVerdict.Type>({
          _tag: "Refused",
          detail: refused.detail,
          name,
          rules: refused.rules,
        }),
      PackagesRefused: ({ refusal }) =>
        Effect.succeed<typeof AdmissionVerdict.Type>({
          _tag: "Refused",
          detail: refusal.detail,
          name,
          rules: refusal.rules,
        }),
    }),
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
 * The most heap an import holds for each byte of its package's XML files, a package's whole
 * read, shredded and built into its rows for its one transaction (`#pantry/import/package.ts`):
 * the budget `admission.db.test.ts` holds the importer to, by admitting packages at full width in
 * a process whose heap is too small to hold them all at once. Measured on metis-box (2026-12-10,
 * lane ADMIT-STREAM): 32 forms of 32 documents each, 160 to 220 KB of XML, in flight at once held
 * at most 780 MiB of live heap (collected every quarter second), about 22 MiB a form, 115 bytes
 * for each byte of XML; the budget is that with an eighth again its margin.
 */
export const heapPerXmlByte = 128;

/**
 * The CPUs this process's admissions write on: one import each, as many at once as the machine
 * runs.
 */
const width = availableParallelism();

/**
 * The bytes this process's admissions may hold at once: half the heap V8 leaves the process when
 * this module loads, the other half the collector's room for the garbage the imports make between
 * collections. Derived from the process's own heap limit, so it follows `--max-old-space-size` and
 * any limit Node takes from the machine.
 */
const capacity = Math.floor(
  (getHeapStatistics().heap_size_limit - getHeapStatistics().used_heap_size) / 2,
);

/**
 * The lanes every admission of this process shares, a CPU each, so a write judged alone waits
 * until no other admission writes.
 */
const lanes = Semaphore.makeUnsafe(width);

/**
 * The memory every admission of this process shares, in bytes: an admission holds its package's
 * reservation ({@link reservationOf}) while it imports, so the imports in flight hold at most
 * {@link capacity} whatever their number, the machine's CPUs and the size of each package.
 */
const memory = Semaphore.makeUnsafe(capacity);

/**
 * The turnstile every admission holds while it takes its lane and its memory, the one queue: a
 * semaphore lets a smaller take overtake a larger one waiting (Effect's `Semaphore.take`), so
 * without it the small packages that keep arriving would hold the memory from a large one, and
 * the lanes from a write judged alone, until they stop; with it, the admissions take in the order
 * they came, none waits behind another for more than the imports already in flight, and a write
 * judged alone waits only for those.
 */
const turnstile = Semaphore.makeUnsafe(1);

/**
 * What one import of a package reserves: its lane and the memory it holds, {@link heapPerXmlByte}
 * for each byte of its XML files and a byte for each byte of every other file, whose bytes it
 * holds as read (outside the heap, so this over-counts the heap and bounds the process's memory
 * whole). A package that needs more than {@link capacity} takes every lane and all of it, and runs
 * alone; so does a write judged alone.
 */
interface Reservation {
  readonly lanes: number;
  readonly memory: number;
}

/**
 * The reservation of an import that runs alone: every lane and all the memory.
 */
const alone: Reservation = { lanes: width, memory: capacity };

/**
 * The reservation of the package in a folder, from the sizes of its files, before any is read; a
 * folder that cannot be listed reserves a lane and a byte, and its import fails as it reads it.
 *
 * @param folder The package's folder.
 * @returns The reservation.
 */
const reservationOf = Effect.fnUntraced(
  function* reservationOf(folder: string) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const files = yield* fs.readDirectory(folder, { recursive: true });
    const sizes = yield* Effect.forEach(files, (file) =>
      Effect.map(fs.stat(path.join(folder, file)), ({ size, type }) =>
        type !== "File" ? 0 : Number(size) * (file.endsWith(".xml") ? heapPerXmlByte : 1),
      ),
    );
    const bytes = Math.max(
      1,
      sizes.reduce((total, size) => total + size, 0),
    );

    return bytes >= capacity ? alone : { lanes: 1, memory: bytes };
  },
  Effect.orElseSucceed((): Reservation => ({ lanes: 1, memory: 1 })),
);

/**
 * Run an import under its reservation: take the lanes and the memory through the turnstile, in
 * the order the admissions came, and hold them until the import ends, however it ends.
 *
 * @param reservation What it reserves.
 * @param effect The import.
 * @returns The import's result.
 */
const reserved = <A, E, R>(reservation: Reservation, effect: Effect.Effect<A, E, R>) =>
  Effect.scoped(
    Effect.andThen(
      Semaphore.withPermit(turnstile)(
        Effect.andThen(
          Semaphore.takeScoped(lanes, reservation.lanes),
          Semaphore.takeScoped(memory, reservation.memory),
        ),
      ),
      effect,
    ),
  );

/**
 * Give the database's verdict on one admission package: its import under its reservation beside
 * every other admission of the process that its memory and CPUs hold, and, where that import met a
 * concurrent one (a serialization failure, the lock table full) and so was not judged, its import
 * again alone. The verdict is the package's own, never its neighbours': `Admitted`, `Refused` by
 * the database's laws, or `Unjudged` only for a failure that recurs alone. The admission run and
 * qti-pie's specimen database suite both judge through it.
 *
 * @param workload The uploader role's workload (`uploaderDb`'s).
 * @param folder The package's folder.
 * @param name The caller's label for the package, which its verdict names.
 * @returns The verdict; it never fails.
 */
export const admitPackage = Effect.fn("admission.admit")(function* admitPackage(
  workload: ImportWorkload,
  folder: string,
  name: string,
) {
  const first = yield* reserved(yield* reservationOf(folder), importOnce(workload, folder, name));

  return first._tag === "Unjudged"
    ? yield* reserved(alone, importOnce(workload, folder, name))
    : first;
});

/**
 * Read and admit a package a test holds on disk, its media put in a store of its own in memory
 * (`readPackage` of `#pantry/import/admit.ts`), with the bytes of each of its files by path, read
 * again from disk, for a test that hands a package's files to something beside the store (a CAT
 * engine's settings and usage data). A store's refusal of a put, and a read the admission's own
 * read succeeded at, are defects of the test.
 *
 * @param location - The package's directory or `.zip` file.
 * @returns The package, with `bytesOf` each file's bytes by its path, none for a path it lacks.
 */
export const readPackageInMemory = (location: PackageLocation) =>
  Effect.zipWith(
    readPackage(location).pipe(
      Effect.catchTag("MediaUnstored", (unstored) => Effect.die(unstored)),
      Effect.provide(memoryMediaStore),
    ),
    Effect.orDie(readEntries(location)),
    (pkg, held) => ({
      ...pkg,
      bytesOf: (path: string): Option.Option<Uint8Array> =>
        Option.map(
          Option.fromUndefinedOr(held.find((file) => file.path === path)),
          ({ bytes }) => bytes,
        ),
    }),
  );
