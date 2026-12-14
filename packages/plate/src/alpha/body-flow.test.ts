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
 *   without throwing, into a flow, into pieces and into cards alike, and a character reference that
 *   names no XML character leaves no flow.
 * - **Linear.** Hostile bodies of every kind that once made a read quadratic are read with work
 *   linear in their size, counted by the leaf itself (`readWork`, which counts the flow, the
 *   catalogs named, the cards' recordings, the pieces and the cards under a narrowing), never by a
 *   clock.
 * - **References.** A recording written absolute, relative to the item, or as a host's proxy path
 *   (AlphaTest's player rewrites every assets URL to `/media/<bucket>/<key>`, edu-maintenance#3470)
 *   is the one URL it names against the document's base, in an item and in a delivered flow alike.
 * - **Delivered.** A delivered flow is read whole, none, or refused with its reason; never dropped.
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
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { boxHolds } from "#plate/test/box.ts";
import type { BodyFlow, DeliveredFlow, FlowRefusal } from "#plate/alpha/body-flow.ts";
import {
  bodyFlow,
  cardRecordings,
  catalogsNamedIn,
  deliveredBodyFlow,
  documentPieces,
  flowInline,
  flowSaysStem,
  interactionSlot,
  markupDocument,
  markupPieces,
  readWork,
  shownItemBody,
  spokenCards,
  stemCatalog,
} from "#plate/alpha/body-flow.ts";

/**
 * A card's recording, as a catalog of the item holds it.
 */
const recording = (catalog: string): string => `https://example.test/audio/${catalog}.mp3`;

/**
 * The base every item of the suite is read against: where its document was fetched from.
 */
const base = new URL("https://example.test/items/example.xml");

/**
 * A flow as JSON writes it: each recording its `href`.
 */
type WrittenFlow = Omit<BodyFlow, "spoken"> & {
  readonly spoken?: Readonly<Record<string, string>>;
};

/**
 * A flow as delivery writes it into JSON, or `undefined` for none.
 *
 * @param flow - The flow.
 * @returns It written.
 */
const writtenFlow = (flow: BodyFlow | undefined): WrittenFlow | undefined => {
  if (flow === undefined) {
    return undefined;
  }
  const { spoken, ...parts } = flow;
  return spoken === undefined
    ? parts
    : {
        ...parts,
        spoken: Object.fromEntries(Object.entries(spoken).map(([card, url]) => [card, url.href])),
      };
};

/**
 * A delivered read with its flow written, to compare.
 */
type WrittenRead =
  | { readonly kind: "none" }
  | { readonly kind: "flow"; readonly flow: WrittenFlow | undefined }
  | { readonly kind: "refused"; readonly refusal: FlowRefusal };

/**
 * A delivered read, its flow written.
 *
 * @param read - The read.
 * @returns It written.
 */
const writtenRead = (read: DeliveredFlow): WrittenRead =>
  read.kind === "flow" ? { flow: writtenFlow(read.flow), kind: "flow" } : read;

/**
 * What a reader of delivery's JSON reads where delivery wrote `flow`: the flow, or none.
 *
 * @param flow - The flow delivery wrote, or none.
 * @returns The read, its flow written.
 */
const deliveredOf = (flow: BodyFlow | undefined): WrittenRead => {
  const wire = writtenFlow(flow);
  return writtenRead(deliveredBodyFlow(wire === undefined ? {} : { "body-flow": wire }, base));
};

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
 * What follows the parts that the child is not shown: none, a feedback block (a plain one, one
 * whose attribute value holds `/>`, or one holding a comment that holds its end tag), or a rubric
 * block of views without the candidate's (an AI grader's, `view="scorer"`; one of the scorer and
 * the tutor written with a tab; or one that writes no `view`, shown to no view;
 * edu-maintenance#3459).
 */
const feedbacks = [
  "none",
  "block",
  "block with a closer in a value",
  "block with its end in a comment",
  "scorer rubric",
  "rubric of other views",
  "rubric with no view",
] as const;

/**
 * How the stem's spoken card writes its recording: plainly, after a file that is no URI reference,
 * in a CDATA section, or with its `id` and `support` in single quotes.
 */
const cards = ["plain", "after a refused file", "cdata", "single quotes"] as const;

/**
 * How the caption names its card: by its catalog as written, with a character reference for one
 * of its characters, or with one that writes its digits after leading zeros, longer than any
 * reference needs.
 */
const namings = ["written", "referenced", "referenced with leading zeros"] as const;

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
          body.naming === "written"
            ? "audio-longest"
            : body.naming === "referenced"
              ? "audio&#x2D;longest"
              : "audio&#x00000002D;longest",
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
      ? `${file("https://[")}${file(url)}`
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
          : body.feedback === "scorer rubric"
            ? `<qti-rubric-block use="ext:criteria" view="scorer" id="AI_RUBRIC"><qti-content-body>${answer}</qti-content-body></qti-rubric-block>`
            : body.feedback === "rubric of other views"
              ? `<qti-rubric-block use="scoring" view="scorer\ttutor"><qti-content-body>${answer}</qti-content-body></qti-rubric-block>`
              : body.feedback === "rubric with no view"
                ? `<qti-rubric-block use="scoring"><qti-content-body>${answer}</qti-content-body></qti-rubric-block>`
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
const flowOf = (body: Body): WrittenFlow => {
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
 * What a body read by flowInline reaches: a flow with an inline, or none.
 */
const inlineSituations = ["inline", "no inline"] as const;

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
 * An `&` that opens no complete reference XML admits: numeric references past Unicode, to a
 * surrogate or to the null character, with no digits, after leading zeros past Unicode, with an
 * uppercase `X`, a sign, an exponent, a space or a letter before their `;`, or with no `;`; a bare
 * `&`; and an entity XML does not predefine. RED's inputs on 766131ee and 2df1c9fa are among them.
 */
const badReferences = [
  "&#1114112;",
  "&#x110000;",
  "&#xD800;",
  "&#0;",
  "&#x;",
  "&#;",
  "&#x0000000110000;",
  "&#X41;",
  "&#-1;",
  "&#x+41;",
  "&#1e3;",
  "&#x41 ;",
  "&#a;",
  "&#x4G;",
  "&#65x;",
  "&#65 ;",
  "&#65",
  "&",
  "&nbsp;",
] as const;

/**
 * Where a bad reference stands: in an attribute's value, or in text.
 */
const referencePlaces = ["attribute", "text"] as const;

/**
 * Markup that is not XML for want of an end, for a stray `<`, for tags that do not match, for an
 * attribute named twice or for a declaration XML does not admit there: a bare `<` in text or in an
 * attribute's value, a comment, CDATA section or processing instruction that never ends, an end tag
 * of another name than its start tag's, an attribute written twice (XML 1.0's Unique Att Spec), a
 * `<!` that names no declaration, and a document type declaration with an internal subset.
 */
const structures = [
  "bare < in text",
  "< in an attribute's value",
  "unended comment",
  "unended CDATA section",
  "unended instruction",
  "end tag of another name",
  "attribute named twice",
  "unknown declaration",
  "internal subset",
] as const;

/**
 * One flaw: a bad reference where it stands, or a structure.
 */
type Flaw =
  | {
      readonly kind: "reference";
      readonly reference: (typeof badReferences)[number];
      readonly in: (typeof referencePlaces)[number];
    }
  | { readonly kind: "structure"; readonly structure: (typeof structures)[number] };

/**
 * Where a flaw stands: in the body, or in the catalogs after it.
 */
const flawPlaces = ["body", "catalog"] as const;

/**
 * The bodies a flaw is put in: one of each place an interaction stands.
 */
const flawedPlaces = ["child", "cell", "paragraph"] as const;

/**
 * One ill-formed item.
 */
interface Ill {
  readonly at: (typeof flawPlaces)[number];
  readonly flaw: Flaw;
  readonly place: (typeof flawedPlaces)[number];
}

/**
 * A flaw.
 */
const drawnFlaw: Gen<Flaw> = (source) =>
  source.draw(element(["reference", "structure"] as const)) === "reference"
    ? {
        in: source.draw(element(referencePlaces)),
        kind: "reference",
        reference: source.draw(element(badReferences)),
      }
    : { kind: "structure", structure: source.draw(element(structures)) };

/**
 * An ill-formed item.
 */
const drawnIll: Gen<Ill> = (source) => ({
  at: source.draw(element(flawPlaces)),
  flaw: drawnFlaw(source),
  place: source.draw(element(flawedPlaces)),
});

/**
 * The items {@link drawnIll} draws.
 */
const ILL_CASES =
  (badReferences.length * referencePlaces.length + structures.length) *
  flawPlaces.length *
  flawedPlaces.length;

/**
 * The markup of a flaw, an element of its own.
 */
const flawOf = (flaw: Flaw): string =>
  flaw.kind === "reference"
    ? flaw.in === "attribute"
      ? `<span title="${flaw.reference}">x</span>`
      : `<span>x ${flaw.reference} y</span>`
    : flaw.structure === "bare < in text"
      ? "<span>3 < 4</span>"
      : flaw.structure === "< in an attribute's value"
        ? '<span title="a<b">x</span>'
        : flaw.structure === "unended comment"
          ? "<span>x</span><!-- never ended"
          : flaw.structure === "unended CDATA section"
            ? "<span>x</span><![CDATA[ never ended"
            : flaw.structure === "unended instruction"
              ? "<span>x</span><?pi never ended"
              : flaw.structure === "end tag of another name"
                ? "<span>x</b>"
                : flaw.structure === "attribute named twice"
                  ? '<span title="a" title="b">x</span>'
                  : flaw.structure === "unknown declaration"
                    ? "<span>x</span><!garbage>"
                    : '<span>x</span><!DOCTYPE x [<!ENTITY e "y">]>';

/**
 * The item a flaw stands in: a well-formed body of the space with the flaw added in its body or
 * after its catalogs.
 */
const illItemOf = (ill: Ill): string => {
  const body: Body = { ...plain, place: ill.place };
  const item = itemOf(body, placedOf(body));
  return ill.at === "body"
    ? item.replace("</qti-item-body>", `${flawOf(ill.flaw)}</qti-item-body>`)
    : item.replace("</qti-catalog-info>", `</qti-catalog-info>${flawOf(ill.flaw)}`);
};

/**
 * A delivered `"body-flow"` no reader writes: no object, an array, a part that is no string, an
 * empty part, both `inline` and `holder`, a `spoken` that is an array, empty, maps a card to no
 * string or to a reference that is no URI reference, or a part only the field's prototype holds;
 * and an item body that is no object.
 */
const refusedDeliveries = [
  "no item body",
  "no object",
  "an array",
  "a part no string",
  "a part empty",
  "inline and holder",
  "spoken empty",
  "spoken an array",
  "spoken no string",
  "spoken no URI",
  "a part on the prototype",
] as const;

/**
 * The refusal each refused delivery is read as; the prototype's part is no part of the flow.
 */
const refusalOf: Readonly<
  Record<Exclude<(typeof refusedDeliveries)[number], "a part on the prototype">, FlowRefusal>
> = {
  "a part empty": "a part empty",
  "a part no string": "a part no string",
  "an array": "no flow object",
  "inline and holder": "inline and holder both",
  "no item body": "no item body",
  "no object": "no flow object",
  "spoken an array": "spoken no map of references",
  "spoken empty": "spoken empty",
  "spoken no URI": "a reference no URI",
  "spoken no string": "spoken no map of references",
};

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
const refusedOf = (delivery: (typeof refusedDeliveries)[number]): unknown =>
  delivery === "no item body"
    ? "<p>stem</p>"
    : {
        "body-flow":
          delivery === "no object"
            ? "<p>stem</p>"
            : delivery === "an array"
              ? ["<p>stem</p>"]
              : delivery === "a part no string"
                ? { before: 1 }
                : delivery === "a part empty"
                  ? { before: "", inline: "<p>stem</p>" }
                  : delivery === "inline and holder"
                    ? { holder: "<div>x</div>", inline: "<p>stem</p>" }
                    : delivery === "spoken empty"
                      ? { inline: "<p>stem</p>", spoken: {} }
                      : delivery === "spoken an array"
                        ? { spoken: [recording(stemCatalog)] }
                        : delivery === "spoken no string"
                          ? { spoken: { [stemCatalog]: 1 } }
                          : delivery === "spoken no URI"
                            ? { spoken: { [stemCatalog]: "https://[" } }
                            : inherited,
      };

/**
 * How a recording is written: absolute, relative to the item's own path, root-relative as
 * AlphaTest's asset proxy rewrites it (`/media/<bucket>/<key>`, edu-maintenance#3470),
 * protocol-relative, or as a data URI; each with the URL it names against {@link base}.
 */
const references = [
  { url: "https://cdn.test/audio/stem.mp3", written: "https://cdn.test/audio/stem.mp3" },
  { url: "https://example.test/items/audio/stem.mp3", written: "audio/stem.mp3" },
  {
    url: "https://example.test/media/prod-mastery-track-assets/72b8-mp3/audio-1.mp3",
    written: "/media/prod-mastery-track-assets/72b8-mp3/audio-1.mp3",
  },
  { url: "https://cdn.test/audio/stem.mp3", written: "//cdn.test/audio/stem.mp3" },
  { url: "data:audio/mpeg;base64,AAAA", written: "data:audio/mpeg;base64,AAAA" },
] as const;

/**
 * The sizes a hostile body is read at: a quarter of the largest, and the largest. A read linear in
 * the body does four times the work on the larger; a read quadratic in it, sixteen times.
 */
const hostileSizes = [200_000, 800_000] as const;

/**
 * The most a read of the larger hostile body may work per character against the smaller, as a
 * ratio of their work per character (the leaf's own count, `readWork`: every iteration of its
 * loops and every character its scans pass), which no machine's load moves.
 *
 * @limitKind derived
 * @owner this suite (plate/alpha/body-flow/linear)
 * @unit ratio of work per character, the larger body's to the smaller's
 * @scope one hostile kind, each size read once
 * @derivation A linear read works a·n + b, b ≥ 0 (the item around the hostile part), so its work
 *   per character at four times the size is at most the smaller's (ratio ≤ 1); a quadratic read's
 *   grows four times (ratio ≈ 4). A quarter again above 1 holds a piece that overshoots its size by
 *   less than one piece, and stays far under the quadratic 4.
 * @from {@link hostileSizes}
 */
const linearPerCharacter = 1.25;

/**
 * The kinds of hostile body, each grown to a size of {@link hostileSizes} after one interaction.
 * Broken markup drives the tokenizer: an unclosed instruction, comment, CDATA section or
 * declaration, an open quote, an attribute with no value, a bare ampersand, an unclosed tag, nested
 * blocks, feedback heads, scorer rubric heads (each `view` read once) and body heads. A CDATA
 * section or declaration that never ends ends the read at once, so those two kinds' work is the
 * item's around them alone. Well-formed markup drives the later passes: many feedback blocks to
 * pair and cut, many said parts whose distinct cards are looked up among as many catalogs, a holder
 * with many cells each saying its own card, many catalogs no part names, many paragraphs each
 * holding a text entry (the inline path), and the stem's recording written in many pieces of text,
 * comments and CDATA.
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
  '<qti-rubric-block use="scoring" view="scorer">',
  "<qti-item-body>",
  "feedback blocks",
  "said parts",
  "holder cells",
  "catalogs",
  "text entries",
  "a file in pieces",
] as const;

/**
 * A hostile kind's piece, repeated to a size, its n-th copy written by `piece(n)`.
 */
const grown = (size: number, piece: (n: number) => string): string => {
  const copies: Array<string> = [];
  let length = 0;
  for (let n = 0; length < size; n += 1) {
    const next = piece(n);
    copies.push(next);
    length += next.length;
  }
  return copies.join("");
};

/**
 * The hostile item of a kind and a size.
 */
const hostileItemOf = (kind: (typeof hostileKinds)[number], size: number): string => {
  const choice = blockOf("choice");
  if (kind === "feedback blocks") {
    return itemOf(
      plain,
      `${choice}${grown(size, () => `<qti-feedback-block outcome-identifier="FEEDBACK" identifier="shown" show-hide="show">${said('"', "p", "audio-answer", "a")}</qti-feedback-block>`)}`,
    );
  }
  if (kind === "said parts") {
    const parts = grown(size / 2, (n) => said('"', "p", `audio-said-${String(n)}`, "said"));
    const count = parts.split("<p ").length - 1;
    const saidCards = Array.from({ length: count }, (_, n) =>
      catalogOf("", `audio-said-${String(n)}`, recording(`said-${String(n)}`), "plain"),
    ).join("");
    return itemOf(plain, `${parts}${choice}`).replace(
      "</qti-catalog-info>",
      `${saidCards}</qti-catalog-info>`,
    );
  }
  if (kind === "holder cells") {
    const cells = grown(
      size,
      (n) => `<td>${said('"', "span", `audio-cell-${String(n)}`, "Pears")}</td>`,
    );
    return itemOf(
      plain,
      `<table><tbody><tr><td>${blockOf("hotspot")}</td>${cells}</tr></tbody></table>`,
    );
  }
  if (kind === "text entries") {
    return itemOf(
      plain,
      grown(
        size,
        (n) =>
          `<p>Box ${String(n)}: <qti-text-entry-interaction response-identifier="R${String(n)}"/></p>`,
      ),
    );
  }
  if (kind === "a file in pieces") {
    const split = grown(size, () => "a<!-- a part -->b<![CDATA[c]]>");
    return itemOf(plain, choice).replace(
      `${recording(stemCatalog)}</qti-file-href>`,
      `${recording(stemCatalog)}${split}</qti-file-href>`,
    );
  }
  if (kind === "catalogs") {
    const unnamed = grown(size, (n) =>
      catalogOf("", `audio-unnamed-${String(n)}`, recording(`unnamed-${String(n)}`), "plain"),
    );
    return itemOf(plain, choice).replace("</qti-catalog-info>", `${unnamed}</qti-catalog-info>`);
  }
  return itemOf(plain, `${choice}${kind.repeat(Math.ceil(size / kind.length))}`);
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
              box: "every body of a said stem or none, a picture or none, one block interaction a child of the body, in a table's cell between the said axis titles or in a layout row, or text entries in one paragraph, in two or in the said stem's own, a said caption named as written or by a reference, a feedback block of four kinds, a rubric block of views without the candidate's of three or none, a comment holding a said part or a stale card or none, the item's elements with a prefix or none, the stem's card plain, after a refused file, in CDATA or single-quoted, and either quote",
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
                const flow = bodyFlow(itemOf(body, placedOf(body)), base);
                const expected = flowOf(body);

                c.note(
                  expected.holder === undefined
                    ? expected.inline === undefined
                      ? "child"
                      : "inline"
                    : "holder",
                );

                assert.deepStrictEqual(writtenFlow(flow), expected);
                assert.notInclude(JSON.stringify(flow ?? {}), "The second plate.");
                assert.strictEqual(flowSaysStem(flow), body.before !== "nothing");
                assert.deepStrictEqual(deliveredOf(flow), { flow: expected, kind: "flow" });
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

                assert.strictEqual(bodyFlow(crowdedItemOf(crowded), base), undefined);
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
                const flow = bodyFlow(item, base);

                c.note(flow === undefined ? "no flow" : "flow");

                assert.strictEqual(bodyFlow(hostile, base), undefined);
                assert.typeOf(shownItemBody(hostile) ?? "", "string");
                assert.instanceOf(catalogsNamedIn(hostile), Set);
                assert.typeOf(spokenCards(hostile, new Set(["x"]), base), "object");
                assert.deepStrictEqual(
                  deliveredOf(flow),
                  flow === undefined ? { kind: "none" } : { flow: writtenFlow(flow), kind: "flow" },
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `gives, as flowInline, the span of the item it serves as inline: ${String(BODY_CASES + CROWDED_CASES)} bodies`,
    (ctx) =>
      Effect.andThen(
        Effect.andThen(boxHolds(drawnBody, BODY_CASES), boxHolds(drawnCrowded, CROWDED_CASES)),
        searched(
          ctx,
          exhaust(
            {
              box: "every body of the parts suite (a child of the body, a holder, text entries) and every crowded body, read by bodyFlow and by flowInline",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<(typeof inlineSituations)[number]>(inlineSituations),
              generator: (source) => {
                if (source.draw(element([true, false] as const))) {
                  const body = drawnBody(source);
                  return itemOf(body, placedOf(body));
                }
                return crowdedItemOf(drawnCrowded(source));
              },
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "body-flow's own bodyFlow: the inline it serves",
              },
              suite: "plate/alpha/body-flow/inline-span",
            },
            (item, c) =>
              Effect.sync(() => {
                const inline = bodyFlow(item, base)?.inline;
                const span = flowInline(item).inline;
                c.note(inline === undefined ? "no inline" : "inline");

                assert.strictEqual(span === undefined, inline === undefined);
                if (span === undefined || inline === undefined) {
                  return;
                }
                const first = item.slice(span.start, item.indexOf(">", span.start) + 1);
                const last = item.slice(item.lastIndexOf("<", span.end - 1), span.end);

                assert.isTrue(first.startsWith("<") && inline.startsWith(first), first);
                assert.isTrue(last.endsWith(">") && inline.endsWith(last), last);
                assert.isAtMost(inline.length, span.end - span.start);
              }),
          ),
        ),
      ),
  );

  it.effect(
    `reads every short string of markup's pieces into pieces and cards without throwing: ${String(HOSTILE_CASES)} strings`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnHostile, HOSTILE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every string of 0 to 3 of markup's openers, closers, quotes, an entity, two references naming no XML character and names, alone and as a body around one interaction, read into pieces with either body and into cards under a narrowing",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<(typeof hostileSituations)[number]>(hostileSituations),
              generator: drawnHostile,
              literal: Formatter.format,
              oracle: { kind: "universal", name: "a reader returns, never throws" },
              suite: "plate/alpha/body-flow/pieces-never-throw",
            },
            (hostile, c) =>
              Effect.sync(() => {
                const item = itemOf(plain, `${blockOf("choice")}${hostile}`);
                c.note(bodyFlow(item, base) === undefined ? "no flow" : "flow");

                const readAll = (markup: string): void => {
                  markupPieces(markup);
                  documentPieces(markup, "qti-item-body");
                  documentPieces(markup, "qti-stimulus-body");
                  cardRecordings(
                    markup,
                    new Set([stemCatalog, "x"]),
                    (file) => URL.parse(file.reference) ?? undefined,
                  );
                };

                assert.doesNotThrow(() => {
                  readAll(hostile);
                  readAll(item);
                });
              }),
          ),
        ),
      ),
  );

  it.effect(`has none where the item is ill-formed: ${String(ILL_CASES)} items`, (ctx) =>
    Effect.andThen(
      boxHolds(drawnIll, ILL_CASES),
      searched(
        ctx,
        exhaust(
          {
            box: "every body of a stem and an interaction as a body child, in a table cell or as a text entry in a paragraph, with an & opening no complete reference XML admits (19 of them) in an attribute or in text, a bare < in text or in an attribute's value, a comment, CDATA section or instruction that never ends, an end tag of another name, an attribute named twice, a <! naming no declaration or a document type declaration with an internal subset, in its body or after its catalogs",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"no flow">(["no flow"] as const),
            generator: drawnIll,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "XML 1.0 well-formedness: Char, Reference, AttValue, CharData, the sections that must end, Element Type Match, Unique Att Spec and doctypedecl",
            },
            suite: "plate/alpha/body-flow/ill-formed",
          },
          (ill, c) =>
            Effect.sync(() => {
              const body: Body = { ...plain, place: ill.place };
              c.note("no flow");

              assert.deepStrictEqual(
                writtenFlow(bodyFlow(itemOf(body, placedOf(body)), base)),
                flowOf(body),
              );
              assert.strictEqual(bodyFlow(illItemOf(ill), base), undefined);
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
            box: "an item body that is no object, a delivered body-flow that is no object or an array, has a part that is no string, empty or only on its prototype, both inline and holder, or a spoken that is an array, empty, maps a card to no string or to a reference that is no URI reference",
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
              const read = writtenRead(deliveredBodyFlow(refusedOf(delivery), base));
              if (delivery === "a part on the prototype") {
                c.note("prototype ignored");

                assert.deepStrictEqual(read, { flow: {}, kind: "flow" });
              } else {
                c.note("refused");

                assert.deepStrictEqual(read, { kind: "refused", refusal: refusalOf[delivery] });
              }
            }),
        ),
      ),
  );

  it.effect(
    `reads every recording as the one URL it names against the base: ${String(references.length)} references`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a recording written absolute, relative to the item, root-relative as a proxy path, protocol-relative or as a data URI, in an item's spoken card and in a delivered flow",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"resolved">(["resolved"] as const),
            generator: (source) => source.draw(element(references)),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "QTI 3.0.1 anyURI, resolved against the document's base (RFC 3986 §5)",
            },
            suite: "plate/alpha/body-flow/references",
          },
          (reference, c) =>
            Effect.sync(() => {
              const before = said('"', "p", stemCatalog, "Which plate holds more pears?");
              const item = itemOf(plain, placedOf(plain)).replace(
                recording(stemCatalog),
                reference.written,
              );
              const delivered = {
                "body-flow": { before, spoken: { [stemCatalog]: reference.written } },
              };

              c.note("resolved");

              assert.strictEqual(
                spokenCards(item, new Set([stemCatalog]), base)[stemCatalog]?.href,
                reference.url,
              );
              assert.deepStrictEqual(writtenRead(deliveredBodyFlow(delivered, base)), {
                flow: { before, spoken: { [stemCatalog]: reference.url } },
                kind: "flow",
              });
            }),
        ),
      ),
  );

  it.effect(
    `reads a hostile body of every kind with work linear in its size: ${String(hostileKinds.length)} kinds`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a body of 200,000 and of 800,000 characters, after one interaction, of an unclosed instruction, comment, CDATA section or declaration, an open quote, an attribute with no value, a bare ampersand, an unclosed tag, nested blocks, feedback heads, scorer rubric heads or body heads, or of feedback blocks, said parts with as many catalogs, a holder's said cells, catalogs no part names, paragraphs of text entries, or the stem's recording in pieces",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"read">(["read"] as const),
            generator: (source) => source.draw(element(hostileKinds)),
            literal: Formatter.format,
            oracle: { kind: "universal", name: "a read linear in the markup" },
            suite: "plate/alpha/body-flow/linear",
          },
          (kind, c) =>
            Effect.sync(() => {
              const [smaller, larger] = hostileSizes.map((size) => hostileItemOf(kind, size));
              const ids = new Set([stemCatalog]);
              const perCharacter = (item: string): number =>
                readWork(item, ids, base) / item.length;
              const small = perCharacter(smaller ?? "");
              const large = perCharacter(larger ?? "");

              c.note("read");

              assert.isAtMost(
                large / small,
                linearPerCharacter,
                `work per character of 800 KB over 200 KB of ${kind}: ${String(large)} over ${String(small)}`,
              );
            }),
        ),
      ),
  );
});

describe("Alpha's body flow is the body the candidate is shown, by each rubric block's view", () => {
  /**
   * A rubric block of a write-a-sentence item as Vocabulon writes it (edu-maintenance#3459): the AI
   * grader's rubric stands first, then the task in a paragraph and the box, with no prompt (an
   * extended text's prompt is [0..1], information model 5.48).
   */
  const rubric = (view: string): string =>
    `<qti-rubric-block use="ext:criteria" ${view} id="AI_RUBRIC"><qti-content-body><p>MEANING THE COURSE TAUGHT: a made-up meaning.</p></qti-content-body></qti-rubric-block>`;
  const task = "<p>Write a sentence using the word <strong>example</strong>.</p>";
  const box = '<qti-extended-text-interaction response-identifier="RESPONSE" expected-lines="3"/>';
  const item = (body: string): string =>
    `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="example" title="Example"><qti-item-body>${body}</qti-item-body></qti-assessment-item>`;

  it("leaves a scorer's rubric before the task out of the flow and the shown body", () => {
    const xml = item(`${rubric('view="scorer"')}${task}${box}`);
    assert.deepStrictEqual(bodyFlow(xml, base), { before: task });
    assert.strictEqual(shownItemBody(xml), `${task}${box}`);
  });

  it("keeps a rubric block whose views name the candidate, less the feedback inside it", () => {
    const hint =
      '<qti-feedback-inline outcome-identifier="F" identifier="a">a hint</qti-feedback-inline>';
    const shown = (inner: string): string =>
      `<qti-rubric-block use="instructions" view="tutor candidate"><qti-content-body><p>Read it twice.${inner}</p></qti-content-body></qti-rubric-block>`;
    const xml = item(`${shown(hint)}${task}${box}`);
    assert.deepStrictEqual(bodyFlow(xml, base), { before: `${shown("")}${task}` });
  });

  it("leaves out a scorer's rubric inside one the candidate is shown, and one that is self-closing", () => {
    const inner = '<qti-rubric-block use="scoring" view="scorer"/>';
    const outer = (held: string): string =>
      `<qti-rubric-block use="instructions" view="candidate"><qti-content-body><p>Go.</p>${held}</qti-content-body></qti-rubric-block>`;
    assert.deepStrictEqual(bodyFlow(item(`${outer(inner)}${task}${box}`), base), {
      before: `${outer("")}${task}`,
    });
    assert.deepStrictEqual(bodyFlow(item(`${inner}${task}${box}`), base), { before: task });
  });
});

/**
 * How a markup fails to be one document: an element, text or a CDATA section beside its root, or a
 * root whose end tag names another element.
 */
const notDocuments = [
  "a second root",
  "text after",
  "text before",
  "CDATA after",
  "end tag of another name",
] as const;

/**
 * An item made no document by a flaw of {@link notDocuments}.
 *
 * @param item - The item.
 * @param flaw - The flaw.
 * @returns The markup.
 */
const notDocumentOf = (item: string, flaw: (typeof notDocuments)[number]): string =>
  flaw === "a second root"
    ? `${item}<qti-assessment-item/>`
    : flaw === "text after"
      ? `${item}text`
      : flaw === "text before"
        ? `text${item}`
        : flaw === "CDATA after"
          ? `${item}<![CDATA[x]]>`
          : item.replace("</qti-assessment-item>", "</wrong-root>");

describe("Alpha's body-flow reader reads XML 1.0's document and its catalogs' tags", () => {
  const box = '<qti-extended-text-interaction response-identifier="RESPONSE"/>';
  const item = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="example" title="Example"><qti-item-body><p>Write.</p>${box}</qti-item-body></qti-assessment-item>`;

  it("reads a document of one root element", () => {
    assert.deepStrictEqual(bodyFlow(item, base), { before: "<p>Write.</p>" });
    assert.strictEqual(
      markupDocument(`<?xml version="1.0"?>\n${item}\n`)?.root,
      "qti-assessment-item",
    );
    assert.strictEqual(documentPieces(item, "qti-item-body")?.root, "qti-assessment-item");
  });

  it.effect(
    "reads none of a second root, text or CDATA beside the root, or a root whose end tag names another (XML 1.0 document, Element Type Match)",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an item with a second root after it, text after or before it, a CDATA section after it, or its end tag of another name",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"no document">(["no document"] as const),
            generator: (source) => source.draw(element(notDocuments)),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "XML 1.0 document: one root element, Misc beside it",
            },
            suite: "plate/alpha/body-flow/one-root",
          },
          (flaw, c) =>
            Effect.sync(() => {
              const document = notDocumentOf(item, flaw);
              c.note("no document");

              assert.strictEqual(bodyFlow(document, base), undefined);
              assert.strictEqual(documentPieces(document, "qti-item-body"), undefined);
              assert.strictEqual(markupDocument(document), undefined);
            }),
        ),
      ),
  );

  it("reads a fragment of several elements, but none whose attribute is named twice or whose <! names no declaration (Unique Att Spec, doctypedecl)", () => {
    assert.isDefined(markupPieces("<a/><b/>"));
    assert.isUndefined(markupDocument("<a/><b/>"));
    assert.isUndefined(markupPieces('<p a="1" a="2"/>'));
    assert.isUndefined(markupPieces("<!garbage><p/>"));
    assert.isUndefined(markupPieces('<!DOCTYPE x [<!ENTITY e "y">]><x/>'));
    assert.isDefined(markupPieces("<!DOCTYPE x><x/>"));
  });

  it("opens no catalog or card at an empty-element tag, which holds nothing (XML 1.0 EmptyElemTag)", () => {
    const file = "<qti-file-href>https://example.com/a.mp3</qti-file-href>";
    const ids = new Set(["c1"]);

    assert.deepStrictEqual(
      spokenCards(
        `<x><qti-catalog id="c1"/><qti-card support="spoken">${file}</qti-card></x>`,
        ids,
        base,
      ),
      {},
    );
    assert.deepStrictEqual(
      spokenCards(
        `<x><qti-catalog id="c1"><qti-card support="spoken"/><qti-card-entry>${file}</qti-card-entry></qti-catalog></x>`,
        ids,
        base,
      ),
      {},
    );
    assert.strictEqual(
      spokenCards(
        `<x><qti-catalog id="c1"><qti-card support="spoken"><qti-card-entry>${file}</qti-card-entry></qti-card></qti-catalog></x>`,
        ids,
        base,
      )["c1"]?.href,
      "https://example.com/a.mp3",
    );
  });
});
