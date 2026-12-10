/**
 * The import's steps after its read and before the database: place each document of a package
 * `readPackage` read (`#pantry/import/read.ts`) and build every row it writes (plan W5, Q5.15; the
 * W5 amendment's C19).
 *
 * Nothing is minted: every row is keyed by the package's name, which its caller gives it, each
 * document's path and each node's position in its document. Each document is flattened and
 * folded once ({@link nodeIdsOf}); the rows are built from those views: each document's tree, its
 * document layer's flat rows, every overlay's, and the package's entries, each a document or a
 * media file whose row states the SHA-256 of the bytes the read holds. Nothing is read from the
 * package's directory again, and one package built twice is one set of rows.
 *
 * {@link importRowsOf} gives an application the rows to write with its own grizzle `Db`; the
 * import (`#pantry/import/package.ts`) writes them through it, and the dry run
 * (`#pantry/import/preview.ts`) counts them, both through {@link programOf}, so a dry run builds
 * exactly what an import writes. Nothing here reaches `Qti` or the author login
 * (`#pantry/qti/schema.ts`, `#pantry/qti/logins.ts`), which are built when their modules are
 * evaluated.
 */
import { Effect } from "effect";
import type { FileSystem, PlatformError } from "effect";
import { keyTextOf } from "#pantry/import/key-text.ts";
import { overlayRowsOf, unionsOf } from "#pantry/import/overlays/index.ts";
import { readPackage } from "#pantry/import/read.ts";
import type { QtiPackage } from "#pantry/import/read.ts";
import { packageRecordOf } from "#pantry/import/record.ts";
import { digestOf } from "#pantry/package/media.ts";
import type { MediaFile } from "#pantry/import/record.ts";
import { documentLayer } from "#pantry/import/roster.ts";
import type { ImportRefused } from "#pantry/import/rules.ts";
import { documentRowsOf, nodeIdsOf, packageFactsOf, rootInsertOf } from "#pantry/import/write.ts";
import type { NodeRoot, PackageInputs, PlacedDocument } from "#pantry/import/write.ts";
import type { PackageLocation } from "#pantry/package/read.ts";
import type { StoredName } from "#pantry/qti/limits.ts";

/**
 * Everything one import writes, before the database: the package's documents, each as listed,
 * where it stands in its package, and its view, every input of its ChangeSet, the media files whose
 * bytes the content-addressed store takes under the digests the `Media` rows state, and the
 * package's name, the key every row holds.
 */
export interface ImportProgram {
  readonly documents: readonly PlacedDocument[];
  readonly inputs: PackageInputs;
  readonly media: readonly MediaFile[];
  readonly package: QtiPackage["name"];
}

/**
 * Build what an import of a package writes: the manifest first and then each other document placed
 * in the package, and every input of its ChangeSet built, each a keyed set. It is deterministic:
 * one package built twice is one program.
 *
 * A key two builders give two different rows is a defect of the builders, and dies as the
 * `OverlayConflict` that names it. Each media file's digest is grizzle's SHA-256 of its bytes, as
 * PostgreSQL's computes it.
 *
 * @param pkg - The package, as `readPackage` read it.
 * @returns The program.
 */
export const programOf = Effect.fn("import.programOf")(function* programOf(
  pkg: QtiPackage,
): Effect.fn.Return<ImportProgram> {
  const placed = nodeIdsOf(pkg.name, [pkg.manifest, ...pkg.documents], pkg.files.keys());
  const overlays = yield* Effect.orDie(Effect.fromResult(overlayRowsOf(placed)));
  const layers = placed.map(documentRowsOf);
  const layer = yield* Effect.orDie(Effect.fromResult(unionsOf(documentLayer, layers)));
  const roots = new Map<string, NodeRoot>(
    placed.map(
      ({ ids, view }) => [keyTextOf(ids.package, ids.path), rootInsertOf(view, ids)] as const,
    ),
  );
  const documents = new Set([pkg.manifest.path, ...pkg.documents.map(({ path }) => path)]);
  const media = [...pkg.files]
    .filter(([path]) => !documents.has(path))
    .map(([path, bytes]) => ({ bytes, digest: digestOf(bytes), path }));
  const record = packageRecordOf({
    documents: [...pkg.files.keys()].filter((path) => documents.has(path)),
    media,
    name: pkg.name,
  });

  yield* Effect.annotateCurrentSpan({ documents: placed.length, entries: pkg.files.size });

  return {
    documents: placed,
    inputs: {
      ...overlays,
      ...layer,
      Entry: record.entries,
      Media: record.media,
      Node: roots,
      Package: new Map([[keyTextOf(pkg.name), record.package]]),
    },
    media: record.mediaFiles,
    package: pkg.name,
  };
});

/**
 * The rows one package is written as, in the shape the import's write program takes them
 * (`insertWrite` of `#pantry/qti/logins.ts`): `insert`, one array of rows per relation an import
 * writes; `media`, every media file with its bytes and the digest its `Media` row states, which the
 * writer puts in its content-addressed store under that digest before it writes the rows, so no
 * stored row names bytes the store lacks; and `package`, the name its `Package` row is keyed by.
 */
export interface ImportRows {
  readonly insert: ReturnType<typeof packageFactsOf>;
  readonly media: readonly MediaFile[];
  readonly package: QtiPackage["name"];
}

/**
 * Build the rows a package `readPackage` read is written as ({@link programOf}), for an application
 * to write with its own grizzle `Db`, in its own transaction, once its store holds every media
 * file:
 *
 * ```ts
 * const rows = yield * importRowsOf(pkg);
 * yield * Effect.forEach(rows.media, ({ bytes }) => store.put(bytes));
 * const traits =
 *   yield *
 *   foreignTraitsOf(rows.insert.PackageItemRef, new Set([rows.package]), (itemPackage) =>
 *     db.workload.itemTraitsOf.once({ facts: {}, params: { package: itemPackage } }),
 *   );
 * const outcome =
 *   yield *
 *   db.workload.insertWrite.once({
 *     facts: { insert: { ...rows.insert, ItemRefTrait: traits } },
 *     params: { packages: [{ package: rows.package }] },
 *   });
 * ```
 *
 * It opens no database and judges no law: every law is the database's, and a refusal is grizzle's
 * `refused` call error, whose laws the law table names (`lawNameOf` and `rulesOf` of
 * `#pantry/import/refusal.ts`). It mints nothing, so one package built twice is the same rows, and
 * written twice is grizzle's `unchanged`.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @returns The rows and the package's name.
 */
export const importRowsOf = Effect.fn("import.importRowsOf")(function* importRowsOf(
  pkg: QtiPackage,
): Effect.fn.Return<ImportRows> {
  const program = yield* programOf(pkg);

  return {
    insert: packageFactsOf(program.inputs),
    media: program.media,
    package: program.package,
  };
});

/**
 * Read the package at `location` under `name` and build what an import of it writes: `readPackage`,
 * then {@link programOf}. The dry run and the tests that judge the import's rows read a package this
 * way.
 *
 * @param location - The package's directory or `.zip` file.
 * @param name - The package's name (`readPackage`).
 * @returns The program. Fails with `ImportRefused` naming the rule the reader, the container or
 *   the codec refused the package under, and with the platform's error when the package cannot be
 *   read.
 */
export const readProgram = Effect.fn("import.readProgram")(function* readProgram(
  location: PackageLocation,
  name: StoredName,
): Effect.fn.Return<
  ImportProgram,
  ImportRefused | PlatformError.PlatformError,
  FileSystem.FileSystem
> {
  return yield* programOf(yield* readPackage(location, name));
});

/**
 * A tree's row as an insert nests it: its children at its count field `children`.
 */
interface Nested {
  readonly children: readonly Nested[];
}

/**
 * Count the rows of trees as their inserts nest them: each root and every row below it.
 *
 * @param roots - The trees' roots.
 * @returns The number of rows.
 */
const treeSizeOf = (roots: Iterable<Nested>): number => {
  let size = 0;
  const stack = [...roots];
  for (let row = stack.pop(); row !== undefined; row = stack.pop()) {
    size += 1;
    for (const child of row.children) {
      stack.push(child);
    }
  }

  return size;
};

/**
 * Count the rows a program writes, relation by relation, each nested member under its own
 * relation: the three the inputs nest, a tree's nodes (`Node`), an assembly's instances
 * (`Instance`) and a `srcset`'s image candidates (`SrcsetCandidate`); every other relation is
 * flat, its rows its keyed set's.
 *
 * @param program - The program.
 * @returns Each relation's number of rows, every relation present, zero for one with no row.
 */
export const rowCountsOf = (program: ImportProgram): ReadonlyMap<string, number> => {
  const counted: (readonly [relation: string, n: number])[] = [];
  const add = (relation: string, n: number): void => {
    counted.push([relation, n]);
  };
  const { Instance, Node, ...flat } = program.inputs;

  for (const [relation, rows] of Object.entries(flat)) {
    add(relation, rows.size);
  }

  add("SrcsetCandidate", 0);
  for (const srcset of flat.Srcset.values()) {
    add("SrcsetCandidate", srcset.tokens.length);
  }

  add("Instance", treeSizeOf(Instance.values()));
  add("Node", treeSizeOf(Node.values()));

  return new Map(
    [...Map.groupBy(counted, ([relation]) => relation)].map(
      ([relation, ns]) => [relation, ns.reduce((sum, [, n]) => sum + n, 0)] as const,
    ),
  );
};

/**
 * An item ref that names another package's item, as the import writes it (`PackageItemRef`,
 * `#pantry/qti/package.ts`): its element, `(package, path, start)`, and the item's package and
 * path.
 */
interface ForeignItemRef {
  readonly itemPackage: string;
  readonly itemPath: string;
  readonly package: string;
  readonly path: string;
  readonly start: bigint;
}

/**
 * The traits of the items of other packages a package's item refs name, as its publish states them
 * (`facts.insert.ItemRefTrait` of `insertWrite`, `#pantry/qti/logins.ts`): for each item ref, each
 * trait `traitsOf` reads of its item in the item's own package, at the item ref's element. A write
 * that founds a package reads no other package's rows, so the publish's caller reads them before it
 * (`itemTraitsOf` of the login's workload, the item's package sealed, so they stand as read), and
 * "Every trait stated" and "Trait of its item" hold what it states equal to the item's traits at
 * the write's COMMIT: a trait read wrongly refuses the publish, never stands.
 *
 * Each package is read once, however many item refs of however many packages name its items, one
 * after another. An item of a package the same call founds is no caller's to read, since it is not
 * yet stored: the publish's resolution derives its traits from the rows the call writes, so
 * `written` names those packages and no trait of their items is read here.
 *
 * @param refs - The item refs that name another package's item (`PackageItemRef` rows).
 * @param written - The names of the packages the publish founds.
 * @param traitsOf - Read the traits of one package's items, by the package's name: each item's
 *   path and trait.
 * @returns Each item ref's traits, at its element.
 */
export const foreignTraitsOf = <Ref extends ForeignItemRef, Trait, E, R>(
  refs: Iterable<Ref>,
  written: ReadonlySet<string>,
  traitsOf: (
    itemPackage: Ref["itemPackage"],
  ) => Effect.Effect<Iterable<{ readonly path: string; readonly trait: Trait }>, E, R>,
): Effect.Effect<
  readonly {
    readonly package: Ref["package"];
    readonly path: Ref["path"];
    readonly start: Ref["start"];
    readonly trait: Trait;
  }[],
  E,
  R
> =>
  Effect.map(
    Effect.forEach(
      Map.groupBy(
        Array.from(refs).filter(({ itemPackage }) => !written.has(itemPackage)),
        ({ itemPackage }) => itemPackage,
      ),
      ([itemPackage, named]) =>
        Effect.map(traitsOf(itemPackage), (traits) => {
          const byItem = Map.groupBy(traits, ({ path }) => path);

          return named.flatMap(({ itemPath, package: pkg, path, start }) =>
            (byItem.get(itemPath) ?? []).map(({ trait }) => ({ package: pkg, path, start, trait })),
          );
        }),
    ),
    (each) => each.flat(),
  );
