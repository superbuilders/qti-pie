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
 * ends the read. An `&` that opens no complete reference XML admits (a numeric one naming an XML
 * character, or one of its five predefined entities) makes the item ill-formed: it has no flow, and
 * no reader throws. A host that reads more of a document than its flow reads it through the same
 * reader: {@link markupPieces} gives a document's tags and text and the passages it reads as no
 * tags, {@link documentPieces} its shown body as well, and {@link cardRecordings} its spoken cards
 * under the host's own narrowing (Alpha's read-aloud check, `alpha/read-aloud-recorded.ts`, reads
 * them).
 *
 * Offsets, not a DOM: every part is the item's markup as authored, the space around it trimmed, so
 * a host shows the very bytes the author wrote. `spoken` maps each read-aloud card the parts name
 * to its recording.
 *
 * **One form of a media reference.** QTI 3.0.1 types a `qti-file-href`, like every media reference,
 * as an anyURI, and a relative reference is resolved against the base of the document that holds it
 * (RFC 3986 §5.1). So each recording is read once, where its document enters, into the one value it
 * names: the absolute {@link URL}, resolved against the base its reader is given. A reference
 * written absolute, written relative, or rewritten by a host's proxy into a same-origin path is the
 * same value to every reader, and a host draws it through its own render function. What QTI admits
 * is never narrowed here: a narrowing Alpha wants beyond QTI is a check of the checks ETL
 * (`alpha/checks.ts`), never this reader.
 *
 * **What the candidate is shown.** The body as the child is shown it holds no feedback (its outcome
 * shows it after an answer) and no rubric block whose `view` does not name the candidate, read as
 * plate's model reads it (`namesCandidate`, `#plate/content/view.ts`): an AI grader's rubric,
 * `view="scorer"`, is never a part of a flow (edu-maintenance#3459).
 *
 * **Why a leaf.** It imports nothing but arkregex and plate's reading of a rubric block's `view`,
 * itself a leaf of arkregex alone, so a host outside qti-pie imports it from its path with none of
 * plate's dependencies installed: AlphaTest's backend and its player both do.
 *
 * @module
 * @see https://www.w3.org/TR/xml/#NT-AttValue
 * @see https://www.w3.org/TR/xml/#NT-Char
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_ItemBody
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl#h.read-aloud
 */
import { regex } from "arkregex";
import { namesCandidate } from "#plate/content/view.ts";

/**
 * The work one read does: one for each iteration of each reader's loop, and one for each character
 * a scan of the markup passes (a search, a slice, a trim, a pattern's test, a search of the token
 * kinds). A read linear in the markup does work linear in its length on any machine at any load,
 * which the suite holds (`body-flow.test.ts`, "linear"), where a CPU reading could not. Each read
 * makes its own ({@link meter}), so no read shares another's count.
 */
interface Work {
  done: number;
}

/**
 * A read's own work, from nothing.
 *
 * @returns The work.
 */
const meter = (): Work => ({ done: 0 });

/**
 * Count one iteration of a reader's loop.
 *
 * @param work - The read's work.
 */
const step = (work: Work): void => {
  work.done += 1;
};

/**
 * Count the characters a scan passes.
 *
 * @param work - The read's work.
 * @param characters - How many.
 */
const scanned = (work: Work, characters: number): void => {
  work.done += characters;
};

/**
 * The index of `needle` in `text` at or after `from`, or -1, counting the characters the search
 * passes.
 *
 * @param work - The read's work.
 * @param text - The text.
 * @param needle - What is sought.
 * @param from - Where the search starts.
 * @returns The index, or -1.
 */
const seek = (work: Work, text: string, needle: string, from: number): number => {
  const at = text.indexOf(needle, from);
  scanned(work, Math.max(0, (at === -1 ? text.length : at + needle.length) - from));

  return at;
};

/**
 * The part of `text` from `from` to `to`, counting its characters.
 *
 * @param work - The read's work.
 * @param text - The text.
 * @param from - Its start.
 * @param to - Its end.
 * @returns The part.
 */
const sliceOf = (work: Work, text: string, from: number, to: number): string => {
  const part = text.slice(from, to);
  scanned(work, part.length);

  return part;
};

/**
 * `text` without its outer whitespace, counting its characters.
 *
 * @param work - The read's work.
 * @param text - The text.
 * @returns It trimmed.
 */
const trimOf = (work: Work, text: string): string => {
  scanned(work, text.length);

  return text.trim();
};

/**
 * The body around an item's one interaction, each part as authored; a part with nothing in it is
 * absent. A flow is of one shape ({@link BodyFlow}): around a block interaction that is a child of
 * the body, around the blocks holding its text entries (`inline`), or around the block holding its
 * one block interaction (`holder`), never both of the last two.
 */
interface FlowAround {
  readonly before?: string;
  readonly after?: string;
  /**
   * Each read-aloud card the parts name (QTI `data-catalog-idref` in `before`, `inline`, `holder`
   * and `after`) to its recording, resolved against the document's base. The stem's card is here
   * only where `before`, `holder` or `after` shows the stem: a stem that holds its box is the text
   * entry's, said by the question's own stem recording, so it has one control. A flow written as
   * JSON writes each recording as its `href` (`URL.prototype.toJSON`).
   */
  readonly spoken?: Readonly<Record<string, URL>>;
}

/**
 * A flow around a block interaction that is a child of the body.
 */
interface DirectFlow extends FlowAround {
  readonly inline?: never;
  readonly holder?: never;
}

/**
 * A flow around the blocks holding a body's text entries, when its interactions are all text
 * entries.
 */
interface InlineFlow extends FlowAround {
  /**
   * The blocks holding the body's text entries.
   */
  readonly inline: string;
  readonly holder?: never;
}

/**
 * A flow around the block of the body holding its one block interaction.
 */
interface HolderFlow extends FlowAround {
  /**
   * The block, the interaction's element replaced by {@link interactionSlot}.
   */
  readonly holder: string;
  readonly inline?: never;
}

/**
 * The body around an item's one interaction, by its shape: its parts as authored, each absent
 * where nothing is in it, `inline` and `holder` never both.
 */
export type BodyFlow = DirectFlow | HolderFlow | InlineFlow;

/**
 * The catalog every stem of Alpha's forms names (metis's audio.md): its said stem's card.
 */
export const stemCatalog = "audio-stem";

/**
 * The element an item's body is.
 */
const itemBodyName: BodyName = "qti-item-body";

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

const isInteraction = (work: Work, name: string): boolean => {
  scanned(work, name.length);

  return interactionName.test(name);
};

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
 * The kinds of token, each a code: a start tag, an end tag, an empty-element tag, a CDATA section,
 * a passage every reader passes over (a comment, a processing instruction, a declaration), and
 * broken markup (a `<` that opens no token, or a passage that never ends).
 */
const startTag = 0;
const endTag = 1;
const emptyTag = 2;
const cdataSection = 3;
const passedOver = 4;
const broken = 5;

/**
 * An item's tokens, in order, as columns of numbers: each token's kind, where it starts and ends,
 * and for a tag where its name as written starts, where its name without its prefix starts, where
 * its name ends (its attributes start there) and where its attributes end. Numbers, not an object
 * a token, so a read allocates a few arrays for the whole item and its cost grows with the item
 * alone, not with the collector's work over many small objects.
 */
interface Tokens {
  readonly count: number;
  readonly kinds: Uint8Array;
  readonly starts: Int32Array;
  readonly ends: Int32Array;
  readonly names: Int32Array;
  readonly locals: Int32Array;
  readonly nameEnds: Int32Array;
  readonly attributesTo: Int32Array;
}

/**
 * Whether a kind of token is a tag.
 */
const isTag = (kind: number | undefined): boolean =>
  kind === startTag || kind === endTag || kind === emptyTag;

/**
 * Whether token `i` is a tag whose name without its prefix is `name`.
 */
const nameIs = (xml: string, tokens: Tokens, i: number, name: string): boolean => {
  const local = tokens.locals[i] ?? 0;
  return (
    isTag(tokens.kinds[i]) &&
    (tokens.nameEnds[i] ?? 0) - local === name.length &&
    xml.startsWith(name, local)
  );
};

/**
 * Token `i`'s name without its prefix.
 */
const localNameOf = (work: Work, xml: string, tokens: Tokens, i: number): string =>
  sliceOf(work, xml, tokens.locals[i] ?? 0, tokens.nameEnds[i] ?? 0);

/**
 * Whether tokens `i` and `j` are tags of the same name as written.
 */
function sameName(work: Work, xml: string, tokens: Tokens, i: number, j: number): boolean {
  const a = tokens.names[i] ?? 0;
  const b = tokens.names[j] ?? 0;
  const length = (tokens.nameEnds[i] ?? 0) - a;
  if ((tokens.nameEnds[j] ?? 0) - b !== length) {
    return false;
  }
  for (let k = 0; k < length; k += 1) {
    step(work);
    if (xml.charCodeAt(a + k) !== xml.charCodeAt(b + k)) {
      return false;
    }
  }
  return true;
}

/**
 * Where the tag at `start` ends, a `<` that opens no passage, writing its columns into token
 * `index`, or `-1` when no tag stands there: XML's start, end and empty-element tags, each
 * attribute a name, `=` and a quoted value, separated from the name before it by space. It never
 * reads past the next `<`, which no tag holds.
 */
function tagAt(work: Work, xml: string, start: number, tokens: Tokens, index: number): number {
  let at = start + 1;
  const close = xml.charCodeAt(at) === 0x2f;
  if (close) {
    at += 1;
  }
  const nameStart = at;
  if (!isNameStart(xml.charCodeAt(at))) {
    return -1;
  }
  let local = at;
  while (isNameCharacter(xml.charCodeAt(at))) {
    step(work);
    if (xml.charCodeAt(at) === 0x3a) {
      local = at + 1;
    }
    at += 1;
  }
  const nameEnd = at;
  for (;;) {
    step(work);
    const spaced = isSpace(xml.charCodeAt(at));
    while (isSpace(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    const next = xml.charCodeAt(at);
    const empty = next === 0x2f && !close && xml.charCodeAt(at + 1) === 0x3e;
    if (next === 0x3e || empty) {
      tokens.kinds[index] = close ? endTag : empty ? emptyTag : startTag;
      tokens.starts[index] = start;
      tokens.ends[index] = at + (empty ? 2 : 1);
      tokens.names[index] = nameStart;
      tokens.locals[index] = local;
      tokens.nameEnds[index] = nameEnd;
      tokens.attributesTo[index] = at;
      return at + (empty ? 2 : 1);
    }
    if (Number.isNaN(next) || next === 0x3c || close || !spaced) {
      return -1;
    }
    const attributeStart = at;
    while (!endsAttributeName(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    const named = at > attributeStart;
    while (isSpace(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    if (!named || xml.charCodeAt(at) !== 0x3d) {
      return -1;
    }
    at += 1;
    while (isSpace(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    const quote = xml.charCodeAt(at);
    if (quote !== 0x22 && quote !== 0x27) {
      return -1;
    }
    at += 1;
    while (at < xml.length && xml.charCodeAt(at) !== quote && xml.charCodeAt(at) !== 0x3c) {
      step(work);
      at += 1;
    }
    if (xml.charCodeAt(at) !== quote) {
      return -1;
    }
    at += 1;
  }
}

/**
 * A kind of passage: the text that opens it, the text that ends it, and whether it is CDATA, whose
 * text is read, or passed over.
 */
interface PassageKind {
  readonly kind: typeof cdataSection | typeof passedOver;
  readonly opener: string;
  readonly closer: string;
}

const comment: PassageKind = { closer: "-->", kind: passedOver, opener: "<!--" };
const cdata: PassageKind = { closer: "]]>", kind: cdataSection, opener: "<![CDATA[" };
const instruction: PassageKind = { closer: "?>", kind: passedOver, opener: "<?" };
const declaration: PassageKind = { closer: ">", kind: passedOver, opener: "<!" };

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
 * The columns are as long as the markup has `<`s, the most tokens it can hold.
 */
function tokensIn(work: Work, xml: string): Tokens {
  let most = 0;
  for (let at = seek(work, xml, "<", 0); at !== -1; at = seek(work, xml, "<", at + 1)) {
    step(work);
    most += 1;
  }
  const columns = {
    attributesTo: new Int32Array(most),
    ends: new Int32Array(most),
    kinds: new Uint8Array(most),
    locals: new Int32Array(most),
    nameEnds: new Int32Array(most),
    names: new Int32Array(most),
    starts: new Int32Array(most),
  };
  const scratch: Tokens = { ...columns, count: 0 };
  let count = 0;
  let at = seek(work, xml, "<", 0);
  while (at !== -1) {
    step(work);
    const passage = passageAt(xml, at);
    if (passage === undefined) {
      const end = tagAt(work, xml, at, scratch, count);
      if (end === -1) {
        columns.kinds[count] = broken;
        columns.starts[count] = at;
        columns.ends[count] = at + 1;
      }
      count += 1;
      at = seek(work, xml, "<", end === -1 ? at + 1 : end);
    } else {
      const closed = seek(work, xml, passage.closer, at + passage.opener.length);
      columns.kinds[count] = closed === -1 ? broken : passage.kind;
      columns.starts[count] = at;
      columns.ends[count] = closed === -1 ? xml.length : closed + passage.closer.length;
      count += 1;
      at = closed === -1 ? -1 : seek(work, xml, "<", closed + passage.closer.length);
    }
  }
  return { ...columns, count };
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
 * Where the reference that the `&` at `amp` opens ends, its `;`, relative to the `&`, or `-1`
 * where it opens none: `&` then a name, `#` and decimal digits, or `#x` and hexadecimal digits,
 * then `;`, however many digits it writes. A run of name characters or digits holds no `&`, so the
 * runs scanned for every `&` of a text are disjoint and the scan is linear in the text.
 */
function referenceEnd(work: Work, text: string, amp: number): number {
  let at = amp + 1;
  const hex = text.startsWith("#x", at);
  const numeric = hex || text.charCodeAt(at) === 0x23;
  at += hex ? 2 : numeric ? 1 : 0;
  const isPart = (code: number): boolean =>
    hex
      ? (code >= 0x30 && code <= 0x39) ||
        (code >= 0x41 && code <= 0x46) ||
        (code >= 0x61 && code <= 0x66)
      : numeric
        ? code >= 0x30 && code <= 0x39
        : isNameCharacter(code);
  while (isPart(text.charCodeAt(at))) {
    step(work);
    at += 1;
  }
  return text.charCodeAt(at) === 0x3b ? at - amp : -1;
}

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
 * The character the reference that the `&` at `amp` opens writes, and where the text after it
 * starts, or `undefined` when the `&` opens no complete reference XML admits: one of XML's five
 * predefined entities, or `&#` and decimal digits or `&#x` and hexadecimal digits naming an XML
 * character, then `;`. Any other `&` (bare, before a name XML does not predefine, before digits
 * that do not end at `;`) makes the text ill-formed.
 */
function referenceAt(
  work: Work,
  text: string,
  amp: number,
): { readonly character: string; readonly next: number } | undefined {
  const semicolon = referenceEnd(work, text, amp);
  if (semicolon === -1) {
    return undefined;
  }
  const body = sliceOf(work, text, amp + 1, amp + semicolon);
  const next = amp + semicolon + 1;
  const named = predefined.get(body);
  if (named !== undefined) {
    return { character: named, next };
  }
  const hex = body.startsWith("#x");
  const digits = sliceOf(work, body, hex ? 2 : 1, body.length);
  if (!body.startsWith("#") || digits === "") {
    return undefined;
  }
  const point = hex ? Number.parseInt(digits, 16) : Number.parseInt(digits, 10);
  return isXmlCharacter(point) ? { character: String.fromCodePoint(point), next } : undefined;
}

/**
 * Text as XML reads it, its references decoded, or `undefined` when an `&` in it opens no complete
 * reference XML admits ({@link referenceAt}), which makes the text ill-formed. One pass: each
 * reference is read past the run it opens ({@link referenceEnd}).
 */
function decoded(work: Work, text: string): string | undefined {
  let out = "";
  let cursor = 0;
  for (let amp = seek(work, text, "&", 0); amp !== -1; amp = seek(work, text, "&", cursor)) {
    step(work);
    const reference = referenceAt(work, text, amp);
    if (reference === undefined) {
      return undefined;
    }
    out += sliceOf(work, text, cursor, amp) + reference.character;
    cursor = reference.next;
  }
  return out + sliceOf(work, text, cursor, text.length);
}

/**
 * Every attribute of tag `i` as written, each name and its value still encoded, read from where
 * the tokenizer found them: it admitted only a name, `=` and a quoted value for each, so each is
 * read by those three steps.
 */
function attributesOf(
  work: Work,
  xml: string,
  tokens: Tokens,
  i: number,
): ReadonlyArray<readonly [string, string]> {
  const attributes: Array<readonly [string, string]> = [];
  const to = tokens.attributesTo[i] ?? 0;
  let at = tokens.nameEnds[i] ?? 0;
  for (;;) {
    step(work);
    while (isSpace(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    if (at >= to) {
      return attributes;
    }
    const nameFrom = at;
    while (!endsAttributeName(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    const name = sliceOf(work, xml, nameFrom, at);
    at = seek(work, xml, "=", at) + 1;
    while (isSpace(xml.charCodeAt(at))) {
      step(work);
      at += 1;
    }
    const quote = xml[at] === "'" ? "'" : '"';
    const valueFrom = at + 1;
    at = seek(work, xml, quote, valueFrom);
    attributes.push([name, sliceOf(work, xml, valueFrom, at)]);
    at += 1;
  }
}

/**
 * One attribute of tag `i`, by its exact name, decoded as XML reads it; `undefined` where the tag
 * has none or its value is ill-formed.
 */
function attributeOf(
  work: Work,
  xml: string,
  tokens: Tokens,
  i: number,
  name: string,
): string | undefined {
  const found = attributesOf(work, xml, tokens, i).find(([attribute]) => attribute === name);
  return found === undefined ? undefined : decoded(work, found[1]);
}

/**
 * Whether the `&` at `amp` opens a complete reference XML admits ({@link referenceAt}).
 */
const referenceHolds = (work: Work, xml: string, amp: number): boolean =>
  referenceAt(work, xml, amp) !== undefined;

/**
 * Whether a passage the reader passes over as a declaration (a `<!` that opens no comment or CDATA
 * section) is one XML admits here: a document type declaration with no internal subset, which this
 * reader, ending a declaration at its first `>`, reads whole. Any other `<!` (an internal subset,
 * whose declarations hold `>`, or no declaration XML names) is not XML as this reader reads it.
 *
 * @see https://www.w3.org/TR/xml/#NT-doctypedecl
 */
function declarationHolds(work: Work, xml: string, tokens: Tokens, i: number): boolean {
  const start = tokens.starts[i] ?? 0;
  if (xml.startsWith(comment.opener, start) || !xml.startsWith(declaration.opener, start)) {
    return true;
  }
  const written = sliceOf(work, xml, start, tokens.ends[i] ?? 0);
  return (
    written.startsWith("<!DOCTYPE") &&
    isSpace(written.charCodeAt("<!DOCTYPE".length)) &&
    !written.includes("[")
  );
}

/**
 * Whether tag `i` names each attribute once (XML 1.0's "Unique Att Spec").
 *
 * @see https://www.w3.org/TR/xml/#uniqattspec
 */
function uniqueAttributes(work: Work, xml: string, tokens: Tokens, i: number): boolean {
  const names = new Set<string>();
  for (const [name] of attributesOf(work, xml, tokens, i)) {
    step(work);
    if (names.has(name)) {
      return false;
    }
    names.add(name);
  }
  return true;
}

/**
 * Whether markup is XML as this reader reads it: no `<` that opens nothing, no passage that never
 * ends, no declaration but a document type declaration with no internal subset
 * ({@link declarationHolds}), each tag naming each attribute once, every end tag closing the
 * element open last by the name it was opened with and every element opened closed, and every `&`,
 * in an attribute value or in text, opening a complete reference XML admits. The text of a CDATA
 * section, a comment or an instruction holds no reference. One walk of the markup's tokens and one
 * of its `&`s beside them. A fragment of several elements is XML as this reader reads it; a
 * document is one root element as well ({@link rootOf}).
 */
function wellFormed(work: Work, xml: string, tokens: Tokens): boolean {
  const open: Array<number> = [];
  for (let i = 0; i < tokens.count; i += 1) {
    step(work);
    const kind = tokens.kinds[i];
    if (kind === broken) {
      return false;
    }
    if (kind === passedOver && !declarationHolds(work, xml, tokens, i)) {
      return false;
    }
    if ((kind === startTag || kind === emptyTag) && !uniqueAttributes(work, xml, tokens, i)) {
      return false;
    }
    if (kind === startTag) {
      open.push(i);
    } else if (kind === endTag) {
      const partner = open.pop();
      if (partner === undefined || !sameName(work, xml, tokens, partner, i)) {
        return false;
      }
    }
  }
  if (open.length > 0) {
    return false;
  }
  let next = 0;
  for (let amp = seek(work, xml, "&", 0); amp !== -1; amp = seek(work, xml, "&", amp + 1)) {
    step(work);
    while (next < tokens.count && (tokens.ends[next] ?? 0) <= amp) {
      step(work);
      next += 1;
    }
    const passed =
      next < tokens.count && !isTag(tokens.kinds[next]) && (tokens.starts[next] ?? 0) <= amp;
    if (!passed && !referenceHolds(work, xml, amp)) {
      return false;
    }
  }
  return true;
}

/**
 * Whether the markup from `from` to `to` is white space alone, XML's `S`.
 */
function spaceOnly(work: Work, xml: string, from: number, to: number): boolean {
  for (let at = from; at < to; at += 1) {
    step(work);
    if (!isSpace(xml.charCodeAt(at))) {
      return false;
    }
  }
  return true;
}

/**
 * The token of a well-formed markup's one root element ({@link wellFormed}), or `undefined` where
 * the markup is no document: XML's `document` is one element with nothing beside it but white
 * space, comments, processing instructions and a document type declaration, so no second element,
 * no text and no CDATA section stands outside the root.
 *
 * @see https://www.w3.org/TR/xml/#NT-document
 */
function rootOf(work: Work, xml: string, tokens: Tokens): number | undefined {
  let root: number | undefined;
  let depth = 0;
  let cursor = 0;
  for (let i = 0; i < tokens.count; i += 1) {
    step(work);
    const kind = tokens.kinds[i];
    const start = tokens.starts[i] ?? 0;
    if (depth === 0) {
      if (!spaceOnly(work, xml, cursor, start) || kind === cdataSection) {
        return undefined;
      }
      if (kind === startTag || kind === emptyTag) {
        if (root !== undefined) {
          return undefined;
        }
        root = i;
      }
    }
    if (kind === startTag) {
      depth += 1;
    } else if (kind === endTag) {
      depth -= 1;
    }
    cursor = tokens.ends[i] ?? 0;
  }
  return depth === 0 && spaceOnly(work, xml, cursor, xml.length) ? root : undefined;
}

/**
 * Whether `record` holds `key` itself, never through its prototype (a catalog id like
 * "constructor").
 */
export const ownKey = (record: object, key: string): boolean => Object.hasOwn(record, key);

/**
 * Every catalog a start or empty-element tag among the tokens `indices` names with
 * `data-catalog-idref`.
 */
function catalogsOf(
  work: Work,
  xml: string,
  tokens: Tokens,
  indices: Iterable<number>,
): Set<string> {
  const named = new Set<string>();
  for (const i of indices) {
    step(work);
    const kind = tokens.kinds[i];
    const catalog =
      kind === startTag || kind === emptyTag
        ? attributeOf(work, xml, tokens, i, "data-catalog-idref")
        : undefined;
    if (catalog !== undefined && catalog !== "") {
      named.add(catalog);
    }
  }
  return named;
}

/**
 * The indices of every token, in order.
 *
 * @yields Each token's index, from the first to the last.
 */
function* every(tokens: Tokens): Generator<number> {
  for (let i = 0; i < tokens.count; i += 1) {
    yield i;
  }
}

/**
 * Every catalog an element of `fragment` names with `data-catalog-idref`.
 */
export function catalogsNamedIn(fragment: string): Set<string> {
  return namedOf(meter(), fragment);
}

/**
 * {@link catalogsNamedIn}, counting its work.
 */
function namedOf(work: Work, fragment: string): Set<string> {
  const tokens = tokensIn(work, fragment);
  return catalogsOf(work, fragment, tokens, every(tokens));
}

/**
 * The media a reference names, resolved against its document's base (RFC 3986 §5), or `undefined`
 * where the reference is no URI reference at all. An empty reference names no file.
 */
const resolvedAt = (work: Work, reference: string, base: URL): URL | undefined => {
  scanned(work, reference.length);

  return reference === "" ? undefined : (URL.parse(reference, base) ?? undefined);
};

/**
 * One file of a spoken card as written: its reference (its text and CDATA up to the next tag,
 * decoded and trimmed), the `mime-type` of its `qti-file-href` and the `data-reading-type` of the
 * `qti-card-entry` it stands in, each `undefined` where not written.
 */
export interface SpokenFile {
  /**
   * The reference, decoded and trimmed.
   */
  readonly reference: string;
  /**
   * Its `qti-file-href`'s `mime-type`.
   */
  readonly mimeType: string | undefined;
  /**
   * Its `qti-card-entry`'s `data-reading-type`.
   */
  readonly readingType: string | undefined;
}

/**
 * A catalog's recording and where the markup it was read from stands: from the start of its
 * `qti-catalog` start tag to the start of the tag that ends its file.
 */
export interface CardRecording<R = URL> {
  /**
   * The recording.
   */
  readonly recording: R;
  /**
   * Where the catalog's start tag starts.
   */
  readonly from: number;
  /**
   * Where the tag after the file's text starts.
   */
  readonly to: number;
}

/**
 * The recording of each catalog asked for among an item's tokens ({@link spokenCards}): the first
 * file of its spoken card that `read` reads as one, with where the markup it was read from stands.
 * Only a start tag opens a catalog or a card: an empty-element `qti-catalog` or `qti-card` holds
 * nothing, so it opens neither for the markup after it.
 */
function spokenOf<R>(
  work: Work,
  rawXml: string,
  tokens: Tokens,
  ids: ReadonlySet<string>,
  read: (work: Work, file: SpokenFile) => R | undefined,
): Record<string, CardRecording<R>> {
  const found: Record<string, CardRecording<R>> = {};
  if (ids.size === 0) {
    return found;
  }
  let catalog: string | undefined;
  let catalogFrom = 0;
  let spoken = false;
  let readingType: string | undefined;
  let file:
    | { readonly from: number; readonly text: string; readonly mimeType: string | undefined }
    | undefined;
  for (let i = 0; i < tokens.count; i += 1) {
    step(work);
    const kind = tokens.kinds[i];
    const start = tokens.starts[i] ?? 0;
    const end = tokens.ends[i] ?? 0;
    if (file !== undefined) {
      const text = decoded(work, sliceOf(work, rawXml, file.from, start));
      if (!isTag(kind) && text !== undefined) {
        file = {
          from: end,
          mimeType: file.mimeType,
          text:
            file.text +
            text +
            (kind === cdataSection
              ? sliceOf(work, rawXml, start + cdata.opener.length, end - cdata.closer.length)
              : ""),
        };
        continue;
      }
      const url =
        text === undefined
          ? undefined
          : read(work, {
              mimeType: file.mimeType,
              readingType,
              reference: trimOf(work, file.text + text),
            });
      file = undefined;
      if (catalog !== undefined && url !== undefined) {
        Object.defineProperty(found, catalog, {
          configurable: true,
          enumerable: true,
          value: { from: catalogFrom, recording: url, to: start },
          writable: true,
        });
        catalog = undefined;
        spoken = false;
      }
    }
    if (!isTag(kind)) {
      continue;
    }
    if (nameIs(rawXml, tokens, i, "qti-catalog")) {
      const id = kind === startTag ? attributeOf(work, rawXml, tokens, i, "id") : undefined;
      catalog = id !== undefined && ids.has(id) && !ownKey(found, id) ? id : undefined;
      catalogFrom = start;
      spoken = false;
    } else if (nameIs(rawXml, tokens, i, "qti-card")) {
      spoken =
        kind === startTag &&
        catalog !== undefined &&
        attributeOf(work, rawXml, tokens, i, "support") === "spoken";
      readingType = undefined;
    } else if (nameIs(rawXml, tokens, i, "qti-card-entry")) {
      readingType =
        kind === endTag ? undefined : attributeOf(work, rawXml, tokens, i, "data-reading-type");
    } else if (nameIs(rawXml, tokens, i, "qti-file-href") && kind === startTag && spoken) {
      file = { from: end, mimeType: attributeOf(work, rawXml, tokens, i, "mime-type"), text: "" };
    }
  }
  return found;
}

/**
 * Each catalog's recording alone, as own keys.
 */
function recordingsOf(
  work: Work,
  found: Readonly<Record<string, CardRecording>>,
): Record<string, URL> {
  const recordings: Record<string, URL> = {};
  for (const [catalog, { recording }] of Object.entries(found)) {
    step(work);
    Object.defineProperty(recordings, catalog, {
      configurable: true,
      enumerable: true,
      value: recording,
      writable: true,
    });
  }
  return recordings;
}

/**
 * The recording each `<qti-catalog id>` holds on its spoken card (QTI 3 pre-recorded read-aloud:
 * `qti-catalog > qti-card support="spoken" > qti-card-entry > qti-file-href`), for the ids asked:
 * the first such file of each catalog that is a URI reference, resolved against `base`, the base of
 * the document `rawXml` is. A file is its text and CDATA up to the next tag, decoded and trimmed.
 */
export const spokenCards = (
  rawXml: string,
  ids: ReadonlySet<string>,
  base: URL,
): Record<string, URL> => spokenCardsOf(meter(), rawXml, ids, base);

/**
 * {@link spokenCards}, counting its work.
 */
const spokenCardsOf = (
  work: Work,
  rawXml: string,
  ids: ReadonlySet<string>,
  base: URL,
): Record<string, URL> =>
  recordingsOf(
    work,
    spokenOf(work, rawXml, tokensIn(work, rawXml), ids, (counted, file) =>
      resolvedAt(counted, file.reference, base),
    ),
  );

/**
 * Each catalog's recording as {@link cardRecordings} reads it, with the work the read did.
 */
export interface CardReading<R> {
  /**
   * Each catalog asked for that holds one, to its recording, as own keys.
   */
  readonly recordings: Readonly<Record<string, CardRecording<R>>>;
  /**
   * The work the read did, as {@link readWork} counts it.
   */
  readonly work: number;
}

/**
 * The recording each `<qti-catalog id>` asked for holds on its spoken card, read as
 * {@link spokenCards} reads one, but each file taken only where `accept` makes it a recording (a
 * host's own narrowing, such as the recordings a player plays): the first file of each catalog's
 * spoken card that `accept` takes, given the file as written ({@link SpokenFile}), with where the
 * markup it was read from stands, so a host can hold that markup to a form of its own.
 *
 * @param rawXml - The document.
 * @param ids - The catalogs asked for.
 * @param accept - The recording a file names, or `undefined` where it names none.
 * @returns Each catalog's recording, and the read's work.
 */
export const cardRecordings = <R>(
  rawXml: string,
  ids: ReadonlySet<string>,
  accept: (file: SpokenFile) => R | undefined,
): CardReading<R> => {
  const work = meter();
  const recordings = acceptedOf(work, rawXml, ids, accept);

  return { recordings, work: work.done };
};

/**
 * {@link cardRecordings}' recordings, counting its work.
 */
const acceptedOf = <R>(
  work: Work,
  rawXml: string,
  ids: ReadonlySet<string>,
  accept: (file: SpokenFile) => R | undefined,
): Record<string, CardRecording<R>> =>
  spokenOf(work, rawXml, tokensIn(work, rawXml), ids, (counted, file) => {
    scanned(counted, file.reference.length);

    return accept(file);
  });

/**
 * The elements QTI 3 keeps from the candidate while they answer: the feedback kinds, the modal, the
 * block and the inline, until their outcome shows them, and a rubric block, unless its `view` names
 * the candidate ("The views in which the rubric block's content are to be shown", information model
 * 5.120.2).
 */
const unshownKinds: ReadonlyArray<string> = [
  "qti-modal-feedback",
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-rubric-block",
];

/**
 * A stretch of the item's markup, by its offsets.
 */
interface Span {
  readonly start: number;
  readonly end: number;
}

/**
 * Whether the start or empty-element tag `i` of an unshown kind keeps its element from the
 * candidate: every feedback element does, and a rubric block whose `view` does not name the
 * candidate, a block that writes none or an ill-formed one among them (the attribute is required,
 * so such a block is shown to no view).
 */
const keptFromCandidate = (work: Work, xml: string, tokens: Tokens, i: number): boolean => {
  if (!nameIs(xml, tokens, i, "qti-rubric-block")) {
    return true;
  }
  const view = attributeOf(work, xml, tokens, i, "view");
  if (view !== undefined) {
    scanned(work, view.length);
  }
  return view === undefined || !namesCandidate(view);
};

/**
 * The spans the candidate is not shown among tokens `from` to `to`, outermost, disjoint and in
 * order: the tags paired first and only the outermost paired spans of unshown elements kept. A
 * closing tag pairs with the nearest open tag of its kind, and open tags above that one were never
 * closed and pair with nothing, so an unshown element nested in another goes with its parent and an
 * opening tag with no partner stays as written. A rubric block the candidate is shown pairs as
 * every element does and cuts nothing, so the unshown elements inside it still go.
 */
function unshownOf(
  work: Work,
  xml: string,
  tokens: Tokens,
  from: number,
  to: number,
): ReadonlyArray<Span> {
  const open: ReadonlyArray<Array<number>> = unshownKinds.map((): Array<number> => []);
  const shownRubrics = new Set<number>();
  const spans: Array<Span> = [];
  for (let i = from; i < to; i += 1) {
    step(work);
    const tokenKind = tokens.kinds[i];
    const kind = isTag(tokenKind)
      ? unshownKinds.findIndex((name) => nameIs(xml, tokens, i, name))
      : -1;
    const starts = open[kind];
    if (starts === undefined) {
      continue;
    }
    const start = tokens.starts[i] ?? 0;
    const end = tokens.ends[i] ?? 0;
    if (tokenKind === endTag) {
      const partner = starts.pop();
      if (partner === undefined) {
        continue;
      }
      for (const above of open) {
        step(work);
        while (above.length > 0 && (above.at(-1) ?? -1) > partner) {
          step(work);
          above.pop();
        }
      }
      if (shownRubrics.delete(partner)) {
        continue;
      }
      while (spans.length > 0 && (spans.at(-1)?.start ?? -1) > partner) {
        step(work);
        spans.pop();
      }
      spans.push({ end, start: partner });
    } else if (tokenKind === emptyTag) {
      if (keptFromCandidate(work, xml, tokens, i)) {
        spans.push({ end, start });
      }
    } else {
      if (!keptFromCandidate(work, xml, tokens, i)) {
        shownRubrics.add(start);
      }
      starts.push(start);
    }
  }
  return spans;
}

/**
 * An item's body as the child is shown it, read from the item's tokens: where its markup starts
 * and ends, the spans the child is not shown (its feedback and the rubric blocks of other views),
 * and the indices of its tokens but theirs.
 */
interface Shown {
  readonly open: number;
  readonly close: number;
  readonly start: number;
  readonly end: number;
  readonly unshown: ReadonlyArray<Span>;
  readonly kept: Int32Array;
}

/**
 * The body among a document's tokens, the element named `body` (an item's `qti-item-body`, a
 * stimulus's `qti-stimulus-body`): from the end of its first start tag to the start of the first
 * end tag of a body after it, the spans the child is not shown and the tokens they do not hold;
 * `undefined` when the document has no body.
 */
function shownOf(work: Work, xml: string, tokens: Tokens, body: BodyName): Shown | undefined {
  let open = -1;
  let close = -1;
  for (let i = 0; i < tokens.count && close === -1; i += 1) {
    step(work);
    if (nameIs(xml, tokens, i, body)) {
      if (open === -1 && tokens.kinds[i] === startTag) {
        open = i;
      } else if (open !== -1 && tokens.kinds[i] === endTag) {
        close = i;
      }
    }
  }
  if (close === -1) {
    return undefined;
  }
  const unshown = unshownOf(work, xml, tokens, open + 1, close);
  const kept = new Int32Array(close - open - 1);
  let length = 0;
  let next = 0;
  for (let i = open + 1; i < close; i += 1) {
    step(work);
    const start = tokens.starts[i] ?? 0;
    while ((unshown[next]?.end ?? Number.POSITIVE_INFINITY) <= start) {
      step(work);
      next += 1;
    }
    const span = unshown[next];
    if (span === undefined || start < span.start) {
      kept[length] = i;
      length += 1;
    }
  }
  return {
    close,
    end: tokens.starts[close] ?? 0,
    kept: kept.subarray(0, length),
    open,
    start: tokens.ends[open] ?? 0,
    unshown,
  };
}

/**
 * The item's markup from `start` to `end` as the child is shown it: the unshown spans in it cut
 * out, the rest byte for byte.
 */
function shownText(work: Work, rawXml: string, shown: Shown, start: number, end: number): string {
  let text = "";
  let cursor = start;
  for (const span of shown.unshown) {
    step(work);
    if (span.end <= cursor || span.start >= end) {
      continue;
    }
    text += sliceOf(work, rawXml, cursor, span.start);
    cursor = span.end;
  }
  return text + sliceOf(work, rawXml, cursor, end);
}

/**
 * The inside of an item's `qti-item-body` as the child is shown it, its feedback and the rubric
 * blocks of other views removed, or
 * `undefined` when the item has no body: from the end of the body's first start tag to the start
 * of the first end tag of a body after it.
 */
export function shownItemBody(rawXml: string): string | undefined {
  return shownBodyOf(meter(), rawXml);
}

/**
 * {@link shownItemBody}, counting its work.
 */
function shownBodyOf(work: Work, rawXml: string): string | undefined {
  const shown = shownOf(work, rawXml, tokensIn(work, rawXml), itemBodyName);
  return shown === undefined ? undefined : shownText(work, rawXml, shown, shown.start, shown.end);
}

/**
 * A tag of a document as its one reader reads it: a start tag, an empty-element tag or an end tag,
 * where it stands, its markup as written, its name as written and without its prefix, and its
 * attributes, read once as the tag is read.
 */
export interface TagPiece {
  /**
   * Which tag it is.
   */
  readonly kind: "start" | "empty" | "end";
  /**
   * Where it starts in the document.
   */
  readonly at: number;
  /**
   * The tag as written, from its `<` to its `>`.
   */
  readonly written: string;
  /**
   * Its name as written, its prefix too.
   */
  readonly name: string;
  /**
   * Its name without its prefix.
   */
  readonly local: string;
  /**
   * Each attribute by its exact name, the first of a name, decoded as XML reads it (an end tag has
   * none).
   */
  readonly attributes: ReadonlyMap<string, string>;
  /**
   * Each attribute by its exact name, the first of a name, its value as written, undecoded.
   */
  readonly writtenAttributes: ReadonlyMap<string, string>;
}

/**
 * Text of a document as its one reader reads it: a run of character data between two tags, its
 * references decoded, or a CDATA section's text.
 */
export interface TextPiece {
  /**
   * Text.
   */
  readonly kind: "text";
  /**
   * Where it starts in the document.
   */
  readonly at: number;
  /**
   * The text as written: its references undecoded, a CDATA section with its markers.
   */
  readonly written: string;
  /**
   * The text.
   */
  readonly text: string;
}

/**
 * One piece of a document, in order: a tag or text. A comment, a processing instruction or a
 * declaration is no piece, as every reader here passes over one.
 */
export type Piece = TagPiece | TextPiece;

/**
 * A passage of a document no tag reader reads as tags here: a comment, CDATA section, processing
 * instruction or declaration, where it starts and as written.
 */
export interface UnreadPassage {
  /**
   * Where it starts in the document.
   */
  readonly at: number;
  /**
   * The passage as written, its markers too.
   */
  readonly written: string;
}

/**
 * A document read into pieces by the one reader, with the work the read did.
 */
export interface MarkupPieces {
  /**
   * Every piece of the document, in order.
   */
  readonly pieces: ReadonlyArray<Piece>;
  /**
   * Every passage of the document no tag reader reads as tags here, as written, in order: each
   * comment, CDATA section, processing instruction and declaration. A host whose other readers
   * read tags inside such a passage tells from these where they would read apart from this one.
   */
  readonly unread: ReadonlyArray<UnreadPassage>;
  /**
   * The work the read did, as {@link readWork} counts it, so a host's own read that holds this one
   * can be held linear as a whole.
   */
  readonly work: number;
}

/**
 * The elements a document's body is: an item's and a stimulus's.
 */
export type BodyName = "qti-item-body" | "qti-stimulus-body";

/**
 * A whole document read into pieces by the one reader: its pieces, and the name of its one root
 * element.
 */
export interface RootedPieces extends MarkupPieces {
  /**
   * Its root element's name without its prefix.
   */
  readonly root: string;
}

/**
 * The body of a document as the candidate is shown it, read into pieces by the one reader.
 */
export interface ShownPieces {
  /**
   * The pieces inside it, in order.
   */
  readonly pieces: ReadonlyArray<Piece>;
  /**
   * The passages inside it no tag reader reads as tags here, as written, in order.
   */
  readonly unread: ReadonlyArray<UnreadPassage>;
}

/**
 * A document read into pieces by the one reader: all of it, its root, and the body the candidate
 * is shown.
 */
export interface DocumentPieces extends RootedPieces {
  /**
   * The document's first body element as the candidate is shown it (its feedback and the rubric
   * blocks of other views removed, {@link shownItemBody}): the pieces inside it and the passages
   * inside it read as no tags, each at its offset in the document; or `undefined` when it has no
   * body.
   */
  readonly shown: ShownPieces | undefined;
}

/**
 * The tag kinds of {@link TagPiece}, by token kind.
 */
const tagPieceKinds: ReadonlyMap<number, TagPiece["kind"]> = new Map<number, TagPiece["kind"]>([
  [startTag, "start"],
  [emptyTag, "empty"],
  [endTag, "end"],
]);

/**
 * The attributes of tag `i`, the first of each name, as written and decoded.
 */
function attributeMaps(
  work: Work,
  xml: string,
  tokens: Tokens,
  i: number,
): Pick<TagPiece, "attributes" | "writtenAttributes"> {
  const attributes = new Map<string, string>();
  const writtenAttributes = new Map<string, string>();
  for (const [name, value] of attributesOf(work, xml, tokens, i)) {
    step(work);
    if (!writtenAttributes.has(name)) {
      writtenAttributes.set(name, value);
      attributes.set(name, decoded(work, value) ?? "");
    }
  }
  return { attributes, writtenAttributes };
}

/**
 * No attribute, an end tag's.
 */
const noAttributes: ReadonlyMap<string, string> = new Map<string, string>();

/**
 * The pieces of tokens `first` to `last`, with the text from `start` to the first and from each
 * token to the next and from the last to `end`, every piece that starts inside one of `unshown`
 * (outermost, disjoint and in order) left out.
 */
function piecesBetween(
  work: Work,
  xml: string,
  tokens: Tokens,
  range: Span & { readonly first: number; readonly last: number },
  unshown: ReadonlyArray<Span>,
): ReadonlyArray<Piece> {
  const pieces: Array<Piece> = [];
  let next = 0;
  const outside = (offset: number): boolean => {
    while ((unshown[next]?.end ?? Number.POSITIVE_INFINITY) <= offset) {
      step(work);
      next += 1;
    }
    const span = unshown[next];
    return span === undefined || offset < span.start;
  };
  const text = (from: number, to: number): void => {
    if (to > from && outside(from)) {
      const written = sliceOf(work, xml, from, to);
      pieces.push({ at: from, kind: "text", text: decoded(work, written) ?? "", written });
    }
  };
  let cursor = range.start;
  for (let i = range.first; i < range.last; i += 1) {
    step(work);
    const start = tokens.starts[i] ?? 0;
    text(cursor, start);
    cursor = tokens.ends[i] ?? 0;
    if (!outside(start)) {
      continue;
    }
    const tokenKind = tokens.kinds[i] ?? passedOver;
    const kind = tagPieceKinds.get(tokenKind);
    if (kind !== undefined) {
      pieces.push({
        at: start,
        kind,
        local: localNameOf(work, xml, tokens, i),
        name: sliceOf(work, xml, tokens.names[i] ?? 0, tokens.nameEnds[i] ?? 0),
        written: sliceOf(work, xml, start, cursor),
        ...(kind === "end"
          ? { attributes: noAttributes, writtenAttributes: noAttributes }
          : attributeMaps(work, xml, tokens, i)),
      });
    } else if (tokenKind === cdataSection) {
      pieces.push({
        at: start,
        kind: "text",
        text: sliceOf(work, xml, start + cdata.opener.length, cursor - cdata.closer.length),
        written: sliceOf(work, xml, start, cursor),
      });
    }
  }
  text(cursor, range.end);
  return pieces;
}

/**
 * A document's tokens and pieces, read once, or `undefined` when it is not XML as this reader reads
 * it ({@link wellFormed}).
 */
function readPieces(
  work: Work,
  rawXml: string,
):
  | {
      readonly tokens: Tokens;
      readonly pieces: ReadonlyArray<Piece>;
      readonly unread: ReadonlyArray<UnreadPassage>;
    }
  | undefined {
  const tokens = tokensIn(work, rawXml);
  if (!wellFormed(work, rawXml, tokens)) {
    return undefined;
  }
  const pieces = piecesBetween(
    work,
    rawXml,
    tokens,
    { end: rawXml.length, first: 0, last: tokens.count, start: 0 },
    [],
  );
  const unread: Array<UnreadPassage> = [];
  for (let i = 0; i < tokens.count; i += 1) {
    step(work);
    const kind = tokens.kinds[i];
    if (kind === passedOver || kind === cdataSection) {
      const at = tokens.starts[i] ?? 0;
      unread.push({ at, written: sliceOf(work, rawXml, at, tokens.ends[i] ?? 0) });
    }
  }
  return { pieces, tokens, unread };
}

/**
 * A document read into pieces by the one reader every host holds ({@link tokensIn}), with the
 * passages it reads as no tags; `undefined` when the document is not XML as this reader reads it
 * ({@link wellFormed}). A fragment of several elements, or of none, is read as one; a host reading
 * a whole document reads it with {@link markupDocument}. A host that reads more of a document than
 * its flow reads it here, so no host holds a second reader.
 *
 * @param rawXml - The document.
 * @returns Its pieces, or `undefined`.
 */
export function markupPieces(rawXml: string): MarkupPieces | undefined {
  const work = meter();
  const read = readPieces(work, rawXml);
  return read === undefined
    ? undefined
    : { pieces: read.pieces, unread: read.unread, work: work.done };
}

/**
 * {@link markupPieces} of a whole document, with its one root element's name; `undefined` where the
 * markup is no document of one root element ({@link rootOf}) as well.
 *
 * @param rawXml - The document.
 * @returns Its pieces and root, or `undefined`.
 */
export function markupDocument(rawXml: string): RootedPieces | undefined {
  const work = meter();
  const read = rootedOf(work, rawXml);
  return read === undefined
    ? undefined
    : { pieces: read.pieces, root: read.root, unread: read.unread, work: work.done };
}

/**
 * A document's tokens, pieces and root element's name, read once, or `undefined` where it is no
 * document of one root element as this reader reads it.
 */
function rootedOf(
  work: Work,
  rawXml: string,
):
  | (NonNullable<ReturnType<typeof readPieces>> & {
      readonly root: string;
    })
  | undefined {
  const read = readPieces(work, rawXml);
  const root = read === undefined ? undefined : rootOf(work, rawXml, read.tokens);
  return read === undefined || root === undefined
    ? undefined
    : { ...read, root: localNameOf(work, rawXml, read.tokens, root) };
}

/**
 * The passages of a document inside its shown body, outside every span the candidate is not shown:
 * one walk of the passages beside the spans, both in order.
 */
function shownPassages(
  work: Work,
  unread: ReadonlyArray<UnreadPassage>,
  shown: Shown,
): ReadonlyArray<UnreadPassage> {
  const kept: Array<UnreadPassage> = [];
  let next = 0;
  for (const passage of unread) {
    step(work);
    while ((shown.unshown[next]?.end ?? Number.POSITIVE_INFINITY) <= passage.at) {
      step(work);
      next += 1;
    }
    const span = shown.unshown[next];
    if (
      passage.at >= shown.start &&
      passage.at < shown.end &&
      (span === undefined || passage.at < span.start)
    ) {
      kept.push(passage);
    }
  }
  return kept;
}

/**
 * {@link markupDocument}, and the pieces of the document's first `body` element as the candidate is
 * shown it.
 *
 * @param rawXml - The document.
 * @param body - The element that is its body.
 * @returns Its pieces, or `undefined`.
 */
export function documentPieces(rawXml: string, body: BodyName): DocumentPieces | undefined {
  const work = meter();
  const read = piecesOf(work, rawXml, body);
  return read === undefined ? undefined : { ...read, work: work.done };
}

/**
 * {@link documentPieces}, counting its work.
 */
function piecesOf(
  work: Work,
  rawXml: string,
  body: BodyName,
): Omit<DocumentPieces, "work"> | undefined {
  const read = rootedOf(work, rawXml);
  if (read === undefined) {
    return undefined;
  }
  const shown = shownOf(work, rawXml, read.tokens, body);
  return {
    pieces: read.pieces,
    root: read.root,
    shown:
      shown === undefined
        ? undefined
        : {
            pieces: piecesBetween(
              work,
              rawXml,
              read.tokens,
              { end: shown.end, first: shown.open + 1, last: shown.close, start: shown.start },
              shown.unshown,
            ),
            unread: shownPassages(work, read.unread, shown),
          },
    unread: read.unread,
  };
}

/**
 * A child of the body that is or holds interactions: whether it is one itself, its span, the
 * interactions it is or holds (their names without prefix, in order), and the span of the
 * outermost of them.
 */
interface Holder {
  readonly interaction: boolean;
  readonly start: number;
  readonly end: number;
  readonly interactions: ReadonlyArray<string>;
  readonly held: Span | undefined;
}

/**
 * The children of the body that are or hold interactions, from its shown tokens, or `undefined`
 * when its markup does not nest: every end tag closes the element open last, by the name it was
 * opened with (a stack of the open elements' tokens). Children that hold no interaction are walked
 * and kept as nothing.
 */
function holdersOf(
  work: Work,
  xml: string,
  tokens: Tokens,
  kept: Int32Array,
): ReadonlyArray<Holder> | undefined {
  const holders: Array<Holder> = [];
  const opened = new Int32Array(kept.length);
  let depth = 0;
  let child = { interaction: false, interactions: new Array<string>(), start: 0 };
  let held: Span | undefined;
  let inner: { start: number; depth: number } | undefined;
  for (const i of kept) {
    step(work);
    const kind = tokens.kinds[i];
    if (!isTag(kind)) {
      continue;
    }
    const start = tokens.starts[i] ?? 0;
    const end = tokens.ends[i] ?? 0;
    if (kind === endTag) {
      depth -= 1;
      if (depth < 0 || !sameName(work, xml, tokens, opened[depth] ?? 0, i)) {
        return undefined;
      }
      if (depth === inner?.depth) {
        held ??= { end, start: inner.start };
        inner = undefined;
      }
      if (depth === 0 && child.interactions.length > 0) {
        holders.push({ ...child, end, held });
      }
      continue;
    }
    const name = localNameOf(work, xml, tokens, i);
    const interaction = isInteraction(work, name);
    if (depth === 0) {
      child = { interaction, interactions: interaction ? [name] : [], start };
      held = undefined;
      inner = undefined;
      if (kind === emptyTag && interaction) {
        holders.push({ ...child, end, held: undefined });
      }
    } else if (interaction) {
      child.interactions.push(name);
      if (inner === undefined && held === undefined) {
        if (kind === emptyTag) {
          held = { end, start };
        } else {
          inner = { depth, start };
        }
      }
    }
    if (kind === startTag) {
      opened[depth] = i;
      depth += 1;
    }
  }
  return depth === 0 ? holders : undefined;
}

/**
 * The shown tokens that stand wholly inside one of the spans.
 *
 * @yields The index of each shown token wholly inside a span, in order.
 */
function* keptWithin(
  work: Work,
  tokens: Tokens,
  kept: Int32Array,
  spans: ReadonlyArray<Span>,
): Generator<number> {
  for (const i of kept) {
    step(work);
    const start = tokens.starts[i] ?? 0;
    const end = tokens.ends[i] ?? 0;
    if (spans.some((span) => start >= span.start && end <= span.end)) {
      yield i;
    }
  }
}

/**
 * The body flow of an item: the body around its one interaction, a block one and a child of
 * `qti-item-body`; or, when no interaction is a child of the body and every interaction in it is a
 * text entry, the body around the blocks that hold them (`inline`); or, when no interaction is a
 * child of the body and one child of it holds the body's one interaction, a block one, the body
 * around that child, which is the `holder`. With nothing around the interaction its parts are
 * absent, and the flow still holds it. `undefined` when the item has no body, when its body holds
 * an interaction beside the one a case takes, when no case fits, when the markup does not nest, or
 * when the item is not XML as this reader reads it ({@link wellFormed}) or no document of one root
 * element ({@link rootOf}).
 *
 * The item is read once into tokens, and every part, and every card a part names, is read from
 * those tokens, so the read is one pass over the markup and a walk of its tokens. Each recording is
 * resolved against `base`, the base of the document `rawXml` is.
 */
export function bodyFlow(rawXml: string, base: URL): BodyFlow | undefined {
  return flowOf(meter(), rawXml, base);
}

/**
 * The shape of an item's body flow: its tokens, its shown body, and the spans of the item it cuts
 * the body into, the span around the interaction, the span of `inline` where the flow has one, and
 * the two spans of `holder` where it has one; `undefined` where {@link bodyFlow} gives none.
 */
interface FlowShape {
  readonly tokens: Tokens;
  readonly shown: Shown;
  readonly around: Span;
  readonly inline: Span | undefined;
  readonly holder: ReadonlyArray<Span>;
}

/**
 * {@link FlowShape} of an item, counting its work.
 */
function shapeOf(work: Work, rawXml: string): FlowShape | undefined {
  const tokens = tokensIn(work, rawXml);
  const shown = shownOf(work, rawXml, tokens, itemBodyName);
  if (
    shown === undefined ||
    !wellFormed(work, rawXml, tokens) ||
    rootOf(work, rawXml, tokens) === undefined
  ) {
    return undefined;
  }
  const holders = holdersOf(work, rawXml, tokens, shown.kept);
  if (holders === undefined) {
    return undefined;
  }
  const direct = holders.filter((holder) => holder.interaction);
  const [only] = holders;
  const last = holders.at(-1);
  const one =
    holders.length === 1 &&
    only?.interactions.length === 1 &&
    !inlineInteractions.has(only.interactions[0] ?? "")
      ? only
      : undefined;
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
  } else if (one?.held !== undefined && direct.length === 0) {
    around = one;
    holder = [
      { end: one.held.start, start: one.start },
      { end: one.end, start: one.held.end },
    ];
  } else {
    return undefined;
  }
  return { around, holder, inline, shown, tokens };
}

/**
 * The span of an item's markup its body flow delivers as `inline`, and the work the read did.
 */
export interface FlowInline {
  /**
   * The span, its start and end offsets in the item: from the start of the first child of the body
   * holding a text entry to the end of the last, every child and all markup between them in it; or
   * `undefined` where {@link bodyFlow} gives no flow or a flow with no `inline`.
   */
  readonly inline: { readonly start: number; readonly end: number } | undefined;
  /**
   * The work the read did, as {@link readWork} counts it.
   */
  readonly work: number;
}

/**
 * The span of an item's markup its body flow delivers as `inline` ({@link FlowInline}), the one
 * place the flow's shape is read, so a host reading what the player draws of `inline` reads the
 * same span.
 *
 * @param rawXml - The item.
 * @returns The span and the work.
 */
export function flowInline(rawXml: string): FlowInline {
  const work = meter();
  const inline = shapeOf(work, rawXml)?.inline;
  return { inline, work: work.done };
}

/**
 * {@link bodyFlow}, counting its work.
 */
function flowOf(work: Work, rawXml: string, base: URL): BodyFlow | undefined {
  const shape = shapeOf(work, rawXml);
  if (shape === undefined) {
    return undefined;
  }
  const { around, holder, inline, shown, tokens } = shape;
  const text = (span: Span): string => shownText(work, rawXml, shown, span.start, span.end);
  const beforeSpan: Span = { end: around.start, start: shown.start };
  const afterSpan: Span = { end: shown.end, start: around.end };
  const before = trimOf(work, text(beforeSpan));
  const after = trimOf(work, text(afterSpan));
  const [heldBefore, heldAfter] = holder;
  const holderText =
    heldBefore === undefined || heldAfter === undefined
      ? ""
      : `${text(heldBefore)}${interactionSlot}${text(heldAfter)}`;
  const inlineText = inline === undefined ? "" : text(inline);
  const named = catalogsOf(
    work,
    rawXml,
    tokens,
    keptWithin(work, tokens, shown.kept, [beforeSpan, ...holder, afterSpan]),
  );
  for (const catalog of catalogsOf(
    work,
    rawXml,
    tokens,
    keptWithin(work, tokens, shown.kept, inline === undefined ? [] : [inline]),
  )) {
    if (catalog !== stemCatalog) {
      named.add(catalog);
    }
  }
  const spoken = recordingsOf(
    work,
    spokenOf(work, rawXml, tokens, named, (counted, file) =>
      resolvedAt(counted, file.reference, base),
    ),
  );
  const parts: FlowAround = {
    ...(before === "" ? {} : { before }),
    ...(after === "" ? {} : { after }),
    ...(Object.keys(spoken).length > 0 ? { spoken } : {}),
  };
  return inlineText !== ""
    ? { ...parts, inline: inlineText }
    : holderText !== ""
      ? { ...parts, holder: holderText }
      : parts;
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
 * Why a delivered `"body-flow"` is not one {@link bodyFlow} writes.
 */
export const flowRefusals = [
  "no item body",
  "no flow object",
  "a part no string",
  "a part empty",
  "inline and holder both",
  "spoken no map of references",
  "spoken empty",
  "a reference no URI",
] as const;

/**
 * One of {@link flowRefusals}.
 */
export type FlowRefusal = (typeof flowRefusals)[number];

/**
 * What a delivered item body says of its flow: none (its interaction's prompt holds the question),
 * the flow, or a refusal that names why it is no flow {@link bodyFlow} writes. There is no arm for a
 * flow read as nothing: a flow delivery sent is read whole or refused, never dropped.
 */
export type DeliveredFlow =
  | { readonly kind: "none" }
  | { readonly kind: "flow"; readonly flow: BodyFlow }
  | { readonly kind: "refused"; readonly refusal: FlowRefusal };

/**
 * A refusal.
 *
 * @param refusal - Why.
 * @returns The refused arm.
 */
const refused = (refusal: FlowRefusal): DeliveredFlow => ({ kind: "refused", refusal });

/**
 * The body flow a delivered item body carries (its `"body-flow"` field, which delivery writes from
 * {@link bodyFlow}): none where the body has no such field of its own, the flow where the field is
 * an object whose own parts are each absent or a string not empty, not `inline` and `holder` both,
 * and whose own `spoken` is absent or maps at least one card to a URI reference, each resolved
 * against `base`, the base of the document the item body came in; otherwise a refusal, as for every
 * flow {@link bodyFlow} does not write. The flow is read into an object of its own, so nothing its
 * prototype holds reaches a host.
 */
export function deliveredBodyFlow(itemBody: unknown, base: URL): DeliveredFlow {
  return deliveredFlowOf(meter(), itemBody, base);
}

/**
 * {@link deliveredBodyFlow}, counting its work.
 */
function deliveredFlowOf(work: Work, itemBody: unknown, base: URL): DeliveredFlow {
  if (typeof itemBody !== "object" || itemBody === null) {
    return refused("no item body");
  }
  if (!Object.hasOwn(itemBody, "body-flow")) {
    return { kind: "none" };
  }
  const flow: unknown = Reflect.get(itemBody, "body-flow");
  if (typeof flow !== "object" || flow === null || Array.isArray(flow)) {
    return refused("no flow object");
  }
  const own = (part: string): unknown =>
    Object.hasOwn(flow, part) ? Reflect.get(flow, part) : undefined;
  const [before, inline, holder, after] = ["before", "inline", "holder", "after"].map(own);
  if (
    ![before, inline, holder, after].every((part) => part === undefined || typeof part === "string")
  ) {
    return refused("a part no string");
  }
  if ([before, inline, holder, after].includes("")) {
    return refused("a part empty");
  }
  if (inline !== undefined && holder !== undefined) {
    return refused("inline and holder both");
  }
  const spoken = own("spoken");
  if (
    spoken !== undefined &&
    (typeof spoken !== "object" || spoken === null || Array.isArray(spoken))
  ) {
    return refused("spoken no map of references");
  }
  const recordings: Record<string, URL> = {};
  for (const [card, reference] of Object.entries(spoken ?? {})) {
    step(work);
    if (typeof reference !== "string") {
      return refused("spoken no map of references");
    }
    const url = resolvedAt(work, reference, base);
    if (url === undefined) {
      return refused("a reference no URI");
    }
    Object.defineProperty(recordings, card, {
      configurable: true,
      enumerable: true,
      value: url,
      writable: true,
    });
  }
  if (spoken !== undefined && Object.keys(recordings).length === 0) {
    return refused("spoken empty");
  }
  const around: FlowAround = {
    ...(typeof before === "string" ? { before } : {}),
    ...(typeof after === "string" ? { after } : {}),
    ...(spoken === undefined ? {} : { spoken: recordings }),
  };
  return {
    flow:
      typeof inline === "string"
        ? { ...around, inline }
        : typeof holder === "string"
          ? { ...around, holder }
          : around,
    kind: "flow",
  };
}

/**
 * The work a read of an item does, as a host reads one: its flow, the catalogs its markup names,
 * the recordings of the cards `ids` names, its pieces ({@link documentPieces}) and its cards' files
 * under a narrowing ({@link cardRecordings}), each counted as {@link Work} counts it.
 *
 * @param rawXml - The item.
 * @param ids - The cards whose recordings are read.
 * @param base - The item's base.
 * @returns The work.
 */
export const readWork = (rawXml: string, ids: ReadonlySet<string>, base: URL): number => {
  const work = meter();
  flowOf(work, rawXml, base);
  namedOf(work, rawXml);
  spokenCardsOf(work, rawXml, ids, base);
  piecesOf(work, rawXml, itemBodyName);
  acceptedOf(work, rawXml, ids, (file) => URL.parse(file.reference) ?? undefined);

  return work.done;
};
