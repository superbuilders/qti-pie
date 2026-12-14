/**
 * Which renderer AlphaTest's player draws a served question with, and which read-aloud controls
 * that renderer shows: the one routing both the player and AlphaTest's backend import, so the
 * backend's read-aloud check ({@link PartKind}, `played` of `#plate/alpha/read-aloud-recorded.ts`)
 * asks the player's own decision and never a copy of it.
 *
 * **What it reads.** A question as AlphaTest's serve delivers it to the player
 * ({@link ServedQuestion}): its item type, its item body, its passages and its metadata, as JSON
 * data. The route is decided by the interaction the serve parsed ({@link deliveredType}), never by
 * the item's title, by whether the test is a fluency test, and, for an Order, by its class
 * ({@link namesChoicesPosition}). What is played is the route's controls applied to the served
 * passages ({@link shownPassages}), with the body's labels where the serve delivers a body flow
 * ({@link playsBodyLabels}), and nothing where the item turns read-aloud off
 * ({@link narrationOff}).
 *
 * **What it answers.** {@link questionRoute} names the renderer; {@link routeControls} holds, for
 * every route, the part kinds that renderer plays a recording for and how it draws the passage
 * controls; {@link playedKinds} is the two composed with the served passages, the served body flow
 * and the item's own read-aloud flag, which is this module's to read. An item that writes no flag
 * inherits its attempt's read-aloud setting (its assignment's or test's), which a served question
 * does not carry: that gate is the host's. The table is a record over every route, so a route added
 * to {@link questionRoutes} does not compile until its controls are written.
 *
 * **Why a leaf.** It imports arkregex, types of the read-aloud check and body-flow's reader of an
 * item's shown body, itself a leaf, so AlphaTest's backend imports it from its path with none of
 * plate's dependencies installed (held by the lint's import rule for this file).
 *
 * @module
 */
import { regex } from "arkregex";
import { shownItemBody } from "#plate/alpha/body-flow.ts";
import { choicesPositions } from "#plate/alpha/read-aloud-recorded.ts";
import type { PartKind, ServedFragment } from "#plate/alpha/read-aloud-recorded.ts";

/**
 * Every renderer AlphaTest's player draws a question with: the name its question view switches on
 * for each, and `order-slots`, the board its `order` case draws an Order with whose class names a
 * choices-container position.
 */
export const questionRoutes = [
  "slider",
  "number-line-plot",
  "box-plot",
  "hotspot",
  "number-line-select-point",
  "graphic-gap-match-lines",
  "graphic-gap-match-quadrants",
  "number-line-labelled-points",
  "graphic-gap-match",
  "histogram",
  "pci-frame",
  "portable-custom",
  "upload",
  "fluency",
  "composite",
  "numeric-entry",
  "hottext",
  "extended-text",
  "inline-choice",
  "gap-match",
  "match",
  "order",
  "order-slots",
  "multiple-choice",
] as const;

/**
 * One of {@link questionRoutes}.
 */
export type QuestionRoute = (typeof questionRoutes)[number];

/**
 * A question as AlphaTest's serve delivers it to the player: JSON data, of which routing reads the
 * item's type and its item body (the body's `type`, `attributes`, `qti-prompt` and the
 * interactions the serve writes under their element names), and what is played reads its passages
 * and its metadata too. The composite test reads every field, the question written as JSON as the
 * player writes it, so a caller passes the question whole, as delivered.
 */
export interface ServedQuestion {
  /**
   * The item's type as the serve parsed it, such as `extended-text`.
   */
  readonly "qti-assessment-item-type"?: unknown;
  /**
   * The item body as the serve delivers it.
   */
  readonly "qti-item-body"?: unknown;
  /**
   * The passages the serve attaches: a list of them, or one, each with its `title` and
   * `qti-stimulus-body`.
   */
  readonly "qti-assessment-stimulus-ref"?: unknown;
  /**
   * The item's metadata, whose `tts` turns read-aloud on or off for the item.
   */
  readonly metadata?: unknown;
  /**
   * The item's markup, where the serve sends it (the builder's and the preview's do; the student
   * serve sends none), from which the player may rebuild a composite's body
   * ({@link rebuiltFromXml}).
   */
  readonly rawXml?: unknown;
}

/**
 * How a renderer draws the passage controls for the passages a question shows
 * ({@link shownPassages}), as AlphaTest's player's renderers draw them:
 *
 * - `none`: no passage controls. The renderer is handed no passage, or draws a passage's text with
 *   none.
 * - `tabs`: each shown passage's controls in its own panel (`PassagePlays`,
 *   `src/components/questions/PassagePlays.tsx`, drawn with `title`): its content's, and its
 *   title's where its served title has text past white space (`passage.title?.trim()`).
 * - `header`: a lone shown passage's title control in the passage panel's header, drawn whatever its
 *   title's text (`passage.length === 1 && passage[0].tts?.title`), and its content's below; two or
 *   more shown passages as `tabs` draws them.
 */
export type PassageDrawing = "none" | "tabs" | "header";

/**
 * The part kinds a renderer plays a recording for, a passage's apart, and how it draws the passage
 * controls.
 */
export interface Controls {
  /**
   * The stem, the card kinds and the label kinds it plays a recording for, whether or not the serve
   * delivers a body flow. A body label is played by the flow and not the renderer
   * ({@link playsBodyLabels}).
   */
  readonly kinds: ReadonlyArray<
    Exclude<PartKind, "passage-title" | "passage-content" | "body-label">
  >;
  /**
   * How it draws the passage controls for the passages the serve attaches: what they play is
   * {@link playedKinds}'s, by the passages.
   */
  readonly passage: PassageDrawing;
}

/**
 * The controls every renderer shows, by route: what AlphaTest's player renders for each case of its
 * question view (`src/components/QuestionContent.tsx`, `renderQuestion`), each entry naming the
 * component that draws it. A stem is played wherever the renderer is handed the question's stem
 * recording; a card kind wherever it plays a choice's own recording; a label kind wherever it draws
 * a play control beside each label of that kind (`src/components/questions/SpokenControls.tsx`);
 * `passage` is how it draws the passage controls with the stimulus ({@link PassageDrawing}), the
 * same on every page but for OrderInteraction's. No renderer plays an associate interaction's
 * choices or an `interaction-label`. Where the serve delivers a body flow, the view draws every
 * renderer inside ItemBodyFlow (`src/components/questions/ItemBodyFlow.tsx`), which plays the
 * stem's parts and every body label in the body before, around and after the interaction, and no
 * card or passage (OrderSlots draws the body after it itself, with the flow's recordings, and
 * NumericEntry the blocks holding its boxes): it adds the stem, which every renderer but the
 * fluency drill plays already, and the body labels, which {@link playsBodyLabels} reads from the
 * flow.
 */
export const routeControls: Readonly<Record<QuestionRoute, Controls>> = {
  /**
   * Components/questions/BoxPlotInteraction.tsx: the stem, and the passage beside it in tabs.
   */
  "box-plot": { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/CompositeItem.tsx: the stem, each interaction's cards beside the flow
   * (simple choices, gap texts, a match's cards in both its sets, a drop-down's options as
   * InlineChoice speaks them), and the passage: a lone one's title in the panel's header, two or
   * more in tabs. It draws no label's control.
   */
  composite: {
    kinds: ["stem", "simple-choice", "gap-text", "associable-choice", "inline-choice"],
    passage: "header",
  },
  /**
   * Components/questions/ExtendedTextInteraction.tsx: the stem above the essay box, and the
   * passage: a lone one's title in the panel's header, two or more in tabs.
   */
  "extended-text": { kinds: ["stem"], passage: "header" },
  /**
   * Components/questions/FluencyInteraction.tsx: handed no recording, so it plays no part. Where
   * the serve delivers a body flow, ItemBodyFlow plays the body labels around the drill
   * ({@link playsBodyLabels}), and the stem where the flow says it; this table does not read the
   * flow's stem, so a fluency question's said stem is refused even then: a refusal the player may
   * not need, never a pass it does not earn.
   */
  fluency: { kinds: [], passage: "none" },
  /**
   * Components/questions/drag-and-drop-route.tsx (GapMatchRoute: GapMatchInteraction, or
   * AuthoredGapMatchInteraction in a body flow): the stem, each gap text's card, a control beside
   * each label of the gap content outside its prompt, and the passage in tabs. Its header's title
   * control is drawn for a passage that is not a list, which the player never hands it
   * (`src/utils/test/test-helpers.ts`, `transformQTIQuestions`, hands a renderer a list of passages
   * or a passage's text).
   */
  "gap-match": { kinds: ["stem", "gap-text", "gap-label"], passage: "tabs" },
  /**
   * Components/questions/GraphicGapMatchInteraction.tsx: the stem and the passage in tabs; its
   * labels are drawn, not played.
   */
  "graphic-gap-match": { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/GraphicGapMatchLines.tsx: the stem and the passage in tabs.
   */
  "graphic-gap-match-lines": { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/GraphicGapMatchQuadrants.tsx: the stem and the passage in tabs.
   */
  "graphic-gap-match-quadrants": { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/Histogram.tsx (the Edulastic histogram): the stem and the passage in tabs.
   */
  histogram: { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/StandardHotspotInteraction.tsx: the stem; it is handed no passage.
   */
  hotspot: { kinds: ["stem"], passage: "none" },
  /**
   * Components/questions/HottextInteraction.tsx: the stem, its hottexts said within it, and the
   * passage: a lone one's title in the panel's header, two or more in tabs.
   */
  hottext: { kinds: ["stem"], passage: "header" },
  /**
   * Components/questions/InlineChoiceInteraction.tsx: the stem, each option's card as it speaks
   * them, and the passage: a lone one's title in the panel's header, two or more in tabs.
   */
  "inline-choice": { kinds: ["stem", "inline-choice"], passage: "header" },
  /**
   * Components/questions/drag-and-drop-route.tsx (MatchRoute: MatchInteraction, or
   * AuthoredMatchInteraction in a body flow): the stem, the cards of both sets, and the passage in
   * tabs. Its header's title control is drawn for a passage that is not a list, which the player
   * never hands it.
   */
  match: { kinds: ["stem", "associable-choice"], passage: "tabs" },
  /**
   * Components/questions/MultipleChoiceStandard.tsx: the stem, each option's card, and the
   * passage: a lone one's title in the panel's header, two or more in tabs.
   */
  "multiple-choice": { kinds: ["stem", "simple-choice"], passage: "header" },
  /**
   * Components/questions/NumberLineLabelledPoints.tsx: the stem; it draws the passage's text with
   * no passage controls.
   */
  "number-line-labelled-points": { kinds: ["stem"], passage: "none" },
  /**
   * Components/questions/GraphicHotspotInteraction.tsx: the stem and the passage in tabs.
   */
  "number-line-plot": { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/NumberLineSelectPoint.tsx: the stem; it draws the passage's text with no
   * passage controls.
   */
  "number-line-select-point": { kinds: ["stem"], passage: "none" },
  /**
   * Components/questions/NumericEntry.tsx: the stem (its spoken controls are the stem's parts in
   * the body flow, and the labels of the blocks holding its boxes where the flow is `inline`), and
   * the passage: a lone one's title in the panel's header, two or more in tabs.
   */
  "numeric-entry": { kinds: ["stem"], passage: "header" },
  /**
   * Components/questions/OrderInteraction.tsx (OrderList, the reorderable list): the stem, each
   * choice's card, and the passage. On a narrow page (`useMobileView`'s `isMobile`) it draws each
   * passage under its heading with PassagePlays, as `tabs` draws; on a wide one a lone passage's
   * title in the panel's header, as `header` draws. A served question names no page, so it is
   * `tabs`, which plays less: on a wide page a lone passage's title without text is refused, a
   * refusal the player may not need, never a pass it does not earn.
   */
  order: { kinds: ["stem", "simple-choice"], passage: "tabs" },
  /**
   * Components/questions/OrderSlots.tsx (choices and targets): the stem and each choice's card; it
   * is handed the passage and draws none.
   */
  "order-slots": { kinds: ["stem", "simple-choice"], passage: "none" },
  /**
   * Components/questions/PciFrameInteraction.tsx: the stem; it is handed no passage.
   */
  "pci-frame": { kinds: ["stem"], passage: "none" },
  /**
   * Components/questions/PortableCustomInteraction.tsx (the Edulastic fraction editor): the stem
   * and the passage in tabs.
   */
  "portable-custom": { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/SliderInteraction.tsx: the stem and the passage in tabs.
   */
  slider: { kinds: ["stem"], passage: "tabs" },
  /**
   * Components/questions/UploadInteraction.tsx: the stem; the passage it shows is the reading's
   * prompt text, with no passage controls.
   */
  upload: { kinds: ["stem"], passage: "none" },
};

/**
 * The player's title for each delivered type: its own name for the interaction, never the item's
 * title. A Map, so a type named like an object's own property has no title.
 */
const titlesOfTypes: ReadonlyMap<string, string> = new Map([
  ["numeric-entry", "Numeric Entry"],
  ["text-entry", "Numeric Entry"],
  ["hottext", "Token highlight"],
  ["extended-text", "Essay"],
  ["inline-choice", "Cloze with Drop Down"],
  ["gap-match", "Gap Match"],
  ["match", "Match Interaction"],
  ["order", "Order Interaction"],
  ["composite", "Composite"],
  ["graphic-gap-match", "Number Line"],
  ["hotspot", "Line Plot"],
  ["slider", "Slider"],
  ["upload", "Upload Interaction"],
  ["portable-custom", "Portable Custom Interaction"],
]);

/**
 * The player's title for a question of a type without a title of its own, shown as multiple
 * choice: its prompt, with whatever choices the serve sent.
 */
export const MULTIPLE_CHOICE_TITLE = "Multiple Choice - Standard";

/**
 * The element a standard Hotspot's item body carries it under.
 */
export const HOTSPOT_ELEMENT = "qti-hotspot-interaction";

/**
 * The type identifier of the Edulastic histogram PCI, which the player draws itself.
 */
export const EDULASTIC_HISTOGRAM = "urn:fdc:edulastic.com:2024:pci:histogram";

/**
 * The type identifier of the Edulastic fraction editor PCI, which the player draws itself.
 */
export const EDULASTIC_FRACTION_EDITOR = "urn:fdc:edulastic.com:2024:pci:fractionEditor";

/**
 * The namespace of Alpha's PCI type identifiers, every one of which the serve delivers to the frame
 * host.
 */
const alphaNamespace = "urn:fdc:alpha.school:";

/**
 * The white space the player splits an Order's class at: JavaScript's `\s`, as it writes it.
 */
const classSeparator = regex("\\s+");

/**
 * An interaction element's start tag the serve writes into a question, its kind and its attributes
 * captured: the kinds a composite is made of. It reads the start tag alone (`<qti-…-interaction`),
 * never an end tag or a field's name, so each element is read once in each copy of the markup. It
 * is `regex.as`, as arkregex's type of its alternation is one TypeScript instantiates without end.
 */
const interactionTags = regex.as(
  "<qti-(choice|inline-choice|text-entry|gap-match|order|match|hottext)-interaction\\b([^>]*)>",
  "g",
);

/**
 * An interaction's `response-identifier` among a start tag's attributes, its value captured, quoted
 * either way and read in the markup as written or as JSON writes it (each quote escaped). It stands
 * after white space, so no other attribute ending in the name (`data-response-identifier`) is read
 * as it.
 */
const responseIdentifier = regex.as(
  "(?:^|\\s)response-identifier\\s*=\\s*\\\\?([\"'])(.*?)\\\\?\\1",
);

/**
 * The kinds of interaction whose own renderer draws any number of them, each in its place in the
 * prompt: NumericEntry every text entry, InlineChoiceInteraction every drop-down. An item of one of
 * these kinds alone is drawn by that renderer, however many it holds; every other kind's renderer
 * draws exactly one interaction.
 */
const manyDrawnKinds: ReadonlySet<string> = new Set(["text-entry", "inline-choice"]);

/**
 * A field of a JSON value, or `undefined` where the value is not an object or has no such field.
 *
 * @param value - The value.
 * @param key - The field's name.
 * @returns The field.
 */
const fieldOf = (value: unknown, key: string): unknown =>
  typeof value === "object" && value !== null
    ? Object.getOwnPropertyDescriptor(value, key)?.value
    : undefined;

/**
 * Whether a JSON field is truthy as the player reads it: present and none of JSON's falsy values
 * (`null`, `false`, `0`, `""`).
 *
 * @param value - The field.
 * @returns Whether it is.
 */
const truthy = (value: unknown): boolean =>
  !(value === undefined || value === null || value === false || value === 0 || value === "");

/**
 * A JSON field as the player reads it with `||`: the fallback where the field is not
 * {@link truthy}, the field otherwise.
 *
 * @param value - The field.
 * @param fallback - What the player reads in its place.
 * @returns The field as read.
 */
const writtenOr = (value: unknown, fallback: string): unknown => (truthy(value) ? value : fallback);

/**
 * Read the interaction the serve parsed a question as: its item body's `type`, else the item's own
 * type (an essay's body is typed `unknown`, its item `extended-text`), else `unknown`. Never its
 * title.
 *
 * @param question - The served question.
 * @returns The delivered type.
 */
export const deliveredType = (question: ServedQuestion): string => {
  const body = fieldOf(question["qti-item-body"], "type");
  if (typeof body === "string" && body !== "" && body !== "unknown") {
    return body;
  }
  const item = question["qti-assessment-item-type"];
  return typeof item === "string" && item !== "" ? item : "unknown";
};

/**
 * Name the player's title for a delivered type; a type without one is shown as multiple choice.
 *
 * @param type - The delivered type.
 * @returns The title.
 */
export const titleOfType = (type: string): string =>
  titlesOfTypes.get(type) ?? MULTIPLE_CHOICE_TITLE;

/**
 * Whether the interactions a text names need a composite, the one renderer that draws each part of
 * an item in its place and posts a value for each ({@link interactionTags}): two or more
 * interactions, unless they are all of one kind whose own renderer draws any number of them
 * ({@link manyDrawnKinds}). Two choice interactions are a composite as a choice and a drop-down
 * are: no single-interaction renderer can draw both parts or post both values.
 *
 * An interaction is counted by its `response-identifier`, which names the one response variable it
 * is bound to, bound to no other interaction ("Each response variable declared may be bound to one
 * and only one interaction", QTI 3.0.1 section 2.2.2.2), so markup a question carries twice (a
 * numeric entry's prompt and its flow's `inline`, a prompt and the item's `rawXml`) counts each
 * interaction once. Interactions that write none are told apart by their kind alone.
 *
 * @param text - The question as JSON, or a multiple choice's prompt.
 * @returns Whether they do.
 */
export const needsComposite = (text: string): boolean => {
  const interactions = new Map(
    [...text.matchAll(interactionTags)].flatMap(([, kind, attributes]) =>
      kind === undefined
        ? []
        : [[attributes?.match(responseIdentifier)?.[2] ?? `#${kind}`, kind] as const],
    ),
  );
  const [kind, ...others] = new Set(interactions.values());
  return (
    interactions.size >= 2 &&
    !(others.length === 0 && kind !== undefined && manyDrawnKinds.has(kind))
  );
};

/**
 * Whether a PCI is drawn in the player's frame host: its identifier stands under Alpha's namespace,
 * as every module of Alpha's PCI index does (`#plate/alpha/pci-modules.ts`, each typed
 * `urn:fdc:alpha.school:2026:<id>`), and one the index lacks is refused there, the host showing
 * that the question cannot be shown.
 *
 * @param typeIdentifier - The interaction's `custom-interaction-type-identifier`, as written.
 * @returns Whether the frame host draws it.
 */
export const isFramedPci = (typeIdentifier: string): boolean =>
  typeIdentifier.startsWith(alphaNamespace);

/**
 * Whether an Order's class names a choices-container position, so the player draws it as choices
 * and targets (`src/components/questions/OrderInteraction.tsx`, `OrderInteraction`): a token of it,
 * split at white space as the player splits it (`src/utils/order-slots.ts`, `choicesPosition`), is
 * one of {@link choicesPositions}. A class that is not a string names none; the serve writes it as
 * the string on the Order's root.
 *
 * @param classes - The item body's `class` attribute, as delivered.
 * @returns Whether it does.
 */
export const namesChoicesPosition = (classes: unknown): boolean =>
  typeof classes === "string" &&
  classes.split(classSeparator).some((token) => choicesPositions.has(token));

/**
 * Whether a question's item body carries a standard Hotspot: an `HOTSPOT_ELEMENT` field whose
 * `xml` is a string, which the serve sends for no other item.
 *
 * @param question - The served question.
 * @returns Whether it does.
 */
export const carriesHotspot = (question: ServedQuestion): boolean =>
  typeof fieldOf(fieldOf(question["qti-item-body"], HOTSPOT_ELEMENT), "xml") === "string";

/**
 * Name the renderer of a PCI by its type identifier: the frame host for Alpha's modules, the
 * player's own editor for the two Edulastic ones, and the frame host, which refuses it, for any
 * other. An identifier that is not a string names no module, so it goes to the frame host too.
 *
 * @param attributes - The item body's attributes.
 * @returns The route.
 */
const pciRoute = (attributes: unknown): QuestionRoute => {
  const identifier = fieldOf(attributes, "custom-interaction-type-identifier");
  const named = typeof identifier === "string" ? identifier : "";
  return isFramedPci(named)
    ? "pci-frame"
    : named === EDULASTIC_HISTOGRAM
      ? "histogram"
      : named === EDULASTIC_FRACTION_EDITOR
        ? "portable-custom"
        : "pci-frame";
};

/**
 * How the player's question view titles a served question, read once for its route and its
 * rebuild: untitled, shown as multiple choice and handed on as its prompt; or titled by its
 * delivered type and handed on as the whole question in JSON, with whether the interactions that
 * JSON names need a composite ({@link needsComposite}).
 */
type Titling =
  | { readonly titled: false }
  | { readonly titled: true; readonly delivered: string; readonly composite: boolean };

/**
 * Read how a served question is titled ({@link Titling}): the whole question is written as JSON
 * once, and only for a titled one.
 *
 * @param question - The served question.
 * @returns Its titling.
 */
const titlingOf = (question: ServedQuestion): Titling => {
  const delivered = deliveredType(question);
  return titleOfType(delivered) === MULTIPLE_CHOICE_TITLE
    ? { titled: false }
    : { composite: needsComposite(JSON.stringify(question)), delivered, titled: true };
};

/**
 * Name the renderer of a question shown under its type's title, the whole question its content.
 *
 * @param question - The served question.
 * @param titling - Its titling: its delivered type and whether its content is a composite's.
 * @param fluency - Whether its test is a fluency test.
 * @returns The route.
 */
const titledRoute = (
  question: ServedQuestion,
  { composite, delivered }: Extract<Titling, { readonly titled: true }>,
  fluency: boolean,
): QuestionRoute => {
  const body = question["qti-item-body"];
  const attributes = fieldOf(body, "attributes");

  if (delivered === "slider") {
    return "slider";
  }
  if (delivered === "hotspot") {
    const graph = fieldOf(attributes, "data-graph-type");
    if (graph === "numberLinePlot") {
      return "number-line-plot";
    }
    if (graph === "boxPlot") {
      return "box-plot";
    }
  }
  if (carriesHotspot(question)) {
    return "hotspot";
  }
  if (delivered === "graphic-gap-match") {
    const graph = writtenOr(fieldOf(attributes, "data-graph-type"), "axisLabels");
    return graph === "selectPoint"
      ? "number-line-select-point"
      : fieldOf(attributes, "data-plot-type") === "line"
        ? "graphic-gap-match-lines"
        : graph === "quadrants"
          ? "graphic-gap-match-quadrants"
          : graph === "axisLabels" && fieldOf(attributes, "data-point-labels") === "true"
            ? "number-line-labelled-points"
            : "graphic-gap-match";
  }
  if (delivered === "portable-custom") {
    return pciRoute(attributes);
  }
  if (delivered === "upload" || fieldOf(body, "qti-upload-interaction") !== undefined) {
    return "upload";
  }
  if (delivered === "extended-text" && !composite) {
    return "extended-text";
  }
  if (fluency) {
    return "fluency";
  }
  if (composite || delivered === "composite") {
    return "composite";
  }
  if (delivered === "numeric-entry" || delivered === "text-entry") {
    return "numeric-entry";
  }
  if (delivered === "order") {
    return namesChoicesPosition(fieldOf(attributes, "class")) ? "order-slots" : "order";
  }
  return delivered === "hottext" ||
    delivered === "inline-choice" ||
    delivered === "gap-match" ||
    delivered === "match"
    ? delivered
    : "multiple-choice";
};

/**
 * Name the renderer AlphaTest's player draws a served question with, as its question view decides
 * (`src/utils/test/question-route.ts`, `routeQuestion`, over `questionTitleAndContent`'s title and
 * content). A question of a type without a title is shown as multiple choice and routed by its
 * prompt alone: a fluency drill in a fluency test, a composite where the interactions its prompt
 * names need one ({@link needsComposite}), else multiple choice. Every other question is routed by
 * its delivered type and its item body, the whole question as JSON its content; an Order whose
 * class names a choices-container position ({@link namesChoicesPosition}) is drawn as choices and
 * targets, `order-slots`.
 *
 * The player reads a multiple choice's prompt as a question again where it parses as JSON; this
 * reads the served question as data, and routes a prompt holding a JSON object of a question's
 * fields as the multiple choice it was served as. A prompt that is not a string names no
 * interaction.
 *
 * @param question - The served question.
 * @param options - How it is served.
 * @param options.fluency - Whether its test is a fluency test.
 * @returns The route.
 */
export const questionRoute = (
  question: ServedQuestion,
  options: { readonly fluency: boolean },
): QuestionRoute => routeOf(question, titlingOf(question), options.fluency);

/**
 * {@link questionRoute}, its titling read.
 *
 * @param question - The served question.
 * @param titling - Its titling.
 * @param fluency - Whether its test is a fluency test.
 * @returns The route.
 */
const routeOf = (question: ServedQuestion, titling: Titling, fluency: boolean): QuestionRoute => {
  if (titling.titled) {
    return titledRoute(question, titling, fluency);
  }
  const prompt = fieldOf(question["qti-item-body"], "qti-prompt");
  return fluency
    ? "fluency"
    : typeof prompt === "string" && needsComposite(prompt)
      ? "composite"
      : "multiple-choice";
};

/**
 * The passages the player shows a served question with, as it reads them from the question's
 * `qti-assessment-stimulus-ref` (`src/utils/test/test-helpers.ts`, `transformQTIQuestions`): each
 * of a list, or the one passage an object with an `identifier` and a `qti-stimulus-body` is.
 * Anything else the player shows as text with no passage controls, or not at all, so it shows
 * none.
 *
 * @param question - The served question.
 * @returns The passages, each as served.
 */
export const shownPassages = (question: ServedQuestion): ReadonlyArray<unknown> => {
  const served = question["qti-assessment-stimulus-ref"];
  if (Array.isArray(served)) {
    return served;
  }
  return truthy(fieldOf(served, "identifier")) && fieldOf(served, "qti-stimulus-body") !== undefined
    ? [served]
    : [];
};

/**
 * Whether a shown passage's served `title` has text past white space, as PassagePlays asks before
 * it draws the passage's title control (`src/components/questions/PassagePlays.tsx`,
 * `passage.title?.trim()`).
 *
 * @param passage - The passage, as served.
 * @returns Whether it does.
 */
const titledPassage = (passage: unknown): boolean => {
  const title = fieldOf(passage, "title");
  return typeof title === "string" && title.trim() !== "";
};

/**
 * Whether a renderer drawing the passage controls so plays a passage's title for the passages a
 * question shows (at least one), named for the question and not each passage: as
 * {@link PassageDrawing} draws them, `tabs` where every shown passage is titled
 * ({@link titledPassage}), `header` for a lone one whatever its title and as `tabs` for more, and
 * `none` never. Beside an untitled passage a titled one's title is refused too: a refusal the
 * player may not need, never a pass it does not earn.
 *
 * @param drawing - How the renderer draws the passage controls.
 * @param passages - The shown passages.
 * @returns Whether it does.
 */
const playsTitle = (drawing: PassageDrawing, passages: ReadonlyArray<unknown>): boolean => {
  switch (drawing) {
    case "none": {
      return false;
    }
    case "tabs": {
      return passages.every(titledPassage);
    }
    case "header": {
      return passages.length === 1 || passages.every(titledPassage);
    }
  }
};

/**
 * Whether a served question turns read-aloud off: its `metadata.tts` is written and not
 * {@link truthy}, as the player reads `metadata.tts ?? enabled` (`src/utils/tts-helpers.ts`,
 * `questionNarration` and `resolveItemTts`), so its renderer is handed no stem recording and shows
 * no card, label or passage control. An absent or `null` flag leaves the setting the attempt
 * inherits (its assignment's or test's), which the question does not carry, so the host gates it.
 *
 * @param question - The served question.
 * @returns Whether it does.
 */
export const narrationOff = (question: ServedQuestion): boolean => {
  const flag = fieldOf(question.metadata, "tts");
  return flag !== undefined && flag !== null && !truthy(flag);
};

/**
 * Whether the player plays the labels of a served question's body, outside every interaction and
 * prompt: its item body carries a `body-flow` of its own that is an object and not a list, so the
 * view draws its renderer inside ItemBodyFlow, which draws a play control beside each label of the
 * body before, around and after the interaction (`src/components/questions/SpokenHtml.tsx`); and,
 * where the flow's `inline` holds text (the blocks holding a body's text entries, which the
 * renderer draws and ItemBodyFlow does not), the route is `numeric-entry`, whose NumericEntry draws
 * those blocks with their labels' controls. A flow whose `inline` another route draws plays none of
 * the body's labels here, as a body label of those blocks is not told from one around them: a
 * refusal the player may not need, never a pass it does not earn. A flow the player refuses
 * (`deliveredBodyFlow` of `#plate/alpha/body-flow.ts`, a part that is not a string, say) opens no
 * test (`src/utils/test/test-helpers.ts`, `UnreadableQuestionError`), so it shows no label
 * unplayed.
 *
 * @param question - The served question.
 * @param route - Its route ({@link questionRoute}).
 * @returns Whether it does.
 */
export const playsBodyLabels = (question: ServedQuestion, route: QuestionRoute): boolean => {
  const flow = fieldOf(question["qti-item-body"], "body-flow");
  if (typeof flow !== "object" || flow === null || Array.isArray(flow)) {
    return false;
  }
  const inline = fieldOf(flow, "inline");
  return typeof inline !== "string" || inline === "" || route === "numeric-entry";
};

/**
 * Name the part kinds AlphaTest's player plays a recording for in a served question: none where
 * the item turns read-aloud off ({@link narrationOff}); else its route's controls
 * ({@link routeControls}), with the body's labels where it plays them ({@link playsBodyLabels}),
 * and, where the route draws passage controls and the question shows a passage
 * ({@link shownPassages}), a passage's content, and its title where the route's drawing plays it
 * for the shown passages ({@link PassageDrawing}). It is the read-aloud check's `played` for an
 * attempt with read-aloud on; where the item writes no flag and its attempt inherits read-aloud
 * off, the player plays nothing, a gate the host owns.
 *
 * @param question - The served question.
 * @param options - How it is served.
 * @param options.fluency - Whether its test is a fluency test.
 * @returns The part kinds.
 */
export const playedKinds = (
  question: ServedQuestion,
  options: { readonly fluency: boolean },
): ReadonlySet<PartKind> => {
  if (narrationOff(question)) {
    return new Set<PartKind>();
  }
  const route = questionRoute(question, options);
  const controls = routeControls[route];
  const labels: ReadonlyArray<PartKind> = playsBodyLabels(question, route) ? ["body-label"] : [];
  const passages = controls.passage === "none" ? [] : shownPassages(question);
  const content: ReadonlyArray<PartKind> = passages.length > 0 ? ["passage-content"] : [];
  const title: ReadonlyArray<PartKind> =
    passages.length > 0 && playsTitle(controls.passage, passages) ? ["passage-title"] : [];
  return new Set<PartKind>([...controls.kinds, ...labels, ...content, ...title]);
};

/**
 * The served lists of cards whose `content` the player draws, each with the interaction its cards
 * stand in: a choice's options, a gap match's gap texts, and a match's two sets.
 */
const cardLists = [
  ["qti-simple-choice", "qti-choice-interaction"],
  ["qti-gap-text", "qti-gap-match-interaction"],
  ["qti-simple-match-set-1", "qti-match-interaction"],
  ["qti-simple-match-set-2", "qti-match-interaction"],
] as const;

/**
 * The parts of a body flow the player draws, in order.
 */
const flowParts = ["before", "inline", "holder", "after"] as const;

/**
 * The delivered interaction elements whose `xml` the player draws.
 */
const deliveredElements = ["qti-hotspot-interaction", "qti-portable-custom-interaction"] as const;

/**
 * Where a served fragment comes from: the served question's own property path to the string it is,
 * a closed union. Under its `qti-item-body`: its `qti-prompt`, its `gap-content`, a card's
 * `content` (the served list's own name, the card's index within that list, never one counted
 * across lists, then `content`), a body flow's part (`body-flow`, the part), a delivered element's
 * `xml` (the element's name, `xml`) or its `prompt-upload-interaction`; or, on the question itself,
 * a served passage's `qti-stimulus-body` (under `qti-assessment-stimulus-ref`, by its index where
 * the serve writes a list of passages) or its `rawXml`. Reading the path on the served question
 * gives the fragment's markup exactly.
 */
export type FragmentSource =
  | readonly ["qti-item-body", "qti-prompt"]
  | readonly ["qti-item-body", "gap-content"]
  | readonly ["qti-item-body", (typeof cardLists)[number][0], number, "content"]
  | readonly ["qti-item-body", "body-flow", (typeof flowParts)[number]]
  | readonly ["qti-item-body", (typeof deliveredElements)[number], "xml"]
  | readonly ["qti-item-body", "prompt-upload-interaction"]
  | readonly ["qti-assessment-stimulus-ref", number, "qti-stimulus-body"]
  | readonly ["qti-assessment-stimulus-ref", "qti-stimulus-body"]
  | readonly ["rawXml"];

/**
 * A served fragment and the field it comes from.
 */
export interface SourcedFragment extends ServedFragment {
  /**
   * The served field it comes from.
   */
  readonly source: FragmentSource;
}

/**
 * An interaction's start tag, in a served prompt: a prompt holding one is the body the serve
 * delivers as its prompt (a text entry's, a drop-down's, a composite's), standing in the body.
 */
const interactionTag = regex("<qti-[a-z-]+-interaction[\\t\\n\\r />]");

/**
 * The routes whose renderer draws the question's content as the player's question view hands it
 * on: CompositeItem, InlineChoiceInteraction, FluencyInteraction and NumericEntry
 * (QuestionContent.tsx, its `parsedContent`), the content a composite's rebuilt body replaces.
 */
const contentRoutes: ReadonlySet<QuestionRoute> = new Set<QuestionRoute>([
  "composite",
  "inline-choice",
  "fluency",
  "numeric-entry",
]);

/**
 * The routes whose renderer is handed the question's served prompt as its content where the prompt
 * is a non-empty string (QuestionContent.tsx).
 */
const promptRoutes: ReadonlySet<QuestionRoute> = new Set<QuestionRoute>([
  "composite",
  "inline-choice",
]);

/**
 * Whether the player draws a served question from its item's markup in place of its served content,
 * as AlphaTest's player's question view decides it (`src/components/QuestionContent.tsx`). Every
 * one of these must hold:
 *
 * - The view has the question as data. It reads its content with `parseQuestionContent`
 *   (QuestionContent.tsx:286, `src/utils/test/interaction-route.ts`:49-63), which is the question
 *   only where the content parses as JSON. A question shown under its type's own title is handed on
 *   as the whole question in JSON; one shown under the multiple-choice title is handed on as its
 *   prompt itself (`src/utils/test/test-helpers.ts`:207, `questionTitleAndContent`), so the parse
 *   fails, there is no question data and nothing is rebuilt. This reads the served question as
 *   data, so it states that condition as the title: its delivered type ({@link deliveredType}) has
 *   a title ({@link titleOfType}). A prompt holding a JSON object of a question's fields is read as
 *   the multiple choice it was served as, as {@link questionRoute} reads it.
 * - It asks to be drawn as a composite (QuestionContent.tsx:301): the interactions its content names
 *   need one ({@link needsComposite}), or its `qti-assessment-item-type` is `composite`.
 * - Its `rawXml` is a string (QuestionContent.tsx:303).
 * - That string's shown item body, trimmed, is not empty (QuestionContent.tsx:304-305,
 *   `extractCompositeItemBodyHtml`, `src/utils/test/is-composite.ts`:40-45): body-flow's
 *   `shownItemBody`, the inside of its `qti-item-body` with feedback and other views' rubric blocks
 *   left out. An empty `rawXml`, one with no body, a body of white space alone, or one ill-formed
 *   so its body has no end rebuilds nothing, and the view keeps the served content.
 *
 * The view rebuilds whatever the route, but only the renderers it hands that content draw it
 * ({@link contentRoutes}); {@link servedFragmentsOf} applies that gate. The route is plate's
 * {@link questionRoute}, standing in for the player's own `interactionRoute`
 * (`src/utils/test/interaction-route.ts`).
 *
 * @param question - The served question.
 * @returns Whether it does.
 */
export const rebuiltFromXml = (question: ServedQuestion): boolean =>
  rebuiltOf(question, titlingOf(question));

/**
 * {@link rebuiltFromXml}, its titling read.
 *
 * @param question - The served question.
 * @param titling - Its titling.
 * @returns Whether the player rebuilds it.
 */
const rebuiltOf = (question: ServedQuestion, titling: Titling): boolean => {
  const rawXml = fieldOf(question, "rawXml");
  return (
    titling.titled &&
    (titling.composite || question["qti-assessment-item-type"] === "composite") &&
    typeof rawXml === "string" &&
    (shownItemBody(rawXml)?.trim() ?? "") !== ""
  );
};

/**
 * The fragments of a served question's item body the player draws markup from, each with where it
 * stands in the body, in one order: the one list a host gives `saidPartsIn` of
 * `#plate/alpha/read-aloud-recorded.ts`, so the player and the serve read the same fragments alike.
 * They are its `qti-prompt` (in a `qti-prompt`, or in the body where it holds an interaction), its
 * `gap-content` (a gap match's content entire), each card's `content` of its options (an order's
 * under its order interaction), gap texts and match sets (inside a card), its `body-flow`'s
 * `before`, `holder` and `after` (in the body) and `inline` (in the body, the flow's `inline`, read
 * entire), the `xml` of the delivered hotspot and PCI elements (each the element whole, in the
 * body), the upload's prompt (`prompt-upload-interaction`, in its prompt), and, where the player
 * draws the question from its item's markup ({@link rebuiltFromXml}) on a route whose renderer
 * draws its content ({@link contentRoutes}), its `rawXml`, the item whole, in place of its prompt.
 * The prompt of a question not rebuilt is listed on the composite and inline choice routes where it
 * is a non-empty string, as the player hands it on, and on every other route wherever it is a
 * string. Every served
 * passage's `qti-stimulus-body` (a passage's, no element of it a label), drawn on the same page;
 * and, on the `gap-match` route where the served prompt, gap texts or choices, or gap content is
 * empty, the `rawXml` the player falls back to for them (QuestionContent.tsx,
 * `extractGapMatchFromRawXml`), the item whole. The choices are picked as the player picks them,
 * `qti-gap-text || qti-simple-choice` in JavaScript's truthiness: an empty list of gap texts is
 * picked, and falls back. A field that is not a string is no fragment. Two fragments may hold the
 * same markup (a numeric entry's prompt and its flow's `inline`): `saidPartsIn` then gives each
 * copy's elements their own entries, by its fragment's index, and reads each fragment alone but for
 * the page-wide rule, so a copy only adds entries and never changes another fragment's. Each
 * fragment names its source ({@link FragmentSource}), so a host maps a `saidPartsIn` entry (its
 * fragment's index and its offset) to the served field it stands in by construction; no two
 * fragments name one source.
 *
 * @param question - The served question.
 * @param options - How it is served.
 * @param options.fluency - Whether its test is a fluency test.
 * @returns Its fragments, in that order, each with its source.
 */
export const servedFragmentsOf = (
  question: ServedQuestion,
  options: { readonly fluency: boolean },
): ReadonlyArray<SourcedFragment> => {
  const body = question["qti-item-body"];
  const text = (value: unknown): value is string => typeof value === "string";
  const prompt = fieldOf(body, "qti-prompt");
  const gap = fieldOf(body, "gap-content");
  const flow = fieldOf(body, "body-flow");
  const upload = fieldOf(body, "prompt-upload-interaction");
  const rawXml = fieldOf(question, "rawXml");
  const order = deliveredType(question) === "order";
  const titling = titlingOf(question);
  const route = routeOf(question, titling, options.fluency);
  const rebuilt = contentRoutes.has(route) && rebuiltOf(question, titling);
  const prompted = text(prompt) && !rebuilt && (!promptRoutes.has(route) || prompt !== "");
  const gapTexts = fieldOf(body, "qti-gap-text");
  const choices = truthy(gapTexts) ? gapTexts : fieldOf(body, "qti-simple-choice");
  const fallback =
    route === "gap-match" &&
    (!truthy(prompt) ||
      !truthy(typeof choices === "string" ? choices.length : fieldOf(choices, "length")) ||
      !truthy(gap));
  const stimuli = question["qti-assessment-stimulus-ref"];
  const passages = (
    Array.isArray(stimuli)
      ? stimuli.map((passage: unknown, index: number) => [passage, index] as const)
      : [[stimuli, undefined] as const]
  ).flatMap(([passage, index]): ReadonlyArray<SourcedFragment> => {
    const shown = fieldOf(passage, "qti-stimulus-body");
    return text(shown)
      ? [
          {
            markup: shown,
            source:
              index === undefined
                ? ["qti-assessment-stimulus-ref", "qti-stimulus-body"]
                : ["qti-assessment-stimulus-ref", index, "qti-stimulus-body"],
            within: { passage: true },
          },
        ]
      : [];
  });
  const cards = cardLists.flatMap(([list, listed]): ReadonlyArray<SourcedFragment> => {
    const served = fieldOf(body, list);
    const interaction = order && list === "qti-simple-choice" ? "qti-order-interaction" : listed;
    return Array.isArray(served)
      ? served.flatMap((card: unknown, index: number): ReadonlyArray<SourcedFragment> => {
          const content = fieldOf(card, "content");
          return text(content)
            ? [
                {
                  markup: content,
                  source: ["qti-item-body", list, index, "content"],
                  within: { card: true, interaction },
                },
              ]
            : [];
        })
      : [];
  });
  const parts = flowParts.flatMap((key): ReadonlyArray<SourcedFragment> => {
    const part = Array.isArray(flow) ? undefined : fieldOf(flow, key);
    return text(part)
      ? [
          {
            markup: part,
            source: ["qti-item-body", "body-flow", key],
            within: key === "inline" ? { inline: true } : {},
          },
        ]
      : [];
  });
  const elements = deliveredElements.flatMap((key): ReadonlyArray<SourcedFragment> => {
    const xml = fieldOf(fieldOf(body, key), "xml");
    return text(xml) ? [{ markup: xml, source: ["qti-item-body", key, "xml"], within: {} }] : [];
  });
  return [
    ...(text(prompt) && prompted
      ? [
          {
            markup: prompt,
            source: ["qti-item-body", "qti-prompt"] as const,
            within: interactionTag.test(prompt) ? {} : { region: "qti-prompt" },
          },
        ]
      : []),
    ...(text(gap)
      ? [
          {
            markup: gap,
            source: ["qti-item-body", "gap-content"] as const,
            within: {
              interaction: "qti-gap-match-interaction",
              region: "qti-gap-match-interaction",
            },
          },
        ]
      : []),
    ...cards,
    ...parts,
    ...elements,
    ...(text(upload)
      ? [
          {
            markup: upload,
            source: ["qti-item-body", "prompt-upload-interaction"] as const,
            within: { interaction: "qti-upload-interaction", region: "qti-prompt" },
          },
        ]
      : []),
    ...passages,
    ...((rebuilt || fallback) && text(rawXml)
      ? [{ markup: rawXml, source: ["rawXml"] as const, within: { item: true } }]
      : []),
  ];
};
