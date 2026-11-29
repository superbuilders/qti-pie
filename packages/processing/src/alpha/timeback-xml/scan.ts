/**
 * A scanner over an item's raw XML text, for the identifiers fallback: every start tag with the
 * exact offsets of each attribute value, the text span of each leaf element, and each element's
 * parent. It never re-serializes: the fallback splices the original string at the offsets it
 * reports. It is STORE-DECLARE's `rules/identifiers/scan.ts` (sha256 of its rule
 * 950d772012f3c65936725a96f448ad18d51f4e5cc9c6a7df1e8c44f13cc30f85) ported in its algorithm.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * An attribute: its name, its value's offsets between its quotes, and its value decoded.
 */
export interface ScannedAttribute {
  readonly end: number;
  readonly name: string;
  readonly start: number;
  readonly value: string;
}

/**
 * An element: its names, attributes, parent, offsets, and its text where it holds text only.
 */
export interface ScannedElement {
  readonly attrs: ReadonlyMap<string, ScannedAttribute>;
  /**
   * Past the element's end.
   */
  close: number;
  readonly index: number;
  readonly local: string;
  readonly name: string;
  /**
   * The start tag's `<`.
   */
  readonly open: number;
  /**
   * Past the start tag's `>`.
   */
  readonly openEnd: number;
  readonly parent: ScannedElement | undefined;
}

/**
 * A reference: a character reference, or a named one.
 */
const reference = regex("&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]*);", "g");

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
 * Character data with its references decoded.
 *
 * @param raw - The text as written.
 * @returns It decoded.
 */
export const decode = (raw: string): string =>
  raw.includes("&")
    ? raw.replace(reference, (whole: string, ref: string) => {
        if (ref.startsWith("#")) {
          return String.fromCodePoint(
            ref[1] === "x" ? Number.parseInt(ref.slice(2), 16) : Math.trunc(Number(ref.slice(1))),
          );
        }

        return predefined.get(ref) ?? whole;
      })
    : raw;

/**
 * A name, at a position.
 */
const nameAt = regex("[^\\s/>=]+", "y");

/**
 * An attribute, at a position.
 */
const attributeAt = regex("\\s*([^\\s/>=]+)\\s*=\\s*(\"([^\"]*)\"|'([^']*)')", "y");

/**
 * A start tag's end, at a position.
 */
const tagEndAt = regex("\\s*(/?)>", "y");

/**
 * Skip the comment, CDATA section, processing instruction or DOCTYPE at a position.
 *
 * @param xml - The document.
 * @param lt - The `<`.
 * @returns Where it ends, `undefined` where it does not close, -1 where none opens there.
 */
const skipped = (xml: string, lt: number): number | undefined => {
  const kinds = [
    ["<!--", "-->"],
    ["<![CDATA[", "]]>"],
    ["<?", "?>"],
  ] as const;
  const kind = kinds.find(([open]) => xml.startsWith(open, lt));
  if (kind !== undefined) {
    const end = xml.indexOf(kind[1], lt + kind[0].length);

    return end === -1 ? undefined : end + kind[1].length;
  }

  if (!xml.startsWith("<!", lt)) {
    return -1;
  }

  let depth = 0;
  let at = lt + 2;
  for (; at < xml.length; at += 1) {
    const char = xml[at];
    if (char === "[") {
      depth += 1;
    } else if (char === "]") {
      depth -= 1;
    } else if (char === ">" && depth <= 0) {
      break;
    }
  }

  return at + 1;
};

/**
 * A start tag's attributes, and where they end.
 */
interface AttributesRead {
  readonly attrs: ReadonlyMap<string, ScannedAttribute>;
  readonly end: number;
}

/**
 * The attributes of a start tag from a position, and where they end.
 *
 * @param xml - The document.
 * @param from - Past the tag's name.
 * @returns The attributes and their end.
 */
const attributesFrom = (xml: string, from: number): AttributesRead => {
  const attrs = new Map<string, ScannedAttribute>();
  let at = from;
  attributeAt.lastIndex = at;
  for (let match = attributeAt.exec(xml); match !== null; match = attributeAt.exec(xml)) {
    const quoted = match[3] ?? match[4] ?? "";
    const end = attributeAt.lastIndex - 1;
    const [, name] = match;
    attrs.set(name, { end, name, start: end - quoted.length, value: decode(quoted) });
    at = attributeAt.lastIndex;
  }

  return { attrs, end: at };
};

/**
 * Every element of the document, in document order.
 *
 * @param xml - The document.
 * @returns The elements, `undefined` where the text is no document this scanner reads.
 */
export const scan = (xml: string): readonly ScannedElement[] | undefined => {
  const out: ScannedElement[] = [];
  const stack: ScannedElement[] = [];
  let at = 0;
  for (let lt = xml.indexOf("<", at); lt !== -1; lt = xml.indexOf("<", at)) {
    const past = skipped(xml, lt);
    if (past === undefined) {
      return undefined;
    }

    if (past !== -1) {
      at = past;
    } else if (xml[lt + 1] === "/") {
      nameAt.lastIndex = lt + 2;
      const name = nameAt.exec(xml)?.[0];
      const top = stack.pop();
      const gt = xml.indexOf(">", lt);
      if (name === undefined || top?.name !== name || gt === -1) {
        return undefined;
      }

      at = gt + 1;
      top.close = at;
    } else {
      nameAt.lastIndex = lt + 1;
      const name = nameAt.exec(xml)?.[0];
      if (name === undefined) {
        return undefined;
      }

      const { attrs, end } = attributesFrom(xml, nameAt.lastIndex);
      tagEndAt.lastIndex = end;
      const tagEnd = tagEndAt.exec(xml);
      if (tagEnd === null) {
        return undefined;
      }

      const colon = name.indexOf(":");
      const element: ScannedElement = {
        attrs,
        close: tagEndAt.lastIndex,
        index: out.length,
        local: colon === -1 ? name : name.slice(colon + 1),
        name,
        open: lt,
        openEnd: tagEndAt.lastIndex,
        parent: stack.at(-1),
      };
      out.push(element);
      at = tagEndAt.lastIndex;
      if (tagEnd[1] !== "/") {
        stack.push(element);
      }
    }
  }

  return stack.length === 0 && out.length > 0 ? out : undefined;
};

/**
 * The nearest ancestor, the element itself among them, whose local name passes a test.
 *
 * @param element - The element.
 * @param test - The test.
 * @returns The ancestor, where one passes.
 */
export const ancestor = (
  element: ScannedElement | undefined,
  test: (local: string) => boolean,
): ScannedElement | undefined => {
  for (let each = element; each !== undefined; each = each.parent) {
    if (test(each.local)) {
      return each;
    }
  }

  return undefined;
};
