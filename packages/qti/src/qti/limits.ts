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
import * as g from "@bjornpagen/grizzle/schema"
import { Sha256 } from "@bjornpagen/grizzle/run";



import { textBounds, entryPathSource } from "./limits.schema.ts"
export * from "./limits.schema.ts"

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
 * The byte bound a field's declaration states ({@link boundedText}), none for a field that states
 * none.
 *
 * @param field - A relation's field descriptor.
 * @returns Its bound, in UTF-8 bytes.
 */
export const textBoundOf = (field: object): Option.Option<number> =>
  Option.fromUndefinedOr(textBounds.get(field));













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
 * `#qti/package/zip.ts`, `readEntries` of `#qti/package/read.ts`; reading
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
export export type PackagePath = typeof PackagePath.Type;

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
 * The encoder {@link utf8Length} counts with.
 */
const utf8 = new TextEncoder();

/**
 * Count a text's UTF-8 bytes, as PostgreSQL's `octet_length` counts a text of the UTF-8 database
 * encoding grizzle requires: by the host's `TextEncoder`, never grizzle-text's `utf8Length`, which
 * grizzle's own judge counts `Text.octetLength` by. The law oracle reads this count to decide a
 * key text past its bound (`#qti/test/oracle.ts`), and reads nothing of grizzle's packages
 * (`#qti/grammar/purity.test.ts`), so a defect in grizzle's count is never the oracle's too.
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
export const nameHexOf = (name: Sha256): string => name.toHex();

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
export const nameOfHex = (text: string): Option.Option<Sha256> => {
  if (!nameHexForm.test(text)) {
    return Option.none();
  }
  const read = Sha256.fromHex(text);

  return read.ok ? Option.some(read.value) : Option.none();
};

/**
 * The lexical form of an integer `Type.cast` reads exactly: `xs:integer`'s, within PostgreSQL's
 * signed 64-bit range, a stated limit of the representation. Spec reading `count-range` holds a
 * `qti-equal-rounded` `figures` to that range, so every integer AL1's lexical half admits is in it,
 * and a MathML alignment `selection` outside it counts as 0, which no child has. The schema's casts
 * (`#qti/qti/operators.ts`, `#qti/qti/mathml-align.ts`) and the importer's reading of a
 * selection (`#qti/import/overlays/mathml-align.ts`) share this one statement.
 */
export const integerForm = __v1_g_lexicalForm__awaits_port(/* v1: g.lexicalForm(g.int8) */);
