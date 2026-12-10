/**
 * The HTML named character references admission reads before it parses a document (coordinator's
 * decision of 2026-12-11, which Bjorn may veto): TimeBack's items write HTML's `&nbsp;` and its
 * kin in XML that declares no such entity, which XML 1.0 §4.1 (Well-formedness constraint: Entity
 * Declared) refuses as `undeclared-entity` in crust's reader. Each reference to a name the HTML
 * list holds (`#pantry/import/html-entities.generated.ts`) that the document does not declare is
 * rewritten as the characters it stands for, as NFC rewrites a text, before the reader sees it.
 *
 * Only content and attribute values are rewritten: a CDATA section, a comment, a processing
 * instruction and the DOCTYPE are kept byte for byte, an XML predefined entity (`amp`, `lt`, `gt`,
 * `quot`, `apos`) and every general entity the internal subset declares are left to the reader, and
 * a name the list does not hold is left as written, so the reader refuses it as before. A character
 * that would read as markup or as white space an attribute value normalizes (`<`, `>`, `&`, `"`,
 * `'`, tab, line feed, carriage return) is written as its numeric character reference instead,
 * which the reader gives back as that same character. The caller keeps the original bytes, whose
 * digest names the source.
 *
 * @module
 */
import { regex } from "arkregex";
import { Result } from "effect";
import { htmlEntityCodePoints } from "#pantry/import/html-entities.generated.ts";

/**
 * The entities XML 1.0 §4.6 predefines, which every reader expands itself.
 */
const predefined: ReadonlySet<string> = new Set(["amp", "apos", "gt", "lt", "quot"]);

/**
 * The code points written as a numeric character reference rather than as themselves: markup's
 * delimiters, and the white space attribute-value normalization (XML 1.0 §3.3.3) would turn into a
 * space or a line end would turn into a line feed.
 */
const referenced: ReadonlySet<number> = new Set([0x9, 0xa, 0xd, 0x22, 0x26, 0x27, 0x3c, 0x3e]);

/**
 * How the document's bytes are text: UTF-8 (with or without its byte order mark), or UTF-16 of
 * either order by its byte order mark.
 */
type Encoding = "utf-16be" | "utf-16le" | "utf-8";

/**
 * The `encoding` pseudo-attribute of an XML declaration (XML 1.0 §4.3.3, [80] EncodingDecl).
 */
const encodingPattern = regex(`encoding\\s*=\\s*["'](?<name>[^"']*)["']`, "u");

/**
 * The labels of UTF-8 an XML declaration may write, in any case.
 */
const utf8Label = regex("^utf-?8$", "iu");

/**
 * Read the encoding of a document's bytes as admission rewrites them: UTF-16 by its byte order
 * mark, else UTF-8 where the XML declaration names no encoding or names UTF-8 (XML 1.0 §4.3.3,
 * Appendix F), else none: a document in any other encoding is not rewritten.
 *
 * @param bytes - The document's bytes.
 * @returns The encoding and the byte order mark's length, or none.
 */
const encodingOf = (
  bytes: Uint8Array,
): { readonly bom: number; readonly encoding: Encoding } | undefined => {
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { bom: 2, encoding: "utf-16be" };
  }

  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { bom: 2, encoding: "utf-16le" };
  }

  const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? 3 : 0;
  const head = new TextDecoder("latin1").decode(bytes.subarray(bom, bom + 256));
  if (!head.startsWith("<?xml")) {
    return { bom, encoding: "utf-8" };
  }

  const declaration = head.slice(0, Math.max(head.indexOf("?>"), 0));
  const named = encodingPattern.exec(declaration)?.groups.name;

  return named === undefined || utf8Label.test(named) ? { bom, encoding: "utf-8" } : undefined;
};

/**
 * Encode text as UTF-16 of an order, two bytes per code unit.
 *
 * @param text - The text.
 * @param littleEndian - Whether the low byte comes first.
 * @returns The bytes.
 */
const utf16Of = (text: string, littleEndian: boolean): Uint8Array => {
  const out = new Uint8Array(text.length * 2);
  const view = new DataView(out.buffer);
  for (let index = 0; index < text.length; index += 1) {
    view.setUint16(index * 2, text.charCodeAt(index), littleEndian);
  }

  return out;
};

/**
 * Whether a code unit may stand in a reference's name as the HTML list spells its names: an ASCII
 * letter or digit.
 *
 * @param code - The code unit.
 * @returns Whether it may.
 */
const isNameUnit = (code: number): boolean =>
  (code >= 0x30 && code <= 0x39) ||
  (code >= 0x41 && code <= 0x5a) ||
  (code >= 0x61 && code <= 0x7a);

/**
 * Write the characters a reference stands for, each markup or white-space character as its numeric
 * reference.
 *
 * @param codePoints - The code points.
 * @returns The text.
 */
const replacementOf = (codePoints: readonly number[]): string =>
  codePoints
    .map((point) => (referenced.has(point) ? `&#${String(point)};` : String.fromCodePoint(point)))
    .join("");

/**
 * The general entities a DOCTYPE's internal subset declares, by name.
 */
const declaredPattern = regex("<!ENTITY\\s+(?<name>[^\\s%][^\\s]*)", "gu");

/**
 * Find where a DOCTYPE that opens at an offset ends, one past its `>`: its quoted literals, its
 * internal subset's comments and processing instructions and the subset's `]` read as they are, so
 * no `>` inside them ends it.
 *
 * @param text - The document's text.
 * @param from - The offset of `<!DOCTYPE`.
 * @returns The offset one past its end, the text's length where it never ends.
 */
const doctypeEnd = (text: string, from: number): number => {
  let subset = false;
  let index = from + 9;
  while (index < text.length) {
    const unit = text[index];
    if (unit === '"' || unit === "'") {
      const close = text.indexOf(unit, index + 1);
      index = close === -1 ? text.length : close + 1;
    } else if (subset && text.startsWith("<!--", index)) {
      const close = text.indexOf("-->", index + 4);
      index = close === -1 ? text.length : close + 3;
    } else if (subset && text.startsWith("<?", index)) {
      const close = text.indexOf("?>", index + 2);
      index = close === -1 ? text.length : close + 2;
    } else if (unit === "[") {
      subset = true;
      index += 1;
    } else if (unit === "]") {
      subset = false;
      index += 1;
    } else if (unit === ">" && !subset) {
      return index + 1;
    } else {
      index += 1;
    }
  }

  return text.length;
};

/**
 * Rewrite the HTML named references of a document's text, in one scan: markup that holds no
 * reference to rewrite (comments, processing instructions, CDATA sections, the DOCTYPE) is copied
 * whole, a tag's quoted attribute values and the text between tags are read reference by
 * reference.
 *
 * @param text - The document's text.
 * @returns The rewritten text, the same string where nothing was rewritten.
 */
const rewrittenText = (text: string): string => {
  const declared = new Set<string>();
  const out: string[] = [];
  let copied = 0;
  let index = 0;
  /**
   * Rewrite the reference at an `&`, where it is one to rewrite, and step past it.
   *
   * @param at - The offset of the `&`.
   * @returns The offset past what was read.
   */
  const reference = (at: number): number => {
    let end = at + 1;
    while (end < text.length && isNameUnit(text.charCodeAt(end))) {
      end += 1;
    }

    if (end === at + 1 || text[end] !== ";") {
      return at + 1;
    }

    const name = text.slice(at + 1, end);
    if (predefined.has(name) || declared.has(name) || !Object.hasOwn(htmlEntityCodePoints, name)) {
      return end + 1;
    }

    out.push(text.slice(copied, at), replacementOf(htmlEntityCodePoints[name] ?? []));
    copied = end + 1;

    return end + 1;
  };
  /**
   * Find where a run of markup closed by a delimiter ends.
   *
   * @param from - Where it opens.
   * @param open - The length of its opening delimiter.
   * @param close - Its closing delimiter.
   * @returns One past its end, the text's length where it never ends.
   */
  const past = (from: number, open: number, close: string): number => {
    const at = text.indexOf(close, from + open);

    return at === -1 ? text.length : at + close.length;
  };

  while (index < text.length) {
    const unit = text[index];
    if (unit === "&") {
      index = reference(index);
    } else if (unit !== "<") {
      index += 1;
    } else if (text.startsWith("<!--", index)) {
      index = past(index, 4, "-->");
    } else if (text.startsWith("<![CDATA[", index)) {
      index = past(index, 9, "]]>");
    } else if (text.startsWith("<?", index)) {
      index = past(index, 2, "?>");
    } else if (text.startsWith("<!DOCTYPE", index)) {
      const end = doctypeEnd(text, index);
      for (const match of text.slice(index, end).matchAll(declaredPattern)) {
        const name = match.groups?.["name"];
        if (name !== undefined) {
          declared.add(name);
        }
      }

      index = end;
    } else {
      index += 1;
      while (index < text.length && text[index] !== ">") {
        const quote = text[index];
        if (quote === '"' || quote === "'") {
          index += 1;
          while (index < text.length && text[index] !== quote) {
            index = text[index] === "&" ? reference(index) : index + 1;
          }
        }

        index += 1;
      }

      index += 1;
    }
  }

  return copied === 0 ? text : [...out, text.slice(copied)].join("");
};

/**
 * Rewrite a document's HTML named character references before it is parsed: each reference to a
 * name the HTML list holds that XML neither predefines nor the document declares, in content or an
 * attribute value, becomes the characters it stands for. A document in an encoding other than
 * UTF-8 or UTF-16, or whose UTF-8 does not decode, is given back as it is, for the reader to judge.
 *
 * @param bytes - The document's bytes, as its package holds them.
 * @returns The rewritten bytes in the document's own encoding, its byte order mark kept; the same
 *   array where nothing was rewritten.
 */
export const htmlEntitiesRewritten = (bytes: Uint8Array): Uint8Array => {
  const read = encodingOf(bytes);
  if (read === undefined) {
    return bytes;
  }

  const body = bytes.subarray(read.bom);
  const decoded = Result.try(() =>
    new TextDecoder(read.encoding, { fatal: true, ignoreBOM: true }).decode(body),
  );
  if (Result.isFailure(decoded)) {
    return bytes;
  }

  const text = decoded.success;
  const rewritten = rewrittenText(text);
  if (rewritten === text) {
    return bytes;
  }

  const encoded =
    read.encoding === "utf-8"
      ? new TextEncoder().encode(rewritten)
      : utf16Of(rewritten, read.encoding === "utf-16le");
  const out = new Uint8Array(read.bom + encoded.length);
  out.set(bytes.subarray(0, read.bom));
  out.set(encoded, read.bom);

  return out;
};
