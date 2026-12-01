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
 * - Each run of text and phrasing content that stands among the children of any other element of a
 *   body (an item's `qti-item-body`, a stimulus's `qti-stimulus-body`, a modal feedback, a test's
 *   or a test part's `qti-rubric-block` for the candidate), from its first text or phrasing child
 *   to the next block child: a paragraph's content, a heading's, a list item's, a table cell's, a
 *   division's own text, an interaction's picture's words.
 *
 * A part's text is its content as the page shows it, whitespace collapsed: an image's `alt`, a
 * MathML `math`'s `alttext` (MathML 3 section 2.2.1, the text alternative a voice reads), an
 * inline answer box (a Text Entry, an Inline Choice Interaction) as the blank `__` the child sees,
 * an Inline Choice Interaction's blank followed by its options, an End Attempt as the `title` its
 * button shows, and a `data-ssml` substitution's alias in place of its span's text (section
 * 5.2.1.8; the alias is said verbatim, see `#plate/speech/qc.ts`). A choice inside a part's run (a
 * Hottext) is said in the run and on its own control. An Inline Choice's option and an End
 * Attempt's title are said in their run alone: no control can stand beside either, an option of a
 * `select` admitting only text and an End Attempt standing in its line among its words, so each is
 * a word of the sentence it stands in, said with it.
 *
 * **Language.** Each part's language is its nearest `xml:lang`, the element's own or an
 * ancestor's (XML 1.0 section 2.12: "The intent declared with xml:lang is considered to apply to
 * all attributes and content of the element where it is specified, unless overridden").
 *
 * @module
 */
import { regex } from "arkregex";
import { Result, Schema } from "effect";
import { candidateSees } from "#plate/content/rubric.ts";
import type { SourceChild, SourceDocument, SourceElement } from "#plate/document/source.ts";
import { mathmlNamespace, qtiNamespace, xmlNamespace } from "#plate/document/source.ts";
import { read } from "#plate/speech/read.ts";

/**
 * A part the page says: its element's path (the path `walk` gives, `#plate/document/source.ts`),
 * the run's place among its element's children where the part is a run (0 for a part that is its
 * element's whole content), its text as shown, and its language as written, none where no
 * `xml:lang` reaches it, and its element's `identifier` where the part is its element's whole
 * content and the element writes one (a choice's, a hotspot's), none for a run. `end` is the place
 * after the part's last child among its element's children, so a part is exactly the children
 * from `run` to before `end` (all of them for a part that is its element's whole content).
 */
export interface SaidPart {
  readonly end: number;
  readonly identifier: string | undefined;
  readonly lang: string | undefined;
  readonly path: string;
  readonly run: number;
  readonly text: string;
}

/**
 * Why a part cannot be said as written, each a fact the QC level refuses
 * (`#plate/speech/qc.ts`):
 *
 * - `hidden`: an element that writes `aria-hidden="true"` holds said text: silence is written once,
 *   by `data-qti-suppress-tts` (section 5.2.1.9 names `aria-hidden` the web's practice), so the two
 *   marks never disagree;
 * - `math`: a MathML `math` with no `alttext` stands in a said part, whose words nothing states;
 * - `script`: a `sup` other than digits alone, or a `sub` with text, stands in a said part: its
 *   markup carries what a voice must say (an exponent, an index), which flattening would lose;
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
 * - `alias`: a `data-ssml` substitution whose alias is not written as `{"sub":{"alias":"…"}}` with a
 *   nonempty alias.
 */
export interface Finding {
  /**
   * The second text's attribute, for a `label` finding.
   */
  readonly attribute?: string;
  readonly kind:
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
    | "whole";
  /**
   * The `xml:lang` an element inside a said part writes, for a `lang` finding.
   */
  readonly lang?: string;
  readonly path: string;
}

/**
 * The parts a document says and what keeps any of them from being said.
 */
export interface Said {
  readonly findings: readonly Finding[];
  readonly parts: readonly SaidPart[];
}

/**
 * The elements whose whole content is one part, blocks and all: the prompt and every choice a
 * child acts on beside which the page stands a control (information model sections 5.109 Prompt,
 * 5.132 SimpleChoice, 5.58 GapText, 5.56 GapImg, 5.65 HotText, 5.131 SimpleAssociableChoice), and
 * the two elements before which a control stands that no control may stand inside: HTML's
 * `details` (its content shows only while it is open, and a press on its `summary` opens it) and
 * a Portable Custom Interaction's `qti-interaction-markup` (information model 5.106.4: its module
 * renders it in its own frame). A part of their content apart from the whole would stand where no
 * control can, so none is. An Inline Choice is no part: its options are words of their run
 * ({@link optionsOf}).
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
 * Whether a child of a body element stands in a run: text, or a phrasing element (MathML `math`
 * among them).
 *
 * @param child The child.
 * @returns Whether it continues a run.
 */
const inRun = (child: SourceChild): boolean =>
  child.kind !== "element" ||
  (child.namespace === mathmlNamespace && child.local === "math") ||
  phrasing.has(qtiName(child) ?? "");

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
  readonly findings: Finding[];
  readonly parts: SaidPart[];
  readonly scripts: {
    readonly name: "sub" | "sup";
    readonly path: string;
    readonly shown: string;
  }[];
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
 * The options of an Inline Choice Interaction, each its `qti-inline-choice`'s text as shown, in
 * document order, none silenced or empty: what a child hears of the `select` its blank is, said in
 * the run the blank stands in, since an `option` admits only text and so no control of its own.
 *
 * @param interaction The Inline Choice Interaction.
 * @param reached Where it is reached.
 * @returns The options' texts.
 * @see https://html.spec.whatwg.org/multipage/form-elements.html#the-option-element
 */
const optionsOf = (interaction: SourceElement, reached: Reached): readonly string[] => {
  const steps = stepsOf(interaction);

  return interaction.children.flatMap((option) =>
    option.kind === "element" && qtiName(option) === "qti-inline-choice"
      ? [
          collapsed(
            runTextOf(
              option,
              `${reached.path}/${steps.get(option) ?? ""}`,
              reached.lang,
              reached.gathered,
              reached.hidden,
            ),
          ),
        ].filter((text) => text !== "")
      : [],
  );
};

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
 * What an authoring tool writes around a placeholder word: brackets or parentheses around it, an
 * article before it, a number, "for this question", "placeholder", a colon or a closing period
 * after it.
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
 * as "picture 1" and "0001"). An empty `alt` is none of these: it marks a decorative image, said as
 * nothing.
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
  const word = !text.includes(" ") || placeholderWords.has(bare);

  return (
    placeholderWords.has(bare) ||
    (word && (imageExtension.test(text) || pathSeparator.test(text))) ||
    programmingReference.some((reference) => reference.test(text))
  );
};

/**
 * The text a QTI element of a run shows in its own way, none for one whose text is its children's:
 * an image's `alt`, a line break's space, an inline answer box's blank, an Inline Choice
 * Interaction's followed by its options ({@link optionsOf}), an End Attempt's `title`, the words
 * its button shows; a printed variable is a finding.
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

  const id = attributeOf(child, "id")?.trim();
  if (wordlessBlanks.has(name) && id !== undefined && id !== "") {
    return ` ${boxMark}${id}${boxMark} `;
  }

  if (blanks.has(name)) {
    const options = name === "qti-inline-choice-interaction" ? optionsOf(child, reached) : [];

    return options.length === 0 ? ` ${blankShown} ` : ` ${blankShown}, ${options.join(", ")} `;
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
 * for its case and its sentence's end, so a digit or a sign `read` would turn into words, a
 * character it refuses, and whitespace other than the space it says (a tab, a line break, a
 * no-break space, which `read` refuses) make no alias. The one test of an alias: the Stated law
 * (`#plate/speech/qc.ts`) refuses exactly the aliases this rejects, and the walk says exactly the
 * ones it accepts.
 *
 * @param alias The alias as written.
 * @returns Whether it is words.
 */
export const isWords = (alias: string): boolean => {
  const said = read(alias);

  return said.ok && sameReading(said.script, alias) && !alias.includes("\u00A0");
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
 * options, which it may not hide.
 */
const wordlessBlanks: ReadonlySet<string> = new Set(["qti-text-entry-interaction", "qti-gap"]);

/**
 * Whether an element is a part of its own or the place of one the walk says apart from the words
 * around it: an interaction, an Inline Choice's options, a choice, a prompt, a hotspot, a feedback;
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

  if (saidInRun.has(qtiName(element) ?? "")) {
    addWhole(gathered, element, { lang, path }, alias);
  }

  return said(` ${alias} `);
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
  addPart(gathered, {
    end: element.children.length,
    identifier: attributeOf(element, "identifier"),
    lang,
    path,
    run: 0,
    text,
  });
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
 * The mark of a wordless answer box's place in a part's text, around its `id`, until the part is
 * whole ({@link slotsResolved}), U+0003, which no document's text holds.
 */
const boxMark = "\u0003";

/**
 * The mark of a formula's slot in a part's text, around the `id` its `mspace` names, until the
 * part is whole, U+0004, which no document's text holds.
 */
const slotMark = "\u0004";

/**
 * A wordless box's place.
 */
const boxPlace = regex("\u0003([^\u0003]*)\u0003", "gu");

/**
 * A formula's slot.
 */
const slotPlace = regex("\u0004([^\u0004]*)\u0004", "gu");

/**
 * Resolve each wordless answer box's place in a part's whole text: a box that a formula of the same
 * part draws in its slot
 * (an `mspace` whose `xref` names the box's `id`, MathML 3 section 3.2.7; plate's slots,
 * `#plate/content/math-slots.ts`) is said by that formula's `alttext` and says nothing where it is
 * written; any other is the blank `__` the child sees. A formula of another part, a feedback's, a
 * hidden template's, one under a stated reading or a silence, never says a box of this one.
 *
 * @param text The part's text with its places.
 * @returns The text as said.
 */
const slotsResolved = (text: string): string => {
  const slots = new Set([...text.matchAll(slotPlace)].map((slot) => slot[1]));

  return text
    .replaceAll(slotPlace, "")
    .replaceAll(boxPlace, (_place, id: string) => (slots.has(id) ? "" : blankShown));
};

/**
 * Resolve each superscript's and subscript's place in a part's whole text, by what stands before
 * it: digits raised, after a minus sign or not, after a digit, a letter standing alone or a closing
 * group are an exponent, written as the same digits raised (`5<sup>2</sup>` is `5²`,
 * `x<sup>2</sup>` is `x²`, `(x + 1)<sup>2</sup>` is `(x + 1)²`, `10<sup>−3</sup>` is `10⁻³`, which
 * `read` says as powers);
 * an ordinal's suffix raised after a digit is the suffix (`1<sup>st</sup>` is `1st`); any other
 * (a footnote's number after a word, a letter raised, every subscript) is a finding, whose words
 * only a stated reading can give, and stands as nothing.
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
    said += scriptSaid(gathered.scripts[Number(place[1])], said.trimEnd(), gathered);
  }

  return said + text.slice(from);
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
 * @returns Its text.
 */
const runTextOf = (
  child: SourceChild,
  path: string,
  lang: string | undefined,
  gathered: Gathered,
  hiddenAbove: boolean,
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

    return said(
      ` ${alt} ${xrefsIn(child)
        .map((id) => `${slotMark}${id}${slotMark}`)
        .join("")}`,
    );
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

  const leaf = leafTextOf(child, name, { gathered, hidden, lang: own, path, said });
  if (leaf !== undefined) {
    return said(leaf);
  }

  if (saidInRun.has(name)) {
    gatherWhole(child, path, own, gathered);
  }

  const steps = stepsOf(child);

  return said(
    child.children
      .map((grandchild) => {
        const text = runTextOf(
          grandchild,
          grandchild.kind === "element" ? `${path}/${steps.get(grandchild) ?? ""}` : path,
          own,
          gathered,
          hidden,
        );

        return inRun(grandchild) ? text : ` ${text} `;
      })
      .join(""),
  );
};

/**
 * Add a part, where its text says anything.
 *
 * @param gathered The walk's state.
 * @param part The part.
 */
const addPart = (gathered: Gathered, part: SaidPart): void => {
  const text = collapsed(
    feedbackChecked(
      scriptsResolved(slotsResolved(part.text), gathered),
      part.path,
      false,
      gathered,
    ),
  );
  if (text !== "") {
    gathered.parts.push({ ...part, text });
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
        return runTextOf(child, path, lang, gathered, false);
      }

      const childPath = `${path}/${steps.get(child) ?? ""}`;
      const said = runTextOf(child, childPath, lang, gathered, false);

      return inRun(child) ? said : ` ${said} `;
    })
    .join("");
  const own = collapsed(
    feedbackChecked(
      scriptsResolved(slotsResolved(text), gathered),
      path,
      wholeParts.has(qtiName(element) ?? ""),
      gathered,
    ),
  );
  if (own !== "") {
    gathered.parts.splice(at, 0, {
      end: element.children.length,
      identifier: attributeOf(element, "identifier"),
      lang,
      path,
      run: 0,
      text: own,
    });
  }
};

/**
 * Gather the parts among an element's children: each run of text and phrasing children one part,
 * by the place of its first child, and each block child's parts.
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
  let run: { at: number; end: number; start: number; text: string } | undefined;
  const close = (): void => {
    if (run === undefined) {
      return;
    }

    const parts = gathered.parts.length;
    addPart(gathered, {
      end: run.end,
      identifier: undefined,
      lang,
      path,
      run: run.start,
      text: run.text,
    });
    const added = gathered.parts.length > parts ? gathered.parts.pop() : undefined;
    if (added !== undefined) {
      gathered.parts.splice(run.at, 0, added);
    }
    run = undefined;
  };
  for (const [index, child] of element.children.entries()) {
    const childPath = child.kind === "element" ? `${path}/${steps.get(child) ?? ""}` : path;
    if (
      inRun(child) &&
      !(
        child.kind === "element" &&
        !inlineConditionals.has(qtiName(child) ?? "") &&
        (feedbacks.has(qtiName(child) ?? "") ||
          (wholeParts.has(qtiName(child) ?? "") && !saidInRun.has(qtiName(child) ?? "")))
      )
    ) {
      run ??= { at: gathered.parts.length, end: index, start: index, text: "" };
      run.end = index + 1;
      run.text += runTextOf(child, childPath, lang, gathered, false);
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
    if (element.namespace === mathmlNamespace && element.local === "math") {
      gatherWithin({ ...element, children: [element] }, path, lang, gathered);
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
 * The `xref`s of a formula's `mspace`s, none under a silenced element of it.
 *
 * @param element The formula, or an element of it.
 * @returns Their ids.
 */
const xrefsIn = (element: SourceElement): readonly string[] =>
  element.children.flatMap((child) => {
    if (child.kind !== "element" || silences(child)) {
      return [];
    }

    const xref = attributeOf(child, "xref");

    return [
      ...(child.local === "mspace" && xref !== undefined ? [xref.trim()] : []),
      ...xrefsIn(child),
    ];
  });

/**
 * The parts a document says, in document order, and the findings that keep any from being said.
 * An item's, a stimulus's and a test's alike: the parts of its body, its modal feedback, its
 * stimulus body, and its own and its parts' rubric blocks for the candidate.
 *
 * @param document The document's source.
 * @returns Its said parts and findings.
 */
export const saidOf = (document: SourceDocument): Said => {
  const { root } = document;
  const gathered: Gathered = { findings: [], parts: [], scripts: [] };
  if (!silences(root)) {
    gatherRoots(root, stepName(root), langOf(root), gathered);
  }

  return gathered;
};
