import { availableParallelism } from "node:os";
import { Data, Effect, FileSystem, Result, Schema } from "effect";
import type { PlatformError } from "effect";
import { packageBudget, readZip } from "#pantry/package/zip.ts";
import type { ZipRefusal } from "#pantry/package/zip.ts";
import { parsePackagePath } from "#pantry/qti/limits.ts";
import type { PackagePath } from "#pantry/qti/limits.ts";

/**
 * The file name that marks a directory as a QTI package, looked for at the directory's root only.
 */
const MANIFEST = "imsmanifest.xml";

/**
 * How many entries `readEntries` inspects and reads at once: one for each CPU the machine reports,
 * never a number of its own. A package is read from a local disk, and its entries are the
 * package's, so the width keeps a package of many entries from opening a file for each of them at
 * once.
 */
const INSPECT_CONCURRENCY = availableParallelism();

/**
 * Where a package's files are on disk: a `Directory` that holds them, or a `Zip`, one `.zip` file
 * that holds them as a zip archive. The reader reads a package by its kind ({@link readEntries}),
 * and the export writes one by its kind (`exportPackage` of `#pantry/export/package.ts`), so past
 * the place a path enters ({@link locatePackage}, or a command's own flag) no suffix and no `stat`
 * decides a package's form.
 */
export type PackageLocation = Data.TaggedEnum<{
  readonly Directory: { readonly path: string };
  readonly Zip: { readonly path: string };
}>;

/**
 * The constructors of a {@link PackageLocation}, one for each kind, and its exhaustive match.
 */
export const PackageLocation = Data.taggedEnum<PackageLocation>();

/**
 * A path named for a package to read holds none: nothing is there, or it is neither a directory
 * nor a regular file whose name ends `.zip`.
 */
export class NoPackageAt extends Schema.TaggedError<NoPackageAt>()("NoPackageAt", {
  path: Schema.String,
}) {
  /**
   * The path, and that it holds no package.
   */
  override get message(): string {
    return `${this.path} is not a directory or a .zip file.`;
  }
}

/**
 * The directory or an entry path cannot be read as part of a package, under the named rule.
 *
 * `manifest-root` is a package that has no `imsmanifest.xml` at its root. `entry-path` is a path
 * that is no entry path by the rule a zip's entry names meet too (`entryPathFault` of
 * `#pantry/qti/limits.ts`, reading `entry-path-backslash`), or not a regular file inside the
 * package directory. `dir` is the
 * package's path and `path` the entry path concerned, `imsmanifest.xml` for `manifest-root`.
 */
export class PackageReadError extends Schema.TaggedError<PackageReadError>()("PackageReadError", {
  dir: Schema.String,
  path: Schema.String,
  rule: Schema.Literals(["manifest-root", "entry-path"]),
}) {
  /**
   * What was refused, why, and what to change, in one or two sentences.
   */
  override get message(): string {
    return this.rule === "manifest-root"
      ? `${this.dir} has no ${MANIFEST} at its root. A package keeps its manifest in its top directory, so pass the directory that holds ${MANIFEST}.`
      : `${this.path} is not an entry of the package at ${this.dir} (an entry path is relative, begins with no drive prefix, holds no backslash and no empty, . or .. segment, resolves inside the package directory and names a regular file). Rename the file, or fix the href that names it.`;
  }
}

/**
 * One entry of a package with its bytes, untouched, as {@link readEntries} reads it: its path
 * relative to the package root, its bytes, and its role.
 *
 * `kind` is `manifest` for the `imsmanifest.xml` at the package root and `file` for every other
 * file, an `imsmanifest.xml` in a subdirectory included.
 */
export interface PackageFile {
  readonly bytes: Uint8Array;
  readonly kind: "manifest" | "file";
  readonly path: PackagePath;
}

/**
 * One entry of a package as {@link readEntries} reads it, its role named from its path.
 *
 * @param path - The entry's path relative to the package root.
 * @param bytes - Its bytes.
 * @returns The entry: `manifest` for the root `imsmanifest.xml`, `file` for any other path.
 */
const packageFileOf = (path: PackagePath, bytes: Uint8Array): PackageFile => ({
  bytes,
  kind: path === MANIFEST ? "manifest" : "file",
  path,
});

/**
 * Parse a path named for a package to read into its {@link PackageLocation}, once, where the path
 * enters: a directory is a `Directory`, and a regular file whose name ends `.zip` a `Zip`. A
 * symbolic link is followed, as opening the path follows it.
 *
 * @param path - The path.
 * @returns Its location. Fails with {@link NoPackageAt} where nothing is at the path or it is of
 *   another kind, and with the platform's error where it cannot be inspected, such as a path its
 *   reader may not read.
 */
export const locatePackage = Effect.fn("package.locatePackage")(function* locatePackage(
  path: string,
): Effect.fn.Return<
  PackageLocation,
  NoPackageAt | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const fs = yield* FileSystem.FileSystem;
  const info = yield* fs
    .stat(path)
    .pipe(Effect.catchReason("PlatformError", "NotFound", () => new NoPackageAt({ path })));

  if (info.type === "Directory") {
    return PackageLocation.Directory({ path });
  }

  return info.type === "File" && path.endsWith(".zip")
    ? PackageLocation.Zip({ path })
    : yield* new NoPackageAt({ path });
});

/**
 * Read a package zip whole, with `readZip`'s `manifest-root` refusal as a {@link PackageReadError}.
 *
 * @param zip - The `.zip` file.
 * @returns Its files with their bytes, sorted by path, or a {@link PackageReadError} with rule
 *   `manifest-root`. Any other {@link ZipRefusal} flows out as itself.
 */
const readZipPackage = Effect.fn("package.readZipPackage")(function* readZipPackage(
  zip: string,
): Effect.fn.Return<
  readonly PackageFile[],
  PackageReadError | ZipRefusal | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const entries = yield* readZip(zip, packageBudget).pipe(
    Effect.catchIf(
      (refusal) => refusal._tag === "ZipRefusal" && refusal.rule === "manifest-root",
      () => new PackageReadError({ dir: zip, path: MANIFEST, rule: "manifest-root" }),
    ),
  );

  return entries.map(({ bytes, path }) => packageFileOf(path, bytes));
});

/**
 * List the regular files under a package directory, sorted by UTF-16 code unit.
 *
 * Node's recursive `readdir` descends through a symbolic link to a directory, so a path listed here
 * can lead outside the package; {@link readDirectoryEntry} refuses such a path when it is read.
 *
 * Each listed path is parsed as an entry path where it is listed (`parsePackagePath` of
 * `#pantry/qti/limits.ts`), the rule a zip's entry names meet too.
 *
 * @param dir - The package directory.
 * @returns The paths relative to `dir`, `/`-separated, or a {@link PackageReadError}: rule
 *   `manifest-root` when `dir` has no `imsmanifest.xml` at its root, `entry-path` for a file whose
 *   path is no entry path.
 */
const listDirectory = Effect.fn("package.listDirectory")(function* listDirectory(
  dir: string,
): Effect.fn.Return<
  readonly PackagePath[],
  PackageReadError | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const fs = yield* FileSystem.FileSystem;
  const names = yield* fs.readDirectory(dir, { recursive: true });
  const files = yield* Effect.filter(
    names,
    (name) => Effect.map(fs.lstat(`${dir}/${name}`), (info) => info.type === "File"),
    { concurrency: INSPECT_CONCURRENCY },
  );

  if (!files.includes(MANIFEST)) {
    return yield* new PackageReadError({ dir, path: MANIFEST, rule: "manifest-root" });
  }

  return yield* Effect.forEach(files.toSorted(), (path) =>
    Result.match(parsePackagePath(path), {
      onFailure: () => Effect.fail(new PackageReadError({ dir, path, rule: "entry-path" })),
      onSuccess: Effect.succeed,
    }),
  );
});

/**
 * Read one file of a package directory, refusing a path that is not an entry of it.
 *
 * @param dir - The package directory.
 * @param path - The file's path relative to `dir`.
 * @returns The file's bytes, or a {@link PackageReadError} with rule `entry-path` when `path` does
 *   not name a regular file, or resolves, links in its directories included, outside `dir`. A
 *   missing file is a `PlatformError`.
 */
const readDirectoryEntry = Effect.fn("package.readDirectoryEntry")(function* readDirectoryEntry(
  dir: string,
  path: PackagePath,
): Effect.fn.Return<
  Uint8Array,
  PackageReadError | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const fs = yield* FileSystem.FileSystem;
  const refused = new PackageReadError({ dir, path, rule: "entry-path" });
  const target = `${dir}/${path}`;
  const info = yield* fs.lstat(target);

  if (info.type !== "File") {
    return yield* refused;
  }

  const realDir = yield* fs.realPath(dir);
  const realTarget = yield* fs.realPath(target);

  if (!realTarget.startsWith(`${realDir}/`)) {
    return yield* refused;
  }

  return yield* fs.readFile(target);
});

/**
 * Read a package directory whole: every regular file under it with its bytes.
 *
 * @param dir - The package directory.
 * @returns Its files, sorted by path, or a {@link PackageReadError}: `manifest-root` when `dir` has
 *   no `imsmanifest.xml` at its root, `entry-path` when a listed path leads outside it through a
 *   link.
 */
const readDirectoryPackage = Effect.fn("package.readDirectoryPackage")(
  function* readDirectoryPackage(
    dir: string,
  ): Effect.fn.Return<
    readonly PackageFile[],
    PackageReadError | PlatformError.PlatformError,
    FileSystem.FileSystem
  > {
    return yield* Effect.forEach(
      yield* listDirectory(dir),
      (path) => Effect.map(readDirectoryEntry(dir, path), (bytes) => packageFileOf(path, bytes)),
      { concurrency: INSPECT_CONCURRENCY },
    );
  },
);

/**
 * Read a package once, by its kind: every entry with its bytes.
 *
 * A directory's entries are its regular files, directories, symbolic links and other special
 * files none, and a zip's are its files, no directory entries; both are sorted by UTF-16 code unit,
 * so they are the same on every host and every run, and a directory and a zip of the same files
 * read the same. A zip is parsed once, with its budgets checked before any entry is inflated.
 *
 * @param location - The package's directory or `.zip` file.
 * @returns Its entries as {@link PackageFile} values, `path` relative to the package root and
 *   `/`-separated, sorted by path, or a {@link PackageReadError}: `manifest-root` when the package
 *   has no `imsmanifest.xml` at its root (for a zip, `readZip`'s `manifest-root` refusal),
 *   `entry-path` when a listed path leads outside the package directory through a link. Any other
 *   {@link ZipRefusal} flows out as itself.
 */
export const readEntries = Effect.fn("package.readEntries")(function* readEntries(
  location: PackageLocation,
): Effect.fn.Return<
  readonly PackageFile[],
  PackageReadError | ZipRefusal | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  switch (location._tag) {
    case "Directory":
      return yield* readDirectoryPackage(location.path);
    case "Zip":
      return yield* readZipPackage(location.path);
  }
});
