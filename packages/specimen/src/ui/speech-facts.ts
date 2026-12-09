/**
 * The read-aloud facts a suite's host gives a page (`HostFacts.speech`) where the host holds a
 * recording of every said sentence: the address of each sentence's recording, by its key, built by
 * plate's one builder (`speechFactsOf`, `@qti-pie/plate/speech/facts`), as ledger's answering
 * opening builds them from its read of the item. A suite that records only some sentences gives
 * `speechFactsOf` the addresses it holds, and none for the rest, as ledger gives none, so the page
 * draws no control for them, and no suite plays an address no recording is at.
 *
 * @module
 */
import { speechFactsOf } from "@qti-pie/plate/speech/facts";
import type { SpeechKey } from "@qti-pie/plate/speech/key";
import type { Sentences } from "@qti-pie/plate/speech/voiced";
import { Option } from "effect";

/**
 * Give the host's speech facts for the documents of a page where the host holds a recording of
 * every sentence: each said sentence of every document whose sentences the QC level passed, at the
 * address `addressOf` names by its key.
 *
 * @param said Each document's said sentences, or its QC refusals, which give none.
 * @param addressOf The address of a recording, by its sentence's key.
 * @returns The address of each said sentence's recording, by its key.
 */
export const speechFacts = (
  said: readonly Sentences[],
  addressOf: (key: SpeechKey) => string,
): ReadonlyMap<SpeechKey, string> => speechFactsOf(said, (key) => Option.some(addressOf(key)));
