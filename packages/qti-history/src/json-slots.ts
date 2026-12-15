/**
 * Positional slots of a content JSON (QTI-service's ask, lane RD): each media slot of a version's
 * source names the position its address takes in the source's xml2js shape (`contentOf` of
 * `#qti-history/sent.ts`), an RFC 6901 pointer under the holding element's `_attributes`, so a
 * content JSON is slotted at those positions and nowhere else. A JSON string that merely equals an
 * address (a prompt quoting a URL) stands at a text node's position, which no attribute's pointer
 * names: no value selects a slot.
 *
 * The positions are read from the sent bytes, whose ranges munge's slots are given in: one pass
 * over the markup keeps the element stack and each attribute value's byte range, so each slot lies
 * in exactly one attribute's value, whole or as one `srcset` candidate's URL.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { Option, Result } from "effect";
import type { MungedSourceSlot } from "#qti-history/munged.ts";

/**
 * An RFC 6901 JSON pointer, `""` for the whole value.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc6901 | RFC 6901}
 */
export type JsonPointer = string;

/**
 * What a content JSON's position is slotted with: the source slot's address as its attribute's
 * value reads, which the JSON holds there, its digest, and `candidate`, 0 for a whole value and the
 * URL's place among a `srcset` value's candidates otherwise.
 */
export interface SlotSpec {
  readonly address: string;
  readonly candidate: number;
  readonly digest: g.Sha256;
}

/**
 * The pointer of the `rawXml` member a content JSON carries its source as.
 */
export const rawXmlPointer: JsonPointer = "/rawXml";

/**
 * One reference token of a pointer, escaped (RFC 6901 §3: `~` as `~0`, `/` as `~1`).
 *
 * @param token - The token.
 * @returns Its escaped form.
 */
const escaped = (token: string) => token.replaceAll("~", "~0").replaceAll("/", "~1");

/**
 * A pointer of reference tokens.
 *
 * @param tokens - The tokens, root first.
 * @returns The pointer.
 */
const pointerOf = (tokens: readonly string[]): JsonPointer =>
  tokens.map((token) => `/${escaped(token)}`).join("");

const LT = 0x3c;
const GT = 0x3e;
const SLASH = 0x2f;
const EQUALS = 0x3d;
const BANG = 0x21;
const QUESTION = 0x3f;

/**
 * Whether a byte is XML white space (`S`: space, tab, CR, LF).
 *
 * @param byte - The byte.
 * @returns Whether it is.
 */
const isSpace = (byte: number) => byte === 0x20 || byte === 0x09 || byte === 0x0d || byte === 0x0a;

/**
 * An element of the sent text: its parent's index (-1 for the root), its qname as written, its
 * index among its parent's children of that qname.
 */
interface ElementAt {
  readonly nth: number;
  readonly parent: number;
  readonly qname: string;
}

/**
 * An attribute of the sent text: its element's index, its qname as written, and its value's byte
 * range, the quotes excluded.
 */
interface AttributeAt {
  readonly element: number;
  readonly from: number;
  readonly qname: string;
  readonly to: number;
}

/**
 * Find a byte sequence from an offset.
 *
 * @param bytes - The text.
 * @param needle - The ASCII sequence.
 * @param from - Where to start.
 * @returns Its offset, or -1.
 */
const indexOf = (bytes: Uint8Array, needle: string, from: number) => {
  const code = Array.from(needle, (character) => character.charCodeAt(0));
  outer: for (let at = from; at + code.length <= bytes.length; at++) {
    for (let k = 0; k < code.length; k++) {
      if (bytes[at + k] !== code[k]) {
        continue outer;
      }
    }

    return at;
  }

  return -1;
};

/**
 * Whether the text holds an ASCII sequence at an offset.
 *
 * @param bytes - The text.
 * @param needle - The sequence.
 * @param at - The offset.
 * @returns Whether it does.
 */
const holdsAt = (bytes: Uint8Array, needle: string, at: number) =>
  Array.from(needle).every((character, k) => bytes[at + k] === character.charCodeAt(0));

const utf8 = new TextDecoder("utf-8", { fatal: true });

/**
 * The elements and attributes of a well-formed XML text, by one pass over its markup: comments,
 * CDATA sections, processing instructions and a document type declaration are passed over, every
 * start tag opens an element (an empty-element tag closes it at once), every end tag closes the
 * innermost, and each attribute's value range is between its quotes. The text was parsed whole
 * before (`readSentXml`), so every tag is well formed.
 *
 * @param bytes - The text's UTF-8.
 * @returns Its elements and attributes in document order, or none where a tag does not close.
 */
const markupOf = (
  bytes: Uint8Array,
): Option.Option<{ readonly attributes: AttributeAt[]; readonly elements: ElementAt[] }> => {
  const elements: ElementAt[] = [];
  const attributes: AttributeAt[] = [];
  const counts: Map<string, number>[] = [];
  const rootCounts = new Map<string, number>();
  const stack: number[] = [];
  let at = 0;
  const skipTo = (needle: string, from: number) => {
    const end = indexOf(bytes, needle, from);
    return end < 0 ? -1 : end + needle.length;
  };
  while (at < bytes.length) {
    if (bytes[at] !== LT) {
      at++;
      continue;
    }
    const next = bytes[at + 1];
    if (holdsAt(bytes, "<!--", at)) {
      at = skipTo("-->", at + 4);
    } else if (holdsAt(bytes, "<![CDATA[", at)) {
      at = skipTo("]]>", at + 9);
    } else if (next === QUESTION) {
      at = skipTo("?>", at + 2);
    } else if (next === BANG) {
      at = skipTo(">", at + 2);
    } else if (next === SLASH) {
      stack.pop();
      at = skipTo(">", at + 2);
    } else {
      let end = at + 1;
      while (
        end < bytes.length &&
        !isSpace(bytes[end] ?? 0) &&
        bytes[end] !== SLASH &&
        bytes[end] !== GT
      ) {
        end++;
      }
      const qname = utf8.decode(bytes.subarray(at + 1, end));
      const parent = stack.at(-1) ?? -1;
      const siblings = parent < 0 ? rootCounts : (counts[parent] ?? new Map<string, number>());
      const nth = siblings.get(qname) ?? 0;
      siblings.set(qname, nth + 1);
      const element = elements.length;
      elements.push({ nth, parent, qname });
      counts.push(new Map());
      at = end;
      for (;;) {
        while (at < bytes.length && isSpace(bytes[at] ?? 0)) {
          at++;
        }
        if (at >= bytes.length) {
          return Option.none();
        }
        if (bytes[at] === SLASH) {
          at = skipTo(">", at);
          break;
        }
        if (bytes[at] === GT) {
          stack.push(element);
          at++;
          break;
        }
        let nameEnd = at;
        while (
          nameEnd < bytes.length &&
          !isSpace(bytes[nameEnd] ?? 0) &&
          bytes[nameEnd] !== EQUALS
        ) {
          nameEnd++;
        }
        const name = utf8.decode(bytes.subarray(at, nameEnd));
        let quote = nameEnd;
        while (quote < bytes.length && bytes[quote] !== 0x22 && bytes[quote] !== 0x27) {
          quote++;
        }
        const close = bytes.indexOf(bytes[quote] ?? 0x22, quote + 1);
        if (close < 0) {
          return Option.none();
        }
        attributes.push({ element, from: quote + 1, qname: name, to: close });
        at = close + 1;
      }
    }
    if (at < 0) {
      return Option.none();
    }
  }

  return Option.some({
    attributes,
    elements: elements.map((element) => ({
      nth:
        ((element.parent < 0 ? rootCounts : counts[element.parent])?.get(element.qname) ?? 0) > 1
          ? element.nth
          : -1,
      parent: element.parent,
      qname: element.qname,
    })),
  });
};

/**
 * The pointer of an attribute's value in the xml2js shape of its document: the root's qname, then
 * each element below the root down to the attribute's own, its qname and, where its parent holds
 * more than one child of that qname, its index among them; then `_attributes` and the attribute's
 * qname.
 *
 * @param elements - The document's elements, each `nth` -1 where it is its parent's only child of its
 *   qname.
 * @param attribute - The attribute.
 * @returns Its pointer.
 */
const attributePointerOf = (elements: readonly ElementAt[], attribute: AttributeAt) => {
  const tokens: string[] = [];
  for (let at = attribute.element; at >= 0; at = elements[at]?.parent ?? -1) {
    const element = elements[at];
    if (element === undefined) {
      break;
    }
    if (element.parent >= 0 && element.nth >= 0) {
      tokens.push(String(element.nth));
    }
    tokens.push(element.qname);
  }

  return pointerOf([...tokens.reverse(), "_attributes", attribute.qname]);
};

/**
 * The ranges of a `srcset` value's candidate URLs, in order (HTML's "parse a srcset attribute":
 * white space and commas before a candidate are passed over, its URL runs to white space, a URL
 * ending in commas ends its candidate there, those commas not its own, and its descriptors run to
 * the next comma outside parentheses).
 *
 * @param value - The value, as UTF-16 code units or as bytes, its delimiters ASCII.
 * @param length - Its length.
 * @param at - Its code unit or byte at an offset.
 * @returns Each candidate URL's range.
 * @see {@link https://html.spec.whatwg.org/multipage/images.html#parse-a-srcset-attribute | HTML, parse a srcset attribute}
 */
const srcsetUrlsOf = (length: number, at: (offset: number) => number) => {
  const urls: { readonly from: number; readonly to: number }[] = [];
  const space = (code: number) =>
    code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0c || code === 0x0d;
  let p = 0;
  while (p < length) {
    while (p < length && (space(at(p)) || at(p) === 0x2c)) {
      p++;
    }
    if (p >= length) {
      break;
    }
    const from = p;
    while (p < length && !space(at(p))) {
      p++;
    }
    let to = p;
    if (at(to - 1) === 0x2c) {
      while (to > from && at(to - 1) === 0x2c) {
        to--;
      }
      urls.push({ from, to });
      continue;
    }
    urls.push({ from, to });
    let depth = 0;
    while (p < length && (depth > 0 || at(p) !== 0x2c)) {
      depth += at(p) === 0x28 ? 1 : at(p) === 0x29 && depth > 0 ? -1 : 0;
      p++;
    }
  }

  return urls;
};

/**
 * The positions munge's source slots take in the content JSON: each slot's attribute, found by the
 * slot's byte range in the sent text, gives its pointer; a slot that is its value whole is
 * candidate 0, and one inside it is the `srcset` candidate whose URL starts where it does.
 *
 * @param sent - The sent text's UTF-8, the bytes munge's ranges are in.
 * @param slots - Munge's source slots.
 * @returns Each position's slots, in candidate order, or none where a slot lies in no attribute's
 *   value or starts no candidate's URL.
 */
export const slotPositionsOf = (
  sent: Uint8Array,
  slots: readonly MungedSourceSlot[],
): Option.Option<ReadonlyMap<JsonPointer, readonly SlotSpec[]>> =>
  Option.flatMap(markupOf(sent), ({ attributes, elements }) => {
    const positions = new Map<JsonPointer, SlotSpec[]>();
    for (const slot of slots) {
      let low = 0;
      let high = attributes.length - 1;
      let found: AttributeAt | undefined;
      while (low <= high) {
        const middle = (low + high) >> 1;
        const attribute = attributes[middle];
        if (attribute === undefined) {
          break;
        }
        if (attribute.to < slot.to) {
          low = middle + 1;
        } else if (attribute.from > slot.from) {
          high = middle - 1;
        } else {
          found = attribute;
          break;
        }
      }
      if (found === undefined || found.from > slot.from || found.to < slot.to) {
        return Option.none();
      }
      const attribute = found;
      const whole = slot.from === attribute.from && slot.to === attribute.to;
      const candidate = whole
        ? 0
        : srcsetUrlsOf(
            attribute.to - attribute.from,
            (k) => sent[attribute.from + k] ?? 0,
          ).findIndex((url) => url.from === slot.from - attribute.from);
      if (candidate < 0) {
        return Option.none();
      }
      const pointer = attributePointerOf(elements, attribute);
      const held = positions.get(pointer) ?? [];
      held.push({ address: slot.address, candidate, digest: slot.digest });
      positions.set(pointer, held);
    }

    return Option.some(
      new Map(
        [...positions].map(([pointer, specs]) => [
          pointer,
          specs.toSorted((left, right) => left.candidate - right.candidate),
        ]),
      ),
    );
  });

/**
 * Each token of a JSON text a walk of its value strings reads: a string (a member's name exactly
 * where `:` follows it past white space, which the token takes with it), or one of the structural
 * characters `{`, `}`, `[`, `]`, `:` and `,`. Numbers and literals are passed over: none decides a
 * position, which `,` alone advances in an array.
 */
const JSON_TOKEN = /"([^"\\]*(?:\\.[^"\\]*)*)"([ \t\n\r]*:)?|[{}[\]:,]/g;

/**
 * A container a JSON walk is inside: an object, with the member whose value comes next and the
 * names its members took, or an array, with the index of its element.
 */
type Frame =
  | { readonly kind: "object"; member: string | undefined; readonly names: Set<string> }
  | { readonly kind: "array"; index: number };

/**
 * A value string of a JSON text: its UTF-16 range, quotes included, its raw characters, its decoded
 * value, and its pointer.
 */
export interface ValueString {
  readonly at: number;
  readonly characters: string;
  readonly end: number;
  readonly pointer: JsonPointer;
  readonly value: string;
}

/**
 * Each string of a JSON text that stands as a value, never a member's name, with its pointer: a
 * walk of the text's tokens (RFC 8259) keeping the containers it is inside. A string with no
 * backslash is its characters as written. A member name an object repeats (which RFC 8259 leaves to
 * the reader) is a refusal: two values would take one pointer.
 *
 * @param text - A JSON text, already parsed once, so well formed.
 * @returns Its value strings, in text order, or a refusal of a repeated member name.
 */
export const valueStringsOf = (
  text: string,
): Result.Result<readonly ValueString[], "duplicate"> => {
  const values: ValueString[] = [];
  const frames: Frame[] = [];
  const pointerHere = () =>
    pointerOf(
      frames.map((frame) => (frame.kind === "array" ? String(frame.index) : (frame.member ?? ""))),
    );
  const token = new RegExp(JSON_TOKEN.source, "g");
  for (let found = token.exec(text); found !== null; found = token.exec(text)) {
    const [whole, characters, colon] = found;
    const top = frames.at(-1);
    if (characters === undefined) {
      if (whole === "{") {
        frames.push({ kind: "object", member: undefined, names: new Set() });
      } else if (whole === "[") {
        frames.push({ index: 0, kind: "array" });
      } else if (whole === "}" || whole === "]") {
        frames.pop();
      } else if (whole === "," && top?.kind === "array") {
        top.index++;
      }
      continue;
    }
    const value = characters.includes("\\") ? String(JSON.parse(`"${characters}"`)) : characters;
    if (colon !== undefined && top?.kind === "object") {
      if (top.names.has(value)) {
        return Result.fail("duplicate");
      }
      top.names.add(value);
      top.member = value;
      continue;
    }
    values.push({
      at: found.index,
      characters,
      end: found.index + characters.length + 2,
      pointer: pointerHere(),
      value,
    });
  }

  return Result.succeed(values);
};

/**
 * The offset in a JSON string's raw characters of each UTF-16 code unit of its decoded value, and
 * of its end: an escape (`\"`, `\\`, `\/`, `\b`, `\f`, `\n`, `\r`, `\t`, `\uXXXX`) is one code unit
 * of the value at its backslash.
 *
 * @param characters - The string's raw characters, between its quotes.
 * @returns The raw offsets, one more than the value's length.
 */
const rawOffsetsOf = (characters: string) => {
  const offsets: number[] = [];
  let at = 0;
  while (at < characters.length) {
    offsets.push(at);
    at += characters[at] === "\\" ? (characters[at + 1] === "u" ? 6 : 2) : 1;
  }
  offsets.push(at);

  return offsets;
};

/**
 * A slot placed in a JSON text: its UTF-16 range, its digest (none for the `rawXml` slot), its
 * position.
 */
export interface PlacedJsonSlot {
  readonly candidate: number;
  readonly digest: Option.Option<g.Sha256>;
  readonly from: number;
  readonly pointer: JsonPointer;
  readonly to: number;
  readonly value: string;
}

/**
 * Place the slots of a JSON text at their positions: each value string whose pointer `slotsAt`
 * names, a whole value where it reads as the slot's address, a `srcset` candidate's URL where that
 * candidate is the address; and the `rawXml` member, where it is the version's source. Every slot
 * of `slotsAt` is placed, or the text is refused: a position the JSON does not hold as the source
 * does is a converter's or a writer's fault, never served as stored.
 *
 * @param text - The JSON text, well formed.
 * @param slotsAt - Each position's slots ({@link slotPositionsOf}).
 * @param rawXml - The version's source, as the JSON would hold it, or none.
 * @returns The slots in text order, each with the value it replaces, or the refusal: a repeated member
 *   name, or a slot not placed.
 */
export const jsonSlotsOf = (
  text: string,
  slotsAt: ReadonlyMap<JsonPointer, readonly SlotSpec[]>,
  rawXml: Option.Option<string>,
): Result.Result<readonly PlacedJsonSlot[], "duplicate" | "unplaced"> =>
  Result.flatMap(valueStringsOf(text), (strings) => {
    const placed: PlacedJsonSlot[] = [];
    let wanted = [...slotsAt.values()].reduce((sum, specs) => sum + specs.length, 0);
    for (const string of strings) {
      if (string.pointer === rawXmlPointer && Option.contains(rawXml, string.value)) {
        placed.push({
          candidate: 0,
          digest: Option.none(),
          from: string.at,
          pointer: string.pointer,
          to: string.end,
          value: string.value,
        });
        continue;
      }
      const specs = slotsAt.get(string.pointer);
      if (specs === undefined) {
        continue;
      }
      const offsets = rawOffsetsOf(string.characters);
      const urls = srcsetUrlsOf(string.value.length, (k) => string.value.charCodeAt(k));
      for (const spec of specs) {
        const url =
          spec.candidate === 0 && string.value === spec.address
            ? { from: 0, to: string.value.length }
            : urls[spec.candidate];
        if (url === undefined || string.value.slice(url.from, url.to) !== spec.address) {
          continue;
        }
        const from = string.at + 1 + (offsets[url.from] ?? 0);
        const to = string.at + 1 + (offsets[url.to] ?? 0);
        placed.push({
          candidate: spec.candidate,
          digest: Option.some(spec.digest),
          from,
          pointer: string.pointer,
          to,
          value: spec.address,
        });
        wanted--;
      }
    }

    return wanted === 0 ? Result.succeed(placed) : Result.fail("unplaced");
  });
