/**
 * `phrase-distance` over an item as a document writes it, its phrases and words each a
 * `qti-multiple`, against known answers: the SQL grader's recorded answer for `cupserving`
 * (`sql-oracle.fixtures.tsv`: 0, the second phrase's words run together), and
 * composable-operators.md §2.3 P10's rule that a word not the phrase's head is read by its noun
 * typo only where it is one of the question's words.
 */
import { assert, describe, it } from "@effect/vitest";
import { phraseDistance } from "#processing/alpha/operators/phrase-distance.ts";
import { irregularPlurals } from "#processing/alpha/vocabulary/words.ts";
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

const namespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A `qti-multiple` of string base values.
 *
 * @param texts - The texts.
 * @returns Its markup.
 */
const multipleOf = (texts: readonly string[]): string =>
  `<qti-multiple>${texts.map((each) => `<qti-base-value base-type="string">${each}</qti-base-value>`).join("")}</qti-multiple>`;

/**
 * DISTANCE, `phrase-distance` of a typed text, the item's phrases and words as given.
 *
 * @param phrases - The accepted phrases.
 * @param words - The question's words.
 * @param typed - The text.
 * @returns The outcome.
 */
const distanceOf = (
  phrases: readonly string[],
  words: readonly string[],
  typed: string,
): Value | undefined => {
  const item = compiledFrom(
    `<qti-assessment-item xmlns="${namespace}" identifier="q" title="q" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
      <qti-outcome-declaration identifier="DISTANCE" cardinality="single" base-type="integer"/>
      <qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
      <qti-response-processing>
        <qti-set-outcome-value identifier="DISTANCE">
          <qti-custom-operator definition="${alphaDefinitionPrefix}phrase-distance"><qti-variable identifier="RESPONSE"/>${multipleOf(phrases)}${multipleOf(words)}</qti-custom-operator>
        </qti-set-outcome-value>
        <qti-response-condition><qti-response-if><qti-lte><qti-variable identifier="DISTANCE"/><qti-base-value base-type="integer">1</qti-base-value></qti-lte><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>
      </qti-response-processing>
    </qti-assessment-item>`,
  );
  if (!item.ok) {
    return assert.fail(item.refusal.detail);
  }

  const grade = gradedOnce(
    item.value,
    new Map([["RESPONSE", textValue("string", typed)]]),
    new Map(),
  );
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  return grade.result.outcomes.get("DISTANCE");
};

describe("phrase-distance's phrases and words, written as qti-multiples", () => {
  it("answers the SQL grader's recorded case: a text that runs the second phrase's words together", () => {
    assert.deepStrictEqual(
      distanceOf(
        ["2-cup servings", "cup servings"],
        ["how", "many", "cup", "servings", "are", "cup", "bottle", "cup", "servings"],
        "cupserving",
      ),
      single("integer", 0n),
    );
  });

  it("reads a typo of a word before the head only where the question's words hold it (§2.3 P10)", () => {
    const phrases = ["green apples", "orange marbles"];
    assert.deepStrictEqual(
      distanceOf(phrases, ["how", "many", "orange", "marbles"], "ornage marbles"),
      single("integer", 1n),
    );
    assert.deepStrictEqual(
      distanceOf(phrases, ["how", "many", "marbles"], "ornage marbles"),
      nullOf({ base: "integer", cardinality: "single" }),
    );
  });
});

describe("phrase-distance's singulars", () => {
  it("reads an irregular plural and its singular as one word, every pair of the table, in either direction", () => {
    for (const [plural, singular] of irregularPlurals) {
      assert.strictEqual(phraseDistance(singular, [plural], []), 0, `${singular} for ${plural}`);
      assert.strictEqual(phraseDistance(plural, [singular], []), 0, `${plural} for ${singular}`);
    }
  });
  it("keeps radius, fungus and parenthesis whole: radius is not radii's typo", () => {
    assert.strictEqual(phraseDistance("radius", ["radii"], []), 0);
    assert.strictEqual(phraseDistance("fungus", ["fungi"], []), 0);
    assert.strictEqual(phraseDistance("parenthesis", ["parentheses"], []), 0);
  });
});
