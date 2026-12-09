/**
 * The tap-point PCI (`urn:fdc:alpha.school:2026:tap-point`) held to the assessment lead's K–5 TEI
 * list (2026-11-19, rows 8 and 9) on the suite's synthetic items (`fixtures/alpha/tap-point/`: two
 * number lines labelled only at their ends, two first-quadrant grids), each run with plate's module
 * file in plate's own PCI frame in headless Google Chrome (`#specimen/alpha/hosted-pci.ts`). The
 * rules are written from the specification, never from the module's code. Where a tick or an
 * intersection is, is read from what is drawn: a line's ticks are its vertical strokes, a grid's
 * columns and rows stand at its axes' numerals.
 *
 * - TP1, the screen: a line shows its ticks evenly spaced, the start's numeral under the first and
 *   the end's under the last, grouped in threes with a comma from 1,000, and no other text, every
 *   numeral inside the drawing; a grid shows every unit numbered on both axes and its two titles
 *   where the item gives them, and no word where it gives none. Nothing is marked.
 * - TP1a, the names: a grid is named by exactly the labels it prints, read from the drawing, "a grid,
 *   labelled " and its x numerals, its y numerals and its titles, each as drawn, ", " between them
 *   and " and " before the last; every intersection is "a point"; its mark is "no point marked" or
 *   "a point marked". No intersection's name and no mark carries a digit, and a tap never changes
 *   an intersection's name. A line is named "a number line, labelled " and the numerals drawn under
 *   its ends, " and " between them, and never its parts; each end tick is "a tick, labelled " and
 *   the numeral drawn under it, and every other tick "a tick"; its mark is "no tick marked" or "a
 *   tick marked". No digit is in any of its names but in the numerals they say, and a tap never
 *   changes a tick's name. Its kills: each slip planted in the module's file that names a tick by
 *   its place, says the parts, says which tick is marked, names an end ungrouped, leaves an end
 *   tick unnamed, or reads an empty line's mark as the grid's fails it.
 * - TP2, tapping: a tap within 20 px of a tick or an intersection (inside its 44 px target) marks it;
 *   a tap on the marked one takes the mark away; a tap on another moves it. One mark at most.
 * - TP3, the response: a line's tick place `{ base: { integer: k } }`, a grid's `{ list: { integer:
 *   [x, y] } }`, NULL with nothing marked; `match_correct` scores the key 1 and a swapped pair 0;
 *   the last change relayed is the response completed with.
 * - TP4, coming back: bound to a point the PCI marks it and gives it back, and so with no binding
 *   does a state stored as the response object; NULL, or a grid's empty list (an empty container is
 *   NULL), marks none.
 * - TP5, refusals: properties it cannot read, the other kind's property, one title without the other,
 *   or markup fail it.
 * - TP6, the keyboard: the figure is a tab stop, the arrows move, Enter or Space taps.
 * - TP7, review: a PCI not interacting takes no tap.
 * - TP8, the property contract: on every property set the module's record in
 *   `@qti-pie/plate/alpha/pci-modules` (`tapPoint.properties`) admits and the kind's rules accept
 *   (a line's end past its start), the PCI runs; a property outside the record is refused naming it
 *   and every name the record holds; and a property the kind always writes left out, one title
 *   without the other, or one of the other kind's, is refused naming it; and a value just outside
 *   its property's grammar is refused (`#specimen/alpha/pci-contract.ts`).
 * - TP9, what a host and a screen reader are told (QTI 3.0.1 Impl 3.7.19): the state is an opaque
 *   text that marks again the point it was taken from; the change event bubbles and is cancelable;
 *   a grid is a grid of rows of cells, each named "a point" (R90f) and each carrying aria-selected,
 *   true on the marked one alone and false on every other, and the square the keyboard is on is the
 *   grid's active cell, the cell of that point.
 *
 * @module
 */
import { assert, layer } from "@effect/vitest";
import { noCoverage } from "@bjornpagen/testing/features";
import { exhaust } from "@bjornpagen/testing/explore";
import { searched } from "@bjornpagen/testing/vitest";
import { regex } from "arkregex";
import { Context, Effect, Exit, Layer, Option } from "effect";
import { tapPoint } from "@qti-pie/plate/alpha/pci-modules";
import { caseName, contractOf, judge } from "#specimen/alpha/pci-contract.ts";
import {
  chromeFrames,
  hostedPage,
  hostedPageServing,
  moduleScript,
} from "#specimen/alpha/hosted-pci.ts";
import type { HostedItem, HostedPage, HostedRunning, Start } from "#specimen/alpha/hosted-pci.ts";
import { anchoredAt, meantFor } from "#specimen/alpha/delivered.ts";
import type { Point, Target } from "#specimen/alpha/delivered.ts";
import { reviewedAppliedStyles } from "#specimen/ui/frame-watch.ts";

/**
 * How far from a point a tap still lands on it: inside half of WCAG 2.2's 44 px target.
 */
const offTarget = 20;

/**
 * What the frame shows: the line's ticks (vertical strokes crossing the line) or the grid's
 * columns and rows (the x numerals' centres across and the y numerals' up), every text drawn, and
 * the marks (circles), each in the frame's document.
 */
interface Figure {
  /**
   * The drawing's view box.
   */
  readonly box: string;
  readonly columns: readonly { readonly at: number; readonly text: string }[];
  /**
   * Whether the whole figure lies inside the frame's width.
   */
  readonly fits: boolean;
  /**
   * Whether every text lies inside the drawing's box, none cut at its edge.
   */
  readonly inside: boolean;
  /**
   * The drawing's box's corner, in the frame's document: where a tap's place inside it is counted
   * from.
   */
  readonly corner: Point;
  readonly marks: readonly Point[];
  /**
   * The figure's accessible name.
   */
  readonly name: string;
  readonly rows: readonly { readonly at: number; readonly text: string }[];
  /**
   * Each tap target's accessible name, in the drawing's order.
   */
  readonly targets: readonly string[];
  readonly texts: readonly string[];
  readonly ticks: readonly Point[];
}

/**
 * Read what the frame shows, in the frame's document.
 *
 * @returns The figure.
 */
const readFigure = (): Figure => {
  const svg = document.querySelector("[data-pci-dom] svg");
  const placed = [...(svg?.querySelectorAll("line, text, circle") ?? [])].map((element) => {
    const box = element.getBoundingClientRect();

    return { centre: { x: box.x + box.width / 2, y: box.y + box.height / 2 }, element };
  });
  const centres = new Map(placed.map(({ centre, element }) => [element, centre]));
  const centre = (element: Element): Point =>
    centres.get(element) ?? { x: Number.NaN, y: Number.NaN };
  const lines = [...(svg?.querySelectorAll("line") ?? [])];
  const strokes = lines.filter((line) => getComputedStyle(line).stroke === "rgb(51, 51, 51)");
  const horizontal = strokes.find((line) => line.getAttribute("y1") === line.getAttribute("y2"));
  const axisY = horizontal === undefined ? Number.NaN : centre(horizontal).y;
  const texts = [...(svg?.querySelectorAll("text") ?? [])];
  const numerals = texts.filter(
    (text) =>
      text.textContent !== "" &&
      text.textContent
        .split("")
        .every((character) => (character >= "0" && character <= "9") || character === ","),
  );
  const below = numerals.filter((text) => text.getAttribute("text-anchor") !== "end");
  const beside = numerals.filter((text) => text.getAttribute("text-anchor") === "end");

  return {
    box: svg?.getAttribute("viewBox") ?? "",
    columns: below.map((text) => ({ at: centre(text).x, text: text.textContent })),
    corner: {
      x: svg?.getBoundingClientRect().x ?? Number.NaN,
      y: svg?.getBoundingClientRect().y ?? Number.NaN,
    },
    fits:
      (svg?.getBoundingClientRect().right ?? Number.POSITIVE_INFINITY) <=
      document.documentElement.clientWidth,
    inside: texts.every((text) => {
      const box = text.getBoundingClientRect();
      const drawing = svg?.getBoundingClientRect();

      return (
        drawing !== undefined &&
        box.left >= drawing.left &&
        box.right <= drawing.right &&
        box.top >= drawing.top &&
        box.bottom <= drawing.bottom
      );
    }),
    marks: [...(svg?.querySelectorAll("circle") ?? [])].map(centre),
    name: svg?.getAttribute("aria-label") ?? "",
    rows: beside.map((text) => ({ at: centre(text).y, text: text.textContent })),
    targets: [...(svg?.querySelectorAll('[data-tap="target"]') ?? [])].map(
      (target) => target.getAttribute("aria-label") ?? "",
    ),
    texts: texts.map((text) => text.textContent),
    ticks: strokes
      .filter((line) => line.getAttribute("x1") === line.getAttribute("x2"))
      .map((line) => ({ x: centre(line).x, y: axisY })),
  };
};

/**
 * Where a line's tick or a grid's intersection is on screen.
 *
 * @param figure What is drawn.
 * @param point The tick's place `[k, 0]` or the intersection `[x, y]`.
 * @returns Its centre.
 */
const placeOf = (figure: Figure, [x, y]: readonly [number, number]): Point => {
  if (figure.ticks.length > 0 && figure.rows.length === 0) {
    return figure.ticks[x] ?? { x: Number.NaN, y: Number.NaN };
  }

  return {
    x: figure.columns.find((column) => Number(column.text) === x)?.at ?? Number.NaN,
    y: figure.rows.find((row) => Number(row.text) === y)?.at ?? Number.NaN,
  };
};

/**
 * The clause of a picture's printed labels: each as printed, ", " between them and " and " before
 * the last, none shortened.
 *
 * @param labels The labels, in order.
 * @returns The clause.
 */
const clauseOf = (labels: readonly string[]): string =>
  labels.length < 2
    ? labels.join("")
    : `${labels.slice(0, -1).join(", ")} and ${labels.at(-1) ?? ""}`;

/**
 * A grid's name as its drawing prints it: its x numerals, its y numerals, then every other text
 * (its titles) in the order drawn.
 *
 * @param figure What is drawn.
 * @returns The name, without its mark.
 */
const printedName = (figure: Figure): string => {
  const numerals = new Set([
    ...figure.columns.map((column) => column.text),
    ...figure.rows.map((row) => row.text),
  ]);

  return `a grid, labelled ${clauseOf([
    ...figure.columns.map((column) => column.text),
    ...figure.rows.map((row) => row.text),
    ...figure.texts.filter((text) => !numerals.has(text)),
  ])}`;
};

/**
 * Whether a name carries a digit.
 *
 * @param name The name.
 * @returns Whether it does.
 */
const hasDigit = (name: string): boolean => regex("\\d", "u").test(name);

/**
 * Require a grid's names: its intersections each "a point", digit-free, one per intersection; its
 * figure named by its printed labels and then its mark, which carries no digit.
 *
 * @param figure What is drawn.
 * @param size The grid's size.
 * @param marked Whether a point is marked.
 * @param why The case.
 */
const assertGridNames = (figure: Figure, size: number, marked: boolean, why: string): void => {
  assert.deepStrictEqual(
    figure.targets,
    Array.from({ length: (size + 1) ** 2 }, () => "a point"),
    `${why}: every intersection is "a point"`,
  );
  assert.isFalse(figure.targets.some(hasDigit), `${why}: no intersection's name has a digit`);

  const mark = marked ? "a point marked" : "no point marked";

  assert.strictEqual(figure.name, `${printedName(figure)}; ${mark}`, `${why}: the figure's name`);
  assert.isFalse(hasDigit(figure.name.slice(figure.name.lastIndexOf(";"))), `${why}: the mark`);
};

/**
 * A name with the labels it says taken out: its ", labelled " clause, up to the mark's "; ".
 *
 * @param name The name.
 * @returns The name without its labels.
 */
const unlabelled = (name: string): string => name.replace(regex(", labelled [^;]*", "u"), "");

/**
 * Require a line's names: each end tick "a tick, labelled " and the numeral drawn under it, every
 * other tick "a tick", one per tick; its figure named by the numerals drawn at its ends and then
 * its mark, "no tick marked" or "a tick marked"; and no digit in any name but in the labels it
 * says.
 *
 * @param figure What is drawn.
 * @param parts The line's parts.
 * @param marked Whether a tick is marked.
 * @param why The case.
 */
const assertLineNames = (figure: Figure, parts: number, marked: boolean, why: string): void => {
  const ends = figure.columns.map((column) => column.text);
  const mark = marked ? "a tick marked" : "no tick marked";

  assert.deepStrictEqual(
    figure.targets,
    [
      `a tick, labelled ${ends[0] ?? ""}`,
      ...Array.from({ length: parts - 1 }, () => "a tick"),
      `a tick, labelled ${ends[1] ?? ""}`,
    ],
    `${why}: each end tick named by its numeral, every other tick "a tick"`,
  );
  assert.strictEqual(
    figure.name,
    `a number line, labelled ${clauseOf(ends)}; ${mark}`,
    `${why}: the figure's name`,
  );
  assert.isFalse(
    [figure.name, ...figure.targets].map(unlabelled).some(hasDigit),
    `${why}: no digit in a name but in the labels it says`,
  );
};

/**
 * A slip planted in the module's file: `original` stands once in `file`, a path from the checkout's
 * root, and `replacement` takes its place.
 */
interface Kill {
  readonly file: string;
  readonly original: string;
  readonly replacement: string;
  readonly why: string;
}

/**
 * The line's names' kills: each a slip a change to the module could make, written into its file.
 */
const kills: readonly Kill[] = [
  {
    file: "packages/plate/src/alpha/pci-modules/tap-point.js",
    original: 'return printed.length === 0 ? "a tick" :',
    replacement: 'return printed.length === 0 ? "a tick, " + String(x) :',
    why: "an inner tick named by its place",
  },
  {
    file: "packages/plate/src/alpha/pci-modules/tap-point.js",
    original: "clauseOf(lineLabels(figure).map(({ numeral }) => numeral))",
    replacement:
      'clauseOf(lineLabels(figure).map(({ numeral }) => numeral)).concat(" in ", String(figure.parts), " equal parts")',
    why: "the figure saying its parts",
  },
  {
    file: "packages/plate/src/alpha/pci-modules/tap-point.js",
    original: "markNames[figure.kind][mark.kind]",
    replacement:
      'markNames[figure.kind][mark.kind] + (mark.kind === "at" ? ", " + String(mark.point[0]) : "")',
    why: "the mark saying which tick",
  },
  {
    file: "packages/plate/src/alpha/pci-modules/tap-point.js",
    original: 'none: "no tick marked"',
    replacement: 'none: "no point marked"',
    why: "an empty line's mark reading the grid's",
  },
  {
    file: "packages/plate/src/alpha/pci-modules/tap-point.js",
    original: "clauseOf(lineLabels(figure).map(({ numeral }) => numeral))",
    replacement: "clauseOf([String(figure.start), String(figure.end)])",
    why: "the figure naming its ends ungrouped",
  },
  {
    file: "packages/plate/src/alpha/pci-modules/tap-point.js",
    original: ".filter(({ tick }) => tick === x)",
    replacement: ".filter(({ tick }) => tick === x && tick === 0)",
    why: "the end tick left unnamed",
  },
];

/**
 * The Appendix C JSON of a line's single integer response, `{ base: null }` for NULL.
 *
 * @param tick The tick's place, `null` for NULL.
 * @returns The JSON.
 */
const lineJson = (tick: number | null) =>
  tick === null ? { base: null } : { base: { integer: tick } };

/**
 * The Appendix C JSON of a grid's ordered integer response, `{ list: null }` for NULL.
 *
 * @param point The point's coordinates, `null` for NULL.
 * @returns The JSON.
 */
const gridJson = (point: readonly number[] | null) =>
  point === null ? { list: null } : { list: { integer: point } };

/**
 * The module's property contract, drawn from its record, with the kind's rule: a line's end past
 * its start.
 */
const propertyContract = contractOf(
  tapPoint,
  (properties) =>
    properties["kind"] !== "line" || Number(properties["end"]) > Number(properties["start"]),
);

/**
 * The page the rules drive, held for the whole file.
 */
class Hosted extends Context.Service<Hosted, HostedPage>()(
  "specimen/alpha/tap-point.test/Hosted",
) {}

/**
 * Open {@link Hosted}, closed when the file ends.
 */
const HostedLayer = Layer.effect(Hosted, Effect.orDie(hostedPage(tapPoint)));

/**
 * How a case starts a frame: the response it is bound to and the state it restores, each absent
 * for none, and the status, `interacting` where absent.
 */
interface Given {
  readonly boundTo?: unknown;
  readonly state?: unknown;
  readonly status?: Start["status"];
}

/**
 * The start a case gives ({@link Given}).
 *
 * @param given The case's start.
 * @returns The start.
 */
const startOf = (given: Given): Omit<Start, "layout"> => ({
  boundTo: Option.fromUndefinedOr(given.boundTo),
  state: Option.fromUndefinedOr(given.state),
  status: given.status ?? "interacting",
});

/**
 * Start a fresh frame for an item and require it ready.
 *
 * @param page The page.
 * @param item The item.
 * @param given The response it is bound to, the state and the status.
 * @returns The frame, running, and what it draws.
 */
const started = Effect.fnUntraced(function* started(
  page: HostedPage,
  item: HostedItem,
  given: Given,
) {
  const ready = yield* Effect.orDie(page.start(item, startOf(given)));

  if (ready.kind === "failed") {
    return assert.fail(`the PCI runs: ${JSON.stringify(ready.failure)}`);
  }

  return { figure: yield* Effect.orDie(ready.running.read(readFigure)), running: ready.running };
});

/**
 * Tap points of the figure, each a little off its centre, inside its target.
 *
 * @param page The page.
 * @param figure What is drawn.
 * @param points The points.
 * @returns Once tapped.
 */
const tapped = (
  page: HostedRunning,
  figure: Figure,
  points: readonly (readonly [number, number])[],
) =>
  Effect.orDie(
    page.tap(
      points.map((point, index): Target => {
        const at = placeOf(figure, point);
        const off = index % 2 === 0 ? offTarget : -offTarget;

        return {
          anchor: anchoredAt(0, 0, at.x + off - figure.corner.x, at.y - off - figure.corner.y),
          meant: meantFor("[data-pci-dom] svg", 0),
        };
      }),
    ),
  );

/**
 * Complete the frame: the response and the state it completed with, and the last change it relayed.
 *
 * @param page The page.
 * @returns All three, as the frame posted them.
 */
const finished = Effect.fnUntraced(function* finished(page: HostedRunning) {
  const completed = yield* Effect.orDie(page.complete);
  const messages = yield* Effect.orDie(page.messages);
  const last = messages.findLast((message) => message.kind === "changed")?.value;

  return { last, response: completed.response, state: completed.state };
});

/**
 * The score `match_correct` gives a response against the item's key.
 *
 * @param item The item.
 * @param response The integers, `null` for NULL.
 * @returns 1 or 0.
 */
const scoreOf = (item: HostedItem, response: readonly number[] | null): number =>
  response !== null &&
  response.length === item.correct.length &&
  response.every((value, index) => value === item.correct[index])
    ? 1
    : 0;

/**
 * An item with its properties changed, each set or removed where `undefined`.
 *
 * @param item The item.
 * @param changes The properties.
 * @returns The changed item.
 */
const withProperties = (
  item: HostedItem,
  changes: Readonly<Record<string, string | undefined>>,
): HostedItem => ({
  ...item,
  properties: Object.fromEntries(
    Object.entries({ ...item.properties, ...changes }).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  ),
});

/**
 * The module's file with a kill's slip planted in it.
 *
 * @param script The module's file.
 * @param planted The kill.
 * @returns The planted file.
 */
const plantedIn = (script: string, planted: Kill): string => {
  assert.strictEqual(
    script.split(planted.original).length,
    2,
    `${planted.why}: its original stands once in the module's file`,
  );

  return script.replace(planted.original, planted.replacement);
};

/**
 * Require the names of a fraction line and a whole-number line, untouched and with a tick marked.
 *
 * @param page The page, serving the module or a planted one.
 * @returns Once required.
 */
const lineNames = (page: HostedPage) =>
  Effect.forEach(
    [
      ["line-0-1-5", 5],
      ["line-40000-50000-10", 10],
    ] as const,
    ([name, parts]) =>
      Effect.gen(function* named() {
        const item = yield* Effect.orDie(page.item(name));
        const { figure, running: ready } = yield* started(page, item, {});

        assertLineNames(figure, parts, false, name);
        yield* tapped(ready, figure, [[2, 0]]);

        const after = yield* Effect.orDie(ready.read(readFigure));

        assertLineNames(after, parts, true, `${name}, a tick marked`);
        assert.deepStrictEqual(after.targets, figure.targets, `${name}: no name moved`);
      }),
    { discard: true },
  );

/**
 * Each block of the module no case of this suite runs, reviewed, so a block newly unrun fails and
 * one a case comes to run fails until it is taken out: none was reached by a test QPIE-TESTCULL
 * (97d0637e) deleted, and no case of the suite reaches it.
 */
const reviewedUnrun: readonly string[] = [
  's                   )         =>\n    names.length < 2\n       ⟨? names.join("")⟩',
  '"number" ? member : Number.NaN));\n\n    return written ? [x  ⟨?? Number.NaN⟩',
  "r : Number.NaN));\n\n    return written ? [x ?? Number.NaN, y  ⟨?? Number.NaN⟩",
  ");\n\n    return written ? [x ?? Number.NaN, y ?? Number.NaN]  ⟨: [Number.NaN, Number.NaN]⟩",
  `: \`\${labels.slice(0, -1).join(", ")} and \${labels.at(-1)  ⟨?? ""⟩`,
  ',\n          }),\n          svgText(document, printed.x[unit]  ⟨?? ""⟩',
  ',\n          }),\n          svgText(document, printed.y[unit]  ⟨?? ""⟩',
  '= 0, width = 0, height = 0] = (svg.getAttribute("viewBox")  ⟨?? ""⟩',
  'e) => node.nodeType !== node.TEXT_NODE || (node.textContent  ⟨?? ""⟩',
  "{\n      if (event.altKey || event.ctrlKey || event.metaKey)  ⟨{\n        return;\n      }⟩",
  "Math.min(xMost, Math.max(0, cursor[0] + (step[0]  ⟨?? 0⟩",
  "Math.min(yMost, Math.max(0, cursor[1] + (step[1]  ⟨?? 0⟩",
];

layer(HostedLayer)("the tap-point PCI", (it) => {
  for (const [name, parts, ends, said] of [
    ["line-0-1-5", 5, ["0", "1"], "a number line, labelled 0 and 1"],
    ["line-0-2-8", 8, ["0", "2"], "a number line, labelled 0 and 2"],
    ["line-40000-50000-10", 10, ["40,000", "50,000"], "a number line, labelled 40,000 and 50,000"],
    [
      "line-990000-1000000-10",
      10,
      ["990,000", "1,000,000"],
      "a number line, labelled 990,000 and 1,000,000",
    ],
  ] as const) {
    it.effect(
      `TP1: ${name} draws its ticks evenly with numerals at its ends alone, nothing marked`,
      () =>
        Effect.gen(function* lineScreen() {
          const page = yield* Hosted;
          const item = yield* Effect.orDie((yield* Hosted).item(name));
          const { figure } = yield* started(page, item, {});
          const gaps = figure.ticks
            .slice(1)
            .map((tick, index) => tick.x - (figure.ticks[index]?.x ?? 0));

          assert.strictEqual(figure.ticks.length, parts + 1, "a tick at each cut and at both ends");
          assert.isTrue(
            gaps.every((gap) => Math.abs(gap - (gaps[0] ?? 0)) < 0.5),
            "equal parts",
          );
          assert.isAtLeast(gaps[0] ?? 0, 44, "a tick's 44 px target clears its neighbours");
          assert.deepStrictEqual(
            figure.texts,
            ends,
            "the numerals of its two ends and nothing else",
          );
          assert.isTrue(
            figure.columns.every(
              (column, index) =>
                Math.abs(column.at - (figure.ticks[index === 0 ? 0 : parts]?.x ?? 0)) < 0.5,
            ),
            "each end's numeral under its tick",
          );
          assert.deepStrictEqual(figure.marks, [], "nothing marked");
          assert.isTrue(figure.fits, "the whole line fits AlphaTest's frame");
          assert.isTrue(figure.inside, "every numeral inside the drawing");
          assert.strictEqual(figure.name, `${said}; no tick marked`);
          assertLineNames(figure, parts, false, name);
          if (ends.every((end) => end.length <= 2)) {
            assert.strictEqual(
              figure.box,
              "0 0 640 136",
              "a line of short numerals keeps its drawing",
            );
          }
        }),
    );
  }

  for (const [name, size, titles, said] of [
    [
      "grid-10",
      10,
      ["Days", "Pages read"],
      "a grid, labelled 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, Days and Pages read",
    ],
    [
      "grid-5",
      5,
      ["Steps", "Height"],
      "a grid, labelled 0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5, Steps and Height",
    ],
    ["grid-6-untitled", 6, [], "a grid, labelled 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5 and 6"],
  ] as const) {
    it.effect(
      `TP1: ${name} numbers every unit on both axes and draws its titles alone, nothing marked`,
      () =>
        Effect.gen(function* gridScreen() {
          const page = yield* Hosted;
          const item = yield* Effect.orDie((yield* Hosted).item(name));
          const { figure } = yield* started(page, item, {});
          const units = Array.from({ length: size + 1 }, (_unused, unit) => String(unit));

          assert.deepStrictEqual(
            figure.columns.map((column) => column.text),
            units,
          );
          assert.deepStrictEqual(
            figure.rows.map((row) => row.text),
            units,
          );
          assert.sameMembers(
            [...figure.texts],
            [...units, ...units, ...titles],
            "the numerals of both axes and its titles, no other word",
          );
          assert.strictEqual(figure.name, `${said}; no point marked`);
          assertGridNames(figure, size, false, name);
          assert.isTrue(figure.inside, "every numeral and title inside the drawing");
          assert.isTrue(
            figure.rows.every(
              (row, index) => index === 0 || row.at < (figure.rows[index - 1]?.at ?? 0),
            ),
            "y counts up the screen",
          );
          assert.deepStrictEqual(figure.marks, [], "nothing marked");
        }),
    );
  }

  it.effect(
    "TP2, TP3: a line marks the tapped tick, unmarks it, moves it, and gives the tick's place",
    () =>
      Effect.gen(function* line() {
        const page = yield* Hosted;
        const item = yield* Effect.orDie((yield* Hosted).item("line-0-1-5"));
        const scripts: readonly (readonly [
          readonly (readonly [number, number])[],
          number | null,
          string,
        ])[] = [
          [[[2, 0]], 2, "the key, 2/5"],
          [[[3, 0]], 3, "3/5"],
          [[[5, 0]], 5, "the end tick, 1"],
          [[[0, 0]], 0, "the start tick, 0"],
          [
            [
              [2, 0],
              [2, 0],
            ],
            null,
            "tapped and untapped",
          ],
          [
            [
              [1, 0],
              [2, 0],
            ],
            2,
            "a change of mind",
          ],
          [[], null, "untouched"],
        ];

        yield* Effect.forEach(
          scripts,
          ([taps, expected, why]) =>
            Effect.gen(function* lineScript() {
              const { figure, running: ready } = yield* started(page, item, {});

              yield* tapped(ready, figure, taps);

              const after = yield* Effect.orDie(ready.read(readFigure));

              assert.strictEqual(
                after.marks.length,
                expected === null ? 0 : 1,
                `${why}: one mark at most`,
              );
              assertLineNames(after, 5, expected !== null, why);
              assert.deepStrictEqual(after.targets, figure.targets, `${why}: no name moved`);

              if (expected !== null) {
                const at = placeOf(after, [expected, 0]);

                assert.isBelow(
                  Math.hypot((after.marks[0]?.x ?? 0) - at.x, (after.marks[0]?.y ?? 0) - at.y),
                  1,
                  `${why}: the ring on its tick`,
                );
              }

              const { last, response } = yield* finished(ready);

              assert.deepStrictEqual(response, lineJson(expected), why);
              assert.deepStrictEqual(
                last,
                taps.length === 0 ? undefined : lineJson(expected),
                `${why}: the last change relayed`,
              );
              assert.strictEqual(
                scoreOf(item, expected === null ? null : [expected]),
                expected === 2 ? 1 : 0,
                `${why}: scored`,
              );
            }),
          { discard: true },
        );
      }),
  );

  it.effect("TP1a's kills: each slip planted in the module's file fails the line's names", () =>
    Effect.gen(function* killed() {
      const script = yield* Effect.orDie(moduleScript(tapPoint));

      yield* lineNames(yield* Hosted);

      const survivors = yield* Effect.forEach(kills, (planted) =>
        Effect.scoped(
          Effect.gen(function* survives() {
            const page = yield* Effect.orDie(
              hostedPageServing(tapPoint, plantedIn(script, planted)),
            );
            const exit = yield* Effect.exit(lineNames(page));

            return Exit.isFailure(exit) ? [] : [planted.why];
          }),
        ),
      );

      assert.deepStrictEqual(survivors.flat(), [], "every slip is caught");
    }),
  );

  it.effect(
    "TP2, TP3: a grid dots the tapped intersection, undots it, moves it, and gives [x, y]",
    () =>
      Effect.gen(function* grid() {
        const page = yield* Hosted;
        const item = yield* Effect.orDie((yield* Hosted).item("grid-10"));
        const scripts: readonly (readonly [
          readonly (readonly [number, number])[],
          readonly number[] | null,
          string,
        ])[] = [
          [[[3, 6]], [3, 6], "the key"],
          [[[6, 3]], [6, 3], "swapped"],
          [[[0, 0]], [0, 0], "the origin"],
          [[[10, 10]], [10, 10], "the far corner"],
          [
            [
              [3, 6],
              [3, 6],
            ],
            null,
            "tapped and untapped",
          ],
          [
            [
              [4, 6],
              [3, 6],
            ],
            [3, 6],
            "a change of mind",
          ],
          [[], null, "untouched"],
        ];

        yield* Effect.forEach(
          scripts,
          ([taps, expected, why]) =>
            Effect.gen(function* gridScript() {
              const { figure, running: ready } = yield* started(page, item, {});

              yield* tapped(ready, figure, taps);

              const after = yield* Effect.orDie(ready.read(readFigure));

              assert.strictEqual(
                after.marks.length,
                expected === null ? 0 : 1,
                `${why}: one dot at most`,
              );
              assertGridNames(after, 10, expected !== null, why);
              assert.deepStrictEqual(after.targets, figure.targets, `${why}: no name moved`);

              if (expected !== null) {
                const at = placeOf(after, [expected[0] ?? 0, expected[1] ?? 0]);

                assert.isBelow(
                  Math.hypot((after.marks[0]?.x ?? 0) - at.x, (after.marks[0]?.y ?? 0) - at.y),
                  1,
                  `${why}: the dot on its intersection`,
                );
              }

              const { last, response } = yield* finished(ready);

              assert.deepStrictEqual(response, gridJson(expected), why);
              assert.deepStrictEqual(
                last,
                taps.length === 0 ? undefined : gridJson(expected),
                `${why}: the last change relayed`,
              );
              assert.strictEqual(
                scoreOf(item, expected),
                why === "the key" || why === "a change of mind" ? 1 : 0,
                `${why}: scored`,
              );
            }),
          { discard: true },
        );
      }),
  );

  it.effect("TP4: coming back, the bound point is marked and given back; NULL marks none", () =>
    Effect.gen(function* resume() {
      const page = yield* Hosted;
      const line = yield* Effect.orDie((yield* Hosted).item("line-0-1-5"));
      const grid = yield* Effect.orDie((yield* Hosted).item("grid-10"));
      const { figure: lineFigure, running: ready } = yield* started(page, line, {
        boundTo: { base: { integer: 2 } },
      });

      assert.strictEqual(lineFigure.marks.length, 1);
      assertLineNames(lineFigure, 5, true, "bound to a tick");
      assert.deepStrictEqual((yield* finished(ready)).response, lineJson(2));
      const { running: ready2 } = yield* started(page, line, { state: lineJson(4) });
      assert.deepStrictEqual(
        (yield* finished(ready2)).response,
        lineJson(4),
        "a state stored as the response object marks its tick",
      );

      const { figure: gridFigure, running: ready3 } = yield* started(page, grid, {
        boundTo: { list: { integer: [3, 6] } },
      });
      const at = placeOf(gridFigure, [3, 6]);

      assertGridNames(gridFigure, 10, true, "bound to a point");

      assert.isBelow(
        Math.hypot((gridFigure.marks[0]?.x ?? 0) - at.x, (gridFigure.marks[0]?.y ?? 0) - at.y),
        1,
      );
      assert.deepStrictEqual((yield* finished(ready3)).response, gridJson([3, 6]));
      const { running: ready4 } = yield* started(page, grid, { state: gridJson([7, 2]) });
      assert.deepStrictEqual(
        (yield* finished(ready4)).response,
        gridJson([7, 2]),
        "a state stored as the response object marks its point",
      );
      assert.deepStrictEqual(
        (yield* started(page, grid, { boundTo: { list: null } })).figure.marks,
        [],
      );
      assert.deepStrictEqual(
        (yield* started(page, grid, { boundTo: { list: { integer: [] } } })).figure.marks,
        [],
        "an empty container is NULL: no point",
      );
      assert.deepStrictEqual((yield* finished(ready4)).response, gridJson(null));
    }),
  );

  it.effect("TP5: an item the PCI cannot read fails to run", () =>
    Effect.gen(function* refused() {
      const page = yield* Hosted;
      const line = yield* Effect.orDie((yield* Hosted).item("line-0-1-5"));
      const grid = yield* Effect.orDie((yield* Hosted).item("grid-10"));
      const cases: readonly (readonly [string, HostedItem, Given])[] = [
        ["no kind", withProperties(line, { kind: undefined }), {}],
        ["an unknown kind", withProperties(line, { kind: "circle" }), {}],
        ["one part", withProperties(line, { parts: "1" }), {}],
        ["thirteen parts", withProperties(line, { parts: "13" }), {}],
        ["an end before the start", withProperties(line, { end: "0", start: "1" }), {}],
        ["a grid's property on a line", withProperties(line, { size: "10" }), {}],
        ["a grid of eleven", withProperties(grid, { size: "11" }), {}],
        ["an empty title", withProperties(grid, { xTitle: "" }), {}],
        ["an x title alone", withProperties(grid, { yTitle: undefined }), {}],
        ["a y title alone", withProperties(grid, { xTitle: undefined }), {}],
        ["an end past a million", withProperties(line, { end: "1000001" }), {}],
        ["a grouped end", withProperties(line, { end: "4,300", start: "4200" }), {}],
        ["a start of a million", withProperties(line, { end: "1000000", start: "1000000" }), {}],
        ["a line's property on a grid", withProperties(grid, { parts: "4" }), {}],
        ["markup", { ...line, markup: "<p>0</p>" }, {}],
        ["markup of text alone", { ...line, markup: "0" }, {}],
        ["a bound tick past the end", line, { boundTo: { base: { integer: 6 } } }],
        ["a bound pair on a line", line, { boundTo: { list: { integer: [3, 0] } } }],
        ["a bound point off the grid", grid, { boundTo: { list: { integer: [4, 11] } } }],
      ];

      yield* Effect.forEach(
        cases,
        ([why, broken, start]) =>
          Effect.gen(function* refusedCase() {
            assert.strictEqual(
              (yield* Effect.orDie(page.start(broken, startOf(start)))).kind,
              "failed",
              why,
            );
          }),
        { discard: true },
      );
    }),
  );

  it.effect("TP6: the keyboard moves over the points and Enter or Space taps", () =>
    Effect.gen(function* keyboard() {
      const page = yield* Hosted;
      const line = yield* Effect.orDie((yield* Hosted).item("line-0-1-5"));
      const grid = yield* Effect.orDie((yield* Hosted).item("grid-10"));

      const { running: ready } = yield* started(page, line, {});
      yield* Effect.orDie(ready.tabIn);
      yield* Effect.orDie(ready.press(["ArrowRight", "ArrowRight", "Enter"]));
      assert.deepStrictEqual((yield* finished(ready)).response, lineJson(2));

      const { running: ready2 } = yield* started(page, grid, {});
      yield* Effect.orDie(ready2.tabIn);
      yield* Effect.orDie(
        ready2.press([
          ...Array.from({ length: 3 }, () => "ArrowRight"),
          ...Array.from({ length: 6 }, () => "ArrowUp"),
          "Space",
          "Space",
        ]),
      );
      assert.deepStrictEqual(
        (yield* finished(ready2)).response,
        gridJson(null),
        "Space taps, and taps again",
      );
      const { running: ready3 } = yield* started(page, grid, {});
      yield* Effect.orDie(ready3.tabIn);
      yield* Effect.orDie(
        ready3.press([
          ...Array.from({ length: 3 }, () => "ArrowRight"),
          ...Array.from({ length: 6 }, () => "ArrowUp"),
          "Space",
        ]),
      );
      assert.deepStrictEqual((yield* finished(ready3)).response, gridJson([3, 6]));
    }),
  );

  it.effect("TP7: in review the PCI takes no tap", () =>
    Effect.gen(function* review() {
      const page = yield* Hosted;
      const grid = yield* Effect.orDie((yield* Hosted).item("grid-10"));
      const { figure, running: ready } = yield* started(page, grid, {
        boundTo: { list: { integer: [3, 6] } },
        status: "closed",
      });

      yield* tapped(ready, figure, [[1, 1]]);
      yield* Effect.orDie(ready.press(["Enter"]));

      const at = placeOf(figure, [3, 6]);
      const after = yield* Effect.orDie(ready.read(readFigure));

      assertGridNames(after, 10, true, "in review");
      assert.strictEqual(after.marks.length, 1);
      assert.isBelow(
        Math.hypot((after.marks[0]?.x ?? 0) - at.x, (after.marks[0]?.y ?? 0) - at.y),
        1,
      );
    }),
  );

  it.effect(
    `TP8: the module holds to its record of properties: every set it admits runs, and a stray, a missing or the other kind's property is refused naming it, ${String(propertyContract.count)} cases`,
    (ctx) =>
      Effect.gen(function* contracted() {
        const page = yield* Hosted;
        const line = yield* Effect.orDie((yield* Hosted).item("line-0-1-5"));

        assert.deepStrictEqual(
          propertyContract.unwritten,
          [],
          "every value of the record is one a set the suite's rules accept writes",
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
                name: "plate's record of the module's properties (tapPoint.properties) and TP8's kind's rules",
              },
              suite: "alpha/tap-point-contract",
            },
            (contractCase) =>
              Effect.gen(function* refusedOrRun() {
                const outcome = yield* Effect.orDie(
                  page.start({ ...line, properties: contractCase.properties }, startOf({})),
                );

                judge(
                  tapPoint,
                  contractCase,
                  outcome.kind === "ready" ? "ready" : "failed",
                  outcome.kind === "ready"
                    ? yield* Effect.orDie(outcome.running.thrown)
                    : outcome.thrown,
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    "TP9: the host and a screen reader are told the state, the change and each square",
    () =>
      Effect.gen(function* toldTheGrid() {
        const page = yield* Hosted;
        const grid = yield* Effect.orDie((yield* Hosted).item("grid-10"));

        const { running: ready } = yield* started(page, grid, {});
        yield* Effect.orDie(
          ready.read(() => {
            document.querySelector("[data-pci-dom]")?.addEventListener(
              "qti-interaction-changed",
              (event) => {
                document.body.dataset["seen"] =
                  `${String(event.bubbles)} ${String(event.cancelable)}`;
              },
              { once: true },
            );

            return true;
          }),
        );
        yield* Effect.orDie(ready.tabIn);
        yield* Effect.orDie(
          ready.press([
            ...Array.from({ length: 3 }, () => "ArrowRight"),
            ...Array.from({ length: 6 }, () => "ArrowUp"),
            "Space",
          ]),
        );

        const told = yield* Effect.orDie(
          ready.read(() => {
            const figure = document.querySelector('[role="grid"]');
            const rows = figure === null ? [] : [...figure.querySelectorAll('[role="row"]')];
            const gridcells = [...document.querySelectorAll('[role="gridcell"]')];
            const active = figure?.querySelector(
              `[id="${figure.getAttribute("aria-activedescendant") ?? ""}"]`,
            );

            return {
              active:
                active instanceof SVGElement
                  ? `${active.dataset["x"] ?? ""},${active.dataset["y"] ?? ""}`
                  : "",
              cells: rows.map((row) =>
                [...row.querySelectorAll('[role="gridcell"]')].map((cell) =>
                  cell instanceof SVGElement
                    ? `${cell.dataset["x"] ?? ""},${cell.dataset["y"] ?? ""}`
                    : "",
                ),
              ),
              seen: document.body.dataset["seen"] ?? "",
              selected: gridcells
                .filter((cell) => cell.getAttribute("aria-selected") === "true")
                .map((cell) =>
                  cell instanceof SVGElement
                    ? `${cell.dataset["x"] ?? ""},${cell.dataset["y"] ?? ""}`
                    : "",
                ),
              selection: {
                false: gridcells.filter((cell) => cell.getAttribute("aria-selected") === "false")
                  .length,
                none: gridcells.filter((cell) => !cell.hasAttribute("aria-selected")).length,
                true: gridcells.filter((cell) => cell.getAttribute("aria-selected") === "true")
                  .length,
              },
            };
          }),
        );
        const { state } = yield* finished(ready);

        assert.deepStrictEqual(
          told.cells,
          Array.from({ length: 11 }, (_unused, row) =>
            Array.from({ length: 11 }, (_also, x) => `${String(x)},${String(10 - row)}`),
          ),
          "a row for each y from 10 at the top down to 0, its cells x from 0 to 10",
        );
        assert.strictEqual(told.seen, "true true", "the change bubbles and is cancelable");
        assert.deepStrictEqual(
          told.selection,
          { false: 120, none: 0, true: 1 },
          "every cell says whether it is selected, the marked one alone true",
        );
        assert.deepStrictEqual(told.selected, ["3,6"], "the marked square is the point tapped");
        assert.strictEqual(
          told.active,
          "3,6",
          "the active cell is the square the keyboard is on, at the point the keys reached",
        );
        assert.isString(state, "the state is a text");
        const { running: ready2 } = yield* started(page, grid, { state });
        assert.deepStrictEqual(
          (yield* finished(ready2)).response,
          gridJson([3, 6]),
          "the text marks its point again",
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
        yield* Effect.orDie(chromeFrames.unrunModuleBlocks(tapPoint)),
        reviewedUnrun,
      );
    }),
  );
});
