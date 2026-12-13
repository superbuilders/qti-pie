/**
 * A key's document name: the one NCName every version of a key carries as its root's
 * `identifier` (`DocumentKey.name` of `#timeback/schema.ts`), a function of the key's identifier
 * alone, so the load and a live write name a key alike however it arrived, and two keys of a kind
 * share a name only where they share an identifier: the "Document key" law `(kind, name)` refuses
 * exactly the writes upstream refuses (beyond-qti-2 9d08345 `routes/assessment-items/write.ts`
 * 163-166 and `routes/stimuli/write.ts`: a create whose identifier is live, 409), and no other.
 *
 * An identifier in the ASCII subset of `xs:NCName` the converter writes is its own name, unless it
 * starts with `_.`, the prefix every other name is written behind: `_.` and the identifier with
 * each `_` written `__`, each character outside `[A-Za-z0-9.-]` written `_<hex code point>_`, and
 * every other character as it is. That writing reads back to exactly one identifier, so the names
 * are one to one with the identifiers by construction. `toNCName` alone is not
 * (`_` + `1292736` and `_1292736` are both `_1292736`: T0 holds 334 items and 11 stimuli so
 * paired), and no numbering of a collision is either, since a number depends on which key came
 * first and a name is given once.
 *
 * Beside it stands an address's content name ({@link contentNameOf}), the other pure name both
 * timeback's writers and metis's AlphaTest import compute: here, a caller of either loads this
 * module alone, never the publish pipeline.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option } from "effect";

/**
 * The ASCII subset of `xs:NCName` every writer of qti-pie and the converter writes.
 */
const asciiNcName = regex("^[A-Za-z_][A-Za-z0-9_.-]*$");

/**
 * The characters an escaped name holds as themselves.
 */
const plain = regex("^[A-Za-z0-9.-]$");

/**
 * The prefix every name that is not its own identifier is written behind.
 */
const escapedPrefix = "_.";

/**
 * A character of an identifier as an escaped name writes it.
 *
 * @param character - One code point of the identifier.
 * @returns `__` for `_`, the character for one of `[A-Za-z0-9.-]`, and `_<hex>_` for any other.
 */
const escapedCharacter = (character: string): string =>
  character === "_"
    ? "__"
    : plain.test(character)
      ? character
      : `_${(character.codePointAt(0) ?? 0).toString(16)}_`;

/**
 * The document name of a key's identifier, within its kind.
 *
 * @param identifier - The key's identifier, as upstream keys it.
 * @returns The identifier where it is an ASCII NCName not starting with `_.`, and `_.` and its
 *   escaping otherwise: an ASCII NCName, one to one with the identifier.
 */
export const documentNameOf = (identifier: string): string =>
  asciiNcName.test(identifier) && !identifier.startsWith(escapedPrefix)
    ? identifier
    : `${escapedPrefix}${Array.from(identifier, escapedCharacter).join("")}`;

/**
 * A content-derived file name's address, `<scheme>://<host>/[<path>/]<40 hex digits>.<extension>`:
 * AlphaTest's uploads name a file by a digest, never by a person's choice, so one name under two
 * prefixes is one file wherever every copy holds one digest (munge's `CONTENT_NAME` of metis's
 * `alphatest-import/src/media.ts`, ported exactly).
 */
const contentNamed = regex("^https?://([^/?#]+)/(?:[^?#]*/)?([0-9a-f]{40}\\.[a-z0-9]+)$");

/**
 * An address's content name, its host and file name, where its file name is content-derived:
 * munge's one rule (`contentNameOf` of metis's `alphatest-import/src/media.ts`,
 * C-MEDIA-CONTENT-NAME), which every writer of an address states its `MediaContentName` row by,
 * through `mediaVerdictRowsOf` of `#timeback/publish.ts`.
 *
 * @param address - The address as documents write it.
 * @returns Its content name, none where its file name is not content-derived.
 */
export const contentNameOf = (address: string): Option.Option<string> =>
  Option.map(
    Option.fromNullishOr(contentNamed.exec(address)),
    (match) => `${match[1]}/${match[2]}`,
  );
