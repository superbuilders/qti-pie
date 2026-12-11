/**
 * The writer: a tree to its XML text in one walk.
 *
 * The cost of a write is bounded by one pass over the text it writes: each node is visited once,
 * on a stack of its own, each character of a text run or an attribute value is read once, and
 * every run of characters written as themselves is appended as one slice of the value that holds
 * it, so the text is built once in document order. The same pass reads each character for the
 * rules no text can write ({@link Sink.broken}); `refusalIn` of `#crust/charset.ts` then names
 * the first one only for a document that breaks one.
 *
 * @module
 */
import { regex } from "arkregex";
import { Effect, Option, Result } from "effect";
import { breaksMiscRule, isXmlCharacter, refusalIn, unwritableIn } from "#crust/charset.ts";
import type { Threshold } from "#crust/charset.ts";
import type { WriteRefusal, EncodeError } from "#crust/errors.ts";
import {
  characterReference,
  isPrintableAscii,
  miscMarkup,
  watchedAttributeValue,
} from "#crust/markup.ts";
import type { Watch } from "#crust/markup.ts";
import type { Element, Misc, XmlDocument, XmlDeclaration } from "#crust/tree.ts";

/**
 * A render under way: what it has seen ({@link Watch}), and the last two code units of the plain
 * text written just before, `NaN` where anything else came before.
 */
interface Render extends Watch {
  last: number;
  previous: number;
}

/**
 * End the plain content a render has written: what comes next is no continuation of a text run.
 *
 * @param render - The render.
 */
const endContent = (render: Render): void => {
  render.last = Number.NaN;
  render.previous = Number.NaN;
};

/**
 * The code unit `back` (1 or 2) units before `index` in the plain content that goes on with
 * `value`, `NaN` before the content's start.
 */
const unitBefore = (render: Render, value: string, index: number, back: 1 | 2): number => {
  if (index >= back) {
    return value.charCodeAt(index - back);
  }

  return index - back === -1 ? render.last : render.previous;
};

/**
 * Tell whether a code unit of a plain text run is written as itself whatever came before it: TAB,
 * LF and printable ASCII other than `&`, `<` and `>`, each inside `Char` and at or below every
 * encoder's threshold.
 *
 * @param unit - The code unit.
 * @returns True when the unit is copied as it stands.
 */
const isPlainText = (unit: number): boolean =>
  isPrintableAscii(unit)
    ? unit !== 0x26 && unit !== 0x3c && unit !== 0x3e
    : unit === 0x09 || unit === 0x0a;

/**
 * The first character of a plain text run the escaper must look at: `&`, `<`, `>`, a C0 control
 * other than TAB and LF, or any code point from U+007F on, a lone surrogate included. Every other
 * character is written as itself ({@link isPlainText}), so a run's text up to the first match is
 * copied unread.
 */
const TEXT_ATTENTION = regex.as(String.raw`[&<>\u{0}-\u{8}\u{b}-\u{1f}\u{7f}-\u{10ffff}]`, "u");

/**
 * The first character of a CDATA run the writer must look at: a C0 control other than TAB and LF,
 * CR among them, or any code point from U+007F on, a lone surrogate included.
 */
const CDATA_ATTENTION = regex.as(String.raw`[\u{0}-\u{8}\u{b}-\u{1f}\u{7f}-\u{10ffff}]`, "u");

/**
 * Escape a plain text run: `&`, `<`, the `>` that ends `]]>`, and CR; code points above `threshold`
 * become character references; a character outside `Char` sets {@link Watch.broken}. The last two
 * code units of the content written so far become the run's. One native search finds the first
 * character that needs a look ({@link TEXT_ATTENTION}), so a run with none is returned as it
 * stands, and one pass over the code units goes on from there.
 *
 * XML 1.0 section 2.4 has a `>` escaped "when it appears in the string "]]>" in content", a string
 * the content's characters make whatever text runs hold them, so a `>` that opens a run is escaped
 * after a plain run that ends `]]` ({@link Render.last}, {@link Render.previous}).
 *
 * @param render - The render.
 * @param value - The run's text.
 * @param threshold - The highest code point the run writes as itself.
 * @returns The run's markup, `value` itself when nothing in it is escaped.
 * @see {@link https://www.w3.org/TR/2008/REC-xml-20081126/#syntax | XML 1.0 (Fifth Edition), section 2.4}
 */
const escapeText = (render: Render, value: string, threshold: number): string => {
  const first = value.search(TEXT_ATTENTION);
  const escaped = first === -1 ? value : escapedFrom(render, value, first, threshold);
  if (value.length >= 2) {
    render.previous = value.charCodeAt(value.length - 2);
    render.last = value.charCodeAt(value.length - 1);
  } else if (value.length === 1) {
    render.previous = render.last;
    render.last = value.charCodeAt(0);
  }

  return escaped;
};

/**
 * {@link escapeText} from the first code unit that needs a look.
 *
 * @param render - The render, its last two code units still the content's before `value`.
 * @param value - The run's text.
 * @param first - The first code unit of `value` {@link TEXT_ATTENTION} finds.
 * @param threshold - The highest code point the run writes as itself.
 * @returns The run's markup.
 */
const escapedFrom = (render: Render, value: string, first: number, threshold: number): string => {
  let escaped = "";
  let start = 0;
  let index = first;
  while (index < value.length) {
    const unit = value.charCodeAt(index);
    if (isPlainText(unit)) {
      index += 1;
      continue;
    }

    const point = value.codePointAt(index) ?? unit;
    const width = point > 0xff_ff ? 2 : 1;
    if (!isXmlCharacter(point)) {
      render.broken = true;
    }

    let replacement: string | undefined;
    if (point > threshold) {
      replacement = characterReference(point);
    } else if (unit === 0x26) {
      replacement = "&amp;";
    } else if (unit === 0x3c) {
      replacement = "&lt;";
    } else if (
      unit === 0x3e &&
      unitBefore(render, value, index, 1) === 0x5d &&
      unitBefore(render, value, index, 2) === 0x5d
    ) {
      replacement = "&gt;";
    } else if (unit === 0x0d) {
      replacement = "&#xD;";
    }

    if (replacement !== undefined) {
      escaped += value.slice(start, index) + replacement;
      start = index + width;
    }

    index += width;
  }

  return start === 0 ? value : escaped + value.slice(start);
};

/**
 * One CDATA section; a `]]>` inside it is split across two sections so the section does not end
 * early.
 */
const section = (value: string): string =>
  `<![CDATA[${value.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

/**
 * Write a CDATA run. A section cannot hold a character reference, so each code point above
 * `threshold`, and each CR (a re-read turns a raw CR into a line feed, XML 1.0 section 2.11),
 * closes the section, is written as a reference, and the section reopens after it; an empty
 * section is omitted, except that a run with no characters is still one empty section. A
 * character outside `Char` sets {@link Watch.broken}, and the run ends the plain content before it.
 *
 * @param render - The render.
 * @param value - The run's text.
 * @param threshold - The highest code point the run writes as itself.
 * @returns The run's markup.
 */
const renderCdata = (render: Render, value: string, threshold: number): string => {
  endContent(render);
  const first = value.search(CDATA_ATTENTION);
  if (first === -1) {
    return section(value);
  }

  let rendered = "";
  let start = 0;
  let index = first;
  while (index < value.length) {
    const unit = value.charCodeAt(index);
    if (isPrintableAscii(unit) || unit === 0x09 || unit === 0x0a) {
      index += 1;
      continue;
    }

    const point = value.codePointAt(index) ?? unit;
    const width = point > 0xff_ff ? 2 : 1;
    if (!isXmlCharacter(point)) {
      render.broken = true;
    }

    if (point > threshold || unit === 0x0d) {
      if (index > start) {
        rendered += section(value.slice(start, index));
      }

      rendered += characterReference(point);
      start = index + width;
    }

    index += width;
  }

  return start < value.length || rendered === ""
    ? rendered + section(value.slice(start))
    : rendered;
};

/**
 * Write a comment or a processing instruction, noting one its production rules out, and ending
 * the plain content before it.
 *
 * @param render - The render.
 * @param misc - The comment or instruction.
 * @returns Its markup.
 */
const renderMisc = (render: Render, misc: Misc): string => {
  endContent(render);
  if (breaksMiscRule(misc)) {
    render.broken = true;
  }

  return miscMarkup(misc);
};

/**
 * Write an element's start tag with its attributes in stored order, each led by a space, as `<x/>`
 * when it has no children, ending the plain content before it.
 *
 * @param render - The render.
 * @param element - The element.
 * @param threshold - The highest code point an attribute value writes as itself.
 * @returns The tag.
 */
const renderStartTag = (render: Render, element: Element, threshold: number): string => {
  endContent(render);
  let tag = `<${element.qname}`;
  for (const attribute of element.attributes) {
    tag += ` ${attribute.qname}="${watchedAttributeValue(render, attribute, threshold)}"`;
  }

  return element.children.length === 0 ? `${tag}/>` : `${tag}>`;
};

/**
 * Write an element and everything below it, in document order, on a stack of the open elements,
 * each with the index of its next child, so a tree of any depth or width renders without recursion;
 * an element with children closes with its end tag, one without has none.
 *
 * Adjacent plain text runs are one stretch of content, so each run is escaped knowing the last two
 * code units of the plain run just before it ({@link escapeText}).
 *
 * @param render - The render.
 * @param root - The element to render.
 * @param threshold - The highest code point a text run or an attribute value writes as itself.
 * @returns The element's markup.
 */
const renderElement = (render: Render, root: Element, threshold: number): string => {
  let text = renderStartTag(render, root, threshold);
  if (root.children.length === 0) {
    return text;
  }

  const open: { readonly element: Element; next: number }[] = [{ element: root, next: 0 }];
  for (let frame = open.at(-1); frame !== undefined; frame = open.at(-1)) {
    const child = frame.element.children[frame.next];
    if (child === undefined) {
      endContent(render);
      text += `</${frame.element.qname}>`;
      open.pop();
      continue;
    }

    frame.next += 1;
    switch (child.kind) {
      case "element": {
        text += renderStartTag(render, child, threshold);
        if (child.children.length > 0) {
          open.push({ element: child, next: 0 });
        }

        break;
      }
      case "text": {
        text += child.cdata
          ? renderCdata(render, child.value, threshold)
          : escapeText(render, child.value, threshold);
        break;
      }
      case "entityRef": {
        endContent(render);
        text += `&${child.name};`;
        break;
      }
      case "comment":
      case "pi": {
        text += renderMisc(render, child);
        break;
      }
    }
  }

  return text;
};

/**
 * Render the XML declaration with only the pseudo-attributes it has, in the order version,
 * encoding, standalone.
 */
const renderDeclaration = (declaration: XmlDeclaration): string => {
  const encoding = Option.match(declaration.encoding, {
    onNone: () => "",
    onSome: (value) => ` encoding="${value}"`,
  });
  const standalone = Option.match(declaration.standalone, {
    onNone: () => "",
    onSome: (value) => ` standalone="${value}"`,
  });

  return `<?xml version="${declaration.version}"${encoding}${standalone}?>`;
};

/**
 * The XML text of a document, and whether the tree breaks a rule of XML 1.0 no text can write,
 * which `refusalIn` then names.
 */
interface Rendered extends Watch {
  readonly text: string;
}

/**
 * Render a document in one walk: the declaration, the prolog, the root and the epilog, each prolog
 * item followed by a newline and each epilog item preceded by one; the doctype as its stored text.
 *
 * @param doc - The tree to render.
 * @param threshold - The highest code point a text run or an attribute value writes as itself: a
 *   {@link Threshold}, or `Number.POSITIVE_INFINITY` for every one. Each escaper copies a run of
 *   printable ASCII unread, which every one of them carries.
 * @returns The XML text, and whether the tree breaks a rule no text can write.
 */
const renderDocument = (doc: XmlDocument, threshold: number): Rendered => {
  const render: Render = { broken: false, last: Number.NaN, previous: Number.NaN };
  let text = Option.match(doc.declaration, {
    onNone: () => "",
    onSome: (value) => `${renderDeclaration(value)}\n`,
  });
  for (const node of doc.prolog) {
    text += `${node.kind === "doctype" ? node.text : renderMisc(render, node)}\n`;
  }

  text += renderElement(render, doc.root, threshold);
  for (const misc of doc.epilog) {
    text += `\n${renderMisc(render, misc)}`;
  }

  return { broken: render.broken, text };
};

/**
 * Name the refusal of a render that broke a rule: the first one `refusalIn` finds, in its order.
 *
 * @param doc - The tree the render was given.
 * @returns The refusal.
 */
const refusalOf = (doc: XmlDocument): WriteRefusal =>
  Option.getOrThrowWith(
    refusalIn(doc),
    () => new Error("the writer's render saw a broken rule that refusalIn does not find"),
  );

/**
 * Serialize a document with every character written as itself: the declaration as stored, the
 * prolog in its order, the doctype's text as stored among its comments and processing
 * instructions, then the root and the epilog, each prolog item followed by a newline and each
 * epilog item preceded by one. A CR in a text run or a CDATA run is written `&#xD;` (a CDATA run is
 * closed around it), so a re-read keeps it.
 *
 * With no encoder threshold every code point XML allows has a place, so the text is written unless
 * the tree breaks a rule of XML 1.0 no text can write ({@link refusalIn}): a character outside
 * `Char`, or a comment or an instruction its production rules out; a host that carries it in a
 * narrower encoding writes through {@link writeXml} with that encoder's threshold.
 *
 * @param doc - The tree to serialize.
 * @returns The XML text, or the `WriteRefusal` naming the first such rule and its place.
 */
export const writeXmlText = (doc: XmlDocument): Result.Result<string, WriteRefusal> => {
  const rendered = renderDocument(doc, Number.POSITIVE_INFINITY);

  return rendered.broken ? Result.fail(refusalOf(doc)) : Result.succeed(rendered.text);
};

/**
 * Serialize a document as {@link writeXmlText} does, for the encoder that will carry the string.
 *
 * With no threshold every character is written as itself, and the text is {@link writeXmlText}'s.
 * With one, a code point above it in a text run or an attribute value becomes a numeric character
 * reference (a CDATA run is closed around it), and one anywhere else, the doctype text included,
 * cannot be written, because no reference can carry it there.
 *
 * @param doc - The tree to serialize.
 * @param threshold - The highest code point the encoder that will carry the string writes as
 *   itself, `None` for an encoder with no such limit (`threshold` of `#crust/charset.ts`).
 * @returns The XML text, or {@link writeXmlText}'s `WriteRefusal`, or an `EncodeError` naming the
 *   first construct, in document order, that holds a code point above the threshold where no
 *   character reference is possible.
 */
export const writeXml = (
  doc: XmlDocument,
  threshold: Option.Option<Threshold>,
): Effect.Effect<string, WriteRefusal | EncodeError> =>
  Option.match(threshold, {
    onNone: () => Effect.fromResult(writeXmlText(doc)),
    onSome: (limit) => {
      const rendered = renderDocument(doc, limit);

      return rendered.broken
        ? Effect.fail(refusalOf(doc))
        : Option.match(unwritableIn(doc, limit), {
            onNone: () => Effect.succeed(rendered.text),
            onSome: Effect.fail,
          });
    },
  });
