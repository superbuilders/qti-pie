/**
 * The name a part takes from content that shows a formula (`formulaName` in
 * `#plate/content/text.ts`), which the part carries as its `aria-label`: an `aria-label` that is
 * empty names nothing (WAI-ARIA 1.2, `aria-label`: "Authors MUST NOT specify an empty
 * `aria-label`"; accessible name computation step 2D reads it only when "not the empty string"), so
 * content whose formulas say nothing gives no label, and the part keeps the name a computation from
 * its content reads, an image's `alt` beside the formula among it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { formulaName } from "#plate/content/text.ts";
import type { RedactedNode } from "#plate/model/item.ts";

/**
 * A formula of one empty space, and an image whose `alt` names it, as a redacted body holds them.
 */
const spaceBesideImage: readonly RedactedNode[] = [
  {
    element: "math",
    kind: "content",
    node: {
      attributes: [],
      children: [
        {
          attributes: [{ name: "width", value: "1em" }],
          children: [],
          kind: "element",
          local: "mspace",
        },
      ],
      kind: "element",
      local: "math",
    },
    path: "qti-assessment-item/qti-item-body/p/m:math",
  },
  {
    attributes: [{ name: "alt", value: "triangle" }],
    catalog: Option.none(),
    children: [],
    kind: "element",
    path: "qti-assessment-item/qti-item-body/p/img",
    stimulus: Option.none(),
    tag: "img",
  },
];

describe("the name content showing a formula gives its part", () => {
  it("is none where its formulas say nothing, so no empty aria-label overrides the image's alt", () => {
    assert.strictEqual(formulaName(spaceBesideImage, "en"), undefined);
  });
});
