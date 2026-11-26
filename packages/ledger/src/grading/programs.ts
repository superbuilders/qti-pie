/**
 * The compiled programs a grade runs (M2): each published document compiled in memory from its
 * stored tree, the bytes the export writes it as (`@qti-pie/pantry` scanXml), read by crust and
 * compiled by `@qti-pie/processing`. A package is sealed at founding ("Package sealed"), so a
 * document's key, its package and path, names one program forever, and the cache keys on it alone,
 * for the life of the process.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { readXml } from "@qti-pie/crust/read.ts";
import { compileItem, compileTest } from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, Digest } from "@qti-pie/processing";
import { Effect, Schema } from "effect";

/**
 * A published document by its key.
 */
export interface DocumentKey {
  readonly package: string;
  readonly path: string;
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
 * The SHA-256 of a document's bytes, which its program's proof names: a grade's and a
 * publication's alike (`#ledger/publication.ts`).
 *
 * @param bytes - The document's bytes as the export writes them.
 * @returns The digest.
 */
export const digestOf = (bytes: Uint8Array): Digest => ({
  sha256: createHash("sha256").update(bytes).digest("hex"),
});

/**
 * The programs of a process: compiled once a document, from the bytes the application's export
 * read of it gives.
 *
 * @param bytesOf - The application's read of a published document's bytes, its export scan
 *   written by pantry's scanXml.
 * @returns The item and test programs by document key.
 */
export const programsOf = <E, R>(
  bytesOf: (key: DocumentKey) => Effect.Effect<Uint8Array, E, R>,
) => {
  const items = new Map<string, CompiledItem>();
  const tests = new Map<string, CompiledTest>();

  const parsed = (key: DocumentKey) =>
    Effect.flatMap(bytesOf(key), (bytes) =>
      Effect.map(Effect.orDie(readXml(bytes)), (document) => ({
        digest: digestOf(bytes),
        root: document.root,
      })),
    );

  const item = (key: DocumentKey): Effect.Effect<CompiledItem, E, R> => {
    const cached = items.get(cacheKeyOf(key));

    return cached === undefined
      ? Effect.flatMap(parsed(key), ({ digest, root }) => {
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
      ? Effect.flatMap(parsed(key), ({ digest, root }) => {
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
