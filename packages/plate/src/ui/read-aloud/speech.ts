/**
 * The read-aloud of a page the candidate answers with read-aloud on: each control plays its said
 * sentence's recording (`RecordedPart` in `#plate/speech/voiced.ts`), its catalog card's files, the
 * package's own, at the addresses the configuration's `assets` gives them, by the one resolver
 * (`#plate/speech/spoken.ts`; implementation guide 5.2.8.3: the audio is "an alternative to the
 * written text provided in the default content"), one `source` for each format. The control is
 * read-aloud's island (`ReadAloud` in `#plate/ui/read-aloud/read-aloud.tsx`), named by the page's
 * one namer.
 *
 * @module
 */
import { createElement } from "react";
import { message, numeral } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import type { Namer } from "#plate/read-aloud/naming.ts";
import { missingRecordingOf, recordingSourcesOf } from "#plate/speech/spoken.ts";
import type { Located } from "#plate/speech/spoken.ts";
import type { RecordedPart } from "#plate/speech/said.ts";
import type { ReadsAloud } from "#plate/ui/item/context.ts";
import { ReadAloud } from "#plate/ui/read-aloud/read-aloud.tsx";

/**
 * Find the first file of a document's said sentences that the configuration's `assets` gives no
 * address (`missingRecordingOf` in `#plate/speech/spoken.ts`).
 *
 * @param sentences The document's said sentences.
 * @param located The document's location and the assets.
 * @returns The file's path from the package root, or undefined when every file has an address.
 */
export const missingRecording = (
  sentences: readonly RecordedPart[],
  located: Located,
): string | undefined =>
  missingRecordingOf(
    sentences.map((sentence) => sentence.recording),
    located,
  );

/**
 * Keep the said sentences the page can play: each whose card's files the host serves
 * (`recordingSourcesOf` in `#plate/speech/spoken.ts`), in their order. A page plans its controls
 * over these alone (`planOf` in `#plate/read-aloud/placement.ts`), so a sentence whose every file
 * the host withholds has no control and takes no place among the page's names.
 *
 * @param sentences A document's said sentences.
 * @param located The document's location and the assets.
 * @returns The sentences the page plays.
 */
export const playedOf = (
  sentences: readonly RecordedPart[],
  located: Located,
): readonly RecordedPart[] =>
  sentences.filter((sentence) => recordingSourcesOf(sentence.recording, located).length > 0);

/**
 * Build the read-aloud of a page: each control it makes plays its sentence's recording and takes
 * its name from the page's namer, which every read-aloud of the page shares, the item's and its
 * passages': the part it reads and the next place among the page's controls of that part, so no
 * two controls of the page share a name (spec reading `read-aloud-controls`). The page plans
 * controls only for the sentences {@link playedOf} keeps, so every sentence it is handed has a
 * source; one that had none would draw nothing and take no name.
 *
 * @param located The document's location and the assets, which address the sentences' files.
 * @param namer The page's namer.
 * @param locale The locale of plate's own text.
 * @returns The page's read-aloud.
 */
export const speechReadAloud =
  (located: Located, namer: Namer, locale: Locale): ReadsAloud =>
  (sentence, part, key) => {
    const [first, ...rest] = recordingSourcesOf(sentence.recording, located);

    return first === undefined
      ? null
      : createElement(ReadAloud, {
          key,
          label: message(locale, part, { n: numeral(locale, namer.next(part)) }),
          sources: [first, ...rest],
        });
  };
