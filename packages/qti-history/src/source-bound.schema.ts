/**
 * The most bytes a stored source can hold, `SourceBytes.bytes`' bound (`#qti-history/schema.ts`),
 * derived from the bounds it rests on so that no sent document a write admits is refused by the
 * column's CHECK.
 *
 * A stored source is the bytes its writer sent (Echo), each media address that munge slots written
 * as its placeholder ({@link placeholderBytes}). So it is at most the sent document, bounded whole
 * by upstream's request body ({@link maxBodyBytes}, which also bounds its XML declaration), plus
 * each slot's growth, `placeholderBytes` less the slot's own bytes. The slots stand in the text
 * upstream's parse measures ({@link maxDocumentBytes}), and the most growth one sent byte can carry
 * ({@link growthPerSentByte}) is set by the densest packing munge's slot rule allows: QTICONVERT
 * int2 a78c2ab8, `munge.ts` `admitsSlot`, which slots an address only where its trimmed octets are
 * non-empty, do not start with `#`, and are absolute (`SLOT_ABSOLUTE`,
 * `^(?:h?ttps?://[^/?#\s]+|data:)`: at least 7 bytes, `ttp://a`; `data:` at least 16), a package
 * digest path (at least 72), or a non-empty PCI relative path, in the attributes pantry's reference
 * census types and in `src`, `data`, `poster` and an `href` but a `*-ref`'s on any element
 * (`source-slots.ts` `mediaAddressesOf`). The densest packing is four 7-byte absolute addresses on
 * HTML's quotation `q`, whose `cite` the census types as a URI, in its four shortest such
 * attributes (`#qti-history/source-bound.test.ts` recomputes it over every element and kind the
 * census names): `<q src="ttp://a" data="ttp://a" href="ttp://a" cite="ttp://a"/>`, 63 bytes that
 * grow by 4 × (83 − 7) = 304.
 *
 * @module
 */
import { reservedPrefixes } from "#qti-history/bounds.schema.ts";

/**
 * The most bytes upstream read of a request's body, so of one sent document, its declaration
 * included.
 *
 * @limitKind published
 * @owner TimeBack's API (beyond-qti-2 `src/http/request.ts`)
 * @unit bytes of a request's body
 * @scope one request
 * @constraint hard quota
 * @source beyond-qti-2 9d08345 `src/http/request.ts` line 49, passed as Bun's `maxRequestBodySize` (`src/http/serve.ts` line 67)
 * @quote export const MAX_BODY_BYTES = 50 * 1024 * 1024;
 * @verified 2026-12-12
 */
export const maxBodyBytes = 50 * 1024 * 1024;

/**
 * The most UTF-8 bytes of a sent document's text, its declaration and the white space around it
 * cut, which upstream's parse admits.
 *
 * @limitKind published
 * @owner TimeBack's API (beyond-qti-2 `src/qti/xml/parse.ts`)
 * @unit UTF-8 bytes of a document's XML, its declaration cut
 * @scope one document a write sends
 * @constraint hard quota
 * @source beyond-qti-2 9d08345 `src/qti/xml/parse.ts` line 29
 * @quote const MAX_BYTES = 10 * 1024 * 1024;
 * @verified 2026-12-11
 */
export const maxDocumentBytes = 10 * 1024 * 1024;

/**
 * The deepest a sent document's elements nest, which upstream's parse reads (its 400 "The document
 * nests elements more than 256 deep", `#qti-history/sent.ts`).
 *
 * @limitKind published
 * @owner TimeBack's API (beyond-qti-2 `src/qti/xml/parse.ts`)
 * @unit elements on one path from the root
 * @scope one document a write sends
 * @constraint hard quota
 * @source beyond-qti-2 9d08345 `src/qti/xml/parse.ts`
 * @quote The document nests elements more than 256 deep
 * @verified 2026-12-15
 */
export const maxElementDepth = 256;

/**
 * The most UTF-8 bytes of a content JSON slot's position, an RFC 6901 pointer into the source's
 * xml2js shape (`#qti-history/json-slots.ts`): `/` and the root's qname, then for each element
 * below it down to the one holding the attribute `/` and its qname and, where its parent holds more
 * than one child of that qname, `/` and its index, then `/_attributes/` and the attribute's qname.
 * Every qname on the path is a distinct name of the document, so all of them together are at most
 * {@link maxDocumentBytes}; no NCName holds `~` or `/`, so none is escaped; and each of at most
 * {@link maxElementDepth} levels adds two `/` and an index of at most seven digits (a document of
 * 10 MiB holds fewer than 10^7 elements), and the attribute's 13 bytes of `/_attributes/`, so the
 * bound is their sum. The `rawXml` slot's is `/rawXml`.
 */
export const jsonPointerMaxBytes = maxDocumentBytes + maxElementDepth * 9 + "/_attributes/".length;

/**
 * The bytes of a media slot's placeholder, `urn:timeback:media:<64 hex>` (`sourcePlaceholderOf`).
 */
export const placeholderBytes = reservedPrefixes[0].length + 64;

/**
 * The shortest address munge's slot rule slots in a `uri` attribute: an absolute address naming a
 * one-letter host, `ttp://a` (AlphaTest's `ttps://` slip admits a missing `h`; QTICONVERT int2
 * a78c2ab8, `munge.ts` `admitsSlot`).
 */
export const absoluteAddressMinBytes = "ttp://a".length;

/**
 * The densest packing's element and its slot attributes: HTML's quotation `q`, its `cite` a URI in
 * pantry's reference census, beside the shortest-named media attributes munge reads on any element
 * (QTICONVERT `rules/media.ts` `MEDIA_ATTRIBUTES`: `src`, `data`, `poster`, an `href`), `poster`
 * left out as the one whose name costs more than its growth repays.
 */
const densestElement = { attributes: ["src", "data", "href", "cite"], name: "q" } as const;

/**
 * The densest packing's bytes and its growth, `<q src="…" data="…" href="…" cite="…"/>`, each
 * value the shortest absolute address.
 */
const densest = {
  bytes:
    `<${densestElement.name}`.length +
    densestElement.attributes.reduce(
      (sum, name) => sum + ` ${name}=""`.length + absoluteAddressMinBytes,
      0,
    ) +
    "/>".length,
  growth: densestElement.attributes.length * (placeholderBytes - absoluteAddressMinBytes),
} as const;

/**
 * The most growth one sent byte carries, as a fraction: the densest packing's growth over its
 * bytes, 304 / 63.
 */
export const growthPerSentByte = { denominator: densest.bytes, numerator: densest.growth } as const;

/**
 * The most bytes a stored source holds: the whole sent body, plus the slots' growth over the text
 * upstream's parse measures, rounded up: 52,428,800 + ⌈10,485,760 × 304 / 63⌉ = 103,026,754.
 */
export const sourceBytesMax =
  maxBodyBytes +
  Math.ceil((maxDocumentBytes * growthPerSentByte.numerator) / growthPerSentByte.denominator);
