import { Effect, Option } from "effect";
import type { EncoderClass } from "#crust/charset.ts";
import { classify, threshold } from "#crust/charset.ts";
import { EncodeError } from "#crust/errors.ts";
import type { WriteRefusal } from "#crust/errors.ts";
import type { XmlDeclaration, XmlDocument } from "#crust/tree.ts";
import { writeXml } from "#crust/write.ts";

/**
 * Write `text` as one byte per UTF-16 code unit.
 *
 * `writeXml` has already written every code point above the class's threshold as a character
 * reference or failed, so each code unit fits one byte. It walks code units by index: a code point
 * walk would drop the second half of a surrogate pair.
 */
const singleBytes = (text: string): Uint8Array => {
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) {
    bytes[index] = text.charCodeAt(index);
  }

  return bytes;
};

/**
 * Write `text` as UTF-16 code units in the given byte order.
 *
 * Each code unit is written as it is, so a surrogate pair becomes its two units in that order, and
 * a leading U+FEFF becomes the byte order mark of that order.
 */
const utf16Bytes = (text: string, littleEndian: boolean): Uint8Array => {
  const bytes = new Uint8Array(2 * text.length);
  const view = new DataView(bytes.buffer);
  for (let index = 0; index < text.length; index += 1) {
    view.setUint16(2 * index, text.charCodeAt(index), littleEndian);
  }

  return bytes;
};

/**
 * Crust's one UTF-8 encoder. `TextEncoder` writes a lone surrogate as U+FFFD, so it is handed only
 * text {@link checkedText} let through.
 */
const utf8 = new TextEncoder();

/**
 * Write checked text in UTF-8.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
export const utf8Of = (text: string): Uint8Array => utf8.encode(text);

/**
 * The bytes of each encoder class that has an encoder, from the text {@link writeXml} wrote under
 * the class's {@link threshold}, so a class added to `EncoderClass` is a type error here until it
 * has one.
 *
 * The three UTF-16 classes are the three UTF-16 encoding schemes, each written as it begins
 * (Unicode 16.0 section 3.10, D96 to D98): `utf16` leads with U+FEFF as its byte order mark, which
 * an XML document in UTF-16 "MUST" begin with (XML 1.0 section 4.3.3), and is written
 * little-endian; `utf16be` and `utf16le` write no mark, since "Systems labelling UTF-16BE text MUST
 * NOT prepend a BOM to the text", and likewise UTF-16LE (RFC 2781 section 3.3).
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc2781#section-3.3 | RFC 2781, section 3.3}
 */
const bytesOf: Readonly<
  Record<Exclude<EncoderClass, "decode-only">, (text: string) => Uint8Array>
> = {
  ascii: singleBytes,
  latin1: singleBytes,
  utf16: (text) => utf16Bytes(`\uFEFF${text}`, true),
  utf16be: (text) => utf16Bytes(text, false),
  utf16le: (text) => utf16Bytes(text, true),
  utf8: utf8Of,
};

/**
 * The declaration a document is written with in `label`, so the bytes always name the encoding
 * they are in. XML 1.0 section 4.3.3 lets a document leave its encoding undeclared only in UTF-8
 * ("an entity which begins with neither a Byte Order Mark nor an encoding declaration" is UTF-8)
 * and in UTF-16 behind its byte order mark, so an absent declaration or `encoding` is kept for
 * those labels; an `encoding` that names `label` as spelled is kept; every other declaration's
 * `encoding` becomes `label`, and a document with none gains a version 1.0 declaration naming it.
 *
 * @param declaration - The declaration the document carries.
 * @param label - The label the document is encoded in.
 * @param encoderClass - The label's encoder class.
 * @returns The declaration to write.
 * @see {@link https://www.w3.org/TR/2008/REC-xml-20081126/#charencoding | XML 1.0 (Fifth Edition), section 4.3.3}
 */
const labelled = (
  declaration: Option.Option<XmlDeclaration>,
  label: string,
  encoderClass: Exclude<EncoderClass, "decode-only">,
): Option.Option<XmlDeclaration> => {
  const undeclarable = encoderClass === "utf8" || encoderClass === "utf16";
  const encoding = Option.some(label);

  return Option.match(declaration, {
    onNone: () =>
      undeclarable
        ? Option.none()
        : Option.some({ encoding, standalone: Option.none(), version: "1.0" }),
    onSome: (held) =>
      Option.match(held.encoding, {
        onNone: () => undeclarable,
        onSome: (named) => named === label,
      })
        ? declaration
        : Option.some({ ...held, encoding }),
  });
};

/**
 * Encode a document in the label it is given, and never decide a fallback.
 *
 * The label's encoder class sets the form. `utf8` writes the text through `TextEncoder`, with no
 * byte order mark. `UTF-16` writes `FF FE` and the text little-endian, whatever byte order the
 * document was read in; `UTF-16LE` and `UTF-16BE` write the text in their own order with no mark,
 * each code unit through a `DataView`. `latin1` and `ascii` write each code point above the class's
 * threshold as a numeric character reference, where one is possible, and the text as single bytes.
 * The declaration is written naming the label wherever XML requires it to ({@link labelled}), since
 * the reader refuses bytes in another encoding than the one their declaration names.
 *
 * @param doc - The tree to encode.
 * @param label - The label to encode in, as `exportCharset` decided it at import.
 * @returns The bytes, or the writer's `WriteRefusal` for a rule of XML no text can write, or an
 *   `EncodeError`: `where: "label"` when the label has no encoder, which a wrong import decision
 *   must surface; otherwise the first construct, in document order, that holds a code point the
 *   label cannot carry and no reference can write.
 */
export const encode = (
  doc: XmlDocument,
  label: string,
): Effect.Effect<Uint8Array, WriteRefusal | EncodeError> => {
  const encoderClass = classify(label);
  if (encoderClass === "decode-only") {
    return Effect.fail(new EncodeError({ codePoint: 0, threshold: 0, where: "label" }));
  }

  return writeXml(
    { ...doc, declaration: labelled(doc.declaration, label, encoderClass) },
    threshold(encoderClass),
  ).pipe(
    Effect.map(bytesOf[encoderClass]),
  );
};
