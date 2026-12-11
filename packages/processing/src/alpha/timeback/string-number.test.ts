/**
 * The converter `string-number-comparison` (`#processing/alpha/timeback/string-number.ts`), after
 * every tree converter before it (`text-entry-normalise` among them), through the core's own
 * compile: an item that compares a string response as a number, refused by the core, compiles once
 * converted and grades as beyond-qti-2 graded it (`comparison.ts:233-248`, `values.ts:170-187`:
 * `Number()` over each operand, NaN NULL) wherever `read-number` and `Number()` read a typed text
 * alike, and differs exactly where they do not (`1,000`, `0x10`, `Infinity`). The items are
 * synthetic look-alikes of the store's class (a mapped string response, its feedback picked by a
 * numeric comparison). A rewritten comparison keeps only the attributes the QTI 3.0.1 XSD declares
 * for it (lines 27012-27126): the store writes a string comparison's `case-sensitive` on
 * `qti-equal` (_27d7e03d72124651aa594981e2566f8c), which pantry's admission refuses.
 */
import { noRubrics } from "#processing/rubric.ts";
import { exhaust, drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { word } from "@bjornpagen/testing/dictionary";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { stringNumberVectors } from "#processing/test/string-number.dictionary.ts";
import { repairedTree, treeFallbacks } from "#processing/alpha/timeback-repairs.ts";
import {
  oldServiceNumber,
  stringNumberComparison,
} from "#processing/alpha/timeback/string-number.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import { qtiChildren, textOf } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A synthetic item: RESPONSE a mapped single string (7 scores 1), SCORE its mapped value, and
 * FEEDBACK `high` where a numeric comparison of the given operands holds, else `low`.
 *
 * @param comparison - The comparison, operands and all.
 * @param declarations - More declarations, or none.
 * @returns The item's XML.
 */
const mappedItem = (comparison: string, declarations: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>7</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="7" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>${declarations}<qti-item-body><p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="RESPONSE"/></qti-set-outcome-value><qti-response-condition><qti-response-if>${comparison}<qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">high</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">low</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`;

/**
 * `RESPONSE > 5`, the store's most common form.
 */
const greater = `<qti-gt><qti-variable identifier="RESPONSE"/><qti-base-value base-type="float">5</qti-base-value></qti-gt>`;

/**
 * An item converted by every tree converter and compiled by the core, or the test failed.
 *
 * @param xml - The item's XML.
 * @returns The compiled item.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = compileItem(
    repairedTree(rootOf(xml), new Set(treeFallbacks.map(({ id }) => id))).root,
    { sha256: "5".repeat(64) },
    noRubrics,
  );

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
 * @param tree - The tree's root.
 * @returns Its elements.
 */
const elements = (tree: XmlElement): readonly XmlElement[] => [
  tree,
  ...tree.children.flatMap((child) => (child.kind === "element" ? elements(child) : [])),
];

/**
 * The floor stream's cases the comparison search runs beside its rotating stream, a quarter of the
 * 400 rotating cases it stated before its rotating stream ran to its bound.
 */
const FLOOR = 100;

/**
 * The numeric comparisons QTI 3.0.1 types single float or integer (IM 6.9.13-6.9.18), as their
 * elements' names end.
 */
type Comparison = "equal" | "equal-rounded" | "gt" | "gte" | "lt" | "lte";

/**
 * A comparison's second operand: a literal of a base type, RESPONSE's correct response (7), or
 * LIMIT, a single string variable whose default is `text`.
 */
type Operand =
  | { readonly kind: "correct"; readonly text: string }
  | { readonly kind: "float" | "integer" | "limit" | "string"; readonly text: string };

/**
 * A case of the comparison search: `RESPONSE` compared with an operand, and the answer's text.
 */
interface ComparisonCase {
  readonly answer: string;
  readonly comparison: Comparison;
  readonly operand: Operand;
}

/**
 * A number of hundredths written as a decimal with two places: `450` as `4.50`, `-7` as `-0.07`.
 *
 * @param hundredths - The number, in hundredths.
 * @returns Its text.
 */
const decimalOf = (hundredths: number): string => {
  const magnitude = Math.abs(hundredths);

  return `${hundredths < 0 ? "-" : ""}${String(Math.trunc(magnitude / 100))}.${String(magnitude % 100).padStart(2, "0")}`;
};

/**
 * Draw a case of the comparison search: a comparison; an operand of hundredths 0 to 1299 (whole for
 * an integer, 700 for the correct response); and an answer near it, its hundredths the operand's
 * moved by none, one or two hundredths, tenths or units either way, written as a decimal, padded
 * with spaces or not, or a word no number spells.
 */
const comparisonCases: Gen<ComparisonCase> = (source) => {
  const comparison = source.draw(element(["equal", "equal-rounded", "gt", "gte", "lt", "lte"]));
  const kind = source.draw(element(["string", "float", "integer", "correct", "limit"]));
  const hundredths =
    kind === "correct" ? 700 : kind === "integer" ? 100 * int(0, 12)(source) : int(0, 1299)(source);
  const operand: Operand =
    kind === "correct"
      ? { kind, text: "7" }
      : { kind, text: kind === "integer" ? String(hundredths / 100) : decimalOf(hundredths) };
  const moved = hundredths + int(-2, 2)(source) * 10 ** int(0, 2)(source);
  const answer = boolean(source)
    ? "seven"
    : boolean(source)
      ? ` ${decimalOf(moved)} `
      : decimalOf(moved);

  return { answer, comparison, operand };
};

/**
 * A case's comparison as an item writes it, `RESPONSE` first.
 *
 * @param comparisonCase - The case.
 * @returns The comparison's XML.
 */
const comparisonXml = ({ comparison, operand }: ComparisonCase): string => {
  const second =
    operand.kind === "correct"
      ? `<qti-correct identifier="RESPONSE"/>`
      : operand.kind === "limit"
        ? `<qti-variable identifier="LIMIT"/>`
        : `<qti-base-value base-type="${operand.kind}">${operand.text}</qti-base-value>`;

  return `<qti-${comparison}${comparison === "equal-rounded" ? ' figures="2"' : ""}><qti-variable identifier="RESPONSE"/>${second}</qti-${comparison}>`;
};

/**
 * The feedback the old service picked, the rule written from its sources apart from the code under
 * test: each operand's text read with JavaScript's `Number()`, NaN NULL, a NULL comparison false
 * (its branch not taken, so `low`); equal-rounded comparing the two rounded to 2 significant
 * figures as ECMAScript's `toPrecision(2)` rounds a double's exact value, a tie up in magnitude.
 *
 * @param comparisonCase - The case.
 * @returns `high` where the comparison holds, else `low`.
 */
const feedbackOf = ({ answer, comparison, operand }: ComparisonCase): "high" | "low" => {
  const left = Number(answer);
  const right = Number(operand.text);
  if (Number.isNaN(left) || Number.isNaN(right)) {
    return "low";
  }

  const holds: Record<Comparison, boolean> = {
    equal: left === right,
    "equal-rounded": Number(left.toPrecision(2)) === Number(right.toPrecision(2)),
    gt: left > right,
    gte: left >= right,
    lt: left < right,
    lte: left <= right,
  };

  return holds[comparison] ? "high" : "low";
};

/**
 * An operand of the untouched box: its XML, and whether it is statically a single string.
 */
interface Shape {
  readonly kind: "number" | "string";
  readonly xml: string;
}

/**
 * An operand of the untouched box: RESPONSE, a single string; its mapped value, a float; a string
 * literal; a float literal.
 */
const operandShapes: Gen<Shape> = (source) =>
  source.draw(
    element([
      { kind: "string", xml: `<qti-variable identifier="RESPONSE"/>` },
      { kind: "number", xml: `<qti-map-response identifier="RESPONSE"/>` },
      { kind: "string", xml: `<qti-base-value base-type="string">7</qti-base-value>` },
      { kind: "number", xml: `<qti-base-value base-type="float">0</qti-base-value>` },
    ] as const),
  );

/**
 * Draw a case of the untouched box: an operator and its two operands.
 */
const shapes: Gen<{
  readonly first: Shape;
  readonly operator: string;
  readonly second: Shape;
}> = (source) => ({
  first: source.draw(operandShapes),
  operator: source.draw(
    element(["match", "string-match", "equal", "equal-rounded", "gt", "gte", "lt", "lte"]),
  ),
  second: source.draw(operandShapes),
});

describe("the converter string-number-comparison", () => {
  it.effect("folds a literal as JavaScript's Number() read it, INF the infinity, NaN none", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every vector of STORE-DECLARE's handoff (handoff/string-number-vectors.json) but the empty text, the string's NULL",
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          generator: word(stringNumberVectors),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "beyond-qti-2 values.ts:170-187 `toNumberOrNull`, as the handoff's vectors record it",
          },
          suite: "processing/alpha/timeback-number-vectors",
        },
        ({ number, text }) =>
          Effect.sync(() => {
            assert.strictEqual(oldServiceNumber(text), number, JSON.stringify(text));
          }),
      ),
    ),
  );

  it("converts an item the core refuses for comparing a string into one the core compiles", () => {
    const core = compileItem(
      rootOf(mappedItem(greater, "")),
      { sha256: "5".repeat(64) },
      noRubrics,
    );
    assert.isFalse(core.ok);
    assert.strictEqual(core.refusal.code, "operand-type");
    assert.isDefined(timeBack(mappedItem(greater, "")));
  });

  it("grades a numeric comparison of a string as the old service did where read-number reads as Number() did, the mapping untouched", () => {
    const item = timeBack(mappedItem(greater, ""));
    assert.strictEqual(graded(item, "7"), "1 high");
    assert.strictEqual(graded(item, "3"), "0 low");
    assert.strictEqual(graded(item, "5"), "0 low");
    assert.strictEqual(graded(item, " 6 "), "0 high");
    assert.strictEqual(
      graded(item, "abc"),
      "0 low",
      "NaN is NULL: the comparison is NULL, its branch not taken",
    );
  });

  it("differs from the old service exactly where read-number and Number() read a typed text apart", () => {
    const item = timeBack(mappedItem(greater, ""));
    assert.strictEqual(graded(item, "1,000"), "0 high", "Number() read 1,000 as NaN: low");
    assert.strictEqual(graded(item, "0x10"), "0 low", "Number() read 0x10 as 16: high");
    assert.strictEqual(graded(item, "Infinity"), "0 low", "Number() read Infinity: high");
  });

  it.effect(
    "reads both operands, a string literal among them, and every numeric comparison",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            draw: drawn(comparisonCases),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "beyond-qti-2 comparison.ts:233-248 and values.ts:170-187: each operand read with JavaScript's Number(), NaN NULL and a NULL comparison's branch not taken; equal-rounded at 2 significant figures as ECMAScript's toPrecision(2) rounds a double's exact value, a tie up in magnitude (QTI 3.0.1 §2.11.3.4)",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/alpha/timeback-number-comparisons",
          },
          (comparison) =>
            Effect.sync(() => {
              const limit = `<qti-outcome-declaration identifier="LIMIT" cardinality="single" base-type="string"><qti-default-value><qti-value>${comparison.operand.kind === "limit" ? comparison.operand.text : "0"}</qti-value></qti-default-value></qti-outcome-declaration>`;
              assert.strictEqual(
                graded(
                  timeBack(mappedItem(comparisonXml(comparison), limit)),
                  comparison.answer,
                ).split(" ")[1],
                feedbackOf(comparison),
              );
            }),
        ),
      ),
  );

  it.effect("leaves an item that compares no string as a number as it is, the same tree", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "match, string-match and each numeric comparison, of every pair of a single string response, a mapped response, a string literal and a float literal",
          caseHang: Duration.seconds(30),
          coverage: requiredInSpace<"left" | "read">(["left", "read"]),
          generator: shapes,
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "reading census-retired-timeback-fallbacks (string-number-comparison): only a numeric comparison's operands that are statically a single string are read, so a tree with none is returned as it is",
          },
          suite: "processing/alpha/timeback-number-untouched",
        },
        ({ first, operator, second }, c) =>
          Effect.sync(() => {
            const numeric = operator !== "match" && operator !== "string-match";
            const left = !numeric || (first.kind !== "string" && second.kind !== "string");
            c.note(left ? "left" : "read");
            const root = rootOf(
              mappedItem(
                `<qti-${operator}${operator === "equal-rounded" ? ' figures="2"' : ""}>${first.xml}${second.xml}</qti-${operator}>`,
                "",
              ),
            );
            assert.strictEqual(stringNumberComparison(root) === root, left);
          }),
      ),
    ),
  );

  it("keeps on a rewritten qti-equal only the attributes the QTI 3.0.1 XSD declares for it, its tolerance still in force", () => {
    const xml = mappedItem(
      `<qti-equal case-sensitive="false" tolerance-mode="absolute" tolerance="0.5"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">7</qti-base-value></qti-equal>`,
      "",
    );
    const equal = elements(stringNumberComparison(rootOf(xml))).find(
      (each) => each.local === "qti-equal",
    );
    assert.deepStrictEqual(
      equal?.attributes.map((attribute) => attribute.local),
      ["tolerance-mode", "tolerance"],
    );

    const item = timeBack(xml);
    assert.strictEqual(graded(item, "7.4"), "0 high", "within the absolute tolerance of 0.5");
    assert.strictEqual(graded(item, "7.6"), "0 low");
  });

  it("wraps only the string operands, each at a new place past the document's", () => {
    const root = rootOf(mappedItem(greater, ""));
    const tree = stringNumberComparison(root);
    const last = elements(root).reduce((past, each) => Math.max(past, each.start), 0);
    const wrappers = elements(tree).filter((each) => each.local === "qti-custom-operator");
    assert.deepStrictEqual(
      wrappers.map((wrapper) => wrapper.start),
      [last + 1],
    );

    const [wrapper] = wrappers;
    const [operand] = wrapper?.children ?? [];
    assert.strictEqual(operand?.kind === "element" ? operand.local : undefined, "qti-variable");
    assert.strictEqual(
      elements(tree).filter((each) => each.local === "qti-map-response").length,
      1,
    );
  });

  it.effect(
    "folds a string literal to the number the old service read, or qti-null where it read none, and the core compiles it",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every vector of STORE-DECLARE's handoff (handoff/string-number-vectors.json) written as a string literal compared with 5",
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            generator: word(stringNumberVectors),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "beyond-qti-2 values.ts:170-187 `toNumberOrNull`, as the handoff's vectors record it: the folded literal is that number's float, INF for an infinity, or qti-null for NaN",
            },
            suite: "processing/alpha/string-number-folded",
          },
          ({ number, text }) =>
            Effect.sync(() => {
              const xml = mappedItem(
                `<qti-gt><qti-base-value base-type="string">${text}</qti-base-value><qti-base-value base-type="float">5</qti-base-value></qti-gt>`,
                "",
              );
              const comparison = elements(stringNumberComparison(rootOf(xml))).find(
                (each) => each.local === "qti-gt",
              );
              const [folded] = comparison === undefined ? [] : qtiChildren(comparison);
              const written =
                number === undefined
                  ? undefined
                  : Number.isFinite(number)
                    ? String(number)
                    : number > 0
                      ? "INF"
                      : "-INF";
              assert.strictEqual(
                folded?.local,
                written === undefined ? "qti-null" : "qti-base-value",
                JSON.stringify(text),
              );
              if (written !== undefined && folded !== undefined) {
                assert.strictEqual(
                  Number(textOf(folded).replace("INF", "Infinity")),
                  Number(written.replace("INF", "Infinity")),
                );
              }
              assert.isDefined(timeBack(xml));
            }),
        ),
      ),
  );
});
