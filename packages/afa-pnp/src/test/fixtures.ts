/**
 * Test support: the PNP documents the tests read, written for these tests (no 1EdTech text): one
 * profile that holds every class and every child of the QTI 3.0 profile of AfA PNP 3.0
 * ({@link everyClass}), a records file of every record shape ({@link everyRecord}), and the
 * fixtures whose verdicts the tests state ({@link fixtures}).
 *
 * @module
 */
import { pnpNamespace } from "#afa-pnp/model.ts";
import type { Feature } from "#afa-pnp/model.ts";
import type { InvalidPnpRule } from "#afa-pnp/read.ts";
import { extensionNamespace } from "#afa-pnp/test/xsd.ts";

/**
 * A profile document around some children.
 *
 * @param children The children's markup.
 * @returns The document's text.
 */
export const profile = (children: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<access-for-all-pnp xmlns="${pnpNamespace}" xmlns:e="${extensionNamespace}">${children}</access-for-all-pnp>\n`;

/**
 * The least element that assigns a feature: the empty element, or the one child or attribute its
 * class requires.
 *
 * @param feature The feature.
 * @returns Its markup.
 */
export const leastAssignment = (feature: Feature): string => {
  if (
    feature === "keyword-translation" ||
    feature === "item-translation" ||
    feature === "sign-language" ||
    feature === "language-of-interface"
  ) {
    return `<${feature} xml:lang="es"/>`;
  }

  if (feature === "additional-testing-time") {
    return "<additional-testing-time><unlimited/></additional-testing-time>";
  }

  if (feature === "spoken") {
    return "<spoken><reading-type>screen-reader</reading-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>";
  }

  return feature === "input-requirements"
    ? "<input-requirements>full-mouse-control</input-requirements>"
    : `<${feature}/>`;
};

/**
 * A shape a profile can list a feature in, as markup states it: whether the profile writes the
 * feature's element, and which of the three sets name it.
 */
export interface ListingShape {
  readonly asOption: boolean;
  readonly atInitialization: boolean;
  readonly element: boolean;
  readonly name: string;
  readonly prohibit: boolean;
}

/**
 * Every shape a reader accepts (IG §5.3; IG §5.3.3, a prohibited feature listed in `prohibit-set`
 * alone): nothing written, prohibited, the element with each of the four combinations of the two
 * activating sets, and no element with at least one activating set.
 */
export const listingShapes: readonly ListingShape[] = [
  { asOption: false, atInitialization: false, element: false, name: "unstated", prohibit: false },
  { asOption: false, atInitialization: false, element: false, name: "prohibited", prohibit: true },
  { asOption: false, atInitialization: false, element: true, name: "assigned", prohibit: false },
  {
    asOption: true,
    atInitialization: false,
    element: true,
    name: "assigned, as option",
    prohibit: false,
  },
  {
    asOption: false,
    atInitialization: true,
    element: true,
    name: "assigned, at initialization",
    prohibit: false,
  },
  {
    asOption: true,
    atInitialization: true,
    element: true,
    name: "assigned, both",
    prohibit: false,
  },
  {
    asOption: false,
    atInitialization: true,
    element: false,
    name: "at initialization",
    prohibit: false,
  },
  { asOption: true, atInitialization: true, element: false, name: "both sets", prohibit: false },
  { asOption: true, atInitialization: false, element: false, name: "as option", prohibit: false },
];

/**
 * The children of a profile that lists one feature in a shape: its least element where the shape
 * writes one, then each set that names it.
 *
 * @param feature The feature.
 * @param shape The shape.
 * @returns The children's markup.
 */
export const listedIn = (feature: Feature, shape: ListingShape): string =>
  [
    shape.element ? leastAssignment(feature) : "",
    shape.atInitialization
      ? `<activate-at-initialization-set><${feature}/></activate-at-initialization-set>`
      : "",
    shape.asOption ? `<activate-as-option-set><${feature}/></activate-as-option-set>` : "",
    shape.prohibit ? `<prohibit-set><${feature}/></prohibit-set>` : "",
  ].join("");

/**
 * A records document around some records.
 *
 * @param records The records' markup.
 * @returns The document's text.
 */
export const recordsFile = (records: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<access-for-all-pnp-records xmlns="${pnpNamespace}" xmlns:e="${extensionNamespace}">${records}</access-for-all-pnp-records>\n`;

/**
 * A record.
 *
 * @param person The person's id.
 * @param appointments Its appointment ids.
 * @param children Its profile's children.
 * @param system The person's source system.
 * @returns The record's markup.
 */
export const record = (
  person: string,
  appointments: readonly string[],
  children: string,
  system: string,
): string =>
  `<access-for-all-pnp-record><person-sourced-id source-system="${system}">${person}</person-sourced-id>${appointments
    .map((id) => `<appointment-id>${id}</appointment-id>`)
    .join("")}<access-for-all-pnp>${children}</access-for-all-pnp></access-for-all-pnp-record>`;

/**
 * Every child of a profile, each class with every child and attribute it declares, once.
 */
export const everyChild = [
  "<hazard-avoidance>flashing</hazard-avoidance>",
  "<hazard-avoidance>ext:strobe_light</hazard-avoidance>",
  "<input-requirements>full-keyboard-control</input-requirements>",
  '<language-of-interface xml:lang="de"/>',
  '<language-of-interface xml:lang="en-GB"><replace-access-mode-textual/></language-of-interface>',
  "<linguistic-guidance><replace-access-mode-auditory/><replace-access-mode-visual/></linguistic-guidance>",
  "<keyword-emphasis/>",
  '<keyword-translation xml:lang="es"/>',
  "<simplified-language-portions/>",
  "<simplified-graphics><replace-access-mode-color/></simplified-graphics>",
  '<item-translation xml:lang="ko"/>',
  '<sign-language xml:lang="ase"/>',
  "<encouragement/>",
  "<additional-testing-time><replace-access-mode-textual/><time-multiplier>1.5</time-multiplier></additional-testing-time>",
  '<line-reader highlight-color="#336699"/>',
  '<invert-display-polarity foreground="#FFF" background="#000000"/>',
  '<magnification><text zoom-amount="1.5"/><non-text zoom-amount="2.0"/></magnification>',
  "<spoken><replace-access-mode-visual/><reading-type>computer-read-aloud</reading-type><restriction-type>skip-math-equations</restriction-type><restriction-type>ext:local_policy</restriction-type><speech-rate>240</speech-rate><pitch>0.7</pitch><volume>0.7</volume><link-indication>different-voice</link-indication><typing-echo>words</typing-echo></spoken>",
  "<tactile/>",
  '<braille xml:lang="en-US"><delivery-mode>embossed</delivery-mode><grade>1</grade><braille-type>ueb</braille-type><math-type>nemeth</math-type></braille>',
  "<answer-masking/>",
  "<keyboard-directions/>",
  "<additional-directions/>",
  '<long-description hide-visually="false"/>',
  "<captions/>",
  "<environment><description>A quiet room.</description><medical>None.</medical><software>A screen reader.</software><hardware>A braille display.</hardware><breaks>true</breaks></environment>",
  "<transcript/>",
  "<alternative-text/>",
  "<audio-description/>",
  "<high-contrast/>",
  "<layout-single-column/>",
  "<text-appearance><background-color>#00008B</background-color><font-color>#FFFF00</font-color><font-size>18</font-size><font-face><font-name>Atkinson Hyperlegible</font-name><generic-font-face>sans serif</generic-font-face></font-face><line-spacing>1.5</line-spacing><line-height>1.5</line-height><letter-spacing>2</letter-spacing><uniform-font-sizing/><word-spacing>1.4</word-spacing><word-wrapping/></text-appearance>",
  '<calculator-on-screen calculator-type="scientific"/>',
  "<dictionary-on-screen/>",
  "<glossary-on-screen/>",
  "<thesaurus-on-screen/>",
  "<homophone-checker-on-screen/>",
  "<visual-organizer-on-screen/>",
  "<outliner-on-screen/>",
  "<peer-interaction-on-screen/>",
  "<spell-checker-on-screen/>",
  "<activate-at-initialization-set><spoken/><line-reader/><e:any-content/></activate-at-initialization-set>",
  "<activate-as-option-set><magnification/><text-appearance/></activate-as-option-set>",
  "<prohibit-set><note-taking-on-screen/></prohibit-set>",
  '<e:any-content e:flag="1">text <e:any-content/> more</e:any-content>',
] as const;

/**
 * The profile that holds {@link everyChild}.
 */
export const everyClass = profile(everyChild.join(""));

/**
 * A records file of every record shape: a universal record, one record per appointment, one
 * record of two appointments, and one person of another source system with the same id.
 */
export const everyRecord = recordsFile(
  [
    record(
      "1000001",
      [],
      '<keyword-translation xml:lang="es"/><line-reader highlight-color="#336699"/>',
      "sis",
    ),
    record(
      "1000001",
      ["g8ela5678"],
      "<additional-testing-time><fixed-minutes>30</fixed-minutes></additional-testing-time>",
      "sis",
    ),
    record(
      "2000002",
      ["g8alg112346", "g8science876"],
      "<spoken><reading-type>computer-read-aloud</reading-type><restriction-type>skip-math-equations</restriction-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>",
      "sis",
    ),
    record("1000001", [], "<answer-masking/><note-taking-on-screen/>", "another-sis"),
  ].join(""),
);

/**
 * A fixture: a document, whether the XSD validates it, and the reader's verdict, `valid` or the
 * rule it refuses under. Where the XSD validates a document the reader refuses, the rule is a law
 * of the information model or the guide the XSD cannot state, or a stated limit, and the fixture's
 * name says which.
 */
export interface Fixture {
  readonly name: string;
  readonly reader: "valid" | InvalidPnpRule;
  readonly text: string;
  readonly xsd: boolean;
}

/**
 * A fixture whose document is a profile.
 *
 * @param name Its name.
 * @param children The profile's children.
 * @param xsd Whether the XSD validates it.
 * @param reader The reader's verdict.
 * @returns The fixture.
 */
const inProfile = (
  name: string,
  children: string,
  xsd: boolean,
  reader: Fixture["reader"],
): Fixture => ({
  name,
  reader,
  text: profile(children),
  xsd,
});

/**
 * The spoken support's three required children.
 */
const spoken = (reading: string, more: string): string =>
  `<spoken><reading-type>${reading}</reading-type>${more}<link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>`;

/**
 * The fixtures, each with its verdicts.
 */
export const fixtures: readonly Fixture[] = [
  { name: "every class", reader: "valid", text: everyClass, xsd: true },
  { name: "every record shape", reader: "valid", text: everyRecord, xsd: true },
  inProfile("an empty profile", "", true, "valid"),
  inProfile("the reader profile", spoken("computer-read-aloud", ""), true, "valid"),
  inProfile(
    "IM §5.17.6/§5.17.7: spoken without link-indication and typing-echo (the guide's own form)",
    "<spoken><reading-type>computer-read-aloud</reading-type></spoken>",
    true,
    "missing-element",
  ),
  inProfile("IM §5.17.1: spoken without reading-type", "<spoken/>", true, "missing-element"),
  inProfile(
    "XSD default: an empty reading-type is screen-reader",
    "<spoken><reading-type/><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>",
    true,
    "valid",
  ),
  inProfile(
    "XSD: a reading-type with whitespace around it",
    spoken(" screen-reader", ""),
    false,
    "lexical",
  ),
  inProfile(
    "IM §4.1.24: two spoken supports",
    `${spoken("screen-reader", "")}${spoken("screen-reader", "")}`,
    true,
    "repeated-element",
  ),
  inProfile(
    "XSD: replace-access-mode-* after the support's own children",
    "<spoken><reading-type>screen-reader</reading-type><replace-access-mode-visual/><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "XSD: additional testing time with no option",
    "<additional-testing-time/>",
    false,
    "missing-element",
  ),
  inProfile(
    "XSD: additional testing time with two options",
    "<additional-testing-time><unlimited/><fixed-minutes>5</fixed-minutes></additional-testing-time>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "IG §5.2.4: unlimited additional testing time",
    "<additional-testing-time><unlimited/></additional-testing-time>",
    true,
    "valid",
  ),
  inProfile(
    "the guide's fixed-time",
    "<additional-testing-time><fixed-time>30</fixed-time></additional-testing-time>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "reading afa-pnp-additional-time: a multiplier under 1",
    "<additional-testing-time><time-multiplier>0.5</time-multiplier></additional-testing-time>",
    true,
    "additional-time",
  ),
  inProfile(
    "reading afa-pnp-additional-time: a multiplier of 1 adds nothing and is kept",
    "<additional-testing-time><time-multiplier>1</time-multiplier></additional-testing-time>",
    true,
    "valid",
  ),
  inProfile(
    "reading afa-pnp-additional-time: 0 minutes add nothing and are kept",
    "<additional-testing-time><fixed-minutes>0</fixed-minutes></additional-testing-time>",
    true,
    "valid",
  ),
  inProfile(
    "xs:float: 0.99999999 is the binary32 1.0, a multiplier of 1",
    "<additional-testing-time><time-multiplier>0.99999999</time-multiplier></additional-testing-time>",
    true,
    "valid",
  ),
  inProfile(
    "xs:float: 1e39 is past the largest binary32, an infinite multiplier",
    "<additional-testing-time><time-multiplier>1e39</time-multiplier></additional-testing-time>",
    true,
    "additional-time",
  ),
  inProfile(
    "xs:float: 1.0000000596046448 rounds once to the binary32 above 1.0, a volume above 1",
    spoken("screen-reader", "<volume>1.0000000596046448</volume>"),
    false,
    "lexical",
  ),
  inProfile(
    "the profile prohibits the hazard sound (the XSD's header), which its enumeration keeps",
    "<hazard-avoidance>sound</hazard-avoidance>",
    true,
    "profile-prohibited",
  ),
  inProfile(
    "the profile prohibits the hazard olfactory-hazard (the XSD's header)",
    "<hazard-avoidance>olfactory-hazard</hazard-avoidance>",
    true,
    "profile-prohibited",
  ),
  inProfile(
    "an extension holding an element of no namespace and one of the PNP's",
    `<e:any-content><plain xmlns=""><e:any-content/><tactile xmlns="${pnpNamespace}"/></plain>text</e:any-content>`,
    true,
    "valid",
  ),
  inProfile(
    "an extension holding an element of the XML namespace",
    "<e:any-content><xml:note>text</xml:note></e:any-content>",
    true,
    "valid",
  ),
  {
    name: "IG §5.5: a record that names one appointment twice is still one profile",
    reader: "valid",
    text: recordsFile(record("7", ["math", "math"], "<tactile/>", "sis")),
    xsd: true,
  },
  inProfile(
    "reading afa-pnp-additional-time: a multiplier of NaN",
    "<additional-testing-time><time-multiplier>NaN</time-multiplier></additional-testing-time>",
    true,
    "additional-time",
  ),
  inProfile(
    "reading afa-pnp-additional-time: negative minutes",
    "<additional-testing-time><fixed-minutes>-5</fixed-minutes></additional-testing-time>",
    true,
    "additional-time",
  ),
  inProfile(
    "reading afa-pnp-safe-integer: minutes past 2^53",
    "<additional-testing-time><fixed-minutes>99999999999999999999</fixed-minutes></additional-testing-time>",
    true,
    "safe-integer",
  ),
  inProfile(
    "XSD: an empty time-multiplier",
    "<additional-testing-time><time-multiplier/></additional-testing-time>",
    false,
    "lexical",
  ),
  inProfile(
    "XSD: an extension with a hyphen (the guide's ext:iowa-reading)",
    "<hazard-avoidance>ext:iowa-reading</hazard-avoidance>",
    false,
    "lexical",
  ),
  inProfile(
    "the guide's color-theme",
    "<text-appearance><color-theme>yellow-blue</color-theme></text-appearance>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "XSD: an empty font-color",
    "<text-appearance><font-color/></text-appearance>",
    false,
    "lexical",
  ),
  inProfile(
    "XSD default: an empty font-size is 12.0",
    "<text-appearance><font-size/></text-appearance>",
    true,
    "valid",
  ),
  inProfile(
    "IM §5.10.2: a font-face without generic-font-face",
    "<text-appearance><font-face><font-name>Arial</font-name></font-face></text-appearance>",
    true,
    "missing-element",
  ),
  inProfile(
    "XSD: a language mode without xml:lang",
    "<item-translation/>",
    false,
    "missing-attribute",
  ),
  inProfile(
    "reading afa-pnp-language: an empty xml:lang",
    '<item-translation xml:lang=""/>',
    true,
    "empty-language",
  ),
  inProfile("XSD: xml:lang is collapsed", '<item-translation xml:lang=" ko "/>', true, "valid"),
  inProfile(
    "XSD: a hex colour with a space",
    '<line-reader highlight-color=" #abc"/>',
    false,
    "lexical",
  ),
  inProfile(
    "XSD: whitespace in an empty element",
    "<dictionary-on-screen> </dictionary-on-screen>",
    false,
    "unexpected-text",
  ),
  inProfile(
    "XSD: a comment in an empty element",
    "<dictionary-on-screen><!-- c --></dictionary-on-screen>",
    true,
    "valid",
  ),
  inProfile(
    "IM §4.1.40: a tool twice",
    "<dictionary-on-screen/><dictionary-on-screen/>",
    true,
    "repeated-element",
  ),
  inProfile(
    "XSD: all-content with text",
    "<magnification><all-content/><text/></magnification>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "XSD: non-text before text",
    "<magnification><non-text/><text/></magnification>",
    false,
    "unexpected-element",
  ),
  inProfile("XSD: an empty magnification", "<magnification/>", true, "valid"),
  inProfile(
    "XSD: a volume of 1.00000001 is 1.0 in single precision",
    spoken("screen-reader", "<volume>1.00000001</volume>"),
    true,
    "valid",
  ),
  inProfile(
    "XSD: a volume above 1.0",
    spoken("screen-reader", "<volume>1.0001</volume>"),
    false,
    "lexical",
  ),
  inProfile(
    "XSD default: an empty speech-rate is 180",
    spoken("screen-reader", "<speech-rate/>"),
    true,
    "valid",
  ),
  inProfile("XSD: text in element-only content", "<spoken>hi</spoken>", false, "unexpected-text"),
  inProfile("XSD: an element in no namespace", '<foo xmlns=""/>', false, "unexpected-element"),
  inProfile(
    "IM §4.1.1: an attribute the QTI profile drops",
    "<access-mode-required/>",
    false,
    "unexpected-element",
  ),
  inProfile("XSD: an undeclared attribute", '<tactile level="2"/>', false, "unexpected-attribute"),
  inProfile(
    "stated limit: xsi:type",
    '<spoken xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:type="SpokenDType"><reading-type>screen-reader</reading-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>',
    true,
    "xsi-type",
  ),
  inProfile(
    "IG §5.3.3: a prohibited support also assigned",
    "<magnification/><prohibit-set><magnification/></prohibit-set>",
    true,
    "prohibited-elsewhere",
  ),
  inProfile(
    "IG §5.3.3: a prohibited support also an option",
    "<activate-as-option-set><answer-masking/></activate-as-option-set><prohibit-set><answer-masking/></prohibit-set>",
    true,
    "prohibited-elsewhere",
  ),
  inProfile(
    "IG §5.3.3: the guide's prohibit-set example",
    "<additional-testing-time><unlimited/></additional-testing-time><prohibit-set><magnification/><answer-masking/><text-appearance/></prohibit-set>",
    true,
    "valid",
  ),
  inProfile(
    "the guide's activate-at-initiation-set",
    "<activate-at-initiation-set><spoken/></activate-at-initiation-set>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "the guide's spell-checker",
    "<activate-as-option-set><spell-checker/></activate-as-option-set>",
    false,
    "unexpected-element",
  ),
  inProfile(
    "XSD: a feature named twice in a set",
    "<prohibit-set><tactile/><tactile/></prohibit-set>",
    true,
    "repeated-element",
  ),
  inProfile(
    "XSD: environment's breaks as 1, collapsed",
    "<environment><breaks> 1 </breaks></environment>",
    true,
    "valid",
  ),
  inProfile(
    "XSD: an extension without its schema is judged by its own schema",
    "<e:any-content/>",
    true,
    "valid",
  ),
  {
    name: "the guide's namespace",
    reader: "root",
    text: `<access-for-all-pnp xmlns="http://www.imsglobal.org/xsd/qtiv3p0/imsafa3p0pnp_v1p0"><tactile/></access-for-all-pnp>`,
    xsd: false,
  },
  {
    name: "XSD: a records file of no record",
    reader: "missing-element",
    text: recordsFile(""),
    xsd: false,
  },
  {
    name: "IG §5.5: two universal profiles for one person",
    reader: "repeated-context",
    text: recordsFile(`${record("7", [], "", "sis")}${record("7", [], "<tactile/>", "sis")}`),
    xsd: true,
  },
  {
    name: "IG §5.5: two profiles for one person and appointment",
    reader: "repeated-context",
    text: recordsFile(
      `${record("7", ["math"], "", "sis")}${record("7", ["ela", "math"], "<tactile/>", "sis")}`,
    ),
    xsd: true,
  },
  {
    name: "XSD: a record without source-system",
    reader: "missing-attribute",
    text: recordsFile(
      "<access-for-all-pnp-record><person-sourced-id>7</person-sourced-id><access-for-all-pnp/></access-for-all-pnp-record>",
    ),
    xsd: false,
  },
  {
    name: "the guide's assignment-id",
    reader: "unexpected-element",
    text: recordsFile(
      '<access-for-all-pnp-record><person-sourced-id source-system="s">7</person-sourced-id><assignment-id>m</assignment-id><access-for-all-pnp/></access-for-all-pnp-record>',
    ),
    xsd: false,
  },
  {
    name: "XSD: an appointment-id after the profile",
    reader: "unexpected-element",
    text: recordsFile(
      '<access-for-all-pnp-record><person-sourced-id source-system="s">7</person-sourced-id><access-for-all-pnp/><appointment-id>m</appointment-id></access-for-all-pnp-record>',
    ),
    xsd: false,
  },
  {
    name: "not well-formed: the guide's unclosed additional-testing-time",
    reader: "unreadable",
    text: profile("<additional-testing-time><unlimited/><additional-testing-time>"),
    xsd: false,
  },
];
