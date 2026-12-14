/**
 * The bounds Timeback's schema and its writers share, each in one place: the engine's text limits a
 * stored text and a pattern's text are held to, the most a fold lengthens a text, a title's order
 * key's and fold's bounds, and the two namespaces a stored text's placeholders are written in. A
 * schema module reads them as values, so they live in a schema module (grizzle's GZ0010: a schema
 * module's value imports are grizzle's schema API and other schema modules);
 * `#qti-history/fold.ts`, `#qti-history/splice.ts` and `#qti-history/source-bound.schema.ts` read
 * them from here.
 *
 * @module
 */

/**
 * The most bytes of a text PostgreSQL checks as NFC (`is_normalized`), the most a stored text
 * holds. v1 grizzle exported it (`g.nfcTextMaxBytes`); Next keeps its engine limits in its compiler
 * only, so the schema states it, with v1's value.
 *
 * @limitKind published
 * @from grizzle v1's `docs/limits.md`, "Sizes"
 */
export const nfcTextMaxBytes = 178_956_971;

/**
 * The most bytes of a text PostgreSQL's regex engine reads. v1 grizzle exported it
 * (`g.regexTextMaxBytes`); Next keeps its engine limits in its compiler only, so the schema states
 * it, with v1's value.
 *
 * @limitKind published
 * @from grizzle v1's `docs/limits.md`, "Sizes"
 */
export const regexTextMaxBytes = 268_435_454;

/**
 * The most a fold lengthens a text's UTF-8, as a factor of the text's own bytes: 3, reached by
 * the musical symbols U+1D160 to U+1D164 and U+1D1BD to U+1D1C0 (4 bytes, each of which NFC
 * decomposes into three of 4, their composition excluded). A fold is NFC(L(NFC(x))), L Aurora's
 * lowercase, and its bytes are at most those of NFD(L(NFC(x))), since no character in NFC has
 * more bytes than its canonical decomposition, so composing never lengthens a text; L of a
 * character, decomposed, has at most the bytes of L of each of its decomposition's code points,
 * decomposed; and NFC(x) and x have one decomposition. So a fold's bytes are at most the sum, over
 * x's code points c, of the bytes of L of each code point of NFD(c), decomposed, which is at most
 * this factor times c's bytes. `fold-lower.test.ts` holds each step over every code point and
 * finds the factor's greatest, so a column holding a fold is bounded by its source's bound times
 * this.
 */
export const foldGrowth = 3;

/**
 * The most bytes of a title's order key, `ListOrderKey`'s bound
 * (`#qti-history/relations.schema.ts`). With an identifier of `identifierMaxBytes`, the ordinal,
 * `at` and the kind, a title index's row stays within PostgreSQL's B-tree row bound (2,704 bytes at
 * 8 KiB pages) uncompressed, which `lists.db.test.ts` writes. A longer title's key is its longest
 * prefix within it (`titleOrderOf` of `#qti-history/fold.ts`).
 */
export const listOrderMaxBytes = 2048;

/**
 * The most bytes of a title's fold: the most bytes a stored text holds, `nfcTextMaxBytes`, the
 * longest PostgreSQL's `is_normalized` checks for NFC (grizzle's `docs/limits.md`, "Sizes"). No
 * relation bounds a title, which upstream stored in no NFC, so the title's own bound is derived
 * from this one, {@link titleMaxBytes}.
 */
export const titleFoldMaxBytes = nfcTextMaxBytes;

/**
 * The most bytes of a title: the most bytes whose fold, lengthened at most {@link foldGrowth}
 * times, stays within {@link titleFoldMaxBytes}, 59,652,323. A longer title is refused
 * (`titleBoundBreachOf` of `#qti-history/fold.ts`).
 */
export const titleMaxBytes = Math.floor(titleFoldMaxBytes / foldGrowth);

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
 * What a stored content JSON holds where it carried the version's sent source as its `rawXml`
 * member, as a JSON value: a string in a reserved namespace ({@link reservedPrefixes}), so no sent
 * value reads the same (an empty string, its former placeholder, did). Its slot is filled with the
 * served source as `JSON.stringify` writes it.
 */
export const sourceXmlPlaceholder = `"${reservedPrefixes[1]}"`;
