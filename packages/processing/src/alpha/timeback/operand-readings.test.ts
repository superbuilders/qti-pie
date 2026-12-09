/**
 * The dated TimeBack fallbacks over response processing's operands
 * (`#processing/alpha/timeback/operand-readings.ts`), through TimeBack's entry point: each item the
 * core refuses compiles on TimeBack's path and grades every posted answer as beyond-qti-2 0f3d7b96
 * graded it (the `old` column, read from that service's code and confirmed on the store's real
 * answers by lane EDGE-4), or better where the author's own key says so (`match-operand-run`). The
 * items are synthetic look-alikes of the store's shapes, no stored item's text.
 */
import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import { compileTimeBackItem, timeBackResponses } from "#processing/alpha/timeback.ts";
import { timeBackTree } from "#processing/alpha/timeback/stored-tree.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * Every element's place in a tree, in document order.
 *
 * @param element - The tree's root.
 * @returns The places.
 */
const placesOf = (element: XmlElement): readonly number[] => [
  element.start,
  ...element.children.flatMap((child) => (child.kind === "element" ? placesOf(child) : [])),
];

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * An item: its declarations, a body and its response processing, SCORE declared out of 1.
 *
 * @param declarations - The response and outcome declarations beside SCORE.
 * @param body - The item body.
 * @param processing - The response processing's rules.
 * @returns The item's XML.
 */
const item = (declarations: string, body: string, processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${body}</qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * Rules that score 1 where a condition holds, else 0.
 *
 * @param condition - The condition.
 * @returns The rules.
 */
const scoredIf = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`;

/**
 * A text entry bound to RESPONSE.
 */
const textEntry = `<p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p>`;

/**
 * A choice interaction bound to RESPONSE, offering choices A to D.
 *
 * @param maxChoices - Its `max-choices`.
 * @returns The body.
 */
const choices = (maxChoices: number): string =>
  `<qti-choice-interaction response-identifier="RESPONSE" max-choices="${maxChoices}">${["A", "B", "C", "D"].map((each) => `<qti-simple-choice identifier="${each}">${each}</qti-simple-choice>`).join("")}</qti-choice-interaction>`;

/**
 * A response declaration of RESPONSE.
 *
 * @param cardinality - Its cardinality.
 * @param base - Its base type.
 * @param correct - Its correct values.
 * @returns The declaration.
 */
const response = (cardinality: string, base: string, correct: readonly string[]): string =>
  `<qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="${base}"><qti-correct-response>${correct.map((each) => `<qti-value>${each}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration>`;

/**
 * A literal.
 *
 * @param base - Its base type.
 * @param text - Its text.
 * @returns The literal.
 */
const literal = (base: string, text: string): string =>
  `<qti-base-value base-type="${base}">${text}</qti-base-value>`;

/**
 * RESPONSE's value.
 */
const variable = `<qti-variable identifier="RESPONSE"/>`;

/**
 * A match of RESPONSE with one choice.
 *
 * @param choice - The choice.
 * @returns The match.
 */
const one = (choice: string): string =>
  `<qti-match>${variable}${literal("identifier", choice)}</qti-match>`;

/**
 * A branch scoring where RESPONSE matches a text.
 *
 * @param kind - The branch: `if` or `else-if`.
 * @param text - The text.
 * @param score - The score.
 * @returns The branch.
 */
const branch = (kind: string, text: string, score: string): string =>
  `<qti-response-${kind}><qti-match>${variable}${literal("string", text)}</qti-match><qti-set-outcome-value identifier="SCORE">${literal("float", score)}</qti-set-outcome-value></qti-response-${kind}>`;

/**
 * An item compiled on TimeBack's path, or the test failed; the core refuses it.
 *
 * @param xml - The item's XML.
 * @returns The compiled item.
 */
const timeBack = (xml: string): CompiledItem => {
  const core = compileItem(rootOf(xml), { sha256: "5".repeat(64) }, noRubrics);
  assert.isFalse(core.ok, "the core refuses it");

  const compiled = compileTimeBackItem(xml, rootOf, { sha256: "5".repeat(64) }, noGraderHost);

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * A shown value: a number as text, an identifier container's members joined, else `NULL`.
 *
 * @param value - The value.
 * @returns Its text.
 */
const shown = (value: Value | undefined): string => {
  if (value?.kind === "single" && (value.base === "float" || value.base === "identifier")) {
    return String(value.value);
  }

  return value?.kind === "multiple" ? value.values.map(String).join(",") : "NULL";
};

/**
 * An outcome an answer, posted as TimeBack posts it, leaves.
 *
 * @param compiled - The item.
 * @param posted - The posted responses.
 * @param outcome - The outcome.
 * @returns Its value, shown.
 */
const outcomeOf = (
  compiled: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
  outcome: string,
): string => {
  const read = timeBackResponses(compiled, posted);
  if (read.kind !== "responses") {
    return "refused";
  }

  const grade = gradedOnce(compiled, read.values, new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  return shown(grade.result.outcomes.get(outcome));
};

/**
 * The SCORE an answer, posted as TimeBack posts it, leaves.
 *
 * @param compiled - The item.
 * @param posted - The posted responses.
 * @returns Its value, shown.
 */
const scoreOf = (
  compiled: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): string => outcomeOf(compiled, posted, "SCORE");

describe("the dated fallbacks over response processing's operands", () => {
  it("numeric-match-literal: a float response matched with a string literal compares numbers", () => {
    const compiled = timeBack(
      item(
        response("single", "float", ["21952"]),
        textEntry,
        scoredIf(
          `<qti-or><qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match><qti-match>${variable}${literal("string", "21,952")}</qti-match></qti-or>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "21952" }), "1", "old: 21952 credited");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "21,952" }), "1", "old: 21,952 credited");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "2224" }), "0", "old: a wrong number not");
    assert.strictEqual(scoreOf(compiled, {}), "0", "old: no answer not");
  });

  it("numeric-match-literal: a string match of a float response compares numbers", () => {
    const compiled = timeBack(
      item(
        response("single", "float", ["50"]),
        textEntry,
        scoredIf(
          `<qti-string-match case-sensitive="false">${variable}${literal("string", "50.0")}</qti-string-match>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "50" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "50.00" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "5" }), "0");
  });

  it("numeric-match-literal: a string response matched with an integer literal compares its text", () => {
    const compiled = timeBack(
      item(
        response("single", "string", ["2"]),
        textEntry,
        scoredIf(`<qti-match>${variable}${literal("integer", "2")}</qti-match>`),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "2" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "3" }), "0");
  });

  it("numeric-match-literal: a string literal no number spells stays refused", () => {
    const xml = item(
      response("single", "float", ["5"]),
      textEntry,
      scoredIf(`<qti-match>${variable}${literal("string", "five")}</qti-match>`),
    );
    assert.isFalse(compileTimeBackItem(xml, rootOf, { sha256: "5".repeat(64) }, noGraderHost).ok);
  });

  it("unreadable-number-literal: a match with an integer literal no number spells is dropped beside its sibling", () => {
    const compiled = timeBack(
      item(
        response("single", "integer", ["39"]),
        textEntry,
        scoredIf(
          `<qti-or><qti-match>${variable}${literal("integer", "39")}</qti-match><qti-match>${variable}${literal("integer", "$39")}</qti-match></qti-or>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "39" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "38" }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("match-operand-run: a match of several literals credits each spelling of the key", () => {
    const compiled = timeBack(
      item(
        response("single", "string", ["-3", "-3.0"]),
        textEntry,
        scoredIf(
          `<qti-match>${variable}${literal("string", "-3")}${literal("string", "-3.0")}${literal("string", "-3.00")}</qti-match>`,
        ),
      ),
    );
    assert.strictEqual(
      scoreOf(compiled, { RESPONSE: "-3" }),
      "1",
      "old: -3 alone, the first two operands, credited",
    );
    assert.strictEqual(
      scoreOf(compiled, { RESPONSE: "-3.00" }),
      "1",
      "the run's other spellings now earn it too",
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "3" }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("match-operand-run: each match it writes holds its first operand at places of its own", () => {
    const places = placesOf(
      timeBackTree(
        item(
          response("single", "string", ["-3"]),
          textEntry,
          scoredIf(
            `<qti-match>${variable}${literal("string", "-3")}${literal("string", "-3.0")}${literal("string", "-3.00")}</qti-match>`,
          ),
        ),
        rootOf,
      ),
    );
    assert.deepStrictEqual(
      places.filter((place, index) => places.indexOf(place) !== index),
      [],
      "no two elements share a place",
    );
  });

  it("match-container-member: a multiple response matched with one choice reads membership", () => {
    const compiled = timeBack(
      item(
        response("multiple", "identifier", ["A", "B"]),
        choices(4),
        scoredIf(
          `<qti-and>${one("A")}${one("B")}<qti-not>${one("C")}</qti-not><qti-not>${one("D")}</qti-not></qti-and>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["A", "B"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["B", "A"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["A", "B", "C"] }), "0");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["A"] }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("member-single-container: membership in a single response reads it as a container of one", () => {
    const compiled = timeBack(
      item(
        response("single", "identifier", ["B"]),
        choices(1),
        scoredIf(`<qti-member>${literal("identifier", "B")}${variable}</qti-member>`),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "B" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "A" }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("single-into-container-outcome: a multiple outcome set to a single value holds that value", () => {
    const compiled = timeBack(
      item(
        `${response("single", "identifier", ["B"])}<qti-outcome-declaration identifier="FEEDBACK_INLINE" cardinality="multiple" base-type="identifier"/>`,
        choices(1),
        `${scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`)}<qti-set-outcome-value identifier="FEEDBACK_INLINE">${variable}</qti-set-outcome-value>`,
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "B" }), "1");
    assert.strictEqual(outcomeOf(compiled, { RESPONSE: "A" }, "FEEDBACK_INLINE"), "A");
  });

  it("later-response-if: a second if reads as an else-if, the first true branch deciding", () => {
    const compiled = timeBack(
      item(
        response("single", "string", ["1000"]),
        textEntry,
        `<qti-response-condition>${branch("if", "1000", "1")}${branch("if", "1,000", "1")}<qti-response-else><qti-set-outcome-value identifier="SCORE">${literal("float", "0")}</qti-set-outcome-value></qti-response-else></qti-response-condition>`,
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "1000" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "1,000" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "100" }), "0");
  });

  it("fractional-point: plotted points in halves compare as the old service's text", () => {
    const compiled = timeBack(
      item(
        response("multiple", "point", ["3.5 -2", "-4 1.5", "0 -3"]),
        `<qti-portable-custom-interaction custom-interaction-type-identifier="urn:example:plot" module="plot" response-identifier="RESPONSE"><qti-interaction-markup/></qti-portable-custom-interaction>`,
        scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["3.5 -2", "-4 1.5", "0 -3"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["0 -3", "3.5 -2", "-4 1.5"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["3.5 -2", "-4 1.5"] }), "0");
  });
});
