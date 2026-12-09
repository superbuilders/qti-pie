/**
 * The least scale a graphic interaction's stage renders at, so every area is a target a child can
 * hit: 44 CSS px across, the size WCAG 2.2's 2.5.5 Target Size (Enhanced) sets, past the 24 px of
 * 2.5.8 Target Size (Minimum), so the stage never leans on 2.5.8's exception for an equivalent
 * control; and 24 px for a tiled lattice, a graph whose areas tile its plot cell by cell (plate's
 * class `plate-lattice`), where every cell is a target and none is spaced from the next, so 2.5.8's
 * minimum holds with no exception, and AlphaTest drew such cells at 20 to 31 px, which 44 px would
 * have drawn past a thousand pixels wide (the owner's decision Q4 of metis's no-regression plan,
 * 2026-11-22). Pure, and safe to import on the server and the client.
 *
 * An area's target size is the diameter of the largest circle its tap region holds, the points a
 * tap gives it once the areas listed before it have taken the points they share (`tapDiameterOf` in
 * `#plate/graphic/geometry.ts`): a pointer anywhere in that circle is on the area. The stage
 * scales the image, its overlay and every area together, by one factor, so QTI's coordinates stay
 * in the image's authored pixels, the overlay's `viewBox`; the smallest area's diameter, in those
 * pixels, decides the least factor (`StageScale`). Above it the stylesheet draws the stage at the
 * author's own size where its container's width and the host's height budget allow, smaller where
 * they do not and never larger, the image's proportions kept (the stage's sizing,
 * `#plate/ui/graphic/frame.tsx`), and the stage's own region scrolls across where the container is
 * narrower than the floor, the page never (spec-readings reading `image-coordinate-space`).
 *
 * @module
 * @see https://www.w3.org/TR/WCAG22/#target-size-enhanced
 * @see https://www.w3.org/TR/WCAG22/#target-size-minimum
 */
import { Array as Arr } from "effect";
import type { ImageSize } from "#plate/interactions/image-size.ts";
import { tapDiameterOf } from "#plate/graphic/geometry.ts";
import type { GraphicArea } from "#plate/graphic/geometry.ts";

/**
 * The least scale a stage renders at: `floored`, by `factor`, above 0, the factor of its authored
 * size at which its smallest target is its target size across ({@link TargetFloor}), below 1 where
 * the targets are larger than that; or `unconstrained`, for a stage with no target, whose image may
 * be drawn at any size.
 */
export type StageScale =
  | { readonly factor: number; readonly kind: "floored" }
  | { readonly kind: "unconstrained" };

/**
 * The target size a stage never draws an area under, in CSS px, by its floor: `enhanced`, 2.5.5's
 * 44, for every stage; `minimum`, 2.5.8's 24, for a tiled lattice.
 */
const targetSizes = { enhanced: 44, minimum: 24 } as const;

/**
 * Which target size a stage keeps ({@link targetSizes}).
 */
export type TargetFloor = keyof typeof targetSizes;

/**
 * Give the least scale a stage renders at from its smallest target, in authored pixels: the one
 * that makes it its target size across.
 *
 * @param smallestTarget The smallest target's diameter in the image's authored pixels, above 0;
 *   none for a stage with no target, which is unconstrained.
 * @param floor The target size the stage keeps.
 * @returns The scale.
 */
export const stageScaleOf = (smallestTarget: number | undefined, floor: TargetFloor): StageScale =>
  smallestTarget === undefined
    ? { kind: "unconstrained" }
    : { factor: targetSizes[floor] / smallestTarget, kind: "floored" };

/**
 * The smallest target of each set of areas measured, by the image size it was measured at: the
 * measure searches every overlapping area's region, so a stage that renders again with the same
 * areas reads it here. Keyed by the areas' array, which an island holds for its life.
 */
const measured = new WeakMap<readonly GraphicArea[], Map<string, number | undefined>>();

/**
 * Find the smallest target among a stage's areas: the least diameter of an area's tap region, the
 * points a tap gives it once the areas listed before it have taken theirs (`tapDiameterOf`), so an
 * area another overlaps counts at the size a child can actually hit. An area whose region holds no
 * point, one that holds none itself or one wholly hidden by earlier ones, is no target; its
 * hotspot is reached through the interaction's list alone.
 *
 * @param areas The stage's areas, in document order.
 * @param size The image's authored size, which percentages are of.
 * @returns The diameter in authored pixels, above 0; none when no area is a target.
 */
export const smallestTargetOf = (
  areas: readonly GraphicArea[],
  size: ImageSize,
): number | undefined => {
  const key = `${String(size.width)}x${String(size.height)}`;
  const sizes = measured.get(areas) ?? new Map<string, number | undefined>();
  if (sizes.has(key)) {
    return sizes.get(key);
  }

  const smallest = Arr.reduce(areas, undefined, (least: number | undefined, _, index) => {
    const diameter = tapDiameterOf(areas, index, size);

    return diameter === undefined || (least !== undefined && least <= diameter) ? least : diameter;
  });

  sizes.set(key, smallest);
  measured.set(areas, sizes);

  return smallest;
};

/**
 * Give the width a stage never goes below, in whole CSS px: its authored width times its scale's
 * factor, rounded up to a whole pixel so rounding never takes a target under its size; 0 for an
 * unconstrained stage, which may be drawn at any width.
 *
 * @param size The image's authored size.
 * @param scale The stage's scale.
 * @returns The width.
 */
export const floorWidthOf = (size: ImageSize, scale: StageScale): number =>
  scale.kind === "unconstrained" ? 0 : Math.ceil(size.width * scale.factor);
