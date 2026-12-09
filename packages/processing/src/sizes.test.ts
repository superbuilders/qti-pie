/**
 * `valueSizesOf` bounds every value a take gives: each template variable of each item, taken under
 * many seeds by the evaluator (`takeItem`), holds no more members, bits or characters than its
 * size states. The oracle is the evaluator's own takes; the items draw from every operator the
 * sizes read by a rule of their own (random integers, a random pick from a container, `qti-repeat`
 * of a draw, integer arithmetic over drawn values, a container of mixed literals), through
 * conditions whose branches set the same variable to texts of different lengths, and a variable
 * set from itself, which no finite size settles.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { takeItem } from "#processing/entries.ts";
import { sizeOfValue, valueSizesOf } from "#processing/sizes.ts";
import { compiledFrom } from "#processing/test/xml.ts";

/**
 * An item whose template processing sets its variables from draws.
 */
const itemXml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="sized" title="Sized" adaptive="false" time-dependent="false">
<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
<qti-template-declaration identifier="N" cardinality="single" base-type="integer"/>
<qti-template-declaration identifier="NAME" cardinality="single" base-type="string"/>
<qti-template-declaration identifier="NAMES" cardinality="ordered" base-type="string"/>
<qti-template-declaration identifier="BIG" cardinality="single" base-type="integer"/>
<qti-template-declaration identifier="GROWN" cardinality="single" base-type="integer"><qti-default-value><qti-value>3</qti-value></qti-default-value></qti-template-declaration>
<qti-template-processing>
  <qti-set-template-value identifier="N"><qti-random-integer min="-40" max="900"/></qti-set-template-value>
  <qti-template-condition>
    <qti-template-if><qti-gt><qti-variable identifier="N"/><qti-base-value base-type="integer">400</qti-base-value></qti-gt>
      <qti-set-template-value identifier="NAME"><qti-random><qti-multiple><qti-base-value base-type="string">Ann</qti-base-value><qti-base-value base-type="string">Bartholomew</qti-base-value></qti-multiple></qti-random></qti-set-template-value>
    </qti-template-if>
    <qti-template-else>
      <qti-set-template-value identifier="NAME"><qti-base-value base-type="string">Christopher Columbus</qti-base-value></qti-set-template-value>
    </qti-template-else>
  </qti-template-condition>
  <qti-set-template-value identifier="NAMES"><qti-repeat number-repeats="7"><qti-variable identifier="NAME"/><qti-random><qti-multiple><qti-base-value base-type="string">x</qti-base-value><qti-base-value base-type="string">yy</qti-base-value></qti-multiple></qti-random></qti-repeat></qti-set-template-value>
  <qti-set-template-value identifier="BIG"><qti-product><qti-variable identifier="N"/><qti-variable identifier="N"/><qti-sum><qti-variable identifier="N"/><qti-random-integer min="0" max="70000"/></qti-sum></qti-product></qti-set-template-value>
  <qti-set-template-value identifier="GROWN"><qti-sum><qti-variable identifier="GROWN"/><qti-variable identifier="N"/></qti-sum></qti-set-template-value>
</qti-template-processing>
<qti-item-body><p>Sized.</p></qti-item-body>
</qti-assessment-item>`;

describe("valueSizesOf", () => {
  it("bounds every template value a take gives, under every seed tried", () => {
    const checked = compiledFrom(itemXml);
    assert.isTrue(checked.ok, "the item compiles");

    const item = checked.value;
    const sizes = valueSizesOf(item, new Map());
    for (let seed = 0; seed < 512; seed += 1) {
      const take = takeItem(
        item,
        { key: seed.toString(16).padStart(64, "0") },
        new Map(),
        new Map(),
      );
      assert.isFalse("kind" in take, "the take runs");
      if ("kind" in take) {
        return;
      }

      for (const [identifier, value] of take.templates) {
        const held = sizeOfValue(value);
        const bound = sizes.get(identifier)?.size;
        assert.isDefined(bound);
        if (held.bits > bound.bits || held.chars > bound.chars || held.members > bound.members) {
          assert.fail(
            `${identifier} under seed ${String(seed)} holds ${JSON.stringify(held)}, past ${JSON.stringify(bound)}`,
          );
        }
      }
    }
  });
});
