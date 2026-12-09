/**
 * Select Point's points as its island changes them: each step a child takes, a mark, a move or a
 * removal, with the one refusal, a mark past `max-choices`, and which marker a tap or the
 * keyboard's cross reaches. Pure, and safe to import on the server and the client. A point is a
 * whole pixel of the image (`Pixel` in `#plate/ui/graphic/pixels.ts`), which reads and writes the
 * response's values and moves the cross.
 *
 * A point is two whole numbers, x then y, in the image's own pixels from its top-left corner (QTI's
 * `point` base type, information model 5.128), and a Select Point's response holds each point as
 * one `point` value, its two coordinates. Every point a step gives lies on the image, from 0 to its
 * width across and from 0 to its height down, so the core's validation accepts it under either
 * tier.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_SelectPointInteraction
 */
import type { ImagePoint } from "#plate/graphic/geometry.ts";
import type { Pixel } from "#plate/ui/graphic/pixels.ts";
import type { Picks } from "#plate/interactions/picks.ts";

/**
 * One step a child takes, as its points come out of it: a point marked or moved, by its index among
 * the points, where it now is, and the points after it; a point removed, by the index it had, and
 * the points after it; or a mark refused, with the most points the interaction takes. A refused
 * step carries no points: nothing changes.
 */
export type Step =
  | {
      readonly at: Pixel;
      readonly index: number;
      readonly kind: "marked" | "moved";
      readonly points: readonly Pixel[];
    }
  | { readonly index: number; readonly kind: "removed"; readonly points: readonly Pixel[] }
  | { readonly kind: "refused"; readonly limit: number };

/**
 * The radii around a point, in the image's pixels, within which a tap or the keyboard's cross
 * reaches its marker, across and down: the marker's reach on the page divided by the image's
 * scale on each axis.
 */
export interface Reach {
  readonly x: number;
  readonly y: number;
}

/**
 * Mark a point: for `one`, the one point, moved there when one is marked already; else one more
 * point after the others, refused when they hold `at-most`'s `n` already.
 *
 * @param points The points.
 * @param at The point to mark.
 * @param picks How many points the child marks: `one` for a `single` response, or a `multiple` one
 *   whose `max-choices` is 1; else `any`, for a `max-choices` of 0, the XSD's default, which is no
 *   limit (5.128.2), or `at-most` `max-choices`.
 * @returns The step.
 */
export const mark = (points: readonly Pixel[], at: Pixel, picks: Picks): Step => {
  if (picks.kind === "one") {
    return { at, index: 0, kind: points.length === 0 ? "marked" : "moved", points: [at] };
  }

  if (picks.kind === "at-most" && points.length >= picks.n) {
    return { kind: "refused", limit: picks.n };
  }

  return { at, index: points.length, kind: "marked", points: [...points, at] };
};

/**
 * Give the step that removes the point at an index the points hold.
 *
 * @param points The points.
 * @param index The point's index, one the points hold.
 * @returns The step, the later points one place earlier.
 */
const removal = (points: readonly Pixel[], index: number): Step => ({
  index,
  kind: "removed",
  points: points.filter((_, at) => at !== index),
});

/**
 * Remove a point.
 *
 * @param points The points.
 * @param index The point's index.
 * @returns The step, the later points one place earlier; none for an index no point has.
 */
export const remove = (points: readonly Pixel[], index: number): Step | undefined =>
  Object.hasOwn(points, index) ? removal(points, index) : undefined;

/**
 * Move a point.
 *
 * @param points The points.
 * @param index The point's index.
 * @param to Where it goes.
 * @returns The step, the point in its place among the others; none for an index no point has.
 */
export const move = (points: readonly Pixel[], index: number, to: Pixel): Step | undefined =>
  Object.hasOwn(points, index)
    ? {
        at: to,
        index,
        kind: "moved",
        points: points.map((point, at) => (at === index ? to : point)),
      }
    : undefined;

/**
 * Find the point whose marker reaches a position: the last listed whose ellipse of the reach's
 * radii around it holds the position, boundary included, since a later marker is drawn over an
 * earlier one and a tap reaches the one on top.
 *
 * @param points The points.
 * @param at The position, in the image's pixels.
 * @param reach The marker's radii, in the image's pixels.
 * @returns The point's index, or none.
 */
export const markerAt = (
  points: readonly Pixel[],
  at: ImagePoint,
  reach: Reach,
): number | undefined => {
  const index = points.findLastIndex(
    (point) => ((at.x - point.x) / reach.x) ** 2 + ((at.y - point.y) / reach.y) ** 2 <= 1,
  );

  return index === -1 ? undefined : index;
};

/**
 * Take a press at a point, as a tap there or Enter with the cross there takes it: remove the point
 * whose marker reaches it, else mark it.
 *
 * @param points The points.
 * @param at The point pressed.
 * @param picks How many points the child marks.
 * @param reach The marker's radii, in the image's pixels.
 * @returns The step.
 */
export const pressAt = (points: readonly Pixel[], at: Pixel, picks: Picks, reach: Reach): Step => {
  const hit = markerAt(points, at, reach);

  return hit === undefined ? mark(points, at, picks) : removal(points, hit);
};
