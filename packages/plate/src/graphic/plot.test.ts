/**
 * A Graphic Gap Match's plot figures (`figuresOf` and `stepsOf` in `#plate/graphic/plot.ts`) held
 * to two invariants of what an SVG can draw, whatever the placements and the response restored:
 *
 * - Every coordinate of every figure is a finite number, so no line is drawn at `NaN`: a gap text
 *   placed on two hotspots draws a line, a `line` or a `segment`, exactly when their middles are
 *   apart, since two that coincide, two concentric circles, give it no direction;
 * - Every step of a dot plot's column lies inside the column's box, however many choices a restored
 *   or reviewed response holds beyond its `match-max`, and the steps tile it from the bottom, each
 *   on the one below.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { figuresOf, stepsOf } from "#plate/graphic/plot.ts";
import type { Figure, PlotSpot } from "#plate/graphic/plot.ts";
import type { Drawing } from "#plate/graphic/geometry.ts";
import type { AreaCoordinate } from "#plate/interactions/area.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * A pixel coordinate.
 *
 * @param value The coordinate, in pixels.
 * @returns The coordinate.
 */
const px = (value: number): AreaCoordinate => ({ percent: false, value });

/**
 * A circle hotspot, in pixels.
 *
 * @param identifier Its identifier.
 * @param centre Its centre.
 * @param r Its radius.
 * @returns The hotspot.
 */
const circle = (identifier: string, centre: readonly [number, number], r: number): PlotSpot => ({
  identifier,
  shape: { centre: { x: px(centre[0]), y: px(centre[1]) }, geometry: "circle", radius: px(r) },
  statistic: undefined,
});

/**
 * The hotspots a line is placed on: two concentric circles, `inner` and `outer`, and `far`, apart
 * from both.
 */
const spots: readonly PlotSpot[] = [
  circle("inner", [50, 50], 10),
  circle("outer", [50, 50], 20),
  circle("far", [150, 90], 10),
];

/**
 * A gap text placed on two hotspots, its line reaching to the plot's edges or between the two.
 */
interface Placed {
  readonly first: string;
  readonly reach: "line" | "segment";
  readonly second: string;
}

/**
 * Draw a gap text's two placements among {@link spots}, the same hotspot twice included.
 *
 * @param source The source drawn from.
 * @returns The placements.
 */
const placed: Gen<Placed> = (source) => {
  const spot = element(["inner", "outer", "far"] as const);

  return {
    first: source.draw(spot),
    reach: source.draw(element(["line", "segment"] as const)),
    second: source.draw(spot),
  };
};

/**
 * How many placements {@link placed} draws: two reaches, each over every ordered pair of three
 * hotspots.
 */
const PLACED = 2 * 3 * 3;

/**
 * Every number a figure is drawn at.
 *
 * @param figure The figure.
 * @returns Its coordinates.
 */
const coordinatesOf = (figure: Figure): readonly number[] =>
  Object.values(figure).filter((value): value is number => typeof value === "number");

/**
 * A dot plot's column and how many choices it holds: its `match-max`, and any count up to twice it
 * and one more.
 */
interface Column {
  readonly held: number;
  readonly n: number;
}

/**
 * The most a column's `match-max` is drawn as.
 */
const mostMatchMax = 5;

/**
 * Draw a column's `match-max` and how many choices it holds.
 *
 * @param source The source drawn from.
 * @returns The column.
 */
const column: Gen<Column> = (source) => {
  const n = source.draw(int(1, mostMatchMax));

  return { held: source.draw(int(0, 2 * n + 1)), n };
};

/**
 * How many columns {@link column} draws: for each `match-max` n from 1 to 5, the 2n + 2 counts from
 * 0 to 2n + 1, 40 in all.
 */
const COLUMNS = 40;

describe("a line through two hotspots", () => {
  it.effect(
    `is drawn at finite coordinates, exactly where their middles are apart: ${String(PLACED)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(placed, PLACED),
        searched(
          ctx,
          exhaust(
            {
              box: "a line or a segment placed on every ordered pair of two concentric circles and a circle apart from both",
              caseHang,
              coverage: requiredInSpace<"drawn" | "none">(["drawn", "none"]),
              generator: placed,
              literal: Formatter.format,
              oracle: {
                kind: "universal",
                name: "SVG draws only finite coordinates, and two points that coincide give a line no direction",
              },
              suite: "plate/graphic-plot/lines",
            },
            ({ first, reach, second }, c) =>
              Effect.sync(() => {
                const figures = figuresOf(
                  reach,
                  [{ identifier: "L", point: undefined, statistic: undefined }],
                  spots,
                  [
                    { chip: "L", target: first },
                    { chip: "L", target: second },
                  ],
                  { height: 200, width: 200 },
                  "left",
                );
                const apart = (first === "far") !== (second === "far");

                c.note(figures.length === 0 ? "none" : "drawn");
                assert.strictEqual(figures.length, apart ? 1 : 0, `${first} and ${second}`);
                assert.isTrue(figures.flatMap(coordinatesOf).every(Number.isFinite));
              }),
          ),
        ),
      ),
  );
});

describe("a dot plot's column", () => {
  it.effect(
    `keeps every step inside its box, a response beyond its match-max included: ${String(COLUMNS)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(column, COLUMNS),
        searched(
          ctx,
          exhaust(
            {
              box: "a column of match-max 1 to 5 holding any count from 0 to twice its match-max and one more",
              caseHang,
              coverage: requiredInSpace<"beyond" | "within">(["beyond", "within"]),
              generator: column,
              literal: Formatter.format,
              oracle: {
                kind: "universal",
                name: "the steps a column stands its choices in lie inside its box, from its bottom up, one on another",
              },
              suite: "plate/graphic-plot/steps",
            },
            ({ held, n }, c) =>
              Effect.sync(() => {
                const drawn: Drawing = {
                  box: { bottom: 100, left: 0, right: 10, top: 20 },
                  geometry: "rect",
                };
                const boxes = stepsOf(drawn, { kind: "at-most", n }, held).flatMap((step) =>
                  step.geometry === "rect" ? [step.box] : [],
                );

                c.note(held > n ? "beyond" : "within");
                assert.strictEqual(boxes.length, held, "a rect for every choice");
                for (const [index, box] of boxes.entries()) {
                  assert.isAtLeast(box.top, 20 - 1e-9, `step ${String(index)}`);
                  assert.strictEqual(box.bottom, index === 0 ? 100 : boxes[index - 1]?.top);
                }
              }),
          ),
        ),
      ),
  );
});
