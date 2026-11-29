/**
 * TimeBack's posted-response binding with its dated fallbacks DR-F1 (`text-entry-normalise`) and
 * DR-F2 (`typed-number-reading`), each against DEV-RULINGS' own cases (RULINGS §1-2) and the old
 * service's code they reproduce (beyond-qti-2 0f3d7b96, `normalize-text.ts`, `values.ts`
 * `canonicalNumeric`). Synthetic items only.
 */
import { assert, describe, it } from "@effect/vitest";
import { compileTimeBackItem, timeBackResponses } from "#processing/alpha/timeback.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { Value } from "#processing/value.ts";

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
  const item = compileTimeBackItem(
    rootOf(
      `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="${base}"><qti-correct-response><qti-value>${key}</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="P" cardinality="single" base-type="pair"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`,
    ),
    { sha256: "8".repeat(64) },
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
  if (bound.refused.some(({ code }) => code === "typed-number")) {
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
    const { values } = timeBackResponses(itemOf("string", "x"), { P: "a  b" });
    assert.deepStrictEqual<unknown>(values.get("P"), {
      base: "pair",
      kind: "single",
      value: { first: "a", second: "b" },
    });
  });
});

describe("DR-F2 typed-number-reading", () => {
  it.effect("reads a number's text as the old service did, and refuses what is no number", (ctx) =>
    everyMember(
      ctx,
      {
        box: "DEV-RULINGS §2's cases: a thousands grouping, an all-zero fraction, a fraction for an integer, a word, a bad grouping, white space, a float",
        members: [
          { base: "integer", key: "1331", text: "1,331", want: true },
          { base: "integer", key: "12", text: "12.0", want: true },
          { base: "integer", key: "7", text: " +007 ", want: true },
          { base: "integer", key: "3", text: "3.5", want: "refused" },
          { base: "integer", key: "3", text: "__WRONG__", want: "refused" },
          { base: "integer", key: "1234567", text: "1234,567", want: "refused" },
          { base: "float", key: "1200.5", text: "1,200.5", want: true },
          { base: "float", key: "0.5", text: ".5", want: true },
          { base: "float", key: "1", text: "INF", want: "refused" },
        ],
        oracle: "DEV-RULINGS §2; beyond-qti-2 values.ts:294-315 canonicalNumeric",
        suite: "processing/alpha/timeback-typed-number",
      },
      ({ base, key, text, want }) => {
        assert.strictEqual(verdict(itemOf(base, key), text), want, `${text} against ${key}`);
      },
    ),
  );

  it("binds every declared response, NULL where not posted, and a blank text as no answer", () => {
    const item = itemOf("integer", "1");
    const kinds = (posted: Readonly<Record<string, string>>) => {
      const bound = timeBackResponses(item, posted);

      return {
        kinds: [...bound.values].map(([identifier, value]: readonly [string, Value]) => [
          identifier,
          value.kind,
        ]),
        refused: bound.refused,
      };
    };
    const unanswered = {
      kinds: [
        ["RESPONSE", "null"],
        ["P", "null"],
      ],
      refused: [],
    };
    assert.deepStrictEqual<unknown>(kinds({ RESPONSE: " \u25A2 " }), unanswered);
    assert.deepStrictEqual<unknown>(kinds({}), unanswered);

    assert.deepStrictEqual(timeBackResponses(item, { RESPONSE: ["1", "2"] }).refused, [
      { code: "overfull", response: "RESPONSE" },
    ]);
  });
});
