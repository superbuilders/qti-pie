/**
 * The export of a package, named by the name it was imported under (design T, section (e)): each
 * stored document's canonical text, its media entries' bytes from the content-addressed store by
 * the digest each `Media` row states, and its manifest: the stored one (`PackageManifest`) of a
 * package that holds no document or several, and for a one-document package, which stores none, the
 * manifest derived from what is stored ({@link derivedManifestOf}): one resource of the document's
 * type listing the document and every media entry.
 *
 * Every read is one of the author login's answered reads (`#pantry/qti/logins.ts`): the package's
 * documents, each text by its key, the media and the manifest. No tree is walked and no row is
 * rebuilt: the stored text is the document.
 */
import type * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, FileSystem, Path, Result, Schema } from "effect";
import type { PlatformError } from "effect";
import { AuthorLogin, AuthorPool } from "#pantry/db/served.ts";
import type { CallBound } from "#pantry/db/deadline.ts";
import { MediaStore } from "#pantry/package/media.ts";
import type { MediaMissing } from "#pantry/package/media.ts";
import type { PackageLocation } from "#pantry/package/read.ts";
import { writeZip } from "#pantry/package/zip.ts";
import type { ZipEntry } from "#pantry/package/zip.ts";
import { nameHexOf, parsePackagePath } from "#pantry/qti/limits.ts";
import type { PackagePath } from "#pantry/qti/limits.ts";
import type { AuthorRole } from "#pantry/qti/roles.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";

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
 * The resource type each stored root is listed under (QTI 3.0.1 packaging, §3.1).
 */
const resourceTypes = {
  item: "imsqti_item_xmlv3p0",
  stimulus: "imsqti_stimulus_xmlv3p0",
  test: "imsqti_test_xmlv3p0",
} as const;

/**
 * Escape a value for an XML attribute written between double quotes.
 *
 * @param value - The value.
 * @returns Its text.
 */
const attributeText = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll(">", "&gt;");

/**
 * Escape a path for an `href`: each segment percent-encoded but its unreserved characters (RFC
 * 3986 §2.3), a `:` among the encoded, so no first segment reads as a scheme (§4.2, Neon r1 C2),
 * and the href resolves back to the entry (`resolveIn` of `#pantry/import/href.ts` decodes each
 * segment).
 *
 * @param path - An entry's path.
 * @returns The href.
 */
const hrefOf = (path: string): string =>
  path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

/**
 * Derive the manifest of a one-document package (design T, "PackageManifest": a one-document
 * package stores none, STORAGE-ARCH, PROVED): IMS Content Packaging 1.2's manifest declaring QTI
 * 3.0.1, identified as `M-` and the package's name's hex (an NCName, as an `xs:ID` must be, which a
 * hex digest beginning with a digit is not), with one resource of the document's root's type whose
 * href and first file are the document, and one file for each media entry.
 *
 * @param pkg - The package's name.
 * @param document - The document's path and root.
 * @param document.path - Its path.
 * @param document.root - Its root.
 * @param media - Every media entry's path, in order.
 * @returns The manifest's text.
 */
export const derivedManifestOf = (
  pkg: g.Sha256,
  document: { readonly path: string; readonly root: keyof typeof resourceTypes },
  media: readonly string[],
): string =>
  `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${attributeText(`M-${nameHexOf(pkg)}`)}">
  <metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata>
  <organizations/>
  <resources>
    <resource identifier="${attributeText(`R-${nameHexOf(pkg)}`)}" type="${resourceTypes[document.root]}" href="${attributeText(hrefOf(document.path))}">
${[document.path, ...media].map((path) => `      <file href="${attributeText(hrefOf(path))}"/>`).join("\n")}
    </resource>
  </resources>
</manifest>
`;

/**
 * The entries an export of the package `name` writes, by path, without writing any: every stored
 * document's text in UTF-8, every media entry's bytes, and the manifest, stored or derived
 * ({@link derivedManifestOf}). The reads are separate, each in a snapshot of its own, and agree
 * because a package is written once, in one transaction, and never changed. Fails with
 * `PackageNotFound` when no imported package has the name, before any other read.
 *
 * @param name - The imported package's name, its key.
 * @param bound - The caller's binding of each read, its deadline (`#pantry/db/deadline.ts`): the
 *   export provides none of its own.
 * @returns The path and bytes of every entry, sorted by path. Fails with the database's or the
 *   store's error, or `PackageNotFound`, every one raised before anything is written.
 */
export const exportEntries = Effect.fn("export.exportEntries")(function* exportEntries(
  name: g.Sha256,
  bound: CallBound,
): Effect.fn.Return<
  readonly ZipEntry[],
  EntriesError,
  AuthorLogin | AuthorPool | gRuntime.DbLayer<AuthorRole, "transaction"> | MediaStore
> {
  yield* Effect.annotateCurrentSpan({ package: nameHexOf(name) });

  const login = yield* AuthorLogin;
  const pool = yield* AuthorPool;
  const store = yield* MediaStore;
  const db = yield* gRuntime.Db.open(login.roles.author, {});
  if (
    (yield* bound(db.workload.packageOf.once({ facts: {}, params: { package: name } }))).size === 0
  ) {
    return yield* new PackageNotFound({ package: nameHexOf(name) });
  }

  const encoder = new TextEncoder();
  const documents = [
    ...(yield* bound(db.workload.documentsOf.once({ facts: {}, params: { package: name } }))),
  ];
  const media = [
    ...(yield* bound(db.workload.mediaOf.once({ facts: {}, params: { package: name } }))),
  ].toSorted((left, right) => (left.path < right.path ? -1 : left.path > right.path ? 1 : 0));
  const texts = yield* Effect.forEach(
    documents,
    ({ path }) =>
      Effect.map(
        bound(db.workload.documentTextOf.once({ facts: {}, params: { package: name, path } })),
        (rows): ZipEntry => {
          const [row] = rows;
          if (row === undefined) {
            throw new Error(
              `The store holds the document ${path} of ${nameHexOf(name)} and no text of it, which "Stored document" forbids. Report it as a defect of the store.`,
            );
          }

          return { bytes: encoder.encode(row.text), path: storedPathOf(path) };
        },
      ),
    { concurrency: pool.sessions },
  );
  const files = yield* Effect.forEach(
    media,
    ({ mediaDigest, path }) =>
      Effect.map(store.get(mediaDigest), (bytes): ZipEntry => ({
        bytes,
        path: storedPathOf(path),
      })),
    { concurrency: pool.sessions },
  );
  const [only, ...more] = documents;
  const manifest =
    only !== undefined && more.length === 0
      ? derivedManifestOf(
          name,
          only,
          media.map(({ path }) => path),
        )
      : yield* Effect.map(
          bound(db.workload.manifestOf.once({ facts: {}, params: { package: name } })),
          (rows) => {
            const [row] = rows;
            if (row === undefined) {
              throw new Error(
                `The store holds ${nameHexOf(name)} with ${String(documents.length)} documents and no manifest, which admission writes for every package but a one-document one. Report it as a defect of the store.`,
              );
            }

            return row.text;
          },
        );
  const entries = [
    { bytes: encoder.encode(manifest), path: storedPathOf(manifestPath) },
    ...texts,
    ...files,
  ].toSorted((left, right) => (left.path < right.path ? -1 : left.path > right.path ? 1 : 0));

  yield* Effect.annotateCurrentSpan({ documents: documents.length, entries: entries.length });

  return entries;
});

/**
 * Write a package's entries, as {@link exportEntries} read them, to `target`, by its kind: a
 * `Directory` of the files, or a `Zip`, one zip file holding the same entries, written by
 * `writeZip`. Every entry is read, assembled and encoded before this runs, so an export that cannot
 * be made never reaches it, and nothing is written for it, no folder either: a caller reads the
 * entries first, then writes them (`qti-export`, `qti-roundtrip`).
 *
 * @param entries - The entries, in the order {@link exportEntries} gives them.
 * @param target - The directory to write under, or the `.zip` file to write, created with the
 *   folders above it when absent.
 * @returns The entries it wrote, in the order it wrote them. Fails with the file system's error.
 */
export const writePackage = Effect.fn("export.writePackage")(function* writePackage(
  entries: readonly ZipEntry[],
  target: PackageLocation,
): Effect.fn.Return<
  readonly ZipEntry[],
  PlatformError.PlatformError,
  FileSystem.FileSystem | Path.Path
> {
  yield* Effect.annotateCurrentSpan({
    entries: entries.length,
    form: target._tag,
    target: target.path,
  });

  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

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
