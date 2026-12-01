/**
 * The item body around an item's one interaction, as Alpha delivers a marked item, the one reader
 * every host holds (AlphaTest's delivery writes it, its student player and its builder's preview
 * read it): QTI 3.0.1 has the stem, a picture the child only looks at and any shown line stand in
 * `qti-item-body` around the interaction (a prompt "should not be used to contain the actual root
 * of the question", ASI Information Model 5.109), so a host shows `before`, the interaction where
 * the body places it, then `after`, with a play control beside each part that names a pre-recorded
 * read-aloud card.
 *
 * - **A block interaction, a child of the body.** `before` and `after` are the body around it.
 * - **Text entries.** A text entry stands inside a paragraph (an inline interaction), so for a body
 *   whose interactions are all text entries `inline` is the body's own blocks that hold them, from
 *   the first to the last, as authored: the interaction renders those, and the flow the blocks
 *   around them.
 * - **A block interaction inside a block of the body.** A table's cell holds a picture's interaction,
 *   its said titles in the cells beside and under it (metis's tap-point grid). Then `holder` is
 *   that block as authored with the interaction's element replaced by {@link interactionSlot}: a
 *   host draws the holder and the interaction in its slot, where the body places it.
 *
 * Offsets, not a DOM: every part is the item's markup as authored, so a host shows the very bytes
 * the author wrote. `spoken` maps each read-aloud card the parts name to its recording.
 *
 * **Why a leaf.** It imports nothing but arkregex, so a host outside qti-pie imports it from its
 * path with none of plate's dependencies installed: AlphaTest's backend and its player both do.
 *
 * @module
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
 * Where a holder's interaction stands: the empty element the interaction's element is replaced by.
 */
export const interactionSlot = '<div data-body-flow-slot=""></div>';

/**
 * The interactions QTI 3 places inside a paragraph's text; an item body never holds one directly.
 */
const inlineInteractions: ReadonlySet<string> = new Set([
  "qti-text-entry-interaction",
  "qti-inline-choice-interaction",
  "qti-end-attempt-interaction",
]);

const isInteraction = (name: string): boolean => regex("^qti-[a-z-]+-interaction$").test(name);

/**
 * One token of XML markup: a comment, a CDATA section or a processing instruction (no capture), or
 * a tag with its closing slash, its name and its self-closing slash. An attribute's quoted value
 * may hold a `>`, so a tag ends only after its last quoted value; it never holds a `<` (XML 1.0's
 * AttValue), so a quote left open ends its tag's match at the next `<` and no read is slower than
 * linear in the markup's tags.
 */
const tokens = () =>
  regex(
    "<!--[\\s\\S]*?-->|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>|<\\?[\\s\\S]*?\\?>|<(/?)([A-Za-z_][\\w.:-]*)(?:\\s+[^\\s=/>]+\\s*=\\s*(?:\"[^\"<]*\"|'[^'<]*'))*\\s*(/?)>",
    "gu",
  );

/**
 * A tag's name without its namespace prefix.
 */
const localName = (name: string): string => name.slice(name.indexOf(":") + 1);

/**
 * XML's five predefined entities and its character references, decoded, as an attribute value is
 * read.
 */
const decodeXml = (text: string): string =>
  text.replace(
    regex("&(?:(lt|gt|quot|apos|amp)|#(\\d+)|#x([\\da-fA-F]+));", "gu"),
    (
      whole: string,
      named: string | undefined,
      decimal: string | undefined,
      hex: string | undefined,
    ) =>
      named === "lt"
        ? "<"
        : named === "gt"
          ? ">"
          : named === "quot"
            ? '"'
            : named === "apos"
              ? "'"
              : named === "amp"
                ? "&"
                : decimal !== undefined
                  ? String.fromCodePoint(Number(decimal))
                  : hex !== undefined
                    ? String.fromCodePoint(Number.parseInt(hex, 16))
                    : whole,
  );

/**
 * One start or end tag of a document: whether it closes, its name, the text of its attributes, and
 * where the text after it starts.
 */
interface Tag {
  readonly close: boolean;
  readonly name: string;
  readonly attributes: string;
  readonly end: number;
}

/**
 * Every start and end tag of `xml`, in order, in one pass: an attribute's quoted value may hold
 * `>` and never a `<` (XML 1.0's AttValue), so a broken tag costs only the text up to the next `<`.
 */
function* tagsOf(xml: string): Generator<Tag> {
  const tag = regex(
    "<(/?)([A-Za-z][\\w:.-]*)(?![\\w:.-])((?:[^<>\"']|\"[^\"<]*\"|'[^'<]*')*)>",
    "gu",
  );
  for (let found = tag.exec(xml); found !== null; found = tag.exec(xml)) {
    yield {
      attributes: found[3],
      close: found[1] === "/",
      end: tag.lastIndex,
      name: found[2],
    };
  }
}

/**
 * One attribute of a tag, by its exact name, whichever quote it is written in and whatever space
 * stands around its `=`, decoded as XML reads it; `undefined` where the tag has none.
 */
function attributeOf(attributes: string, name: string): string | undefined {
  const pair = regex("([^\\s=/>\"']+)\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "gu");
  for (let found = pair.exec(attributes); found !== null; found = pair.exec(attributes)) {
    if (found[1] === name) {
      return decodeXml(found[2] ?? found[3] ?? "");
    }
  }
  return undefined;
}

/**
 * Whether `record` holds `key` itself, never through its prototype (a catalog id like
 * "constructor").
 */
export const ownKey = (record: object, key: string): boolean => Object.hasOwn(record, key);

/**
 * Every catalog an element of `fragment` names with `data-catalog-idref`.
 */
export function catalogsNamedIn(fragment: string): Set<string> {
  const named = new Set<string>();
  for (const tag of tagsOf(fragment)) {
    const catalog = tag.close ? undefined : attributeOf(tag.attributes, "data-catalog-idref");
    if (catalog !== undefined && catalog !== "") {
      named.add(catalog);
    }
  }
  return named;
}

/**
 * A recording a player may play: an http(s) URL, and nothing else (javascript:, data:, a relative
 * path).
 */
const isPlayable = (url: string): boolean => regex("^https?://\\S", "iu").test(url);

/**
 * The recording each `<qti-catalog id>` holds on its spoken card (QTI 3 pre-recorded read-aloud:
 * `qti-catalog > qti-card support="spoken" > qti-card-entry > qti-file-href`), for the ids asked:
 * the first such file of each catalog that a player may play (http or https; any other is no
 * recording).
 */
export function spokenCards(rawXml: string, ids: ReadonlySet<string>): Record<string, string> {
  const found: Record<string, string> = {};
  if (ids.size === 0) {
    return found;
  }
  let catalog: string | undefined;
  let spoken = false;
  for (const tag of tagsOf(rawXml)) {
    if (tag.name === "qti-catalog") {
      const id = tag.close ? undefined : attributeOf(tag.attributes, "id");
      catalog = id !== undefined && ids.has(id) && !ownKey(found, id) ? id : undefined;
      spoken = false;
    } else if (tag.name === "qti-card") {
      spoken =
        !tag.close && catalog !== undefined && attributeOf(tag.attributes, "support") === "spoken";
    } else if (tag.name === "qti-file-href" && !tag.close && spoken && catalog !== undefined) {
      const textEnd = rawXml.indexOf("<", tag.end);
      const url = decodeXml(rawXml.slice(tag.end, textEnd === -1 ? rawXml.length : textEnd).trim());
      if (isPlayable(url)) {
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
  }
  return found;
}

/**
 * The body without its feedback: every `qti-modal-feedback`, `qti-feedback-block` and
 * `qti-feedback-inline` with everything inside it, the tags paired first and only the outermost
 * paired spans removed. A closing tag pairs with the nearest open tag of its kind, and open tags
 * above that one were never closed and pair with nothing, so a feedback element nested in another
 * goes with its parent and an opening tag with no partner stays as written. One pass, linear in the
 * body; the markup around the feedback is kept byte for byte.
 */
function withoutFeedback(html: string): string {
  const open: [number[], number[], number[]] = [[], [], []];
  const spans: Array<{ readonly start: number; readonly end: number }> = [];
  const heads = regex("<(/?)qti-(?:(modal-feedback)|(feedback-block)|(feedback-inline))\\b", "gu");
  for (let head = heads.exec(html); head !== null; head = heads.exec(html)) {
    const close = html.indexOf(">", heads.lastIndex);
    if (close === -1) {
      break;
    }
    heads.lastIndex = close + 1;
    const starts = open[head[2] !== undefined ? 0 : head[3] !== undefined ? 1 : 2];
    if (head[1] === "/") {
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
      spans.push({ end: close + 1, start: partner });
    } else if (html[close - 1] === "/") {
      spans.push({ end: close + 1, start: head.index });
    } else {
      starts.push(head.index);
    }
  }
  let kept = "";
  let cursor = 0;
  for (const span of spans) {
    kept += html.slice(cursor, span.start);
    cursor = span.end;
  }
  return kept + html.slice(cursor);
}

/**
 * The inside of an item's `qti-item-body` as the child is shown it, its feedback removed, or
 * `undefined` when the item has no body: the body opens at the first `>` after its head and closes
 * at the first closing tag after that.
 */
export function shownItemBody(rawXml: string): string | undefined {
  const head = rawXml.search(regex("<qti-item-body\\b", "iu"));
  if (head === -1) {
    return undefined;
  }
  const headEnd = rawXml.indexOf(">", head);
  if (headEnd === -1) {
    return undefined;
  }
  const rest = rawXml.slice(headEnd + 1);
  const length = rest.search(regex("</qti-item-body>", "iu"));
  return length === -1 ? undefined : withoutFeedback(rest.slice(0, length));
}

/**
 * A child of the body: its name, its span, the interactions it is or holds, and the outermost ones'
 * spans inside it.
 */
interface Child {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly interactions: ReadonlyArray<string>;
  readonly held: ReadonlyArray<{ readonly start: number; readonly end: number }>;
}

/**
 * The body's children, or `undefined` when its markup does not nest.
 */
function childrenOf(shown: string): ReadonlyArray<Child> | undefined {
  const children: Array<Child> = [];
  let depth = 0;
  let open:
    | {
        name: string;
        start: number;
        interactions: Array<string>;
        held: Array<{ start: number; end: number }>;
      }
    | undefined;
  let inner: { name: string; start: number; depth: number } | undefined;
  const scan = tokens();
  for (let token = scan.exec(shown); token !== null; token = scan.exec(shown)) {
    const [text, closing, name, selfClosing] = token;
    if (name === undefined) {
      continue;
    }
    const end = token.index + text.length;
    if (closing === "/") {
      depth -= 1;
      if (depth < 0) {
        return undefined;
      }
      if (depth === inner?.depth) {
        if (name !== inner.name) {
          return undefined;
        }
        open?.held.push({ end, start: inner.start });
        inner = undefined;
      }
      if (depth === 0 && open !== undefined) {
        if (name !== open.name) {
          return undefined;
        }
        children.push({
          end,
          held: open.held,
          interactions: open.interactions,
          name: localName(name),
          start: open.start,
        });
        open = undefined;
      }
      continue;
    }
    const interaction = isInteraction(localName(name)) ? [localName(name)] : [];
    if (depth === 0) {
      if (selfClosing === "/") {
        children.push({
          end,
          held: [],
          interactions: interaction,
          name: localName(name),
          start: token.index,
        });
      } else {
        open = { held: [], interactions: interaction, name, start: token.index };
      }
    } else if (open !== undefined) {
      for (const one of interaction) {
        open.interactions.push(one);
      }
      if (interaction.length > 0 && inner === undefined) {
        if (selfClosing === "/") {
          open.held.push({ end, start: token.index });
        } else {
          inner = { depth, name, start: token.index };
        }
      }
    }
    if (selfClosing !== "/") {
      depth += 1;
    }
  }
  return depth === 0 ? children : undefined;
}

/**
 * The body flow of an item: the body around its one block interaction that is a child of
 * `qti-item-body`; or, when no interaction is a child of the body and every interaction in it is a
 * text entry, the body around the blocks that hold them (`inline`); or, when no interaction is a
 * child of the body and one child of it holds the body's one interaction, a block one, the body
 * around that child, which is the `holder`. With nothing around the interaction its parts are
 * absent, and the flow still holds it. `undefined` when the item has no body, when its body holds
 * two or more interactions as its children or an inline one there, when no case fits, or when the
 * markup does not nest.
 */
export function bodyFlow(rawXml: string): BodyFlow | undefined {
  const shown = shownItemBody(rawXml);
  if (shown === undefined) {
    return undefined;
  }
  const children = childrenOf(shown);
  if (children === undefined) {
    return undefined;
  }
  const direct = children.filter((child) => isInteraction(child.name));
  const holders = children.filter((child) => child.interactions.length > 0);
  const [first] = direct;
  const [only] = holders;
  const last = holders.at(-1);
  let around: { readonly start: number; readonly end: number };
  let inline = "";
  let holder = "";
  if (direct.length === 1 && first !== undefined && !inlineInteractions.has(first.name)) {
    around = first;
  } else if (
    direct.length === 0 &&
    only !== undefined &&
    last !== undefined &&
    holders.every((child) =>
      child.interactions.every((name) => name === "qti-text-entry-interaction"),
    )
  ) {
    around = { end: last.end, start: only.start };
    inline = shown.slice(around.start, around.end);
  } else if (
    direct.length === 0 &&
    holders.length === 1 &&
    only?.interactions.length === 1 &&
    only.held.length === 1 &&
    !inlineInteractions.has(only.interactions[0] ?? "")
  ) {
    const [held] = only.held;
    if (held === undefined) {
      return undefined;
    }
    around = only;
    holder = `${shown.slice(around.start, held.start)}${interactionSlot}${shown.slice(held.end, around.end)}`;
  } else {
    return undefined;
  }

  const before = shown.slice(0, around.start).trim();
  const after = shown.slice(around.end).trim();
  const named = catalogsNamedIn(`${before}${holder}${after}`);
  for (const catalog of catalogsNamedIn(inline)) {
    if (catalog !== stemCatalog) {
      named.add(catalog);
    }
  }
  const spoken = spokenCards(rawXml, named);
  return {
    ...(before === "" ? {} : { before }),
    ...(inline === "" ? {} : { inline }),
    ...(holder === "" ? {} : { holder }),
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
 * The body flow a delivered item body carries (its `"body-flow"` field, which delivery writes from
 * {@link bodyFlow}), when it is one: an object whose parts are each absent or a string.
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
  const parts = ["before", "inline", "holder", "after"].map((part): unknown =>
    Reflect.get(flow, part),
  );
  return parts.every((part) => part === undefined || typeof part === "string") ? flow : undefined;
}
