/**
 * How a Slider's island reads its response's number and writes it back: the one single of an
 * `integer` or a `float` response as a JavaScript number, the slider's own. The module is imported
 * by client modules only.
 *
 * @module
 */
import { single } from "@qti-pie/processing/value.ts";
import { Option } from "effect";
import type { SingleCodec } from "#plate/ui/responses.tsx";

/**
 * A Slider's number under each base type its binding takes: an `integer` response's exact integer
 * as a number, written back as the whole number nearest the thumb, and a `float` response's finite
 * number, written back as it is. A single of any other base type, or a float that is not finite,
 * which no slider sets, reads as no number.
 */
export const numberSingles: { readonly [B in "float" | "integer"]: SingleCodec<B, number> } = {
  float: {
    read: (held) =>
      held.base === "float" && Number.isFinite(held.value)
        ? Option.some(held.value)
        : Option.none(),
    write: (value) => [single("float", value)],
  },
  integer: {
    read: (held) => (held.base === "integer" ? Option.some(Number(held.value)) : Option.none()),
    write: (value) => [single("integer", BigInt(Math.round(value)))],
  },
};
