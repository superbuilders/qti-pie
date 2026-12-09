/**
 * The import of a package at a path, as the tests run it: the package read once, then what was
 * read imported, as `qti-import` runs them (`#pantry/qti-import.ts`).
 */
import { Effect } from "effect";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { UploaderLogin } from "#pantry/db/served.ts";
import { importPackage } from "#pantry/import/package.ts";
import { readPackage } from "#pantry/import/read.ts";
import type { StoredName } from "#pantry/qti/limits.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * Read the package at `dir` under `name` and import what was read: `readPackage`, then
 * `importPackage`, through the uploader login.
 *
 * @param dir - The package directory.
 * @param name - The name it is stored under, most often its directory's base name
 *   (`#pantry/test/package-name.ts` `nameOf`).
 * @returns The name of the committed package and what the import did. Fails as the read fails, then
 *   as the import fails.
 */
export const importDir = (dir: string, name: StoredName) =>
  Effect.gen(function* importDirectory() {
    const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});

    return yield* importPackage(
      db.workload,
      yield* readPackage(PackageLocation.Directory({ path: dir }), name),
    );
  });
