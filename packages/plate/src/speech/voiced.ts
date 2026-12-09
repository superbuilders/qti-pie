/**
 * The read-aloud verdict on a document: its said sentences, each a part its author recorded, or
 * the refusals that leave it none. Pure and effect-free.
 *
 * **The sentences.** Each said part (`saidOf`, `#plate/speech/said.ts`) is a sentence one control
 * of the page plays, and every one is recorded: its recording is its catalog's recorded `spoken`
 * card's files, the package's own (`#plate/speech/spoken.ts`), which the page plays at the
 * addresses the configuration's `assets` gives them. Every sound a candidate hears is baked into
 * the content (Bjorn's ruling of 2026-12-09: "No just-in-time or real-time voiceover anywhere"),
 * so no host records a part and no key names one. Every consumer derives the same sentences from
 * the same page: the publish law what may be published, the page what each control plays.
 *
 * **The verdict.** A document with any refusal of the QC level (`qcOf`, `#plate/speech/qc.ts`),
 * or with a said part no recording reads (the Carded law, `cardedRefusals`), has no sentences: its
 * refusals stand in their place, and a host never publishes it.
 *
 * @module
 */
import type { SourceDocument } from "#plate/document/source.ts";
import { cardedRefusals, qcOf } from "#plate/speech/qc.ts";
import type { Refusal } from "#plate/speech/qc.ts";
import { saidOf } from "#plate/speech/said.ts";
import type { RecordedPart } from "#plate/speech/said.ts";

/**
 * A document's said sentences, or the refusals that leave it none: its QC level's, and the Carded
 * law's.
 */
export type Sentences =
  | { readonly ok: false; readonly refusals: readonly Refusal[] }
  | { readonly ok: true; readonly sentences: readonly RecordedPart[] };

/**
 * The said sentences of a document, in document order: an item's or a stimulus's, or a test's, in
 * its own and its parts' rubric blocks for the candidate; or its refusals.
 *
 * @param document The document's source.
 * @returns Its sentences, or its refusals.
 */
export const saidSentences = (document: SourceDocument): Sentences => {
  const said = saidOf(document);
  const refusals = [...qcOf(document), ...cardedRefusals(said)];

  return refusals.length > 0
    ? { ok: false, refusals }
    : {
        ok: true,
        sentences: said.parts.filter((part): part is RecordedPart => part.reading === "recorded"),
      };
};
