/**
 * Read-aloud's verdict on a published document: plate's (`saidSentences`,
 * `@qti-pie/plate/speech/voiced`), read from each document as the export writes it. Every part a
 * read-aloud control reads is its author's recording, a catalog's recorded `spoken` card, which
 * plays the package's own file, served as every file is (`#ledger/served-item.ts`): the ledger
 * holds no fact of speech of its own. A document plate's read-aloud refuses fails as
 * {@link SpeechRefused}, which the publication hands the host beside the publish's input
 * (`readAloudRefused`, `#ledger/publication.ts`).
 *
 * @module
 */
import type { Refusal } from "@qti-pie/plate/speech/qc";
import { saidSentencesOfXml } from "@qti-pie/plate/speech/xml";
import { Effect, Schema } from "effect";

/**
 * A document plate's read-aloud QC level refuses (`qcOf`, `@qti-pie/plate/speech/qc`): plate's
 * publish law never publishes it, so a host that holds that law refuses its package, naming the
 * document and each refusal's law, path and why.
 */
export class SpeechRefused extends Schema.TaggedError<SpeechRefused>()("SpeechRefused", {
  package: Schema.String,
  path: Schema.String,
  refusals: Schema.Array(
    Schema.Struct({ law: Schema.String, path: Schema.String, why: Schema.String }),
  ),
}) {}

/**
 * Judge one document of a package by plate's read-aloud: nothing where read-aloud accepts it, and
 * {@link SpeechRefused} where it refuses it. Bytes the reader cannot read are no document pantry
 * admitted, a defect.
 *
 * @param pkg The package's name, which a refusal names.
 * @param path The document's path in it.
 * @param xml The document's bytes.
 * @returns Nothing, or the document's refusals.
 */
export const readAloudOf = Effect.fn("speech.readAloud")(function* readAloudOf(
  pkg: string,
  path: string,
  xml: Uint8Array,
) {
  const said = yield* Effect.orDie(saidSentencesOfXml(path, xml));

  if (!said.ok) {
    return yield* new SpeechRefused({
      package: pkg,
      path,
      refusals: said.refusals.map(({ law, path: at, why }: Refusal) => ({ law, path: at, why })),
    });
  }
});
