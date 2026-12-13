/**
 * The name a part takes from content that shows a formula (`formulaName` in
 * `#plate/content/text.ts`), which the part carries as its `aria-label`, in place of the name a
 * computation from its content reads: so it reads what that computation reads beside the formula,
 * an image's `alt` (accessible name computation 1.2, step 2F, each child's name in turn, an `img`'s
 * from its `alt`), and an `aria-label` that would be empty is none (WAI-ARIA 1.2, `aria-label`:
 * "Authors MUST NOT specify an empty `aria-label`"; step 2D reads it only when "not the empty
 * string").
 *
 * And the names plate writes for a choice (`choiceText`, `chipName`), read as accessible name
 * computation 1.2 reads content (step 2F): each child's name in document order, an `img` by its
 * `alt` (HTML-AAM), an element whose role takes a name by its `aria-label` (step 2C), a
 * presentational image by nothing, and a block's text set apart from its neighbours' while inline
 * content joins as it stands; a chip of text alone is left to the name its text gives.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { chipName, choiceText, formulaName } from "#plate/content/text.ts";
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

/**
 * An element of a choice's content as a redacted body holds it.
 *
 * @param tag Its local name.
 * @param attributes Its attributes, by name.
 * @param children What it holds.
 * @returns The node.
 */
const element = (
  tag: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly RedactedNode[],
): RedactedNode => ({
  attributes: Object.entries(attributes).map(([name, value]) => ({ name, value })),
  catalog: Option.none(),
  children,
  kind: "element",
  path: `qti-assessment-item/qti-item-body/${tag}`,
  stimulus: Option.none(),
  tag,
});

/**
 * A text node.
 *
 * @param written Its text.
 * @returns The node.
 */
const text = (written: string): RedactedNode => ({ kind: "text", text: written });

/**
 * The first of one choice.
 */
const first = { count: 2, n: 1 } as const;

describe("the name plate gives a choice from its content", () => {
  it("tells two choices apart by their pictures' alt", () => {
    const up = choiceText(
      [element("img", { alt: "Up arrow" }, []), text(" 10%")],
      Option.none(),
      first,
      "en",
    );
    const down = choiceText(
      [element("img", { alt: "Down arrow" }, []), text(" 10%")],
      Option.none(),
      first,
      "en",
    );

    assert.deepStrictEqual([up, down], ["Up arrow 10%", "Down arrow 10%"]);
  });

  it("joins inline content as it stands and sets blocks apart", () => {
    assert.strictEqual(
      choiceText(
        [text("H"), element("img", { alt: "2" }, []), text("O")],
        Option.none(),
        first,
        "en",
      ),
      "H2O",
    );
    assert.strictEqual(
      choiceText(
        [element("p", {}, [text("Hello")]), element("p", {}, [text("world")])],
        Option.none(),
        first,
        "en",
      ),
      "Hello world",
    );
  });

  it("reads no alt of a presentational image and no aria-label of a generic element", () => {
    assert.strictEqual(
      choiceText(
        [element("img", { alt: "bullet", role: "presentation" }, []), text(" Apples")],
        Option.none(),
        first,
        "en",
      ),
      "Apples",
    );
    assert.strictEqual(
      choiceText(
        [element("span", { "aria-label": "foo" }, [text("bar")])],
        Option.none(),
        first,
        "en",
      ),
      "bar",
    );
  });

  it("leaves a chip of text alone to the name its text gives, and names one with a picture", () => {
    assert.strictEqual(chipName([text("Photosynthesis")], Option.none(), first, "en"), undefined);
    assert.strictEqual(
      chipName([element("img", { alt: "a cell" }, []), text(" cells")], Option.none(), first, "en"),
      "a cell cells",
    );
  });
});
