/**
 * TimeBack's choices repeated within one interaction, written apart
 * (`#processing/alpha/timeback/repeated-pool-choices.ts`), on synthetic look-alikes of the store's
 * shapes. The oracle is the old service's grade, stated by hand for every answer: an identifier
 * the item names nowhere else credited no answer and credits none; a keyed identifier credited
 * every copy and credits every copy; and the core compiles each repaired item, where it refuses it
 * as stored. A multiple response's repeat is listed and left.
 */
import { assert, describe, it } from "@effect/vitest";
import { repeatedPoolChoices } from "#processing/alpha/timeback/repeated-pool-choices.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A hottext item: words bearing the identifiers given, keyed and graded as given.
 *
 * @param cardinality - RESPONSE's cardinality.
 * @param key - Its correct value.
 * @param ids - Each word's identifier.
 * @param processing - The response processing.
 * @returns The item's text.
 */
const item = (
  cardinality: string,
  key: string,
  ids: readonly string[],
  processing: string,
): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="h" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="identifier"><qti-correct-response><qti-value>${key}</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-hottext-interaction response-identifier="RESPONSE" max-choices="1"><p>${ids.map((id, at) => `<qti-hottext identifier="${id}">w${at}</qti-hottext>`).join(" ")}</p></qti-hottext-interaction></qti-item-body>${processing}</qti-assessment-item>`;

/**
 * The published match_correct template.
 */
const matchCorrect = `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`;

/**
 * An item compiled on the core's entry, the test failing on a refusal.
 *
 * @param root - The item.
 * @returns It compiled.
 */
const core = (root: XmlElement): CompiledItem => {
  const compiled = compileItem(root, { sha256: "6".repeat(64) }, noRubrics);

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * The SCORE an answer of one identifier leaves.
 *
 * @param compiled - The item.
 * @param answer - The identifier posted.
 * @returns The score.
 */
const scoreOf = (compiled: CompiledItem, answer: string): number => {
  const grade = gradedOnce(
    compiled,
    new Map([["RESPONSE", textValue("identifier", answer)]]),
    new Map(),
  );
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  const score = grade.result.outcomes.get("SCORE");

  return score?.kind === "single" && score.base === "float" ? score.value : Number.NaN;
};

describe("repeatedPoolChoices", () => {
  it("renames apart an identifier the item names nowhere else, and changes nothing else", () => {
    const stored = item("single", "B", ["A", "B", "A"], matchCorrect);
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = repeatedPoolChoices(rootOf(stored));
    assert.deepStrictEqual(done.apart, [
      { equivalence: "unnamed", from: "A", response: "RESPONSE", to: ["A_1", "A_2"] },
    ]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      ["A_1", "B", "A_2"].map((answer) => scoreOf(compiled, answer)),
      [0, 1, 0],
      "old: B credited, either A not",
    );
  });

  it("credits every copy of a keyed identifier, as the old service credited the identifier", () => {
    const stored = item("single", "A", ["A", "B", "A"], matchCorrect);
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = repeatedPoolChoices(rootOf(stored));
    assert.deepStrictEqual(done.apart, [
      { equivalence: "keyed", from: "A", response: "RESPONSE", to: ["A_1", "A_2"] },
    ]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      ["A_1", "B", "A_2"].map((answer) => scoreOf(compiled, answer)),
      [1, 0, 1],
      "old: either A credited, B not",
    );
  });

  it("lists a keyed repeat of a multiple response and leaves the item", () => {
    const stored = item("multiple", "A", ["A", "B", "A"], matchCorrect);
    const root = rootOf(stored);
    const done = repeatedPoolChoices(root);
    assert.strictEqual(done.root, root);
    assert.deepStrictEqual(
      done.listed.map(({ identifier, response }) => [identifier, response]),
      [["A", "RESPONSE"]],
    );
  });

  it("returns an item no choice of which repeats in its interaction itself", () => {
    const root = rootOf(item("single", "A", ["A", "B"], matchCorrect));
    const done = repeatedPoolChoices(root);
    assert.strictEqual(done.root, root);
    assert.deepStrictEqual([done.apart, done.listed], [[], []]);
  });
});
