/**
 * What a document says, from its bytes: the entries a host without plate's source view calls (a
 * backend that stores an item's XML, metis's voice producer), each reading the bytes with plate's
 * one reader (`readSource`, `#plate/document/read.ts`) and judging the source with one of
 * plate's speech functions: `saidSentences` (`#plate/speech/voiced.ts`), `saidOf` or `shownOf`
 * (`#plate/speech/said.ts`) or `spokenCardsOf` (`#plate/speech/spoken.ts`). The reading is the
 * only effect: it fails where the location names no file of a package or the bytes are no
 * well-formed document.
 *
 * @module
 */
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
import { saidOf, shownOf } from "#plate/speech/said.ts";
import { spokenCardsOf } from "#plate/speech/spoken.ts";
import { saidSentences } from "#plate/speech/voiced.ts";

/**
 * Read a document's bytes and give its said sentences, or its QC refusals.
 *
 * @param location The document's location as the host names it, which its source carries.
 * @param bytes The document's bytes.
 * @returns Its sentences or refusals; the reader's failure where the bytes are no document.
 */
export const saidSentencesOfXml = (location: string, bytes: Uint8Array) =>
  Effect.map(readSource(location, bytes), saidSentences);

/**
 * Read a document's bytes and give every part it says, carded or not, with what keeps any of them
 * from being read by its card: an uncarded draft's parts too, which {@link saidSentencesOfXml}
 * gives only as Carded refusals.
 *
 * @param location The document's location as the host names it, which its source carries.
 * @param bytes The document's bytes.
 * @returns Its parts and findings; the reader's failure where the bytes are no document.
 */
export const saidOfXml = (location: string, bytes: Uint8Array) =>
  Effect.map(readSource(location, bytes), saidOf);

/**
 * Read a document's bytes and give every part it shows, as the candidate sees it: silenced or not,
 * carded or not, each with whether the page says it, and only the structural findings of its
 * markup, never a card's. Its parts not silenced stand exactly where {@link saidOfXml}'s parts
 * stand, from the same walk.
 *
 * @param location The document's location as the host names it, which its source carries.
 * @param bytes The document's bytes.
 * @returns Its shown parts and findings; the reader's failure where the bytes are no document.
 */
export const shownPartsOfXml = (location: string, bytes: Uint8Array) =>
  Effect.map(readSource(location, bytes), shownOf);

/**
 * Read a document's bytes and give its recorded `spoken` cards and their recordings.
 *
 * @param location The document's location as the host names it, which its source carries.
 * @param bytes The document's bytes.
 * @returns Its cards; the reader's failure where the bytes are no document.
 */
export const spokenCardsOfXml = (location: string, bytes: Uint8Array) =>
  Effect.map(readSource(location, bytes), spokenCardsOf);
