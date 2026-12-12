/**
 * Beyond-qti-2 9d08345's own `namedBy` (`src/routes/document-version.ts`: the title a `?version=N`
 * read answers, `parse(withoutDeclaration(text)).root.attributes.title ?? ""`) over synthetic
 * stored stimulus sources, recorded by running upstream's parse under Bun 1.4.4, its pinned
 * `bun-types` (lane HIST-CONTENT, 2026-12-12): twenty titles (entity references, HTML entity names
 * upstream's parse rewrites, character references, white space that attribute-value normalization
 * folds, an absent and an empty title), each stored four ways: bare, after an XML declaration,
 * after one ended by CR LF, and with a whole document, its `<?xml ?>` declaration with it, pasted
 * into the body, which upstream's parse refuses (its read answered 500). No 1EdTech or TimeBack
 * content.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * Upstream's answer: the title it read, or the sentence its parse threw.
 */
export type RecordedNamed = { readonly title: string } | { readonly refused: string };

/**
 * A recorded stored source and upstream's answer.
 */
export interface RecordedNamedCase {
  readonly answer: RecordedNamed;
  readonly sent: string;
}

/**
 * Every recorded case, in the recorder's order.
 */
export const recordedNamed = dictionary<RecordedNamedCase>([
  {
    answer: { title: "Plain title" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s0" title="Plain title"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Plain title" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s0" title="Plain title"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Plain title" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s0" title="Plain title"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s0" title="Plain title"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i0"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s1" title=""><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s1" title=""><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s1" title=""><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s1" title=""><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i1"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s2"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s2"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s2"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s2"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i2"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Tom & Jerry" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s3" title="Tom &amp; Jerry"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Tom & Jerry" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s3" title="Tom &amp; Jerry"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Tom & Jerry" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s3" title="Tom &amp; Jerry"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s3" title="Tom &amp; Jerry"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i3"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "<b>bold</b>" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s4" title="&lt;b&gt;bold&lt;/b&gt;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "<b>bold</b>" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s4" title="&lt;b&gt;bold&lt;/b&gt;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "<b>bold</b>" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s4" title="&lt;b&gt;bold&lt;/b&gt;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s4" title="&lt;b&gt;bold&lt;/b&gt;"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i4"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "café" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s5" title="caf&#233;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "café" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s5" title="caf&#233;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "café" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s5" title="caf&#233;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s5" title="caf&#233;"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i5"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "smile 😀" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s6" title="smile &#x1F600;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "smile 😀" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s6" title="smile &#x1F600;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "smile 😀" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s6" title="smile &#x1F600;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s6" title="smile &#x1F600;"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i6"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "café — menu" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s7" title="caf&eacute; &mdash; menu"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "café — menu" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s7" title="caf&eacute; &mdash; menu"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "café — menu" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s7" title="caf&eacute; &mdash; menu"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s7" title="caf&eacute; &mdash; menu"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i7"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "a b" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s8" title="a&nbsp;b"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "a b" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s8" title="a&nbsp;b"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "a b" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s8" title="a&nbsp;b"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s8" title="a&nbsp;b"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i8"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "tab here" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s9" title="tab\there"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "tab here" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s9" title="tab\there"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "tab here" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s9" title="tab\there"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s9" title="tab\there"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i9"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "line break" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s10" title="line\nbreak"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "line break" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s10" title="line\nbreak"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "line break" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s10" title="line\nbreak"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s10" title="line\nbreak"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i10"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "cr lf" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s11" title="cr\r\nlf"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "cr lf" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s11" title="cr\r\nlf"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "cr lf" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s11" title="cr\r\nlf"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s11" title="cr\r\nlf"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i11"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "  padded  " },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s12" title="  padded  "><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "  padded  " },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s12" title="  padded  "><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "  padded  " },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s12" title="  padded  "><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s12" title="  padded  "><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i12"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: 'say "hi" it\'s' },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s13" title="say &quot;hi&quot; it&apos;s"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: 'say "hi" it\'s' },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s13" title="say &quot;hi&quot; it&apos;s"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: 'say "hi" it\'s' },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s13" title="say &quot;hi&quot; it&apos;s"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s13" title="say &quot;hi&quot; it&apos;s"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i13"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "char ref \n newline" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s14" title="char ref &#10; newline"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "char ref \n newline" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s14" title="char ref &#10; newline"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "char ref \n newline" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s14" title="char ref &#10; newline"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s14" title="char ref &#10; newline"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i14"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "from Starfishby Akemi" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s15" title="from Starfishby Akemi"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "from Starfishby Akemi" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s15" title="from Starfishby Akemi"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "from Starfishby Akemi" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s15" title="from Starfishby Akemi"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s15" title="from Starfishby Akemi"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i15"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "x © y" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s16" title="x &copy; y"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "x © y" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s16" title="x &copy; y"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "x © y" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s16" title="x &copy; y"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s16" title="x &copy; y"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i16"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Ω and 漢字" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s17" title="Ω and 漢字"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Ω and 漢字" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s17" title="Ω and 漢字"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "Ω and 漢字" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s17" title="Ω and 漢字"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s17" title="Ω and 漢字"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i17"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "&amp;" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s18" title="&amp;amp;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "&amp;" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s18" title="&amp;amp;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "&amp;" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s18" title="&amp;amp;"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s18" title="&amp;amp;"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i18"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "q's" },
    sent: '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s19" title="q\'s"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "q's" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s19" title="q\'s"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: { title: "q's" },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\r\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s19" title="q\'s"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus>',
  },
  {
    answer: {
      refused:
        "XmlParseError: XML Parse error: '<?xml' is reserved for the XML declaration, which is only allowed at the very start of the document",
    },
    sent: '<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s19" title="q\'s"><qti-stimulus-body><?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i19"><qti-stimulus-body><p>Text</p></qti-stimulus-body></qti-assessment-stimulus></qti-stimulus-body></qti-assessment-stimulus>',
  },
]);
