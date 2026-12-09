/**
 * A refused answer's words (`refusalMessages` in `#plate/admission.ts`), against the page that
 * shows the item: an area is named in a reason as the page names it (its `hotspot-label`, Graphic
 * Gap Match's among them), and a number as the locale writes numbers.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { refusalMessages } from "#plate/admission.ts";
import { admitted } from "#plate/test/admitted.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";
import { acceptedItem } from "#plate/validate/verdict.ts";

/**
 * The Graphic Gap Match fixture whose areas the author labels "Well" (`A1`) and "Barn" (`A2`).
 */
const farm = "ei/items/limits-graphic-gap-match.xml";

describe("refusalMessages", () => {
  it.effect(
    "names a Graphic Gap Match's area as its page does, by its hotspot-label, never by its identifier",
    () =>
      Effect.gen(function* graphicGapMatchArea() {
        const verdict = yield* admitted(farm, readFileSync(path.join(fixturesDirectory, farm)));
        const { item } = Option.getOrElse(acceptedItem(verdict), () =>
          assert.fail(`${farm} is ${verdict.kind}`),
        );
        const [atLeast, notInGroup] = refusalMessages(
          item,
          {
            counts: [{ name: "n", ord: 1n, value: 2n }],
            numbers: [],
            reasons: [
              { code: "graphicGapMatchAreaAtLeast", ord: 1n, response: "RESPONSE" },
              { code: "graphicGapMatchNotInAreaGroup", ord: 2n, response: "RESPONSE" },
            ],
            words: [
              { name: "subject", ord: 1n, place: 1n, value: "A2" },
              { name: "subject", ord: 2n, place: 1n, value: "G2" },
              { name: "other", ord: 2n, place: 1n, value: "A2" },
              { name: "group", ord: 2n, place: 1n, value: "A1" },
            ],
          },
          "en",
        );

        assert.include(atLeast.text, "Barn", "the page labels A2 Barn, its hotspot-label");
        assert.notInclude(atLeast.text, "A2");
        assert.include(notInGroup?.text, "Barn", "the area the choice cannot go on, by its label");
        assert.notInclude(notInGroup?.text, "A2");
      }),
  );

  it.effect("writes a slider's bound and step as the locale writes numbers", () =>
    Effect.gen(function* sliderNumbers() {
      const verdict = yield* admitted(farm, readFileSync(path.join(fixturesDirectory, farm)));
      const { item } = Option.getOrElse(acceptedItem(verdict), () =>
        assert.fail(`${farm} is ${verdict.kind}`),
      );
      const [above, offStep] = refusalMessages(
        item,
        {
          counts: [],
          numbers: [
            { name: "bound", ord: 1n, value: 12_500 },
            { name: "bound", ord: 2n, value: 1000.0625 },
            { name: "step", ord: 2n, value: 2500 },
          ],
          reasons: [
            { code: "sliderAbove", ord: 1n, response: "RESPONSE" },
            { code: "sliderOffStep", ord: 2n, response: "RESPONSE" },
          ],
          words: [],
        },
        "en",
      );

      assert.include(above.text, "12,500", "English writes 12500 as 12,500 (Intl.NumberFormat en)");
      assert.include(
        offStep?.text,
        "1,000.0625",
        "every digit of the bound, never rounded to three",
      );
      assert.include(offStep?.text, "2,500");
    }),
  );
});
