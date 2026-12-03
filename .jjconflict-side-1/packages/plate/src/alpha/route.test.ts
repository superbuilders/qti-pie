/**
 * Alpha's question routing (`#plate/alpha/route.ts`) over synthetic served questions, each suite an
 * exhaustion of its box:
 *
 * - **Routes.** For every route, each served question the suite writes for it, one for every branch
 *   of the player's routing that reaches it: held to that route, as the player's question view
 *   draws it.
 * - **Read-aloud.** The read-aloud check run with {@link playedKinds} as its `played`, each of those
 *   questions the host's record of one item whose stem, cards of every kind and passage are all
 *   said, served with each way the serve may attach the passage and each read-aloud flag of the
 *   item: recorded, the item is refused exactly for the parts the suite writes, for that question,
 *   as its renderer leaving unplayed, for that passage as its renderer's passage controls leaving
 *   unplayed (in tabs, or a lone passage's title in the panel's header), and every part where the
 *   flag turns read-aloud off; unrecorded, those are unplayable and every other part is refused as
 *   unrecorded.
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
import type { CatalogInfoEntry, ReadAloudRefusal } from "#plate/alpha/read-aloud-recorded.ts";
import { readAloudRefusals } from "#plate/alpha/read-aloud-recorded.ts";
import type { QuestionRoute, ServedQuestion } from "#plate/alpha/route.ts";
import {
  EDULASTIC_FRACTION_EDITOR,
  EDULASTIC_HISTOGRAM,
  playedKinds,
  questionRoute,
  questionRoutes,
} from "#plate/alpha/route.ts";

/**
 * How long one case may run before the search names it hung.
 */
const caseHang = Duration.seconds(30);

/**
 * The cards of the read-aloud item ({@link saidItem}), each named by its kind: a choice
 * interaction's simple choice, a drop-down's option, a gap match's gap text and a match's
 * second-set choice.
 */
const cardParts = ["SimpleChoice", "InlineChoice", "GapText", "MatchChoice"] as const;

/**
 * The passage's two said parts, its title and its content.
 */
const passageParts = ["title", "content"] as const;

/**
 * A said part of the read-aloud item or its passage: its stem, one of {@link cardParts}, or one of
 * {@link passageParts}.
 */
type SaidPart = "stem" | (typeof cardParts)[number] | (typeof passageParts)[number];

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
   * The said parts of the read-aloud item that the player's renderer for the question plays no
   * recording for, read from the renderer (`src/components/questions/`), served with one titled
   * passage: a stem it is not handed the recording of, a card whose own recording it does not
   * play, and a passage it shows no passage controls (`PassagePlays`) for.
   */
  readonly unplayed: ReadonlyArray<SaidPart>;
}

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
 * Each served question the suite writes for a route: one for every branch of the player's routing
 * (`src/utils/test/interaction-route.ts`, `interactionRoute`, `question-route.ts`, `routeQuestion`,
 * and `src/components/questions/OrderInteraction.tsx`, `OrderInteraction`) that reaches it.
 */
const servedFor: Readonly<Record<QuestionRoute, Arr.NonEmptyReadonlyArray<Served>>> = {
  "box-plot": [
    {
      fluency: false,
      name: "a hotspot drawn as a box plot",
      question: servedOf("hotspot", { "data-graph-type": "boxPlot" }, {}),
      unplayed: cardParts,
    },
  ],
  composite: [
    {
      fluency: false,
      name: "a composite by its type",
      question: servedOf("composite", {}, {}),
      unplayed: [],
    },
    {
      fluency: false,
      name: "a multiple choice whose prompt holds a drop-down and a text entry",
      question: choiceOf(
        '<p>Made <qti-inline-choice-interaction response-identifier="A"></qti-inline-choice-interaction> up <qti-text-entry-interaction response-identifier="B"/></p>',
      ),
      unplayed: [],
    },
    {
      fluency: false,
      name: "an essay whose body holds a gap match and an order interaction",
      question: servedOf(
        "extended-text",
        {},
        { rawXml: "<qti-gap-match-interaction/><qti-order-interaction/>" },
      ),
      unplayed: [],
    },
    {
      fluency: false,
      name: "an Order whose class names a choices-container position and whose body holds a gap match too",
      question: servedOf(
        "order",
        { class: "qti-choices-top" },
        { rawXml: "<qti-order-interaction/><qti-gap-match-interaction/>" },
      ),
      unplayed: [],
    },
  ],
  "extended-text": [
    {
      fluency: false,
      name: "an essay, its body typed unknown and its item extended-text",
      question: {
        "qti-assessment-item-type": "extended-text",
        "qti-item-body": { "qti-prompt": "<p>Made up prompt</p>", type: "unknown" },
      },
      unplayed: cardParts,
    },
    {
      fluency: true,
      name: "an essay in a fluency test",
      question: servedOf("extended-text", {}, {}),
      unplayed: cardParts,
    },
  ],
  fluency: [
    {
      fluency: true,
      name: "a multiple choice in a fluency test",
      question: choiceOf("<p>Made up prompt</p>"),
      unplayed: ["stem", ...cardParts, ...passageParts],
    },
    {
      fluency: true,
      name: "a numeric entry in a fluency test",
      question: servedOf("numeric-entry", {}, {}),
      unplayed: ["stem", ...cardParts, ...passageParts],
    },
    {
      fluency: true,
      name: "an Order whose class names a choices-container position, in a fluency test",
      question: servedOf("order", { class: "qti-choices-top" }, {}),
      unplayed: ["stem", ...cardParts, ...passageParts],
    },
  ],
  "gap-match": [
    {
      fluency: false,
      name: "a gap match",
      question: servedOf("gap-match", {}, {}),
      unplayed: ["SimpleChoice", "InlineChoice", "MatchChoice"],
    },
  ],
  "graphic-gap-match": [
    {
      fluency: false,
      name: "a graphic gap match labelling no point",
      question: graphOf({ "data-graph-type": "axisLabels", "data-point-labels": "false" }),
      unplayed: cardParts,
    },
  ],
  "graphic-gap-match-lines": [
    {
      fluency: false,
      name: "a graphic gap match plotting lines",
      question: graphOf({ "data-graph-type": "quadrants", "data-plot-type": "line" }),
      unplayed: cardParts,
    },
  ],
  "graphic-gap-match-quadrants": [
    {
      fluency: false,
      name: "a graphic gap match on quadrants",
      question: graphOf({ "data-graph-type": "quadrants" }),
      unplayed: cardParts,
    },
  ],
  histogram: [
    {
      fluency: false,
      name: "the Edulastic histogram",
      question: pciOf(EDULASTIC_HISTOGRAM),
      unplayed: cardParts,
    },
  ],
  hotspot: [
    {
      fluency: false,
      name: "a standard hotspot, its element delivered",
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
      unplayed: [...cardParts, ...passageParts],
    },
  ],
  hottext: [
    {
      fluency: false,
      name: "a hottext",
      question: servedOf("hottext", {}, {}),
      unplayed: cardParts,
    },
  ],
  "inline-choice": [
    {
      fluency: false,
      name: "a drop-down",
      question: servedOf("inline-choice", {}, {}),
      unplayed: ["SimpleChoice", "GapText", "MatchChoice"],
    },
  ],
  match: [
    {
      fluency: false,
      name: "a match",
      question: servedOf("match", {}, {}),
      unplayed: ["SimpleChoice", "InlineChoice", "GapText"],
    },
  ],
  "multiple-choice": [
    {
      fluency: false,
      name: "a multiple choice",
      question: choiceOf("<p>Made up prompt</p>"),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "a multiple choice whose prompt holds two choice interactions, one kind",
      question: choiceOf(
        "<p><qti-choice-interaction></qti-choice-interaction><qti-choice-interaction></qti-choice-interaction></p>",
      ),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "a multiple choice whose body carries a hotspot, routed by its prompt alone",
      question: {
        "qti-assessment-item-type": "choice",
        "qti-item-body": {
          "qti-hotspot-interaction": { xml: "<qti-hotspot-interaction/>" },
          "qti-prompt": "<p>Made up prompt</p>",
          type: "choice",
        },
      },
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "a hotspot with neither a graph type nor its element",
      question: servedOf("hotspot", {}, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "a question of no type",
      question: { "qti-item-body": { "qti-prompt": "<p>Made up prompt</p>" } },
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "a question typed like an object's own property",
      question: servedOf("constructor", {}, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
  ],
  "number-line-labelled-points": [
    {
      fluency: false,
      name: "a number line with labelled points, its graph type the default",
      question: graphOf({ "data-point-labels": "true" }),
      unplayed: [...cardParts, ...passageParts],
    },
    {
      fluency: false,
      name: "a number line with labelled points, its graph type written empty",
      question: graphOf({ "data-graph-type": "", "data-point-labels": "true" }),
      unplayed: [...cardParts, ...passageParts],
    },
  ],
  "number-line-plot": [
    {
      fluency: false,
      name: "a hotspot drawn as a number line plot",
      question: servedOf("hotspot", { "data-graph-type": "numberLinePlot" }, {}),
      unplayed: cardParts,
    },
  ],
  "number-line-select-point": [
    {
      fluency: false,
      name: "a number line to select a point on, plotting lines",
      question: graphOf({ "data-graph-type": "selectPoint", "data-plot-type": "line" }),
      unplayed: [...cardParts, ...passageParts],
    },
  ],
  "numeric-entry": [
    {
      fluency: false,
      name: "a numeric entry",
      question: servedOf("numeric-entry", {}, {}),
      unplayed: cardParts,
    },
    {
      fluency: false,
      name: "a text entry",
      question: servedOf("text-entry", {}, {}),
      unplayed: cardParts,
    },
  ],
  order: [
    {
      fluency: false,
      name: "an Order of no class",
      question: servedOf("order", {}, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "an Order whose class names no choices-container position, one only beginning like one",
      question: servedOf("order", { class: "qti-choices-topmost qti-labels-decimal" }, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
    {
      fluency: false,
      name: "an Order whose class is written null",
      question: servedOf("order", { class: null }, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice"],
    },
  ],
  "order-slots": [
    {
      fluency: false,
      name: "an Order whose class names its choices container above its targets",
      question: servedOf("order", { class: "qti-choices-top" }, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice", ...passageParts],
    },
    {
      fluency: false,
      name: "an Order whose class names its choices container below, among classes spaced around",
      question: servedOf("order", { class: " qti-labels-none  qti-choices-bottom " }, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice", ...passageParts],
    },
    {
      fluency: false,
      name: "an Order whose class names its choices container to the left, after a tab",
      question: servedOf("order", { class: "qti-orientation-horizontal\tqti-choices-left" }, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice", ...passageParts],
    },
    {
      fluency: false,
      name: "an Order whose class names its choices container to the right, before a no-break space",
      question: servedOf("order", { class: "qti-choices-right\u00a0qti-labels-upper-alpha" }, {}),
      unplayed: ["InlineChoice", "GapText", "MatchChoice", ...passageParts],
    },
  ],
  "pci-frame": [
    {
      fluency: false,
      name: "a PCI under Alpha's namespace that the index lacks",
      question: pciOf("urn:fdc:alpha.school:2026:made-up"),
      unplayed: [...cardParts, ...passageParts],
    },
    {
      fluency: false,
      name: "a PCI of no namespace the player knows",
      question: pciOf("urn:fdc:example.test:made-up"),
      unplayed: [...cardParts, ...passageParts],
    },
    ...alphaPciModules.map((module): Served => ({
      fluency: false,
      name: `Alpha's PCI ${module.id}, which the index holds`,
      question: pciOf(module.typeIdentifier),
      unplayed: [...cardParts, ...passageParts],
    })),
  ],
  "portable-custom": [
    {
      fluency: false,
      name: "the Edulastic fraction editor",
      question: pciOf(EDULASTIC_FRACTION_EDITOR),
      unplayed: cardParts,
    },
  ],
  slider: [
    {
      fluency: false,
      name: "a slider",
      question: servedOf("slider", {}, {}),
      unplayed: cardParts,
    },
  ],
  upload: [
    {
      fluency: true,
      name: "an upload, in a fluency test",
      question: servedOf("upload", {}, {}),
      unplayed: [...cardParts, ...passageParts],
    },
    {
      fluency: false,
      name: "a numeric entry whose body carries an upload",
      question: servedOf("numeric-entry", {}, { "qti-upload-interaction": {} }),
      unplayed: [...cardParts, ...passageParts],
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
          box: "every route, and each served question the suite writes for it: one for every branch of the player's routing that reaches it, Alpha's PCIs one each",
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
 * A spoken card's catalog holding one recording.
 *
 * @param id - The catalog's id.
 * @returns The catalog.
 */
const catalogOf = (id: string): string =>
  `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry xml:lang="en"><qti-file-href mime-type="audio/mpeg">https://example.test/audio/${id}.mp3</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

/**
 * Each said card of the read-aloud item: its identifier, and its interaction given the card.
 */
const saidCards: ReadonlyArray<
  readonly [
    (typeof cardParts)[number],
    (card: (local: string, matched: boolean) => string) => string,
  ]
> = [
  [
    "SimpleChoice",
    (card) =>
      `<qti-choice-interaction response-identifier="R1" max-choices="1">${card("qti-simple-choice", false)}</qti-choice-interaction>`,
  ],
  [
    "InlineChoice",
    (card) =>
      `<p>Made <qti-inline-choice-interaction response-identifier="R2">${card("qti-inline-choice", false)}</qti-inline-choice-interaction> up.</p>`,
  ],
  [
    "GapText",
    (card) =>
      `<qti-gap-match-interaction response-identifier="R3" max-associations="1">${card("qti-gap-text", true)}<p>Made <qti-gap identifier="G"/> up.</p></qti-gap-match-interaction>`,
  ],
  [
    "MatchChoice",
    (card) =>
      `<qti-match-interaction response-identifier="R4" max-associations="1"><qti-simple-match-set><qti-simple-associable-choice identifier="F" match-max="1" data-qti-suppress-tts="all">Made up</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set>${card("qti-simple-associable-choice", true)}</qti-simple-match-set></qti-match-interaction>`,
  ],
];

/**
 * An item whose stem, cards of every kind and passage `S` are said, every part naming its catalog:
 * held, each with a recording, or none held.
 *
 * @param recorded - Whether its catalogs are held.
 * @returns The item.
 */
const saidItem = (recorded: boolean): string => {
  const body = saidCards
    .map(([identifier, wrap]) =>
      wrap(
        (local, matched) =>
          `<${local} identifier="${identifier}"${matched ? ' match-max="1"' : ""} data-catalog-idref="audio-${identifier}">Made up ${identifier}</${local}>`,
      ),
    )
    .join("");
  const catalogs = recorded
    ? ["audio-stem", ...saidCards.map(([identifier]) => `audio-${identifier}`)]
        .map(catalogOf)
        .join("")
    : "";
  return `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="Made up" adaptive="false" time-dependent="false"><qti-assessment-stimulus-ref identifier="S" href="s.xml"/><qti-item-body><p data-catalog-idref="audio-stem">Made up stem</p>${body}</qti-item-body><qti-catalog-info>${catalogs}</qti-catalog-info></qti-assessment-item>`;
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
 * The passage's `catalogInfo`: both parts recorded, or neither.
 *
 * @param recorded - Whether both are.
 * @returns The entries.
 */
const passageCatalogs = (recorded: boolean): ReadonlyArray<CatalogInfoEntry> =>
  recorded
    ? [
        { content: "https://example.test/audio/title.mp3", id: "tts-audio-title" },
        { content: "https://example.test/audio/content.mp3", id: "tts-audio-content" },
      ]
    : [];

/**
 * The test of the one item `i`.
 */
const saidTest =
  '<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="Made up"><qti-test-part identifier="p" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="s" title="S" visible="true"><qti-assessment-item-ref identifier="i" href="items/i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>';

/**
 * Every said part of the item and its passage.
 */
const saidParts: ReadonlyArray<SaidPart> = ["stem", ...cardParts, ...passageParts];

/**
 * The codes the read-aloud check refuses a said part of the item or its passage with.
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
 * What a case of the read-aloud box reaches: each code it is refused with, or nothing refused.
 */
const refusalSituations = ["nothing refused", ...refusedCodes] as const;

/**
 * One of {@link refusalSituations}.
 */
type RefusalSituation = (typeof refusalSituations)[number];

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
 * The refusals of the said item served as a question whose renderer leaves the parts unplayed, by
 * the read-aloud check's contract: each of those is unplayable, and each other part is refused as
 * unrecorded where its recordings are not held.
 *
 * @param unplayed - The said parts its renderer plays no recording for.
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
      stimuli: new Map([["S", { catalogInfo: passageCatalogs(recorded), xml: passage }]]),
      test: saidTest,
    },
    ({ host }) => playedKinds(host.question, { fluency: host.fluency }),
  ).map(keyOf);

describe("the read-aloud check, played as the route plays", () => {
  it.effect(
    "refuses exactly the parts the question's renderer leaves unplayed, and, unrecorded, every part it plays",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every served question of the routing box as the host's record of one item whose stem, a simple choice, a drop-down option, a gap text, a match's second-set choice and passage title and content are all said, with each way the suite serves its passage and each read-aloud flag, its recordings and its passage's held or none held",
            caseHang,
            coverage: requiredInSpace<RefusalSituation>(refusalSituations),
            generator: saidCase,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the read-aloud check's contract (read-aloud-recorded.ts readAloudRefusals): a said part of a kind `played` leaves out is part-unplayable, and a played part whose recording is not held is refused as unrecorded; the parts each served question's renderer leaves unplayed are read from AlphaTest's player's renderers (src/components/questions/), those each served passage leaves unplayed from its passage controls (PassagePlays.tsx, test-helpers.ts transformQTIQuestions, and the panel's header a lone passage's title is played in by MultipleChoiceStandard.tsx, CompositeItem.tsx, ExtendedTextInteraction.tsx, HottextInteraction.tsx, InlineChoiceInteraction.tsx and NumericEntry.tsx), and every part where the item's flag turns read-aloud off (tts-helpers.ts questionNarration)",
            },
            suite: "plate/alpha/route/read-aloud",
          },
          ({ narration, passage, recorded, route, served }, c) =>
            Effect.sync(() => {
              const expected = expectedOf(
                narration.off
                  ? saidParts
                  : [
                      ...served.unplayed,
                      ...(headerRoutes.has(route)
                        ? passage.unplayedInHeader
                        : passage.unplayedInTabs),
                    ],
                recorded,
              );
              c.noteAll(
                expected.length === 0
                  ? ["nothing refused"]
                  : expected.map((refusal): RefusalSituation => refusal.code),
              );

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
    "refuses a gap match its title as unplayable, and the cards no gap match plays, its content played",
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
            "part-unplayable i MatchChoice",
            "part-unplayable S title",
          ]),
        );
      }),
  );

  it.effect("refuses a slider its title as unplayable, and every card, its content played", () =>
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
          "part-unplayable i MatchChoice",
          "part-unplayable S title",
        ]),
      );
    }),
  );
});

describe("a passage titled empty whose heading is said, on a route titling a lone passage in its header", () => {
  it.effect(
    "plays a multiple choice its title, refusing only the cards no multiple choice plays",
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
            "part-unplayable i MatchChoice",
          ]),
        );
      }),
  );

  it.effect("plays a drop-down its title, refusing only the cards no drop-down plays", () =>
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
          "part-unplayable i MatchChoice",
        ]),
      );
    }),
  );
});
