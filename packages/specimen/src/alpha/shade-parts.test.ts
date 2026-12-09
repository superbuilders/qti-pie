/**
 * The shade-parts PCI (`urn:fdc:alpha.school:2026:shade-parts`) held to the assessment lead's
 * specification of the Grade 3 fraction items, on the suite's synthetic items (one per figure:
 * rectangles cut vertically and horizontally into 2, 3, 4, 6 and 8 parts, a grid of two rows of
 * four, circles in 2, 3, 4, 6 and 8 parts, sets of 3, 4, 6 and 8 beads, one picture of our own
 * drawing, and the equivalence form's stacked models), each read from the package's fixture
 * `fixtures/alpha/shade-parts/` and run with plate's module file in plate's own PCI frame in
 * headless Google Chrome, its parts tapped with the pointer (`#specimen/alpha/shade-parts.ts`). The
 * rules are written here from the specification (the tap-to-shade type and its equivalence form: a
 * rectangle or circle cut into b equal parts, or a set of b like objects, none shaded and each part
 * tappable; a tap shades a part and a second tap clears it; the shape and nothing else on screen;
 * scored on how many parts are shaded, whichever they are; for the equivalence form, the first
 * fraction's model shaded with the same whole beneath it at the same size, cut for the new
 * denominator, unshaded, its cuts in line with the first's), never from the PCI's code:
 *
 * - SP0, before the module runs: the frame shows its markup while the module loads: nothing for a
 *   rectangle or a circle, whose markup is empty, and the object's one picture for a set.
 * - SP1, the screen: exactly b tappable parts, equal in area, none shaded (white, outlined `#333` at
 *   3 px), each holding a 44 px disc a tap lands on (WCAG 2.2's Target Size, Enhanced), laid out as
 *   the figure says, and no text at all: no count, no "0 parts shaded" line, no numeral. A shown
 *   model is a picture above, of the same width and left edge, its first parts shaded and none
 *   tappable.
 * - SP2, shading: a tapped part is shaded (`#4aa3df`) and pressed; a second tap clears it.
 * - SP3, the response: the number of parts shaded at submit, the Appendix C JSON `{ base: { integer:
 *   n } }`, NULL `{ base: null }` when none is (owner's ruling Q6); the last change the frame
 *   relays is the response the PCI completes with.
 * - SP4, the golden responses: for every item, the correct count in two different sets of parts
 *   (scored on the count, not the place), the complement, every part, one too many corrected by a
 *   second tap, every part shaded then cleared, and nothing tapped. Each response is scored as
 *   `match_correct` scores it against the item's key, read from its fixture: 1 for the correct
 *   count in any parts and for one too many corrected, 0 for every other.
 * - SP5, coming back: bound to a count, the PCI shades that many parts, the first by place, and gives
 *   that count back; bound to NULL it shades none; handed a state alone, exactly the state's parts;
 *   handed both, the stored response decides (the state kept only where it shades as many).
 * - SP6, refusals: an item whose figure, partition, markup or start the PCI cannot read fails to run
 *   rather than drawing a guess, and one it can read runs.
 * - SP7, the keyboard: each part is a tab stop, and Space or Enter toggles the focused part, once
 *   however long it is held, and not at all with Alt, Control or Meta.
 * - SP8, review: a PCI not interacting takes no tap, and its parts are no tab stops.
 * - SP9, a swipe: on every item, the whole (both models and the gap between them, where it has two)
 *   and each model take every touch that starts on them as the child's (their computed
 *   `touch-action` is `none`, the whole's and each model `svg`'s, where the browser reads it; each
 *   part's own is too), so a finger's swipe sideways from a part, either way, shades nothing,
 *   changes no response and takes the host page nowhere: the browser cancels none of the frame's
 *   pointers, and the page's address and history stand as they were.
 * - SP10, the property contract: on every property set the module's record in
 *   `@qti-pie/plate/alpha/pci-modules` (`shadeParts.properties`) admits and the figure's rules
 *   accept (a rectangle's rows dividing its parts; the shown model's parts a proper divisor of the
 *   parts, its shaded parts fewer than its parts, and a rectangle's two models aligned and cut
 *   along their length), the PCI runs; a property outside the record is refused naming it and every
 *   name the record holds; a property the figure always writes left out, one of the shown model
 *   left out of the rest, or one of another figure's, is refused naming it; and a value just
 *   outside its property's grammar is refused (`#specimen/alpha/pci-contract.ts`).
 *
 * @module
 */
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import {
  array,
  boolean,
  constant,
  element,
  int,
  map,
  nondecreasing,
  oneOf,
  option,
} from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { regex } from "arkregex";
import { allOf, assertThat, isSortedBy, multisetOf } from "@bjornpagen/testing/matcher";
import {
  Array as Arr,
  Context,
  Effect,
  Equal,
  Formatter,
  Layer,
  Option,
  Order,
  Schema,
} from "effect";
import { shadeParts } from "@qti-pie/plate/alpha/pci-modules";
import { caseName, contractOf, judge } from "#specimen/alpha/pci-contract.ts";
import type { Written } from "#specimen/alpha/pci-contract.ts";
import { chromeFrames, shadeItem, shadePage } from "#specimen/alpha/shade-parts.ts";
import type {
  BoundCount,
  Drawn,
  FrameMessage,
  ShadeItem,
  ShadePage,
  Start,
} from "#specimen/alpha/shade-parts.ts";
import { reviewedAppliedStyles } from "#specimen/ui/frame-watch.ts";
import { boxHolds } from "#specimen/test/box.ts";

/**
 * The parts' colours, as the browser computes them: a clear part's white, a shaded
 * part's `#4aa3df`, and the outline's `#333`.
 */
const colours = {
  clear: "rgb(255, 255, 255)",
  outline: "rgb(51, 51, 51)",
  shaded: "rgb(74, 163, 223)",
} as const;

/**
 * The object every set fixture pictures, as its picture's `alt` names it.
 */
const setObject = "bead";

/**
 * The outline's width, in CSS pixels: a disc's ring lies outside the fill a tap is measured on.
 */
const outline = 3;

/**
 * The smallest disc's radius every part holds, in CSS pixels: half of WCAG 2.2's 44 px.
 */
const targetRadius = 22;

/**
 * How one item's figure is cut, from its item: a rectangle's rows and columns, a circle's
 * sectors, or a set's objects in rows of `perRow`.
 */
type Figure =
  | { readonly kind: "circle"; readonly parts: number }
  | { readonly columns: number; readonly kind: "rectangle"; readonly rows: number }
  | { readonly kind: "set"; readonly parts: number; readonly perRow: number };

/**
 * One synthetic item: its name in the fixture, its figure, the count its key accepts
 * (`qti-correct-response`), and its shown model's parts and shaded parts, for the equivalence form.
 */
interface Golden {
  readonly correct: number;
  readonly figure: Figure;
  readonly name: string;
  readonly shown?: { readonly parts: number; readonly shaded: number };
}

/**
 * A rectangle of `rows` by `columns`.
 *
 * @param rows Its rows.
 * @param columns Its columns.
 * @returns The figure.
 */
const rectangle = (rows: number, columns: number): Figure => ({ columns, kind: "rectangle", rows });

/**
 * The suite's items, from their items.
 */
const goldens: readonly [Golden, ...Golden[]] = [
  { correct: 1, figure: rectangle(1, 2), name: "rectangle-vertical-2" },
  { correct: 2, figure: rectangle(1, 3), name: "rectangle-vertical-3" },
  { correct: 1, figure: rectangle(1, 4), name: "rectangle-vertical-4" },
  { correct: 5, figure: rectangle(1, 6), name: "rectangle-vertical-6" },
  { correct: 3, figure: rectangle(1, 8), name: "rectangle-vertical-8" },
  { correct: 1, figure: rectangle(2, 1), name: "rectangle-horizontal-2" },
  { correct: 1, figure: rectangle(3, 1), name: "rectangle-horizontal-3" },
  { correct: 1, figure: rectangle(4, 1), name: "rectangle-horizontal-4" },
  { correct: 5, figure: rectangle(6, 1), name: "rectangle-horizontal-6" },
  { correct: 5, figure: rectangle(8, 1), name: "rectangle-horizontal-8" },
  { correct: 5, figure: rectangle(2, 4), name: "rectangle-grid-2x4" },
  { correct: 1, figure: { kind: "circle", parts: 2 }, name: "circle-2" },
  { correct: 1, figure: { kind: "circle", parts: 3 }, name: "circle-3" },
  { correct: 2, figure: { kind: "circle", parts: 4 }, name: "circle-4" },
  { correct: 5, figure: { kind: "circle", parts: 6 }, name: "circle-6" },
  { correct: 3, figure: { kind: "circle", parts: 8 }, name: "circle-8" },
  { correct: 2, figure: { kind: "set", parts: 3, perRow: 3 }, name: "set-3" },
  { correct: 1, figure: { kind: "set", parts: 4, perRow: 4 }, name: "set-4" },
  { correct: 4, figure: { kind: "set", parts: 6, perRow: 3 }, name: "set-6" },
  { correct: 5, figure: { kind: "set", parts: 8, perRow: 4 }, name: "set-8" },
  {
    correct: 6,
    figure: rectangle(1, 8),
    name: "equivalent-rectangle-fourths-eighths",
    shown: { parts: 4, shaded: 3 },
  },
  {
    correct: 3,
    figure: rectangle(1, 6),
    name: "equivalent-rectangle-halves-sixths",
    shown: { parts: 2, shaded: 1 },
  },
  {
    correct: 4,
    figure: { kind: "circle", parts: 8 },
    name: "equivalent-circle-halves-eighths",
    shown: { parts: 2, shaded: 1 },
  },
];

/**
 * Give a figure's number of parts.
 *
 * @param figure The figure.
 * @returns Its parts.
 */
const partsOf = (figure: Figure): number =>
  figure.kind === "rectangle" ? figure.rows * figure.columns : figure.parts;

/**
 * One scripted response: its name, the parts tapped in order by their place, and the count left
 * shaded.
 */
interface Scripted {
  readonly name: string;
  /**
   * Whether the response is right: the correct count, in any parts.
   */
  readonly right: boolean;
  readonly shaded: number;
  readonly taps: readonly number[];
}

/**
 * Give an item's scripted responses: SP4's table.
 *
 * @param golden The item.
 * @returns Its scripted responses.
 */
const scriptsOf = (golden: Golden): readonly Scripted[] => {
  const parts = partsOf(golden.figure);
  const all = Array.from({ length: parts }, (_unused, index) => index);
  const over = all.slice(0, Math.min(golden.correct + 1, parts));

  return [
    { name: "nothing tapped", right: false, shaded: 0, taps: [] },
    {
      name: "the correct count, the first parts",
      right: true,
      shaded: golden.correct,
      taps: all.slice(0, golden.correct),
    },
    {
      name: "the correct count, the last parts",
      right: true,
      shaded: golden.correct,
      taps: all.slice(parts - golden.correct).toReversed(),
    },
    ...(parts - golden.correct === golden.correct
      ? []
      : [
          {
            name: "the complement",
            right: false,
            shaded: parts - golden.correct,
            taps: all.slice(golden.correct),
          },
        ]),
    { name: "every part", right: golden.correct === parts, shaded: parts, taps: all },
    ...(golden.correct + 1 <= parts
      ? [
          {
            name: "one too many, then one cleared",
            right: true,
            shaded: golden.correct,
            taps: [...over, over.at(-1) ?? 0],
          },
        ]
      : []),
    { name: "every part shaded then cleared", right: false, shaded: 0, taps: [...all, ...all] },
  ];
};

/**
 * The Appendix C JSON of a count left shaded, NULL for none (SP3).
 *
 * @param shaded The count.
 * @returns The JSON.
 */
const responseOf = (shaded: number) =>
  shaded === 0 ? { base: null } : { base: { integer: shaded } };

/**
 * Give the parts a tap sequence leaves shaded: each tap shades a part or clears it.
 *
 * @param taps The places tapped, in order.
 * @returns The places left shaded.
 */
const shadedBy = (taps: readonly number[]): ReadonlySet<number> => {
  const shaded = new Set<number>();

  for (const tap of taps) {
    if (shaded.has(tap)) {
      shaded.delete(tap);
    } else {
      shaded.add(tap);
    }
  }

  return shaded;
};

/**
 * Round a pixel measure to a whole pixel.
 *
 * @param pixels The measure.
 * @returns It, rounded.
 */
const whole = (pixels: number): number => Math.round(pixels);

/**
 * Check the shown model against SP1: none for an item with no shown model; else a picture above the
 * model the child shades, of the same width and left edge, its first parts shaded, none tappable.
 *
 * @param golden The item.
 * @param drawn What the frame shows.
 */
const holdsShown = (golden: Golden, drawn: Drawn): void => {
  const { name } = golden;

  if (golden.shown === undefined) {
    assert.isUndefined(drawn.shown, `${name} shows one model`);

    return;
  }

  const { shown } = drawn;

  assert.isDefined(shown, `${name} shows a model above`);
  assert.strictEqual(shown.role, "img", `${name}'s shown model is a picture`);
  assert.strictEqual(
    shown.label,
    `a ${golden.figure.kind} in ${String(golden.shown.parts)} equal parts, ${String(golden.shown.shaded)} shaded`,
    `${name}'s shown model is named for its parts and those shaded`,
  );
  assert.strictEqual(drawn.shownTappable, 0, `${name}'s shown model has no tappable part`);
  assert.deepStrictEqual(
    drawn.shownFills,
    Array.from({ length: golden.shown.parts }, (_unused, index) =>
      index < (golden.shown?.shaded ?? 0) ? colours.shaded : colours.clear,
    ),
    `${name}'s shown model has its first ${String(golden.shown.shaded)} of ${String(golden.shown.parts)} parts shaded`,
  );
  assert.strictEqual(
    whole(shown.box.width),
    whole(drawn.model?.box.width ?? -1),
    `${name}'s models are the same width`,
  );
  assert.strictEqual(
    whole(shown.box.x),
    whole(drawn.model?.box.x ?? -1),
    `${name}'s models are aligned`,
  );
  assert.isBelow(
    shown.box.y + shown.box.height,
    drawn.model?.box.y ?? 0,
    `${name}'s shown model stands above the one the child shades`,
  );
};

/**
 * Check what the frame shows against SP1.
 *
 * @param golden The item.
 * @param drawn What the frame shows.
 */
const holdsScreen = (golden: Golden, drawn: Drawn): void => {
  const { figure, name } = golden;
  const parts = partsOf(figure);
  const areas = drawn.parts.map((part) => part.area);
  const largest = Arr.reduce(areas, Number.NEGATIVE_INFINITY, (most, area) => Math.max(most, area));
  const smallest = Arr.reduce(areas, Number.POSITIVE_INFINITY, (least, area) =>
    Math.min(least, area),
  );
  const xs = [...new Set(drawn.parts.map((part) => whole(part.centre.x)))];
  const ys = [...new Set(drawn.parts.map((part) => whole(part.centre.y)))];

  assert.strictEqual(drawn.parts.length, parts, `${name} shows its ${String(parts)} parts`);
  assert.strictEqual(drawn.text.trim(), "", `${name}'s frame holds no text: no count, no numeral`);
  assert.strictEqual(drawn.model?.role, "group", `${name}'s model is a group of parts`);
  assert.strictEqual(
    drawn.model?.label,
    figure.kind === "set"
      ? `a set of ${String(parts)}, each ${setObject}`
      : `a ${figure.kind} in ${String(parts)} equal parts`,
    `${name}'s model is named for its whole${figure.kind === "set" ? " and its object" : ""}`,
  );
  assert.lengthOf(
    drawn.pictures,
    figure.kind === "set" ? parts : 0,
    `${name} draws ${figure.kind === "set" ? "its object's one picture on each disc" : "no picture, as a rectangle or a circle draws none"}`,
  );

  for (const [place, picture] of drawn.pictures.entries()) {
    const part = drawn.parts[place];

    assert.isDefined(part, `${name} picture ${String(place)} has its disc`);
    assert.isTrue(
      picture.href.startsWith("data:image/svg+xml;base64,"),
      `${name} picture ${String(place)} is the markup's picture as delivered`,
    );
    assert.strictEqual(
      picture.hidden,
      "true",
      `${name} picture ${String(place)} is hidden from a screen reader`,
    );
    assert.strictEqual(
      picture.pointerEvents,
      "none",
      `${name} picture ${String(place)} takes no tap`,
    );
    assert.isAtMost(
      Math.hypot(picture.centre.x - part.centre.x, picture.centre.y - part.centre.y),
      1.5,
      `${name} picture ${String(place)} is centred on its disc`,
    );
    assert.isTrue(
      picture.width > 0 && Math.hypot(picture.width, picture.height) <= 2 * part.radius + outline,
      `${name} picture ${String(place)} fits within its disc and its ring`,
    );
  }

  for (const [place, part] of drawn.parts.entries()) {
    assert.isAtLeast(
      part.radius,
      targetRadius,
      `${name} part ${String(place)} holds a 44 px disc a tap lands on`,
    );
    assert.strictEqual(part.stroke, colours.outline, `${name} part ${String(place)} outlined #333`);
    assert.strictEqual(part.strokeWidth, "3px", `${name} part ${String(place)} outlined at 3 px`);
    assert.strictEqual(
      part.label,
      `part ${String(place + 1)} of ${String(parts)}`,
      `${name} part ${String(place)} named`,
    );
  }

  assert.isAtMost(largest - smallest, largest * 0.02, `${name}'s parts are equal`);

  if (figure.kind === "rectangle") {
    assert.strictEqual(
      xs.length,
      figure.columns,
      `${name} stands in ${String(figure.columns)} columns`,
    );
    assert.strictEqual(ys.length, figure.rows, `${name} stands in ${String(figure.rows)} rows`);
  }

  if (figure.kind === "set") {
    assert.strictEqual(
      ys.length,
      Math.ceil(figure.parts / figure.perRow),
      `${name}'s objects stand in rows of ${String(figure.perRow)}`,
    );
  }

  holdsShown(golden, drawn);
};

/**
 * Check the shading against SP2: each part of the set shaded is pressed and painted `#4aa3df`;
 * every other part is not pressed and white.
 *
 * @param golden The item.
 * @param drawn What the frame shows.
 * @param shaded The parts shaded, by place.
 */
const holdsShading = (golden: Golden, drawn: Drawn, shaded: ReadonlySet<number>): void => {
  for (const [place, part] of drawn.parts.entries()) {
    const on = shaded.has(place);

    assert.strictEqual(
      part.pressed,
      on ? "true" : "false",
      `${golden.name} part ${String(place)} pressed`,
    );
    assert.strictEqual(
      part.fill,
      on ? colours.shaded : colours.clear,
      `${golden.name} part ${String(place)} ${on ? "shaded" : "clear"}`,
    );
  }
};

/**
 * Whether the figure's rules accept a property set the record writes, its shown model written all
 * together or not at all: a rectangle's rows divide its parts; the shown model's parts are a proper
 * divisor of the parts and its shaded parts fewer than its parts; and a rectangle's shown model is
 * cut no finer than the shaded one along either axis, and both are cut along their length, no more
 * rows than columns.
 *
 * @param properties The set.
 * @returns Whether they accept it.
 */
const figureAccepts = (properties: Written): boolean => {
  const isRectangle = properties["whole"] === "rectangle";
  const parts = Number(properties["parts"]);
  const rows = Number(properties["rows"] ?? "1");
  const columns = parts / rows;

  if (isRectangle && parts % rows !== 0) {
    return false;
  }

  if (properties["shownParts"] === undefined) {
    return true;
  }

  const shownParts = Number(properties["shownParts"]);
  const shownRows = Number(properties["shownRows"] ?? "1");
  const shownColumns = shownParts / shownRows;

  return (
    parts % shownParts === 0 &&
    shownParts < parts &&
    Number(properties["shownShaded"]) < shownParts &&
    (!isRectangle ||
      (shownParts % shownRows === 0 &&
        rows % shownRows === 0 &&
        columns % shownColumns === 0 &&
        columns >= rows &&
        shownColumns >= shownRows))
  );
};

/**
 * The module's property contract, drawn from its record, with the figure's rules.
 */
const propertyContract = contractOf(shadeParts, figureAccepts);

/**
 * The page the rules drive, held for the whole file.
 */
class Shade extends Context.Service<Shade, ShadePage>()("specimen/alpha/shade-parts.test/Shade") {}

/**
 * Open {@link Shade}, closed when the file ends.
 */
const ShadeLayer = Layer.effect(Shade, Effect.orDie(shadePage));

/**
 * Start a fresh frame for an item and require it ready.
 *
 * @param page The page.
 * @param item The item.
 * @param start The response it is bound to, the state it restores and the status.
 * @returns Once the PCI is ready.
 */
const started = Effect.fnUntraced(function* started(
  page: ShadePage,
  item: ShadeItem,
  start: Start,
) {
  const ready = yield* Effect.orDie(page.start(item, start));

  assert.strictEqual(ready.kind, "ready", `the PCI runs: ${JSON.stringify(ready.failure)}`);
});

/**
 * Complete the frame and give the response and state it completed with, and every change it
 * relayed.
 *
 * @param page The page.
 * @returns The completed response and state, and the relayed changes' values.
 */
const finished = Effect.fnUntraced(function* finished(page: ShadePage) {
  const completed: FrameMessage = yield* Effect.orDie(page.complete);
  const messages = yield* Effect.orDie(page.messages);
  const changes = messages.filter((message) => message.kind === "changed");

  return {
    changes: changes.map((change) => change.value),
    response: completed.response,
    state: completed.state,
  };
});

/**
 * Give an item with its properties changed: each named property set, or removed where `undefined`.
 *
 * @param item The item.
 * @param changes The properties to set or remove.
 * @returns The changed item.
 */
const withProperties = (
  item: ShadeItem,
  changes: Readonly<Record<string, string | undefined>>,
): ShadeItem => ({
  ...item,
  properties: Object.fromEntries(
    Object.entries({ ...item.properties, ...changes }).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  ),
});

/**
 * Give an item with its markup replaced.
 *
 * @param item The item.
 * @param markup The markup.
 * @returns The changed item.
 */
const withMarkup = (item: ShadeItem, markup: string): ShadeItem => ({ ...item, markup });

/**
 * How long one case of a box here may run before it is stopped and reported: a hang guard, never a
 * budget.
 */
const caseHang = "5 minutes";

/**
 * How far SP9's finger swipes sideways from a part, in CSS pixels: well past any distance a
 * browser waits for before it takes a touch's move for a pan.
 */
const swipeLength = 240;

/**
 * A case of SP9's box: one of the suite's items, and how far its first part is swiped sideways, in
 * CSS pixels, to the right where positive.
 */
interface Swiped {
  readonly by: number;
  readonly golden: Golden;
}

/**
 * Draw a case of SP9's box: a swipe of {@link swipeLength} to the right or to the left, from the
 * first part of one of the {@link goldens}.
 */
const swipedItems: Gen<Swiped> = (source) => ({
  by: source.draw(boolean) ? swipeLength : -swipeLength,
  golden: source.draw(element(goldens)),
});

/**
 * How many cases {@link swipedItems} draws: every item of the suite, swiped either way.
 */
const SWIPED = goldens.length * 2;

/**
 * The properties the shade-parts PCI's contract gives it, by dataset name (SP6): the figure, its
 * parts and a rectangle's rows, and the equivalence form's shown model, its parts, its shaded parts
 * and a rectangle's rows.
 */
const contract: ReadonlySet<string> = new Set([
  "parts",
  "rows",
  "shownParts",
  "shownRows",
  "shownShaded",
  "whole",
]);

/**
 * The `data-*` attributes QTI 3.0.1's schema declares on `qti-portable-custom-interaction`, by
 * dataset name, the delivery engine's, which the PCI passes over (SP6).
 */
const qtiOwn: ReadonlySet<string> = new Set(["catalogIdref", "qtiSuppressTts"]);

/**
 * The denominators of the Grade 3 forms, the parts a whole or a shown model is cut into (SP6).
 */
const denominators: ReadonlySet<number> = new Set([2, 3, 4, 6, 8]);

/**
 * The goldens SP6's box varies: a rectangle, a circle, and each equivalence form's, a rectangle and
 * a circle, each with no markup; and a set, whose markup is its object's one picture.
 */
const markupless = [
  "rectangle-vertical-4",
  "circle-3",
  "equivalent-rectangle-fourths-eighths",
  "equivalent-circle-halves-eighths",
] as const;

/**
 * The set SP6's box varies, its picture among the parts it varies.
 */
const picturedId = "set-6";

/**
 * The golden SP6's box starts bound to a count or handed a state, and how many parts it has.
 */
const started4 = { name: "rectangle-vertical-4", parts: 4 } as const;

/**
 * A piece of a markup: the set's picture, or a word.
 */
type Piece = "picture" | "word";

/**
 * The set's picture as SP6's box writes it: its `src` as the delivery system hands it, at the
 * delivery system's own URL, or left out, and its `alt`, `width` and `height` each kept or left
 * out.
 */
interface PictureWriting {
  readonly alt: boolean;
  readonly height: boolean;
  readonly src: "as delivered" | "left out" | "the delivery system's own";
  readonly width: boolean;
}

/**
 * A part of an item SP6's box writes otherwise: a property of the contract left out or written as a
 * text, another property written, the equivalence rectangle's two models cut into other rows at
 * once, the markup made of other pieces, the set's picture written otherwise, or the start: a bound
 * count, NULL where none, or a state.
 */
type Variation =
  | {
      readonly kind: "property";
      readonly name: "parts" | "rows" | "shownParts" | "shownRows" | "shownShaded" | "whole";
      readonly written: Option.Option<string>;
    }
  | { readonly kind: "stray"; readonly name: string }
  | { readonly kind: "cut"; readonly rows: number; readonly shownRows: number }
  | { readonly kind: "markup"; readonly pieces: readonly Piece[] }
  | { readonly kind: "picture"; readonly picture: PictureWriting }
  | { readonly kind: "bound"; readonly count: Option.Option<number> }
  | { readonly kind: "state"; readonly shaded: readonly number[] };

/**
 * A case of SP6's box: the golden varied, by name, and its part written otherwise.
 */
interface Varied {
  readonly name: string;
  readonly variation: Variation;
}

/**
 * The texts SP6's box writes a count as: every whole number to 9, written plainly or, from 1, after
 * a leading zero; the empty text; and a letter.
 */
const countTexts: Gen<string> = oneOf<string>([
  map(int(0, 9), String),
  map(int(1, 9), (count) => `0${String(count)}`),
  constant(""),
  constant("x"),
]);

/**
 * Draw the set's picture written otherwise: its source as delivered, at the delivery system's own
 * URL or left out, and its `alt`, width and height each kept or left out.
 */
const pictureVariations: Gen<Variation> = (source) => ({
  kind: "picture",
  picture: {
    alt: source.draw(boolean),
    height: source.draw(boolean),
    src: source.draw(element(["as delivered", "left out", "the delivery system's own"])),
    width: source.draw(boolean),
  },
});

/**
 * Draw a part of an item SP6's box writes otherwise: its figure left out or written as one of the
 * three or a triangle; a count of the contract left out or written as any of {@link countTexts};
 * one of the two properties QTI 3.0.1's schema declares on the element, a misspelt one or one
 * outside the contract written; the markup as any sequence of up to two pieces; and, for the set,
 * its picture written otherwise.
 *
 * @param picture Whether the item is the set, whose picture is varied too.
 * @returns The generator.
 */
const itemVariations = (picture: boolean): Gen<Variation> =>
  oneOf<Variation>([
    (source) => ({
      kind: "property",
      name: "whole",
      written: source.draw(option(element(["circle", "rectangle", "set", "triangle"]))),
    }),
    (source) => ({
      kind: "property",
      name: source.draw(element(["parts", "rows", "shownParts", "shownRows", "shownShaded"])),
      written: source.draw(option(countTexts)),
    }),
    (source) => ({
      kind: "stray",
      name: source.draw(element(["catalogIdref", "qtiSuppressTts", "shownPart", "ssml"])),
    }),
    (source) => ({
      kind: "markup",
      pieces: source.draw(array(element(["picture", "word"]), { max: 2, min: 0 })),
    }),
    ...(picture ? [pictureVariations] : []),
  ]);

/**
 * Draw a start SP6's box gives {@link started4}: bound to NULL or to a count from 0 to one beyond
 * its parts, or handed a state of up to two of its places and the place beyond them, in order,
 * repeating as they may.
 */
const startVariations: Gen<Variation> = oneOf<Variation>([
  (source) => ({ count: source.draw(option(int(0, started4.parts + 1))), kind: "bound" }),
  (source) => ({
    kind: "state",
    shaded: source.draw(nondecreasing(0, started4.parts, { max: 2, min: 0 })),
  }),
]);

/**
 * The equivalence rectangle SP6's box cuts otherwise, and the rows that cut each of its models into
 * equal rows: each divisor of its shaded model's 8 parts and of its shown model's 4.
 */
const cutRectangle = {
  name: "equivalent-rectangle-fourths-eighths",
  rows: [1, 2, 4, 8],
  shownRows: [1, 2, 4],
} as const;

/**
 * Draw the equivalence rectangle's two models cut otherwise at once: each into any rows that divide
 * its parts, so one property alone never decides whether the cuts line up or run along each
 * rectangle's length.
 */
const cutVariations: Gen<Variation> = (source) => ({
  kind: "cut",
  rows: source.draw(element(cutRectangle.rows)),
  shownRows: source.draw(element(cutRectangle.shownRows)),
});

/**
 * Draw a case of SP6's box: each of {@link markupless} or {@link picturedId} with one part written
 * otherwise, the equivalence rectangle cut otherwise, or {@link started4} started otherwise.
 */
const refusalCases: Gen<Varied> = oneOf<Varied>([
  (source) => ({
    name: source.draw(element(markupless)),
    variation: source.draw(itemVariations(false)),
  }),
  (source) => ({ name: picturedId, variation: source.draw(itemVariations(true)) }),
  (source) => ({ name: cutRectangle.name, variation: source.draw(cutVariations) }),
  (source) => ({ name: started4.name, variation: source.draw(startVariations) }),
]);

/**
 * How many cases {@link refusalCases} draws: for each item, 5 figures, 22 texts of each of 5 counts,
 * 4 other properties and 7 markups, and for the set 24 pictures (3 sources by 2 `alt`s by 2 widths
 * by 2 heights); the equivalence rectangle's 12 cuts (4 divisors of 8 by 3 of 4); and 7 bound
 * responses and 21 states.
 */
const REFUSAL_CASES =
  markupless.length * (5 + 5 * 22 + 4 + 7) +
  (5 + 5 * 22 + 4 + 7 + 3 * 2 * 2 * 2) +
  cutRectangle.rows.length * cutRectangle.shownRows.length +
  (7 + 21);

/**
 * The value SP6's box writes a property outside the contract as: for QTI's own two, a value its
 * schema admits (an IDREF of a catalog, and `all` of the suppressions), and for any other a count.
 *
 * @param name The property's dataset name.
 * @returns Its value.
 */
const strayValueOf = (name: string): string => {
  if (name === "catalogIdref") {
    return "stem-read-aloud";
  }

  return name === "qtiSuppressTts" ? "all" : "2";
};

/**
 * An item a case of SP6's box writes, and how it is started.
 */
interface VariedItem {
  readonly item: ShadeItem;
  readonly start: Start;
}

/**
 * Write an item with one part otherwise (SP6).
 *
 * @param item The item.
 * @param variation The part written otherwise.
 * @param picture The set's picture as delivered, a markup's picture piece on any item.
 * @returns The item so written, and how it is started.
 */
const variedOf = (item: ShadeItem, variation: Variation, picture: string): VariedItem => {
  switch (variation.kind) {
    case "property": {
      return {
        item: withProperties(item, {
          [variation.name]: Option.getOrUndefined(variation.written),
        }),
        start: {},
      };
    }
    case "stray": {
      return {
        item: withProperties(item, { [variation.name]: strayValueOf(variation.name) }),
        start: {},
      };
    }
    case "cut": {
      return {
        item: withProperties(item, {
          rows: String(variation.rows),
          shownRows: String(variation.shownRows),
        }),
        start: {},
      };
    }
    case "markup": {
      return {
        item: withMarkup(
          item,
          variation.pieces.map((piece) => (piece === "picture" ? picture : "beads")).join(""),
        ),
        start: {},
      };
    }
    case "picture": {
      const { alt, height, src, width } = variation.picture;
      const sourced = {
        "as delivered": item.markup,
        "left out": item.markup.replace(regex(' src="[^"]*"', "u"), ""),
        "the delivery system's own": item.markup.replace(
          regex(' src="[^"]*"', "u"),
          ' src="https://media.example/bead.svg"',
        ),
      }[src];

      return {
        item: withMarkup(
          item,
          sourced
            .replace(regex(' alt="[^"]*"', "u"), alt ? "$&" : "")
            .replace(regex(' width="[^"]*"', "u"), width ? "$&" : "")
            .replace(regex(' height="[^"]*"', "u"), height ? "$&" : ""),
        ),
        start: {},
      };
    }
    case "bound": {
      return {
        item,
        start: {
          boundTo: Option.match(variation.count, {
            onNone: (): BoundCount => ({ base: null }),
            onSome: (count): BoundCount => ({ base: { integer: count } }),
          }),
        },
      };
    }
    case "state": {
      return { item, start: { state: { shaded: variation.shaded } } };
    }
  }
};

/**
 * Read a count as the contract writes one: a whole number in decimal digits, with no leading zero.
 *
 * @param text The property as written, `undefined` when left out.
 * @returns The count, none when it is not so written.
 */
const countOf = (text: string | undefined): Option.Option<number> =>
  text !== undefined && regex("^(?:0|[1-9][0-9]*)$", "u").test(text)
    ? Option.some(Number(text))
    : Option.none();

/**
 * Tell whether a whole number divides another into equal whole parts.
 *
 * @param count The number divided.
 * @param by The divisor.
 * @returns Whether it divides it.
 */
const divides = (count: number, by: number): boolean => by >= 1 && count % by === 0;

/**
 * Tell whether an equivalence form's shown model fits the model the child shades, as SP6 reads the
 * specification: its parts one of the {@link denominators} and a proper divisor of the shaded
 * model's, the new denominator the larger, at least one of them shaded and not all; and for a
 * rectangle, its rows dividing its parts, the shaded model's rows a multiple of its rows and the
 * shaded model's columns a multiple of its columns, so every cut lines up, and neither rectangle in
 * more rows than columns, both cut along their length.
 *
 * @param properties The PCI's properties.
 * @param parts The shaded model's parts.
 * @param rows A rectangle's rows, none for a circle.
 * @returns Whether the shown model fits.
 */
const shownFits = (
  properties: Readonly<Record<string, string>>,
  parts: number,
  rows: Option.Option<number>,
): boolean => {
  const shownParts = countOf(properties["shownParts"]);
  const shownShaded = countOf(properties["shownShaded"]);

  if (Option.isNone(shownParts) || Option.isNone(shownShaded)) {
    return false;
  }

  const fits =
    denominators.has(shownParts.value) &&
    shownParts.value < parts &&
    divides(parts, shownParts.value) &&
    shownShaded.value >= 1 &&
    shownShaded.value < shownParts.value;

  return Option.match(rows, {
    onNone: () => fits && properties["shownRows"] === undefined,
    onSome: (shadedRows) =>
      Option.match(countOf(properties["shownRows"]), {
        onNone: () => false,
        onSome: (shownRows) => {
          const columns = parts / shadedRows;
          const shownColumns = shownParts.value / shownRows;

          return (
            fits &&
            divides(shownParts.value, shownRows) &&
            divides(shadedRows, shownRows) &&
            divides(columns, shownColumns) &&
            shadedRows <= columns &&
            shownRows <= shownColumns
          );
        },
      }),
  });
};

/**
 * The markup an item hands the PCI, as SP6's rules read it: how many pictures and words it holds,
 * and its picture as written.
 */
interface Markup {
  readonly picture: PictureWriting;
  readonly pictures: number;
  readonly words: number;
}

/**
 * The set's picture as its fixture writes it, delivered.
 */
const asDelivered: PictureWriting = { alt: true, height: true, src: "as delivered", width: true };

/**
 * Give the markup a case of SP6's box hands the PCI.
 *
 * @param name The golden varied.
 * @param variation The part written otherwise.
 * @returns The markup.
 */
const markupOf = (name: string, variation: Variation): Markup => {
  const pictures = name === picturedId ? 1 : 0;

  switch (variation.kind) {
    case "markup": {
      return {
        picture: asDelivered,
        pictures: variation.pieces.filter((piece) => piece === "picture").length,
        words: variation.pieces.filter((piece) => piece === "word").length,
      };
    }
    case "picture": {
      return { picture: variation.picture, pictures, words: 0 };
    }
    case "bound":
    case "cut":
    case "property":
    case "state":
    case "stray": {
      return { picture: asDelivered, pictures, words: 0 };
    }
  }
};

/**
 * Tell whether the PCI can read the start a case gives {@link started4}: bound to NULL or to a
 * count from 1 to its parts, the responses the PCI gives (SP3: no part shaded is NULL, owner's
 * ruling Q6, so 0 is none of them), or handed a state naming each place once, each one of its
 * parts; a case that writes its item otherwise starts with neither.
 *
 * @param variation The part written otherwise.
 * @returns Whether its start is one the PCI reads.
 */
const startReadable = (variation: Variation): boolean => {
  switch (variation.kind) {
    case "bound": {
      return Option.match(variation.count, {
        onNone: () => true,
        onSome: (count) => count >= 1 && count <= started4.parts,
      });
    }
    case "state": {
      return variation.shaded.every(
        (place, index) => place < started4.parts && variation.shaded.indexOf(place) === index,
      );
    }
    case "cut":
    case "markup":
    case "picture":
    case "property":
    case "stray": {
      return true;
    }
  }
};

/**
 * Tell whether a set's markup is its object's one picture, written with its source, its `alt`, its
 * width and its height, and no word.
 *
 * @param markup The markup the PCI is handed.
 * @returns Whether a set's PCI reads it.
 */
const pictureReadable = (markup: Markup): boolean =>
  markup.pictures === 1 &&
  markup.words === 0 &&
  markup.picture.src !== "left out" &&
  markup.picture.alt &&
  markup.picture.width &&
  markup.picture.height;

/**
 * Tell whether the PCI can read an item, as SP6 reads the specification and the PCI's typed
 * contract: no property outside the contract but QTI's own two; a figure of the three, cut into one
 * of the {@link denominators}; a rectangle in rows that divide its parts, no rows for a circle or
 * a set; a shown model only for a rectangle or a circle, written whole and fitting
 * ({@link shownFits}); no markup for a rectangle or a circle, and for a set its one picture with a
 * source, an `alt`, a width and a height, and no word; and a start bound to NULL or to a count
 * from 1 to its parts, the responses the PCI gives (SP3: no part shaded is NULL, owner's ruling Q6,
 * so 0 is none of them), or a state naming each place once, each one of its parts.
 *
 * @param properties The PCI's properties.
 * @param markup The markup it is handed.
 * @param variation The part written otherwise, for its start.
 * @returns Whether it runs.
 */
const readableOf = (
  properties: Readonly<Record<string, string>>,
  markup: Markup,
  variation: Variation,
): boolean => {
  const parts = countOf(properties["parts"]);
  const rows = countOf(properties["rows"]);
  const figure = properties["whole"];
  const shown = ["shownParts", "shownRows", "shownShaded"].some(
    (name) => properties[name] !== undefined,
  );
  const fits = Object.keys(properties).every((name) => contract.has(name) || qtiOwn.has(name));
  const bare = markup.pictures === 0 && markup.words === 0;

  if (
    !fits ||
    !startReadable(variation) ||
    Option.isNone(parts) ||
    !denominators.has(parts.value)
  ) {
    return false;
  }

  if (figure === "rectangle") {
    return (
      Option.isSome(rows) &&
      divides(parts.value, rows.value) &&
      bare &&
      (!shown || shownFits(properties, parts.value, rows))
    );
  }

  if (figure === "circle") {
    return (
      properties["rows"] === undefined &&
      bare &&
      (!shown || shownFits(properties, parts.value, Option.none()))
    );
  }

  return figure === "set" && properties["rows"] === undefined && !shown && pictureReadable(markup);
};

/**
 * Each block of the module no case of this suite runs, reviewed, so a block newly unrun fails and
 * one a case comes to run fails until it is taken out. Reachable, and unrun since QPIE-TESTCULL
 * (97d0637e) deleted the tests that ran them: the reads of a state handed back
 * (`JSON.parse(state)`, its `shaded`, a bound count beside a state), SP5's "the stored response
 * decides between it and a state". No case has reached the rest: a text node's empty content, a
 * circle's part past half a turn, and a held key's repeat, which SP7's presses never send (a press
 * is one keydown and one keyup). Unreachable: the generated reader's integer left out, since the
 * module's only integers, `data-shown-rows` and `data-shown-shaded`, are read only once their
 * group is written whole.
 */
const reviewedUnrun: readonly string[] = [
  "text = written[name];\n    const value = text === undefined  ⟨? undefined⟩",
  'e === node.TEXT_NODE)\n      .map((node) => node.textContent  ⟨?? ""⟩',
  `A\${String(radius)} \${String(radius)} 0 \${end - start > 0.5  ⟨? "1"⟩`,
  '=> {\n    const read          = typeof state === "string"  ⟨? JSON.parse(state)⟩',
  '"object" && read !== null && "shaded" in read ? read.shaded  ⟨: undefined⟩',
  "t shaded = new Set(\n      bound === undefined || stateShaded ⟨?.length⟩",
  "}\n\n      event.preventDefault();\n\n      if (event.repeat)  ⟨{\n        return;\n      }⟩",
];

layer(ShadeLayer)("the shade-parts PCI", (it) => {
  for (const golden of goldens) {
    it.effect(
      `SP0, SP1: ${golden.name} shows nothing before its module runs, then its figure and nothing else`,
      () =>
        Effect.gen(function* screen() {
          const page = yield* Shade;
          const item = yield* Effect.orDie(shadeItem(golden.name));
          const { settled, shown } = yield* Effect.orDie(page.beforeModule(item));

          assert.deepStrictEqual(
            shown,
            { elements: golden.figure.kind === "set" ? ["img"] : [], text: "" },
            `${golden.name}'s frame shows its markup alone while its module loads: a set's is the object's one picture, a rectangle's or a circle's is empty`,
          );
          assert.strictEqual(
            settled.kind,
            "ready",
            `the PCI runs: ${JSON.stringify(settled.failure)}`,
          );

          const drawn = yield* Effect.orDie(page.drawn);

          holdsScreen(golden, drawn);
          holdsShading(golden, drawn, new Set());
        }),
    );

    it.effect(
      `SP2–SP4: ${golden.name} shades and clears a tapped part and gives the count left shaded for every golden response`,
      () =>
        Effect.gen(function* goldenResponses() {
          const page = yield* Shade;
          const item = yield* Effect.orDie(shadeItem(golden.name));

          assert.strictEqual(item.correct, golden.correct, `${golden.name}: its fixture's key`);
          assert.isTrue(
            item.correct >= 1 && item.correct <= partsOf(golden.figure),
            `${golden.name}: its key counts from 1 to its parts`,
          );

          for (const scripted of scriptsOf(golden)) {
            yield* started(page, item, {});
            yield* Effect.orDie(page.tap(scripted.taps));
            holdsShading(golden, yield* Effect.orDie(page.drawn), shadedBy(scripted.taps));

            if (golden.shown !== undefined) {
              const { shownSpots } = yield* Effect.orDie(page.drawn);

              assert.lengthOf(
                shownSpots,
                golden.shown.parts,
                `${golden.name}: each part of the shown model is hit where it is tapped`,
              );
              yield* Effect.orDie(page.tapShown(shownSpots));
              holdsShading(golden, yield* Effect.orDie(page.drawn), shadedBy(scripted.taps));
            }

            const { changes, response, state } = yield* finished(page);
            const expected = responseOf(scripted.shaded);

            assert.strictEqual(
              Equal.equals(response, responseOf(item.correct)),
              scripted.right,
              `${golden.name} ${scripted.name}: match_correct scores the response ${scripted.right ? "1" : "0"} against the key ${String(item.correct)}`,
            );

            const held = [
              [],
              ...scripted.taps.map((_tap, index) => scripted.taps.slice(0, index + 1)),
            ].map((taps) => responseOf(shadedBy(taps).size));

            assert.deepStrictEqual(
              response,
              expected,
              `${golden.name} ${scripted.name}: the response`,
            );
            assertThat(
              Schema.decodeUnknownSync(Schema.Struct({ shaded: Schema.Array(Schema.Number) }))(
                state,
                {
                  onExcessProperty: "error",
                },
              ).shaded,
              allOf([isSortedBy(Order.Number), multisetOf([...shadedBy(scripted.taps)])]),
              `${golden.name} ${scripted.name}: the state names the parts shaded, in ascending order`,
            );

            for (const change of changes) {
              assert.isTrue(
                held.some((each) => Equal.equals(each, change)),
                `${golden.name} ${scripted.name}: every change relayed is a response the taps left, never one the shown model made: ${JSON.stringify(change)}`,
              );
            }

            if (scripted.taps.length > 0) {
              assert.deepStrictEqual(
                changes.at(-1),
                expected,
                `${golden.name} ${scripted.name}: the last change relayed is the response`,
              );
            }
          }
        }),
    );
  }

  it.effect(
    `SP6: an item whose figure, partition, markup or start the PCI cannot read fails to run, and one it can read runs: every one-part variation of a rectangle, a circle, a set and the two equivalence forms, every cut of the equivalence rectangle's two models into rows, and every bound count and state of the rectangle, ${String(REFUSAL_CASES)}`,
    (ctx) =>
      Effect.gen(function* refusals() {
        const page = yield* Shade;
        const picture = (yield* Effect.orDie(shadeItem(picturedId))).markup;

        yield* boxHolds(refusalCases, REFUSAL_CASES);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "a rectangle, a circle, a set of beads and the two equivalence forms, each with one part written otherwise: its figure left out or written as one of the three or a triangle; its parts, rows, shown parts, shown rows or shown shaded parts left out or written as any whole number to 9, plainly or after a leading zero, the empty text or a letter; QTI's own two properties, a misspelt one or one outside the contract written; the markup any sequence of up to two of the set's picture and a word; or, for the set, its picture's source as delivered, at the delivery system's own URL or left out, and its alt, width and height each kept or left out; the equivalence rectangle's two models each cut into any rows that divide its parts, at once; and the rectangle bound to NULL or to a count to one beyond its parts, or handed a state of up to two of its places and the place beyond, in order",
              caseHang,
              coverage: requiredInSpace<"refused" | "runs">(["refused", "runs"]),
              generator: refusalCases,
              literal: ({ name, variation }) => `${name} with ${Formatter.format(variation)}`,
              oracle: {
                kind: "specification",
                name: "SP6 as the suite transcribes the specification and the PCI's typed contract (readableOf): a figure of rectangle, circle or set cut into 2, 3, 4, 6 or 8 parts, each count a whole number with no leading zero; a rectangle in rows that divide its parts, no rows otherwise; a shown model for a rectangle or a circle alone, written whole, its parts a denominator properly dividing the shaded model's, some of them shaded and not all, a rectangle's cuts in line and neither rectangle in more rows than columns; no markup but a set's one picture with its source, alt, width and height; no property outside the contract but QTI's own two; a bound count from 1 to the parts (SP3, ruling Q6: none shaded is NULL), or NULL, and a state naming each place once",
              },
              suite: "alpha/shade-parts-refusals",
            },
            ({ name, variation }, c) =>
              Effect.gen(function* refused() {
                const golden = yield* Effect.orDie(shadeItem(name));
                const { item, start } = variedOf(golden, variation, picture);
                const readable = readableOf(item.properties, markupOf(name, variation), variation);
                const settled = yield* Effect.orDie(page.start(item, start));

                c.note(readable ? "runs" : "refused");
                assert.strictEqual(
                  settled.kind,
                  readable ? "ready" : "failed",
                  `${name} with ${Formatter.format(variation)}: ${JSON.stringify(settled.failure)}`,
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    "SP7: a part is a button the keyboard works: Enter and Space toggle the focused part once each, and a chord or any other key toggles nothing",
    () =>
      Effect.gen(function* keyboard() {
        const page = yield* Shade;
        const golden = goldens.find((each) => each.name === "rectangle-vertical-4");
        const item = yield* Effect.orDie(shadeItem("rectangle-vertical-4"));
        const holds = (shaded: ReadonlySet<number>) =>
          Effect.gen(function* shading() {
            const drawn = yield* Effect.orDie(page.drawn);

            if (golden !== undefined) {
              holdsShading(golden, drawn, shaded);
            }
          });

        yield* started(page, item, {});
        yield* Effect.orDie(page.press(["Tab", "Enter"]));
        yield* holds(new Set([0]));
        yield* Effect.orDie(page.press(["Space"]));
        yield* holds(new Set());
        yield* Effect.orDie(page.press(["Control+Enter", "Alt+Space", "Meta+Enter", "a"]));
        yield* holds(new Set());
        yield* Effect.orDie(page.press(["Enter"]));
        yield* holds(new Set([0]));

        const { response } = yield* finished(page);

        assert.deepStrictEqual(
          response,
          responseOf(1),
          "the response is the one part the keyboard left shaded",
        );
      }),
  );

  it.effect("SP8: a PCI under review takes no tap and has no tab stop", () =>
    Effect.gen(function* review() {
      const page = yield* Shade;
      const golden = goldens.find((each) => each.name === "rectangle-vertical-4");
      const item = yield* Effect.orDie(shadeItem("rectangle-vertical-4"));

      yield* started(page, item, { boundTo: responseOf(2), status: "review" });
      yield* Effect.orDie(page.tap([0, 1, 2, 3]));

      const drawn = yield* Effect.orDie(page.drawn);

      if (golden !== undefined) {
        holdsShading(golden, drawn, new Set([0, 1]));
      }

      for (const part of drawn.parts) {
        assert.strictEqual(part.disabled, "true", "a part under review is disabled");
        assert.strictEqual(part.tabIndex, "-1", "a part under review is no tab stop");
      }

      const { changes, response } = yield* finished(page);

      for (const change of changes) {
        assert.deepStrictEqual(
          change,
          responseOf(2),
          "under review the frame relays only the response it was bound to",
        );
      }

      assert.deepStrictEqual(response, responseOf(2), "the response stays the bound count");
    }),
  );
  it.effect(
    `SP9: a swipe from a part, either way, shades nothing and takes the page nowhere, on every item of the suite: the whole, each model and every part take every touch, ${String(SWIPED)}`,
    (ctx) =>
      Effect.gen(function* swiping() {
        const page = yield* Shade;

        yield* boxHolds(swipedItems, SWIPED);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every item of the suite, its first part swiped sideways 240 CSS pixels to the right or to the left",
              caseHang,
              coverage: noCoverage,
              generator: swipedItems,
              literal: ({ by, golden }) => `${golden.name}, swiped ${String(by)} px`,
              oracle: {
                kind: "specification",
                name: "SP9 as the suite writes it from the specification: the whole, each model and every part take every touch that starts on them (touch-action none), so a swipe shades nothing, relays no response but the empty one, cancels none of the frame's pointers and leaves the page where it was",
              },
              suite: "alpha/shade-parts-swipes",
            },
            ({ by, golden }) =>
              Effect.gen(function* swiped() {
                const { name } = golden;
                const item = yield* Effect.orDie(shadeItem(name));

                yield* started(page, item, {});

                const before = yield* Effect.orDie(page.drawn);

                assert.strictEqual(
                  before.wholeTouchAction,
                  "none",
                  `${name}'s whole takes every touch`,
                );
                assert.strictEqual(
                  before.model?.touchAction,
                  "none",
                  `${name}'s model takes every touch`,
                );
                if (before.shown !== undefined) {
                  assert.strictEqual(before.shown.touchAction, "none", `${name}'s shown model too`);
                }

                for (const part of before.parts) {
                  assert.strictEqual(part.touchAction, "none", `${name}'s parts take every touch`);
                }

                const where = yield* Effect.orDie(page.swipe(0, by));

                assert.strictEqual(
                  where.cancelled,
                  0,
                  `in ${name}, the browser takes no part of it`,
                );
                assert.deepStrictEqual(where.after, where.before, `in ${name}, the page stays put`);
                holdsShading(golden, yield* Effect.orDie(page.drawn), new Set());

                const { changes, response } = yield* finished(page);

                for (const change of changes) {
                  assert.deepStrictEqual(
                    change,
                    responseOf(0),
                    `in ${name}, a swipe changes no response: the frame relays the PCI's response after any input it sees where it differs from the last it relayed, the first time included, so a swipe may relay the empty response, never another`,
                  );
                }

                assert.deepStrictEqual(response, responseOf(0), `in ${name}, nothing is shaded`);
              }),
          ),
        );
      }),
  );

  it.effect(
    `SP10: the module holds to its record of properties: every set it admits runs, and a stray, a missing or another figure's property is refused naming it, ${String(propertyContract.count)} cases`,
    (ctx) =>
      Effect.gen(function* contracted() {
        const page = yield* Shade;
        const drawn = yield* Effect.orDie(shadeItem("rectangle-vertical-4"));
        const pictured = yield* Effect.orDie(shadeItem("set-6"));

        assert.deepStrictEqual(
          propertyContract.unwritten,
          [],
          "every value of the record is one a set the figure's rules accept writes",
        );

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "property sets covering, in each form, each value the record writes (each enumeration value, each integer's two least and two greatest, each text at its least and its most length, each group left out and written whole), each property outside the record beside one of them, each set less a property its form or a group it writes always holds or with one of another form's, and each set writing one property just outside its grammar (below its least, above its most, a leading zero, no enumeration value, a padded text)",
              caseHang: "5 minutes",
              coverage: noCoverage,
              generator: propertyContract.cases,
              literal: caseName,
              oracle: {
                kind: "specification",
                name: "plate's record of the module's properties (shadeParts.properties) and SP10's figure's rules",
              },
              suite: "alpha/shade-parts-contract",
            },
            (contractCase) =>
              Effect.gen(function* refusedOrRun() {
                const item = contractCase.properties["whole"] === "set" ? pictured : drawn;
                const outcome = yield* Effect.orDie(
                  page.start({ ...item, properties: contractCase.properties }, {}),
                );

                judge(
                  shadeParts,
                  contractCase,
                  outcome.kind === "ready" ? "ready" : "failed",
                  yield* Effect.orDie(page.thrown),
                );
              }),
          ),
        );
      }),
  );

  it.effect("applies in every frame no CSS past the floor", () =>
    Effect.gen(function* floorStyles() {
      assert.deepStrictEqual(
        yield* Effect.orDie(chromeFrames.stylesPastFloor()),
        reviewedAppliedStyles,
      );
    }),
  );

  it.effect("runs every block of the module in one frame or another, but the reviewed ones", () =>
    Effect.gen(function* everyBlock() {
      assert.deepStrictEqual(
        yield* Effect.orDie(chromeFrames.unrunModuleBlocks(shadeParts)),
        reviewedUnrun,
      );
    }),
  );
});
