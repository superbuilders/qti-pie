/**
 * The functions a math entry page sets a field up with, each by its name
 * (`#specimen/alpha/math-entry.ts`'s `Setup.setUp`): plate's own `setUpField`; AlphaTest's
 * player's, as `NumericEntry.tsx` set its field (mastery-track-player at 941a86a, lines 1852 to
 * 1877), written down here by hand from its source, never from plate's code; and plate's in a page
 * whose `Math.random` draws one number from then on, as MathLive's draw did for two keys whenever
 * it named them alike.
 *
 * A browser module: the page imports it, its types stripped (`#specimen/alpha/served.ts`), with
 * plate's field module mapped to the address the page's server serves it at; Node reads its names.
 *
 * @module
 */
import { setUpField } from "@qti-pie/plate/alpha/math-entry";
import type { FieldSettings } from "@qti-pie/plate/alpha/math-entry";
import type { MathfieldElement, VirtualKeyboardInterface, VirtualKeyboardLayout } from "mathlive";

/**
 * A function that sets a field up: `setUpField`'s shape.
 */
type SetUp = (
  field: MathfieldElement,
  keyboard: VirtualKeyboardInterface,
  settings: FieldSettings,
  layout: VirtualKeyboardLayout,
) => void;

/**
 * Set a field up as AlphaTest's player did once the field stood in the page: each option in the
 * order `NumericEntry.tsx` assigns it (lines 1852 to 1877), then the keyboard's layout.
 *
 * @param field The field.
 * @param keyboard The page's keyboard.
 * @param settings The options.
 * @param layout The layout.
 */
const alphaTestSetUp: SetUp = (field, keyboard, settings, layout) => {
  field.smartFence = settings.smartFence;
  field.smartMode = settings.smartMode;
  field.smartSuperscript = settings.smartSuperscript;
  field.placeholderSymbol = settings.placeholderSymbol;
  field.scriptDepth = settings.scriptDepth;
  field.inlineShortcuts = settings.inlineShortcuts;
  field.mathModeSpace = settings.mathModeSpace;
  field.menuItems = settings.menuItems;
  keyboard.layouts = [layout];
};

/**
 * Plate's `setUpField` in a page whose `Math.random` draws one number from then on.
 *
 * @param field The field.
 * @param keyboard The page's keyboard.
 * @param settings The options.
 * @param layout The layout.
 */
const drawingAlike: SetUp = (field, keyboard, settings, layout) => {
  Math.random = () => 0.5;
  setUpField(field, keyboard, settings, layout);
};

/**
 * Every function a page sets a field up with, by its name.
 */
export const setUps = {
  alphatest: alphaTestSetUp,
  "drawn-alike": drawingAlike,
  plate: setUpField,
} as const satisfies Readonly<Record<string, SetUp>>;

/**
 * The name of a function a page sets a field up with ({@link setUps}).
 */
export type SetUpName = keyof typeof setUps;
