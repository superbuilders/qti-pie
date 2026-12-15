/**
 * The compiled programs a grade runs (M2): each published document compiled in memory from the
 * canonical text it is stored as, each element at the `start` pantry's facts number it by
 * (`@qti-pie/qti/export/text.ts` elementOfText), so every place a program names, a demand's
 * operator and an evaluation's key among them, is the ledger's own numbering of the document, by
 * construction. A package is sealed at founding ("Package sealed"), so a document's key, its
 * package and path, names one program forever, and the cache keys on it alone, for the life of the
 * process.
 *
 * @module
 */
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import * as gRun from "@bjornpagen/grizzle/run";
import { elementOfText } from "@qti-pie/qti/export/text.ts";
import { acceptedItem, openAdmitted } from "@qti-pie/plate";
import { compileItem, compileTest } from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, Digest, XmlElement } from "@qti-pie/processing";
import type { Rubrics } from "@qti-pie/processing";
import { Array as Arr, Effect, Option, Schema } from "effect";
import type { ItemAcceptance } from "#ledger/grading/sitting-input.ts";
import { rubricsFromRows } from "#ledger/rubrics.ts";
import type { RubricRows } from "#ledger/rubrics.ts";

/**
 * A published document by its key.
 */
export interface DocumentKey {
  readonly package: gRun.Sha256;
  readonly path: string;
}

/**
 * A stored document's text as an application's read carries it, the one row of pantry's
 * `documentTextOf`: its canonical XML.
 */
export type DocumentText = readonly { readonly text: string }[];

/**
 * A document as the compiler reads it: its root element, each element at its `start`, the bytes of
 * its canonical text, which plate opens it from, and their SHA-256, which its program's proof
 * names.
 */
export interface DocumentTree {
  readonly bytes: Uint8Array;
  readonly digest: Digest;
  readonly root: XmlElement;
}

/**
 * A document as a grade compiles it: its tree and the rubric versions its package's publication
 * carried, which its `rubric-score` calls resolve against.
 */
export interface ProgramInput extends DocumentTree {
  readonly rubrics: Rubrics;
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
const cacheKeyOf = (key: DocumentKey) => `${nameHexOf(key.package)}\u001F${key.path}`;

/**
 * The SHA-256 of a document's bytes as the export writes them, which its program's proof names.
 *
 * @param bytes - The bytes.
 * @returns The digest.
 */
export const digestOf = (bytes: Uint8Array): Digest => ({
  sha256: gRun.Sha256.toHex(gRun.Sha256.ofBytes(bytes)),
});

/**
 * A document as the compiler reads it from its canonical text: its root element, each element at
 * its `start`, the text's UTF-8 bytes and their SHA-256. A publication's input and a stored
 * document's text alike, so a grade compiles the program its publication compiled.
 *
 * @param text - The document's canonical text.
 * @returns Its tree. The text is pantry's canonical form, so one that does not parse is a defect.
 */
export const textInputOf = (text: string): Effect.Effect<DocumentTree> => {
  const bytes = new TextEncoder().encode(text);

  return Effect.map(elementOfText(text), (root) => ({ bytes, digest: digestOf(bytes), root }));
};

/**
 * A stored document as the compiler reads it, from the text its read carried, with the rubric
 * versions its package's publication carried (`#ledger/rubrics.ts` rubricRowsOf).
 *
 * @param key - The document's key, which its read was filtered by.
 * @param document - Its read's text, pantry's `documentTextOf`'s one row.
 * @param rubrics - Its package's rubric versions, as the read delivered them.
 * @returns Its root, digest and rubric versions. The text is the database's own, so a document
 *   whose read holds no text is a defect.
 */
export const storedInputOf = (
  key: DocumentKey,
  document: DocumentText,
  rubrics: RubricRows,
): Effect.Effect<ProgramInput> =>
  Effect.flatMap(
    Effect.fromOption(Arr.head(document)).pipe(
      Effect.mapError(
        () =>
          new ProgramRefused({
            package: nameHexOf(key.package),
            path: key.path,
            reason: "no stored text",
          }),
      ),
      Effect.orDie,
    ),
    ({ text }) =>
      Effect.map(textInputOf(text), (tree) => ({ ...tree, rubrics: rubricsFromRows(rubrics) })),
  );

/**
 * A process's compiled programs, one cache a process: each document compiled once, whichever
 * reader gave it, since a document's key names one program forever.
 *
 * @returns The cache: `over` reads through one reader, a call's own (its login's read of a
 *   published document, {@link storedInputOf} over its read's text), and gives the item and test
 *   programs by document key, and each item as plate accepts it (`openAdmitted` of its canonical
 *   text's bytes, `acceptedItem`), `unchecked` where plate leaves it unchecked: what a CAT 1.0
 *   report reads a shuffled interaction's presented order from (`#ledger/cat-step.ts`).
 */
export const programCache = () => {
  const accepted = new Map<string, ItemAcceptance>();
  const items = new Map<string, CompiledItem>();
  const tests = new Map<string, CompiledTest>();

  const over = <E, R>(inputOf: (key: DocumentKey) => Effect.Effect<ProgramInput, E, R>) => {
    const item = (key: DocumentKey): Effect.Effect<CompiledItem, E, R> => {
      const cached = items.get(cacheKeyOf(key));

      return cached === undefined
        ? Effect.flatMap(inputOf(key), ({ digest, root, rubrics }) => {
            const checked = compileItem(root, digest, rubrics);

            if (!checked.ok) {
              return Effect.die(
                new ProgramRefused({
                  package: nameHexOf(key.package),
                  path: key.path,
                  reason: checked.refusal.code,
                }),
              );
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
              return Effect.die(
                new ProgramRefused({
                  package: nameHexOf(key.package),
                  path: key.path,
                  reason: checked.refusal.code,
                }),
              );
            }

            tests.set(cacheKeyOf(key), checked.value);

            return Effect.succeed(checked.value);
          })
        : Effect.succeed(cached);
    };

    const acceptedOf = (key: DocumentKey): Effect.Effect<ItemAcceptance, E, R> => {
      const cached = accepted.get(cacheKeyOf(key));

      return cached === undefined
        ? Effect.flatMap(inputOf(key), ({ bytes }) =>
            Effect.map(openAdmitted(key.path, bytes), (verdict) => {
              const opened = Option.match(acceptedItem(verdict), {
                onNone: (): ItemAcceptance => ({ kind: "unchecked" }),
                onSome: (each): ItemAcceptance => ({ accepted: each, kind: "accepted" }),
              });
              accepted.set(cacheKeyOf(key), opened);

              return opened;
            }),
          )
        : Effect.succeed(cached);
    };

    return { accepted: acceptedOf, item, test } as const;
  };

  return { over } as const;
};
