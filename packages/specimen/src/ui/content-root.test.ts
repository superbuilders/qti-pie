/**
 * Plate's UI suite over its content roots, in headless Google Chrome: `<Item>`'s root and
 * `<Rubric>`'s, a test's rubric for the candidate, under plate's two stylesheets. A test's rubric
 * block is content written as an item body's rubric block is (implementation guide §4.6.1: it
 * "must be presented to the candidate" on entering its structure; the information model gives
 * TestRubricBlockContentBody the item body's HTML content), so the same block's content, written
 * once in an item's body and once in a test, is selected by exactly the same rules wherever it
 * stands, under the same supports.
 *
 * Chrome is the judge of both claims, an implementation of CSS Selectors independent of plate:
 *
 * - CR1, no rule tells the roots apart but by an interaction's state: each attribute selector of
 *   every style rule of the sheets, as Chrome parsed and serialised it (CSSOM's serialisation of a
 *   simple selector writes one form, its value double-quoted, of every spelling an author may
 *   write, `[data-slot=plate-item]`, `[data-slot='plate-item' i]` among them), matches both
 *   rendered roots or neither, unless it names an attribute only an interaction's rules key on,
 *   which a rubric, holding no interaction, never needs (`interactionStates`).
 * - CR2, the content is styled alike: every element of the block's part in the item and its twin in
 *   the rubric, the roots among them, are matched by exactly the same rules, in each of the item's
 *   three modes, over every kind of written content plate styles. So a rule CR1 lets key on an
 *   interaction's state still styles no content of the item's that it does not style in a rubric.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import type { Browser } from "playwright-core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, acceptedTest, configure, startingResponses } from "@qti-pie/plate";
import type { ItemProps, ModeProps } from "@qti-pie/plate/ui";
import { admitted } from "@qti-pie/plate/test/admitted";
import {
  Item,
  Rubric,
  interactionStates,
  pageNamer,
  parseInstance,
  standardRenderers,
} from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed } from "#specimen/ui/answering.tsx";
import { chromeFor } from "#specimen/ui/chrome.ts";
import { boxHolds } from "#specimen/test/box.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * The content of the block both documents hold, every kind of element plate's sheets style in
 * written content: a heading, a paragraph with keyword-emphasised and emphasised words, a link and
 * a formula, a list, a table, a quotation, and a figure with its picture and caption.
 */
const content =
  '<h2>Directions</h2><p>Read <span class="qti-keyword-emphasis">all</span> of <em>it</em>, then <a href="https://example.com/help">ask</a>: <math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi><mo>+</mo><mn>1</mn></math>.</p><ul><li>One</li><li>Two</li></ul><table><tbody><tr><th>Name</th><td>Cell</td></tr></tbody></table><blockquote><p>Quoted.</p></blockquote><figure><img alt="A lighthouse" src="media/lighthouse.png"/><figcaption>A caption.</figcaption></figure>';

/**
 * The block, for the candidate.
 */
const block = `<qti-rubric-block use="instructions" view="candidate"><qti-content-body>${content}</qti-content-body></qti-rubric-block>`;

/**
 * An item whose body is the block.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item" time-dependent="false" title="Item"><qti-item-body>${block}</qti-item-body></qti-assessment-item>
`;

/**
 * A test whose own rubric block is the block.
 */
const testXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Test">${block}<qti-test-part identifier="P1" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S1" title="Section" visible="true"/></qti-test-part></qti-assessment-test>
`;

/**
 * Plate's two stylesheets, as a host imports them.
 */
const sheets = ["styles/base.css", "styles/theme.css"].map((sheet) =>
  readFileSync(fileURLToPath(import.meta.resolve(`@qti-pie/plate/${sheet}`)), "utf-8"),
);

/**
 * One attribute selector as CSSOM serialises it: `[`, the name, and where it tests a value, the
 * operator, the value as a double-quoted string and its case flag, then `]` (CSSOM, serialize a
 * simple selector).
 */
const attributeSelector = regex(
  '\\[(?<name>[^\\s\\]~|^$*="]+)(?:[~|^$*]?="(?:[^"\\\\]|\\\\.)*"(?: [is])?)?\\]',
  "gu",
);

/**
 * One case: whether the candidate's keyword emphasis holds, and the mode the item is shown in,
 * each of the three, since a rule may key on any.
 */
interface Rooted {
  readonly emphasis: boolean;
  readonly mode: ModeProps;
}

/**
 * Draw a case: either emphasis, answering, a review or a solution.
 */
const rooted: Gen<Rooted> = (source) => ({
  emphasis: source.draw(element([false, true])),
  mode: source.draw(
    element<ModeProps>([
      { mode: "answering" },
      { graded: { credit: Option.none(), marks: Option.none() }, mode: "review", values: {} },
      { mode: "solution", values: {} },
    ]),
  ),
});

/**
 * How many cases {@link rooted} draws.
 */
const ROOTED = 2 * 3;

/**
 * Chrome, through the suites' one launcher (`#specimen/ui/chrome.ts`): a failure of its is a defect
 * of the test.
 */
const launched = chromeFor((_step, cause) => cause);

/**
 * Render both roots under one case, as a host's server renders them, on one page with plate's
 * sheets.
 *
 * @param drawn The case.
 * @returns The page's HTML.
 */
const pageOf = Effect.fnUntraced(function* pageOf(drawn: Rooted) {
  const configuration = yield* configure({
    assets: ["items/media/lighthouse.png", "tests/media/lighthouse.png"].map(
      (path) => [path, "https://media.example/lighthouse.png"] as const,
    ),
    seed: previewSeed(""),
  });
  const encode = (xml: string): Uint8Array => new TextEncoder().encode(xml);
  const item = yield* Effect.orDie(
    Effect.fromOption(acceptedItem(yield* admitted("items/content-root.xml", encode(itemXml)))),
  );
  const test = yield* Effect.orDie(
    Effect.fromOption(acceptedTest(yield* admitted("tests/content-root.xml", encode(testXml)))),
  );
  const supports: NonNullable<ItemProps["supports"]> = {
    braille: Option.none(),
    catalog: new Set(),
    display: {
      invertDisplayPolarity: false,
      keywordEmphasis: drawn.emphasis,
      magnification: Option.none(),
    },
    keywordTranslationLanguage: Option.none(),
    readAloud: Option.none(),
    signLanguage: Option.none(),
  };
  const namer = pageNamer();
  const props: ItemProps = {
    configuration,
    instance: Result.getOrThrow(parseInstance("item")),
    item,
    ...drawn.mode,
    record: Option.none(),
    showFeedback: false,
    supports,
  };
  const shownItem = createElement(Item, { ...props, namer, renderers: standardRenderers });
  const itemHtml = renderToStaticMarkup(
    drawn.mode.mode === "answering"
      ? answeringServed(shownItem, heldOf(startingResponses(item, props)))
      : shownItem,
  );
  const rubricHtml = renderToStaticMarkup(
    createElement(Rubric, {
      configuration,
      instance: Result.getOrThrow(parseInstance("rubric")),
      namer,
      outcomes: {},
      rubric:
        test.test.rubrics.find((each) => each.structure.kind === "test") ??
        assert.fail("the test lists no rubric of its own"),
      supports,
      test,
    }),
  );

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${sheets.map((sheet) => `<style>${sheet}</style>`).join("")}</head><body>${itemHtml}${rubricHtml}</body></html>`;
});

/**
 * Read every style rule's selector of the page's sheets, as Chrome parsed and serialised it, in
 * the page: run by Chrome, so it holds no reference outside itself.
 *
 * @returns The selectors, in the sheets' order.
 */
const selectorsOf = (): readonly string[] => {
  const selectors: string[] = [];
  const visit = (rules: CSSRuleList): void => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        selectors.push(rule.selectorText);
      }

      if (rule instanceof CSSGroupingRule) {
        visit(rule.cssRules);
      }
    }
  };
  for (const sheet of document.styleSheets) {
    visit(sheet.cssRules);
  }

  return selectors;
};

/**
 * What the page finds: each attribute selector that tells the roots apart (CR1), and each rule
 * that matches an element of the item's block and not its twin in the rubric, or the other way
 * (CR2), with how many twins it compared.
 */
interface Found {
  readonly apart: readonly string[];
  readonly compared: number;
  readonly unlike: readonly string[];
}

/**
 * Judge the page, in the page: run by Chrome, so it holds no reference outside itself.
 *
 * @param facts The sheets' selectors, each attribute selector they hold beside the selector it
 *   stands in and the attribute it names, and the attributes only an interaction's rules key on.
 * @returns What it finds.
 */
const readPage = (facts: {
  readonly attributes: readonly (readonly [attribute: string, name: string, selector: string])[];
  readonly interaction: readonly string[];
  readonly selectors: readonly string[];
}): Found => {
  const item = document.querySelector('[data-slot="plate-item"]');
  const rubric = document.querySelector('[data-slot="plate-test-rubric"]');
  if (item === null || rubric === null) {
    return { apart: ["a root is not written"], compared: 0, unlike: [] };
  }

  const apart = facts.attributes.flatMap(([attribute, name, selector]) =>
    item.matches(attribute) !== rubric.matches(attribute) && !facts.interaction.includes(name)
      ? [`${attribute} in ${selector}`]
      : [],
  );
  const within = (root: Element): readonly Element[] => [
    root,
    ...root.querySelectorAll('[data-slot="plate-rubric"], [data-slot="plate-rubric"] *'),
  ];
  const ofItem = within(item);
  const ofRubric = within(rubric);
  if (ofItem.length !== ofRubric.length) {
    return {
      apart,
      compared: 0,
      unlike: [
        `the item's block holds ${String(ofItem.length)} elements, the rubric's ${String(ofRubric.length)}`,
      ],
    };
  }

  const unlike = ofItem.flatMap((mine, index) => {
    const twin = ofRubric[index];

    return twin === undefined
      ? []
      : facts.selectors.flatMap((selector) =>
          mine.matches(selector) === twin.matches(selector)
            ? []
            : [`${selector} at ${mine.tagName.toLowerCase()} ${String(index)}`],
        );
  });

  return { apart, compared: ofItem.length, unlike };
};

describe("plate's content roots", () => {
  it.live(
    `CR1-CR2: the same block's content is selected alike in an item and in a test's rubric, under either keyword emphasis and in every mode: ${String(ROOTED)} pages`,
    (ctx) =>
      Effect.gen(function* rootsAlike() {
        const browser: Browser = yield* Effect.orDie(launched.browser);

        yield* boxHolds(rooted, ROOTED);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "keyword emphasis off or on, the item answering, in review or its solution, the block holding every kind of written content plate styles",
              caseHang: Duration.minutes(2),
              coverage: requiredInSpace<"answering" | "review" | "solution">([
                "answering",
                "review",
                "solution",
              ]),
              generator: rooted,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "implementation guide 4.6.1 and information model 5.161: a test's rubric block is content written as an item body's is, so Chrome's selector engine, an implementation of CSS Selectors independent of plate, matches the same rules on its content in either root, and no attribute selector tells the roots apart but an interaction's state",
              },
              suite: "plate-ui/content-root",
            },
            (drawn, c) =>
              Effect.gen(function* rendered() {
                c.note(drawn.mode.mode);

                const html = yield* pageOf(drawn);
                const page = yield* Effect.orDie(launched.pageOf(browser, {}));
                yield* Effect.promise(() => page.setContent(html));

                const selectors = yield* Effect.promise(() => page.evaluate(selectorsOf));
                const attributes = selectors.flatMap((selector) =>
                  Array.from(
                    selector.matchAll(attributeSelector),
                    (found) => [found[0], found[1] ?? "", selector] as const,
                  ),
                );
                const found = yield* Effect.promise(() =>
                  page.evaluate(readPage, {
                    attributes,
                    interaction: [...interactionStates],
                    selectors,
                  }),
                );
                yield* Effect.promise(() => page.close());

                assert.deepStrictEqual(found.apart, [], `CR1: ${found.apart.join("; ")}`);
                assert.deepStrictEqual(found.unlike, [], `CR2: ${found.unlike.join("; ")}`);
                assert.isAbove(found.compared, 10, "CR2 compares the block's elements");
              }),
          ),
        );
      }),
  );
});
