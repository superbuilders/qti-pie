/**
 * Dated TimeBack fallback `choice-identity-per-interaction`: an item whose interactions repeat one
 * another's choice identifiers, as TimeBack's store holds them (`option_0`.. in each of several
 * Inline Choice interactions, each response matched against its own identifier literal), compiles
 * on TimeBack's entry and grades each response against its own interaction's choices, as the old
 * service (beyond-qti-2 0f3d7b96) graded it, while the core still refuses it (QTI 3.0.1 §5.67.1,
 * reading `choice-identifier-scope`). The items here are synthetic: their shape is the store's,
 * their text made up.
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { compileTimeBackItem } from "#processing/alpha/timeback.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An Inline Choice interaction bound to a response, its choices `option_0`..`option_<n-1>`.
 *
 * @param response - The response it binds.
 * @param count - How many choices it presents.
 * @returns Its text.
 */
const dropdown = (response: string, count: number): string =>
  `<qti-inline-choice-interaction response-identifier="${response}">${Array.from(
    { length: count },
    (_, n) => `<qti-inline-choice identifier="option_${n}">word ${n}</qti-inline-choice>`,
  ).join("")}</qti-inline-choice-interaction>`;

/**
 * A response condition adding points where a response is an identifier.
 *
 * @param response - The response.
 * @param key - The identifier that earns the points.
 * @param points - The points it earns.
 * @returns Its text.
 */
const credit = (response: string, key: string, points: string): string =>
  `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="${response}"/><qti-base-value base-type="identifier">${key}</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">${points}</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * An item of the store's shape: blanks A and B each present `option_0`..`option_2`, blank C
 * presents `option_0` and `option_1`; A is right at `option_0` (half a point), B at `option_2`
 * and C at `option_1` (a quarter each).
 *
 * @param body - Extra body content, after the three blanks (empty for none).
 * @returns Its text.
 */
const sharedIdentifiers = (body: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${[
    "A",
    "B",
    "C",
  ]
    .map(
      (response) =>
        `<qti-response-declaration identifier="${response}" cardinality="single" base-type="identifier"/>`,
    )
    .join(
      "",
    )}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p>One ${dropdown("A", 3)} two ${dropdown("B", 3)} three ${dropdown("C", 2)}</p>${body}</qti-item-body><qti-response-processing>${credit("A", "option_0", "0.5")}${credit("B", "option_2", "0.25")}${credit("C", "option_1", "0.25")}</qti-response-processing></qti-assessment-item>`;

/**
 * The package's source folder.
 */
const sources = path.resolve(import.meta.dirname, "..", "..");

/**
 * The package's TypeScript sources, this test aside, that import a module, relative to the source
 * folder.
 *
 * @param module - The module's import specifier.
 * @returns The importing files.
 */
const importersOf = (module: string): readonly string[] =>
  readdirSync(sources, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => `${entry.parentPath}/${entry.name}`)
    .filter((file) => file !== import.meta.filename)
    .filter((file) => readFileSync(file, "utf8").includes(`"${module}"`))
    .map((file) => path.relative(sources, file));

/**
 * The item on TimeBack's entry; the test fails with its refusal.
 *
 * @param xml - The item's text.
 * @returns The compiled item.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = compileTimeBackItem(xml, rootOf, { sha256: "5".repeat(64) }, noGraderHost);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * The score and verdict of one answer, or the responses admission refused.
 *
 * @param item - The item.
 * @param answers - Each response's posted identifier.
 * @returns The score and verdict, or the refused responses and their codes.
 */
const answer = (
  item: CompiledItem,
  answers: Readonly<Record<string, string>>,
): { correct: boolean; score: number } | { refused: readonly string[] } => {
  const graded = gradedOnce(
    item,
    new Map(
      Object.entries(answers).map(([response, value]) => [
        response,
        textValue("identifier", value),
      ]),
    ),
    new Map(),
  );
  if ("failure" in graded) {
    return assert.fail("the answer is graded");
  }

  if (graded.result.kind === "refused") {
    return {
      refused: graded.result.admission.reasons.map((reason) => `${reason.response}:${reason.code}`),
    };
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);

  return summary.kind === "graded"
    ? { correct: summary.correct, score: summary.score }
    : assert.fail(`graded, not ${summary.kind}`);
};

describe("choice-identity-per-interaction (TimeBack's entry alone)", () => {
  it("the core refuses choices of one class sharing an identifier across interactions", () => {
    const core = compiledFrom(sharedIdentifiers(""));
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "duplicate-identifier");
  });

  it("TimeBack's entry grades each response against its own interaction's key", () => {
    const item = timeBack(sharedIdentifiers(""));
    assert.deepStrictEqual(answer(item, { A: "option_0", B: "option_2", C: "option_1" }), {
      correct: true,
      score: 1,
    });
    assert.deepStrictEqual(answer(item, { A: "option_0", B: "option_0", C: "option_0" }), {
      correct: false,
      score: 0.5,
    });
    assert.deepStrictEqual(answer(item, { A: "option_2", B: "option_2", C: "option_0" }), {
      correct: false,
      score: 0.25,
    });
    assert.deepStrictEqual(answer(item, { A: "option_2", B: "option_0", C: "option_0" }), {
      correct: false,
      score: 0,
    });
  });

  it("admits a response only among its own interaction's choices, not another's", () => {
    const item = timeBack(sharedIdentifiers(""));
    assert.deepStrictEqual(answer(item, { A: "option_0", B: "option_2", C: "option_2" }), {
      refused: ["C:unknownChoice"],
    });
  });

  it("still refuses two choices of one interaction sharing an identifier", () => {
    const xml = sharedIdentifiers("").replace(
      `<qti-inline-choice identifier="option_1">word 1</qti-inline-choice></qti-inline-choice-interaction></p>`,
      `<qti-inline-choice identifier="option_1">word 1</qti-inline-choice><qti-inline-choice identifier="option_1">word 2</qti-inline-choice></qti-inline-choice-interaction></p>`,
    );
    assert.notStrictEqual(xml, sharedIdentifiers(""));

    const item = compileTimeBackItem(xml, rootOf, { sha256: "5".repeat(64) }, noGraderHost);
    assert.strictEqual(item.ok ? undefined : item.refusal.code, "duplicate-identifier");
  });

  it("is reached through TimeBack's entry alone, so removing it leaves the core as QTI 3.0.1 says", () => {
    assertThat(
      importersOf("#processing/alpha/timeback/choice-scope.ts"),
      multisetOf(["alpha/timeback.ts"]),
    );
  });

  it("still refuses a choice no interaction holds that repeats another such choice", () => {
    const xml = sharedIdentifiers(
      `<p><qti-hottext identifier="h1">x</qti-hottext> <qti-hottext identifier="h1">y</qti-hottext></p>`,
    );
    const item = compileTimeBackItem(xml, rootOf, { sha256: "5".repeat(64) }, noGraderHost);
    assert.strictEqual(item.ok ? undefined : item.refusal.code, "duplicate-identifier");
  });
});
