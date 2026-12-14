/**
 * MathLive as Alpha's math entry loads it, once a page: a module runs once in a page however many
 * fields import it, so what it sets holds for the page's every field from the first, and the
 * virtual keyboard, which every field in the page shares, is set up before it is first built.
 *
 * MathLive loads neither fonts nor sounds, and makes no sound and no speech
 * (`setUpElement`, `#plate/alpha/math-entry/field.ts`): its fonts are the page's, from Alpha's base
 * sheet (`@qti-pie/plate/alpha/styles/base.css`), which imports MathLive's own
 * (`mathlive/fonts.css`), so the host's build serves them from its own origin; and the field plays
 * no sound, as AlphaTest's never did, and has no speech of its own, so nothing it does competes
 * with read-aloud; and MathLive's static math elements, which would speak, are taken first and
 * silent (`#plate/alpha/math-entry/silent-static.ts`, imported before MathLive). The keyboard's
 * keys get counted ids (`countKeycaps`).
 *
 * It is a page's module alone: plate's imports map gives it under `browser` and `default`, and
 * every server build, under `react-server`, `edge-light`, `workerd` or `worker` ahead of
 * `browser`, or under `node` without `browser`, a module
 * that loads nothing of MathLive's (`#plate/alpha/math-entry/no-mathlive.ts`). Under `node`
 * MathLive's own entry is its server build, `mathlive-ssr.min.mjs`, which has no field element, so
 * a server build that compiled this module would refuse its import; and no server needs MathLive's
 * browser build.
 *
 * @module
 * @see {@link https://github.com/arnog/mathlive/blob/v0.105.3/package.json | MathLive 0.105.3's package.json, its exports map}
 */
import "#plate/alpha/math-entry/silent-static.ts";
import { MathfieldElement } from "mathlive";
import { countKeycaps, setUpElement } from "#plate/alpha/math-entry/field.ts";
import type { FieldMaker } from "#plate/alpha/math-entry/field.ts";

/**
 * Set MathLive up for the page, once: no fonts or sounds of its own, no sound and no speech, and
 * counted keycap ids.
 *
 * @returns MathLive's field element, set up.
 */
const setUpPage = (): typeof MathfieldElement => {
  setUpElement(MathfieldElement);
  countKeycaps(window.mathVirtualKeyboard);

  return MathfieldElement;
};

/**
 * MathLive's field element, in a page MathLive is set up for, set up as the module loads, once.
 */
const Field = setUpPage();

/**
 * Make a math field of MathLive's, in the page MathLive is set up for. It reads {@link Field}, so
 * a bundler that drops a side-effect-free package's unread values still runs {@link setUpPage}
 * before a field is made.
 *
 * @returns The field, not yet in the page.
 */
export const madeField: FieldMaker = () => new Field();
