/**
 * The read-aloud of a page the candidate answers with read-aloud on: each control plays its said
 * sentence's recording (`SaidSentence` in `#plate/speech/voiced.ts`), by the sentence's reading. A
 * voiced sentence plays at the address the host gives its key (`HostFacts.speech` in
 * `#plate/pci/host.ts`), the key the SHA-256 of its script (`#plate/speech/key.ts`), so one
 * sentence has one recording wherever it stands. A recorded sentence plays its catalog card's
 * files, the package's own, at the addresses the configuration's `assets` gives them, by the one
 * resolver (`#plate/speech/spoken.ts`; implementation guide 5.2.8.3: the audio is "an alternative
 * to the written text provided in the default content"), one `source` for each format. The control
 * is read-aloud's island (`ReadAloud` in `#plate/ui/read-aloud/read-aloud.tsx`), named by the
 * page's one namer.
 *
 * @module
 */
import { Option } from "effect";
import { createElement } from "react";
import { message, numeral } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import type { Namer } from "#plate/read-aloud/naming.ts";
import type { SpeechKey } from "#plate/speech/key.ts";
import { missingRecordingOf, recordingSourcesOf } from "#plate/speech/spoken.ts";
import type { Located } from "#plate/speech/spoken.ts";
import type { SaidSentence } from "#plate/speech/voiced.ts";
import type { ReadsAloud } from "#plate/ui/item/context.ts";
import { ReadAloud } from "#plate/ui/read-aloud/read-aloud.tsx";

/**
 * The media type of every recording: WebM holding Opus (the profile's CONTRACT 33), as the voicing
 * job stores it, so the browser's source selection reads it from the `source`'s `type` alone.
 *
 * @see https://www.rfc-editor.org/rfc/rfc7845#section-9
 * @see https://www.webmproject.org/docs/container/
 */
const recordingType = "audio/webm";

/**
 * Find the first file of a document's recorded sentences that the configuration's `assets` gives
 * no address (`missingRecordingOf` in `#plate/speech/spoken.ts`).
 *
 * @param sentences The document's said sentences.
 * @param located The document's location and the assets.
 * @returns The file's path from the package root, or undefined when every file has an address.
 */
export const missingRecording = (
  sentences: readonly SaidSentence[],
  located: Located,
): string | undefined =>
  missingRecordingOf(
    sentences.flatMap((sentence) => (sentence.reading === "recorded" ? [sentence.recording] : [])),
    located,
  );

/**
 * Keep the said sentences the page can play: each recorded one whose card's files the host serves
 * (`recordingSourcesOf` in `#plate/speech/spoken.ts`), and each voiced one whose key `addresses`
 * holds, in their order. A page plans its controls over these alone (`planOf` in
 * `#plate/read-aloud/placement.ts`), so a sentence with no recording has no control and takes no
 * place among the page's names.
 *
 * @param sentences A document's said sentences.
 * @param addresses The address of each voiced sentence's recording the host keeps, by its key.
 * @param addressing The document's location and the assets.
 * @returns The sentences the page plays.
 */
export const recordedOf = (
  sentences: readonly SaidSentence[],
  addresses: ReadonlyMap<SpeechKey, string>,
  addressing: Located,
): readonly SaidSentence[] =>
  sentences.filter((sentence) =>
    sentence.reading === "recorded"
      ? recordingSourcesOf(sentence.recording, addressing).length > 0
      : addresses.has(sentence.key),
  );

/**
 * Build the read-aloud of a page: each control it makes plays its sentence's recording, at the
 * address `addresses` holds for the sentence's key, and takes its name from the page's namer,
 * which every read-aloud of the page shares, the item's and its passages': the part it reads and
 * the next place among the page's controls of that part, so no two controls of the page share a
 * name (spec reading `read-aloud-controls`). The page plans controls only for the sentences
 * {@link recordedOf} keeps, so every sentence it is handed has an address; one that had none would
 * draw nothing and take no name.
 *
 * @param addresses The address of each voiced sentence's recording the host keeps, by its key.
 * @param addressing The document's location and the assets, which address a recorded sentence's
 *   files.
 * @param namer The page's namer.
 * @param locale The locale of plate's own text.
 * @returns The page's read-aloud.
 */
export const speechReadAloud =
  (
    addresses: ReadonlyMap<SpeechKey, string>,
    addressing: Located,
    namer: Namer,
    locale: Locale,
  ): ReadsAloud =>
  (sentence, part, key) => {
    const sources =
      sentence.reading === "recorded"
        ? recordingSourcesOf(sentence.recording, addressing)
        : Option.toArray(
            Option.map(Option.fromUndefinedOr(addresses.get(sentence.key)), (src) => ({
              src,
              type: recordingType,
            })),
          );
    const [first, ...rest] = sources;

    return first === undefined
      ? null
      : createElement(ReadAloud, {
          key,
          label: message(locale, part, { n: numeral(locale, namer.next(part)) }),
          sources: [first, ...rest],
        });
  };
