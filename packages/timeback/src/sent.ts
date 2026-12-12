/**
 * A document a write sends as XML, read as beyond-qti-2 9d08345 read it before any store call
 * (src/routes/xml-body.ts `readXmlBody`, src/qti/xml/parse.ts `parse`, src/qti/xml/json-tree.ts
 * `toJsonTree`): the text without its leading XML declaration, which the write stores; its tree,
 * which the item's fields are read from; and that tree as the JSON `content` stored beside it, in
 * the shape xml2js 0.5.0 gave it. The one reader the bulk loader and the service's live writer
 * share. Its refusals are 400 `Malformed XML: <why>`, in upstream's order: a text over 10 MB; a
 * DOCTYPE or a processing-instruction target with a colon, found by one pass over the markup that
 * also rewrites sax's HTML entity names to character references; then the parse, read again
 * without C0 control characters when the first refuses a text holding some; then an element named
 * `_` or `_attributes`, which the JSON shape cannot hold.
 *
 * The parse is crust's (`@qti-pie/crust/read.ts`), not Bun.XML, which upstream ran under Bun: a
 * document both read is one tree, so every reply built from it is upstream's; a document the parse
 * refuses is refused by both, but where upstream quoted Bun.XML's or its own namespace check's
 * sentence, this read quotes crust's (QTI-service's gap X1).
 *
 * The text a write stores is the sent text with only its declaration cut: the entity rewrite and
 * the control characters' removal feed the parse alone, never the stored source.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Child, Element } from "@qti-pie/crust/tree.ts";
import { regex } from "arkregex";
import {
  Array as Arr,
  Effect,
  Number as Num,
  Option,
  Record as Rec,
  Schema,
  String as Str,
} from "effect";
import type { MetadataValue } from "#timeback/metadata.ts";
import { saxEntityCodePoints } from "#timeback/sax-entities.ts";

/**
 * QTI 3.0.1's namespace.
 */
const QTI_NAMESPACE = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The namespace AlphaTest's Edulastic import wrote, which upstream's parse read as QTI 3.0.1's.
 */
const OLD_QTI_NAMESPACE = "http://www.imsglobal.org/xsd/imsqti_v3p0";

/**
 * The most UTF-8 bytes a sent document may hold.
 *
 * @limitKind published
 * @owner beyond-qti-2's XML parse, whose refusal this read keeps
 * @unit bytes of the document's UTF-8 text, its declaration cut
 * @scope each document a write sends
 * @constraint configurable default
 * @source https://github.com/alpha-holdings/beyond-qti-2/blob/9d08345/src/qti/xml/parse.ts#L30
 * @quote const MAX_BYTES = 10 * 1024 * 1024;
 * @verified 2026-12-11
 */
const MAX_BYTES = 10 * 1024 * 1024;

/**
 * How many UTF-16 code units of a name a refusal quotes.
 *
 * @limitKind published
 * @owner beyond-qti-2's XML parse, whose sentences this read keeps
 * @unit UTF-16 code units
 * @scope each name a refusal quotes
 * @constraint configurable default
 * @source https://github.com/alpha-holdings/beyond-qti-2/blob/9d08345/src/qti/xml/parse.ts#L49
 * @quote const QUOTED = 100;
 * @verified 2026-12-11
 */
const QUOTED = 100;

/**
 * Upstream's sentence for a document deeper than its parse reads, 256 elements.
 */
const TOO_DEEP = "The document nests elements more than 256 deep";

/**
 * The XML declaration and the white space around it, as upstream cut it (any case of `xml`,
 * spanning lines).
 */
const DECLARATION = regex("^\\s*<\\?xml(?=[\\s?])[\\s\\S]*?\\?>\\s*", "i");

/**
 * The C0 control characters XML 1.0 §2.2 excludes, which upstream's second read drops.
 */
const CONTROL_CHARACTERS = regex("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]", "g");

/**
 * Text that is only white space, as JavaScript's `\s` reads it.
 */
const BLANK = regex("^\\s*$");

/**
 * Sax's HTML entity names, XML's five aside, each to its code point: the names upstream's pass
 * rewrote.
 */
const HTML_NAMES: ReadonlyMap<string, number> = new Map(
  Arr.filter(
    Rec.toEntries(saxEntityCodePoints),
    ([name]) => !Arr.contains(["amp", "lt", "gt", "quot", "apos"], name),
  ),
);

/**
 * A document a write sent, read: the text it stores, its tree, and that tree as its JSON
 * `content`.
 */
export type SentXml = Readonly<{ text: string; root: Element; content: MetadataValue }>;

/**
 * One problem inside an otherwise well-formed write, as upstream's problem body lists it: its
 * sentence, and where it is (RFC 6901 as a URI fragment), at its first place when it repeats
 * across a list's entries.
 */
export const RefusalProblem = Schema.Struct({
  detail: Schema.String,
  pointer: Schema.optionalKey(Schema.String),
});

/**
 * A document a write sent that Timeback refuses, as beyond-qti-2 9d08345 refused it: the HTTP
 * status upstream answered, its sentence (`detail`) and the problems a validation found
 * (`errors`), each as upstream wrote it, so the service answers the write with them unchanged.
 * Nothing of the write is stored.
 */
export class DocumentRefused extends Schema.TaggedError<DocumentRefused>()("DocumentRefused", {
  detail: Schema.String,
  errors: RefusalProblem.pipe(Schema.Array, Schema.optionalKey),
  status: Schema.Literal(400),
}) {
  /**
   * The refusal's status and upstream's sentence, its problems after it, and the repair.
   */
  override get message(): string {
    const problems =
      this.errors === undefined
        ? ""
        : ` (${Arr.join(
            Arr.map(this.errors, (error) =>
              error.pointer === undefined ? error.detail : `${error.pointer}: ${error.detail}`,
            ),
            "; ",
          )})`;

    return `Timeback refused the document the write sent, HTTP ${String(this.status)}: ${this.detail}${problems}. Repair the document and send the write again; nothing of it was stored.`;
  }
}

/**
 * A document upstream's parse refused, and why, in its sentence.
 */
class XmlUnread extends Schema.TaggedError<XmlUnread>()("XmlUnread", {
  why: Schema.String,
}) {
  /**
   * Upstream's sentence, and the repair.
   */
  override get message(): string {
    return `The sent document does not read as XML: ${this.why}. Send a well-formed document.`;
  }
}

/**
 * Build the 400 of a sent document that does not read, with upstream's prefix.
 *
 * @param why - Upstream's sentence for why the document does not read.
 * @returns The refusal.
 */
const malformed = (why: string): DocumentRefused =>
  DocumentRefused.make({ detail: `Malformed XML: ${why}`, status: 400 });

/**
 * Cut a name a refusal quotes to its first {@link QUOTED} code units and `...` when longer, no
 * surrogate half kept.
 *
 * @param text - The name.
 * @returns The name as the refusal quotes it.
 */
const bounded = (text: string): string => {
  if (text.length <= QUOTED) {
    return text;
  }
  const highSurrogate = Option.exists(
    Str.charCodeAt(QUOTED - 1)(text),
    Num.between({ maximum: 0xdbff, minimum: 0xd800 }),
  );
  const end = highSurrogate ? QUOTED - 1 : QUOTED;
  return `${Str.slice(0, end)(text)}...`;
};

/**
 * Cut a leading XML declaration and the white space around it from a text, as upstream did before
 * it stored a sent document.
 *
 * @param xml - The text sent.
 * @returns The text without its declaration.
 */
export const withoutDeclaration = (xml: string): string => Str.replace(DECLARATION, "")(xml);

/**
 * The comparison text of a sent document: the text without its XML declaration, what upstream
 * stored as `raw_xml` and compared a PUT's document with, so a PUT whose comparison text is its
 * key's current version's stores nothing new, and a declaration alone is no change, on either side.
 *
 * @param sent - The document as its writer sent it (T0's `raw_xml` for a loaded version).
 * @returns Its comparison text.
 * @source https://github.com/alpha-holdings/beyond-qti-2/blob/9d08345/src/routes/xml-body.ts#L22
 * @source https://github.com/alpha-holdings/beyond-qti-2/blob/9d08345/src/db/document-store.ts#L719
 */
export const comparisonTextOf = (sent: string): string => withoutDeclaration(sent);

/**
 * What a write passes for its version's sent digest (`VersionSent.sent`, which PostgreSQL computes
 * in the write from it): the canonical padded base64 of the comparison text's UTF-8, so a text in
 * no NFC, which grizzle refuses as a text parameter, travels whole. A lone surrogate is written as
 * U+FFFD, as every UTF-8 encoder writes it, so the key is of the bytes the write sends.
 *
 * @param sent - The document as its writer sent it.
 * @returns The base64 of its comparison text's UTF-8.
 */
export const sentKeyOf = (sent: string): string =>
  Buffer.from(new TextEncoder().encode(comparisonTextOf(sent))).toString("base64");

/**
 * A sent document's digest as its version holds it (`VersionSent.sent`, `documentOf`'s `sent`):
 * the SHA-256 of its comparison text's UTF-8, which a PUT's route computes and compares with its
 * key's current version's before it converts anything (QTI-service's ruling K, 2026-12-12).
 *
 * @param sent - The document as its writer sent it.
 * @returns Its digest.
 */
export const sentDigestOf = (sent: string): g.Sha256 =>
  g.Sha256.ofBytes(new TextEncoder().encode(comparisonTextOf(sent)));

/**
 * An ASCII letter.
 */
const LETTER = regex("[A-Za-z]");

/**
 * An ASCII letter or digit.
 */
const LETTER_OR_DIGIT = regex("[A-Za-z0-9]");

/**
 * Read the character at `at`.
 *
 * @param text - The text.
 * @param at - The UTF-16 index.
 * @returns The character, `""` past the end.
 */
const charAt = (text: string, at: number): string =>
  Option.getOrElse(Str.charAt(at)(text), () => "");

/**
 * Find the first place from `from` where `needle` starts.
 *
 * @param text - The text searched.
 * @param needle - What is sought.
 * @param from - Where the search starts.
 * @returns Where the needle starts, or the text's length where it does not.
 */
const findFrom = (text: string, needle: string, from: number): number => {
  let at = from;
  while (at < text.length && !Str.startsWith(needle, at)(text)) {
    at += 1;
  }
  return at;
};

/**
 * Read the entity name of a reference `&name;` at `at`: a letter, then letters or digits.
 *
 * @param xml - The markup.
 * @param at - Where the `&` stands.
 * @returns The name, or `""` where none stands.
 */
const entityNameAt = (xml: string, at: number): string => {
  if (!LETTER.test(charAt(xml, at + 1))) {
    return "";
  }
  let end = at + 2;
  while (LETTER_OR_DIGIT.test(charAt(xml, end))) {
    end += 1;
  }
  return charAt(xml, end) === ";" ? Str.slice(at + 1, end)(xml) : "";
};

/**
 * Tell whether `&` at `at` opens a character reference or one of XML's five references, which need
 * no name read.
 *
 * @param xml - The markup.
 * @param at - Where the `&` stands.
 * @returns Whether it does.
 */
const isXmlReference = (xml: string, at: number): boolean =>
  Arr.some(["&#", "&amp;", "&lt;", "&gt;", "&quot;", "&apos;"], (reference) =>
    Str.startsWith(reference, at)(xml),
  );

/**
 * The characters that end a processing instruction's target.
 */
const TARGET_ENDS = ["\t", "\n", "\r", " ", "?"] as const;

/**
 * Read a processing instruction's target from `from`: everything before white space or `?`.
 *
 * @param xml - The markup.
 * @param from - Where the target starts.
 * @returns The target.
 */
const targetAt = (xml: string, from: number): string => {
  let end = from;
  while (end < xml.length && !Arr.contains(TARGET_ENDS, charAt(xml, end))) {
    end += 1;
  }
  return Str.slice(from, end)(xml);
};

/**
 * Pass over the markup once, as upstream's `scanMarkup` did: outside comments, CDATA sections and
 * processing instructions, each of sax's HTML entity names becomes a character reference and a
 * DOCTYPE is refused; a processing-instruction target with a colon is refused wherever it stands.
 * Each opener is met in text order, and an unterminated one takes the rest of the text.
 *
 * @param xml - The text, its declaration cut.
 * @returns The text the parse reads, or {@link XmlUnread}.
 */
const scanned = Effect.fnUntraced(function* scanned(xml: string) {
  const end = xml.length;
  const past = (needle: string, from: number): number => {
    const found = findFrom(xml, needle, from);
    return found === end ? end : found + needle.length;
  };
  let text = "";
  let copied = 0;
  let at = 0;
  while (at < end) {
    if (Str.startsWith("<!--", at)(xml)) {
      at = past("-->", at + 4);
    } else if (Str.startsWith("<![CDATA[", at)(xml)) {
      at = past("]]>", at + 9);
    } else if (Str.startsWith("<!DOCTYPE", at)(xml)) {
      return yield* XmlUnread.make({
        why: "The document has a DOCTYPE declaration, which is not allowed",
      });
    } else if (Str.startsWith("<!", at)(xml)) {
      at += 2;
    } else if (Str.startsWith("<?", at)(xml)) {
      const target = targetAt(xml, at + 2);
      if (Str.includes(":")(target)) {
        return yield* XmlUnread.make({
          why: `The processing instruction target '${bounded(target)}' contains a colon`,
        });
      }
      at = past("?>", at + 2);
    } else if (charAt(xml, at) === "&") {
      const name = isXmlReference(xml, at) ? "" : entityNameAt(xml, at);
      const codePoint = HTML_NAMES.get(name);
      if (codePoint === undefined) {
        at += 1;
      } else {
        text += `${Str.slice(copied, at)(xml)}&#${String(codePoint)};`;
        copied = at + name.length + 2;
        at = copied;
      }
    } else {
      at += 1;
    }
  }
  return copied === 0 ? xml : text + Str.slice(copied)(xml);
});

/**
 * Pass over the markup, then parse what it gives with crust, its refusal as upstream's sentence.
 *
 * @param xml - The text, its declaration cut.
 * @returns The document's root, or {@link XmlUnread}.
 */
const readOnce = Effect.fnUntraced(function* readOnce(xml: string) {
  const text = yield* scanned(xml);
  const document = yield* readXml(new TextEncoder().encode(text)).pipe(
    Effect.mapError((refusal) =>
      refusal._tag === "ReaderRefusal"
        ? XmlUnread.make({ why: refusal.rule === "element-depth" ? TOO_DEEP : refusal.detail })
        : XmlUnread.make({ why: refusal.message }),
    ),
  );
  return document.root;
});

/**
 * Join every text run directly in an element, CDATA sections among them.
 *
 * @param element - The element.
 * @returns Its own text.
 */
const ownText = (element: Element): string =>
  Arr.join(
    Arr.flatMap(element.children, (child) => (child.kind === "text" ? [child.value] : [])),
    "",
  );

/**
 * List the child elements of an element.
 *
 * @param element - The element.
 * @returns Its child elements, in document order.
 */
export const childElements = (element: Element): readonly Element[] =>
  Arr.filter(element.children, (child: Child): child is Element => child.kind === "element");

/**
 * Tell whether a JSON value is a list.
 *
 * @param value - The value.
 * @returns Whether it is a list.
 */
export const isJsonList = (value: MetadataValue | undefined): value is readonly MetadataValue[] =>
  Arr.isArray(value);

/**
 * Build one element's value in the stored `content`'s shape (upstream's `value`): its trimmed text
 * when it holds only text, its white space when it holds nothing, else an object of its text under
 * `_`, its attributes under `_attributes` and each child element under its name as written, a
 * repeated name gathering its values in a list.
 *
 * @param element - The element.
 * @returns Its value, or the 400 of a child named `_` or `_attributes`.
 */
const valueOf = (element: Element): Effect.Effect<MetadataValue, DocumentRefused> =>
  Effect.gen(function* valueOfElement() {
    const text = ownText(element);
    const hasText = !BLANK.test(text);
    const members: (readonly [string, MetadataValue])[] = [];
    if (hasText) {
      members.push(["_", Str.trim(text)]);
    }
    if (element.attributes.length > 0) {
      members.push([
        "_attributes",
        Rec.fromEntries(
          Arr.map(element.attributes, (attribute) => [attribute.qname, attribute.value] as const),
        ),
      ]);
    }
    for (const child of childElements(element)) {
      if (child.qname === "_" || child.qname === "_attributes") {
        return yield* malformed(`An element named '${child.qname}' cannot be stored as content`);
      }
      const childValue = yield* valueOf(child);
      const earlier = Arr.findFirstIndex(members, ([name]) => name === child.qname);
      if (Option.isNone(earlier)) {
        members.push([child.qname, childValue]);
      } else {
        const [, held] = members[earlier.value] ?? [child.qname, null];
        const gathered: readonly MetadataValue[] = isJsonList(held)
          ? [...held, childValue]
          : [held, childValue];
        members[earlier.value] = [child.qname, gathered];
      }
    }
    if (hasText && members.length === 1) {
      return Str.trim(text);
    }
    if (members.length === 0) {
      return text;
    }
    return Rec.fromEntries(members);
  });

/**
 * Build a document's stored `content`: `{ <root name>: <root's value> }`, as xml2js 0.5.0 shaped
 * it.
 *
 * @param root - The document's root.
 * @returns The content, or the 400 of an element named `_` or `_attributes`.
 */
export const contentOf = Effect.fn("timeback.sent.contentOf")(function* contentOf(root: Element) {
  const value = yield* valueOf(root);
  return { [root.qname]: value } satisfies MetadataValue;
});

/**
 * Read a document's tree as upstream's parse read it: its size held to 10 MB, its markup passed and
 * parsed, again without C0 control characters where the first read refused a text holding some.
 *
 * @param text - The document's text, its declaration cut.
 * @returns Its root, or {@link XmlUnread} with upstream's sentence.
 */
export const readTree = Effect.fn("timeback.sent.readTree")(function* readTree(text: string) {
  if (text.length * 3 > MAX_BYTES) {
    const bytes = new TextEncoder().encode(text).length;
    if (bytes > MAX_BYTES) {
      return yield* XmlUnread.make({
        why: `The document is ${String(bytes)} bytes, over the 10 MB limit`,
      });
    }
  }
  return yield* readOnce(text).pipe(
    Effect.catch((refused) => {
      const withoutControls = Str.replace(CONTROL_CHARACTERS, "")(text);
      return withoutControls.length === text.length
        ? Effect.fail(refused)
        : readOnce(withoutControls);
    }),
  );
});

/**
 * Read a sent document: its declaration cut, its tree read, and its tree as its JSON `content`.
 *
 * @param xml - The text the write sent.
 * @returns The text a version stores, its root and its content, or the 400 upstream answered.
 */
export const readSentXml = Effect.fn("timeback.sent.readSentXml")(function* readSentXml(
  xml: string,
) {
  const text = withoutDeclaration(xml);
  const root = yield* readTree(text).pipe(Effect.mapError((unread) => malformed(unread.why)));
  const content = yield* contentOf(root);
  return { content, root, text } satisfies SentXml;
});

/**
 * Tell whether an element is the QTI element `local` names, in QTI 3.0.1's namespace or the old one
 * read as it.
 *
 * @param element - The element.
 * @param local - The QTI element's local name.
 * @returns Whether it is.
 */
export const isQti = (element: Element, local: string): boolean =>
  element.local === local &&
  (element.namespace === QTI_NAMESPACE || element.namespace === OLD_QTI_NAMESPACE);

/**
 * Read an element's attribute by its name as written.
 *
 * @param element - The element.
 * @param qname - The attribute's name as written.
 * @returns Its value, none where the element has none.
 */
export const attributeOf = (element: Element, qname: string): Option.Option<string> =>
  Option.map(
    Arr.findFirst(element.attributes, (attribute) => attribute.qname === qname),
    (attribute) => attribute.value,
  );

/**
 * List every element of a tree.
 *
 * @param root - The tree's root.
 * @returns Every element, the root first, in document order.
 */
export const elementsOf = (root: Element): readonly Element[] => {
  const found: Element[] = [];
  const pending: Element[] = [root];
  for (let element = pending.pop(); element !== undefined; element = pending.pop()) {
    found.push(element);
    const children = childElements(element);
    for (let at = children.length - 1; at >= 0; at -= 1) {
      const child = children[at];
      if (child !== undefined) {
        pending.push(child);
      }
    }
  }
  return found;
};
