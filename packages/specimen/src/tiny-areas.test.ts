/**
 * A tiny area stays under the 24 CSS px WCAG 2.5.8 asks of a target, so plate's stage scales the
 * picture up for it, however its coordinates are written: every Hotspot of tiny areas on a huge
 * picture, whose areas a percentage of a side of more than 1200 px could not draw under it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr } from "effect";
import { areasOf } from "#specimen/kinds/graphic.ts";
import { roster } from "#specimen/kinds/index.ts";
import { everyOf, kindQuery } from "#specimen/test/kinds.ts";

/**
 * How far a polygon's points reach along one axis.
 *
 * @param coords Its coordinates, x and y alternating.
 * @param axis 0 for x, 1 for y.
 * @returns The greatest less the least.
 */
const spanOf = (coords: readonly number[], axis: 0 | 1): number => {
  const along = coords.filter((_, at) => at % 2 === axis);

  return (
    Arr.reduce(along, Number.NEGATIVE_INFINITY, (most, each) => Math.max(most, each)) -
    Arr.reduce(along, Number.POSITIVE_INFINITY, (least, each) => Math.min(least, each))
  );
};

describe("tiny areas", () => {
  it("keeps every tiny area under 24 px, on a huge picture written in percentages too", () => {
    const held = kindQuery("hotspot", ["areas", "stage-aspect", "stage-geometry"], {
      "stage-coordinates": "percent",
      "stage-extent": "tiny",
      "stage-scale": "huge",
    });
    const across = everyOf(roster.hotspot.arm(held)).flatMap((arm) =>
      areasOf(arm.settings.stage, arm.settings.areas).map((area): number => {
        const [x = 0, y = 0, third = 0, fourth = 0] = area.coords;
        switch (area.geometry) {
          case "rect": {
            return Math.max(third - x, fourth - y);
          }
          case "circle": {
            return 2 * third;
          }
          case "ellipse": {
            return 2 * Math.max(third, fourth);
          }
          case "poly": {
            break;
          }
        }

        return Math.max(spanOf(area.coords, 0), spanOf(area.coords, 1));
      }),
    );

    assert.isAbove(across.length, 0);
    assert.isBelow(
      Arr.reduce(across, 0, (most, each) => Math.max(most, each)),
      24,
      "every tiny area spans under 24 px",
    );
  });
});
