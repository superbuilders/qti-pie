/**
 * The points a child puts on a graphic interaction's image, a Select Point's points and a Position
 * Object's copies, as their islands hold and write them: each a whole pixel of the image
 * ({@link Pixel}), the one form a QTI `point` value takes (two integers, information model 5.128),
 * so only a whole pixel reaches the `bigint` a response holds. One module for both kinds, with the
 * keyboard's steps and the drag threshold they share. Pure, and safe to import on the server and
 * the client.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_SelectPointInteraction
 */
import { Brand } from "effect";
import { dragThreshold } from "@ui-sdk/core";
import type { ImageSize } from "#plate/interactions/image-size.ts";
import type { ImagePoint } from "#plate/graphic/geometry.ts";

/**
 * A whole pixel of the image, in its own pixels from its top-left corner: each coordinate a whole
 * number, as {@link nearestPixel}, {@link pixelOn} and {@link pixelsOf} give it.
 */
export type Pixel = Brand.Branded<ImagePoint, "Pixel">;

/**
 * The brand of a {@link Pixel}, which {@link pixel} alone applies.
 */
const branded = Brand.nominal<Pixel>();

/**
 * Give the whole number a coordinate stands for, for any number at all: the nearest whole number,
 * held within the largest finite numbers (themselves whole), and 0 for NaN, so `BigInt` takes
 * whatever it gives.
 *
 * @param value The coordinate.
 * @returns A finite whole number.
 * @constraint A response's integer is unbounded (reading `integer-unbounded`), and `Number` of a
 *   `bigint` from 2^1024 up is `Infinity`, which `BigInt` refuses with `RangeError`.
 */
const whole = (value: number): number =>
  Number.isNaN(value)
    ? 0
    : Math.round(Math.min(Number.MAX_VALUE, Math.max(-Number.MAX_VALUE, value)));

/**
 * Mint a {@link Pixel}: the one mint, which makes each coordinate a finite whole number itself
 * ({@link whole}), so no pixel holds a fraction or an infinity whatever its caller computed, and
 * every pixel's coordinates are integers `BigInt` takes ({@link valuesOf}).
 *
 * @param x The coordinate across.
 * @param y The coordinate down.
 * @returns The pixel.
 * @constraint An image's size is fractional where its author wrote one dimension alone (`sizeOf`
 *   scales the other by the natural aspect), so a coordinate clamped to that size is a fraction at
 *   the far edge, and `BigInt` throws `RangeError` on a fraction, mid-answer.
 */
const pixel = (x: number, y: number): Pixel => branded({ x: whole(x), y: whole(y) });

/**
 * Give the whole pixel nearest a point, off the image included, where a dragged point is drawn.
 *
 * @param at The point, in the image's pixels, finite.
 * @returns The pixel.
 */
export const nearestPixel = (at: ImagePoint): Pixel => pixel(at.x, at.y);

/**
 * Give the whole number nearest a coordinate, no lower than 0 and no higher than the last whole
 * pixel of a side, which a fractional side's far edge passes.
 *
 * @param value The coordinate.
 * @param bound The image's side along it, a fraction where the author wrote one dimension alone.
 * @returns The coordinate on the image, a whole number.
 */
const onSide = (value: number, bound: number): number =>
  Math.min(Math.floor(bound), Math.max(0, Math.round(value)));

/**
 * Give the pixel of the image a point lands on: the nearest whole pixel, held to the image, from 0
 * to its width across and from 0 to its height down, the bounds `validate-responses` holds a
 * posted point to, so a pointer mapped to the image's pixels, or an arrow pressed at its edge,
 * gives a point the core accepts.
 *
 * @param at The point, in the image's pixels, finite.
 * @param size The image's size.
 * @returns The pixel.
 */
export const pixelOn = (at: ImagePoint, size: ImageSize): Pixel =>
  pixel(onSide(at.x, size.width), onSide(at.y, size.height));

/**
 * Give the middle of the image, on a whole pixel: where Select Point's cross starts, and where a
 * Position Object's copy picked up from its object waits.
 *
 * @param size The image's size.
 * @returns The pixel.
 */
export const middleOf = (size: ImageSize): Pixel =>
  pixelOn({ x: size.width / 2, y: size.height / 2 }, size);

/**
 * Read the pixels a response's point values hold, one per value, in order: each value's two
 * coordinates, x then y, whole numbers as QTI's `point` holds them.
 *
 * @param values The response's point values.
 * @returns The pixels, in order.
 */
export const pixelsOf = (values: readonly (readonly [bigint, bigint])[]): readonly Pixel[] =>
  values.map(([x, y]) => pixel(Number(x), Number(y)));

/**
 * Write the point values pixels hold: each pixel's two coordinates, x then y.
 *
 * @param pixels The pixels, in order.
 * @returns The values, one per pixel.
 */
export const valuesOf = (pixels: readonly Pixel[]): readonly (readonly [bigint, bigint])[] =>
  pixels.map((each) => [BigInt(each.x), BigInt(each.y)]);

/**
 * How many of the image's own pixels an arrow key moves a point, and how many Shift with an arrow
 * moves it: one, and ten.
 */
const arrowSteps = { far: 10, near: 1 } as const;

/**
 * An arrow key's direction across and down. Left and Right are the image's own, whatever the
 * page's direction, since a point's x counts from the image's left edge.
 */
const directions = {
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
} as const satisfies Readonly<Record<string, readonly [x: number, y: number]>>;

/**
 * Tell whether a key is an arrow, which moves a point.
 *
 * @param key The key, `KeyboardEvent.key`.
 * @returns Whether it is one of {@link directions}.
 */
const isArrow = (key: string): key is keyof typeof directions => Object.hasOwn(directions, key);

/**
 * Move a point for an arrow key: one of the image's own pixels along the arrow, ten with Shift,
 * held to the image.
 *
 * @param from Where the point is.
 * @param key The key, `KeyboardEvent.key`.
 * @param far Whether Shift is held.
 * @param size The image's size.
 * @returns Where the point goes, or none for a key that is no arrow.
 */
export const nudge = (
  from: Pixel,
  key: string,
  far: boolean,
  size: ImageSize,
): Pixel | undefined => {
  if (!isArrow(key)) {
    return undefined;
  }

  const step = far ? arrowSteps.far : arrowSteps.near;
  const [across, down] = directions[key];

  return pixelOn({ x: from.x + across * step, y: from.y + down * step }, size);
};

/**
 * How far a finger or pen moves, in CSS px, before a press on a point is a drag. UI SDK's
 * `dragThreshold` of 3 suits a mouse; a child's fingertip drifts further during a tap, and
 * Android's own touch slop is 8 dp, so a touch or pen press waits for more.
 */
const touchThreshold = 10;

/**
 * Give how far a pointer moves before its press is a drag.
 *
 * @param pointerType The press's `pointerType`.
 * @returns The threshold, in CSS px: UI SDK's for a mouse, {@link touchThreshold} for a finger or a
 *   pen.
 */
export const thresholdOf = (pointerType: string): number =>
  pointerType === "mouse" ? dragThreshold : touchThreshold;
