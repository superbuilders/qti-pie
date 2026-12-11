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
 * A slot of a reply's text, media or reference, as `replyOf` and `replyAt` of
 * `#timeback/logins.ts` deliver it: its place in its text's one sequence of slots, what fills it,
 * and its range.
 */
export interface TextSlot extends ReplySlot {
  readonly fill: "media" | "reference" | "xml";
  readonly place: bigint;
}

/**
 * A media slot's file, by its slot's place: the file's path in the version's package.
 */
export interface MediaFill {
  readonly place: bigint;
  readonly target: string;
}

/**
 * A reference slot's reference, by its slot's place: its element's position and attribute.
 */
export interface ReferenceFill {
  readonly name: string;
  readonly place: bigint;
  readonly start: bigint;
}

/**
 * A media file of the version's package, by its path.
 */
export interface PackageMedia<Digest> {
  readonly mediaDigest: Digest;
  readonly path: string;
}

/**
 * A reference of the version's document, by its element's position and attribute, with the href a
 * reply serves in its place.
 */
export interface DocumentTarget {
  readonly name: string;
  readonly served: string;
  readonly start: bigint;
}

/**
 * A media slot of a reply's body, with its file's path in the version's package.
 */
export interface BodySlot extends ReplySlot {
  readonly target: string;
}

/**
 * The value of each media slot of a reply: the address the host makes of a file's digest.
 */
export type AddressOf<Digest> = (mediaDigest: Digest) => string;

/**
 * A reply as `replyOf` and `replyAt` of `#timeback/logins.ts` deliver it: its three stored texts,
 * and its slot reads, each one relation's range: each text's slots and their media and reference
 * fills, the body's slots, the version's package's media files and its document's references.
 */
export interface ReplyReads<Digest> {
  readonly body: string;
  readonly bodySlots: readonly BodySlot[];
  readonly content: string;
  readonly jsonMedia: readonly MediaFill[];
  readonly jsonReferences: readonly ReferenceFill[];
  readonly jsonSlots: readonly TextSlot[];
  readonly media: readonly PackageMedia<Digest>[];
  readonly targets: readonly DocumentTarget[];
  readonly xmlMedia: readonly MediaFill[];
  readonly xml: string;
  readonly xmlReferences: readonly ReferenceFill[];
  readonly xmlSlots: readonly TextSlot[];
}

/**
 * A reply's three texts as served: the XML, the JSON content and the body, each slot filled.
 */
export interface ServedTexts {
  readonly body: string;
  readonly content: string;
  readonly xml: string;
}

/**
 * The address of the file at `target` in the version's package.
 *
 * @param files - The package's files, by path.
 * @param target - A slot's target.
 * @param addressOf - The host's address of a digest.
 * @returns The address.
 * @throws RangeError where the package holds no file at `target`: the schema holds every slot's
 *   target among its document's media references ("Media slot"), so the read refuses rather than
 *   serve a slot unfilled.
 */
const addressAt = <Digest>(
  files: ReadonlyMap<string, PackageMedia<Digest>>,
  target: string,
  addressOf: AddressOf<Digest>,
): string => {
  const file = files.get(target);
  if (file === undefined) {
    throw new RangeError(`no file of the version's package is at ${target}`);
  }

  return addressOf(file.mediaDigest);
};

/**
 * Each slot of one text with its value: a media slot's the address of its fill's file, a reference
 * slot's the href its fill's reference serves, and a JSON's `xml` slot the served XML.
 *
 * @param slots - The text's slots.
 * @param media - Its media slots' fills.
 * @param references - Its reference slots' fills.
 * @param files - The package's files, by path.
 * @param served - The document's served hrefs, by reference ({@link referenceKey}).
 * @param addressOf - The host's address of a digest.
 * @param xml - The served XML, an `xml` slot's value; `none` for the XML's own slots, which hold no
 *   `xml` slot ("Content JSON").
 * @returns The slots, each with its value.
 * @throws RangeError where a slot has no fill row of its kind, or its fill names no file or
 *   reference of the version, or an `xml` slot has no XML: the schema keeps every slot filled and
 *   every fill present ("Text slot", "Media slot", "Reference slot", "Content JSON").
 */
const textFillsOf = <Digest>(
  slots: readonly TextSlot[],
  media: readonly MediaFill[],
  references: readonly ReferenceFill[],
  files: ReadonlyMap<string, PackageMedia<Digest>>,
  served: ReadonlyMap<string, string>,
  addressOf: AddressOf<Digest>,
  xml: { readonly kind: "none" } | { readonly kind: "served"; readonly text: string },
): readonly FilledSlot[] => {
  if (slots.length === 0) {
    return [];
  }

  const targetAt = new Map(media.map((fill) => [fill.place, fill.target]));
  const referenceAt = new Map(references.map((fill) => [fill.place, fill]));

  return slots.map((slot): FilledSlot => {
    switch (slot.fill) {
      case "media": {
        const target = targetAt.get(slot.place);
        if (target === undefined) {
          throw new RangeError(`media slot ${slot.place} has no file`);
        }

        return { slot, value: addressAt(files, target, addressOf) };
      }
      case "reference": {
        const reference = referenceAt.get(slot.place);
        const href = reference === undefined ? undefined : served.get(referenceKey(reference));
        if (href === undefined) {
          throw new RangeError(`reference slot ${slot.place} has no served href`);
        }

        return { slot, value: href };
      }
      case "xml": {
        if (xml.kind === "none") {
          throw new RangeError(`slot ${slot.place} of an XML text is filled with XML`);
        }

        return { slot, value: xml.text };
      }
    }
  });
};

/**
 * A reference's key in a map: its element's position, then its attribute's name. A decimal
 * position holds no space, so the first space ends it and two references share a key only where
 * both parts are equal.
 *
 * @param reference - The reference.
 * @returns Its key.
 */
const referenceKey = (reference: { readonly name: string; readonly start: bigint }) =>
  `${reference.start} ${reference.name}`;

/**
 * A reply's three texts as served: each slot filled with its value, a media slot's the address of
 * its file, a reference slot's the href its reference serves, and the JSON's `rawXml` slot the
 * served XML as `JSON.stringify` writes it, so the JSON is the one QTI-service made, byte for byte
 * ({@link storedJsonOf}). A reply reads each of its slot relations, the package's media and the
 * document's references as one range of one relation, so they are joined here, each by its key, in
 * one pass over each: the read's cost is one index descent a relation whatever the count of slots
 * (lane TIMEBACK-PERF, F1), and the package's media and the document's references reach the served
 * texts only through the slots that name them.
 *
 * @param reply - The reply's texts and slot reads.
 * @param addressOf - The host's address of a file's digest.
 * @returns The served XML, JSON content and body.
 * @throws RangeError where a slot has no fill row of its kind, or its fill names no file or
 *   reference of the version: the schema keeps every slot filled and every fill present ("Text
 *   slot", "Media slot", "Reference slot", "Content JSON"), so the read refuses rather than serve a
 *   slot unfilled; or where {@link spliced} refuses a slot.
 */
export const servedTextsOf = <Digest>(
  reply: ReplyReads<Digest>,
  addressOf: AddressOf<Digest>,
): ServedTexts => {
  const files = new Map(reply.media.map((file) => [file.path, file]));
  const served = new Map(reply.targets.map((target) => [referenceKey(target), target.served]));
  const xml = spliced(
    reply.xml,
    textFillsOf(reply.xmlSlots, reply.xmlMedia, reply.xmlReferences, files, served, addressOf, {
      kind: "none",
    }),
  );

  return {
    body: spliced(
      reply.body,
      reply.bodySlots.map((slot) => ({ slot, value: addressAt(files, slot.target, addressOf) })),
    ),
    content: spliced(
      reply.content,
      textFillsOf(
        reply.jsonSlots,
        reply.jsonMedia,
        reply.jsonReferences,
        files,
        served,
        addressOf,
        { kind: "served", text: xml },
      ),
    ),
    xml,
  };
};

/**
 * The member of a JSON content that carries its XML text whole.
 */
const rawXmlMember = "rawXml";

/**
 * A JSON content as stored: `value`'s JSON, as `JSON.stringify` writes it, with its `rawXml`
 * member's string written `""`, and the UTF-8 byte range of those two bytes, its `xml` slot, which
 * a reply fills with the served XML ({@link servedTextsOf}), so the text is sent and stored once,
 * as `Content`'s. The JSON is written member by member as `JSON.stringify` writes a plain object,
 * and checked against it: the stored form with `JSON.stringify(xml)` in that slot is exactly
 * `JSON.stringify(value)`, so a reply's JSON is the publisher's, byte for byte.
 *
 * @param value - The JSON content, a plain object whose `rawXml` member is the stored XML.
 * @param xml - The stored XML (`Content.text`).
 * @returns The stored text and its `xml` slot's byte range.
 * @throws RangeError where `rawXml` is not `xml`, or `value` is not written as a plain object of
 *   members (a `toJSON`, or a member `JSON.stringify` omits or writes otherwise), so the stored
 *   form would not give back its JSON.
 */
export const storedJsonOf = (
  value: Readonly<Record<string, unknown>>,
  xml: string,
): { readonly from: number; readonly text: string; readonly to: number } => {
  if (value[rawXmlMember] !== xml) {
    throw new RangeError(`the JSON's ${rawXmlMember} is not the stored XML`);
  }

  let from = -1;
  const members = Object.entries(value).map(([name, member]) => {
    const head = `${JSON.stringify(name)}:`;
    if (name === rawXmlMember) {
      return { head, member: '""', placed: true };
    }

    if (member === undefined || typeof member === "function" || typeof member === "symbol") {
      throw new RangeError(`the JSON's member ${name} is one JSON.stringify leaves out`);
    }

    return { head, member: JSON.stringify(member), placed: false };
  });
  const pieces: string[] = ["{"];
  let offset = 1;
  for (const [k, { head, member, placed }] of members.entries()) {
    const lead = `${k === 0 ? "" : ","}${head}`;
    pieces.push(lead);
    offset += Buffer.byteLength(lead, "utf8");
    if (placed) {
      from = offset;
    }
    pieces.push(member);
    offset += Buffer.byteLength(member, "utf8");
  }
  pieces.push("}");
  const text = pieces.join("");
  const whole = Buffer.from(text, "utf8");
  const given = Buffer.concat([
    whole.subarray(0, from),
    Buffer.from(JSON.stringify(xml), "utf8"),
    whole.subarray(from + 2),
  ]);
  if (from < 0 || !given.equals(Buffer.from(JSON.stringify(value), "utf8"))) {
    throw new RangeError("the JSON is not written member by member as a plain object");
  }

  return { from, text, to: from + 2 };
};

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
