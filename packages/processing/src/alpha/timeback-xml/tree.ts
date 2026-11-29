/**
 * A read-only XML reader for the multi-correct-single fallback: elements with their local names,
 * decoded attributes, the spans of their start tags, attributes and content, and their decoded
 * text. It never re-serializes: the fallback splices the original string at the spans it reports.
 * It reads nothing that is not well formed enough to read safely (unbalanced tags, a DOCTYPE, an
 * undefined entity, a stray `<`). It is STORE-DECLARE's `rules/multi-correct-single/xml.ts`
 * (vendored from rules/full-marks/xml.ts) ported in its algorithm.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * An attribute: its name, its decoded value, and its spans.
 */
export interface TreeAttribute {
  readonly name: string;
  /**
   * The attribute name's first character.
   */
  readonly start: number;
  readonly value: string;
  /**
   * The closing quote.
   */
  readonly valueEnd: number;
  /**
   * The value's first character.
   */
  readonly valueStart: number;
}

/**
 * An element of the tree.
 */
export interface TreeElement {
  readonly attrs: readonly TreeAttribute[];
  readonly children: TreeElement[];
  /**
   * The end tag's `<`; `end` for a self-closing element.
   */
  closeStart: number;
  /**
   * Past the start tag's `>`.
   */
  readonly contentStart: number;
  /**
   * Past the element's end.
   */
  end: number;
  readonly local: string;
  readonly name: string;
  readonly parent: TreeElement | undefined;
  /**
   * The start tag's `<`.
   */
  readonly start: number;
}

/**
 * An XML name, at a position.
 */
const nameAt = regex("[A-Za-z_:\\u00C0-\\uFFFF][-A-Za-z0-9_:.\\u00B7\\u00C0-\\uFFFF]*", "y");

/**
 * White space, at a position.
 */
const spaceAt = regex("[ \\t\\r\\n]*", "y");

/**
 * A reference, or a lone `&`.
 */
const referenceOrAmpersand = regex("&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);|&", "g");

/**
 * The five predefined entities.
 */
const predefined: ReadonlyMap<string, string> = new Map([
  ["lt", "<"],
  ["gt", ">"],
  ["amp", "&"],
  ["quot", '"'],
  ["apos", "'"],
]);

/**
 * Tab, CR and LF in an attribute value.
 */
const attributeBreak = regex("[\\t\\r\\n]", "g");

/**
 * What a reference's body stands for: a character reference's character, a predefined entity's.
 *
 * @param body - The body between `&` and `;`, `undefined` for a lone `&`.
 * @returns The text, `undefined` where it stands for nothing.
 */
const referenceText = (body: string | undefined): string | undefined => {
  if (body === undefined) {
    return undefined;
  }

  if (!body.startsWith("#")) {
    return predefined.get(body);
  }

  const point =
    body[1] === "x" ? Number.parseInt(body.slice(2), 16) : Math.trunc(Number(body.slice(1)));

  return point >= 0 && point <= 1_114_111 ? String.fromCodePoint(point) : undefined;
};

/**
 * Text with its references decoded.
 *
 * @param raw - The text as written.
 * @returns It decoded, `undefined` where a reference names nothing.
 */
const decode = (raw: string): string | undefined => {
  if (!raw.includes("&")) {
    return raw;
  }

  let out = "";
  let at = 0;
  for (const match of raw.matchAll(referenceOrAmpersand)) {
    const decoded = referenceText(match[1]);
    if (decoded === undefined) {
      return undefined;
    }

    out += raw.slice(at, match.index) + decoded;
    at = match.index + match[0].length;
  }

  return out + raw.slice(at);
};

/**
 * Skip white space from a position.
 *
 * @param xml - The document.
 * @param from - The position.
 * @returns Past the white space.
 */
const skipSpace = (xml: string, from: number): number => {
  spaceAt.lastIndex = from;
  spaceAt.exec(xml);

  return spaceAt.lastIndex;
};

/**
 * A start tag read: its attributes, where its attributes end, past its `>`, and whether it closes
 * itself.
 */
interface StartRead {
  readonly attrs: readonly TreeAttribute[];
  readonly end: number;
  readonly selfClosing: boolean;
}

/**
 * Read one attribute at a position.
 *
 * @param xml - The document.
 * @param from - Its name's first character.
 * @returns It and past its closing quote, `undefined` where it does not read.
 */
const attributeAt = (
  xml: string,
  from: number,
): { readonly attribute: TreeAttribute; readonly end: number } | undefined => {
  nameAt.lastIndex = from;
  const name = nameAt.exec(xml)?.[0];
  if (name === undefined) {
    return undefined;
  }

  const equals = skipSpace(xml, from + name.length);
  if (xml[equals] !== "=") {
    return undefined;
  }

  const open = skipSpace(xml, equals + 1);
  const quote = xml[open];
  const close = quote === '"' || quote === "'" ? xml.indexOf(quote, open + 1) : -1;
  const raw = close === -1 ? "<" : xml.slice(open + 1, close);
  const value = raw.includes("<") ? undefined : decode(raw);

  return value === undefined
    ? undefined
    : {
        attribute: {
          name,
          start: from,
          value: value.replace(attributeBreak, " "),
          valueEnd: close,
          valueStart: open + 1,
        },
        end: close + 1,
      };
};

/**
 * Read a start tag's attributes from past its name.
 *
 * @param xml - The document.
 * @param from - Past the name.
 * @returns The start tag read, `undefined` where it does not read.
 */
const startTag = (xml: string, from: number): StartRead | undefined => {
  const attrs: TreeAttribute[] = [];
  let at = from;
  while (at < xml.length) {
    const next = skipSpace(xml, at);
    if (xml[next] === ">") {
      return { attrs, end: next + 1, selfClosing: false };
    }

    if (xml[next] === "/" && xml[next + 1] === ">") {
      return { attrs, end: next + 2, selfClosing: true };
    }

    const read = next > at ? attributeAt(xml, next) : undefined;
    if (read === undefined || attrs.some((each) => each.name === read.attribute.name)) {
      return undefined;
    }

    attrs.push(read.attribute);
    at = read.end;
  }

  return undefined;
};

/**
 * What a `<` opens that is no element: a comment, a CDATA section, a processing instruction; its
 * end, or `undefined` where it does not close, or -1 where none opens there.
 *
 * @param xml - The document.
 * @param at - The `<`.
 * @returns The end.
 */
const markupEnd = (xml: string, at: number): number | undefined => {
  const kinds = [
    ["<!--", "-->"],
    ["<![CDATA[", "]]>"],
    ["<?", "?>"],
  ] as const;
  const kind = kinds.find(([open]) => xml.startsWith(open, at));
  if (kind === undefined) {
    return -1;
  }

  const end = xml.indexOf(kind[1], at + kind[0].length);

  return end === -1 ? undefined : end + kind[1].length;
};

/**
 * Read the end tag at a position, closing the current element.
 *
 * @param xml - The document.
 * @param at - Its `<`.
 * @param current - The element it must close.
 * @returns Past it, `undefined` where it closes no such element.
 */
const endTag = (xml: string, at: number, current: TreeElement | undefined): number | undefined => {
  nameAt.lastIndex = at + 2;
  const name = nameAt.exec(xml)?.[0];
  if (name === undefined || current === undefined || name !== current.name) {
    return undefined;
  }

  const gt = skipSpace(xml, at + 2 + name.length);
  if (xml[gt] !== ">") {
    return undefined;
  }

  current.closeStart = at;
  current.end = gt + 1;

  return gt + 1;
};

/**
 * Whether the text between markup is allowed where it stands.
 *
 * @param raw - The text.
 * @param current - The element it stands in, if any.
 * @returns Whether it reads.
 */
const textReads = (raw: string, current: TreeElement | undefined): boolean =>
  current === undefined ? raw.trim() === "" : decode(raw) !== undefined;

/**
 * The element whose start tag is at a position.
 *
 * @param xml - The document.
 * @param lt - Its `<`.
 * @param parent - The element it stands in, if any.
 * @returns It and whether it closes itself, `undefined` where its start tag does not read.
 */
const openElement = (
  xml: string,
  lt: number,
  parent: TreeElement | undefined,
): { readonly element: TreeElement; readonly selfClosing: boolean } | undefined => {
  nameAt.lastIndex = lt + 1;
  const name = nameAt.exec(xml)?.[0];
  const read = name === undefined ? undefined : startTag(xml, lt + 1 + name.length);
  if (name === undefined || read === undefined) {
    return undefined;
  }

  const colon = name.indexOf(":");

  return {
    element: {
      attrs: read.attrs,
      children: [],
      closeStart: read.selfClosing ? read.end : -1,
      contentStart: read.end,
      end: read.selfClosing ? read.end : -1,
      local: colon === -1 ? name : name.slice(colon + 1),
      name,
      parent,
      start: lt,
    },
    selfClosing: read.selfClosing,
  };
};

/**
 * The document's root element.
 *
 * @param xml - The document.
 * @returns The root, `undefined` where the text does not read as XML.
 */
export const parseTree = (xml: string): TreeElement | undefined => {
  let at = 0;
  let root: TreeElement | undefined;
  let current: TreeElement | undefined;
  while (at < xml.length) {
    const lt = xml.indexOf("<", at);
    const textEnd = lt === -1 ? xml.length : lt;
    if (textEnd > at && !textReads(xml.slice(at, textEnd), current)) {
      return undefined;
    }

    if (lt === -1) {
      break;
    }

    const skipped = markupEnd(xml, lt);
    if (skipped === undefined || (xml.startsWith("<![CDATA[", lt) && current === undefined)) {
      return undefined;
    }

    if (skipped !== -1) {
      at = skipped;
    } else if (xml.startsWith("<!", lt)) {
      return undefined;
    } else if (xml[lt + 1] === "/") {
      const past = endTag(xml, lt, current);
      if (past === undefined) {
        return undefined;
      }

      current = current?.parent;
      at = past;
    } else {
      const opened = openElement(xml, lt, current);
      if (opened === undefined || (current === undefined && root !== undefined)) {
        return undefined;
      }

      const { element, selfClosing } = opened;
      if (current === undefined) {
        root = element;
      } else {
        current.children.push(element);
      }

      if (!selfClosing) {
        current = element;
      }

      at = element.contentStart;
    }
  }

  return current === undefined ? root : undefined;
};

/**
 * An element's attribute's value.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value, where written.
 */
export const treeAttribute = (element: TreeElement, name: string): string | undefined =>
  element.attrs.find((each) => each.name === name)?.value;

/**
 * Every descendant of an element, not itself, in document order.
 *
 * @param element - The element.
 * @returns The descendants.
 */
export const descendantsOf = (element: TreeElement): readonly TreeElement[] =>
  element.children.flatMap((child) => [child, ...descendantsOf(child)]);
