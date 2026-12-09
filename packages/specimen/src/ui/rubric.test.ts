/**
 * Plate's UI suite over `<Rubric>`, the rubric blocks a test or a test part shows the candidate,
 * rendered as a host's server renders it and read from its HTML.
 *
 * - RR1, what the candidate is shown: a structure's `<Rubric>` writes exactly the blocks the
 *   structure holds whose `view` names the candidate, each its own words, its `use` as `data-use`
 *   where it writes one; a structure that shows the candidate none is refused (`RubricMissing`);
 *   and the root carries the candidate's keyword emphasis, as an item's does. "Test content rubric
 *   block content (including parts and sections) must be presented to the candidate (as indicated
 *   by the rubric block's "view" attribute) when they initially enter the structure they are
 *   defined in" (implementation guide §4.6.1).
 * - RR2, the test's catalogs: a block's content that names a catalog shows its card under the
 *   supports the candidate has, wherever in the test's document the card is held, a part's block
 *   naming the test block's glossary card among them: "catalog ids within assessment content files
 *   (items, sections, stimulus, parts/tests) MUST be unique" (implementation guide §3.7.10.2), and
 *   a card is "dormant content that can be made active ... based on the candidate's PNP
 *   information" (information model §5.28). A spoken card plays nothing (read-aloud plays the
 *   host's recording of each said sentence, never a catalog's), but one whose file the
 *   configuration gives no address is refused (`RubricAssetMissing`) once the card is active.
 * - RR3, one page of names: a page that shows a test's rubric, a part's and an item, handed one
 *   namer, the candidate reading aloud by computer and the host giving speech, draws one control
 *   per said sentence, playing the host's address of its key, and names no two alike (WCAG 2.4.6;
 *   reading `read-aloud-controls`). Its rubrics are the catalog test's, whose blocks the QC level
 *   refuses (no `xml:lang`, speech cards), so they draw none: a test whose blocks say English
 *   sentences waits on the admission run (a database run).
 * - RR5, the block's own files: a package URL in a block's content, a picture's, whose file the
 *   configuration gives no address is refused (`RubricAssetMissing`), and one it gives is written
 *   as that address.
 * - RR4, the text bound: a printed variable whose text passes the 1,000,000 characters one printed
 *   text holds is refused (`RubricOutputTooLarge`), never written blank (reading
 *   `format-float-rounding`'s bounds).
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element, int, subset } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import { parseHTML } from "linkedom";
import { createElement } from "react";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, acceptedTest, configure } from "@qti-pie/plate";
import type { AcceptedTest, Configuration, TestStructure } from "@qti-pie/plate";
import { admitted } from "@qti-pie/plate/test/admitted";
import {
  Item,
  Rubric,
  RubricAssetMissing,
  RubricMissing,
  RubricOutputTooLarge,
  pageNamer,
  standardRenderers,
} from "@qti-pie/plate/ui";
import type { ItemProps, Namer } from "@qti-pie/plate/ui";
import { single } from "@qti-pie/processing/value.ts";
import { factsOf } from "#specimen/ui/rendered.ts";
import { speechFacts } from "#specimen/ui/speech-facts.ts";
import { boxHolds } from "#specimen/test/box.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * The supports a host enables for one candidate, `<Rubric>`'s `supports`.
 */
type Supports = NonNullable<ItemProps["supports"]>;

/**
 * The most one case may take before the explorer names it hung.
 */
const caseHang = Duration.seconds(30);

/**
 * The views of the XSD's View vocabulary, in its order.
 */
const views = ["author", "candidate", "proctor", "scorer", "testConstructor", "tutor"] as const;

/**
 * The supports of a candidate: the catalog supports named, the spoken one at
 * `computer-read-aloud`, and keyword emphasis as drawn.
 *
 * @param catalog The catalog supports enabled.
 * @param keywordEmphasis Whether keyword emphasis holds.
 * @returns The supports.
 */
const supportsOf = (
  catalog: readonly ("glossary-on-screen" | "spoken")[],
  keywordEmphasis: boolean,
): Supports => ({
  braille: Option.none(),
  catalog: new Set(catalog),
  display: { invertDisplayPolarity: false, keywordEmphasis, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: catalog.includes("spoken") ? Option.some("computer-read-aloud") : Option.none(),
  signLanguage: Option.none(),
});

/**
 * Construct a test's rubric block as XML.
 *
 * @param block The block's `view`, its `use` where it writes one, and its content's XML.
 * @returns Its XML.
 */
const blockXml = (block: {
  readonly content: string;
  readonly use: Option.Option<string>;
  readonly view: string;
}): string =>
  `<qti-rubric-block${Option.match(block.use, { onNone: () => "", onSome: (use) => ` use="${use}"` })} view="${block.view}"><qti-content-body>${block.content}</qti-content-body></qti-rubric-block>`;

/**
 * Construct a test document as XML: its declarations, its own blocks' XML, and two parts' blocks'
 * XML.
 *
 * @param parts The documents' parts.
 * @returns Its XML.
 */
const testXml = (parts: {
  readonly declarations: string;
  readonly first: string;
  readonly second: string;
  readonly test: string;
}): string => {
  const part = (identifier: string, blocks: string): string =>
    `<qti-test-part identifier="${identifier}" navigation-mode="linear" submission-mode="individual">${blocks}<qti-assessment-section identifier="S${identifier}" title="Section" visible="true"/></qti-test-part>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Test">${parts.declarations}${parts.test}${part("P1", parts.first)}${part("P2", parts.second)}</qti-assessment-test>
`;
};

/**
 * Open a test document a case writes, as a host opens content the database admitted.
 *
 * @param location Its location.
 * @param xml Its XML.
 * @returns The accepted test.
 */
const openTest = (location: string, xml: string) =>
  Effect.flatMap(admitted(location, new TextEncoder().encode(xml)), (verdict) =>
    Effect.orDie(Effect.fromOption(acceptedTest(verdict))),
  );

/**
 * Render a structure's rubric as a host's server renders it: its HTML, or what it refused.
 *
 * @param shown The test, the structure, the configuration, the supports, the outcomes and the
 *   page's namer.
 * @returns The HTML, or the refusal.
 */
const rendered = (shown: {
  readonly configuration: Configuration;
  readonly namer: Namer;
  readonly outcomes: Parameters<typeof Rubric>[0]["outcomes"];
  readonly structure: TestStructure;
  readonly supports: Supports;
  readonly test: AcceptedTest;
}): Effect.Effect<string, unknown> =>
  Effect.try({
    catch: (refusal) => refusal,
    try: () =>
      renderToStaticMarkup(
        createElement(Rubric, {
          configuration: shown.configuration,
          instance: shown.structure.kind === "test" ? "test" : shown.structure.identifier,
          namer: shown.namer,
          outcomes: shown.outcomes,
          structure: shown.structure,
          supports: shown.supports,
          test: shown.test,
        }),
      ),
  });

/**
 * Parse a rendered page.
 *
 * @param html The page's HTML.
 * @returns Its document.
 */
const documentOf = (html: string): Document =>
  parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;

/**
 * The text of an element, its white space collapsed.
 *
 * @param each The element.
 * @returns Its text.
 */
const textOf = (each: Element): string =>
  each.textContent.replaceAll(regex("\\s+", "gu"), " ").trim();

/**
 * The structures `<Rubric>` is asked for: the test and both parts.
 */
const structures: readonly [TestStructure, ...TestStructure[]] = [
  { kind: "test" },
  { identifier: "P1", kind: "test-part" },
  { identifier: "P2", kind: "test-part" },
];

/**
 * The `view` lists the test's block of RR1 is written with: the candidate's alone, another's
 * alone, and every view, the candidate's among them, split by white space of more than one kind.
 */
const viewLists = ["candidate", "scorer", ` ${views.join("\t")} `] as const;

/**
 * One case of RR1: the views of the test's one block, of P1's up to two and of P2's one, the
 * structure rendered and keyword emphasis.
 */
interface Shown {
  readonly emphasis: boolean;
  readonly firstViews: readonly string[];
  readonly secondView: string;
  readonly structure: TestStructure;
  readonly testView: (typeof viewLists)[number];
}

/**
 * Draw a case of RR1.
 */
const shownCases: Gen<Shown> = (source) => ({
  emphasis: source.draw(element([false, true])),
  firstViews: source.draw(array(element(["candidate", "scorer"] as const), { max: 2, min: 0 })),
  secondView: source.draw(element(["candidate", "proctor tutor"] as const)),
  structure: source.draw(element(structures)),
  testView: source.draw(element(viewLists)),
});

/**
 * How many cases {@link shownCases} draws: 42 documents, each rendered for three structures under
 * either emphasis.
 */
const SHOWN = 2 * 7 * 2 * 3 * 3;

/**
 * Report whether a `view` list as written names the candidate, read as the XSD reads a list: its
 * tokens split by white space.
 *
 * @param list The list as written.
 * @returns Whether `candidate` is a token of it.
 */
const namesCandidate = (list: string): boolean =>
  list.split(regex("[\\t\\n\\r ]+", "u")).includes("candidate");

/**
 * The glossary card's words, the spoken cards' recordings and their addresses.
 */
const glossaryWords = "The words above the line.";
const recordings = {
  part: "media/5f2a.mp3",
  test: "media/9c1e.mp3",
} as const;
const addressOf = (path: string): string => `https://media.example/${path}`;

/**
 * The host's address of a said sentence's recording, by its key.
 */
const speechAddress = (key: string): string => `https://speech.example/${key}.webm`;

/**
 * The catalog test of RR2 and RR3: the test's block holds the glossary card `gloss` and the spoken
 * card `tts-test`, and its words reference both; P1's block holds the spoken card `tts-part`, and
 * its words reference it and the test block's `gloss`.
 */
const catalogTestXml = testXml({
  declarations: "",
  first: `<qti-rubric-block use="instructions" view="candidate"><qti-content-body><p data-catalog-idref="tts-part">Answer each <span data-catalog-idref="gloss">numerator</span> question.</p></qti-content-body><qti-catalog-info><qti-catalog id="tts-part"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/mpeg">${recordings.part}</qti-file-href></qti-card-entry></qti-card></qti-catalog></qti-catalog-info></qti-rubric-block>`,
  second: "",
  test: `<qti-rubric-block use="instructions" view="candidate"><qti-content-body><p data-catalog-idref="tts-test">Find the <span data-catalog-idref="gloss">numerator</span>.</p></qti-content-body><qti-catalog-info><qti-catalog id="gloss"><qti-card support="glossary-on-screen"><qti-html-content><p>${glossaryWords}</p></qti-html-content></qti-card></qti-catalog><qti-catalog id="tts-test"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/mpeg">${recordings.test}</qti-file-href></qti-card-entry></qti-card></qti-catalog></qti-catalog-info></qti-rubric-block>`,
});

/**
 * The item of RR3: the read-aloud suite's English item (`read-aloud.test.ts`), byte for byte, so
 * the admission run that admitted it admitted this one, its said sentences each a control. The
 * catalog test's blocks (catalogTestXml) write no `xml:lang` and name speech cards, which the QC
 * level refuses, so its rubrics draw no control: an English rubric test waits on the admission
 * run.
 */
const saidItemXml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="read_aloud" title="Read aloud" adaptive="false" time-dependent="false" xml:lang="en-US">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>B</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <p>Canada and the United States share four of the five Great Lakes.</p>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-prompt><p>Which lake is entirely within the United States?</p></qti-prompt>
      <qti-simple-choice identifier="A"><p>Erie</p></qti-simple-choice>
      <qti-simple-choice identifier="B"><p>Michigan</p></qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>
`;

/**
 * The structures whose rubric names a card: the test and P1.
 */
const catalogStructures: readonly [TestStructure, ...TestStructure[]] = [
  { kind: "test" },
  { identifier: "P1", kind: "test-part" },
];

/**
 * One case of RR2: the catalog supports enabled, the structure rendered, and whether the
 * configuration gives the spoken recordings their addresses.
 */
interface Carded {
  readonly addressed: boolean;
  readonly catalog: readonly ("glossary-on-screen" | "spoken")[];
  readonly structure: TestStructure;
}

/**
 * Draw a case of RR2.
 */
const cardedCases: Gen<Carded> = (source) => ({
  addressed: source.draw(element([true, false])),
  catalog: source.draw(subset(["glossary-on-screen", "spoken"] as const, { max: 2, min: 0 })),
  structure: source.draw(element(catalogStructures)),
});

/**
 * How many cases {@link cardedCases} draws.
 */
const CARDED = 2 * 4 * 2;

/**
 * One page of RR3: the rubrics it shows, in the order it writes them, and where among them the
 * item stands.
 */
interface Paged {
  readonly item: number;
  readonly rubrics: readonly ("P1" | "test")[];
}

/**
 * Draw a page of RR3: the test's rubric, P1's or both, in either order, the item before, between
 * or after them.
 */
const paged: Gen<Paged> = (source) => {
  const chosen = source.draw(subset(["test", "P1"] as const, { max: 2, min: 1 }));
  const rubrics = source.draw(element([false, true])) ? chosen.toReversed() : chosen;

  return { item: source.draw(int(0, rubrics.length)), rubrics };
};

/**
 * How many pages {@link paged} draws: one rubric, either order, before or after the item, twice;
 * both, either order, at three places.
 */
const PAGED = 2 * 2 * 2 + 2 * 3;

describe("<Rubric>", () => {
  it.effect(
    `RR1: writes exactly a structure's candidate blocks, each with its use where it writes one, under the candidate's keyword emphasis, and refuses a structure with none: ${String(SHOWN)} renders`,
    (ctx) =>
      Effect.gen(function* shown() {
        const configuration = yield* configure({ seed: previewSeed("") });

        yield* boxHolds(shownCases, SHOWN);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "the test's one block, P1's up to two and P2's one, each for the candidate, another view or both, each structure rendered, keyword emphasis off or on",
              caseHang,
              coverage: requiredInSpace<"shown" | "refused">(["shown", "refused"]),
              generator: shownCases,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "implementation guide 4.6.1: a structure's blocks whose view names the candidate are presented on entering it, and only those; information model 5.160.2: use is the block's as written, none where it writes none",
              },
              suite: "plate-ui/rubric/shown",
            },
            (drawn, c) =>
              Effect.gen(function* written() {
                const words = (name: string, index: number): string =>
                  `${name} directions ${String(index + 1)}.`;
                const firstBlocks = drawn.firstViews.map((view, index) =>
                  blockXml({
                    content: `<p>${words("P1", index)}</p>`,
                    use: Option.some("navigation"),
                    view,
                  }),
                );
                const xml = testXml({
                  declarations: "",
                  first: firstBlocks.join(""),
                  second: blockXml({
                    content: `<p>${words("P2", 0)}</p>`,
                    use: Option.some("scoring"),
                    view: drawn.secondView,
                  }),
                  test: blockXml({
                    content: `<p>Read <span class="qti-keyword-emphasis">all</span> ${words("T", 0)}</p>`,
                    use: Option.none(),
                    view: drawn.testView,
                  }),
                });
                const digest = [
                  String(viewLists.indexOf(drawn.testView)),
                  drawn.firstViews.join("+"),
                  drawn.secondView,
                  "plain",
                ]
                  .join(".")
                  .replaceAll(regex("[^A-Za-z0-9+.-]", "gu"), "_");
                const test = yield* openTest(`tests/rubric-shown-${digest}.xml`, xml);
                const expected =
                  drawn.structure.kind === "test"
                    ? namesCandidate(drawn.testView)
                      ? [{ text: `Read all ${words("T", 0)}`, use: null }]
                      : []
                    : drawn.structure.identifier === "P1"
                      ? drawn.firstViews.flatMap((view, index) =>
                          view === "candidate"
                            ? [{ text: words("P1", index), use: "navigation" }]
                            : [],
                        )
                      : namesCandidate(drawn.secondView)
                        ? [{ text: words("P2", 0), use: "scoring" }]
                        : [];
                const result = yield* Effect.result(
                  rendered({
                    configuration,
                    namer: pageNamer(),
                    outcomes: {},
                    structure: drawn.structure,
                    supports: supportsOf([], drawn.emphasis),
                    test,
                  }),
                );

                if (expected.length === 0) {
                  c.note("refused");
                  assert.isTrue(
                    Result.isFailure(result) && result.failure instanceof RubricMissing,
                  );

                  return;
                }

                c.note("shown");
                if (Result.isFailure(result)) {
                  return assert.fail(`refused: ${String(result.failure)}`);
                }

                const root = documentOf(result.success).querySelector(
                  '[data-slot="plate-test-rubric"]',
                );
                if (root === null) {
                  return assert.fail("no root");
                }

                assert.deepStrictEqual(
                  [...root.querySelectorAll('[data-slot="plate-rubric"]')].map((block) => ({
                    text: textOf(block),
                    use: block.getAttribute("data-use"),
                  })),
                  expected,
                );
                assert.strictEqual(root.hasAttribute("data-keyword-emphasis"), drawn.emphasis);
                assert.strictEqual(root.getAttribute("data-structure"), drawn.structure.kind);
              }),
          ),
        );
      }),
  );

  it.effect(
    `RR2: shows the test's cards a block names under the candidate's supports, a part's block naming the test block's card among them, and refuses an active card whose file has no address: ${String(CARDED)} renders`,
    (ctx) =>
      Effect.gen(function* carded() {
        const test = yield* openTest("tests/rubric-catalogs.xml", catalogTestXml);

        yield* boxHolds(cardedCases, CARDED);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "every set of glossary-on-screen and spoken, the test's and P1's rubric, the recordings addressed or not",
              caseHang,
              coverage: requiredInSpace<"cards" | "dormant" | "refused">([
                "cards",
                "dormant",
                "refused",
              ]),
              generator: cardedCases,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "implementation guide 3.7.10.2: catalog ids are unique in a document, so a reference names its card wherever the document holds it; information model 5.28: a card is active under the candidate's PNP support for it; a spoken card's audio is presented as an alternative to the text (guide 5.2.8.3)",
              },
              suite: "plate-ui/rubric/catalogs",
            },
            (drawn, c) =>
              Effect.gen(function* cards() {
                const configuration = yield* configure({
                  assets: drawn.addressed
                    ? Object.values(recordings).map(
                        (path) => [`tests/${path}`, addressOf(`tests/${path}`)] as const,
                      )
                    : [],
                  seed: previewSeed(""),
                });
                const spoken = drawn.catalog.includes("spoken");
                const result = yield* Effect.result(
                  rendered({
                    configuration,
                    namer: pageNamer(),
                    outcomes: {},
                    structure: drawn.structure,
                    supports: supportsOf(drawn.catalog, false),
                    test,
                  }),
                );

                if (spoken && !drawn.addressed) {
                  c.note("refused");
                  assert.isTrue(
                    Result.isFailure(result) && result.failure instanceof RubricAssetMissing,
                  );

                  return;
                }

                c.note(drawn.catalog.length === 0 ? "dormant" : "cards");
                if (Result.isFailure(result)) {
                  return assert.fail(`refused: ${String(result.failure)}`);
                }

                const page = documentOf(result.success);
                const recording =
                  drawn.structure.kind === "test" ? recordings.test : recordings.part;

                assert.strictEqual(
                  result.success.includes(glossaryWords),
                  drawn.catalog.includes("glossary-on-screen"),
                  "the glossary card",
                );
                assert.deepStrictEqual(
                  [...page.querySelectorAll('[data-slot="plate-read-aloud"] audio > source')].map(
                    (source) => source.getAttribute("src"),
                  ),
                  [],
                  "a spoken card plays nothing, and no host gives speech",
                );
                assert.notInclude(
                  result.success,
                  addressOf(`tests/${recording}`),
                  "the spoken card",
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    `RR3: names no two read-aloud controls of a page alike, its item's and its rubrics' handed one namer: ${String(PAGED)} pages`,
    (ctx) =>
      Effect.gen(function* named() {
        const test = yield* openTest("tests/rubric-catalogs.xml", catalogTestXml);
        const item = yield* Effect.orDie(
          Effect.fromOption(
            acceptedItem(
              yield* admitted("items/rubric-beside.xml", new TextEncoder().encode(saidItemXml)),
            ),
          ),
        );
        const configuration = yield* configure({
          assets: [
            ...Object.values(recordings).map((path) => `tests/${path}`),
            "items/media/77ab.mp3",
          ].map((path) => [path, addressOf(path)] as const),
          seed: previewSeed(""),
        });
        const supports = supportsOf(["spoken"], false);

        const itemControls = factsOf(
          renderToStaticMarkup(
            createElement(Item, {
              configuration,
              host: { speech: speechFacts([item.said], speechAddress) },
              instance: "item",
              item,
              mode: "answering",
              namer: pageNamer(),
              record: Option.none(),
              renderers: standardRenderers,
              showFeedback: false,
              supports,
            }),
          ),
        ).controls.filter((control) => control.name.startsWith("Listen")).length;

        assert.isAbove(itemControls, 0, "the item's said sentences, each a control");
        yield* boxHolds(paged, PAGED);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "a page of the test's rubric, P1's or both in either order, the item before, between or after them",
              caseHang,
              coverage: requiredInSpace<"two" | "three">(["two", "three"]),
              generator: paged,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "WCAG 2.4.6 and reading read-aloud-controls: no two controls of a page share a name",
              },
              suite: "plate-ui/rubric/names",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const page: readonly ("P1" | "item" | "test")[] = [
                  ...drawn.rubrics.slice(0, drawn.item),
                  "item",
                  ...drawn.rubrics.slice(drawn.item),
                ];
                c.note(page.length === 2 ? "two" : "three");
                const namer = pageNamer();
                const parts: readonly ReactElement[] = page.map((part) =>
                  part === "item"
                    ? createElement(Item, {
                        configuration,
                        host: { speech: speechFacts([item.said], speechAddress) },
                        instance: "item",
                        item,
                        key: part,
                        mode: "answering",
                        namer,
                        record: Option.none(),
                        renderers: standardRenderers,
                        showFeedback: false,
                        supports,
                      })
                    : createElement(Rubric, {
                        configuration,
                        host: { speech: speechFacts([test.said], speechAddress) },
                        instance: part,
                        key: part,
                        namer,
                        outcomes: {},
                        structure:
                          part === "test"
                            ? { kind: "test" }
                            : { identifier: part, kind: "test-part" },
                        supports,
                        test,
                      }),
                );
                const html = renderToStaticMarkup(createElement("div", {}, parts));
                const names = factsOf(html)
                  .controls.map((control) => control.name)
                  .filter((name) => name.startsWith("Listen"));

                const sources = [
                  ...documentOf(html).querySelectorAll(
                    '[data-slot="plate-read-aloud"] audio > source',
                  ),
                ].map((source) => source.getAttribute("src") ?? "");

                assert.strictEqual(names.length, itemControls, names.join(", "));
                assert.isTrue(
                  sources.length === itemControls &&
                    sources.every((src) => src.startsWith("https://speech.example/")),
                  sources.join(", "),
                );
                assert.strictEqual(new Set(names).size, names.length, names.join(", "));
              }),
          ),
        );
      }),
  );

  it.effect(
    "RR4: refuses a printed variable whose text passes 1,000,000 characters, and prints it within: 4 scores",
    (ctx) =>
      Effect.gen(function* budget() {
        const test = yield* openTest(
          "tests/rubric-printed.xml",
          testXml({
            declarations:
              '<qti-outcome-declaration base-type="integer" cardinality="single" identifier="SCORE"/>',
            first: "",
            second: "",
            test: '<qti-rubric-block use="instructions" view="candidate"><qti-content-body><p>Your score:</p></qti-content-body><qti-printed-variable identifier="SCORE"/></qti-rubric-block>',
          }),
        );

        yield* searched(
          ctx,
          exhaust(
            {
              box: "a score of 999,999 to 1,000,002 digits, two either side of the 1,000,000 characters one printed text holds",
              caseHang,
              coverage: requiredInSpace<"printed" | "refused">(["printed", "refused"]),
              generator: int(999_999, 1_000_002),
              literal: String,
              oracle: {
                kind: "specification",
                name: "plate's textBound, the most characters one printed text holds: a text past it is refused, never blanked",
              },
              suite: "plate-ui/rubric/budget",
            },
            (digits, c) =>
              Effect.gen(function* printed() {
                const configuration = yield* configure({ seed: previewSeed("") });
                const score = 10n ** BigInt(digits - 1);
                const result = yield* Effect.result(
                  rendered({
                    configuration,
                    namer: pageNamer(),
                    outcomes: { SCORE: single("integer", score) },
                    structure: { kind: "test" },
                    supports: supportsOf([], false),
                    test,
                  }),
                );

                if (digits > 1_000_000) {
                  c.note("refused");
                  assert.isTrue(
                    Result.isFailure(result) && result.failure instanceof RubricOutputTooLarge,
                  );

                  return;
                }

                c.note("printed");
                if (Result.isFailure(result)) {
                  return assert.fail(`refused: ${String(result.failure)}`);
                }

                const root = documentOf(result.success).querySelector(
                  '[data-slot="plate-test-rubric"]',
                );
                assert.strictEqual(
                  root === null ? "" : textOf(root).replaceAll(" ", ""),
                  `Yourscore:${score.toString()}`,
                );
              }),
          ),
        );
      }),
  );
  it.effect(
    "RR5: refuses a picture in a block whose file the configuration gives no address, and writes its address where it gives one: 2 configurations",
    (ctx) =>
      Effect.gen(function* pictured() {
        const test = yield* openTest(
          "tests/rubric-picture.xml",
          testXml({
            declarations: "",
            first: "",
            second: "",
            test: '<qti-rubric-block use="instructions" view="candidate"><qti-content-body><p>Look:</p><img alt="A lighthouse" src="media/lighthouse.png"/></qti-content-body></qti-rubric-block>',
          }),
        );
        const picture = "tests/media/lighthouse.png";
        const addressing: Gen<{ readonly addressed: boolean }> = (source) => ({
          addressed: source.draw(element([true, false])),
        });

        yield* boxHolds(addressing, 2);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "the picture's file addressed by the configuration or not",
              caseHang,
              coverage: requiredInSpace<"written" | "refused">(["written", "refused"]),
              generator: addressing,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the configuration's assets, the address of each file the content names: a file it gives no address is refused, never written as a raw package path",
              },
              suite: "plate-ui/rubric/assets",
            },
            (drawn, c) =>
              Effect.gen(function* written() {
                const configuration = yield* configure({
                  assets: drawn.addressed ? [[picture, addressOf(picture)]] : [],
                  seed: previewSeed(""),
                });
                const result = yield* Effect.result(
                  rendered({
                    configuration,
                    namer: pageNamer(),
                    outcomes: {},
                    structure: { kind: "test" },
                    supports: supportsOf([], false),
                    test,
                  }),
                );

                if (!drawn.addressed) {
                  c.note("refused");
                  assert.isTrue(
                    Result.isFailure(result) && result.failure instanceof RubricAssetMissing,
                  );

                  return;
                }

                c.note("written");
                if (Result.isFailure(result)) {
                  return assert.fail(`refused: ${String(result.failure)}`);
                }

                assert.deepStrictEqual(
                  [...documentOf(result.success).querySelectorAll("img")].map((img) =>
                    img.getAttribute("src"),
                  ),
                  [addressOf(picture)],
                );
              }),
          ),
        );
      }),
  );
});
