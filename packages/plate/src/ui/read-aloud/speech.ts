/**
 * The read-aloud of a page the candidate answers with read-aloud on: each control plays its said
 * sentence's recording (`SaidSentence` in `#plate/speech/voiced.ts`), at the address the host gives
 * the sentence's key (`HostFacts.speech` in `#plate/pci/host.ts`), the key the SHA-256 of its
 * script (`#plate/speech/key.ts`), so one sentence has one recording wherever it stands. The
 * control is read-aloud's island (`ReadAloud` in `#plate/ui/read-aloud/read-aloud.tsx`), named by
 * the page's one namer.
 *
 * @module
 */
import { createElement } from "react";
import { message, numeral } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import type { Namer } from "#plate/read-aloud/naming.ts";
import type { SpeechKey } from "#plate/speech/key.ts";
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
 * Keep the said sentences a host gives a recording of: the ones whose key `addresses` holds, in
 * their order. A page plans its controls over these alone (`planOf` in
 * `#plate/read-aloud/placement.ts`), so a sentence with no recording has no control and takes no
 * place among the page's names.
 *
 * @param sentences A document's said sentences.
 * @param addresses The address of each recorded sentence's recording, by its key.
 * @returns The sentences `addresses` holds a recording of.
 */
export const recordedOf = (
  sentences: readonly SaidSentence[],
  addresses: ReadonlyMap<SpeechKey, string>,
): readonly SaidSentence[] => sentences.filter((sentence) => addresses.has(sentence.key));

/**
 * Build the read-aloud of a page: each control it makes plays its sentence's recording, at the
 * address `addresses` holds for the sentence's key, and takes its name from the page's namer,
 * which every read-aloud of the page shares, the item's and its passages': the part it reads and
 * the next place among the page's controls of that part, so no two controls of the page share a
 * name (spec reading `read-aloud-controls`). The page plans controls only for the sentences
 * {@link recordedOf} keeps, so every sentence it is handed has an address; one that had none would
 * draw nothing and take no name.
 *
 * @param addresses The address of each recorded sentence's recording, by its key.
 * @param namer The page's namer.
 * @param locale The locale of plate's own text.
 * @returns The page's read-aloud.
 */
export const speechReadAloud =
  (addresses: ReadonlyMap<SpeechKey, string>, namer: Namer, locale: Locale): ReadsAloud =>
  (sentence, part, key) => {
    const src = addresses.get(sentence.key);

    return src === undefined
      ? null
      : createElement(ReadAloud, {
          key,
          label: message(locale, part, { n: numeral(locale, namer.next(part)) }),
          sources: [{ src, type: recordingType }],
        });
  };
