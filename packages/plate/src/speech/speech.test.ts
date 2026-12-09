/**
 * The read-aloud QC level and the publish law (`#plate/speech/qc.ts`, `#plate/speech/voiced.ts`),
 * held over synthetic items written apart from the code: a clean item, and one construct placed
 * into it at a time and two at a time, every pair of a table of constructs, each with the laws QTI
 * 3.0.1 and this profile say it breaks, transcribed here as the oracle:
 *
 * - Implementation guide 5.2.1: every text and alternative text is said by default;
 * - 5.2.1.9: `data-qti-suppress-tts` `computer-read-aloud` and `all` silence, `screen-reader` does
 *   not; any other value is outside the shared vocabulary; `aria-hidden` agrees with it;
 * - 5.2.1.8: the stated reading is `data-ssml` `{"sub":{"alias":…}}`, its alias words;
 * - XML 1.0 2.12: `xml:lang` reaches all content of its element;
 * - The profile's dialect list (CONTRACT 24): catalog cards for speech, SSML elements, other
 *   `data-ssml` operations, `data-tts-*`, `data-audio-*`, `delivery-mode`, `tts-audio` ids;
 * - 5.2.8.3: a catalog's `spoken` card whose `qti-card-entry` for `computer-read-aloud` holds audio
 *   files is a prerecorded "alternative to the written text provided in the default content", and
 *   Bjorn's ruling of 2026-12-09 (spec reading `read-aloud-recorded-cards`): a recorded card is
 *   accepted, played as the part it reads, and only computer-voiced text is held to the English and
 *   Sayable laws.
 *
 * Every item here is invented but the Elara item of plate's fixtures
 * (`fixtures/read-aloud/items/recorded-card.xml`), copied from AlphaTest's math mastery gate, whose
 * stem is a recorded spoken card.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect, Option, Result } from "effect";
import { readSource } from "#plate/document/read.ts";
import type { SourceDocument } from "#plate/document/source.ts";
import { speechFactsOf } from "#plate/speech/facts.ts";
import { speechKey, speechKeyOfDigest } from "#plate/speech/key.ts";
import type { SpeechKey } from "#plate/speech/key.ts";
import vectors from "#plate/speech/key.vectors.json" with { type: "json" };
import { manifestRefusals, qcOf } from "#plate/speech/qc.ts";
import type { Refusal } from "#plate/speech/qc.ts";
import { read, STATED_CLOSE, STATED_OPEN, unmarkedOf } from "#plate/speech/read.ts";
import { isPlaceholder, saidOf as saidOfAny, verseJoined, voicedOf } from "#plate/speech/said.ts";
import { poem as poemOf } from "#plate/test/counted.ts";
import { blockGrowth, blockGrowthLimit } from "#plate/test/growth.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";
import { saidSentences, speechRefusals, voiced, voicedSentencesOf } from "#plate/speech/voiced.ts";

/**
 * The root's `xml:lang` of an item in American English.
 */
const english = ' xml:lang="en-US"';

/**
 * The UTF-8 encoder of the items' text.
 */
const utf8 = new TextEncoder();

/**
 * An item of QTI 3.0.1 around a body, its root's `xml:lang` as given.
 *
 * @param body The item body's content.
 * @param lang The root's `xml:lang` attribute, written whole, or "" for none.
 * @param catalog A `qti-catalog-info` after the body, or "" for none.
 * @returns The item's XML.
 */
const itemOf = (body: string, lang: string, catalog: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="a" title="A" adaptive="false" time-dependent="false"${lang}>` +
  '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>' +
  `<qti-item-body>${body}</qti-item-body>${catalog}</qti-assessment-item>`;

/**
 * Read an item's XML into plate's source view.
 *
 * @param xml The item's XML.
 * @returns Its source.
 */
const sourceOf = (xml: string): Effect.Effect<SourceDocument> =>
  Effect.orDie(readSource("item.xml", utf8.encode(xml)));

/**
 * Give what a document says ({@link saidOfAny}), held to the walk's invariant first: no two parts
 * share a path and a run, so no two recordings share one key (a run gathered twice, a paragraph's
 * and a Hottext's inside it, gathers a drop-down's options once).
 *
 * @param source The document.
 * @returns What it says.
 */
const saidOf = (source: SourceDocument): ReturnType<typeof saidOfAny> => {
  const said = saidOfAny(source);
  const keys = said.parts.map((part) => `${part.path} ${String(part.run)}`);
  assert.deepStrictEqual(
    keys.filter((key, at) => keys.indexOf(key) !== at),
    [],
    "two parts share a path and a run",
  );

  return said;
};

/**
 * The laws a document's refusals name, each once, in no order.
 *
 * @param refusals The refusals.
 * @returns The laws.
 */
const lawsOf = (refusals: readonly Refusal[]): readonly string[] => [
  ...new Set(refusals.map((refusal) => refusal.law)),
];

/**
 * A construct a body may hold, and the laws it breaks by the specification and the profile.
 */
interface Construct {
  readonly laws: readonly Refusal["law"][];
  readonly markup: string;
  readonly name: string;
}

/**
 * The constructs, each placed alone as a block of a clean body.
 */
const constructs: readonly Construct[] = [
  { laws: [], markup: "<p>Read the question.</p>", name: "a paragraph" },
  {
    laws: [],
    markup: '<p data-qti-suppress-tts="computer-read-aloud">12 + 7</p>',
    name: "a paragraph silenced for the computer, whose digits no reading needs",
  },
  {
    laws: [],
    markup: '<p data-qti-suppress-tts="all">Pay ¤ now</p>',
    name: "a paragraph silenced for all",
  },
  {
    laws: ["sayable"],
    markup: '<p data-qti-suppress-tts="screen-reader">Pay ¤ now</p>',
    name: "a paragraph silenced for a screen reader alone, which the computer still reads",
  },
  {
    laws: ["silence"],
    markup: '<p data-qti-suppress-tts="true">Look.</p>',
    name: "a suppress value outside the shared vocabulary",
  },
  {
    laws: ["silence"],
    markup: '<p aria-hidden="true">Hidden words.</p>',
    name: "aria-hidden on said text",
  },
  {
    laws: [],
    markup: '<p aria-hidden="true" data-qti-suppress-tts="all">Hidden words.</p>',
    name: "aria-hidden where the content is suppressed",
  },
  {
    laws: ["english"],
    markup: '<p xml:lang="es">Lee la pregunta.</p>',
    name: "a said paragraph in Spanish",
  },
  {
    laws: ["english"],
    markup: '<p>Say <span xml:lang="fr">bonjour</span> now.</p>',
    name: "said text inside a part in French",
  },
  {
    laws: [],
    markup: '<p xml:lang="es" data-qti-suppress-tts="computer-read-aloud">Lee la pregunta.</p>',
    name: "a silenced paragraph in Spanish",
  },
  {
    laws: [],
    markup: '<p>Find <span data-ssml=\'{"sub":{"alias":"the missing word"}}\'>12 + __</span>.</p>',
    name: "a stated reading in words",
  },
  {
    laws: ["stated"],
    markup: '<p>Find <span data-ssml=\'{"sub":{"alias":"12 plus"}}\'>12 +</span>.</p>',
    name: "a stated reading whose alias is not words",
  },
  {
    laws: ["sayable"],
    markup: "<p>The river runs on, however long a storm lasts.</p>",
    name: "a letter alone the reading cannot tell from the article",
  },
  {
    laws: [],
    markup:
      '<p>The river runs on, however long <span data-ssml=\'{"sub":{"alias":"a storm"}}\'>a storm</span> lasts.</p>',
    name: "a stated reading of words the letter's rule refuses where they stand, said as its alias",
  },
  {
    laws: ["sayable"],
    markup: '<p>Segment <span data-ssml=\'{"sub":{"alias":"A"}}\'>A</span>-B is long.</p>',
    name: "a stated reading the page refuses beyond its words, refused as the page is",
  },
  {
    laws: ["dialect"],
    markup: '<p>Wait <span data-ssml=\'{"break":{"time":"2s"}}\'></span> now.</p>',
    name: "an SSML break",
  },
  {
    laws: ["dialect"],
    markup: '<p data-tts-text-hash="00">Read the question.</p>',
    name: "a data-tts attribute",
  },
  {
    laws: ["dialect"],
    markup: '<p data-audio-url="https://example.com/a.mp3">Read the question.</p>',
    name: "a data-audio attribute",
  },
  {
    laws: ["dialect"],
    markup: '<p id="tts-audio-title-0">Read the question.</p>',
    name: "a tts-audio id",
  },
  {
    laws: ["silence"],
    markup: '<p>Look <span aria-hidden="true">over here</span> now.</p>',
    name: "aria-hidden on said text inside a run",
  },
  {
    laws: [],
    markup: '<p>Add <span data-qti-suppress-tts="computer-read-aloud">12 ¤ 7</span> now.</p>',
    name: "a silenced span inside a run, whose characters no reading needs",
  },
  {
    laws: ["silence"],
    markup: '<div aria-hidden="true"><p>Hidden words.</p></div>',
    name: "aria-hidden on a block that holds said parts",
  },
  {
    laws: [],
    markup: '<p data-ssml=\'{"sub":{"alias":"the letter x squared"}}\'>x2</p>',
    name: "a stated reading on a paragraph, whose digits no reading needs",
  },
  {
    laws: [],
    markup:
      '<p>See <img src="a.png" alt="x2" data-ssml=\'{"sub":{"alias":"a red ball"}}\'/> here.</p>',
    name: "a stated reading on an image",
  },
  {
    laws: ["sayable"],
    markup: '<p aria-label="Other words">Read the question.</p>',
    name: "an aria-label beside said content",
  },
  {
    laws: ["sayable"],
    markup: '<p>Read <span title="a tip">this</span> now.</p>',
    name: "a title inside a said part",
  },
  {
    laws: [],
    markup: '<p>A picture: <img src="a.png" alt="a red ball"/></p>',
    name: "an image with alternative text, said",
  },
  {
    laws: [],
    markup: '<p>Look. <img src="a.png" alt=""/></p>',
    name: "a decorative image",
  },
  {
    laws: ["sayable"],
    markup: '<p>Solve <math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi></math> now.</p>',
    name: "MathML with no alttext in a said part",
  },
  {
    laws: [],
    markup:
      '<p>Solve <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="the letter x"><mi>x</mi></math> now.</p>',
    name: "MathML with alttext",
  },
  {
    laws: [],
    markup: '<p>Type the word: <qti-text-entry-interaction response-identifier="RESPONSE"/></p>',
    name: "an inline answer box, said as the blank",
  },
  {
    laws: [],
    markup:
      '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="right" show-hide="show"><p>Well done.</p></qti-feedback-block>',
    name: "feedback, said as every part is",
  },
  {
    laws: ["silence"],
    markup:
      '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="right" show-hide="show"><p data-qti-suppress-tts="computer-read-aloud">Well done.</p></qti-feedback-block>',
    name: "a silence inside feedback, a silence by kind",
  },
  {
    laws: ["sayable"],
    markup:
      '<qti-hotspot-interaction response-identifier="RESPONSE" max-choices="1"><img src="m.png" alt="a map of the town"/>' +
      '<qti-hotspot-choice identifier="H" shape="circle" coords="1,1,1" hotspot-label="the port" aria-label="the harbour"/>' +
      "</qti-hotspot-interaction>",
    name: "a hotspot with both a hotspot-label and an aria-label",
  },
  {
    laws: ["silence"],
    markup:
      '<p>Pick <qti-text-entry-interaction response-identifier="RESPONSE" aria-hidden="true"/> now.</p>',
    name: "aria-hidden on an answer box",
  },
  {
    laws: ["sayable"],
    markup: "<p>The cat<sup>1</sup> sat.</p>",
    name: "a footnote's number raised after a word",
  },
  {
    laws: [],
    markup: "<p>The 1<sup>st</sup> one.</p>",
    name: "an ordinal's suffix raised",
  },
  {
    laws: [],
    markup: "<p>Find x<sup>2</sup> now.</p>",
    name: "a power of a letter standing alone",
  },
  {
    laws: ["stated"],
    markup:
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1" data-ssml=\'{"sub":{"alias":"pick one"}}\'><qti-simple-choice identifier="A">A cat</qti-simple-choice></qti-choice-interaction>',
    name: "a stated reading over an interaction, which would hide its choices",
  },
  {
    laws: ["sayable"],
    markup:
      '<p>Solve <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="the letter x" aria-label="ex"><mi>x</mi></math> now.</p>',
    name: "an aria-label on MathML",
  },
  {
    laws: ["sayable"],
    markup:
      '<p>Find <span aria-label="this" data-ssml=\'{"sub":{"alias":"the word"}}\'>word</span>.</p>',
    name: "an aria-label on a stated reading",
  },
  {
    laws: ["dialect"],
    markup: '<p data-speech="00">Read the question.</p>',
    name: "a delivery's speech mark written into content",
  },
  {
    laws: ["sayable"],
    markup:
      '<p>You <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">did well</qti-feedback-inline> today.</p>',
    name: "an inline feedback inside a sentence",
  },
  {
    laws: ["sayable"],
    markup:
      '<p>Your answer is <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">correct</qti-feedback-inline>.</p>',
    name: "an inline feedback before its sentence's end",
  },
  {
    laws: ["sayable", "stated"],
    markup:
      '<p><span data-ssml=\'{"sub":{"alias":"good"}}\'>You got it <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">right</qti-feedback-inline></span>.</p>',
    name: "a stated reading over feedback",
  },
  {
    laws: [],
    markup:
      '<p><span data-ssml=\'{"sub":{"alias":"type it here"}}\'><span>Type <qti-text-entry-interaction response-identifier="RESPONSE"/></span></span> now.</p>',
    name: "a stated reading over a nested answer box, which says its blank",
  },
  {
    laws: [],
    markup: "<p>Find (x + 1)<sup>2</sup> now.</p>",
    name: "a power of a group",
  },
  {
    laws: [],
    markup: "<p>It is 3 × 10<sup>−3</sup> meters.</p>",
    name: "a negative power of ten",
  },
  {
    laws: ["stated"],
    markup:
      '<p>Type <qti-text-entry-interaction response-identifier="RESPONSE" data-ssml=\'{"sub":{"alias":"your answer"}}\'/> now.</p>',
    name: "a stated reading on an answer box itself",
  },
  {
    laws: [],
    markup:
      '<p>Well done. <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">You got it.</qti-feedback-inline></p>',
    name: "an inline feedback after a finished sentence",
  },
  {
    laws: [],
    markup:
      '<p><qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">You got it.</qti-feedback-inline></p>',
    name: "an inline feedback that is its paragraph",
  },
  {
    laws: ["sayable"],
    markup:
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Red <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">yes</qti-feedback-inline> apple</qti-simple-choice></qti-choice-interaction>',
    name: "words after an inline feedback in a choice",
  },
  {
    laws: ["sayable"],
    markup:
      '<p>It is <qti-template-inline template-identifier="T" identifier="no" show-hide="hide">not</qti-template-inline> seven.</p>',
    name: "a hidden-or-shown template inline inside a sentence",
  },
  {
    laws: [],
    markup: "<p>Find x<sup>2</sup>y<sup>3</sup> now.</p>",
    name: "two powers in a row",
  },
  {
    laws: ["sayable"],
    markup: "<p>See (note)<sup>1</sup> below.</p>",
    name: "a footnote's number after a group of words",
  },
  {
    laws: ["sayable"],
    markup:
      '<p>Your answer is <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">correct.</qti-feedback-inline></p>',
    name: "an inline feedback that ends a sentence begun before it",
  },
  {
    laws: ["stated"],
    markup:
      '<p><span data-ssml=\'{"sub":{"alias":"pick one"}}\'><span><span>Pick <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="a">red</qti-inline-choice></qti-inline-choice-interaction></span></span></span> now.</p>',
    name: "a stated reading over a nested Inline Choice, refused: its alias would hide the drop-down its options are chosen in",
  },
  {
    laws: ["english"],
    markup:
      '<p>Solve <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="pick blank"><mspace xref="pick"/></math></p>' +
      '<p><qti-inline-choice-interaction response-identifier="RESPONSE" id="pick"><qti-inline-choice identifier="a" xml:lang="fr">bleu</qti-inline-choice></qti-inline-choice-interaction></p>',
    name: "an Inline Choice a formula draws, whose options are still said, each a part, and judged",
  },
  {
    laws: [],
    markup: "<p>Find (x<sup>2</sup>)<sup>3</sup>, (2x)<sup>2</sup> and (3a)<sup>2</sup>.</p>",
    name: "powers of groups holding a variable",
  },
  {
    laws: ["sayable"],
    markup: "<p>It was (1999)<sup>1</sup> then.</p>",
    name: "a footnote after a group of a number alone",
  },
  {
    laws: ["sayable"],
    markup: "<p>It was (well-known)<sup>1</sup> then.</p>",
    name: "a footnote after a group of a word",
  },
  {
    laws: [],
    markup:
      '<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:entry" module="entry" aria-label="five sixths minus two sixths equals blank">' +
      '<qti-interaction-modules><qti-interaction-module id="entry" primary-path="entry.js"/></qti-interaction-modules>' +
      "<qti-interaction-markup><div>Pay ¤ now</div></qti-interaction-markup></qti-portable-custom-interaction>",
    name: "a Portable Custom Interaction said by its aria-label, its markup not said apart",
  },
  {
    laws: ["sayable"],
    markup:
      '<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:entry" module="entry" aria-label="Place seven on the line.">' +
      "<qti-prompt>Pay ¤ now</qti-prompt>" +
      '<qti-interaction-modules><qti-interaction-module id="entry" primary-path="entry.js"/></qti-interaction-modules>' +
      "<qti-interaction-markup><div>Draw</div></qti-interaction-markup></qti-portable-custom-interaction>",
    name: "a labelled Portable Custom Interaction's prompt, said and judged as every prompt",
  },
  {
    laws: ["stated"],
    markup:
      '<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:entry" module="entry" data-ssml=\'{"sub":{"alias":"five sixths"}}\'>' +
      '<qti-interaction-modules><qti-interaction-module id="entry" primary-path="entry.js"/></qti-interaction-modules>' +
      "<qti-interaction-markup><div>Pay ¤ now</div></qti-interaction-markup></qti-portable-custom-interaction>",
    name: "a data-ssml on a Portable Custom Interaction, no characteristic of it",
  },
  {
    laws: [],
    markup: "<p>Find (0.5)<sup>2</sup> now.</p>",
    name: "a power of a decimal in a group",
  },
  {
    laws: [],
    markup:
      '<p>Listen. <audio src="a.webm">Pay ¤ now</audio></p><video src="v.webm"><p>Pay ¤ now</p></video><p>See <object data="d.html" type="text/html">Pay ¤ now</object> here.</p>' +
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A song <audio src="s.webm">Pay ¤ now</audio></qti-simple-choice></qti-choice-interaction>',
    name: "fallback content of media and objects, never shown where they play",
  },
  {
    laws: ["sayable"],
    markup:
      '<video src="v.webm" aria-label="a clip"></video><p>Read <audio src="a.webm" title="song"></audio> it.</p>',
    name: "a second text on media",
  },
  {
    laws: ["sayable"],
    markup: '<p>See <object data="chart.svg">A bar chart.</object></p>',
    name: "an object of no type holding text",
  },
  {
    laws: [],
    markup:
      '<p>See <object data="chart.svg" type="image/svg+xml">A bar chart of rainfall.</object></p>',
    name: "an image object, said by its text",
  },
  {
    laws: [],
    markup: '<p>See <object data="a.png" type="Image/PNG">a red ball</object>.</p>',
    name: "an image object whose type is written in capitals",
  },
  {
    laws: ["sayable"],
    markup: '<p>See <img src="a.png" alt="Image"/> here.</p>',
    name: "a placeholder alt (WCAG F30)",
  },
  {
    laws: ["sayable"],
    markup: '<p>See <img src="c.png" alt="chart.jpg"/> here.</p>',
    name: "a file name for an alt (WCAG F30)",
  },
  {
    laws: ["sayable"],
    markup: '<p>See <img src="d.png" alt="[image]"/> here.</p>',
    name: "a bracketed placeholder alt (WCAG F30)",
  },
  {
    laws: ["sayable"],
    markup: '<p>See <object data="f.png" type="image/png">image</object> here.</p>',
    name: "an image object whose text is a placeholder (WCAG F30)",
  },
  {
    laws: ["sayable"],
    markup: '<p>See <iframe src="page.html"></iframe> here.</p>',
    name: "an iframe, whose page no reading holds",
  },
  {
    laws: [],
    markup:
      '<p>See <img src="a.png" alt="a figure skater on ice"/>, <img src="7.png" alt="7"/>, <img src="y.png" alt="2001"/> and <img src="q.png" alt="3/4"/> here.</p>',
    name: "real text alternatives: one holding a placeholder word, numerals",
  },
  {
    laws: ["english"],
    markup: '<p xml:lang="eng">Read the question.</p>',
    name: "a three-letter language tag that is not en",
  },
  {
    laws: [],
    markup: '<p>Say <span xml:lang="en-GB">colour</span> now.</p>',
    name: "said text inside a part in British English",
  },
  {
    laws: ["silence"],
    markup: '<p data-qti-suppress-tts="none">Look.</p>',
    name: "a suppress value none",
  },
  {
    laws: [],
    markup: '<p data-qti-suppress-tts=" all ">Pay ¤ now</p>',
    name: "a suppress value written with spaces around it",
  },
  {
    laws: ["dialect"],
    markup: '<p data-ssml=\'{"sub":{"alias":"the word"},"say":"x"}\'>word</p>',
    name: "a data-ssml with a member beside sub",
  },
  {
    laws: [],
    markup:
      '<p>Find <span data-ssml=\'{"sub":{"alias":"the\\tmissing word"}}\'>12 + __</span>.</p>',
    name: "an alias holding a tab, said with a space as every whitespace is",
  },
  {
    laws: ["dialect"],
    markup: '<p delivery-mode="audio">Read the question.</p>',
    name: "a delivery-mode attribute",
  },
  {
    laws: ["dialect"],
    markup: '<p data-reading-type="Computer-Read-Aloud">Read the question.</p>',
    name: "a reading type entry for the computer's read-aloud, any case",
  },
  {
    laws: ["dialect"],
    markup: '<p id="TTS-AUDIO-1">Read the question.</p>',
    name: "a tts-audio id in capitals",
  },
  {
    laws: ["dialect"],
    markup: '<p>Read the question. <img src="media/tts-audio-title-0.png" alt=""/></p>',
    name: "a tts-audio file named by an image",
  },
  {
    laws: ["sayable"],
    markup: '<p>Your score is <qti-printed-variable identifier="SCORE"/>.</p>',
    name: "a printed variable in a said part",
  },
  {
    laws: [],
    markup: "<p>The area is 5<sup>2</sup> square feet.</p>",
    name: "a superscript of digits, said as a power",
  },
  {
    laws: ["sayable"],
    markup: "<p>Find x<sup>n</sup>.</p>",
    name: "a superscript of a letter",
  },
  {
    laws: [],
    markup: "<p>If f(n) = 4(1/3)<sup>n</sup> and g(n) = 5(2)<sup>n</sup>, find f(2).</p>",
    name: "a group raised to a letter the text defines as a variable",
  },
  {
    laws: ["sayable"],
    markup: "<p>Find 4(1/3)<sup>n</sup> now.</p>",
    name: "a group raised to a letter no text defines",
  },
  {
    laws: ["sayable"],
    markup: "<p>If h(y) = 7y, then m∠A = (2x + 10)<sup>o</sup>.</p>",
    name: "a raised letter after a group, a degree's sign",
  },
  {
    laws: ["sayable"],
    markup: "<p>If h(y) = 7y, shade (A ∪ B)<sup>c</sup> now.</p>",
    name: "a raised letter after a group, a complement",
  },
  {
    laws: ["sayable"],
    markup: "<p>If P(C) = 0.4, shade (A ∪ B)<sup>c</sup> now.</p>",
    name: "a raised letter after a group, its capital an event's name",
  },
  {
    laws: ["sayable"],
    markup: "<p>Count (n = 12)<sup>a</sup> and (n)<sup>a</sup> twice.</p>",
    name: "a raised letter after a group, a note's mark",
  },
  {
    laws: ["sayable"],
    markup: "<p>If f(a) = 2, see (my note)<sup>a</sup> here.</p>",
    name: "a defined letter raised after a group of words, a note's mark",
  },
  {
    laws: ["sayable"],
    markup: "<p>Find f(n) for 4(1/3)<sup>n</sup>.</p>",
    name: "a group raised to a letter a function names with no equation",
  },
  {
    laws: ["sayable"],
    markup: "<p>See step (a)<sup>b</sup> again.</p>",
    name: "a raised letter after a step's label",
  },
  {
    laws: ["sayable"],
    markup: "<p>Rule 5(1)<sup>2</sup> holds.</p>",
    name: "digits raised after a number's group after a digit",
  },
  {
    laws: ["sayable"],
    markup: "<p>See row 4<sup>b</sup> below.</p>",
    name: "a letter raised after a number, a footnote's",
  },
  {
    laws: ["sayable"],
    markup: "<p>Find (n)<sup>xy</sup>.</p>",
    name: "a group raised to two letters",
  },
  {
    laws: ["sayable"],
    markup: "<p>Water is H<sub>2</sub>O.</p>",
    name: "a subscript",
  },
  {
    laws: [],
    markup: '<qti-rubric-block view="proctor"><p>Pay ¤ now</p></qti-rubric-block>',
    name: "a rubric block for the proctor, never shown to the candidate",
  },
  {
    laws: ["sayable"],
    markup: '<qti-rubric-block view="candidate"><p>Pay ¤ now</p></qti-rubric-block>',
    name: "a rubric block the candidate sees",
  },
  {
    laws: ["english"],
    markup:
      '<qti-hotspot-interaction response-identifier="RESPONSE" max-choices="1"><img src="m.png" alt="a map of the town"/>' +
      '<qti-hotspot-choice identifier="H" shape="circle" coords="1,1,1" xml:lang="es" hotspot-label="el puerto"/>' +
      "</qti-hotspot-interaction>",
    name: "a hotspot labelled in Spanish",
  },
  {
    laws: [],
    markup:
      '<figure data-catalog-idref="map"><img src="m.png" alt="A map of the town"/><figcaption>Drawn by hand</figcaption></figure>',
    name: "a figure that references a catalog, a picture and its credit said as one part",
  },
  {
    laws: [],
    markup:
      '<figure data-catalog-idref="rain"><table><tbody><tr><th>Month</th><th>Rain</th></tr><tr><td>May</td><td>Some</td></tr></tbody></table>' +
      "<figcaption>Kept by the school</figcaption></figure>",
    name: "a figure that references a catalog, a table and its source said as one part",
  },
  {
    laws: ["sayable"],
    markup:
      '<figure data-catalog-idref="map"><p>A map of the town.</p><figcaption data-catalog-idref="credit">Drawn by hand</figcaption></figure>',
    name: "a catalog referenced inside a figure said as one part",
  },
  {
    laws: ["sayable"],
    markup:
      '<figure data-catalog-idref="pick"><div><qti-choice-interaction response-identifier="RESPONSE" max-choices="1">' +
      '<qti-simple-choice identifier="A">A cat</qti-simple-choice></qti-choice-interaction></div><figcaption>Pick one</figcaption></figure>',
    name: "an interaction inside a figure said as one part, whose choices it would hide",
  },
  {
    laws: [],
    markup:
      '<figure data-catalog-idref="blank"><p>Type <qti-text-entry-interaction response-identifier="RESPONSE"/> now.</p><figcaption>One word</figcaption></figure>',
    name: "an answer box inside a figure said as one part, said as the blank",
  },
  {
    laws: [],
    markup:
      '<div data-catalog-idref="stem"><p>Read the map.</p><p>Type <qti-text-entry-interaction response-identifier="RESPONSE"/> now.</p></div>',
    name: "a division that references a catalog, its paragraphs said as they are",
  },
  {
    laws: [],
    markup:
      '<figure data-catalog-idref="map" data-qti-suppress-tts="computer-read-aloud"><p>Pay ¤ now</p><figcaption data-catalog-idref="credit">Drawn</figcaption></figure>',
    name: "a silenced figure, said as nothing, whatever it holds",
  },
];

describe("qcOf", () => {
  it.effect("passes a clean item and says its paragraph", () =>
    Effect.gen(function* clean() {
      const source = yield* sourceOf(itemOf("<p>Read the question.</p>", english, ""));

      assert.deepStrictEqual(qcOf(source), []);
      assert.deepStrictEqual(
        voicedOf(saidOf(source)).map((part) => part.text),
        ["Read the question."],
      );
    }),
  );

  it.effect(
    `refuses exactly the laws each construct breaks, beside a said stem, alone and in every pair of ${String(constructs.length)} constructs`,
    () =>
      Effect.gen(function* pairs() {
        for (const [i, first] of constructs.entries()) {
          for (const second of constructs.slice(i)) {
            const source = yield* sourceOf(
              itemOf(`<p>Read the question.</p>${first.markup}${second.markup}`, english, ""),
            );
            const expected = [...new Set([...first.laws, ...second.laws])];

            assertThat(
              lawsOf(qcOf(source)),
              setOf<string>(expected),
              `${first.name} + ${second.name}`,
            );
          }
        }
      }),
  );

  it.effect("refuses an item no xml:lang reaches, and one whose root is not English", () =>
    Effect.gen(function* language() {
      assertThat(
        lawsOf(qcOf(yield* sourceOf(itemOf("<p>Read the question.</p>", "", "")))),
        setOf<string>(["english"]),
      );
      assertThat(
        lawsOf(qcOf(yield* sourceOf(itemOf("<p>Read the question.</p>", ' xml:lang="de"', "")))),
        setOf<string>(["english"]),
      );
      assert.deepStrictEqual(
        qcOf(yield* sourceOf(itemOf("<p>Read the question.</p>", ' xml:lang="EN-gb"', ""))),
        [],
      );
    }),
  );

  it.effect("refuses a catalog card for speech and an SSML element", () =>
    Effect.gen(function* dialect() {
      const card =
        '<qti-catalog-info><qti-catalog id="c"><qti-card support="spoken"><qti-html-content>Read.</qti-html-content></qti-card></qti-catalog></qti-catalog-info>';
      assertThat(
        lawsOf(qcOf(yield* sourceOf(itemOf("<p>Read the question.</p>", english, card)))),
        setOf<string>(["dialect"]),
      );

      const ssml =
        '<p xmlns:ssml="http://www.w3.org/2001/10/synthesis">Read the <ssml:sub alias="word">word</ssml:sub> aloud.</p>';
      assertThat(
        lawsOf(qcOf(yield* sourceOf(itemOf(ssml, english, "")))),
        setOf<string>(["dialect"]),
      );
    }),
  );

  it.effect("names a PLS lexicon and a tts-audio resource in a manifest", () =>
    Effect.gen(function* manifest() {
      const xml =
        '<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="m"><resources>' +
        '<resource identifier="item" type="imsqti_item_xmlv3p0" href="item.xml"/>' +
        '<resource identifier="lexicon" type="PLS" href="words.pls"/>' +
        '<resource identifier="sound" type="webcontent" href="a.mp3"><file href="TTS-AUDIO/a.mp3"/></resource>' +
        "</resources></manifest>";
      const source = yield* Effect.orDie(readSource("imsmanifest.xml", utf8.encode(xml)));

      assert.strictEqual(manifestRefusals(source).length, 2);
    }),
  );
});

/**
 * A formula of slots naming the box `box`, said "three plus blank" or by its `alttext` as given.
 *
 * @param count How many slots name the box.
 * @param around What stands around the slots inside the formula, the slots at its `$`.
 * @returns The formula's markup.
 */
const slotFormula = (count: number, around: string): string =>
  `<math xmlns="http://www.w3.org/1998/Math/MathML" alttext="three plus blank"><mn>3</mn><mo>+</mo>${around.replace("$", '<mspace xref="box"/>'.repeat(count))}</math>`;

/**
 * Where a formula that draws the box stands, apart from the box's paragraph: what the body or the
 * modal feedback holds there, how many such formulas, what the document says of them, and whether
 * the page's slot rule reads them in the body's run (`body`), only while an attempt's values show
 * them (`conditional`), or never (`outside`, a modal feedback's run plans no slot).
 */
interface ProbeStand {
  readonly body: (count: number) => string;
  readonly copies: number;
  readonly modal: (count: number) => string;
  readonly name: string;
  readonly said: readonly string[];
  readonly where: "body" | "conditional" | "outside";
}

/**
 * The places a formula naming the box stands in, RED's probes among them: a paragraph, two
 * paragraphs, a silenced paragraph, a silenced `mrow` inside the formula, a stated reading, a
 * choice, an inline feedback, a template block, and a modal feedback.
 */
const probeStands: readonly ProbeStand[] = [
  ...[
    { around: "$", name: "a paragraph", said: ["Find three plus blank"], silence: "" },
    {
      around: "$",
      name: "a silenced paragraph",
      said: [],
      silence: ' data-qti-suppress-tts="all"',
    },
    {
      around: '<mrow data-qti-suppress-tts="all">$</mrow>',
      name: "a silenced mrow",
      said: ["Find three plus blank"],
      silence: "",
    },
  ].map(({ around, name, said, silence }): ProbeStand => ({
    body: (count) => `<p${silence}>Find ${slotFormula(count, around)}</p>`,
    copies: 1,
    modal: () => "",
    name,
    said,
    where: "body",
  })),
  {
    body: (count) => `<p>Find ${slotFormula(count, "$")}</p><p>Then ${slotFormula(count, "$")}</p>`,
    copies: 2,
    modal: () => "",
    name: "two paragraphs",
    said: ["Find three plus blank", "Then three plus blank"],
    where: "body",
  },
  {
    body: (count) =>
      `<p>Read <span data-ssml='{"sub":{"alias":"the sum"}}'>${slotFormula(count, "$")}</span> now.</p>`,
    copies: 1,
    modal: () => "",
    name: "a stated reading",
    said: ["Read the sum now."],
    where: "body",
  },
  {
    body: (count) =>
      `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="a">${slotFormula(count, "$")}</qti-simple-choice></qti-choice-interaction>`,
    copies: 1,
    modal: () => "",
    name: "a choice",
    said: ["three plus blank"],
    where: "body",
  },
  {
    body: (count) =>
      `<p>Done. <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">See ${slotFormula(count, "$")}</qti-feedback-inline></p>`,
    copies: 1,
    modal: () => "",
    name: "an inline feedback",
    said: ["Done.", "See three plus blank"],
    where: "conditional",
  },
  {
    body: (count) =>
      `<qti-template-block template-identifier="T" identifier="x" show-hide="show"><p>See ${slotFormula(count, "$")}</p></qti-template-block>`,
    copies: 1,
    modal: () => "",
    name: "a template block",
    said: ["See three plus blank"],
    where: "conditional",
  },
  {
    body: () => "",
    copies: 1,
    modal: (count) =>
      `<qti-modal-feedback outcome-identifier="F" identifier="x" show-hide="show"><p>See ${slotFormula(count, "$")}</p></qti-modal-feedback>`,
    name: "a modal feedback",
    said: ["See three plus blank"],
    where: "outside",
  },
];

/**
 * A drawn box's own marks, and the laws each breaks: none, and `aria-hidden="true"`, which hides
 * from assistive technology the box its formula says (the Silence law).
 */
const drawnBoxMarks: readonly { readonly attributes: string; readonly laws: readonly string[] }[] =
  [
    { attributes: "", laws: [] },
    { attributes: ' aria-hidden="true"', laws: ["silence"] },
  ];

/**
 * A formula's `alttext`, and how many blanks it says: a formula that draws more boxes than that
 * says a box nowhere (`sayable`).
 */
const drawnAlts: readonly { readonly alt: string; readonly blanks: number }[] = [
  { alt: "three plus blank plus blank", blanks: 2 },
  { alt: "three plus blank", blanks: 1 },
  { alt: "three plus", blanks: 0 },
];

/**
 * The elements a sentence with a formula stands in, each holding a control of its own: a
 * paragraph, a list item, a division.
 */
const sentenceHolders: readonly { readonly markup: (sentence: string) => string }[] = [
  { markup: (sentence) => `<p>${sentence}</p>` },
  { markup: (sentence) => `<ul><li>${sentence}</li></ul>` },
  { markup: (sentence) => `<div>${sentence}</div>` },
];

/**
 * How many slots each probe's formula holds for the box: one, which draws it, and two, which keep
 * it where it stands.
 */
const probeSlotCounts: readonly number[] = [1, 2];

/**
 * A catalog whose `spoken` card is its author's recording, as QTI 3.0.1's implementation guide
 * writes one (section 5.2.8.3, "Alternative Content for Spoken Content Using Pre-recorded Sound
 * Files": a `qti-card support="spoken"` holding a `qti-card-entry
 * data-reading-type="computer-read-aloud"` of `qti-file-href`s), its entry's content as given.
 *
 * @param id The catalog's id.
 * @param entry The entry's content, its `qti-file-href`s.
 * @returns The catalog.
 */
const recordedCatalog = (id: string, entry: string): string =>
  `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud">${entry}</qti-card-entry></qti-card></qti-catalog>`;

/**
 * A `qti-catalog-info` of catalogs.
 *
 * @param catalogs The catalogs.
 * @returns The catalog info.
 */
const catalogInfo = (...catalogs: readonly string[]): string =>
  `<qti-catalog-info>${catalogs.join("")}</qti-catalog-info>`;

/**
 * One `qti-file-href` of a WebM recording, by its package path.
 *
 * @param href The file's path.
 * @returns The file.
 */
const webm = (href: string): string =>
  `<qti-file-href mime-type="audio/webm">${href}</qti-file-href>`;

/**
 * A construct of a body that speaks through catalogs: its markup, the catalogs it references
 * (each id its own, so two constructs placed together never share one), and the laws it breaks by
 * QTI 3.0.1's implementation guide 5.2.8.3 (a `spoken` card whose `computer-read-aloud` entry holds
 * audio files is a prerecorded alternative to the written text of the portion that references its
 * catalog) and Bjorn's ruling of 2026-12-09 (reading `read-aloud-recorded-cards`).
 */
interface CardConstruct {
  readonly catalogs: string;
  readonly laws: readonly Refusal["law"][];
  readonly markup: string;
  readonly name: string;
}

/**
 * The card constructs, each placed alone and with every other.
 */
const cardConstructs: readonly CardConstruct[] = [
  {
    catalogs: recordedCatalog("a1", webm("media/a1.webm")),
    laws: [],
    markup: '<p data-catalog-idref="a1">Pay ¤ now</p>',
    name: "a recorded paragraph whose words no reading says, said by its recording",
  },
  {
    catalogs: recordedCatalog("a2", webm("media/a2.webm")),
    laws: [],
    markup:
      '<p data-catalog-idref="a2"><math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi></math> is it.</p>',
    name: "a recorded paragraph whose formula writes no alttext",
  },
  {
    catalogs: recordedCatalog("a3", webm("media/a3.webm")),
    laws: [],
    markup: '<p data-catalog-idref="a3" xml:lang="fr">Lisez la question.</p>',
    name: "a recorded paragraph in French",
  },
  {
    catalogs: recordedCatalog("a4", webm("media/a4.webm")),
    laws: [],
    markup: '<p data-catalog-idref="a4"><img src="media/a.png" alt="image"/> Look.</p>',
    name: "a recorded paragraph whose picture's alt is a placeholder",
  },
  {
    catalogs: recordedCatalog(
      "a5",
      '<qti-file-href mime-type="audio/mpeg">media/a5.mp3</qti-file-href><qti-file-href mime-type="audio/ogg">media/a5.ogg</qti-file-href>',
    ),
    laws: [],
    markup: '<p data-catalog-idref="a5">Read the question.</p>',
    name: "one recording in two formats",
  },
  {
    catalogs: "",
    laws: ["sayable"],
    markup: "<p>Pay ¤ now</p>",
    name: "the same words with no card, voiced and refused",
  },
  {
    catalogs: "",
    laws: ["english"],
    markup: '<p xml:lang="fr">Lisez la question.</p>',
    name: "French with no card, voiced and refused",
  },
  {
    catalogs:
      '<qti-catalog id="d1"><qti-card support="spoken"><qti-html-content><p>Read.</p></qti-html-content></qti-card></qti-catalog>',
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d1">Read the question.</p>',
    name: "a spoken card of text for a speech engine",
  },
  {
    catalogs: recordedCatalog("d2", "<qti-html-content><p>Read.</p></qti-html-content>"),
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d2">Read the question.</p>',
    name: "a computer-read-aloud entry of text",
  },
  {
    catalogs: recordedCatalog("d3", webm("https://example.com/a.webm")),
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d3">Read the question.</p>',
    name: "a recording at a remote URL",
  },
  {
    catalogs: recordedCatalog(
      "d4",
      '<qti-file-href mime-type="video/webm">media/d4.webm</qti-file-href>',
    ),
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d4">Read the question.</p>',
    name: "a file of no audio type",
  },
  {
    catalogs: `<qti-catalog id="d5"><qti-card support="spoken"><qti-card-entry data-reading-type="screen-reader">${webm("media/d5.webm")}</qti-card-entry></qti-card></qti-catalog>`,
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d5">Read the question.</p>',
    name: "an entry for the screen reader",
  },
  {
    catalogs: `<qti-catalog id="d6"><qti-card support="spoken">${webm("media/d6.webm")}</qti-card></qti-catalog>`,
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d6">Read the question.</p>',
    name: "a file with no entry",
  },
  {
    catalogs: `<qti-catalog id="d7"><qti-card support="Spoken"><qti-card-entry data-reading-type="computer-read-aloud">${webm("media/d7.webm")}</qti-card-entry></qti-card></qti-catalog>`,
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d7">Read the question.</p>',
    name: "a support written in another case",
  },
  {
    catalogs: `<qti-catalog id="d8"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud">${webm("media/d8a.webm")}</qti-card-entry><qti-card-entry data-reading-type="computer-read-aloud">${webm("media/d8b.webm")}</qti-card-entry></qti-card></qti-catalog>`,
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d8">Read the question.</p>',
    name: "two entries for the computer's read-aloud",
  },
  {
    catalogs: `<qti-catalog id="d9"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud">${webm("media/d9a.webm")}</qti-card-entry></qti-card><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud">${webm("media/d9b.webm")}</qti-card-entry></qti-card></qti-catalog>`,
    laws: ["dialect"],
    markup: '<p data-catalog-idref="d9">Read the question.</p>',
    name: "two spoken cards in one catalog",
  },
  {
    catalogs: recordedCatalog("r1", webm("media/r1.webm")),
    laws: ["recorded"],
    markup:
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Pip <span data-catalog-idref="r1">ran</span></qti-simple-choice></qti-choice-interaction>',
    name: "a recording inside a choice said whole",
  },
  {
    catalogs: recordedCatalog("r2", webm("media/r2.webm")),
    laws: ["recorded"],
    markup: '<p>Pip <em><span data-catalog-idref="r2">ran</span> far</em>.</p>',
    name: "a recording inside a run of other words",
  },
  {
    catalogs:
      recordedCatalog("r3", webm("media/r3.webm")) + recordedCatalog("r4", webm("media/r4.webm")),
    laws: ["recorded"],
    markup: '<p><span data-catalog-idref="r3"><span data-catalog-idref="r4">Pip</span></span></p>',
    name: "a recording inside another",
  },
  {
    catalogs:
      recordedCatalog("r5", webm("media/r5.webm")) +
      recordedCatalog("r6", webm("media/r6.webm")) +
      recordedCatalog("r7", webm("media/r7.webm")),
    laws: [],
    markup:
      '<p data-catalog-idref="r5">Pip lost <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="A" data-catalog-idref="r6">a hat</qti-inline-choice><qti-inline-choice identifier="B" data-catalog-idref="r7">a cap</qti-inline-choice></qti-inline-choice-interaction>.</p>',
    name: "a recorded sentence holding a drop-down whose options are recorded each",
  },
  {
    catalogs: recordedCatalog("r8", webm("media/r8.webm")),
    laws: ["recorded", "sayable"],
    markup:
      '<div data-catalog-idref="r8"><p>Pip ran.</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Pip</qti-simple-choice></qti-choice-interaction></div>',
    name: "a recording read whole over an interaction, whose choice is a part of its own",
  },
];

/**
 * The Elara item plate's fixtures copy from AlphaTest's math mastery gate (G1, form 01, item 02):
 * its stem is a paragraph whose catalog's `spoken` card is the stem's recording.
 */
const elaraFixture = path.join(fixturesDirectory, "read-aloud", "items", "recorded-card.xml");

/**
 * The Elara item's markup as text.
 */
const elaraXml = readFileSync(elaraFixture, "utf8");

/**
 * The Elara item with no catalog: its stem's reference and its `qti-catalog-info` taken out, the
 * same words left for the computer to voice.
 */
const elaraUncarded = elaraXml
  .replace(' data-catalog-idref="audio-stem"', "")
  .replace(regex("<qti-catalog-info>.*</qti-catalog-info>", "su"), "");

describe("a recorded spoken card", () => {
  it.effect(
    "accepts the Elara item, its stem said by its card's recording, which no host records",
    () =>
      Effect.gen(function* recordedStem() {
        const source = yield* sourceOf(elaraXml);
        assert.deepStrictEqual(qcOf(source), []);

        const [stem, ...others] = saidOf(source).parts;
        assert.deepStrictEqual(others, []);
        assert.isDefined(stem);
        assert.strictEqual(stem.reading, "recorded");
        assert.strictEqual(stem.path, "qti-assessment-item/qti-item-body/p");
        assert.deepStrictEqual(stem.reading === "recorded" ? stem.recording : undefined, {
          catalog: "audio-stem",
          files: [
            {
              href: "../media/ea1b8e7fb7328f6715a19c064cf9742f92950daec24b0c65d622bec846a3284e.webm",
              mimeType: "audio/webm",
            },
          ],
        });
        assert.isTrue(voiced(source, () => false).ok, "no host recording is asked for");
        assert.deepStrictEqual(
          speechRefusals(source, () => false),
          [],
        );
      }),
  );

  it.effect("judges the same words without the card by the computer's laws", () =>
    Effect.gen(function* uncarded() {
      const source = yield* sourceOf(elaraUncarded);
      assert.deepStrictEqual(qcOf(source), []);
      assert.deepStrictEqual(
        saidOf(source).parts.map((part) => part.reading),
        ["voiced"],
      );
      const verdict = voiced(source, () => false);
      assert.isTrue(!verdict.ok && verdict.missing.length === 1, "its script needs the host's");

      const german = (xml: string) => xml.replace('xml:lang="en-US"', 'xml:lang="de"');
      assertThat(lawsOf(qcOf(yield* sourceOf(german(elaraUncarded)))), setOf<string>(["english"]));
      assert.deepStrictEqual(qcOf(yield* sourceOf(german(elaraXml))), []);
    }),
  );

  it.effect(
    `refuses exactly the laws each card construct breaks, beside a said stem, alone and in every pair of ${String(cardConstructs.length)}`,
    () =>
      Effect.gen(function* cardPairs() {
        for (const [i, first] of cardConstructs.entries()) {
          for (const second of cardConstructs.slice(i)) {
            const source = yield* sourceOf(
              itemOf(
                `<p>Read the question.</p>${first.markup}${second.markup}`,
                english,
                catalogInfo(first.catalogs, first === second ? "" : second.catalogs),
              ),
            );

            assertThat(
              lawsOf(qcOf(source)),
              setOf<string>([...new Set([...first.laws, ...second.laws])]),
              `${first.name} + ${second.name}`,
            );
          }
        }
      }),
  );

  it.effect("reads exactly one part by each recording, its element's whole said content", () =>
    Effect.gen(function* portions() {
      const card = catalogInfo(
        recordedCatalog("r", webm("media/r.webm")),
        recordedCatalog("s", webm("media/s.webm")),
      );
      const readings = (source: SourceDocument) =>
        saidOf(source).parts.map((part) => [part.path, part.reading, part.text] as const);

      const label = yield* sourceOf(
        itemOf(
          '<p><span data-catalog-idref="r">least</span> and then <span data-catalog-idref="s">greatest</span></p>',
          english,
          card,
        ),
      );
      assert.deepStrictEqual(qcOf(label), []);
      assert.deepStrictEqual(readings(label), [
        ["qti-assessment-item/qti-item-body/p/span[1]", "recorded", "least"],
        ["qti-assessment-item/qti-item-body/p", "voiced", "and then"],
        ["qti-assessment-item/qti-item-body/p/span[2]", "recorded", "greatest"],
      ]);

      const block = yield* sourceOf(
        itemOf('<div data-catalog-idref="r"><p>Pip ran.</p><p>Kit hid.</p></div>', english, card),
      );
      assert.deepStrictEqual(qcOf(block), []);
      assert.deepStrictEqual(readings(block), [
        ["qti-assessment-item/qti-item-body/div", "recorded", "Pip ran. Kit hid."],
      ]);

      const choice = yield* sourceOf(
        itemOf(
          '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A" data-catalog-idref="r">Pip</qti-simple-choice><qti-simple-choice identifier="B">Kit</qti-simple-choice></qti-choice-interaction>',
          english,
          card,
        ),
      );
      assert.deepStrictEqual(qcOf(choice), []);
      assert.deepStrictEqual(
        saidOf(choice).parts.map((part) => [part.identifier, part.reading]),
        [
          ["A", "recorded"],
          ["B", "voiced"],
        ],
      );

      const silenced = yield* sourceOf(
        itemOf(
          '<p>Look.</p><p data-catalog-idref="r" data-qti-suppress-tts="computer-read-aloud">Pip</p>',
          english,
          card,
        ),
      );
      assert.deepStrictEqual(qcOf(silenced), []);
      assert.deepStrictEqual(readings(silenced), [
        ["qti-assessment-item/qti-item-body/p[1]", "voiced", "Look."],
      ]);
    }),
  );
});

describe("saidOf", () => {
  it.effect(
    "speaks a passage's paragraph numbers as a list's, written against their first words or set apart, and shows its text as written",
    () =>
      Effect.gen(function* passages() {
        const numbers = Array.from({ length: 30 }, (_, k) => k + 1);
        const shapes: readonly ((n: number) => string)[] = [
          (n) => `${String(n)}Later we hiked far.`,
          (n) => `${String(n)} A kite flew.`,
          (n) => `${String(n)}I swam far.`,
          (n) => `${String(n)}I’ll go on.`,
          (n) => `${String(n)}“Look,” we said.`,
          (n) => `${String(n)}It fizzed.`,
          (n) => `${String(n)}That’s the end.`,
          (n) => `We paid. ${String(n)}Later we hiked far.`,
        ];
        const listed = (shown: string): string =>
          shown.replace(regex("(?<=^|\\.\\s)([0-9]+) ?", "u"), "$1. ");
        const said = yield* Effect.forEach(shapes, (shape) =>
          Effect.map(
            sourceOf(itemOf(numbers.map((n) => `<p>${shape(n)}</p>`).join(""), english, "")),
            (source) => voicedOf(saidOf(source)).map((part) => [part.text, part.spoken]),
          ),
        );

        assert.deepStrictEqual(
          said,
          shapes.map((shape) => numbers.map((n) => [shape(n), listed(shape(n))])),
        );
      }),
  );

  it.effect(
    "speaks a paragraph's number written against a word no candidate names, an abbreviation or a short word, as a list's only beside its document's paragraph numbers",
    () =>
      Effect.gen(function* loose() {
        const spoken = (texts: readonly string[]) =>
          Effect.map(
            sourceOf(itemOf(texts.map((text) => `<p>${text}</p>`).join(""), english, "")),
            (source) => voicedOf(saidOf(source)).map((part) => part.spoken),
          );

        assert.deepStrictEqual(
          [
            yield* spoken([
              "1Mr. Pell drove west.",
              "2Then the road ran on.",
              "3Kit slept.",
              "4We stopped at noon.",
              "5Jo woke.",
            ]),
            yield* spoken(["1Mr. Pell ran.", "2Mr. Fox sat.", "3Mrs. Lu hid."]),
            yield* spoken(["1Mr. Pell ran."]),
          ],
          [
            [
              "1. Mr. Pell drove west.",
              "2. Then the road ran on.",
              "3. Kit slept.",
              "4. We stopped at noon.",
              "5. Jo woke.",
            ],
            ["1Mr. Pell ran.", "2Mr. Fox sat.", "3Mrs. Lu hid."],
            ["1Mr. Pell ran."],
          ],
        );
      }),
  );

  it.effect(
    "keeps a poem's line numbers, every fifth, unsaid where a numbered line runs on, and leaves counts every fifth paragraph opens with to read, which refuses them",
    () =>
      Effect.gen(function* poem() {
        const lines = Array.from({ length: 12 }, (_, k) => 5 * (k + 1));
        const spoken = (body: string) =>
          Effect.map(sourceOf(itemOf(body, english, "")), (source) =>
            voicedOf(saidOf(source)).map((part) => part.spoken),
          );

        assert.deepStrictEqual(
          [
            yield* spoken(lines.map((n) => `<p>and on</p><p>${String(n)} I sang on,</p>`).join("")),
            yield* spoken(lines.map((n) => `<p>${String(n)} Boys ran.</p>`).join("")),
          ],
          [
            lines.flatMap(() => ["and on", "I sang on,"]),
            lines.map((n) => `${String(n)} Boys ran.`),
          ],
        );
      }),
  );

  it.effect(
    'joins a verse sentence\'s lines into one part, its line breaks kept and its line numbers unsaid, a line that ends in the article "a" running on, and refuses a count before a capital after a line that ends its sentence or in a list whose capitals stand a space from their counts',
    () =>
      Effect.gen(function* verse() {
        const line = (text: string): string =>
          `<p style="margin-top: 0; margin-bottom: 0">${text}</p>`;
        const spoken = (body: string) =>
          Effect.map(
            Effect.orDie(
              readSource(
                "stimulus.xml",
                utf8.encode(
                  '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="S" xml:lang="en-US">' +
                    `<qti-stimulus-body>${body}</qti-stimulus-body></qti-assessment-stimulus>`,
                ),
              ),
            ),
            (passage) =>
              voicedOf(saidOf(passage)).map((part) => {
                const reading = read(part.spoken, part.document);

                return reading.ok ? reading.script : `refused ${reading.character}`;
              }),
          );
        const stanza = [
          line("5 &#160; &#160; The path bends,"),
          line("&#160; &#160; We climb a"),
          line("&#160; &#160; tall"),
          line("10 &#160; &#160;hill and rest,"),
          line("&#160; &#160; Then we sing a"),
          line("&#160; &#160; song we know"),
          line("15 &#160; &#160;and go home."),
          line("&#160; &#160; We draw a"),
          "<p><br/></p>",
          line("bird in flight."),
          '<p><span class="line-number" data-qti-suppress-tts="computer-read-aloud">20</span>We see a</p>',
          "<p>cool pond.</p>",
          line("We hum."),
          line("We nap."),
          line("We wake."),
          '<p><span class="line-number" data-qti-suppress-tts="computer-read-aloud">25</span>We go.</p>',
        ].join("");

        assert.deepStrictEqual(yield* spoken(stanza), [
          "The path bends,\nWe climb a\ntall\nhill and rest,\nThen we sing a\nsong we know\nand go home.",
          "We draw a\nbird in flight.",
          "We see a\ncool pond.",
          "We hum.",
          "We nap.",
          "We wake.",
          "We go.",
        ]);
        assert.deepStrictEqual(
          yield* spoken(
            [
              line("5 Students ran."),
              line("10 &#160;students walked."),
              line("15 Students biked."),
            ].join(""),
          ),
          ["refused 5", "Ten students walked.", "refused 15"],
        );
        const bare = ["5 Students ran", "10 &#160;students walked", "15 Students biked"];
        const lists = [
          bare.map(line),
          ["5 Students ran,", "10 &#160;students walked,", "15 Students biked."].map(line),
          ["5 Students ran:", "10 &#160;students walked;", "15 Students biked."].map(line),
          ["<ul>", ...bare.map((count) => `<li>${count}</li>`), "</ul>"],
        ];
        assert.deepStrictEqual(
          yield* Effect.forEach(lists, (list) => spoken(list.join(""))),
          lists.map(() => ["refused 5", "Ten students walked.", "refused 15"]),
        );
      }),
  );

  it.effect(
    "joins a numbered poem of 8,000 lines into one part, its blocks growing linearly with its lines",
    () =>
      Effect.gen(function* joinsLinearly() {
        const fewer = 1000;
        const { parts, root } = poemOf(fewer);
        assert.deepStrictEqual(
          verseJoined(
            root,
            parts.map((part) => ({ number: undefined, part })),
          ).length,
          1,
        );

        const growth = yield* blockGrowth("verse", fewer);
        assert.isBelow(
          growth,
          blockGrowthLimit,
          `8 times the lines ran ${growth.toFixed(1)} times the blocks`,
        );
      }),
  );

  it.effect(
    "joins lines only inside a numbered poem's region: never prose, numbered paragraphs, a title, a credit, a form, a list, a line a number opens, a line ending at a colon, a speaker's change, or a lone \"a\" before a word the article never precedes",
    () =>
      Effect.gen(function* verse() {
        const heard = (body: string) =>
          Effect.map(
            Effect.orDie(
              readSource(
                "stimulus.xml",
                utf8.encode(
                  '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="S" xml:lang="en-US">' +
                    `<qti-stimulus-body>${body}</qti-stimulus-body></qti-assessment-stimulus>`,
                ),
              ),
            ),
            (passage) =>
              voicedOf(saidOf(passage)).map((part) => {
                const reading = read(part.spoken, part.document);

                return reading.ok ? reading.script : `refused ${reading.character}`;
              }),
          );
        const silent = (n: number): string =>
          `<span data-qti-suppress-tts="computer-read-aloud">${String(n)}</span>`;
        const paragraphs = (lines: readonly string[]): string =>
          lines.map((line) => `<p>${line}</p>`).join("");
        const numbered = (before: readonly string[], lines: readonly string[]): string =>
          paragraphs([
            ...before,
            `${silent(5)}Rain on the`,
            ...lines,
            "",
            `${silent(10)}The end.`,
          ]).replaceAll("<p></p>", "<p><br/></p>");
        const prose = [
          ["The Kite", "by Pat Moe", "It was a windy day."],
          ["Jo ran down the hill", "and waited."],
          ["Name", "Date", "read the lines below."],
          ["Tools", "3 nails", "1 board", "Steps", "nail the board."],
          ["Bun has a", "that says its name."],
          ["“Where is the bus,” asked Jo", "“by the gate,” said Lu."],
          [1, 2, 3, 4].map(
            (n) =>
              `${silent(n)}${["A Day at the Lake", "We went to the lake.", "Dad said we could swim", "Then a storm came."][n - 1] ?? ""}`,
          ),
        ];

        assert.deepStrictEqual(
          [
            ...(yield* Effect.forEach(prose, (lines) => heard(paragraphs(lines)))),
            yield* heard(numbered([], ["roof we hear a", "low, low drum."])),
            yield* heard(
              numbered(["Adapted from a tale by Pat Moe", "Name:"], ["roof we hear", "it drum."]),
            ),
            yield* heard(numbered([], ["roof", "by Pat Moe", "we sing."])),
            yield* heard(numbered([], ["roof", "3 drops", "fall down."])),
            yield* heard(numbered([], ["roof, we sing:", "a song."])),
            yield* heard(numbered([], ["roof,” said Jo", "and we sang."])),
            yield* heard(numbered([], ["roof, said Jo,", "“and we sang.”"])),
            yield* heard(numbered([], ["roof, the long a", "sounds in rain."])),
            yield* heard(numbered([], ["tin drum has a", "that says its name."])),
          ],
          [
            ["The Kite.", "By Pat Moe.", "It was a windy day."],
            ["Jo ran down the hill.", "And waited."],
            ["Name.", "Date.", "Read the lines below."],
            ["Tools.", "Three nails.", "One board.", "Steps.", "Nail the board."],
            ["refused a", "That says its name."],
            ["Where is the bus, asked Jo.", "By the gate, said Lu."],
            [
              "A Day at the Lake.",
              "We went to the lake.",
              "Dad said we could swim.",
              "Then a storm came.",
            ],
            ["Rain on the\nroof we hear a\nlow, low drum.", "The end."],
            [
              "Adapted from a tale by Pat Moe.",
              "Name.",
              "Rain on the\nroof we hear\nit drum.",
              "The end.",
            ],
            ["Rain on the\nroof.", "By Pat Moe.", "We sing.", "The end."],
            ["Rain on the\nroof.", "Three drops.", "Fall down.", "The end."],
            ["Rain on the\nroof, we sing.", "A song.", "The end."],
            ["Rain on the\nroof, said Jo.", "And we sang.", "The end."],
            ["Rain on the\nroof, said Jo.", "And we sang.", "The end."],
            ["refused a", "Sounds in rain.", "The end."],
            ["refused a", "The end."],
          ],
        );
      }),
  );

  it.effect(
    "ends a numbered poem's joins at the paragraph holding its last numbered line, whatever follows an unstopped last line, a spacer or a stanza's break after it too",
    () =>
      Effect.gen(function* region() {
        const heard = (body: string) =>
          Effect.map(
            Effect.orDie(
              readSource(
                "stimulus.xml",
                utf8.encode(
                  '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="S" xml:lang="en-US">' +
                    `<qti-stimulus-body>${body}</qti-stimulus-body></qti-assessment-stimulus>`,
                ),
              ),
            ),
            (passage) =>
              voicedOf(saidOf(passage)).map((part) => {
                const reading = read(part.spoken, part.document);

                return reading.ok ? reading.script : `refused ${reading.character}`;
              }),
          );
        const silent = (n: number): string =>
          `<span data-qti-suppress-tts="computer-read-aloud">${String(n)}</span>`;
        const lines = [
          "the moon climbs high",
          "the frogs all hum",
          "the reeds bend low",
          "the owls look down",
          "the pond lies still",
          "the mice creep out",
          "the barn sleeps dark",
          "the stars blink slow",
          "the night runs on",
          "and off we drift",
        ];
        const poem = lines
          .map((line, at) => `<p>${(at + 1) % 5 === 0 ? silent(at + 1) : ""}${line}</p>`)
          .join("");
        const stanzas = `<p>${lines
          .slice(0, 5)
          .map((line, at) => `${at === 4 ? silent(5) : ""}${line}`)
          .join("<br/>")}</p><p><br/></p><p>${lines
          .slice(5)
          .map((line, at) => `${at === 4 ? silent(10) : ""}${line}`)
          .join("<br/>")}</p>`;
        const after = [
          "from Songs for Us by Lu Ray",
          "Copyright © 1987 by Lu Ray. Used by permission.",
          "Reprinted with permission of the author.",
          "Look at the lines. Then answer each question.",
        ];
        const opened = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
        const joined = opened(`${lines.join("\n")}.`);
        const stanzaJoined = opened(`${lines.slice(0, 5).join(" ")}\n${lines.slice(5).join(" ")}.`);

        assert.deepStrictEqual(
          [
            ...(yield* Effect.forEach(after, (follower) => heard(`${poem}<p>${follower}</p>`))),
            yield* heard(`${stanzas}<p>${after[0] ?? ""}</p>`),
            yield* heard(`${poem}<p>till dawn</p><p><br/></p><p>${after[0] ?? ""}</p>`),
            yield* heard(`${poem}<p>till dawn</p><p>${after[0] ?? ""}</p>`),
            yield* heard(`${poem}<p>${after[0] ?? ""}</p><p>&#160;</p><p>Look at the lines.</p>`),
            yield* heard(`${poem}<p>${after[0] ?? ""}</p><p><br/></p>`),
            yield* heard(
              `${poem}<p>Look at the lines and answer</p><p>each question below</p><p>&#160;</p>`,
            ),
          ],
          [
            [joined, "From Songs for Us by Lu Ray."],
            [joined, "Copyright nineteen eighty-seven by Lu Ray. Used by permission."],
            [joined, "Reprinted with permission of the author."],
            [joined, "Look at the lines. Then answer each question."],
            [stanzaJoined, "From Songs for Us by Lu Ray."],
            [joined, "Till dawn.", "From Songs for Us by Lu Ray."],
            [joined, "Till dawn.", "From Songs for Us by Lu Ray."],
            [joined, "From Songs for Us by Lu Ray.", "Look at the lines."],
            [joined, "From Songs for Us by Lu Ray."],
            [joined, "Look at the lines and answer.", "Each question below."],
          ],
        );

        const hums = Array.from({ length: 22 }, (_, at) => (at === 0 ? "we hum" : "and hum"));
        assert.deepStrictEqual(
          yield* heard(
            hums
              .map((line, at) => `<p>${(at + 1) % 10 === 0 ? silent(at + 1) : ""}${line}</p>`)
              .join(""),
          ),
          [opened(`${hums.slice(0, 20).join("\n")}.`), "And hum.", "And hum."],
        );
      }),
  );

  it.effect(
    "refuses an interaction two of whose choices are written apart but heard alike, a mark or a space apart, until they are marked silent, and keeps every said choice",
    () =>
      Effect.gen(function* choices() {
        const interaction = (
          written: readonly (readonly [string, string])[],
          silence: string,
        ): string =>
          `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">${written
            .map(
              ([id, text]) =>
                `<qti-simple-choice identifier="${id}"${silence}>${text}</qti-simple-choice>`,
            )
            .join("")}</qti-choice-interaction>`;
        const mathml = (content: string, display: string): string =>
          `<math xmlns="http://www.w3.org/1998/Math/MathML"${display}>${content}</math>`;
        const said = (body: string) =>
          Effect.map(sourceOf(itemOf(body, english, "")), (source) => {
            const { findings, parts } = saidOf(source);

            return [
              findings.filter((finding) => finding.kind === "alike").length,
              parts.map((part) => part.text),
            ] as const;
          });

        assert.deepStrictEqual(
          [
            yield* said(
              `<p>Pick one.</p>${interaction(
                [
                  ["A", "Pip's hat"],
                  ["B", "Pips' hat"],
                ],
                "",
              )}${interaction(
                [
                  ["C", "The cat"],
                  ["D", "The dog"],
                  ["E", "The dog"],
                ],
                "",
              )}`,
            ),
            yield* said(
              interaction(
                [
                  ["A", "A well-known man"],
                  ["B", "A well known man"],
                ],
                "",
              ),
            ),
            yield* said(
              interaction(
                [
                  ["A", "We read every day."],
                  ["B", "We read everyday."],
                ],
                "",
              ),
            ),
            yield* said(
              `<p>Pip lost <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="A">its</qti-inline-choice><qti-inline-choice identifier="B">it's</qti-inline-choice></qti-inline-choice-interaction> hat.</p>`,
            ),
            yield* said(
              `<p>Pip lost <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="A" data-qti-suppress-tts="computer-read-aloud">its</qti-inline-choice><qti-inline-choice identifier="B" data-qti-suppress-tts="computer-read-aloud">it's</qti-inline-choice></qti-inline-choice-interaction> hat.</p>`,
            ),
            yield* said(
              interaction(
                [
                  ["A", "Pip ran; Kit hid."],
                  ["B", "Pip ran, Kit hid."],
                ],
                ' data-qti-suppress-tts="computer-read-aloud"',
              ),
            ),
            yield* said(
              `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Pip ran; Kit hid.</qti-simple-choice><qti-simple-choice identifier="B" data-qti-suppress-tts="computer-read-aloud">Pip ran, Kit hid.</qti-simple-choice></qti-choice-interaction>`,
            ),
            ...(yield* Effect.forEach(
              [
                [String.raw`\frac{5}{8}`, String.raw`\frac{3}{8}`, "of the loaf", "of the loaf."],
                [String.raw`\frac{5}{8}`, String.raw`\frac{5}{8}`, "of the loaf", "of the loaf."],
              ],
              ([one, other, before, after]) =>
                said(
                  interaction(
                    [
                      ["A", `<span data-latex="${one ?? ""}"></span> ${before ?? ""}`],
                      ["B", `<span data-latex="${other ?? ""}"></span> ${after ?? ""}`],
                    ],
                    "",
                  ),
                ),
            )),
            ...(yield* Effect.forEach(
              [
                ["Pip's hat", "<em>Pips'</em> hat"],
                ["It's mine.", "<strong>Its</strong> mine."],
                ['<span class="u">Pip\'s</span> hat', '<span class="u">Pips\'</span> hat'],
                ["Let's eat<span>,</span> Kit.", "Lets eat Kit."],
                ['<span id="w1">Pip\'s</span> hat', '<span id="w2">Pips\'</span> hat'],
                ['<span class="a">Pip\'s</span> hat', '<span class="b">Pips\'</span> hat'],
                ['<span data-mark="1">Pip\'s</span> hat', '<span data-mark="2">Pips\'</span> hat'],
                ['<span data-mark="1"></span>Pip\'s hat', '<span data-mark="2"></span>Pips\' hat'],
                [
                  '<img src="kite.png" alt="a blue kite" data-testid="k1" data-id="1"/>',
                  '<img src="kite.png" alt="a blue kite." data-testid="k2"/>',
                ],
                [
                  `${mathml('<mfrac id="f1"><mn>5</mn><mn>8</mn></mfrac>', "")} of the loaf`,
                  `${mathml('<mrow class="m"> <mfrac style="color: red"> <mn>5</mn> <mn>8</mn> </mfrac> </mrow>', ' display="block"')} of the loaf.`,
                ],
                [
                  '<img src="kite.png" alt="a blue kite"/>',
                  '<img src="kite.png" alt="a blue kite."/>',
                ],
                [
                  '<img src="kite.png" alt="a blue kite"/>',
                  '<img src="kites.png" alt="a blue kite."/>',
                ],
              ],
              ([one, other]) =>
                said(
                  interaction(
                    [
                      ["A", one ?? ""],
                      ["B", other ?? ""],
                    ],
                    "",
                  ),
                ),
            )),
            yield* said(
              interaction(
                [
                  [
                    "A",
                    '<math xmlns="http://www.w3.org/1998/Math/MathML"><mfrac><mn>5</mn><mn>8</mn></mfrac></math> of the loaf',
                  ],
                  [
                    "B",
                    '<math xmlns="http://www.w3.org/1998/Math/MathML"><mfrac><mn>3</mn><mn>8</mn></mfrac></math> of the loaf.',
                  ],
                ],
                "",
              ),
            ),
          ],
          [
            [1, ["Pick one.", "Pip's hat", "Pips' hat", "The cat", "The dog", "The dog"]],
            [1, ["A well-known man", "A well known man"]],
            [1, ["We read every day.", "We read everyday."]],
            [1, ["Pip lost __ hat.", "its", "it's"]],
            [0, ["Pip lost __ hat."]],
            [0, []],
            [0, ["Pip ran; Kit hid."]],
            [0, ["of the loaf", "of the loaf."]],
            [1, ["of the loaf", "of the loaf."]],
            [1, ["Pip's hat", "Pips' hat"]],
            [1, ["It's mine.", "Its mine."]],
            [1, ["Pip's hat", "Pips' hat"]],
            [1, ["Let's eat, Kit.", "Lets eat Kit."]],
            [1, ["Pip's hat", "Pips' hat"]],
            [1, ["Pip's hat", "Pips' hat"]],
            [1, ["Pip's hat", "Pips' hat"]],
            [1, ["Pip's hat", "Pips' hat"]],
            [1, ["a blue kite", "a blue kite."]],
            [1, ["of the loaf", "of the loaf."]],
            [1, ["a blue kite", "a blue kite."]],
            [0, ["a blue kite", "a blue kite."]],
            [0, ["of the loaf", "of the loaf."]],
          ],
        );
      }),
  );

  it.effect(
    "speaks a pair written as a clock's as a ratio in a sentence that names a ratio, or alone as a part in a document about ratios and never the clock, and as a time anywhere else",
    () =>
      Effect.gen(function* ratios() {
        const spoken = (paragraphs: readonly string[]) =>
          Effect.map(
            Effect.orDie(
              readSource(
                "stimulus.xml",
                utf8.encode(
                  '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="S" xml:lang="en-US">' +
                    `<qti-stimulus-body>${paragraphs.map((each) => `<p>${each}</p>`).join("")}</qti-stimulus-body></qti-assessment-stimulus>`,
                ),
              ),
            ),
            (passage) =>
              voicedOf(saidOf(passage)).map((part) => {
                const reading = read(part.spoken, part.document);

                return reading.ok ? reading.script : `refused ${reading.character}`;
              }),
          );

        assert.deepStrictEqual(
          yield* spoken([
            "Which ratio compares the red beads to the blue beads?",
            "13:20",
            "20:13",
          ]),
          [
            "Which ratio compares the red beads to the blue beads?",
            "Thirteen to twenty.",
            "Twenty to thirteen.",
          ],
        );
        assert.deepStrictEqual(
          yield* spoken([
            "Class opens at 8:15.",
            "The ratio of cats to dogs is 12:15.",
            "How many times as many dogs are there?",
            "Read Mark 3:16 aloud for the ratio.",
            "What time is it when the ratio quiz ends at 3:45?",
            "Ratio 11:14",
            "The ratio was checked at 9:15 and again after 10:05.",
            "Kim's ratio of laps was 4:5, and her finish was 7:42.",
            "The ratios are 3:14, 12:15 and 13:16.",
            "The ratio of hits to swings is 12:15 for each hour of play.",
            "The ratio of pens to pads is about 4:15.",
            "Which ratio is the simplest form of 12:16?",
            "The ratio quiz is 10:45 p.m.",
            "The best time to check the ratio is 8:15.",
            "The ratio was 12:15, and 9:45 was when it rang.",
            "The ratio lesson is 10:45 on Monday.",
          ]),
          [
            "Class opens at eight fifteen.",
            "The ratio of cats to dogs is twelve to fifteen.",
            "How many times as many dogs are there?",
            "Read Mark three sixteen aloud for the ratio.",
            "What time is it when the ratio quiz ends at three forty-five?",
            "Ratio eleven to fourteen.",
            "The ratio was checked at nine fifteen and again after ten oh five.",
            "Kim's ratio of laps was four to five, and her finish was seven forty-two.",
            "The ratios are three to fourteen, twelve to fifteen and thirteen to sixteen.",
            "The ratio of hits to swings is twelve to fifteen for each hour of play.",
            "The ratio of pens to pads is about four to fifteen.",
            "Which ratio is the simplest form of twelve to sixteen?",
            "The ratio quiz is ten forty-five p.m.",
            "The best time to check the ratio is eight fifteen.",
            "The ratio was twelve to fifteen, and nine forty-five was when it rang.",
            "The ratio lesson is ten forty-five on Monday.",
          ],
        );
        assert.deepStrictEqual(
          yield* spoken(["The boat left at 10:45.", "It came back at 11:20."]),
          ["The boat left at ten forty-five.", "It came back at eleven twenty."],
        );
        assert.deepStrictEqual(
          yield* spoken(["When does the ratio of vans to cars reach 3 to 1?", "7:45", "8:15"]),
          [
            "When does the ratio of vans to cars reach three to one?",
            "Seven forty-five.",
            "Eight fifteen.",
          ],
        );
        assert.deepStrictEqual(
          yield* spoken(["Which ratio of laps is right?", "Noon came.", "12:15"]),
          ["Which ratio of laps is right?", "Noon came.", "Twelve fifteen."],
        );
      }),
  );

  it.effect(
    "speaks no part for a passage's line drawn in underscores alone, and keeps an item's blank",
    () =>
      Effect.gen(function* rules() {
        const passage = yield* Effect.orDie(
          readSource(
            "stimulus.xml",
            utf8.encode(
              '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="S" xml:lang="en-US">' +
                "<qti-stimulus-body><p>The fox ran.</p><p>________</p><p>The hen sat.</p></qti-stimulus-body>" +
                "</qti-assessment-stimulus>",
            ),
          ),
        );
        const item = yield* sourceOf(itemOf("<p>The fox ran.</p><p>__</p>", english, ""));

        assert.deepStrictEqual(
          [passage, item].map((source) => voicedOf(saidOf(source)).map((part) => part.text)),
          [
            ["The fox ran.", "The hen sat."],
            ["The fox ran.", "__"],
          ],
        );
      }),
  );

  it.effect(
    "speaks every other number as shown: decimals, units in choices and cells, equations, units' names, and two glued counts",
    () =>
      Effect.gen(function* nearMisses() {
        const numbers = Array.from({ length: 12 }, (_, k) => k + 1);
        const paragraphs = (shape: (n: number) => string): string =>
          numbers.map((n) => `<p>${shape(n)}</p>`).join("");
        const choices = (unit: string): string => {
          const listed = numbers
            .map(
              (n) =>
                `<qti-simple-choice identifier="C${String(n)}">${String(n)} ${unit}</qti-simple-choice>`,
            )
            .join("");

          return `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">${listed}</qti-choice-interaction>`;
        };
        const bodies = [
          paragraphs((n) => `It holds ${String(n)}.5 L now.`),
          paragraphs((n) => `It weighs 9.${String(n)} N.`),
          paragraphs((n) => `${String(n)}Kx + 3 = 5`),
          paragraphs((n) => `${String(n)}Feet is the length.`),
          paragraphs((n) => `${String(n)} Hours went by.`),
          paragraphs((n) => `It is 4.${String(n)} Then we add.`),
          ...["N", "A", "L", "J", "Hours", "Inches"].map(choices),
          `<table><tr>${numbers.map((n) => `<td>${String(n)} A</td>`).join("")}</tr></table>`,
          `<p>4Boys ran.</p><p>5Girls sat.</p>`,
          `<p>5 A current flows.</p><p>6 A current flows.</p>`,
        ];
        const said = yield* Effect.forEach(bodies, (body) =>
          Effect.map(sourceOf(itemOf(body, english, "")), (source) =>
            voicedOf(saidOf(source)).filter((part) => part.spoken !== part.text),
          ),
        );

        assert.deepStrictEqual(
          said,
          bodies.map(() => []),
        );
      }),
  );

  it.effect(
    "says a prompt and each choice on its own, an image by its alt, and nothing silenced",
    () =>
      Effect.gen(function* parts() {
        const source = yield* sourceOf(
          itemOf(
            '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">' +
              "<qti-prompt>Pick the animal.</qti-prompt>" +
              '<qti-simple-choice identifier="A"><p>A cat</p></qti-simple-choice>' +
              '<qti-simple-choice identifier="B"><img src="b.png" alt="a dog"/></qti-simple-choice>' +
              '<qti-simple-choice identifier="C" data-qti-suppress-tts="computer-read-aloud">7</qti-simple-choice>' +
              "</qti-choice-interaction>",
            english,
            "",
          ),
        );
        const said = voicedOf(saidOf(source));

        assert.deepStrictEqual(
          said.map((part) => [part.text, part.identifier ?? "", part.lang ?? ""]),
          [
            ["Pick the animal.", "", "en-US"],
            ["A cat", "A", "en-US"],
            ["a dog", "B", "en-US"],
          ],
        );
        assert.deepStrictEqual(
          said.map((part) => part.path),
          [
            "qti-assessment-item/qti-item-body/qti-choice-interaction/qti-prompt",
            "qti-assessment-item/qti-item-body/qti-choice-interaction/qti-simple-choice[1]",
            "qti-assessment-item/qti-item-body/qti-choice-interaction/qti-simple-choice[2]",
          ],
        );
      }),
  );

  it.effect(
    "reads a choice's nested blocks apart, a stated reading in place, a hotspot by its aria-label",
    () =>
      Effect.gen(function* blocks() {
        const source = yield* sourceOf(
          itemOf(
            '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">' +
              '<qti-simple-choice identifier="A"><div><p>Cats</p><p>Dogs</p></div></qti-simple-choice>' +
              '<qti-simple-choice identifier="B" data-ssml=\'{"sub":{"alias":"one half"}}\'>1/2</qti-simple-choice>' +
              "</qti-choice-interaction>" +
              '<qti-hotspot-interaction response-identifier="RESPONSE" max-choices="1"><img src="m.png" alt="a map of the town"/>' +
              '<qti-hotspot-choice identifier="H" shape="circle" coords="1,1,1" aria-label="the airport"/>' +
              "</qti-hotspot-interaction>",
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          voicedOf(saidOf(source)).map((part) => [part.text, part.identifier ?? ""]),
          [
            ["Cats Dogs", "A"],
            ["one half", "B"],
            ["a map of the town", ""],
            ["the airport", "H"],
          ],
        );
        assert.deepStrictEqual(qcOf(source), []);
      }),
  );

  it.effect(
    "keeps givens written one to a line apart, a line break, a new line or a blank line between them, each its own sentence",
    () =>
      Effect.gen(function* inRuns() {
        const words = [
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
        ];
        const breaks = ["<br/>", "\n", "<br/><br/>"];
        const numbers = Array.from({ length: 9 }, (_, k) => k + 1);
        const scripts = yield* Effect.forEach(
          numbers.flatMap((n) => breaks.map((gap) => ({ gap, n }))),
          ({ gap, n }) =>
            Effect.map(
              sourceOf(
                itemOf(`<p>In △PQR, PQ = ${String(n)}${gap}QR = ${String(n + 1)}</p>`, english, ""),
              ),
              (source) =>
                voicedOf(saidOf(source))
                  .map((part) => read(part.spoken, part.document))
                  .map((reading) => (reading.ok ? reading.script : "refused"))
                  .join(" | "),
            ),
        );

        assert.deepStrictEqual(
          scripts,
          numbers.flatMap((n) =>
            breaks.map(
              () =>
                `In triangle P Q R, P Q equals ${words[n - 1] ?? ""}. Q R equals ${words[n] ?? ""}.`,
            ),
          ),
        );
      }),
  );

  it.effect(
    "reads a line break, a blank, an Inline Choice's blank in its run and each option apart, an End Attempt, a Hottext, a gap and an associable hotspot, and no run of zero-width spaces",
    () =>
      Effect.gen(function* inRuns() {
        const source = yield* sourceOf(
          itemOf(
            "<p>One<br/>two.</p>" +
              "<p>&#8203; &#xFEFF;&#x2060;&#x200C;</p>" +
              "<p>The area is 5<sup>2</sup> square feet.</p>" +
              "<p>If f(n) = 4(1/3)<sup>n</sup> and g(n) = 5(2)<sup>n</sup>, find f(2).</p>" +
              '<p>Pick <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="a">red</qti-inline-choice><qti-inline-choice identifier="b">blue</qti-inline-choice></qti-inline-choice-interaction> now.</p>' +
              '<p>Then press <qti-end-attempt-interaction response-identifier="RESPONSE" title="Finish"/> here.</p>' +
              '<qti-hottext-interaction response-identifier="RESPONSE" max-choices="1"><p>The <qti-hottext identifier="h">cat</qti-hottext> sat.</p></qti-hottext-interaction>' +
              '<qti-gap-match-interaction response-identifier="RESPONSE" max-associations="1"><qti-gap-text identifier="g" match-max="1">cats</qti-gap-text><p>I like <qti-gap identifier="G"/> best.</p></qti-gap-match-interaction>' +
              '<qti-graphic-associate-interaction response-identifier="RESPONSE" max-associations="1"><img src="m.png" alt="a map of the town"/><qti-associable-hotspot identifier="P" shape="circle" coords="1,1,1" match-max="1" hotspot-label="the park"/></qti-graphic-associate-interaction>',
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          voicedOf(saidOf(source)).map((part) => part.text),
          [
            "One two.",
            "The area is 5² square feet.",
            "If f(n) = 4(1/3)ⁿ and g(n) = 5(2)ⁿ, find f(2).",
            "Pick __ now.",
            "red",
            "blue",
            "Then press Finish here.",
            "The cat sat.",
            "cat",
            "cats",
            "I like __ best.",
            "a map of the town",
            "the park",
          ],
        );
        assert.deepStrictEqual(qcOf(source), []);
      }),
  );

  it.effect(
    "says feedback as its own part, never in the words of the choice or the run around it",
    () =>
      Effect.gen(function* feedback() {
        const source = yield* sourceOf(
          itemOf(
            '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">' +
              '<qti-simple-choice identifier="A">Apple <qti-feedback-inline outcome-identifier="FEEDBACK" identifier="A" show-hide="show">Right, it is red.</qti-feedback-inline></qti-simple-choice>' +
              "</qti-choice-interaction>" +
              '<p>Done. <qti-feedback-inline outcome-identifier="FEEDBACK" identifier="B" show-hide="show">Good.</qti-feedback-inline></p>',
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          voicedOf(saidOf(source)).map((part) => [part.text, part.path]),
          [
            ["Apple", "qti-assessment-item/qti-item-body/qti-choice-interaction/qti-simple-choice"],
            [
              "Right, it is red.",
              "qti-assessment-item/qti-item-body/qti-choice-interaction/qti-simple-choice/qti-feedback-inline",
            ],
            ["Done.", "qti-assessment-item/qti-item-body/p"],
            ["Good.", "qti-assessment-item/qti-item-body/p/qti-feedback-inline"],
          ],
        );
        assert.deepStrictEqual(qcOf(source), []);
      }),
  );

  it.effect(
    "says an answer box nothing where a formula draws it, by the page's one slot rule, and refuses one conditional content draws",
    () =>
      Effect.gen(function* slots() {
        const box =
          '<p>Type <qti-text-entry-interaction response-identifier="RESPONSE" id="box"/> here.</p>';
        const outcomes = probeStands.flatMap((stand) =>
          probeSlotCounts.map((count) => ({ count, stand })),
        );
        const said = yield* Effect.forEach(outcomes, ({ count, stand }) =>
          Effect.map(
            sourceOf(itemOf(box + stand.body(count), english, stand.modal(count))),
            (source) => ({
              name: `${String(count)} slot(s) in ${stand.name}`,
              slot: saidOf(source).findings.some((finding) => finding.kind === "slot"),
              texts: voicedOf(saidOf(source)).map((part) => part.text),
            }),
          ),
        );

        assert.deepStrictEqual(
          said,
          outcomes.map(({ count, stand }) => ({
            name: `${String(count)} slot(s) in ${stand.name}`,
            slot: stand.where === "conditional",
            texts: [
              stand.where === "body" && count * stand.copies === 1 ? "Type here." : "Type __ here.",
              ...stand.said,
            ],
          })),
        );
      }),
  );

  it.effect(
    "refuses a drawn box hidden from assistive technology where its formula says it, and a formula that draws more boxes than it says blanks",
    () =>
      Effect.gen(function* drawnBoxes() {
        const cases = drawnBoxMarks.flatMap((mark) =>
          drawnAlts.flatMap((alt) => [1, 2].map((boxes) => ({ alt, boxes, mark }))),
        );
        const laws = yield* Effect.forEach(cases, ({ alt, boxes, mark }) => {
          const ids = Array.from({ length: boxes }, (_, index) => `box${String(index + 1)}`);

          return Effect.map(
            sourceOf(
              itemOf(
                `<p>Find <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="${alt.alt}"><mn>3</mn>${ids.map((id) => `<mo>+</mo><mspace xref="${id}"/>`).join("")}</math></p>` +
                  `<p>Type ${ids.map((id) => `<qti-text-entry-interaction response-identifier="RESPONSE" id="${id}"${mark.attributes}/>`).join(" and ")} here.</p>`,
                english,
                "",
              ),
            ),
            (source) => lawsOf(qcOf(source)),
          );
        });

        assert.deepStrictEqual(
          laws,
          cases.map(({ alt, boxes, mark }) =>
            [...new Set([...(alt.blanks < boxes ? ["sayable"] : []), ...mark.laws])].toSorted(),
          ),
        );
      }),
  );

  it.effect(
    "keeps a formula, display block or not, in its sentence's part, and makes each formula a body's own children hold a part of its own",
    () =>
      Effect.gen(function* formulaParts() {
        const formula = (display: string, alt: string): string =>
          `<math xmlns="http://www.w3.org/1998/Math/MathML"${display} alttext="${alt}"><mi>x</mi><mo>+</mo><mspace xref="box"/></math>`;
        const cases = sentenceHolders.flatMap((holder) =>
          ["", ' display="block"'].flatMap((display) =>
            [".", "?"].flatMap((mark) =>
              [false, true].map((boxed) => ({ boxed, display, holder, mark })),
            ),
          ),
        );
        const said = yield* Effect.forEach(cases, ({ boxed, display, holder, mark }) =>
          Effect.map(
            sourceOf(
              itemOf(
                holder.markup(
                  `Solve ${formula(display, boxed ? "x plus blank" : "x plus one")}${mark}`,
                ) +
                  (boxed
                    ? '<p>Type <qti-text-entry-interaction response-identifier="RESPONSE" id="box"/> here.</p>'
                    : ""),
                english,
                "",
              ),
            ),
            (source) => voicedOf(saidOf(source)).map((part) => part.text),
          ),
        );
        const body = yield* Effect.forEach(["", ' display="block"'], (display) =>
          Effect.map(
            sourceOf(
              itemOf(
                `${formula(display, "x plus one")}${formula(display, "y plus two")}`,
                english,
                "",
              ),
            ),
            (source) => voicedOf(saidOf(source)).map((part) => [part.path, part.text]),
          ),
        );

        assert.deepStrictEqual(
          { body, said },
          {
            body: ["", ' display="block"'].map(() => [
              [
                "qti-assessment-item/qti-item-body/{http://www.w3.org/1998/Math/MathML}math[1]",
                "x plus one",
              ],
              [
                "qti-assessment-item/qti-item-body/{http://www.w3.org/1998/Math/MathML}math[2]",
                "y plus two",
              ],
            ]),
            said: cases.map(({ boxed, mark }) => [
              `Solve ${boxed ? "x plus blank" : "x plus one"} ${mark}`,
              ...(boxed ? ["Type here."] : []),
            ]),
          },
        );
      }),
  );

  it.effect(
    "says the implementation guide's long description (5.1.2), its picture and its Text Entry among the body's own children, each held by a seat",
    () =>
      Effect.gen(function* guideExample() {
        const source = yield* sourceOf(
          itemOf(
            '<p>The water cycle is shown.</p><img src="graphics/water_cycle.svg" alt="Picture of the water cycle." aria-describedby="water_cycle_long"/>' +
              '<div id="water_cycle_long" class="qti-visually-hidden long-description"><p>Water evaporates from the sea.</p><p>It falls again as rain.</p></div>' +
              '<qti-text-entry-interaction response-identifier="RESPONSE"/>',
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          {
            hosts: voicedOf(saidOf(source)).map((part) => part.host !== ""),
            refusals: qcOf(source),
            texts: voicedOf(saidOf(source)).map((part) => part.text),
          },
          {
            hosts: [true, true, true, true, true],
            refusals: [],
            texts: [
              "The water cycle is shown.",
              "Picture of the water cycle.",
              "Water evaporates from the sea.",
              "It falls again as rain.",
              "__",
            ],
          },
        );
      }),
  );

  it.effect("says an image object's text whatever the case of its type", () =>
    Effect.gen(function* objects() {
      const source = yield* sourceOf(
        itemOf(
          '<p>See <object data="a.png" type="Image/PNG">a red ball</object> here.</p>',
          english,
          "",
        ),
      );

      assert.deepStrictEqual(
        voicedOf(saidOf(source)).map((part) => part.text),
        ["See a red ball here."],
      );
    }),
  );

  it.effect("names same-named siblings by their place, as plate's walk does", () =>
    Effect.gen(function* paths() {
      const source = yield* sourceOf(
        itemOf("<p>First words.</p><p>Second words.</p>", english, ""),
      );

      assert.deepStrictEqual(
        voicedOf(saidOf(source)).map((part) => part.path),
        ["qti-assessment-item/qti-item-body/p[1]", "qti-assessment-item/qti-item-body/p[2]"],
      );
    }),
  );

  it.effect(
    "says nothing of a silenced body or root, refuses that silence by kind, and reads a body's own xml:lang",
    () =>
      Effect.gen(function* roots() {
        const silencedBody = yield* sourceOf(
          itemOf("<p>Pay ¤ now</p>", english, "").replace(
            "<qti-item-body>",
            '<qti-item-body data-qti-suppress-tts="all">',
          ),
        );
        assert.deepStrictEqual(voicedOf(saidOf(silencedBody)), []);
        assertThat(lawsOf(qcOf(silencedBody)), setOf<string>(["silence"]));

        const silencedRoot = yield* sourceOf(
          itemOf("<p>Pay ¤ now</p>", ` data-qti-suppress-tts="computer-read-aloud"${english}`, ""),
        );
        assert.deepStrictEqual(voicedOf(saidOf(silencedRoot)), []);
        assertThat(lawsOf(qcOf(silencedRoot)), setOf<string>(["silence"]));

        const passage = yield* Effect.orDie(
          readSource(
            "stimulus.xml",
            utf8.encode(
              '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="S" xml:lang="en-US">' +
                '<qti-stimulus-body><div data-qti-suppress-tts="computer-read-aloud"><p>Pay ¤ now</p></div></qti-stimulus-body>' +
                "</qti-assessment-stimulus>",
            ),
          ),
        );
        assert.deepStrictEqual(qcOf(passage), []);
        assert.deepStrictEqual(voicedOf(saidOf(passage)), []);

        const media = yield* sourceOf(
          itemOf(
            '<qti-media-interaction response-identifier="RESPONSE" max-plays="1"><audio src="a.webm">Pay ¤ now</audio></qti-media-interaction>',
            english,
            "",
          ),
        );
        assert.deepStrictEqual(qcOf(media), []);

        const wrapped = yield* sourceOf(
          itemOf('<div data-qti-suppress-tts="all"><p>Pay ¤</p></div>', english, ""),
        );
        assertThat(lawsOf(qcOf(wrapped)), setOf<string>(["silence"]));

        const spanishBody = yield* sourceOf(
          itemOf("<p>Lee la pregunta.</p>", english, "").replace(
            "<qti-item-body>",
            '<qti-item-body xml:lang="es">',
          ),
        );
        assertThat(lawsOf(qcOf(spanishBody)), setOf<string>(["english"]));

        const modal = yield* sourceOf(
          itemOf(
            "<p>Read the question.</p>",
            english,
            '<qti-modal-feedback outcome-identifier="FEEDBACK" identifier="x" show-hide="show"><p>Good work.</p></qti-modal-feedback>',
          ),
        );
        assert.deepStrictEqual(
          voicedOf(saidOf(modal)).map((part) => part.text),
          ["Read the question.", "Good work."],
        );
        const titled = yield* sourceOf(
          itemOf(
            "<p>Read the question.</p>",
            english,
            '<qti-modal-feedback outcome-identifier="FEEDBACK" identifier="x" show-hide="show" title="Well done"><p>Good work.</p></qti-modal-feedback>',
          ),
        );
        assertThat(lawsOf(qcOf(titled)), setOf<string>(["sayable"]));
      }),
  );

  it.effect("splits a division's text around a block into two runs", () =>
    Effect.gen(function* runs() {
      const source = yield* sourceOf(
        itemOf("<div>First words.<p>Middle.</p>Last words.</div>", english, ""),
      );

      assert.deepStrictEqual(
        voicedOf(saidOf(source)).map((part) => [part.text, part.run, part.end]),
        [
          ["First words.", 0, 1],
          ["Middle.", 0, 1],
          ["Last words.", 2, 3],
        ],
      );
    }),
  );

  it.effect(
    "says a figure that references a catalog and holds a block as one part, each block a sentence and each row of its table its cells' words joined by commas, and keeps every other element's runs",
    () =>
      Effect.gen(function* figures() {
        const source = yield* sourceOf(
          itemOf(
            '<figure data-catalog-idref="map"><img src="m.png" alt="A map of the town"/><figcaption>Source: the town hall</figcaption></figure>' +
              '<figure data-catalog-idref="rain"><table><thead><tr><th>Month</th><th>Rain, in inches</th></tr></thead>' +
              "<tbody><tr><td>May</td><td>3</td></tr><tr><td>June</td><td></td></tr></tbody></table>" +
              "<figcaption>Kept by the school.</figcaption></figure>" +
              '<figure data-catalog-idref="words"><blockquote><p>“We walked to the river.”</p></blockquote>' +
              "<figcaption>A walker’s diary</figcaption></figure>" +
              '<figure><img src="m.png" alt="A map of the farm"/><figcaption>Source: the farmer</figcaption></figure>' +
              '<figure data-catalog-idref="leaf">A map of the park, <em>drawn</em> by hand</figure>' +
              '<div data-catalog-idref="stem"><p>Read the map.</p><p>Type <qti-text-entry-interaction response-identifier="RESPONSE"/> now.</p></div>',
            english,
            "",
          ),
        );
        const body = "qti-assessment-item/qti-item-body";

        assert.deepStrictEqual(
          {
            parts: voicedOf(saidOf(source)).map((part) => [
              part.path,
              part.run,
              part.end,
              part.text,
              part.spoken,
              part.host === "",
            ]),
            refusals: qcOf(source),
          },
          {
            parts: [
              [
                `${body}/figure[1]`,
                0,
                2,
                "A map of the town Source: the town hall",
                "A map of the town. Source: the town hall.",
                false,
              ],
              [
                `${body}/figure[2]`,
                0,
                2,
                "Month Rain, in inches May 3 June Kept by the school.",
                "Month, Rain, in inches. May, 3. June. Kept by the school.",
                false,
              ],
              [
                `${body}/figure[3]`,
                0,
                2,
                "“We walked to the river.” A walker’s diary",
                "“We walked to the river.” A walker’s diary.",
                false,
              ],
              [`${body}/figure[4]`, 0, 1, "A map of the farm", "A map of the farm", false],
              [
                `${body}/figure[4]/figcaption`,
                0,
                1,
                "Source: the farmer",
                "Source: the farmer",
                false,
              ],
              [
                `${body}/figure[5]`,
                0,
                3,
                "A map of the park, drawn by hand",
                "A map of the park, drawn by hand",
                false,
              ],
              [`${body}/div/p[1]`, 0, 1, "Read the map.", "Read the map.", false],
              [`${body}/div/p[2]`, 0, 3, "Type __ now.", "Type __ now.", false],
            ],
            refusals: [],
          },
        );
      }),
  );

  it.effect(
    "refuses a catalog referenced inside a figure said as one part, and a part of its own inside one, and says such a figure's parts as any element's",
    () =>
      Effect.gen(function* figureFindings() {
        const source = yield* sourceOf(
          itemOf(
            '<figure data-catalog-idref="map"><div><p data-catalog-idref="key">A map of the town.</p></div>' +
              '<figure data-catalog-idref="inset"><img src="i.png" alt="The harbour"/><figcaption>An inset</figcaption></figure></figure>' +
              '<figure data-catalog-idref="pick"><div><qti-choice-interaction response-identifier="RESPONSE" max-choices="1">' +
              '<qti-simple-choice identifier="A">A cat</qti-simple-choice></qti-choice-interaction></div><figcaption>Pick one</figcaption></figure>' +
              '<figure data-catalog-idref="note"><p>Well done. <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">You got it.</qti-feedback-inline></p>' +
              "<figcaption>A note</figcaption></figure>",
            english,
            "",
          ),
        );
        const body = "qti-assessment-item/qti-item-body";
        const said = saidOf(source);

        assert.deepStrictEqual(
          {
            findings: said.findings,
            parts: said.parts.map((part) => [part.path, part.text]),
            refusals: qcOf(source).map((refusal) => [refusal.law, refusal.path]),
          },
          {
            findings: [
              { kind: "nested", path: `${body}/figure[1]/div/p` },
              { kind: "nested", path: `${body}/figure[1]/figure` },
              { kind: "enclosed", path: `${body}/figure[2]/div/qti-choice-interaction` },
              { kind: "enclosed", path: `${body}/figure[3]/p/qti-feedback-inline` },
            ],
            parts: [
              [`${body}/figure[1]/div/p`, "A map of the town."],
              [`${body}/figure[1]/figure`, "The harbour An inset"],
              [`${body}/figure[2]/div/qti-choice-interaction/qti-simple-choice`, "A cat"],
              [`${body}/figure[2]/figcaption`, "Pick one"],
              [`${body}/figure[3]/p`, "Well done."],
              [`${body}/figure[3]/p/qti-feedback-inline`, "You got it."],
              [`${body}/figure[3]/figcaption`, "A note"],
            ],
            refusals: [
              ["sayable", `${body}/figure[1]/div/p`],
              ["sayable", `${body}/figure[1]/figure`],
              ["sayable", `${body}/figure[2]/div/qti-choice-interaction`],
              ["sayable", `${body}/figure[3]/p/qti-feedback-inline`],
            ],
          },
        );
      }),
  );

  it.effect(
    "refuses a superscript that opens a block or a cell of a figure said as one part, nothing standing before it on the page, and raises one after a digit in its own block",
    () =>
      Effect.gen(function* figureScripts() {
        const source = yield* sourceOf(
          itemOf(
            '<figure data-catalog-idref="count"><table><tbody><tr><th>Year</th><th>People</th></tr><tr><td>1990</td><td>1200</td></tr></tbody></table>' +
              "<figcaption><sup>1</sup> From a count</figcaption></figure>" +
              '<figure data-catalog-idref="area"><p>Area 3</p><p><sup>2</sup> is a note</p></figure>' +
              '<figure data-catalog-idref="sides"><table><tbody><tr><td>3</td><td><sup>2</sup></td><td>5<sup>2</sup></td></tr></tbody></table></figure>',
            english,
            "",
          ),
        );
        const body = "qti-assessment-item/qti-item-body";
        const said = saidOf(source);

        assert.deepStrictEqual(
          {
            findings: said.findings,
            parts: voicedOf(said).map((part) => [part.path, part.text, part.spoken]),
            refusals: qcOf(source).map((refusal) => [refusal.law, refusal.path]),
          },
          {
            findings: [
              { kind: "script", path: `${body}/figure[1]/figcaption/sup` },
              { kind: "script", path: `${body}/figure[2]/p[2]/sup` },
              { kind: "script", path: `${body}/figure[3]/table/tbody/tr/td[2]/sup` },
            ],
            parts: [
              [
                `${body}/figure[1]`,
                "Year People 1990 1200 From a count",
                "Year, People. 1990, 1200. From a count.",
              ],
              [`${body}/figure[2]`, "Area 3 is a note", "Area 3. is a note."],
              [`${body}/figure[3]`, "3 5²", "3, 5²."],
            ],
            refusals: [
              ["sayable", `${body}/figure[1]/figcaption/sup`],
              ["sayable", `${body}/figure[2]/p[2]/sup`],
              ["sayable", `${body}/figure[3]/table/tbody/tr/td[2]/sup`],
            ],
          },
        );
      }),
  );

  it.effect(
    "says an Inline Choice's blank in its run, never its data-prompt, and each option not silenced as a part of its own at its qti-inline-choice, and an End Attempt's title in its run",
    () =>
      Effect.gen(function* inRun() {
        const source = yield* sourceOf(
          itemOf(
            "<p>The river is the " +
              '<qti-inline-choice-interaction response-identifier="RESPONSE">' +
              '<qti-inline-choice identifier="S">Seine</qti-inline-choice>' +
              '<qti-inline-choice identifier="L">Loire</qti-inline-choice>' +
              "</qti-inline-choice-interaction> today.</p>" +
              '<p>Ask for a <qti-end-attempt-interaction response-identifier="HINT" title="Hint"/> now.</p>' +
              '<p>We sail <qti-inline-choice-interaction response-identifier="WAY" data-prompt="pick a way">' +
              '<qti-inline-choice identifier="U">upstream</qti-inline-choice>' +
              '<qti-inline-choice identifier="D" data-qti-suppress-tts="computer-read-aloud">downstream</qti-inline-choice>' +
              "</qti-inline-choice-interaction> at noon.</p>",
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          voicedOf(saidOf(source)).map((part) => [part.path, part.text]),
          [
            ["qti-assessment-item/qti-item-body/p[1]", "The river is the __ today."],
            [
              "qti-assessment-item/qti-item-body/p[1]/qti-inline-choice-interaction/qti-inline-choice[1]",
              "Seine",
            ],
            [
              "qti-assessment-item/qti-item-body/p[1]/qti-inline-choice-interaction/qti-inline-choice[2]",
              "Loire",
            ],
            ["qti-assessment-item/qti-item-body/p[2]", "Ask for a Hint now."],
            ["qti-assessment-item/qti-item-body/p[3]", "We sail __ at noon."],
            [
              "qti-assessment-item/qti-item-body/p[3]/qti-inline-choice-interaction/qti-inline-choice[1]",
              "upstream",
            ],
          ],
        );
      }),
  );

  it.effect(
    "finds a drop-down's option of dashes alone and a lone x beside a symbol, a letter among letters said, and gathers the options of a drop-down in a Hottext once",
    () =>
      Effect.gen(function* options() {
        const choice = (id: string, text: string): string =>
          `<qti-inline-choice identifier="${id}">${text}</qti-inline-choice>`;
        const dropDown = (...texts: readonly string[]): string =>
          `<qti-inline-choice-interaction response-identifier="RESPONSE">${texts
            .map((text, at) => choice(`c${String(at)}`, text))
            .join("")}</qti-inline-choice-interaction>`;
        const found = (body: string) =>
          Effect.map(sourceOf(itemOf(body, english, "")), (source) => {
            const said = saidOf(source);

            return [
              said.parts.map((part) => part.text),
              said.findings
                .filter((finding) => finding.kind === "option")
                .map((finding) => finding.path.replace("qti-assessment-item/qti-item-body/", "")),
            ] as const;
          });

        assert.deepStrictEqual(
          [
            yield* found(`<p>7 ${dropDown("+", "X")} 2</p>`),
            yield* found(`<table><tr><td>7 ${dropDown("×", "x")} 2</td></tr></table>`),
            yield* found(`<p>Let ${dropDown("x", "y", "n")} be 2.</p>`),
            yield* found(`<p>7 ${dropDown("x", "≈")} 2</p>`),
            yield* found(`<p>7 ${dropDown("%", "X")} 2</p>`),
            yield* found(`<p>Sam ${dropDown("--", "—", "ran")} home.</p>`),
            yield* found(
              `<qti-hottext-interaction response-identifier="H" max-choices="1"><p>We <qti-hottext identifier="h">sat ${dropDown("in", "out")}</qti-hottext> today.</p></qti-hottext-interaction>`,
            ),
          ],
          [
            [["7 __ 2", "+", "X"], ["p/qti-inline-choice-interaction/qti-inline-choice[2]"]],
            [
              ["7 __ 2", "×", "x"],
              ["table/tr/td/qti-inline-choice-interaction/qti-inline-choice[2]"],
            ],
            [["Let __ be 2.", "x", "y", "n"], []],
            [["7 __ 2", "x", "≈"], ["p/qti-inline-choice-interaction/qti-inline-choice[1]"]],
            [["7 __ 2", "%", "X"], ["p/qti-inline-choice-interaction/qti-inline-choice[2]"]],
            [
              ["Sam __ home.", "--", "—", "ran"],
              [
                "p/qti-inline-choice-interaction/qti-inline-choice[1]",
                "p/qti-inline-choice-interaction/qti-inline-choice[2]",
              ],
            ],
            [["We sat __ today.", "sat __", "in", "out"], []],
          ],
        );
      }),
  );

  it.effect(
    "says an interaction's picture in its run, and a disclosure's and a PCI's markup's whole content as one part",
    () =>
      Effect.gen(function* wholes() {
        const source = yield* sourceOf(
          itemOf(
            '<qti-hotspot-interaction response-identifier="RESPONSE" max-choices="1">' +
              "<qti-prompt>Pick a plot.</qti-prompt>" +
              '<object data="garden.png" type="image/png">A garden</object>' +
              '<qti-hotspot-choice identifier="A" shape="circle" coords="1,1,1" hotspot-label="The pond"/>' +
              "</qti-hotspot-interaction>" +
              "<details><summary>More</summary><p>A note.</p></details>",
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          voicedOf(saidOf(source)).map((part) => [part.path, part.run, part.text]),
          [
            [
              "qti-assessment-item/qti-item-body/qti-hotspot-interaction/qti-prompt",
              0,
              "Pick a plot.",
            ],
            ["qti-assessment-item/qti-item-body/qti-hotspot-interaction", 1, "A garden"],
            [
              "qti-assessment-item/qti-item-body/qti-hotspot-interaction/qti-hotspot-choice",
              0,
              "The pond",
            ],
            ["qti-assessment-item/qti-item-body/details", 0, "More A note."],
          ],
        );
      }),
  );
});

describe("isPlaceholder", () => {
  it("names every WCAG F30 placeholder and picture word followed by nothing but labels, stubs and (a generic one) places, “for” and anything among them, whatever its labels' forms and its separators, and no real alternative: a qualified type alone or with its place, a kind word with its place, a picture word with “of” and what it shows", () => {
    const words = [
      "image",
      "picture",
      "photo",
      "graphic",
      "figure",
      "illustration",
      "icon",
      "spacer",
      "graph",
      "chart",
      "table",
      "diagram",
      "map",
    ];
    const framed = ["", "a ", "the "].flatMap((article) =>
      words.flatMap((word) =>
        ["", " 1", "."].flatMap((after) => [
          `${article}${word}${after}`,
          `${article}${word}${after}`.charAt(0).toUpperCase() +
            `${article}${word}${after}`.slice(1),
        ]),
      ),
    );
    const leaks = [
      "Icon for this question",
      "Placeholder for this question",
      "Alt text for this question",
      "Description for the question",
      "image1",
      "Figure2b for choice A",
      "Picture of option B",
      "Image of an item",
      "Picture of answer choices",
      "Image for step 2",
      "alt text",
      "untitled",
      "undefined",
      "chart.jpg",
      "Oct.PNG",
      "sales\\oct\\top3",
      "0001",
      "img_3",
    ];
    const kinds = ["coordinate", "fraction", "place value", "tape", "scatter", "box"].flatMap(
      (first) => ["grid", "model", "diagram", "plot", "strips"].map((last) => `${first} ${last}`),
    );
    const shapes = ["triangle", "rectangle", "isosceles trapezoid", "analog clock", "protractor"];
    const specific = [
      ...kinds,
      ...shapes,
      "line graph",
      "table",
      "map",
      "bar chart",
      "number line",
    ];
    const generic = [
      "image",
      "picture",
      "figure",
      "graphic",
      "photo",
      "drawing",
      "graph",
      "diagram",
      "chart",
    ].flatMap((word) => [word, `${word}s`, `an ${word}`, `the ${word}s`]);
    const abbreviated = ["fig", "Fig.", "pic", "img", "Imgs"];
    const labels = ["1", "2", "10", "1a", "10b", "A1", "A", "C", "ii", "XIV", "one", "twenty"];
    const nouns = [
      "choice",
      "answer choice",
      "question",
      "item",
      "Part",
      "page",
      "exercise",
      "problem",
      "figure",
      "example",
    ];
    const places = [
      "for this question",
      "for this item",
      "for the passage",
      "in the passage",
      "of the passage",
      ...nouns.flatMap((noun) =>
        ["", "for ", "of ", "in ", "on ", "for the ", "in this "].flatMap((lead) => [
          `${lead}${noun}`,
          ...labels.map((label) => `${lead}${noun} ${label}`),
        ]),
      ),
    ];
    const stubs = [
      "placeholder",
      "here",
      "TBD",
      "to be added",
      "goes here",
      "missing",
      "insert description here",
    ];
    const placed = (word: string): readonly string[] =>
      places.flatMap((place) => [
        `${word} ${place}`,
        `${word.charAt(0).toUpperCase()}${word.slice(1)} ${place}.`,
      ]);
    const labelled = (word: string): readonly string[] =>
      labels.flatMap((label) => [
        `${word} ${label}`,
        `${word} ${label} for this question`,
        `${word} ${label} for choice A`,
        `${word} ${label} of 3`,
        `${word} ${label} and ${label}`,
        `${word} ${label} placeholder`,
      ]);
    const glued = (word: string): readonly string[] =>
      ["1", "2", "10", "1a", "10b"].flatMap((label) => [
        `${word}${label}`,
        `${word}${label} for this question`,
      ]);
    const stubbed = (word: string): readonly string[] => [
      ...stubs.flatMap((stub) => [`${word} ${stub}`, `${word} 1a ${stub}`, `${word}: ${stub}`]),
      `Insert ${word} here`,
      `insert ${word.toLowerCase()} here`,
    ];
    const separators = [",", ";", " –", " -", " /", ":", " (", " ["];
    const punctuated = (word: string): readonly string[] => [
      ...separators.map((separator) => `${word}${separator} for this question`),
      `[${word}] for choice 2`,
      `${word} (choice B)`,
      `${word} #1`,
      `${word}, choice B`,
      `${word} 1-A for this question`,
      `${word} of choice B`,
    ];
    const purposed = [
      "graph for y = 2x + 1",
      "image for choice B, a cat",
      "Figure for Exercise 3",
      "Illustration for the story",
      "Drawing for the poem",
      "Image 2 for the poem",
      "Figure ii for this question",
      "Image one for this question",
    ];
    const contents = [
      "a dog",
      "y = x",
      "y = x + 1",
      "y = -x",
      "x = 3",
      "y = 3",
      "y = 2x + 1",
      "f(x)",
      "y = x²",
      "x and y",
      "π",
      "½",
      "3",
      "3 apples",
      "the story's hero",
    ];
    const described = [
      ...[...generic, ...abbreviated].flatMap((word) =>
        contents.map((content) => `${word} of ${content}`),
      ),
      "image showing 3 apples",
      "figure skater on ice",
      "Picture B shows a cat",
      "Picture one shows a cat",
      "Image here shows a dog",
      "Table 2: Data",
      "Graph: y = x",
      "Figure 1: A right triangle",
      "Image of café",
      "Photo of Zoë",
    ];
    const real = [
      ...words.flatMap((word) => [`${word} of a dog`, `a red ${word} frame`]),
      ...specific.flatMap(placed),
      ...kinds,
      ...shapes,
      "line graph",
      "bar chart",
      "number line",
      ...described,
    ];
    const numerals = ["", "7", "1/2", "2001", "10-5", "3.5"];

    assert.deepStrictEqual(
      [
        [
          ...framed,
          ...leaks,
          ...[...generic, ...abbreviated].flatMap((word) => [
            ...placed(word),
            ...punctuated(word),
            ...labelled(word),
            ...glued(word),
            ...stubbed(word),
          ]),
          ...["table", "Tables", "map"].flatMap((word) => [
            ...labels.map((label) => `${word} ${label}`),
            ...stubbed(word),
          ]),
          ...purposed,
        ].filter((alt) => !isPlaceholder(alt)),
        [...real, ...numerals].filter((alt) => isPlaceholder(alt)),
      ],
      [[], []],
    );
  });
});

describe("speechKey", () => {
  it("gives each vector's key, computed apart by sha256sum", () => {
    for (const vector of vectors) {
      assert.strictEqual(speechKey(vector.script), vector.key, vector.why);
    }
  });

  it("reads each vector's key back from its 32 bytes, and none from bytes of another length", () => {
    for (const vector of vectors) {
      assert.strictEqual(
        speechKeyOfDigest(Uint8Array.fromHex(vector.key)).pipe(Option.getOrUndefined),
        speechKey(vector.script),
        vector.why,
      );
    }
    assert.isTrue(speechKeyOfDigest(new Uint8Array(31)).pipe(Option.isNone), "31 bytes");
    assert.isTrue(speechKeyOfDigest(new Uint8Array(33)).pipe(Option.isNone), "33 bytes");
  });
});

describe("voiced", () => {
  it.effect(
    "refuses while any said sentence is unrecorded, naming it once, and passes once all are",
    () =>
      Effect.gen(function* law() {
        const source = yield* sourceOf(
          itemOf(
            "<p>Read the question.</p><p>Read the question.</p><p>Choose one.</p>",
            english,
            "",
          ),
        );
        const said = saidSentences(source);
        assert.isTrue(said.ok);

        const keys = voicedSentencesOf(said.sentences).map((sentence) => sentence.key);
        for (const sentence of voicedSentencesOf(said.sentences)) {
          const reading = read(sentence.spoken, sentence.document);
          assert.isTrue(reading.ok && speechKey(reading.script) === sentence.key);
        }
        const [first, , last] = keys;
        assert.isDefined(first);
        assert.isDefined(last);

        const none = voiced(source, () => false);
        assert.deepStrictEqual(none.ok ? [] : none.missing, [first, last]);

        const held = new Set<SpeechKey>([first]);
        const partly = voiced(source, (key) => held.has(key));
        assert.deepStrictEqual(partly.ok ? [] : partly.missing, [last]);
        assert.deepStrictEqual(
          speechRefusals(source, (key) => held.has(key)).map((refusal) => [
            refusal.law,
            refusal.path,
          ]),
          [["speech", "qti-assessment-item/qti-item-body/p[3]"]],
        );

        const all = new Set(keys);
        const whole = voiced(source, (key) => all.has(key));
        assert.isTrue(whole.ok);
        assert.deepStrictEqual(whole.voiced.location, "item.xml");
        assert.strictEqual(whole.voiced.sentences.length, 3);
      }),
  );

  it.effect("refuses an item the QC level refuses, whatever is recorded", () =>
    Effect.gen(function* refused() {
      const source = yield* sourceOf(itemOf('<p data-tts-text-hash="00">Read.</p>', english, ""));
      const verdict = voiced(source, () => true);

      assertThat(verdict.ok ? [] : lawsOf(verdict.refusals), setOf<string>(["dialect"]));
    }),
  );
});

describe("speechFactsOf", () => {
  it.effect(
    "asks each key the accepted documents say once, in the order first said, and gives each an entry at the address it is given, none where it is given none, and none for a refused document",
    () =>
      Effect.gen(function* once() {
        const item = saidSentences(
          yield* sourceOf(
            itemOf(
              "<p>Read the question.</p><p>Read the question.</p><p>Choose one.</p>",
              english,
              "",
            ),
          ),
        );
        const passage = saidSentences(
          yield* sourceOf(itemOf("<p>Look again.</p><p>Read the question.</p>", english, "")),
        );
        const refused = saidSentences(
          yield* sourceOf(itemOf('<p data-tts-text-hash="00">Read.</p>', english, "")),
        );
        assert.isTrue(item.ok);
        assert.isTrue(passage.ok);
        assert.isFalse(refused.ok);

        const [question, again, choose] = voicedSentencesOf(item.sentences).map(({ key }) => key);
        const [look, repeated] = voicedSentencesOf(passage.sentences).map(({ key }) => key);
        assert.isDefined(question);
        assert.isDefined(choose);
        assert.isDefined(look);
        assert.strictEqual(again, question, "said twice in the item");
        assert.strictEqual(repeated, question, "said again in the passage");

        const asked: SpeechKey[] = [];
        const facts = speechFactsOf([refused, item, passage], (key) => {
          asked.push(key);

          return key === choose ? Option.none() : Option.some(`media/${key}`);
        });

        assert.deepStrictEqual(asked, [question, choose, look]);
        assert.deepStrictEqual(
          [...facts],
          [
            [question, `media/${question}`],
            [look, `media/${look}`],
          ],
        );
      }),
  );
});

/**
 * A span of a stated reading ({@link STATED_OPEN}): its alias said in place of the text it shows.
 *
 * @param alias The alias, as the `data-ssml` JSON writes it.
 * @param shown The text the span shows.
 * @returns The span.
 */
const statedSpan = (alias: string, shown: string): string =>
  `<span data-ssml='{"sub":{"alias":"${alias}"}}'>${shown}</span>`;

describe("a stated reading", () => {
  it.effect(
    "says a stated reading's alias only where the page's own reading is refused at its words, as `read` says the alias alone, and keeps the page's reading wherever it speaks",
    () =>
      Effect.gen(function* stated() {
        const bodies = [
          `<p>The river runs on, however long ${statedSpan("a storm", "a storm")} lasts.</p>`,
          `<p>We waited, however long ${statedSpan("a storm", "a storm")} lasted, and ${statedSpan("a storm", "a storm")} came.</p>`,
          `<p>The river runs on, however long ${statedSpan("a", "a")} storm lasts.</p>`,
          `<p>Solve ${statedSpan("x", "x")}-3 = 5.</p>`,
          `<p>The ${statedSpan("y", "y")}-axis.</p>`,
          `<p>Add 2 + ${statedSpan("x", "x")}.</p>`,
          `<p>The ${statedSpan("U.S.", "US")} flag.</p>`,
          `<p>Pick ${statedSpan("a", "a")}.</p>`,
          `<p>1The kite rose.</p><p>2It fell.</p><p>3${statedSpan("Later", "Later")} we ran.</p>`,
          `<p>Segment ${statedSpan("A", "A")}-B is long.</p>`,
          `<p>The ${statedSpan("x", "x")}'s value.</p>`,
        ];
        const said = yield* Effect.forEach(bodies, (body) =>
          Effect.map(sourceOf(itemOf(body, english, "")), (source) => voicedOf(saidOf(source))),
        );

        assert.deepStrictEqual(
          said.map((parts) =>
            parts.map((part) => {
              const reading = read(part.spoken, part.document);

              return reading.ok ? reading.script : `refused ${reading.character}`;
            }),
          ),
          [
            ["The river runs on, however long a storm lasts."],
            ["We waited, however long a storm lasted, and a storm came."],
            ["The river runs on, however long A storm lasts."],
            ["Solve X minus three equals five."],
            ["The y-axis."],
            ["Add two plus X."],
            ["The U.S. flag."],
            ["Pick A."],
            ["One. The kite rose.", "Two. It fell.", "Three. Later we ran."],
            ["refused -"],
            ["refused '"],
          ],
        );
        for (const part of said.flat()) {
          const written = read(unmarkedOf(part.spoken), part.document);
          assert.strictEqual(unmarkedOf(part.text), part.text, part.text);
          if (written.ok) {
            assert.deepStrictEqual(read(part.spoken, part.document), written, part.spoken);
          }
        }
      }),
  );

  it.effect(
    "reads a stated reading the page writes against a word, a letter, a digit, an apostrophe, a hyphen, a dash or another stated reading, or sets beside a number, as the page reads it, and lifts one the page sets apart by a space, a bracket, a quotation mark or a stop",
    () =>
      Effect.gen(function* apart() {
        const readingsOf = (body: string) =>
          Effect.map(sourceOf(itemOf(`<p>${body}</p>`, english, "")), (source) =>
            voicedOf(saidOf(source)).map((part) => {
              const written = read(unmarkedOf(part.spoken), part.document);
              assert.isFalse(written.ok, part.spoken);

              return [read(part.spoken, part.document), written] as const;
            }),
          );
        const storm = statedSpan("a storm", "a storm");
        const kept = [
          `However long ${storm}'s rain lasts.`,
          `However long ${storm}s last.`,
          `Count the ${statedSpan("a", "a")}s in the word.`,
          `The ${storm}-1 end.`,
          `The ${storm}-B end.`,
          `The ${statedSpan("a", "a")}th end.`,
          `Let x = ${statedSpan("one", "one")}2 now.`,
          `However long ${statedSpan("a", "a")}${statedSpan("b", "b")} storm lasts.`,
          `However long ${storm}—it lasts.`,
          `4 ${statedSpan("A", "A")} end.`,
          `Buy 5 ${statedSpan("A", "A")} batteries.`,
          `Solve 2 ${statedSpan("a", "a")} = 6.`,
          `However long ${storm} -1 lasts.`,
        ];
        const lifted = [
          `However long ${storm} lasts.`,
          `It lasts, however long ${storm}.`,
          `However long ${storm}, it lasts.`,
          `However long “${statedSpan("a", "a")}” storm lasts.`,
          `It took 4 days, however long ${storm} lasts.`,
        ];

        const keptReadings = yield* Effect.forEach(kept, readingsOf);
        assert.isTrue(
          keptReadings.every((parts) => parts.length > 0),
          "every kept document has a part",
        );
        assert.deepStrictEqual(
          keptReadings.map((parts) => parts.map(([reading]) => reading)),
          keptReadings.map((parts) => parts.map(([, written]) => written)),
        );

        assert.deepStrictEqual(
          (yield* Effect.forEach(lifted, readingsOf)).map((parts) =>
            parts.map(([reading]) =>
              reading.ok ? reading.script : `refused ${reading.character}`,
            ),
          ),
          [
            ["However long a storm lasts."],
            ["It lasts, however long a storm."],
            ["However long a storm, it lasts."],
            ["However long A storm lasts."],
            ["It took four days, however long a storm lasts."],
          ],
        );
      }),
  );

  it.effect(
    "judges choices by the writing the page shows, so a choice that holds a stated reading and one the page writes alike are one writing, said, never heard alike",
    () =>
      Effect.gen(function* alike() {
        const choices = (...written: readonly string[]): string =>
          `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">${written
            .map(
              (text, at) =>
                `<qti-simple-choice identifier="C${String(at)}">${text}</qti-simple-choice>`,
            )
            .join("")}</qti-choice-interaction>`;
        const bodies = [
          choices(statedSpan("Rome", "Rome"), "Rome"),
          choices(`Go to ${statedSpan("Rome", "Rome")} now.`, "Go to Rome now."),
          choices(`Its ${statedSpan("h d i", "h d i")} rose.`, "Its h d i rose."),
          `<p>Pip saw <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="A">${statedSpan("a storm", "a storm")}</qti-inline-choice><qti-inline-choice identifier="B">a storm</qti-inline-choice></qti-inline-choice-interaction> pass.</p>`,
        ];
        const said = yield* Effect.forEach(bodies, (body) =>
          Effect.map(sourceOf(itemOf(body, english, "")), (source) => {
            const walked = saidOf(source);

            return [
              walked.findings.filter((finding) => finding.kind === "alike").length,
              lawsOf(qcOf(source)),
              voicedOf(walked).map((part) => {
                const reading = read(part.spoken, part.document);

                return reading.ok ? reading.script : `refused ${reading.character}`;
              }),
            ] as const;
          }),
        );

        assert.deepStrictEqual(said, [
          [0, [], ["Rome.", "Rome."]],
          [0, [], ["Go to Rome now.", "Go to Rome now."]],
          [0, [], ["Its H D I rose.", "Its H D I rose."]],
          [0, [], ["Pip saw blank pass.", "A storm.", "A storm."]],
        ]);
      }),
  );

  it.effect(
    "says an alias holding a stated reading's mark by a JSON escape as nothing, no words, refused by the Stated law",
    () =>
      Effect.gen(function* forged() {
        const source = yield* sourceOf(
          itemOf(
            `<p>The kite flew, however long ${statedSpan("\\ufffea storm\\uffff", "a storm")} lasted, ${statedSpan("a storm\\uffff", "a storm")} passed and ${statedSpan("\\ufffe", "a storm")} ended.</p>`,
            english,
            "",
          ),
        );

        assert.deepStrictEqual(
          voicedOf(saidOf(source)).map((part) => part.spoken),
          ["The kite flew, however long lasted, passed and ended."],
        );
        assertThat(lawsOf(qcOf(source)), setOf<string>(["stated"]));
      }),
  );

  it.effect(
    "has no document hold a stated reading's mark: XML 1.0 and 1.1 refuse each noncharacter written, referenced, in an attribute, in CDATA, through an entity and as an attribute's default, where the same shapes holding a letter read",
    () =>
      Effect.gen(function* noncharacters() {
        const shapes = (raw: string, reference: string): readonly (readonly [string, string])[] => [
          ["", `<p>A ${raw} b.</p>`],
          ["", `<p>A ${reference} b.</p>`],
          ["", `<p>A &#${String(raw.codePointAt(0) ?? 0)}; b.</p>`],
          ["", `<p><img src="a.png" alt="A ${raw} b"/></p>`],
          ["", `<p><img src="a.png" alt="A ${reference} b"/></p>`],
          ["", `<p><![CDATA[A ${raw} b.]]></p>`],
          [`<!DOCTYPE qti-assessment-item [<!ENTITY e "${reference}">]>`, "<p>A &e; b.</p>"],
          [
            `<!DOCTYPE qti-assessment-item [<!ENTITY e "${reference}">]>`,
            '<p><img src="a.png" alt="A &e; b"/></p>',
          ],
          [
            `<!DOCTYPE qti-assessment-item [<!ATTLIST img alt CDATA "A ${reference} b">]>`,
            '<p><img src="a.png"/></p>',
          ],
          [
            `<!DOCTYPE qti-assessment-item [<!ATTLIST img alt CDATA "A ${raw} b">]>`,
            '<p><img src="a.png"/></p>',
          ],
        ];
        const declarations = ["", '<?xml version="1.0"?>', '<?xml version="1.1"?>'] as const;
        const documentsOf = (raw: string, reference: string): readonly string[] =>
          declarations.flatMap((declaration) =>
            shapes(raw, reference).map(
              ([doctype, body]) => `${declaration}${doctype}${itemOf(body, english, "")}`,
            ),
          );
        const marks = [
          [STATED_OPEN, "&#xFFFE;"],
          [STATED_CLOSE, "&#xFFFF;"],
        ] as const;
        const documents = marks.flatMap(([raw, reference]) => documentsOf(raw, reference));
        const letters = documentsOf("b", "&#x62;");
        const readOf = (xml: string) => Effect.result(readSource("item.xml", utf8.encode(xml)));
        const marked = yield* Effect.forEach(documents, readOf);
        const lettered = yield* Effect.forEach(letters, readOf);

        assert.deepStrictEqual(
          documents.filter((_, at) => marked[at] === undefined || Result.isSuccess(marked[at])),
          [],
        );
        assert.deepStrictEqual(
          letters.filter((_, at) => lettered[at] === undefined || Result.isFailure(lettered[at])),
          [],
        );
        assert.strictEqual(documents.length, 60);
      }),
  );
});
