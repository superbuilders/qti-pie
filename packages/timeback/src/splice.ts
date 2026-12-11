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
import type { SlotEncoding } from "#timeback/schema.ts";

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
 * A value as an XML attribute's value delimited by `"`: `&`, `<` and `"` written as references
 * (XML 1.0 §3.1, AttValue), `&` first.
 *
 * @param value - The value.
 * @returns Its attribute text.
 */
const asXmlAttribute = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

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
    case "jsonXmlAttribute":
      return asJsonString(asXmlAttribute(value));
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
 * @throws RangeError where the text is not well-formed UTF-16 (a lone surrogate, which no stored
 *   text holds and which UTF-8 would write as U+FFFD), or a slot is empty, overlaps the slot before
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
