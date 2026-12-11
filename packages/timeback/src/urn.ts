/**
 * The href a converted document writes for an external reference to a TimeBack key, and its
 * reading: the one encoding munge (metis's QTICONVERT) writes and every reader of a converted
 * text's hrefs reads, so neither side restates it (QTI-service's question, 2026-12-11). A source
 * identifier is any nonempty text of no control character (`DocumentIdentifier`), spaces, `%`, `#`,
 * `?`, `/` and non-ASCII among it, none of which an href may hold raw; the href holds it
 * percent-encoded (RFC 3986 §2.1), every UTF-8 octet outside the unreserved set written `%XX` in
 * uppercase hex, every unreserved character as itself (§2.3, §6.2.2.1-2), so the href is one URI
 * and one `xs:anyURI` whatever the identifier. The stored reference key is the identifier itself,
 * never its encoding.
 *
 * @module
 * @see {@link https://www.rfc-editor.org/rfc/rfc3986#section-2 | RFC 3986, §2}
 */
import { regex } from "arkregex";
import { Option } from "effect";

/**
 * The kinds a reference names.
 */
export type ReferenceKind = "item" | "stimulus";

/**
 * RFC 3986's unreserved characters, which an encoded identifier holds as themselves.
 */
const unreserved = regex("^[A-Za-z0-9\\-._~]$");

/**
 * An href of a reference: the scheme's prefix, the kind, and the encoded identifier.
 */
const urnPattern = regex("^urn:timeback:(item|stimulus):(.+)$", "su");

/**
 * Two uppercase hex digits, a percent-encoded octet's.
 */
const octetHex = regex("^[0-9A-F]{2}$");

/**
 * The strict UTF-8 decoder of an encoded identifier's octets.
 */
const strict = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/**
 * A source identifier, percent-encoded.
 *
 * @param identifier - The identifier.
 * @returns Its encoding.
 */
const encoded = (identifier: string): string =>
  Array.from(new TextEncoder().encode(identifier), (octet) => {
    const character = String.fromCodePoint(octet);

    return octet < 0x80 && unreserved.test(character)
      ? character
      : `%${octet.toString(16).toUpperCase().padStart(2, "0")}`;
  }).join("");

/**
 * A text of no control character (C0 or DEL), which a source identifier never holds.
 */
const controlFree = regex("^[^\\u0000-\\u001F\\u007F]*$", "u");

/**
 * Whether a text is a source identifier this encoding writes: nonempty, of whole Unicode scalar
 * values (a lone surrogate, which UTF-8 cannot write, would be written as U+FFFD and read back as
 * another identifier; Neon, TIMEBACK-STRUCT r7), and of no control character.
 *
 * @param identifier - The text.
 * @returns Whether it is one.
 */
const isSourceIdentifier = (identifier: string): boolean =>
  identifier.length > 0 && identifier.isWellFormed() && controlFree.test(identifier);

/**
 * The href a converted document writes for a reference to a key, or none where the identifier is
 * no source identifier.
 *
 * @param kind - The key's kind.
 * @param identifier - The key's identifier, as the source wrote it.
 * @returns The href, `urn:timeback:<kind>:<encoded identifier>`.
 */
export const referenceUrnOf = (kind: ReferenceKind, identifier: string): Option.Option<string> =>
  isSourceIdentifier(identifier)
    ? Option.some(`urn:timeback:${kind}:${encoded(identifier)}`)
    : Option.none();

/**
 * The key an href names, where it is one {@link referenceUrnOf} writes: its kind and its identifier
 * decoded. None for any other text: another scheme, an encoding that is not strict UTF-8, or one
 * that is not the canonical encoding of what it decodes to (lowercase hex, an encoded unreserved
 * character, a raw character the encoding escapes), so the two are a bijection.
 *
 * @param href - The href.
 * @returns The key, or none.
 */
export const referenceOfUrn = (
  href: string,
): Option.Option<{ readonly identifier: string; readonly kind: ReferenceKind }> => {
  const match = urnPattern.exec(href);
  const kind = match?.[1];
  const text = match?.[2];
  if ((kind !== "item" && kind !== "stimulus") || text === undefined) {
    return Option.none();
  }
  const octets: number[] = [];
  for (let at = 0; at < text.length; at += 1) {
    const character = text[at] ?? "";
    if (character === "%") {
      const hex = text.slice(at + 1, at + 3);
      if (!octetHex.test(hex)) {
        return Option.none();
      }
      octets.push(Number.parseInt(hex, 16));
      at += 2;
    } else if (unreserved.test(character)) {
      octets.push(character.charCodeAt(0));
    } else {
      return Option.none();
    }
  }
  const identifier = Option.liftThrowable(() => strict.decode(new Uint8Array(octets)))();

  return Option.filter(
    Option.map(identifier, (decoded) => ({ identifier: decoded, kind })),
    (key) => isSourceIdentifier(key.identifier) && encoded(key.identifier) === text,
  );
};
