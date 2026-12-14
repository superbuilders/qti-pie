/**
 * The tap measure of a graphic stage (`tapDiameterOf` in `#plate/graphic/geometry.ts`, its search
 * `deepestBy`, and `smallestTargetOf`, `stageScaleOf` and `floorWidthOf` in
 * `#plate/graphic/scale.ts`) held to WCAG 2.2's measure of a target, the largest circle its region
 * holds, on regions whose answer is known in closed form.
 *
 * - A `rect` the image holds measures its shorter side, exactly, and one of no width is no target.
 * - A triangle the image holds measures above 0 and at most its inscribed circle's diameter, four
 *   times its area over its perimeter, or is no target; one whose vertices lie on one line is none.
 *   Whatever the region, the stage's floor width is a finite number of pixels.
 * - A `rect` the image clips is a `rect`, its diameter its clipped box's shorter side, at once, a
 *   sliver of a ten-trillionth of a pixel as fast as any.
 * - The search's cost on a box of aspect ratio `a` is held to its bound: best-first over square
 *   cells, every cell it splits within `√2` times the resolution of the best depth, so the cells
 *   split along a strip lie on its middle band, two rows at each level, the levels' counts halving
 *   upward from the finest, whose cells are the resolution over `√2` across: at most `2 · 2 · a ·
 *   256 · √2` splits, four reads each, beside the seed's chain to the strip's scale, a read per
 *   level, so linear in `a`, never its square. A box whose every point is hidden, depth -50
 *   everywhere, is given up once no cell's bound is above 0: a cell's bound there is `-50 + half ·
 *   √2`, above 0 for the seed's half of 100 and its quarters' 50, and not for their quarters' 25,
 *   so 21 reads.
 *
 * @module
 * @see https://www.w3.org/TR/WCAG22/#target-size-minimum
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import { element, int, map } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { deepestBy, tapDiameterOf } from "#plate/graphic/geometry.ts";
import type { Box, GraphicArea } from "#plate/graphic/geometry.ts";
import { floorWidthOf, smallestTargetOf, stageScaleOf } from "#plate/graphic/scale.ts";
import type { AreaCoordinate, AreaPoint } from "#plate/interactions/area.ts";
import type { ImageSize } from "#plate/interactions/image-size.ts";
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
 * A point in pixels.
 *
 * @param point The point's x and y.
 * @returns The point.
 */
const at = (point: readonly [number, number]): AreaPoint => ({
  x: px(point[0]),
  y: px(point[1]),
});

/**
 * The 200 by 200 image the regions stand on.
 */
const square: ImageSize = { height: 200, width: 200 };

/**
 * The coordinates a `rect`'s corners are drawn from, on the image's edges, inside it and a half
 * pixel apart.
 */
const rectCoordinates = [0, 10, 10.5, 200] as const;

/**
 * The coordinates a triangle's vertices are drawn from, inside the image.
 */
const triangleCoordinates = [0, 10.5, 110] as const;

/**
 * A region the image holds whole: a `rect` from two corners, or a triangle from three vertices.
 */
type Region =
  | { readonly corners: readonly [number, number, number, number]; readonly kind: "rect" }
  | {
      readonly kind: "triangle";
      readonly vertices: readonly [
        readonly [number, number],
        readonly [number, number],
        readonly [number, number],
      ];
    };

/**
 * Draw one region the image holds whole.
 *
 * @param source The source drawn from.
 * @returns The region.
 */
const region: Gen<Region> = (source) => {
  if (source.draw(element(["rect", "triangle"] as const)) === "rect") {
    const coordinate = element(rectCoordinates);

    return {
      corners: [
        source.draw(coordinate),
        source.draw(coordinate),
        source.draw(coordinate),
        source.draw(coordinate),
      ],
      kind: "rect",
    };
  }

  const coordinate = element(triangleCoordinates);
  const vertex = (): readonly [number, number] => [
    source.draw(coordinate),
    source.draw(coordinate),
  ];

  return { kind: "triangle", vertices: [vertex(), vertex(), vertex()] };
};

/**
 * How many regions {@link region} draws: every `rect` of four coordinates and every triangle of
 * six.
 */
const REGIONS = rectCoordinates.length ** 4 + triangleCoordinates.length ** 6;

/**
 * Give a region's area as the measure reads it.
 *
 * @param drawn The region.
 * @returns The area.
 */
const areaOf = (drawn: Region): GraphicArea => {
  if (drawn.kind === "rect") {
    const [x1, y1, x2, y2] = drawn.corners;

    return { shape: { corner: at([x1, y1]), geometry: "rect", opposite: at([x2, y2]) } };
  }

  const [first, second, third] = drawn.vertices;

  return { shape: { geometry: "poly", vertices: [at(first), at(second), at(third)] } };
};

/**
 * Give the diameter of the largest circle a region holds, in closed form: a `rect`'s shorter side,
 * and a triangle's inscribed circle's, four times its area over its perimeter, 0 for one whose
 * vertices lie on one line.
 *
 * @param drawn The region.
 * @returns The diameter.
 */
const inscribedOf = (drawn: Region): number => {
  if (drawn.kind === "rect") {
    const [x1, y1, x2, y2] = drawn.corners;

    return Math.min(Math.abs(x2 - x1), Math.abs(y2 - y1));
  }

  const [[ax, ay], [bx, by], [cx, cy]] = drawn.vertices;
  const area = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
  const perimeter =
    Math.hypot(bx - ax, by - ay) + Math.hypot(cx - bx, cy - by) + Math.hypot(ax - cx, ay - cy);

  return perimeter === 0 ? 0 : (4 * area) / perimeter;
};

/**
 * Draw the left edge of a rect the image's right edge clips: 200 less a power of ten, from 10 px to
 * `1e-14` px, which is under half a float's step at 200, so the last left is 200 itself.
 */
const clippedLeft: Gen<number> = map(int(-1, 14), (power) => 200 - 10 ** -power);

/**
 * Draw a strip's aspect ratio, a power of ten from 1 to 1000.
 */
const aspectRatio: Gen<number> = map(int(0, 3), (power) => 10 ** power);

describe("the tap measure", () => {
  it.effect(
    `measures a region the image holds as the largest circle it holds, none for none, and sizes its stage finitely: ${String(REGIONS)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(region, REGIONS),
        searched(
          ctx,
          exhaust(
            {
              box: "every rect whose corners stand on 0, 10, 10.5 or 200 px, and every triangle whose vertices stand on 0, 10.5 or 110 px, on a 200 by 200 image",
              caseHang,
              coverage: requiredInSpace<"no target" | "target">(["no target", "target"]),
              generator: region,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "WCAG 2.2 2.5.8: a target's size is the largest circle its region holds; a rect's is its shorter side, a triangle's its inscribed circle's, 4 · area / perimeter",
              },
              suite: "plate/graphic-geometry/tap-measure",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const area = areaOf(drawn);
                const measured = tapDiameterOf([area], 0, square);
                const inscribed = inscribedOf(drawn);
                const named = Formatter.format(drawn);

                c.note(measured === undefined ? "no target" : "target");
                if (inscribed === 0 || drawn.kind === "triangle") {
                  assert.isTrue(
                    measured === undefined || (measured > 0 && measured <= inscribed),
                    `${named}: ${String(measured)} is none, or above 0 and at most ${String(inscribed)}`,
                  );
                } else {
                  assert.strictEqual(measured, inscribed, named);
                }
                assert.isTrue(
                  Number.isFinite(
                    floorWidthOf(
                      square,
                      stageScaleOf(smallestTargetOf([area], square), "enhanced"),
                    ),
                  ),
                  `${named}: the floor width is finite`,
                );
              }),
          ),
        ),
      ),
  );

  it.effect("measures a rect the image clips as its clipped box, however thin", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a rect from x = left to 300 and the image's full height, on a 200 by 500 image, its left 200 less a power of ten from 10 px to 1e-14 px, the last of which rounds to 200",
          caseHang,
          coverage: noCoverage,
          generator: clippedLeft,
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "WCAG 2.2 2.5.8 and QTI 3.0 information model 7.9: a rect clipped to the image is the rect of their overlap, its target size its shorter side, none where it has no width",
          },
          suite: "plate/graphic-geometry/clipped-rect",
        },
        (left) =>
          Effect.sync(() => {
            const clipped = tapDiameterOf(
              [{ shape: { corner: at([left, 0]), geometry: "rect", opposite: at([300, 500]) } }],
              0,
              { height: 500, width: 200 },
            );

            assert.strictEqual(clipped, left === 200 ? undefined : 200 - left);
          }),
      ),
    ),
  );
});

/**
 * Count the depths the search reads on a box, by the signed distance to the box's own edge, and
 * give its answer.
 *
 * @param box The box.
 * @returns The answer's clearance, none for none, and the depths read.
 */
const searchedBox = (
  box: Box,
): { readonly clearance: number | undefined; readonly reads: number } => {
  let reads = 0;
  const found = deepestBy((x, y) => {
    reads += 1;

    return Math.min(x - box.left, box.right - x, y - box.top, box.bottom - y);
  }, box);

  return { clearance: found?.clearance, reads };
};

describe("the search's cost", () => {
  it.effect("is linear in a strip's aspect ratio", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a strip 500 px long, its aspect ratio 1, 10, 100 or 1000",
          caseHang,
          coverage: noCoverage,
          generator: aspectRatio,
          literal: Formatter.format,
          oracle: {
            kind: "universal",
            name: "a box's deepest point is half its shorter side deep, and the best-first search splits at most 2 · 2 · aspect · 256 · √2 cells, four reads each, beside a read per level of the seed's chain",
          },
          suite: "plate/graphic-geometry/search-cost",
        },
        (aspect) =>
          Effect.sync(() => {
            const { clearance, reads } = searchedBox({
              bottom: 500,
              left: 0,
              right: 500 / aspect,
              top: 0,
            });
            const half = 250 / aspect;

            assert.isDefined(clearance);
            assert.isTrue(
              clearance <= half && clearance >= half - (2 * half) / 256,
              `${String(clearance)} is within the resolution below ${String(half)}`,
            );
            assert.isAtMost(reads, 4 * 2 * 2 * aspect * 256 * Math.SQRT2 + 4 * 64);
          }),
      ),
    ),
  );

  it("gives up a wholly hidden box once no cell's bound is above 0", () => {
    let reads = 0;
    const found = deepestBy(
      () => {
        reads += 1;

        return -50;
      },
      { bottom: 200, left: 0, right: 200, top: 0 },
    );

    assert.strictEqual(found, undefined);
    assert.isAtMost(reads, 1 + 4 + 16);
  });
});
