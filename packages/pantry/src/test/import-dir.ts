/**
 * The import of a package at a path, as the tests run it: the package read once, then what was
 * read imported, as `qti-import` runs them (`#pantry/qti-import.ts`).
 */
import { Effect } from "effect";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { UploaderLogin } from "#pantry/db/served.ts";
import { readPackage } from "#pantry/import/admit.ts";
import { importPackages } from "#pantry/import/package.ts";
import type { StoredName } from "#pantry/qti/limits.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * Read the package at `dir` under `name` and import what was read: `readPackage`, then
 * `importPackages` of the one package, through the uploader login.
 *
 * @param dir - The package directory.
 * @param name - The name it is stored under, most often its directory's base name
 *   (`#pantry/test/package-name.ts` `nameOf`).
 * @returns What the import did with the package. Fails as the read fails, then as the import
 * fails.
 */
export const importDir = (dir: string, name: StoredName) =>
  importDirThrough(dir, name, (apply) => apply);

/**
 * What a test runs the apply's one call through: the call as it is, or a failure the cluster will
 * not raise on demand (a `transient` call error, a `commitUnknown` before or after the call ran) in
 * its place or after it, which the import then meets as it would meet the database's.
 */
export type ApplyThrough = <A>(
  apply: Effect.Effect<A, gRuntime.ShapeFailure<"write">, gRuntime.CallDeadline>,
) => Effect.Effect<A, gRuntime.ShapeFailure<"write">, gRuntime.CallDeadline>;

/**
 * Import the package at `dir` under `name` as {@link importDir} does, through a workload whose
 * four writes run each call through `through`.
 *
 * @param dir - The package directory.
 * @param name - The name it is stored under.
 * @param through - What the call runs through.
 * @returns As {@link importDir}.
 */
export const importDirThrough = (dir: string, name: StoredName, through: ApplyThrough) =>
  Effect.gen(function* importDirectory() {
    const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
    const { workload } = db;
    const pkg = yield* readPackage(PackageLocation.Directory({ path: dir }), name);
    const [imported] = yield* importPackages(
      {
        insertItemWrite: {
          ...workload.insertItemWrite,
          once: (input) => through(workload.insertItemWrite.once(input)),
        },
        insertPackageWrite: {
          ...workload.insertPackageWrite,
          once: (input) => through(workload.insertPackageWrite.once(input)),
        },
        insertStimulusWrite: {
          ...workload.insertStimulusWrite,
          once: (input) => through(workload.insertStimulusWrite.once(input)),
        },
        insertTestWrite: {
          ...workload.insertTestWrite,
          once: (input) => through(workload.insertTestWrite.once(input)),
        },
        itemTraitsOf: workload.itemTraitsOf,
        storedContentOf: workload.storedContentOf,
      },
      [pkg],
    );

    return imported;
  });
