/**
 * The compiled programs a grade runs (M2): each published document compiled in memory from the
 * rows it is stored as, each element at its `Node.start` (`@qti-pie/pantry/export/element.ts`), so
 * every place a program names, a demand's operator and an evaluation's key among them, is the
 * ledger's own numbering of the document, by construction. A package is sealed at founding
 * ("Package sealed"), so a document's key, its package and path, names one program forever, and
 * the cache keys on it alone, for the life of the process.
 *
 * @module
 */
import { createHash } from "node:crypto";
import type { EncodeError } from "@qti-pie/crust/errors.ts";
import { treeElementOf, xmlElementOf } from "@qti-pie/pantry/export/element.ts";
import { addRow, emptyScan } from "@qti-pie/pantry/export/pages.ts";
import { documentXml, treeXml } from "@qti-pie/pantry/export/render.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { compileItem, compileTest } from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, Digest, XmlElement } from "@qti-pie/processing";
import { Array as Arr, Effect, Schema } from "effect";

/**
 * A published document by its key.
 */
export interface DocumentKey {
  readonly package: string;
  readonly path: string;
}

/**
 * The rows of one document's scan, as an application's read carries them (pantry's
 * `documentScanOf`).
 */
export type DocumentRows = Parameters<typeof documentXml>[1];

/**
 * A document as the compiler reads it: its root element, each element at its `start`, and the
 * SHA-256 of the bytes the export writes it as, which its program's proof names.
 */
export interface ProgramInput {
  readonly digest: Digest;
  readonly root: XmlElement;
}

/**
 * A published document the grade cannot compile: one publication admitted, so a defect of the
 * publication or of the compiler, never the candidate's.
 */
class ProgramRefused extends Schema.TaggedError<ProgramRefused>()("ProgramRefused", {
  package: Schema.String,
  path: Schema.String,
  reason: Schema.String,
}) {}

/**
 * The cache key of a document.
 *
 * @param key - The document.
 * @returns Its package and path, one string.
 */
const cacheKeyOf = (key: DocumentKey) => `${key.package}\u001F${key.path}`;

/**
 * The SHA-256 of a document's bytes as the export writes them, which its program's proof names.
 *
 * @param bytes - The bytes.
 * @returns The digest.
 */
export const digestOf = (bytes: Uint8Array): Digest => ({
  sha256: createHash("sha256").update(bytes).digest("hex"),
});

/**
 * A stored document as the compiler reads it, from the rows its scan read.
 *
 * @param key - The document's key, which its scan was filtered by.
 * @param rows - Every row of its scan.
 * @returns Its root and digest. The rows are the database's own, so a read that fails is a defect.
 */
export const scannedInputOf = (
  key: DocumentKey,
  rows: DocumentRows,
): Effect.Effect<ProgramInput> => {
  const scanned = Arr.fromIterable(rows);

  return Effect.map(documentXml(key, scanned), (bytes) => ({
    digest: digestOf(bytes),
    root: xmlElementOf(Arr.reduce(scanned, emptyScan(), addRow)),
  }));
};

/**
 * A document as the compiler reads it from its tree as the import read it, before it is stored:
 * a publication's, each element at the `start` it is stored at.
 *
 * @param tree - The document's tree.
 * @returns Its root and digest, a publication's and a grade's alike, or crust's `EncodeError` where
 *   the export cannot write it (pantry's `treeXml`), which a publication names its document by.
 */
export const treeInputOf = (
  tree: QtiPackage["documents"][number]["tree"],
): Effect.Effect<ProgramInput, EncodeError> =>
  Effect.map(treeXml(tree), (bytes) => ({ digest: digestOf(bytes), root: treeElementOf(tree) }));

/**
 * A process's compiled programs, one cache a process: each document compiled once, whichever
 * reader gave it, since a document's key names one program forever.
 *
 * @returns The cache: `over` reads through one reader, a call's own (its login's read of a
 *   published document, {@link scannedInputOf} over its scan's rows), and gives the item and test
 *   programs by document key.
 */
export const programCache = () => {
  const items = new Map<string, CompiledItem>();
  const tests = new Map<string, CompiledTest>();

  const over = <E, R>(inputOf: (key: DocumentKey) => Effect.Effect<ProgramInput, E, R>) => {
    const item = (key: DocumentKey): Effect.Effect<CompiledItem, E, R> => {
      const cached = items.get(cacheKeyOf(key));

      return cached === undefined
        ? Effect.flatMap(inputOf(key), ({ digest, root }) => {
            const checked = compileItem(root, digest);

            if (!checked.ok) {
              return Effect.die(new ProgramRefused({ ...key, reason: checked.refusal.code }));
            }

            items.set(cacheKeyOf(key), checked.value);

            return Effect.succeed(checked.value);
          })
        : Effect.succeed(cached);
    };

    const test = (
      key: DocumentKey,
      members: ReadonlyMap<string, CompiledItem>,
    ): Effect.Effect<CompiledTest, E, R> => {
      const cached = tests.get(cacheKeyOf(key));

      return cached === undefined
        ? Effect.flatMap(inputOf(key), ({ digest, root }) => {
            const checked = compileTest(root, digest, members);

            if (!checked.ok) {
              return Effect.die(new ProgramRefused({ ...key, reason: checked.refusal.code }));
            }

            tests.set(cacheKeyOf(key), checked.value);

            return Effect.succeed(checked.value);
          })
        : Effect.succeed(cached);
    };

    return { item, test } as const;
  };

  return { over } as const;
};
