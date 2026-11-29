/**
 * The closed vocabulary specimen's read-aloud placement suite (`read-aloud-placement.test.ts`)
 * builds its synthetic items from, the domain itself, never cases a person chose: one body that
 * holds every position a body may reference a catalog at, in document order, each a slot that
 * references the item's one catalog or not, with the place a control stands for it.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * Where a position's control stands: before its probe, after its probe's own content, beside its
 * interaction's prompt, inside its interaction elsewhere than beside the prompt, or nowhere.
 */
export type Place = "after" | "before" | "none" | "prompt" | "within";

/**
 * One position of the body: its name, which names its slot and, for one placed `before` or
 * `after`, its probe, the element carrying `data-probe` set to it; for one placed `prompt` or
 * `within`, its interaction's root carries the probe named `of`. And where its control stands.
 */
export interface Position {
  readonly name: string;
  readonly of?: string;
  readonly place: Place;
}

/**
 * The positions, in document order, the domain itself: the body proper (a block, a phrase, a list
 * item, a cell, a figure's caption, a definition's term, a label's words, a link's words), a
 * Choice's root, prompt, prompt words, choice and choice words, a Gap Match's gap text and
 * sentence words, a Hot Text's passage words and hottext, a Match's and an Order's choice words,
 * an Inline Choice's choice, a Text Entry's root inside a sentence, and a Text Entry a formula
 * draws in its slot. Each states where a control stands for it by HTML's content models: `a`
 * admits no interactive descendant and a `label` labels the first control inside it; a
 * `figcaption` and a `dt` take nothing before them in their parent; a choice's content stands
 * inside its own control; an `option` admits only text; and a phrasing position, or a formula's
 * slot, admits nothing beside an interaction.
 */
export const positions = dictionary<Position>([
  { name: "stem", place: "before" },
  { name: "phrase", place: "after" },
  { name: "list", place: "after" },
  { name: "cell", place: "after" },
  { name: "figcaption", place: "after" },
  { name: "term", place: "after" },
  { name: "label", place: "none" },
  { name: "link", place: "none" },
  { name: "root", place: "before" },
  { name: "prompt", of: "root", place: "prompt" },
  { name: "prompt-word", place: "after" },
  { name: "choice", of: "root", place: "within" },
  { name: "choice-word", place: "none" },
  { name: "gap-text", of: "gap-match", place: "within" },
  { name: "sentence", place: "after" },
  { name: "passage", place: "after" },
  { name: "hottext", of: "hot-text", place: "within" },
  { name: "match-word", place: "none" },
  { name: "order-word", place: "none" },
  { name: "inline", place: "none" },
  { name: "inline-root", place: "none" },
  { name: "slotted", place: "none" },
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
].join("");

/**
 * Write the body, each position's slot as the given reference writes it: the catalog's
 * `data-catalog-idref`, or nothing.
 *
 * @param at The attribute text a position's slot holds, by its name.
 * @returns The body's XML.
 */
export const bodyOf = (at: (name: string) => string): string =>
  [
    `<div data-probe="stem" ${at("stem")}><p>Read the words.</p></div>`,
    `<p>Put <span data-probe="phrase" ${at("phrase")}>this</span> here.</p>`,
    `<ul><li data-probe="list" ${at("list")}>One word</li><li>Two</li></ul>`,
    `<table><tbody><tr><td>Row <span data-probe="cell" ${at("cell")}>word</span></td></tr></tbody></table>`,
    `<figure><figcaption data-probe="figcaption" ${at("figcaption")}>A caption</figcaption><p>The figure.</p></figure>`,
    `<dl><dt data-probe="term" ${at("term")}>Word</dt><dd>What it means.</dd></dl>`,
    `<p><label><span data-probe="label" ${at("label")}>Name</span></label></p>`,
    `<p>See <a href="#top"><span data-probe="link" ${at("link")}>more</span></a>.</p>`,
    `<qti-choice-interaction data-probe="root" ${at("root")} response-identifier="R-choice" max-choices="1"><qti-prompt ${at("prompt")}><p>Pick <span data-probe="prompt-word" ${at("prompt-word")}>one</span>.</p></qti-prompt><qti-simple-choice identifier="A" ${at("choice")}>red</qti-simple-choice><qti-simple-choice identifier="B"><span data-probe="choice-word" ${at("choice-word")}>blue</span></qti-simple-choice></qti-choice-interaction>`,
    `<qti-gap-match-interaction data-probe="gap-match" response-identifier="R-gap" max-associations="1"><qti-gap-text identifier="J" match-max="1" ${at("gap-text")}>3</qti-gap-text><p><span data-probe="sentence" ${at("sentence")}>least</span> <qti-gap identifier="K"/> most</p></qti-gap-match-interaction>`,
    `<qti-hottext-interaction data-probe="hot-text" response-identifier="R-hottext" max-choices="1"><p>Find <span data-probe="passage" ${at("passage")}>it</span> <qti-hottext identifier="N" ${at("hottext")}>here</qti-hottext>.</p></qti-hottext-interaction>`,
    `<qti-match-interaction response-identifier="R-match" max-associations="1"><qti-simple-match-set><qti-simple-associable-choice identifier="Q" match-max="1"><span data-probe="match-word" ${at("match-word")}>cat</span></qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="S" match-max="1">pet</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
    `<qti-order-interaction response-identifier="R-order"><qti-simple-choice identifier="T"><span data-probe="order-word" ${at("order-word")}>first</span></qti-simple-choice><qti-simple-choice identifier="U">last</qti-simple-choice></qti-order-interaction>`,
    `<p>Pick <qti-inline-choice-interaction response-identifier="R-inline"><qti-inline-choice identifier="V" ${at("inline")}>red</qti-inline-choice><qti-inline-choice identifier="W">blue</qti-inline-choice></qti-inline-choice-interaction>.</p>`,
    `<p>Type <qti-text-entry-interaction response-identifier="R-entry" ${at("inline-root")}/>.</p>`,
    `<div><p>Fill <math xmlns="http://www.w3.org/1998/Math/MathML"><mn>2</mn><mo>+</mo><mspace xref="slot-entry"/></math></p><qti-text-entry-interaction id="slot-entry" response-identifier="R-slotted" ${at("slotted")}/></div>`,
  ].join("");
