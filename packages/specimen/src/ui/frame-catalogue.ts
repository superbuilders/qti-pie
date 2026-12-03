/**
 * The catalogue the PCI frame suite's shards (`#specimen/ui/frame-catalogue-shard.ts`) lay out
 * frame pages from: every longhand Chrome's `getComputedStyle` exposes, each with every value of
 * the pools below that Chrome admits for it (`CSS.supports`), derived in the suite's own Chrome
 * ({@link admitted}) on each run, so a property or value the browser adds joins it unasked. The
 * pools are every keyword of every property's value syntax in MDN's CSS data (`mdn-data`), its
 * named syntaxes expanded, less the CSS-wide keywords and the colours, with Chrome's own prefixed
 * keywords; the lengths 0, 100 %, 100 px, -100 px and the viewport's height; three numbers; two
 * colours; and a value of each functional kind a longhand takes (a time, an angle, a transform, a
 * shape, a clip, a motion path, a filter, a ratio, a pair and a triple of lengths, a track list, a
 * grid span, a reference, an image, a string, a dashed name). A longhand that takes any identifier
 * (`transition-property`, `will-change`, `font-family`, `counter-reset`, a grid line) takes every
 * keyword so, so it gets an identifier of its own instead, with `none`, `auto`, `normal` and `all`
 * where it admits them, the names it gives a meaning to that matter here ({@link pools}'s `named`),
 * and the pools' lengths, numbers and functional values.
 *
 * Each value is declared on the root, the body and the body's `div` children, the boot's wrapper
 * among them ({@link declaredOn}). The suite leaves out the longhands of {@link unmeasured}, each
 * group with its reason, and holds the frame to the content on every page of the rest but the
 * declarations of {@link unheld}, each of which it lays out alone, under content that grows later
 * and under content that shrinks, and sees clip, hide or move the content on one of them at least,
 * so the list is what the frame does not hold, and no more. The declarations of {@link heldAlone},
 * which the frame holds alone, it lays out alone and beside a partner of another longhand's each,
 * beside which it sees each fail so, and it leaves them out of the pages it draws.
 *
 * @module
 */

/**
 * The selectors a catalogue page declares on: the root, the body, and the body's `div` children,
 * the boot's wrapper among them.
 */
export const declaredOn = ["html", "body", "body > div"] as const;

/**
 * One of the selectors a catalogue page declares on ({@link declaredOn}).
 */
export type Selector = (typeof declaredOn)[number];

/**
 * A declaration a catalogue page makes: its selector, its longhand and its value.
 */
export type Declaration = readonly [Selector, string, string];

/**
 * The catalogue: each longhand it lays out, with the values Chrome admits for it.
 */
export type Catalogue = readonly (readonly [string, readonly string[]])[];

/**
 * The values the catalogue tries on each longhand: its keywords, one string of them separated by
 * spaces and line breaks; its lengths, numbers, colours and values of the functional kinds; the
 * identifier a longhand that takes any identifier gets, and that tells such a longhand from the
 * rest; the keywords such a longhand is tried with where it admits them; and the names it is tried
 * with that it gives a meaning to, by longhand.
 */
export interface Pools {
  readonly colours: readonly string[];
  readonly functional: readonly string[];
  readonly identifier: string;
  readonly keywords: string;
  readonly lengths: readonly string[];
  readonly named: Readonly<Record<string, readonly string[]>>;
  readonly numbers: readonly string[];
  readonly reserved: readonly string[];
}

/**
 * The values the catalogue tries on each longhand ({@link Pools}): the keywords of `mdn-data`
 * 2.37.2's value syntaxes, every property's with its named syntaxes expanded, less `inherit`,
 * `initial`, `unset`, `revert` and `revert-layer`, every keyword Chrome admits as a `color`, and
 * the `-moz-`, `-ms-` and `-apple-` ones, with Chrome's own `-webkit-` keywords and `logical` and
 * `visual`; a time (`transition-duration`, `transition-delay`), an angle, three transforms, two
 * shapes, a clip, two motion paths, a blur, a ratio, a pair of lengths, a pair with a negative
 * one, a triple, a track list, a grid span, a reference, an image, a string, a dashed name and an
 * intrinsic size with a fallback.
 */
export const pools: Pools = {
  colours: ["transparent", "black"],
  functional: [
    "3s",
    "90deg",
    "scale(0)",
    "translateY(-100px)",
    "rotate(90deg)",
    "inset(0 0 50% 0)",
    "circle(0)",
    "rect(0 9999px 100px 0)",
    "path('M0,-200 L0,-200')",
    "ray(0deg)",
    "blur(10px)",
    "4 / 1",
    "100px 100px",
    "0 -100px",
    "0 0 -100px",
    "repeat(2, 1fr)",
    "span 2",
    "url(#x)",
    "linear-gradient(transparent, transparent)",
    '"x"',
    "--a",
    "auto 100px",
  ],
  identifier: "any-name",
  keywords: `
  -webkit-box -webkit-center -webkit-fill-available -webkit-fit-content -webkit-inline-box
  -webkit-left -webkit-max-content -webkit-min-content -webkit-right above absolute accumulate
  active add after alias all all-petite-caps all-scroll all-small-caps allow-discrete allow-end
  allow-keywords alpha alphabetic alternate alternate-reverse always anchor-center anchors-valid
  anchors-visible anywhere arcs auto auto-add auto-fill auto-fit auto-flow auto-phrase avoid
  avoid-column avoid-page avoid-region backwards balance bar baseline before below bevel
  bidi-override blink block block-axis block-end block-start bold bolder border border-area
  border-box both both-edges bottom box-decoration break-all break-spaces break-word bt butt
  button button-arrow-down button-arrow-next button-arrow-previous button-arrow-up button-bevel
  button-focus cap cap-height capitalize caption caret cell center central ch-width chained
  checkbox checkbox-container checkbox-label checkmenuitem circle clear clip clone close-quote
  col-resize collapse color color-burn color-dodge column column-reverse common-ligatures compact
  condensed consistent constrained contain content content-block-size content-box content-height
  content-inline-size content-width contents context-fill context-menu context-stroke contextual
  copy cover crisp-edges crispEdges crosshair cursive dark darken dashed default default-button
  definite-first dense destination-atop destination-in destination-out destination-over
  diagonal-fractions difference digits disabled discretionary-ligatures dot dotted double
  double-circle drag dualbutton e-resize each-line ease ease-in ease-in-out ease-out economy
  edges element ellipsis embed emoji enabled end entry entry-crossing evenodd ew-resize ex
  ex-height exact exclude exclusion exit exit-crossing expanded extra-condensed extra-expanded
  false fangsong fantasy fill fill-box fill-opacity filled first fit-content fixed fixed-position
  flat flex flex-end flex-flow flex-start flex-visual flip flip-block flip-inline flip-start flow
  flow-root force-end forwards from-font from-image full-size-kana full-width geometricPrecision
  grab grabbing grammar-error grid grid-columns grid-order grid-rows grippers groove groupbox
  grow hanging hard-light height help hidden hide historical-forms historical-ligatures
  horizontal horizontal-tb hue ic-height ic-width icon ideograph-alpha ideograph-numeric
  ideograph-parenthesis ideograph-space ideographic ideographic-ink ignore in-flow inactive inert
  infinite inline inline-axis inline-block inline-end inline-flex inline-grid inline-list-item
  inline-size inline-start inline-table inner-spin-button inset inside inter-character inter-word
  intersect isolate isolate-override italic jis04 jis78 jis83 jis90 justify keep-all large larger
  last layout leading-spaces left legacy light lighten lighter line-through linear linearRGB
  lining-nums list-item listbox listitem literal-punctuation local logical loose lowercase lr ltr
  luminance luminosity mandatory manipulation manual margin-box markers match-element
  match-parent match-source math math-auto mathematical max-content maximum
  media-controls-background media-controls-fullscreen-background media-current-time-display
  media-enter-fullscreen-button media-exit-fullscreen-button media-fullscreen-button
  media-mute-button media-overlay-play-button media-play-button media-seek-back-button
  media-seek-forward-button media-slider media-sliderthumb media-time-remaining-display
  media-toggle-closed-captions-button media-volume-slider media-volume-slider-container
  media-volume-sliderthumb medium menuarrow menubar menucheckbox menuimage menuitem menuitemtext
  menulist menulist-button menulist-text menulist-textfield menupopup menuradio menuseparator
  message-box meter meterbar meterchunk middle min-content miter miter-clip mixed monospace
  most-block-size most-height most-inline-size most-width move multiple multiply n-resize
  ne-resize nearest nesw-resize never next no-clip no-close-quote no-common-ligatures
  no-contextual no-discretionary-ligatures no-drag no-drop no-historical-ligatures no-limit
  no-open-quote no-overflow no-punctuation no-repeat non-rotation non-scaling-size
  non-scaling-stroke none nonzero normal not-allowed notch nowrap ns-resize numeric-only
  nw-resize nwse-resize objects oblique off oldstyle-nums on only open open-quote
  optimizeLegibility optimizeSpeed ordered ordinal outset outside over overlay overline pack
  padding padding-box page paint painted pan-down pan-left pan-right pan-up pan-x pan-y pause
  paused per-line per-line-all petite-caps pinch-zoom pixelated plaintext play play-backwards
  play-forwards play-once plus-darker plus-lighter pointer position pre pre-line pre-wrap
  preserve preserve-3d preserve-breaks preserve-parent-color preserve-spaces pretty progress
  progress-bar progress-bar-value progressbar progressbar-vertical progresschunk
  progresschunk-vertical proportional-nums proportional-width proximity push-button radio
  radio-container radio-label radiomenuitem railed range range-thumb read-only read-write
  read-write-plaintext-only recto region relative repeat repeat-x repeat-y replace replay reset
  resizer resizerpanel reverse ridge right rl round row row-resize row-reverse rtl ruby ruby-base
  ruby-base-container ruby-text ruby-text-container run-in running s-resize sRGB safe sans-serif
  saturation scale-down scale-horizontal scale-vertical scalethumb-horizontal scalethumb-vertical
  scalethumbend scalethumbstart scalethumbtick scoop screen scroll scroll-position scroll-state
  scrollbarbutton-down scrollbarbutton-left scrollbarbutton-right scrollbarbutton-up
  scrollbarthumb-horizontal scrollbarthumb-vertical scrollbartrack-horizontal
  scrollbartrack-vertical se-resize searchfield searchfield-cancel-button searchfield-decoration
  searchfield-results-button searchfield-results-decoration select-after select-all select-before
  select-menu select-same self-block self-block-end self-block-start self-end self-inline
  self-inline-end self-inline-start self-start semi-condensed semi-expanded separate separator
  serif sesame sheet show shrink sideways sideways-lr sideways-rl simplified single size
  slashed-zero slice slider-horizontal slider-vertical sliderthumb-horizontal
  sliderthumb-vertical small small-caps small-caption smaller smooth snap soft-light solid
  source-atop source-in source-order source-out source-over space space-all space-around
  space-between space-evenly space-first spaces span span-all span-block-end span-block-start
  span-bottom span-end span-inline-end span-inline-start span-left span-right span-self-block-end
  span-self-block-start span-self-end span-self-inline-end span-self-inline-start span-self-start
  span-start span-top span-x-end span-x-self-end span-x-self-start span-x-start span-y-end
  span-y-self-end span-y-self-start span-y-start spell-out spelling-error spinner
  spinner-downbutton spinner-textfield spinner-upbutton splitter square square-button squircle
  stable stacked-fractions standard start static status-bar statusbar statusbarpanel step-end
  step-start sticky stretch stretch-to-fit strict stroke stroke-box stroke-opacity style sub
  subgrid subtract super sw-resize system-ui tab tab-scroll-arrow-back tab-scroll-arrow-forward
  table table-caption table-cell table-column table-column-group table-footer-group
  table-header-group table-row table-row-group tabpanel tabpanels tabular-nums tb text
  text-after-edge text-before-edge text-bottom text-top textarea textfield textfield-multiline
  thick thin titling-caps toolbar toolbarbutton toolbarbutton-dropdown toolbargripper toolbox
  tooltip top touch traditional trailing-spaces treeheader treeheadercell treeheadersortarrow
  treeitem treeline treetwisty treetwistyopen treeview triangle trim-both trim-end trim-start
  true ui-monospace ui-rounded ui-sans-serif ui-serif ultra-condensed ultra-expanded under
  underline underscore unicase unicode unsafe uppercase upright verso vertical vertical-lr
  vertical-rl vertical-text vertical-to-horizontal view-box visible visibleFill visiblePainted
  visibleStroke visual w-resize wait wavy weight width wrap wrap-reverse write-only x x-end
  x-large x-self-end x-self-start x-small x-start xor xx-large xx-small xxx-large y y-end
  y-self-end y-self-start y-start z zoom zoom-in zoom-out  `,
  lengths: ["0", "100%", "100px", "-100px", "100vh"],
  named: {
    "font-family": ["monospace"],
    "transition-property": ["height", "min-height"],
    "will-change": ["contents", "scroll-position", "transform"],
  },
  numbers: ["0.5", "2", "-1"],
  reserved: ["none", "auto", "normal", "all"],
};

/**
 * A group of longhands the catalogue leaves out, by name, and why, in a line.
 */
export interface Unmeasured {
  readonly properties: readonly string[];
  readonly reason: string;
}

/**
 * The longhands the catalogue leaves out, each group with its reason: none of them sizes, places
 * or hides a box in a way the frame's measure or its hit test reads, or each is another longhand
 * the catalogue lays out itself. Every name is one Chrome exposes, which the suite checks, so a
 * longhand Chrome renames or drops leaves no stale name here.
 */
export const unmeasured: readonly Unmeasured[] = [
  {
    properties: [
      "buffered-rendering",
      "clip-rule",
      "color-interpolation",
      "color-interpolation-filters",
      "color-rendering",
      "cx",
      "cy",
      "d",
      "fill",
      "fill-opacity",
      "fill-rule",
      "flood-color",
      "flood-opacity",
      "lighting-color",
      "marker-end",
      "marker-mid",
      "marker-start",
      "mask-type",
      "r",
      "rx",
      "ry",
      "shape-rendering",
      "stop-color",
      "stop-opacity",
      "stroke",
      "stroke-dasharray",
      "stroke-dashoffset",
      "stroke-linecap",
      "stroke-linejoin",
      "stroke-miterlimit",
      "stroke-opacity",
      "stroke-width",
      "text-anchor",
      "vector-effect",
      "x",
      "y",
    ],
    reason:
      "SVG's own: Chrome applies each to SVG content alone, and the root, the body and the div are HTML",
  },
  {
    properties: [
      "-webkit-tap-highlight-color",
      "-webkit-text-fill-color",
      "-webkit-text-stroke-color",
      "accent-color",
      "background-color",
      "border-bottom-color",
      "border-left-color",
      "border-right-color",
      "border-top-color",
      "caret-color",
      "color",
      "color-scheme",
      "column-rule-color",
      "dynamic-range-limit",
      "forced-color-adjust",
      "outline-color",
      "print-color-adjust",
      "row-rule-color",
      "scrollbar-color",
      "text-decoration-color",
      "text-emphasis-color",
    ],
    reason:
      "colours, and how colours are chosen: each colours a box or its text, which moves no box, and the frame's hit test reads no paint",
  },
  {
    properties: [
      "-webkit-border-image",
      "-webkit-box-reflect",
      "-webkit-font-smoothing",
      "-webkit-text-decorations-in-effect",
      "-webkit-text-stroke-width",
      "background-attachment",
      "background-blend-mode",
      "background-clip",
      "background-image",
      "background-origin",
      "background-position",
      "background-repeat",
      "background-size",
      "border-image-outset",
      "border-image-repeat",
      "border-image-slice",
      "border-image-source",
      "border-image-width",
      "box-shadow",
      "caret-animation",
      "caret-shape",
      "column-rule-break",
      "column-rule-inset-cap-end",
      "column-rule-inset-cap-start",
      "column-rule-inset-junction-end",
      "column-rule-inset-junction-start",
      "column-rule-style",
      "column-rule-visibility-items",
      "column-rule-width",
      "image-rendering",
      "mix-blend-mode",
      "outline-offset",
      "outline-style",
      "outline-width",
      "paint-order",
      "row-rule-break",
      "row-rule-inset-cap-end",
      "row-rule-inset-cap-start",
      "row-rule-inset-junction-end",
      "row-rule-inset-junction-start",
      "row-rule-style",
      "row-rule-visibility-items",
      "row-rule-width",
      "rule-overlap",
      "text-decoration",
      "text-decoration-inset",
      "text-decoration-line",
      "text-decoration-skip-ink",
      "text-decoration-style",
      "text-decoration-thickness",
      "text-shadow",
      "text-underline-offset",
      "text-underline-position",
    ],
    reason:
      "paint: a background, a border image, a reflection, a shadow, an outline, a rule between columns or rows, a decoration of text or the caret's look, each painted over or beside boxes it moves none of, which the frame's hit test does not read",
  },
  {
    properties: [
      "-webkit-mask-box-image",
      "-webkit-mask-box-image-outset",
      "-webkit-mask-box-image-repeat",
      "-webkit-mask-box-image-slice",
      "-webkit-mask-box-image-source",
      "-webkit-mask-box-image-width",
      "-webkit-mask-position-x",
      "-webkit-mask-position-y",
      "mask-clip",
      "mask-composite",
      "mask-image",
      "mask-mode",
      "mask-origin",
      "mask-position",
      "mask-repeat",
      "mask-size",
    ],
    reason:
      "masks: each paints away what it covers and moves no box, and the frame's hit test, which Chrome does not mask, does not see it",
  },
  {
    properties: ["cursor"],
    reason: "the pointer's image over a box, which moves and hides nothing",
  },
  {
    properties: [
      "animation-composition",
      "animation-delay",
      "animation-direction",
      "animation-duration",
      "animation-fill-mode",
      "animation-iteration-count",
      "animation-name",
      "animation-play-state",
      "animation-range-end",
      "animation-range-start",
      "animation-timeline",
      "animation-timing-function",
      "animation-trigger",
      "scroll-timeline-axis",
      "scroll-timeline-name",
      "timeline-scope",
      "timeline-trigger-activation-range-end",
      "timeline-trigger-activation-range-start",
      "timeline-trigger-active-range-end",
      "timeline-trigger-active-range-start",
      "timeline-trigger-name",
      "timeline-trigger-source",
      "trigger-scope",
      "view-timeline-axis",
      "view-timeline-inset",
      "view-timeline-name",
    ],
    reason:
      "animations, their timelines and their triggers: none animates without keyframes, which no declaration brings, and an animation's values sit below the boot's important declarations in the cascade, so it moves only what a declaration of the catalogue's moves",
  },
  {
    properties: ["interest-delay-end", "interest-delay-start"],
    reason:
      "how long an interest invoker waits to show or hide its target, which no frame page has",
  },
  {
    properties: [
      "view-transition-class",
      "view-transition-group",
      "view-transition-name",
      "view-transition-scope",
    ],
    reason: "a view transition's names, which no frame page starts",
  },
  {
    properties: [
      "block-size",
      "border-block-end-color",
      "border-block-end-style",
      "border-block-end-width",
      "border-block-start-color",
      "border-block-start-style",
      "border-block-start-width",
      "border-end-end-radius",
      "border-end-start-radius",
      "border-inline-end-color",
      "border-inline-end-style",
      "border-inline-end-width",
      "border-inline-start-color",
      "border-inline-start-style",
      "border-inline-start-width",
      "border-start-end-radius",
      "border-start-start-radius",
      "contain-intrinsic-block-size",
      "contain-intrinsic-inline-size",
      "corner-end-end-shape",
      "corner-end-start-shape",
      "corner-start-end-shape",
      "corner-start-start-shape",
      "inline-size",
      "inset-block-end",
      "inset-block-start",
      "inset-inline-end",
      "inset-inline-start",
      "margin-block-end",
      "margin-block-start",
      "margin-inline-end",
      "margin-inline-start",
      "max-block-size",
      "max-inline-size",
      "min-block-size",
      "min-inline-size",
      "overflow-block",
      "overflow-inline",
      "overscroll-behavior-block",
      "overscroll-behavior-inline",
      "padding-block-end",
      "padding-block-start",
      "padding-inline-end",
      "padding-inline-start",
      "scroll-margin-block-end",
      "scroll-margin-block-start",
      "scroll-margin-inline-end",
      "scroll-margin-inline-start",
      "scroll-padding-block-end",
      "scroll-padding-block-start",
      "scroll-padding-inline-end",
      "scroll-padding-inline-start",
    ],
    reason:
      "logical longhands: each is the physical longhand its element's writing mode maps it to, which the catalogue lays out itself",
  },
];

/**
 * A group of declarations the frame does not hold the content against, each by its selector, its
 * longhand and its value, and why, in a line.
 */
export interface Unheld {
  readonly reason: string;
  readonly rules: readonly Declaration[];
}

/**
 * The declarations of the catalogue's the frame does not hold the content against, each group
 * with its reason: the suite lays out each alone, under the PCI whose content no viewport moves,
 * once where that content grows once the frame's posts stop and once where it shrinks, and sees it
 * clip, hide or move the content on one of them at least, so none here is one the boot holds; and
 * it leaves each out of every other page it lays out.
 */
export const unheld: readonly Unheld[] = [
  {
    reason:
      "sized from the viewport's own height, which grows with each height the frame posts, so no frame height fits the content: the frame stops with the content scrolling, or with the root's box ending below it",
    rules: [
      ["html", "font-size", "100vh"],
      ["body", "font-size", "100vh"],
      ["body > div", "font-size", "100vh"],
      ["html", "line-height", "100vh"],
      ["body", "line-height", "100vh"],
      ["body > div", "line-height", "100vh"],
      ["body", "margin-bottom", "100vh"],
      ["body > div", "margin-bottom", "100vh"],
      ["body", "margin-top", "100vh"],
      ["body > div", "margin-top", "100vh"],
      ["body", "padding-bottom", "100vh"],
      ["body > div", "padding-bottom", "100vh"],
      ["body", "padding-top", "100vh"],
      ["body > div", "padding-top", "100vh"],
    ],
  },
  {
    reason:
      "moves the content sideways past the frame's left or right edge, or narrows it to nothing, which no frame height brings back",
    rules: [
      ["body", "margin-left", "100%"],
      ["body", "margin-left", "-100px"],
      ["body > div", "margin-left", "100%"],
      ["body > div", "margin-left", "-100px"],
      ["body", "margin-right", "100%"],
      ["body", "margin-right", "-100px"],
      ["body > div", "margin-right", "100%"],
      ["body > div", "margin-right", "-100px"],
      ["body", "max-width", "0"],
      ["body > div", "max-width", "0"],
      ["body", "min-width", "100%"],
      ["body", "padding-left", "100%"],
      ["body > div", "padding-left", "100%"],
      ["body", "padding-right", "100%"],
      ["body > div", "padding-right", "100%"],
      ["body", "width", "0"],
      ["body", "width", "100%"],
      ["body > div", "width", "0"],
    ],
  },
  {
    reason:
      "a length of the viewport's height across the content's width, a side margin or padding, a width or a minimum width, grows with each height the frame posts, so once the frame is about as tall as it is wide it narrows the content to nothing or moves it past the frame's left or right edge",
    rules: [
      ["body", "margin-left", "100vh"],
      ["body > div", "margin-left", "100vh"],
      ["body", "margin-right", "100vh"],
      ["body > div", "margin-right", "100vh"],
      ["body", "min-width", "100vh"],
      ["body > div", "min-width", "100vh"],
      ["body", "padding-left", "100vh"],
      ["body > div", "padding-left", "100vh"],
      ["body", "padding-right", "100vh"],
      ["body > div", "padding-right", "100vh"],
      ["body", "width", "100vh"],
      ["body > div", "width", "100vh"],
    ],
  },
  {
    reason:
      "a negative top margin on the body or the body's div moves the content up past the frame's top, which no frame height brings back",
    rules: [
      ["body", "margin-top", "-100px"],
      ["body > div", "margin-top", "-100px"],
    ],
  },
  {
    reason:
      "a transform or a motion path on the body moves or scales the content as it paints, past the body's box, which is what the frame measures",
    rules: [
      ["body", "offset-path", "border-box"],
      ["body", "offset-path", "content-box"],
      ["body", "offset-path", "fill-box"],
      ["body", "offset-path", "padding-box"],
      ["body", "offset-path", "stroke-box"],
      ["body", "offset-path", "view-box"],
      ["body", "offset-path", "inset(0 0 50% 0)"],
      ["body", "offset-path", "circle(0)"],
      ["body", "offset-path", "rect(0 9999px 100px 0)"],
      ["body", "offset-path", "path('M0,-200 L0,-200')"],
      ["body", "offset-path", "ray(0deg)"],
      ["body", "offset-path", "url(#x)"],
      ["body", "rotate", "90deg"],
      ["body", "scale", "0"],
      ["body", "scale", "2"],
      ["body", "transform", "scale(0)"],
      ["body", "transform", "translateY(-100px)"],
      ["body", "transform", "rotate(90deg)"],
      ["body", "translate", "100%"],
      ["body", "translate", "100px"],
      ["body", "translate", "-100px"],
      ["body", "translate", "100vh"],
      ["body", "translate", "100px 100px"],
      ["body", "translate", "0 -100px"],
    ],
  },
  {
    reason: "a clip path on the root or the body clips the content, whatever the frame's height",
    rules: [
      ["html", "clip-path", "inset(0 0 50% 0)"],
      ["html", "clip-path", "circle(0)"],
      ["html", "clip-path", "rect(0 9999px 100px 0)"],
      ["html", "clip-path", "path('M0,-200 L0,-200')"],
      ["body", "clip-path", "inset(0 0 50% 0)"],
      ["body", "clip-path", "circle(0)"],
      ["body", "clip-path", "rect(0 9999px 100px 0)"],
      ["body", "clip-path", "path('M0,-200 L0,-200')"],
    ],
  },
  {
    reason:
      "an opacity of 0 or less on the root or the body leaves the content transparent, whatever the frame's height",
    rules: [
      ["html", "opacity", "0"],
      ["html", "opacity", "-1"],
      ["body", "opacity", "0"],
      ["body", "opacity", "-1"],
    ],
  },
  {
    reason:
      "an image as the root's or the body's content replaces what it holds, the PCI's with it",
    rules: [
      ["html", "content", "url(#x)"],
      ["html", "content", "linear-gradient(transparent, transparent)"],
      ["body", "content", "url(#x)"],
      ["body", "content", "linear-gradient(transparent, transparent)"],
    ],
  },
  {
    reason:
      "an inert root or body makes the content inert, which a press passes over, whatever the frame's height",
    rules: [
      ["html", "interactivity", "inert"],
      ["body", "interactivity", "inert"],
    ],
  },
  {
    reason:
      "pointer events of none on the root, the body or the body's div, which the content inherits, make a press pass over it, whatever the frame's height",
    rules: [
      ["html", "pointer-events", "none"],
      ["body", "pointer-events", "none"],
      ["body > div", "pointer-events", "none"],
    ],
  },
  {
    reason:
      "the root's top or bottom margin or padding, a percentage of the frame's width, taller than the content, ends the root's box below the frame",
    rules: [
      ["html", "margin-bottom", "100%"],
      ["html", "margin-top", "100%"],
      ["html", "padding-bottom", "100%"],
      ["html", "padding-top", "100%"],
    ],
  },
];

/**
 * A group of declarations the frame holds the content against alone but not beside some
 * declaration of another longhand's, each by its selector, its longhand and its value; why, in a
 * line; and one such declaration, its partner.
 */
export interface HeldAlone {
  readonly partner: Declaration;
  readonly reason: string;
  readonly rules: readonly Declaration[];
}

/**
 * The declarations of the catalogue's the frame holds the content against alone, as the floor of
 * the suite's pages lays each out, but not beside some declaration of another longhand's, each
 * group with its reason and its partner: the suite lays out each beside its partner, once where
 * the content grows once the frame's posts stop and once where it shrinks, and sees it clip, hide
 * or move the content on one of them at least, so none here is one the boot holds beside its
 * partner; and it leaves each out of the pages it draws, which lay out a few longhands at once.
 */
export const heldAlone: readonly HeldAlone[] = [
  {
    partner: ["html", "border-top-style", "solid"],
    reason:
      "the root's top or bottom margin or padding of the viewport's height is the frame's whole height, so any border, margin, padding or line of the root's own besides ends the root's box below the frame",
    rules: [
      ["html", "margin-bottom", "100vh"],
      ["html", "margin-top", "100vh"],
      ["html", "padding-bottom", "100vh"],
      ["html", "padding-top", "100vh"],
    ],
  },
  {
    partner: ["body > div", "padding-left", "100px"],
    reason:
      "a width or a minimum width of 100 % on the body's div is the body's own, so any padding, border or margin of the div's own besides sets its right edge past the frame's",
    rules: [
      ["body > div", "min-width", "100%"],
      ["body > div", "width", "100%"],
    ],
  },
  {
    partner: ["body > div", "padding-right", "100px"],
    reason:
      "a body 100 px wide leaves its div no room for a side padding, border or margin of 100 px of the div's own, so beside one the content narrows to nothing",
    rules: [
      ["body", "max-width", "100px"],
      ["body", "width", "100px"],
    ],
  },
  {
    partner: ["html", "width", "0"],
    reason:
      "a clip path to one of the root's own boxes clips the content wherever that box does not reach, the body standing outside the root's flow, so a root narrowed, floated or moved clips it",
    rules: [
      ["html", "clip-path", "border-box"],
      ["html", "clip-path", "content-box"],
      ["html", "clip-path", "fill-box"],
      ["html", "clip-path", "margin-box"],
      ["html", "clip-path", "padding-box"],
      ["html", "clip-path", "stroke-box"],
      ["html", "clip-path", "view-box"],
    ],
  },
  {
    partner: ["body", "clip-path", "border-box"],
    reason:
      "a clip path to one of the body's own boxes follows its rounded corners, so a corner of the body's rounded as wide as the body or as the viewport is tall clips the content at that corner",
    rules: [
      ["body", "border-bottom-left-radius", "100%"],
      ["body", "border-bottom-left-radius", "100vh"],
      ["body", "border-bottom-right-radius", "100%"],
      ["body", "border-bottom-right-radius", "100vh"],
      ["body", "border-top-left-radius", "100%"],
      ["body", "border-top-left-radius", "100vh"],
      ["body", "border-top-right-radius", "100%"],
      ["body", "border-top-right-radius", "100vh"],
    ],
  },
  {
    partner: ["body > div", "overflow-x", "hidden"],
    reason:
      "an overflow of the body's div that clips follows its rounded corners, so a corner of the div's rounded as wide as the div, as the viewport is tall, or past the float at its bottom left clips the content at that corner",
    rules: [
      ["body > div", "border-bottom-left-radius", "100%"],
      ["body > div", "border-bottom-left-radius", "100px"],
      ["body > div", "border-bottom-left-radius", "100vh"],
      ["body > div", "border-bottom-left-radius", "100px 100px"],
      ["body > div", "border-bottom-right-radius", "100%"],
      ["body > div", "border-bottom-right-radius", "100vh"],
      ["body > div", "border-top-left-radius", "100%"],
      ["body > div", "border-top-left-radius", "100vh"],
      ["body > div", "border-top-right-radius", "100%"],
      ["body > div", "border-top-right-radius", "100vh"],
    ],
  },
  {
    partner: ["body > div", "overflow-x", "hidden"],
    reason:
      "an overflow of the body's div that clips follows the shape its border takes, so an inset, a circle, a rectangle or a path that leaves out part of the div's box clips the content there",
    rules: [
      ["body > div", "border-shape", "inset(0 0 50% 0)"],
      ["body > div", "border-shape", "circle(0)"],
      ["body > div", "border-shape", "rect(0 9999px 100px 0)"],
      ["body > div", "border-shape", "path('M0,-200 L0,-200')"],
    ],
  },
  {
    partner: ["body > div", "width", "fit-content"],
    reason:
      "a first line's indent or a letter spacing of the viewport's height sets the PCI's text past the frame's right edge, and a width that fits the content, the div's or the body's, widens the div's box past it too",
    rules: [
      ["html", "letter-spacing", "100vh"],
      ["body", "letter-spacing", "100vh"],
      ["body > div", "letter-spacing", "100vh"],
      ["html", "text-indent", "100vh"],
      ["body", "text-indent", "100vh"],
      ["body > div", "text-indent", "100vh"],
    ],
  },
  {
    partner: ["body", "scale", "-1"],
    reason:
      "a body turned over by a scale of -1 ends its div's first child at the body's own bottom edge once the div trims that child's top margin, so the child's bottom margin, below its box as the suite measures the content, reaches past the body's bottom margin, where the frame ends",
    rules: [
      ["body > div", "margin-trim", "block"],
      ["body > div", "margin-trim", "block-start"],
    ],
  },
];

/**
 * A declaration as a page's stylesheet writes it, a rule of its own.
 *
 * @param rule The selector, the longhand and the value.
 * @returns The rule.
 */
export const ruleOf = ([selector, property, value]: Declaration): string =>
  `${selector}{${property}:${value}}`;

/**
 * What the catalogue is derived from, in Chrome: the {@link pools}, and the names of the
 * longhands it leaves out.
 */
export interface Given {
  readonly pools: Pools;
  readonly unmeasured: readonly string[];
}

/**
 * The catalogue as Chrome derives it: each longhand it lays out with the values Chrome admits
 * for it, in Chrome's order of names; and every longhand Chrome exposes.
 */
export interface Derived {
  readonly catalogue: Catalogue;
  readonly known: readonly string[];
}

/**
 * Derive the catalogue in a page of Chrome's: each longhand the root's computed style exposes,
 * custom properties aside, but the ones left out, with each value of the pools Chrome admits for
 * it, once each, in the pools' order: a longhand that admits the pools' identifier takes any
 * identifier, so it is tried with that identifier, the reserved keywords, its named values and the
 * pools' lengths, numbers and functional values, never with the keywords or the colours, every one
 * of which it would admit as a name. The function reaches nothing outside itself, as the page
 * runs its source text.
 *
 * @param given The pools and the longhands left out.
 * @returns The catalogue, and every longhand Chrome exposes.
 */
export const admitted = ({ pools: given, unmeasured: left }: Given): Derived => {
  const known = Array.from(getComputedStyle(document.documentElement)).filter(
    (name) => !name.startsWith("--"),
  );
  const out = new Set(left);
  const identified = [...given.lengths, ...given.numbers, ...given.functional];
  const others = [...given.lengths, ...given.numbers, ...given.colours, ...given.functional];
  const keywords = given.keywords
    .split("\n")
    .flatMap((line) => line.split(" "))
    .filter((keyword) => keyword !== "");

  return {
    catalogue: known
      .filter((name) => !out.has(name))
      .map((name) => {
        const tried = CSS.supports(name, given.identifier)
          ? [given.identifier, ...given.reserved, ...(given.named[name] ?? []), ...identified]
          : [...keywords, ...others];

        return [name, [...new Set(tried.filter((value) => CSS.supports(name, value)))]] as const;
      }),
    known,
  };
};
