/**
 * How a pointer on the page maps to the image stage's pixels: through the overlay's screen matrix,
 * whose `viewBox` is the image's pixel space, whatever the page scales the image to. The one way
 * the stage, and every primitive drawn on it, reads where a pointer is on the image and how large
 * the image is drawn.
 *
 * An overlay drawn at no size, or not laid out, has a screen matrix that maps the whole image to a
 * point or a line: it has no inverse, which the browser gives as a matrix of `NaN`s, so no pointer
 * maps to a point of the image then, rather than to a point of `NaN`s that no bound refuses.
 *
 * @module
 * @see https://www.w3.org/TR/geometry-1/#dom-dommatrixreadonly-inverse
 */
import type { ImageSize } from "#plate/interactions/image-size.ts";
import type { ImagePoint } from "#plate/graphic/geometry.ts";

/**
 * How many CSS px one of the image's pixels is drawn as on the page, across and down: each
 * positive.
 */
export interface PageScale {
  readonly x: number;
  readonly y: number;
}

/**
 * Map a viewport position to the image's pixels, through an overlay's screen matrix.
 *
 * @param overlay The stage's overlay, whose `viewBox` is the image's pixel space.
 * @param clientX The pointer's `clientX`.
 * @param clientY The pointer's `clientY`.
 * @returns The point, or none while the overlay has no screen matrix or one with no inverse.
 */
export const overlayPointAt = (
  overlay: SVGSVGElement,
  clientX: number,
  clientY: number,
): ImagePoint | undefined => {
  const matrix = overlay.getScreenCTM();
  if (matrix === null) {
    return undefined;
  }

  const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());

  return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : undefined;
};

/**
 * Give how large an overlay draws the image's pixels on the page now, from its screen matrix.
 *
 * @param overlay The stage's overlay.
 * @returns The scale, or none while the overlay has no screen matrix or draws the image at no
 *   size along an axis.
 */
export const overlayScale = (overlay: SVGSVGElement): PageScale | undefined => {
  const matrix = overlay.getScreenCTM();

  return matrix === null || !(matrix.a > 0 && matrix.d > 0)
    ? undefined
    : { x: matrix.a, y: matrix.d };
};

/**
 * Tell whether a point lies on the image, its edges included, as the stage reads a tap.
 *
 * @param at The point, in the image's pixels.
 * @param size The image's size.
 * @returns Whether it is on the image.
 */
export const isOnImage = (at: ImagePoint, size: ImageSize): boolean =>
  at.x >= 0 && at.y >= 0 && at.x <= size.width && at.y <= size.height;
