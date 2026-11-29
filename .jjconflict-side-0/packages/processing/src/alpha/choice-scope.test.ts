/**
 * The dated TimeBack fallback `choice-scope`: Inline Choice identifiers repeated across
 * interactions (TimeBack's store writes A, B and C in every gap) read per interaction, as the old
 * service read them and as every request posts them, the item and the posted response through the
 * one rename. Synthetic items only.
 */
import { assert, describe, it } from "@effect/vitest";
import { scopeChoices } from "#processing/alpha/choice-scope.ts";
import { compileTimeBackItem, timeBackResponses } from "#processing/alpha/timeback.ts";
import { compileItemWith } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * The gaps of the tests' items: each response and its key.
 */
const gaps = [
  ["R1", "A"],
  ["R2", "B"],
  ["R3", "C"],
] as const;

/**
 * An item of three Inline Choice gaps, each offering A, B and C, a point a gap.
 *
 * @param rules - The rules that score one gap, from its response and key.
 * @param extra - Further rules.
 * @returns The item's text.
 */
const gapsXml = (rules: (response: string, key: string) => string, extra: string): string => {
  const declarations = gaps
    .map(
      ([response, key]) =>
        `<qti-response-declaration identifier="${response}" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>${key}</qti-value></qti-correct-response></qti-response-declaration>`,
    )
    .join("");
  const body = gaps
    .map(
      ([response]) =>
        `<qti-inline-choice-interaction response-identifier="${response}"><qti-inline-choice identifier="A">a</qti-inline-choice><qti-inline-choice identifier="B">b</qti-inline-choice><qti-inline-choice identifier="C">c</qti-inline-choice></qti-inline-choice-interaction>`,
    )
    .join(" ");
  const scoring = gaps.map(([response, key]) => rules(response, key)).join("");

  return `<qti-assessment-item xmlns="${ns}" identifier="gaps" title="T" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="3"/><qti-item-body><p>${body}</p></qti-item-body><qti-response-processing>${scoring}${extra}</qti-response-processing></qti-assessment-item>`;
};

/**
 * A gap scored against its correct response.
 *
 * @param response - The gap's response.
 * @returns Its rule.
 */
const byCorrect = (response: string): string =>
  `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="${response}"/><qti-correct identifier="${response}"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * A gap scored against its key written as a literal.
 *
 * @param response - The gap's response.
 * @param key - Its key.
 * @returns Its rule.
 */
const byLiteral = (response: string, key: string): string =>
  `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="${response}"/><qti-base-value base-type="identifier">${key}</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * An item compiled on TimeBack's path; the test fails with its refusal.
 *
 * @param xml - The item's text.
 * @returns The item.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = compileTimeBackItem(rootOf(xml), { sha256: "9".repeat(64) });

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * Every answer to the three gaps: each a choice of A, B and C per gap.
 */
const answers = ["A", "B", "C"].flatMap((first) =>
  ["A", "B", "C"].flatMap((second) =>
    ["A", "B", "C"].map((third) => [first, second, third] as const),
  ),
);

/**
 * An answer's score through TimeBack's binding and grading.
 *
 * @param item - The item.
 * @param answer - Each gap's posted identifier.
 * @returns Its summary's score and verdict.
 */
const graded = (
  item: CompiledItem,
  answer: readonly [string, string, string],
): { readonly correct: boolean; readonly score: number } => {
  const bound = timeBackResponses(item, { R1: answer[0], R2: answer[1], R3: answer[2] });
  const grade = gradedOnce(item, bound.values, new Map());
  const summary = summaryOf(item, "failure" in grade ? grade : grade.result, noGraderFeedback);

  return summary.kind === "graded"
    ? { correct: summary.correct, score: summary.score }
    : assert.fail(summary.kind);
};

describe("choice-scope", () => {
  it("lets an item the core refuses for repeated choice identifiers compile on TimeBack's path", () => {
    const xml = gapsXml(byCorrect, "");
    const core = compileItemWith(rootOf(xml), { sha256: "9".repeat(64) }, operatorTable);
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "duplicate-identifier");
    assert.isTrue(compileTimeBackItem(rootOf(xml), { sha256: "9".repeat(64) }).ok);
  });

  it.effect(
    "grades every per-interaction answer as the old service did, each gap against its own key",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every answer to three gaps of A, B and C, keyed by correct response and by literal",
          members: [
            { answer: ["A", "B", "C"] as const, literal: false },
            ...answers.flatMap((answer) => [
              { answer, literal: false },
              { answer, literal: true },
            ]),
          ],
          oracle:
            "beyond-qti-2 0f3d7b96: choices read per interaction, a gap right where its posted identifier is its key",
          suite: "processing/alpha/choice-scope",
        },
        ({ answer, literal }) => {
          const item = timeBack(gapsXml(literal ? byLiteral : byCorrect, ""));
          const right = gaps.filter(([, key], index) => answer[index] === key).length;
          assert.deepStrictEqual(graded(item, answer), { correct: right === 3, score: right });
        },
      ),
  );

  it("is a function of the item: applied twice it changes nothing more, and an item with no repeat is left as it is", () => {
    const once = scopeChoices(rootOf(gapsXml(byCorrect, "")));
    assert.deepStrictEqual(scopeChoices(once), once);

    const plain = rootOf(
      `<qti-assessment-item xmlns="${ns}" identifier="one" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R1" cardinality="single" base-type="identifier"/><qti-item-body><p><qti-inline-choice-interaction response-identifier="R1"><qti-inline-choice identifier="A">a</qti-inline-choice></qti-inline-choice-interaction></p></qti-item-body></qti-assessment-item>`,
    );
    assert.strictEqual(scopeChoices(plain), plain);
  });

  it("leaves the item as it is where a renamed response is read in a way it cannot rewrite", () => {
    const unsafe = rootOf(
      gapsXml(
        byCorrect,
        `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="R2"/><qti-variable identifier="R1"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
      ),
    );
    assert.strictEqual(scopeChoices(unsafe), unsafe);
  });

  it("leaves a repeat inside one interaction to the core", () => {
    const inside = rootOf(
      `<qti-assessment-item xmlns="${ns}" identifier="in" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R1" cardinality="single" base-type="identifier"/><qti-response-declaration identifier="R2" cardinality="single" base-type="identifier"/><qti-item-body><p><qti-inline-choice-interaction response-identifier="R1"><qti-inline-choice identifier="A">a</qti-inline-choice></qti-inline-choice-interaction><qti-inline-choice-interaction response-identifier="R2"><qti-inline-choice identifier="A">a</qti-inline-choice><qti-inline-choice identifier="A">b</qti-inline-choice></qti-inline-choice-interaction></p></qti-item-body></qti-assessment-item>`,
    );
    assert.strictEqual(scopeChoices(inside), inside);
  });
});
