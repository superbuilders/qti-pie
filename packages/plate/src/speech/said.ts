/**
 * What a document says aloud: its said parts, each the text a read-aloud control of the page
 * reads, with the language it is in, in document order, and every fact that keeps a part from
 * being said as the read-aloud QC level requires ({@link Finding}). Pure and synchronous: one walk
 * of the source tree (`#plate/document/source.ts`), so every reader of the same document, the
 * publish law, the voicing job and the page's controls, finds the same parts with the same paths.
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
import { Option, Result, Schema } from "effect";
import { candidateSees } from "#plate/content/rubric.ts";
import type { SourceChild, SourceDocument, SourceElement } from "#plate/document/source.ts";
import { mathmlNamespace, qtiNamespace, walk, xmlNamespace } from "#plate/document/source.ts";
import { slotsDrawnIn, slotsOf } from "#plate/content/math-slots.ts";
import type { SlotStep, SlotTree } from "#plate/content/math-slots.ts";
import { hottextTag } from "#plate/interactions/hottext.ts";
import { containerFor, readerFor } from "#plate/model/interactions.ts";
import { classifyUrl } from "#plate/model/url.ts";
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
import {
  LETTER_KINDS,
  STATED_CLOSE,
  STATED_OPEN,
  SUPERSCRIPT_LETTERS,
  UNSEEN,
  documentOf,
  isLetterPowerPlace,
  marksOf,
  namesUnit,
  read,
  unmarkedOf,
} from "#plate/speech/read.ts";
import type { ReadDocument } from "#plate/speech/read.ts";
import { writtenTag } from "#plate/ui/item/html.ts";
import { positionOf, standingBelow } from "#plate/ui/item/reach.ts";
import type { Standing } from "#plate/ui/item/reach.ts";

/**
 * A part the walk of a document finds ({@link saidOf}), before its reading is known: its element's
 * path (the path `walk` gives, `#plate/document/source.ts`),
 * the run's place among its element's children where the part is a run (0 for a part that is its
 * element's whole content), its text as shown, the text a voice reads (`spoken`), and its language
 * as written, none where no `xml:lang` reaches it, and its element's `identifier` where the part
 * is its element's whole content and the element writes one (a choice's, a hotspot's), none for a
 * run. `end` is the place after the part's last child among its element's children, so a part is
 * exactly the children from `run` to before `end` (all of them for a part that is its element's
 * whole content); a numbered poem's sentence ({@link verseJoined}) is the exception, the
 * paragraphs its lines are, from its first line's to its last's, under the first line's path,
 * `run`, `end` and `host`, its text theirs joined by spaces. `host` names the one place the page
 * stands the part's control.
 */
export interface WalkedPart {
  /**
   * The facts of the part's document `read` reads its text in (`documentOf`), worked out once from
   * all its parts' spoken texts, the same for every part of it.
   */
  readonly document: ReadDocument;
  readonly end: number;
  /**
   * The key of the part's host (`referenceKey` in `#plate/read-aloud/placement.ts`): the nearest
   * seat of the page at or above the part that holds a control, by the one rule of seats
   * (`placeAt`), or, for a conditional the page shows in place with none above, the first in its
   * content; empty for a part no seat holds, which the QC level refuses (`host`).
   */
  readonly host: string;
  readonly identifier: string | undefined;
  readonly lang: string | undefined;
  readonly path: string;
  readonly run: number;
  /**
   * The text `read` is given for the part: its text as shown, each paragraph number of its document
   * written as a list's ("4Later we" "4. Later we", {@link paragraphsWritten}), a poem's line
   * number it opens with taken off ({@link unnumbered}), a numbered poem's lines joined by line
   * breaks ({@link verseJoined}), and a figure's blocks each a sentence of its own and each row of
   * its table its cells' words joined by commas ({@link figureSpoken}), and each stated reading the
   * page sets apart ({@link statedApart}) its alias between `STATED_OPEN` and `STATED_CLOSE`
   * (`#plate/speech/read.ts`), noncharacters no
   * document's text holds, which `read` uses only where the text without them is refused at the
   * alias's words ({@link saidOf}); the one text every reader of the part's words reads, so the QC
   * level and the voicing job hear alike. A reader that shows or keeps the text, rather than read
   * it, takes the marks off (`unmarkedOf`).
   */
  readonly spoken: string;
  readonly text: string;
}

/**
 * One of a recorded card's files: its href as written, a package path, and its `mime-type`, an
 * audio type.
 */
export interface CardFile {
  readonly href: string;
  readonly mimeType: string;
}

/**
 * A prerecorded reading of a portion of the content: the files of the one `qti-card-entry` of a
 * catalog's `spoken` card (implementation guide 5.2.8.3, "Spoken (prerecorded or catalog
 * pronunciation)": "The intended audience for the prerecorded sound files is the reading-type
 * computer-read-aloud candidates, so the files are stored within a qti-card-entry ... The intent of
 * the storage of the audio files is to present the audio as an alternative to the written text
 * provided in the default content"), each a format of the one recording ("use the mime-type
 * attribute to differentiate between the file types, where the delivery system determines which
 * file type is most appropriate", section 3.7.10), and the catalog's id.
 */
export interface Recording {
  readonly catalog: string;
  readonly files: readonly [CardFile, ...CardFile[]];
}

/**
 * A said part a computer voices: its text is read (`read`, `#plate/speech/read.ts`) into the
 * script a recording the host keeps says, so the English and Sayable laws judge it.
 */
export interface VoicedPart extends WalkedPart {
  readonly reading: "voiced";
}

/**
 * A said part its author recorded: the whole said content of an element that references a catalog
 * whose `spoken` card holds a recording ({@link Recording}), played from the card's files, so no
 * computer voices its text and no law of a computer's reading judges it.
 */
export interface RecordedPart extends Omit<WalkedPart, "document" | "spoken"> {
  readonly reading: "recorded";
  readonly recording: Recording;
}

/**
 * A part the page says, by its reading: voiced by the computer from its text, or played from its
 * author's recording. Its place (`path`, `run`, `end`, `host`) is the same either way.
 */
export type SaidPart = RecordedPart | VoicedPart;

/**
 * Why a part cannot be said as written, each a fact the QC level refuses
 * (`#plate/speech/qc.ts`):
 *
 * - `hidden`: an element that writes `aria-hidden="true"` holds said text: silence is written once,
 *   by `data-qti-suppress-tts` (section 5.2.1.9 names `aria-hidden` the web's practice), so the two
 *   marks never disagree;
 * - `math`: a MathML `math` with no `alttext` stands in a said part, whose words nothing states;
 * - `script`: a `sup` other than digits raised as a power, one small letter after a closing bracket
 *   (which `read` says as a power or refuses) or an ordinal's suffix, or a `sub` with text, stands
 *   in a said part: its markup carries what a voice must say (an exponent, an index), which
 *   flattening would lose;
 * - `printed`: a `qti-printed-variable` stands in a said part, whose words are an attempt's value,
 *   known only when it is shown;
 * - `cover`: a stated reading stands over an element that is or holds an interaction, a choice, a
 *   prompt or a hotspot, whose words its alias would hide;
 * - `inline`: an inline feedback stands inside a sentence (said text after it, or before it with no
 *   sentence's end, outside a choice's or a prompt's label), so the sentence's words depend on
 *   whether the feedback shows;
 * - `placeholder`: an image's `alt` is no alternative: a placeholder word alone ("image", "picture",
 *   "spacer", "photo", "graphic", "figure", "illustration", "icon", with an article or "for this
 *   question" around it), a programming reference ("picture 1", "0001", "img_3") or a file name
 *   ("chart.jpg", "sales/oct.png"), WCAG 2.2's failure F30;
 * - `embed`: an `iframe` shows another page, whose words no reading of this document holds;
 * - `object`: an `object` that writes no `type` holds text, which is either a picture's text
 *   alternative or fallback content no page shows, and nothing says which;
 * - `whole`: an item body that shows text says nothing at all, its every part silenced: a silence by
 *   kind, since an item's stem is always said; a stimulus body may be silent whole, a measured
 *   passage;
 * - `label`: an element whose content is said writes a second text a voice could read in its place,
 *   `aria-label` (WAI-ARIA's accessible name, which the implementation guide 5.2.1 counts among
 *   what is read aloud), `title` or `placeholder-text`, where nothing says which is said; a
 *   hotspot's `aria-label` is its words where it writes no `hotspot-label`, and an End Attempt's
 *   `title` is its button's words;
 * - `lang`: an element inside a said part writes its own `xml:lang` and holds said text, so the
 *   part's words are in that language too (the QC level holds every one to English);
 * - `slot`: a Text Entry or a gap is drawn in a formula's slot for some attempts and where it is
 *   written for others, since a slot that names it stands in conditional content apart from it
 *   (`slotRun` in `#plate/content/math-slots.ts`), so its run's words depend on what the page
 *   shows; or a said formula draws more boxes than its `alttext` says blanks, so a box is said
 *   nowhere;
 * - `host`: a part stands where no seat of the page holds a control: none at or above it, and, for a
 *   run a body's own children hold, none it begins with (text that stands first among a body's own
 *   children);
 * - `alike`: two said choices of one interaction are written apart and heard alike, the maths and
 *   pictures they show the same, so a voice would say a wrong one as the key
 *   ({@link alikeChoices}); the interaction is refused whole, any two alike enough, and silence is
 *   written, so its choices wait for their `data-qti-suppress-tts`, a choice already so marked no
 *   part and compared with none;
 * - `option`: an Inline Choice's option no reading says ({@link isUnsaidOption}): a lone "x" or "X"
 *   beside an option that is a symbol, no letter or digit in it ("+", "÷", "*"), which may be the
 *   times sign or the letter; or one of dashes alone ("--", "—"), which stands for no answer;
 * - `alias`: a `data-ssml` substitution whose alias is not written as `{"sub":{"alias":"…"}}` with a
 *   nonempty alias;
 * - `nested`: an element inside a `figure` that references a catalog and holds a block references a
 *   catalog too, so two alternatives would stand for its words, the figure's and its own;
 * - `enclosed`: an element that is a part of its own or the place of one ({@link ownsPart}: an
 *   interaction but a wordless answer box, a choice, a prompt, a hotspot, a feedback or a
 *   template's conditional content, a `details`) stands inside such a figure, whose one reading
 *   would say its words among the figure's and hide its own part. A figure with either finding is
 *   not read whole ({@link figureFindings}): its parts are gathered as any element's, and the
 *   finding refuses it;
 * - `portion`: an element that references a catalog holding a recording ({@link Recording}) does not
 *   say exactly one part: it stands inside a part said whole or in a run of other words, or holds
 *   more than one part, so its recording is not the reading of one control's part;
 * - `twice`: such an element stands inside another, so two recordings stand for one part.
 */
export interface Finding {
  /**
   * The second text's attribute, for a `label` finding.
   */
  readonly attribute?: string;
  readonly kind:
    | "alike"
    | "enclosed"
    | "nested"
    | "option"
    | "embed"
    | "object"
    | "placeholder"
    | "alias"
    | "cover"
    | "hidden"
    | "inline"
    | "label"
    | "lang"
    | "math"
    | "printed"
    | "script"
    | "slot"
    | "host"
    | "portion"
    | "twice"
    | "whole";
  /**
   * The `xml:lang` an element inside a said part writes, for a `lang` finding.
   */
  readonly lang?: string;
  readonly path: string;
}

/**
 * The parts a document says, each by its reading, in document order, and what keeps any of them
 * from being said.
 */
export interface Said {
  readonly findings: readonly Finding[];
  readonly parts: readonly SaidPart[];
}

/**
 * Give the parts of what a document says that a computer voices, in document order: the ones the
 * English and Sayable laws judge, and the ones a host records.
 *
 * @param said What the document says.
 * @returns Its voiced parts.
 */
export const voicedOf = (said: Said): readonly VoicedPart[] =>
  said.parts.filter((part): part is VoicedPart => part.reading === "voiced");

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
 * The second texts an element may write beside its content, each a {@link Finding} of kind
 * `label` where the element's content is said: none for a hotspot that writes no `hotspot-label`,
 * whose `aria-label` is then its words, or an End Attempt, whose `title` is its button's.
 *
 * @param element The element.
 * @param name Its local name in QTI's namespace.
 * @returns The attributes it writes.
 */
const labelsOf = (element: SourceElement, name: string): readonly string[] =>
  ["aria-label", "title", "placeholder-text"].filter(
    (local) =>
      attributeOf(element, local) !== undefined &&
      !(
        local === "aria-label" &&
        labelledHotspots.has(name) &&
        attributeOf(element, "hotspot-label") === undefined
      ) &&
      !(local === "aria-label" && name === portableCustom) &&
      !(local === "title" && name === "qti-end-attempt-interaction"),
  );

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
 * The one form of a `data-ssml` the QC level admits, as JSON text: an object whose one member is
 * `sub`, an object whose one member is `alias`, a string with a character that is not whitespace.
 */
const Substitution = Schema.Struct({
  sub: Schema.Struct({ alias: Schema.String.check(Schema.isPattern(regex("\\S", "u"))) }),
});

/**
 * Decode a `data-ssml` value as {@link Substitution}, refusing any other member.
 */
const decodeSubstitution = Schema.decodeUnknownResult(Schema.fromJsonString(Substitution), {
  onExcessProperty: "error",
});

/**
 * The substitution a `data-ssml` writes, as the one form the QC level admits: a JSON object whose
 * one member is `sub`, an object whose one member is `alias`, a nonempty string (1EdTech's SSML
 * using `data-ssml`, the Sub class: "the text in the alias attribute value replaces the contained
 * text for pronunciation"). Any other value is none.
 *
 * @param value The attribute's value.
 * @returns The alias, or none.
 */
export const aliasOf = (value: string): string | undefined =>
  Result.getOrUndefined(
    Result.map(decodeSubstitution(value), (substitution) => substitution.sub.alias),
  );

/**
 * A run of XML whitespace: spaces, tabs and line breaks (XML 1.0 production S).
 */
const xmlSpaces = regex("[ \\t\\n\\r]+", "gu");

/**
 * Collapse a part's whitespace as the page shows it: every run of spaces, tabs and line breaks one
 * space, none at either end.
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
   * The spoken text each figure's part starts from ({@link figureSpoken}), by the part, which its
   * text as shown is not: a figure's blocks each closed as a sentence, its table's rows' cells
   * joined by commas ({@link gatherFigure}).
   */
  readonly figures: Map<Omit<WalkedPart, "document" | "spoken">, string>;
  /**
   * Whether each alias said is written between `STATED_OPEN` and `STATED_CLOSE`, where the page
   * sets its run apart ({@link statedApart}): the walk whose spoken texts `read` lifts its refusals
   * at an alias's words in ({@link saidOf}, {@link statedTextOf}).
   */
  readonly marks: boolean;
  /**
   * The Inline Choice Interactions whose options are gathered already, each once however many
   * runs' walks reach it ({@link gatherOptions}).
   */
  readonly optioned: Set<SourceElement>;
  /**
   * The recording of each catalog of the document that holds one, by the catalog's id
   * ({@link recordedOf}): an element that references one is a part of its own, read by it.
   */
  readonly recordings: ReadonlyMap<string, Recording>;
  /**
   * The document's root, from which a part's host is found by its path ({@link hostOf}).
   */
  readonly root: SourceElement;
  /**
   * The parts found so far, their spoken text written once all are found ({@link saidOf}).
   */
  readonly parts: Omit<WalkedPart, "document" | "spoken">[];
  readonly scripts: {
    readonly name: "sub" | "sup";
    readonly path: string;
    readonly shown: string;
  }[];
  /**
   * The paths of the elements whose stated reading's alias is said ({@link aliasTextOf}).
   */
  readonly stated: Set<string>;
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
    const alt = attributeOf(child, "alt") ?? "";
    if (isPlaceholder(alt)) {
      gathered.findings.push({ kind: "placeholder", path });

      return "";
    }

    return ` ${alt} `;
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
 * A run of whitespace, for comparing an alias with its reading.
 */
const anySpaces = regex("\\s+", "gu");

/**
 * A letter standing alone, a word of one letter.
 */
const loneLetter = regex("\\b[A-Za-z]\\b", "gu");

/**
 * A statement's closing period at a text's end.
 */
const closingPeriod = regex("\\.$", "u");

/**
 * A text's words as a voice says them, for comparing an alias with its reading: whitespace
 * collapsed, its first letter's case folded (a reading starts its sentence with a capital), a
 * letter standing alone folded (a reading names it by its capital, said the same), and a closing
 * period dropped (a reading ends a statement with one). Nothing else is folded: a
 * question's "?" against a statement, or a word's case past its first letter ("US", "May"), is
 * another reading.
 *
 * @param text The text.
 * @returns Its words.
 */
const wordsOf = (text: string): string => {
  const words = text
    .replaceAll(anySpaces, " ")
    .trim()
    .replace(closingPeriod, "")
    .replaceAll(loneLetter, (letter) => letter.toLowerCase());

  return words.charAt(0).toLowerCase() + words.slice(1);
};

/**
 * Whether a stated reading's alias is already the words said: `read` gives it back unchanged but
 * for its case, its whitespace (a tab or a line break said as the space it stands for) and its
 * sentence's end, so a digit or a sign `read` would turn into words, a character it refuses, and a
 * no-break space make no alias, nor does a stated reading's mark (`STATED_OPEN`, `STATED_CLOSE`
 * in `#plate/speech/read.ts`), which only the walk writes. The alias is read as a document of its
 * own (`documentOf` of it alone), never in its part's document: it is words a voice says alone,
 * so every document judges it alike, and where `read` refuses its part at its words it says it
 * exactly so ({@link statedTextOf}). The one test of an alias: the Stated law
 * (`#plate/speech/qc.ts`) refuses exactly the aliases this rejects, and the walk says exactly the
 * ones it accepts, both calling it.
 *
 * @param alias The alias as written.
 * @returns Whether it is words.
 */
export const isWords = (alias: string): boolean => {
  const said = read(alias, documentOf([alias]));

  return (
    said.ok &&
    sameReading(said.script, alias) &&
    !alias.includes("\u00A0") &&
    !alias.includes(STATED_OPEN) &&
    !alias.includes(STATED_CLOSE)
  );
};

/**
 * Whether two texts are the same reading: the same words a voice says, whitespace collapsed, the
 * first letter's case and a lone letter's case folded, a closing period dropped ({@link wordsOf}).
 * The one comparison of a stated reading with the words it states, for every consumer: the Stated
 * law here, and a converter deciding whether a part needs a stated reading at all.
 *
 * @param said A reading, as `read` gives it or as a script states it.
 * @param stated The other text.
 * @returns Whether a voice says the same words for both.
 */
export const sameReading = (said: string, stated: string): boolean =>
  wordsOf(said) === wordsOf(stated);

/**
 * Whether an element is or holds an interaction, a choice, a prompt or a hotspot: a part of its own
 * or the parts a child acts on, which a stated reading over the whole would hide.
 *
 * @param element The element.
 * @returns Whether it holds any.
 */
const holdsParts = (element: SourceElement): boolean =>
  element.children.some(
    (child) => child.kind === "element" && (ownsPart(child) || holdsParts(child)),
  );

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
 * Whether a stated reading on an element itself would hide what it is: an interaction's choices
 * and prompt, an answer box's blank, a feedback's words (a choice, a prompt or a hotspot takes
 * one as its own words).
 *
 * @param element The element.
 * @returns Whether it would.
 */
const coversItself = (element: SourceElement): boolean => {
  const name = qtiName(element) ?? "";

  return name.endsWith("-interaction") || blanks.has(name) || feedbacks.has(name);
};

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
 * The text an element with a `data-ssml` says: its stated reading's alias in place of its whole
 * content (1EdTech's SSML using `data-ssml`, the Sub class: "the text in the alias attribute value
 * replaces the contained text for pronunciation"), on any element, a paragraph, an image or a
 * choice alike; a Hottext so read is its own part too. A `data-ssml` of any other form, or on an
 * element that holds an interaction or a part of its own (whose words it would hide), is a
 * finding, and an alias that is not words is the Stated law's refusal alone
 * (`#plate/speech/qc.ts`): each stands in its part as nothing, so the part's own words are judged
 * apart from it.
 *
 * @param element The element.
 * @param ssml Its `data-ssml`.
 * @param reached Where it is reached.
 * @returns Its text.
 */
const aliasTextOf = (element: SourceElement, ssml: string, reached: Reached): string => {
  const { gathered, lang, path, said } = reached;
  const alias = aliasOf(ssml);
  if (alias === undefined || coversItself(element) || holdsParts(element)) {
    gathered.findings.push({ kind: alias === undefined ? "alias" : "cover", path });

    return "";
  }

  if (!isWords(alias)) {
    return "";
  }

  gathered.stated.add(path);
  const text = statedTextOf(alias, gathered.marks);
  if (saidInRun.has(qtiName(element) ?? "")) {
    addWhole(gathered, element, { lang, path }, text);
  }

  return said(text);
};

/**
 * The text a said alias stands as in its part: the alias as written, a space each side; or, in the
 * walk that marks stated readings ({@link saidOf}), the alias between `STATED_OPEN` and
 * `STATED_CLOSE` (noncharacters no document's text holds, `#plate/speech/read.ts`) and nothing
 * beside them, so that the characters the page writes against the element stand against its
 * marks until the part is whole, where its run is set apart as the walk says it or unmarked
 * ({@link statedApart}). Either way the text unmarked is the alias as written, a space each side.
 *
 * @param alias The alias, words ({@link isWords}).
 * @param marks Whether the walk marks stated readings.
 * @returns Its text.
 */
const statedTextOf = (alias: string, marks: boolean): string =>
  marks ? `${STATED_OPEN}${alias}${STATED_CLOSE}` : ` ${alias} `;

/**
 * A stated reading's run in a part's text as the marked walk gathers it ({@link statedTextOf}):
 * its alias between its marks.
 */
const statedRun = regex("\uFFFE(?<alias>[^\uFFFE\uFFFF]*)\uFFFF", "gu");

/**
 * A character that sets a stated reading's run apart from what stands beside it
 * ({@link statedApart}): XML's white space (production S), a no-break space, and a figure's marks
 * of a cell's end and a block's edge ({@link cellEnd}, {@link blockEdge}), which the walk writes
 * where the page sets a block apart.
 */
const apartSpace = regex("[ \\t\\n\\r\\u000B\\u000C\\u00A0]", "u");

/**
 * A mark that may open a stated reading's run on the page and leave it apart from the words before
 * it: an opening bracket or quotation mark, an inverted question or exclamation mark.
 */
const apartOpening = regex('[(\\[{“‘«"¿¡]', "u");

/**
 * A mark that may close a stated reading's run on the page and leave it apart from the words after
 * it: a closing bracket or quotation mark, a full stop, a comma, a semicolon, a colon, a question
 * or exclamation mark, an ellipsis; never an apostrophe, which may join a word to it ("'s"), nor
 * a hyphen or a dash, which may join a number or a word to it ("-1", "-like").
 */
const apartClosing = regex('[)\\]}”»".,;:!?…]', "u");

/**
 * Tell whether a stated reading's run stands apart from the words before it on the page
 * ({@link statedApart}): past any opening marks, the text's start or a space.
 *
 * @param text The part's text as gathered.
 * @param at Where its opening mark stands.
 * @returns Whether it does.
 */
const isApartBefore = (text: string, at: number): boolean => {
  let place = at - 1;
  while (place >= 0 && apartOpening.test(text.charAt(place))) {
    place -= 1;
  }

  return place < 0 || apartSpace.test(text.charAt(place));
};

/**
 * Tell whether a stated reading's run stands apart from the words after it on the page
 * ({@link statedApart}): past any closing marks and stops, the text's end or a space.
 *
 * @param text The part's text as gathered.
 * @param end Where its closing mark ends.
 * @returns Whether it does.
 */
const isApartAfter = (text: string, end: number): boolean => {
  let place = end;
  while (place < text.length && apartClosing.test(text.charAt(place))) {
    place += 1;
  }

  return place >= text.length || apartSpace.test(text.charAt(place));
};

/**
 * Give a part's whole text, gathered by the walk that marks stated readings, with each run as the
 * walk says it: where the page sets it apart from the words beside it ({@link isApartBefore},
 * {@link isApartAfter}: a space, the text's edge, a block's or a cell's, or a bracket, a quotation
 * mark or a stop and then one), its alias between its marks, any whitespace around it left
 * outside; where the page writes a word, a letter, a digit, an apostrophe, a hyphen or another
 * run against it ("a storm's", "as", "-1", "2", "ab"), the alias unmarked, so that `read` reads it
 * as the page's words around it make it, as the unmarked walk's text is read, and lifts no refusal
 * there: a run read alone beside a word it is written against would be said as two words the
 * page writes as one. Each run is set off by a space each side, as the unmarked walk sets off its
 * alias ({@link statedTextOf}), so the text unmarked is the unmarked walk's.
 *
 * @param text The part's text as gathered.
 * @returns The text, its runs set apart or unmarked.
 */
const statedApart = (text: string): string => {
  if (!text.includes(STATED_OPEN)) {
    return text;
  }

  let said = "";
  let from = 0;
  for (const run of text.matchAll(statedRun)) {
    const end = run.index + run[0].length;
    const alias = run.groups?.["alias"] ?? "";
    const lead = alias.slice(0, alias.length - alias.trimStart().length);
    const trail = alias.slice(alias.trimEnd().length);
    said += text.slice(from, run.index);
    said +=
      isApartBefore(text, run.index) && isApartAfter(text, end)
        ? ` ${lead}${STATED_OPEN}${alias.trim()}${STATED_CLOSE}${trail} `
        : ` ${alias} `;
    from = end;
  }

  return said + text.slice(from);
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
 * The superscript digits, by the digit each writes raised, which `read` says as a power.
 */
const raised: ReadonlyMap<string, string> = new Map([
  ["0", "⁰"],
  ["1", "¹"],
  ["2", "²"],
  ["3", "³"],
  ["4", "⁴"],
  ["5", "⁵"],
  ["6", "⁶"],
  ["7", "⁷"],
  ["8", "⁸"],
  ["9", "⁹"],
]);

/**
 * Each small letter by the superscript letter that writes it raised ({@link SUPERSCRIPT_LETTERS}).
 */
const raisedLetters: ReadonlyMap<string, string> = new Map(
  [...SUPERSCRIPT_LETTERS].map(([raisedLetter, letter]) => [letter, raisedLetter]),
);

/**
 * A digit.
 */
const digit = regex("[0-9]", "gu");

/**
 * An exponent as a superscript writes it: digits, after a minus sign or not (U+2212, or a
 * hyphen-minus standing for it).
 */
const exponent = regex("^[−-]?[0-9]+$", "u");

/**
 * An exponent's minus sign.
 */
const exponentSign = regex("^[−-]", "u");

/**
 * The text a `sup` or a `sub` shows, as a voice must say it: a superscript of digits alone as the
 * same digits raised (`10<sup>3</sup>` is `10³`, which `read` says as a power), since its markup is
 * what makes it an exponent and flattening it would say another number; any other superscript and
 * every subscript with text (a chemical formula, an index) is a finding, whose words only a stated
 * reading can give.
 *
 * @param element The `sup` or `sub`.
 * @param name Which.
 * @param reached Where it is reached.
 * @returns Its text.
 */
const scriptTextOf = (element: SourceElement, name: "sub" | "sup", reached: Reached): string => {
  const shown = collapsed(
    element.children
      .map((child) =>
        child.kind === "text" ? child.text : child.kind === "entity" ? "" : "\u0000",
      )
      .join(""),
  );
  if (shown === "") {
    return "";
  }

  reached.gathered.scripts.push({ name, path: reached.path, shown });

  return reached.said(`${scriptMark}${String(reached.gathered.scripts.length - 1)}${scriptMark}`);
};

/**
 * The mark a superscript's or a subscript's place in a part's text carries until the part is
 * whole ({@link scriptsResolved}), U+0001, which no document's text holds (XML 1.0's Char
 * excludes it).
 */
const scriptMark = "\u0001";

/**
 * A superscript's or a subscript's place in a part's text: its index among the walk's scripts.
 */
const scriptPlace = regex("\u0001([0-9]+)\u0001", "gu");

/**
 * A text that ends with a digit.
 */
const endsWithDigit = regex("[0-9]$", "u");

/**
 * A text that ends with a letter standing alone, a variable ("x").
 */
const endsWithLetter = regex("(?:^|[^A-Za-z])[A-Za-z]$", "u");

/**
 * An ordinal's suffix.
 */
const ordinalSuffix = regex("^(?:st|nd|rd|th)$", "u");

/**
 * Resolve each superscript's and subscript's place in a part's whole text, by what stands before
 * it: digits raised, after a minus sign or not, after a digit, a letter standing alone or a closing
 * group are an exponent, written as the same digits raised (`5<sup>2</sup>` is `5²`,
 * `x<sup>2</sup>` is `x²`, `(x + 1)<sup>2</sup>` is `(x + 1)²`, `10<sup>−3</sup>` is `10⁻³`, which
 * `read` says as powers);
 * one small letter raised right after a closing bracket is the same letter raised
 * (`4(1/3)<sup>n</sup>` is `4(1/3)ⁿ`), where `read` alone tells whether it is a power, by its
 * sentence (`letterPowersOf` in `#plate/speech/read.ts`: "f(n) = 4(1/3)ⁿ" is "to the N power",
 * "(A ∪ B)ᶜ" a refusal), so the two never disagree;
 * an ordinal's suffix raised after a digit is the suffix (`1<sup>st</sup>` is `1st`); any other
 * (a footnote's number after a word, a letter raised elsewhere, a power of more than one letter or
 * digits, every subscript) is a finding, whose words only a stated reading can give, and stands as
 * nothing.
 *
 * @param text The part's text with its places.
 * @param gathered The walk's state.
 * @returns The text as said.
 */
const scriptsResolved = (text: string, gathered: Gathered): string => {
  let said = "";
  let from = 0;
  for (const place of text.matchAll(scriptPlace)) {
    said += text.slice(from, place.index);
    from = place.index + place[0].length;
    said += scriptSaid(gathered.scripts[Number(place[1])], scriptBefore(said), gathered);
  }

  return said + text.slice(from);
};

/**
 * What stands before a superscript or a subscript in a part's text, by which it is resolved
 * ({@link scriptsResolved}): the text so far, the white space at its end taken off; none where the
 * script opens a block or a cell of a figure's content, a cell's end or a block's edge
 * ({@link cellEnd}, {@link blockEdge}) between it and the text, since the page shows it first in
 * its block, so a footnote's number that opens a caption is never a power of the table's last
 * number before it. No other part's text holds either mark.
 *
 * @param said The part's text before the script, its earlier scripts resolved.
 * @returns What stands before it.
 */
const scriptBefore = (said: string): string => {
  const before = said.trimEnd();
  const gap = said.slice(before.length);

  return gap.includes(cellEnd) || gap.includes(blockEdge) ? "" : before;
};

/**
 * What one superscript or subscript says, by what stands before it, already resolved: see
 * {@link scriptsResolved}.
 *
 * @param script The script.
 * @param before The part's text before it, its earlier scripts resolved.
 * @param gathered The walk's state.
 * @returns Its text.
 */
const scriptSaid = (
  script: Gathered["scripts"][number] | undefined,
  before: string,
  gathered: Gathered,
): string => {
  if (script === undefined) {
    return "";
  }

  if (
    script.name === "sup" &&
    exponent.test(script.shown) &&
    (endsWithDigit.test(before) || endsWithLetter.test(before) || endsWithMathGroup(before))
  ) {
    return script.shown
      .replace(exponentSign, "⁻")
      .replaceAll(digit, (written) => raised.get(written) ?? "");
  }

  const raisedLetter = raisedLetters.get(script.shown);
  if (script.name === "sup" && raisedLetter !== undefined && isLetterPowerPlace(before)) {
    return raisedLetter;
  }

  if (script.name === "sup" && ordinalSuffix.test(script.shown) && endsWithDigit.test(before)) {
    return script.shown;
  }

  gathered.findings.push({ kind: "script", path: script.path });

  return "";
};

/**
 * A closing group at a text's end and what it holds.
 */
const closingGroup = regex("[(\\[]([^()\\[\\]]*)[)\\]]$", "u");

/**
 * A decimal number standing alone, which no footnote's year is: "(0.5)²".
 */
const decimalNumber = regex("^\\s*[0-9]*\\.[0-9]+\\s*$", "u");

/**
 * A word in a group's content: two letters together.
 */
const wordIn = regex("[A-Za-z]{2}", "u");

/**
 * What a mathematical group's content holds: a letter standing for a number, or a sign of an
 * operation or a relation.
 */
const variableOrSign = regex("[A-Za-z+\\-−×÷·=*/<>≤≥]", "u");

/**
 * Whether a text ends with a group of mathematics, whose power a superscript after it is ("(x +
 * 1)²", "(2x)²", "(x²)³", "(−3)²", "(0.5)²"): its content holds a letter standing for a number, a
 * sign, or is a decimal number, and holds no word. A group of words ("(note)¹", "(well-known)¹") or
 * of a number alone ("(1999)¹") is a footnote's, never a power's base.
 *
 * @param text The text.
 * @returns Whether it does.
 */
const endsWithMathGroup = (text: string): boolean => {
  const group = closingGroup.exec(text);

  return (
    group !== null &&
    (variableOrSign.test(group[1]) || decimalNumber.test(group[1])) &&
    !wordIn.test(group[1])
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
 * The text an image object holds as its text alternative, its text children's, collapsed.
 *
 * @param element The object.
 * @returns Its text.
 */
const objectTextOf = (element: SourceElement): string =>
  collapsed(element.children.map((child) => (child.kind === "text" ? child.text : " ")).join(""));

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

  if (silences(child)) {
    return "";
  }

  const written = langOf(child);
  const own = written ?? lang;
  const hidden = hiddenAbove || hides(child);
  const said = (text: string): string => {
    if (collapsed(text) !== "") {
      if (hidden && !hiddenAbove) {
        gathered.findings.push({ kind: "hidden", path });
      }

      if (written !== undefined) {
        gathered.findings.push({ kind: "lang", lang: written, path });
      }
    }

    return text;
  };
  for (const label of labelsOf(child, qtiName(child) ?? "")) {
    gathered.findings.push({ attribute: label, kind: "label", path });
  }

  const ssml = attributeOf(child, "data-ssml");
  if (ssml !== undefined) {
    return aliasTextOf(child, ssml, { gathered, hidden, lang: own, path, said });
  }

  if (child.namespace === mathmlNamespace) {
    if (child.local !== "math") {
      return "";
    }

    const alt = attributeOf(child, "alttext");
    if (alt === undefined || alt.trim() === "") {
      gathered.findings.push({ kind: "math", path });

      return "";
    }

    if (
      blanksSaid(alt) <
      slotsOf(child, sourceSlots.math).filter((id) => gathered.drawn.has(id)).length
    ) {
      gathered.findings.push({ kind: "slot", path });
    }

    return said(` ${alt} `);
  }

  const name = qtiName(child);
  if (name === undefined) {
    return "";
  }

  if (neverShown.has(name)) {
    if (name === "iframe") {
      gathered.findings.push({ kind: "embed", path });
    }

    return "";
  }

  if (name === "object") {
    const type = attributeOf(child, "type")?.trim().toLowerCase();
    if (type === undefined || type === "") {
      if (showsText(child)) {
        gathered.findings.push({ kind: "object", path });
      }

      return "";
    }

    if (!type.startsWith("image/")) {
      return "";
    }

    if (isPlaceholder(objectTextOf(child))) {
      gathered.findings.push({ kind: "placeholder", path });

      return "";
    }
  }

  if (feedbacks.has(name)) {
    gatherWhole(child, path, own, gathered);

    return feedbackMark;
  }

  if (name === "sup" || name === "sub") {
    return scriptTextOf(child, name, { gathered, hidden, lang: own, path, said });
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
 * the page draws nothing for (`UNSEEN` in `#plate/speech/read.ts`: a zero-width space an editor
 * left), and no rule across a passage's page ({@link isRule}), says nothing.
 *
 * @param gathered The walk's state.
 * @param part The part.
 * @param lead The path of the element a run's words begin with, none for a part that is its
 *   element's whole content or a run that begins with text.
 */
const addPart = (
  gathered: Gathered,
  part: Omit<WalkedPart, "document" | "host" | "spoken">,
  lead: Option.Option<string>,
): void => {
  const text = collapsed(
    feedbackChecked(scriptsResolved(statedApart(part.text), gathered), part.path, false, gathered),
  );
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
    feedbackChecked(
      scriptsResolved(statedApart(text), gathered),
      path,
      wholeParts.has(qtiName(element) ?? ""),
      gathered,
    ),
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
 * The `support` of a catalog card for the spoken support (implementation guide 5.2.8.3).
 */
const spokenSupport = "spoken";

/**
 * The reading type a recording is for: the Access for All PNP's `computer-read-aloud`, the reading
 * type read-aloud presents (spec reading `read-aloud-controls`).
 */
const recordedReadingType = "computer-read-aloud";

/**
 * Give an element's element children, none where it holds text other than white space or an
 * entity reference: the content of a card or a card entry that holds only elements.
 *
 * @param element The element.
 * @returns Its element children, none where it holds any other content.
 */
const elementsOnly = (element: SourceElement): readonly SourceElement[] | undefined => {
  const elements: SourceElement[] = [];
  for (const child of element.children) {
    if (child.kind === "element") {
      elements.push(child);
    } else if (child.kind === "entity" || collapsed(child.text) !== "") {
      return undefined;
    }
  }

  return elements;
};

/**
 * Give the files of a recorded `spoken` card, none where the card is no recording: a `qti-card` of
 * `support` `spoken` holding one `qti-card-entry`, its `data-reading-type`
 * `computer-read-aloud` (implementation guide 5.2.8.3: "the files are stored within a
 * qti-card-entry, and a custom attribute is used to specify that the sound files are only for the
 * reading-type computer-read-aloud candidates"), which holds one or more `qti-file-href`, each a
 * file of the package (a package path, never a remote URL a page would fetch) of an `audio/` media
 * type, and nothing else. A spoken card of any other content, text for a speech engine
 * (`qti-html-content`) among it, is no recording.
 *
 * @param card The `qti-card`.
 * @returns Its files, none where it is no recording.
 */
const cardFilesOf = (card: SourceElement): Recording["files"] | undefined => {
  if (qtiName(card) !== "qti-card" || attributeOf(card, "support")?.trim() !== spokenSupport) {
    return undefined;
  }

  const [entry, ...others] = elementsOnly(card) ?? [];
  if (
    entry === undefined ||
    others.length > 0 ||
    qtiName(entry) !== "qti-card-entry" ||
    attributeOf(entry, "data-reading-type")?.trim() !== recordedReadingType
  ) {
    return undefined;
  }

  const files = (elementsOnly(entry) ?? []).map((file): CardFile | undefined => {
    const href = collapsed(
      file.children.map((child) => (child.kind === "text" ? child.text : "")).join(""),
    );
    const mimeType = attributeOf(file, "mime-type")?.trim() ?? "";

    return qtiName(file) === "qti-file-href" &&
      file.children.every((child) => child.kind === "text") &&
      mimeType.startsWith("audio/") &&
      classifyUrl("resource", href).kind === "package"
      ? { href, mimeType }
      : undefined;
  });
  const [first, ...rest] = files;
  if (first === undefined || files.some((file) => file === undefined)) {
    return undefined;
  }

  return [first, ...rest.filter((file): file is CardFile => file !== undefined)];
};

/**
 * A document's recorded cards ({@link recordedOf}): the recording of each catalog that holds one,
 * by the catalog's id, and each recorded card and its entry, which the dialect law admits.
 */
export interface Recorded {
  readonly cards: ReadonlySet<SourceElement>;
  readonly recordings: ReadonlyMap<string, Recording>;
}

/**
 * Find a document's recorded cards: each `qti-catalog` whose one `spoken` card is a recording
 * ({@link cardFilesOf}) holds that recording, by its `id`. A catalog with two `spoken` cards holds
 * none, since nothing says which is played; its cards are no recording.
 *
 * @param document The document's source.
 * @returns Its recorded cards.
 */
export const recordedOf = (document: SourceDocument): Recorded => {
  const cards = new Set<SourceElement>();
  const recordings = new Map<string, Recording>();
  for (const { element } of walk(document)) {
    const id = attributeOf(element, "id")?.trim() ?? "";
    if (qtiName(element) !== "qti-catalog" || id === "" || recordings.has(id)) {
      continue;
    }

    const spoken = element.children.filter(
      (child): child is SourceElement =>
        child.kind === "element" &&
        qtiName(child) === "qti-card" &&
        attributeOf(child, "support")?.trim().toLowerCase() === spokenSupport,
    );
    const [card] = spoken;
    const files = spoken.length === 1 && card !== undefined ? cardFilesOf(card) : undefined;
    if (card !== undefined && files !== undefined) {
      recordings.set(id, { catalog: id, files });
      cards.add(card);
      for (const entry of card.children) {
        if (entry.kind === "element") {
          cards.add(entry);
        }
      }
    }
  }

  return { cards, recordings };
};

/**
 * Give the recording an element's catalog holds, none where it references none or its catalog
 * holds none.
 *
 * @param element The element.
 * @param gathered The walk's state, which holds the document's recordings.
 * @returns The recording.
 */
const recordingOf = (
  element: SourceElement,
  gathered: Pick<Gathered, "recordings">,
): Recording | undefined =>
  gathered.recordings.get(attributeOf(element, catalogReference)?.trim() ?? "");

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
    scriptsResolved(
      statedApart(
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
      ),
      gathered,
    ),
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
  gathered.figures.set(part, figureSpoken(marked));
};

/**
 * A comma, a semicolon or a colon at a text's end, which a sentence's stop takes the place of.
 */
const clauseEnd = regex("[,;:]+$", "u");

/**
 * Give a block's words as a sentence: as they are where they end one ({@link sentenceEnd}), else
 * with a stop, a comma, a semicolon or a colon at their end taken off first ("Source: the town
 * hall" "Source: the town hall.", "Month, Rain:" "Month, Rain.").
 *
 * @param words The block's words, collapsed.
 * @returns The sentence, none for no words.
 */
const sentenceOf = (words: string): string => {
  if (words === "" || sentenceEnd.test(words)) {
    return words;
  }

  const open = words.replace(clauseEnd, "").trimEnd();

  return open === "" ? "" : `${open}.`;
};

/**
 * Give the spoken text a figure's part starts from, from its text with its marks
 * ({@link gatherFigure}): each block of it (a paragraph, a caption, a list's item, a table's row)
 * and the text and phrasing that stand among them a sentence of its own ({@link sentenceOf}), as
 * the page sets each apart, so a voice says a picture's description and then its credit, never
 * one run into the other ("A map of the town. Source: the town hall."); and a row of its table its
 * cells' words, an empty cell's none, joined by commas, but after a cell whose words end with a
 * mark of their own ({@link markedEnd}), so the table is said row by row as the page shows it
 * ("Month, Rain. May, 3."), never its cells' words run together.
 *
 * @param marked The figure's text with its marks, its scripts resolved.
 * @returns The spoken text.
 */
const figureSpoken = (marked: string): string =>
  marked
    .split(blockEdge)
    .map((block) =>
      sentenceOf(
        block.includes(cellEnd)
          ? block
              .split(cellEnd)
              .map((cell) => collapsed(cell))
              .filter((cell) => cell !== "")
              .map((cell, at, row) =>
                at < row.length - 1 && !markedEnd.test(cell) ? `${cell},` : cell,
              )
              .join(" ")
          : collapsed(block),
      ),
    )
    .filter((sentence) => sentence !== "")
    .join(" ");

/**
 * Gather the parts among an element's children: each run of text and phrasing children one part,
 * by the place of its first child, and each block child's parts. Where no seat at or above the
 * element holds a control ({@link seatAbove}), a body's or a content body's own children, each
 * formula is a block, its own part before which its control stands. A child that references a
 * catalog holding a recording ({@link recordingOf}) ends a run as a block does: it is a part of its
 * own, its words its recording's (`RecordedPart`), never a piece of a sentence the computer says.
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
      !(child.kind === "element" && recordingOf(child, gathered) !== undefined) &&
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
 * A drop-down option's text of dashes alone (Unicode's category Pd: "--", "—"), which stands for no
 * answer.
 */
const dashesOnly = regex("^\\p{Pd}+$", "u");

/**
 * A text with no letter or digit: a symbol alone or a run of them ("+", "*", "✕").
 */
const symbolOnly = regex("^[^\\p{L}\\p{N}]+$", "u");

/**
 * The letters a drop-down's option may show for the times sign ("x", "X").
 */
const timesLetter = regex("^[xX]$", "u");

/**
 * Give the text an element's text nodes write, at any depth, as written.
 *
 * @param element The element.
 * @returns Its text.
 */
const writtenTextOf = (element: SourceElement): string =>
  element.children
    .map((child) =>
      child.kind === "text" ? child.text : child.kind === "element" ? writtenTextOf(child) : "",
    )
    .join("");

/**
 * Tell whether a drop-down's option is one no reading says: dashes alone ({@link dashesOnly}), or a
 * lone "x" among options one of which is a symbol ({@link symbolOnly}: "+", "*", "·"), which shows
 * the times sign or the letter alike.
 *
 * @param text The option's text, collapsed.
 * @param siblings Every option's text, collapsed.
 * @returns Whether it is.
 */
const isUnsaidOption = (text: string, siblings: readonly string[]): boolean =>
  dashesOnly.test(text) ||
  (timesLetter.test(text) && siblings.some((sibling) => symbolOnly.test(sibling)));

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
  const shown = options.map((option) => collapsed(writtenTextOf(option)));
  for (const [at, option] of options.entries()) {
    const optionPath = `${path}/${steps.get(option) ?? ""}`;
    const before = gathered.parts.length;
    gatherElement(option, optionPath, lang, gathered);
    if (gathered.parts.length > before && isUnsaidOption(shown[at] ?? "", shown)) {
      gathered.findings.push({ kind: "option", path: optionPath });
    }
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
  if (silences(element)) {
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

  for (const label of labelsOf(element, name)) {
    gathered.findings.push({ attribute: label, kind: "label", path });
  }

  if (neverShown.has(name)) {
    if (name === "iframe") {
      gathered.findings.push({ kind: "embed", path });
    }

    return;
  }

  const ssml = attributeOf(element, "data-ssml");
  if (ssml !== undefined) {
    const said = (text: string): string => text;
    addWhole(
      gathered,
      element,
      { lang, path },
      aliasTextOf(element, ssml, { gathered, hidden: false, lang, path, said }),
    );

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
      seat: [
        elementKey(path),
        {
          kind: "element",
          run: at.run,
          standing: positionOf(at.standing),
          tag: name,
          within: at.within,
        },
      ],
    };
  }

  if (name === "qti-feedback-block") {
    return {
      below: { ...at, within: [...at.within, name] },
      seat: [
        elementKey(path),
        {
          kind: "element",
          run: at.run,
          standing: positionOf(at.standing),
          tag: name,
          within: at.within,
        },
      ],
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
      seat: [
        elementKey(path),
        {
          kind: "element",
          run: at.run,
          standing: positionOf(at.standing),
          tag: name,
          within: at.within,
        },
      ],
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
 * run that begins with text where no seat is above it, is a `host` finding, and its host empty.
 *
 * @param path The part's path.
 * @param lead The path of the element a run's words begin with, none for a whole part or a run
 *   that begins with text.
 * @param gathered The walk's state.
 * @returns The host's key.
 */
const hostFound = (path: string, lead: string | undefined, gathered: Gathered): string => {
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

    return "";
  }

  return host;
};

/**
 * A run of anything but a lowercase letter, which separates a reading's words.
 */
const notLetters = regex("[^a-z]+", "gu");

/**
 * Count the blanks a formula's `alttext` says: the words of its reading that are the word `read`
 * says the blank the child sees (`__`) as, plate's one blank word. A formula that draws boxes says
 * one for each box it draws, or a box is said nowhere.
 *
 * @param alt The `alttext`.
 * @returns How many blanks it says, none where `read` refuses it.
 */
const blanksSaid = (alt: string): number => {
  const blank = read(blankShown, documentOf([blankShown]));
  const said = read(alt, documentOf([alt]));
  const word = blank.ok ? blank.script.toLowerCase().replaceAll(notLetters, "") : "";

  return said.ok && word !== ""
    ? said.script
        .toLowerCase()
        .split(notLetters)
        .filter((each) => each === word).length
    : 0;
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
      if (!silences(child)) {
        for (const label of labelsOf(child, qtiName(child) ?? "")) {
          gathered.findings.push({ attribute: label, kind: "label", path: childPath });
        }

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
 * The steps of a part's path that hold running text a paragraph's number may open: a body (an
 * item's, a stimulus's) and the blocks of running text inside it. A part inside any other element
 * (a choice, a prompt, an interaction, a table's cell, a label) holds no paragraph's number.
 */
const runningSteps: ReadonlySet<string> = new Set([
  "qti-assessment-item",
  "qti-assessment-stimulus",
  "qti-item-body",
  "qti-stimulus-body",
  "div",
  "p",
  "li",
  "ol",
  "ul",
  "section",
  "article",
  "blockquote",
]);

/**
 * A step's element name, its index aside ("p[3]" "p").
 */
const stepIndex = regex("\\[[0-9]+\\]$", "u");

/**
 * Tell whether a part is running text a paragraph's number may open ({@link runningSteps}): a
 * block of a body's, its every step one.
 *
 * @param part The part.
 * @returns Whether it is.
 */
const isRunning = (part: Omit<WalkedPart, "document" | "spoken">): boolean =>
  part.path.split("/").every((step) => runningSteps.has(step.replace(stepIndex, "")));

/**
 * A number that may number a paragraph: at a part's start, or after a sentence's end (a stop after
 * a letter or a closing mark, never a digit, so no decimal's point; a closing quotation mark after
 * it or not) and white space (a no-break space among it), an opening quotation mark before its
 * word or not; its word written against it or set apart: a capital and two lower-case letters or
 * more, a contraction's ending after them or not ("That’s"), or one of the closed list of English
 * words of two letters a sentence opens with (It, If, By, In, On, At, As, We, He, My, So, No, Do,
 * Go, Oh, Up, Us, An, Or, To, Be, Me), then white space (a comma or another mark and a closing
 * quotation mark before it or not) and a word
 * ("4Later we", "4 Later, we", "6We ran"); the pronoun, a contraction's ending or not, and white
 * space and a word in lower case ("8I swam", "8I’ll go"); or "A" or "In" set apart and white
 * space and a word in lower case of two letters or more ("5 A kite"). A capital and one other
 * letter outside the list ("2Kx", "5Hz") is no word. The word is told no unit's by
 * {@link isParagraphWord}.
 */
const paragraphCandidate = regex.as<
  string,
  { names: { lead: string; number: string; gap: string; word: string } }
>(
  "(?<lead>^|(?<=[A-Za-z)\\]”’\"'])[.?!][”’\"']?\\s+)(?<number>[0-9]{1,3})(?<gap>\\s*)(?<word>[“‘\"']?(?:(?:[A-Z][a-z]{2,}(?:['’][a-z]+)?|It|If|By|In|On|At|As|We|He|My|So|No|Do|Go|Oh|Up|Us|An|Or|To|Be|Me)(?=[,!?;:]?[”’\"']?\\s+[A-Za-z])|I(?:['’][a-z]+)?(?=\\s+[a-z]))|(?<=[0-9]\\s+)(?:A|In)(?=\\s+[a-z]{2}))",
  "gu",
);

/**
 * A number that may number a paragraph though no candidate ({@link paragraphCandidate}) names it:
 * where a candidate stands, its word any a capital opens, a lower-case letter or more after it, an
 * abbreviation's stop or a contraction's ending after them or not ("1Mr. Pell", "1 Jo ran"), then
 * a mark or not and white space and a word. It numbers a paragraph only beside the document's
 * paragraph numbers ({@link besideNumbers}).
 */
const looseCandidate = regex.as<
  string,
  { names: { lead: string; number: string; gap: string; word: string } }
>(
  "(?<lead>^|(?<=[A-Za-z)\\]”’\"'])[.?!][”’\"']?\\s+)(?<number>[0-9]{1,3})(?<gap>\\s*)(?<word>[“‘\"']?[A-Z][a-z]+(?:\\.|['’][a-z]+)?)(?=[,!?;:]?[”’\"']?\\s+[“‘\"']?[A-Za-z])",
  "gu",
);

/**
 * An opening quotation mark before a paragraph's first word.
 */
const openingQuote = regex("^[“‘\"']", "u");

/**
 * An abbreviation's stop after a paragraph's first word ("Mr.").
 */
const abbreviationStop = regex("\\.$", "u");

/**
 * Tell whether a candidate's word is a paragraph's first word: no unit's in any case ("12 Feet",
 * "4Hours", {@link namesUnit}), but a short word a sentence opens with ({@link SHORT_OPENERS}).
 *
 * @param word The word, an opening quotation mark before it or not, an abbreviation's stop after
 *   it or not ({@link abbreviationStop}).
 * @returns Whether it is.
 */
const isParagraphWord = (word: string): boolean => {
  const bare = word.replace(openingQuote, "").replace(abbreviationStop, "");

  return SHORT_OPENERS.has(bare) || !namesUnit(bare);
};

/**
 * The word a paragraph opens with that a unit's letters spell in another case ("In", "in" the
 * inches'), a paragraph's word all the same: written so, a capital first, it is no unit.
 */
const SHORT_OPENERS: ReadonlySet<string> = new Set(["In"]);

/**
 * Give a part's paragraph-number candidates ({@link paragraphCandidate}, {@link isParagraphWord}),
 * none where the part is no running text ({@link isRunning}).
 *
 * @param part The part.
 * @returns The candidates' matches.
 */
const candidateMatchesOf = (
  part: Omit<WalkedPart, "document" | "spoken">,
): readonly RegExpMatchArray[] => matchesOf(part, paragraphCandidate);

/**
 * Give the numbers of a part's paragraph-number candidates ({@link candidateMatchesOf}).
 *
 * @param part The part.
 * @returns The candidates' numbers.
 */
const candidatesOf = (part: Omit<WalkedPart, "document" | "spoken">): readonly number[] =>
  candidateMatchesOf(part).map((match) => Number(match.groups?.["number"]));

/**
 * Give the numbers of a part's loose paragraph-number candidates ({@link looseCandidate},
 * {@link isParagraphWord}), none where the part is no running text ({@link isRunning}).
 *
 * @param part The part.
 * @returns The candidates' numbers.
 */
const looseOf = (part: Omit<WalkedPart, "document" | "spoken">): readonly number[] =>
  matchesOf(part, looseCandidate).map((match) => Number(match.groups?.["number"]));

/**
 * Give a part's matches of a candidate's pattern whose word is a paragraph's
 * ({@link isParagraphWord}), none where the part is no running text ({@link isRunning}).
 *
 * @param part The part.
 * @param pattern The pattern: {@link paragraphCandidate} or {@link looseCandidate}.
 * @returns The matches.
 */
const matchesOf = (
  part: Omit<WalkedPart, "document" | "spoken">,
  pattern: typeof paragraphCandidate,
): readonly RegExpMatchArray[] =>
  isRunning(part)
    ? [...part.text.matchAll(pattern)].filter((match) =>
        isParagraphWord(match.groups?.["word"] ?? ""),
      )
    : [];

/**
 * Give the numbers of a part's paragraph-number candidates ({@link candidateMatchesOf}) spaced from
 * their words as a poem spaces its line numbers, by white space of two characters or more
 * ({@link runOnNumber}: "10 \u00a0 Then we").
 *
 * @param part The part.
 * @returns The candidates' numbers.
 */
const spacedCandidatesOf = (part: Omit<WalkedPart, "document" | "spoken">): readonly number[] =>
  candidateMatchesOf(part).flatMap((match) =>
    (match.groups?.["gap"] ?? "").length >= 2 ? [Number(match.groups?.["number"])] : [],
  );

/**
 * The step a poem numbers its lines by, every fifth line ("30 …", "35 …"): where every candidate of
 * a document is a multiple of it, a neighbour that far counts as evidence too.
 */
const LINE_STEP = 5;

/**
 * Give the numbers a document numbers its paragraphs with: each candidate of its parts
 * ({@link candidatesOf}) that stands in a run of three consecutive candidates of the same document
 * ("3Later …", "4Then …", "5Once …"), or of three five apart where every candidate is a multiple of
 * five, a poem's line numbers ({@link LINE_STEP}: "60 …", "65 We rowed", "70 …"); and, where the
 * document numbers its paragraphs one by one, each loose candidate ({@link looseOf}) beside them
 * ({@link besideNumbers}: "1Mr. Pell" before "2Then", "3Kit" and "4We"). A lone candidate, or two
 * ("4Boys ran." beside "5Girls sat.", two currents "5 A" and "6 A"), is no evidence a document
 * numbers its paragraphs, nor is any run of loose candidates. The risk left: three or more
 * paragraphs of running text that each open with a count glued to its capitalized noun ("1Cup …",
 * "2Cups …", "3Eggs …").
 *
 * @param parts The document's parts.
 * @returns The numbers.
 */
const paragraphNumbersOf = (
  parts: readonly Omit<WalkedPart, "document" | "spoken">[],
): ReadonlySet<number> => {
  const candidates = new Set(parts.flatMap(candidatesOf));
  const step = [...candidates].every((n) => n % LINE_STEP === 0) ? LINE_STEP : 1;
  const has = (pair: readonly number[]): boolean => pair.every((each) => candidates.has(each));
  const numbers = new Set(
    [...candidates].filter((n) => runsOf(n, 1).some(has) || runsOf(n, step).some(has)),
  );

  return step === LINE_STEP ? numbers : besideNumbers(numbers, parts.flatMap(looseOf));
};

/**
 * Give a document's paragraph numbers and each loose candidate's number next to one of them, one
 * apart, or next to one so added, and so on ("1" before "2", then "3"): the run the document
 * numbers its paragraphs with, which a first word no candidate names ("Mr.") does not break.
 *
 * @param numbers The document's paragraph numbers.
 * @param loose Its loose candidates' numbers ({@link looseOf}).
 * @returns The numbers.
 */
const besideNumbers = (
  numbers: ReadonlySet<number>,
  loose: readonly number[],
): ReadonlySet<number> => {
  const candidates = new Set(loose);
  const found = new Set(numbers);
  const next = [...numbers];
  for (let n = next.pop(); n !== undefined; n = next.pop()) {
    for (const each of [n - 1, n + 1]) {
      if (candidates.has(each) && !found.has(each)) {
        found.add(each);
        next.push(each);
      }
    }
  }

  return found;
};

/**
 * Give the pairs of numbers that make a run of three with a number, each the step apart: the one
 * before it and the one after, the two before, and the two after.
 *
 * @param n The number.
 * @param by The step.
 * @returns The pairs.
 */
const runsOf = (n: number, by: number): readonly (readonly number[])[] => [
  [n - by, n + by],
  [n - 2 * by, n - by],
  [n + by, n + 2 * by],
];

/**
 * A poem's line number before a line that runs on from the line before, at a part's start: the
 * number, then white space of two characters or more, as a poem spaces its numbers ("15 \u00a0
 * \u00a0and go home."), and a word in small letters, which no candidate
 * ({@link paragraphCandidate}) names.
 */
const runOnNumber = regex.as<string, { names: { number: string; gap: string } }>(
  "^(?<number>[0-9]{1,3})(?<gap>\\s{2,})(?=\\p{Ll})",
  "u",
);

/**
 * Give the line numbers a poem numbers its lines that run on with ({@link runOnNumber}, after a
 * line that does not end its sentence: {@link isRunOnLine}): each such number that stands in a run
 * of three {@link LINE_STEP} apart ({@link runsOf}) among them and the document's paragraph-number
 * candidates spaced as a poem spaces its line numbers ({@link spacedCandidatesOf}), where every
 * number and every candidate ({@link candidatesOf}) is a multiple of the step and the run holds
 * such a candidate, a numbered line before a capital, the passage's evidence it numbers its lines
 * ("15 \u00a0 and go home." beside "10 \u00a0 Then we" and "20 \u00a0 So we"). Paragraphs that
 * each open with a count spaced from its noun ("10 \u00a0apples", "15 \u00a0pears", "20
 * plums") hold none, nor a list whose capitals stand a space from their counts ("5 Boys
 * ran", "10 \u00a0girls sat", "15 Men sang"). Elsewhere a number before a word in small letters
 * stays a count.
 *
 * @param parts The document's parts.
 * @returns The line numbers.
 */
const lineNumbersOf = (
  parts: readonly Omit<WalkedPart, "document" | "spoken">[],
): ReadonlySet<number> => {
  const runOn = parts.flatMap((part, at) => {
    const found = isRunOnLine(parts, at) ? runOnNumber.exec(part.text) : null;

    return found === null ? [] : [Number(found.groups.number)];
  });
  const spaced = new Set(parts.flatMap(spacedCandidatesOf));
  if (![...runOn, ...parts.flatMap(candidatesOf)].every((n) => n % LINE_STEP === 0)) {
    return new Set();
  }

  const all = new Set([...runOn, ...spaced]);
  const has = (pair: readonly number[]): boolean =>
    pair.every((n) => all.has(n)) && pair.some((n) => spaced.has(n));

  return new Set(runOn.filter((n) => runsOf(n, LINE_STEP).some(has)));
};

/**
 * A text's end at a sentence's end: a stop, a question mark, an exclamation mark or an ellipsis, a
 * closing mark after it or not, and white space or not. It is wider than the end an inline
 * feedback's check tells ({@link sentenceEnded}), which stays as strict as it was: a line that ends
 * in an ellipsis, a closing mark after its stop or white space ("…", ".”", ". ") ends its sentence
 * all the same, and the line after it runs on from none. The mark a stated reading's run closes
 * with (`STATED_CLOSE`, `#plate/speech/read.ts`) is a closing mark too, so a stated reading's
 * alias that ends its sentence ends it marked as it does as written ({@link saidOf}).
 */
const sentenceEnd = regex("[.!?…][\"”’')\\]\uFFFF]*\\s*$", "u");

/**
 * Tell whether a part may be a line that runs on from the line before: a part of running text
 * after a part that does not end a sentence ({@link sentenceEnd}), as a poem's line breaks
 * mid-sentence ("We climb the hill" before "15 and go home."); a line after one that ends its
 * sentence is a paragraph or a list's entry of its own ("5 Students ran." before "10 students
 * walked."), whose number is a count.
 *
 * @param parts The document's parts.
 * @param at The part's place.
 * @returns Whether it may.
 */
const isRunOnLine = (
  parts: readonly Omit<WalkedPart, "document" | "spoken">[],
  at: number,
): boolean => {
  const [part, before] = [parts[at], parts[at - 1]];

  return (
    part !== undefined && before !== undefined && isRunning(part) && !sentenceEnd.test(before.text)
  );
};

/**
 * Give every number a poem numbers its lines with: each number of a line that runs on
 * ({@link lineNumbersOf}), and, where there is one, each paragraph-number candidate
 * ({@link candidatesOf}) that stands in a run of three {@link LINE_STEP} apart ({@link runsOf})
 * among those and the candidates, a line number before a capital ("5 Fog rolls in," beside "10
 * hill" and "15 and go home."), however few such the poem has.
 *
 * @param parts The document's parts.
 * @param lines The document's numbers of lines that run on.
 * @returns The line numbers.
 */
const poemNumbersOf = (
  parts: readonly Omit<WalkedPart, "document" | "spoken">[],
  lines: ReadonlySet<number>,
): ReadonlySet<number> => {
  const candidates = lines.size === 0 ? [] : parts.flatMap(candidatesOf);
  const all = new Set([...lines, ...candidates]);
  const has = (pair: readonly number[]): boolean => pair.every((n) => all.has(n));

  return new Set([...lines, ...candidates.filter((n) => runsOf(n, LINE_STEP).some(has))]);
};

/**
 * Give a part's spoken text: its text as shown, each paragraph number of its document
 * ({@link paragraphNumbersOf}) a candidate or a loose candidate names ({@link paragraphCandidate},
 * {@link looseCandidate}) written as a list's, its number and a stop before its first word
 * ("3Later" "3. Later", "1 A kite" "1. A kite", "1Mr. Pell" "1. Mr. Pell"), the form `read` says
 * as a number ending its sentence ("Three. Later"); every other number as written, which `read`
 * refuses where it opens a sentence before a capital ("4Later", "4 Later"), and every number of a
 * part that is no running text ({@link isRunning}).
 *
 * @param part The part.
 * @param numbers The document's paragraph numbers.
 * @returns The text.
 */
const paragraphsWritten = (
  part: Omit<WalkedPart, "document" | "spoken">,
  numbers: ReadonlySet<number>,
): string =>
  isRunning(part)
    ? [paragraphCandidate, looseCandidate].reduce(
        (text, pattern) =>
          text.replaceAll(
            pattern,
            (whole: string, lead: string, number: string, _gap: string, word: string) =>
              numbers.has(Number(number)) && isParagraphWord(word)
                ? `${lead}${number}. ${word}`
                : whole,
          ),
        part.text,
      )
    : part.text;

/**
 * A number a part opens with, as its document may number its lines or paragraphs with
 * ({@link poemNumbersOf}, {@link paragraphNumbersOf}): written as a list's ("15. and go home.") or
 * spaced from the line ("5 Fog rolls in,").
 */
const numberedLine = regex.as<string, { names: { number: string } }>(
  "^\\s*(?<number>[0-9]{1,3})\\.?\\s",
  "u",
);

/**
 * Give the numbers a poem numbers its lines with: its paragraph numbers
 * ({@link paragraphNumbersOf}) where every candidate of the document ({@link candidatesOf}) is a
 * multiple of {@link LINE_STEP}, a poem's every fifth line ("5 Fog rolls in," "10 Then"), and its
 * numbers of lines that run on and the candidates in a run with them ({@link poemNumbersOf}: "15
 * and go home."); then each number a part opens with ({@link numberedLine}) that stands in a run of
 * three {@link LINE_STEP} apart ({@link runsOf}) among those, whatever word follows it ("65 Past
 * the mill" between a poem's "60" and "70"). A document that numbers its paragraphs one by one
 * ("3Later", "4Then") numbers no lines, nor one none of whose numbered lines runs on from a line
 * that ends no sentence ({@link isRunOnLine}): counts every fifth paragraph opens with ("5 Boys
 * ran.", "10 Girls sat.", "15 Dogs hid.") are no poem's line numbers, and `read` refuses them.
 *
 * @param parts The document's parts.
 * @param numbers The document's paragraph numbers.
 * @param lines The document's numbers of lines that run on ({@link lineNumbersOf}).
 * @returns The line numbers.
 */
const verseNumbersOf = (
  parts: readonly Omit<WalkedPart, "document" | "spoken">[],
  numbers: ReadonlySet<number>,
  lines: ReadonlySet<number>,
): ReadonlySet<number> => {
  const candidates = parts.flatMap(candidatesOf);
  const stepped = candidates.length > 0 && candidates.every((n) => n % LINE_STEP === 0);
  const verse = new Set([...(stepped ? numbers : []), ...poemNumbersOf(parts, lines)]);
  const opening = parts.flatMap((part) => {
    const line = isRunning(part) ? numberedLine.exec(part.text) : null;

    return line === null ? [] : [Number(line.groups.number)];
  });
  const has = (pair: readonly number[]): boolean => pair.every((n) => verse.has(n));
  const all = new Set([
    ...verse,
    ...opening.filter((n) => n % LINE_STEP === 0 && runsOf(n, LINE_STEP).some(has)),
  ]);
  const runsOn = parts.some((part, at) => {
    const line = isRunOnLine(parts, at) ? numberedLine.exec(part.text) : null;

    return line !== null && all.has(Number(line.groups.number));
  });

  return runsOn ? all : new Set();
};

/**
 * Tell whether a document's paragraph numbers are a poem's every fifth ({@link LINE_STEP}): read as
 * a poem's line numbers where the poem shows it is one ({@link verseNumbersOf}), and else no list's
 * numbers, two readings that `read` refuses ("5 Boys ran.").
 *
 * @param numbers The document's paragraph numbers.
 * @returns Whether they are.
 */
const isStepped = (numbers: ReadonlySet<number>): boolean =>
  numbers.size > 0 && [...numbers].every((n) => n % LINE_STEP === 0);

/**
 * Give a part's spoken text without the line number of its poem it opens with
 * ({@link numberedLine}, {@link verseNumbersOf}: "15. drifting." "drifting.", "5 Fog rolls" "Fog
 * rolls"): a line's number is the page's, set beside the line for finding it, never a word of the
 * poem, and a voice that says it ("Fifteen.") breaks the line's sentence. Every other text, and
 * every part that is no running text ({@link isRunning}), is kept.
 *
 * @param part The part.
 * @param verse The document's line numbers.
 * @param text Its spoken text so far.
 * @returns The text.
 */
const unnumbered = (
  part: Omit<WalkedPart, "document" | "spoken">,
  verse: ReadonlySet<number>,
  text: string,
): string => {
  const line = isRunning(part) ? numberedLine.exec(text) : null;

  return line !== null && verse.has(Number(line.groups.number))
    ? text.slice(line[0].length).trimStart()
    : text;
};

/**
 * A paragraph's step at its path's end ("p", "p[3]"): its parent's path, and its place among the
 * parent's paragraphs.
 */
const paragraphStep = regex.as<string, { names: { parent: string; place: string | undefined } }>(
  "^(?<parent>.*)/p(?:\\[(?<place>[0-9]+)\\])?$",
  "u",
);

/**
 * A passage's part's path: inside a stimulus's body.
 */
const passagePath = regex("^qti-assessment-stimulus/qti-stimulus-body/", "u");

/**
 * A heading's path: a heading holds a title and its byline, never a passage's lines.
 */
const headingPath = regex("/h[1-6](?:\\[[0-9]+\\])?$", "u");

/**
 * A line of a passage: a part that is a paragraph's whole content inside a stimulus's body
 * ({@link passagePath}, {@link paragraphStep}) and no heading ({@link headingPath}), its parent's
 * path and its place among the parent's paragraphs.
 */
interface Line {
  readonly parent: string;
  readonly place: number;
}

/**
 * Give the line a part is, none for a part that is no passage's paragraph's whole content.
 *
 * @param part The part.
 * @returns The line.
 */
const lineOf = (part: Omit<WalkedPart, "document">): Line | undefined => {
  const step = part.run === 0 && passagePath.test(part.path) ? paragraphStep.exec(part.path) : null;

  return step === null || headingPath.test(step.groups.parent)
    ? undefined
    : { parent: step.groups.parent, place: Number(step.groups.place ?? "1") };
};

/**
 * Tell whether an element shows no text: its children white space alone, line breaks and spans
 * that show none (a stanza break, "<p><span><br/></span></p>").
 *
 * @param element The element.
 * @returns Whether it does.
 */
const isTextless = (element: SourceElement): boolean =>
  element.children.every((child) =>
    child.kind === "text"
      ? child.text.trim() === ""
      : child.kind === "element" &&
        (qtiName(child) === "br" || (qtiName(child) === "span" && isTextless(child))),
  );

/**
 * How many blank paragraphs ({@link isTextless}: a stanza's break) stand between two lines of one
 * parent, none where anything else stands between them (a rule, a heading, a paragraph that shows
 * text no part says), so the two are no lines of one poem's run.
 */
type Breaks = (line: Line, next: Line) => number | undefined;

/**
 * A parent's children as a poem's lines read them: where each paragraph stands among them, how
 * many lines each child shows (a paragraph its first and one more for each line break inside it,
 * a blank paragraph or any other child none), the silenced line numbers each paragraph holds
 * ({@link silencedNumbersIn}), and how many blank paragraphs and other children with text stand
 * before each child.
 */
interface Paragraphs {
  readonly children: readonly SourceChild[];
  readonly places: ReadonlyMap<number, number>;
  readonly lines: readonly number[];
  readonly silenced: ReadonlyMap<number, readonly Numbered[]>;
  readonly stanzas: readonly number[];
  readonly others: readonly number[];
}

/**
 * A line number a paragraph holds: the number, and the line of the paragraph it numbers (0 its
 * first, 1 the line after its first line break).
 */
interface Numbered {
  readonly number: number;
  readonly line: number;
}

/**
 * Give a paragraph's line count and the silenced line numbers it holds, in one walk: each line
 * break opens a line (a last one, with nothing after, none), and each element it silences
 * ({@link silences}) that shows a number alone ({@link silencedNumber}) numbers the line it stands
 * in.
 *
 * @param paragraph The paragraph.
 * @returns Its lines and numbers.
 */
const silencedNumbersIn = (
  paragraph: SourceElement,
): { readonly lines: number; readonly numbers: readonly Numbered[] } => {
  const numbers: Numbered[] = [];
  const state = { after: false, breaks: 0 };
  const walkIn = (element: SourceElement): void => {
    for (const child of element.children) {
      if (child.kind === "element" && qtiName(child) === "br") {
        state.breaks += 1;
        state.after = false;
      } else if (child.kind === "element" && silences(child)) {
        const shown = shownOf(child);
        if (silencedNumber.test(shown)) {
          numbers.push({ line: state.breaks, number: Number(shown.trim()) });
        }
      } else if (child.kind === "element") {
        walkIn(child);
      } else if (child.kind === "text" && child.text.trim() !== "") {
        state.after = true;
      }
    }
  };
  walkIn(paragraph);

  return { lines: state.breaks + (state.after ? 1 : 0), numbers };
};

/**
 * Give a document's {@link Paragraphs} by parent's path, each parent's children read once, in one
 * pass, the first time a line of it asks.
 *
 * @param root The document's root.
 * @returns The paragraphs of a parent, none where no element stands at its path.
 */
const paragraphsOf = (root: SourceElement): ((path: string) => Paragraphs | undefined) => {
  const indexed = new Map<string, Paragraphs | undefined>();

  return (path) => {
    if (!indexed.has(path)) {
      const parent = chainTo(root, path)?.at(-1)?.[0];
      if (parent === undefined) {
        indexed.set(path, undefined);
      } else {
        const steps = stepsOf(parent);
        const places = new Map<number, number>();
        const silenced = new Map<number, readonly Numbered[]>();
        const lines: number[] = [];
        const stanzas = [0];
        const others = [0];
        for (const [at, child] of parent.children.entries()) {
          const place = placeOf(child.kind === "element" ? steps.get(child) : undefined);
          const blank = child.kind === "element" && qtiName(child) === "p" && isTextless(child);
          if (place !== undefined && child.kind === "element") {
            places.set(place, at);
            const counted = blank ? { lines: 0, numbers: [] } : silencedNumbersIn(child);
            lines.push(Math.max(counted.lines, blank ? 0 : 1));
            silenced.set(place, counted.numbers);
          } else {
            lines.push(0);
          }
          const other = !blank && !(child.kind === "text" && child.text.trim() === "");
          stanzas.push((stanzas.at(-1) ?? 0) + (blank ? 1 : 0));
          others.push((others.at(-1) ?? 0) + (other ? 1 : 0));
        }
        indexed.set(path, { children: parent.children, lines, others, places, silenced, stanzas });
      }
    }

    return indexed.get(path);
  };
};

/**
 * Give a document's {@link Breaks} from its {@link Paragraphs}, each question answered in constant
 * time.
 *
 * @param paragraphs The document's paragraphs.
 * @returns The breaks.
 */
const breaksOf =
  (paragraphs: (path: string) => Paragraphs | undefined): Breaks =>
  (line, next) => {
    const parent = paragraphs(line.parent);
    const [from, to] = [parent?.places.get(line.place) ?? -1, parent?.places.get(next.place) ?? -1];
    const count = (sums: readonly number[]): number => (sums[to] ?? 0) - (sums[from + 1] ?? 0);

    return parent === undefined || from === -1 || to <= from || count(parent.others) > 0
      ? undefined
      : count(parent.stanzas);
  };

/**
 * Give a parent's numbered poem, the children its lines join among: none where its lines are not
 * numbered as a poem's, every fifth one ({@link LINE_STEP}). Its numbered lines, the typed numbers
 * taken off its paragraphs ({@link unnumbered}) and the numbers it silences, are two or more, each
 * a multiple of five and more than the one before by a multiple of five, with a line no number
 * opens between each two: paragraph numbers that step by one ("1", "2", "3") are no poem's. Its
 * region runs from the paragraph holding its first line, the line its numbers count from (the
 * first number's line, back as many lines less one as its number), or, where too few lines stand
 * before, the first numbered line's stanza, to the paragraph holding its last numbered line. A
 * paragraph after that line is a credit, a copyright or an instruction as often as a line ("from
 * Poems for Kids", "Read the poem."), and a break after it, a spacer's or a stanza's, says nothing
 * of which, so nothing past that paragraph joins: a title, a credit or a form before the region,
 * and anything after it, joins nothing.
 *
 * @param parent The parent's paragraphs.
 * @param typed The typed line numbers taken off its paragraphs, by place.
 * @returns The first and last child the region holds, or none.
 */
const poemOf = (
  parent: Paragraphs,
  typed: ReadonlyMap<number, number>,
): { readonly from: number; readonly to: number } | undefined => {
  const starts: number[] = [];
  let lines = 0;
  for (const count of parent.lines) {
    starts.push(lines);
    lines += count;
  }
  const numbered = [...parent.places].flatMap(([place, at]) => [
    ...(typed.has(place) ? [{ at, number: typed.get(place) ?? 0, position: starts[at] ?? 0 }] : []),
    ...(parent.silenced.get(place) ?? []).map(({ line, number }) => ({
      at,
      number,
      position: (starts[at] ?? 0) + line,
    })),
  ]);
  numbered.sort((one, other) => one.position - other.position);
  const stepped = numbered.every(
    ({ number, position }, index) =>
      number % LINE_STEP === 0 &&
      (index === 0 ||
        (number > (numbered[index - 1]?.number ?? 0) &&
          (number - (numbered[index - 1]?.number ?? 0)) % LINE_STEP === 0 &&
          position - (numbered[index - 1]?.position ?? 0) >= 2)),
  );
  const [first, last] = [numbered[0], numbered.at(-1)];
  if (numbered.length < 2 || !stepped || first === undefined || last === undefined) {
    return undefined;
  }

  const opening = first.position - (first.number - 1);
  const inStanza = (at: number): boolean => {
    const child = parent.children[at];

    return (
      child !== undefined &&
      (child.kind === "text"
        ? child.text.trim() === ""
        : child.kind === "element" && qtiName(child) === "p" && (parent.lines[at] ?? 0) > 0)
    );
  };
  let from = first.at;
  if (opening >= 0) {
    while (from > 0 && (starts[from] ?? 0) > opening) {
      from -= 1;
    }
  } else {
    while (from > 0 && inStanza(from - 1)) {
      from -= 1;
    }
  }

  return { from, to: last.at };
};

/**
 * A paragraph's step with its place ("p[3]").
 */
const paragraphPlace = regex.as<string, { names: { place: string } }>(
  "^p\\[(?<place>[0-9]+)\\]$",
  "u",
);

/**
 * Give a paragraph's place among its parent's paragraphs from its step ("p" 1, "p[3]" 3), none for
 * a step that is no paragraph's.
 *
 * @param step The step, or none.
 * @returns The place, or none.
 */
const placeOf = (step: string | undefined): number | undefined => {
  if (step === "p") {
    return 1;
  }

  const place = step === undefined ? null : paragraphPlace.exec(step);

  return place === null ? undefined : Number(place.groups.place);
};

/**
 * A line's text that runs on from the line before: a word in small letters first ("tall"), an
 * opening quotation mark or bracket before it or not.
 */
const runningOn = regex("^\\s*[“‘\"'(]?\\p{Ll}", "u");

/**
 * How a line goes on into the next ({@link joinOf}): `run-on`, the next opening in a small letter,
 * its sentence going on across the line's end, a stanza's break between them or not; `stanza`, the
 * next in the same stanza, no blank paragraph between. Either joins only in a numbered poem
 * ({@link verseJoined}).
 */
type Join = "run-on" | "stanza";

/**
 * Give how a part, a passage's line ({@link lineOf}), goes on into the part after it, none where it
 * does not: both lines of one parent, the next after it, with nothing but white space and blank
 * paragraphs between ({@link Breaks}), one language, and the line ends no
 * sentence ({@link sentenceEnd}); the next line opens in a small letter ({@link runningOn}:
 * `run-on`) or stands in the same stanza (`stanza`).
 *
 * @param breaksBetween The document's breaks.
 * @param part The part.
 * @param next The part after it, or none.
 * @returns How it goes on.
 */
const joinOf = (
  breaksBetween: Breaks,
  part: Omit<WalkedPart, "document">,
  next: Omit<WalkedPart, "document"> | undefined,
): Join | undefined => {
  const [line, after] = [lineOf(part), next === undefined ? undefined : lineOf(next)];
  if (
    line === undefined ||
    after === undefined ||
    next === undefined ||
    line.parent !== after.parent ||
    part.lang !== next.lang ||
    sentenceEnd.test(part.spoken)
  ) {
    return undefined;
  }

  const breaks = breaksBetween(line, after);

  return breaks === undefined
    ? undefined
    : runningOn.test(next.spoken)
      ? "run-on"
      : breaks === 0
        ? "stanza"
        : undefined;
};

/**
 * A lone "a" a text names the letter with: before a mark ("the long a, as in cake"), the article
 * never standing there, or in quotation marks ("'a' as in cat").
 */
const letterA = regex("(?<![\\p{L}\\p{N}'’])a(?=[’”\"']?[,.;:!?)])|[‘“\"']a[’”\"']", "u");

/**
 * A lone "a" after a word, the word named ({@link isKindedA}).
 */
const wordBeforeA = regex("(?<![\\p{L}\\p{N}'’])(?<word>\\p{L}+)\\s+a(?![\\p{L}\\p{N}'’])", "gu");

/**
 * Tell whether a text holds a lone "a" after a word naming a letter's kind or sound
 * ({@link
 * LETTER_KINDS}) or an article ("short a sound", "the letter a", "the a"), the letter
 * `read` refuses to guess from the article.
 *
 * @param text The spoken text.
 * @returns Whether it does.
 */
const isKindedA = (text: string): boolean =>
  [...text.matchAll(wordBeforeA)].some(({ groups }) => {
    const word = (groups?.["word"] ?? "").toLowerCase();

    return LETTER_KINDS.has(word) || ["a", "an", "the"].includes(word);
  });

/**
 * A line's last word, a lone "a" ("Hum a", "the sound of 'a'").
 */
const endingA = regex("(?:^|[^\\p{L}\\p{N}'’])[‘“\"']?a[’”\"']?\\s*$", "u");

/**
 * A number alone, as a poem's line number is shown.
 */
const silencedNumber = regex("^\\s*[0-9]+\\s*$", "u");

/**
 * Give the text an element shows, its descendants' texts in order.
 *
 * @param element The element.
 * @returns The text.
 */
const shownOf = (element: SourceElement): string =>
  element.children
    .map((child) =>
      child.kind === "text" ? child.text : child.kind === "element" ? shownOf(child) : "",
    )
    .join("");

/**
 * A line no poem's sentence runs across: a byline or a source's line, "by" or "from" and names in
 * capitals alone ("by Ann Lee", "from The Long Road"), or an excerpt's, an adaptation's or a
 * chapter's label ("Excerpt from …", "Adapted from …", "Chapter 1"); a line of verse that runs on
 * with "by" or "from" goes on in small letters ("by the river").
 */
const labelLine = regex(
  "^\\s*(?:(?:[Bb]y|[Ff]rom)(?:\\s+(?:\\p{Lu}[\\p{L}.'’\\-]*|of|the|and|a|an|in))+\\s*$|(?:Excerpt|Chapter|Adapted)\\b)",
  "u",
);

/**
 * A line that opens with a digit or a list's mark ("2 cups", "• one", "a) two"): a list's entry or
 * a number a join would carry into its sentence.
 */
const listedLine = regex("^\\s*(?:[0-9]|[•▪◦·*\\-–—]\\s|[A-Za-z][.)]\\s)", "u");

/**
 * A line's end at a mark ("," ";" ":" and a sentence's ends), a closing quotation mark or bracket
 * after it or not, or the mark a stated reading's run closes with ({@link sentenceEnd}).
 */
const markedEnd = regex("[,;:.!?…][\"”’')\\]\uFFFF]*\\s*$", "u");

/**
 * The small words a title writes in small letters between its capitalized ones, a closed class:
 * articles, short prepositions and conjunctions ("A Day at the Beach", "The Fox and the Grapes").
 */
const TITLE_SMALL_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "of",
  "at",
  "in",
  "on",
  "to",
  "for",
  "by",
  "with",
  "from",
]);

/**
 * A word's first letter, a capital.
 */
const capitalStart = regex("^\\p{Lu}", "u");

/**
 * A word, its letters and its apostrophes.
 */
const titleWord = regex("\\p{L}[\\p{L}'’]*", "gu");

/**
 * Tell whether a line is a title or a label: its first word opens with a capital, each other word
 * too or is one of a title's small words ({@link TITLE_SMALL_WORDS}), one other word at least a
 * capital's where it has more than one ("Rain on the" is a line), and it ends at no mark ("The
 * Storm", "A Day at the Beach", "Name", "Tools"), never a poem's line.
 *
 * @param text The line's spoken text.
 * @returns Whether it is.
 */
const isTitleLine = (text: string): boolean => {
  const words = [...text.matchAll(titleWord)].map((match) => match[0]);
  const capital = (word: string): boolean => capitalStart.test(word);

  return (
    words.length > 0 &&
    capital(words[0] ?? "") &&
    words.every((word) => capital(word) || TITLE_SMALL_WORDS.has(word)) &&
    (words.length === 1 || words.slice(1).some(capital)) &&
    !markedEnd.test(text)
  );
};

/**
 * What a line may hold after its speech's closing quotation mark where the speech ends with it: the
 * end alone, or an attribution, a speaker and a verb of saying in either order ("asked Tom", "Tom
 * said", "she said"), a mark after it or not; never narration that goes on across the line's end
 * ("” and on we ran").
 */
const attribution = regex(
  "^[,.!?;:]?\\s*(?:(?:\\p{Ll}+\\s+\\p{Lu}\\p{L}*|\\p{Lu}\\p{L}*\\s+\\p{Ll}+|(?:he|she|they|we|I)\\s+\\p{Ll}+)[,.!?;:]?\\s*)?$",
  "u",
);

/**
 * Tell whether a line's speech ends in it: its last closing quotation mark after its last opening
 * one, and after it the line's end or an attribution ({@link attribution}: "“Where are you going,”
 * asked Tom"), so the next line is another speaker's or the narrator's anew.
 *
 * @param text The line's spoken text.
 * @returns Whether it does.
 */
const closesSpeech = (text: string): boolean => {
  const close = text.lastIndexOf("”");

  return close > text.lastIndexOf("“") && attribution.test(text.slice(close + 1));
};

/**
 * An opening quotation mark a line opens with: another speaker's words, or the same speaker's anew.
 */
const opensSpeech = regex('^\\s*[“"‘]', "u");

/**
 * Tell whether a line stands apart from any poem's sentence ({@link verseJoined}): a label
 * ({@link labelLine}), a list's entry or a line a number opens that no rule took off
 * ({@link listedLine}), or a title ({@link isTitleLine}).
 *
 * @param part The line's part.
 * @returns Whether it does.
 */
const standsApart = (part: Omit<WalkedPart, "document">): boolean =>
  labelLine.test(part.spoken) || listedLine.test(part.spoken) || isTitleLine(part.spoken);

/**
 * A line's end at a colon: a label or a field ("Name:", "Steps:"), or a list's lead, never a line
 * a poem's sentence runs on from.
 */
const colonEnd = regex(":\\s*$", "u");

/**
 * Give a document's parts with each verse sentence one part: the lines a sentence runs across, a
 * line that ends no sentence and the line after it ({@link joinOf}), joined into the first line's
 * part, its path, place and host, so the sentence's one control stands at its first line, their
 * texts by a space and their spoken texts by a line break ("Hum a\nlong\ntune."), which `read`
 * keeps, a voice pausing there and never ending its sentence. Lines join only inside a numbered
 * poem's region ({@link poemOf}): its lines numbered every fifth, typed and taken off
 * ({@link unnumbered}) or silenced, from the line its numbers count from to the paragraph
 * holding its last numbered line; anywhere else a paragraph is its own part, as
 * a passage's prose, its numbered paragraphs, a title, a credit and a form are ("The Storm" / "by
 * Ann Lee"), and a paragraph's lines a line break sets apart are already one. In a numbered poem a
 * line runs on into the next that opens in a small letter, across a stanza's break too, and into
 * the next of its stanza that opens with a capital; never a line that stands apart
 * ({@link standsApart}: a title, a byline, a list's entry, a line a number still opens), nor a line
 * that ends at a colon into the next ({@link colonEnd}), nor across a speaker's change, the speech
 * closed in the line ({@link closesSpeech}) or the next line opening one ({@link
 * opensSpeech}). A
 * line that ends in a lone "a" ({@link endingA}) runs on only in a document that nowhere names the
 * letter "a" ({@link letterA}, {@link isKindedA}): in one that does, a phonics poem's "short a" may
 * end its line, the letter, and the line stays its own part, its "a" refused as broken off.
 *
 * @param root The document's root.
 * @param parts The parts, their spoken texts written, and the typed line number each opened with.
 * @returns The parts.
 */
export const verseJoined = (
  root: SourceElement,
  parts: readonly {
    readonly part: Omit<WalkedPart, "document">;
    readonly number: number | undefined;
  }[],
): readonly Omit<WalkedPart, "document">[] => {
  const paragraphs = paragraphsOf(root);
  const breaksBetween = breaksOf(paragraphs);
  const joins = parts.map(({ part }, at) => joinOf(breaksBetween, part, parts[at + 1]?.part));
  const typed = new Map<string, Map<number, number>>();
  for (const { part, number } of parts) {
    const line = lineOf(part);
    if (line !== undefined && number !== undefined) {
      typed.set(
        line.parent,
        (typed.get(line.parent) ?? new Map<number, number>()).set(line.place, number),
      );
    }
  }
  const poems = new Map<string, { readonly from: number; readonly to: number } | undefined>();
  const inPoem = (part: Omit<WalkedPart, "document">): boolean => {
    const line = lineOf(part);
    const parent = line === undefined ? undefined : paragraphs(line.parent);
    if (line === undefined || parent === undefined) {
      return false;
    }

    if (!poems.has(line.parent)) {
      poems.set(line.parent, poemOf(parent, typed.get(line.parent) ?? new Map()));
    }
    const poem = poems.get(line.parent);
    const at = parent.places.get(line.place) ?? -1;

    return poem !== undefined && at >= poem.from && at <= poem.to;
  };
  const lettered = parts.some(({ part }) => letterA.test(part.spoken) || isKindedA(part.spoken));
  const groups: Omit<WalkedPart, "document">[][] = [];
  for (const [at, { part }] of parts.entries()) {
    const previous = parts[at - 1]?.part;
    const group = groups.at(-1);
    if (
      group !== undefined &&
      previous !== undefined &&
      joins[at - 1] !== undefined &&
      inPoem(previous) &&
      inPoem(part) &&
      !standsApart(previous) &&
      !colonEnd.test(previous.spoken) &&
      !standsApart(part) &&
      !closesSpeech(previous.spoken) &&
      !opensSpeech.test(part.spoken) &&
      !(lettered && endingA.test(previous.spoken))
    ) {
      group.push(part);
    } else {
      groups.push([part]);
    }
  }

  return groups.flatMap(([first, ...rest]) =>
    first === undefined
      ? []
      : [
          rest.length === 0
            ? first
            : {
                ...first,
                spoken: [first, ...rest].map((each) => each.spoken).join("\n"),
                text: [first, ...rest].map((each) => each.text).join(" "),
              },
        ],
  );
};

/**
 * A path in a choice: the choice (a Simple Choice, a Simple Associable Choice, a Gap Text or a
 * Hottext or an Inline Choice), and the nearest interaction it is a choice of.
 */
const choicePath = regex.as<string, { names: { choice: string; interaction: string } }>(
  "^(?<choice>(?<interaction>.*/qti-[a-z-]+-interaction(?:\\[[0-9]+\\])?)/(?:.*/)?qti-(?:simple-choice|simple-associable-choice|gap-text|hottext|inline-choice)(?:\\[[0-9]+\\])?)(?:/.*)?$",
  "u",
);

/**
 * Anything in a script but a letter or a digit: the marks and the spaces a voice makes no sound
 * for, so a mark ("well-known", "Pip's") and a space ("every day") never set apart two choices a
 * voice says alike ("well known", "everyday").
 */
const unheard = regex("[^\\p{L}\\p{N}]+", "gu");

/**
 * Give what a voice makes heard of a part's spoken text: its script ({@link read}) in small
 * letters, its letters and digits alone ({@link unheard}); none where `read` refuses it.
 *
 * @param text The spoken text.
 * @param document The facts of the document it is read in.
 * @returns What is heard.
 */
const heardOf = (text: string, document: ReadDocument): string | undefined => {
  const said = read(text, document);

  return said.ok ? said.script.toLowerCase().replaceAll(unheard, "") : undefined;
};

/**
 * Give the interactions two of whose said choices are written apart and heard alike ({@link
 * heardOf}: "Pip's hat" and "Pips' hat", "Pip ran; Kit hid." and "Pip ran, Kit hid.", "well-known"
 * and "well known"), differing only by a mark, a space or a capital, what the interaction tests.
 * Said, such choices sound alike, a wrong one heard as the key; and a silence is only ever written
 * ({@link silences}: QTI 3.0.1 reads all text by default), so such an interaction is refused, not
 * silenced, until its choices are marked `data-qti-suppress-tts` (READ-ALOUD ruling (a)): choices
 * so marked are no parts, and their interaction says its prompt alone; an Inline Choice
 * Interaction's options, each a part of its own, are compared so too. Choices written alike
 * ("Pip's hat", "Pip's hat") are one recording, and said.
 *
 * @param parts The document's parts, their spoken texts written.
 * @returns The interactions' paths.
 */
const alikeChoices = (root: SourceElement, parts: readonly WalkedPart[]): readonly string[] => {
  const choices = new Map<string, { interaction: string; written: string[] }>();
  for (const part of parts) {
    const choice = choicePath.exec(part.path);
    if (choice === null) {
      continue;
    }
    const each = choices.get(choice.groups.choice) ?? {
      interaction: choice.groups.interaction,
      written: [],
    };
    each.written.push(part.spoken);
    choices.set(choice.groups.choice, each);
  }
  const byInteraction = new Map<string, Compared[]>();
  for (const [path, { interaction, written }] of choices) {
    const element = chainTo(root, path)?.at(-1)?.[0];
    const each = byInteraction.get(interaction) ?? [];
    each.push({ source: element === undefined ? path : unspokenOf(element), spoken: written });
    byInteraction.set(interaction, each);
  }

  return [...byInteraction].flatMap(([interaction, written]) =>
    isHeardAlike(written, parts[0]?.document ?? documentOf([])) ? [interaction] : [],
  );
};

/**
 * A choice as two choices are compared: its parts' spoken texts, and what it shows beyond its words
 * ({@link unspokenOf}).
 */
interface Compared {
  readonly source: string;
  readonly spoken: readonly string[];
}

/**
 * The attributes a page's renderer draws what an element shows from, no word of the document
 * writing it, each with what it draws: `src`, an image's picture (plate's own `img`), and
 * `data-latex`, a formula's words (Alpha's renderer, the one attribute
 * `#plate/alpha/speech-drawn.ts` refuses as words no reading holds). The one list of them: the
 * choices' compare ({@link unspokenOf}) and the refusal of drawn words read it, and no other
 * attribute (an `id`, a `class`, a `data-id`, a `data-testid`, a `data-mark`) draws anything.
 */
export const drawnFrom: ReadonlyMap<string, "picture" | "words"> = new Map([
  ["src", "picture"],
  ["data-latex", "words"],
]);

/**
 * The attributes of a MathML element that change nothing a formula draws: an `id`, a `class` and a
 * `style` a page's stylesheet keys on, its `display` (a block's or a line's place), and the
 * `alttext` its words are said from, compared as words.
 */
const undrawnMath: ReadonlySet<string> = new Set(["id", "class", "style", "display", "alttext"]);

/**
 * Write a MathML element as a renderer draws it: its name, the attributes that draw
 * ({@link undrawnMath} left out, and every namespace's declaration), and its children, an `mrow`'s
 * children in its place (a row groups, and draws nothing of its own), white space between elements
 * left out and each text trimmed.
 *
 * @param element The element.
 * @returns It, written.
 */
const mathWritten = (element: SourceElement): string => {
  const children = element.children
    .map((child) =>
      child.kind === "element"
        ? mathWritten(child)
        : child.kind === "text"
          ? child.text.trim()
          : "",
    )
    .join("");
  if (element.local === "mrow") {
    return children;
  }

  const attributes = element.attributes
    .filter((attribute) => attribute.namespace === "" && !undrawnMath.has(attribute.local))
    .map((attribute) => ` ${attribute.local}=${JSON.stringify(attribute.value)}`)
    .join("");

  return `<${element.local}${attributes}>${children}</${element.local}>`;
};

/**
 * Whether an element shows words: text of its own, or in an element it holds.
 *
 * @param element The element.
 * @returns Whether it does.
 */
const showsWords = (element: SourceElement): boolean =>
  element.children.some((child) =>
    child.kind === "text"
      ? child.text.trim() !== ""
      : child.kind === "element" && (isFormula(child) || showsWords(child)),
  );

/**
 * Give what a choice shows beyond the words its parts say, what a renderer draws and no word
 * writes, as it draws it: a MathML formula ({@link mathWritten}), and, of an element that shows no
 * words, the attributes it is drawn from ({@link drawnFrom}: an image's `src`, a `data-latex`),
 * exactly. Nothing else: an element that shows words adds nothing of its own, its words said by its
 * parts, and any other attribute draws nothing ("Pip's hat" and "<em>Pips'</em> hat", or
 * `<span id="w1">` and `<span id="w2">` around them, or one picture with a `data-testid` and one
 * without, are heard alike). Two choices that show different maths ("5/8" and "3/8" drawn from a
 * `data-latex`, a formula with no `alttext`) or different pictures are never heard alike by their
 * words around it ("of the loaf"), blank where the maths stands; one formula a block and one in its
 * line, or one grouped by a row and one not, are the same maths.
 *
 * @param element The choice, or an element in it.
 * @returns What it shows beyond its words.
 */
const unspokenOf = (element: SourceElement): string =>
  element.children
    .map((child) => {
      if (child.kind !== "element") {
        return "";
      }
      if (child.namespace === mathmlNamespace) {
        return mathWritten(child);
      }
      const drawn = showsWords(child)
        ? ""
        : child.attributes
            .filter((attribute) => attribute.namespace === "" && drawnFrom.has(attribute.local))
            .map((attribute) => `<${attribute.local}=${JSON.stringify(attribute.value)}>`)
            .join("");

      return `${drawn}${unspokenOf(child)}`;
    })
    .join("");

/**
 * Tell whether two of an interaction's choices are written apart and heard alike: their parts'
 * spoken texts heard alike ({@link heardOf}) and what they show beyond their words the same ({@link
 * unspokenOf}), the words in small letters, their letters and digits alone, and what they show
 * exactly; a choice `read` refuses
 * compares with none. A choice is written as its spoken texts without a stated reading's marks
 * (`unmarkedOf`), which only tell `read` where it may lift a refusal, so a choice that holds a
 * stated reading and one the page writes alike are one writing. Any two so alike refuse the
 * interaction whole, every choice of it, as READ-ALOUD rules: a voice that cannot tell two choices
 * apart cannot say the set, and content silences the set whole.
 *
 * @param choices The choices.
 * @param document The facts of the document their texts are read in, the document of the
 *   interaction's parts ({@link alikeChoices}).
 * @returns Whether two are.
 */
const isHeardAlike = (choices: readonly Compared[], document: ReadDocument): boolean => {
  const writings = new Map<string, Set<string>>();
  for (const { source, spoken } of choices) {
    const heard = spoken.map((text) => heardOf(text, document));
    if (heard.every((each) => each !== undefined)) {
      const sound = `${heard.join("\n")}\u0000${source}`;
      writings.set(sound, (writings.get(sound) ?? new Set()).add(unmarkedOf(spoken.join("\n"))));
    }
  }

  return [...writings.values()].some((written) => written.size > 1);
};

/**
 * The word that makes a document about ratios ("Which ratio compares …", "the ratios").
 */
const ratioWord = regex("\\bratios?\\b", "iu");

/**
 * The words that make a document about the clock, where a pair of digits after a colon is a time's
 * minutes ("11:30 a.m.", "at noon", "What time …"), in any case: a meridiem, "o'clock", "clock",
 * "noon", "midnight", "time", "times" (which may be a product's word, and keeps the time reading,
 * as main reads it), "timetable", "schedule", "hour" and "minute".
 */
const clockWord = regex.as(
  "(?:\\b(?:o['’]clock|clock|clocks|noon|midnight|times?|timetable|schedule|hours?|minutes?)\\b|[0-9]\\s*[AaPp]\\.?\\s*[Mm]\\b\\.?)",
  "iu",
);

/**
 * A pair of numbers a colon joins written as a clock's ("11:14"): one or two digits, then exactly
 * two, no digit, colon or point beside them; never a whole hour's ("12:00", no ratio's).
 */
const clockShaped = regex.as<string, { names: { left: string; right: string } }>(
  "(?<![0-9:.,])(?<left>[0-9]{1,2}):(?<right>(?!00)[0-9]{2})(?![0-9:])",
  "gu",
);

/**
 * Tell whether a document's choices may be ratios: a part asks which or what ratio ("Which ratio
 * compares …", "What is the ratio …"; {@link ratioAsked}; "When does the ratio reach …" asks a time)
 * and none holds a clock's word or a meridiem ({@link clockWord}), so a pair standing alone as a
 * part ("11:14", a choice under "Which ratio …") is a ratio, and never a time's answer.
 *
 * @param parts The document's parts.
 * @returns Whether they may.
 */
const isRatioDocument = (parts: readonly Omit<WalkedPart, "document" | "spoken">[]): boolean =>
  parts.some((part) => ratioAsked.test(part.text)) &&
  !parts.some((part) => clockWord.test(part.text));

/**
 * A part that is a pair alone, a choice's or a cell's ("11:14", "3:05."); the end of a sentence;
 * a name's capitalized word right before a pair ("John 3:16"); the words a ratio's value follows
 * ("is", "was", "equals", "approximately", "=", the word "ratio", "form of"); and a question that
 * asks for a ratio ("Which ratio", "What is the ratio").
 */
const pairAlone = regex("^\\s*[0-9]{1,2}:(?!00)[0-9]{2}[.]?\\s*$", "u");
const sentenceStart = regex("[.?!]\\s", "gu");
const nameBefore = regex("[A-Z][a-z]+\\s+$", "u");
const ratioWords = regex.as("\\bratios?\\b", "giu");
const ratioLink = regex.as("(?:\\b(?:is|was|are|were|equals|approximately|form\\s+of)\\b|=)", "iu");
const linkModifier = regex.as(
  "^\\s*(?:(?:approximately|about|nearly|exactly)\\s*|(?:the\\s+)?(?:simplest|lowest)\\s+form\\s+of\\s*|(?:equivalent|equal)\\s+to\\s*)?$",
  "iu",
);
const manyLink = regex.as("^(?:are|were)$", "iu");
const ratioHead = regex.as(
  "^\\s*(?:$|[,=]|(?:of|for|between|in|from|is|was|are|were|equals|approximately|about)\\b)",
  "iu",
);
const clockAfter = regex.as(
  "^[^,;.?!]*?(?:^\\s*[AaPp]\\.?\\s*[Mm]\\b|\\b(?:o['’]clock|noon|midnight)\\b)",
  "iu",
);
const listJoin = regex.as("^(?:\\s*,\\s*(?:(?:and|or)\\s+)?|\\s+(?:and|or)\\s+)$", "iu");
const ratioAsked = regex.as("\\b(?:which|what)\\s+(?:[a-z]+\\s+){0,3}?ratios?\\b", "iu");

/**
 * Tell whether a pair written as a clock's is a ratio where it stands, in any document, and whether
 * a list may follow it (plural, "ratios" or "are" or "were": "many"; else "one"). The naming must
 * head its subject ({@link ratioHead}: "ratio" before "of", "for", "between", "in", "from", a link,
 * a comma or the pair; "The ratio quiz is 10:45 tomorrow." names a quiz, and keeps its time); then
 * the pair stands right after the ratio's own link, the first ({@link ratioLink}: "is", "was",
 * "are", "were", "equals", "approximately", "=", "form of"; a modifier may follow it, "is
 * approximately 2:60", "is the simplest form of 12:15", "is equivalent to 3:14") after the last
 * naming of a ratio before it in its sentence, or right after that naming itself ("The ratio of
 * boys to girls is 12:15.", "Ratio 11:14", "the simplest form of 12:15"), with no clock named
 * before it in its sentence ({@link clockWord}: "The ratio was set at noon, at 12:30", "The best
 * time to check the ratio is 8:15" keep their times) nor a meridiem, "o'clock", "noon" or
 * "midnight" after it in its clause ({@link clockAfter}: "The ratio test is 10:45 p.m.") and no
 * name's word but the ratio's own right before it ("John 3:16" is a verse). A link of a later
 * clause is no ratio's ("… ratio was 4:5, and her finish was 7:42" keeps its time), nor is any
 * other place ("… was measured at 9:15", "School starts at 8:15.").
 *
 * @param text The part's text.
 * @param at The pair's place.
 * @returns "one" or "many" where it is a ratio, or none.
 */
const ratioPlaceOf = (text: string, at: number): "one" | "many" | undefined => {
  const before = text.slice(0, at);
  const starts = [...before.matchAll(sentenceStart)].map((found) => found.index + found[0].length);
  const lead = before.slice(starts.at(-1) ?? 0);
  const naming = [...lead.matchAll(ratioWords)].at(-1);
  if (naming === undefined) {
    return undefined;
  }

  const rest = lead.slice(naming.index + naming[0].length);
  const link = ratioLink.exec(rest);
  const linked =
    ratioHead.test(rest) &&
    (rest.trim() === "" ||
      (link !== null && linkModifier.test(rest.slice(link.index + link[0].length))));
  const named = nameBefore.exec(lead)?.[0];

  const placed =
    linked &&
    (named === undefined || ratioWord.test(named)) &&
    !clockWord.test(lead) &&
    !clockAfter.test(text.slice(at).replace(clockShaped, ""));
  if (!placed) {
    return undefined;
  }

  const many = naming[0].toLowerCase().endsWith("s") || (link !== null && manyLink.test(link[0]));

  return many ? "many" : "one";
};

/**
 * Give a part's spoken text with each pair written as a clock's ({@link clockShaped}) that is a
 * ratio set apart around its colon ("11:14" "11 : 14"), the form `read` says as a ratio ("eleven to
 * fourteen"): one at a ratio's place ({@link ratioPlaceOf}) and each listed after it by a comma,
 * "and" or "or" after a plural one ({@link listJoin}: "The ratios are 3:14 and 12:15."; "The ratio
 * was 12:15, and 9:45 was …" keeps its time), or a part that is the pair
 * alone ({@link pairAlone}) where the document's choices may be ratios ({@link isRatioDocument}).
 * Every other text is kept.
 *
 * @param ratios Whether the document's choices may be ratios.
 * @param text Its spoken text so far.
 * @returns The text.
 */
const ratiosWritten = (ratios: boolean, text: string): string => {
  if (ratios && pairAlone.test(text)) {
    return text.replace(":", " : ");
  }

  let listed: number | undefined;

  return text.replaceAll(clockShaped, (whole: string, left: string, right: string, at: number) => {
    const inList = listed !== undefined && listJoin.test(text.slice(listed, at));
    const place = inList ? "many" : ratioPlaceOf(text, at);
    listed = place === "many" ? at + whole.length : undefined;

    return place === undefined ? whole : `${left} : ${right}`;
  });
};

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
  const { recordings } = recordedOf(document);
  const bare = walkOf(document, false, recordings);
  const walked = bare.stated
    ? keptOf(bare.parts, walkOf(document, true, recordings).parts)
    : bare.parts;
  const readings = readingsOf(document, walked, recordings);
  const voiced = readings.parts.filter((part): part is VoicedPart => part.reading === "voiced");
  const recorded = readings.parts.filter((part) => part.reading === "recorded");
  const inRecorded = (path: string): boolean =>
    recorded.some((part) => path === part.path || path.startsWith(`${part.path}/`));

  return {
    findings: [
      ...bare.findings.filter(
        (finding) => !(voiceOnly.has(finding.kind) && inRecorded(finding.path)),
      ),
      ...readings.findings,
      ...alikeChoices(document.root, voiced).map((path) => ({ kind: "alike" as const, path })),
    ],
    parts: readings.parts,
  };
};

/**
 * The findings that judge only text a computer voices, the English and Sayable laws' facts of how
 * a part's words are read: none stands inside a recorded part, whose words its recording says.
 */
const voiceOnly: ReadonlySet<Finding["kind"]> = new Set<Finding["kind"]>([
  "embed",
  "label",
  "lang",
  "math",
  "object",
  "option",
  "placeholder",
  "printed",
  "script",
  "slot",
]);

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
 * Give each part its reading ({@link saidOf}): a part that is exactly the said content of a portion
 * ({@link Portion}) is that portion's recording's (`RecordedPart`), the one part at or under the
 * portion's element and inside no part beside it; every other part is voiced (`VoicedPart`). A
 * portion that says more than one part, or stands inside a part said whole or a run of other
 * words, is a `portion` finding, and one inside another that claims the same part a `twice`
 * finding: its parts stay voiced, and the finding refuses the document. A portion silenced, or
 * never shown, says nothing and is no finding.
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
  for (const { element, path } of walk(document)) {
    elements.set(path, element);
    const parent = path.slice(0, Math.max(path.lastIndexOf("/"), 0));
    if (silences(element) || silenced.has(parent)) {
      silenced.add(path);
      continue;
    }

    const recording = recordingOf(element, { recordings });
    if (recording !== undefined) {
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
  const findings: Finding[] = [];
  const claimed = new Map<WalkedPart, Recording>();
  const doubled = new Set<WalkedPart>();
  for (const portion of portions) {
    const under = walked.filter(
      (part) => part.path === portion.path || part.path.startsWith(`${portion.path}/`),
    );
    const over = walked.filter((part) => holds(part, portion.path));
    const [only] = under;
    if (over.length > 0 || under.length > 1) {
      findings.push({ kind: "portion", path: portion.path });
    } else if (only !== undefined) {
      if (claimed.has(only)) {
        findings.push({ kind: "twice", path: portion.path });
        doubled.add(only);
      } else {
        claimed.set(only, portion.recording);
      }
    }
  }

  return {
    findings,
    parts: walked.map((part): SaidPart => {
      const recording = claimed.get(part);
      if (recording === undefined || doubled.has(part)) {
        return { ...part, reading: "voiced" };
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
 * One walk of a document ({@link saidOf}): its parts, the findings of its markup, and whether it
 * says a stated reading's alias.
 */
interface Walked {
  readonly findings: readonly Finding[];
  readonly parts: readonly WalkedPart[];
  readonly stated: boolean;
}

/**
 * Tell whether a part of the marked walk keeps its unmarked walk's part ({@link keptOf}): the same
 * part, path, run, end, host, identifier and language alike, its text and spoken text the same
 * once its stated readings' marks are taken off (`unmarkedOf`), and every mark its text holds held
 * by its spoken text too.
 *
 * @param part The unmarked walk's part.
 * @param other The marked walk's part in its place.
 * @returns Whether it keeps it.
 */
const isKept = (part: WalkedPart, other: WalkedPart | undefined): other is WalkedPart =>
  other !== undefined &&
  other.path === part.path &&
  other.run === part.run &&
  other.end === part.end &&
  other.host === part.host &&
  other.identifier === part.identifier &&
  other.lang === part.lang &&
  unmarkedOf(other.text) === part.text &&
  unmarkedOf(other.spoken) === part.spoken &&
  marksOf(other.text) === marksOf(other.spoken);

/**
 * Give a document's parts as said ({@link saidOf}): each part the unmarked walk's, its spoken text
 * the marked walk's where that keeps it ({@link isKept}), so `read` may lift its refusal at a
 * stated reading's words there; where the walks give as many parts, else every part the unmarked
 * walk's. Every part keeps the facts of the document the unmarked walk's spoken texts make
 * (`documentOf`).
 *
 * @param bare The unmarked walk's parts.
 * @param marked The marked walk's parts.
 * @returns The parts.
 */
const keptOf = (
  bare: readonly WalkedPart[],
  marked: readonly WalkedPart[],
): readonly WalkedPart[] =>
  bare.length === marked.length
    ? bare.map((part, at) => {
        const other = marked[at];

        return isKept(part, other) ? { ...part, spoken: other.spoken } : part;
      })
    : bare;

/**
 * Walk a document once ({@link saidOf}), its aliases marked or not.
 *
 * @param document The document's source.
 * @param marks Whether each alias said is marked ({@link statedTextOf}).
 * @param recordings The recording of each catalog that holds one, by its id ({@link recordedOf}).
 * @returns Its said parts, the findings of its markup, and whether it says an alias.
 */
const walkOf = (
  document: SourceDocument,
  marks: boolean,
  recordings: ReadonlyMap<string, Recording>,
): Walked => {
  const { root } = document;
  const gathered: Gathered = {
    drawn: new Set(),
    figures: new Map(),
    findings: [],
    marks,
    optioned: new Set(),
    parts: [],
    recordings,
    root,
    scripts: [],
    stated: new Set(),
    unsettled: new Set(),
  };
  if (!silences(root)) {
    gatherRoots(root, stepName(root), langOf(root), gathered);
  }

  const counted = paragraphNumbersOf(gathered.parts);
  const verse = verseNumbersOf(gathered.parts, counted, lineNumbersOf(gathered.parts));
  const numbers = verse.size === 0 && isStepped(counted) ? new Set<number>() : counted;
  const ratios = isRatioDocument(gathered.parts);
  const written = gathered.parts.map((part) =>
    paragraphsWritten({ ...part, text: gathered.figures.get(part) ?? part.text }, numbers),
  );
  const spokens = gathered.parts.map((part, at) =>
    unnumbered(part, verse, written[at] ?? part.text),
  );
  const joined = verseJoined(
    root,
    gathered.parts.map((part, at) => {
      const taken = spokens[at] === written[at] ? null : numberedLine.exec(written[at] ?? "");

      return {
        number: taken === null ? undefined : Number(taken.groups.number),
        part: { ...part, spoken: ratiosWritten(ratios, spokens[at] ?? part.text) },
      };
    }),
  );
  const facts = documentOf(joined.map((part) => part.spoken));
  const parts = joined.map((part) => ({ ...part, document: facts }));

  return { findings: gathered.findings, parts, stated: gathered.stated.size > 0 };
};
