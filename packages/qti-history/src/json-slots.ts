/**
 * Positional slots of a version's JSON copies (QTI-service's ask, lane RD): each media slot of a
 * version's source names the position its address takes in the content JSON, the source's xml2js
 * shape (`contentOf` of `#qti-history/sent.ts`), an RFC 6901 pointer, and a JSON is slotted at
 * those positions and nowhere else. A JSON string that merely equals an address (a prompt quoting a
 * URL, a `data-audio-stimulus` naming a catalog's file) stands at a position no slot names: no
 * value selects a slot.
 *
 * A source slot is an attribute's value whole, at `.../_attributes/<qname>` (or `.../$/<qname>`,
 * the default xml2js shape 8 of TimeBack's loaded items hold, every child there an array); or a
 * card's `qti-html-content` whose whole text, white space around it aside, is one address, at the
 * element's pointer (`/_` beside its attributes; metis `timeback-import/src/source-slots.ts`,
 * QTI-service's ruling of 12 Dec 2026); a `srcset` candidate's URL inside a value has no position
 * in a JSON, whose strings are slotted whole, so its JSON string is served as stored. The positions
 * are read from the sent bytes, whose ranges munge's slots are given in, by one pass over the
 * markup that keeps the element stack. A body holds the source's card text at
 * `/catalogInfo/<k>/content`, the entry `k` whose `id` and `support` are the card's `qti-catalog`'s
 * and `qti-card`'s: matched by those keys, never by the address.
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
 * What a JSON's position is slotted with: the source slot's address as the source reads it, which
 * the JSON holds there whole, and its digest.
 */
export interface SlotSpec {
  readonly address: string;
  readonly digest: g.Sha256;
}

/**
 * A source slot in a card's text: the keys of the body's `catalogInfo` entry that holds it, its
 * `qti-catalog`'s `id` and its `qti-card`'s `support`.
 */
export interface CardSlot {
  readonly id: string;
  readonly spec: SlotSpec;
  readonly support: string;
}

/**
 * Where a version's slots stand: each content JSON position's, and each card text's.
 */
export interface SlotPositions {
  readonly cards: readonly CardSlot[];
  /**
   * Each content JSON slot, by its source place ({@link positionOfPointer}'s form).
   */
  readonly content: ReadonlyMap<string, SlotSpec>;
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
 * index among its parent's children of that qname (-1 where it is the only one), its content's byte
 * range (empty for an empty-element tag), and whether it holds a child element or an attribute.
 */
interface ElementAt {
  readonly attributes: boolean;
  readonly children: boolean;
  readonly from: number;
  readonly nth: number;
  readonly parent: number;
  readonly qname: string;
  readonly to: number;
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
  const elements: {
    attributes: boolean;
    children: boolean;
    from: number;
    nth: number;
    parent: number;
    qname: string;
    to: number;
  }[] = [];
  const attributes: AttributeAt[] = [];
  const counts: Map<string, number>[] = [];
  const rootCounts = new Map<string, number>();
  const stack: number[] = [];
  let at = 0;
  const skipTo = (needle: string, from: number) => {
    const end = indexOf(bytes, needle, from);
    return end < 0 ? -1 : end + needle.length;
  };
  while (at >= 0 && at < bytes.length) {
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
      const closed = elements[stack.pop() ?? -1];
      if (closed !== undefined) {
        closed.to = at;
      }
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
      const holder = elements[parent];
      if (holder !== undefined) {
        holder.children = true;
      }
      const siblings = parent < 0 ? rootCounts : (counts[parent] ?? new Map<string, number>());
      const nth = siblings.get(qname) ?? 0;
      siblings.set(qname, nth + 1);
      const element = elements.length;
      const opened = { attributes: false, children: false, from: 0, nth, parent, qname, to: 0 };
      elements.push(opened);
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
          opened.from = at;
          opened.to = at;
          break;
        }
        if (bytes[at] === GT) {
          stack.push(element);
          at++;
          opened.from = at;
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
        opened.attributes = true;
        at = close + 1;
      }
    }
  }
  if (at < 0) {
    return Option.none();
  }

  return Option.some({
    attributes,
    elements: elements.map((element) => ({
      ...element,
      nth:
        ((element.parent < 0 ? rootCounts : counts[element.parent])?.get(element.qname) ?? 0) > 1
          ? element.nth
          : -1,
    })),
  });
};

/**
 * An element's position, the same in either xml2js shape a content JSON holds: each element from
 * the root down to it, its qname and its index among its parent's children of that qname (0 for
 * the only one), as `qname[i]`, joined by `/`.
 *
 * @param elements - The document's elements.
 * @param index - The element's index.
 * @returns Its position.
 */
const elementPositionOf = (elements: readonly ElementAt[], index: number) => {
  const steps: string[] = [];
  for (let at = index; at >= 0; at = elements[at]?.parent ?? -1) {
    const element = elements[at];
    if (element === undefined) {
      break;
    }
    steps.push(`${element.qname}[${String(Math.max(element.nth, 0))}]`);
  }

  return steps.reverse().join("/");
};

/**
 * The position a JSON string's pointer names in the source, or none: in xml2js's compact shape
 * (`contentOf`: attributes under `_attributes`, a child an array only where its qname repeats) and
 * in its default shape (attributes under `$`, every child an array), an element is a member named
 * by its qname, followed by its index where it stands in an array (no qname is numeric, so a
 * numeric token is always an index), and a string is an attribute's value (the token after
 * `_attributes` or `$`, last) or the element's text (the element itself, or `_` beside its
 * attributes, last). So both shapes name one source place one way: `qname[i]/...` and
 * `@<attribute>` or `#text`.
 *
 * @param pointer - The string's pointer.
 * @returns Its position, or none where the pointer names no element's attribute or text.
 */
export const positionOfPointer = (pointer: JsonPointer): Option.Option<string> => {
  const tokens = pointer
    .split("/")
    .slice(1)
    .map((token) => token.replaceAll("~1", "/").replaceAll("~0", "~"));
  const steps: string[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const token = tokens[k] ?? "";
    const last = k === tokens.length - 1;
    if (token === "_attributes" || token === "$") {
      const attribute = tokens[k + 1];
      return k === tokens.length - 2 && attribute !== undefined && steps.length > 0
        ? Option.some(`${steps.join("/")}@${attribute}`)
        : Option.none();
    }
    if (token === "_") {
      return last && steps.length > 0 ? Option.some(`${steps.join("/")}#text`) : Option.none();
    }
    if (/^[0-9]+$/.test(token)) {
      const step = steps.pop();
      if (step === undefined || !step.endsWith("[0]")) {
        return Option.none();
      }
      steps.push(`${step.slice(0, -3)}[${token}]`);
      continue;
    }
    steps.push(`${token}[0]`);
  }

  return steps.length > 0 ? Option.some(`${steps.join("/")}#text`) : Option.none();
};

/**
 * An attribute's value as the source reads it, of the five predefined entities and character
 * references (an `id` or `support` key's; neither holds white space to normalize).
 *
 * @param bytes - The text.
 * @param attribute - The attribute.
 * @returns Its value.
 */
const attributeValueOf = (bytes: Uint8Array, attribute: AttributeAt) =>
  utf8
    .decode(bytes.subarray(attribute.from, attribute.to))
    .replaceAll(/&(#x[0-9a-fA-F]+|#[0-9]+|lt|gt|amp|quot|apos);/g, (_, name: string) =>
      name.startsWith("#x")
        ? String.fromCodePoint(Number.parseInt(name.slice(2), 16))
        : name.startsWith("#")
          ? String.fromCodePoint(Number.parseInt(name.slice(1), 10))
          : ({ amp: "&", apos: "'", gt: ">", lt: "<", quot: '"' } as const)[
              name as "amp" | "apos" | "gt" | "lt" | "quot"
            ],
    );

/**
 * The local part of a qname.
 *
 * @param qname - The qname.
 * @returns Its local part.
 */
const localOf = (qname: string) => qname.slice(qname.indexOf(":") + 1);

/**
 * The positions munge's source slots take: an attribute's whole value at its pointer under
 * `_attributes`; a `qti-html-content`'s whole text, the element holding no child element and
 * nothing but white space beside the slot, at the element's pointer (`/_` where it has attributes),
 * and, where it is a `qti-card`'s of a `qti-catalog`, the keys of its body entry; and a `srcset`
 * candidate's URL, inside its value, nowhere.
 *
 * @param sent - The sent text's UTF-8, the bytes munge's ranges are in.
 * @param slots - Munge's source slots.
 * @returns The positions, or none where a slot is neither, or a card's keys are missing.
 */
export const slotPositionsOf = (
  sent: Uint8Array,
  slots: readonly MungedSourceSlot[],
): Option.Option<SlotPositions> =>
  Option.flatMap(markupOf(sent), ({ attributes, elements }) => {
    const content = new Map<JsonPointer, SlotSpec>();
    const cards: CardSlot[] = [];
    const attributeOf = (element: number, local: string) =>
      Option.fromNullishOr(
        attributes.find((attribute) => attribute.element === element && attribute.qname === local),
      );
    const blank = (from: number, to: number) => sent.subarray(from, to).every(isSpace);
    for (const slot of slots) {
      const spec = { address: slot.address, digest: slot.digest };
      const attribute = attributes.find((one) => one.from <= slot.from && slot.to <= one.to);
      if (attribute !== undefined) {
        if (slot.from === attribute.from && slot.to === attribute.to) {
          content.set(`${elementPositionOf(elements, attribute.element)}@${attribute.qname}`, spec);
          continue;
        }
        if (localOf(attribute.qname) === "srcset") {
          continue;
        }

        return Option.none();
      }
      const index = elements.findIndex(
        (element) =>
          localOf(element.qname) === "qti-html-content" &&
          !element.children &&
          element.from <= slot.from &&
          slot.to <= element.to &&
          blank(element.from, slot.from) &&
          blank(slot.to, element.to),
      );
      const element = elements[index];
      if (element === undefined) {
        return Option.none();
      }
      content.set(`${elementPositionOf(elements, index)}#text`, spec);
      const card = elements[element.parent];
      const catalog = elements[card?.parent ?? -1];
      if (
        localOf(element.qname) === "qti-html-content" &&
        card !== undefined &&
        localOf(card.qname) === "qti-card" &&
        catalog !== undefined &&
        localOf(catalog.qname) === "qti-catalog"
      ) {
        const id = attributeOf(card.parent, "id");
        const support = attributeOf(element.parent, "support");
        if (Option.isNone(id) || Option.isNone(support)) {
          return Option.none();
        }
        cards.push({
          id: attributeValueOf(sent, id.value),
          spec,
          support: attributeValueOf(sent, support.value),
        });
      }
    }

    return Option.some({ cards, content });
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
 * A slot placed in a JSON text: its UTF-16 range, its digest (none for the `rawXml` slot), its
 * position.
 */
export interface PlacedJsonSlot {
  readonly digest: Option.Option<g.Sha256>;
  readonly from: number;
  readonly pointer: JsonPointer;
  readonly to: number;
}

/**
 * Which JSON positions hold a slot: the slot at a string's pointer, and how many there are, each to
 * be placed once.
 */
export interface SlotsAt {
  readonly at: (pointer: JsonPointer) => SlotSpec | undefined;
  readonly count: number;
}

/**
 * A content JSON's slots: the slot of the source place a string's pointer names, in either xml2js
 * shape ({@link positionOfPointer}).
 *
 * @param content - Each source place's slot ({@link slotPositionsOf}).
 * @returns The slots.
 */
export const contentSlotsAt = (content: ReadonlyMap<string, SlotSpec>): SlotsAt => ({
  at: (pointer) =>
    Option.getOrUndefined(Option.map(positionOfPointer(pointer), (place) => content.get(place))),
  count: content.size,
});

/**
 * A JSON's slots by their pointers (a body's, {@link bodyPositionsOf}).
 *
 * @param slots - Each pointer's slot.
 * @returns The slots.
 */
export const pointerSlotsAt = (slots: ReadonlyMap<JsonPointer, SlotSpec>): SlotsAt => ({
  at: (pointer) => slots.get(pointer),
  count: slots.size,
});

/**
 * Place the slots of a JSON text at their positions: each value string whose pointer `slotsAt`
 * names, where it reads as that slot's address, its characters between the quotes; and the
 * `rawXml` member, where it is the version's source, quotes included. Every slot of `slotsAt` is
 * placed, or the text is refused: a position the JSON does not hold as the source does is a
 * converter's or a writer's fault, never served as stored.
 *
 * @param text - The JSON text, well formed.
 * @param slotsAt - Each position's slot.
 * @param rawXml - The version's source, as the JSON would hold it, or none.
 * @returns The slots in text order, or the refusal: a repeated member name, or a slot not placed.
 */
export const jsonSlotsOf = (
  text: string,
  slotsAt: SlotsAt,
  rawXml: Option.Option<string>,
): Result.Result<readonly PlacedJsonSlot[], "duplicate" | "unplaced"> =>
  Result.flatMap(valueStringsOf(text), (strings) => {
    const placed: PlacedJsonSlot[] = [];
    for (const string of strings) {
      if (string.pointer === rawXmlPointer && Option.contains(rawXml, string.value)) {
        placed.push({
          digest: Option.none(),
          from: string.at,
          pointer: string.pointer,
          to: string.end,
        });
        continue;
      }
      const spec = slotsAt.at(string.pointer);
      if (spec !== undefined && string.value === spec.address) {
        placed.push({
          digest: Option.some(spec.digest),
          from: string.at + 1,
          pointer: string.pointer,
          to: string.end - 1,
        });
      }
    }
    const media = placed.filter((slot) => Option.isSome(slot.digest)).length;

    return media === slotsAt.count ? Result.succeed(placed) : Result.fail("unplaced");
  });

/**
 * The positions of a body's slots: each card slot at `/catalogInfo/<k>/content`, where entry `k` is
 * the one whose `id` and `support` are the card's keys. A card no entry or several entries match is
 * a refusal, as a body that holds no `catalogInfo` list where a card is slotted.
 *
 * @param body - The body JSON's value.
 * @param cards - The card slots ({@link slotPositionsOf}).
 * @returns Each position's slot, or the refusal.
 */
export const bodyPositionsOf = (
  body: unknown,
  cards: readonly CardSlot[],
): Result.Result<ReadonlyMap<JsonPointer, SlotSpec>, "unplaced"> => {
  const entries =
    body !== null && typeof body === "object" && "catalogInfo" in body ? body.catalogInfo : [];
  const list: readonly unknown[] = Array.isArray(entries) ? entries : [];
  const positions = new Map<JsonPointer, SlotSpec>();
  for (const card of cards) {
    const matched = list.flatMap((entry, k) =>
      entry !== null &&
      typeof entry === "object" &&
      "id" in entry &&
      "support" in entry &&
      entry.id === card.id &&
      entry.support === card.support
        ? [k]
        : [],
    );
    const [k] = matched;
    if (matched.length !== 1 || k === undefined) {
      return Result.fail("unplaced");
    }
    positions.set(pointerOf(["catalogInfo", String(k), "content"]), card.spec);
  }

  return Result.succeed(positions);
};
