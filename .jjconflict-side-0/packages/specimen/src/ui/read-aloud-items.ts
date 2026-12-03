/**
 * The synthetic items and passage plate's read-aloud is driven through in headless Chrome
 * (`#specimen/ui/read-aloud-browser.test.ts`), each opened as content the database admitted and
 * hydrated as a host hydrates an item (`#specimen/ui/hydrated.ts`). Each is English throughout and
 * passes the read-aloud QC level, so every part the child is shown is said, by a control that
 * plays the recording the host serves at its sentence's key (`HostFacts.speech`); each document
 * names every said part and the script its recording says, the part's words as shown, read as
 * English words (digits said, each sentence starting with a capital and ending with a mark of a
 * sentence's end), so a rule gives each part's recording its address on the harness's server, a
 * tone of the length the rule asks, held back until the rule releases it, or refused, and one
 * document serves every rule. Nothing in them is anyone's item: the words are the suite's own.
 *
 * @module
 */

/**
 * A synthetic document: its location in its package, its XML, the script of each part it says, by
 * a name of the suite's own, and the package path of each Media's recording, by its name.
 */
export interface Synthetic {
  readonly location: string;
  readonly media: Readonly<Record<string, string>>;
  readonly said: Readonly<Record<string, string>>;
  readonly xml: string;
}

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
const itemTail = `
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>
`;

/**
 * A Choice item every part of which is said: its stem, a block of the body before the interaction
 * ("Listen to text 1"), its prompt ("Listen to question 1") and its two choices ("Listen to choice
 * 1" and "2").
 */
export const said: Synthetic = {
  location: "items/said.xml",
  media: {},
  said: {
    apple: "An apple.",
    pear: "A pear.",
    prompt: "Which fruit did Kim pick?",
    stem: "Kim picked a red fruit from the tree.",
  },
  xml: `${itemHead(
    "said",
    "Red fruit",
    `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`,
  )}
  <qti-item-body>
    <div><p>Kim picked a red fruit from the tree.</p></div>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-prompt><p>Which fruit did Kim pick?</p></qti-prompt>
      <qti-simple-choice identifier="A"><p>an apple</p></qti-simple-choice>
      <qti-simple-choice identifier="B"><p>a pear</p></qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>${itemTail}`,
};

/**
 * A Gap Match in the number line form: its stem ("Listen to text 1"), two numeral cards, each said
 * beside its card ("Listen to choice 1" and "2"), and a sentence of the line's two ends with one
 * gap between them, which holds its control after its words ("Listen to label 1").
 */
export const line: Synthetic = {
  location: "items/line.xml",
  media: {},
  said: {
    n3: "Three.",
    n7: "Seven.",
    sentence: "Least blank greatest.",
    stem: "Put the number between the two ends of the line.",
  },
  xml: `${itemHead(
    "line",
    "Numbers on a line",
    `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>n3 middle</qti-value></qti-correct-response></qti-response-declaration>`,
  )}
  <qti-item-body>
    <p>Put the number between the two ends of the line.</p>
    <qti-gap-match-interaction response-identifier="RESPONSE" shuffle="false" max-associations="1">
      <qti-gap-text identifier="n3" match-max="1">3</qti-gap-text>
      <qti-gap-text identifier="n7" match-max="1">7</qti-gap-text>
      <p>least <qti-gap identifier="middle"/> greatest</p>
    </qti-gap-match-interaction>
  </qti-item-body>${itemTail}`,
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
 * (`audio/m1.wav` to `audio/m3.wav`).
 */
export const media: Synthetic = {
  location: "items/media.xml",
  media: {
    m1: "items/audio/m1.wav",
    m2: "items/audio/m2.wav",
    m3: "items/audio/m3.wav",
  },
  said: { stem: "Listen to each recording." },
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
    <p>Listen to each recording.</p>
    ${mediaOf("M1", "audio/m1.wav", { loop: false, maxPlays: 1 })}
    ${mediaOf("M2", "audio/m2.wav", { loop: true, maxPlays: undefined })}
    ${mediaOf("M3", "audio/m3.wav", { loop: false, maxPlays: 1 })}
  </qti-item-body>
</qti-assessment-item>
`,
};

/**
 * A passage whose paragraph is said ("Listen to text 1") and whose table's category word and its
 * count each hold their control after their words, in their cells ("Listen to label 1" and "2").
 */
export const passage: Synthetic = {
  location: "stimuli/basket.xml",
  media: {},
  said: {
    four: "Four.",
    passage: "Kim counted the fruit in her basket.",
    plums: "Plums.",
  },
  xml: `<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="basket" title="The fruit basket" xml:lang="en">
  <qti-stimulus-body>
    <p>Kim counted the fruit in her basket.</p>
    <table>
      <tbody>
        <tr><th>plums</th></tr>
        <tr><td>4</td></tr>
      </tbody>
    </table>
  </qti-stimulus-body>
</qti-assessment-stimulus>
`,
};

/**
 * Write a Choice interaction whose prompt and two choices are said.
 *
 * @param response Its response's identifier.
 * @param words Its prompt's words, then its choices'.
 * @returns Its XML.
 */
const choiceOf = (response: string, words: readonly [string, string, string]) =>
  `<qti-choice-interaction response-identifier="${response}" max-choices="1">
      <qti-prompt><p>${words[0]}</p></qti-prompt>
      <qti-simple-choice identifier="${response}A"><p>${words[1]}</p></qti-simple-choice>
      <qti-simple-choice identifier="${response}B"><p>${words[2]}</p></qti-simple-choice>
    </qti-choice-interaction>`;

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
export const graph: Synthetic = {
  location: "items/graph.xml",
  media: {},
  said: {
    apples: "Apples.",
    "first-a": "The pears.",
    "first-b": "The apples.",
    "first-question": "Which fruit does Kim have more of?",
    pears: "Pears.",
    "second-a": "Two apples.",
    "second-b": "Three apples.",
    "second-question": "How many apples does Kim have?",
    stem: "Kim has two apples and three pears.",
    "third-a": "Neither.",
    "third-b": "Both.",
    "third-question": "Which fruit grows on vines?",
    three: "Three.",
    title: "Fruit in Kim's basket.",
    two: "Two.",
  },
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
    <p>Kim has 2 apples and 3 pears.</p>
    <p>Fruit in Kim's basket</p>
    <table>
      <tbody>
        <tr><th>apples</th><th>pears</th></tr>
        <tr><td>2</td><td>3</td></tr>
      </tbody>
    </table>
    ${choiceOf("FIRST", ["Which fruit does Kim have more of?", "the pears", "the apples"])}
    ${choiceOf("SECOND", ["How many apples does Kim have?", "two apples", "three apples"])}
    ${choiceOf("THIRD", ["Which fruit grows on vines?", "neither", "both"])}
    <div data-stimulus-idref="basket"></div>
  </qti-item-body>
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
 * Give the script of a sentence of words: its first letter a capital, and a full stop after it
 * where it ends with no mark of a sentence's end.
 *
 * @param words The sentence's words.
 * @returns Its script.
 */
const sentenceOf = (words: string): string =>
  `${words.charAt(0).toUpperCase()}${words.slice(1)}${[".", "?", "!"].some((mark) => words.endsWith(mark)) ? "" : "."}`;

/**
 * The formula items, one per form, each holding a formula in its said stem ("Listen to text 1"),
 * a table's cell, a Choice's said prompt ("Listen to question 1") and each of its said choices
 * ("Listen to choice 1" and "2"), and a Gap Match's gap text, its forms turned round the five
 * places so each place holds each form in one item or another, and its digits the item's own.
 */
export const formulas: readonly Synthetic[] = formulaForms.map((_, k) => {
  const at = (place: number): string => formulaOf(place + k, k + 2, place + 3);
  const words = (place: number): string => formOf(place + k, k + 2, place + 3)[1];

  return {
    location: `items/formula-${String(k)}.xml`,
    media: {},
    said: {
      cell: sentenceOf(words(1)),
      first: sentenceOf(words(3)),
      gap: sentenceOf(words(5)),
      prompt: sentenceOf(`which is ${words(2)}?`),
      put: "Put it here: blank.",
      row: "Row.",
      second: sentenceOf(words(4)),
      stem: sentenceOf(`look at ${words(0)} first`),
    },
    xml: `${itemHead(
      `formula-${String(k)}`,
      "Formulas",
      `<qti-response-declaration identifier="PICK" cardinality="single" base-type="identifier"/><qti-response-declaration identifier="FILL" cardinality="multiple" base-type="directedPair"/>`,
    )}
  <qti-item-body>
    <div><p>Look at ${at(0)} first.</p></div>
    <table><tbody><tr><th>Row</th><td>${at(1)}</td></tr></tbody></table>
    <qti-choice-interaction response-identifier="PICK" max-choices="1">
      <qti-prompt><p>Which is ${at(2)}?</p></qti-prompt>
      <qti-simple-choice identifier="A">${at(3)}</qti-simple-choice>
      <qti-simple-choice identifier="B">${at(4)}</qti-simple-choice>
    </qti-choice-interaction>
    <qti-gap-match-interaction response-identifier="FILL" max-associations="1">
      <qti-gap-text identifier="T" match-max="1">${at(5)}</qti-gap-text>
      <p>Put it here: <qti-gap identifier="G"/></p>
    </qti-gap-match-interaction>
  </qti-item-body>
</qti-assessment-item>
`,
  };
});
