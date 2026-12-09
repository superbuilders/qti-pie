/**
 * The export of a package, named by the name it was imported under: every document the database
 * holds for it rebuilt from its scan and written in its charset, and every media file's bytes read
 * from the content-addressed store by the digest its `Media` row states (fin.md D6, §4.6). The
 * database is no document store: a document's one representation is its tree, so the export
 * writes it as canonical XML, and a media file's bytes are the store's alone.
 *
 * A package's entries are its `Entry` rows, by path, each read with its media digest where it is
 * media (`#pantry/export/scan.ts` `entriesOf`). A document is read by one ordered scan of its nodes
 * at its key, the package and its path, in one answered read (`documentScan`,
 * `#pantry/export/pages.ts`), assembled with one stack (`#pantry/model/assemble.ts`) and written by
 * `unshred` in its export charset; a media file is the bytes `MediaStore`
 * (`#pantry/package/media.ts`) holds under its digest. No tree is walked and no query recurses.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, FileSystem, Option, Path, Result, Schema } from "effect";
import type { PlatformError } from "effect";
import { pantryPool } from "#pantry/db/layer.ts";
import { AuthorLogin } from "#pantry/db/served.ts";

import { addRow, emptyScan } from "#pantry/export/pages.ts";
import { scanXml } from "#pantry/export/render.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { MediaStore } from "#pantry/package/media.ts";
import type { MediaMissing } from "#pantry/package/media.ts";
import type { PackageLocation } from "#pantry/package/read.ts";
import { writeZip } from "#pantry/package/zip.ts";
import type { ZipEntry } from "#pantry/package/zip.ts";
import { parsePackagePath } from "#pantry/qti/limits.ts";
import type { PackagePath, StoredName } from "#pantry/qti/limits.ts";
import type { AuthorRole } from "#pantry/qti/roles.ts";

/**
 * An export of a name that no imported package has.
 */
export class PackageNotFound extends Schema.TaggedError<PackageNotFound>()("PackageNotFound", {
  /**
   * The name the export named.
   */
  package: Schema.String,
}) {
  /**
   * What is missing, naming the name.
   */
  override get message(): string {
    return `No imported package has the name ${this.package}.`;
  }
}

/**
 * What can stop an export before it writes: the database, a name no package has, a media file the
 * store does not hold, or one it holds and could not read.
 */
type EntriesError =
  | gRuntime.OpenError
  | gRuntime.CallError
  | PackageNotFound
  | MediaMissing
  | PlatformError.PlatformError;

/**
 * A stored entry's path as the export writes it, a {@link PackagePath}: the database held every
 * `Entry.path` to `EntryPath`'s language when it was written (`#pantry/qti/limits.ts`), the
 * language `parsePackagePath` reads, so a path that is none is a defect of the store, never of the
 * package, and no path the export joins to its folder leaves it.
 *
 * @param path - An `Entry` row's path.
 * @returns It, parsed.
 */
const storedPathOf = (path: string): PackagePath =>
  Result.getOrThrowWith(
    parsePackagePath(path),
    (fault) =>
      new Error(`The store holds the entry path ${path}, which EntryPath refuses: ${fault}`),
  );

/**
 * The entries an export of the package `name` names writes, by path, without writing any.
 *
 * The entries are read once, each media entry with its digest. Each document is scanned in one
 * answered read, assembled, and written by `unshred` in its export charset, which the
 * import chose as one that writes it (`scanXml` of `#pantry/export/render.ts`). Each media
 * entry is the bytes the store holds under its digest. Every document is an entry of kind
 * `document` and every media row one of kind `media`: the database holds it, as the law "Entry
 * kind" states (`#pantry/qti/package.ts`), and refused every write that broke it, so the export
 * reads each entry by its kind and checks the law again nowhere.
 *
 * The entries and each document's scan are separate reads, each in a snapshot of its own. They
 * agree because a package is written once, in one transaction, and never changed: no relation of
 * the schema is mutable, and an immutable owner's family is fixed when it is inserted.
 *
 * Fails with `PackageNotFound` when no imported package has the name, before any scan.
 *
 * @param name - The imported package's name, its key.
 * @returns The path and bytes of every entry. Fails with the database's or the store's error, or
 *   `PackageNotFound`, every one an export raises before it writes.
 */
export const exportEntries = Effect.fn("export.exportEntries")(function* exportEntries(
  name: StoredName,
): Effect.fn.Return<
  readonly ZipEntry[],
  EntriesError,
  AuthorLogin | gRuntime.DbLayer<AuthorRole> | MediaStore
> {
  yield* Effect.annotateCurrentSpan({ package: name });

  const login = yield* AuthorLogin;
  const store = yield* MediaStore;
  const db = yield* gRuntime.Db.open(login.roles.author, {});
  if ((yield* db.workload.packageOf.once({ facts: {}, params: { package: name } })).size === 0) {
    return yield* new PackageNotFound({ package: name });
  }

  /**
   * The package's entries, a set the database delivers in no order it promises (`entriesOf`),
   * ordered here by path in UTF-16 code units, the order the package readers list a package in
   * (`readEntries` of `#pantry/package/read.ts`), so an export of one package is one zip, byte for
   * byte, and a package read back lists its entries in the order they were written.
   */
  const listed = [
    ...(yield* db.workload.entriesOf.once({ facts: {}, params: { package: name } })),
  ].toSorted((left, right) => (left.path < right.path ? -1 : left.path > right.path ? 1 : 0));
  const entries = yield* Effect.forEach(
    listed,
    (entry): Effect.Effect<ZipEntry, EntriesError> => {
      const path = storedPathOf(entry.path);

      switch (entry.kind) {
        case "media":
          return Option.match(entry.media, {
            onNone: () =>
              Effect.die(
                new Error(
                  `The store holds the media entry ${path} of ${name} with no Media row, which "Entry kind" refuses: Media mirrors the media entries.`,
                ),
              ),
            onSome: ({ digest }) => Effect.map(store.get(digest), (bytes) => ({ bytes, path })),
          });
        case "document":
          return db.workload.documentScan.once({ facts: {}, params: { package: name, path } }).pipe(
            Effect.map((rows) => [...rows].reduce(addRow, emptyScan<Composed>())),
            Effect.flatMap((scan) => scanXml({ package: name, path }, scan)),
            Effect.map((bytes) => ({ bytes, path })),
            Effect.withSpan("export.scanDocument", { attributes: { package: name, path } }),
          );
      }
    },
    { concurrency: pantryPool.max },
  );
  yield* Effect.annotateCurrentSpan({
    documents: listed.filter(({ kind }) => kind === "document").length,
    entries: entries.length,
  });

  return entries;
});

/**
 * Write the package `name` names to `target`, by its kind: a `Directory` of the files it was
 * imported from, or a `Zip`, one zip file holding the same entries.
 *
 * The entries are those of {@link exportEntries}, all read, assembled and encoded before anything
 * is written, so an export that cannot be made writes nothing. A zip holds those entries at those
 * paths, written by `writeZip`, and the directory it is in is created when absent.
 *
 * @param name - The imported package's name.
 * @param target - The directory to write under, or the `.zip` file to write, created when absent.
 * @returns The entries it wrote, in the order it wrote them. Fails with the database's, the
 *   store's or the file system's error.
 */
export const exportPackage = Effect.fn("export.exportPackage")(function* exportPackage(
  name: StoredName,
  target: PackageLocation,
): Effect.fn.Return<
  readonly ZipEntry[],
  EntriesError | PlatformError.PlatformError,
  AuthorLogin | gRuntime.DbLayer<AuthorRole> | MediaStore | FileSystem.FileSystem | Path.Path
> {
  yield* Effect.annotateCurrentSpan({ form: target._tag, package: name, target: target.path });

  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const entries = yield* exportEntries(name);

  switch (target._tag) {
    case "Zip":
      yield* fs.makeDirectory(path.dirname(target.path), { recursive: true });
      yield* fs.writeFile(target.path, writeZip(entries));

      return entries;
    case "Directory":
      for (const entry of entries) {
        const file = path.join(target.path, entry.path);

        yield* fs.makeDirectory(path.dirname(file), { recursive: true });
        yield* fs.writeFile(file, entry.bytes);
      }

      return entries;
  }
});
