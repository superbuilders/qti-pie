/**
 * The item body around an item's one interaction, as Alpha delivers a marked item, the one reader
 * every host holds (AlphaTest's delivery writes it, its student player and its builder's preview
 * read it): QTI 3.0.1 has the stem, a picture the child only looks at and any shown line stand in
 * `qti-item-body` around the interaction (a prompt "should not be used to contain the actual root
 * of the question", ASI Information Model 5.109), so a host shows `before`, the interaction where
 * the body places it, then `after`, with a play control beside each part that names a pre-recorded
 * read-aloud card.
 *
 * - **A block interaction, a child of the body.** `before` and `after` are the body around it, the
 *   body's one interaction.
 * - **Text entries.** A text entry stands inside a paragraph (an inline interaction), so for a body
 *   whose interactions are all text entries `inline` is the body's own blocks that hold them, from
 *   the first to the last, as authored: the interaction renders those, and the flow the blocks
 *   around them.
 * - **A block interaction inside a block of the body.** A table's cell holds a picture's interaction,
 *   its said titles in the cells beside and under it (metis's tap-point grid). Then `holder` is
 *   that block as authored with the interaction's element replaced by {@link interactionSlot}: a
 *   host draws the holder and the interaction in its slot, where the body places it.
 *
 * **One reading of the markup.** Every reader here walks one token stream ({@link tokensIn}): tags,
 * each name read once without its namespace prefix as well as as written, and CDATA sections; a
 * comment, a processing instruction or a declaration is passed over by every reader alike, so no
 * reader sees a tag a comment holds. The walk is one pass, linear in the markup: each token is
 * found from the last one's end, a quoted value never holds `<` (XML 1.0's AttValue), so a broken
 * tag costs only the text up to the next `<`, and a comment, section or instruction that never ends
 * ends the read. A character reference that names no XML character makes the item ill-formed: it
 * has no flow, and no reader throws.
 *
 * Offsets, not a DOM: every part is the item's markup as authored, the space around it trimmed, so
 * a host shows the very bytes the author wrote. `spoken` maps each read-aloud card the parts name
 * to its recording.
 *
 * **Why a leaf.** It imports nothing but arkregex, so a host outside qti-pie imports it from its
 * path with none of plate's dependencies installed: AlphaTest's backend and its player both do.
 *
 * @module
 * @see https://www.w3.org/TR/xml/#NT-AttValue
 * @see https://www.w3.org/TR/xml/#NT-Char
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_ItemBody
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl#h.read-aloud
 */
import { regex } from "arkregex";

/**
 * The body around an item's one interaction, each part as authored; a part with nothing in it is
 * absent.
 */
export interface BodyFlow {
  readonly before?: string;
  /**
   * The blocks holding a body's text entries, when its interactions are all text entries.
   */
  readonly inline?: string;
  /**
   * The block of the body holding its one block interaction, the interaction's element replaced by
   * {@link interactionSlot}.
   */
  readonly holder?: string;
  readonly after?: string;
  /**
   * Each read-aloud card the parts name (QTI `data-catalog-idref` in `before`, `inline`, `holder`
   * and `after`) to its recording's URL. The stem's card is here only where `before`, `holder` or
   * `after` shows the stem: a stem that holds its box is the text entry's, said by the question's
   * own stem recording, so it has one control.
   */
  readonly spoken?: Readonly<Record<string, string>>;
}

/**
 * The catalog every stem of Alpha's forms names (metis's audio.md): its said stem's card.
 */
export const stemCatalog = "audio-stem";

/**
 * Where a holder's interaction stands: the empty element the interaction's element is replaced by,
 * a `span`, which HTML lets every element that holds text hold, so a host that parses a holder as
 * HTML keeps the slot where the holder put it, inside a paragraph too.
 *
 * @see https://html.spec.whatwg.org/multipage/dom.html#phrasing-content
 */
export const interactionSlot = '<span data-body-flow-slot=""></span>';

/**
 * The interactions QTI 3 places inside a paragraph's text; an item body never holds one directly.
 */
const inlineInteractions: ReadonlySet<string> = new Set([
  "qti-text-entry-interaction",
  "qti-inline-choice-interaction",
  "qti-end-attempt-interaction",
]);

/**
 * A QTI interaction's element name.
 */
const interactionName = regex("^qti-[a-z-]+-interaction$");

const isInteraction = (name: string): boolean => interactionName.test(name);

/**
 * One start, end or empty-element tag: its name as written and without its prefix, where its
 * attributes stand (read only where a reader asks for one, {@link attributeOf}), and where it
 * starts and ends.
 */
interface Tag {
  readonly kind: "tag";
  readonly close: boolean;
  readonly empty: boolean;
  readonly qualified: string;
  readonly name: string;
  readonly attributesFrom: number;
  readonly attributesTo: number;
  readonly start: number;
  readonly end: number;
}

/**
 * A CDATA section and its text, or a comment, processing instruction or declaration, which carries
 * nothing any reader reads.
 */
interface Passage {
  readonly kind: "cdata" | "passed";
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

/**
 * Where the markup is not XML: a `<` that opens no tag and no passage, or a passage that never
 * ends, which ends the read.
 */
interface Broken {
  readonly kind: "broken";
  readonly start: number;
  readonly end: number;
}

/**
 * One token of markup.
 */
type Token = Tag | Passage | Broken;

/**
 * Whether the code unit at a place is XML's space: a space, a tab, a line feed or a carriage
 * return.
 */
const isSpace = (code: number): boolean =>
  code === 0x20 || code === 0x9 || code === 0xa || code === 0xd;

/**
 * Whether the code unit at a place may start an element's name, as the reader takes one: a Latin
 * letter or `_`.
 */
const isNameStart = (code: number): boolean =>
  (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a) || code === 0x5f;

/**
 * Whether the code unit at a place may continue an element's name: a name's start, a digit, `.`,
 * `:` or `-`.
 */
const isNameCharacter = (code: number): boolean =>
  isNameStart(code) ||
  (code >= 0x30 && code <= 0x39) ||
  code === 0x2e ||
  code === 0x3a ||
  code === 0x2d;

/**
 * Whether the code unit at a place ends an attribute's name: space, `=`, `/`, `>`, `<`, a quote,
 * or the end of the markup (`NaN`).
 */
const endsAttributeName = (code: number): boolean =>
  Number.isNaN(code) ||
  isSpace(code) ||
  code === 0x3d ||
  code === 0x2f ||
  code === 0x3e ||
  code === 0x3c ||
  code === 0x22 ||
  code === 0x27;

/**
 * The tag at `start`, a `<` that opens no passage, or `undefined` when none stands there: XML's
 * start, end and empty-element tags, each attribute a name, `=` and a quoted value, separated from
 * the name before it by space. It never reads past the next `<`, which no tag holds.
 */
function tagAt(xml: string, start: number): Tag | undefined {
  let at = start + 1;
  const close = xml.charCodeAt(at) === 0x2f;
  if (close) {
    at += 1;
  }
  const nameStart = at;
  if (!isNameStart(xml.charCodeAt(at))) {
    return undefined;
  }
  while (isNameCharacter(xml.charCodeAt(at))) {
    at += 1;
  }
  const qualified = xml.slice(nameStart, at);
  const attributesFrom = at;
  for (;;) {
    const spaced = isSpace(xml.charCodeAt(at));
    while (isSpace(xml.charCodeAt(at))) {
      at += 1;
    }
    const next = xml.charCodeAt(at);
    const empty = next === 0x2f && !close && xml.charCodeAt(at + 1) === 0x3e;
    if (next === 0x3e || empty) {
      return {
        attributesFrom,
        attributesTo: at,
        close,
        empty,
        end: at + (empty ? 2 : 1),
        kind: "tag",
        name: qualified.slice(qualified.indexOf(":") + 1),
        qualified,
        start,
      };
    }
    if (Number.isNaN(next) || next === 0x3c || close || !spaced) {
      return undefined;
    }
    const attributeStart = at;
    while (!endsAttributeName(xml.charCodeAt(at))) {
      at += 1;
    }
    const named = at > attributeStart;
    while (isSpace(xml.charCodeAt(at))) {
      at += 1;
    }
    if (!named || xml.charCodeAt(at) !== 0x3d) {
      return undefined;
    }
    at += 1;
    while (isSpace(xml.charCodeAt(at))) {
      at += 1;
    }
    const quote = xml.charCodeAt(at);
    if (quote !== 0x22 && quote !== 0x27) {
      return undefined;
    }
    const valueStart = at + 1;
    at = valueStart;
    while (at < xml.length && xml.charCodeAt(at) !== quote && xml.charCodeAt(at) !== 0x3c) {
      at += 1;
    }
    if (xml.charCodeAt(at) !== quote) {
      return undefined;
    }
    at += 1;
  }
}

/**
 * A kind of passage: the text that opens it, the text that ends it, and whether it is CDATA, whose
 * text is read, or passed over.
 */
interface PassageKind {
  readonly kind: Passage["kind"];
  readonly opener: string;
  readonly closer: string;
}

const comment: PassageKind = { closer: "-->", kind: "passed", opener: "<!--" };
const cdata: PassageKind = { closer: "]]>", kind: "cdata", opener: "<![CDATA[" };
const instruction: PassageKind = { closer: "?>", kind: "passed", opener: "<?" };
const declaration: PassageKind = { closer: ">", kind: "passed", opener: "<!" };

/**
 * The passage a `<!` or `<?` at `start` opens, or `undefined` where the `<` opens none.
 */
function passageAt(xml: string, start: number): PassageKind | undefined {
  const second = xml.charCodeAt(start + 1);
  if (second === 0x3f) {
    return instruction;
  }
  if (second !== 0x21) {
    return undefined;
  }
  return xml.startsWith(comment.opener, start)
    ? comment
    : xml.startsWith(cdata.opener, start)
      ? cdata
      : declaration;
}

/**
 * Every token of `xml`, in order, in one pass: each found from the last one's end. A `<` that
 * opens no token is broken markup and the scan goes on from the next `<`; a passage that never
 * ends is broken markup that ends the read, since no later passage of its kind could end either.
 */
function tokensIn(xml: string): ReadonlyArray<Token> {
  const tokens: Array<Token> = [];
  let at = xml.indexOf("<");
  while (at !== -1) {
    const passage = passageAt(xml, at);
    if (passage === undefined) {
      const tag = tagAt(xml, at);
      tokens.push(tag ?? { end: at + 1, kind: "broken", start: at });
      at = xml.indexOf("<", tag === undefined ? at + 1 : tag.end);
    } else {
      const closed = xml.indexOf(passage.closer, at + passage.opener.length);
      if (closed === -1) {
        tokens.push({ end: xml.length, kind: "broken", start: at });
        return tokens;
      }
      const end = closed + passage.closer.length;
      tokens.push({
        end,
        kind: passage.kind,
        start: at,
        text: xml.slice(at + passage.opener.length, closed),
      });
      at = xml.indexOf("<", end);
    }
  }
  return tokens;
}

/**
 * Whether a code point is a character XML admits.
 */
const isXmlCharacter = (point: number): boolean =>
  point === 0x9 ||
  point === 0xa ||
  point === 0xd ||
  (point >= 0x20 && point <= 0xd7ff) ||
  (point >= 0xe000 && point <= 0xfffd) ||
  (point >= 0x10000 && point <= 0x10ffff);

/**
 * The longest reference this reader decodes with its `&` and `;`, `&#x10FFFF;`: a `;` farther
 * from its `&` ends no reference.
 */
const longestReference = 10;

/**
 * XML's five predefined entities, by name.
 */
const predefined: ReadonlyMap<string, string> = new Map([
  ["amp", "&"],
  ["apos", "'"],
  ["gt", ">"],
  ["lt", "<"],
  ["quot", '"'],
]);

/**
 * A character reference's hexadecimal digits.
 */
const hexDigits = regex("^[0-9A-Fa-f]+$");

/**
 * A character reference's decimal digits.
 */
const decimalDigits = regex("^[0-9]+$");

/**
 * The code point a character reference's body (`#n` or `#xh`) writes, `undefined` when the body
 * is no character reference, and `NaN` when it is one that names no XML character.
 */
function pointOf(body: string): number | undefined {
  const hex = body.startsWith("#x");
  const digits = body.slice(hex ? 2 : 1);
  if (!body.startsWith("#")) {
    return undefined;
  }
  const written =
    digits !== "" && (hex ? hexDigits : decimalDigits).test(digits)
      ? hex
        ? Number.parseInt(digits, 16)
        : Number.parseInt(digits, 10)
      : Number.NaN;
  return isXmlCharacter(written) ? written : Number.NaN;
}

/**
 * Text as XML reads it: its five predefined entities and its character references decoded, any
 * other `&` kept as written; `undefined` when a character reference names no XML character, which
 * makes the text ill-formed. One pass: each `&`'s `;` is looked for within the longest reference.
 */
function decoded(text: string): string | undefined {
  let out = "";
  let cursor = 0;
  for (let amp = text.indexOf("&"); amp !== -1; amp = text.indexOf("&", amp + 1)) {
    const semicolon = text.slice(amp, amp + longestReference).indexOf(";");
    const body = semicolon === -1 ? "" : text.slice(amp + 1, amp + semicolon);
    const point = pointOf(body);
    if (Number.isNaN(point)) {
      return undefined;
    }
    const character =
      predefined.get(body) ?? (point === undefined ? undefined : String.fromCodePoint(point));
    if (character !== undefined) {
      out += text.slice(cursor, amp) + character;
      cursor = amp + semicolon + 1;
    }
  }
  return out + text.slice(cursor);
}

/**
 * Every attribute of a tag as written, each name and its value still encoded, read from where the
 * tokenizer found them: it admitted only a name, `=` and a quoted value for each, so each is read
 * by those three steps.
 */
function attributesOf(xml: string, tag: Tag): ReadonlyArray<readonly [string, string]> {
  const attributes: Array<readonly [string, string]> = [];
  let at = tag.attributesFrom;
  for (;;) {
    while (isSpace(xml.charCodeAt(at))) {
      at += 1;
    }
    if (at >= tag.attributesTo) {
      return attributes;
    }
    const nameFrom = at;
    while (!endsAttributeName(xml.charCodeAt(at))) {
      at += 1;
    }
    const name = xml.slice(nameFrom, at);
    at = xml.indexOf("=", at) + 1;
    while (isSpace(xml.charCodeAt(at))) {
      at += 1;
    }
    const quote = xml[at] === "'" ? "'" : '"';
    const valueFrom = at + 1;
    at = xml.indexOf(quote, valueFrom);
    attributes.push([name, xml.slice(valueFrom, at)]);
    at += 1;
  }
}

/**
 * One attribute of a tag, by its exact name, decoded as XML reads it; `undefined` where the tag has
 * none or its value is ill-formed.
 */
function attributeOf(xml: string, tag: Tag, name: string): string | undefined {
  const found = attributesOf(xml, tag).find(([attribute]) => attribute === name);
  return found === undefined ? undefined : decoded(found[1]);
}

/**
 * Whether the `&` at `amp` opens no character reference, or one that names an XML character.
 */
function referenceHolds(xml: string, amp: number): boolean {
  const semicolon = xml.slice(amp, amp + longestReference).indexOf(";");
  return semicolon === -1 || !Number.isNaN(pointOf(xml.slice(amp + 1, amp + semicolon)));
}

/**
 * Whether markup is XML as this reader reads it: no `<` that opens nothing, no passage that never
 * ends, and every character reference, in an attribute value or in text, naming an XML character.
 * The text of a CDATA section, a comment or an instruction holds no reference. One walk of the
 * markup's `&`s beside its tokens.
 */
function wellFormed(xml: string, tokens: ReadonlyArray<Token>): boolean {
  if (tokens.some((token) => token.kind === "broken")) {
    return false;
  }
  let next = 0;
  for (let amp = xml.indexOf("&"); amp !== -1; amp = xml.indexOf("&", amp + 1)) {
    while ((tokens[next]?.end ?? Number.POSITIVE_INFINITY) <= amp) {
      next += 1;
    }
    const token = tokens[next];
    const passed = token !== undefined && token.kind !== "tag" && token.start <= amp;
    if (!passed && !referenceHolds(xml, amp)) {
      return false;
    }
  }
  return true;
}

/**
 * Whether `record` holds `key` itself, never through its prototype (a catalog id like
 * "constructor").
 */
export const ownKey = (record: object, key: string): boolean => Object.hasOwn(record, key);

/**
 * Every catalog a start or empty-element tag among the tokens names with `data-catalog-idref`.
 */
function catalogsOf(xml: string, tokens: Iterable<Token>): Set<string> {
  const named = new Set<string>();
  for (const token of tokens) {
    const catalog =
      token.kind === "tag" && !token.close
        ? attributeOf(xml, token, "data-catalog-idref")
        : undefined;
    if (catalog !== undefined && catalog !== "") {
      named.add(catalog);
    }
  }
  return named;
}

/**
 * Every catalog an element of `fragment` names with `data-catalog-idref`.
 */
export const catalogsNamedIn = (fragment: string): Set<string> =>
  catalogsOf(fragment, tokensIn(fragment));

/**
 * A recording a player may play: an http(s) URL, and nothing else (javascript:, data:, a relative
 * path).
 */
const playable = regex("^https?://\\S", "iu");

const isPlayable = (url: string): boolean => playable.test(url);

/**
 * The recording of each catalog asked for among an item's tokens ({@link spokenCards}).
 */
function spokenOf(
  rawXml: string,
  tokens: Iterable<Token>,
  ids: ReadonlySet<string>,
): Record<string, string> {
  const found: Record<string, string> = {};
  if (ids.size === 0) {
    return found;
  }
  let catalog: string | undefined;
  let spoken = false;
  let file: { readonly from: number; readonly text: string } | undefined;
  for (const token of tokens) {
    if (file !== undefined) {
      const text = decoded(rawXml.slice(file.from, token.start));
      if (token.kind !== "tag" && text !== undefined) {
        file = {
          from: token.end,
          text: file.text + text + (token.kind === "cdata" ? token.text : ""),
        };
        continue;
      }
      const url = text === undefined ? "" : (file.text + text).trim();
      file = undefined;
      if (catalog !== undefined && isPlayable(url)) {
        Object.defineProperty(found, catalog, {
          configurable: true,
          enumerable: true,
          value: url,
          writable: true,
        });
        catalog = undefined;
        spoken = false;
      }
    }
    if (token.kind !== "tag") {
      continue;
    }
    if (token.name === "qti-catalog") {
      const id = token.close ? undefined : attributeOf(rawXml, token, "id");
      catalog = id !== undefined && ids.has(id) && !ownKey(found, id) ? id : undefined;
      spoken = false;
    } else if (token.name === "qti-card") {
      spoken =
        !token.close && catalog !== undefined && attributeOf(rawXml, token, "support") === "spoken";
    } else if (token.name === "qti-file-href" && !token.close && !token.empty && spoken) {
      file = { from: token.end, text: "" };
    }
  }
  return found;
}

/**
 * The recording each `<qti-catalog id>` holds on its spoken card (QTI 3 pre-recorded read-aloud:
 * `qti-catalog > qti-card support="spoken" > qti-card-entry > qti-file-href`), for the ids asked:
 * the first such file of each catalog that a player may play (http or https; any other is no
 * recording). A file is its text and CDATA up to the next tag, decoded and trimmed.
 */
export const spokenCards = (rawXml: string, ids: ReadonlySet<string>): Record<string, string> =>
  spokenOf(rawXml, tokensIn(rawXml), ids);

/**
 * The feedback elements QTI 3 keeps from the candidate until their outcome shows them: the modal,
 * the block and the inline kind.
 */
const feedbackKinds: ReadonlyArray<string> = [
  "qti-modal-feedback",
  "qti-feedback-block",
  "qti-feedback-inline",
];

/**
 * A stretch of the item's markup, by its offsets.
 */
interface Span {
  readonly start: number;
  readonly end: number;
}

/**
 * The feedback spans among the tokens, outermost, disjoint and in order: the tags paired first and
 * only the outermost paired spans kept. A closing tag pairs with the nearest open tag of its kind,
 * and open tags above that one were never closed and pair with nothing, so a feedback element
 * nested in another goes with its parent and an opening tag with no partner stays as written.
 */
function feedbackOf(tokens: ReadonlyArray<Token>): ReadonlyArray<Span> {
  const open: ReadonlyArray<Array<number>> = feedbackKinds.map((): Array<number> => []);
  const spans: Array<Span> = [];
  for (const token of tokens) {
    const starts = token.kind === "tag" ? open[feedbackKinds.indexOf(token.name)] : undefined;
    if (token.kind !== "tag" || starts === undefined) {
      continue;
    }
    if (token.close) {
      const partner = starts.pop();
      if (partner === undefined) {
        continue;
      }
      for (const above of open) {
        while (above.length > 0 && (above.at(-1) ?? -1) > partner) {
          above.pop();
        }
      }
      while (spans.length > 0 && (spans.at(-1)?.start ?? -1) > partner) {
        spans.pop();
      }
      spans.push({ end: token.end, start: partner });
    } else if (token.empty) {
      spans.push({ end: token.end, start: token.start });
    } else {
      starts.push(token.start);
    }
  }
  return spans;
}

/**
 * An item's body as the child is shown it, read from the item's tokens: where its markup starts
 * and ends, its feedback, and its tokens but the feedback's, each in the item's offsets.
 */
interface Shown {
  readonly start: number;
  readonly end: number;
  readonly feedback: ReadonlyArray<Span>;
  readonly tokens: ReadonlyArray<Token>;
}

/**
 * The body among an item's tokens: from the end of its first start tag to the start of the first
 * end tag of a body after it, its feedback and the tokens the feedback does not hold; `undefined`
 * when the item has no body.
 */
function shownOf(tokens: ReadonlyArray<Token>): Shown | undefined {
  const open = tokens.findIndex(
    (token) =>
      token.kind === "tag" && token.name === "qti-item-body" && !token.close && !token.empty,
  );
  const close = tokens.findIndex(
    (token, at) =>
      at > open && token.kind === "tag" && token.name === "qti-item-body" && token.close,
  );
  const [first, last] = [tokens[open], tokens[close]];
  if (open === -1 || close === -1 || first === undefined || last === undefined) {
    return undefined;
  }
  const inside = tokens.slice(open + 1, close);
  const feedback = feedbackOf(inside);
  let next = 0;
  const kept = inside.filter((token) => {
    while ((feedback[next]?.end ?? Number.POSITIVE_INFINITY) <= token.start) {
      next += 1;
    }
    const span = feedback[next];
    return span === undefined || token.start < span.start;
  });
  return { end: last.start, feedback, start: first.end, tokens: kept };
}

/**
 * The item's markup from `start` to `end` as the child is shown it: the feedback spans in it cut
 * out, the rest byte for byte.
 */
function shownText(rawXml: string, shown: Shown, start: number, end: number): string {
  let text = "";
  let cursor = start;
  for (const span of shown.feedback) {
    if (span.end <= cursor || span.start >= end) {
      continue;
    }
    text += rawXml.slice(cursor, span.start);
    cursor = span.end;
  }
  return text + rawXml.slice(cursor, end);
}

/**
 * The inside of an item's `qti-item-body` as the child is shown it, its feedback removed, or
 * `undefined` when the item has no body: from the end of the body's first start tag to the start
 * of the first end tag of a body after it.
 */
export function shownItemBody(rawXml: string): string | undefined {
  const shown = shownOf(tokensIn(rawXml));
  return shown === undefined ? undefined : shownText(rawXml, shown, shown.start, shown.end);
}

/**
 * A child of the body: its name, its span, the interactions it is or holds, and the outermost
 * ones' spans inside it.
 */
interface Child {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly interactions: ReadonlyArray<string>;
  readonly held: ReadonlyArray<Span>;
}

/**
 * The body's children from its shown tokens, or `undefined` when its markup does not nest: every
 * end tag closes the element open last, by the name it was opened with (a stack of the open
 * elements' names).
 */
function childrenOf(tokens: ReadonlyArray<Token>): ReadonlyArray<Child> | undefined {
  const children: Array<Child> = [];
  const opened: Array<string> = [];
  let open:
    | { qualified: string; start: number; interactions: Array<string>; held: Array<Span> }
    | undefined;
  let inner: { start: number; depth: number } | undefined;
  for (const token of tokens) {
    if (token.kind !== "tag") {
      continue;
    }
    if (token.close) {
      if (opened.pop() !== token.qualified) {
        return undefined;
      }
      if (opened.length === inner?.depth) {
        open?.held.push({ end: token.end, start: inner.start });
        inner = undefined;
      }
      if (opened.length === 0 && open !== undefined) {
        children.push({
          end: token.end,
          held: open.held,
          interactions: open.interactions,
          name: token.name,
          start: open.start,
        });
        open = undefined;
      }
      continue;
    }
    const interaction = isInteraction(token.name);
    if (opened.length === 0) {
      if (token.empty) {
        children.push({
          end: token.end,
          held: [],
          interactions: interaction ? [token.name] : [],
          name: token.name,
          start: token.start,
        });
      } else {
        open = {
          held: [],
          interactions: interaction ? [token.name] : [],
          qualified: token.qualified,
          start: token.start,
        };
      }
    } else if (open !== undefined && interaction) {
      open.interactions.push(token.name);
      if (inner === undefined) {
        if (token.empty) {
          open.held.push({ end: token.end, start: token.start });
        } else {
          inner = { depth: opened.length, start: token.start };
        }
      }
    }
    if (!token.empty) {
      opened.push(token.qualified);
    }
  }
  return opened.length === 0 ? children : undefined;
}

/**
 * The shown tokens that stand wholly inside one of the spans.
 */
const tokensWithin = (tokens: ReadonlyArray<Token>, spans: ReadonlyArray<Span>): Array<Token> =>
  tokens.filter((token) =>
    spans.some((span) => token.start >= span.start && token.end <= span.end),
  );

/**
 * The body flow of an item: the body around its one interaction, a block one and a child of
 * `qti-item-body`; or, when no interaction is a child of the body and every interaction in it is a
 * text entry, the body around the blocks that hold them (`inline`); or, when no interaction is a
 * child of the body and one child of it holds the body's one interaction, a block one, the body
 * around that child, which is the `holder`. With nothing around the interaction its parts are
 * absent, and the flow still holds it. `undefined` when the item has no body, when its body holds
 * an interaction beside the one a case takes, when no case fits, when the markup does not nest, or
 * when a character reference in it names no XML character.
 *
 * The item is read once into tokens, and every part, and every card a part names, is read from
 * those tokens, so the read is one pass over the markup and a walk of its tokens.
 */
export function bodyFlow(rawXml: string): BodyFlow | undefined {
  const tokens = tokensIn(rawXml);
  const shown = shownOf(tokens);
  if (shown === undefined || !wellFormed(rawXml, tokens)) {
    return undefined;
  }
  const children = childrenOf(shown.tokens);
  if (children === undefined) {
    return undefined;
  }
  const direct = children.filter((child) => isInteraction(child.name));
  const holders = children.filter((child) => child.interactions.length > 0);
  const [only] = holders;
  const last = holders.at(-1);
  const one =
    holders.length === 1 &&
    only?.interactions.length === 1 &&
    !inlineInteractions.has(only.interactions[0] ?? "")
      ? only
      : undefined;
  const [held] = one?.held ?? [];
  let around: Span;
  let inline: Span | undefined;
  let holder: ReadonlyArray<Span> = [];
  if (one !== undefined && direct.length === 1) {
    around = one;
  } else if (
    direct.length === 0 &&
    only !== undefined &&
    last !== undefined &&
    holders.every((child) =>
      child.interactions.every((name) => name === "qti-text-entry-interaction"),
    )
  ) {
    around = { end: last.end, start: only.start };
    inline = around;
  } else if (one !== undefined && direct.length === 0 && held !== undefined) {
    around = one;
    holder = [
      { end: held.start, start: one.start },
      { end: one.end, start: held.end },
    ];
  } else {
    return undefined;
  }

  const text = (span: Span): string => shownText(rawXml, shown, span.start, span.end);
  const beforeSpan: Span = { end: around.start, start: shown.start };
  const afterSpan: Span = { end: shown.end, start: around.end };
  const before = text(beforeSpan).trim();
  const after = text(afterSpan).trim();
  const [heldBefore, heldAfter] = holder;
  const holderText =
    heldBefore === undefined || heldAfter === undefined
      ? ""
      : `${text(heldBefore)}${interactionSlot}${text(heldAfter)}`;
  const inlineText = inline === undefined ? "" : text(inline);
  const named = catalogsOf(rawXml, tokensWithin(shown.tokens, [beforeSpan, ...holder, afterSpan]));
  for (const catalog of catalogsOf(
    rawXml,
    tokensWithin(shown.tokens, inline === undefined ? [] : [inline]),
  )) {
    if (catalog !== stemCatalog) {
      named.add(catalog);
    }
  }
  const spoken = spokenOf(rawXml, tokens, named);
  return {
    ...(before === "" ? {} : { before }),
    ...(inlineText === "" ? {} : { inline: inlineText }),
    ...(holderText === "" ? {} : { holder: holderText }),
    ...(after === "" ? {} : { after }),
    ...(Object.keys(spoken).length > 0 ? { spoken } : {}),
  };
}

/**
 * Whether the body flow draws the stem's play control itself: its `spoken` names the stem's
 * catalog, which {@link bodyFlow} names only where `before`, `holder` or `after` shows the stem.
 * Then no interaction draws the question's stem control as well; one control per said part either
 * way.
 */
export const flowSaysStem = (flow: BodyFlow | undefined): boolean =>
  ownKey(flow?.spoken ?? {}, stemCatalog);

/**
 * Whether a delivered `spoken` is one {@link bodyFlow} writes: absent, or an object whose every own
 * value is a recording a player may play.
 */
const spokenHolds = (spoken: unknown): boolean =>
  spoken === undefined ||
  (typeof spoken === "object" &&
    spoken !== null &&
    !Array.isArray(spoken) &&
    Object.values(spoken).every((url: unknown) => typeof url === "string" && isPlayable(url)));

/**
 * The body flow a delivered item body carries (its `"body-flow"` field, which delivery writes from
 * {@link bodyFlow}), when it is one: an object whose own parts are each absent or a string and
 * whose own `spoken` is absent or maps each card to a recording a player may play, read into a
 * flow of its own, so nothing its prototype holds reaches a host.
 */
export function deliveredBodyFlow(itemBody: unknown): BodyFlow | undefined {
  if (typeof itemBody !== "object" || itemBody === null) {
    return undefined;
  }
  const flow: unknown = Object.hasOwn(itemBody, "body-flow")
    ? Reflect.get(itemBody, "body-flow")
    : undefined;
  if (typeof flow !== "object" || flow === null || Array.isArray(flow)) {
    return undefined;
  }
  const own = (part: string): unknown =>
    Object.hasOwn(flow, part) ? Reflect.get(flow, part) : undefined;
  const [before, inline, holder, after] = ["before", "inline", "holder", "after"].map(own);
  const spoken = own("spoken");
  if (
    ![before, inline, holder, after].every(
      (part) => part === undefined || typeof part === "string",
    ) ||
    !spokenHolds(spoken)
  ) {
    return undefined;
  }
  return {
    ...(typeof before === "string" ? { before } : {}),
    ...(typeof inline === "string" ? { inline } : {}),
    ...(typeof holder === "string" ? { holder } : {}),
    ...(typeof after === "string" ? { after } : {}),
    ...(typeof spoken === "object" && spoken !== null
      ? {
          spoken: Object.fromEntries(
            Object.entries(spoken).filter(
              (entry): entry is [string, string] => typeof entry[1] === "string",
            ),
          ),
        }
      : {}),
  };
}
