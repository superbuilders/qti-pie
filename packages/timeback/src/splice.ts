/**
 * The one splice a GET's host runs over every slot of a reply's texts: a media slot (its value the
 * signed or public address the host makes of the slot's media digest) and a reference slot (its
 * value the href the source item had, `ReferenceTarget.served`) are one {@link ReplySlot}, its range
 * in the text's UTF-8 bytes and how its value is written there. The schema holds each kind's slots
 * of a text ordered and disjoint, within the text, and the splice checks the kinds apart as it
 * writes every value in one pass, parsing nothing.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { regex } from "arkregex";
import type { SlotEncoding } from "#timeback/schema.ts";

/**
 * The two namespaces a stored text's placeholders are written in, a media slot's and the content
 * JSON's source slot's: no source, content JSON or body a writer sends holds either (a publish
 * refuses one that does, `PublishRefused` "reserved"), so each placeholder of a stored text is one
 * of its slots and the stored bytes determine their slots, which a sealed unit keyed by their
 * digest needs: two publishes of one stored text state the very same slots. Only these two: a
 * converted test's `urn:timeback:item:` hrefs, and any other `urn:timeback:` text a writer may
 * send, are no placeholder.
 */
export const reservedPrefixes = ["urn:timeback:media:", "urn:timeback:source"] as const;

/**
 * Whether a sent text holds a placeholder's namespace ({@link reservedPrefixes}).
 *
 * @param text - The sent text.
 * @returns Whether it does.
 */
export const holdsPlaceholder = (text: string): boolean =>
  reservedPrefixes.some((prefix) => text.includes(prefix));

/**
 * What a stored content JSON holds where it carried the version's sent source as its `rawXml`
 * member, as a JSON value: a string in a reserved namespace ({@link reservedPrefixes}), so no sent
 * value reads the same (an empty string, its former placeholder, did). Its slot is filled with the
 * served source as `JSON.stringify` writes it.
 */
export const sourceXmlPlaceholder = `"${reservedPrefixes[1]}"`;

/**
 * The placeholder a stored source writes where its writer sent a media address (Echo): the urn of
 * the address's file's digest, so the stored bytes name each slot's file, two sources that name
 * different files never share a digest, and a written-back reply, which holds a fresh signed
 * address, stores the very bytes it was served from. Munge (QTICONVERT) and the loader write it,
 * a reply's splice replaces it, whole, by the slot's range.
 *
 * @param digest - The media file's digest.
 * @returns The placeholder, `urn:timeback:media:<64 hex>`.
 */
export const sourcePlaceholderOf = (digest: g.Sha256): string =>
  `${reservedPrefixes[0]}${g.Sha256.toHex(digest)}`;

/**
 * How a slot's value is written into its text: a handle of the schema's `SlotEncoding`.
 */
export type SlotWriting = (typeof SlotEncoding.handles)[number];

/**
 * A slot as every reply read delivers it, of either kind: where in its text it stands, in the
 * text's UTF-8 bytes from `from` up to `to` (the octets PostgreSQL stores, whose count it reads
 * without a pass over the text: `ReplyText` of `#timeback/schema.ts`), and how its value is written
 * there.
 */
export interface ReplySlot {
  readonly encoding: SlotWriting;
  readonly from: bigint;
  readonly to: bigint;
}

/**
 * A slot with the value the host fills it with.
 */
export interface FilledSlot {
  readonly slot: ReplySlot;
  readonly value: string;
}

/**
 * A slot of a reply's text that a media file fills, as a GET's reply and `replyAt` of
 * `#timeback/logins.ts` deliver a source's and a body's: its range and the digest of its file.
 */
export interface DigestSlot extends ReplySlot {
  readonly mediaDigest: g.Sha256;
}

/**
 * A slot of a reply's content JSON: its place, what fills it (a media file, or the served source
 * it carries as `rawXml`) and its range.
 */
export interface JsonSlotRead extends ReplySlot {
  readonly fill: "media" | "xml";
  readonly place: bigint;
}

/**
 * A media slot of a reply's content JSON, by its place: the digest of its file.
 */
export interface JsonMediaFill {
  readonly mediaDigest: g.Sha256;
  readonly place: bigint;
}

/**
 * The value of each media slot of a reply: the address the host makes of a file's digest (a fresh
 * signed grant, or a public path).
 */
export type AddressOf = (mediaDigest: g.Sha256) => string;

/**
 * A reply as a GET (`itemReplyOf`, `stimulusReplyOf`, `testReplyOf`) and `replyAt` of
 * `#timeback/logins.ts` deliver it (Echo): its three stored
 * texts as bytes, the version's source (`rawXml`), its content JSON and its body, and each text's
 * slots, each one relation's range.
 */
export interface ReplyReads {
  readonly body: Uint8Array;
  readonly bodySlots: readonly DigestSlot[];
  readonly content: Uint8Array;
  readonly jsonMedia: readonly JsonMediaFill[];
  readonly jsonSlots: readonly JsonSlotRead[];
  readonly rawXml: Uint8Array;
  readonly sourceSlots: readonly DigestSlot[];
}

/**
 * A reply's three texts as served: the source, the content JSON and the body, each slot filled.
 */
export interface ServedTexts {
  readonly body: string;
  readonly content: string;
  readonly rawXml: string;
}

/**
 * The host's address of a file's digest, made once a digest however many slots name it, so every
 * slot of one reply holds the same grant.
 *
 * @param addressOf - The host's address of a file's digest.
 * @returns The same, made once a digest.
 */
const onceEach = (addressOf: AddressOf): AddressOf => {
  const addresses = new Map<string, string>();

  return (digest) => {
    const key = g.Sha256.toHex(digest);
    const known = addresses.get(key);
    if (known !== undefined) {
      return known;
    }
    const made = addressOf(digest);
    addresses.set(key, made);

    return made;
  };
};

/**
 * A reply's body as served: each media slot filled with the address of its file, one address a
 * digest. A listing (`testItemListingsOf` of `#timeback/logins.ts`) serves its `title` and `type`
 * from it, so a slot there is filled as an item's GET fills it.
 *
 * @param reply - The body and its slots.
 * @param addressOf - The host's address of a file's digest.
 * @returns The served body.
 * @throws RangeError where the stored body is not UTF-8, or where {@link spliced} refuses a slot.
 */
export const servedBodyOf = (
  reply: Pick<ReplyReads, "body" | "bodySlots">,
  addressOf: AddressOf,
): string => {
  const address = onceEach(addressOf);

  return spliced(
    utf8.decode(reply.body),
    reply.bodySlots.map((slot) => ({ slot, value: address(slot.mediaDigest) })),
  );
};

/**
 * A reply's three texts as served (Echo): each media slot filled with the address of its file, one
 * address a digest however many texts and slots name it, so a reply's `rawXml`, its content JSON's
 * `rawXml` and its body agree on every grant (Neon, TIMEBACK-STRUCT r4 e2 #9); and the content
 * JSON's `rawXml` slot filled with the served source as `JSON.stringify` writes it, so the JSON is
 * the one QTI-service made, byte for byte (`storedJsonOf` of `#timeback/publish.ts`). Each slot
 * read is one range of one relation, joined here by its key in one pass: the read's cost is one
 * index descent a relation whatever the count of slots (lane TIMEBACK-PERF, F1).
 *
 * @param reply - The reply's texts and slot reads.
 * @param addressOf - The host's address of a file's digest.
 * @returns The served source, JSON content and body.
 * @throws RangeError where a JSON media slot has no fill, or a stored text is not UTF-8: the schema
 *   keeps every slot filled ("Text slot"), and a publish stores only UTF-8 (`publishFactsOf`); or
 *   where {@link spliced} refuses a slot.
 */
export const servedTextsOf = (reply: ReplyReads, addressOf: AddressOf): ServedTexts => {
  const address = onceEach(addressOf);
  const rawXml = spliced(
    utf8.decode(reply.rawXml),
    reply.sourceSlots.map((slot) => ({ slot, value: address(slot.mediaDigest) })),
  );
  const media = new Map(reply.jsonMedia.map((fill) => [fill.place, fill.mediaDigest]));

  return {
    body: servedBodyOf(reply, address),
    content: spliced(
      utf8.decode(reply.content),
      reply.jsonSlots.map((slot): FilledSlot => {
        if (slot.fill === "xml") {
          return { slot, value: rawXml };
        }
        const digest = media.get(slot.place);
        if (digest === undefined) {
          throw new RangeError(`media slot ${slot.place} of the content JSON has no file`);
        }

        return { slot, value: address(digest) };
      }),
    ),
    rawXml,
  };
};

/**
 * What a key's current version was stored from, as `storedFromOf` of `#timeback/logins.ts`
 * delivers it: its source's bytes and slots, and the bytes its writer sent, where the store holds
 * them (none for a source of no slot, which is those very bytes, and none where the raw pass has
 * not written a loaded version's).
 */
export interface StoredFrom {
  readonly bytes: Uint8Array;
  readonly rawXml: readonly { readonly bytes: Uint8Array }[];
  readonly sourceSlots: readonly DigestSlot[];
}

/**
 * The text a re-munge publishes a key's current version from ("Media superseded",
 * `remunge<Kind>Published` of `#timeback/logins.ts`): the text it was stored from. That is the
 * bytes its writer sent, each media address as written, where the store holds them (a repaired
 * version's repair, never its raw form); a source of no slot, which is those bytes; or, for a
 * loaded version the raw pass has not reached, its source with each slot filled with its file's
 * address (`addressOf`, the media origin's `media/<sha256>`, which munge resolves to the same file
 * by `mediaExtensionsOf`), its writer's spelling of those addresses being kept nowhere else.
 *
 * @param stored - What the version was stored from.
 * @param addressOf - The media origin's address of a file's digest.
 * @returns The text.
 * @throws RangeError where a stored text is not UTF-8, or where {@link spliced} refuses a slot.
 */
export const storedFromTextOf = (stored: StoredFrom, addressOf: AddressOf): string => {
  const [sent] = stored.rawXml;
  if (sent !== undefined) {
    return utf8.decode(sent.bytes);
  }
  const address = onceEach(addressOf);

  return spliced(
    utf8.decode(stored.bytes),
    stored.sourceSlots.map((slot) => ({ slot, value: address(slot.mediaDigest) })),
  );
};

/**
 * The characters XML 1.0 holds nowhere, not even as a reference (§2.2, Char): C0 controls but tab,
 * line feed and carriage return, and U+FFFE and U+FFFF.
 */
const notXmlChar = regex("[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\uFFFE\\uFFFF]", "u");

/**
 * A value as an XML attribute's value, delimited by `"` or by `'` as its source wrote it, that a
 * reader gives back exactly: `&`, `<`, `"` and `'` written as references (XML 1.0 §3.1, AttValue),
 * `&` first (Neon, TIMEBACK-STRUCT r4 e2 #5: a source's attribute may be single-quoted), and tab,
 * line feed and carriage return as character references, which attribute-value normalization keeps
 * (§3.3.3; Neon, r5 e4-3).
 *
 * @param value - The value.
 * @returns Its attribute text.
 * @throws RangeError where the value holds a character XML 1.0 holds nowhere: no address holds one.
 */
const asXmlAttribute = (value: string): string => {
  if (notXmlChar.test(value)) {
    throw new RangeError("an attribute's value holds a character XML 1.0 cannot hold");
  }

  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
    .replaceAll("\t", "&#x9;")
    .replaceAll("\n", "&#xA;")
    .replaceAll("\r", "&#xD;");
};

/**
 * A value as the characters of a JSON string, between its quotes (RFC 8259 §7).
 *
 * @param value - The value.
 * @returns Its string's characters.
 */
const asJsonString = (value: string): string => JSON.stringify(value).slice(1, -1);

/**
 * A slot's value as its encoding writes it.
 *
 * @param value - The value.
 * @param encoding - How the slot's text holds it.
 * @returns The text written in the slot's range.
 */
export const encodedValue = (value: string, encoding: SlotWriting): string => {
  switch (encoding) {
    case "xmlAttribute":
      return asXmlAttribute(value);
    case "jsonString":
      return asJsonString(value);
    case "jsonValue":
      return JSON.stringify(value);
  }
};

/**
 * The decoder of every piece of a spliced text: fatal, so a piece that is not whole UTF-8 is an
 * error, never a U+FFFD; and keeping a U+FEFF a piece starts with, which a decoder otherwise drops
 * as a byte order mark (WHATWG Encoding, "decode": a piece after a slot may start with one).
 */
const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/**
 * Whether `offset` of a UTF-8 text's bytes starts a character, or is the text's end: the byte there
 * is not a continuation byte (`10xxxxxx`, RFC 3629 §3). A text PostgreSQL stored is valid UTF-8, so
 * this is exactly a boundary between two characters.
 *
 * @param bytes - The text's UTF-8.
 * @param offset - A byte offset within it.
 * @returns Whether a character starts there.
 */
const startsCharacter = (bytes: Uint8Array, offset: number): boolean =>
  offset === bytes.byteLength || ((bytes[offset] ?? 0) & 0xc0) !== 0x80;

/**
 * A text with each slot's range replaced by its value as the slot's encoding writes it, in one
 * forward pass over the text's UTF-8: the text is encoded once, each piece between slots is a view
 * of those bytes decoded alone, and the pieces and each slot's written value are joined once, so
 * the cost is the text's length plus the values', never a copy of the text per slot. The slots are
 * a reply's for this text, of any kinds (media and reference), each within the text.
 *
 * @param text - The stored text.
 * @param filled - Its slots, each with its value.
 * @returns The served text.
 * @throws RangeError where the text or a value is not well-formed UTF-16 (a lone surrogate, which no
 *   stored text holds and which UTF-8 would write as U+FFFD, and two of which, in adjacent slots,
 *   would join as one character), or a slot is empty, overlaps the slot before
 *   it, leaves the text, or starts or ends inside a character: the schema keeps a text's slots
 *   ordered, disjoint, nonempty and within its bytes, but no law reads the bytes at a slot's ends,
 *   so the splice refuses rather than serve a torn character.
 */
export const spliced = (text: string, filled: readonly FilledSlot[]): string => {
  if (filled.length === 0) {
    return text;
  }

  if (!text.isWellFormed()) {
    throw new RangeError("the text holds a lone surrogate, which no stored text holds");
  }
  if (filled.some(({ value }) => !value.isWellFormed())) {
    throw new RangeError("a slot's value holds a lone surrogate, which no served text may hold");
  }

  const bytes = Buffer.from(text, "utf8");
  const size = BigInt(bytes.byteLength);
  const ordered = filled.toSorted((a, b) =>
    a.slot.from < b.slot.from ? -1 : a.slot.from > b.slot.from ? 1 : 0,
  );
  const pieces: string[] = [];
  let cursor = 0;

  for (const { slot, value } of ordered) {
    if (slot.from < BigInt(cursor) || slot.to <= slot.from || slot.to > size) {
      throw new RangeError(
        `slot [${slot.from}, ${slot.to}) is empty, overlaps the slot before it or leaves the text of ${size} bytes`,
      );
    }

    const from = Number(slot.from);
    const to = Number(slot.to);

    if (!startsCharacter(bytes, from) || !startsCharacter(bytes, to)) {
      throw new RangeError(`slot [${from}, ${to}) starts or ends inside a character`);
    }

    pieces.push(utf8.decode(bytes.subarray(cursor, from)), encodedValue(value, slot.encoding));
    cursor = to;
  }

  pieces.push(utf8.decode(bytes.subarray(cursor)));

  return pieces.join("");
};

/**
 * A stored slot's range in its text's bytes, as {@link ReplySlot}'s.
 */
export interface SlotRange {
  readonly from: bigint;
  readonly to: bigint;
}

/**
 * Whether `sent` is a text a stored source was written from (`storedSourceOf` of
 * `#timeback/publish.ts`): the stored bytes outside its slots, in byte order, are the sent bytes
 * outside the addresses its writer wrote there, each address at least one byte. The source keeps a
 * slot's placeholder where the writer wrote an address, and nothing else differs, so the sent bytes
 * split at each gap between two stored pieces into those pieces and the addresses: the first
 * piece is a prefix of the sent bytes, the last a suffix, and each piece between is found after its
 * address at its first place, since it begins with the byte that ends the address (an attribute
 * value's closing quote, or a `srcset` candidate's separator), which no address holds. The raw pass
 * checks with it that the bytes it states for a T0 version (`RawXmlBytes`) are the bytes the load
 * stored that version's source from (fate MEDIA-PLACEHOLDER-SEARCH).
 *
 * @param stored - The stored source's bytes.
 * @param slots - Its slots, in byte order.
 * @param sent - The bytes the writer sent.
 * @returns Whether the sent bytes are the source's, but for an address at each slot.
 */
export const sentSplicesSource = (
  stored: Uint8Array,
  slots: readonly SlotRange[],
  sent: Uint8Array,
): boolean => {
  const matchesAt = (piece: Uint8Array, at: number) =>
    at >= 0 &&
    at + piece.length <= sent.length &&
    piece.every((byte, offset) => sent[at + offset] === byte);
  if (slots.length === 0) {
    return stored.length === sent.length && matchesAt(stored, 0);
  }
  const ends = [0, ...slots.flatMap(({ from, to }) => [Number(from), Number(to)]), stored.length];
  const pieces = Array.from({ length: slots.length + 1 }, (_, place) =>
    stored.subarray(ends[2 * place] ?? 0, ends[2 * place + 1] ?? 0),
  );
  const sentBuffer = Buffer.from(sent.buffer, sent.byteOffset, sent.byteLength);
  const firstAfter = (piece: Uint8Array, from: number) =>
    piece.length === 0 ? from : sentBuffer.indexOf(piece, from);
  let cursor = 0;
  for (const [place, piece] of pieces.entries()) {
    const at =
      place === 0
        ? 0
        : place === slots.length
          ? sent.length - piece.length
          : firstAfter(piece, cursor + 1);
    if ((place > 0 && at <= cursor) || !matchesAt(piece, at)) {
      return false;
    }
    cursor = at + piece.length;
  }

  return cursor === sent.length;
};
