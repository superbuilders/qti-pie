/**
 * The import of a package at a path, as the tests run it: the package read once, then what was
 * read imported, as `qti-import` runs them (`#pantry/qti-import.ts`).
 */
import { Effect } from "effect";
import type { insertWrite } from "#pantry/qti/logins.ts";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { UploaderLogin } from "#pantry/db/served.ts";
import { importPackages } from "#pantry/import/package.ts";
import { readPackage } from "#pantry/import/read.ts";
import type { StoredName } from "#pantry/qti/limits.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * Read the package at `dir` under `name` and import what was read: `readPackage`, then
 * `importPackages` of it alone, through the uploader login.
 *
 * @param dir - The package directory.
 * @param name - The name it is stored under, most often its directory's base name
 *   (`#pantry/test/package-name.ts` `nameOf`).
 * @returns The name of the committed package and what the import did. Fails as the read fails, then
 *   as the import fails, a refusal as the package's `ImportRefused`.
 */
export const importDir = (dir: string, name: StoredName) =>
  importDirThrough(dir, name, (apply) => apply);

/**
 * What a test runs the apply's one call through: the call as it is, or a failure the cluster will
 * not raise on demand (a `transient` call error, a `commitUnknown` before or after the call ran) in
 * its place or after it, which the import then meets as it would meet the database's.
 */
export type ApplyThrough = <A>(
  apply: Effect.Effect<A, gRuntime.CallError>,
) => Effect.Effect<A, gRuntime.CallError>;

/**
 * Import the package at `dir` under `name` as {@link importDir} does, through a workload whose
 * `insertWrite` runs each call through `through`.
 *
 * @param dir - The package directory.
 * @param name - The name it is stored under.
 * @param through - What the call runs through.
 * @returns As {@link importDir}.
 */
export const importDirThrough = (dir: string, name: StoredName, through: ApplyThrough) =>
  Effect.gen(function* importDirectory() {
    const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
    const member: gRuntime.MemberHandle<typeof insertWrite> = db.workload.insertWrite;

    const [imported] = yield* importPackages(
      {
        insertWrite: { ...member, once: (input) => through(member.once(input)) },
        itemTraitsOf: db.workload.itemTraitsOf,
      },
      [yield* readPackage(PackageLocation.Directory({ path: dir }), name)],
    ).pipe(
      Effect.catchTag("PackagesRefused", ({ refusal }) => Effect.fail(refusal)),
      Effect.catchTag("RepeatedPackageNames", Effect.die),
    );

    return imported;
  });
