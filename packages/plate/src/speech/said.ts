/**
 * What a document says aloud: its said parts, each the text a read-aloud control of the page
 * reads, with the language it is in, in document order, and every fact that keeps a part from
 * being said as the read-aloud QC level requires ({@link Finding}). Pure and synchronous: one walk
 * of the source tree (`#plate/document/source.ts`), so every reader of the same document, the
 * voicing job and the page's controls, finds the same parts with the same paths.
 *
 * **Said by default.** QTI 3.0.1's implementation guide, section 5.2.1: "In QTI 3, any text or
 * alternative text (including WAI-ARIA content) is by default expected to be read aloud to spoken
 * candidates", and section 5.2.1.2: "The default assumption is that candidates have unrestricted
 * spoken access to all content." So every part with text or alternative text is said, and the only
 * silence is written: `data-qti-suppress-tts` on the element or an ancestor, valued
 * `computer-read-aloud` or `all` (section 5.2.1.9, and the information model's shared vocabulary:
 * `screen-reader` suppresses for a screen reader alone, so the computer still reads it). The
 * suppressed content stays on the page: the information model's data-qti-suppress-tts
 * characteristic (section 5.15.10) "should NOT be interpreted as meaning that the content should be
 * visually hidden".
 *
 * **The parts.** A part is what one control reads:
 *
 * - Each `qti-prompt`, and each choice a child picks, moves, orders or places beside which the page
 *   stands a control (a Simple Choice, a Gap Text, a Gap Image, a Hottext, a Simple Associable
 *   Choice, a Hotspot Choice's or an Associable Hotspot's `hotspot-label`), its whole content one
 *   part;
 * - Two more elements whose whole content is one part, a control standing before them and never
 *   inside: an HTML `details`, whose `summary` a press opens and whose content shows only while it
 *   is open, and a Portable Custom Interaction's `qti-interaction-markup`, which its module draws
 *   in its own frame;
 * - A `figure` that references a catalog (`data-catalog-idref`) and holds a block, its whole content
 *   one part ({@link gatherFigure}): QTI 3.0's schema documents a figure as content "that is
 *   self-contained (like a complete sentence) and is typically referenced as a single unit from the
 *   main flow of the document" (`FigureDType`, as HTML's `figure`), and a catalog is the
 *   alternative of the portion of the body that references it (information model section 5.28: "A
 *   catalog is referenced from a specific portion of the content body"; implementation guide
 *   section 5.2.8.3), so a figure that references one is one unit with one alternative, a picture
 *   and its credit, a table and its source, a quotation and its source heard as one. Every other
 *   element that references a catalog keeps its runs: a `div` has no meaning of its own (HTML: it
 *   "represents its children"), so the portion it names is its children, each said as it is, and a
 *   figure whose children are all text and phrasing is one run already, said as one;
 * - Each run of text and phrasing content that stands among the children of any other element of a
 *   body (an item's `qti-item-body`, a stimulus's `qti-stimulus-body`, a modal feedback, a test's
 *   or a test part's `qti-rubric-block` for the candidate), from its first text or phrasing child
 *   to the next block child: a paragraph's content, a heading's, a list item's, a table cell's, a
 *   division's own text, an interaction's picture's words;
 * - A numbered poem's sentence: the paragraphs a passage's sentence runs across, in a parent whose
 *   lines are numbered ({@link verseJoined}), joined into one part, that of its first line.
 *
 * A part's text is its content as the page shows it, whitespace collapsed: an image's `alt`, a
 * MathML `math`'s `alttext` (MathML 3 section 2.2.1, the text alternative a voice reads), an inline
 * answer box (a Text Entry, an Inline Choice Interaction) as the blank `__` the child sees, a Text
 * Entry or a gap a formula draws in its slot (`slotRun` in `#plate/content/math-slots.ts`, the
 * page's one rule) as nothing where it is written, the formula's `alttext` saying it where the
 * formula stands, an End Attempt as the `title` its button shows, and a `data-ssml` substitution's
 * alias in place of its span's text (section 5.2.1.8; the alias is words read as written, see
 * `#plate/speech/qc.ts`), marked in the spoken text `read` is given, so that a refusal `read`
 * makes at the alias's own words is lifted, and nothing else ({@link saidOf}). A choice inside a
 * part's run (a Hottext) is said in the run and on its own control. An Inline Choice's options are
 * no words of the sentence a drop-down stands in: the sentence says "blank", which names the
 * drop-down's place, as a Text Entry's and a gap's are said ("The river is the __ today." "The
 * river is the blank today.", never "the blank, Seine, Loire today"); its `data-prompt` is not
 * spoken; and each option, which the `select` lists once it is opened, is a part of its own, as
 * any choice is. An End Attempt's title is said in its run alone: it stands in its line among its
 * words, so it is a word of the sentence it stands in, said with it.
 *
 * **The readings.** A part is read one of two ways ({@link SaidPart}). A part that is the whole
 * said content of an element that references a catalog whose `spoken` card holds its author's
 * recording (implementation guide 5.2.8.3, "Spoken (prerecorded or catalog pronunciation)": "The
 * intent of the storage of the audio files is to present the audio as an alternative to the written
 * text provided in the default content") is played from that recording (`RecordedPart`); such an
 * element is a part of its own, ending a run as a block does, and read whole where it holds a
 * block. Every other part is voiced by the computer from its text (`VoicedPart`).
 *
 * **Language.** Each part's language is its nearest `xml:lang`, the element's own or an
 * ancestor's (XML 1.0 section 2.12: "The intent declared with xml:lang is considered to apply to
 * all attributes and content of the element where it is specified, unless overridden").
 *
 * @module
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { candidateSees } from "#plate/content/rubric.ts";
import type { SourceChild, SourceDocument, SourceElement } from "#plate/document/source.ts";
import { mathmlNamespace, qtiNamespace, walk, xmlNamespace } from "#plate/document/source.ts";
import { slotsDrawnIn } from "#plate/content/math-slots.ts";
import type { SlotStep, SlotTree } from "#plate/content/math-slots.ts";
import { hottextTag } from "#plate/interactions/hottext.ts";
import { containerFor, readerFor } from "#plate/model/interactions.ts";
import { trimmed } from "@qti-pie/crust/text.ts";
import {
  choiceKey,
  containerKey,
  elementKey,
  interactionKey,
  placeAt,
  promptKey,
} from "#plate/read-aloud/placement.ts";
import type { Seat } from "#plate/read-aloud/placement.ts";
import { recordingOf, spokenCardsOf } from "#plate/speech/spoken.ts";
import type { Recording } from "#plate/speech/spoken.ts";
import { writtenTag } from "#plate/ui/item/html.ts";
import { positionOf, standingBelow } from "#plate/ui/item/reach.ts";
import type { Standing } from "#plate/ui/item/reach.ts";

/**
 * A part the walk of a document finds ({@link saidOf}), before its card is known: its element's
 * path (the path `walk` gives, `#plate/document/source.ts`), the run's place among its element's
 * children where the part is a run (0 for a part that is its element's whole content), its text as
 * shown, and its language as written, none where no `xml:lang` reaches it, and its element's
 * `identifier` where the part is its element's whole content and the element writes one (a
 * choice's, a hotspot's), none for a run. `end` is the place after the part's last child among its
 * element's children, so a part is exactly the children from `run` to before `end` (all of them
 * for a part that is its element's whole content). `host` names the one place the page stands the
 * part's control.
 */
export interface WalkedPart {
  readonly end: number;
  /**
   * The key of the part's host (`referenceKey` in `#plate/read-aloud/placement.ts`): the nearest
   * seat of the page at or above the part that holds a control, by the one rule of seats
   * (`placeAt`), or, for a conditional the page shows in place with none above, the first in its
   * content; none for a part no seat holds, which the QC level refuses (`host`).
   */
  readonly host: Option.Option<string>;
  readonly identifier: string | undefined;
  readonly lang: string | undefined;
  readonly path: string;
  readonly run: number;
  readonly text: string;
}

/**
 * A said part no recorded `spoken` card reads: the Carded law refuses it, since every sound a
 * candidate hears is a recording the content names (`cardedRefusals` in `#plate/speech/qc.ts`).
 */
export interface UncardedPart extends WalkedPart {
  readonly reading: "uncarded";
}

/**
 * A said part its author recorded: the whole said content of an element that references a catalog
 * whose `spoken` card holds a recording (`Recording` in `#plate/speech/spoken.ts`), played from the
 * card's file.
 */
export interface RecordedPart extends WalkedPart {
  readonly reading: "recorded";
  readonly recording: Recording;
}

/**
 * A part the page says, by whether a card reads it. Its place (`path`, `run`, `end`, `host`) is
 * the same either way.
 */
export type SaidPart = RecordedPart | UncardedPart;

/**
 * Why a document's parts cannot be read by their cards as written, each a fact the QC level
 * refuses (`#plate/speech/qc.ts`):
 *
 * - `hidden`: an element that writes `aria-hidden="true"` holds said text: silence is written once,
 *   by `data-qti-suppress-tts` (section 5.2.1.9 names `aria-hidden` the web's practice), so the two
 *   marks never disagree;
 * - `whole`: an item body that shows text says nothing at all, its every part silenced: a silence by
 *   kind, since an item's stem is always said; a stimulus body may be silent whole, a measured
 *   passage;
 * - `host`: a part stands where no seat of the page holds a control: none at or above it, and, for a
 *   run a body's own children hold, none it begins with (text that stands first among a body's own
 *   children);
 * - `printed`: a `qti-printed-variable` stands in a said part, whose words are an attempt's value,
 *   known only when it is shown, so no recording made before it says them;
 * - `inline`: an inline feedback stands inside a sentence (said text after it, or before it with no
 *   sentence's end, outside a choice's or a prompt's label), so the sentence's words depend on
 *   whether the feedback shows, and one recording cannot say both;
 * - `slot`: a Text Entry or a gap is drawn in a formula's slot for some attempts and where it is
 *   written for others, since a slot that names it stands in conditional content apart from it
 *   (`slotRun` in `#plate/content/math-slots.ts`), so its run's words depend on what the page
 *   shows;
 * - `nested`: an element inside a portion read whole (a `figure` that references a catalog and holds
 *   a block, or an element whose catalog holds a recording and holds one) references a catalog too,
 *   so two alternatives would stand for its words;
 * - `enclosed`: an element that is a part of its own or the place of one ({@link ownsPart}: an
 *   interaction but a wordless answer box, a choice, a prompt, a hotspot, a feedback or a
 *   template's conditional content, a `details`) stands inside such a portion, whose one reading
 *   would say its words and hide its own part; a portion with either finding is not read whole
 *   ({@link figureFindings}): its parts are gathered as any element's, and the finding refuses it;
 * - `portion`: an element that references a catalog holding a recording (`Recording` in
 *   `#plate/speech/spoken.ts`) does not say exactly one part: it stands inside a part said whole or
 *   in a run of other words, or leaves more than one part under it that no recording inside it
 *   reads, so its recording is not the reading of one control's part;
 * - `twice`: every part under such an element is read by a recording inside it already, so two
 *   recordings stand for one part;
 * - `both`: such an element is silenced by `data-qti-suppress-tts` too, so its part is at once
 *   recorded and silent;
 * - `orphan`: a catalog's recording that no said part reads.
 */
export interface Finding {
  readonly kind:
    | "both"
    | "enclosed"
    | "hidden"
    | "host"
    | "inline"
    | "nested"
    | "orphan"
    | "portion"
    | "printed"
    | "slot"
    | "twice"
    | "whole";
  readonly path: string;
}

/**
 * The parts a document says, each by whether a card reads it, in document order, and what keeps
 * any of them from being read by its card.
 */
export interface Said {
  readonly findings: readonly Finding[];
  readonly parts: readonly SaidPart[];
}

/**
 * Give the parts of what a document says that no card reads, in document order: the ones the
 * Carded law refuses.
 *
 * @param said What the document says.
 * @returns Its uncarded parts.
 */
export const uncardedOf = (said: Said): readonly UncardedPart[] =>
  said.parts.filter((part): part is UncardedPart => part.reading === "uncarded");

/**
 * A text of format characters and spaces alone (Unicode's category Cf, a zero-width space an
 * editor left among them), which the page draws nothing for, so it says nothing.
 */
const UNSEEN = regex("^[\\p{Cf} ]+$", "u");

/**
 * The elements whose whole content is one part, blocks and all: the prompt and every choice a
 * child acts on beside which the page stands a control (information model sections 5.109 Prompt,
 * 5.132 SimpleChoice, 5.58 GapText, 5.56 GapImg, 5.65 HotText, 5.131 SimpleAssociableChoice), and
 * the two elements before which a control stands that no control may stand inside: HTML's
 * `details` (its content shows only while it is open, and a press on its `summary` opens it) and
 * a Portable Custom Interaction's `qti-interaction-markup` (information model 5.106.4: its module
 * renders it in its own frame). A part of their content apart from the whole would stand where no
 * control can, so none is. An Inline Choice's option (information model 5.70 InlineChoice) is a
 * part of its own too, its card's, and its run says the drop-down's blank alone.
 *
 * @see https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element
 */
const wholeParts: ReadonlySet<string> = new Set([
  "qti-prompt",
  "qti-simple-choice",
  "qti-gap-text",
  "qti-gap-img",
  "qti-hottext",
  "qti-simple-associable-choice",
  "qti-inline-choice",
  "details",
  "qti-interaction-markup",
]);

/**
 * The conditional content a body holds in place, a feedback or a template's, a block or an inline
 * (information model 5.49 FeedbackBlock, 5.52 FeedbackInline, TemplateBlock, TemplateInline, each
 * shown or hidden by a variable's value): each its own whole part wherever it stands, never words
 * of the run or the part around it, so a host that shows it only once the response processing says
 * to says it only then, and a choice's own control never says its feedback before the child
 * answers.
 */
const feedbacks: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-template-block",
  "qti-template-inline",
]);

/**
 * The conditional content that stands inline in its run: its own part, its place in its run a mark
 * the run's sentence is checked by.
 */
const inlineConditionals: ReadonlySet<string> = new Set([
  "qti-feedback-inline",
  "qti-template-inline",
]);

/**
 * The choices said in the run they stand in as well as on their own control: a Hottext is a word
 * of its sentence.
 */
const saidInRun: ReadonlySet<string> = new Set(["qti-hottext"]);

/**
 * The hotspots whose `hotspot-label` is their words (information model 5.67 HotspotChoice, 5.7
 * AssociableHotspot).
 */
const labelledHotspots: ReadonlySet<string> = new Set([
  "qti-hotspot-choice",
  "qti-associable-hotspot",
]);

/**
 * The inline answer boxes, each the blank its run shows (information model 5.162
 * TextEntryInteraction, 5.74 InlineChoiceInteraction, 5.55 Gap).
 */
const blanks: ReadonlySet<string> = new Set([
  "qti-text-entry-interaction",
  "qti-inline-choice-interaction",
  "qti-gap",
]);

/**
 * The blank as the child sees it, which `read` says "blank".
 */
const blankShown = "__";

/**
 * The roots of what a document shows: an item's body and modal feedback, a stimulus's body. A
 * test's are its own and its parts' rubric blocks for the candidate ({@link testRubricRoot}).
 */
const shownRoots: ReadonlySet<string> = new Set([
  "qti-item-body",
  "qti-modal-feedback",
  "qti-stimulus-body",
]);

/**
 * The elements inside a body whose content is never shown to the candidate: a rubric block for
 * another view is judged by its `view` (below); these never are: a stylesheet and a catalog
 * (information model 7.36 StyleSheet, 5.29 CatalogInfo), and the HTML elements whose content is
 * fallback, shown only where the browser cannot present the element itself (`audio`, `video`,
 * `canvas`, `iframe`, and an `object` of any type but an image: HTML's "fallback content"), or
 * never rendered (`template`, `title`, `noscript` where script runs). An `object` of an image type
 * is a picture whose content is its text alternative, as a graphic interaction's picture is
 * written, and is said as an `img`'s `alt` is.
 *
 * @see https://html.spec.whatwg.org/multipage/dom.html#fallback-content
 */
const neverShown: ReadonlySet<string> = new Set([
  "qti-stylesheet",
  "qti-catalog-info",
  "audio",
  "video",
  "canvas",
  "iframe",
  "template",
  "title",
  "noscript",
]);

/**
 * The phrasing elements of a body: HTML 5's phrasing content as QTI 3.0.1's XSD admits it
 * (information model section 3, the HTML subset), and every QTI inline: the XSD's inline content
 * (`HTMLTextDType`, a paragraph's) holds `object` and `picture` beside `img`, so an interaction's
 * picture written as an `object` is said in its interaction's run as an `img` is. Any other
 * element is a block, which ends a run.
 */
const phrasing: ReadonlySet<string> = new Set([
  "a",
  "abbr",
  "acronym",
  "b",
  "big",
  "bdi",
  "bdo",
  "br",
  "cite",
  "code",
  "dfn",
  "em",
  "i",
  "img",
  "kbd",
  "label",
  "object",
  "picture",
  "q",
  "rp",
  "rt",
  "ruby",
  "samp",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "time",
  "tt",
  "var",
  "wbr",
  "qti-printed-variable",
  "qti-template-inline",
  "qti-feedback-inline",
  "qti-hottext",
  "qti-text-entry-interaction",
  "qti-inline-choice-interaction",
  "qti-gap",
  "qti-end-attempt-interaction",
]);

/**
 * The value of an attribute of no namespace, none where the element does not write it.
 *
 * @param element The element.
 * @param local The attribute's local name.
 * @returns Its value as written.
 */
const attributeOf = (element: SourceElement, local: string): string | undefined =>
  element.attributes.find((attribute) => attribute.namespace === "" && attribute.local === local)
    ?.value;

/**
 * The `xml:lang` an element writes, none where it writes none.
 *
 * @param element The element.
 * @returns Its language tag as written.
 */
const langOf = (element: SourceElement): string | undefined =>
  element.attributes.find(
    (attribute) => attribute.namespace === xmlNamespace && attribute.local === "lang",
  )?.value;

/**
 * Whether an element silences its content for the computer's read-aloud: its
 * `data-qti-suppress-tts` is `computer-read-aloud` or `all`, read collapsed, as the shared
 * vocabulary's token.
 *
 * @param element The element.
 * @returns Whether it suppresses read-aloud.
 */
export const silences = (element: SourceElement): boolean => {
  const value = attributeOf(element, "data-qti-suppress-tts")?.trim();

  return value === "computer-read-aloud" || value === "all";
};

/**
 * Whether an element writes `aria-hidden="true"`, its token compared ASCII case-insensitively, as
 * HTML's enumerated attributes are.
 *
 * @param element The element.
 * @returns Whether it hides itself from assistive technology.
 */
const hides = (element: SourceElement): boolean =>
  attributeOf(element, "aria-hidden")?.trim().toLowerCase() === "true";

/**
 * A QTI element's local name, or none for an element of another namespace.
 *
 * @param element The element.
 * @returns Its local name in QTI's namespace.
 */
const qtiName = (element: SourceElement): string | undefined =>
  element.namespace === qtiNamespace ? element.local : undefined;

/**
 * Whether a child of a body element stands in a run: text, or a phrasing element, a MathML `math`
 * among them, `display="block"` or not, so a formula stays in its sentence's part; only where no
 * seat above holds the run's control is a formula a part of its own ({@link gatherWithin}).
 *
 * @param child The child.
 * @returns Whether it continues a run.
 */
const inRun = (child: SourceChild): boolean =>
  child.kind !== "element" || isFormula(child) || phrasing.has(qtiName(child) ?? "");

/**
 * Whether a child is a MathML `math`.
 *
 * @param child The child.
 * @returns Whether it is.
 */
const isFormula = (child: SourceChild): child is SourceElement =>
  child.kind === "element" && child.namespace === mathmlNamespace && child.local === "math";

/**
 * A run of XML whitespace: spaces, tabs and line breaks (XML 1.0 production S).
 */
const xmlSpaces = regex("[ \\t\\n\\r]+", "gu");

/**
 * Collapse a part's whitespace as the page shows it: every run of spaces, tabs and line breaks one
 * space, and at either end none, nor any other space JavaScript's `trim` removes. It is not XML
 * Schema's `collapse` (crust's `collapsed`), which keeps a no-break space at an end: a paragraph
 * that holds one no-break space alone, an authoring tool's spacer, shows as an empty line, and a
 * voice has nothing of it to say.
 *
 * @param text The text as gathered.
 * @returns The text as shown.
 */
const collapsed = (text: string): string => text.replaceAll(xmlSpaces, " ").trim();

/**
 * The walk's state: the parts and findings found so far, in document order.
 */
interface Gathered {
  /**
   * The `id`s of the boxes and gaps a formula draws in its slot, and of those whose drawing depends
   * on conditional content, of every body walked so far ({@link sourceSlots}).
   */
  readonly drawn: Set<string>;
  readonly findings: Finding[];
  /**
   * The Inline Choice Interactions whose options are gathered already, each once however many
   * runs' walks reach it ({@link gatherOptions}).
   */
  readonly optioned: Set<SourceElement>;
  /**
   * The recording of each catalog of the document that holds one, by the catalog's id
   * (`spokenCardsOf` in `#plate/speech/spoken.ts`): an element that references one is a part of its
   * own, read by it.
   */
  readonly recordings: ReadonlyMap<string, Recording>;
  /**
   * The document's root, from which a part's host is found by its path ({@link hostOf}).
   */
  readonly root: SourceElement;
  /**
   * The parts found so far, in document order.
   */
  readonly parts: WalkedPart[];
  /**
   * Whether an element silences its content for this walk: {@link silences} for the walk of what
   * the page says ({@link saidOf}), none for the walk of what it shows ({@link shownOf}).
   */
  readonly silent: (element: SourceElement) => boolean;
  readonly unsettled: Set<string>;
}

/**
 * An element's path step before any sibling index: its local name in QTI's namespace,
 * `{namespace}local` otherwise, as `walk` in `#plate/document/source.ts` names it.
 *
 * @param element The element.
 * @returns Its step name.
 */
const stepName = (element: SourceElement): string =>
  element.namespace === qtiNamespace ? element.local : `{${element.namespace}}${element.local}`;

/**
 * The path step of each element child of an element, as `walk` in `#plate/document/source.ts`
 * names it: the local name in QTI's namespace, `{namespace}local` otherwise, with a 1-based `[n]`
 * only where a sibling shares the name.
 *
 * @param element The parent.
 * @returns Each element child with its step, in document order.
 */
const stepsOf = (element: SourceElement): ReadonlyMap<SourceElement, string> => {
  const elements = element.children.filter(
    (child): child is SourceElement => child.kind === "element",
  );
  const totals = new Map<string, number>();
  for (const child of elements) {
    totals.set(stepName(child), (totals.get(stepName(child)) ?? 0) + 1);
  }
  const positions = new Map<string, number>();
  const steps = new Map<SourceElement, string>();
  for (const child of elements) {
    const step = stepName(child);
    const position = (positions.get(step) ?? 0) + 1;
    positions.set(step, position);
    steps.set(child, (totals.get(step) ?? 0) > 1 ? `${step}[${position}]` : step);
  }

  return steps;
};

/**
 * Where a run's element is reached: its path, the language that reaches it, whether it or an
 * ancestor in the run writes `aria-hidden="true"`, the walk's state, and how its text is taken as
 * said (noting a hidden or foreign said text).
 */
interface Reached {
  readonly gathered: Gathered;
  readonly hidden: boolean;
  readonly lang: string | undefined;
  readonly path: string;
  readonly said: (text: string) => string;
}

/**
 * The words that, alone, are a placeholder for an image's text alternative, not one (WCAG 2.2
 * failure F30: "placeholder text such as 'spacer', 'image', or 'picture'"), and the words a tool
 * leaves where none was written ("alt text", "untitled", "undefined", "null").
 *
 * @see https://www.w3.org/WAI/WCAG22/Techniques/failures/F30
 */
const placeholderWords: ReadonlySet<string> = new Set([
  "alt",
  "alt text",
  "alternative text",
  "description",
  "image description",
  "insert alt text here",
  "null",
  "placeholder",
  "undefined",
  "untitled",
  "image",
  "picture",
  "photo",
  "photograph",
  "graphic",
  "figure",
  "illustration",
  "icon",
  "spacer",
  "img",
]);

/**
 * The generic picture words of CONTRACT 50(2) (its 10:41Z note), each one or many, with the
 * abbreviations an alt writes them with ("Fig. 1", "Pic 2", "Img"): alone they name that a picture
 * stands and nothing it shows. One followed by nothing but its place ({@link isPlaceOnly}) is a
 * placeholder; one followed by content ("Image of a dog", "Graph of y = x") is a description, an
 * alternative. The list is closed.
 */
const genericWords: ReadonlySet<string> = new Set([
  "image",
  "img",
  "picture",
  "pic",
  "photo",
  "photograph",
  "graphic",
  "figure",
  "fig",
  "illustration",
  "drawing",
  "graph",
  "diagram",
  "chart",
]);

/**
 * The kind words of CONTRACT 50(2) (its 10:41Z note), each one or many: a "Table" or a "Map" alone,
 * with its labels or with a stub ("Table 1", "Table placeholder") is a placeholder; with a place
 * ("Table for choice C") or content ("Map of Europe") it is an alternative. A qualified type ("Line
 * graph", "Number line") is never a picture word. The list is closed.
 */
const kindWords: ReadonlySet<string> = new Set(["table", "map"]);

/**
 * The nouns a picture's place is written with ("choice B", "question 3", "page 2", "the passage",
 * "option B", "step 2"), "answer" as in "answer choice" among them, each one or many ("answer
 * choices").
 */
const placeNouns: ReadonlySet<string> = new Set([
  "choice",
  "answer",
  "question",
  "item",
  "part",
  "page",
  "exercise",
  "problem",
  "passage",
  "figure",
  "example",
  "option",
  "step",
]);

/**
 * The prepositions a place may follow ("of choice B", "in choice B", "on page 3"); "for" is no
 * such word, for it names a purpose: after it anything is the place.
 */
const placePrepositions: ReadonlySet<string> = new Set(["of", "in", "on"]);

/**
 * The words a place noun may follow ("for this question", "in the passage", "of an item").
 */
const placeDeterminers: ReadonlySet<string> = new Set(["the", "this", "a", "an"]);

/**
 * The one-word stubs an authoring tool writes where an alt is to come ("Image placeholder", "Image
 * here", "Image TBD", "Image missing").
 */
const stubWords: ReadonlySet<string> = new Set(["placeholder", "here", "tbd", "missing"]);

/**
 * The stubs of several words ("Image to be added", "Image goes here"); "insert … here" is one too
 * ({@link stubEnds}).
 */
const stubPhrases: readonly (readonly string[])[] = [
  ["to", "be", "added"],
  ["goes", "here"],
];

/**
 * A label of a picture or its place written with digits or letters: a digit run with a letter
 * after it or not ("1", "10", "1a", "10b"), a letter with digits after it ("A1") or a single letter
 * ("B").
 */
const writtenLabel = regex("^(?:[0-9]+[a-z]?|[a-z][0-9]*)$", "u");

/**
 * A label written with digits, a letter after them or not ("3", "10b"): the only label "of" may
 * join to one before it ("1 of 3").
 */
const digitLabel = regex("^[0-9]+[a-z]?$", "u");

/**
 * A label written as a Roman numeral from i to xx ("ii", "XIV"), in lower case.
 */
const romanLabel = regex("^(?:x?(?:ix|iv|v?i{0,3})|xx)$", "u");

/**
 * The labels written as a number's word ("Image one"), one to twenty.
 */
const wordLabels: ReadonlySet<string> = new Set([
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
]);

/**
 * A run of characters that are neither letters, their marks, digits nor mathematical symbols, in
 * any script, every separator an alt may write ("Image, for", "Image – for", "[Image] for", "Image
 * / for", "Fig. 1"), collapsed to one space before an alt is matched against the place grammar. A
 * letter or a digit outside ASCII ("π", "½", "²") and a mathematical symbol ("=", "+") are
 * content, never a separator ("Graph: y = x" is a description).
 */
const separators = regex("[^\\p{L}\\p{M}\\p{N}\\p{Sm}]+", "gu");

/**
 * Tell whether a word is a label ({@link writtenLabel}, {@link romanLabel}, {@link wordLabels}).
 *
 * @param token The word, in lower case.
 * @returns Whether it is.
 */
const isLabel = (token: string | undefined): boolean =>
  token !== undefined &&
  token !== "" &&
  (writtenLabel.test(token) || romanLabel.test(token) || wordLabels.has(token));

/**
 * Give where a run of labels may end that starts at a word: after each label, one joined to the
 * next by "and" ("2 and 3", "A and B") or by "of" before digits ({@link digitLabel}: "1 of 3"),
 * none where no label starts there.
 *
 * @param tokens The alt's words.
 * @param from The word's place.
 * @returns The places the run may end before.
 */
const labelEnds = (tokens: readonly string[], from: number): readonly number[] => {
  if (!isLabel(tokens[from])) {
    return [];
  }

  const [joiner, next] = [tokens[from + 1], tokens[from + 2]];
  const joined =
    joiner === "and" || (joiner === "of" && digitLabel.test(next ?? ""))
      ? labelEnds(tokens, from + 2)
      : [];

  return [from + 1, ...joined];
};

/**
 * Give where a stub may end that starts at a word: a stub's word ({@link stubWords}), its phrase
 * ({@link stubPhrases}), or "insert" and anything up to a "here".
 *
 * @param tokens The alt's words.
 * @param from The word's place.
 * @returns The places the stub may end before.
 */
const stubEnds = (tokens: readonly string[], from: number): readonly number[] => {
  const token = tokens[from] ?? "";
  const phrases = stubPhrases.flatMap((phrase) =>
    phrase.every((word, at) => tokens[from + at] === word) ? [from + phrase.length] : [],
  );
  const inserted =
    token === "insert"
      ? tokens.flatMap((word, at) => (at > from && word === "here" ? [at + 1] : []))
      : [];

  return [...(stubWords.has(token) ? [from + 1] : []), ...phrases, ...inserted];
};

/**
 * Give where a place may end that starts at a word: "for" and anything after it (a purpose, never
 * content: "for choice A", "for the poem"); or a preposition ({@link placePrepositions}) or none,
 * a determiner ({@link placeDeterminers}) or none, a place noun ({@link placeNouns}, "answer
 * choice" as one) and its labels or none ("of choice B", "on page 3", "in the passage", "choice
 * B").
 *
 * @param tokens The alt's words.
 * @param from The word's place.
 * @returns The places the place may end before.
 */
const placeEnds = (tokens: readonly string[], from: number): readonly number[] => {
  if (tokens[from] === "for") {
    return [tokens.length];
  }

  const afterPreposition = placePrepositions.has(tokens[from] ?? "") ? from + 1 : from;
  const noun = placeDeterminers.has(tokens[afterPreposition] ?? "")
    ? afterPreposition + 1
    : afterPreposition;
  if (!placeNouns.has(oneOf(tokens[noun] ?? ""))) {
    return [];
  }

  const after =
    tokens[noun] === "answer" && oneOf(tokens[noun + 1] ?? "") === "choice" ? noun + 2 : noun + 1;

  return [after, ...labelEnds(tokens, after)];
};

/**
 * Tell whether an alt's words from a place on are nothing but a sequence of labels, stubs and, for
 * a generic picture word, places: the one place grammar of CONTRACT 50(2) (its 10:41Z note), so a
 * picture word with nothing after it but where it stands or that it is to come is a placeholder.
 *
 * @param tokens The alt's words.
 * @param from The place after the picture word.
 * @param generic Whether the word is generic ({@link genericWords}), places allowed after it.
 * @returns Whether they are.
 */
const isPlaceOnly = (tokens: readonly string[], from: number, generic: boolean): boolean =>
  from === tokens.length ||
  [
    ...labelEnds(tokens, from),
    ...stubEnds(tokens, from),
    ...(generic ? placeEnds(tokens, from) : []),
  ].some((end) => isPlaceOnly(tokens, end, generic));

/**
 * A word with a label glued after it ("image1", "Figure2b", "choice3"): its letters, then its
 * digits and a letter after them or not.
 */
const gluedLabel = regex("^(?<head>\\p{L}+?)(?<label>[0-9]+[a-z]?)$", "u");

/**
 * Tell whether a word is one a label may be glued to: a picture word, a kind word or a place noun.
 *
 * @param word The word in its one form.
 * @returns Whether it is.
 */
const isNamingWord = (word: string): boolean =>
  genericWords.has(word) || kindWords.has(word) || placeNouns.has(word);

/**
 * The words an alt may open with before its picture word: an article, or "insert" ("Insert image
 * here").
 */
const openers: ReadonlySet<string> = new Set(["a", "an", "the", "insert"]);

/**
 * Give a picture word's one form, its plural's "s" dropped ("figures" "figure").
 *
 * @param word The word.
 * @returns Its one form.
 */
const oneOf = (word: string): string => (word.endsWith("s") ? word.slice(0, -1) : word);

/**
 * Tell whether an alt is a picture word and no alternative (CONTRACT 50(2), its 10:41Z note): its
 * letters and digits alone, every separator one space ({@link separators}), a label glued to a
 * word parted from it ({@link gluedLabel}: "image1" "image 1"), an opener first or
 * not ({@link openers}), a generic picture word ({@link genericWords}) or a kind word
 * ({@link kindWords}), followed by nothing but its place ({@link isPlaceOnly}). "For" names a
 * purpose, so after a generic word "for" and anything is a place ("Figure ii for this question",
 * "Graph for y = 2x + 1"); "of" names content, so with anything but a place noun after it the alt
 * is a description ("Graph of y = x", "Image of π").
 *
 * @param text The alt in lower case.
 * @returns Whether it is.
 */
const isPictureWord = (text: string): boolean => {
  const words = text
    .replaceAll(separators, " ")
    .trim()
    .split(" ")
    .flatMap((token) => {
      const [, head, label] = gluedLabel.exec(token) ?? [];
      const named = head !== undefined && (isNamingWord(oneOf(head)) || isNamingWord(head));

      return named && label !== undefined ? [head, label] : [token];
    });
  const start = openers.has(words[0] ?? "") ? (openers.has(words[1] ?? "") ? 2 : 1) : 0;
  const word = oneOf(words[start] ?? "");
  const generic = genericWords.has(word);

  return (generic || kindWords.has(word)) && isPlaceOnly(words, start + 1, generic);
};

/**
 * What an authoring tool writes around a placeholder word: brackets or parentheses around it, an
 * article before it, a number, "for this question", "placeholder", a colon or a closing period
 * after it. These and {@link placeholderWords} are main's, kept whole, so every alt main named a
 * placeholder stays one; {@link isPictureWord} only adds to them.
 */
const placeholderFrame = [
  regex("^[\\[(]\\s*", "u"),
  regex("\\s*[\\])]$", "u"),
  regex(":$", "u"),
  regex(" placeholder$", "u"),
  regex("^(?:an?|the) ", "u"),
  regex(" for (?:this|the) question$", "u"),
  regex(" ?[0-9]+$", "u"),
  regex("\\.$", "u"),
] as const;

/**
 * A file name's extension of an image.
 */
const imageExtension = regex("\\.(?:png|jpe?g|gif|svg|webp|bmp|tiff?)$", "u");

/**
 * A path's separator that only a path writes: a backslash.
 */
const pathSeparator = regex("\\\\", "u");

/**
 * A programming reference: a number written with leading zeros ("0001"), or a word joined to more
 * by an underscore ("img_3"). A numeral alone ("7", "3/4") is a real alternative of a picture of a
 * number.
 */
const programmingReference = [regex("^0[0-9]+$", "u"), regex("^[a-z]+_[0-9a-z_]+$", "u")] as const;

/**
 * Whether an image's `alt` is no text alternative but a placeholder, a programming reference or a
 * file name (WCAG 2.2 failure F30: "filenames ... such as 'Oct.jpg'", programming references such
 * as "picture 1" and "0001"). Per CONTRACT 50(2) (its 10:41Z note), a picture word with nothing but
 * its place after it is one ({@link isPictureWord}); a qualified type, alone or with its place, and
 * a picture word with what it shows are alternatives. An empty `alt` is none of these: it marks a
 * decorative image, said as nothing.
 *
 * @param alt The `alt` as written.
 * @returns Whether it is one.
 */
export const isPlaceholder = (alt: string): boolean => {
  const text = collapsed(alt).toLowerCase();
  if (text === "") {
    return false;
  }

  const bare = placeholderFrame.reduce((rest, frame) => rest.replace(frame, ""), text);
  const picture = isPictureWord(text) || placeholderWords.has(bare);
  const word = !text.includes(" ") || picture;

  return (
    picture ||
    (word && (imageExtension.test(text) || pathSeparator.test(text))) ||
    programmingReference.some((reference) => reference.test(text))
  );
};

/**
 * The text a QTI element of a run shows in its own way, none for one whose text is its children's:
 * an image's `alt`, a line break's space, an inline answer box's blank (an Inline Choice
 * Interaction's too, which names the drop-down's place: its `data-prompt` is not spoken, and its
 * options are parts of their own, {@link gatherOptions}), an End Attempt's `title`, the words its
 * button shows; a printed variable is a finding.
 *
 * @param child The element.
 * @param name Its local name in QTI's namespace.
 * @param reached Where it is reached.
 * @returns Its text, or none.
 */
const leafTextOf = (child: SourceElement, name: string, reached: Reached): string | undefined => {
  const { gathered, path } = reached;
  if (name === "img") {
    return ` ${attributeOf(child, "alt") ?? ""} `;
  }

  if (name === "br") {
    return " ";
  }

  if (name === "qti-printed-variable") {
    gathered.findings.push({ kind: "printed", path });

    return "";
  }

  const id = attributeOf(child, "id");
  if (wordlessBlanks.has(name) && id !== undefined && gathered.unsettled.has(id)) {
    gathered.findings.push({ kind: "slot", path });
  } else if (wordlessBlanks.has(name) && id !== undefined && gathered.drawn.has(id)) {
    if (hides(child)) {
      gathered.findings.push({ kind: "hidden", path });
    }

    return " ";
  }

  if (blanks.has(name)) {
    return ` ${blankShown} `;
  }

  if (name === "qti-end-attempt-interaction") {
    return ` ${attributeOf(child, "title") ?? ""} `;
  }

  return undefined;
};

/**
 * The Portable Custom Interaction (information model 5.106), whose module draws what the child sees
 * in its own frame, so its words are no text of the document a walk can read. Its `aria-label`, a
 * characteristic it inherits (information model Table 5.106), is its accessible name, which the
 * implementation guide 5.2.1 reads aloud ("any text or alternative text (including WAI-ARIA
 * content)"): where it writes one, that is its said part, its markup not said apart, its
 * `qti-prompt` said as every prompt is. A
 * `data-ssml` is no characteristic of it (the information model gives `data-ssml` to
 * BaseSequenceXBase, 5.20.10), so a stated reading on it is refused as on any interaction.
 */
const portableCustom = "qti-portable-custom-interaction";

/**
 * The answer boxes that show no words of their own, only the blank a stated reading says ("equals
 * blank"): a Text Entry and a gap. A stated reading may stand over one; an Inline Choice shows its
 * options' drop-down, a control it may not hide.
 */
const wordlessBlanks: ReadonlySet<string> = new Set(["qti-text-entry-interaction", "qti-gap"]);

/**
 * Whether an element is a part of its own or the place of one the walk says apart from the words
 * around it: an interaction, an Inline Choice, a choice, a prompt, a hotspot, a feedback;
 * a wordless answer box is none, its blank said by the stated reading over it.
 *
 * @param element The element.
 * @returns Whether it is.
 */
const ownsPart = (element: SourceElement): boolean => {
  const name = qtiName(element) ?? "";

  return (
    (name.endsWith("-interaction") && !wordlessBlanks.has(name)) ||
    wholeParts.has(name) ||
    feedbacks.has(name) ||
    labelledHotspots.has(name)
  );
};

/**
 * Add a part that is its element's whole content, with the element's identifier.
 *
 * @param gathered The walk's state.
 * @param element The element.
 * @param at Its path and language.
 * @param at.lang The language that reaches it.
 * @param at.path Its path.
 * @param text The part's text.
 */
const addWhole = (
  gathered: Gathered,
  element: SourceElement,
  { lang, path }: { readonly lang: string | undefined; readonly path: string },
  text: string,
): void => {
  addPart(
    gathered,
    {
      end: element.children.length,
      identifier: attributeOf(element, "identifier"),
      lang,
      path,
      run: 0,
      text,
    },
    Option.none(),
  );
};

/**
 * The mark an inline feedback's place in its run carries until the part is whole
 * ({@link feedbackChecked}), U+0002, which no document's text holds (XML 1.0's Char excludes it).
 */
const feedbackMark = "\u0002";

/**
 * A sentence's end at a text's end.
 */
const sentenceEnded = regex("[.?!]$", "u");

/**
 * Check each inline feedback's place in a part's whole text and drop the marks: a feedback is said
 * as its own part, so the words around it must not need it. Its run is a sentence before it ended
 * (nothing, or a sentence's end) and nothing after it; in a choice or a prompt, whose words are a
 * label, only nothing after it. Otherwise the sentence's words depend on whether the feedback
 * shows, which no one recording says: a finding.
 *
 * @param text The part's text with its marks.
 * @param at The part's path.
 * @param label Whether the part is a choice's or a prompt's whole content.
 * @param gathered The walk's state.
 * @returns The text without its marks.
 */
const feedbackChecked = (text: string, at: string, label: boolean, gathered: Gathered): string => {
  const pieces = text.split(feedbackMark);
  const broken = pieces.slice(1).some((after, index) => {
    const before = collapsed(pieces.slice(0, index + 1).join(" "));
    const rest = collapsed([after, ...pieces.slice(index + 2)].join(" "));

    return rest !== "" || !(label || before === "" || sentenceEnded.test(before));
  });
  if (broken) {
    gathered.findings.push({ kind: "inline", path: at });
  }

  return pieces.join(" ");
};

/**
 * The text a run's child contributes, as the page shows it to the computer's read-aloud, and the
 * findings it holds; a part a choice of the run is said on its own is gathered too.
 *
 * @param child The child.
 * @param path The child's path, an element's.
 * @param lang The language that reaches it.
 * @param gathered The walk's state.
 * @param hiddenAbove Whether an ancestor in the run writes `aria-hidden="true"`.
 * @param joins Whether its children's texts are joined as a figure's ({@link joinedIn}).
 * @returns Its text.
 */
const runTextOf = (
  child: SourceChild,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
  hiddenAbove: boolean,
  joins: boolean,
): string => {
  if (child.kind === "text") {
    return child.text;
  }

  if (child.kind === "entity") {
    return "";
  }

  if (gathered.silent(child)) {
    return "";
  }

  const own = langOf(child) ?? lang;
  const hidden = hiddenAbove || hides(child);
  const said = (text: string): string => {
    if (collapsed(text) !== "" && hidden && !hiddenAbove) {
      gathered.findings.push({ kind: "hidden", path });
    }

    return text;
  };
  if (child.namespace === mathmlNamespace) {
    return child.local === "math" ? said(` ${attributeOf(child, "alttext") ?? ""} `) : "";
  }

  const name = qtiName(child);
  if (name === undefined) {
    return "";
  }

  if (neverShown.has(name)) {
    return "";
  }

  if (name === "object") {
    const type = attributeOf(child, "type")?.trim().toLowerCase() ?? "";
    if (!type.startsWith("image/")) {
      return "";
    }
  }

  if (feedbacks.has(name)) {
    gatherWhole(child, path, own, gathered);

    return feedbackMark;
  }

  if (name === "qti-inline-choice-interaction") {
    gatherOptions(child, path, own, gathered);
  }

  const leaf = leafTextOf(child, name, { gathered, hidden, lang: own, path, said });
  if (leaf !== undefined) {
    return said(leaf);
  }

  if (saidInRun.has(name)) {
    gatherWhole(child, path, own, gathered);
  }

  const steps = stepsOf(child);
  const within = joins && !cells.has(name);

  return said(
    child.children
      .map((grandchild) =>
        joinedIn(
          grandchild,
          runTextOf(
            grandchild,
            grandchild.kind === "element" ? `${path}/${steps.get(grandchild) ?? ""}` : path,
            own,
            gathered,
            hidden,
            within,
          ),
          within,
        ),
      )
      .join(""),
  );
};

/**
 * The cells of a table's row, HTML's `td` and `th`, whose words a figure's part says as a row's
 * ({@link figureSpoken}).
 */
const cells: ReadonlySet<string> = new Set(["td", "th"]);

/**
 * The mark a cell's end carries in a figure's text until its part is whole
 * ({@link figureSpoken}), U+000B, and the mark of a block's edge there, U+000C: neither is XML's
 * white space (production S), so collapsing keeps them apart from the words; both are
 * JavaScript's, so a feedback's check reads past them ({@link feedbackChecked}), and a superscript
 * or a subscript right after one has nothing before it ({@link scriptBefore}); no document's text
 * holds either (XML 1.0's Char excludes both).
 */
const cellEnd = "\u000B";

/**
 * The mark of a block's edge in a figure's text ({@link cellEnd}).
 */
const blockEdge = "\u000C";

/**
 * Either mark of a figure's text ({@link cellEnd}, {@link blockEdge}).
 */
const figureMarks = regex("[\u000B\u000C]", "gu");

/**
 * Give a child's text as its parent's content holds it: a run's child as it is, a block set apart
 * by spaces from what stands beside it, as the page sets it apart; in a figure's content
 * ({@link gatherFigure}), a cell's end and a block's edges marked instead ({@link cellEnd},
 * {@link blockEdge}), which its text as shown reads as the same spaces.
 *
 * @param child The child.
 * @param text Its text.
 * @param joins Whether its parent's content is a figure's.
 * @returns Its text in its parent's.
 */
const joinedIn = (child: SourceChild, text: string, joins: boolean): string => {
  if (inRun(child)) {
    return text;
  }

  if (!joins) {
    return ` ${text} `;
  }

  return child.kind === "element" && cells.has(qtiName(child) ?? "")
    ? ` ${text}${cellEnd}`
    : `${blockEdge}${text}${blockEdge}`;
};

/**
 * A text drawn only with underscores ("________"): a blank where an answer goes, but in a passage's
 * body, which no one answers in, a rule drawn across the page ({@link isRule}).
 */
const ruleLine = regex("^_+$", "u");

/**
 * Tell whether a part's text is a rule drawn across a passage's page ({@link ruleLine}): its text
 * underscores only, its path inside a stimulus's body. A rule is said as nothing, no part.
 *
 * @param text The part's text, collapsed.
 * @param path The part's path.
 * @returns Whether it is.
 */
const isRule = (text: string, path: string): boolean =>
  ruleLine.test(text) &&
  path.split("/").some((step) => step.replace(stepIndex, "") === "qti-stimulus-body");

/**
 * Add a part, where its text says anything: no text, no text of format characters alone, which
 * the page draws nothing for ({@link UNSEEN}: a zero-width space an editor
 * left), and no rule across a passage's page ({@link isRule}), says nothing.
 *
 * @param gathered The walk's state.
 * @param part The part.
 * @param lead The path of the element a run's words begin with, none for a part that is its
 *   element's whole content or a run that begins with text.
 */
const addPart = (
  gathered: Gathered,
  part: Omit<WalkedPart, "host">,
  lead: Option.Option<string>,
): void => {
  const text = collapsed(feedbackChecked(part.text, part.path, false, gathered));
  if (text !== "" && !UNSEEN.test(text) && !isRule(text, part.path)) {
    gathered.parts.push({
      ...part,
      host: hostFound(part.path, Option.getOrUndefined(lead), gathered),
      text,
    });
  }
};

/**
 * Gather an element whose whole content is one part: its runs and blocks read in order as one
 * text, a block (a choice's paragraph, a prompt's) set apart by spaces from what stands beside it,
 * as the page sets it apart.
 *
 * @param element The element.
 * @param path Its path.
 * @param lang The language that reaches it.
 * @param gathered The walk's state.
 */
const gatherWhole = (
  element: SourceElement,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
): void => {
  const steps = stepsOf(element);
  const at = gathered.parts.length;
  const text = element.children
    .map((child) => {
      if (child.kind !== "element") {
        return runTextOf(child, path, lang, gathered, false, false);
      }

      const childPath = `${path}/${steps.get(child) ?? ""}`;
      const said = runTextOf(child, childPath, lang, gathered, false, false);

      return inRun(child) ? said : ` ${said} `;
    })
    .join("");
  const own = collapsed(
    feedbackChecked(text, path, wholeParts.has(qtiName(element) ?? ""), gathered),
  );
  if (own !== "") {
    gathered.parts.splice(at, 0, {
      end: element.children.length,
      host: hostFound(path, undefined, gathered),
      identifier: attributeOf(element, "identifier"),
      lang,
      path,
      run: 0,
      text: own,
    });
  }
};

/**
 * The attribute by which an element references a catalog of alternative content (information
 * model section 5.15.9 and the BaseSequence classes; implementation guide section 3.7.10.2:
 * "Catalogs can be referenced from the qti-item-body element, from any element within the
 * qti-item-body node").
 */
const catalogReference = "data-catalog-idref";

/**
 * Whether an element references a catalog: it writes `data-catalog-idref`, its value more than
 * white space.
 *
 * @param element The element.
 * @returns Whether it does.
 */
const referencesCatalog = (element: SourceElement): boolean =>
  (attributeOf(element, catalogReference)?.trim() ?? "") !== "";

/**
 * Whether an element is a portion its part reads whole ({@link gatherFigure}): an element that
 * holds a block, a child that ends a run ({@link inRun}), and is a `figure` that references a
 * catalog, or references a catalog that holds a recording ({@link recordingOf}), whose one
 * recording is the alternative of its whole content (implementation guide 5.2.8.3), and is no part
 * of its own ({@link ownsPart}: an interaction, a choice, a prompt keeps its own parts, the one
 * the recording reads among them). One whose
 * children are all text and phrasing is one run, its whole content already, gathered as any
 * element's.
 *
 * @param element The element.
 * @param name Its local name in QTI's namespace.
 * @param gathered The walk's state.
 * @returns Whether it is.
 */
const isWholePortion = (element: SourceElement, name: string, gathered: Gathered): boolean =>
  ((name === "figure" && referencesCatalog(element)) ||
    (recordingOf(element, gathered) !== undefined && !ownsPart(element))) &&
  element.children.some((child) => !inRun(child));

/**
 * Find what keeps a figure that references a catalog from being read whole, in document order,
 * each a finding at the element that is it: an element inside it that references a catalog too
 * (`nested`), and an element that is a part of its own or the place of one ({@link ownsPart}),
 * whose content is searched no further (`enclosed`). Each is a fact of the markup, silenced or
 * not, since the figure's one alternative stands for all its content.
 *
 * @param element The figure, or an element inside it.
 * @param path Its path.
 * @returns The findings.
 */
const figureFindings = (element: SourceElement, path: string): readonly Finding[] =>
  [...stepsOf(element)].flatMap(([child, step]): readonly Finding[] => {
    const at = `${path}/${step}`;
    if (ownsPart(child)) {
      return [{ kind: "enclosed", path: at }];
    }

    return [
      ...(referencesCatalog(child) ? [{ kind: "nested" as const, path: at }] : []),
      ...figureFindings(child, at),
    ];
  });

/**
 * Gather a portion read whole as one part, its whole content ({@link isWholePortion}): a figure
 * that references a catalog and holds a block, or an element that references a recording and holds
 * one; its runs and blocks read in order as one text, as a choice's whole content is ({@link
 * gatherWhole}), its host the figure's seat. Its text as shown sets each block apart by spaces; the
 * spoken text it starts from says each block as a sentence and each row of its table as a list
 * ({@link figureSpoken}).
 *
 * @param element The figure.
 * @param path Its path.
 * @param lang The language that reaches it.
 * @param gathered The walk's state.
 */
const gatherFigure = (
  element: SourceElement,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
): void => {
  const steps = stepsOf(element);
  const at = gathered.parts.length;
  const marked = feedbackChecked(
    element.children
      .map((child) =>
        joinedIn(
          child,
          runTextOf(
            child,
            child.kind === "element" ? `${path}/${steps.get(child) ?? ""}` : path,
            lang,
            gathered,
            false,
            true,
          ),
          true,
        ),
      )
      .join(""),
    path,
    false,
    gathered,
  );
  const text = collapsed(marked.replaceAll(figureMarks, " "));
  if (text === "" || UNSEEN.test(text) || isRule(text, path)) {
    return;
  }

  const part = {
    end: element.children.length,
    host: hostFound(path, undefined, gathered),
    identifier: attributeOf(element, "identifier"),
    lang,
    path,
    run: 0,
    text,
  };
  gathered.parts.splice(at, 0, part);
};

/**
 * Gather the parts among an element's children: each run of text and phrasing children one part,
 * by the place of its first child, and each block child's parts. Where no seat at or above the
 * element holds a control ({@link seatAbove}), a body's or a content body's own children, each
 * formula is a block, its own part before which its control stands. A child that references a
 * catalog holding a recording (`recordingOf`) ends a run as a block does: it is a part of its own,
 * its words its recording's (`RecordedPart`), never a piece of a sentence the computer says; but
 * a Hottext, whose words its sentence says too ({@link saidInRun}), stays in its run.
 *
 * @param element The element.
 * @param path Its path.
 * @param lang The language that reaches its children.
 * @param gathered The walk's state.
 */
const gatherWithin = (
  element: SourceElement,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
): void => {
  const steps = stepsOf(element);
  let run:
    | {
        at: number;
        end: number;
        lead: string | undefined;
        led: boolean;
        start: number;
        text: string;
      }
    | undefined;
  const close = (): void => {
    if (run === undefined) {
      return;
    }

    const parts = gathered.parts.length;
    addPart(
      gathered,
      {
        end: run.end,
        identifier: undefined,
        lang,
        path,
        run: run.start,
        text: run.text,
      },
      Option.fromUndefinedOr(run.lead),
    );
    const added = gathered.parts.length > parts ? gathered.parts.pop() : undefined;
    if (added !== undefined) {
      gathered.parts.splice(run.at, 0, added);
    }
    run = undefined;
  };
  const rooted = seatAbove(path, gathered) === undefined;
  for (const [index, child] of element.children.entries()) {
    const childPath = child.kind === "element" ? `${path}/${steps.get(child) ?? ""}` : path;
    if (
      inRun(child) &&
      !(rooted && isFormula(child)) &&
      !(
        child.kind === "element" &&
        !saidInRun.has(qtiName(child) ?? "") &&
        recordingOf(child, gathered) !== undefined
      ) &&
      !(
        child.kind === "element" &&
        !inlineConditionals.has(qtiName(child) ?? "") &&
        (feedbacks.has(qtiName(child) ?? "") ||
          (wholeParts.has(qtiName(child) ?? "") && !saidInRun.has(qtiName(child) ?? "")))
      )
    ) {
      run ??= {
        at: gathered.parts.length,
        end: index,
        lead: undefined,
        led: false,
        start: index,
        text: "",
      };
      run.end = index + 1;
      if (
        !run.led &&
        (child.kind === "element" || collapsed(child.kind === "text" ? child.text : "") !== "")
      ) {
        run.led = true;
        run.lead = child.kind === "element" ? childPath : undefined;
      }
      run.text += runTextOf(child, childPath, lang, gathered, false, false);
    } else {
      close();
      if (child.kind === "element") {
        gatherElement(child, childPath, lang, gathered);
      }
    }
  }
  close();
};

/**
 * Gather an Inline Choice Interaction's options, each `qti-inline-choice` a part of its own (a
 * whole part, {@link wholeParts}), where its run stands: the run says the drop-down's blank alone
 * ({@link leafTextOf}), and an option silenced or never shown is no part, as any choice. Each
 * interaction's options are gathered once, keyed by the interaction element itself ({@link
 * Gathered}'s `optioned`), however many walks of runs reach it (a paragraph's and a Hottext's
 * inside it), so each option is one part; an option no reading says ({@link isUnsaidOption})
 * is an `option` finding.
 *
 * @param interaction The Inline Choice Interaction.
 * @param path Its path.
 * @param lang The language that reaches it.
 * @param gathered The walk's state.
 */
const gatherOptions = (
  interaction: SourceElement,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
): void => {
  if (gathered.optioned.has(interaction)) {
    return;
  }

  gathered.optioned.add(interaction);
  const steps = stepsOf(interaction);
  const options = interaction.children.filter(
    (option): option is SourceElement =>
      option.kind === "element" && qtiName(option) === "qti-inline-choice",
  );
  for (const option of options) {
    gatherElement(option, `${path}/${steps.get(option) ?? ""}`, lang, gathered);
  }
};

/**
 * Gather an element of a body: nothing where it is silenced or never shown, its whole content where
 * it is a part of its own, else the parts among its children.
 *
 * @param element The element.
 * @param path Its path.
 * @param inherited The language that reaches it from its ancestors.
 * @param gathered The walk's state.
 */
const gatherElement = (
  element: SourceElement,
  path: string,
  inherited: string | undefined,
  gathered: Gathered,
): void => {
  if (gathered.silent(element)) {
    return;
  }

  const before = gathered.parts.length;
  gatherShown(element, path, langOf(element) ?? inherited, gathered);
  if (hides(element) && gathered.parts.length > before) {
    gathered.findings.push({ kind: "hidden", path });
  }
};

/**
 * Gather an element of a body that is not silenced: nothing where it is never shown, the alias of
 * its stated reading or its whole content where it is a part of its own, else the parts among its
 * children; and a finding for each second text it writes.
 *
 * @param element The element.
 * @param path Its path.
 * @param lang The language that reaches its content.
 * @param gathered The walk's state.
 */
const gatherShown = (
  element: SourceElement,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
): void => {
  const name = qtiName(element);
  if (name === undefined) {
    if (isFormula(element)) {
      addPart(
        gathered,
        {
          end: 1,
          identifier: undefined,
          lang,
          path,
          run: 0,
          text: runTextOf(element, path, lang, gathered, false, false),
        },
        Option.none(),
      );
    }

    return;
  }

  if (name === "qti-rubric-block" && !candidateSees(element)) {
    return;
  }

  if (neverShown.has(name)) {
    return;
  }

  const label = attributeOf(element, "aria-label");
  if (name === portableCustom && label !== undefined) {
    addWhole(gathered, element, { lang, path }, label);
    const steps = stepsOf(element);
    for (const child of element.children) {
      if (child.kind === "element" && qtiName(child) === "qti-prompt") {
        gatherElement(child, `${path}/${steps.get(child) ?? ""}`, lang, gathered);
      }
    }

    return;
  }

  if (labelledHotspots.has(name)) {
    addWhole(
      gathered,
      element,
      { lang, path },
      attributeOf(element, "hotspot-label") ?? attributeOf(element, "aria-label") ?? "",
    );

    return;
  }

  if (wholeParts.has(name) || feedbacks.has(name)) {
    gatherWhole(element, path, lang, gathered);

    return;
  }

  if (isWholePortion(element, name, gathered)) {
    const findings = figureFindings(element, path);
    for (const finding of findings) {
      gathered.findings.push(finding);
    }

    if (findings.length === 0) {
      gatherFigure(element, path, lang, gathered);

      return;
    }
  }

  gatherWithin(element, path, lang, gathered);
};

/**
 * Whether an element shows any text or alternative text, at any depth: a text, an image's `alt`, a
 * formula's `alttext`; never what the walk never says as shown (fallback content, a stylesheet, a
 * catalog, a rubric block for another view, a non-image object's content).
 *
 * @param element The element.
 * @returns Whether it does.
 */
const showsText = (element: SourceElement): boolean =>
  element.children.some((child) => {
    if (child.kind === "text") {
      return collapsed(child.text) !== "";
    }

    if (child.kind !== "element") {
      return false;
    }

    const name = qtiName(child) ?? "";
    if (
      neverShown.has(name) ||
      (name === "qti-rubric-block" && !candidateSees(child)) ||
      (name === "object" &&
        !(attributeOf(child, "type") ?? "").trim().toLowerCase().startsWith("image/"))
    ) {
      return false;
    }

    return (
      collapsed(attributeOf(child, "alt") ?? "") !== "" ||
      collapsed(attributeOf(child, "alttext") ?? "") !== "" ||
      showsText(child)
    );
  });

/**
 * The structures of a test whose rubric blocks are shown to the candidate as a page of their own,
 * on entering the structure: "Test content rubric block content (including parts and sections)
 * must be presented to the candidate ... when they initially enter the structure they are defined
 * in" (implementation guide §4.6.1). A section's are shown with each item the section holds
 * (reading `section-rubric-display`), a page plate does not write, so none of a section's is said.
 */
const rubricStructures: ReadonlySet<string> = new Set(["qti-assessment-test", "qti-test-part"]);

/**
 * Report whether a child of a test's structure is a shown root: a `qti-rubric-block` of the test
 * or of a test part whose `view` names the candidate, which `<Rubric>` shows the candidate as an
 * item body is shown, so a spoken candidate hears it as an item body's content is heard.
 *
 * @param parent The child's parent.
 * @param child The child.
 * @returns Whether it is such a block.
 */
const testRubricRoot = (parent: SourceElement, child: SourceElement): boolean =>
  rubricStructures.has(qtiName(parent) ?? "") &&
  qtiName(child) === "qti-rubric-block" &&
  candidateSees(child);

/**
 * A node of a body as the slot rule reads the source ({@link sourceSlots}): the child, and whether
 * it stands in an interaction's own content, where the module that reads the interaction reads
 * its prompt and choices by name, each content the page writes in its place, and keeps the elements
 * it owns, a `qti-hottext` and a `qti-gap`, as elements the page's walk does not write.
 */
interface SourceAt {
  readonly child: SourceChild;
  readonly within: "body" | "interaction";
}

/**
 * The children of a Gap Match that are its gapped content: all but its Prompt and its choices,
 * which its module reads by name.
 */
const gapMatchRead: ReadonlySet<string> = new Set(["qti-prompt", "qti-gap-text", "qti-gap-img"]);

/**
 * The body content inside a formula: each `annotation-xml`'s, at any depth of it.
 *
 * @param element The formula, or an element of it.
 * @returns The content's nodes, in document order.
 */
const annotationsIn = (element: SourceElement): readonly SourceChild[] =>
  element.children.flatMap((child) => {
    if (child.kind !== "element") {
      return [];
    }

    return child.namespace === mathmlNamespace && child.local === "annotation-xml"
      ? child.children
      : annotationsIn(child);
  });

/**
 * Tell what one node of a body is to the slot rule, as the item model reads the source and the
 * page's walk reaches what the model holds (`redactedSlots` in `#plate/ui/item/reach.ts`): a
 * MathML `math` a formula; a feedback, a template's content or a choice with a template visibility
 * conditional; an interaction its module reads (`readerFor`), a Text Entry or an Inline Choice
 * that writes an `id` its box, a Gap Match's content apart from its Prompt and choices its gapped
 * content; a module's container and a content body regions; a rubric block the candidate sees its
 * content; an element of the HTML subset written; in an interaction's own content, a `qti-gap` or
 * a `qti-hottext` an element the walk does not write, the gap with its `id`, and any other QTI
 * element the region the module reads it as; anything else, an element the model reads as a
 * notice among them, nothing.
 *
 * @param at The node and where it stands.
 * @returns What it is to the rule.
 */
const sourceStep = ({ child, within }: SourceAt): SlotStep<SourceAt, SourceElement, true> => {
  const none = { kind: "none" } as const;
  if (child.kind !== "element") {
    return none;
  }

  const at = (children: readonly SourceChild[], inside: SourceAt["within"]): readonly SourceAt[] =>
    children.map((each) => ({ child: each, within: inside }));
  if (child.namespace === mathmlNamespace) {
    return child.local === "math"
      ? { kind: "formula", math: child, within: at(annotationsIn(child), within) }
      : none;
  }

  const name = qtiName(child);
  if (name === undefined) {
    return none;
  }

  const id = attributeOf(child, "id");
  if (feedbacks.has(name) || attributeOf(child, "template-identifier") !== undefined) {
    return { children: at(child.children, within), kind: "conditional" };
  }

  if (Option.isSome(readerFor(name))) {
    return {
      box:
        (name === "qti-text-entry-interaction" || name === "qti-inline-choice-interaction") &&
        id !== undefined
          ? [id, true]
          : undefined,
      content: at(child.children, "interaction"),
      gapped:
        name === "qti-gap-match-interaction"
          ? at(
              child.children.filter(
                (each) => each.kind !== "element" || !gapMatchRead.has(qtiName(each) ?? ""),
              ),
              "interaction",
            )
          : undefined,
      kind: "interaction",
    };
  }

  if (Option.isSome(containerFor(name)) || name === "qti-content-body") {
    return { children: at(child.children, within), kind: "region" };
  }

  if (name === "qti-rubric-block") {
    return candidateSees(child) ? { children: at(child.children, within), kind: "content" } : none;
  }

  if (writtenTag(name)) {
    return { children: at(child.children, within), gap: undefined, kind: "element", written: true };
  }

  if (within === "interaction" && (name === "qti-gap" || name === hottextTag)) {
    return {
      children: at(child.children, within),
      gap: name === "qti-gap" && id !== undefined ? [id, true] : undefined,
      kind: "element",
      written: false,
    };
  }

  return within === "interaction" ? { children: at(child.children, within), kind: "region" } : none;
};

/**
 * The source as the slot rule reads it ({@link sourceStep}), its formulas' elements as the item
 * model reads them: each element child but an `annotation-xml`, and the `xref` in no namespace,
 * its name's ASCII capitals lowercased as the model's MathML reading does.
 */
const sourceSlots: SlotTree<SourceAt, SourceElement, true> = {
  math: {
    children: (element) =>
      element.children.filter(
        (child): child is SourceElement =>
          child.kind === "element" &&
          !(child.namespace === mathmlNamespace && child.local === "annotation-xml"),
      ),
    local: (element) => element.local,
    xref: (element) =>
      element.attributes.find(
        (attribute) => attribute.namespace === "" && attribute.local.toLowerCase() === "xref",
      )?.value,
  },
  step: sourceStep,
};

/**
 * Decide which boxes and gaps a formula of a body draws in its slot, and which depend on
 * conditional content, by the page's one rule (`slotsDrawnIn` in `#plate/content/math-slots.ts`)
 * over the source ({@link sourceSlots}).
 *
 * @param body The body, an item's or a stimulus's.
 * @returns The ids drawn, and the ids unsettled.
 */
export const slotsOfBody = (
  body: SourceElement,
): { readonly drawn: ReadonlySet<string>; readonly unsettled: ReadonlySet<string> } =>
  slotsDrawnIn(
    body.children.map((child): SourceAt => ({ child, within: "body" })),
    sourceSlots,
  );

/**
 * Note which boxes and gaps a formula of a body draws in its slot, and which depend on conditional
 * content ({@link slotsOfBody}): the walk then says a drawn one nothing where it is written.
 *
 * @param body The body, an item's or a stimulus's.
 * @param gathered The walk's state.
 */
const noteSlots = (body: SourceElement, gathered: Gathered): void => {
  const slots = slotsOfBody(body);
  for (const id of slots.drawn) {
    gathered.drawn.add(id);
  }
  for (const id of slots.unsettled) {
    gathered.unsettled.add(id);
  }
};

/**
 * Where an element of a shown root stands for the page's seats (`Seat` in
 * `#plate/read-aloud/placement.ts`), as the body's references stand it
 * (`#plate/read-aloud/references.ts`): its standing, the tags of the written elements above it,
 * the run it stands in (the body proper, or an interaction's own content outside or inside every
 * control), the path of the interaction it stands in, and whether it stands where the page holds
 * no seat at all (inside a formula, below an element the walk drops or reads as a notice).
 */
interface Seating {
  readonly dead: boolean;
  readonly interaction: SourceElement | undefined;
  readonly interactionPath: string;
  readonly run: "body" | "inside" | "outside";
  readonly standing: Standing;
  readonly within: readonly string[];
}

/**
 * The choices whose whole content is a part of its own beside which their island stands a control,
 * by their `identifier`: every whole part but a prompt, a disclosure and a Portable Custom
 * Interaction's markup, a labelled hotspot, and an Inline Choice's option, whose control is none.
 */
const choiceSeats: ReadonlySet<string> = new Set([
  "qti-simple-choice",
  "qti-gap-text",
  "qti-gap-img",
  "qti-hottext",
  "qti-simple-associable-choice",
  "qti-hotspot-choice",
  "qti-associable-hotspot",
  "qti-inline-choice",
]);

/**
 * The elements a body holds whose content stands in their place with no seat of their own: the
 * conditionals a page shows in place, and a content body.
 */
const seatless: ReadonlySet<string> = new Set([
  "qti-template-block",
  "qti-template-inline",
  "qti-feedback-inline",
  "qti-content-body",
]);

/**
 * Give the seat of an element written as itself where it stands: in the body proper at its
 * position, or in a region of an interaction's own content, which holds no standing (`Run` in
 * `#plate/read-aloud/placement.ts`).
 *
 * @param at Where it stands.
 * @param tag Its tag.
 * @returns Its seat.
 */
const elementSeat = (at: Seating, tag: string): Seat => ({
  ...(at.run === "body" ? { run: "body", standing: positionOf(at.standing) } : { run: at.run }),
  kind: "element",
  tag,
  within: at.within,
});

/**
 * Give an element's seat, by its key in the page's plan, where it stands, and where its children
 * stand: the one reading of a source element the page's seats are judged by.
 *
 * @param element The element.
 * @param path Its path.
 * @param at Where it stands.
 * @param gathered The walk's state, for the boxes a formula draws.
 * @returns Its seat, none where it has none, and where its children stand.
 */
const seatingOf = (
  element: SourceElement,
  path: string,
  at: Seating,
  gathered: Gathered,
): { readonly below: Seating; readonly seat: readonly [key: string, seat: Seat] | undefined } => {
  const dead: Seating = { ...at, dead: true };
  if (at.dead) {
    return { below: dead, seat: undefined };
  }

  if (isFormula(element)) {
    return {
      below: dead,
      seat:
        at.run === "body"
          ? [
              elementKey(path),
              { kind: "formula", standing: positionOf(at.standing), within: at.within },
            ]
          : undefined,
    };
  }

  const name = qtiName(element);
  if (name === undefined) {
    return { below: dead, seat: undefined };
  }

  if (seatless.has(name)) {
    return { below: at, seat: undefined };
  }

  if (name === "qti-rubric-block") {
    return {
      below: at,
      seat: [elementKey(path), elementSeat(at, name)],
    };
  }

  if (name === "qti-feedback-block") {
    return {
      below: { ...at, within: [...at.within, name] },
      seat: [elementKey(path), elementSeat(at, name)],
    };
  }

  if (Option.isSome(readerFor(name))) {
    const id = attributeOf(element, "id");
    const slotted = blanks.has(name) && id !== undefined && gathered.drawn.has(id);

    return {
      below: {
        ...at,
        interaction: element,
        interactionPath: path,
        run: "outside",
        standing: "phrasing",
      },
      seat: [
        interactionKey({ path }),
        { kind: "interaction", standing: slotted ? "phrasing" : positionOf(at.standing) },
      ],
    };
  }

  if (Option.isSome(containerFor(name))) {
    return {
      below: at,
      seat: [containerKey({ path }), { kind: "container", standing: positionOf(at.standing) }],
    };
  }

  if (at.interaction !== undefined && name === "qti-prompt") {
    return {
      below: { ...at, run: "inside" },
      seat: [promptKey({ path: at.interactionPath }), { kind: "prompt" }],
    };
  }

  if (at.interaction !== undefined && choiceSeats.has(name)) {
    return {
      below: { ...at, run: "inside" },
      seat: [
        choiceKey({ path: at.interactionPath }, trimmed(attributeOf(element, "identifier") ?? "")),
        { inline: at.interaction.local === "qti-inline-choice-interaction", kind: "choice" },
      ],
    };
  }

  if (at.interaction !== undefined && name === "qti-interaction-markup") {
    return { below: { ...at, run: "inside" }, seat: undefined };
  }

  if (writtenTag(name)) {
    return {
      below: {
        ...at,
        standing: at.run === "body" ? standingBelow(name, at.standing) : at.standing,
        within: [...at.within, name],
      },
      seat: [elementKey(path), elementSeat(at, name)],
    };
  }

  return at.interaction === undefined
    ? { below: dead, seat: undefined }
    : { below: at, seat: undefined };
};

/**
 * Find the chain of elements from a document's root to the element at a path, each with its path,
 * step by step, since a step of another namespace than QTI's holds its namespace's slashes.
 *
 * @param root The document's root.
 * @param path The element's path.
 * @returns The chain, root first, none where no element stands at the path.
 */
const chainTo = (
  root: SourceElement,
  path: string,
): readonly (readonly [element: SourceElement, path: string])[] | undefined => {
  const top = stepName(root);
  if (path !== top && !path.startsWith(`${top}/`)) {
    return undefined;
  }

  const chain: (readonly [SourceElement, string])[] = [[root, top]];
  for (let [parent, at] = [root, top]; at !== path;) {
    const rest = path.slice(at.length + 1);
    const next = [...stepsOf(parent)].find(
      ([, step]) => rest === step || rest.startsWith(`${step}/`),
    );
    if (next === undefined) {
      return undefined;
    }

    [parent, at] = [next[0], `${at}/${next[1]}`];
    chain.push([parent, at]);
  }

  return chain;
};

/**
 * Give the seats from a part's shown root down to its element, the element's own last, and where
 * its children stand: a modal feedback's root its own seat, the Feedback part the page draws it in;
 * none where the path reaches no element inside a shown root.
 *
 * @param path The part's path.
 * @param gathered The walk's state.
 * @returns The seats, outermost first, and where the element's children stand.
 */
const seatsTo = (
  path: string,
  gathered: Gathered,
):
  | {
      readonly below: Seating;
      readonly element: SourceElement;
      readonly seats: readonly (readonly [string, Seat])[];
    }
  | undefined => {
  const chain = chainTo(gathered.root, path) ?? [];
  const start = chain.findIndex(([element]) => shownRoots.has(qtiName(element) ?? ""));
  const last = chain[chain.length - 1];
  if (start === -1 || last === undefined) {
    return undefined;
  }

  let at: Seating = {
    dead: false,
    interaction: undefined,
    interactionPath: "",
    run: "body",
    standing: "flow",
    within: [],
  };
  const shownRoot = chain[start];
  const seats: (readonly [string, Seat])[] =
    shownRoot !== undefined && qtiName(shownRoot[0]) === "qti-modal-feedback"
      ? [
          [
            elementKey(shownRoot[1]),
            {
              kind: "element",
              run: "body",
              standing: "flow",
              tag: "qti-modal-feedback",
              within: [],
            },
          ],
        ]
      : [];
  for (const [element, elementPath] of chain.slice(start + 1)) {
    const seating = seatingOf(element, elementPath, at, gathered);
    if (seating.seat !== undefined) {
      seats.push(seating.seat);
    }

    at = seating.below;
  }

  return { below: at, element: last[0], seats };
};

/**
 * Give the key of the nearest seat at or above the element at a path that holds a control, by the
 * one rule of seats (`placeAt`), none where none does.
 *
 * @param path The element's path.
 * @param gathered The walk's state.
 * @returns The seat's key.
 */
const seatAbove = (path: string, gathered: Gathered): string | undefined =>
  (seatsTo(path, gathered)?.seats ?? []).findLast(([, seat]) => Option.isSome(placeAt(seat)))?.[0];

/**
 * Give the key of the first seat below an element, in document order, that holds a control.
 *
 * @param element The element.
 * @param path Its path.
 * @param at Where its children stand.
 * @param gathered The walk's state.
 * @returns The seat's key, none where none does.
 */
const seatBelow = (
  element: SourceElement,
  path: string,
  at: Seating,
  gathered: Gathered,
): string | undefined => {
  for (const [child, step] of stepsOf(element)) {
    const childPath = `${path}/${step}`;
    const seating = seatingOf(child, childPath, at, gathered);
    const found =
      seating.seat !== undefined && Option.isSome(placeAt(seating.seat[1]))
        ? seating.seat[0]
        : seatBelow(child, childPath, seating.below, gathered);
    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
};

/**
 * The conditionals a page shows in place, with no element of their own, whose part the first seat
 * of their content holds where no seat above does.
 */
const inPlace: ReadonlySet<string> = new Set([
  "qti-template-block",
  "qti-template-inline",
  "qti-feedback-inline",
]);

/**
 * Give the seat an element is, where it stands its control before itself, by its key: the seat
 * before which a run that the element begins stands its control.
 *
 * @param path The element's path.
 * @param gathered The walk's state.
 * @returns The seat's key, none where the element is no seat that stands a control before it.
 */
const seatBefore = (path: string, gathered: Gathered): string | undefined => {
  const own = seatsTo(path, gathered)?.seats.at(-1);

  return own?.[0] === path && Option.getOrUndefined(placeAt(own[1])) === "before"
    ? own[0]
    : undefined;
};

/**
 * Give a part's host, the seat that holds its control: the nearest at or above its element
 * ({@link seatAbove}); where none is, as for a run a body's, a content body's or a rubric block's
 * own children hold, the seat its first element is, its control standing before the run
 * ({@link seatBefore}), as a formula there, its own part, holds its own; or, for a conditional the
 * page shows in place, the first seat in its content ({@link seatBelow}). A part no seat holds, a
 * run that begins with text where no seat is above it, is a `host` finding, and has no host.
 *
 * @param path The part's path.
 * @param lead The path of the element a run's words begin with, none for a whole part or a run
 *   that begins with text.
 * @param gathered The walk's state.
 * @returns The host's key.
 */
const hostFound = (
  path: string,
  lead: string | undefined,
  gathered: Gathered,
): Option.Option<string> => {
  const above = seatAbove(path, gathered);
  const seats = seatsTo(path, gathered);
  const host =
    above ??
    (lead === undefined ? undefined : seatBefore(lead, gathered)) ??
    (seats !== undefined && inPlace.has(qtiName(seats.element) ?? "")
      ? seatBelow(seats.element, path, seats.below, gathered)
      : undefined);
  if (host === undefined) {
    gathered.findings.push({ kind: "host", path });
  }

  return Option.fromUndefinedOr(host);
};

/**
 * Find the outermost shown roots of a document (`qti-item-body`, `qti-modal-feedback`,
 * `qti-stimulus-body`, and a test's or test part's `qti-rubric-block` for the candidate), each with
 * its path and the language that reaches it.
 *
 * @param element The element the search is at.
 * @param path Its path.
 * @param inherited The language that reaches it from its ancestors.
 * @param gathered The walk's state.
 */
const gatherRoots = (
  element: SourceElement,
  path: string,
  inherited: string | undefined,
  gathered: Gathered,
): void => {
  const lang = langOf(element) ?? inherited;
  const steps = stepsOf(element);
  for (const child of element.children) {
    if (child.kind !== "element") {
      continue;
    }

    const childPath = `${path}/${steps.get(child) ?? ""}`;
    if (shownRoots.has(qtiName(child) ?? "") || testRubricRoot(element, child)) {
      if (!gathered.silent(child)) {
        if (qtiName(child) !== "qti-modal-feedback") {
          noteSlots(child, gathered);
        }

        const before = gathered.parts.length;
        gatherWithin(child, childPath, langOf(child) ?? lang, gathered);
        if (hides(child) && gathered.parts.length > before) {
          gathered.findings.push({ kind: "hidden", path: childPath });
        }

        if (
          qtiName(child) === "qti-item-body" &&
          gathered.parts.length === before &&
          showsText(child)
        ) {
          gathered.findings.push({ kind: "whole", path: childPath });
        }
      }
    } else if (child.namespace === qtiNamespace) {
      gatherRoots(child, childPath, lang, gathered);
    }
  }
};

/**
 * A step's element name, its index aside ("p[3]" "p").
 */
const stepIndex = regex("\\[[0-9]+\\]$", "u");

/**
 * The parts a document says, in document order, and the findings that keep any from being said. An
 * item's, a stimulus's and a test's alike: the parts of its body, its modal feedback, its stimulus
 * body, and its own and its parts' rubric blocks for the candidate. Each part's spoken text writes
 * a paragraph's number a part of running text opens with, or a sentence of it opens with, as a
 * list's where the document numbers a neighbouring paragraph too ({@link paragraphsWritten}), drops
 * a poem's line number a line opens with ({@link unnumbered}), and writes a pair written as a
 * clock's as a ratio's where its place makes it one ({@link ratiosWritten}); a numbered poem's
 * sentence is one part, its lines joined by line breaks ({@link verseJoined}); an interaction whose
 * choices a voice would say alike is a finding ({@link alikeChoices}); and every part carries the
 * facts of the document its text is read in, worked out once from all the spoken texts
 * (`documentOf`). A stated reading lifts only the page's own refusal at its words (SSML 1.1 section
 * 3.1.11, implementation guide 5.2.1.8): where the document says an alias, the walk is made twice,
 * once with no mark and once marked ({@link statedTextOf}), the marked walk marking only a run the
 * page sets apart from the words beside it ({@link statedApart}), and a part's spoken text is the
 * marked one where that is the same text with its marks, every mark its shown text holds kept
 * ({@link isKept}). `read`, given it, reads the text without the marks first and keeps that reading
 * wherever it says the part: an alias where the page already speaks is not applied, and the page's
 * reading stands. Only where the page's reading is refused at the alias's own words is the alias
 * said there, as `read` says it alone. Any other part keeps the unmarked walk's spoken text, read
 * as the page shows it. The findings of the markup and the facts of the document are the unmarked
 * walk's, which sees the text as the page shows it; which choices are heard alike is judged on the
 * parts voiced, each choice's writing without its marks ({@link isHeardAlike}). Each part's reading
 * is then given ({@link readingsOf}): a part that is the whole said content of an element that
 * references a catalog holding a recording is played from it (`RecordedPart`), and no finding of
 * how a computer reads words ({@link voiceOnly}) stands inside it; every other part is voiced
 * (`VoicedPart`).
 *
 * @param document The document's source.
 * @returns Its said parts and findings.
 */
export const saidOf = (document: SourceDocument): Said => {
  const { recordings } = spokenCardsOf(document);
  const walked = walkOf(document, recordings, silences);
  const readings = readingsOf(document, walked.parts, recordings);

  return { findings: [...walked.findings, ...readings.findings], parts: readings.parts };
};

/**
 * An element that references a catalog holding a recording, where the page shows it: the portion
 * of the content its recording is the alternative of.
 */
interface Portion {
  readonly element: SourceElement;
  readonly path: string;
  readonly recording: Recording;
}

/**
 * Give each part its reading ({@link saidOf}): the portions ({@link Portion}) are taken deepest
 * first, and each claims the one part at or under its element that no deeper portion claimed,
 * which is that portion's recording's (`RecordedPart`); every other part is uncarded
 * (`UncardedPart`). So a choice, an option or a prompt inside a recorded paragraph reads by its own
 * recording, and the paragraph's by its own. A portion that stands inside a part said whole or a
 * run of other words (but inside a part of its own there, as an option is in its sentence's run),
 * or leaves more than one part unclaimed under it, is a `portion` finding, and one whose every part
 * a deeper portion claimed already a `twice` finding: two recordings stand for one part. A portion
 * silenced is a `both` finding, recorded and silent at once, and a catalog's recording no part
 * reads an `orphan` finding.
 *
 * @param document The document's source.
 * @param walked The walk's parts, in document order.
 * @param recordings The recording of each catalog that holds one, by its id.
 * @returns The parts, each with its reading, and the portions' findings.
 */
const readingsOf = (
  document: SourceDocument,
  walked: readonly WalkedPart[],
  recordings: ReadonlyMap<string, Recording>,
): { readonly findings: readonly Finding[]; readonly parts: readonly SaidPart[] } => {
  const elements = new Map<string, SourceElement>();
  const silenced = new Set<string>();
  const portions: Portion[] = [];
  const catalogs = new Map<string, string>();
  const findings: Finding[] = [];
  for (const { element, path } of walk(document)) {
    elements.set(path, element);
    if (element.namespace === qtiNamespace && element.local === "qti-catalog") {
      catalogs.set(attributeOf(element, "id")?.trim() ?? "", path);
    }

    const recording = recordingOf(element, { recordings });
    const parent = path.slice(0, Math.max(path.lastIndexOf("/"), 0));
    if (silences(element) || silenced.has(parent)) {
      silenced.add(path);
      if (recording !== undefined) {
        findings.push({ kind: "both", path });
      }
    } else if (recording !== undefined) {
      portions.push({ element, path, recording });
    }
  }

  const holds = (part: WalkedPart, path: string): boolean => {
    const element = elements.get(part.path);
    if (element === undefined || !path.startsWith(`${part.path}/`)) {
      return false;
    }

    const step = path.slice(part.path.length + 1).split("/")[0] ?? "";
    const child = [...stepsOf(element)].find(([, name]) => name === step)?.[0];
    const at = child === undefined ? -1 : element.children.indexOf(child);

    return at >= part.run && at < part.end;
  };
  const claimed = new Map<WalkedPart, Recording>();
  const depth = (path: string): number => path.split("/").length;
  for (const portion of portions.toSorted((left, right) => depth(right.path) - depth(left.path))) {
    const under = walked.filter(
      (part) => part.path === portion.path || part.path.startsWith(`${portion.path}/`),
    );
    const open = under.filter((part) => !claimed.has(part));
    const over = walked.filter(
      (part) =>
        holds(part, portion.path) &&
        !walked.some(
          (inner) =>
            inner !== part &&
            inner.path.startsWith(`${part.path}/`) &&
            (portion.path === inner.path || portion.path.startsWith(`${inner.path}/`)),
        ),
    );
    const [only] = open;
    if (over.length > 0 || open.length > 1) {
      findings.push({ kind: "portion", path: portion.path });
    } else if (only === undefined) {
      if (under.length > 0) {
        findings.push({ kind: "twice", path: portion.path });
      }
    } else {
      claimed.set(only, portion.recording);
    }
  }

  const read = new Set([...claimed.values()].map((recording) => recording.catalog));
  for (const catalog of recordings.keys()) {
    if (!read.has(catalog)) {
      findings.push({ kind: "orphan", path: catalogs.get(catalog) ?? catalog });
    }
  }

  return {
    findings,
    parts: walked.map((part): SaidPart => {
      const recording = claimed.get(part);
      if (recording === undefined) {
        return { ...part, reading: "uncarded" };
      }

      return {
        end: part.end,
        host: part.host,
        identifier: part.identifier,
        lang: part.lang,
        path: part.path,
        reading: "recorded",
        recording,
        run: part.run,
        text: part.text,
      };
    }),
  };
};

/**
 * The walk of a document ({@link saidOf}): its parts and the findings of its markup.
 */
interface Walked {
  readonly findings: readonly Finding[];
  readonly parts: readonly WalkedPart[];
}

/**
 * Walk a document ({@link saidOf}).
 *
 * @param document The document's source.
 * @param recordings The recording of each catalog that holds one, by its id (`spokenCardsOf` in
 *   `#plate/speech/spoken.ts`).
 * @param silent Whether an element silences its content for this walk ({@link Gathered}'s
 *   `silent`).
 * @returns Its parts and the findings of its markup.
 */
const walkOf = (
  document: SourceDocument,
  recordings: ReadonlyMap<string, Recording>,
  silent: (element: SourceElement) => boolean,
): Walked => {
  const { root } = document;
  const gathered: Gathered = {
    drawn: new Set(),
    findings: [],
    optioned: new Set(),
    parts: [],
    recordings,
    root,
    silent,
    unsettled: new Set(),
  };
  if (!silent(root)) {
    gatherRoots(root, stepName(root), langOf(root), gathered);
  }

  return { findings: gathered.findings, parts: gathered.parts };
};

/**
 * A part the page shows ({@link shownOf}): its element's path and the run's place among its
 * element's children, as a said part's ({@link WalkedPart}), its text as the page shows it, every
 * word of it, silenced or not, and whether it is silenced: whether the page says nothing of it,
 * since `data-qti-suppress-tts` on it, on an ancestor or on every word of it keeps the computer's
 * read-aloud from it. A part silenced only in some of its words is not silenced, and its text is
 * still all its words: the said part at its place says only the rest.
 */
export interface ShownPart {
  readonly path: string;
  readonly run: number;
  readonly silenced: boolean;
  readonly text: string;
}

/**
 * The parts a document shows, in document order, and the findings of its markup that keep any of
 * its parts from being said as the read-aloud QC level requires.
 */
export interface Shown {
  readonly findings: readonly Finding[];
  readonly parts: readonly ShownPart[];
}

/**
 * Never silent: the walk of what the page shows reads past every `data-qti-suppress-tts`, since the
 * suppressed content stays on the page (information model 5.15.10).
 *
 * @returns False.
 */
const neverSilent = (): boolean => false;

/**
 * The parts a document shows as the candidate sees them, each with whether the page says it, and
 * the structural findings of its markup: its every part, silenced or not, carded or not. The one
 * walk of {@link saidOf} is made twice over the same recordings: once silenced as the page says it,
 * whose parts are exactly the parts {@link saidOf} gives, and once reading past every silence, whose
 * parts are the shown ones. A silence only ever empties a part, never moves one (a run's bounds,
 * its host and a part's place are found from the markup, never from what is said), so each said
 * part stands at the place of one shown part, and a shown part is silenced exactly where no said
 * part stands at its place (`path` and `run`). The findings are the said walk's, the facts of the
 * markup that no card makes good; what keeps a part from being read by its card (`both`, `orphan`,
 * `portion`, `twice`) is not among them.
 *
 * @param document The document's source.
 * @returns Its shown parts and the findings of its markup.
 */
export const shownOf = (document: SourceDocument): Shown => {
  const { recordings } = spokenCardsOf(document);
  const said = walkOf(document, recordings, silences);
  const placeOf = (part: WalkedPart): string => `${part.run}:${part.path}`;
  const heard = new Set(said.parts.map(placeOf));

  return {
    findings: said.findings,
    parts: walkOf(document, recordings, neverSilent).parts.map((part): ShownPart => ({
      path: part.path,
      run: part.run,
      silenced: !heard.has(placeOf(part)),
      text: part.text,
    })),
  };
};
