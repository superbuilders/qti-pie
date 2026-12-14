/**
 * The synthetic items and passage plate's read-aloud is driven through in headless Chrome
 * (`#specimen/ui/read-aloud-browser.test.ts`), each opened as content the database admitted and
 * hydrated as a host hydrates an item (`#specimen/ui/hydrated.ts`). Each is English throughout and
 * passes read-aloud's verdict, so every part the child is shown is said, by a control that plays
 * the part's catalog's recorded `spoken` card's file (implementation guide 5.2.8.3); each document
 * names every said part and its card's file, so a rule gives each part's recording its address on
 * the harness's server, a tone of the length the rule asks, held back until the rule releases it,
 * or refused, and one document serves every rule. Nothing in them is anyone's item: the words are
 * the suite's own.
 *
 * @module
 */

import { createHash } from "node:crypto";

/**
 * A synthetic document: its location in its package, its XML, the package path of each said
 * part's card's file, by a name of the suite's own, and the package path of each Media's
 * recording, by its name.
 */
export interface Synthetic {
  readonly cards: Readonly<Record<string, string>>;
  readonly location: string;
  readonly media: Readonly<Record<string, string>>;
  readonly xml: string;
}

/**
 * A said part's recording's file name: the SHA-256 of its name, in lowercase hex, and `.webm`, as a
 * recording is named by the digest of its bytes (spec reading `baked-audio-only`), the suite's own
 * name standing for its bytes.
 *
 * @param name The part's name.
 * @returns The file's name.
 */
const takeOf = (name: string): string =>
  `${createHash("sha256").update(name, "utf8").digest("hex")}.webm`;

/**
 * Give a document's cards: each said part's card's file, `media/<digest>.webm` from the document's
 * folder ({@link takeOf}), by its name, as the package path the card resolves to.
 *
 * @param location The document's location.
 * @param names The said parts' names, each its catalog's id.
 * @returns The files, by name.
 */
const cardsAt = (location: string, names: readonly string[]): Readonly<Record<string, string>> =>
  Object.fromEntries(
    names.map((name) => [
      name,
      `${location.slice(0, location.lastIndexOf("/") + 1)}media/${takeOf(name)}`,
    ]),
  );

/**
 * Write a document's `qti-catalog-info`: for each said part, a catalog of its name holding one
 * recorded `spoken` card, its `computer-read-aloud` entry naming its file ({@link takeOf}).
 *
 * @param names The said parts' names.
 * @returns The catalog info.
 */
const catalogsOf = (names: readonly string[]): string =>
  `<qti-catalog-info>${names
    .map(
      (name) =>
        `<qti-catalog id="${name}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">media/${takeOf(name)}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
    )
    .join("")}</qti-catalog-info>`;

/**
 * A reference to a said part's catalog, by its name.
 *
 * @param name The part's name.
 * @returns The attribute.
 */
const ref = (name: string): string => ` data-catalog-idref="${name}"`;

/**
 * The opening of an item, every declaration its interactions need given.
 *
 * @param identifier The item's identifier.
 * @param title Its title.
 * @param declarations Its response declarations.
 * @returns The XML up to its body.
 */
const itemHead = (identifier: string, title: string, declarations: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${title}" adaptive="false" time-dependent="false" xml:lang="en">
  ${declarations}
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`;

/**
 * The close of a scored item: its response processing.
 */
const itemTail = (names: readonly string[]): string => `
  ${catalogsOf(names)}
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>
`;

/**
 * A Choice item every part of which is said: its stem, a block of the body before the interaction
 * ("Listen to text 1"), its prompt ("Listen to question 1") and its two choices ("Listen to choice
 * 1" and "2").
 */
export const said: Synthetic = {
  cards: cardsAt("items/said.xml", ["apple", "pear", "prompt", "stem"]),
  location: "items/said.xml",
  media: {},
  xml: `${itemHead(
    "said",
    "Red fruit",
    `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`,
  )}
  <qti-item-body>
    <div><p${ref("stem")}>Kim picked a red fruit from the tree.</p></div>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-prompt${ref("prompt")}><p>Which fruit did Kim pick?</p></qti-prompt>
      <qti-simple-choice identifier="A"${ref("apple")}><p>an apple</p></qti-simple-choice>
      <qti-simple-choice identifier="B"${ref("pear")}><p>a pear</p></qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>${itemTail(["apple", "pear", "prompt", "stem"])}`,
};

/**
 * A Gap Match in the number line form: its stem ("Listen to text 1"), two numeral cards, each said
 * beside its card ("Listen to choice 1" and "2"), and a sentence of the line's two ends with one
 * gap between them, which holds its control after its words ("Listen to label 1").
 */
export const line: Synthetic = {
  cards: cardsAt("items/line.xml", ["n3", "n7", "sentence", "stem"]),
  location: "items/line.xml",
  media: {},
  xml: `${itemHead(
    "line",
    "Numbers on a line",
    `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>n3 middle</qti-value></qti-correct-response></qti-response-declaration>`,
  )}
  <qti-item-body>
    <p${ref("stem")}>Put the number between the two ends of the line.</p>
    <qti-gap-match-interaction response-identifier="RESPONSE" shuffle="false" max-associations="1">
      <qti-gap-text identifier="n3" match-max="1"${ref("n3")}>3</qti-gap-text>
      <qti-gap-text identifier="n7" match-max="1"${ref("n7")}>7</qti-gap-text>
      <p${ref("sentence")}>least <qti-gap identifier="middle"/> greatest</p>
    </qti-gap-match-interaction>
  </qti-item-body>${itemTail(["n3", "n7", "sentence", "stem"])}`,
};

/**
 * Write a Media interaction over a WAV recording of its document's package.
 *
 * @param response Its response's identifier.
 * @param file The recording's path, from the document's folder.
 * @param settings Its `max-plays` and whether it loops.
 * @param settings.loop Whether it loops.
 * @param settings.maxPlays Its `max-plays`, none for no limit.
 * @returns Its XML.
 */
const mediaOf = (
  response: string,
  file: string,
  settings: { readonly loop: boolean; readonly maxPlays: number | undefined },
): string =>
  `<qti-media-interaction response-identifier="${response}" autostart="false"${settings.loop ? ` loop="true"` : ""}${settings.maxPlays === undefined ? "" : ` max-plays="${String(settings.maxPlays)}"`}><audio><source src="${file}" type="audio/wav"/></audio></qti-media-interaction>`;

/**
 * An item of three Media interactions, after a said stem ("Listen to text 1"): M1 under `max-plays`
 * 1, M2 looping with no limit, and M3 under `max-plays` 1, each over its own recording
 * (`audio/<sha256>.wav`, each named by the SHA-256 of its name, as a Media's source is named by
 * the digest of its bytes, spec reading `baked-audio-only`).
 */
export const media: Synthetic = {
  cards: cardsAt("items/media.xml", ["stem"]),
  location: "items/media.xml",
  media: {
    m1: "items/audio/ca0df2c95aa144c1d0ff2ff3c8f967fdc1de9ef0c4120b3726416701b519d619.wav",
    m2: "items/audio/29c1b289e7522195b362e44f54e05470b69ad20540ab60a18a05e5bf6951f13d.wav",
    m3: "items/audio/153812ae5fea0b73a011bf28bd7cea93644437c3fe3260b7b2d7e1e2f9f46bde.wav",
  },
  xml: `${itemHead(
    "media",
    "Three recordings",
    ["M1", "M2", "M3"]
      .map(
        (identifier) =>
          `<qti-response-declaration identifier="${identifier}" cardinality="single" base-type="integer"/>`,
      )
      .join(""),
  )}
  <qti-item-body>
    <p${ref("stem")}>Listen to each recording.</p>
    ${mediaOf("M1", "audio/ca0df2c95aa144c1d0ff2ff3c8f967fdc1de9ef0c4120b3726416701b519d619.wav", { loop: false, maxPlays: 1 })}
    ${mediaOf("M2", "audio/29c1b289e7522195b362e44f54e05470b69ad20540ab60a18a05e5bf6951f13d.wav", { loop: true, maxPlays: undefined })}
    ${mediaOf("M3", "audio/153812ae5fea0b73a011bf28bd7cea93644437c3fe3260b7b2d7e1e2f9f46bde.wav", { loop: false, maxPlays: 1 })}
  </qti-item-body>
  ${catalogsOf(["stem"])}
</qti-assessment-item>
`,
};

/**
 * A passage whose paragraph is said ("Listen to text 1") and whose table's category word and its
 * count each hold their control after their words, in their cells ("Listen to label 1" and "2").
 */
export const passage: Synthetic = {
  cards: cardsAt("stimuli/basket.xml", ["four", "passage", "plums"]),
  location: "stimuli/basket.xml",
  media: {},
  xml: `<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="basket" title="The fruit basket" xml:lang="en">
  <qti-stimulus-body>
    <p${ref("passage")}>Kim counted the fruit in her basket.</p>
    <table>
      <tbody>
        <tr><th${ref("plums")}>plums</th></tr>
        <tr><td${ref("four")}>4</td></tr>
      </tbody>
    </table>
  </qti-stimulus-body>
  ${catalogsOf(["four", "passage", "plums"])}
</qti-assessment-stimulus>
`,
};

/**
 * Write a Choice interaction whose prompt and two choices are said, each by its card, named
 * `<response>-question`, `-a` and `-b`, the response in lower case.
 *
 * @param response Its response's identifier.
 * @param words Its prompt's words, then its choices'.
 * @returns Its XML.
 */
const choiceOf = (response: string, words: readonly [string, string, string]) => {
  const named = response.toLowerCase();

  return `<qti-choice-interaction response-identifier="${response}" max-choices="1">
      <qti-prompt${ref(`${named}-question`)}><p>${words[0]}</p></qti-prompt>
      <qti-simple-choice identifier="${response}A"${ref(`${named}-a`)}><p>${words[1]}</p></qti-simple-choice>
      <qti-simple-choice identifier="${response}B"${ref(`${named}-b`)}><p>${words[2]}</p></qti-simple-choice>
    </qti-choice-interaction>`;
};

/**
 * A picture graph's item with its passage, each part said, named in the order the page shows them:
 * two said blocks of its body, the stem ("Listen to text 1") and the graph's title ("Listen to text
 * 2"); a table whose category words and counts each hold their control after their words in their
 * cells ("Listen to label 1" to "4"); three Choice interactions, each with a said prompt ("Listen
 * to question 1" to "3") and two said choices ("Listen to choice 1" to "6"); and, last, the passage
 * the body places in its closing block, its paragraph ("Listen to text 3") and its category and
 * count ("Listen to label 5" and "6"). So the page names its questions and its labels in the order
 * it shows them, each once, a passage's label after the item's. It is never scored, so it names no
 * response processing, whose published templates read a `RESPONSE`.
 */
const graphParts: readonly string[] = [
  "apples",
  "first-a",
  "first-b",
  "first-question",
  "pears",
  "second-a",
  "second-b",
  "second-question",
  "stem",
  "third-a",
  "third-b",
  "third-question",
  "three",
  "title",
  "two",
];

/**
 * The picture graph's item ({@link graphParts} its said parts).
 */
export const graph: Synthetic = {
  cards: cardsAt("items/graph.xml", graphParts),
  location: "items/graph.xml",
  media: {},
  xml: `${itemHead(
    "graph",
    "Fruit in a graph",
    ["FIRST", "SECOND", "THIRD"]
      .map(
        (identifier) =>
          `<qti-response-declaration identifier="${identifier}" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>${identifier}A</qti-value></qti-correct-response></qti-response-declaration>`,
      )
      .join(""),
  )}
  <qti-assessment-stimulus-ref identifier="basket" href="../stimuli/basket.xml"/>
  <qti-item-body>
    <p${ref("stem")}>Kim has 2 apples and 3 pears.</p>
    <p${ref("title")}>Fruit in Kim's basket</p>
    <table>
      <tbody>
        <tr><th${ref("apples")}>apples</th><th${ref("pears")}>pears</th></tr>
        <tr><td${ref("two")}>2</td><td${ref("three")}>3</td></tr>
      </tbody>
    </table>
    ${choiceOf("FIRST", ["Which fruit does Kim have more of?", "the pears", "the apples"])}
    ${choiceOf("SECOND", ["How many apples does Kim have?", "two apples", "three apples"])}
    ${choiceOf("THIRD", ["Which fruit grows on vines?", "neither", "both"])}
    <div data-stimulus-idref="basket"></div>
  </qti-item-body>
  ${catalogsOf(graphParts)}
</qti-assessment-item>
`,
};

/**
 * The words of the digits a formula holds.
 */
const digitWords: readonly string[] = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
];

/**
 * Give a digit's word.
 *
 * @param digit The digit.
 * @returns Its word.
 */
const wordOf = (digit: number): string => digitWords[digit] ?? "";

/**
 * The forms of formula a formula item holds, each from two digits: a fraction, a power, a sum and
 * a root, each its MathML and its `alttext`, the words a voice says for it (MathML 3 section
 * 2.2.1).
 */
const formulaForms: readonly ((a: number, b: number) => readonly [string, string])[] = [
  (a, b) => [
    `<mfrac><mn>${String(a)}</mn><mn>${String(b)}</mn></mfrac>`,
    `${wordOf(a)} over ${wordOf(b)}`,
  ],
  (a, b) => [
    `<msup><mi>x</mi><mn>${String(b)}</mn></msup><mo>+</mo><mn>${String(a)}</mn>`,
    `a number to the power ${wordOf(b)} plus ${wordOf(a)}`,
  ],
  (a, b) => [
    `<mn>${String(a)}</mn><mo>+</mo><mn>${String(b)}</mn>`,
    `${wordOf(a)} plus ${wordOf(b)}`,
  ],
  (_, b) => [`<msqrt><mn>${String(b)}</mn></msqrt>`, `the square root of ${wordOf(b)}`],
];

/**
 * Give one inline formula's form.
 *
 * @param form The formula's form, by its place in {@link formulaForms}, taken round.
 * @param a Its first digit.
 * @param b Its second digit.
 * @returns Its MathML and its words.
 */
const formOf = (form: number, a: number, b: number): readonly [string, string] =>
  formulaForms[form % formulaForms.length]?.(a, b) ?? ["", ""];

/**
 * Write one inline formula.
 *
 * @param form The formula's form, by its place in {@link formulaForms}, taken round.
 * @param a Its first digit.
 * @param b Its second digit.
 * @returns The `math` element's XML.
 */
const formulaOf = (form: number, a: number, b: number): string => {
  const [markup, words] = formOf(form, a, b);

  return `<math xmlns="http://www.w3.org/1998/Math/MathML" alttext="${words}">${markup}</math>`;
};

/**
 * The said parts of a formula item, each its card's name.
 */
const formulaParts: readonly string[] = [
  "cell",
  "first",
  "gap",
  "prompt",
  "put",
  "row",
  "second",
  "stem",
];

/**
 * The formula items, one per form, each holding a formula in its said stem ("Listen to text 1"),
 * a table's cell, a Choice's said prompt ("Listen to question 1") and each of its said choices
 * ("Listen to choice 1" and "2"), and a Gap Match's gap text, its forms turned round the five
 * places so each place holds each form in one item or another, and its digits the item's own.
 */
export const formulas: readonly Synthetic[] = formulaForms.map((_, k) => {
  const at = (place: number): string => formulaOf(place + k, k + 2, place + 3);

  return {
    cards: cardsAt(`items/formula-${String(k)}.xml`, formulaParts),
    location: `items/formula-${String(k)}.xml`,
    media: {},
    xml: `${itemHead(
      `formula-${String(k)}`,
      "Formulas",
      `<qti-response-declaration identifier="PICK" cardinality="single" base-type="identifier"/><qti-response-declaration identifier="FILL" cardinality="multiple" base-type="directedPair"/>`,
    )}
  <qti-item-body>
    <div><p${ref("stem")}>Look at ${at(0)} first.</p></div>
    <table><tbody><tr><th${ref("row")}>Row</th><td${ref("cell")}>${at(1)}</td></tr></tbody></table>
    <qti-choice-interaction response-identifier="PICK" max-choices="1">
      <qti-prompt${ref("prompt")}><p>Which is ${at(2)}?</p></qti-prompt>
      <qti-simple-choice identifier="A"${ref("first")}>${at(3)}</qti-simple-choice>
      <qti-simple-choice identifier="B"${ref("second")}>${at(4)}</qti-simple-choice>
    </qti-choice-interaction>
    <qti-gap-match-interaction response-identifier="FILL" max-associations="1">
      <qti-gap-text identifier="T" match-max="1"${ref("gap")}>${at(5)}</qti-gap-text>
      <p${ref("put")}>Put it here: <qti-gap identifier="G"/></p>
    </qti-gap-match-interaction>
  </qti-item-body>
  ${catalogsOf(formulaParts)}
</qti-assessment-item>
`,
  };
});
