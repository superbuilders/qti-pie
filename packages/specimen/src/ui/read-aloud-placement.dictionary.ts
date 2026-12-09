/**
 * The closed vocabulary specimen's read-aloud placement suite (`read-aloud-placement.test.ts`)
 * builds its synthetic item from, the domain itself, never cases a person chose: one body that
 * holds every kind of part a body says aloud, in document order, each with the place its control
 * stands, or none.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * Where a part's control stands: before its probe, after its probe's own content, after its
 * interaction's prompt, beside its words inside its interaction, or nowhere.
 */
export type Place = "after" | "before" | "beside" | "none" | "prompt";

/**
 * One part of the body: its name, the `data-probe` of the element that holds it (for one placed
 * `before`, `after` or `none`, `of` where another part's probe is that element), or of its
 * interaction's root (`of`, for one placed `prompt` or `beside`); for one placed `beside`, the
 * words it stands beside; and where its control stands. The parts placed `before` one element
 * stand in document order.
 */
export interface Part {
  readonly name: string;
  readonly of?: string;
  readonly place: Place;
  readonly words?: string;
}

/**
 * The parts, in document order, the domain itself. Every text the child is shown is said
 * (implementation guide 5.2.1: "any text or alternative text ... is by default expected to be read
 * aloud"), and each part has its one control where HTML's content models let one stand:
 *
 * - **before** a block of the body proper, among the controls right before it, at the top of what it
 *   reads, one for each of its parts in document order: a paragraph's words (whatever phrasing it
 *   holds, a `span`, a `label`, a link, an inline answer box, an Inline Choice, whose place its
 *   sentence says as a blank), each option of an Inline Choice it holds, a part of its own whose
 *   `option` admits only text (READ-ALOUD contract 67, as amended), after its sentence's, a
 *   figure's paragraph, a `details`, whose content shows only while it is open and whose `summary`
 *   a press opens, so no control stands inside it, and a Hotspot's picture's words, before the
 *   interaction;
 * - **after** the own content of an element whose parent fixes its place or that stands in a row (a
 *   list item, a cell, a figure's caption, a definition's term and its description), and of a
 *   sentence inside an interaction (a Gap Match's, a Hot Text's passage), as a slot's label holds
 *   its play icon;
 * - **prompt**: after an interaction's prompt;
 * - **beside** a choice's words, outside the choice's own control: a Choice's, a Gap Match's gap
 *   text, a Hot Text's hottext, a Match's choice and its target, an Order's choice, and a Hotspot's
 *   area by its `hotspot-label`;
 * - **none** for what the child is not shown, a hidden feedback block and a rubric block for the
 *   scorer, and for an interaction a formula draws in its slot, whose blank the formula's `alttext`
 *   says (MathML 3 section 2.2.1), so no part of the page stands where it is.
 */
export const parts = dictionary<Part>([
  { name: "stem", place: "before" },
  { name: "inline-root", place: "before" },
  { name: "slotted", place: "before" },
  { name: "slot-box", place: "none" },
  { name: "feedback-hidden", place: "none" },
  { name: "rubric-scorer", place: "none" },
  { name: "details", place: "before" },
  { name: "phrase", place: "before" },
  { name: "list", place: "after" },
  { name: "list-next", place: "after" },
  { name: "cell", place: "after" },
  { name: "figcaption", place: "after" },
  { name: "figure", place: "before" },
  { name: "term", place: "after" },
  { name: "definition", place: "after" },
  { name: "label", place: "before" },
  { name: "link", place: "before" },
  { name: "prompt", of: "choice-root", place: "prompt" },
  { name: "choice", of: "choice-root", place: "beside", words: "red" },
  { name: "choice-word", of: "choice-root", place: "beside", words: "blue" },
  { name: "gap-text", of: "gap-match", place: "beside", words: "three" },
  { name: "sentence", place: "after" },
  { name: "hottext", of: "hot-text", place: "beside", words: "here" },
  { name: "passage", place: "after" },
  { name: "match-word", of: "match", place: "beside", words: "cat" },
  { name: "match-target", of: "match", place: "beside", words: "pet" },
  { name: "order-word", of: "order", place: "beside", words: "first" },
  { name: "order-next", of: "order", place: "beside", words: "last" },
  { name: "inline", place: "before" },
  { name: "inline-option", of: "inline", place: "before" },
  { name: "inline-option-next", of: "inline", place: "before" },
  { name: "hotspot-prompt", of: "hotspot-root", place: "prompt" },
  { name: "hotspot-root", place: "before" },
  { name: "hotspot", of: "hotspot-root", place: "beside", words: "North" },
  { name: "hotspot-next", of: "hotspot-root", place: "beside", words: "South" },
]);

/**
 * A response declaration.
 *
 * @param response Its identifier.
 * @param cardinality Its cardinality.
 * @param baseType Its base type.
 * @returns Its XML.
 */
const declared = (response: string, cardinality: string, baseType: string): string =>
  `<qti-response-declaration identifier="${response}" cardinality="${cardinality}" base-type="${baseType}"/>`;

/**
 * The response declarations of the body's interactions.
 */
export const declarations = [
  declared("R-choice", "single", "identifier"),
  declared("R-gap", "multiple", "directedPair"),
  declared("R-hottext", "single", "identifier"),
  declared("R-match", "multiple", "directedPair"),
  declared("R-order", "ordered", "identifier"),
  declared("R-inline", "single", "identifier"),
  declared("R-entry", "single", "string"),
  declared("R-slotted", "single", "string"),
  declared("R-hotspot", "single", "identifier"),
  `<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>`,
].join("");

/**
 * The package path of the Hotspot's picture, which the configuration's `assets` must give.
 */
export const picture = "images/map.png";

/**
 * The body: every part of {@link parts}, its probe on the element that holds it or on its
 * interaction's root, and each part's element referencing a catalog of its own ({@link cards}),
 * whose recorded `spoken` card is the part's recording (implementation guide 5.2.8.3), since every
 * said part plays its card's file (plate's Carded law). Every text alternative in it is a real
 * one, so the QC level passes the item
 * and its page draws every control: the Hotspot's picture says what it shows ("A map of an
 * island"), since a kind word with nothing after it ("A map") is a placeholder by CONTRACT 50(2),
 * WCAG 2.2's F30, and one placeholder refuses the whole document (plate's `isPlaceholder`).
 *
 * @see {@link https://www.w3.org/WAI/WCAG22/Techniques/failures/F30 | WCAG 2.2 F30}
 */
export const body = [
  `<div><p data-probe="stem" data-catalog-idref="s1">Read the words.</p></div>`,
  `<p data-probe="inline-root" data-catalog-idref="s2">Type <qti-text-entry-interaction response-identifier="R-entry"/> here.</p>`,
  `<div data-probe="slot-box"><p data-probe="slotted" data-catalog-idref="s3">Fill <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="2 plus blank"><mn>2</mn><mo>+</mo><mspace xref="slot-entry"/></math></p><qti-text-entry-interaction id="slot-entry" response-identifier="R-slotted"/></div>`,
  `<qti-feedback-block outcome-identifier="FEEDBACK" identifier="seen" show-hide="show" data-catalog-idref="s4"><qti-content-body><p data-probe="feedback-hidden">A hint.</p></qti-content-body></qti-feedback-block>`,
  `<qti-rubric-block use="instructions" view="scorer"><qti-content-body><p data-probe="rubric-scorer">Score it.</p></qti-content-body></qti-rubric-block>`,
  `<div><details data-probe="details" data-catalog-idref="s5"><summary>More</summary><p>Inside.</p></details></div>`,
  `<p data-probe="phrase" data-catalog-idref="s6">Put <span>this</span> here.</p>`,
  `<ul><li data-probe="list" data-catalog-idref="s7">One word</li><li data-probe="list-next" data-catalog-idref="s8">Two</li></ul>`,
  `<table><tbody><tr><td data-probe="cell" data-catalog-idref="s9">Row word</td></tr></tbody></table>`,
  `<figure><figcaption data-probe="figcaption" data-catalog-idref="s10">A caption</figcaption><p data-probe="figure" data-catalog-idref="s11">The figure.</p></figure>`,
  `<dl><dt data-probe="term" data-catalog-idref="s12">Word</dt><dd data-probe="definition" data-catalog-idref="s13">What it means.</dd></dl>`,
  `<p data-probe="label" data-catalog-idref="s14"><label>Name</label></p>`,
  `<p data-probe="link" data-catalog-idref="s15">See <a href="#top">more</a>.</p>`,
  `<qti-choice-interaction data-probe="choice-root" response-identifier="R-choice" max-choices="1"><qti-prompt data-catalog-idref="s16"><p>Pick <span>one</span>.</p></qti-prompt><qti-simple-choice identifier="A" data-catalog-idref="s17">red</qti-simple-choice><qti-simple-choice identifier="B" data-catalog-idref="s18"><span>blue</span></qti-simple-choice></qti-choice-interaction>`,
  `<qti-gap-match-interaction data-probe="gap-match" response-identifier="R-gap" max-associations="1"><qti-gap-text identifier="J" match-max="1" data-catalog-idref="s19">three</qti-gap-text><p data-probe="sentence" data-catalog-idref="s20">The least <qti-gap identifier="K"/> is the most.</p></qti-gap-match-interaction>`,
  `<qti-hottext-interaction data-probe="hot-text" response-identifier="R-hottext" max-choices="1"><p data-probe="passage" data-catalog-idref="s21">Find it <qti-hottext identifier="N" data-catalog-idref="s22">here</qti-hottext>.</p></qti-hottext-interaction>`,
  `<qti-match-interaction data-probe="match" response-identifier="R-match" max-associations="1"><qti-simple-match-set><qti-simple-associable-choice identifier="Q" match-max="1" data-catalog-idref="s23"><span>cat</span></qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="S" match-max="1" data-catalog-idref="s24">pet</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
  `<qti-order-interaction data-probe="order" response-identifier="R-order"><qti-simple-choice identifier="T" data-catalog-idref="s25"><span>first</span></qti-simple-choice><qti-simple-choice identifier="U" data-catalog-idref="s26">last</qti-simple-choice></qti-order-interaction>`,
  `<p data-probe="inline" data-catalog-idref="s27">Pick <qti-inline-choice-interaction response-identifier="R-inline"><qti-inline-choice identifier="V" data-catalog-idref="s28">red</qti-inline-choice><qti-inline-choice identifier="W" data-catalog-idref="s29">blue</qti-inline-choice></qti-inline-choice-interaction> now.</p>`,
  `<qti-hotspot-interaction data-probe="hotspot-root" response-identifier="R-hotspot" max-choices="1"><qti-prompt data-catalog-idref="s30"><p>Tap one.</p></qti-prompt><object data-catalog-idref="s31" data="${picture}" type="image/png" width="100" height="100">A map of an island</object><qti-hotspot-choice data-catalog-idref="s32" identifier="H1" shape="circle" coords="50,50,10" hotspot-label="North"/><qti-hotspot-choice data-catalog-idref="s33" identifier="H2" shape="circle" coords="20,20,10" hotspot-label="South"/></qti-hotspot-interaction>`,
].join("");

/**
 * A part's recording's file name: the SHA-256 of its catalog's id and `.webm`, as a recording is
 * named by the digest of its bytes (spec reading `baked-audio-only`), the id standing for its
 * bytes.
 *
 * @param id The catalog's id.
 * @returns The file's name.
 */
const takeOf = (id: string): string =>
  `${createHash("sha256").update(id, "utf8").digest("hex")}.webm`;

/**
 * The ids of the catalogs the body's parts reference, one a part.
 */
const cardIds = Array.from({ length: 33 }, (_unused, at) => `s${String(at + 1)}`);

/**
 * Each part's recording's package path, by its catalog's id, which the configuration's `assets`
 * must give.
 */
export const recordings: readonly string[] = cardIds.map((id) => `media/${takeOf(id)}`);

/**
 * The item's `qti-catalog-info`: for each id of {@link cardIds}, a catalog of one recorded `spoken`
 * card naming its recording.
 */
export const cards = `<qti-catalog-info>${cardIds
  .map(
    (id) =>
      `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">media/${takeOf(id)}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  )
  .join("")}</qti-catalog-info>`;
