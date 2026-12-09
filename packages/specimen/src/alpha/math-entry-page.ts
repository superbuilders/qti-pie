/**
 * The math entry page's module (`#specimen/alpha/math-entry.ts`), run once the page has begun
 * counting what MathLive says and sounds (`#specimen/alpha/math-entry-heard.ts`): it loads MathLive
 * and sets it up for the page as
 * Alpha does once a page (`#plate/alpha/math-entry/mathlive.ts`): plate's `setUpElement`, loading
 * neither fonts nor sounds itself, and `countKeycaps`, its keyboard's keys given counted ids. It
 * then gives the harness {@link Window.placeField}, which puts a fresh field in the page set up by
 * one of the functions `#specimen/alpha/math-entry-setups.ts` names.
 *
 * A browser module: the page loads it, its types stripped (`#specimen/alpha/served.ts`), with an
 * import map that gives plate's field module, this package's setups and MathLive at the addresses
 * the page's server serves them at. Node never imports it.
 *
 * @module
 */
import { countKeycaps, setUpElement } from "@qti-pie/plate/alpha/math-entry";
import type { FieldSettings } from "@qti-pie/plate/alpha/math-entry";
import { MathfieldElement } from "mathlive";
import type { VirtualKeyboardLayout } from "mathlive";
import { setUps } from "#specimen/alpha/math-entry-setups.ts";
import type { SetUpName } from "#specimen/alpha/math-entry-setups.ts";

setUpElement(MathfieldElement);
countKeycaps(window.mathVirtualKeyboard);

window.speechEngineOf = (engine) => {
  MathfieldElement.speechEngine = engine;
};
window.placeField = (setUp, settings, layout) => {
  window.mathVirtualKeyboard.hide();
  document.querySelector("math-field")?.remove();
  const field = new MathfieldElement();

  field.id = "field";
  document.body.append(field);
  setUps[setUp](field, window.mathVirtualKeyboard, settings, layout);
};
window.pageSetUp(customElements.whenDefined("math-field"));

declare global {
  interface Window {
    /**
     * Put a fresh field in the page, the keyboard hidden and the last field gone, set up by the
     * function named, with the options and layout given.
     */
    placeField: (setUp: SetUpName, settings: FieldSettings, layout: VirtualKeyboardLayout) => void;
    /**
     * Name the speech engine MathLive speaks through from now on.
     */
    speechEngineOf: (engine: "amazon" | "local") => void;
  }
}
