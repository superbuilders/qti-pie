/**
 * The fallback `rubric-essays` (`#processing/alpha/timeback/rubric-essays.ts`) over a real TimeBack
 * essay, `_010fba80-9603-4be7-9a5b-15cbe39130a0` version 0 as TimeBack's store holds it (one of its
 * 198 essays, all of this one shape), against two oracles independent of the converter:
 *
 * - The old service's recorded reply (lane QTISVC-GRADE's compile census of DEC31, beyond-qti-2
 *   9d08345): a blank essay answers 200 with outcomes SCORE 0 and MAXSCORE 1, incorrect. The
 *   converted item, compiled against the version it names, grades a blank essay done with those
 *   outcomes and summarised incorrect; any other essay waits on one request to its grader, against
 *   that version (the old service refused it 422: it called no grader).
 * - The old item's own blank guard, run apart from the converter: its condition,
 *   `qti-is-null(normalize-space(markup-text(normalize-text(RESPONSE))))` as the store's essays
 *   read it once `text-entry-normalise` writes the binding's reading into the content, compiled by
 *   the core in an item of its own that scores 0 where it holds and 1 where not. For every essay of
 *   the box (NULL, empty, white space, zero-width characters, empty math boxes, markup holding
 *   them, an entity, real essays), the converted item answers blank (done, zero-check `blank`, no
 *   request) exactly where the guard holds, so the guard the fallback drops answered 0 exactly the
 *   essays `rubric-score` answers 0.
 *
 * And the fallback leaves an item of any other shape as it is, and changes nothing it wrote.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { repairedTree, treeFallbacks } from "#processing/alpha/timeback-repairs.ts";
import {
  rubricEssays,
  timebackRubricPrefix,
  timebackRubricsOf,
} from "#processing/alpha/timeback/rubric-essays.ts";
import { compileItem } from "#processing/entries.ts";
import { rubricsOf } from "#processing/rubric.ts";
import { candidateOutcomes, summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { nullOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * The essay's text as TimeBack's store holds it.
 */
const source = readFileSync(
  new URL("../fixtures/timeback-essay/_010fba80-9603-4be7-9a5b-15cbe39130a0.xml", import.meta.url),
  "utf8",
);

/**
 * The essay with every fallback of the tree written, as a converter writes it.
 */
const converted = repairedTree(rootOf(source), new Set(treeFallbacks.map(({ id }) => id)));

/**
 * The rubric versions the converted essay names.
 */
const rubrics = timebackRubricsOf(converted.root);

/**
 * The converted essay, compiled against the versions it names.
 */
const essay = (() => {
  const compiled = compileItem(converted.root, { sha256: "1".repeat(64) }, rubricsOf(rubrics));

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
})();

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An Alpha custom operator's opening tag.
 *
 * @param name - Its name.
 * @returns The tag.
 */
const operator = (name: string): string =>
  `<qti-custom-operator definition="tag:superbuilders.school,2026:qti/custom-operator/${name}">`;

/**
 * The old item's blank guard alone, in an item of its own: SCORE 0 where the guard holds, else 1.
 */
const guard = (() => {
  const xml = `<qti-assessment-item xmlns="${ns}" identifier="g" title="g" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null>${operator("normalize-space")}${operator("markup-text")}${operator("normalize-text")}<qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`;
  const compiled = compileItem(rootOf(xml), { sha256: "2".repeat(64) }, rubricsOf([]));

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
})();

/**
 * An essay as posted: none for NULL.
 *
 * @param text - The essay.
 * @returns Its value.
 */
const posted = (text: string | undefined): Value =>
  text === undefined
    ? nullOf({ base: "string", cardinality: "single" })
    : textValue("string", text);

/**
 * Whether the old guard holds of an essay.
 *
 * @param text - The essay.
 * @returns Whether it does.
 */
const guarded = (text: string | undefined): boolean => {
  const graded = gradedOnce(guard, new Map([["RESPONSE", posted(text)]]), new Map());
  if ("failure" in graded || graded.result.kind !== "done") {
    return assert.fail(`the guard grades ${JSON.stringify(text)}`);
  }

  const score = graded.result.outcomes.get("SCORE");

  return score?.kind === "single" && score.value === 0;
};

/**
 * No value: a NULL essay, and no grader's feedback.
 */
const none = undefined;

/**
 * Each essay of the box: blanks of every reading, and essays that are none.
 */
const essays: readonly (string | undefined)[] = [
  undefined,
  "",
  " ",
  "\n\t  \n",
  "​",
  "​﻿‌‍",
  "▢",
  "▢ ▢",
  "<p></p>",
  "<p> </p>",
  "<p>​</p>",
  "<p>▢</p>",
  "<p><br/></p>",
  "&#160;",
  "a",
  "▢a",
  "A hypothesis is a guess you test at the science fair.",
  "<p>My <strong>hypothesis</strong> was that plants grow faster in light.</p>",
];

describe("rubric-essays over a TimeBack essay", () => {
  it("writes the essay as the rubric law's rules against one version its blocks derive, which the core compiles", () => {
    assert.deepStrictEqual(converted.fired, ["text-entry-normalise", "rubric-essays"]);
    const [rubric, ...more] = rubrics;
    assert.strictEqual(more.length, 0, "the essay names one version");
    assert.isTrue(
      rubric?.family.startsWith(timebackRubricPrefix) === true,
      "the version's family is named by its content",
    );
    assert.strictEqual(rubric?.version, 1n);
    assert.deepStrictEqual(rubric?.criteria, [{ criterion: "holistic", top: 1 }]);
    assert.strictEqual(rubric?.text.form, "criteria");
    assert.strictEqual(essay.maximum, 1);
  });

  it("answers a blank essay as the old service did, 200 SCORE 0 of MAXSCORE 1, incorrect", () => {
    const graded = gradedOnce(essay, new Map([["RESPONSE", posted(none)]]), new Map());
    if ("failure" in graded || graded.result.kind !== "done") {
      return assert.fail("a blank essay is graded");
    }

    assert.deepStrictEqual(
      Object.fromEntries(
        [...candidateOutcomes(essay, graded.result)].map(([name, value]) => [
          name,
          value.kind === "single" ? value.value : value.kind,
        ]),
      ),
      { MAXSCORE: 1, SCORE: 0 },
    );
    const summary = summaryOf(essay, graded.result, none);
    assert.deepStrictEqual(
      summary.kind === "graded" ? { correct: summary.correct, score: summary.score } : summary,
      { correct: false, score: 0 },
      "a blank essay is incorrect",
    );
  });

  it.effect(
    "answers 0 with no request exactly the essays the old guard answered 0, and asks the grader of every other",
    (ctx) => {
      const [first, ...rest] = essays.map((_, place) => place);

      return everyMember(
        ctx,
        {
          box: "blanks of every reading (NULL, empty, white space, zero-width characters, empty math boxes, markup holding them, an entity) and essays",
          members: [first ?? 0, ...rest],
          oracle:
            "the old item's blank guard, normalize-space(markup-text(normalize-text(RESPONSE))) is NULL, compiled and graded apart",
          suite: "processing/alpha/timeback/rubric-essays-blank",
        },
        (place) => {
          const text = essays[place];
          const member = `essay ${String(place)}`;
          const graded = gradedOnce(essay, new Map([["RESPONSE", posted(text)]]), new Map());
          if ("failure" in graded) {
            return assert.fail(member);
          }

          const { result } = graded;
          const blank =
            result.kind === "done" &&
            result.outcomes.get("SCORE")?.kind === "single" &&
            [...result.outcomes.values()].some(
              (value) =>
                value.kind === "record" &&
                value.fields.some(
                  ({ name, value: field }) => name === "zero-check" && field.value === "blank",
                ),
            );
          const asked =
            result.kind === "pending" &&
            result.demands.length === 1 &&
            result.demands[0]?.rubric?.family === rubrics[0]?.family;
          assert.strictEqual(blank, guarded(text), member);
          assert.strictEqual(asked, !guarded(text), member);
        },
      );
    },
  );

  it("leaves an item of any other shape as it is, and changes nothing it wrote", () => {
    const other = rootOf(
      source.replace(
        '<qti-default identifier="MAXSCORE"/>',
        '<qti-base-value base-type="float">1</qti-base-value>',
      ),
    );
    assert.strictEqual(rubricEssays(other), other);
    assert.strictEqual(rubricEssays(converted.root), converted.root);
  });
});
