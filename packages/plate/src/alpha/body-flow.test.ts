/**
 * Alpha's body-flow leaf (`#plate/alpha/body-flow.ts`) over every body of a finite space of marked
 * items built from parts: what stands before the interaction (nothing, the said stem, the stem and
 * a picture the child only looks at), where the body places its one interaction (a child of the
 * body, a table's cell with the said axis titles beside and under it, a row of the layout
 * vocabulary, or a paragraph holding a text entry), which block interaction it is, what follows it
 * (nothing or a said caption) and the quote every said part's catalog is written in. Each body's
 * flow is known from the parts it was built of, and a body whose block holds two interactions, or
 * an inline one beside nothing, has none. The words are made up for the suite: none is an item of a
 * form.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { boxHolds } from "#plate/test/box.ts";
import type { BodyFlow } from "#plate/alpha/body-flow.ts";
import {
  bodyFlow,
  deliveredBodyFlow,
  flowSaysStem,
  interactionSlot,
  stemCatalog,
} from "#plate/alpha/body-flow.ts";

/**
 * A card's recording, as a catalog of the item holds it.
 */
const recording = (catalog: string): string => `https://example.test/audio/${catalog}.mp3`;

/**
 * The catalog holding a card's spoken recording.
 */
const catalogOf = (catalog: string): string =>
  `<qti-catalog id="${catalog}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/mpeg">${recording(catalog)}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

/**
 * The quotes a said part's catalog is written in.
 */
const quotes = ['"', "'"] as const;

/**
 * What stands before the interaction.
 */
const befores = ["nothing", "stem", "stem and picture"] as const;

/**
 * Where the body places its one interaction: a child of the body, in a table's cell with the said
 * axis titles, in a row of the layout vocabulary, or (a text entry) in a paragraph of the body.
 */
const places = ["child", "cell", "row", "paragraph"] as const;

/**
 * The block interactions a body places.
 */
const blocks = ["hotspot", "choice", "order", "custom"] as const;

/**
 * What follows the interaction.
 */
const afters = ["nothing", "caption"] as const;

/**
 * One body of the space.
 */
interface Body {
  readonly after: (typeof afters)[number];
  readonly before: (typeof befores)[number];
  readonly block: (typeof blocks)[number];
  readonly place: (typeof places)[number];
  readonly quote: (typeof quotes)[number];
}

/**
 * A said part: an element naming its card's catalog in the body's quote.
 */
const said = (quote: string, tag: string, catalog: string, words: string): string =>
  `<${tag} data-catalog-idref=${quote}${catalog}${quote}>${words}</${tag}>`;

/**
 * A block interaction's element.
 */
const blockOf = (block: Body["block"]): string =>
  block === "hotspot"
    ? '<qti-hotspot-interaction response-identifier="RESPONSE" max-choices="1" class="qti-unselected-hidden"><img src="../media/grid.svg" alt="a grid" width="96" height="96" data-qti-suppress-tts="computer-read-aloud"/><qti-hotspot-choice identifier="p-0-0" shape="rect" coords="24,72,72,120" hotspot-label="a point"/><qti-hotspot-choice identifier="p-1-0" shape="rect" coords="72,72,120,120" hotspot-label="a point"/></qti-hotspot-interaction>'
    : block === "choice"
      ? '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="c1">one plate</qti-simple-choice><qti-simple-choice identifier="c2">two plates</qti-simple-choice></qti-choice-interaction>'
      : block === "order"
        ? '<qti-order-interaction response-identifier="RESPONSE" shuffle="false"><qti-simple-choice identifier="c1">short</qti-simple-choice><qti-simple-choice identifier="c2">long</qti-simple-choice></qti-order-interaction>'
        : '<qti-portable-custom-interaction response-identifier="RESPONSE" module="count" custom-interaction-type-identifier="urn:example:count"><qti-interaction-markup><img src="../media/counter.svg" alt="a counter" width="40" height="40"/></qti-interaction-markup></qti-portable-custom-interaction>';

/**
 * The paragraph of the body holding a text entry.
 */
const typed =
  '<p>Pears: <qti-text-entry-interaction response-identifier="RESPONSE" expected-length="2"/></p>';

/**
 * A body's parts as written: what stands before, the child of the body that is or holds the
 * interaction, written around a given element, and what follows.
 */
const partsOf = (body: Body) => {
  const stem = said(body.quote, "p", stemCatalog, "Which plate has more pears?");
  const before =
    body.before === "nothing"
      ? ""
      : body.before === "stem"
        ? stem
        : `${stem}\n    <div><img src="../media/pears.svg" alt="two rows of pears" width="240" height="80" data-qti-suppress-tts="computer-read-aloud"/></div>`;
  const around = (interaction: string): string =>
    body.place === "cell"
      ? `<table>\n      <tbody>\n        <tr>\n          <td class="qti-valign-middle">${said(body.quote, "span", "audio-pears", "Pears")}</td>\n          <td>\n            ${interaction}\n          </td>\n        </tr>\n        <tr>\n          <td/>\n          <td class="qti-align-center">${said(body.quote, "span", "audio-plates", "Plates")}</td>\n        </tr>\n      </tbody>\n    </table>`
      : body.place === "row"
        ? `<div class="qti-layout-row"><div class="qti-layout-col12">${interaction}</div></div>`
        : interaction;
  const after = body.after === "nothing" ? "" : said(body.quote, "p", "audio-longest", "longest");
  return { after, around, before };
};

/**
 * A body's whole item, every card any part may name in its catalog.
 */
const itemOf = (body: Body): string => {
  const { after, around, before } = partsOf(body);
  const interaction = body.place === "paragraph" ? typed : around(blockOf(body.block));
  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="example" title="Example" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>
  <qti-item-body>
    ${before}
    ${interaction}
    ${after}
  </qti-item-body>
  <qti-catalog-info>${[stemCatalog, "audio-pears", "audio-plates", "audio-longest"].map(catalogOf).join("")}</qti-catalog-info>
</qti-assessment-item>`;
};

/**
 * The flow a body's parts make: `before` and `after` as written, the holder as written around the
 * slot where a block of the body holds the interaction, the text entry's paragraph as `inline`, and
 * the cards the shown parts name.
 */
const flowOf = (body: Body): BodyFlow => {
  const { after, around, before } = partsOf(body);
  const holder = body.place === "cell" || body.place === "row" ? around(interactionSlot) : "";
  const inline = body.place === "paragraph" ? typed : "";
  const named = [
    ...(body.before === "nothing" ? [] : [stemCatalog]),
    ...(body.place === "cell" ? ["audio-pears", "audio-plates"] : []),
    ...(body.after === "nothing" ? [] : ["audio-longest"]),
  ];
  return {
    ...(before === "" ? {} : { before }),
    ...(inline === "" ? {} : { inline }),
    ...(holder === "" ? {} : { holder }),
    ...(after === "" ? {} : { after }),
    ...(named.length === 0
      ? {}
      : { spoken: Object.fromEntries(named.map((catalog) => [catalog, recording(catalog)])) }),
  };
};

/**
 * A body of the space.
 */
const drawnBody: Gen<Body> = (source) => ({
  after: source.draw(element(afters)),
  before: source.draw(element(befores)),
  block: source.draw(element(blocks)),
  place: source.draw(element(places)),
  quote: source.draw(element(quotes)),
});

/**
 * The bodies {@link drawnBody} draws.
 */
const BODY_CASES = afters.length * befores.length * blocks.length * places.length * quotes.length;

/**
 * Where a body places its interaction, as its flow shows it.
 */
const bodySituations = ["child", "holder", "inline"] as const;

/**
 * A {@link bodySituations} member.
 */
type BodySituation = (typeof bodySituations)[number];

/**
 * What a block of the body that holds the interaction holds beside it, where the body has no flow:
 * a second block interaction, a text entry, or, alone, a drop-down, which stands inside a
 * paragraph's text.
 */
const crowds = ["two blocks", "a block and a text entry", "a drop-down"] as const;

/**
 * One body with no flow: the block holding the interactions, and what it holds.
 */
interface Crowded {
  readonly crowd: (typeof crowds)[number];
  readonly place: "cell" | "row";
}

/**
 * A body with no flow.
 */
const drawnCrowded: Gen<Crowded> = (source) => ({
  crowd: source.draw(element(crowds)),
  place: source.draw(element(["cell", "row"] as const)),
});

/**
 * The bodies {@link drawnCrowded} draws.
 */
const CROWDED_CASES = crowds.length * 2;

/**
 * What a crowded body reaches.
 */
const crowdedSituations = ["no flow"] as const;

/**
 * The item of a crowded body: the said stem, then its block.
 */
const crowdedItemOf = (crowded: Crowded): string => {
  const { around } = partsOf({
    after: "nothing",
    before: "stem",
    block: "hotspot",
    place: crowded.place,
    quote: '"',
  });
  const held =
    crowded.crowd === "two blocks"
      ? `${blockOf("hotspot")}${blockOf("choice")}`
      : crowded.crowd === "a block and a text entry"
        ? `${blockOf("hotspot")}${typed}`
        : '<p><qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="a">more</qti-inline-choice></qti-inline-choice-interaction></p>';
  return itemOf({
    after: "nothing",
    before: "stem",
    block: "hotspot",
    place: "child",
    quote: '"',
  }).replace(blockOf("hotspot"), around(held));
};

describe("Alpha's body flow", () => {
  it.effect(
    `is the body around its interaction, as its parts were written: ${String(BODY_CASES)} bodies`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnBody, BODY_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every body of a said stem or none, a picture or none, one block interaction a child of the body, in a table's cell between the said axis titles or in a layout row, or a text entry in a paragraph, a said caption or none, and either quote",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<BodySituation>(bodySituations),
              generator: drawnBody,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI 3.0.1 item body: the parts the body was written of",
              },
              suite: "plate/alpha/body-flow/parts",
            },
            (body, c) =>
              Effect.sync(() => {
                const flow = bodyFlow(itemOf(body));
                const expected = flowOf(body);

                c.note(
                  expected.holder === undefined
                    ? expected.inline === undefined
                      ? "child"
                      : "inline"
                    : "holder",
                );

                assert.deepStrictEqual(flow, expected);
                assert.strictEqual(flowSaysStem(flow), body.before !== "nothing");
                assert.deepStrictEqual(deliveredBodyFlow({ "body-flow": flow }), expected);
              }),
          ),
        ),
      ),
  );

  it.effect(
    `is none where the block holding the interaction holds more, or an inline one: ${String(CROWDED_CASES)} bodies`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnCrowded, CROWDED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every table cell or layout row holding two block interactions, a block interaction and a text entry, or a drop-down alone",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<(typeof crowdedSituations)[number]>(crowdedSituations),
              generator: drawnCrowded,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI 3.0.1 item body: one block interaction, or text entries alone",
              },
              suite: "plate/alpha/body-flow/crowded",
            },
            (crowded, c) =>
              Effect.sync(() => {
                c.note("no flow");

                assert.strictEqual(bodyFlow(crowdedItemOf(crowded)), undefined);
              }),
          ),
        ),
      ),
  );
});
