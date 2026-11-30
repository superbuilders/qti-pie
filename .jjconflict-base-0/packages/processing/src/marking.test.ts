/**
 * A response's marks come from the evaluation its credit comes from (`#processing/marking.ts`,
 * METIS-CARRY's G60), through the public entries over compiled synthetic items: under
 * `map_response`, an alternate the mapping credits is right and a value it maps to 0 is wrong, so a
 * full-credit answer holds no wrong mark; under `match_correct`, the correct response decides, a
 * value it does not hold wrong and its own value missed where not given; under rules that read the
 * response some other way, no value is marked.
 */
import { assert, describe, it } from "@effect/vitest";
import { compileItem, gradeAnswer } from "#processing/entries.ts";
import type { ItemSession } from "#processing/grade.ts";
import { processingSeed } from "#processing/stream.ts";
import { element, text } from "#processing/test/run.ts";
import { textValue } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

const session: ItemSession = Object.freeze({
  duration: 1,
  numAttempts: 0n,
  prior: { kind: "none" } as const,
  seed: processingSeed("decision", "package", "marks"),
  take: { correct: new Map(), defaults: new Map(), templates: new Map() },
});

/**
 * A typed-number item keyed 12, its mapping crediting `12` and `twelve` and mapping `13` to 0,
 * scored by the processing given.
 *
 * @param processing - Its response processing.
 * @returns The item's root.
 */
const typedNumber = (processing: XmlElement): XmlElement =>
  element("qti-assessment-item", { adaptive: "false", identifier: "marks" }, [
    element(
      "qti-response-declaration",
      { "base-type": "string", cardinality: "single", identifier: "RESPONSE" },
      [
        element("qti-correct-response", {}, [element("qti-value", {}, [text("12")])]),
        element("qti-mapping", { "default-value": "0" }, [
          element("qti-map-entry", { "map-key": "12", "mapped-value": "1" }, []),
          element("qti-map-entry", { "map-key": "twelve", "mapped-value": "1" }, []),
          element("qti-map-entry", { "map-key": "13", "mapped-value": "0" }, []),
        ]),
      ],
    ),
    element(
      "qti-outcome-declaration",
      { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
      [],
    ),
    element("qti-item-body", {}, [
      element("p", {}, [
        element("qti-text-entry-interaction", { "response-identifier": "RESPONSE" }, []),
      ]),
    ]),
    processing,
  ]);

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
 * Rules that credit any present answer, reading the response by no mapping and no correct response.
 */
const present = element("qti-response-processing", {}, [
  element("qti-response-condition", {}, [
    element("qti-response-if", {}, [
      element("qti-is-null", {}, [element("qti-variable", { identifier: "RESPONSE" }, [])]),
      element("qti-set-outcome-value", { identifier: "SCORE" }, [
        element("qti-base-value", { "base-type": "float" }, [text("0")]),
      ]),
    ]),
    element("qti-response-else", {}, [
      element("qti-set-outcome-value", { identifier: "SCORE" }, [
        element("qti-base-value", { "base-type": "float" }, [text("1")]),
      ]),
    ]),
  ]),
]);

/**
 * An answer's credit kind and its marks, each as its mark and value.
 *
 * @param root - The item.
 * @param answer - The text answered.
 * @returns The credit kind and the marks.
 */
const graded = (root: XmlElement, answer: string) => {
  const compiled = compileItem(root, { sha256: "5".repeat(64) });
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const grade = gradeAnswer({
    answered: { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 2n },
    responses: {
      at: { microseconds: 1n },
      kind: "save",
      values: new Map([["RESPONSE", textValue("string", answer)]]),
    },
    session,
  });
  if (!("result" in grade) || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  return {
    credit: grade.result.credit?.kind,
    marks: (grade.result.marks.get("RESPONSE") ?? []).map(({ mark, value }) => [
      mark,
      value.base === "string" ? value.value : "",
    ]),
  };
};

describe("a response's marks", () => {
  it("are its mapping's under map_response: a credited alternate right, a value mapped to 0 wrong, nothing missed (G60)", () => {
    assert.deepStrictEqual(graded(typedNumber(template("map_response")), "twelve"), {
      credit: "full",
      marks: [["right", "twelve"]],
    });
    assert.deepStrictEqual(graded(typedNumber(template("map_response")), "13"), {
      credit: "none",
      marks: [["wrong", "13"]],
    });
  });

  it("are its correct response's under match_correct: another value wrong and the key missed (G60)", () => {
    assert.deepStrictEqual(graded(typedNumber(template("match_correct")), "twelve"), {
      credit: "none",
      marks: [
        ["wrong", "twelve"],
        ["missed", "12"],
      ],
    });
    assert.deepStrictEqual(graded(typedNumber(template("match_correct")), "12"), {
      credit: "full",
      marks: [["right", "12"]],
    });
  });

  it("are none under rules that read the response by no mapping and no correct response (G60)", () => {
    assert.deepStrictEqual(graded(typedNumber(present), "twelve"), { credit: "full", marks: [] });
  });
});
