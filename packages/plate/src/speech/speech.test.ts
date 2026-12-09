/**
 * The read-aloud QC level (`#plate/speech/qc.ts`), the part finder (`#plate/speech/said.ts`), the
 * one resolver's card rule (`#plate/speech/spoken.ts`) and the verdict (`#plate/speech/voiced.ts`),
 * held over synthetic items written apart from the code: a body whose stem is carded, and one
 * construct placed into it at a time and two at a time, every pair of a table of constructs, each
 * with the laws QTI 3.0.1 and this profile say it breaks, transcribed here as the oracle:
 *
 * - Implementation guide 5.2.1: every text and alternative text is said by default; 5.2.1.9:
 *   `data-qti-suppress-tts` `computer-read-aloud` and `all` silence, `screen-reader` does not, and
 *   any other value is outside the shared vocabulary; `aria-hidden` agrees with it.
 * - 5.2.8.3: a catalog's `spoken` card whose `qti-card-entry` for `computer-read-aloud` holds audio
 *   files is a prerecorded "alternative to the written text provided in the default content".
 * - Bjorn's rulings of 2026-12-09 (spec readings `read-aloud-recorded-cards`, `baked-audio-only`):
 *   every sound is a package file the content names; each said part is read by exactly one recorded
 *   card, one `audio/webm` file named `<sha256>.webm`, or silenced, never both; no card is an
 *   orphan; a Media interaction's source is such a file; and every other speech markup is refused.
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
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
import type { SourceDocument } from "#plate/document/source.ts";
import { manifestRefusals, qcOf } from "#plate/speech/qc.ts";
import type { Refusal } from "#plate/speech/qc.ts";
import { isPlaceholder, saidOf } from "#plate/speech/said.ts";
import { saidSentences } from "#plate/speech/voiced.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";

/**
 * The UTF-8 encoder of the items' text.
 */
const utf8 = new TextEncoder();

/**
 * A recording's package path, named by a digest of the suite's own: 64 hex digits, its digits
 * repeated, so each catalog's file is its own.
 *
 * @param digits The digits the digest repeats, one or two.
 * @returns The path.
 */
const take = (digits: string): string => `media/${digits.repeat(64 / digits.length)}.webm`;

/**
 * A catalog whose `spoken` card is its author's recording (implementation guide 5.2.8.3: a
 * `qti-card support="spoken"` holding a `qti-card-entry data-reading-type="computer-read-aloud"`),
 * its entry's content as given.
 *
 * @param id The catalog's id.
 * @param entry The entry's content, its `qti-file-href`s.
 * @returns The catalog.
 */
const recordedCatalog = (id: string, entry: string): string =>
  `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud">${entry}</qti-card-entry></qti-card></qti-catalog>`;

/**
 * One `qti-file-href` of a WebM recording, by its package path.
 *
 * @param href The file's path.
 * @returns The file.
 */
const webm = (href: string): string =>
  `<qti-file-href mime-type="audio/webm">${href}</qti-file-href>`;

/**
 * The stem every item holds, carded, and its catalog.
 */
const stem = {
  catalog: recordedCatalog("stem", webm(take("0"))),
  markup: '<p data-catalog-idref="stem">Read the question.</p>',
} as const;

/**
 * An item of QTI 3.0.1 around a body, in American English, its catalogs after the body.
 *
 * @param body The item body's content.
 * @param catalogs The catalogs.
 * @returns The item's XML.
 */
const itemOf = (body: string, catalogs: string): string =>
  '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="a" title="A" adaptive="false" time-dependent="false" xml:lang="en-US">' +
  '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>' +
  `<qti-item-body>${body}</qti-item-body>${catalogs === "" ? "" : `<qti-catalog-info>${catalogs}</qti-catalog-info>`}</qti-assessment-item>`;

/**
 * Read an item's XML into plate's source view.
 *
 * @param xml The item's XML.
 * @returns Its source.
 */
const sourceOf = (xml: string): Effect.Effect<SourceDocument> =>
  Effect.orDie(readSource("item.xml", utf8.encode(xml)));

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
 * A construct a body may hold: its markup, the catalogs it references (each id its own, so two
 * constructs placed together never share one), and the laws it breaks.
 */
interface Construct {
  readonly catalogs: string;
  readonly laws: readonly Refusal["law"][];
  readonly markup: string;
  readonly name: string;
}

/**
 * The constructs, each placed alone and with every other beside the carded stem.
 */
const constructs: readonly Construct[] = [
  {
    catalogs: recordedCatalog("a1", webm(take("1"))),
    laws: [],
    markup:
      '<p data-catalog-idref="a1">Pay ¤ now, x² + <math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi></math>.</p>',
    name: "a recorded paragraph of any words, said by its recording",
  },
  {
    catalogs: recordedCatalog("a2", webm(take("2"))),
    laws: [],
    markup: '<p data-catalog-idref="a2" xml:lang="fr">Lisez la question.</p>',
    name: "a recorded paragraph in French",
  },
  {
    catalogs: "",
    laws: [],
    markup: '<p data-qti-suppress-tts="computer-read-aloud">12 + 7</p>',
    name: "a silenced paragraph, no card",
  },
  {
    catalogs: "",
    laws: [],
    markup: '<p data-qti-suppress-tts=" all ">Pay ¤ now</p>',
    name: "a suppress value written with spaces around it",
  },
  {
    catalogs: "",
    laws: ["carded"],
    markup: "<p>Read the question.</p>",
    name: "a said paragraph with no card",
  },
  {
    catalogs: "",
    laws: ["carded"],
    markup: '<p data-qti-suppress-tts="screen-reader">Look.</p>',
    name: "a paragraph silenced for a screen reader alone, no card",
  },
  {
    catalogs: recordedCatalog("b1", webm(take("3"))),
    laws: ["carded"],
    markup: '<p data-catalog-idref="b1" data-qti-suppress-tts="computer-read-aloud">Pip.</p>',
    name: "a carded paragraph silenced too",
  },
  {
    catalogs: recordedCatalog("b2", webm(take("4"))),
    laws: ["carded"],
    markup: "",
    name: "a recorded card no part reads",
  },
  {
    catalogs: "",
    laws: ["carded", "silence"],
    markup: '<p data-qti-suppress-tts="none">Look.</p>',
    name: "a suppress value outside the vocabulary",
  },
  {
    catalogs: recordedCatalog("h1", webm(take("5"))),
    laws: ["silence"],
    markup: '<p data-catalog-idref="h1" aria-hidden="true">Hidden.</p>',
    name: "aria-hidden over said text it does not silence",
  },
  {
    catalogs: recordedCatalog("d1", "<qti-html-content><p>Read.</p></qti-html-content>"),
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d1">Read the question.</p>',
    name: "a computer-read-aloud entry of text for a speech engine",
  },
  {
    catalogs: recordedCatalog("d2", webm("https://example.com/a.webm")),
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d2">Read the question.</p>',
    name: "a recording at a remote URL",
  },
  {
    catalogs: recordedCatalog("d3", webm("media/take.webm")),
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d3">Read the question.</p>',
    name: "a recording not named by its digest",
  },
  {
    catalogs: recordedCatalog(
      "d4",
      `<qti-file-href mime-type="audio/mpeg">media/${"6".repeat(64)}.mp3</qti-file-href>`,
    ),
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d4">Read the question.</p>',
    name: "a recording of another type than WebM",
  },
  {
    catalogs: recordedCatalog("d5", webm(take("7")) + webm(take("8"))),
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d5">Read the question.</p>',
    name: "two files for one recording",
  },
  {
    catalogs: `<qti-catalog id="d6"><qti-card support="spoken"><qti-card-entry data-reading-type="screen-reader">${webm(take("9"))}</qti-card-entry></qti-card></qti-catalog>`,
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d6">Read the question.</p>',
    name: "an entry for the screen reader",
  },
  {
    catalogs: `<qti-catalog id="d7"><qti-card support="Spoken"><qti-card-entry data-reading-type="computer-read-aloud">${webm(take("a"))}</qti-card-entry></qti-card></qti-catalog>`,
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d7">Read the question.</p>',
    name: "a support written in another case",
  },
  {
    catalogs: `<qti-catalog id="d8">${`<qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud">${webm(take("b"))}</qti-card-entry></qti-card>`.repeat(2)}</qti-catalog>`,
    laws: ["carded", "dialect"],
    markup: '<p data-catalog-idref="d8">Read the question.</p>',
    name: "two spoken cards in one catalog",
  },
  {
    catalogs: recordedCatalog("d9", webm(take("c"))),
    laws: ["dialect"],
    markup:
      '<p data-catalog-idref="d9">Read <span data-ssml=\'{"sub":{"alias":"the word"}}\'>it</span>.</p>',
    name: "a data-ssml stated reading",
  },
  {
    catalogs: recordedCatalog("e1", webm(take("d"))),
    laws: ["dialect"],
    markup:
      '<p data-catalog-idref="e1" xmlns:ssml="http://www.w3.org/2001/10/synthesis">Read the <ssml:sub alias="word">word</ssml:sub>.</p>',
    name: "an SSML element",
  },
  {
    catalogs: recordedCatalog("e2", webm(take("e"))),
    laws: ["dialect"],
    markup:
      '<p data-catalog-idref="e2" data-tts-text-hash="00" data-audio-url="x" delivery-mode="audio">Read.</p>',
    name: "the attributes of an earlier read-aloud",
  },
  {
    catalogs: recordedCatalog("e3", webm(take("f"))),
    laws: ["dialect"],
    markup:
      '<p data-catalog-idref="e3" data-reading-type="computer-read-aloud" id="tts-audio-title-0">Read.</p>',
    name: "a reading type outside a card, and a tts-audio id",
  },
  {
    catalogs: recordedCatalog("r1", webm(take("12"))),
    laws: ["carded", "recorded"],
    markup:
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Pip <span data-catalog-idref="r1">ran</span></qti-simple-choice></qti-choice-interaction>',
    name: "a recording inside a choice said whole",
  },
  {
    catalogs: recordedCatalog("r2", webm(take("23"))),
    laws: ["carded", "recorded"],
    markup: '<p>Pip <em><span data-catalog-idref="r2">ran</span> far</em>.</p>',
    name: "a recording inside a run of other words",
  },
  {
    catalogs: recordedCatalog("r3", webm(take("34"))) + recordedCatalog("r4", webm(take("45"))),
    laws: ["carded", "recorded"],
    markup: '<p><span data-catalog-idref="r3"><span data-catalog-idref="r4">Pip</span></span></p>',
    name: "a recording inside another",
  },
  {
    catalogs:
      recordedCatalog("r5", webm(take("56"))) +
      recordedCatalog("r6", webm(take("67"))) +
      recordedCatalog("r7", webm(take("78"))),
    laws: [],
    markup:
      '<p data-catalog-idref="r5">Pip lost <qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="A" data-catalog-idref="r6">a hat</qti-inline-choice><qti-inline-choice identifier="B" data-catalog-idref="r7">a cap</qti-inline-choice></qti-inline-choice-interaction>.</p>',
    name: "a recorded sentence holding a drop-down whose options are recorded each",
  },
  {
    catalogs: recordedCatalog("r8", webm(take("89"))),
    laws: ["carded", "recorded"],
    markup:
      '<div data-catalog-idref="r8"><p>Pip ran.</p><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Pip</qti-simple-choice></qti-choice-interaction></div>',
    name: "a recording read whole over an interaction, whose choice is a part of its own",
  },
  {
    catalogs: recordedCatalog("r9", webm(take("9a"))),
    laws: ["recorded"],
    markup: '<p data-catalog-idref="r9">You scored <qti-printed-variable identifier="SCORE"/>.</p>',
    name: "a recording over a printed variable, whose words only an attempt knows",
  },
  {
    catalogs: "",
    laws: ["media"],
    markup: `<p data-qti-suppress-tts="all"><audio controls="controls"><source src="${take("1")}" type="audio/webm"/></audio></p>`,
    name: "an audio outside a Media interaction",
  },
  {
    catalogs: "",
    laws: ["media"],
    markup:
      '<qti-media-interaction response-identifier="RESPONSE" autostart="false"><audio><source src="media/song.webm" type="audio/webm"/></audio></qti-media-interaction>',
    name: "a Media interaction's source not named by its digest",
  },
  {
    catalogs: "",
    laws: [],
    markup: `<qti-media-interaction response-identifier="RESPONSE" autostart="false"><audio><source src="${take("b")}" type="audio/webm"/></audio></qti-media-interaction>`,
    name: "a Media interaction's source named by its digest",
  },
];

/**
 * The Elara item plate's fixtures copy from AlphaTest's math mastery gate (G1, form 01, item 02):
 * its stem is a paragraph whose catalog's `spoken` card is the stem's recording.
 */
const elaraXml = readFileSync(
  path.join(fixturesDirectory, "read-aloud", "items", "recorded-card.xml"),
  "utf8",
);

describe("qcOf", () => {
  it.effect(
    `refuses exactly the laws each construct breaks, beside a carded stem, alone and in every pair of ${String(constructs.length)} constructs`,
    () =>
      Effect.gen(function* pairs() {
        for (const [i, first] of constructs.entries()) {
          for (const second of constructs.slice(i)) {
            const source = yield* sourceOf(
              itemOf(
                `${stem.markup}${first.markup}${second.markup}`,
                stem.catalog + first.catalogs + (first === second ? "" : second.catalogs),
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

describe("a recorded spoken card", () => {
  it.effect("accepts the Elara item, its stem said by its card's one recording", () =>
    Effect.gen(function* recordedStem() {
      const source = yield* sourceOf(elaraXml);
      assert.deepStrictEqual(qcOf(source), []);

      const verdict = saidSentences(source);
      assert.deepStrictEqual(
        verdict.ok
          ? verdict.sentences.map((sentence) => [sentence.path, sentence.recording])
          : verdict.refusals,
        [
          [
            "qti-assessment-item/qti-item-body/p",
            {
              catalog: "audio-stem",
              file: {
                href: "../media/ea1b8e7fb7328f6715a19c064cf9742f92950daec24b0c65d622bec846a3284e.webm",
                mimeType: "audio/webm",
              },
            },
          ],
        ],
      );
    }),
  );

  it.effect("refuses the same words without the card by the Carded law", () =>
    Effect.gen(function* uncarded() {
      const source = yield* sourceOf(
        elaraXml
          .replace(' data-catalog-idref="audio-stem"', "")
          .replace(regex("<qti-catalog-info>.*</qti-catalog-info>", "su"), ""),
      );
      const verdict = saidSentences(source);

      assert.deepStrictEqual(verdict.ok ? [] : lawsOf(verdict.refusals), ["carded"]);
    }),
  );

  it.effect("reads exactly one part by each recording, its element's whole said content", () =>
    Effect.gen(function* portions() {
      const cards = recordedCatalog("r", webm(take("1"))) + recordedCatalog("s", webm(take("2")));
      const readings = (source: SourceDocument) =>
        saidOf(source).parts.map((part) => [part.path, part.reading, part.text] as const);

      const label = yield* sourceOf(
        itemOf(
          '<p><span data-catalog-idref="r">least</span> and then <span data-catalog-idref="s">greatest</span></p>',
          cards,
        ),
      );
      assert.deepStrictEqual(readings(label), [
        ["qti-assessment-item/qti-item-body/p/span[1]", "recorded", "least"],
        ["qti-assessment-item/qti-item-body/p", "uncarded", "and then"],
        ["qti-assessment-item/qti-item-body/p/span[2]", "recorded", "greatest"],
      ]);

      const block = yield* sourceOf(
        itemOf('<div data-catalog-idref="r"><p>Pip ran.</p><p>Kit hid.</p></div>', cards),
      );
      assert.deepStrictEqual(readings(block), [
        ["qti-assessment-item/qti-item-body/div", "recorded", "Pip ran. Kit hid."],
      ]);

      const choice = yield* sourceOf(
        itemOf(
          '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A" data-catalog-idref="r">Pip</qti-simple-choice><qti-simple-choice identifier="B" data-catalog-idref="s">Kit</qti-simple-choice></qti-choice-interaction>',
          cards,
        ),
      );
      assert.deepStrictEqual(qcOf(choice), []);
      assert.deepStrictEqual(
        saidOf(choice).parts.map((part) => [part.identifier, part.reading]),
        [
          ["A", "recorded"],
          ["B", "recorded"],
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
