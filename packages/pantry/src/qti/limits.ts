/**
 * The texts of a stored package's identity, a package's name and an entry's path, the bounds the
 * store holds a text to, and the measure and forms it reads texts by.
 *
 * A key holds each of its texts as itself: grizzle hashes no key behind its author's back. It
 * refuses, when the schema compiles, a key whose B-tree entry a text of no byte bound could outgrow
 * (`UnrepresentableKey`), and an index it plans for a lookup leaves such a text out, a filter
 * beside the index that its comment names. So each kind of text a key holds has one byte bound: a
 * package's name a 32-byte SHA-256 digest, {@link nameBytes}, and every other what one B-tree entry
 * leaves it in the widest key it stands in, beside the bounds before it (each a `derived` limit
 * below, naming that key); a longer text is refused at import under "Key text bound". A text no
 * bound fits (an attribute's value, a file's href) is no key's: a lookup compares its explicit
 * SHA-256 digest field first. No ordered read orders by a name, a prefix or a path, which the host
 * orders instead.
 */
import { regex } from "arkregex";
import { Option, Result, Schema } from "effect";
import * as g from "@bjornpagen/grizzle";
import { Chars } from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * The bytes a package's name holds in every key: a SHA-256 digest's 32 ({@link PackageName}).
 *
 * @limitKind published
 * @owner FIPS 180-4, SHA-256's output
 * @unit bytes
 * @scope a package's name, `Package.package` and every row's `package`
 * @constraint compile-time constant
 * @source https://csrc.nist.gov/pubs/fips/180-4/upd1/final
 * @quote SHA-256 ... The final result is a 256-bit message digest
 * @verified 2026-12-11
 */
export const nameBytes = 32;

/**
 * The byte bound each bounded text field of the schema declares, by its descriptor: what
 * {@link boundedText} registers where a field is declared, so a host reads the bound the database
 * holds the column to from the declaration itself ({@link textBoundOf}), never a copy of it.
 */
const textBounds = new WeakMap<object, number>();

/**
 * Declare a text field of at most `bytes` UTF-8 bytes and register its bound: `declare` builds the
 * field from the bound (`g.str.bytes(bytes)` in it), so the bound is written once, where the
 * database's domain CHECK and the host's judgment ({@link textBoundOf}) both read it.
 *
 * @param bytes - The field's bound, in UTF-8 bytes.
 * @param declare - Build the field's descriptor from the bound.
 * @returns The descriptor, registered.
 */
export const boundedText = <D extends object>(bytes: number, declare: (bytes: number) => D): D => {
  const descriptor = declare(bytes);
  textBounds.set(descriptor, bytes);

  return descriptor;
};

/**
 * The byte bound a field's declaration states ({@link boundedText}), none for a field that states
 * none.
 *
 * @param field - A relation's field descriptor.
 * @returns Its bound, in UTF-8 bytes.
 */
export const textBoundOf = (field: object): Option.Option<number> =>
  Option.fromUndefinedOr(textBounds.get(field));

/**
 * A package's name in the store: the SHA-256 of everything its rows hold, which the writer of the
 * package computes from its content and no caller chooses (Bjorn, relayed by the coordinator,
 * 2026-12-11, superseding the ruling that the importer's caller names a package). `Package` is
 * keyed by it, and every row of the package holds it as its `package`, the key of the Package unit
 * (`PackageUnit`, `#pantry/qti/package.ts`). So two packages of one content are one name, whose
 * second write states exactly the first's facts and inserts nothing, and two of different content
 * are two names. A different package under a stored name would need a SHA-256 collision; were one
 * met, the unit's key refuses the second package's differing rows, so a stored package is never
 * replaced or merged.
 *
 * Which content: pantry's own import names a package by its `Package.digest` ({@link
 * packageNameOf} of `#pantry/import/extract.ts`), and Timeback by its bundle's digest, everything a
 * reply reads of the package (`bundleDigestOf` of `@qti-pie/timeback`'s `bundle.ts`). The name is
 * no part of what it digests, so naming needs no fixed point.
 *
 * Its measured cost, against the sequential names it replaced, over every package-keyed relation
 * at 3,474,328 packages (lane PKG-NAMING, 2026-12-11): +30% of the bytes, one more B-tree level on
 * `Package`'s key, about +0.7 microseconds a warm point probe.
 */
export const PackageName = g.sha256;

/**
 * The most UTF-8 bytes an entry's path holds: what one B-tree entry leaves each path in the widest
 * key grizzle builds over paths, `Instance`'s lookup, which holds three, beside a package's name.
 * Paths are in more keys than any other text, so they are bounded first and every other key text
 * takes what its widest key leaves beside them.
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one entry path in any key or index grizzle builds over it
 * @constraint IMS Content Packaging puts no bound on a path; a longer one is refused at import, a
 *   known deviation, dated 2026-11-22, until EntryPath's own digest re-key, the pin after pin+2 (a
 *   `pathDigest` the import writes in every primary key, as `IdrefTarget.idDigest` is): the longest
 *   real path is 88 bytes (363 exported packages and 2,813 converted AlphaTest packages,
 *   2026-11-22), 11% of the bound
 * @derivation grizzle's `keyTextBytes` over `Instance`'s lookup `(package, assemblyKind, assembly,
 *   document, parent, siteDocument, site)`, three paths beside a name of 255 bytes, two naturals
 *   and a code: the most each of the three paths can hold. A name now holds {@link nameBytes}, so
 *   the key holds this bound with bytes to spare
 * @from nameBytes
 */
export const entryPathBytes = 790;

/**
 * One segment of an entry path after the first, as a pattern: a nonempty name that is neither `.`
 * nor `..` and holds no `/` and no backslash, written without a lookahead as
 * `resolvedPathPattern` of `#pantry/qti/package.ts` is, so PostgreSQL's regex engine and a host's
 * read it alike.
 */
const laterSegment = "(?:[^/\\\\.][^/\\\\]*|\\.[^/\\\\.][^/\\\\]*|\\.\\.[^/\\\\]+)";

/**
 * An entry path's first segment, as a pattern: a {@link laterSegment} that does not begin with a
 * drive prefix, a letter and a colon (`C:`), which RFC 3986 reads as a scheme and a host's file
 * system as a drive.
 */
const firstSegment =
  "(?:[A-Za-z](?:[^/\\\\:][^/\\\\]*)?|[^/\\\\.A-Za-z][^/\\\\]*|\\.[^/\\\\.][^/\\\\]*|\\.\\.[^/\\\\]+)";

/**
 * The language of an entry path, one pattern the database holds {@link EntryPath} to and a host
 * parses a {@link PackagePath} by: `/`-separated segments, each nonempty and neither `.` nor `..`,
 * none holding a backslash, the first beginning with no drive prefix. So a path is relative to the
 * package root, names one file and is the only spelling of it (`a/./b`, `a//b` and `a/b/` are no
 * spellings of `a/b`), and stays inside the folder an export writes it under.
 */
const entryPathSource = `^${firstSegment}(?:/${laterSegment})*$`;

/**
 * A package entry's path, relative to the package root, the one form every path of a package takes
 * ({@link entryPathSource}): what the package reader admits as an entry's name ({@link
 * PackagePath}) and every resolved reference names its target by, of at most {@link entryPathBytes}
 * UTF-8 bytes, so every key holds it as itself. A row's path that breaks the form is refused, so no
 * stored path leaves the folder an export writes it under (`writePackage` of
 * `#pantry/export/package.ts` joins it to that folder). IMS Content Packaging puts no bound on an
 * entry's path, so a longer one is refused at import under "Key text bound": a known deviation from
 * the specification until the path's digest re-key ({@link entryPathBytes}), not a limit of QTI. No
 * index orders by one (a package's entries are read as a set, `#pantry/export/scan.ts` `entriesOf`,
 * and ordered on the host).
 *
 * A file's identity in its package: `Entry`, `Document` and every row of a document hold it as
 * their `path`, and a reference resolved in the package names its target by one.
 */
export const EntryPath = boundedText(entryPathBytes, (bytes) =>
  g.law(
    entryOf("Key text bound"),
    g.str.and(g.str.bytes(bytes), g.str.regex(entryPathSource, "u")),
  ),
);

/**
 * {@link entryPathSource} as a JavaScript host reads it, with the `u` flag as PostgreSQL reads it.
 */
const entryPathForm = regex.as(entryPathSource, "u");

/**
 * A drive prefix at a path's start, a letter and a colon (`C:`).
 */
const drivePrefix = regex("^[A-Za-z]:", "u");

/**
 * Why a text is no entry path, or none where it is one: the one judgment of an entry's name, which
 * a zip's entry names and a package directory's file paths both meet (`readZip` of
 * `#pantry/package/zip.ts`, `readEntries` of `#pantry/package/read.ts`; reading
 * `entry-path-backslash`), and {@link PackagePath} brands by. A path is one when
 * {@link entryPathForm} matches it and it holds no U+0000, which no text grizzle stores holds.
 *
 * The ZIP format's stored path "MUST NOT contain a drive or device letter, or a leading slash", and
 * its slashes "MUST be forward slashes" (APPNOTE 6.3.10, section 4.4.17.1); a manifest names an
 * entry by an RFC 3986 URI reference, which holds no `\` and in which a leading `C:` is a scheme,
 * and whose resolution removes every dot segment (RFC 3986, section 5.2.4), so no href names a
 * path with a `.` or `..` segment, and a `..` segment would leave the package root. An empty
 * segment spells, in a directory, the file its neighbours' join names, so two entries `a//b` and
 * `a/b` would be one file on export.
 *
 * @param text - A decoded entry name, or a file's path relative to the package directory.
 * @returns The refused feature, as a sentence fragment, or none.
 * @see {@link https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT | APPNOTE 6.3.10, section 4.4.17.1}
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-5.2.4 | RFC 3986, section 5.2.4}
 */
export const entryPathFault = (text: string): Option.Option<string> => {
  if (entryPathForm.test(text) && !text.includes("\u0000")) {
    return Option.none();
  }

  const segments = text.split("/");

  if (text.startsWith("/") || drivePrefix.test(text)) {
    return Option.some(
      "the name is an absolute path, and a package entry's path is relative to the package root",
    );
  }

  if (text.includes("\\")) {
    return Option.some(
      "the name holds a backslash, which a package path does not use as a separator",
    );
  }

  if (text.includes("\u0000")) {
    return Option.some("the name holds U+0000, which no stored text holds");
  }

  if (segments.includes("..")) {
    return Option.some("the name holds a .. segment, which would leave the package root");
  }

  return Option.some(
    "the name holds an empty or a . segment, so it is no one spelling of a file's path",
  );
};

/**
 * A package entry's path as a host holds it once judged ({@link entryPathFault}): the one parse
 * of an entry's name, where it enters (the package reader's listing of a zip or a directory), and
 * of a stored path where the export reads it back. Its brand is plate's `PackagePath`
 * (`#plate/model/url.ts`), `Brand.Branded<string, "PackagePath">`, stated here because pantry
 * depends on no plate: one Effect brand of one key is one type, so a path of a package keys plate's
 * `assets` as it is, and its language is within plate's `isPackagePath` (no empty first or last
 * segment, no `.` or `..` segment), which admits an empty segment between two others where this
 * one does not.
 */
export const PackagePath = Schema.String.check(
  Schema.makeFilter((text: string) => Option.getOrUndefined(entryPathFault(text))),
).pipe(Schema.brand("PackagePath"));

/**
 * A package entry's path past the boundary that parsed it, {@link PackagePath}'s type.
 */
export type PackagePath = typeof PackagePath.Type;

/**
 * Parse a text as a {@link PackagePath}, judging it once.
 *
 * @param text - A decoded entry name, a file's path relative to the package directory, or a path
 *   the database holds.
 * @returns The path, or why it is none ({@link entryPathFault}).
 */
export const parsePackagePath = (text: string): Result.Result<PackagePath, string> =>
  Option.match(entryPathFault(text), {
    onNone: () => Result.succeed(PackagePath.make(text, { disableChecks: true })),
    onSome: Result.fail,
  });

/**
 * The most UTF-8 bytes a QTI identifier holds in a key: what one B-tree entry leaves each
 * identifier in the widest key that holds them, the ledger's snapshot pair keys, which hold three.
 * REPRKEY's key-text table measures real identifiers at 83 bytes.
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one QTI identifier, or an item variable's name, in any key or index grizzle builds over it
 * @constraint QTI's identifier (`IdentifierDType`, an NCName) has no length bound; a longer one is
 *   refused at import, a known deviation, dated 2026-11-22, until its digest re-key, after the
 *   singleton-migration wipe, one pantry, ledger and application migration with writer-supplied
 *   digests (the ledger keys every value by its variable's identifier): the longest real identifier
 *   is 83 bytes (363 exported packages and 2,813 converted AlphaTest packages, 2026-11-22), 17% of
 *   the bound
 * @derivation grizzle's `keyTextBytes` over the primary keys of the ledger's `SnapshotMultiplePair`
 *   and `SnapshotMultipleDirectedPair`, `(child, package, path, n, at, variable, least | source,
 *   greatest | target)`, three identifiers beside a learner of 69 bytes, a name of 255 bytes (a
 *   name now holds {@link nameBytes}, so the keys hold this bound with bytes to spare), a path of
 *   {@link entryPathBytes} and two naturals, judged in grizzle's
 *   worst column order; the pair and record-identifier keys `(child, stage, package, path, kind,
 *   variable, least, greatest)` and `NumberedReading`'s lookup `(package, variable, assembly, scope,
 *   scopeInstance, scopePath)` fit it too
 * @from nameBytes, entryPathBytes
 */
export const identifierBytes = 503;

/**
 * A QTI identifier as a key holds it, of at most {@link identifierBytes} UTF-8 bytes: a
 * declaration's, a choice's, a reference's or an item variable's name.
 */
export const QtiIdentifier = boundedText(identifierBytes, (bytes) =>
  g.law(entryOf("Key text bound"), g.str.and(g.str.bytes(bytes), Chars)),
);

/**
 * The encoder {@link utf8Length} counts with.
 */
const utf8 = new TextEncoder();

/**
 * Count a text's UTF-8 bytes, as PostgreSQL's `octet_length` counts a text of the UTF-8 database
 * encoding grizzle requires: by the host's `TextEncoder`, never grizzle-text's `utf8Length`, which
 * grizzle's own judge counts `Text.octetLength` by. The law oracle reads this count to decide a
 * key text past its bound (`#pantry/test/oracle.ts`), and reads nothing of grizzle's packages
 * (`#pantry/grammar/purity.test.ts`), so a defect in grizzle's count is never the oracle's too.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
export const utf8Length = (text: string): number => utf8.encode(text).length;

/**
 * A package's name as text: its digest's 64 lowercase hex digits, the form a person and a URL read
 * (the command line's `export`, an href's `qti-package:` segment), and the one form a host compares
 * two names, or keys a set or a map of them, by: a name is a `Uint8Array`, which `===` compares by
 * identity and a template string writes as its bytes joined by commas.
 *
 * @param name - The name.
 * @returns Its hex.
 */
export const nameHexOf = (name: g.Sha256): string => name.toHex();

/**
 * A package name's text form: 64 lowercase hex digits ({@link nameHexOf}).
 */
const nameHexForm = regex.as("^[0-9a-f]{64}$");

/**
 * A package's name read from its text form ({@link nameHexOf}), the one parse of a caller's name,
 * where it enters (the command line's argument, a `qti-package:` href): none where the text is no
 * 64 lowercase hex digits.
 *
 * @param text - The text.
 * @returns The name.
 */
export const nameOfHex = (text: string): Option.Option<g.Sha256> => {
  if (!nameHexForm.test(text)) {
    return Option.none();
  }
  const read = g.Sha256.fromHex(text);

  return read.ok ? Option.some(read.value) : Option.none();
};

/**
 * The lexical form of an integer `Type.cast` reads exactly: `xs:integer`'s, within PostgreSQL's
 * signed 64-bit range, a stated limit of the representation. Spec reading `count-range` holds a
 * `qti-equal-rounded` `figures` to that range, so every integer AL1's lexical half admits is in it,
 * and a MathML alignment `selection` outside it counts as 0, which no child has. The schema's casts
 * (`#pantry/qti/operators.ts`, `#pantry/qti/mathml-align.ts`) and the importer's reading of a
 * selection (`#pantry/import/overlays/mathml-align.ts`) share this one statement.
 */
export const integerForm = g.lexicalForm(g.int8);
