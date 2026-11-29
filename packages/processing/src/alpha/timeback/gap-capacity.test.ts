/**
 * Dated TimeBack fallback `gap-capacity`: a sorting item written as a Gap Match whose gaps are bins
 * (`<qti-gap match-max="2"/>`, the key filling each twice), as TimeBack's store holds it, grades
 * its key right on TimeBack's entry, as the old service (beyond-qti-2 0f3d7b96) graded it, while
 * the core still refuses a second choice in one gap (`gapMatchGapFull`, QTI 3.0.1 fills a gap with
 * one choice). A gap's `match-max` counts only where the key needs it. The items here are
 * synthetic: their shape is the store's, their text made up.
 */
import { assert, describe, it } from "@effect/vitest";
import { compileTimeBackItem } from "#processing/alpha/timeback.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { readValue } from "#processing/lexical.ts";
import type { Value } from "#processing/value.ts";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * No grader host: these items hand off to none.
 *
 * @returns Never one.
 */
const noGraderHost = (): boolean => false;

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A sorting item: words W1..W4 into bins g1 and g2, each bin writing a `match-max`, scored by
 * match_correct.
 *
 * @param keys - The key's pairs, `word bin`.
 * @param capacities - Each bin's written `match-max`, g1's then g2's (empty for none written).
 * @returns Its text.
 */
const sorting = (keys: readonly string[], capacities: readonly [string, string]): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="sort" title="T" adaptive="false" time-dependent="false">` +
  `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response>${keys
    .map((key) => `<qti-value>${key}</qti-value>`)
    .join(
      "",
    )}</qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>` +
  `<qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE" max-associations="10">${[
    "W1",
    "W2",
    "W3",
    "W4",
  ]
    .map((word) => `<qti-gap-text identifier="${word}" match-max="1">${word}</qti-gap-text>`)
    .join("")}<p>Bin one: ${capacities
    .map(
      (capacity, index) =>
        `<qti-gap identifier="g${index + 1}"${capacity === "" ? "" : ` match-max="${capacity}"`}/>`,
    )
    .join(
      " Bin two: ",
    )}</p></qti-gap-match-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * The bins sort W1 and W4 into g1, W2 and W3 into g2.
 */
const binKey = ["W1 g1", "W4 g1", "W2 g2", "W3 g2"] as const;

/**
 * Compiled, or the test fails.
 *
 * @param compiled - A compile's result.
 * @returns The item.
 */
const itemOf = (compiled: ReturnType<typeof compiledFrom>): CompiledItem =>
  compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);

/**
 * An answer of directed pairs.
 *
 * @param pairs - Its pairs, `word bin`.
 * @returns The value.
 */
const answer = (pairs: readonly string[]): Value =>
  containerOfSingles(
    "multiple",
    "directedPair",
    pairs.map((pair) => {
      const read = readValue("directedPair", pair);

      return read.kind === "read" && read.value.kind === "single" ? read.value : assert.fail(pair);
    }),
  );

/**
 * An answer's verdict: right, wrong, or the codes admission refused it with.
 *
 * @param item - The item.
 * @param pairs - The answer's pairs.
 * @returns The verdict.
 */
const verdict = (item: CompiledItem, pairs: readonly string[]): string => {
  const graded = gradedOnce(item, new Map([["RESPONSE", answer(pairs)]]), new Map());
  if ("failure" in graded) {
    return assert.fail("graded");
  }

  if (graded.result.kind === "refused") {
    return graded.result.admission.reasons.map((each) => each.code).join(",");
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);
  if (summary.kind !== "graded") {
    return summary.kind;
  }

  return summary.correct ? "right" : "wrong";
};

/**
 * Compiled on TimeBack's entry, or the test fails.
 *
 * @param xml - The item's text.
 * @returns The item.
 */
const timeBack = (xml: string): CompiledItem =>
  itemOf(compileTimeBackItem(xml, rootOf, { sha256: "7".repeat(64) }, noGraderHost));

describe("gap-capacity", () => {
  it("grades a bin key right on TimeBack's entry, which the core refuses as overfilling a gap", () => {
    const xml = sorting(binKey, ["2", "2"]);
    assert.strictEqual(
      verdict(itemOf(compiledFrom(xml)), binKey),
      "gapMatchGapFull,gapMatchGapFull",
    );

    const item = timeBack(xml);
    assert.strictEqual(verdict(item, binKey), "right");
    assert.strictEqual(verdict(item, ["W2 g1", "W4 g1", "W1 g2", "W3 g2"]), "wrong");
    assert.strictEqual(
      verdict(item, ["W1 g1", "W2 g1", "W3 g1", "W4 g2"]),
      "gapMatchGapFull",
      "past the written match-max",
    );
  });

  it("reads match-max 0 as no bound", () => {
    const item = timeBack(sorting(binKey, ["0", "0"]));
    assert.strictEqual(verdict(item, binKey), "right");
    assert.strictEqual(verdict(item, ["W1 g1", "W2 g1", "W3 g1", "W4 g1"]), "wrong");
  });

  it("holds one choice in a gap the key fills once, whatever match-max it writes", () => {
    const item = timeBack(sorting(["W1 g1", "W4 g1", "W2 g2"], ["2", "2"]));
    assert.strictEqual(verdict(item, ["W1 g1", "W4 g1", "W2 g2"]), "right");
    assert.strictEqual(verdict(item, ["W1 g1", "W4 g1", "W2 g2", "W3 g2"]), "gapMatchGapFull");
  });

  it("holds one choice in a gap that writes no match-max, even where the key fills it twice", () => {
    const item = timeBack(sorting(binKey, ["2", ""]));
    assert.strictEqual(verdict(item, binKey), "gapMatchGapFull");
    assert.deepStrictEqual(
      item.interactions.flatMap((interaction) =>
        interaction.kind === "gap-match" ? interaction.gaps.map((gap) => gap.capacity) : [],
      ),
      [2n, 1n],
    );
  });
});
