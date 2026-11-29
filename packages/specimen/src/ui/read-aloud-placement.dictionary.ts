/**
 * The closed vocabulary specimen's read-aloud placement suite (`read-aloud-placement.test.ts`)
 * builds its synthetic items from, the domain itself, never cases a person chose: every position a
 * body may reference a catalog at, with the place a control stands for it.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * Where a position's control stands: before the probe, after its own content, within the
 * interaction the probe is the root of, or nowhere.
 */
export type Place = "after" | "before" | "none" | "within";

/**
 * One position a body may reference a catalog at: its name, the response declaration its
 * interaction binds, none for a body block, its body XML referencing the catalog given, its probe
 * carrying `data-probe` set to its name, and where its control stands.
 */
export interface Position {
  readonly body: (reference: string) => string;
  readonly declaration: string;
  readonly name: string;
  readonly place: Place;
}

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
 * The positions a body may reference a catalog at, in the body's order, the domain itself: the
 * body proper (a block, a phrase, a list item, a cell, a link), and an interaction's root, its
 * prompt and the words in it, a choice and the words in its content, a Gap Match's sentence and
 * gap text, a Hot Text's passage and hottext, a Match's and an Order's choice content, and an
 * Inline Choice's choice. Each states where a control stands for it by HTML's content models: `a`
 * admits no interactive descendant, a choice's content stands inside its own control, and an
 * `option` admits only text.
 */
export const positions = dictionary<Position>([
  {
    body: (reference) => `<div data-probe="stem" ${reference}><p>Read the words.</p></div>`,
    declaration: "",
    name: "stem",
    place: "before",
  },
  {
    body: (reference) => `<p>Put <span data-probe="phrase" ${reference}>this</span> here.</p>`,
    declaration: "",
    name: "phrase",
    place: "after",
  },
  {
    body: (reference) => `<ul><li data-probe="list" ${reference}>One word</li><li>Two</li></ul>`,
    declaration: "",
    name: "list",
    place: "after",
  },
  {
    body: (reference) =>
      `<table><tbody><tr><td>Row <span data-probe="cell" ${reference}>word</span></td></tr></tbody></table>`,
    declaration: "",
    name: "cell",
    place: "after",
  },
  {
    body: (reference) =>
      `<p>See <a href="#top"><span data-probe="link" ${reference}>more</span></a>.</p>`,
    declaration: "",
    name: "link",
    place: "none",
  },
  {
    body: (reference) =>
      `<qti-choice-interaction data-probe="prompt" response-identifier="R-prompt" max-choices="1"><qti-prompt ${reference}><p>Pick one.</p></qti-prompt><qti-simple-choice identifier="A">red</qti-simple-choice><qti-simple-choice identifier="B">blue</qti-simple-choice></qti-choice-interaction>`,
    declaration: declared("R-prompt", "single", "identifier"),
    name: "prompt",
    place: "within",
  },
  {
    body: (reference) =>
      `<qti-choice-interaction response-identifier="R-prompt-word" max-choices="1"><qti-prompt><p>Pick <span data-probe="prompt-word" ${reference}>one</span>.</p></qti-prompt><qti-simple-choice identifier="C">red</qti-simple-choice><qti-simple-choice identifier="D">blue</qti-simple-choice></qti-choice-interaction>`,
    declaration: declared("R-prompt-word", "single", "identifier"),
    name: "prompt-word",
    place: "after",
  },
  {
    body: (reference) =>
      `<qti-choice-interaction data-probe="choice" response-identifier="R-choice" max-choices="1"><qti-simple-choice identifier="E" ${reference}>red</qti-simple-choice><qti-simple-choice identifier="F">blue</qti-simple-choice></qti-choice-interaction>`,
    declaration: declared("R-choice", "single", "identifier"),
    name: "choice",
    place: "within",
  },
  {
    body: (reference) =>
      `<qti-choice-interaction response-identifier="R-choice-word" max-choices="1"><qti-simple-choice identifier="G"><span data-probe="choice-word" ${reference}>red</span></qti-simple-choice><qti-simple-choice identifier="H">blue</qti-simple-choice></qti-choice-interaction>`,
    declaration: declared("R-choice-word", "single", "identifier"),
    name: "choice-word",
    place: "none",
  },
  {
    body: (reference) =>
      `<qti-gap-match-interaction response-identifier="R-sentence" max-associations="1"><qti-gap-text identifier="J" match-max="1">3</qti-gap-text><p><span data-probe="sentence" ${reference}>least</span> <qti-gap identifier="K"/> most</p></qti-gap-match-interaction>`,
    declaration: declared("R-sentence", "multiple", "directedPair"),
    name: "sentence",
    place: "after",
  },
  {
    body: (reference) =>
      `<qti-gap-match-interaction data-probe="gap-text" response-identifier="R-gap-text" max-associations="1"><qti-gap-text identifier="L" match-max="1" ${reference}>3</qti-gap-text><p>least <qti-gap identifier="M"/> most</p></qti-gap-match-interaction>`,
    declaration: declared("R-gap-text", "multiple", "directedPair"),
    name: "gap-text",
    place: "within",
  },
  {
    body: (reference) =>
      `<qti-hottext-interaction response-identifier="R-passage" max-choices="1"><p>Find <span data-probe="passage" ${reference}>it</span> <qti-hottext identifier="N">here</qti-hottext>.</p></qti-hottext-interaction>`,
    declaration: declared("R-passage", "single", "identifier"),
    name: "passage",
    place: "after",
  },
  {
    body: (reference) =>
      `<qti-hottext-interaction data-probe="hottext" response-identifier="R-hottext" max-choices="1"><p>Find <qti-hottext identifier="P" ${reference}>here</qti-hottext>.</p></qti-hottext-interaction>`,
    declaration: declared("R-hottext", "single", "identifier"),
    name: "hottext",
    place: "within",
  },
  {
    body: (reference) =>
      `<qti-match-interaction response-identifier="R-match" max-associations="1"><qti-simple-match-set><qti-simple-associable-choice identifier="Q" match-max="1"><span data-probe="match-word" ${reference}>cat</span></qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="S" match-max="1">pet</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
    declaration: declared("R-match", "multiple", "directedPair"),
    name: "match-word",
    place: "none",
  },
  {
    body: (reference) =>
      `<qti-order-interaction response-identifier="R-order"><qti-simple-choice identifier="T"><span data-probe="order-word" ${reference}>first</span></qti-simple-choice><qti-simple-choice identifier="U">last</qti-simple-choice></qti-order-interaction>`,
    declaration: declared("R-order", "ordered", "identifier"),
    name: "order-word",
    place: "none",
  },
  {
    body: (reference) =>
      `<p>Pick <qti-inline-choice-interaction response-identifier="R-inline"><qti-inline-choice identifier="V" ${reference}>red</qti-inline-choice><qti-inline-choice identifier="W">blue</qti-inline-choice></qti-inline-choice-interaction>.</p>`,
    declaration: declared("R-inline", "single", "identifier"),
    name: "inline",
    place: "none",
  },
  {
    body: (reference) =>
      `<qti-choice-interaction data-probe="root" ${reference} response-identifier="R-root" max-choices="1"><qti-simple-choice identifier="X">red</qti-simple-choice><qti-simple-choice identifier="Y">blue</qti-simple-choice></qti-choice-interaction>`,
    declaration: declared("R-root", "single", "identifier"),
    name: "root",
    place: "before",
  },
]);
