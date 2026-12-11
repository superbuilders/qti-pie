/**
 * Full marks on TimeBack's repaired content, one reading: STORE-DECLARE's `full-marks` shim at the
 * item's text (`codemodTimeBack`, the last of its rules), which the core's compile (`repairedItem`,
 * `#processing/test/timeback.ts`) applies itself. An item that declares neither SCORE's
 * `normal-maximum` nor MAXSCORE, which the core refuses where its credit can be partial, compiles
 * with the full marks TimeBack's old service inferred, and its summary gives that service's
 * verdict. Every item here is synthetic; each expectation is the old service's (beyond-qti-2
 * 0f3d7b96, `process.ts`'s `summarize` and `fullMarks`), as STORE-DECLARE's rule and BQ2-SWAP's
 * self-test (`syn-choice-nomax`, `syn-map-nomax`, `syn-lit-nomax`, `syn-two-nomax`) state it.
 */
import { repairedItem, repairedText } from "#processing/alpha/test/timeback.ts";
import { assert, describe, it } from "@effect/vitest";

import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { container, isText, textValue } from "#processing/value.ts";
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
 * Four choices, A to D.
 */
const choices =
  '<qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice><qti-simple-choice identifier="C">C</qti-simple-choice><qti-simple-choice identifier="D">D</qti-simple-choice>';

/**
 * A choice item's text: its response's declaration, SCORE declared with no maximum, the choice
 * interaction and the processing given.
 *
 * @param identifier - The item's identifier.
 * @param declaration - Its response's declaration.
 * @param maxChoices - The interaction's `max-choices`.
 * @param processing - Its response processing.
 * @returns The item's text.
 */
const choiceItem = (
  identifier: string,
  declaration: string,
  maxChoices: number,
  processing: string,
): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="${identifier}" title="t" adaptive="false" time-dependent="false">${declaration}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="${String(maxChoices)}">${choices}</qti-choice-interaction></qti-item-body>${processing}</qti-assessment-item>`;

/**
 * A single identifier response keyed A.
 */
const singleKeyA =
  '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>';

/**
 * `syn-choice-nomax`: match_correct, no maximum.
 */
const choiceNoMax = choiceItem(
  "syn-choice-nomax",
  singleKeyA,
  1,
  '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>',
);

/**
 * `syn-map-nomax`: map_response over a mapping bounded at 2, no maximum.
 */
const mapNoMax = choiceItem(
  "syn-map-nomax",
  '<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response><qti-value>A</qti-value><qti-value>B</qti-value></qti-correct-response><qti-mapping lower-bound="0" upper-bound="2" default-value="0"><qti-map-entry map-key="A" mapped-value="1"/><qti-map-entry map-key="B" mapped-value="1"/><qti-map-entry map-key="C" mapped-value="-1"/></qti-mapping></qti-response-declaration>',
  4,
  '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/>',
);

/**
 * `syn-lit-nomax`: literal SCOREs 3, 1 and 0, no maximum.
 */
const literalNoMax = choiceItem(
  "syn-lit-nomax",
  singleKeyA,
  1,
  '<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">3</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else-if><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">B</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-else-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>',
);

/**
 * A two-blank item's text: R1 keyed a and R2 keyed b, the outcome declarations and processing
 * given.
 *
 * @param identifier - The item's identifier.
 * @param outcomes - Its outcome declarations.
 * @param processing - Its response processing's rules.
 * @returns The item's text.
 */
const twoBlanks = (identifier: string, outcomes: string, processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="${identifier}" title="t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R1" cardinality="single" base-type="string"><qti-correct-response><qti-value>a</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="R2" cardinality="single" base-type="string"><qti-correct-response><qti-value>b</qti-value></qti-correct-response></qti-response-declaration>${outcomes}<qti-item-body><p><qti-text-entry-interaction response-identifier="R1"/> and <qti-text-entry-interaction response-identifier="R2"/></p></qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * A blank's half point.
 *
 * @param response - The blank's response.
 * @returns The rule.
 */
const halfPoint = (response: string): string =>
  `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="${response}"/><qti-correct identifier="${response}"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">0.5</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * `syn-two-nomax`: half a point a blank, summed, no maximum.
 */
const twoNoMax = twoBlanks(
  "syn-two-nomax",
  '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>',
  `${halfPoint("R1")}${halfPoint("R2")}`,
);

/**
 * A program that never sets SCORE and decides by an and: FEEDBACK correct where both blanks match.
 */
const andDecides = `<qti-response-condition><qti-response-if><qti-and><qti-match><qti-variable identifier="R1"/><qti-correct identifier="R1"/></qti-match><qti-match><qti-variable identifier="R2"/><qti-correct identifier="R2"/></qti-match></qti-and><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">correct</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">incorrect</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`;

/**
 * The FEEDBACK identifier outcome.
 */
const feedbackOutcome =
  '<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>';

/**
 * An item TimeBack's service compiles; the test fails with its refusal.
 *
 * @param xml - The item's text.
 * @returns The item.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = repairedItem(xml, { sha256: "6".repeat(64) }, noGraderHost);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * The feedback of an outside grader, which no item here has.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * A grade's summary.
 *
 * @param item - The item.
 * @param responses - Each response's value.
 * @returns The summary.
 */
const summarised = (item: CompiledItem, responses: ReadonlyMap<string, Value>): Summary => {
  const grade = gradedOnce(item, responses, new Map());

  return "failure" in grade
    ? assert.fail(`failed: ${grade.failure.kind}`)
    : summaryOf(item, grade.result, noGraderFeedback);
};

/**
 * The verdict and the score of a graded summary, and its full marks.
 *
 * @param summary - The summary.
 * @returns Them.
 */
const verdictOf = (summary: Summary): readonly [boolean, number, number | undefined] =>
  summary.kind === "graded"
    ? [summary.correct, summary.score, summary.fullMarks]
    : assert.fail(`not graded: ${summary.kind}`);

/**
 * An identifier response.
 *
 * @param identifier - The response's identifier.
 * @param value - Its identifier value.
 * @returns The responses.
 */
const chosen = (identifier: string, value: string): ReadonlyMap<string, Value> =>
  new Map([[identifier, textValue("identifier", value)]]);

/**
 * Two blanks' strings.
 *
 * @param first - R1's.
 * @param second - R2's.
 * @returns The responses.
 */
const blanks = (first: string, second: string): ReadonlyMap<string, Value> =>
  new Map([
    ["R1", textValue("string", first)],
    ["R2", textValue("string", second)],
  ]);

/**
 * SCORE's declared `normal-maximum` in a tree, as written.
 *
 * @param root - The tree.
 * @returns It, or `undefined`.
 */
const declaredMaximum = (root: XmlElement): string | undefined =>
  root.children
    .flatMap((child) => (child.kind === "element" ? [child] : []))
    .find(
      (child) =>
        child.local === "qti-outcome-declaration" &&
        child.attributes.some((each) => each.local === "identifier" && each.value === "SCORE"),
    )
    ?.attributes.find((each) => each.local === "normal-maximum")?.value;

/**
 * Assert an and-decided two-blank item grades both right correct and one right wrong.
 *
 * @param item - The item.
 */
const gradesTheVerdict = (item: CompiledItem): void => {
  assert.deepStrictEqual(verdictOf(summarised(item, blanks("a", "b"))), [true, 1, 1]);
  assert.deepStrictEqual(verdictOf(summarised(item, blanks("a", "x"))), [false, 0, 1]);
};

/**
 * Assert the readings change nothing more on a text they already changed, and declare its full
 * marks.
 *
 * @param xml - The item's text.
 */
const appliesOnce = (xml: string): void => {
  const once = repairedText(xml);
  assert.strictEqual(repairedText(once), once);
  assert.isDefined(declaredMaximum(rootOf(once)));
};

describe("full marks on TimeBack's repaired content", () => {
  it("declares match_correct's literal 1, and grades A right and B wrong", () => {
    const item = timeBack(choiceNoMax);
    assert.deepStrictEqual(verdictOf(summarised(item, chosen("RESPONSE", "A"))), [true, 1, 1]);
    assert.deepStrictEqual(verdictOf(summarised(item, chosen("RESPONSE", "B"))), [false, 0, 1]);
  });

  it("declares map_response's mapping maximum 2, which the core alone refuses", () => {
    const core = compiledFrom(mapNoMax);
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "undeclared-scoring");

    const item = timeBack(mapNoMax);
    const both = container("multiple", "identifier", ["A", "B"].filter(isText));
    const one = container("multiple", "identifier", ["A"].filter(isText));
    assert.deepStrictEqual(verdictOf(summarised(item, new Map([["RESPONSE", both]]))), [
      true,
      2,
      2,
    ]);
    assert.deepStrictEqual(verdictOf(summarised(item, new Map([["RESPONSE", one]]))), [
      false,
      1,
      2,
    ]);
  });

  it("declares the largest literal SCORE 3: A is 3 of 3, B 1 of 3 and wrong", () => {
    const core = compiledFrom(literalNoMax);
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "undeclared-scoring");

    const item = timeBack(literalNoMax);
    assert.deepStrictEqual(verdictOf(summarised(item, chosen("RESPONSE", "A"))), [true, 3, 3]);
    assert.deepStrictEqual(verdictOf(summarised(item, chosen("RESPONSE", "B"))), [false, 1, 3]);
  });

  it("reads summed halves as correct at exactly 1, the old service's reading", () => {
    const core = compiledFrom(twoNoMax);
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "undeclared-scoring");

    const item = timeBack(twoNoMax);
    assert.deepStrictEqual(verdictOf(summarised(item, blanks("a", "b"))), [true, 1, 1]);
    assert.deepStrictEqual(verdictOf(summarised(item, blanks("a", "x"))), [false, 0.5, 1]);
  });

  it("sets SCORE to 1 where an and decided the old verdict, and declares SCORE where it was undeclared", () => {
    const declared = twoBlanks(
      "verdict",
      `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>${feedbackOutcome}`,
      andDecides,
    );
    const undeclared = twoBlanks("verdict-undeclared", feedbackOutcome, andDecides);
    gradesTheVerdict(timeBack(declared));
    gradesTheVerdict(timeBack(undeclared));
  });

  it("gives the same text applied twice, its full marks declared", () => {
    appliesOnce(mapNoMax);
    appliesOnce(literalNoMax);
    appliesOnce(twoNoMax);
  });

  it("leaves an item no one maximum resolves as it is", () => {
    const xml = choiceItem(
      "conflict",
      '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="2"/></qti-mapping></qti-response-declaration>',
      1,
      '<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">B</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">5</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="RESPONSE"/></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>',
    );
    assert.isUndefined(declaredMaximum(rootOf(repairedText(xml))));
  });
});
