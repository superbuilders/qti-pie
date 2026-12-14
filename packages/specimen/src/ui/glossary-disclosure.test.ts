/**
 * Plate's UI suite over where the glossary's disclosure of a term stands: synthetic items whose
 * body holds one term, a `span` that references a catalog of one `glossary-on-screen` card, inside
 * each block a body writes words in, rendered while the candidate answers under the glossary's
 * support. The oracle is HTML's content models, never plate's code.
 *
 * - GD1, one disclosure, after its block: the term draws exactly one disclosure (a `details`), and
 *   none stands inside an element whose content is phrasing content alone (`p`, a heading, `pre`),
 *   which admits no `details` (HTML, the `p` element's content model): a term inside a `p` is
 *   disclosed after the `p`.
 *
 * Kill: what follows a node written at any position, not at a flow position alone, writes a second
 * disclosure inside the `p` and fails GD1 at `p`.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { dictionary } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { element } from "@bjornpagen/testing/gen";
import { noCoverage } from "@bjornpagen/testing/features";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Option, Result } from "effect";
import { parseHTML } from "linkedom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, configure, startingResponses } from "@qti-pie/plate";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, pageNamer, parseInstance, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed } from "#specimen/ui/answering.tsx";
import { previewSeed } from "@qti-pie/plate";

/**
 * The blocks a term may stand in, each as the body writes it around the term: those whose content
 * is phrasing content alone, a paragraph, a heading and preformatted text, and those that take flow
 * content, a list item, a division, a table cell and a quotation's paragraph-free body.
 */
const blocks = dictionary(["p", "h2", "pre", "li", "div", "td", "blockquote"]);

/**
 * The elements whose content is phrasing content alone, which admit no `details`.
 */
const phrasingOnly = "p, h1, h2, h3, h4, h5, h6, pre";

/**
 * Write a term inside a block.
 *
 * @param block The block.
 * @returns The body's XML.
 */
const bodyOf = (block: string): string => {
  const term = `The <span data-catalog-idref="gloss">numerator</span> is on top.`;

  switch (block) {
    case "li": {
      return `<ul><li>${term}</li></ul>`;
    }
    case "td": {
      return `<table><tbody><tr><td>${term}</td></tr></tbody></table>`;
    }
    default: {
      return `<${block}>${term}</${block}>`;
    }
  }
};

/**
 * Write an item whose body holds the term in a block, and whose catalog keeps the term's glossary
 * card.
 *
 * @param block The block.
 * @returns The item's XML.
 */
const itemOf = (block: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="glossed" title="Glossed" adaptive="false" time-dependent="false" xml:lang="en">
  <qti-item-body>${bodyOf(block)}</qti-item-body>
  <qti-catalog-info><qti-catalog id="gloss"><qti-card support="glossary-on-screen"><qti-html-content><p>The number above the line.</p></qti-html-content></qti-card></qti-catalog></qti-catalog-info>
</qti-assessment-item>`;

/**
 * The supports of a candidate who reads the glossary on screen.
 */
const glossary: NonNullable<ItemProps["supports"]> = {
  braille: Option.none(),
  catalog: new Set(["glossary-on-screen"]),
  display: { invertDisplayPolarity: false, keywordEmphasis: false, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: Option.none(),
  signLanguage: Option.none(),
};

/**
 * Render an item while the candidate answers under the glossary's support, and parse its page.
 *
 * @param xml The item.
 * @returns The page's document.
 */
const pageOf = (xml: string) =>
  Effect.gen(function* rendered() {
    const verdict = yield* admitted("glossed.xml", new TextEncoder().encode(xml));
    const accepted = yield* Effect.fromOption(acceptedItem(verdict));
    const configuration = yield* configure({ seed: previewSeed("glossed") });
    const props: ItemProps = {
      configuration,
      instance: Result.getOrThrow(parseInstance("suite")),
      item: accepted,
      mode: "answering",
      record: Option.none(),
      showFeedback: false,
      supports: glossary,
    };
    const html = renderToStaticMarkup(
      answeringServed(
        createElement(Item, { ...props, namer: pageNamer(), renderers: standardRenderers }),
        heldOf(startingResponses(accepted, props)),
      ),
    );

    return parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
  }).pipe(Effect.orDie);

/**
 * How many blocks the box holds.
 */
const BLOCKS = 7;

describe("the glossary's disclosure of a term", () => {
  it.effect(`GD1: one disclosure, never inside phrasing content: ${String(BLOCKS)} blocks`, (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a glossary term inside each block a body writes words in",
          caseHang: "2 minutes",
          coverage: noCoverage,
          generator: element(blocks),
          literal: (block) => block,
          oracle: {
            kind: "specification",
            name: "HTML's content models: a p, a heading and pre take phrasing content alone, which admits no details; QTI 3.0.1 §5.28: a term that references a catalog presents its card once",
          },
          suite: "plate-ui/glossary-disclosure",
        },
        (block) =>
          Effect.gen(function* disclosed() {
            const document = yield* pageOf(itemOf(block));
            const disclosures = [...document.querySelectorAll("details")];

            assert.strictEqual(disclosures.length, 1, `${block}: one disclosure`);
            assert.isTrue(
              disclosures.every((each) => each.parentElement?.closest(phrasingOnly) === null),
              `${block}: no disclosure inside phrasing content`,
            );
          }),
      ),
    ),
  );
});
