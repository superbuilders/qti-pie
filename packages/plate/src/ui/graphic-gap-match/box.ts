/**
 * Where a Graphic Gap Match draws the choices a hotspot holds: an upright box its area holds,
 * centred on the area's interior point, so a choice drawn inside the box sits wholly inside the
 * area. QTI asks it of this interaction: "It must be clear to the candidate which hotspot each
 * choice has been associated with. When associated, choices must appear wholly inside the gaps if
 * at all possible and, where overlaps are required, should not hide each other completely" (QTI
 * 3.0 information model 5.60). A bounding box's centre can lie outside a concave area, so the box
 * stands on the area's interior point (`interiorOf`), never on that centre. Pure, and safe to
 * import on the server and the client.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_GraphicGapMatchInteraction
 */
import { interiorOf } from "#plate/graphic/geometry.ts";
import type { Drawing } from "#plate/graphic/geometry.ts";

/**
 * An upright box inside an area, in the image's pixels: its centre, `x` and `y`, and its `width`
 * and `height`.
 */
export interface PlacedBox {
  readonly height: number;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

/**
 * Give the box a hotspot's placed choices are drawn in: an upright box the area holds, centred on
 * its interior point. A `rect` is its own box. A `circle`'s is the square inside it, `r·√2` on a
 * side. An `ellipse`'s is the largest upright box inside it, `rx·√2` by `ry·√2`. A `poly`'s is the
 * square inside the largest circle around its deepest point, the circle of the point's clearance,
 * which the polygon holds whatever its concavity.
 *
 * @param drawing The hotspot's drawing, or a step of its column's.
 * @returns The box.
 */
export const placedBoxOf = (drawing: Drawing): PlacedBox => {
  switch (drawing.geometry) {
    case "circle": {
      const side = drawing.r * Math.SQRT2;

      return { height: side, width: side, x: drawing.cx, y: drawing.cy };
    }
    case "ellipse": {
      return {
        height: drawing.ry * Math.SQRT2,
        width: drawing.rx * Math.SQRT2,
        x: drawing.cx,
        y: drawing.cy,
      };
    }
    case "poly": {
      const interior = interiorOf(drawing);
      const side = interior.clearance * Math.SQRT2;

      return { height: side, width: side, x: interior.x, y: interior.y };
    }
    case "default":
    case "rect": {
      const { bottom, left, right, top } = drawing.box;

      return {
        height: bottom - top,
        width: right - left,
        x: (left + right) / 2,
        y: (top + bottom) / 2,
      };
    }
  }
};
