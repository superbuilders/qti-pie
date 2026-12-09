/**
 * The read-aloud facts a suite's host gives a page (`HostFacts.speech`): the address of each
 * recorded said sentence's recording, by its key, as ledger's answering opening gives them from its
 * read of the item. A suite records every sentence of its documents, or those a predicate keeps,
 * and names each recording's address by the sentence's key as plate gave it, so a page that plays
 * the address the suite's own reading of the script's SHA-256 names holds plate's key to it.
 *
 * @module
 */
import type { SpeechKey } from "@qti-pie/plate/speech/key";
import type { SaidSentence, Sentences } from "@qti-pie/plate/speech/voiced";

/**
 * Give the host's speech facts for the documents of a page where the host holds a recording of the
 * sentences `recorded` keeps alone: each, of every document whose sentences the QC level passed, at
 * `addressOf` its key.
 *
 * @param said Each document's said sentences, or its QC refusals, which give none.
 * @param addressOf The address of a recording, by its sentence's key.
 * @param recorded Whether the host holds a recording of a sentence.
 * @returns The address of each recorded sentence's recording, by its key.
 */
export const recordedSpeechFacts = (
  said: readonly Sentences[],
  addressOf: (key: SpeechKey) => string,
  recorded: (sentence: SaidSentence) => boolean,
): ReadonlyMap<SpeechKey, string> =>
  new Map(
    said.flatMap((sentences) =>
      sentences.ok
        ? sentences.sentences
            .filter(recorded)
            .map((sentence) => [sentence.key, addressOf(sentence.key)] as const)
        : [],
    ),
  );

/**
 * Give the host's speech facts for the documents of a page where the host holds a recording of
 * every sentence ({@link recordedSpeechFacts}).
 *
 * @param said Each document's said sentences, or its QC refusals, which give none.
 * @param addressOf The address of a recording, by its sentence's key.
 * @returns The address of each said sentence's recording, by its key.
 */
export const speechFacts = (
  said: readonly Sentences[],
  addressOf: (key: SpeechKey) => string,
): ReadonlyMap<SpeechKey, string> => recordedSpeechFacts(said, addressOf, () => true);
