/**
 * When an answer TimeBack's service grades is correct, at the two thresholds TimeBack's items meet:
 * the item's own (SCORE at or above its `mastery-value` where it declares one, else full credit),
 * and an outside grader's (DR-F3: the old service's 0.7 of 1 or 70 of 100, its score on the scale
 * it was read on). Each is held at both sides of 0.7 and of 70. And an outside grader's score never
 * fails the attempt: the item's rules read it on the grader's own scale (GRADER-FAMILY's registry),
 * so a 0-100 reply into an item that declares SCORE out of 1 is graded, as the old service graded
 * it, never answered 422.
 */
import { assert, describe, it } from "@effect/vitest";
import {
  externalApiReply,
  frqGraderReply,
  onScale,
} from "#processing/alpha/operators/grader-replies.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import { censusOperators } from "#processing/alpha/operators/outside-graders.census.ts";
import {
  graderScale,
  outsideGrader,
  outsideGraders,
} from "#processing/alpha/operators/outside-graders.ts";
import { timeBackOutcomes, timeBackSummary, timeBackTree } from "#processing/alpha/timeback.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorIn, definitionDigest, registered } from "#processing/registry.ts";
import type { Demand } from "#processing/run.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { single, textValue } from "#processing/value.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * No outside grader's feedback: an item no grader has answered yet.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * A grader URL of the test's own, keyed as the family keys its instances.
 */
const essayUrl = "https://grader.example/essay-scale";

/**
 * The registry and the test's record grader.
 */
const lookup = customOperatorIn([
  ...registered,
  outsideGrader(definitionDigest(essayUrl), "test-essay-scale", { cardinality: "record" }),
]);

/**
 * An item of one text entry, its declarations and rules as given.
 *
 * @param responseType - The response's base type.
 * @param declarations - Its outcome declarations.
 * @param rules - Its response processing.
 * @returns The item's XML.
 */
const itemXml = (responseType: string, declarations: string, rules: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="scale-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="${responseType}"/>${declarations}<qti-item-body><p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing>${rules}</qti-response-processing></qti-assessment-item>`;

/**
 * Compile an item on TimeBack's entry, over the test's registry.
 *
 * @param xml - The item.
 * @returns It compiled.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = compileItemOver(
    timeBackTree(xml, rootOf),
    { sha256: "5".repeat(64) },
    operatorTable,
    lookup,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * An item that declares SCORE out of 1 and sets it from an AP-style grader's record, as TimeBack's
 * AP items do (`normal-maximum="1.0"`).
 */
const outOfOne = itemXml(
  "string",
  `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="1.0"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
  `<qti-set-outcome-value identifier="API_RESPONSE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${essayUrl}"/></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value>`,
);

/**
 * The one demand an item makes before any answer is in.
 *
 * @param item - The item.
 * @returns Its demand.
 */
const onlyDemand = (item: CompiledItem): Demand => {
  const grade = gradedOnce(
    item,
    new Map([["RESPONSE", textValue("string", "an essay")]]),
    new Map(),
  );
  const summary = summaryOf(item, "failure" in grade ? grade : grade.result, noGraderFeedback);
  const [demand, ...rest] = summary.kind === "pending" ? summary.demands : [];

  return demand !== undefined && rest.length === 0 ? demand : assert.fail("one demand");
};

/**
 * Grade an item whose one grader replied, and summarise it as TimeBack's service does.
 *
 * @param item - The item.
 * @param reply - The grader's decoded reply.
 * @param demand - Its demand.
 * @returns The grade's result kind, the summary and the MAXSCORE shown.
 */
const graded = (item: CompiledItem, reply: GraderReply, demand: Demand) => {
  const grade = gradedOnce(
    item,
    new Map([["RESPONSE", textValue("string", "an essay")]]),
    new Map([[demand.place, reply.answer]]),
  );
  const result = "failure" in grade ? grade : grade.result;
  const replies = new Map([[demand.place, reply]]);

  const shown = result.kind === "done" ? timeBackOutcomes(item, result, replies) : undefined;

  return {
    kind: result.kind,
    maxscore: shown?.get("MAXSCORE"),
    shownScore: shown?.get("SCORE"),
    summary: timeBackSummary(item, result, replies),
  };
};

/**
 * An item whose SCORE is the number typed, out of `maximum`, mastered at `mastery` where given.
 *
 * @param maximum - SCORE's normal-maximum.
 * @param mastery - SCORE's mastery-value, or none.
 * @returns The item.
 */
const typed = (maximum: number, mastery: number | undefined): CompiledItem =>
  timeBack(
    itemXml(
      "float",
      `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="${String(maximum)}"${mastery === undefined ? "" : ` mastery-value="${String(mastery)}"`}/>`,
      `<qti-set-outcome-value identifier="SCORE"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value>`,
    ),
  );

describe("the outside graders' scales", () => {
  it("state each grader's scale as GRADER-FAMILY's registry has it: every ExternalApiScore out of 1, the free-response grader out of 100", () => {
    const external = censusOperators.filter(
      (row) => row.class === "com.alpha-1edtech.ExternalApiScore",
    );
    assert.deepStrictEqual(
      [...new Set(external.map((row) => row.scale))],
      [1],
      "every ExternalApiScore member is 0-1 in the registry",
    );
    for (const entry of outsideGraders) {
      const name = entry.key.kind === "sha256" ? entry.key.name : assert.fail("keyed by digest");
      const row = censusOperators.find(
        (each) => entry.key.kind === "sha256" && each.digest === entry.key.digest,
      );
      assert.strictEqual(graderScale(name), row?.scale, name);
    }

    assert.strictEqual(graderScale("com.alpha-1edtech.FRQGraderScore"), 100);
  });

  it.effect("hold a score to its grader's scale for the rules, [0, scale]", (ctx) =>
    everyMember<readonly [number, 1 | 100, number]>(
      ctx,
      {
        box: "both thresholds and their neighbours on both scales, the scales' ends, past 100 and below 0, for a grader out of 1 and one out of 100 (held, never rescaled)",
        members: [
          [-3, 1, 0],
          [0, 1, 0],
          [0.69, 1, 0.69],
          [0.7, 1, 0.7],
          [1, 1, 1],
          [1.5, 1, 1],
          [69, 1, 1],
          [70, 1, 1],
          [85, 1, 1],
          [100, 1, 1],
          [100.5, 1, 1],
          [0.75, 100, 0.75],
          [69, 100, 69],
          [70, 100, 70],
          [100, 100, 100],
          [150, 100, 100],
        ],
        oracle: "GRADER-FAMILY registry scale; old service's reading external-api-score.ts:188-205",
        suite: "processing/alpha/timeback-grader-on-scale",
      },
      ([score, scale, read]) => {
        const verdictScale = scale === 100 || (score > 1 && score <= 100) ? 100 : 1;
        assert.strictEqual(onScale({ correct: false, scale: verdictScale, score }, scale), read);
      },
    ),
  );
});

describe("an outside grader's verdict at 0.7 and 70", () => {
  it.effect(
    "grades every reply into an item out of 1, correct at 0.7 of 1 or 70 of 100, out of the scale it was read on, never a failure",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "both thresholds and their neighbours on both scales, the scales' ends, past 100 and below 0",
          members: [-1, 0, 0.69, 0.7, 1, 1 + 1e-7, 69, 69.99, 70, 75, 85, 100, 100.5],
          oracle: "DR-F3 (RULINGS §13): external-api-score.ts:188-205, context.ts:136-153",
          suite: "processing/alpha/timeback-grader-verdict-out-of-one",
        },
        (score) => {
          const item = timeBack(outOfOne);
          const demand = onlyDemand(item);
          const scale = score > 1 && score <= 100 ? 100 : 1;
          const correct = scale === 100 ? score >= 70 : score >= 0.7;
          const got = graded(
            item,
            externalApiReply({ outcomes: { SCORE: score } }, demand),
            demand,
          );
          assert.strictEqual(got.kind, "done", "never score-bound: the service would answer 422");
          assert.deepStrictEqual(got.summary, {
            correct,
            feedback: correct
              ? { identifier: "correct", value: "Correct" }
              : { identifier: "incorrect", value: "Incorrect" },
            fullMarks: scale,
            kind: "graded",
            score,
          });
          assert.deepStrictEqual(got.maxscore, single("float", scale));
          assert.deepStrictEqual(
            got.shownScore,
            single("float", score),
            "SCORE shown as the grader sent it",
          );
        },
      ),
  );

  it.effect(
    "grades the free-response grader's score out of 100, correct at 70, never a failure",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "70's neighbours, a fraction (still out of 100), 0 and 100",
          members: [0, 0.7, 0.9, 69, 69.99, 70, 75, 100],
          oracle: "frq-grader-score.ts: isCorrect = score >= 70",
          suite: "processing/alpha/timeback-frq-verdict",
        },
        (score) => {
          const item = timeBack(
            itemXml(
              "string",
              `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
              `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></qti-set-outcome-value>`,
            ),
          );
          const demand = onlyDemand(item);
          const got = graded(item, frqGraderReply({ score }, demand), demand);
          assert.strictEqual(got.kind, "done");
          assert.deepStrictEqual(
            got.summary.kind === "graded"
              ? [got.summary.correct, got.summary.score, got.summary.fullMarks]
              : got.summary.kind,
            [score >= 70, score, 100],
          );
        },
      ),
  );
});

describe("an item's own threshold", () => {
  it.effect(
    "is SCORE at or above mastery-value where SCORE declares one, else full credit",
    (ctx) =>
      everyMember<readonly [number, number | undefined, number, boolean]>(
        ctx,
        {
          box: "mastery 0.7 of 1 and 70 of 100 at their neighbours; no mastery at full credit's neighbours and a sum that is not exactly full marks",
          members: [
            [1, 0.7, 0.69, false],
            [1, 0.7, 0.7, true],
            [1, 0.7, 1, true],
            [100, 70, 69, false],
            [100, 70, 69.99, false],
            [100, 70, 70, true],
            [1, undefined, 0.7, false],
            [1, undefined, 0.99, false],
            [1, undefined, 1, true],
            [100, undefined, 70, false],
            [100, undefined, 100, true],
            [0.3, undefined, 0.1 + 0.2, true],
          ],
          oracle:
            "QTI 3.0.1 §4.5.9 mastery-value (at or above, main 2026-11-29); else full credit (REV-SWAP ruling)",
          suite: "processing/alpha/timeback-item-threshold",
        },
        ([maximum, mastery, score, correct]) => {
          const item = typed(maximum, mastery);
          const grade = gradedOnce(
            item,
            new Map([["RESPONSE", single("float", score)]]),
            new Map(),
          );
          const summary = summaryOf(
            item,
            "failure" in grade ? grade : grade.result,
            noGraderFeedback,
          );
          assert.deepStrictEqual(
            summary.kind === "graded"
              ? [summary.correct, summary.score, summary.fullMarks]
              : summary.kind,
            [correct, score, maximum],
          );
        },
      ),
  );
});

describe("a grader's score that is no JSON number", () => {
  it.effect(
    "is read through Number as the old service read it, its verdict at 0.7 of 1 or 70 of 100",
    (ctx) =>
      everyMember<readonly [unknown, number, number, boolean]>(
        ctx,
        {
          box: "a numeral in each scale, a numeral at 70's edge, text that is no numeral, the empty text, both booleans, an array of one numeral, an object, Infinity's spelling",
          members: [
            ["0.85", 0.85, 1, true],
            ["85", 85, 100, true],
            ["69", 69, 100, false],
            ["abc", 0, 1, false],
            ["", 0, 1, false],
            [true, 1, 1, true],
            [false, 0, 1, false],
            [["0.9"], 0.9, 1, true],
            [{ value: 1 }, 0, 1, false],
            ["Infinity", 0, 1, true],
          ],
          oracle:
            "external-api-score.ts:186-191: Number(outcomeScore), its threshold by JavaScript's comparison",
          suite: "processing/alpha/timeback-grader-score-coercion",
        },
        ([written, score, scale, correct]) => {
          const item = timeBack(outOfOne);
          const demand = onlyDemand(item);
          const got = graded(
            item,
            externalApiReply({ outcomes: { SCORE: written } }, demand),
            demand,
          );
          assert.strictEqual(got.kind, "done");
          assert.deepStrictEqual(
            got.summary.kind === "graded"
              ? [
                  got.summary.correct,
                  got.summary.score,
                  got.summary.fullMarks,
                  got.summary.feedback,
                ]
              : got.summary.kind,
            [
              correct,
              score,
              scale,
              correct
                ? { identifier: "correct", value: "Correct" }
                : { identifier: "incorrect", value: "Incorrect" },
            ],
          );
        },
      ),
  );
});

/**
 * Grade an item to its end, each grader answering by the reply its place is given, every demand
 * answered as it comes; and summarise it as TimeBack's service does.
 *
 * @param item - The item.
 * @param response - The response's text.
 * @param scoreAt - Each grader's score, by the order its demand came in.
 * @returns The summary and the places demanded, in order.
 */
const gradedThrough = (item: CompiledItem, response: string, scoreAt: readonly number[]) => {
  const evaluations = new Map<number, GraderReply["answer"]>();
  const replies = new Map<number, GraderReply>();
  const asked: number[] = [];
  for (;;) {
    const grade = gradedOnce(
      item,
      new Map([["RESPONSE", textValue("string", response)]]),
      evaluations,
    );
    const result = "failure" in grade ? grade : grade.result;
    if (result.kind !== "pending") {
      return { asked, summary: timeBackSummary(item, result, replies) };
    }

    for (const demand of result.demands) {
      const score = scoreAt[asked.length] ?? assert.fail("more demands than replies");
      asked.push(demand.place);

      const reply = externalApiReply({ outcomes: { SCORE: score } }, demand);
      evaluations.set(demand.place, reply.answer);
      replies.set(demand.place, reply);
    }
  }
};

/**
 * The record grader of the test, written as an operator.
 */
const essay = `<qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${essayUrl}"/>`;

describe("which grader's verdict stands", () => {
  it("is the last by place of those that answered: the later grader decides, whichever passed", () => {
    const item = timeBack(
      itemXml(
        "string",
        `<qti-outcome-declaration identifier="FIRST" cardinality="record"/><qti-outcome-declaration identifier="SECOND" cardinality="record"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-set-outcome-value identifier="FIRST">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SECOND">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="SECOND"/></qti-field-value></qti-set-outcome-value>`,
      ),
    );
    const passesLast = gradedThrough(item, "an essay", [0.2, 0.9]);
    const failsLast = gradedThrough(item, "an essay", [0.9, 0.2]);
    assert.isBelow(passesLast.asked[0] ?? -1, passesLast.asked[1] ?? -1, "demanded in place order");
    assert.deepStrictEqual(
      [passesLast.summary, failsLast.summary].map((summary) =>
        summary.kind === "graded" ? [summary.correct, summary.score] : summary.kind,
      ),
      [
        [true, 0.9],
        [false, 0.2],
      ],
    );
  });

  it("is never a grader's that gave no score: an earlier grader's stands", () => {
    const item = timeBack(
      itemXml(
        "string",
        `<qti-outcome-declaration identifier="FIRST" cardinality="record"/><qti-outcome-declaration identifier="SECOND" cardinality="record"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-set-outcome-value identifier="FIRST">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SECOND">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="FIRST"/></qti-field-value></qti-set-outcome-value>`,
      ),
    );
    const evaluations = new Map<number, GraderReply["answer"]>();
    const replies = new Map<number, GraderReply>();
    for (;;) {
      const grade = gradedOnce(
        item,
        new Map([["RESPONSE", textValue("string", "an essay")]]),
        evaluations,
      );
      const result = "failure" in grade ? grade : grade.result;
      if (result.kind !== "pending") {
        const summary = timeBackSummary(item, result, replies);
        assert.deepStrictEqual(
          summary.kind === "graded"
            ? [summary.correct, summary.score, summary.fullMarks]
            : summary.kind,
          [true, 85, 100],
        );

        return;
      }

      for (const demand of result.demands) {
        // The first grader scores 85; the later one fails (no reply), so it gives no verdict.
        const reply = externalApiReply(
          replies.size === 0 ? { outcomes: { SCORE: 85 } } : undefined,
          demand,
        );
        evaluations.set(demand.place, reply.answer);
        replies.set(demand.place, reply);
      }
    }
  });

  it("is never a grader's on a branch the rules did not take: it was never asked", () => {
    const item = timeBack(
      itemXml(
        "string",
        `<qti-outcome-declaration identifier="API" cardinality="record"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-set-outcome-value identifier="API">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API"/></qti-field-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
      ),
    );
    const answered = gradedThrough(item, "an answer", []);
    assert.deepStrictEqual(answered.asked, []);
    assert.deepStrictEqual(
      answered.summary.kind === "graded"
        ? [answered.summary.correct, answered.summary.score, answered.summary.fullMarks]
        : answered.summary.kind,
      [true, 1, 1],
    );
  });
});
