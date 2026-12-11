/**
 * The one splice a GET's host runs over every slot of a reply's texts: a media slot (its value the
 * signed or public address the host makes of the slot's media digest) and a reference slot (its
 * value the href the source item had, `ReferenceTarget.served`) are one {@link ReplySlot}, its
 * UTF-16 range and how its value is written there. The schema holds each kind's slots of a text
 * ordered and disjoint, within the text, and the splice checks the kinds apart as it writes every
 * value in one pass, parsing nothing.
 *
 * @module
 */
import type { SlotEncoding } from "#timeback/schema.ts";

/**
 * How a slot's value is written into its text: a handle of the schema's `SlotEncoding`.
 */
export type SlotWriting = (typeof SlotEncoding.handles)[number];

/**
 * A slot as every reply read delivers it, of either kind: where in its text it stands, in UTF-16
 * code units from `from` up to `to`, and how its value is written there.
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
 * A text with each slot's range replaced by its value as the slot's encoding writes it, in one
 * forward pass: the text's pieces between slots and each slot's written value, joined once, so the
 * cost is the text's length plus the values', never a copy of the text per slot. The slots are a
 * reply's for this text, of any kinds (media and reference), each within the text.
 *
 * @param text - The stored text.
 * @param filled - Its slots, each with its value.
 * @returns The served text.
 * @throws RangeError where two slots overlap or a slot leaves the text: the schema keeps each kind's
 *   slots ordered, disjoint and within their text, but no law yet holds a media slot apart from a
 *   reference slot of the same text, so the splice refuses rather than serve a torn text.
 */
export const spliced = (text: string, filled: readonly FilledSlot[]): string => {
  if (filled.length === 0) {
    return text;
  }

  const ordered = filled.toSorted((a, b) =>
    a.slot.from < b.slot.from ? -1 : a.slot.from > b.slot.from ? 1 : 0,
  );
  const pieces: string[] = [];
  let cursor = 0;

  for (const { slot, value } of ordered) {
    const from = Number(slot.from);
    const to = Number(slot.to);

    if (from < cursor || to < from || to > text.length) {
      throw new RangeError(
        `slot [${from}, ${to}) overlaps the slot before it or leaves the text of ${text.length} units`,
      );
    }

    pieces.push(text.slice(cursor, from), encodedValue(value, slot.encoding));
    cursor = to;
  }

  pieces.push(text.slice(cursor));

  return pieces.join("");
};
