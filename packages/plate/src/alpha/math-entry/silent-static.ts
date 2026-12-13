/**
 * MathLive's static math elements made silent before MathLive loads (`silenceStatics`,
 * `#plate/alpha/math-entry/statics.ts`): `#plate/alpha/math-entry/mathlive.ts` imports this module
 * before MathLive's, so it is evaluated first, and MathLive's `math-span` and `math-div`, which
 * speak their `aria-label`, are never defined in the page. It exports {@link staticsSilenced},
 * which `mathlive.ts` reads, so a bundler that drops an unread import of a side-effect-free
 * package (plate's `"sideEffects": false`) keeps this one, and its call with it.
 *
 * @module
 */
import { silenceStatics } from "#plate/alpha/math-entry/statics.ts";

silenceStatics(customElements);

/**
 * That MathLive's static math elements are silent in the page: the value `mathlive.ts` reads, so
 * this module stays in a bundle and is evaluated before MathLive's.
 */
export const staticsSilenced = true;
