/**
 * The said sentences of a document from its bytes: the one entry a host without plate's source
 * view calls (a backend that stores an item's XML), reading the bytes with plate's reader
 * (`readSource`, `#plate/document/read.ts`) and judging them with `saidSentences`
 * (`#plate/speech/voiced.ts`). The reading is the only effect: it fails where the bytes are no
 * well-formed document.
 *
 * @module
 */
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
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
