/**
 * MathLive's static math elements made silent before MathLive loads (`silenceStatics`,
 * `#plate/alpha/math-entry/statics.ts`): `#plate/alpha/math-entry/mathlive.ts` imports this module
 * before MathLive's, so it is evaluated first, and MathLive's `math-span` and `math-div`, which
 * speak their `aria-label`, are never defined in the page.
 *
 * @module
 */
import { silenceStatics } from "#plate/alpha/math-entry/statics.ts";

silenceStatics(customElements);
