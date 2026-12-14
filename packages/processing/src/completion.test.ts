import { noRubrics } from "#processing/rubric.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element as oneOf } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Duration, Effect } from "effect";
import { compileItemWith } from "#processing/compile/document.ts";
import { completions, itemCompletion, responseCompletion } from "#processing/completion.ts";
import type { Completion, Requirement } from "#processing/completion.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { requirementsOf } from "#processing/requirements.ts";
import { element, text } from "#processing/test/run.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * An item of one response declaration and a body, scored by a constant.
 *
 * @param cardinality - The response's cardinality.
 * @param base - Its base type.
 * @param body - The body's children.
 * @returns The compiled item.
 */
const itemOf = (cardinality: string, base: string, body: readonly XmlElement[]): CompiledItem => {
  const compiled = compileItemWith(
    element("qti-assessment-item", { adaptive: "false", identifier: "q" }, [
      element("qti-response-declaration", { "base-type": base, cardinality, identifier: "R" }, []),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
        [],
      ),
      element("qti-item-body", {}, body),
      element("qti-response-processing", {}, [
        element("qti-set-outcome-value", { identifier: "SCORE" }, [
          element("qti-base-value", { "base-type": "float" }, [text("1")]),
        ]),
      ]),
    ]),
    { sha256: "2".repeat(64) },
    operatorTable,
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * An element with an identifier.
 *
 * @param kind - Its name.
 * @param identifier - Its identifier.
 * @param attributes - Its other attributes.
 * @returns The element.
 */
const child = (
  kind: string,
  identifier: string,
  attributes: Readonly<Record<string, string>>,
): XmlElement => element(kind, { identifier, ...attributes }, []);

/**
 * An image of 100 by 100.
 */
const image = element("img", { height: "100", src: "a.png", width: "100" }, []);

/**
 * The one requirement of an item of one interaction.
 *
 * @param item - The item.
 * @returns Its requirement.
 */
const onlyOf = (item: CompiledItem): Requirement => {
  const [only, ...rest] = requirementsOf(item.interactions);
  assert.strictEqual(rest.length, 0);
  return only ?? assert.fail("no requirement");
};

/**
 * The completion of each answer of an item of one interaction.
 *
 * @param item - The item.
 * @param answers - Each answer's values, in their lexical forms.
 * @returns Their completions, in order.
 */
const completionsOf = (
  item: CompiledItem,
  answers: readonly (readonly string[])[],
): readonly Completion[] => answers.map((values) => responseCompletion(onlyOf(item), values));

/**
 * A choice matrix as AlphaTest's ticket item writes it: four rows (`match-max` 2), two columns
 * (`match-max` 4), `max-associations` 8, no `match-min` and no `min-associations`.
 */
const matrix = itemOf("multiple", "directedPair", [
  element(
    "qti-match-interaction",
    { class: "qti-match-tabular", "max-associations": "8", "response-identifier": "R" },
    [
      element(
        "qti-simple-match-set",
        {},
        ["_row_0", "_row_1", "_row_2", "_row_3"].map((row) =>
          child("qti-simple-associable-choice", row, { "match-max": "2" }),
        ),
      ),
      element(
        "qti-simple-match-set",
        {},
        ["_col_0", "_col_1"].map((column) =>
          child("qti-simple-associable-choice", column, { "match-max": "4" }),
        ),
      ),
    ],
  ),
]);

describe("the closed roster", () => {
  it("holds the three completions in the order a candidate passes through them", () => {
    assert.deepStrictEqual(completions, ["unanswered", "partly", "answered"]);
  });
});

describe("a match", () => {
  it("is answered only once every row has a choice (edu-maintenance #3506: a blank row of four was counted answered)", () => {
    assert.deepStrictEqual(
      completionsOf(matrix, [
        [],
        ["_row_0 _col_0"],
        ["_row_0 _col_0", "_row_1 _col_1", "_row_2 _col_1"],
        ["_row_0 _col_0", "_row_1 _col_1", "_row_2 _col_1", "_row_3 _col_1"],
        ["_row_0 _col_0", "_row_0 _col_1", "_row_1 _col_1", "_row_2 _col_1"],
      ]),
      ["unanswered", "partly", "partly", "answered", "partly"],
    );
  });

  it("asks only as many rows as max-associations lets it hold", () => {
    const pairs = itemOf("multiple", "directedPair", [
      element(
        "qti-match-interaction",
        { class: "qti-match-tabular", "max-associations": "2", "response-identifier": "R" },
        [
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "S1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "S2", { "match-max": "1" }),
            child("qti-simple-associable-choice", "S3", { "match-max": "1" }),
          ]),
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "T1", { "match-max": "0" }),
          ]),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(pairs, [["S1 T1"], ["S1 T1", "S3 T1"]]), [
      "partly",
      "answered",
    ]);
  });

  it("asks only as many rows as its columns' match-max let it hold", () => {
    const pairs = itemOf("multiple", "directedPair", [
      element(
        "qti-match-interaction",
        { class: "qti-match-tabular", "max-associations": "0", "response-identifier": "R" },
        [
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "S1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "S2", { "match-max": "1" }),
            child("qti-simple-associable-choice", "S3", { "match-max": "1" }),
          ]),
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "T1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "T2", { "match-max": "1" }),
          ]),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(pairs, [["S1 T2"], ["S1 T1", "S2 T2"]]), [
      "partly",
      "answered",
    ]);
  });

  it("asks of cards to place no card of its own, for a card left out may be the answer: only min-associations and each match-min", () => {
    const sort = (attributes: Readonly<Record<string, string>>): CompiledItem =>
      itemOf("multiple", "directedPair", [
        element("qti-match-interaction", { ...attributes, "response-identifier": "R" }, [
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "C1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "C2", { "match-max": "1" }),
            child("qti-simple-associable-choice", "C3", { "match-max": "1" }),
            child("qti-simple-associable-choice", "C4", { "match-max": "1" }),
            child("qti-simple-associable-choice", "C5", { "match-max": "1" }),
          ]),
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "EVEN", { "match-max": "5", "match-min": "1" }),
          ]),
        ]),
      ]);
    assert.deepStrictEqual(
      completionsOf(sort({ "max-associations": "5" }), [[], ["C2 EVEN"], ["C2 EVEN", "C4 EVEN"]]),
      ["unanswered", "answered", "answered"],
    );
    assert.deepStrictEqual(
      completionsOf(sort({ "max-associations": "5", "min-associations": "2" }), [
        ["C2 EVEN"],
        ["C2 EVEN", "C4 EVEN"],
      ]),
      ["partly", "answered"],
    );
  });

  it("asks every target of cards to place when each target holds one card, as far as the cards can fill them", () => {
    const pairs = (cards: readonly string[]): CompiledItem =>
      itemOf("multiple", "directedPair", [
        element("qti-match-interaction", { "max-associations": "0", "response-identifier": "R" }, [
          element(
            "qti-simple-match-set",
            {},
            cards.map((card) => child("qti-simple-associable-choice", card, { "match-max": "1" })),
          ),
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "T1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "T2", { "match-max": "1" }),
            child("qti-simple-associable-choice", "T3", { "match-max": "1" }),
          ]),
        ]),
      ]);
    assert.deepStrictEqual(
      completionsOf(pairs(["A", "B", "C", "DECOY"]), [
        ["A T1"],
        ["A T1", "B T2"],
        ["C T3", "A T1", "B T2"],
      ]),
      ["partly", "partly", "answered"],
    );
    assert.deepStrictEqual(completionsOf(pairs(["A", "B"]), [["A T1"], ["A T1", "B T3"]]), [
      "partly",
      "answered",
    ]);
  });

  it("asks no target of cards to place when a target holds more than one card or any number", () => {
    const targets = (first: string, second: string): CompiledItem =>
      itemOf("multiple", "directedPair", [
        element("qti-match-interaction", { "max-associations": "0", "response-identifier": "R" }, [
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "C1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "C2", { "match-max": "1" }),
          ]),
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "ODD", { "match-max": first }),
            child("qti-simple-associable-choice", "EVEN", { "match-max": second }),
          ]),
        ]),
      ]);
    assert.deepStrictEqual(completionsOf(targets("3", "3"), [["C1 ODD"]]), ["answered"]);
    assert.deepStrictEqual(completionsOf(targets("1", "0"), [["C1 ODD"]]), ["answered"]);
  });

  it("asks of one-card targets only as many as max-associations lets it fill, and each card's match-min", () => {
    const slots = (
      attributes: Readonly<Record<string, string>>,
      card: Readonly<Record<string, string>>,
    ): CompiledItem =>
      itemOf("multiple", "directedPair", [
        element("qti-match-interaction", { ...attributes, "response-identifier": "R" }, [
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "C1", { "match-max": "1", ...card }),
            child("qti-simple-associable-choice", "C2", { "match-max": "1" }),
            child("qti-simple-associable-choice", "C3", { "match-max": "1" }),
          ]),
          element("qti-simple-match-set", {}, [
            child("qti-simple-associable-choice", "T1", { "match-max": "1" }),
            child("qti-simple-associable-choice", "T2", { "match-max": "1" }),
            child("qti-simple-associable-choice", "T3", { "match-max": "1" }),
          ]),
        ]),
      ]);
    assert.deepStrictEqual(
      completionsOf(slots({ "max-associations": "2" }, {}), [["C2 T1"], ["C2 T1", "C3 T3"]]),
      ["partly", "answered"],
    );
    assert.deepStrictEqual(
      completionsOf(slots({ "max-associations": "3" }, { "match-min": "1" }), [
        ["C2 T1", "C3 T2", "C3 T3"],
        ["C1 T1", "C2 T2", "C3 T3"],
      ]),
      ["partly", "answered"],
    );
  });

  it("asks each card target's match-min", () => {
    const buckets = itemOf("multiple", "directedPair", [
      element("qti-match-interaction", { "max-associations": "0", "response-identifier": "R" }, [
        element("qti-simple-match-set", {}, [
          child("qti-simple-associable-choice", "C1", { "match-max": "1" }),
          child("qti-simple-associable-choice", "C2", { "match-max": "1" }),
          child("qti-simple-associable-choice", "C3", { "match-max": "1" }),
        ]),
        element("qti-simple-match-set", {}, [
          child("qti-simple-associable-choice", "ODD", { "match-max": "0", "match-min": "1" }),
          child("qti-simple-associable-choice", "EVEN", { "match-max": "0", "match-min": "2" }),
        ]),
      ]),
    ]);
    assert.deepStrictEqual(
      completionsOf(buckets, [
        ["C1 ODD", "C2 EVEN"],
        ["C1 ODD", "C2 EVEN", "C3 EVEN"],
        ["C2 EVEN", "C3 EVEN"],
      ]),
      ["partly", "answered", "partly"],
    );
  });

  it("reads a pair's members apart by any XML white space", () => {
    assert.deepStrictEqual(
      completionsOf(matrix, [
        ["_row_0\t_col_0", "_row_1\n_col_1", " _row_2  _col_1", "_row_3\r\n_col_1 "],
      ]),
      ["answered"],
    );
  });
});

describe("a gap match", () => {
  const gaps = (attributes: Readonly<Record<string, string>>): CompiledItem =>
    itemOf("multiple", "directedPair", [
      element("qti-gap-match-interaction", { ...attributes, "response-identifier": "R" }, [
        child("qti-gap-text", "W1", { "match-max": "1" }),
        child("qti-gap-text", "W2", { "match-max": "1" }),
        child("qti-gap-text", "W3", { "match-max": "1" }),
        element("p", {}, [child("qti-gap", "G1", {}), child("qti-gap", "G2", {})]),
      ]),
    ]);

  it("is answered only once every gap holds a choice", () => {
    assert.deepStrictEqual(
      completionsOf(gaps({ "max-associations": "2" }), [[], ["W1 G1"], ["W3 G1", "W1 G2"]]),
      ["unanswered", "partly", "answered"],
    );
  });

  it("asks only as many gaps as its words can fill", () => {
    const scarce = itemOf("multiple", "directedPair", [
      element(
        "qti-gap-match-interaction",
        { "max-associations": "0", "response-identifier": "R" },
        [
          child("qti-gap-text", "W1", { "match-max": "1" }),
          child("qti-gap-text", "W2", { "match-max": "1" }),
          element("p", {}, [
            child("qti-gap", "G1", {}),
            child("qti-gap", "G2", {}),
            child("qti-gap", "G3", {}),
          ]),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(scarce, [["W1 G3"], ["W1 G3", "W2 G1"]]), [
      "partly",
      "answered",
    ]);
  });

  it("asks only as many gaps as max-associations lets it fill", () => {
    assert.deepStrictEqual(completionsOf(gaps({ "max-associations": "1" }), [["W1 G2"]]), [
      "answered",
    ]);
  });

  it("asks a required gap whatever else is filled", () => {
    const item = itemOf("multiple", "directedPair", [
      element(
        "qti-gap-match-interaction",
        { "max-associations": "1", "response-identifier": "R" },
        [
          child("qti-gap-text", "W1", { "match-max": "1" }),
          element("p", {}, [
            child("qti-gap", "G1", {}),
            child("qti-gap", "G2", { required: "true" }),
          ]),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(item, [["W1 G1"], ["W1 G2"]]), ["partly", "answered"]);
  });
});

describe("a gap match of one choice: a marking task", () => {
  it("asks no gap of its own: its gaps are where to mark", () => {
    const marks = itemOf("multiple", "directedPair", [
      element(
        "qti-gap-match-interaction",
        { "max-associations": "0", "response-identifier": "R" },
        [
          child("qti-gap-text", "MARK", { "match-max": "0" }),
          element("p", {}, [
            child("qti-gap", "G1", {}),
            child("qti-gap", "G2", {}),
            child("qti-gap", "G3", {}),
          ]),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(marks, [[], ["MARK G2"]]), ["unanswered", "answered"]);
  });
});

describe("a graphic gap match", () => {
  it("asks no image or area of its own, for a decoy image left out may be the answer: only min-associations and each match-min", () => {
    const plane = (
      attributes: Readonly<Record<string, string>>,
      images: Readonly<Record<string, string>>,
    ): CompiledItem =>
      itemOf("multiple", "directedPair", [
        element(
          "qti-graphic-gap-match-interaction",
          { "max-associations": "0", ...attributes, "response-identifier": "R" },
          [
            image,
            child("qti-gap-img", "W1", { "match-max": "1" }),
            child("qti-gap-img", "W2", { "match-max": "1", ...images }),
            child("qti-gap-img", "DECOY", { "match-max": "1" }),
            child("qti-associable-hotspot", "A1", {
              coords: "0,0,9,9",
              "match-max": "0",
              shape: "rect",
            }),
            child("qti-associable-hotspot", "A2", {
              coords: "9,9,19,19",
              "match-max": "0",
              "match-min": "1",
              shape: "rect",
            }),
          ],
        ),
      ]);
    assert.deepStrictEqual(
      completionsOf(plane({}, {}), [[], ["W1 A1"], ["W1 A2"], ["W1 A1", "W2 A2"]]),
      ["unanswered", "partly", "answered", "answered"],
    );
    assert.deepStrictEqual(
      completionsOf(plane({ "min-associations": "2" }, {}), [["W1 A2"], ["W1 A2", "W2 A2"]]),
      ["partly", "answered"],
    );
    assert.deepStrictEqual(completionsOf(plane({}, { "match-min": "1" }), [["W1 A2"], ["W2 A2"]]), [
      "partly",
      "answered",
    ]);
  });
});

describe("picks", () => {
  it("are answered at min-choices, and at one where it is 0", () => {
    const choice = (attributes: Readonly<Record<string, string>>): CompiledItem =>
      itemOf("multiple", "identifier", [
        element("qti-choice-interaction", { ...attributes, "response-identifier": "R" }, [
          child("qti-simple-choice", "A", {}),
          child("qti-simple-choice", "B", {}),
          child("qti-simple-choice", "C", {}),
        ]),
      ]);
    assert.deepStrictEqual(completionsOf(choice({ "max-choices": "0" }), [[], ["A"]]), [
      "unanswered",
      "answered",
    ]);
    assert.deepStrictEqual(
      completionsOf(choice({ "max-choices": "0", "min-choices": "2" }), [["A"], ["A", "C"]]),
      ["partly", "answered"],
    );
  });

  it("read min-choices for hottext, hotspot, select point and position object alike", () => {
    const hottext = itemOf("multiple", "identifier", [
      element(
        "qti-hottext-interaction",
        { "max-choices": "0", "min-choices": "2", "response-identifier": "R" },
        [child("qti-hottext", "A", {}), child("qti-hottext", "B", {})],
      ),
    ]);
    const hotspot = itemOf("multiple", "identifier", [
      element(
        "qti-hotspot-interaction",
        { "max-choices": "0", "min-choices": "2", "response-identifier": "R" },
        [
          image,
          child("qti-hotspot-choice", "A", { coords: "0,0,9,9", shape: "rect" }),
          child("qti-hotspot-choice", "B", { coords: "9,9,19,19", shape: "rect" }),
        ],
      ),
    ]);
    const point = itemOf("multiple", "point", [
      element(
        "qti-select-point-interaction",
        { "max-choices": "0", "min-choices": "2", "response-identifier": "R" },
        [image],
      ),
    ]);
    const placed = itemOf("multiple", "point", [
      element("qti-position-object-stage", {}, [
        image,
        element(
          "qti-position-object-interaction",
          { "max-choices": "0", "min-choices": "2", "response-identifier": "R" },
          [element("img", { height: "10", src: "b.png", width: "10" }, [])],
        ),
      ]),
    ]);
    const passes: readonly Completion[] = ["unanswered", "partly", "answered"];
    assert.deepStrictEqual(completionsOf(hottext, [[], ["A"], ["A", "B"]]), passes);
    assert.deepStrictEqual(completionsOf(hotspot, [[], ["A"], ["A", "B"]]), passes);
    assert.deepStrictEqual(completionsOf(point, [[], ["1 1"], ["1 1", "2 2"]]), passes);
    assert.deepStrictEqual(completionsOf(placed, [[], ["1 1"], ["1 1", "2 2"]]), passes);
  });
});

describe("an order", () => {
  const order = (attributes: Readonly<Record<string, string>>): CompiledItem =>
    itemOf("ordered", "identifier", [
      element("qti-order-interaction", { ...attributes, "response-identifier": "R" }, [
        child("qti-simple-choice", "A", {}),
        child("qti-simple-choice", "B", {}),
        child("qti-simple-choice", "C", {}),
      ]),
    ]);

  it("asks every choice where min-choices is unwritten (§5.97), and min-choices where it is", () => {
    assert.deepStrictEqual(completionsOf(order({}), [[], ["B", "A"], ["B", "A", "C"]]), [
      "unanswered",
      "partly",
      "answered",
    ]);
    assert.deepStrictEqual(completionsOf(order({ "min-choices": "2" }), [["B"], ["B", "A"]]), [
      "partly",
      "answered",
    ]);
  });

  it("asks every area of a graphic order where min-choices is unwritten", () => {
    const item = itemOf("ordered", "identifier", [
      element("qti-graphic-order-interaction", { "response-identifier": "R" }, [
        image,
        child("qti-hotspot-choice", "H1", { coords: "0,0,9,9", shape: "rect" }),
        child("qti-hotspot-choice", "H2", { coords: "9,9,19,19", shape: "rect" }),
      ]),
    ]);
    assert.deepStrictEqual(completionsOf(item, [["H2"], ["H2", "H1"]]), ["partly", "answered"]);
  });
});

describe("an associate", () => {
  it("is answered at min-associations, each choice's match-min read on either member", () => {
    const item = itemOf("multiple", "pair", [
      element(
        "qti-associate-interaction",
        { "max-associations": "0", "min-associations": "2", "response-identifier": "R" },
        [
          child("qti-simple-associable-choice", "A", { "match-max": "0" }),
          child("qti-simple-associable-choice", "B", { "match-max": "0", "match-min": "1" }),
          child("qti-simple-associable-choice", "C", { "match-max": "0" }),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(item, [["A C"], ["A C", "C A"], ["A C", "C B"]]), [
      "partly",
      "partly",
      "answered",
    ]);
  });

  it("reads a graphic associate's areas alike", () => {
    const item = itemOf("multiple", "pair", [
      element(
        "qti-graphic-associate-interaction",
        { "max-associations": "0", "response-identifier": "R" },
        [
          image,
          child("qti-associable-hotspot", "A", {
            coords: "0,0,9,9",
            "match-max": "0",
            "match-min": "1",
            shape: "rect",
          }),
          child("qti-associable-hotspot", "B", {
            coords: "9,9,19,19",
            "match-max": "0",
            shape: "rect",
          }),
          child("qti-associable-hotspot", "C", {
            coords: "19,19,29,29",
            "match-max": "0",
            shape: "rect",
          }),
        ],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(item, [["B C"], ["B A"]]), ["partly", "answered"]);
  });
});

describe("one value", () => {
  it("answers an inline choice, a text entry, a slider and a portable custom interaction", () => {
    const inline = itemOf("single", "identifier", [
      element("p", {}, [
        element("qti-inline-choice-interaction", { "response-identifier": "R" }, [
          child("qti-inline-choice", "A", {}),
          child("qti-inline-choice", "B", {}),
        ]),
      ]),
    ]);
    const entry = itemOf("single", "string", [
      element("p", {}, [element("qti-text-entry-interaction", { "response-identifier": "R" }, [])]),
    ]);
    const slider = itemOf("single", "integer", [
      element(
        "qti-slider-interaction",
        { "lower-bound": "0", "response-identifier": "R", "upper-bound": "9" },
        [],
      ),
    ]);
    const custom = itemOf("single", "string", [
      element(
        "qti-portable-custom-interaction",
        {
          "custom-interaction-type-identifier": "urn:example",
          module: "m",
          "response-identifier": "R",
        },
        [],
      ),
    ]);
    const passes: readonly Completion[] = ["unanswered", "answered"];
    assert.deepStrictEqual(completionsOf(inline, [[], ["A"]]), passes);
    assert.deepStrictEqual(completionsOf(entry, [[], ["4"]]), passes);
    assert.deepStrictEqual(completionsOf(slider, [[], ["4"]]), passes);
    assert.deepStrictEqual(completionsOf(custom, [[], ["4"]]), passes);
  });

  it("answers an essay at its min-strings", () => {
    const essay = itemOf("multiple", "string", [
      element(
        "qti-extended-text-interaction",
        { "min-strings": "2", "response-identifier": "R" },
        [],
      ),
    ]);
    assert.deepStrictEqual(completionsOf(essay, [[], ["one"], ["one", "two"]]), [
      "unanswered",
      "partly",
      "answered",
    ]);
  });
});

describe("no answer to give", () => {
  it("leaves an end attempt and a media interaction out", () => {
    const item = itemOf("single", "boolean", [
      element("qti-end-attempt-interaction", { "response-identifier": "R", title: "end" }, []),
    ]);
    const media = itemOf("single", "integer", [
      element("qti-media-interaction", { "response-identifier": "R" }, [
        element("audio", { src: "a.mp3" }, []),
      ]),
    ]);
    assert.deepStrictEqual(requirementsOf(item.interactions), []);
    assert.deepStrictEqual(requirementsOf(media.interactions), []);
  });
});

/**
 * An item, as its responses' completions.
 */
type Item = readonly [Completion, ...Completion[]];

/**
 * Every item of `size` responses, each response at every completion.
 *
 * @param size - How many responses, at least one.
 * @returns The items.
 */
const itemsOf = (size: number): Arr.NonEmptyReadonlyArray<Item> =>
  size <= 1
    ? Arr.map(completions, (one): Item => [one])
    : Arr.flatMap(itemsOf(size - 1), (rest) => Arr.map(completions, (one): Item => [one, ...rest]));

/**
 * Every item of one to three responses.
 */
const items = Object.freeze(Arr.appendAll(Arr.appendAll(itemsOf(1), itemsOf(2)), itemsOf(3)));

describe("an item", () => {
  it.effect(
    "is unanswered when every response is, answered when every one is, else partly",
    (ctx) => {
      assert.strictEqual(items.length, 3 + 9 + 27);
      return searched(
        ctx,
        exhaust(
          {
            box: "every item of one to three responses, each at every completion",
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            generator: oneOf(items),
            literal: (each) => each.join(" "),
            oracle: { kind: "specification", name: "an item is as its responses are" },
            suite: "processing/completion/item",
          },
          (each) =>
            Effect.sync(() => {
              const seen = new Set(each);
              const whole = seen.size === 1 && !seen.has("partly");
              assert.strictEqual(itemCompletion(each), whole ? each[0] : "partly");
            }),
        ),
      );
    },
  );
});
