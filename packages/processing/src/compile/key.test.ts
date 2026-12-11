/**
 * The key a candidate can enter (`#processing/compile/key.ts`; METIS-CARRY's G19, G46, G47, G66):
 * an item whose correct response, or a map entry it credits, is no answer its own interaction
 * admits is refused `unenterable-key`, so it is stored and never served; the same item with a key
 * the interaction admits compiles. Each case is written by hand from the section that rules it.
 */
import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import { compileItemWith } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { element, text } from "#processing/test/run.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A `qti-value`.
 *
 * @param written - Its text.
 * @returns The element.
 */
const value = (written: string): XmlElement => element("qti-value", {}, [text(written)]);

/**
 * A response declaration with its correct response and mapping.
 *
 * @param cardinality - Its cardinality.
 * @param base - Its base type.
 * @param correct - Its correct response's values, none for none.
 * @param entries - Its mapping's entries, key and mapped value, none for no mapping.
 * @returns The element.
 */
const response = (
  cardinality: string,
  base: string,
  correct: readonly string[],
  entries: readonly (readonly [string, string])[],
): XmlElement =>
  element("qti-response-declaration", { "base-type": base, cardinality, identifier: "R" }, [
    ...(correct.length === 0 ? [] : [element("qti-correct-response", {}, correct.map(value))]),
    ...(entries.length === 0
      ? []
      : [
          element(
            "qti-mapping",
            { "default-value": "0", "lower-bound": "0", "upper-bound": "1" },
            entries.map(([key, mapped]) =>
              element("qti-map-entry", { "map-key": key, "mapped-value": mapped }, []),
            ),
          ),
        ]),
  ]);

/**
 * A choice-like child.
 *
 * @param kind - Its element.
 * @param identifier - Its identifier.
 * @param attributes - Its other attributes.
 * @returns The element.
 */
const child = (
  kind: string,
  identifier: string,
  attributes: Readonly<Record<string, string>>,
): XmlElement => element(kind, { ...attributes, identifier }, [text(identifier)]);

/**
 * A choice interaction of choices A and B.
 */
const choices = element(
  "qti-choice-interaction",
  { "max-choices": "0", "response-identifier": "R" },
  [child("qti-simple-choice", "A", {}), child("qti-simple-choice", "B", {})],
);

/**
 * A match interaction of sources S1, S2 and targets T1, T2.
 */
const matches = element(
  "qti-match-interaction",
  { "max-associations": "0", "response-identifier": "R" },
  [
    element("qti-simple-match-set", {}, [
      child("qti-simple-associable-choice", "S1", { "match-max": "0" }),
      child("qti-simple-associable-choice", "S2", { "match-max": "0" }),
    ]),
    element("qti-simple-match-set", {}, [
      child("qti-simple-associable-choice", "T1", { "match-max": "0" }),
      child("qti-simple-associable-choice", "T2", { "match-max": "0" }),
    ]),
  ],
);

/**
 * A gap match interaction of texts T1, T2 and gaps G1, G2.
 */
const gaps = element(
  "qti-gap-match-interaction",
  { "max-associations": "0", "response-identifier": "R" },
  [
    child("qti-gap-text", "T1", { "match-max": "0" }),
    child("qti-gap-text", "T2", { "match-max": "0" }),
    element("p", {}, [child("qti-gap", "G1", {}), child("qti-gap", "G2", {})]),
  ],
);

/**
 * A text entry of a pattern mask.
 *
 * @param mask - The mask, XSD Appendix F's regular expression: anchored at both ends, `^` and `$`
 *   literal characters.
 * @returns The element.
 */
const masked = (mask: string): XmlElement =>
  element("p", {}, [
    element("qti-text-entry-interaction", { "pattern-mask": mask, "response-identifier": "R" }, []),
  ]);

/**
 * A select point interaction on an image 200 wide and 100 high, at least `minimum` points.
 *
 * @param minimum - Its `min-choices`.
 * @returns The element.
 */
const pointed = (minimum: string): XmlElement =>
  element("qti-select-point-interaction", { "min-choices": minimum, "response-identifier": "R" }, [
    element("img", { height: "100", src: "a.png", width: "200" }, []),
  ]);

/**
 * Each case: a key, the interaction it is entered in, and whether no candidate can enter it.
 */
const cases: readonly {
  readonly body: XmlElement;
  readonly name: string;
  readonly response: XmlElement;
  readonly unenterable: boolean;
}[] = [
  {
    body: choices,
    name: "a choice key the interaction draws",
    response: response("multiple", "identifier", ["A"], []),
    unenterable: false,
  },
  {
    body: choices,
    name: "a choice key naming C, which the interaction does not draw (§5.21.4)",
    response: response("multiple", "identifier", ["A", "C"], []),
    unenterable: true,
  },
  {
    body: choices,
    name: "a map entry crediting C, which the interaction does not draw",
    response: response(
      "multiple",
      "identifier",
      [],
      [
        ["A", "1"],
        ["C", "1"],
      ],
    ),
    unenterable: true,
  },
  {
    body: choices,
    name: "a map entry mapping C to 0, which credits nothing",
    response: response(
      "multiple",
      "identifier",
      [],
      [
        ["A", "1"],
        ["C", "0"],
      ],
    ),
    unenterable: false,
  },
  {
    body: matches,
    name: "a match key of drawn sources and targets",
    response: response("multiple", "directedPair", ["S1 T1", "S2 T2"], []),
    unenterable: false,
  },
  {
    body: matches,
    name: "a match key whose pair names T3, which the interaction does not draw (§5.81)",
    response: response("multiple", "directedPair", ["S1 T1", "S2 T3"], []),
    unenterable: true,
  },
  {
    body: gaps,
    name: "a gap match key filling each gap once",
    response: response("multiple", "directedPair", ["T1 G1", "T2 G2"], []),
    unenterable: false,
  },
  {
    body: gaps,
    name: "a gap match key putting two texts in G1, a gap that holds one (§5.57)",
    response: response("multiple", "directedPair", ["T1 G1", "T2 G1"], []),
    unenterable: true,
  },
  {
    body: masked("[0-9]*"),
    name: "a text entry key 12 its mask admits",
    response: response("single", "string", ["12"], []),
    unenterable: false,
  },
  {
    body: masked("^[0-9]*$"),
    name: "a text entry key 12 under ^[0-9]*$, whose ^ and $ are literal in XSD's expressions: a mask never judges a key (reading pattern-mask-key)",
    response: response("single", "string", ["12"], []),
    unenterable: false,
  },
  {
    body: masked("[0-9]+"),
    name: "a text entry map entry crediting 3., which [0-9]+ refuses: graded as written, a mask never judging a key",
    response: response(
      "single",
      "string",
      [],
      [
        ["3", "1"],
        ["3.", "1"],
      ],
    ),
    unenterable: false,
  },
  {
    body: masked("NUMERIC"),
    name: "a text entry key 352 under the literal word NUMERIC as its mask, as TimeBack writes it",
    response: response("single", "string", ["352"], []),
    unenterable: false,
  },
  {
    body: pointed("0"),
    name: "a select point key on the image",
    response: response("single", "point", ["50 50"], []),
    unenterable: false,
  },
  {
    body: pointed("0"),
    name: "a select point key past the image's width, where no candidate can click (§5.128)",
    response: response("single", "point", ["250 50"], []),
    unenterable: true,
  },
  {
    body: pointed("2"),
    name: "a select point key of one point under min-choices 2, short of a minimum, which a candidate can post",
    response: response("multiple", "point", ["50 50"], []),
    unenterable: false,
  },
];

describe("an item's key", () => {
  it("is refused as unenterable exactly where its interaction admits no candidate's posting it, whatever validate-responses says (G19, G46, G47, G66, QTI 3.0.1 §7.19.7)", () => {
    assert.deepStrictEqual(
      cases.map(({ body, name, response: declared }) => {
        const compiled = compileItemWith(
          element("qti-assessment-item", { adaptive: "false", identifier: "key" }, [
            declared,
            element(
              "qti-outcome-declaration",
              {
                "base-type": "float",
                cardinality: "single",
                identifier: "SCORE",
                "normal-maximum": "1",
              },
              [],
            ),
            element("qti-item-body", {}, [body]),
            element("qti-response-processing", {}, [
              element("qti-set-outcome-value", { identifier: "SCORE" }, [
                element("qti-base-value", { "base-type": "float" }, [text("1")]),
              ]),
            ]),
          ]),
          { sha256: "4".repeat(64) },
          operatorTable,
          noRubrics,
        );

        return [name, compiled.ok ? undefined : compiled.refusal.code];
      }),
      cases.map(({ name, unenterable }) => [name, unenterable ? "unenterable-key" : undefined]),
    );
  });
});

/**
 * A choice item of choices A, B and C, its multiple response keyed and mapped as given, SCORE out
 * of `maximum`, and its response processing.
 *
 * @param correct - The correct response's values.
 * @param entries - The mapping's entries.
 * @param maximum - SCORE's normal-maximum.
 * @param processing - The response processing.
 * @param adaptive - Whether the item is adaptive.
 * @returns The compile's warning code where it compiles with one, `undefined` where it compiles
 *   with none; a refusal fails the test, since a key that falls short refuses nothing.
 */
const scoredBy = (
  correct: readonly string[],
  entries: readonly (readonly [string, string])[],
  maximum: string,
  processing: XmlElement,
  adaptive: "false" | "true",
): string | undefined => {
  const compiled = compileItemWith(
    element("qti-assessment-item", { adaptive, identifier: "earn" }, [
      element(
        "qti-response-declaration",
        { "base-type": "identifier", cardinality: "multiple", identifier: "RESPONSE" },
        [
          ...(correct.length === 0
            ? []
            : [element("qti-correct-response", {}, correct.map(value))]),
          ...(entries.length === 0
            ? []
            : [
                element(
                  "qti-mapping",
                  { "default-value": "0", "lower-bound": "0", "upper-bound": maximum },
                  entries.map(([key, mapped]) =>
                    element("qti-map-entry", { "map-key": key, "mapped-value": mapped }, []),
                  ),
                ),
              ]),
        ],
      ),
      element(
        "qti-outcome-declaration",
        {
          "base-type": "float",
          cardinality: "single",
          identifier: "SCORE",
          "normal-maximum": maximum,
        },
        [],
      ),
      element("qti-item-body", {}, [
        element(
          "qti-choice-interaction",
          { "max-choices": "0", "response-identifier": "RESPONSE" },
          [
            child("qti-simple-choice", "A", {}),
            child("qti-simple-choice", "B", {}),
            child("qti-simple-choice", "C", {}),
          ],
        ),
      ]),
      processing,
    ]),
    { sha256: "6".repeat(64) },
    operatorTable,
    noRubrics,
  );

  return compiled.ok
    ? compiled.value.warnings.map(({ code }) => code).join(",") || undefined
    : assert.fail(`${compiled.refusal.code}: ${compiled.refusal.detail}`);
};

/**
 * A published template's processing.
 *
 * @param name - The template.
 * @returns The element.
 */
const template = (name: string): XmlElement =>
  element(
    "qti-response-processing",
    { template: `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${name}` },
    [],
  );

/**
 * Rules that award 1 where the response matches `B` alone, so a key of A credits nothing.
 */
const onlyB = element("qti-response-processing", {}, [
  element("qti-response-condition", {}, [
    element("qti-response-if", {}, [
      element("qti-match", {}, [
        element("qti-variable", { identifier: "RESPONSE" }, []),
        element("qti-multiple", {}, [
          element("qti-base-value", { "base-type": "identifier" }, [text("B")]),
        ]),
      ]),
      element("qti-set-outcome-value", { identifier: "SCORE" }, [
        element("qti-base-value", { "base-type": "float" }, [text("1")]),
      ]),
    ]),
    element("qti-response-else", {}, [
      element("qti-set-outcome-value", { identifier: "SCORE" }, [
        element("qti-base-value", { "base-type": "float" }, [text("0")]),
      ]),
    ]),
  ]),
]);

describe("an item's key earning its maximum", () => {
  it("is warned key-short, never refused, exactly where the item's own processing gives its key less than its maximum (G17)", () => {
    assert.deepStrictEqual(
      [
        scoredBy(
          [],
          [
            ["A", "1"],
            ["B", "1"],
          ],
          "2",
          template("map_response"),
          "false",
        ),
        scoredBy(
          [],
          [
            ["A", "1"],
            ["B", "1"],
          ],
          "3",
          template("map_response"),
          "false",
        ),
        scoredBy(["A"], [], "1", template("match_correct"), "false"),
        scoredBy(["A"], [], "1", onlyB, "false"),
        scoredBy(["B"], [], "1", onlyB, "false"),
        scoredBy(
          ["A"],
          [
            ["A", "1"],
            ["B", "1"],
          ],
          "1",
          template("match_correct"),
          "false",
        ),
      ],
      [undefined, "key-short", undefined, "key-short", undefined, undefined],
    );
  });

  it("is not judged in an adaptive item, whose score builds over its attempts, so one attempt at its key says nothing of its maximum (§5.7)", () => {
    assert.deepStrictEqual(
      [scoredBy(["A"], [], "1", onlyB, "false"), scoredBy(["A"], [], "1", onlyB, "true")],
      ["key-short", undefined],
    );
  });
});
