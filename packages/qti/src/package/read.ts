import { availableParallelism } from "node:os";
import { Data, Effect, FileSystem, Option, Result, Schema } from "effect";
import type { PlatformError } from "effect";
import type * as g from "@bjornpagen/grizzle/schema";
import type { PciConfiguration } from "@qti-pie/crust/pci.ts";
import { checkBudget, checkCount, packageBudget, readZip } from "#qti/package/zip.ts";
import type { PackageTooLarge, ZipRefusal } from "#qti/package/zip.ts";
import { parsePackagePath } from "#qti/qti/limits.ts";
import type { PackagePath } from "#qti/qti/limits.ts";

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
 * and the export writes one by its kind (`writePackage` of `#qti/export/package.ts`), so past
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
 * `#qti/qti/limits.ts`, reading `entry-path-backslash`), or not a regular file inside the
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
export interface HeldFile {
  readonly bytes: Uint8Array;
  readonly kind: "manifest" | "file";
  readonly path: PackagePath;
}

/**
 * A media entry of a package, as admission takes it: its path and the SHA-256 its bytes are held
 * under in the one hash-addressed media store (`MediaStore` of `#qti/package/media.ts`), its
 * caller having put them there first, never its bytes (Bjorn's rule: every medium lives in the one
 * signed bucket named by its digest). The digest is trusted as given: only our writer, which
 * digested the bytes as it put them, makes a `media/<sha256>` key. `root` is the entry's XML root
 * as `{namespace}local`, where its caller read one (a test's usage data, which admission judges by
 * its root), none for any other file. `configuration` is the entry read as a PCI module
 * configuration (`configurationOf` of `@qti-pie/crust/pci.ts`), where its caller read one, none for
 * any other file: admission resolves a module its configurations' `paths` locate by it, as the
 * player does, so a module is judged where it is admitted, never first where it is played.
 */
export interface MediaFile {
  readonly configuration: Option.Option<PciConfiguration>;
  readonly digest: g.Sha256;
  readonly kind: "media";
  readonly path: PackagePath;
  readonly root: Option.Option<string>;
}

/**
 * One entry of a package as admission takes it (`admitEntries` of `#qti/import/admit.ts`): the
 * manifest and every document with its bytes ({@link HeldFile}), every other entry a media entry by
 * its digest ({@link MediaFile}).
 */
export type PackageFile = HeldFile | MediaFile;

/**
 * One entry of a package as {@link readEntries} reads it, its role named from its path.
 *
 * @param path - The entry's path relative to the package root.
 * @param bytes - Its bytes.
 * @returns The entry: `manifest` for the root `imsmanifest.xml`, `file` for any other path.
 */
const packageFileOf = (path: PackagePath, bytes: Uint8Array): HeldFile => ({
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
  readonly HeldFile[],
  PackageReadError | PackageTooLarge | ZipRefusal | PlatformError.PlatformError,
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
 * One regular file a package directory lists: its path, parsed, and its size as listed.
 */
interface ListedFile {
  readonly path: PackagePath;
  readonly size: number;
}

/**
 * List the regular files under a package directory, sorted by UTF-16 code unit, each inspected
 * once, and hold the listing to {@link packageBudget} before any file is read: the names it lists,
 * folders included, to its `entries`, as a zip's records, and the files' sizes to its byte bounds
 * (`checkBudget` of `#qti/package/zip.ts`, each file stored as it is held).
 *
 * Node's recursive `readdir` descends through a symbolic link to a directory, so a path listed here
 * can lead outside the package; {@link readDirectoryEntry} refuses such a path when it is read.
 * Each listed path is parsed as an entry path where it is listed (`parsePackagePath` of
 * `#qti/qti/limits.ts`), the rule a zip's entry names meet too.
 *
 * @param dir - The package directory.
 * @returns The files relative to `dir`, `/`-separated, with their sizes; a {@link PackageReadError}:
 *   rule `manifest-root` when `dir` has no `imsmanifest.xml` at its root, `entry-path` for a file
 *   whose path is no entry path; or a {@link PackageTooLarge}.
 */
const listDirectory = Effect.fn("package.listDirectory")(function* listDirectory(
  dir: string,
): Effect.fn.Return<
  readonly ListedFile[],
  PackageReadError | PackageTooLarge | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const fs = yield* FileSystem.FileSystem;
  const names = yield* fs.readDirectory(dir, { recursive: true });

  yield* checkCount(dir, names.length, packageBudget);

  const inspected = yield* Effect.forEach(
    names,
    (name) =>
      Effect.map(fs.lstat(`${dir}/${name}`), (info) =>
        info.type === "File" ? [{ name, size: Number(info.size) }] : [],
      ),
    { concurrency: INSPECT_CONCURRENCY },
  );
  const files = inspected.flat().toSorted((left, right) => (left.name < right.name ? -1 : 1));

  if (!files.some(({ name }) => name === MANIFEST)) {
    return yield* new PackageReadError({ dir, path: MANIFEST, rule: "manifest-root" });
  }

  const listed = yield* Effect.forEach(files, ({ name, size }) =>
    Result.match(parsePackagePath(name), {
      onFailure: () => Effect.fail(new PackageReadError({ dir, path: name, rule: "entry-path" })),
      onSuccess: (path) => Effect.succeed<ListedFile>({ path, size }),
    }),
  );

  yield* checkBudget(
    dir,
    listed.map(({ path, size }) => ({ path, size, storedSize: size })),
    packageBudget,
  );

  return listed;
});

/**
 * Read one listed file of a package directory, refusing one that leads outside it.
 *
 * @param dir - The package directory.
 * @param realDir - The directory's real path, its links resolved, once for the package.
 * @param path - The file's path relative to `dir`, listed as a regular file.
 * @returns The file's bytes, or a {@link PackageReadError} with rule `entry-path` when `path`
 *   resolves, links in its directories included, outside `dir`. A missing file is a
 *   `PlatformError`.
 */
const readDirectoryEntry = Effect.fn("package.readDirectoryEntry")(function* readDirectoryEntry(
  dir: string,
  realDir: string,
  path: PackagePath,
): Effect.fn.Return<
  Uint8Array,
  PackageReadError | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const fs = yield* FileSystem.FileSystem;
  const target = `${dir}/${path}`;
  const realTarget = yield* fs.realPath(target);

  if (!realTarget.startsWith(realDir === "/" ? "/" : `${realDir}/`)) {
    return yield* new PackageReadError({ dir, path, rule: "entry-path" });
  }

  return yield* fs.readFile(target);
});

/**
 * Read a package directory whole: every regular file under it with its bytes, once its listing
 * meets {@link packageBudget}.
 *
 * @param dir - The package directory.
 * @returns Its files, sorted by path; a {@link PackageReadError}: `manifest-root` when `dir` has no
 *   `imsmanifest.xml` at its root, `entry-path` when a listed path is no entry path or leads
 *   outside it through a link; or a {@link PackageTooLarge}.
 */
const readDirectoryPackage = Effect.fn("package.readDirectoryPackage")(
  function* readDirectoryPackage(
    dir: string,
  ): Effect.fn.Return<
    readonly HeldFile[],
    PackageReadError | PackageTooLarge | PlatformError.PlatformError,
    FileSystem.FileSystem
  > {
    const fs = yield* FileSystem.FileSystem;
    const listed = yield* listDirectory(dir);
    const realDir = yield* fs.realPath(dir);

    return yield* Effect.forEach(
      listed,
      ({ path }) =>
        Effect.map(readDirectoryEntry(dir, realDir, path), (bytes) => packageFileOf(path, bytes)),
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
 * read the same. Both are held to {@link packageBudget} before any entry is read: a zip by its
 * central directory, parsed once, and a directory by its listing.
 *
 * @param location - The package's directory or `.zip` file.
 * @returns Its entries as {@link HeldFile} values, `path` relative to the package root and
 *   `/`-separated, sorted by path, or a {@link PackageReadError}: `manifest-root` when the package
 *   has no `imsmanifest.xml` at its root (for a zip, `readZip`'s `manifest-root` refusal),
 *   `entry-path` when a listed path is no entry path or leads outside the package directory through
 *   a link; a `PackageTooLarge` past the budget. Any other {@link ZipRefusal} flows out as itself.
 */
export const readEntries = Effect.fn("package.readEntries")(function* readEntries(
  location: PackageLocation,
): Effect.fn.Return<
  readonly HeldFile[],
  PackageReadError | PackageTooLarge | ZipRefusal | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  switch (location._tag) {
    case "Directory":
      return yield* readDirectoryPackage(location.path);
    case "Zip":
      return yield* readZipPackage(location.path);
  }
});
