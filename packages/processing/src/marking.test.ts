/**
 * A response's marks come from the evaluation its credit comes from (`#processing/marking.ts`,
 * METIS-CARRY's G60), through the public entries over compiled synthetic items: under
 * `map_response`, an alternate the mapping credits is right and a value it maps to 0 is wrong, so a
 * full-credit answer holds no wrong mark; under `match_correct`, the correct response decides, a
 * value it does not hold wrong and its own value missed where not given; under rules that read the
 * response some other way, no value is marked; and where a feedback outcome maps the response as a
 * bitmask while SCORE compares it with its correct response, the marks are SCORE's (reading
 * `score-read-mappings`).
 */
import { noRubrics } from "#processing/rubric.ts";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { compileItem, gradeAnswer } from "#processing/entries.ts";
import type { ItemSession } from "#processing/grade.ts";
import { processingSeed } from "#processing/stream.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { element, text } from "#processing/test/run.ts";
import { container, isText, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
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
 * @param answer - The value answered.
 * @returns The credit kind and the marks.
 */
const gradedValue = (root: XmlElement, answer: Value) => {
  const compiled = compileItem(root, { sha256: "5".repeat(64) }, noRubrics);
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const grade = gradeAnswer({
    answered: { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 2n },
    responses: {
      at: { microseconds: 1n },
      kind: "save",
      values: new Map([["RESPONSE", answer]]),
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
      value.base === "string" || value.base === "identifier" ? value.value : "",
    ]),
  };
};

/**
 * A typed answer's credit kind and its marks.
 *
 * @param root - The item.
 * @param answer - The text answered.
 * @returns The credit kind and the marks.
 */
const graded = (root: XmlElement, answer: string) => gradedValue(root, textValue("string", answer));

/**
 * The choices of the bitmask item, and the two its correct response holds.
 */
const choices = ["A", "B", "C", "D"] as const;
const keyed: ReadonlySet<string> = new Set(["C", "D"]);

/**
 * A float.
 *
 * @param value - Its text.
 * @returns The base value.
 */
const float = (value: string): XmlElement =>
  element("qti-base-value", { "base-type": "float" }, [text(value)]);

/**
 * How the bitmask item's FEEDBACK reads the mapping: `chosen` by conditions on the mapped sum that
 * set it to a constant, the published feedback-bitmask shape; `computed` set to the mapped sum
 * itself. And whether its rules set FEEDBACK before SCORE or after.
 */
interface Bitmask {
  readonly answer: readonly string[];
  readonly feedback: "chosen" | "computed";
  readonly feedbackFirst: boolean;
}

/**
 * A multiple choice item of A to D keyed {C, D}, its mapping a bitmask (A 1, B 2, C 4, D 8) that
 * only FEEDBACK reads, and SCORE set by `qti-match` against the correct response.
 *
 * @param shape - How FEEDBACK reads the mapping, and the rules' order.
 * @returns The item's root.
 */
const bitmaskItem = (shape: Omit<Bitmask, "answer">): XmlElement => {
  const mapped = element("qti-map-response", { identifier: "RESPONSE" }, []);
  const feedback =
    shape.feedback === "computed"
      ? element("qti-set-outcome-value", { identifier: "FEEDBACK" }, [mapped])
      : element("qti-response-condition", {}, [
          element("qti-response-if", {}, [
            element("qti-equal", {}, [mapped, float("12")]),
            element("qti-set-outcome-value", { identifier: "FEEDBACK" }, [
              element("qti-base-value", { "base-type": "identifier" }, [text("FB_C_D")]),
            ]),
          ]),
        ]);
  const score = element("qti-response-condition", {}, [
    element("qti-response-if", {}, [
      element("qti-match", {}, [
        element("qti-variable", { identifier: "RESPONSE" }, []),
        element("qti-correct", { identifier: "RESPONSE" }, []),
      ]),
      element("qti-set-outcome-value", { identifier: "SCORE" }, [float("1")]),
    ]),
    element("qti-response-else", {}, [
      element("qti-set-outcome-value", { identifier: "SCORE" }, [float("0")]),
    ]),
  ]);

  return element("qti-assessment-item", { adaptive: "false", identifier: "bitmask" }, [
    element(
      "qti-response-declaration",
      { "base-type": "identifier", cardinality: "multiple", identifier: "RESPONSE" },
      [
        element(
          "qti-correct-response",
          {},
          [...keyed].map((choice) => element("qti-value", {}, [text(choice)])),
        ),
        element(
          "qti-mapping",
          {
            "default-value": "0",
            "lower-bound": "0",
            "upper-bound": shape.feedback === "computed" ? "1" : "15",
          },
          choices.map((choice, bit) =>
            element("qti-map-entry", { "map-key": choice, "mapped-value": String(2 ** bit) }, []),
          ),
        ),
      ],
    ),
    element(
      "qti-outcome-declaration",
      { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
      [],
    ),
    element(
      "qti-outcome-declaration",
      {
        "base-type": shape.feedback === "computed" ? "float" : "identifier",
        cardinality: "single",
        identifier: "FEEDBACK",
      },
      [],
    ),
    element("qti-item-body", {}, [
      element(
        "qti-choice-interaction",
        { "max-choices": "0", "response-identifier": "RESPONSE" },
        choices.map((choice) =>
          element("qti-simple-choice", { identifier: choice }, [text(choice)]),
        ),
      ),
    ]),
    element(
      "qti-response-processing",
      {},
      shape.feedbackFirst ? [feedback, score] : [score, feedback],
    ),
  ]);
};

/**
 * Every bitmask shape with every answer: each subset of the choices, in choice order, by each way
 * FEEDBACK reads the mapping, its rule first or last.
 */
const bitmaskCases = (): readonly [Bitmask, ...Bitmask[]] => {
  const answers = choices.reduce<readonly (readonly string[])[]>(
    (subsets, choice) => subsets.flatMap((subset) => [subset, [...subset, choice]]),
    [[]],
  );
  const [first, ...rest] = (["chosen", "computed"] as const).flatMap((feedback) =>
    [true, false].flatMap((feedbackFirst) =>
      answers.map((answer): Bitmask => ({ answer, feedback, feedbackFirst })),
    ),
  );

  return first === undefined ? assert.fail("a case") : [first, ...rest];
};

/**
 * The marks `qti-match`'s reading gives an answer against {C, D}, stated from the correct response
 * alone: a chosen value right where the key holds it, else wrong; a keyed value not chosen missed.
 * Each as `mark value`, sorted.
 *
 * @param answer - The chosen values.
 * @returns The marks.
 */
const matchedMarks = (answer: readonly string[]): readonly string[] =>
  [
    ...answer.map((choice) => `${keyed.has(choice) ? "right" : "wrong"} ${choice}`),
    ...[...keyed].filter((choice) => !answer.includes(choice)).map((choice) => `missed ${choice}`),
  ].toSorted();

/**
 * The marks the bitmask would give, the mutant's reading: every value it maps above 0 right, and
 * it maps every choice above 0, so every chosen value right and nothing missed.
 *
 * @param answer - The chosen values.
 * @returns The marks.
 */
const bitmaskMarks = (answer: readonly string[]): readonly string[] =>
  answer.map((choice) => `right ${choice}`).toSorted();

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

  it.effect(
    "are SCORE's when FEEDBACK maps the response as a bitmask and SCORE compares it with its correct response, and the bitmask's marks would differ (reading `score-read-mappings`)",
    (ctx) =>
      Effect.gen(function* bitmaskHeld() {
        const cases = bitmaskCases();
        assert.ok(
          cases.some(({ answer }) => bitmaskMarks(answer).join() !== matchedMarks(answer).join()),
          "the space separates SCORE's reading from the bitmask's, so marking by FEEDBACK's mapping fails it",
        );
        yield* everyMember(
          ctx,
          {
            box: "every subset of A to D answered to an item keyed {C, D} whose bitmask mapping only FEEDBACK reads, by conditions setting a constant or by the mapped sum itself, its rule before SCORE's or after",
            members: cases,
            oracle:
              "qti-match's reading against the correct response alone: a chosen value right where the key holds it, else wrong, a keyed value not chosen missed; full credit for exactly {C, D}",
            suite: "processing/marking/feedback-bitmask",
          },
          ({ answer, ...shape }) => {
            const result = gradedValue(
              bitmaskItem(shape),
              container("multiple", "identifier", answer.filter(isText)),
            );
            assertThat(
              result.marks.map(([mark, value]) => `${mark} ${value}`),
              multisetOf(matchedMarks(answer)),
            );
            assert.strictEqual(
              result.credit,
              answer.length === keyed.size && answer.every((choice) => keyed.has(choice))
                ? "full"
                : "none",
            );
          },
        );
      }),
  );
});
