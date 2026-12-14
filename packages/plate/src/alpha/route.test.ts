/**
 * Alpha's question routing (`#plate/alpha/route.ts`) over synthetic served questions, each suite an
 * exhaustion of its box:
 *
 * - **Routes.** For every route, each served question the suite writes for it, one for every branch
 *   of the player's routing that reaches it and some whose body carries a body flow: held to that
 *   route, as the player's question view draws it.
 * - **Body labels.** For every route and each way the serve may write a body flow, whether the body's
 *   labels are played: exactly where the view draws them, ItemBodyFlow those of a flow around the
 *   interaction on every route and NumericEntry those of the blocks holding its boxes.
 * - **Read-aloud.** The read-aloud check run with {@link playedKinds} as its `played`, each of those
 *   questions the host's record of one item whose stem, cards of every kind, labels in every place
 *   and passage are all said, served with each way the serve may attach the passage and each
 *   read-aloud flag of the item: recorded, the item is refused exactly for the parts the suite
 *   writes, for that question, as its renderer and body flow leaving unplayed, for that passage as
 *   its renderer's passage controls leaving unplayed (in tabs, or a lone passage's title in the
 *   panel's header), and every part where the flag turns read-aloud off; unrecorded, those are
 *   unplayable and every other part is refused as unrecorded.
 *
 * Whether each renderer shows the controls the routing's table names is the player's to test, where
 * the renderers are; this suite holds the route of each question and what the check refuses it.
 * Every word, identifier and URL is made up for the suite.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import type { Array as Arr } from "effect";
import { alphaPciModules } from "#plate/alpha/pci-modules.ts";
import type { ReadAloudRefusal } from "#plate/alpha/read-aloud-recorded.ts";
import { readAloudRefusals, saidPartsIn } from "#plate/alpha/read-aloud-recorded.ts";
import type { QuestionRoute, ServedQuestion } from "#plate/alpha/route.ts";
import {
  EDULASTIC_FRACTION_EDITOR,
  EDULASTIC_HISTOGRAM,
  playedKinds,
  playsBodyLabels,
  deliveredType,
  needsComposite,
  MULTIPLE_CHOICE_TITLE,
  questionRoute,
  questionRoutes,
  rebuiltFromXml,
  servedFragmentsOf,
  titleOfType,
} from "#plate/alpha/route.ts";

/**
 * How long one case may run before the search names it hung.
 */
const caseHang = Duration.seconds(30);

/**
 * The cards of the read-aloud item ({@link saidBody}), each named by its kind and place: a choice
 * interaction's simple choice, a drop-down's option, a gap match's gap text, a match's choice in
 * its first set and in its second, and an associate interaction's choice.
 */
const cardParts = [
  "SimpleChoice",
  "InlineChoice",
  "GapText",
  "FirstSetChoice",
  "MatchChoice",
  "AssociateChoice",
] as const;

/**
 * The said labels of the read-aloud item ({@link saidBody}), each named by its place: a paragraph
 * of the body outside every interaction, one of a gap match's content outside its prompt, and one
 * of a choice interaction's prompt.
 */
const labelParts = ["BodyLabel", "GapLabel", "PromptLabel"] as const;

/**
 * The passage's two said parts, its title and its content.
 */
const passageParts = ["title", "content"] as const;

/**
 * A said part of the read-aloud item or its passage: its stem, one of {@link cardParts} or
 * {@link labelParts}, or one of {@link passageParts}.
 */
type SaidPart =
  | "stem"
  | (typeof cardParts)[number]
  | (typeof labelParts)[number]
  | (typeof passageParts)[number];

/**
 * A served question of the suite, as the player is handed it.
 */
interface Served {
  /**
   * The question in words.
   */
  readonly name: string;
  /**
   * The question.
   */
  readonly question: ServedQuestion;
  /**
   * Whether its test is a fluency test.
   */
  readonly fluency: boolean;
  /**
   * The said parts of the read-aloud item and its passage that the player plays a recording for in
   * the question, read from its renderer (`src/components/questions/`), served with one titled
   * passage: a stem the renderer is handed the recording of, a card whose own recording it plays, a
   * label it draws a play control beside (`SpokenControls.tsx`), a body's label where its body
   * flow draws one (`ItemBodyFlow.tsx`), and a passage it shows passage controls (`PassagePlays`)
   * for.
   */
  readonly played: ReadonlyArray<SaidPart>;
}

/**
 * An item body of two parts, each a choice interaction of its own, as AlphaTest's live item
 * `_feb38420-3fe0-4dd6-b747-eb5b1ce3f00d` is written: one interaction kind, two interactions, so
 * two values to post.
 */
const twoChoiceParts =
  '<div><p>Made up part A</p><qti-choice-interaction response-identifier="_partA" max-choices="1"><qti-simple-choice identifier="A1">Made up</qti-simple-choice><qti-simple-choice identifier="A2">Made up</qti-simple-choice></qti-choice-interaction><p>Made up part B</p><qti-choice-interaction response-identifier="_partB" max-choices="1"><qti-simple-choice identifier="B1">Made up</qti-simple-choice><qti-simple-choice identifier="B2">Made up</qti-simple-choice></qti-choice-interaction></div>';

/**
 * A served question of a body type, with the body's attributes and other fields.
 *
 * @param type - The body's type.
 * @param attributes - The body's attributes.
 * @param more - More of the body.
 * @returns The question.
 */
const servedOf = (
  type: string,
  attributes: Readonly<Record<string, unknown>>,
  more: Readonly<Record<string, unknown>>,
): ServedQuestion => ({
  "qti-assessment-item-type": type,
  "qti-item-body": { attributes, "qti-prompt": "<p>Made up prompt</p>", type, ...more },
});

/**
 * A multiple choice whose prompt is given, served typed `choice`.
 *
 * @param prompt - Its prompt.
 * @returns The question.
 */
const choiceOf = (prompt: string): ServedQuestion => ({
  "qti-assessment-item-type": "choice",
  "qti-item-body": { "qti-prompt": prompt, type: "choice" },
});

/**
 * A PCI identified so.
 *
 * @param identifier - Its type identifier.
 * @returns The question.
 */
const pciOf = (identifier: string): ServedQuestion =>
  servedOf("portable-custom", { "custom-interaction-type-identifier": identifier }, {});

/**
 * A graphic gap match with the attributes.
 *
 * @param attributes - Its body's attributes.
 * @returns The question.
 */
const graphOf = (attributes: Readonly<Record<string, unknown>>): ServedQuestion =>
  servedOf("graphic-gap-match", attributes, {});

/**
 * A body flow around a question's one interaction (`#plate/alpha/body-flow.ts`, `BodyFlow`): a
 * block before it and one after, which ItemBodyFlow draws around the question's renderer.
 */
const flowAround: Readonly<Record<string, string>> = {
  after: "<p>Made up after</p>",
  before: "<p>Made up before</p>",
};

/**
 * A body flow of the blocks holding a body's text entries (`BodyFlow`'s `inline`), which
 * NumericEntry draws and ItemBodyFlow does not.
 */
const flowInline: Readonly<Record<string, string>> = {
  inline: '<p>Made up <qti-text-entry-interaction response-identifier="B"/></p>',
};

/**
 * Each served question the suite writes for a route: one for every branch of the player's routing
 * (`src/utils/test/interaction-route.ts`, `interactionRoute`, `question-route.ts`, `routeQuestion`,
 * and `src/components/questions/OrderInteraction.tsx`, `OrderInteraction`) that reaches it, and
 * some whose body carries a body flow, which routes a question as it would without one.
 */
const servedFor: Readonly<Record<QuestionRoute, Arr.NonEmptyReadonlyArray<Served>>> = {
  "box-plot": [
    {
      fluency: false,
      name: "a hotspot drawn as a box plot",
      played: ["stem", ...passageParts],
      question: servedOf("hotspot", { "data-graph-type": "boxPlot" }, {}),
    },
  ],
  composite: [
    {
      fluency: false,
      name: "a composite by its type",
      played: [
        "stem",
        "SimpleChoice",
        "InlineChoice",
        "GapText",
        "FirstSetChoice",
        "MatchChoice",
        ...passageParts,
      ],
      question: servedOf("composite", {}, {}),
    },
    {
      fluency: false,
      name: "a multiple choice whose prompt holds a drop-down and a text entry",
      played: [
        "stem",
        "SimpleChoice",
        "InlineChoice",
        "GapText",
        "FirstSetChoice",
        "MatchChoice",
        ...passageParts,
      ],
      question: choiceOf(
        '<p>Made <qti-inline-choice-interaction response-identifier="A"></qti-inline-choice-interaction> up <qti-text-entry-interaction response-identifier="B"/></p>',
      ),
    },
    {
      fluency: false,
      name: "a multiple choice whose prompt holds two choice interactions, its parts A and B",
      played: [
        "stem",
        "SimpleChoice",
        "InlineChoice",
        "GapText",
        "FirstSetChoice",
        "MatchChoice",
        ...passageParts,
      ],
      question: choiceOf(twoChoiceParts),
    },
    {
      fluency: false,
      name: "an essay whose body holds a gap match and an order interaction",
      played: [
        "stem",
        "SimpleChoice",
        "InlineChoice",
        "GapText",
        "FirstSetChoice",
        "MatchChoice",
        ...passageParts,
      ],
      question: servedOf(
        "extended-text",
        {},
        { rawXml: "<qti-gap-match-interaction/><qti-order-interaction/>" },
      ),
    },
    {
      fluency: false,
      name: "an Order whose class names a choices-container position and whose body holds a gap match too",
      played: [
        "stem",
        "SimpleChoice",
        "InlineChoice",
        "GapText",
        "FirstSetChoice",
        "MatchChoice",
        ...passageParts,
      ],
      question: servedOf(
        "order",
        { class: "qti-choices-top" },
        { rawXml: "<qti-order-interaction/><qti-gap-match-interaction/>" },
      ),
    },
  ],
  "extended-text": [
    {
      fluency: false,
      name: "an essay, its body typed unknown and its item extended-text",
      played: ["stem", ...passageParts],
      question: {
        "qti-assessment-item-type": "extended-text",
        "qti-item-body": { "qti-prompt": "<p>Made up prompt</p>", type: "unknown" },
      },
    },
    {
      fluency: true,
      name: "an essay in a fluency test",
      played: ["stem", ...passageParts],
      question: servedOf("extended-text", {}, {}),
    },
  ],
  fluency: [
    {
      fluency: true,
      name: "a multiple choice in a fluency test",
      played: [],
      question: choiceOf("<p>Made up prompt</p>"),
    },
    {
      fluency: true,
      name: "a numeric entry in a fluency test",
      played: [],
      question: servedOf("numeric-entry", {}, {}),
    },
    {
      fluency: true,
      name: "an Order whose class names a choices-container position, in a fluency test",
      played: [],
      question: servedOf("order", { class: "qti-choices-top" }, {}),
    },
    {
      fluency: true,
      name: "a multiple choice in a fluency test, its body carrying a flow around its drill",
      played: ["BodyLabel"],
      question: servedOf("choice", {}, { "body-flow": flowAround }),
    },
    {
      fluency: true,
      name: "a numeric entry in a fluency test, its body carrying a flow of the blocks holding its boxes",
      played: [],
      question: servedOf("numeric-entry", {}, { "body-flow": flowInline }),
    },
  ],
  "gap-match": [
    {
      fluency: false,
      name: "a gap match",
      played: ["stem", "GapText", "GapLabel", ...passageParts],
      question: servedOf("gap-match", {}, {}),
    },
    {
      fluency: false,
      name: "a gap match whose body carries a flow around its interaction",
      played: ["stem", "GapText", "GapLabel", "BodyLabel", ...passageParts],
      question: servedOf("gap-match", {}, { "body-flow": flowAround }),
    },
  ],
  "graphic-gap-match": [
    {
      fluency: false,
      name: "a graphic gap match labelling no point",
      played: ["stem", ...passageParts],
      question: graphOf({ "data-graph-type": "axisLabels", "data-point-labels": "false" }),
    },
  ],
  "graphic-gap-match-lines": [
    {
      fluency: false,
      name: "a graphic gap match plotting lines",
      played: ["stem", ...passageParts],
      question: graphOf({ "data-graph-type": "quadrants", "data-plot-type": "line" }),
    },
  ],
  "graphic-gap-match-quadrants": [
    {
      fluency: false,
      name: "a graphic gap match on quadrants",
      played: ["stem", ...passageParts],
      question: graphOf({ "data-graph-type": "quadrants" }),
    },
  ],
  histogram: [
    {
      fluency: false,
      name: "the Edulastic histogram",
      played: ["stem", ...passageParts],
      question: pciOf(EDULASTIC_HISTOGRAM),
    },
  ],
  hotspot: [
    {
      fluency: false,
      name: "a standard hotspot, its element delivered",
      played: ["stem"],
      question: servedOf(
        "hotspot",
        {},
        {
          "qti-hotspot-interaction": {
            baseType: "identifier",
            cardinality: "single",
            xml: '<qti-hotspot-interaction response-identifier="R" max-choices="1"/>',
          },
        },
      ),
    },
  ],
  hottext: [
    {
      fluency: false,
      name: "a hottext",
      played: ["stem", ...passageParts],
      question: servedOf("hottext", {}, {}),
    },
  ],
  "inline-choice": [
    {
      fluency: false,
      name: "a drop-down",
      played: ["stem", "InlineChoice", ...passageParts],
      question: servedOf("inline-choice", {}, {}),
    },
  ],
  match: [
    {
      fluency: false,
      name: "a match",
      played: ["stem", "FirstSetChoice", "MatchChoice", ...passageParts],
      question: servedOf("match", {}, {}),
    },
  ],
  "multiple-choice": [
    {
      fluency: false,
      name: "a multiple choice",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: choiceOf("<p>Made up prompt</p>"),
    },
    {
      fluency: false,
      name: "a multiple choice whose prompt holds two text entries, a kind its renderer draws many of",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: choiceOf(
        '<p><qti-text-entry-interaction response-identifier="A"/> <qti-text-entry-interaction response-identifier="B"/></p>',
      ),
    },
    {
      fluency: false,
      name: "a multiple choice whose body carries a hotspot, routed by its prompt alone",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: {
        "qti-assessment-item-type": "choice",
        "qti-item-body": {
          "qti-hotspot-interaction": { xml: "<qti-hotspot-interaction/>" },
          "qti-prompt": "<p>Made up prompt</p>",
          type: "choice",
        },
      },
    },
    {
      fluency: false,
      name: "a hotspot with neither a graph type nor its element",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: servedOf("hotspot", {}, {}),
    },
    {
      fluency: false,
      name: "a question of no type",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: { "qti-item-body": { "qti-prompt": "<p>Made up prompt</p>" } },
    },
    {
      fluency: false,
      name: "a question typed like an object's own property",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: servedOf("constructor", {}, {}),
    },
    {
      fluency: false,
      name: "a multiple choice whose body carries a flow around its interaction",
      played: ["stem", "SimpleChoice", "BodyLabel", ...passageParts],
      question: servedOf("choice", {}, { "body-flow": flowAround }),
    },
  ],
  "number-line-labelled-points": [
    {
      fluency: false,
      name: "a number line with labelled points, its graph type the default",
      played: ["stem"],
      question: graphOf({ "data-point-labels": "true" }),
    },
    {
      fluency: false,
      name: "a number line with labelled points, its graph type written empty",
      played: ["stem"],
      question: graphOf({ "data-graph-type": "", "data-point-labels": "true" }),
    },
  ],
  "number-line-plot": [
    {
      fluency: false,
      name: "a hotspot drawn as a number line plot",
      played: ["stem", ...passageParts],
      question: servedOf("hotspot", { "data-graph-type": "numberLinePlot" }, {}),
    },
  ],
  "number-line-select-point": [
    {
      fluency: false,
      name: "a number line to select a point on, plotting lines",
      played: ["stem"],
      question: graphOf({ "data-graph-type": "selectPoint", "data-plot-type": "line" }),
    },
  ],
  "numeric-entry": [
    {
      fluency: false,
      name: "a numeric entry",
      played: ["stem", ...passageParts],
      question: servedOf("numeric-entry", {}, {}),
    },
    {
      fluency: false,
      name: "a text entry",
      played: ["stem", ...passageParts],
      question: servedOf("text-entry", {}, {}),
    },
    {
      fluency: false,
      name: "a numeric entry whose body carries a flow of the blocks holding its boxes",
      played: ["stem", "BodyLabel", ...passageParts],
      question: servedOf("numeric-entry", {}, { "body-flow": flowInline }),
    },
    {
      fluency: false,
      name: "a text entry whose body carries a flow around its box",
      played: ["stem", "BodyLabel", ...passageParts],
      question: servedOf("text-entry", {}, { "body-flow": flowAround }),
    },
  ],
  order: [
    {
      fluency: false,
      name: "an Order of no class",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: servedOf("order", {}, {}),
    },
    {
      fluency: false,
      name: "an Order whose class names no choices-container position, one only beginning like one",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: servedOf("order", { class: "qti-choices-topmost qti-labels-decimal" }, {}),
    },
    {
      fluency: false,
      name: "an Order whose class is written null",
      played: ["stem", "SimpleChoice", ...passageParts],
      question: servedOf("order", { class: null }, {}),
    },
  ],
  "order-slots": [
    {
      fluency: false,
      name: "an Order whose class names its choices container above its targets",
      played: ["stem", "SimpleChoice"],
      question: servedOf("order", { class: "qti-choices-top" }, {}),
    },
    {
      fluency: false,
      name: "an Order whose class names its choices container below, among classes spaced around",
      played: ["stem", "SimpleChoice"],
      question: servedOf("order", { class: " qti-labels-none  qti-choices-bottom " }, {}),
    },
    {
      fluency: false,
      name: "an Order whose class names its choices container to the left, after a tab",
      played: ["stem", "SimpleChoice"],
      question: servedOf("order", { class: "qti-orientation-horizontal\tqti-choices-left" }, {}),
    },
    {
      fluency: false,
      name: "an Order whose class names its choices container to the right, before a no-break space",
      played: ["stem", "SimpleChoice"],
      question: servedOf("order", { class: "qti-choices-right qti-labels-upper-alpha" }, {}),
    },
  ],
  "pci-frame": [
    {
      fluency: false,
      name: "a PCI under Alpha's namespace that the index lacks",
      played: ["stem"],
      question: pciOf("urn:fdc:alpha.school:2026:made-up"),
    },
    {
      fluency: false,
      name: "a PCI of no namespace the player knows",
      played: ["stem"],
      question: pciOf("urn:fdc:example.test:made-up"),
    },
    ...alphaPciModules.map((module): Served => ({
      fluency: false,
      name: `Alpha's PCI ${module.id}, which the index holds`,
      played: ["stem"],
      question: pciOf(module.typeIdentifier),
    })),
  ],
  "portable-custom": [
    {
      fluency: false,
      name: "the Edulastic fraction editor",
      played: ["stem", ...passageParts],
      question: pciOf(EDULASTIC_FRACTION_EDITOR),
    },
  ],
  slider: [
    {
      fluency: false,
      name: "a slider",
      played: ["stem", ...passageParts],
      question: servedOf("slider", {}, {}),
    },
  ],
  upload: [
    {
      fluency: true,
      name: "an upload, in a fluency test",
      played: ["stem"],
      question: servedOf("upload", {}, {}),
    },
    {
      fluency: false,
      name: "a numeric entry whose body carries an upload",
      played: ["stem"],
      question: servedOf("numeric-entry", {}, { "qti-upload-interaction": {} }),
    },
  ],
};

/**
 * A case of the routing box: a route, and a question served for it.
 */
interface RoutedCase {
  /**
   * The route.
   */
  readonly route: QuestionRoute;
  /**
   * The question.
   */
  readonly served: Served;
}

/**
 * Draw a case of the routing box: each route, then each question {@link servedFor} it.
 *
 * @param source - The draws.
 * @returns The case.
 */
const routedCase: Gen<RoutedCase> = (source) => {
  const route = source.draw(element(questionRoutes));

  return { route, served: source.draw(element(servedFor[route])) };
};

describe("a served question is routed as AlphaTest's player's question view draws it", () => {
  it.effect("draws every served question of the suite with its route's renderer", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every route, and each served question the suite writes for it: one for every branch of the player's routing that reaches it, Alpha's PCIs one each, and some whose body carries a body flow",
          caseHang,
          coverage: requiredInSpace<QuestionRoute>(questionRoutes),
          generator: routedCase,
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "AlphaTest's player's routing: src/utils/test/interaction-route.ts interactionRoute and question-route.ts routeQuestion, over test-helpers.ts questionTitleAndContent, and src/components/questions/OrderInteraction.tsx OrderInteraction for an Order's renderer",
          },
          suite: "plate/alpha/route/routed",
        },
        ({ route, served }, c) =>
          Effect.sync(() => {
            const routed = questionRoute(served.question, { fluency: served.fluency });
            c.note(routed);

            assert.strictEqual(routed, route, served.name);
          }),
      ),
    ),
  );
});

/**
 * A spoken card's catalog holding one recording, in the one form the check reads as one: a media
 * digest, `../media/<sha256>.webm`, typed `audio/webm` and read `computer-read-aloud`.
 *
 * @param id - The catalog's id.
 * @returns The catalog.
 */
const catalogOf = (id: string): string =>
  `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">../media/${"ab".repeat(32)}.webm</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

/**
 * A said card element of the read-aloud item, identified by its part and naming its part's
 * catalog.
 *
 * @param part - Its part.
 * @param local - Its element's name without prefix.
 * @param matched - Whether it carries a `match-max`, as a gap text and an associable choice must.
 * @returns The element.
 */
const cardOf = (part: (typeof cardParts)[number], local: string, matched: boolean): string =>
  `<${local} identifier="${part}"${matched ? ' match-max="1"' : ""} data-catalog-idref="audio-${part}">Made up ${part}</${local}>`;

/**
 * A said label of the read-aloud item: a paragraph naming its part's catalog.
 *
 * @param part - Its part.
 * @returns The paragraph.
 */
const labelOf = (part: (typeof labelParts)[number]): string =>
  `<p data-catalog-idref="audio-${part}">Made up ${part}</p>`;

/**
 * The body of the read-aloud item: its said stem, a said label outside every interaction, and an
 * interaction of each kind holding its said cards, a choice interaction a said label in its prompt
 * and a gap match one in its content.
 */
const saidBody = [
  '<p data-catalog-idref="audio-stem">Made up stem</p>',
  labelOf("BodyLabel"),
  `<qti-choice-interaction response-identifier="R1" max-choices="1"><qti-prompt>${labelOf("PromptLabel")}</qti-prompt>${cardOf("SimpleChoice", "qti-simple-choice", false)}</qti-choice-interaction>`,
  `<p>Made <qti-inline-choice-interaction response-identifier="R2">${cardOf("InlineChoice", "qti-inline-choice", false)}</qti-inline-choice-interaction> up.</p>`,
  `<qti-gap-match-interaction response-identifier="R3" max-associations="1">${cardOf("GapText", "qti-gap-text", true)}<p>Made <qti-gap identifier="G"/> up.</p>${labelOf("GapLabel")}</qti-gap-match-interaction>`,
  `<qti-match-interaction response-identifier="R4" max-associations="1"><qti-simple-match-set>${cardOf("FirstSetChoice", "qti-simple-associable-choice", true)}</qti-simple-match-set><qti-simple-match-set>${cardOf("MatchChoice", "qti-simple-associable-choice", true)}</qti-simple-match-set></qti-match-interaction>`,
  `<qti-associate-interaction response-identifier="R5" max-associations="1">${cardOf("AssociateChoice", "qti-simple-associable-choice", true)}</qti-associate-interaction>`,
].join("");

/**
 * An item whose body is {@link saidBody} and whose passage is `S`, every said part naming its
 * catalog: held, each with a recording, or none held.
 *
 * @param recorded - Whether its catalogs are held.
 * @returns The item.
 */
const saidItem = (recorded: boolean): string => {
  const catalogs = recorded
    ? ["stem", ...cardParts, ...labelParts].map((part) => catalogOf(`audio-${part}`)).join("")
    : "";
  return `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="Made up" adaptive="false" time-dependent="false"><qti-assessment-stimulus-ref identifier="S" href="s.xml"/><qti-item-body>${saidBody}</qti-item-body><qti-catalog-info>${catalogs}</qti-catalog-info></qti-assessment-item>`;
};

/**
 * The body of the passage `S`: a heading, said as its title, and its content.
 */
const passageBody = "<h1>Made up title</h1><p>Made up words.</p>";

/**
 * The passage `S` whose `title` attribute is written so, its heading and content said.
 *
 * @param title - Its title attribute.
 * @returns The passage.
 */
const saidPassageOf = (title: string): string =>
  `<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="S" title="${title}" xml:lang="en"><qti-stimulus-body>${passageBody}</qti-stimulus-body></qti-assessment-stimulus>`;

/**
 * A way the serve attaches the passage `S` to the question, as the player reads it.
 */
interface ServedPassage {
  /**
   * The way in words.
   */
  readonly name: string;
  /**
   * The question's `qti-assessment-stimulus-ref`, or `undefined` where none is served.
   */
  readonly served: unknown;
  /**
   * The record of `S` as the host holds it. Where the list serves a passage `T` beside `S`, the
   * item's record refers to `S` alone, so the check asks `S`'s parts, and `T` is the player's only.
   */
  readonly xml: string;
  /**
   * The said parts of `S` a renderer drawing passages in tabs leaves unplayed, read from
   * `src/utils/test/test-helpers.ts` (`transformQTIQuestions`, which shows a list or an
   * identified passage object with a body, and nothing else, with passage controls) and
   * `src/components/questions/PassagePlays.tsx` (a title control for each passage whose title has
   * text).
   */
  readonly unplayedInTabs: ReadonlyArray<SaidPart>;
  /**
   * The said parts of `S` a renderer of {@link headerRoutes} leaves unplayed: as in tabs, but a
   * lone shown passage's title control is drawn in the panel's header whatever its title's text.
   */
  readonly unplayedInHeader: ReadonlyArray<SaidPart>;
}

/**
 * The passage `S` as served with no title.
 */
const untitledServedPassage: Readonly<Record<string, unknown>> = {
  identifier: "S",
  "qti-stimulus-body": passageBody,
};

/**
 * The passage `S` as served, its title as given.
 *
 * @param title - Its served title.
 * @returns The passage.
 */
const servedPassageOf = (title: string): Readonly<Record<string, unknown>> => ({
  ...untitledServedPassage,
  title,
});

/**
 * The passage `T`, served beside `S`, its title as given.
 *
 * @param title - Its served title.
 * @returns The passage.
 */
const besidePassageOf = (title: string): Readonly<Record<string, unknown>> => ({
  ...servedPassageOf(title),
  identifier: "T",
});

/**
 * The routes whose renderer draws a lone shown passage's title control in the passage panel's
 * header with no test of its title's text (`passage.length === 1 && passage[0].tts?.title`), and
 * two or more passages in tabs: MultipleChoiceStandard, CompositeItem, ExtendedTextInteraction,
 * HottextInteraction, InlineChoiceInteraction and NumericEntry (`src/components/questions/`).
 * Every other route that shows passage controls draws each passage with PassagePlays. So does
 * OrderInteraction on a narrow page, titling a lone passage in its header on a wide one only; the
 * suite holds it to the narrow page, which plays less, as the check, served no page, may pass only
 * what every page plays.
 */
const headerRoutes: ReadonlySet<QuestionRoute> = new Set<QuestionRoute>([
  "composite",
  "extended-text",
  "hottext",
  "inline-choice",
  "multiple-choice",
  "numeric-entry",
]);

/**
 * Each way the suite serves the passage `S`, alone or beside `T`. A titled `S` beside an untitled
 * `T` is not served: the player plays `S`'s title there, which the route refuses (`playedKinds`
 * names kinds for the question, not each passage).
 */
const servedPassages: Arr.NonEmptyReadonlyArray<ServedPassage> = [
  {
    name: "one titled passage, as a list",
    served: [servedPassageOf("Made up")],
    unplayedInHeader: [],
    unplayedInTabs: [],
    xml: saidPassageOf("Made up"),
  },
  {
    name: "one titled passage, as an object",
    served: servedPassageOf("Made up"),
    unplayedInHeader: [],
    unplayedInTabs: [],
    xml: saidPassageOf("Made up"),
  },
  {
    name: "one passage titled empty, its heading said",
    served: [servedPassageOf("")],
    unplayedInHeader: [],
    unplayedInTabs: ["title"],
    xml: saidPassageOf(""),
  },
  {
    name: "one passage titled with white space, as an object",
    served: servedPassageOf(" \t\n"),
    unplayedInHeader: [],
    unplayedInTabs: ["title"],
    xml: saidPassageOf(" "),
  },
  {
    name: "one passage with no title",
    served: [untitledServedPassage],
    unplayedInHeader: [],
    unplayedInTabs: ["title"],
    xml: saidPassageOf(""),
  },
  {
    name: "one passage as an object with no identifier, shown as text",
    served: { "qti-stimulus-body": passageBody, title: "Made up" },
    unplayedInHeader: passageParts,
    unplayedInTabs: passageParts,
    xml: saidPassageOf("Made up"),
  },
  {
    name: "one passage as its body's text",
    served: passageBody,
    unplayedInHeader: passageParts,
    unplayedInTabs: passageParts,
    xml: saidPassageOf("Made up"),
  },
  {
    name: "two titled passages",
    served: [servedPassageOf("Made up"), besidePassageOf("Made up")],
    unplayedInHeader: [],
    unplayedInTabs: [],
    xml: saidPassageOf("Made up"),
  },
  {
    name: "a titled passage, then one titled empty, its heading said",
    served: [besidePassageOf("Made up"), servedPassageOf("")],
    unplayedInHeader: ["title"],
    unplayedInTabs: ["title"],
    xml: saidPassageOf(""),
  },
  {
    name: "a passage titled empty, its heading said, then a titled one",
    served: [servedPassageOf(""), besidePassageOf("Made up")],
    unplayedInHeader: ["title"],
    unplayedInTabs: ["title"],
    xml: saidPassageOf(""),
  },
  {
    name: "one passage as an identified object with no body, shown as nothing",
    served: { identifier: "S", title: "Made up" },
    unplayedInHeader: passageParts,
    unplayedInTabs: passageParts,
    xml: saidPassageOf("Made up"),
  },
  {
    name: "an empty list of passages",
    served: [],
    unplayedInHeader: passageParts,
    unplayedInTabs: passageParts,
    xml: saidPassageOf("Made up"),
  },
  {
    name: "no passage served",
    served: undefined,
    unplayedInHeader: passageParts,
    unplayedInTabs: passageParts,
    xml: saidPassageOf("Made up"),
  },
];

/**
 * An item's read-aloud flag as served: its `metadata`, and whether the player reads it as turning
 * read-aloud off (`src/utils/tts-helpers.ts`, `metadata.tts ?? enabled`: a written falsy flag).
 */
interface Narration {
  /**
   * The flag in words.
   */
  readonly name: string;
  /**
   * The question's `metadata`, or `undefined` where none is served.
   */
  readonly metadata: unknown;
  /**
   * Whether it turns read-aloud off.
   */
  readonly off: boolean;
}

/**
 * Each read-aloud flag the suite serves an item with.
 */
const narrations: Arr.NonEmptyReadonlyArray<Narration> = [
  { metadata: undefined, name: "no metadata", off: false },
  { metadata: {}, name: "metadata with no flag", off: false },
  { metadata: { tts: true }, name: "read-aloud on", off: false },
  { metadata: { tts: null }, name: "the flag written null", off: false },
  { metadata: { tts: false }, name: "read-aloud off", off: true },
  { metadata: { tts: 0 }, name: "the flag written 0", off: true },
  { metadata: { tts: "" }, name: "the flag written empty", off: true },
];

/**
 * The passage carded, both parts recorded, or as written, neither: its title's card named by its
 * heading and its content's by its `qti-stimulus-body`.
 *
 * @param passage - The passage as written, naming no catalog.
 * @param recorded - Whether both parts are recorded.
 * @returns The passage.
 */
const passageCarded = (passage: string, recorded: boolean): string =>
  recorded
    ? passage
        .replace("<qti-stimulus-body>", '<qti-stimulus-body data-catalog-idref="tts-content">')
        .replace("<h1>", '<h1 data-catalog-idref="tts-title">')
        .replace(
          "</qti-assessment-stimulus>",
          `<qti-catalog-info>${catalogOf("tts-title")}${catalogOf("tts-content")}</qti-catalog-info></qti-assessment-stimulus>`,
        )
    : passage;

/**
 * The test of the one item `i`.
 */
const saidTest =
  '<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="Made up"><qti-test-part identifier="p" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="s" title="S" visible="true"><qti-assessment-item-ref identifier="i" href="items/i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>';

/**
 * Every said part of the item and its passage.
 */
const saidParts: ReadonlyArray<SaidPart> = ["stem", ...cardParts, ...labelParts, ...passageParts];

/**
 * The codes the read-aloud check refuses a said part of the item or its passage with: what a case
 * of the read-aloud box reaches, every case one at least, as no route plays an associate
 * interaction's choice or a prompt's label.
 */
const refusedCodes = [
  "part-unplayable",
  "stem-unrecorded",
  "part-unrecorded",
  "title-unrecorded",
  "content-unrecorded",
] as const;

/**
 * One of {@link refusedCodes}.
 */
type Refused = (typeof refusedCodes)[number];

/**
 * A refusal the suite expects: its code, and the document and part it names.
 */
interface Expected {
  /**
   * The code.
   */
  readonly code: Refused;
  /**
   * The document's identifier and the part, as {@link keyOf} writes them.
   */
  readonly at: string;
}

/**
 * The refusals of the said item served as a question whose renderer and body flow leave the parts
 * unplayed, by the read-aloud check's contract: each of those is unplayable, and each other part is
 * refused as unrecorded where its recordings are not held. A refusal names a card by its
 * identifier and a label by its catalog.
 *
 * @param unplayed - The said parts the player plays no recording for.
 * @param recorded - Whether the recordings are held.
 * @returns The refusals.
 */
const expectedOf = (
  unplayed: ReadonlyArray<SaidPart>,
  recorded: boolean,
): ReadonlyArray<Expected> => {
  const parts: ReadonlyArray<readonly [SaidPart, string, Refused]> = [
    ["stem", "i stem", "stem-unrecorded"],
    ...cardParts.map((card): readonly [SaidPart, string, Refused] => [
      card,
      `i ${card}`,
      "part-unrecorded",
    ]),
    ...labelParts.map((label): readonly [SaidPart, string, Refused] => [
      label,
      `i audio-${label}`,
      "part-unrecorded",
    ]),
    ["title", "S title", "title-unrecorded"],
    ["content", "S content", "content-unrecorded"],
  ];
  return parts.flatMap(([part, at, unrecorded]): ReadonlyArray<Expected> => {
    if (unplayed.includes(part)) {
      return [{ at, code: "part-unplayable" }];
    }
    return recorded ? [] : [{ at, code: unrecorded }];
  });
};

/**
 * A refusal as the suite compares it.
 *
 * @param refusal - The refusal.
 * @returns Its code, document and part.
 */
const keyOf = (refusal: ReadAloudRefusal): string =>
  `${refusal.code} ${refusal.document} ${refusal.where}`;

/**
 * A case of the read-aloud box: a route, a question served for it, the way its passage is served,
 * its read-aloud flag, and whether the said item's and passage's recordings are held.
 */
interface SaidCase extends RoutedCase {
  /**
   * The way its passage is served.
   */
  readonly passage: ServedPassage;
  /**
   * Its read-aloud flag.
   */
  readonly narration: Narration;
  /**
   * Whether the recordings are held.
   */
  readonly recorded: boolean;
}

/**
 * Draw a case of the read-aloud box: each case of the routing box, with each served passage and
 * read-aloud flag, recorded and unrecorded.
 *
 * @param source - The draws.
 * @returns The case.
 */
const saidCase: Gen<SaidCase> = (source) => ({
  ...source.draw(routedCase),
  narration: source.draw(element(narrations)),
  passage: source.draw(element(servedPassages)),
  recorded: source.draw(boolean),
});

/**
 * The question of a case as the host holds it: the served question with the case's passage and
 * read-aloud flag.
 *
 * @param served - The question served for the route.
 * @param passage - The way its passage is served.
 * @param narration - Its read-aloud flag.
 * @returns The question.
 */
const hostQuestionOf = (
  served: Served,
  passage: ServedPassage,
  narration: Narration,
): ServedQuestion => ({
  ...served.question,
  ...(passage.served === undefined ? {} : { "qti-assessment-stimulus-ref": passage.served }),
  ...(narration.metadata === undefined ? {} : { metadata: narration.metadata }),
});

/**
 * The read-aloud check's refusals of the said item served as a question, with `played` as
 * {@link playedKinds} answers for it.
 *
 * @param question - The question as the host holds it.
 * @param fluency - Whether its test is a fluency test.
 * @param passage - The passage's record.
 * @param recorded - Whether the recordings are held.
 * @returns Each refusal as {@link keyOf} writes it.
 */
const refusalsOf = (
  question: ServedQuestion,
  fluency: boolean,
  passage: string,
  recorded: boolean,
): ReadonlyArray<string> =>
  readAloudRefusals(
    {
      items: new Map([["i", { host: { fluency, question }, xml: saidItem(recorded) }]]),
      stimuli: new Map([["S", { xml: passageCarded(passage, recorded) }]]),
      test: saidTest,
    },
    ({ host }) => playedKinds(host.question, { fluency: host.fluency }),
  ).map(keyOf);

describe("the read-aloud check, played as the route plays", () => {
  it.effect(
    "refuses exactly the parts the player leaves unplayed in the question, and, unrecorded, every part it plays",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every served question of the routing box as the host's record of one item whose stem, a simple choice, a drop-down option, a gap text, a match's choice in each set, an associate interaction's choice, a label outside every interaction, one in a gap match's content, one in a prompt, and passage title and content are all said, with each way the suite serves its passage and each read-aloud flag, its recordings and its passage's held or none held",
            caseHang,
            coverage: requiredInSpace<Refused>(refusedCodes),
            generator: saidCase,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the read-aloud check's contract (read-aloud-recorded.ts readAloudRefusals): a said part of a kind `played` leaves out is part-unplayable, and a played part whose recording is not held is refused as unrecorded; the parts each served question plays are read from AlphaTest's player's renderers (src/components/questions/), the labels they draw a control beside from SpokenControls.tsx, and the body's labels a body flow draws from ItemBodyFlow.tsx and NumericEntry.tsx; those each served passage leaves unplayed from its passage controls (PassagePlays.tsx, test-helpers.ts transformQTIQuestions, and the panel's header a lone passage's title is played in by MultipleChoiceStandard.tsx, CompositeItem.tsx, ExtendedTextInteraction.tsx, HottextInteraction.tsx, InlineChoiceInteraction.tsx and NumericEntry.tsx), and every part where the item's flag turns read-aloud off (tts-helpers.ts questionNarration)",
            },
            suite: "plate/alpha/route/read-aloud",
          },
          ({ narration, passage, recorded, route, served }, c) =>
            Effect.sync(() => {
              const expected = expectedOf(
                narration.off
                  ? saidParts
                  : [
                      ...saidParts.filter((part) => !served.played.includes(part)),
                      ...(headerRoutes.has(route)
                        ? passage.unplayedInHeader
                        : passage.unplayedInTabs),
                    ],
                recorded,
              );
              c.noteAll(expected.map((refusal) => refusal.code));

              const refusals = refusalsOf(
                hostQuestionOf(served, passage, narration),
                served.fluency,
                passage.xml,
                recorded,
              );

              assertThat(
                refusals,
                multisetOf(expected.map((refusal) => `${refusal.code} ${refusal.at}`)),
                `${served.name}, with ${passage.name}, ${narration.name}`,
              );
            }),
        ),
      ),
  );
});

describe("a passage titled empty whose heading is said, on a route showing passages in tabs", () => {
  it.effect(
    "refuses a gap match its title as unplayable, and the cards and labels no gap match plays, its content played",
    () =>
      Effect.sync(() => {
        assertThat(
          refusalsOf(
            {
              ...servedOf("gap-match", {}, {}),
              "qti-assessment-stimulus-ref": [servedPassageOf("")],
            },
            false,
            saidPassageOf(""),
            true,
          ),
          multisetOf([
            "part-unplayable i SimpleChoice",
            "part-unplayable i InlineChoice",
            "part-unplayable i FirstSetChoice",
            "part-unplayable i MatchChoice",
            "part-unplayable i AssociateChoice",
            "part-unplayable i audio-BodyLabel",
            "part-unplayable i audio-PromptLabel",
            "part-unplayable S title",
          ]),
        );
      }),
  );

  it.effect(
    "refuses a slider its title as unplayable, and every card and label, its content played",
    () =>
      Effect.sync(() => {
        assertThat(
          refusalsOf(
            {
              ...servedOf("slider", {}, {}),
              "qti-assessment-stimulus-ref": servedPassageOf(""),
            },
            false,
            saidPassageOf(""),
            true,
          ),
          multisetOf([
            "part-unplayable i SimpleChoice",
            "part-unplayable i InlineChoice",
            "part-unplayable i GapText",
            "part-unplayable i FirstSetChoice",
            "part-unplayable i MatchChoice",
            "part-unplayable i AssociateChoice",
            "part-unplayable i audio-BodyLabel",
            "part-unplayable i audio-GapLabel",
            "part-unplayable i audio-PromptLabel",
            "part-unplayable S title",
          ]),
        );
      }),
  );
});

describe("a passage titled empty whose heading is said, on a route titling a lone passage in its header", () => {
  it.effect(
    "plays a multiple choice its title, refusing only the cards and labels no multiple choice plays",
    () =>
      Effect.sync(() => {
        assertThat(
          refusalsOf(
            {
              ...choiceOf("<p>Made up prompt</p>"),
              "qti-assessment-stimulus-ref": [servedPassageOf("")],
            },
            false,
            saidPassageOf(""),
            true,
          ),
          multisetOf([
            "part-unplayable i InlineChoice",
            "part-unplayable i GapText",
            "part-unplayable i FirstSetChoice",
            "part-unplayable i MatchChoice",
            "part-unplayable i AssociateChoice",
            "part-unplayable i audio-BodyLabel",
            "part-unplayable i audio-GapLabel",
            "part-unplayable i audio-PromptLabel",
          ]),
        );
      }),
  );

  it.effect(
    "plays a drop-down its title, refusing only the cards and labels no drop-down plays",
    () =>
      Effect.sync(() => {
        assertThat(
          refusalsOf(
            {
              ...servedOf("inline-choice", {}, {}),
              "qti-assessment-stimulus-ref": servedPassageOf(""),
            },
            false,
            saidPassageOf(""),
            true,
          ),
          multisetOf([
            "part-unplayable i SimpleChoice",
            "part-unplayable i GapText",
            "part-unplayable i FirstSetChoice",
            "part-unplayable i MatchChoice",
            "part-unplayable i AssociateChoice",
            "part-unplayable i audio-BodyLabel",
            "part-unplayable i audio-GapLabel",
            "part-unplayable i audio-PromptLabel",
          ]),
        );
      }),
  );
});

describe("a match's cards and an associate interaction's", () => {
  it.effect("plays a match the cards of both its sets, and no associate interaction's", () =>
    Effect.sync(() => {
      assertThat(
        refusalsOf(
          {
            ...servedOf("match", {}, {}),
            "qti-assessment-stimulus-ref": [servedPassageOf("Made up")],
          },
          false,
          saidPassageOf("Made up"),
          true,
        ),
        multisetOf([
          "part-unplayable i SimpleChoice",
          "part-unplayable i InlineChoice",
          "part-unplayable i GapText",
          "part-unplayable i AssociateChoice",
          "part-unplayable i audio-BodyLabel",
          "part-unplayable i audio-GapLabel",
          "part-unplayable i audio-PromptLabel",
        ]),
      );
    }),
  );

  it.effect("plays a composite every card but an associate interaction's, and no label", () =>
    Effect.sync(() => {
      assertThat(
        refusalsOf(
          {
            ...servedOf("composite", {}, {}),
            "qti-assessment-stimulus-ref": [servedPassageOf("Made up")],
          },
          false,
          saidPassageOf("Made up"),
          true,
        ),
        multisetOf([
          "part-unplayable i AssociateChoice",
          "part-unplayable i audio-BodyLabel",
          "part-unplayable i audio-GapLabel",
          "part-unplayable i audio-PromptLabel",
        ]),
      );
    }),
  );
});

describe("a said label, played where the renderer or the body flow draws its control", () => {
  it.effect("plays a gap match the labels of its content outside its prompt, and no other", () =>
    Effect.sync(() => {
      assertThat(
        refusalsOf(
          {
            ...servedOf("gap-match", {}, {}),
            "qti-assessment-stimulus-ref": [servedPassageOf("Made up")],
          },
          false,
          saidPassageOf("Made up"),
          true,
        ),
        multisetOf([
          "part-unplayable i SimpleChoice",
          "part-unplayable i InlineChoice",
          "part-unplayable i FirstSetChoice",
          "part-unplayable i MatchChoice",
          "part-unplayable i AssociateChoice",
          "part-unplayable i audio-BodyLabel",
          "part-unplayable i audio-PromptLabel",
        ]),
      );
    }),
  );

  it.effect("plays a multiple choice the body's labels of a flow around its interaction", () =>
    Effect.sync(() => {
      assertThat(
        refusalsOf(
          {
            ...servedOf("choice", {}, { "body-flow": flowAround }),
            "qti-assessment-stimulus-ref": [servedPassageOf("Made up")],
          },
          false,
          saidPassageOf("Made up"),
          true,
        ),
        multisetOf([
          "part-unplayable i InlineChoice",
          "part-unplayable i GapText",
          "part-unplayable i FirstSetChoice",
          "part-unplayable i MatchChoice",
          "part-unplayable i AssociateChoice",
          "part-unplayable i audio-GapLabel",
          "part-unplayable i audio-PromptLabel",
        ]),
      );
    }),
  );

  it.effect(
    "plays a numeric entry the body's labels of a flow of the blocks holding its boxes, and a fluency drill none",
    () =>
      Effect.sync(() => {
        const question: ServedQuestion = {
          ...servedOf("numeric-entry", {}, { "body-flow": flowInline }),
          "qti-assessment-stimulus-ref": [servedPassageOf("Made up")],
        };
        assertThat(
          refusalsOf(question, false, saidPassageOf("Made up"), true),
          multisetOf([
            ...cardParts.map((card) => `part-unplayable i ${card}`),
            "part-unplayable i audio-GapLabel",
            "part-unplayable i audio-PromptLabel",
          ]),
        );
        assertThat(
          refusalsOf(question, true, saidPassageOf("Made up"), true),
          multisetOf([
            "part-unplayable i stem",
            ...cardParts.map((card) => `part-unplayable i ${card}`),
            ...labelParts.map((label) => `part-unplayable i audio-${label}`),
            "part-unplayable S title",
            "part-unplayable S content",
          ]),
        );
      }),
  );
});

/**
 * A way the serve may write a question's body flow, and where the player draws a play control
 * beside each of the body's labels with it.
 */
interface WrittenFlow {
  /**
   * The way in words.
   */
  readonly name: string;
  /**
   * The item body's `body-flow`, or `undefined` where none is written.
   */
  readonly flow: unknown;
  /**
   * Where the player draws the body's labels' controls: on every route, where the view draws the
   * question's renderer inside ItemBodyFlow, which draws them around the interaction; on a numeric
   * entry alone, where the flow holds the blocks holding its boxes, which NumericEntry draws and
   * ItemBodyFlow does not; and on no route where the view draws no flow, there being none, or one
   * the player opens no test for, as it is no object (`src/utils/test/test-helpers.ts`).
   */
  readonly drawn: "every route" | "a numeric entry" | "no route";
}

/**
 * Each way the suite writes a question's body flow.
 */
const writtenFlows: Arr.NonEmptyReadonlyArray<WrittenFlow> = [
  { drawn: "no route", flow: undefined, name: "no flow" },
  { drawn: "every route", flow: flowAround, name: "a flow around the interaction" },
  {
    drawn: "every route",
    flow: { holder: '<p>Made up <span data-body-flow-slot=""></span></p>' },
    name: "a flow whose block holds the interaction",
  },
  {
    drawn: "every route",
    flow: { before: "<p>Made up before</p>", inline: "" },
    name: "a flow writing the blocks holding its boxes empty",
  },
  { drawn: "a numeric entry", flow: flowInline, name: "a flow of the blocks holding its boxes" },
  { drawn: "no route", flow: [], name: "a flow written as a list" },
  { drawn: "no route", flow: null, name: "a flow written null" },
  { drawn: "no route", flow: "<p>Made up</p>", name: "a flow written as text" },
];

/**
 * What a case of the body-label box reaches: where the flow is drawn, and whether the body's labels
 * are played.
 */
const flowSituations = [
  "every route: played",
  "a numeric entry: played",
  "a numeric entry: unplayed",
  "no route: unplayed",
] as const;

/**
 * One of {@link flowSituations}.
 */
type FlowSituation = (typeof flowSituations)[number];

/**
 * A case of the body-label box: a route, its first served question, which carries no flow, and a
 * way its flow is written.
 */
interface FlowCase extends RoutedCase {
  /**
   * The way its flow is written.
   */
  readonly written: WrittenFlow;
}

/**
 * Draw a case of the body-label box: each route, with each way the suite writes a flow.
 *
 * @param source - The draws.
 * @returns The case.
 */
const flowCase: Gen<FlowCase> = (source) => {
  const route = source.draw(element(questionRoutes));

  return { route, served: servedFor[route][0], written: source.draw(element(writtenFlows)) };
};

/**
 * A served question with its body's flow written so.
 *
 * @param question - The question, its body carrying no flow.
 * @param flow - The flow, or `undefined` for none.
 * @returns The question.
 */
const flowedOf = (question: ServedQuestion, flow: unknown): ServedQuestion => {
  if (flow === undefined) {
    return question;
  }
  const body = question["qti-item-body"];
  return {
    ...question,
    "qti-item-body": {
      ...(typeof body === "object" && body !== null ? body : {}),
      "body-flow": flow,
    },
  };
};

describe("a served question's body labels are played exactly where the player draws them", () => {
  it.effect("plays them by the flow its body carries, routing the question as without one", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every route's first served question, with no body flow, one around its interaction, one whose block holds it, one writing the blocks holding its boxes empty, one of those blocks, and one written as a list, null or text",
          caseHang,
          coverage: requiredInSpace<FlowSituation>(flowSituations),
          generator: flowCase,
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "AlphaTest's player's question view (src/components/QuestionContent.tsx), which draws a question's renderer inside ItemBodyFlow (src/components/questions/ItemBodyFlow.tsx) where the serve delivers a body flow, ItemBodyFlow drawing a play control beside each label of the flow's before, holder and after (SpokenHtml.tsx, SpokenControls.tsx) and NumericEntry.tsx beside those of its inline; and test-helpers.ts, which opens no test for a flow that is no object",
          },
          suite: "plate/alpha/route/body-labels",
        },
        ({ route, served, written }, c) =>
          Effect.sync(() => {
            const plays =
              written.drawn === "every route" ||
              (written.drawn === "a numeric entry" && route === "numeric-entry");
            c.note(
              written.drawn === "every route"
                ? "every route: played"
                : written.drawn === "no route"
                  ? "no route: unplayed"
                  : plays
                    ? "a numeric entry: played"
                    : "a numeric entry: unplayed",
            );
            const question = flowedOf(served.question, written.flow);
            const name = `${served.name}, with ${written.name}`;

            assert.strictEqual(questionRoute(question, { fluency: served.fluency }), route, name);
            assert.strictEqual(playsBodyLabels(question, route), plays, name);
            assert.strictEqual(
              playedKinds(question, { fluency: served.fluency }).has("body-label"),
              plays,
              name,
            );
          }),
      ),
    ),
  );
});

describe("a served question's fragments are one list, each where it stands", () => {
  it("lists the prompt, the gap content, each card's content and the body flow's parts, in that order", () => {
    assert.deepStrictEqual(
      servedFragmentsOf(
        {
          "qti-item-body": {
            "body-flow": {
              after: "<p>D</p>",
              before: "<p>A</p>",
              holder: "<p>H</p>",
              inline: "<p>I</p>",
            },
            "gap-content": "<p>G</p>",
            "qti-gap-text": [{ content: "T", identifier: "T" }],
            "qti-prompt": "<p>P</p>",
            "qti-simple-choice": [{ content: "C", identifier: "C" }, { identifier: "N" }],
            "qti-simple-match-set-1": [{ content: "M1", identifier: "M1" }],
            "qti-simple-match-set-2": [{ content: "M2", identifier: "M2" }],
          },
        },
        { fluency: false },
      ),
      [
        {
          markup: "<p>P</p>",
          source: ["qti-item-body", "qti-prompt"],
          within: { region: "qti-prompt" },
        },
        {
          markup: "<p>G</p>",
          source: ["qti-item-body", "gap-content"],
          within: { interaction: "qti-gap-match-interaction", region: "qti-gap-match-interaction" },
        },
        {
          markup: "C",
          source: ["qti-item-body", "qti-simple-choice", 0, "content"],
          within: { card: true, interaction: "qti-choice-interaction" },
        },
        {
          markup: "T",
          source: ["qti-item-body", "qti-gap-text", 0, "content"],
          within: { card: true, interaction: "qti-gap-match-interaction" },
        },
        {
          markup: "M1",
          source: ["qti-item-body", "qti-simple-match-set-1", 0, "content"],
          within: { card: true, interaction: "qti-match-interaction" },
        },
        {
          markup: "M2",
          source: ["qti-item-body", "qti-simple-match-set-2", 0, "content"],
          within: { card: true, interaction: "qti-match-interaction" },
        },
        { markup: "<p>A</p>", source: ["qti-item-body", "body-flow", "before"], within: {} },
        {
          markup: "<p>I</p>",
          source: ["qti-item-body", "body-flow", "inline"],
          within: { inline: true },
        },
        { markup: "<p>H</p>", source: ["qti-item-body", "body-flow", "holder"], within: {} },
        { markup: "<p>D</p>", source: ["qti-item-body", "body-flow", "after"], within: {} },
      ],
    );
  });

  it("stands a prompt holding an interaction in the body, and lists no field that is not a string", () => {
    assert.deepStrictEqual(
      [
        servedFragmentsOf(
          {
            "qti-item-body": {
              "qti-prompt": '<p>Dogs: <qti-text-entry-interaction response-identifier="R"/></p>',
            },
          },
          { fluency: false },
        ),
        servedFragmentsOf(
          {
            "qti-item-body": {
              "body-flow": ["<p>A</p>"],
              "gap-content": null,
              "qti-prompt": 7,
              "qti-simple-choice": "C",
            },
          },
          { fluency: false },
        ),
        servedFragmentsOf({}, { fluency: false }),
      ],
      [
        [
          {
            markup: '<p>Dogs: <qti-text-entry-interaction response-identifier="R"/></p>',
            source: ["qti-item-body", "qti-prompt"],
            within: {},
          },
        ],
        [],
        [],
      ],
    );
  });

  it("is what saidPartsIn reads: a gap label in the gap content plays, one in the prompt is an interaction's", () => {
    assert.deepStrictEqual(
      (
        saidPartsIn(
          servedFragmentsOf(
            {
              "qti-item-body": {
                "gap-content":
                  '<p><span data-catalog-idref="audio-G">A dog</span> <qti-gap identifier="G"/></p>',
                "qti-prompt": '<span data-catalog-idref="audio-P">Fill the gap.</span>',
              },
            },
            { fluency: false },
          ),
        ) ?? []
      ).map(({ catalog, kind }) => [catalog, kind]),
      [
        ["audio-P", "interaction-label"],
        ["audio-G", "gap-label"],
      ],
    );
  });
});

/**
 * The ways a served question carries its item's markup, by name, each the `rawXml` written (none
 * where `undefined`): the student serve's (none), `null`, empty, an item with no body, one whose
 * body is white space, one ill-formed so its body has no end, and an item with a body.
 */
const rawXmlShapes: Arr.NonEmptyReadonlyArray<readonly [string, unknown]> = [
  ["no rawXml, as the student serve sends", undefined],
  ["a null rawXml", null],
  ["an empty rawXml", ""],
  ["an item with no body", '<qti-assessment-item identifier="i"></qti-assessment-item>'],
  [
    "an item whose body is white space",
    '<qti-assessment-item identifier="i"><qti-item-body>  </qti-item-body></qti-assessment-item>',
  ],
  ["an ill-formed item", '<qti-assessment-item identifier="i"><qti-item-body><p>'],
  [
    "an item with a body",
    '<qti-assessment-item identifier="i"><qti-item-body><p>Made up</p></qti-item-body></qti-assessment-item>',
  ],
];

/**
 * The routes whose renderer the player's question view hands its content, which a rebuilt body
 * replaces (QuestionContent.tsx): CompositeItem, InlineChoiceInteraction, FluencyInteraction and
 * NumericEntry.
 */
const contentDrawn: ReadonlySet<string> = new Set([
  "composite",
  "inline-choice",
  "fluency",
  "numeric-entry",
]);

/**
 * The routes whose renderer the player's question view hands the served prompt where it is a
 * non-empty string (QuestionContent.tsx).
 */
const promptDrawn: ReadonlySet<string> = new Set(["composite", "inline-choice"]);

/**
 * The value at a path of a served question, as JSON reads it: `undefined` past a value that is no
 * object.
 *
 * @param path - The path.
 * @param from - The question.
 * @returns The value.
 */
const fieldAt = (path: ReadonlyArray<string | number>, from: unknown): unknown =>
  path.reduce<unknown>((value, key) => {
    const found: unknown =
      typeof value === "object" && value !== null
        ? Object.getOwnPropertyDescriptor(value, key)?.value
        : value === undefined
          ? value
          : undefined;
    return found;
  }, from);

/**
 * A served question with the value written at a path, every object on the way kept or made.
 *
 * @param question - The question.
 * @param path - The path.
 * @param value - The value.
 * @returns The question with it.
 */
const withField = (
  question: ServedQuestion,
  path: ReadonlyArray<string | number>,
  value: unknown,
): ServedQuestion => {
  const written = (at: unknown, rest: ReadonlyArray<string | number>): unknown => {
    const [key, ...more] = rest;
    if (key === undefined) {
      return value;
    }
    const inner = fieldAt([key], at);
    if (typeof key === "number") {
      const list: Array<unknown> = Array.isArray(at) ? Array.from<unknown>(at) : [];
      list[key] = written(inner, more);
      return list;
    }
    return {
      ...(typeof at === "object" && at !== null && !Array.isArray(at) ? at : {}),
      [key]: written(inner, more),
    };
  };
  const result = written(question, path);
  return typeof result === "object" && result !== null ? { ...result } : {};
};

/**
 * Every served field the player draws markup from, in the order servedFragmentsOf lists them,
 * each with a value of its own; a table case writes each that keeps its question on its route.
 */
const drawnFields: ReadonlyArray<readonly [ReadonlyArray<string | number>, unknown]> = [
  [["qti-item-body", "qti-prompt"], "PROMPT"],
  [["qti-item-body", "gap-content"], "GAP"],
  [["qti-item-body", "qti-simple-choice", 0, "content"], "CHOICE"],
  [["qti-item-body", "qti-gap-text", 0, "content"], "GAPTEXT"],
  [["qti-item-body", "qti-simple-match-set-1", 0, "content"], "FIRST"],
  [["qti-item-body", "qti-simple-match-set-2", 0, "content"], "SECOND"],
  [["qti-item-body", "body-flow", "before"], "BEFORE"],
  [["qti-item-body", "body-flow", "inline"], "INLINE"],
  [["qti-item-body", "body-flow", "holder"], "HOLDER"],
  [["qti-item-body", "body-flow", "after"], "AFTER"],
  [["qti-item-body", "qti-hotspot-interaction", "xml"], "HOTSPOT"],
  [["qti-item-body", "qti-portable-custom-interaction", "xml"], "PCI"],
  [["qti-item-body", "prompt-upload-interaction"], "UPLOAD"],
  [["qti-assessment-stimulus-ref", 0, "qti-stimulus-body"], "PASSAGE"],
  [["qti-assessment-stimulus-ref", 1, "qti-stimulus-body"], "SECOND PASSAGE"],
];

/**
 * A served prompt by the kinds of interaction it names: two (a text entry and a drop-down), one (a
 * drop-down), or none, empty.
 */
const promptsByKinds = {
  empty: "",
  one: '<p><qti-inline-choice-interaction response-identifier="B"><qti-inline-choice identifier="b">b</qti-inline-choice></qti-inline-choice-interaction></p>',
  two: '<p><qti-text-entry-interaction response-identifier="A"/> <qti-inline-choice-interaction response-identifier="B"><qti-inline-choice identifier="b">b</qti-inline-choice></qti-inline-choice-interaction></p>',
} as const;

/**
 * The prompt listed alone, the item's markup listed alone, and nothing listed.
 */
const P: ReadonlyArray<ReadonlyArray<string>> = [["qti-item-body", "qti-prompt"]];
const X: ReadonlyArray<ReadonlyArray<string>> = [["rawXml"]];
const N: ReadonlyArray<ReadonlyArray<string>> = [];

/**
 * Every input AlphaTest's player's question view reads to choose between a question's served
 * content and its item's markup (QuestionContent.tsx, its `questionData` and the rebuild of its
 * `parsedContent`), crossed: the item type and the body type, which give the title ({@link
 * titleOfType}, multiple choice for `choice`, `unknown` or none) and ask for a composite where the
 * item is typed `composite`; the prompt, which names two kinds of interaction (a composite), one,
 * or none; and whether the test is a fluency test. Each row gives the route, whether the view
 * rebuilds from a `rawXml` with a body, the sources listed with one, and the sources listed with
 * any other `rawXml` shape ({@link rawXmlShapes}). A question shown as multiple choice draws its
 * prompt whatever its `rawXml` (the view gives it no question data); an order or a match typed
 * composite is rebuilt but drawn by a renderer that ignores the content, so lists no markup.
 */
const rebuildCases: Arr.NonEmptyReadonlyArray<
  readonly [
    string | undefined,
    string | undefined,
    keyof typeof promptsByKinds,
    boolean,
    QuestionRoute,
    boolean,
    ReadonlyArray<ReadonlyArray<string>>,
    ReadonlyArray<ReadonlyArray<string>>,
  ]
> = [
  ["choice", "choice", "two", false, "composite", false, P, P],
  ["choice", "choice", "two", true, "fluency", false, P, P],
  ["choice", "choice", "one", false, "multiple-choice", false, P, P],
  ["choice", "choice", "one", true, "fluency", false, P, P],
  ["choice", "choice", "empty", false, "multiple-choice", false, P, P],
  ["choice", "choice", "empty", true, "fluency", false, P, P],
  ["unknown", "unknown", "two", false, "composite", false, P, P],
  ["unknown", "unknown", "two", true, "fluency", false, P, P],
  ["unknown", "unknown", "one", false, "multiple-choice", false, P, P],
  ["unknown", "unknown", "one", true, "fluency", false, P, P],
  ["unknown", "unknown", "empty", false, "multiple-choice", false, P, P],
  ["unknown", "unknown", "empty", true, "fluency", false, P, P],
  [undefined, undefined, "two", false, "composite", false, P, P],
  [undefined, undefined, "two", true, "fluency", false, P, P],
  [undefined, undefined, "one", false, "multiple-choice", false, P, P],
  [undefined, undefined, "one", true, "fluency", false, P, P],
  [undefined, undefined, "empty", false, "multiple-choice", false, P, P],
  [undefined, undefined, "empty", true, "fluency", false, P, P],
  ["composite", "composite", "two", false, "composite", true, X, P],
  ["composite", "composite", "two", true, "fluency", true, X, P],
  ["composite", "composite", "one", false, "composite", true, X, P],
  ["composite", "composite", "one", true, "fluency", true, X, P],
  ["composite", "composite", "empty", false, "composite", true, X, N],
  ["composite", "composite", "empty", true, "fluency", true, X, P],
  ["text-entry", "text-entry", "two", false, "composite", true, X, P],
  ["text-entry", "text-entry", "two", true, "fluency", true, X, P],
  ["text-entry", "text-entry", "one", false, "numeric-entry", false, P, P],
  ["text-entry", "text-entry", "one", true, "fluency", false, P, P],
  ["text-entry", "text-entry", "empty", false, "numeric-entry", false, P, P],
  ["text-entry", "text-entry", "empty", true, "fluency", false, P, P],
  ["inline-choice", "inline-choice", "two", false, "composite", true, X, P],
  ["inline-choice", "inline-choice", "two", true, "fluency", true, X, P],
  ["inline-choice", "inline-choice", "one", false, "inline-choice", false, P, P],
  ["inline-choice", "inline-choice", "one", true, "fluency", false, P, P],
  ["inline-choice", "inline-choice", "empty", false, "inline-choice", false, N, N],
  ["inline-choice", "inline-choice", "empty", true, "fluency", false, P, P],
  ["choice", "composite", "two", false, "composite", true, X, P],
  ["choice", "composite", "two", true, "fluency", true, X, P],
  ["choice", "composite", "one", false, "composite", false, P, P],
  ["choice", "composite", "one", true, "fluency", false, P, P],
  ["choice", "composite", "empty", false, "composite", false, N, N],
  ["choice", "composite", "empty", true, "fluency", false, P, P],
  ["composite", "text-entry", "two", false, "composite", true, X, P],
  ["composite", "text-entry", "two", true, "fluency", true, X, P],
  ["composite", "text-entry", "one", false, "numeric-entry", true, X, P],
  ["composite", "text-entry", "one", true, "fluency", true, X, P],
  ["composite", "text-entry", "empty", false, "numeric-entry", true, X, P],
  ["composite", "text-entry", "empty", true, "fluency", true, X, P],
  ["composite", "order", "two", false, "composite", true, X, P],
  ["composite", "order", "two", true, "fluency", true, X, P],
  ["composite", "order", "one", false, "order", true, P, P],
  ["composite", "order", "one", true, "fluency", true, X, P],
  ["composite", "order", "empty", false, "order", true, P, P],
  ["composite", "order", "empty", true, "fluency", true, X, P],
  ["composite", "match", "two", false, "composite", true, X, P],
  ["composite", "match", "two", true, "fluency", true, X, P],
  ["composite", "match", "one", false, "match", true, P, P],
  ["composite", "match", "one", true, "fluency", true, X, P],
  ["composite", "match", "empty", false, "match", true, P, P],
  ["composite", "match", "empty", true, "fluency", true, X, P],
];

/**
 * A row of {@link rebuildCases} with a `rawXml` shape.
 *
 * @param source - The draws.
 * @returns The case.
 */
const rebuildCase: Gen<{
  readonly row: (typeof rebuildCases)[number];
  readonly shape: (typeof rawXmlShapes)[number];
}> = (source) => ({
  row: source.draw(element(rebuildCases)),
  shape: source.draw(element(rawXmlShapes)),
});

describe("a served question's fragments hold every markup field the player draws, on every route", () => {
  for (const [route, served] of questionRoutes.flatMap((each) =>
    servedFor[each].map((one) => [each, one] as const),
  )) {
    it(`${route}: ${served.name}, every drawn field it keeps its route with served`, () => {
      const question = drawnFields.reduce<ServedQuestion>((kept, [path, value]) => {
        const tried = withField(kept, path, value);
        return questionRoute(tried, { fluency: served.fluency }) === route ? tried : kept;
      }, served.question);
      const fragments = servedFragmentsOf(question, { fluency: served.fluency });
      const drawn = drawnFields.flatMap(([path]) => {
        const value = fieldAt(path, question);
        return typeof value === "string" &&
          !(path[1] === "qti-prompt" && promptDrawn.has(route) && value === "")
          ? [[path.join("."), value] as const]
          : [];
      });

      assert.deepStrictEqual(
        [
          questionRoute(question, { fluency: served.fluency }),
          new Set(fragments.map(({ source }) => JSON.stringify(source))).size,
          fragments.every(({ markup, source }) => fieldAt(source, question) === markup),
          fragments.map(({ markup, source }) => [source.join("."), markup]),
        ],
        [route, fragments.length, true, drawn],
      );
    });
  }

  for (const [[route, served], [shape, rawXml]] of questionRoutes
    .flatMap((each) => servedFor[each].map((one) => [each, one] as const))
    .flatMap((one) => rawXmlShapes.map((written) => [one, written] as const))) {
    it(`${route}: ${served.name}, its own route kept, with ${shape}`, () => {
      const question: ServedQuestion =
        rawXml === undefined ? served.question : { ...served.question, rawXml };
      const body = served.question["qti-item-body"];
      const prompt: unknown =
        typeof body === "object" && body !== null
          ? Object.getOwnPropertyDescriptor(body, "qti-prompt")?.value
          : undefined;
      const asked =
        titleOfType(deliveredType(question)) !== MULTIPLE_CHOICE_TITLE &&
        (needsComposite(JSON.stringify(question)) ||
          question["qti-assessment-item-type"] === "composite");
      const drawn = shape === "an item with a body" && asked && contentDrawn.has(route);
      const sources = servedFragmentsOf(question, { fluency: served.fluency }).map(({ source }) =>
        source.join("."),
      );

      assert.deepStrictEqual(
        [
          questionRoute(question, { fluency: served.fluency }),
          sources.includes("qti-item-body.qti-prompt"),
          sources.includes("rawXml") && route !== "gap-match",
        ],
        [
          route,
          typeof prompt === "string" && !drawn && (!promptDrawn.has(route) || prompt !== ""),
          drawn,
        ],
      );
    });
  }

  it.effect(
    "rebuilds a question from its rawXml exactly where the player's question view does, and lists the prompt everywhere else",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every row of rebuildCases (item type and body type, a prompt naming two kinds of interaction, one or none, in a fluency test or not), each with every rawXml shape",
            caseHang,
            coverage: requiredInSpace(["rawXml", "prompt", "nothing"] as const),
            generator: rebuildCase,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "AlphaTest's player's question view (src/components/QuestionContent.tsx: its questionData, the prompt handed to CompositeItem and InlineChoiceInteraction, and the rebuild from rawXml), over test-helpers.ts questionTitleAndContent and is-composite.ts extractCompositeItemBodyHtml",
            },
            suite: "plate/alpha/route/rebuilt",
          },
          (
            {
              row: [item, typed, prompted, fluency, route, rebuilds, withBody, without],
              shape: [shape, rawXml],
            },
            c,
          ) =>
            Effect.sync(() => {
              const served: ServedQuestion = {
                ...(item === undefined ? {} : { "qti-assessment-item-type": item }),
                "qti-item-body": {
                  "qti-prompt": promptsByKinds[prompted],
                  ...(typed === undefined ? {} : { type: typed }),
                },
              };
              const question: ServedQuestion =
                rawXml === undefined ? served : { ...served, rawXml };
              const bodied = shape === "an item with a body";
              const sources = servedFragmentsOf(question, { fluency }).map(({ source }) => source);
              c.note(
                sources.length === 0
                  ? "nothing"
                  : sources[0]?.[0] === "rawXml"
                    ? "rawXml"
                    : "prompt",
              );

              assert.deepStrictEqual(
                [questionRoute(question, { fluency }), rebuiltFromXml(question), sources],
                [route, bodied && rebuilds, bodied ? withBody : without],
                `${item ?? "no item type"}, body ${typed ?? "untyped"}, ${prompted} prompt, fluency ${fluency}, ${shape}`,
              );
            }),
        ),
      ),
  );

  it("gives a composite its item's markup in place of its prompt", () => {
    const question: ServedQuestion & { readonly rawXml: string } = {
      "qti-assessment-item-type": "composite",
      "qti-item-body": { "qti-prompt": "<p>P</p>", type: "composite" },
      rawXml:
        "<qti-assessment-item><qti-item-body><p>Made up</p></qti-item-body></qti-assessment-item>",
    };

    assert.deepStrictEqual(
      [
        questionRoute(question, { fluency: false }),
        servedFragmentsOf(question, { fluency: false }),
      ],
      [
        "composite",
        [
          {
            markup:
              "<qti-assessment-item><qti-item-body><p>Made up</p></qti-item-body></qti-assessment-item>",
            source: ["rawXml"],
            within: { item: true },
          },
        ],
      ],
    );
  });

  it("lists a numeric entry's label twice, in its prompt and its flow's inline, each copy only adding entries", () => {
    const block =
      '<p data-catalog-idref="audio-L">Dogs: <qti-text-entry-interaction response-identifier="R"/></p>';
    const fragments = servedFragmentsOf(
      {
        "qti-assessment-item-type": "text-entry",
        "qti-item-body": {
          "body-flow": { inline: block },
          "qti-prompt": block,
          type: "text-entry",
        },
      },
      { fluency: false },
    );
    const alone = fragments.flatMap((fragment, index) =>
      (saidPartsIn([fragment]) ?? []).map((entry) => ({ ...entry, fragment: index })),
    );

    assert.deepStrictEqual(
      [fragments.map(({ within }) => within), saidPartsIn(fragments)],
      [[{}, { inline: true }], alone],
    );
  });

  it("names each card by its own list and its index within that list, which read on the question give its markup", () => {
    const question: ServedQuestion = {
      "qti-item-body": {
        "qti-simple-choice": [{ identifier: "N" }, { content: "C1", identifier: "C1" }],
        "qti-simple-match-set-1": [{ content: "F0", identifier: "F0" }],
        "qti-simple-match-set-2": [
          { content: "S0", identifier: "S0" },
          { content: "S1", identifier: "S1" },
        ],
      },
    };
    const fragments = servedFragmentsOf(question, { fluency: false });

    assert.deepStrictEqual(
      [
        fragments.map(({ source }) => source),
        fragments.map(({ source }) =>
          source.reduce<unknown>(
            (value, key) =>
              typeof value === "object" && value !== null ? Reflect.get(value, key) : undefined,
            question,
          ),
        ),
      ],
      [
        [
          ["qti-item-body", "qti-simple-choice", 1, "content"],
          ["qti-item-body", "qti-simple-match-set-1", 0, "content"],
          ["qti-item-body", "qti-simple-match-set-2", 0, "content"],
          ["qti-item-body", "qti-simple-match-set-2", 1, "content"],
        ],
        fragments.map(({ markup }) => markup),
      ],
    );
  });

  it("lists a lone served passage and each of a list, by its own source, no element of one a label", () => {
    const passage = '<h2>The Fox</h2><p data-catalog-idref="audio-L">A fox ran.</p>';

    assert.deepStrictEqual(
      [
        servedFragmentsOf(
          { "qti-assessment-stimulus-ref": { identifier: "S", "qti-stimulus-body": passage } },
          { fluency: false },
        ),
        servedFragmentsOf(
          {
            "qti-assessment-stimulus-ref": [
              { identifier: "S" },
              { identifier: "T", "qti-stimulus-body": passage },
            ],
          },
          { fluency: false },
        ).map(({ source }) => source),
        (
          saidPartsIn(
            servedFragmentsOf(
              { "qti-assessment-stimulus-ref": { identifier: "S", "qti-stimulus-body": passage } },
              { fluency: false },
            ),
          ) ?? []
        ).map(({ kind }) => kind),
      ],
      [
        [
          {
            markup: passage,
            source: ["qti-assessment-stimulus-ref", "qti-stimulus-body"],
            within: { passage: true },
          },
        ],
        [["qti-assessment-stimulus-ref", 1, "qti-stimulus-body"]],
        [undefined],
      ],
    );
  });

  /**
   * A served gap match, its body's fields given, and its item's markup.
   *
   * @param fields - Its body's fields beside its type.
   * @returns The question.
   */
  const gapMatchOf = (
    fields: Readonly<Record<string, unknown>>,
  ): ServedQuestion & { readonly rawXml: string } => ({
    "qti-assessment-item-type": "gap-match",
    "qti-item-body": { type: "gap-match", ...fields },
    rawXml: "<qti-assessment-item/>",
  });

  /**
   * A served gap match's fields, each written so the player reads it, by name.
   */
  const gapFields = {
    content: { "gap-content": '<p><qti-gap identifier="G"/></p>' },
    prompt: { "qti-prompt": "<p>Fill the gap.</p>" },
    texts: { "qti-gap-text": [{ content: "kite", identifier: "T" }] },
  } as const;

  it("gives a gap match its item's markup where the player falls back to it, and only there", () => {
    const triggers: ReadonlyArray<readonly [string, Readonly<Record<string, unknown>>, boolean]> = [
      [
        "every field written",
        { ...gapFields.prompt, ...gapFields.texts, ...gapFields.content },
        false,
      ],
      [
        "choices as simple choices",
        {
          ...gapFields.prompt,
          "qti-simple-choice": [{ content: "kite", identifier: "T" }],
          ...gapFields.content,
        },
        false,
      ],
      ["no prompt", { ...gapFields.texts, ...gapFields.content }, true],
      ["an empty prompt", { "qti-prompt": "", ...gapFields.texts, ...gapFields.content }, true],
      ["no choice list", { ...gapFields.prompt, ...gapFields.content }, true],
      [
        "an empty list of gap texts",
        { ...gapFields.prompt, "qti-gap-text": [], ...gapFields.content },
        true,
      ],
      [
        "an empty list of gap texts beside simple choices, which the player does not read",
        {
          ...gapFields.prompt,
          "qti-gap-text": [],
          "qti-simple-choice": [{ content: "kite", identifier: "T" }],
          ...gapFields.content,
        },
        true,
      ],
      [
        "an empty list of simple choices",
        { ...gapFields.prompt, "qti-simple-choice": [], ...gapFields.content },
        true,
      ],
      ["no gap content", { ...gapFields.prompt, ...gapFields.texts }, true],
      [
        "an empty gap content",
        { ...gapFields.prompt, ...gapFields.texts, "gap-content": "" },
        true,
      ],
    ];

    assert.deepStrictEqual(
      triggers.map(([name, fields]) => {
        const question = gapMatchOf(fields);
        return [
          name,
          questionRoute(question, { fluency: false }),
          servedFragmentsOf(question, { fluency: false }).some(
            ({ source }) => source[0] === "rawXml",
          ),
        ];
      }),
      triggers.map(([name, , falls]) => [name, "gap-match", falls]),
    );
  });

  it("draws a composite's prompt where the serve sends no rawXml, and its rawXml in its place where it does", () => {
    const prompt =
      '<p>A <qti-text-entry-interaction response-identifier="A"/> and <qti-inline-choice-interaction response-identifier="B"><qti-inline-choice identifier="b1" data-catalog-idref="audio-B1">one</qti-inline-choice></qti-inline-choice-interaction></p>';
    const served: ServedQuestion = {
      "qti-assessment-item-type": "composite",
      "qti-item-body": { "qti-prompt": prompt, type: "composite" },
    };

    assert.deepStrictEqual(
      [
        served,
        {
          ...served,
          rawXml:
            "<qti-assessment-item><qti-item-body><p>Made up</p></qti-item-body></qti-assessment-item>",
        },
      ].map((question) => [
        questionRoute(question, { fluency: false }),
        servedFragmentsOf(question, { fluency: false }).map(({ source }) => source),
      ]),
      [
        ["composite", [["qti-item-body", "qti-prompt"]]],
        ["composite", [["rawXml"]]],
      ],
    );
  });

  it("reads a composite's drop-down and its label in the served prompt, plain or marked, with no rawXml", () => {
    const promptOf = (mark: string): ServedQuestion => ({
      "qti-assessment-item-type": "text-entry",
      "qti-item-body": {
        "qti-prompt": `<p${mark}><span data-catalog-idref="audio-L">Dogs</span>: <qti-text-entry-interaction response-identifier="A"/> or <qti-inline-choice-interaction response-identifier="B"><qti-inline-choice identifier="b1" data-catalog-idref="audio-B1">one</qti-inline-choice></qti-inline-choice-interaction></p>`,
        type: "text-entry",
      },
    });

    assert.deepStrictEqual(
      ["", ' data-qti-suppress-tts="screen-reader"'].map((mark) => {
        const question = promptOf(mark);
        return [
          questionRoute(question, { fluency: false }),
          (saidPartsIn(servedFragmentsOf(question, { fluency: false })) ?? []).map(
            ({ catalog, kind, marked }) => [catalog, kind, marked],
          ),
        ];
      }),
      [
        [
          "composite",
          [
            ["audio-L", "body-label", false],
            ["audio-B1", "inline-choice", false],
          ],
        ],
        [
          "composite",
          [
            ["audio-L", undefined, true],
            ["audio-B1", "inline-choice", false],
          ],
        ],
      ],
    );
  });

  it("reads a drop-down in a gap match's content, with no rawXml", () => {
    const question: ServedQuestion = {
      "qti-assessment-item-type": "gap-match",
      "qti-item-body": {
        "gap-content":
          '<p>A <qti-gap identifier="G"/> and <qti-inline-choice-interaction response-identifier="B"><qti-inline-choice identifier="b1" data-catalog-idref="audio-B1">one</qti-inline-choice></qti-inline-choice-interaction></p>',
        "qti-gap-text": [{ content: "kite", identifier: "T" }],
        "qti-prompt": "<p>Fill the gap.</p>",
        type: "gap-match",
      },
    };

    assert.deepStrictEqual(
      [
        questionRoute(question, { fluency: false }),
        servedFragmentsOf(question, { fluency: false }).map(({ source }) => source),
        (saidPartsIn(servedFragmentsOf(question, { fluency: false })) ?? []).map(
          ({ catalog, kind }) => [catalog, kind],
        ),
      ],
      [
        "gap-match",
        [
          ["qti-item-body", "qti-prompt"],
          ["qti-item-body", "gap-content"],
          ["qti-item-body", "qti-gap-text", 0, "content"],
        ],
        [["audio-B1", "inline-choice"]],
      ],
    );
  });

  it("draws the prompt of a body typed composite under another item type holding one kind of interaction, its rawXml written", () => {
    const question: ServedQuestion = {
      "qti-assessment-item-type": "choice",
      "qti-item-body": { "qti-prompt": "<p>P</p>", type: "composite" },
      rawXml:
        "<qti-assessment-item><qti-item-body><p>Made up</p></qti-item-body></qti-assessment-item>",
    };

    assert.deepStrictEqual(
      [
        questionRoute(question, { fluency: false }),
        servedFragmentsOf(question, { fluency: false }).map(({ source }) => source),
      ],
      [questionRoute(question, { fluency: false }), [["qti-item-body", "qti-prompt"]]],
    );
  });

  it("keeps every fragment where the item's markup is ill-formed, drawing the prompt", () => {
    const question: ServedQuestion = {
      "qti-assessment-item-type": "composite",
      "qti-item-body": {
        "qti-prompt": '<p><span data-catalog-idref="audio-L">Dogs</span></p>',
        type: "composite",
      },
      rawXml: "<qti-assessment-item><qti-item-body><p>",
    };

    assert.deepStrictEqual(
      (saidPartsIn(servedFragmentsOf(question, { fluency: false })) ?? []).map(
        ({ catalog, kind }) => [catalog, kind],
      ),
      [["audio-L", "interaction-label"]],
    );
  });

  it("stands an order's choices under its order interaction", () => {
    assert.deepStrictEqual(
      servedFragmentsOf(
        {
          "qti-assessment-item-type": "order",
          "qti-item-body": {
            "qti-simple-choice": [{ content: "C", identifier: "C" }],
            type: "order",
          },
        },
        { fluency: false },
      ),
      [
        {
          markup: "C",
          source: ["qti-item-body", "qti-simple-choice", 0, "content"],
          within: { card: true, interaction: "qti-order-interaction" },
        },
      ],
    );
  });
});

/**
 * The kinds of interaction the routing tells apart ({@link needsComposite}), each as it writes one
 * with its response identifier: a text entry's element empty, as an inline interaction's is.
 */
const writtenKinds = [
  "choice",
  "inline-choice",
  "text-entry",
  "gap-match",
  "order",
  "match",
  "hottext",
] as const;

/**
 * Every sequence of interaction kinds of a length, each kind drawn from {@link writtenKinds}.
 *
 * @param length - The length.
 * @returns The sequences.
 */
const kindSequences = (
  length: number,
): ReadonlyArray<ReadonlyArray<(typeof writtenKinds)[number]>> =>
  length === 0
    ? [[]]
    : kindSequences(length - 1).flatMap((head) => writtenKinds.map((kind) => [...head, kind]));

describe("a question is a composite exactly where one renderer cannot draw its interactions", () => {
  it("routes every mix of up to three interactions composite iff there are two or more, unless all are of one kind its renderer draws many of", () => {
    const kindsDrawnMany: ReadonlySet<string> = new Set(["text-entry", "inline-choice"]);
    const wrong = [0, 1, 2, 3].flatMap(kindSequences).flatMap((kinds) => {
      const markup = kinds
        .map((kind, at) =>
          kind === "text-entry"
            ? `<p>Made up <qti-text-entry-interaction response-identifier="R${at}"/></p>`
            : `<qti-${kind}-interaction response-identifier="R${at}"><qti-prompt>Made up</qti-prompt></qti-${kind}-interaction>`,
        )
        .join("");
      const composite =
        kinds.length >= 2 &&
        !(new Set(kinds).size === 1 && kinds.every((kind) => kindsDrawnMany.has(kind)));
      const titled: ServedQuestion = servedOf("order", {}, { "qti-prompt": markup });
      const routes = [
        questionRoute(choiceOf(markup), { fluency: false }),
        questionRoute(titled, { fluency: false }),
        questionRoute(
          { ...titled, rawXml: `<qti-item-body>${markup}</qti-item-body>` },
          {
            fluency: false,
          },
        ),
      ];
      const expected = [
        composite ? "composite" : "multiple-choice",
        composite ? "composite" : "order",
        composite ? "composite" : "order",
      ];
      return needsComposite(markup) === composite &&
        routes.every((route, at) => route === expected[at])
        ? []
        : [[kinds.join(" "), needsComposite(markup), ...routes]];
    });

    assert.deepStrictEqual(wrong, []);
  });

  it("routes an item of two choice interactions composite from its prompt, its body and its item's markup", () => {
    const item = `<qti-assessment-item identifier="_feb38420" title="Made up"><qti-response-declaration identifier="_partA" cardinality="single" base-type="identifier"/><qti-response-declaration identifier="_partB" cardinality="single" base-type="identifier"/><qti-item-body>${twoChoiceParts}</qti-item-body></qti-assessment-item>`;

    assert.deepStrictEqual(
      [
        needsComposite(item),
        questionRoute(choiceOf(twoChoiceParts), { fluency: false }),
        questionRoute(
          { ...servedOf("composite", {}, { "qti-prompt": twoChoiceParts }), rawXml: item },
          { fluency: false },
        ),
      ],
      [true, "composite", "composite"],
    );
  });
});
