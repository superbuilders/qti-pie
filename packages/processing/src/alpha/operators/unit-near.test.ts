/**
 * `unit-near` over an item as a document writes it, its `words` a `qti-multiple` of the question's
 * words, against known answers: the SQL grader's recorded answer for `glas` with no words
 * (`sql-oracle.fixtures.tsv`: distance 1, unit `gal`), and composable-operators.md §2.3 P9's veto,
 * by which a word of the question that shares the text's first letter within its distance and
 * names no unit (`glass`) withholds the unit.
 */
import { assert, describe, it } from "@effect/vitest";
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

const namespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An item whose DISTANCE and UNIT are `unit-near`'s fields for its typed response, its words
 * written as given.
 *
 * @param words - The `words` operand's markup.
 * @returns The item's markup.
 */
const itemOf = (words: string): string => {
  const near = `<qti-custom-operator definition="${alphaDefinitionPrefix}unit-near"><qti-variable identifier="RESPONSE"/>${words}</qti-custom-operator>`;

  return `<qti-assessment-item xmlns="${namespace}" identifier="q" title="q" adaptive="false" time-dependent="false">
    <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>
    <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
    <qti-outcome-declaration identifier="DISTANCE" cardinality="single" base-type="integer"/>
    <qti-outcome-declaration identifier="UNIT" cardinality="single" base-type="identifier"/>
    <qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
    <qti-response-processing>
      <qti-set-outcome-value identifier="DISTANCE"><qti-field-value field-identifier="distance">${near}</qti-field-value></qti-set-outcome-value>
      <qti-set-outcome-value identifier="UNIT"><qti-field-value field-identifier="unit">${near}</qti-field-value></qti-set-outcome-value>
      <qti-response-condition><qti-response-if><qti-lte><qti-variable identifier="DISTANCE"/><qti-base-value base-type="integer">1</qti-base-value></qti-lte><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>
    </qti-response-processing>
  </qti-assessment-item>`;
};

/**
 * A `qti-multiple` of string base values.
 *
 * @param words - The words.
 * @returns Its markup.
 */
const multipleOf = (words: readonly string[]): string =>
  `<qti-multiple>${words.map((word) => `<qti-base-value base-type="string">${word}</qti-base-value>`).join("")}</qti-multiple>`;

/**
 * DISTANCE and UNIT for a typed text, the item's words written as given.
 *
 * @param words - The `words` operand's markup.
 * @param typed - The text.
 * @returns The two outcomes.
 */
const nearOf = (words: string, typed: string): readonly (Value | undefined)[] => {
  const item = compiledFrom(itemOf(words));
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

  const { outcomes } = grade.result;

  return [outcomes.get("DISTANCE"), outcomes.get("UNIT")];
};

describe("unit-near's words, written as a qti-multiple", () => {
  it("gives the unit where no word of the question competes, as with none", () => {
    const gallon = [single("integer", 1n), textValue("identifier", "gal")];
    assert.deepStrictEqual(nearOf("<qti-null/>", "glas"), gallon);
    assert.deepStrictEqual(
      nearOf(multipleOf(["how", "many", "cups", "of", "water"]), "glas"),
      gallon,
    );
  });

  it("withholds the unit where a word of the question competes (§2.3 P9's veto)", () => {
    assert.deepStrictEqual(nearOf(multipleOf(["a", "glass", "of", "water"]), "glas"), [
      single("integer", 1n),
      nullOf({ base: "identifier", cardinality: "single" }),
    ]);
  });

  it("refuses its words written in another cardinality's spelling", () => {
    const refused = [
      `<qti-base-value base-type="string">glass</qti-base-value>`,
      `<qti-ordered><qti-base-value base-type="string">glass</qti-base-value></qti-ordered>`,
      `<qti-multiple><qti-base-value base-type="identifier">glass</qti-base-value></qti-multiple>`,
    ].map((words) => {
      const item = compiledFrom(itemOf(words));

      return item.ok ? undefined : item.refusal.code;
    });
    assert.deepStrictEqual(refused, ["attribute", "attribute", "attribute"]);
  });
});
