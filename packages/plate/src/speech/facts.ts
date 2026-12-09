/**
 * The read-aloud's host facts (`HostFacts.speech`, `#plate/pci/host.ts`): the address of each
 * recorded said sentence's recording, by the sentence's key, built one way for every host. A host
 * answers, for a key, the address its recording is at, or none where it holds no recording; this
 * keeps each said sentence of the documents plate accepted that has one, so a sentence with no
 * recording has no entry and its page draws no control for it. ledger's answering opening and
 * rubrics (`speechOf`, `@qti-pie/ledger/served-item.ts`) answer from the read's recordings at the
 * application's `mediaUrlOf`; specimen's suites answer from their own recordings.
 *
 * @module
 */
import { Option } from "effect";
import type { SpeechKey } from "#plate/speech/key.ts";
import type { Sentences } from "#plate/speech/voiced.ts";

/**
 * Give the read-aloud's host facts for the documents of a page: each voiced sentence of every
 * document plate accepted (a recorded part plays its catalog's files, which no host records), at
 * the address `addressOf` gives its key, and no entry for a sentence it gives none, nor for a
 * document the QC level refused. A key said twice, in one document or in an item and its passage,
 * is asked once and holds one entry, in the order the documents first say it.
 *
 * @param said Each document's said sentences, or its QC refusals, which give none.
 * @param addressOf The address of a sentence's recording, by its key, none where the host holds
 *   none.
 * @returns The address of each recorded sentence's recording, by its key.
 */
export const speechFactsOf = (
  said: readonly Sentences[],
  addressOf: (key: SpeechKey) => Option.Option<string>,
): ReadonlyMap<SpeechKey, string> => {
  const keys = new Set(
    said.flatMap((sentences) =>
      sentences.ok
        ? sentences.sentences.flatMap((sentence) =>
            sentence.reading === "voiced" ? [sentence.key] : [],
          )
        : [],
    ),
  );

  return new Map(
    [...keys].flatMap((key) =>
      addressOf(key).pipe(
        Option.map((address) => [key, address] as const),
        Option.toArray,
      ),
    ),
  );
};
