/**
 * The closed vocabulary the counter tray's suite (`counter-tray.test.ts`) moves counters with, the
 * domain itself, never cases a person chose: the tray's two zones, the inputs a child drags with,
 * the gestures a drag and taps make, and the places the rules name for a drag to be let go.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";
import { dragGestureNames, tapGestureNames, zoneNames } from "#specimen/alpha/counter-tray.ts";
import type { Spot } from "#specimen/alpha/counter-tray.ts";

/**
 * The tray's two zones, from their one roster (`zoneNames`) (CT1).
 */
export const zones = dictionary(zoneNames);

/**
 * The inputs a child drags a counter with, a mouse and a finger: the keyboard only taps (CT1).
 */
export const dragInputs = dictionary<"mouse" | "touch">(["mouse", "touch"]);

/**
 * The gestures a drag makes, from their one roster (`dragGestureNames`).
 */
export const dragGestures = dictionary(dragGestureNames);

/**
 * The gestures taps make, from their one roster (`tapGestureNames`).
 */
export const tapGestures = dictionary(tapGestureNames);

/**
 * A place the rules name for a drag to be let go, from the zone its counter comes from: beside the
 * mat to its left or its right at the mat's height, below the tray, or between the zones (CT8); its
 * own zone (CT4); the other zone (CT1); or a counter of the other zone (CT8).
 */
export type Landing =
  | Exclude<Spot["kind"], "cell" | "counter" | "within" | "zone">
  | "a counter of the other zone"
  | "its own zone"
  | "the other zone";

/**
 * Every place the rules name for a drag to be let go ({@link Landing}).
 */
export const landings = dictionary<Landing>([
  "on the mat's bottom edge",
  "beside the mat, left",
  "beside the mat, right",
  "between the zones",
  "on the tray's top edge",
  "below the tray",
  "its own zone",
  "the other zone",
  "a counter of the other zone",
]);

/**
 * A place CT19 lets a counter go at (R142): a tray counter at a point of the mat no counter covers,
 * near the mat's top left corner, or on a counter of the mat; a mat counter at a point of its own
 * mat, or at a point of the tray.
 */
export type LetGo =
  | "a counter of the mat"
  | "a point of its own mat"
  | "a point of the mat"
  | "a point of the tray"
  | "near the mat's corner";

/**
 * Every place CT19 lets a counter go at ({@link LetGo}).
 */
export const letGoes = dictionary<LetGo>([
  "a point of the mat",
  "near the mat's corner",
  "a counter of the mat",
  "a point of its own mat",
  "a point of the tray",
]);
