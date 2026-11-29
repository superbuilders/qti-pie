/**
 * The dated TimeBack fallback `string-number-comparison`
 * (`#processing/alpha/timeback/string-number.ts`) and its operator `timeback-number`, through
 * TimeBack's entry point: an item that compares a string response as a number, refused by the core,
 * compiles on TimeBack's path and grades as beyond-qti-2 graded it (`comparison.ts:233-248`,
 * `values.ts:170-187`: `Number()` over each operand, NaN NULL). The items are synthetic look-alikes
 * of the store's class (a mapped string response, its feedback picked by a numeric comparison).
 */
import { assert, describe, it } from "@effect/vitest";
import {
  timeBackNumber,
  timeBackNumberDefinition,
} from "#processing/alpha/operators/timeback-number.ts";
import { compileTimeBackItem } from "#processing/alpha/timeback.ts";
import { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorOf } from "#processing/registry.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A synthetic item: RESPONSE a mapped single string (7 scores 1), SCORE its mapped value, and
 * FEEDBACK `high` where a numeric comparison of the given operands holds, else `low`.
 *
 * @param comparison - The comparison, operands and all.
 * @param declarations - More declarations.
 * @returns The item's XML.
 */
const mappedItem = (comparison: string, declarations = ""): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>7</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="7" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>${declarations}<qti-item-body><p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="RESPONSE"/></qti-set-outcome-value><qti-response-condition><qti-response-if>${comparison}<qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">high</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">low</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`;

/**
 * `RESPONSE > 5`, the store's most common form.
 */
const greater = `<qti-gt><qti-variable identifier="RESPONSE"/><qti-base-value base-type="float">5</qti-base-value></qti-gt>`;

/**
 * An item compiled on TimeBack's path, or the test failed.
 *
 * @param xml - The item's XML.
 * @returns The compiled item.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = compileTimeBackItem(xml, rootOf, { sha256: "5".repeat(64) }, noGraderHost);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * A shown outcome: its number or identifier as text, else `NULL`.
 *
 * @param value - The outcome's value.
 * @returns Its text.
 */
const shown = (value: Value | undefined): string => {
  if (value?.kind === "single" && value.base === "float") {
    return String(value.value);
  }

  return value?.kind === "single" && value.base === "identifier" ? value.value : "NULL";
};

/**
 * The SCORE and FEEDBACK an answer gets.
 *
 * @param item - The item.
 * @param answer - RESPONSE's text.
 * @returns SCORE's number and FEEDBACK's identifier, each as text.
 */
const graded = (item: CompiledItem, answer: string): string => {
  const grade = gradedOnce(item, new Map([["RESPONSE", textValue("string", answer)]]), new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  return `${shown(grade.result.outcomes.get("SCORE"))} ${shown(grade.result.outcomes.get("FEEDBACK"))}`;
};

/**
 * Every element of a tree, itself first, in document order.
 *
 * @param element - The tree's root.
 * @returns Its elements.
 */
const elements = (element: XmlElement): readonly XmlElement[] => [
  element,
  ...element.children.flatMap((child) => (child.kind === "element" ? elements(child) : [])),
];

describe("the dated fallback string-number-comparison", () => {
  it("reads a text as JavaScript's Number() did, INF the infinity, NaN none", () => {
    // STORE-DECLARE's handoff vectors (handoff/string-number-vectors.json), as beyond-qti-2 reads them
    const vectors: readonly (readonly [string, number | undefined])[] = [
      ["4.5", 4.5],
      [" 4.5 ", 4.5],
      ["4.50", 4.5],
      ["04.5", 4.5],
      ["+4.5", 4.5],
      ["-4.5", -4.5],
      [".5", 0.5],
      ["5.", 5],
      ["1e3", 1000],
      ["1E3", 1000],
      ["0x10", 16],
      ["0b11", 3],
      ["0o7", 7],
      ["1,000", undefined],
      ["1 000", undefined],
      ["1_000", undefined],
      ["Infinity", Number.POSITIVE_INFINITY],
      ["-Infinity", Number.NEGATIVE_INFINITY],
      ["INF", Number.POSITIVE_INFINITY],
      ["-INF", Number.NEGATIVE_INFINITY],
      ["NaN", undefined],
      ["abc", undefined],
      ["4.5abc", undefined],
      ["\t7\n", 7],
      ["   ", 0],
      ["٣", undefined],
      ["１２", undefined],
      ["1/2", undefined],
    ];
    for (const [text, number] of vectors) {
      assert.strictEqual(timeBackNumber(text), number, JSON.stringify(text));
    }
  });

  it("compiles on TimeBack's path an item the core refuses for comparing a string", () => {
    const core = compileItem(rootOf(mappedItem(greater)), { sha256: "5".repeat(64) });
    assert.isFalse(core.ok);
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "operand-type");
    assert.isTrue(
      compileTimeBackItem(mappedItem(greater), rootOf, { sha256: "5".repeat(64) }, noGraderHost).ok,
    );
  });

  it("grades a numeric comparison of a string as the old service did, the mapping untouched", () => {
    const item = timeBack(mappedItem(greater));
    assert.strictEqual(graded(item, "7"), "1 high");
    assert.strictEqual(graded(item, "3"), "0 low");
    assert.strictEqual(graded(item, "5"), "0 low");
    assert.strictEqual(graded(item, "0x10"), "0 high");
    assert.strictEqual(graded(item, " 6 "), "0 high");
    assert.strictEqual(graded(item, "Infinity"), "0 high");
    // NaN is NULL: the comparison is NULL, its branch not taken
    assert.strictEqual(graded(item, "abc"), "0 low");
    assert.strictEqual(graded(item, "1,000"), "0 low");
  });

  it("reads both operands, a string literal among them, and every numeric comparison", () => {
    const cases: readonly (readonly [string, string, string])[] = [
      [
        `<qti-equal><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">4.50</qti-base-value></qti-equal>`,
        "4.5",
        "high",
      ],
      [
        `<qti-equal><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">4.50</qti-base-value></qti-equal>`,
        "4.6",
        "low",
      ],
      [
        `<qti-equal><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">4</qti-base-value></qti-equal>`,
        "4.0",
        "high",
      ],
      [
        `<qti-equal><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">4</qti-base-value></qti-equal>`,
        "4.5",
        "low",
      ],
      [
        `<qti-lt><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">5</qti-base-value></qti-lt>`,
        "4",
        "high",
      ],
      [
        `<qti-lte><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">5</qti-base-value></qti-lte>`,
        "5",
        "high",
      ],
      [
        `<qti-gte><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">5</qti-base-value></qti-gte>`,
        "4.99",
        "low",
      ],
      [
        `<qti-gte><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-gte>`,
        "8",
        "high",
      ],
      [
        `<qti-equal-rounded figures="2"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="float">3.14159</qti-base-value></qti-equal-rounded>`,
        "3.1",
        "high",
      ],
      [
        `<qti-equal-rounded figures="2"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="float">3.14159</qti-base-value></qti-equal-rounded>`,
        "3.2",
        "low",
      ],
      [
        `<qti-gt><qti-variable identifier="RESPONSE"/><qti-variable identifier="LIMIT"/></qti-gt>`,
        "10",
        "high",
      ],
      [
        `<qti-gt><qti-variable identifier="RESPONSE"/><qti-variable identifier="LIMIT"/></qti-gt>`,
        "9",
        "low",
      ],
    ];
    const limit = `<qti-outcome-declaration identifier="LIMIT" cardinality="single" base-type="string"><qti-default-value><qti-value>9.5</qti-value></qti-default-value></qti-outcome-declaration>`;
    for (const [comparison, answer, feedback] of cases) {
      assert.strictEqual(
        graded(timeBack(mappedItem(comparison, limit)), answer).split(" ")[1],
        feedback,
        `${comparison} on ${answer}`,
      );
    }
  });

  it("leaves an item that compares no string as a number as it is, the same tree", () => {
    for (const comparison of [
      `<qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">7</qti-base-value></qti-match>`,
      `<qti-gt><qti-map-response identifier="RESPONSE"/><qti-base-value base-type="float">0</qti-base-value></qti-gt>`,
      `<qti-string-match case-sensitive="true"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">7</qti-base-value></qti-string-match>`,
    ]) {
      const root = rootOf(mappedItem(comparison));
      assert.strictEqual(stringNumberComparison(root), root, comparison);
    }
  });

  it("wraps only the string operands, each at a new place past the document's", () => {
    const root = rootOf(mappedItem(greater));
    const tree = stringNumberComparison(root);
    const last = Math.max(...elements(root).map((element) => element.start));
    const wrappers = elements(tree).filter((element) => element.local === "qti-custom-operator");
    assert.deepStrictEqual(
      wrappers.map((wrapper) => wrapper.start),
      [last + 1],
    );

    const [wrapper] = wrappers;
    const [operand] = wrapper?.children ?? [];
    assert.strictEqual(operand?.kind === "element" ? operand.local : undefined, "qti-variable");
    assert.strictEqual(
      elements(tree).filter((element) => element.local === "qti-map-response").length,
      1,
    );
  });

  it("is TimeBack's alone: the core's registry does not list timeback-number, and its compile refuses it", () => {
    assert.isUndefined(
      customOperatorOf({ class: undefined, definition: timeBackNumberDefinition }),
    );

    const written = mappedItem(
      `<qti-gt><qti-custom-operator definition="${timeBackNumberDefinition}"><qti-variable identifier="RESPONSE"/></qti-custom-operator><qti-base-value base-type="float">5</qti-base-value></qti-gt>`,
    );
    const core = compileItem(rootOf(written), { sha256: "5".repeat(64) });
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "unknown-operator");
    assert.strictEqual(graded(timeBack(written), "6"), "0 high");
  });
});
