/**
 * TimeBack's posted-response binding and the item's own readings DR-F1 (`text-entry-normalise`) and
 * DR-F2 (`typed-number-reading`), written into the content by TimeBack's entry, each against
 * DEV-RULINGS' own cases (RULINGS §1-2) and the old
 * service's code they reproduce (beyond-qti-2 0f3d7b96, `normalize-text.ts`, `values.ts`
 * `canonicalNumeric`); and the overfull refusal (reading `timeback-overfull`), the old service's
 * any-of credit not reproduced. Synthetic items only.
 */
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses } from "#processing/alpha/service.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce } from "#processing/test/xml.ts";
import type { Value } from "#processing/value.ts";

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
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * An item of one text-entry response `RESPONSE` of a base type, its key, all or nothing; and an
 * unbound pair response `P`.
 *
 * @param base - RESPONSE's base type.
 * @param key - RESPONSE's correct response.
 * @returns The item.
 */
const itemOf = (base: string, key: string): CompiledItem => {
  const item = repairedItem(
    `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="${base}"><qti-correct-response><qti-value>${key}</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="P" cardinality="single" base-type="pair"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`,
    { sha256: "8".repeat(64) },
    noGraderHost,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * Whether a posted text is graded correct against an item, through the binding.
 *
 * @param item - The item.
 * @param text - RESPONSE's text.
 * @returns Whether it is correct; `refused` where the binding refuses the answer.
 */
const verdict = (item: CompiledItem, text: string): boolean | "refused" => {
  const bound = timeBackResponses(item, { RESPONSE: text });
  if (bound.kind === "refused") {
    return "refused";
  }

  const grade = gradedOnce(item, bound.values, new Map());
  const summary = summaryOf(item, "failure" in grade ? grade : grade.result, noGraderFeedback);

  return summary.kind === "graded" && summary.correct;
};

describe("DR-F1 text-entry-normalise", () => {
  it.effect("reads a text-entry's text as the old service compared it", (ctx) =>
    everyMember(
      ctx,
      {
        box: "DEV-RULINGS §1's cases: edge and inner white space, a trailing space, spaces around a sign, a decimal comma, an x for times",
        members: [
          { base: "string", key: "7", text: " 7", want: true },
          { base: "string", key: "Appeasement", text: "Appeasement ", want: true },
          { base: "string", key: "2/3", text: "2 / 3", want: true },
          { base: "string", key: "3 1/4", text: "3  1/4", want: true },
          { base: "string", key: "1000+1", text: "1,000 + 1", want: true },
          { base: "string", key: "it's", text: "it’s", want: true },
          { base: "string", key: "314+1", text: "3,14+1", want: false },
          { base: "string", key: "2*3", text: "2x3", want: false },
        ],
        oracle: "DEV-RULINGS §1; beyond-qti-2 normalize-text.ts:18-40, :85-110",
        suite: "processing/alpha/timeback-text-entry",
      },
      ({ base, key, text, want }) => {
        assert.strictEqual(verdict(itemOf(base, key), text), want, `${text} against ${key}`);
      },
    ),
  );

  it("leaves a response no text-entry binds as posted", () => {
    const bound = timeBackResponses(itemOf("string", "x"), { P: "a  b" });
    assert.deepStrictEqual<unknown>(bound.kind === "responses" && bound.values.get("P"), {
      base: "pair",
      kind: "single",
      value: { first: "a", second: "b" },
    });
  });
});

describe("DR-F2 typed-number-reading", () => {
  it.effect(
    "reads a number's text as the old service did, and scores what is no number 0, incorrect",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "DEV-RULINGS §2's cases: a thousands grouping, an all-zero fraction, a fraction for an integer, a word, a bad grouping, white space, a float; an exponent, an infinite float, an integer past xs:int",
          members: [
            { base: "integer", key: "1331", text: "1,331", want: true },
            { base: "integer", key: "12", text: "12.0", want: true },
            { base: "integer", key: "7", text: " +007 ", want: true },
            { base: "integer", key: "3", text: "3.5", want: false },
            { base: "integer", key: "3", text: "__WRONG__", want: false },
            { base: "integer", key: "1234567", text: "1234,567", want: false },
            { base: "float", key: "1200.5", text: "1,200.5", want: true },
            { base: "float", key: "0.5", text: ".5", want: true },
            { base: "float", key: "1", text: "INF", want: false },
            { base: "float", key: "1000", text: "1e3", want: true },
            { base: "float", key: "1", text: "1e400", want: false },
            { base: "integer", key: "1000", text: "1e3", want: false },
            { base: "integer", key: "1", text: "99999999999", want: false },
          ],
          oracle:
            "DEV-RULINGS §2; beyond-qti-2 values.ts:294-315 canonicalNumeric, its refusal (score 0, incorrect) now the item's own rules' (typed-number-reading written into the content)",
          suite: "processing/alpha/timeback-typed-number",
        },
        ({ base, key, text, want }) => {
          assert.strictEqual(verdict(itemOf(base, key), text), want, `${text} against ${key}`);
        },
      ),
  );

  it("binds every declared response, NULL where not posted, and a blank text as no answer, zero-width characters blank as the old service deletes them", () => {
    const item = itemOf("integer", "1");
    const kinds = (posted: Readonly<Record<string, string>>) => {
      const bound = timeBackResponses(item, posted);

      return bound.kind === "responses"
        ? [...bound.values].map(([identifier, value]: readonly [string, Value]) => [
            identifier,
            value.kind,
          ])
        : bound;
    };
    const unanswered = [
      ["RESPONSE", "null"],
      ["P", "null"],
    ];
    assert.deepStrictEqual<unknown>(kinds({ RESPONSE: " \u25A2 " }), unanswered);
    assert.deepStrictEqual<unknown>(kinds({ RESPONSE: "\u200B" }), unanswered);
    assert.deepStrictEqual<unknown>(kinds({ RESPONSE: "\uFEFF \u25A2\u200C\u200D" }), unanswered);
    assert.deepStrictEqual<unknown>(kinds({}), unanswered);
  });
});

/**
 * A one-answer choice item: `RESPONSE` single identifier, `max-choices="1"` of choices A-D, key A,
 * all or nothing.
 */
const oneAnswer = (): CompiledItem => {
  const item = repairedItem(
    `<qti-assessment-item xmlns="${ns}" identifier="c" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">a</qti-simple-choice><qti-simple-choice identifier="B">b</qti-simple-choice><qti-simple-choice identifier="C">c</qti-simple-choice><qti-simple-choice identifier="D">d</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`,
    { sha256: "7".repeat(64) },
    noGraderHost,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * A single integer response's declaration and its key.
 *
 * @param identifier - The response.
 * @param key - Its correct response.
 * @returns The declaration.
 */
const integerResponse = (identifier: string, key: string): string =>
  `<qti-response-declaration identifier="${identifier}" cardinality="single" base-type="integer"><qti-correct-response><qti-value>${key}</qti-value></qti-correct-response></qti-response-declaration>`;

/**
 * A match of a response with its key.
 *
 * @param identifier - The response.
 * @returns The match.
 */
const matchesKey = (identifier: string): string =>
  `<qti-match><qti-variable identifier="${identifier}"/><qti-correct identifier="${identifier}"/></qti-match>`;

/**
 * An item scored by a negated match, as some of TimeBack's are: SCORE 0 where
 * `not(and(match(R_HOUR, 12), match(R_MIN, 40)))`, else 1, so a NULL response scores full marks.
 */
const negatedMatch = (): CompiledItem => {
  const item = repairedItem(
    `<qti-assessment-item xmlns="${ns}" identifier="n" title="T" adaptive="false" time-dependent="false">${integerResponse("R_HOUR", "12")}${integerResponse("R_MIN", "40")}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><qti-text-entry-interaction response-identifier="R_HOUR"/><qti-text-entry-interaction response-identifier="R_MIN"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-not><qti-and>${matchesKey("R_HOUR")}${matchesKey("R_MIN")}</qti-and></qti-not><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`,
    { sha256: "6".repeat(64) },
    noGraderHost,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * An answer's verdict through the binding: correct or not, or `refused` where the binding refuses
 * it (score 0, incorrect, never graded).
 *
 * @param item - The item.
 * @param posted - Each response's text, or texts.
 * @returns The verdict.
 */
const answered = (
  item: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): boolean | "refused" => {
  const bound = timeBackResponses(item, posted);
  if (bound.kind === "refused") {
    return "refused";
  }

  const grade = gradedOnce(item, bound.values, new Map());
  const summary = summaryOf(item, "failure" in grade ? grade : grade.result, noGraderFeedback);

  if (summary.kind === "refused") {
    return "refused";
  }

  return summary.kind === "graded" ? summary.correct : assert.fail(summary.kind);
};

describe("timeback-overfull", () => {
  it.effect(
    "refuses several different texts for a single response; one text posted twice is one answer",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "the shapes of TimeBack's 90-day overfull requests on a max-choices=1 item: the key among two, three or all four choices, first or last; the key twice; the key beside a blank; a wrong choice twice; the key or a wrong choice beside ids the item does not offer (another item's choices, which TimeBack's client posts); two offered beside one not; none offered",
          members: [
            { posted: ["A", "C"], want: "refused" },
            { posted: ["C", "A"], want: "refused" },
            { posted: ["B", "C", "A"], want: "refused" },
            { posted: ["D", "C", "B", "A"], want: "refused" },
            { posted: ["A", "A"], want: true },
            { posted: ["A", " "], want: true },
            { posted: ["B", "B"], want: false },
            { posted: ["A"], want: true },
            { posted: ["A", "E"], want: true },
            { posted: ["F", "E", "A"], want: true },
            { posted: ["B", "E"], want: false },
            { posted: ["A", "B", "E"], want: "refused" },
            { posted: ["E", "F"], want: "refused" },
            { posted: ["E"], want: "refused" },
          ],
          oracle:
            "reading timeback-overfull; the old service credited each list holding A (beyond-qti-2 comparison.ts:163-177), reproduced only where A is the one offered choice posted (TB-QTI-BACKTEST JUDGE.md OV1)",
          suite: "processing/alpha/timeback-overfull",
        },
        ({ posted, want }) => {
          assert.strictEqual(answered(oneAnswer(), { RESPONSE: posted }), want, posted.join(","));
        },
      ),
  );

  it("reads texts the content reads as one answer as one answer, and keeps a container's repeats", () => {
    assert.strictEqual(answered(itemOf("integer", "12"), { RESPONSE: ["12", "12"] }), true);
    assert.strictEqual(answered(itemOf("integer", "12"), { RESPONSE: ["12", "12.0"] }), true);
    assert.strictEqual(answered(itemOf("integer", "1200"), { RESPONSE: ["1,200", "1200"] }), true);
    assert.strictEqual(answered(itemOf("integer", "12"), { RESPONSE: ["12", "13"] }), "refused");
    assert.strictEqual(answered(itemOf("float", "0.5"), { RESPONSE: [".5", "0.50"] }), true);
    assert.strictEqual(answered(itemOf("string", "cat"), { RESPONSE: ["cat", "cat"] }), true);
    assert.strictEqual(answered(itemOf("string", "cat"), { RESPONSE: ["cat", "cat "] }), true);
    assert.strictEqual(answered(itemOf("string", "cat"), { RESPONSE: ["cat", "Cat"] }), "refused");

    const several = repairedItem(
      `<qti-assessment-item xmlns="${ns}" identifier="m" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier"><qti-correct-response><qti-value>A</qti-value><qti-value>B</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-order-interaction response-identifier="RESPONSE"><qti-simple-choice identifier="A">a</qti-simple-choice><qti-simple-choice identifier="B">b</qti-simple-choice></qti-order-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`,
      { sha256: "5".repeat(64) },
      noGraderHost,
    );
    const bound = several.ok
      ? timeBackResponses(several.value, { RESPONSE: ["A", "A", "B"] })
      : assert.fail(several.refusal.detail);
    assert.deepStrictEqual<unknown>(bound.kind === "responses" && bound.values.get("RESPONSE"), {
      base: "identifier",
      kind: "ordered",
      values: ["A", "A", "B"],
    });
  });

  it("never binds a refused response NULL, where a NULL would score full marks", () => {
    const item = negatedMatch();
    assert.strictEqual(answered(item, { R_HOUR: "12", R_MIN: "40" }), true);
    assert.strictEqual(answered(item, { R_HOUR: "3", R_MIN: "40" }), false);
    assert.strictEqual(answered(item, { R_HOUR: ["3", "4"], R_MIN: ["1", "2"] }), "refused");
    assert.strictEqual(answered(item, { R_HOUR: ["12", "3"], R_MIN: "40" }), "refused");
    assert.strictEqual(
      answered(item, { R_HOUR: "abc", R_MIN: "40" }),
      false,
      "a non-number is the item's own refusal: score 0, never the negated match's full marks",
    );
    assert.deepStrictEqual<unknown>(timeBackResponses(item, { R_HOUR: ["3", "4"], R_MIN: "x" }), {
      kind: "refused",
      refused: [{ code: "overfull", response: "R_HOUR" }],
    });
  });
});
