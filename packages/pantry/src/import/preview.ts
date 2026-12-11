/**
 * What an import would write, without the database: the package read and admitted as the import
 * admits it, judged by the host's grammar and the package laws, and built into its rows as
 * `importPackages` builds them, and nothing written.
 *
 * The dry run is the import's own read and build (`readPackage` of `#pantry/import/admit.ts`, then
 * `admitPackage` of `#pantry/import/program.ts`). The database's laws over the facts (their keys,
 * containments and declared types) do not run, so a package this accepts can still be refused by
 * an import, and the preview says so (`databaseChecked`).
 */
import { Effect } from "effect";
import { readPackage } from "#pantry/import/admit.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import type { PackageLocation } from "#pantry/package/read.ts";
import type { StoredName } from "#pantry/qti/limits.ts";

/**
 * How much a package holds: the rows it would write and the relations they fall in, and that no
 * law of the database judged them.
 */
export interface Preview {
  /**
   * Always false: a dry run opens no database, so none of its laws ran.
   */
  readonly databaseChecked: false;
  /**
   * The relations that would hold at least one row.
   */
  readonly relations: number;
  /**
   * The rows of every relation together: each text, document, media entry and fact.
   */
  readonly rows: number;
}

/**
 * Read the package at `location` under `name` as the import does and count what it would write,
 * without opening the database.
 *
 * @param location - The package's directory or `.zip` file.
 * @param name - The name the package would be stored under. Its media go to a store of the
 *   preview's own, in memory, so a dry run writes no file.
 * @returns The counts. Fails with `ImportRefused` naming the rule the reader, the container, the
 *   codec or the host's judge refused the package under, and with the platform's error when the
 *   package cannot be read.
 */
export const previewPackage = Effect.fn("import.previewPackage")(function* previewPackage(
  location: PackageLocation,
  name: StoredName,
) {
  const program = yield* admitPackage(
    yield* readPackage(location, name).pipe(Effect.provide(memoryMediaStore)),
  );
  const counts = Object.values(program.insert).map((rows: readonly unknown[]) => rows.length);
  const preview: Preview = {
    databaseChecked: false,
    relations: counts.filter((count) => count > 0).length,
    rows: counts.reduce((total, count) => total + count, 0),
  };

  yield* Effect.annotateCurrentSpan({ relations: preview.relations, rows: preview.rows });

  return preview;
});
