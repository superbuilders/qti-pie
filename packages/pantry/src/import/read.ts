/**
 * The import's read, before the database: a package directory or `.zip` file in, the package as the
 * import writes it out, every file read once and every document it names parsed once (plan W5,
 * Q5.15; the W5 amendment's C19).
 *
 * The package is read whole (`readEntries`), under the name its caller gives it, the key its rows
 * are stored under, which arrives parsed (`StoredName`, `#pantry/qti/limits.ts`), so no row is
 * built under a name the database would refuse. Its manifest is decoded and shredded. Its
 * `identifier` is the package's data, which the database holds to its laws as it holds every
 * attribute, never its key. The documents it names are the (href, type) pairs of its resources
 * whose type `RootOfType` maps (spec reading `resource-href`, `namedDocuments`), and each path one
 * names that an entry holds is shredded once: the manifest's path is the manifest's alone, no
 * resource's document (reading `manifest-document`). A named href no entry holds is shredded as
 * nothing: the package's laws refuse it in the database (`entry-kind`). Every entry's bytes are
 * kept, by its path, for the import to digest and store each one no document is.
 *
 * {@link readPackage} judges no law: what it refuses is what the reader, the container and the codec
 * refuse, and every law is the database's, met when `importPackages` (`#pantry/import/package.ts`)
 * writes the package. Nothing here reaches the author login (`#pantry/qti/logins.ts`), whose
 * workload grizzle builds when that module is evaluated.
 */
import { Array as Arr, Effect, Option, Order } from "effect";
import type { FileSystem, PlatformError } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { grammar } from "#pantry/grammar/production.ts";
import {
  namedDocuments,
  resourceTypesOf,
  rowsOf as packageRowsOf,
  typedPathsOf,
} from "#pantry/import/overlays/package.ts";
import { flatDocumentOf, ownContext, viewOf } from "#pantry/import/fold.ts";
import { codecRefusalOf, containerRefusalOf } from "#pantry/import/rules.ts";
import type { ImportRefused } from "#pantry/import/rules.ts";
import type { ListedDocument } from "#pantry/import/write.ts";
import { shredGrammarOf } from "#pantry/model/composed.ts";
import { shred } from "#pantry/model/shred.ts";
import { PackageReadError, readEntries } from "#pantry/package/read.ts";
import type { PackageFile, PackageLocation } from "#pantry/package/read.ts";
import type { PackagePath, StoredName } from "#pantry/qti/limits.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";

/**
 * A package as the import writes it: what {@link readPackage} read, before the database.
 *
 * - `name`: the name its caller gives it, the key its `Package` row takes and every other row of it
 *   holds (`StoredName`); the manifest's `identifier` is no key, since IMS Content Packaging makes
 *   it unique within its manifest alone, and two packages may share one.
 * - `manifest`: the manifest, `imsmanifest.xml` at the package root, shredded, of the document type
 *   `manifest`.
 * - `documents`: every other document its resources name that an entry holds, one per path, in the
 *   manifest's order, each shredded once, of the type its resource names (readings `resource-href`
 *   and `path-document-type`).
 * - `files`: every entry's bytes by its path, in listing order (sorted by path), untouched and read
 *   once: a document's are shredded, and every other entry's are a media file's, which the import
 *   puts in its content-addressed store under their SHA-256 (`MediaStore` of
 *   `#pantry/package/media.ts`) and states that digest as its `Media` row. No entry's bytes are
 *   stored in the database, and the reader knows no media type: the player's media policy
 *   (`MediaType` of `#pantry/qti/media.ts`) gives an extension's.
 *
 * The paths the documents' references resolve to are the import's rows (`ReferencePath`,
 * `CandidatePath` and `TextReferencePath` of `programOf`, `#pantry/import/program.ts`), resolved
 * there once.
 */
export interface QtiPackage {
  readonly documents: readonly ListedDocument[];
  readonly files: ReadonlyMap<PackagePath, Uint8Array>;
  readonly manifest: ListedDocument;
  readonly name: StoredName;
}

/**
 * The grammar shred reads every document by, built once for the module: its maps and compiled
 * patterns, never again per document.
 */
const shredGrammar = shredGrammarOf(grammar);

/**
 * Read and shred one document of the package, a refusal of either naming the document.
 *
 * @param file - Its entry.
 * @returns Its tree; the reader's or the codec's refusal, under the document's path
 *   (`codecRefusalOf`).
 */
const shredFile = (file: PackageFile) =>
  Effect.flatMap(readXml(file.bytes), (xml) => shred(xml, shredGrammar)).pipe(
    Effect.mapError((refused) => codecRefusalOf(refused, file.path)),
  );

/**
 * Choose the type a path's document is read as, of the types its resources name it under (spec
 * readings `resource-href` and `path-document-type`): the first, in the manifest's order, whose
 * `RootOfType` pair holds the root's kind, and the first of all where none does. Every other type's
 * href then names no document of its type, which "Document entry" refuses; and `RootOfType` refuses
 * a root only where no type its resources name bears it out, whatever order they are listed in. The
 * sort is stable, so the types the root bears out come first, each group in the manifest's order.
 *
 * @param types - The types, in the manifest's order.
 * @param rootKind - The kind of the document's root.
 * @returns The type.
 */
const documentTypeOf = <T extends string>(
  types: Arr.NonEmptyReadonlyArray<T>,
  rootKind: string,
): T =>
  Arr.headNonEmpty(
    Arr.sortWith(
      types,
      (type) => Option.isNone(grammar.package.rootOfType.lookup({ root: rootKind, type })),
      Order.Boolean,
    ),
  );

/**
 * Read the package at `location` and list its documents, one per path: the manifest, and each
 * other document its resources name that an entry holds, in the manifest's order, each shredded
 * once.
 *
 * @param location - The package's directory or `.zip` file.
 * @param name - The package's name, which the manifest's rows are read under.
 * @returns The entries, the manifest and the other documents; the reader's, the container's or the
 *   codec's refusal.
 */
const listDocuments = Effect.fn("import.listDocuments")(function* listDocuments(
  location: PackageLocation,
  name: StoredName,
) {
  const entries = yield* readEntries(location);
  const manifestEntry = entries.find(({ kind }) => kind === "manifest");
  if (manifestEntry === undefined) {
    return yield* new PackageReadError({
      dir: location.path,
      path: manifestPath,
      rule: "manifest-root",
    });
  }

  const manifestTree = yield* shredFile(manifestEntry);
  const byPath = new Map<string, PackageFile>(entries.map((entry) => [entry.path, entry] as const));
  const manifestFlat = flatDocumentOf(manifestTree);
  const manifestView = viewOf(manifestTree, manifestFlat, ownContext);
  const named = namedDocuments(
    typedPathsOf(packageRowsOf(manifestView, { package: name }), resourceTypesOf(manifestView)),
  );
  /**
   * A path is one document, of one type (reading `resource-href`): the manifest's, `manifest`, read
   * before any resource names a path (reading `manifest-document`), else the type its root bears
   * out among those resources name it under (reading `path-document-type`). Another type's href,
   * the manifest's path's included, then names no document of its type, which "Document entry"
   * refuses, and the document is read once and judged where its sites place it.
   */
  const typesByPath = Map.groupBy(named.values(), ({ path }) => path);
  const manifest: ListedDocument = {
    documentType: "manifest",
    flat: manifestFlat,
    path: manifestEntry.path,
    tree: manifestTree,
  };
  const documents: ListedDocument[] = [];
  for (const [path, [first, ...others]] of typesByPath) {
    const entry = byPath.get(path);
    if (first === undefined || entry === undefined || entry.path === manifest.path) {
      continue;
    }

    const tree = yield* shredFile(entry);
    documents.push({
      documentType: documentTypeOf([first.type, ...others.map(({ type }) => type)], tree.root.kind),
      flat: flatDocumentOf(tree),
      path: entry.path,
      tree,
    });
  }

  return { documents, entries, manifest };
});

/**
 * Read the package at `location` under the name its caller gives it, as the import writes it: every
 * entry read once, and the manifest and each document its resources name shredded once
 * ({@link QtiPackage}). `importPackages` (`#pantry/import/package.ts`) writes the
 * value it returns under that name, and reads nothing of the package again.
 *
 * @param location - The package's directory or `.zip` file, as its boundary parsed it.
 * @param name - The package's name, the key it is stored under, as its boundary parsed it.
 * @returns The package. Fails with `ImportRefused` naming the rule the reader, the container or
 *   the codec refused the package under, and with the platform's error when the package cannot be
 *   read.
 */
export const readPackage = Effect.fn("import.readPackage")(function* readPackage(
  location: PackageLocation,
  name: StoredName,
): Effect.fn.Return<
  QtiPackage,
  ImportRefused | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  const { documents, entries, manifest } = yield* listDocuments(location, name).pipe(
    Effect.catchTags({
      PackageReadError: (refused) => Effect.fail(containerRefusalOf(refused)),
      PackageTooLarge: (refused) => Effect.fail(containerRefusalOf(refused)),
      ZipRefusal: (refused) => Effect.fail(containerRefusalOf(refused)),
    }),
  );
  const files = new Map(entries.map(({ bytes, path }) => [path, bytes] as const));

  yield* Effect.annotateCurrentSpan({ documents: documents.length + 1, entries: files.size });

  return { documents, files, manifest, name };
});
