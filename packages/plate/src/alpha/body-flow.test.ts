/**
 * Alpha's body-flow leaf (`#plate/alpha/body-flow.ts`).
 *
 * - **Parts.** Every body of a finite space of marked items built from parts: what stands before the
 *   interaction (nothing, the said stem, the stem and a picture the child only looks at), where the
 *   body places its one interaction (a child of the body, a table's cell with the said axis titles
 *   beside and under it, a row of the layout vocabulary, or a paragraph holding a text entry),
 *   which block interaction it is, what follows it (nothing or a said caption), a feedback block
 *   the child is not shown, a comment holding a said part or a stale card, the namespace prefix the
 *   item's own elements are written with, and the quote every said part's catalog is written in.
 *   Each body's flow is known from the parts it was built of.
 * - **Crowded.** A body that holds an interaction beside the one a case takes has no flow.
 * - **Never throws.** Every short string of markup's significant pieces, in a body and alone, is read
 *   without throwing, and a character reference that names no XML character leaves no flow.
 * - **Linear.** Hostile bodies of every kind that once made a read quadratic are read within a CPU
 *   budget a linear read meets many times over.
 *
 * The words are made up for the suite: none is an item of a form.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { cpuMeter } from "@bjornpagen/testing/live";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { boxHolds } from "#plate/test/box.ts";
import type { BodyFlow } from "#plate/alpha/body-flow.ts";
import {
  bodyFlow,
  catalogsNamedIn,
  deliveredBodyFlow,
  flowSaysStem,
  interactionSlot,
  shownItemBody,
  spokenCards,
  stemCatalog,
} from "#plate/alpha/body-flow.ts";

/**
 * A card's recording, as a catalog of the item holds it.
 */
const recording = (catalog: string): string => `https://example.test/audio/${catalog}.mp3`;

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
 * axis titles, in a row of the layout vocabulary, or text entries: one in a paragraph of the body,
 * one in each of two paragraphs, or one in the said stem's own paragraph.
 */
const places = ["child", "cell", "row", "paragraph", "paragraphs", "stem box"] as const;

/**
 * The block interactions a body places.
 */
const blocks = ["hotspot", "choice", "order", "custom"] as const;

/**
 * What follows the interaction.
 */
const afters = ["nothing", "caption"] as const;

/**
 * A comment the item holds: none, one before the body's parts holding a said part, or one in the
 * catalogs holding a stale card for the stem.
 */
const comments = ["none", "said part", "stale card"] as const;

/**
 * The prefix the item's own QTI elements (its body, its catalogs and their cards) are written with.
 */
const prefixes = ["", "qti:"] as const;

/**
 * The feedback block the child is not shown that follows the parts: none, a plain one, one whose
 * attribute value holds `/>`, or one holding a comment that holds its end tag.
 */
const feedbacks = [
  "none",
  "block",
  "block with a closer in a value",
  "block with its end in a comment",
] as const;

/**
 * How the stem's spoken card writes its recording: plainly, after a file no player may play, in a
 * CDATA section, or with its `id` and `support` in single quotes.
 */
const cards = ["plain", "after a refused file", "cdata", "single quotes"] as const;

/**
 * How the caption names its card: by its catalog as written, or with a character reference for
 * one of its characters.
 */
const namings = ["written", "referenced"] as const;

/**
 * One body of the space.
 */
interface Body {
  readonly card: (typeof cards)[number];
  readonly naming: (typeof namings)[number];
  readonly after: (typeof afters)[number];
  readonly before: (typeof befores)[number];
  readonly block: (typeof blocks)[number];
  readonly comment: (typeof comments)[number];
  readonly feedback: (typeof feedbacks)[number];
  readonly place: (typeof places)[number];
  readonly prefix: (typeof prefixes)[number];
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
 * A second paragraph holding a text entry.
 */
const typedAgain =
  '<p>Plums: <qti-text-entry-interaction response-identifier="PLUMS" expected-length="2"/></p>';

/**
 * A body's parts as written: what stands before, the child of the body that is or holds the
 * interaction, written around a given element, and what follows.
 */
const partsOf = (body: Body) => {
  const stem = said(body.quote, "p", stemCatalog, "Which plate has more pears?");
  const commented =
    body.comment === "said part"
      ? `<!-- ${said(body.quote, "p", "audio-old", "an old stem")} -->`
      : "";
  const shown =
    body.before === "nothing"
      ? ""
      : body.before === "stem"
        ? stem
        : `${stem}\n    <div><img src="../media/pears.svg" alt="two rows of pears > one row" width="240" height="80" data-qti-suppress-tts="computer-read-aloud"/></div>`;
  const before = [commented, shown].filter((part) => part !== "").join("\n    ");
  const around = (interaction: string): string =>
    body.place === "cell"
      ? `<table>\n      <tbody>\n        <tr>\n          <td class="qti-valign-middle">${said(body.quote, "span", "audio-pears", "Pears")}</td>\n          <td>\n            ${interaction}\n          </td>\n        </tr>\n        <tr>\n          <td/>\n          <td class="qti-align-center">${said(body.quote, "span", "audio-plates", "Plates")}</td>\n        </tr>\n      </tbody>\n    </table>`
      : body.place === "row"
        ? `<div class="qti-layout-row"><div class="qti-layout-col12">${interaction}</div></div>`
        : interaction;
  const after =
    body.after === "nothing"
      ? ""
      : said(
          body.quote,
          "p",
          body.naming === "written" ? "audio-longest" : "audio&#x2D;longest",
          "longest",
        );
  const placed =
    body.place === "paragraph"
      ? typed
      : body.place === "paragraphs"
        ? `${typed}\n    ${typedAgain}`
        : body.place === "stem box"
          ? said(
              body.quote,
              "p",
              stemCatalog,
              'Pears: <qti-text-entry-interaction response-identifier="RESPONSE"/>',
            )
          : around(blockOf(body.block));
  return { after, around, before, placed };
};

/**
 * The catalog holding a card's spoken recording, its QTI elements written with the item's prefix.
 */
const catalogOf = (
  prefix: string,
  catalog: string,
  url: string,
  card: (typeof cards)[number],
): string => {
  const quote = card === "single quotes" ? "'" : '"';
  const file = (written: string): string =>
    `<${prefix}qti-card-entry data-reading-type="computer-read-aloud" default="true"><${prefix}qti-file-href mime-type="audio/mpeg">${written}</${prefix}qti-file-href></${prefix}qti-card-entry>`;
  const files =
    card === "after a refused file"
      ? `${file("data:audio/mpeg;base64,AAAA")}${file(url)}`
      : card === "cdata"
        ? file(`<![CDATA[${url}]]>`)
        : file(url);
  return `<${prefix}qti-catalog id=${quote}${catalog}${quote}><${prefix}qti-card support=${quote}spoken${quote}>${files}</${prefix}qti-card></${prefix}qti-catalog>`;
};

/**
 * A body's whole item around the child or children of the body placed between its parts, every
 * card any part may name in its catalogs, a commented-out card for the stem first where the body
 * has one.
 */
const itemOf = (body: Body, placed: string): string => {
  const { after, before } = partsOf(body);
  const answer = said(body.quote, "p", "audio-answer", "The second plate.");
  const feedback =
    body.feedback === "block"
      ? `<qti-feedback-block outcome-identifier="FEEDBACK" identifier="shown" show-hide="show">${answer}</qti-feedback-block>`
      : body.feedback === "block with a closer in a value"
        ? `<qti-feedback-block outcome-identifier="FEEDBACK" identifier="shown" show-hide="show" title="x/>y">${answer}</qti-feedback-block>`
        : body.feedback === "block with its end in a comment"
          ? `<qti-feedback-block outcome-identifier="FEEDBACK" identifier="shown" show-hide="show">${answer}<!-- </qti-feedback-block> -->${answer}</qti-feedback-block>`
          : "";
  const stale =
    body.comment === "stale card"
      ? `<!-- ${catalogOf(body.prefix, stemCatalog, "https://example.test/audio/stale.mp3", "plain")} -->`
      : "";
  const catalogs = [
    stemCatalog,
    "audio-pears",
    "audio-plates",
    "audio-longest",
    "audio-old",
    "audio-answer",
  ]
    .map((catalog) =>
      catalogOf(
        body.prefix,
        catalog,
        recording(catalog),
        catalog === stemCatalog ? body.card : "plain",
      ),
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:qti="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="example" title="Example" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>
  <${body.prefix}qti-item-body>
    ${before}
    ${placed}
    ${after}
    ${feedback}
  </${body.prefix}qti-item-body>
  <${body.prefix}qti-catalog-info>${stale}${catalogs}</${body.prefix}qti-catalog-info>
</qti-assessment-item>`;
};

/**
 * The child of the body that is or holds a body's interaction, as the body places it.
 */
const placedOf = (body: Body): string => partsOf(body).placed;

/**
 * The flow a body's parts make: `before` and `after` as written, the holder as written around the
 * slot where a block of the body holds the interaction, the text entries' paragraphs as `inline`,
 * and the cards the shown parts name, none that a comment or the feedback holds, and not the stem's
 * where only the paragraph holding its own box names it (that box's interaction says the stem).
 */
const flowOf = (body: Body): BodyFlow => {
  const { after, around, before, placed } = partsOf(body);
  const holder = body.place === "cell" || body.place === "row" ? around(interactionSlot) : "";
  const inline =
    body.place === "paragraph" || body.place === "paragraphs" || body.place === "stem box"
      ? placed
      : "";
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
  card: source.draw(element(cards)),
  comment: source.draw(element(comments)),
  feedback: source.draw(element(feedbacks)),
  naming: source.draw(element(namings)),
  place: source.draw(element(places)),
  prefix: source.draw(element(prefixes)),
  quote: source.draw(element(quotes)),
});

/**
 * The bodies {@link drawnBody} draws.
 */
const BODY_CASES =
  afters.length *
  befores.length *
  blocks.length *
  cards.length *
  namings.length *
  comments.length *
  feedbacks.length *
  places.length *
  prefixes.length *
  quotes.length;

/**
 * Where a body places its interaction, as its flow shows it.
 */
const bodySituations = ["child", "holder", "inline"] as const;

/**
 * A {@link bodySituations} member.
 */
type BodySituation = (typeof bodySituations)[number];

/**
 * What a body holds beside the interaction a case takes, where it has no flow: in the block that
 * holds the interaction, a second block interaction or a text entry, or, alone, a drop-down, which
 * stands inside a paragraph's text; or, beside a block interaction that is a child of the body, a
 * block that holds a block interaction or a text entry; or a holder whose end tags do not nest.
 */
const crowds = [
  "two blocks",
  "a block and a text entry",
  "a drop-down",
  "a child and a held block",
  "a child and a held text entry",
  "misnested",
] as const;

/**
 * One body with no flow: the block holding an interaction, and what the body holds.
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
 * The plain body a crowded one is built from: the said stem before its interactions.
 */
const plain: Body = {
  after: "nothing",
  before: "stem",
  block: "hotspot",
  card: "plain",
  comment: "none",
  feedback: "none",
  naming: "written",
  place: "child",
  prefix: "",
  quote: '"',
};

/**
 * The item of a crowded body.
 */
const crowdedItemOf = (crowded: Crowded): string => {
  const { around } = partsOf({ ...plain, place: crowded.place });
  const dropDown =
    '<p><qti-inline-choice-interaction response-identifier="RESPONSE"><qti-inline-choice identifier="a">more</qti-inline-choice></qti-inline-choice-interaction></p>';
  const interactions =
    crowded.crowd === "two blocks"
      ? around(`${blockOf("hotspot")}${blockOf("choice")}`)
      : crowded.crowd === "a block and a text entry"
        ? around(`${blockOf("hotspot")}${typed}`)
        : crowded.crowd === "a drop-down"
          ? around(dropDown)
          : crowded.crowd === "a child and a held block"
            ? `${blockOf("choice")}\n    ${around(blockOf("hotspot"))}`
            : crowded.crowd === "a child and a held text entry"
              ? `${blockOf("choice")}\n    ${around(typed)}`
              : `<table><tbody><tr><td>${blockOf("hotspot")}</tr></td></tbody></table>`;
  return itemOf(plain, interactions);
};

/**
 * The pieces of markup a short hostile string is made of: every opener and closer the reader
 * knows, quotes, an entity, two character references that name no XML character, and names.
 */
const pieces = [
  "<",
  ">",
  "/",
  "=",
  '"',
  "'",
  " ",
  "&amp;",
  "&#1114112;",
  "&#xD800;",
  "<!--",
  "-->",
  "<?",
  "?>",
  "<![CDATA[",
  "]]>",
  "<!",
  "a",
  "qti-item-body",
  "<qti-choice-interaction/>",
  ' data-catalog-idref="x"',
] as const;

/**
 * The most pieces a hostile string holds.
 */
const mostPieces = 3;

/**
 * A short hostile string.
 */
const drawnHostile: Gen<string> = (source) =>
  source.draw(array(element(pieces), { max: mostPieces, min: 0 })).join("");

/**
 * The strings {@link drawnHostile} draws.
 */
const HOSTILE_CASES = Array.from(
  { length: mostPieces + 1 },
  (_, length) => pieces.length ** length,
).reduce((sum, count) => sum + count, 0);

/**
 * What a hostile string reaches.
 */
const hostileSituations = ["flow", "no flow"] as const;

/**
 * A character reference that names no XML character: past Unicode, a surrogate, the null
 * character, or one with no digits.
 */
const illFormed = ["&#1114112;", "&#x110000;", "&#xD800;", "&#0;", "&#x;"] as const;

/**
 * Where an ill-formed reference stands: in an attribute of the body, or of a catalog no part
 * names.
 */
const illPlaces = ["body", "catalog"] as const;

/**
 * One ill-formed item.
 */
interface Ill {
  readonly at: (typeof illPlaces)[number];
  readonly reference: (typeof illFormed)[number];
}

/**
 * An ill-formed item.
 */
const drawnIll: Gen<Ill> = (source) => ({
  at: source.draw(element(illPlaces)),
  reference: source.draw(element(illFormed)),
});

/**
 * The items {@link drawnIll} draws.
 */
const ILL_CASES = illFormed.length * illPlaces.length;

/**
 * The item an ill-formed reference stands in.
 */
const illItemOf = (ill: Ill): string => {
  const item = itemOf(plain, placedOf(plain));
  return ill.at === "body"
    ? item.replace('data-catalog-idref="audio-stem"', `data-catalog-idref="${ill.reference}"`)
    : item.replace(
        "</qti-catalog-info>",
        `<qti-catalog id="${ill.reference}"/></qti-catalog-info>`,
      );
};

/**
 * A delivered `"body-flow"` no reader writes: no object, an array, a part that is no string, a
 * `spoken` that is an array, maps a card to no string or to a file no player may play, or a part
 * only the field's prototype holds.
 */
const refusedDeliveries = [
  "no object",
  "an array",
  "a part no string",
  "spoken an array",
  "spoken no string",
  "spoken not playable",
  "a part on the prototype",
] as const;

/**
 * A flow with no part of its own, whose prototype holds a part that is no string.
 */
class Inheriting {
  readonly kind = "inheriting";
}

Reflect.defineProperty(Inheriting.prototype, "before", { value: 1 });

/**
 * An instance of {@link Inheriting}: no part of its own.
 */
const inherited = new Inheriting();

/**
 * The delivered item body of a refused delivery.
 */
const refusedOf = (delivery: (typeof refusedDeliveries)[number]): unknown => ({
  "body-flow":
    delivery === "no object"
      ? "<p>stem</p>"
      : delivery === "an array"
        ? ["<p>stem</p>"]
        : delivery === "a part no string"
          ? { before: 1 }
          : delivery === "spoken an array"
            ? { spoken: [recording(stemCatalog)] }
            : delivery === "spoken no string"
              ? { spoken: { [stemCatalog]: 1 } }
              : delivery === "spoken not playable"
                ? { spoken: { [stemCatalog]: "data:audio/mpeg;base64,AAAA" } }
                : inherited,
});

/**
 * The size of a hostile body the budget reads.
 */
const hostileSize = 200_000;

/**
 * The CPU a read of a {@link hostileSize}-character body may spend, in milliseconds, once the
 * reader is compiled. A linear read makes one pass over the item into tokens and walks them a
 * bounded number of times: 15 to 20 ms for the costliest kinds (200 KB of open tags, of nested
 * blocks) on cassowary, 65 ms for the first read before the scanner is compiled. The bound is
 * above both, while a read quadratic in the body spends seconds (8.6 s for 200 KB of `<?`, RED
 * a7e115cf).
 */
const hostileBudget = 100;

/**
 * The kinds of hostile body: each repeats its piece to {@link hostileSize}.
 */
const hostileKinds = [
  "<?",
  "<!--",
  "<![CDATA[",
  "<!",
  '<a b="',
  "<a b='x' c",
  "&",
  "<a ",
  "<div>",
  "<qti-feedback-block>",
  "</qti-feedback-block>",
  "<qti-item-body>",
] as const;

/**
 * The hostile body of a kind and a size, inside an item with one interaction.
 */
const hostileItemOf = (kind: (typeof hostileKinds)[number], size: number): string =>
  itemOf(plain, `${blockOf("choice")}${kind.repeat(Math.ceil(size / kind.length))}`);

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
              box: "every body of a said stem or none, a picture or none, one block interaction a child of the body, in a table's cell between the said axis titles or in a layout row, or a text entry in a paragraph, a said caption or none, a feedback block or none, a comment holding a said part or a stale card or none, the item's elements with a prefix or none, and either quote",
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
                const flow = bodyFlow(itemOf(body, placedOf(body)));
                const expected = flowOf(body);

                c.note(
                  expected.holder === undefined
                    ? expected.inline === undefined
                      ? "child"
                      : "inline"
                    : "holder",
                );

                assert.deepStrictEqual(flow, expected);
                assert.notInclude(JSON.stringify(flow ?? {}), "The second plate.");
                assert.strictEqual(flowSaysStem(flow), body.before !== "nothing");
                assert.deepStrictEqual(deliveredBodyFlow({ "body-flow": flow }), expected);
              }),
          ),
        ),
      ),
  );

  it.effect(
    `is none where the body holds an interaction beside the one a case takes: ${String(CROWDED_CASES)} bodies`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnCrowded, CROWDED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every table cell or layout row holding two block interactions, a block interaction and a text entry, or a drop-down alone, and every block interaction that is a child of the body beside such a block holding a block interaction or a text entry",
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

  it.effect(
    `reads every short string of markup's pieces without throwing: ${String(HOSTILE_CASES)} strings`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnHostile, HOSTILE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every string of 0 to 3 of markup's openers, closers, quotes, an entity, two references naming no XML character and names, alone and as a body around one interaction",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<(typeof hostileSituations)[number]>(hostileSituations),
              generator: drawnHostile,
              literal: Formatter.format,
              oracle: { kind: "universal", name: "a reader returns, never throws" },
              suite: "plate/alpha/body-flow/never-throws",
            },
            (hostile, c) =>
              Effect.sync(() => {
                const item = itemOf(plain, `${blockOf("choice")}${hostile}`);
                const flow = bodyFlow(item);

                c.note(flow === undefined ? "no flow" : "flow");

                assert.strictEqual(bodyFlow(hostile), undefined);
                assert.typeOf(shownItemBody(hostile) ?? "", "string");
                assert.instanceOf(catalogsNamedIn(hostile), Set);
                assert.typeOf(spokenCards(hostile, new Set(["x"])), "object");
                assert.deepStrictEqual(deliveredBodyFlow({ "body-flow": flow }), flow);
              }),
          ),
        ),
      ),
  );

  it.effect(
    `has none where a character reference names no XML character: ${String(ILL_CASES)} items`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnIll, ILL_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every reference past Unicode, to a surrogate, to the null character or with no digits, in an attribute of the body or of a catalog no part names",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<"no flow">(["no flow"] as const),
              generator: drawnIll,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "XML 1.0 Char: a reference names a character",
              },
              suite: "plate/alpha/body-flow/ill-formed",
            },
            (ill, c) =>
              Effect.sync(() => {
                c.note("no flow");

                assert.strictEqual(bodyFlow(illItemOf(ill)), undefined);
              }),
          ),
        ),
      ),
  );

  it.effect(
    `refuses a delivered flow no reader writes: ${String(refusedDeliveries.length)} deliveries`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a delivered body-flow that is no object or an array, has a part that is no string or only on its prototype, or a spoken that is an array, maps a card to no string or to a file no player may play",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"refused" | "prototype ignored">([
              "refused",
              "prototype ignored",
            ] as const),
            generator: (source) => source.draw(element(refusedDeliveries)),
            literal: Formatter.format,
            oracle: { kind: "specification", name: "the body flow bodyFlow writes" },
            suite: "plate/alpha/body-flow/delivered",
          },
          (delivery, c) =>
            Effect.sync(() => {
              const read = deliveredBodyFlow(refusedOf(delivery));
              if (delivery === "a part on the prototype") {
                c.note("prototype ignored");

                assert.deepStrictEqual(read, {});
              } else {
                c.note("refused");

                assert.strictEqual(read, undefined);
              }
            }),
        ),
      ),
  );

  it.effect(
    `reads a hostile ${String(hostileSize)}-character body of every kind within ${String(hostileBudget)} ms of CPU, once compiled: ${String(hostileKinds.length)} bodies`,
    (ctx) =>
      Effect.andThen(
        Effect.sync(() => bodyFlow(itemOf(plain, placedOf(plain)))),
        searched(
          ctx,
          exhaust(
            {
              box: "a body of 200,000 characters of an unclosed instruction, comment, CDATA section or declaration, an open quote, an attribute with no value, a bare ampersand, an unclosed tag, nested blocks, feedback heads or body heads, after one interaction",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<"read">(["read"] as const),
              generator: (source) => source.draw(element(hostileKinds)),
              literal: Formatter.format,
              oracle: { kind: "universal", name: "a linear read of the markup" },
              suite: "plate/alpha/body-flow/linear",
            },
            (kind, c) =>
              Effect.gen(function* linearRead() {
                bodyFlow(hostileItemOf(kind, hostileSize / 10));
                const item = hostileItemOf(kind, hostileSize);
                const meter = yield* cpuMeter;
                bodyFlow(item);
                catalogsNamedIn(item);
                spokenCards(item, new Set([stemCatalog]));
                const spent = yield* meter;

                c.note("read");

                assert.isBelow(spent, hostileBudget, `CPU, in ms, for 200 KB of ${kind}`);
              }),
          ),
        ),
      ),
  );
});
