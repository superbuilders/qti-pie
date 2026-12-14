/**
 * The slot rule over conditional content (`slotRun` in `#plate/content/math-slots.ts`), held to a
 * search of every attempt's values written apart from it: a box is drawn in a formula exactly when
 * every set of values the page holds the box under gives it exactly one slot, stays where it stands
 * when none does, and is unsettled when some do and some do not.
 *
 * The box: one Text Entry standing at the run's root or inside one of three conditional parts (the
 * second inside the first), and none to three slots naming it, each at the root or inside one of
 * the three, every placement of each: 4 × (1 + 4 + 16 + 64) = 340 runs. The search sets each
 * conditional part shown or hidden, a part inside a hidden one hidden too, and counts the slots
 * the page holds wherever it holds the box.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { LiteElement } from "mathjax-full/js/adaptors/lite/Element.js";
import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { typeset } from "#plate/content/math-drawing.ts";
import type { FormulaChild, FormulaElement } from "#plate/content/math-drawing.ts";
import {
  boxTarget,
  gapSlot,
  inlineChoiceSlot,
  slotsDrawnIn,
  slotsOf,
} from "#plate/content/math-slots.ts";
import type { InlineChoiceInteraction } from "#plate/interactions/inline-choice.ts";
import type { RedactedLevel, RedactedNode } from "#plate/model/item.ts";
import type { SlotStep, SlotTree } from "#plate/content/math-slots.ts";

/**
 * A place in the run: its root, or one of the three conditional parts, the second inside the first.
 */
type Place = 0 | 1 | 2 | 3;

/**
 * The places, in order.
 */
const places: readonly Place[] = [0, 1, 2, 3];

/**
 * A formula of the toy tree: an element, its local name, its `xref` and its children.
 */
interface Formula {
  readonly children: readonly Formula[];
  readonly local: string;
  readonly xref: string | undefined;
}

/**
 * A node of the toy tree: the box, a formula, or a conditional part holding nodes.
 */
type Node =
  | { readonly kind: "box" }
  | { readonly children: readonly Node[]; readonly kind: "conditional" }
  | { readonly formula: Formula; readonly kind: "formula" };

/**
 * The id the box writes and every slot names.
 */
const boxId = "e1";

/**
 * A formula holding one slot that names the box.
 */
const slotted: Node = {
  formula: {
    children: [{ children: [], local: "mspace", xref: boxId }],
    local: "math",
    xref: undefined,
  },
  kind: "formula",
};

/**
 * The toy tree as the slot rule reads it.
 */
const tree: SlotTree<Node, Formula, string> = {
  math: {
    children: (element) => element.children,
    local: (element) => element.local,
    xref: (element) => element.xref,
  },
  step: (node): SlotStep<Node, Formula, string> => {
    switch (node.kind) {
      case "box": {
        return { box: [boxId, boxId], content: [], gapped: undefined, kind: "interaction" };
      }
      case "conditional": {
        return { children: node.children, kind: "conditional" };
      }
      case "formula": {
        return { kind: "formula", math: node.formula, within: [] };
      }
    }
  },
};

/**
 * Build the run: the box at its place, each slot at its own.
 *
 * @param box The box's place.
 * @param slots Each slot's place.
 * @returns The run's nodes.
 */
const runOf = (box: Place, slots: readonly Place[]): readonly Node[] => {
  const at = (place: Place): readonly Node[] => [
    ...(box === place ? [{ kind: "box" } as const] : []),
    ...slots.filter((slot) => slot === place).map(() => slotted),
  ];
  const second: Node = { children: at(2), kind: "conditional" };
  const first: Node = { children: [...at(1), second], kind: "conditional" };
  const third: Node = { children: at(3), kind: "conditional" };

  return [...at(0), first, third];
};

/**
 * Tell whether a place is shown under values that show or hide each conditional part.
 *
 * @param place The place.
 * @param shown Whether each of the three parts is shown, by its number less one.
 * @returns Whether the page holds what stands there.
 */
const holds = (place: Place, shown: readonly boolean[]): boolean => {
  switch (place) {
    case 0: {
      return true;
    }
    case 1: {
      return shown[0] === true;
    }
    case 2: {
      return shown[0] === true && shown[1] === true;
    }
    case 3: {
      return shown[2] === true;
    }
  }
};

/**
 * Decide the box by search: every set of values the page holds the box under, counted.
 *
 * @param box The box's place.
 * @param slots Each slot's place.
 * @returns `drawn`, `stays` or `unsettled`.
 */
const searchedFate = (box: Place, slots: readonly Place[]): string => {
  const counts = Array.from({ length: 8 }, (_, bits) => [0, 1, 2].map((n) => (bits >> n) % 2 === 1))
    .filter((shown) => holds(box, shown))
    .map((shown) => slots.filter((slot) => holds(slot, shown)).length);

  if (counts.every((count) => count === 1)) {
    return "drawn";
  }

  return counts.some((count) => count === 1) ? "unsettled" : "stays";
};

/**
 * Every placement of none to three slots.
 */
const slotPlacements: readonly (readonly Place[])[] = [0, 1, 2, 3].flatMap((count) =>
  Array.from({ length: 4 ** count }, (_, index) =>
    Array.from({ length: count }, (_slot, at) => places[Math.floor(index / 4 ** at) % 4] ?? 0),
  ),
);

describe("the slot rule over conditional content", () => {
  it("draws, keeps or leaves unsettled each box as a search of every attempt's values does: 340 runs", () => {
    const wrong = places.flatMap((box) =>
      slotPlacements.flatMap((slots) => {
        const { drawn, unsettled } = slotsDrawnIn(runOf(box, slots), tree);
        const fate = drawn.has(boxId) ? "drawn" : unsettled.has(boxId) ? "unsettled" : "stays";
        const expected = searchedFate(box, slots);

        return fate === expected
          ? []
          : [`box at ${String(box)}, slots at ${slots.join(",")}: ${fate}, searched ${expected}`];
      }),
    );

    assert.strictEqual(places.length * slotPlacements.length, 340);
    assert.deepStrictEqual(wrong, []);
  });
});

/**
 * An Inline Choice with an `id`, as the redacted body holds it, one choice for each content.
 *
 * @param contents Each choice's content.
 * @returns The interaction.
 */
const inlineChoiceOf = (
  contents: readonly (readonly RedactedNode[])[],
): InlineChoiceInteraction<RedactedLevel> => ({
  ariaLabel: Option.none(),
  ariaLabelledby: Option.none(),
  catalog: Option.none(),
  choices: contents.map((content, index) => ({
    catalog: Option.none(),
    content,
    fixed: false,
    identifier: `C${String(index)}`,
    templateVisibility: Option.none(),
  })),
  class: Option.none(),
  data: [],
  id: Option.some("e1"),
  kind: "inline-choice",
  label: Option.none(),
  messages: { min: Option.none() },
  minChoices: 0n,
  path: "qti-assessment-item/qti-item-body/p/qti-inline-choice-interaction",
  placeholder: Option.none(),
  promptCatalog: Option.none(),
  required: false,
  response: "RESPONSE",
  shuffle: false,
});

/**
 * Give the width an Inline Choice's slot takes.
 *
 * @param contents Each choice's content.
 * @returns The slot's width, in MathJax's em.
 */
const slotWidthOf = (contents: readonly (readonly RedactedNode[])[]): number | undefined =>
  boxTarget(inlineChoiceOf(contents))?.[1].size.width;

describe("an Inline Choice's slot in a formula", () => {
  it("counts a no-break space at a choice's ends, which XML white space does not hold and the page draws", () => {
    /**
     * XML's white space is space, tab, carriage return and line feed (XML 1.0, production 3), the
     * white space MathML trims (MathML 3, section 2.1.7); U+00A0 is none of them and takes room.
     */
    const width = slotWidthOf([[{ kind: "text", text: "\u00A0\u00A0Seine" }]]);

    assert.strictEqual(width, inlineChoiceSlot(7).width);
  });

  it("sizes a choice that is a formula alone by the characters it draws, as a choice of the same text is sized", () => {
    /**
     * The slot is "as wide as its longest choice's text at about half an em a character"
     * (`#plate/content/math-slots.ts`): a choice showing 12345 as a formula shows five characters,
     * as one showing it as text does.
     */
    const width = slotWidthOf([
      [
        {
          element: "math",
          kind: "content",
          node: {
            attributes: [],
            children: [
              {
                attributes: [],
                children: [{ kind: "text", text: "12345" }],
                kind: "element",
                local: "mn",
              },
            ],
            kind: "element",
            local: "math",
          },
          path: "qti-assessment-item/qti-item-body/p/qti-inline-choice-interaction/qti-inline-choice/m:math",
        },
      ],
    ]);

    assert.strictEqual(width, slotWidthOf([[{ kind: "text", text: "12345" }]]));
  });
});

/**
 * Construct an element of a formula.
 *
 * @param local Its local name.
 * @param children Its children.
 * @returns The element.
 */
const element = (local: string, children: readonly FormulaChild[]): FormulaElement => ({
  attributes: [],
  children,
  kind: "element",
  local,
});

/**
 * How a table of {@link tableOf} is written: plain, with a labeled row, or `width="100%"`.
 */
type TableForm = "labeled" | "plain" | "wide";

/**
 * A table of one cell holding `content`.
 *
 * @param form How the table is written: its row an `mlabeledtr` labeled `(1)`, or its `width`
 *   `100%`, or neither.
 * @param content The cell's content.
 * @returns The table.
 */
const tableOf = (form: TableForm, content: FormulaChild): FormulaElement => ({
  attributes: form === "wide" ? [{ name: "width", value: "100%" }] : [],
  children: [
    form === "labeled"
      ? element("mlabeledtr", [
          element("mtd", [element("mtext", [{ kind: "text", text: "(1)" }])]),
          element("mtd", [content]),
        ])
      : element("mtr", [element("mtd", [content])]),
  ],
  kind: "element",
  local: "mtable",
});

/**
 * A formula holding one table ({@link tableOf}) and nothing else.
 *
 * @param form How the table is written.
 * @param content The cell's content.
 * @returns The formula.
 */
const tableFormula = (form: TableForm, content: FormulaChild): FormulaElement =>
  element("math", [tableOf(form, content)]);

/**
 * The formula's elements as the slot rule reads them, an `mspace` writing `xref="e1"`.
 */
const formulaView = {
  children: (node: FormulaChild): readonly FormulaChild[] =>
    node.kind === "element" ? node.children : [],
  local: (node: FormulaChild): string => (node.kind === "element" ? node.local : node.kind),
  xref: (node: FormulaChild): string | undefined =>
    node.kind === "element" && node.local === "mspace" ? "e1" : undefined,
} as const;

describe("a slot in a formula holding a table", () => {
  it("is no slot in a labeled table, since MathJax lays its formula out at the page's width, and is one in a plain table or a table of a percentage width", () => {
    /**
     * MathJax 3.2.2's SVG output writes the `svg` of a formula holding a labeled table at a
     * percentage width with no `viewBox` (`SVG.createRoot`), and draws the table in nested `svg`
     * viewports (`SVGmtable.topTable`), so where a box there falls depends on the width the page
     * gives the formula; a plain table, and one of a percentage width, which MathJax resolves
     * against the width it typesets in, are drawn in the formula's own coordinates.
     */
    const adaptor = liteAdaptor();
    const slot: FormulaChild = { id: "e1", kind: "slot", size: gapSlot };
    const widened = (form: TableForm): boolean => {
      const svg = adaptor.firstChild(typeset(tableFormula(form, slot)));

      return svg instanceof LiteElement && !adaptor.hasAttribute(svg, "viewBox");
    };
    const space = element("mspace", []);

    assert.deepStrictEqual(
      [widened("labeled"), widened("wide"), widened("plain")],
      [true, false, false],
    );
    assert.deepStrictEqual(slotsOf<FormulaChild>(tableFormula("labeled", space), formulaView), []);
    const beside = (cell: FormulaChild): FormulaElement =>
      element("math", [cell, tableOf("labeled", element("mn", [{ kind: "text", text: "1" }]))]);
    const besideSvg = adaptor.firstChild(typeset(beside(slot)));

    assert.isTrue(besideSvg instanceof LiteElement && !adaptor.hasAttribute(besideSvg, "viewBox"));
    assert.deepStrictEqual(slotsOf<FormulaChild>(beside(space), formulaView), []);
    assert.deepStrictEqual(slotsOf<FormulaChild>(tableFormula("wide", space), formulaView), ["e1"]);
    assert.deepStrictEqual(slotsOf<FormulaChild>(tableFormula("plain", space), formulaView), [
      "e1",
    ]);
  });
});
