/**
 * The name a part takes from content that shows a formula (`formulaName` in
 * `#plate/content/text.ts`), which the part carries as its `aria-label`, in place of the name a
 * computation from its content reads: so it reads what that computation reads beside the formula,
 * an image's `alt` (accessible name computation 1.2, step 2F, each child's name in turn, an `img`'s
 * from its `alt`), and an `aria-label` that would be empty is none (WAI-ARIA 1.2, `aria-label`:
 * "Authors MUST NOT specify an empty `aria-label`"; step 2D reads it only when "not the empty
 * string").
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
  it("reads the image's alt beside a formula that says nothing", () => {
    assert.strictEqual(formulaName(spaceBesideImage, "en"), "triangle");
  });

  it("is none where the content says nothing at all, so no empty aria-label names the part", () => {
    assert.strictEqual(formulaName(spaceBesideImage.slice(0, 1), "en"), undefined);
  });
});
