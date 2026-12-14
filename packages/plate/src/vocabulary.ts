/**
 * The closed value sets: the QTI vocabulary plate models and reads, and the package vocabulary, as
 * data.
 *
 * Every set is closed: a value outside it is unsupported or invalid, never guessed at. The item
 * model reads {@link modelled}, so what plate models, marks and shows as a notice is decided once.
 *
 * What an element does comes from its QTI name, attributes and binding alone: no vocabulary class
 * changes it. `styles/theme.css` is the inventory of the classes plate presents, but for
 * `qti-match-tabular`, which lays a Match out as a table whose markup no stylesheet could write
 * (`#plate/ui/item/interactions/match.tsx`), {@link carriedClass} the one class plate leaves off
 * for a candidate's PNP, and plate's own renderer vocabulary ({@link rendererClasses}), whose
 * classes an island reads where a stylesheet alone cannot present them.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { colourClassMeanings } from "#plate/colour-vocabulary.ts";
import { controlCap } from "#plate/control-cap.ts";
import type { ModuleKind } from "#plate/interactions/contract.ts";
import type { Supports } from "@qti-pie/afa-pnp/supports.ts";

/**
 * The four QTI cardinalities, as the `cardinality` attribute spells them.
 */
export const cardinalities = ["single", "multiple", "ordered", "record"] as const;

/**
 * A QTI cardinality.
 */
export type Cardinality = (typeof cardinalities)[number];

/**
 * The five geometries of an area, as QTI's `shape` attribute spells them, the XSD's `ShapeEnum`:
 * on a `qti-area-map-entry` and a `qti-inside`, which a point response is scored by, and on a
 * `qti-hotspot-choice` and a `qti-associable-hotspot`, the areas a graphic interaction draws.
 */
export const areaGeometries = ["circle", "default", "ellipse", "poly", "rect"] as const;

/**
 * The geometry of an area, one of {@link areaGeometries}.
 */
export type AreaGeometry = (typeof areaGeometries)[number];

/**
 * The QTI names of the four interactions `modelled` names among the elements it renders, and whose
 * notices it states: Choice, Text Entry, Extended Text and Inline Choice. Each is read, as every
 * interaction is, through its module (`#plate/interactions/`), which declares the binding it
 * renders with.
 */
export const interactionNames = [
  "qti-choice-interaction",
  "qti-text-entry-interaction",
  "qti-extended-text-interaction",
  "qti-inline-choice-interaction",
] as const;

/**
 * The text interactions, Text Entry and Extended Text, which share their bindings and most of
 * their unsupported features.
 */
const textInteractions = ["qti-text-entry-interaction", "qti-extended-text-interaction"] as const;

/**
 * The declarations whose `base-type` and `cardinality` the model reads: the response, outcome and
 * template declarations.
 */
const declarations = [
  "qti-response-declaration",
  "qti-outcome-declaration",
  "qti-template-declaration",
] as const;

/**
 * What makes an element carry an unsupported feature.
 *
 * - `element`: the element itself is present.
 * - `attribute`: the element carries the attribute `name`, with any value. A name in the XML
 *   namespace is spelled with its reserved prefix, `xml:base`.
 * - `attribute-value`: the element's attribute `name` has the value `value`.
 * - `integer-above`: the element's attribute `name`, its outer whitespace gone, reads as an integer
 *   greater than `limit`. A value that is not an integer never is.
 * - `refused-pattern`: the element carries the attribute `name`, and `compile` in
 *   `#plate/model/regex.ts` refuses its value as an XML Schema regular expression, so the pattern
 *   cannot be checked.
 * - `untyped`: the declaration carries no `base-type` and its cardinality is not `record`, the one
 *   cardinality that has none.
 */
export type Condition =
  | { readonly kind: "element" }
  | { readonly kind: "attribute"; readonly name: string }
  | { readonly kind: "attribute-value"; readonly name: string; readonly value: string }
  | { readonly kind: "integer-above"; readonly limit: bigint; readonly name: string }
  | { readonly kind: "refused-pattern"; readonly name: string }
  | { readonly kind: "untyped" };

/**
 * The rule that finds a feature plate does not render: the key the verdict and its notice name
 * the feature by, the elements that can carry it, and the condition under which one does.
 *
 * `on` names the elements that can carry it by their QTI local name, or is `body` for every element
 * in the item body.
 */
export interface FeatureRule {
  readonly feature: string;
  readonly on: "body" | readonly string[];
  readonly when: Condition;
}

/**
 * The "modelled" set, which the item model reads.
 */
interface Modelled {
  /**
   * The features shown as a notice in place of an interaction's Controls. The interaction is still
   * built, every field held, and its Prompt renders; only its Controls give way to the notice, and
   * the verdict lists the feature as one shown as a notice.
   */
  readonly controlNotices: readonly FeatureRule[];
  /**
   * The `qti-*` elements plate renders or reads. They include the template declarations, the
   * response and template processing (which the model skips: the QTI database runs both),
   * `qti-printed-variable`,
   * `qti-template-block` (whose content is its `qti-content-body`'s), `qti-template-inline`,
   * `qti-feedback-block` (whose content is its `qti-content-body`'s too) and `qti-feedback-inline`,
   * which the item model holds as body nodes, and `qti-modal-feedback`, which it holds beside the
   * body, its content its `qti-content-body`'s. Every element in
   * the QTI namespace without the `qti-` prefix is HTML and renders as itself.
   */
  readonly elements: readonly string[];
  /**
   * The features recorded on the verdict with no body notice. A declaration the model does not hold
   * carries one: `base-type=""` when it has no base type, or `cardinality="record"`, which an
   * outcome or template declaration of that cardinality carries; the model holds every record
   * response and every base type, `file` included. Beyond these, a `qti-*` element outside the
   * item body and outside `elements` is a mark keyed by its own name. Response and template
   * processing carry no mark: the QTI database runs every construct of them.
   */
  readonly marks: readonly FeatureRule[];
  /**
   * The features shown as a notice in place of their interaction. Beyond these, a `qti-*` element
   * in the item body outside `elements` is a notice keyed by its own name, which covers the custom
   * interactions: accepted, not launched. A `qti-rubric-block` whose `view` leaves out
   * `candidate` is none: no view plate writes holds it, so the body leaves it out.
   */
  readonly notices: readonly FeatureRule[];
}

/**
 * What plate models, reads, shows a notice for and marks, as data.
 *
 * The item model reads these lists, and the verdict names each feature it finds unsupported, so an
 * element is modelled exactly when the verdict does not name it.
 *
 * A record response declaration is never marked: the item model holds every one in `Item.records`,
 * a field of `file` as a single of `file`. An outcome or template declaration of that cardinality
 * is marked.
 *
 * A declaration with no base type is keyed `base-type=""`, as an interaction bound to one is.
 *
 * `data-ssml` and `data-qti-suppress-tts` are not marks: the body walk keeps both on their
 * elements, and `<Item>` writes them to the page.
 *
 * Every pattern in Appendix F's language compiles and is checked, whatever its counts. A
 * pattern-mask outside that grammar is no regular expression, which the information model's §5.48.4
 * and §5.162.5 forbid ("The regular expression language used is defined in Appendix F of [XSCHEMA,
 * 01]"): there is nothing to check a response by, so the item keeps this notice.
 */
export const modelled = {
  controlNotices: [controlCap],
  elements: [
    "qti-assessment-item",
    "qti-response-declaration",
    "qti-outcome-declaration",
    "qti-correct-response",
    "qti-default-value",
    "qti-value",
    "qti-mapping",
    "qti-map-entry",
    "qti-area-mapping",
    "qti-area-map-entry",
    "qti-match-table",
    "qti-match-table-entry",
    "qti-interpolation-table",
    "qti-interpolation-table-entry",
    "qti-item-body",
    "qti-response-processing",
    ...interactionNames,
    "qti-prompt",
    "qti-simple-choice",
    "qti-inline-choice",
    "qti-label",
    "qti-printed-variable",
    "qti-template-block",
    "qti-content-body",
    "qti-template-inline",
    "qti-feedback-block",
    "qti-feedback-inline",
    "qti-modal-feedback",
    "qti-template-declaration",
    "qti-template-processing",
  ],
  marks: [
    {
      feature: "string-identifier",
      on: textInteractions,
      when: { kind: "attribute", name: "string-identifier" },
    },
    {
      feature: 'cardinality="record"',
      on: ["qti-outcome-declaration", "qti-template-declaration"],
      when: { kind: "attribute-value", name: "cardinality", value: "record" },
    },
    { feature: 'base-type=""', on: declarations, when: { kind: "untyped" } },
    { feature: "xml:base", on: "body", when: { kind: "attribute", name: "xml:base" } },
  ],
  notices: [
    {
      feature: "pattern-mask",
      on: textInteractions,
      when: { kind: "refused-pattern", name: "pattern-mask" },
    },
  ],
} as const satisfies Modelled;

/**
 * The vocabulary classes an interaction's root leaves off for a candidate whose PNP shows
 * low-vision indications, by the interaction's module kind: Graphic Gap Match's
 * `qti-unselected-hidden`, which "should be ignored" for such a candidate (the shared vocabulary's
 * section 1.2.10.3, reading `pnp-low-vision`), so its hotspots stay visible. Hotspot's and Hot
 * Text's sections of the class (1.2.5.1, 1.2.6.3) say nothing of the PNP.
 */
const lowVisionIgnored: ReadonlyMap<ModuleKind, readonly string[]> = new Map([
  ["graphic-gap-match", ["qti-unselected-hidden"]],
]);

/**
 * Tell whether a candidate's supports show low-vision indications (reading `pnp-low-vision`):
 * magnification, inverted display polarity or the `high-contrast` catalog support is active, the
 * AfA PNP 3.0 features whose descriptions concern sight alone (information model 4.1.23, 4.1.22,
 * 4.1.36).
 *
 * @param supports The supports the host enabled.
 * @returns Whether any of the three is active.
 */
const showsLowVision = (supports: Pick<Supports, "catalog" | "display">): boolean =>
  Option.isSome(supports.display.magnification) ||
  supports.display.invertDisplayPolarity ||
  supports.catalog.has("high-contrast");

/**
 * Read a `class` attribute's tokens: its value split on ASCII whitespace, as HTML reads a set of
 * space-separated tokens, empty tokens left out.
 *
 * @param classes The attribute's value.
 * @returns Its tokens, in written order.
 * @see
 * https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#set-of-space-separated-tokens
 */
export const classTokensOf = (classes: string): readonly string[] =>
  classes.split(regex("[\t\n\f\r ]+", "u")).filter((token) => token !== "");

/**
 * Tell whether a `class` attribute holds a token.
 *
 * @param classes The attribute as written, none when absent.
 * @param token The token.
 * @returns Whether {@link classTokensOf} gives it.
 */
export const hasClass = (classes: Option.Option<string>, token: string): boolean =>
  Option.exists(classes, (written) => classTokensOf(written).includes(token));

/**
 * Give the class an interaction's root carries for a candidate: the author's `class` as written,
 * less each class {@link lowVisionIgnored} names for its owner when the candidate's supports show
 * low-vision indications ({@link showsLowVision}), and none when no class token is left.
 *
 * @param owner The interaction's module kind, such as `graphic-gap-match`.
 * @param written The author's `class` as written, none when absent.
 * @param supports The supports the host enabled.
 * @returns The class, as written when nothing is left off, none when it holds no token.
 */
export const carriedClass = (
  owner: ModuleKind,
  written: Option.Option<string>,
  supports: Pick<Supports, "catalog" | "display">,
): Option.Option<string> =>
  written.pipe(
    Option.flatMap((classes) => {
      const ignored = lowVisionIgnored.get(owner) ?? [];
      const tokens = classTokensOf(classes);
      const kept =
        ignored.length === 0 || !showsLowVision(supports)
          ? tokens
          : tokens.filter((token) => !ignored.includes(token));

      if (kept.length === 0) {
        return Option.none();
      }

      return Option.some(kept.length === tokens.length ? classes : kept.join(" "));
    }),
  );

/**
 * Plate's renderer vocabulary: the classes an author or a converter writes on standard QTI content
 * to ask plate for a presentation QTI's shared vocabulary has no class for, each by its meaning.
 * Each is a class token only, never a `data-*` plate reads (Bjorn's ruling of 2026-11-10 reserves
 * those), so the content beneath stays the standard element, answerable and gradable by any
 * renderer that knows none of them; plate presents each in its theme or, where markup must change,
 * in the island that reads it ({@link carriesRendererClass}).
 *
 * The prefix is plate's own, `plate-`. QTI 3's shared vocabulary names its classes with `qti-` and
 * holds no sentence reserving the prefix; QTI 3's Best Practices and Implementation Guide does, in
 * §3.2.1: "Implementers of custom presentations/behaviors should avoid using classes with the
 * "qti-" prefix", and §3.6.1 asks for "a naming convention for CSS classes which includes a prefix
 * with an item vendor-specific code".
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
export const rendererClasses = {
  /**
   * On a Graphic Gap Match's `qti-associable-hotspot`: an arrow below the hotspot pointing down,
   * centred on it, as AlphaTest's player drew one under a drop box (`#plate/graphic/arrows.ts`,
   * R9).
   */
  "plate-arrow-down": "an arrow below the hotspot, pointing down",
  /**
   * On a Graphic Gap Match's `qti-associable-hotspot`: an arrow above the hotspot pointing up,
   * centred on it, as AlphaTest's player drew one over a drop box (`#plate/graphic/arrows.ts`,
   * R9).
   */
  "plate-arrow-up": "an arrow above the hotspot, pointing up",
  /**
   * On a `qti-graphic-gap-match-interaction`: a box plot over its number line, a box from the first
   * quartile to the third, the median across it and whiskers out to the minimum and the maximum,
   * each drawn from where its statistic stands (the `plate-stat-*` classes), as AlphaTest's box
   * plot drew them (`#plate/graphic/plot.ts`, R8).
   */
  "plate-box-plot": "a box plot drawn from its statistics",
  /**
   * On a `qti-graphic-gap-match-interaction`: a coordinate plane whose points the child places,
   * AlphaTest's quadrants (`GraphicGapMatchQuadrants.tsx`), whose bank's caption says to click the
   * grid (`bankCaptionKeyOf` in `#plate/interactions/plot-roles.ts`).
   */
  "plate-coordinate-plane": "a coordinate plane whose points the child places",
  /**
   * On a `div` whose first child, XML whitespace aside, is a `div` of class `plate-summary`: a
   * disclosure, HTML's `details`, for content where QTI 3.0.1's XSD admits no `details` (a feedback
   * block's). The reader reads the pair as the `details` and `summary` it stands for, both classes
   * dropped, so the page shows it closed, its summary the control that opens it, and said text and
   * read-aloud treat it as a native one; a pair that breaks a rule, or either class anywhere else,
   * leaves its document unchecked (`#plate/document/details.ts`).
   */
  "plate-details": "a disclosure, closed until its summary is pressed",
  /**
   * On a `qti-graphic-gap-match-interaction` whose hotspots are a line plot's columns, one over
   * each tick: the choices a column holds stand stacked up from its bottom, each in a step of its
   * height over its `match-max`, as AlphaTest's line plot stacked its Xs up from the axis, and a
   * column draws no outline at rest, filled or not (`stepsOf` in `#plate/graphic/plot.ts`, M44).
   */
  "plate-dot-plot": "a line plot whose columns stack their choices",
  /**
   * On a `qti-graphic-gap-match-interaction`: a line drawn through the two hotspots each gap text
   * is placed on, out to the edges of the plot the hotspots tile, as AlphaTest's line graphs drew
   * one through two clicks (`#plate/graphic/plot.ts`, R6).
   */
  "plate-graph-line": "a line through each gap text's two places",
  /**
   * On a `qti-graphic-gap-match-interaction`: a segment drawn between the two hotspots each gap
   * text is placed on (`#plate/graphic/plot.ts`, R6).
   */
  "plate-graph-segment": "a segment between each gap text's two places",
  /**
   * On a `qti-graphic-gap-match-interaction`: a graph whose hotspots tile its plot, a cell about
   * each lattice point or tick, as AlphaTest's player let a tap anywhere snap to the nearest point.
   * The cells' outlines are not drawn at rest, only while one holds a choice, while a choice is
   * dragged over one, while one has keyboard focus, and on a review's marks; the list of cells
   * below the picture leaves the eye; and each cell keeps 24 px, WCAG 2.5.8's minimum, rather than
   * every other stage's 44 (`floorOf` in `#plate/interactions/plot-roles.ts`, base.css; R10, and
   * the owner's Q4).
   */
  "plate-lattice": "a graph whose hotspots tile its plot",
  /**
   * On a `qti-graphic-gap-match-interaction`: the choices are names the child picks and then
   * places, a plane's points, a number line's labels or a graph's lines, as AlphaTest's player
   * named them, which changes the words its bank's caption says (`bankCaptionKeyOf` in
   * `#plate/interactions/plot-roles.ts`).
   */
  "plate-named-choices": "choices that are names, picked and then placed",
  /**
   * On a `qti-graphic-gap-match-interaction`: a number line whose ticks take the values the child
   * places, AlphaTest's axis-label number line (`GraphicGapMatchInteraction.tsx`,
   * `NumberLineLabelledPoints.tsx`), whose bank's caption says to drag a value or to click a label
   * (`bankCaptionKeyOf` in `#plate/interactions/plot-roles.ts`).
   */
  "plate-number-line": "a number line whose ticks take values",
  /**
   * On a `qti-graphic-gap-match-interaction`: a number line whose gap texts draw open or closed
   * dots where they are placed (`plate-point-open`, `plate-point-closed`), and the ray the item's
   * shading interaction asks for (`plate-shade`), as AlphaTest's number line drew an inequality
   * (`#plate/graphic/plot.ts`, R7).
   */
  "plate-number-line-graph": "a number line with dots and a ray",
  /**
   * On a `qti-order-interaction`: one numbered list of the choices in their presented order, which
   * the child reorders by a drag, a tap or a key, each move a swap, posting nothing until the first
   * move and then always the full order (`#plate/ui/order/order.tsx`).
   */
  "plate-order-list": "an order as one numbered list, reordered in place",
  /**
   * On a `span`: a paragraph's number, a badge set apart from the paragraph's first word
   * (theme.css).
   */
  "plate-paragraph-number": "a paragraph's number, as a badge",
  /**
   * On a number line's `qti-gap-text`: a filled dot where it is placed, an endpoint the set holds
   * (`pointStyleOf` in `#plate/interactions/plot-roles.ts`, R7).
   */
  "plate-point-closed": "a filled dot on a number line",
  /**
   * On a number line's `qti-gap-text`: a hollow dot where it is placed, an endpoint the set leaves
   * out (`pointStyleOf` in `#plate/interactions/plot-roles.ts`, R7).
   */
  "plate-point-open": "a hollow dot on a number line",
  /**
   * On the item's `qti-choice-interaction` that says which way a number line's set runs: its
   * response runs the line's ray from the leftmost dot (`shadingOf` in
   * `#plate/ui/item/interactions/graphic-gap-match.tsx`, R7).
   */
  "plate-shade": "the choice that runs a number line's ray",
  /**
   * On a shading interaction's `qti-simple-choice`: picked, it runs the ray to the line's left end
   * (`shadeOf` in `#plate/interactions/plot-roles.ts`, R7).
   */
  "plate-shade-left": "a ray to the number line's left end",
  /**
   * On a shading interaction's `qti-simple-choice`: picked, it runs the ray to the line's right end
   * (`shadeOf` in `#plate/interactions/plot-roles.ts`, R7).
   */
  "plate-shade-right": "a ray to the number line's right end",
  /**
   * On a `qti-slider-interaction`: no readout of the value and no labels of the bounds or steps,
   * which would show the answer, and a hint to drag the handle while no value is chosen
   * (`#plate/ui/slider/slider.tsx`); the thumb still tells a screen reader its value.
   */
  "plate-slider-value-hidden": "a slider that shows no value",
  /**
   * On a box plot's `qti-gap-text`, or on the hotspot a given statistic stands on: the box plot's
   * maximum (`statisticOf` in `#plate/interactions/plot-roles.ts`, R8).
   */
  "plate-stat-max": "a box plot's maximum",
  /**
   * The same, for the median.
   */
  "plate-stat-median": "a box plot's median",
  /**
   * The same, for the minimum.
   */
  "plate-stat-min": "a box plot's minimum",
  /**
   * The same, for the first quartile.
   */
  "plate-stat-q1": "a box plot's first quartile",
  /**
   * The same, for the third quartile.
   */
  "plate-stat-q3": "a box plot's third quartile",
  /**
   * On any element of body content, in an item's, a stimulus's or a feedback's body, and on a
   * rich-text answer's `span` (`#plate/rich-text/xhtml.ts`): its text struck through (theme.css),
   * the line HTML's `s`, `del` and `strike` draw, which QTI 3.0.1's XSD admits none of, so a
   * converter writes this class in their place.
   */
  "plate-strike": "text struck through",
  /**
   * On a `div`, the first child of a `div` of class `plate-details`: that disclosure's summary,
   * HTML's `summary`, its own words the control that opens it (`#plate/document/details.ts`).
   */
  "plate-summary": "a disclosure's summary, the control that opens it",
  ...colourClassMeanings,
} as const;

/**
 * One of plate's renderer classes ({@link rendererClasses}).
 */
export type RendererClass = keyof typeof rendererClasses;

/**
 * Tell whether an element's `class` holds one of plate's renderer classes ({@link hasClass}).
 *
 * @param classes The `class` as written, none when absent.
 * @param name The renderer class.
 * @returns Whether one of its tokens is the class.
 */
export const carriesRendererClass = (
  classes: Option.Option<string>,
  name: RendererClass,
): boolean => hasClass(classes, name);

/**
 * The prefix of the `data-*` names plate reserves wholesale, but for QTI's own shared vocabulary
 * under it ({@link isSharedVocabulary}). `data-qti-suppress-tts` is under it and is also an
 * attribute the XSD declares, so it still passes where the XSD declares it: the declared set is
 * asked first.
 */
const reservedDataPrefix = "data-qti-";

/**
 * Tell whether a name under {@link reservedDataPrefix} is one QTI's shared vocabulary gives the
 * author (reading `shared-vocabulary-data-attributes`): `data-qti-a11y-content-role`, which marks
 * accessibility content (section 1.1.1.5), or `data-qti-aria-` followed by an ARIA attribute's
 * name, a backup for an ARIA attribute the element does not declare (section 1.1.1.4).
 *
 * @param name The attribute's local name.
 * @returns Whether it is one of the two.
 */
export const isSharedVocabulary = (name: string): boolean =>
  name === "data-qti-a11y-content-role" || regex("^data-qti-aria-[a-z0-9_.-]+$", "u").test(name);

/**
 * The `data-*` names plate itself writes or reads, which an author's attribute never takes.
 *
 * Bjorn's ruling on author `data-*` (2026-11-10): "Pass valid author data-* attributes through to
 * the rendered HTML, on HTML content elements and on interaction roots, unchanged. Plate's own
 * markers are reserved: data-slot, data-area, data-position, data-empty, data-qti-_, and every
 * data-_ name plate emits, all derived from one table. An author attribute with a reserved name is
 * dropped, not refused. It never overrides plate's marker, and the drop is documented, with a test.
 * Plate attaches no behaviour to passed-through attributes. They're inert in HTML until the app's
 * own CSS or JS reads them. PCI keeps the route it has now."
 *
 * The basis is QTI 3 Binding, section 6.7. This is the one table: securing (`checkAdmitted`) and
 * the shell's attribute guard (`#plate/ui/item/html.ts`) read it, and neither keeps a list of its
 * own. It holds the ruling's four fixed names and every `data-*` name plate's UI writes on its own
 * parts or its stylesheets select (`#plate/ui/**`, `#plate/styles/**`): the part marker, the item's
 * mode, its keyword emphasis and its modal feedback's credit, a rubric block's `use`, a catalog
 * card's `support`, what a companion material says a host supplies, the states the islands and the
 * review markup set (a slider's bound and direction, a slider review value's place along its scale,
 * a placement's pairing, a bank chip a review shows as missing, a marker's index and tone, a media
 * island's playing, an End Attempt's pending post, a PCI island's loading and failure, a rich-text
 * answer's alignment, indent, underline and strike, and where its editor stands, loading, ready
 * or failed), the line
 * every picture of the body carries for the stylesheet to show where it fails to load
 * (`data-plate-unloaded`), and the
 * states of UI SDK's components that `styles/base.css` and `styles/theme.css` select, and a
 * formula's: `data-display` on its root, and the names plate writes into the MathML it hands
 * MathJax (`data-mjx-texclass`, a slot's `data-plate-slot`) or reads in the SVG MathJax draws
 * (`data-mml-node`, `data-c`, `data-line`, `data-frame`, `data-table`, `data-background`),
 * `#plate/content/math-drawing.ts`. The `data-qti-` prefix is {@link reservedDataPrefix}, not
 * a member, and plate writes no name under it.
 */
const reservedDataNames: ReadonlySet<string> = new Set([
  "data-align",
  "data-area",
  "data-background",
  "data-bound",
  "data-c",
  "data-calculator-type",
  "data-checked",
  "data-copies",
  "data-credit",
  "data-disabled",
  "data-display",
  "data-dragging",
  "data-eliminated",
  "data-empty",
  "data-failed",
  "data-focus-visible",
  "data-format",
  "data-fraction",
  "data-frame",
  "data-full",
  "data-highlighted",
  "data-hotspot-list",
  "data-hotspot-picks",
  "data-indent",
  "data-indeterminate",
  "data-index",
  "data-invalid",
  "data-keypad-key",
  "data-keypad-layout",
  "data-keyword-emphasis",
  "data-line",
  "data-loading",
  "data-major-increment",
  "data-major-unit",
  "data-mark",
  "data-material",
  "data-minimum-length",
  "data-minor-increment",
  "data-minor-unit",
  "data-missed",
  "data-mjx-texclass",
  "data-mml-node",
  "data-mode",
  "data-open",
  "data-orientation",
  "data-over",
  "data-paired",
  "data-pending",
  "data-picked",
  "data-placed",
  "data-placeholder",
  "data-plate-content",
  "data-plate-slot",
  "data-plate-unloaded",
  "data-playing",
  "data-position",
  "data-pressed",
  "data-refuses",
  "data-reverse",
  "data-selected",
  "data-slot",
  "data-state",
  "data-strike",
  "data-structure",
  "data-support",
  "data-system",
  "data-table",
  "data-tone",
  "data-unchecked",
  "data-underline",
  "data-unnamed",
  "data-use",
  "data-used",
]);

/**
 * Tell whether an attribute name is an author `data-*` plate passes through: the reading's form
 * (`data-` and one or more of `a-z`, `0-9`, `_`, `.` and `-`, reading `data-attribute-name`),
 * outside {@link reservedDataPrefix} or one of the shared vocabulary's names under it
 * ({@link isSharedVocabulary}, reading `shared-vocabulary-data-attributes`), and not one of
 * {@link reservedDataNames}.
 *
 * The name is the attribute's local name; one in a namespace is never an author `data-*`, and the
 * caller checks the namespace. The form admits no uppercase letter, so `data-SLOT`, which a browser
 * reads as the reserved `data-slot`, is no author `data-*` either.
 *
 * @param name The attribute's local name, as authored.
 * @returns Whether plate keeps the attribute.
 */
export const isAuthorData = (name: string): boolean =>
  regex("^data-[a-z0-9_.-]+$", "u").test(name) &&
  (!name.startsWith(reservedDataPrefix) || isSharedVocabulary(name)) &&
  !reservedDataNames.has(name);

/**
 * The namespace of a QTI 3.0.1 package's manifest (`imsqtiv3p0p1_imscpv1p2_v1p0.xsd`).
 */
export const manifestNamespace = "http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1";

/**
 * The views an outcome is reported to, the XSD's `ViewEnumDType`: an outcome declaration's `view`
 * lists some of them, and the results report writes them back.
 */
export const outcomeViews = [
  "author",
  "candidate",
  "proctor",
  "scorer",
  "testConstructor",
  "tutor",
] as const;

/**
 * One of {@link outcomeViews}.
 */
export type OutcomeView = (typeof outcomeViews)[number];

/**
 * The values of an outcome declaration's `external-scored`, which "identifies whether or not the
 * value for this outcome is produced by human or by machine scoring" (the information model's
 * OutcomeDeclaration, section 4.5.10): `externalMachine` or `human`.
 */
export const externalScorings = ["externalMachine", "human"] as const;

/**
 * One of {@link externalScorings}.
 */
export type ExternalScoring = (typeof externalScorings)[number];

/**
 * The marks of a section, a stimulus or a test given as a document's root, which plate accepts and
 * never delivers alone: a section and a stimulus only with an item, a test only as the rubric
 * blocks of its own and its parts' that `<Rubric>` shows.
 */
export type RootMark =
  | "root:qti-assessment-section"
  | "root:qti-assessment-stimulus"
  | "root:qti-assessment-test";
