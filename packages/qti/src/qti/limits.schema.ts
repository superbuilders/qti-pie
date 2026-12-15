import * as gSchema from "@bjornpagen/grizzle/schema";
import type { regex } from "arkregex"
import { CharsPattern } from "#qti/qti/rosters.schema.ts"
import type { nameBytes, textBoundOf, PackagePath } from "#qti/qti/limits.ts";

/**
 * The byte bound each bounded text field of the schema declares, by its descriptor: what
 * {@link boundedText} registers where a field is declared, so a host reads the bound the database
 * holds the column to from the declaration itself ({@link textBoundOf}), never a copy of it.
 */
export const textBounds = new WeakMap<object, number>();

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
 * A package's name in the store: the SHA-256 of everything its rows hold, which the writer of the
 * package computes from its content and no caller chooses (Bjorn, relayed by the coordinator,
 * 2026-12-11, superseding the ruling that the importer's caller names a package). `Package` is
 * keyed by it, and every row of the package holds it as its `package`, the key of the Package unit
 * (`PackageUnit`, `#qti/qti/package.ts`). So two packages of one content are one name, whose
 * second write states exactly the first's facts and inserts nothing, and two of different content
 * are two names. A different package under a stored name would need a SHA-256 collision; were one
 * met, the unit's key refuses the second package's differing rows, so a stored package is never
 * replaced or merged.
 *
 * Which content: pantry's own import names a package by its `Package.digest` ({@link packageNameOf}
 * of `#qti/import/extract.ts`), and Timeback by its bundle's digest, everything a reply reads of
 * the package (`bundleDigestOf` of `@qti-pie/qti-history`'s `bundle.ts`). The name is no part of
 * what it digests, so naming needs no fixed point.
 *
 * Its measured cost, against the sequential names it replaced, over every package-keyed relation
 * at 3,474,328 packages (lane PKG-NAMING, 2026-12-11): +30% of the bytes, one more B-tree level on
 * `Package`'s key, about +0.7 microseconds a warm point probe.
 */
export const PackageName = gSchema.sha256;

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
 * `resolvedPathPattern` of `#qti/qti/package.ts` is, so PostgreSQL's regex engine and a host's
 * read it alike.
 */
export const laterSegment = "(?:[^/\\\\.][^/\\\\]*|\\.[^/\\\\.][^/\\\\]*|\\.\\.[^/\\\\]+)";

/**
 * An entry path's first segment, as a pattern: a {@link laterSegment} that does not begin with a
 * drive prefix, a letter and a colon (`C:`), which RFC 3986 reads as a scheme and a host's file
 * system as a drive.
 */
export const firstSegment =
  "(?:[A-Za-z](?:[^/\\\\:][^/\\\\]*)?|[^/\\\\.A-Za-z][^/\\\\]*|\\.[^/\\\\.][^/\\\\]*|\\.\\.[^/\\\\]+)";

/**
 * The language of an entry path, one pattern the database holds {@link EntryPath} to and a host
 * parses a {@link PackagePath} by: `/`-separated segments, each nonempty and neither `.` nor `..`,
 * none holding a backslash, the first beginning with no drive prefix. So a path is relative to the
 * package root, names one file and is the only spelling of it (`a/./b`, `a//b` and `a/b/` are no
 * spellings of `a/b`), and stays inside the folder an export writes it under.
 */
export const entryPathSource = `^${firstSegment}(?:/${laterSegment})*$`;

/**
 * A package entry's path, relative to the package root, the one form every path of a package takes
 * ({@link entryPathSource}): what the package reader admits as an entry's name ({@link
 * PackagePath}) and every resolved reference names its target by, of at most {@link entryPathBytes}
 * UTF-8 bytes, so every key holds it as itself. A row's path that breaks the form is refused, so no
 * stored path leaves the folder an export writes it under (`writePackage` of
 * `#qti/export/package.ts` joins it to that folder). IMS Content Packaging puts no bound on an
 * entry's path, so a longer one is refused at import under "Key text bound": a known deviation from
 * the specification until the path's digest re-key ({@link entryPathBytes}), not a limit of QTI. No
 * index orders by one (a package's entries are read as a set, `#qti/export/scan.ts` `entriesOf`,
 * and ordered on the host).
 *
 * A file's identity in its package: `Entry`, `Document` and every row of a document hold it as
 * their `path`, and a reference resolved in the package names its target by one.
 */
export const EntryPath = boundedText(entryPathBytes, (bytes) =>
  gSchema.str.matchingWithin(gSchema.regex(entryPathSource), bytes),
);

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
  gSchema.str.matchingWithin(CharsPattern, bytes),
);

/**
 * The largest finite double, (2 − 2⁻⁵²) × 2¹⁰²³ = 2¹⁰²⁴ − 2⁹⁷¹, as exact decimal text: grizzle Next's float literal
 * is `g.float8.of(text)` with the value's exact decimal text (N-SURFACE, 15 Dec), so a bound written as JavaScript's
 * `String(Number.MAX_VALUE)` (`1.7976931348623157e+308`, an exponent form) is no float literal of the bound.
 */
export const maxFloat8 = "179769313486231570814527423731704356798070567525844996598917476803157260780028538760589558632766878171540458953514382464234321326889464182768467546703537516986049910576551282076245490090389328944075868508455133942304583236903222948165808559332123348274797826204144723168738177180919299881250404026184124858368.0";
