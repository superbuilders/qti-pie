/**
 * The texts of a stored package's identity, a package's name and an entry's path, the bounds the
 * store holds a text to, and the measure and forms it reads texts by.
 *
 * A key holds each of its texts as itself: grizzle hashes no key behind its author's back. It
 * refuses, when the schema compiles, a key whose B-tree entry a text of no byte bound could outgrow
 * (`UnrepresentableKey`), and an index it plans for a lookup leaves such a text out, a filter
 * beside the index that its comment names. So each kind of text a key holds has one byte bound: a
 * package's name the store's own, {@link nameMaxBytes}, and every other what one B-tree entry
 * leaves it in the widest key it stands in, beside the bounds before it (each a `derived` limit
 * below, naming that key); a longer text is refused at import under "Key text bound". A text no
 * bound fits (an attribute's value, a file's href) is no key's: a lookup compares its explicit
 * SHA-256 digest field first. No ordered read orders by a name, a prefix or a path, which the host
 * orders instead. Each other bound is PostgreSQL's, a stated limit of the representation: the regex
 * engine's, which bounds a text a query reads by a pattern ({@link matchedText}), a foreign
 * element's expanded name among them ({@link foreignNameBytes}); and the decimal parse's, which a
 * parse guards its own operand by ({@link parsedNumericBytes}).
 */
import { regex } from "arkregex";
import { Array as Arr, Option, Result, Schema } from "effect";
import * as g from "@bjornpagen/grizzle";
import { anyText, Chars } from "#pantry/grammar/install.ts";
import { entryOf } from "#pantry/vocab/laws.ts";
import { publishedTemplates, urisOf } from "#pantry/qti/templates.ts";

/**
 * An NCName (Namespaces in XML 1.0, §3): XML 1.0's `NameStartChar` without the colon, then its
 * `NameChar`s without the colon, each the class of the ranges XML 1.0 lists.
 *
 * @see {@link https://www.w3.org/TR/xml-names/#NT-NCName | Namespaces in XML 1.0, NCName}
 */
const ncName =
  "[A-Z_a-z\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2FF}\\u{370}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}][\\-.0-9A-Z_a-z\\u{B7}\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{203F}-\\u{2040}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}]*";

/**
 * The most UTF-8 bytes a name of a directory entry holds: Linux's `NAME_MAX`. The name of every
 * package the store holds is one ({@link PackageName}).
 *
 * @limitKind published
 * @owner Linux v7.0's UAPI limits.h (the kernel the importers run on)
 * @unit UTF-8 bytes
 * @scope one name of a directory entry: a package's name, `Package.name` and every row's `package`
 * @constraint compile-time constant
 * @source https://github.com/torvalds/linux/blob/v7.0/include/uapi/linux/limits.h#L12
 * @quote #define NAME_MAX         255
 * @verified 2026-11-21
 */
export const nameMaxBytes = 255;

/**
 * A package's name in the store: the name its importer's caller gives it, an NCName of at most
 * {@link nameMaxBytes} UTF-8 bytes, which every key, reference and family holds as itself.
 * `Package` is keyed by it, and every row of the package holds it as its `package`, the key of the
 * Package unit (`PackageUnit`, `#pantry/qti/package.ts`), so two packages are two names, and an
 * import of another package under a stored name is refused: a stored package is never replaced.
 *
 * Its bound is a directory entry's name's. Every producer of the store's packages writes a package
 * as a directory named by its name before it is stored: edullm's AlphaScience import names a
 * lesson's package `${lesson}-${digest}` (`packages/data/alphascience-import/src/package.ts:752`)
 * and writes it under that name (`build.ts:65`); metis's AlphaTest import names a test's package
 * `${test}-${digest}` (`packages/alphatest-import/src/package.ts:186`) and writes it to
 * `packages/<name>/` (`package-store.ts:41`); and the reset's put plan reads each package from a
 * directory of its name. So no producer can write a package under a longer name. No other use of a
 * name is tighter: the QTI app puts it in a URL as one encoded segment, and media are stored by
 * digest, never by name. The name is the importer's caller's own, not QTI's, so this bound is its
 * own to keep.
 *
 * It is no part of the package. A manifest's `identifier` (IMS Content Packaging 1.2, §6.11.4) is
 * "unique within the Manifest" alone, and its `version` "is used to distinguish between manifests
 * with the same identifier", so two packages may share an identifier, as four groups of 1EdTech's
 * example packages do: the identifier is the package's data (its `Attribute`'s `value`), never
 * its key. An NCName is an `xs:ID`'s collapsed lexical form, so a manifest identifier is a name a
 * caller may choose.
 */
export const PackageName = g.law(
  entryOf("Package key"),
  g.str.bytes(nameMaxBytes, g.str.regex(`^${ncName}$`)),
);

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
 *   document, parent, siteDocument, site)`, three paths beside a name of {@link nameMaxBytes},
 *   two naturals and a code: the most each of the three paths can hold
 * @from nameMaxBytes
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
 * stored path leaves the folder an export writes it under (`exportPackage` of
 * `#pantry/export/package.ts` joins it to that folder). IMS Content Packaging puts no bound on an
 * entry's path, so a longer one is refused at import under "Key text bound": a known deviation from
 * the specification until the path's digest re-key ({@link entryPathBytes}), not a limit of QTI. No
 * index orders by one (a package's entries are read as a set, `#pantry/export/scan.ts` `entriesOf`,
 * and ordered on the host).
 *
 * A file's identity in its package: `Entry`, `Document` and every row of a document hold it as
 * their `path`, and a reference resolved in the package names its target by one.
 */
export const EntryPath = g.law(
  entryOf("Key text bound"),
  g.str.bytes(entryPathBytes, g.str.regex(entryPathSource, "u")),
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
 * A text a query reads where it stands, as a view casts it into a key text: a plain text term of
 * any origin, an attribute's value or a node's string value as a rule reads it.
 */
type TextTerm = g.Term<string, unknown, unknown, "text", string, g.Facts, string>;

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
 *   greatest | target)`, three identifiers beside a learner of 69 bytes, a name of
 *   {@link nameMaxBytes}, a path of {@link entryPathBytes} and two naturals, judged in grizzle's
 *   worst column order; the pair and record-identifier keys `(child, stage, package, path, kind,
 *   variable, least, greatest)` and `NumberedReading`'s lookup `(package, variable, assembly, scope,
 *   scopeInstance, scopePath)` fit it too
 * @from nameMaxBytes, entryPathBytes
 */
export const identifierBytes = 503;

/**
 * A QTI identifier as a key holds it, of at most {@link identifierBytes} UTF-8 bytes: a
 * declaration's, a choice's, a reference's or an item variable's name.
 */
export const QtiIdentifier = g.law(entryOf("Key text bound"), g.str.bytes(identifierBytes, Chars));

/**
 * The most UTF-8 bytes a LOM text holds where a view keys it (`#pantry/qti/lom.ts`): a
 * classification's taxon path's source and each of its taxa's id and entry strings
 * (`PackageClassification`, `TaxonEntry`), a lesson's catalog and entry (`Lesson`, `Head`), a
 * relation's target's catalog and entry (`PackageRelation`) and an earlier package's name
 * (`Supersedes`).
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one LOM text in any key or index grizzle builds over it
 * @constraint IEEE 1484.12.1 puts no bound on a CharacterString; a longer one is refused at import
 *   under "Key text bound": the longest real one is 73 bytes, a lesson's entry (relation entries at
 *   most 70, an earlier package's name at most 70, taxon entries at most 65, catalogs at most 50,
 *   taxon sources at most 50 and ids at most 34), over the 364 published packages (the 23 shadows,
 *   the 183 Ram lessons and the alphascience lessons), the 118 metis packages and 080622Z's 2,813
 *   AlphaTest packages, 2026-11-24, 9% of the bound
 * @derivation grizzle's `keyFits` over `TaxonEntry`'s whole heading `(package, source, id, entry)`,
 *   three LOM texts beside a name of {@link nameMaxBytes}, the widest key that holds them: the most
 *   each of the three can hold
 * @from nameMaxBytes
 */
export const lomTextBytes = 804;

/**
 * A LOM text as a key holds it, of at most {@link lomTextBytes} UTF-8 bytes.
 */
export const LomText = g.law(entryOf("Key text bound"), g.str.bytes(lomTextBytes, Chars));

/**
 * The most UTF-8 bytes a language tag holds where a view keys it, case-folded: a language a
 * document's `xml:lang` states and one a LOM `general` category lists (`DescribedLang`,
 * `DescribedAssembledLang`, `ListedLang`, `#pantry/qti/queries.ts`).
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one language tag in any key or index grizzle builds over it
 * @constraint RFC 5646 and `xs:language` bound no tag's length, its subtags any in number; a longer
 *   one is refused at import under "Key text bound": the longest real one is 7 bytes, of 3 distinct
 *   (`en`, `en-us`, `english`) in 81,204 `xml:lang` values and 336 LOM languages (364 published
 *   packages, 118 metis packages and 080622Z's 2,813 AlphaTest packages, 2026-11-24), 0.4% of the
 *   bound
 * @derivation grizzle's `keyTextBytes` over `ListedLang`'s whole heading `(general, lang, package,
 *   path)` and the lookup "Document lang" reads `DescribedLang` and `DescribedAssembledLang` by,
 *   `(package, path, general, value)`: a tag beside a natural, a name of {@link nameMaxBytes} and a
 *   path of {@link entryPathBytes}
 * @from nameMaxBytes, entryPathBytes
 */
export const langTextBytes = 1607;

/**
 * A language tag as a key holds it, of at most {@link langTextBytes} UTF-8 bytes.
 */
export const LangText = g.law(entryOf("Key text bound"), g.str.bytes(langTextBytes, Chars));

/**
 * The most UTF-8 bytes a regular expression holds where a view keys it: an interaction's
 * `pattern-mask` and a pattern match's literal `pattern` (`PatternText`,
 * `#pantry/qti/overlay-queries/interaction.ts`).
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one pattern in any key or index grizzle builds over it
 * @constraint XML Schema's regular expressions (Part 2, Appendix F) have no length bound; a longer
 *   one is refused at import under "Key text bound": the longest real one is 349 bytes, in 911,715
 *   patterns (364 published packages, 118 metis packages and 080622Z's 2,813 AlphaTest packages,
 *   2026-11-24), 22% of the bound
 * @derivation grizzle's `keyTextBytes` over `PatternText`'s whole heading `(package, path,
 *   pattern, start)`: a pattern beside a name of {@link nameMaxBytes}, a path of
 *   {@link entryPathBytes} and a natural
 * @from nameMaxBytes, entryPathBytes
 */
export const patternTextBytes = 1607;

/**
 * A regular expression as a key holds it, of at most {@link patternTextBytes} UTF-8 bytes.
 */
export const PatternKey = g.law(entryOf("Key text bound"), g.str.bytes(patternTextBytes, Chars));

/**
 * Cast a text a view keys into a bounded key text's type, under grizzle's byte guard (README, "A
 * byte bound is a guard"). The guard's other arm, the empty text, is unreachable in every committed
 * state: each view that keys one states "Key text bound" over the very texts it casts, or their
 * UTF-8 bytes (`DeclaredIdentifierText` of `#pantry/qti/names.ts` for a declaration's identifier,
 * `TestIdentifierBytes` of `#pantry/qti/overlay-queries/tests.ts` for a test's, `LomKeyTextBytes`
 * of `#pantry/qti/lom.ts` for the LOM texts, `LangValue` and `RecordNode` in place for language
 * tags (`#pantry/qti/queries.ts`), `PatternKeyText` of `#pantry/qti/overlay-queries/interaction.ts`
 * for patterns, `TableKeyText` of `#pantry/qti/mapping.ts` for map keys and lookup values), which
 * refuses at its import a package that holds one past its bound, by name. A view that keys a text
 * its check does not cover is a defect of that view, never a value of the empty text.
 *
 * @param text - The text, an attribute's value or a node's string value as the view reads it.
 * @param type - The key text's type, {@link QtiIdentifier}, {@link LomText}, {@link LangText},
 *   {@link PatternKey}, {@link LiteralText} or {@link TemplateUri}: a bounded run of XML `Char`s,
 *   whose TypeScript type every such bound shares.
 * @param bytes - That type's byte bound.
 * @returns It, as a key holds it.
 */
const keyedAs = (text: TextTerm, type: typeof QtiIdentifier, bytes: number) =>
  g.Logic.when(
    g.Num.within(g.Text.octetLength(text), 0, bytes),
    () => g.Type.cast(text, type),
    g.Type.literal(type, ""),
  );

/**
 * Cast a QTI identifier a view keys into {@link QtiIdentifier} ({@link keyedAs}).
 *
 * @param identifier - The identifier, an attribute's value as the view reads it.
 * @returns It, as a key holds it.
 */
export const keyedIdentifier = (identifier: TextTerm) =>
  keyedAs(identifier, QtiIdentifier, identifierBytes);

/**
 * Cast a LOM text a view keys into {@link LomText} ({@link keyedAs}).
 *
 * @param text - The text, a node's string value as the view reads it.
 * @returns It, as a key holds it.
 */
export const keyedLomText = (text: TextTerm) => keyedAs(text, LomText, lomTextBytes);

/**
 * Cast a language tag a view keys into {@link LangText} ({@link keyedAs}).
 *
 * @param tag - The tag, case-folded, as the view reads it.
 * @returns It, as a key holds it.
 */
export const keyedLangText = (tag: TextTerm) => keyedAs(tag, LangText, langTextBytes);

/**
 * Cast a regular expression a view keys into {@link PatternKey} ({@link keyedAs}).
 *
 * @param pattern - The pattern, an attribute's value as the view reads it.
 * @returns It, as a key holds it.
 */
export const keyedPattern = (pattern: TextTerm) => keyedAs(pattern, PatternKey, patternTextBytes);

/**
 * The most UTF-8 bytes a URI value holds in the ledger's response keys (`UriValue` of the QTI
 * ledger). Pantry keys no URI as itself: an open attribute's namespace name is held by its SHA-256
 * (`OpenAttribute.uriDigest`, `#pantry/qti/attributes.ts`), of any length.
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one URI response value in any key the ledger builds over it
 * @constraint RFC 3986 puts no bound on a URI; a longer response is refused where the ledger
 *   records it, a known deviation, dated 2026-11-22, until its digest re-key, after the
 *   singleton-migration wipe, one pantry, ledger and application migration with writer-supplied
 *   digests, with the identifier's: no real response value is measured near it
 * @derivation held at the bound it took when `OpenAttributeEntity`'s key `(package, path, start,
 *   uri, local, offset)` held a namespace name beside a name of {@link nameMaxBytes}, a path of
 *   {@link entryPathBytes} and a local name of at most 793 bytes, which the ledger's URI response
 *   keys fit
 * @from nameMaxBytes, entryPathBytes
 */
export const uriBytes = 792;

/**
 * The most UTF-8 bytes an element's namespace name holds where an open attribute's laws key it
 * (`OpenAttribute.elementNamespace`, `#pantry/qti/attributes.ts`): what one B-tree entry leaves it
 * beside the rest of the lookup its rules probe it by.
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one element's namespace name in any key or index grizzle builds over an open attribute's
 * @constraint Namespaces in XML and RFC 3986 put no bound on a namespace name; a longer one is
 *   refused at import under "Key text bound": the longest real one is 51 bytes, of 5 distinct names
 *   in 306,002 declarations of 115,452 XML documents (2,813 converted AlphaTest packages of
 *   20261123T080622Z, 364 published packages and 118 metis packages, 2026-11-24), 3% of the bound
 * @derivation grizzle's `keyTextBytes` over the lookup "Foreign attribute class" probes an open
 *   attribute by, `(elementNamespace, kind, package, path, start)`: the namespace name beside a code,
 *   a name of {@link nameMaxBytes}, a path of {@link entryPathBytes} and a natural
 * @from nameMaxBytes, entryPathBytes
 */
export const namespaceNameBytes = 1604;

/**
 * An element's namespace name as an open attribute's key holds it, of at most
 * {@link namespaceNameBytes} UTF-8 bytes, empty for none.
 */
export const ElementNamespace = g.law(
  entryOf("Key text bound"),
  g.str.bytes(namespaceNameBytes, anyText),
);

/**
 * The most UTF-8 bytes a base value's text holds: what one B-tree entry leaves it in the ledger's
 * human operator keys, whose rubric is a base value's text (the ledger's `RubricName`), the widest
 * key that holds one; `Literal`'s reference target `(package, path, start, text, baseType)` leaves
 * it more.
 *
 * @limitKind derived
 * @owner PostgreSQL 19's B-tree entry limit (BTMaxItemSize, 2,704 B at 8 kB blocks)
 * @unit UTF-8 bytes
 * @scope one `qti-base-value`'s text in any key or index grizzle builds over it
 * @constraint QTI puts no bound on a base value; a longer one is refused at import, a known
 *   deviation, dated 2026-11-22, until its digest re-key, after the singleton-migration wipe, one
 *   pantry, ledger and application migration with writer-supplied digests (the ledger keys a human
 *   score by its rubric, a base value's text): the longest real base value is 75 bytes (363
 *   exported packages and 2,813 converted AlphaTest packages, 2026-11-22), 5% of the bound
 * @derivation grizzle's `keyTextBytes` over the ledger's `HumanOperatorValue` and
 *   `HumanOperatorFeedback` keys `(child, package, path, n, at, rubric, asserted)`, the rubric
 *   beside a learner of 69 bytes, a name of {@link nameMaxBytes}, a path of {@link entryPathBytes},
 *   two naturals and an instant
 * @from nameMaxBytes, entryPathBytes
 */
export const literalTextBytes = 1501;

/**
 * A base value's text as a key holds it, of at most {@link literalTextBytes} UTF-8 bytes.
 */
export const LiteralText = g.law(entryOf("Key text bound"), g.str.bytes(literalTextBytes, Chars));

/**
 * Cast a lexical form a view keys into {@link LiteralText} ({@link keyedAs}): a map key or a lookup
 * value, as a base value's text is one.
 *
 * @param lexical - The lexical form, an attribute's value as the view reads it.
 * @returns It, as a key holds it.
 */
export const keyedLiteral = (lexical: TextTerm) => keyedAs(lexical, LiteralText, literalTextBytes);

/**
 * The most UTF-8 bytes of a text a query reads by a pattern, `Text.matches`: grizzle's
 * `regexTextMaxBytes`, the longest text PostgreSQL's regex engine reads. A longer one is refused,
 * a stated limit of the representation.
 */
export const matchedTextBytes = g.regexTextMaxBytes;

/**
 * The type of {@link matchedTextBytes}' texts: a run of XML `Char`s ({@link Chars}, a node's
 * characters folded or an attribute's value) of at most that many UTF-8 bytes.
 */
export const matchedText = g.law(entryOf("Key text bound"), g.str.bytes(matchedTextBytes, Chars));

/**
 * The most UTF-8 bytes of a decimal text a query reads by a parse, `Text.parseNumeric`:
 * grizzle's `numericTextMaxBytes`, within which every decimal text names a value PostgreSQL's
 * numeric holds. A parse guards its own operand by it where it reads one ("Aria value range",
 * `#pantry/qti/overlay-queries/interaction.ts`), and a decimal it would read past it is refused, a
 * stated limit of the representation; no field's type is bounded by it.
 */
export const parsedNumericBytes = g.numericTextMaxBytes;

/**
 * The most UTF-8 bytes a foreign element's namespace name and its local name each hold: what
 * {@link matchedTextBytes} leaves beside the `}` between them, shared evenly, since a query matches
 * the two as one text, `namespace}local` (`OpenElementName.expanded`, `#pantry/qti/chardata.ts`),
 * against its parent's name patterns. XML puts no bound on a name (reading `ncname-characters`), so
 * a longer one is refused as a stated limit of the representation, the regex engine's. No other
 * name or prefix is bounded: none is a text a query reads by a pattern, and no index orders by
 * one.
 */
export const foreignNameBytes = Math.floor((matchedTextBytes - 1) / 2);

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
 * The most UTF-8 bytes a published response processing template's URI holds: the longest of the
 * spellings that name one (`urisOf` of `#pantry/qti/templates.ts`, spec reading
 * `built-in-templates`), the only `template` values `TemplateProcessing` holds
 * (`#pantry/qti/queries.ts`).
 */
const templateUriBytes = Arr.reduce(
  urisOf(publishedTemplates).map(utf8Length),
  Number.NEGATIVE_INFINITY,
  (most, each) => Math.max(most, each),
);

/**
 * A published response processing template's URI as a key holds it, of at most
 * {@link templateUriBytes} UTF-8 bytes.
 */
export const TemplateUri = g.law(entryOf("Key text bound"), g.str.bytes(templateUriBytes, Chars));

/**
 * Cast a response processing's `template` a view keys into {@link TemplateUri} ({@link keyedAs}).
 * Its guard's other arm, the empty text, is unreachable as every key text's is, by the view's own
 * filter rather than a check: the view holds a `template` only where it spells a published
 * template, each within the bound.
 *
 * @param uri - The URI, a `template`'s value as the view reads it.
 * @returns It, as a key holds it.
 */
export const keyedTemplateUri = (uri: TextTerm) => keyedAs(uri, TemplateUri, templateUriBytes);

/**
 * {@link PackageName}'s pattern as a JavaScript host reads it: with the `u` flag, so its `\u{…}`
 * escapes and supplementary characters read as code points, as PostgreSQL reads them.
 */
const packageNameForm = regex.as(`^${ncName}$`, "u");

/**
 * A package's name as a host holds it once judged, the one parse of a caller's name, where it
 * enters (the command line's argument, an application's call to the import or the export):
 * {@link PackageName}'s language, an NCName of at most {@link nameMaxBytes} UTF-8 bytes, read by the
 * pattern the database holds `Package.package` to ({@link packageNameForm}), branded, so every
 * reader past that boundary takes the proof and never judges the name again, and no row is built
 * under a name the database would refuse.
 */
export const StoredName = Schema.String.check(
  Schema.isPattern(packageNameForm, {
    message:
      "A package's name is an XML name with no colon and no space (an NCName), such as g3-science or MANIFEST-1. Name the package with one.",
  }),
  Schema.makeFilter((name: string) =>
    utf8Length(name) <= nameMaxBytes
      ? undefined
      : `A package's name is at most ${nameMaxBytes} UTF-8 bytes, a directory entry's name, and this one is ${utf8Length(name)}. Name the package with a shorter one.`,
  ),
).pipe(Schema.brand("StoredName"));

/**
 * A package's name past the boundary that parsed it, {@link StoredName}'s type.
 */
export type StoredName = typeof StoredName.Type;

/**
 * The lexical form of an integer `Type.cast` reads exactly: `xs:integer`'s, within PostgreSQL's
 * signed 64-bit range, a stated limit of the representation. Spec reading `count-range` holds a
 * `qti-equal-rounded` `figures` to that range, so every integer AL1's lexical half admits is in it,
 * and a MathML alignment `selection` outside it counts as 0, which no child has. The schema's casts
 * (`#pantry/qti/operators.ts`, `#pantry/qti/mathml-align.ts`) and the importer's reading of a
 * selection (`#pantry/import/overlays/mathml-align.ts`) share this one statement.
 */
export const integerForm = g.lexicalForm(g.int8);
