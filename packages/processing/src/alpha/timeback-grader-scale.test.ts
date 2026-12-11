/**
 * TimeBack's reply for an item an outside grader scores, by one rule for every item (main's binding
 * ruling of 2026-11-29; reading `reply-summary`): the score is the item's SCORE in points, its full
 * marks the item's own in the same unit, correct at full credit, or at SCORE's `mastery-value`
 * where the item declares one (the item saying the grader's verdict). A grader's score reaches the
 * reply only through the SCORE the item's rules set from it: held to the grader's own scale
 * (GRADER-FAMILY's registry), read as the old service's `Number` read it, so no reply fails the
 * attempt. The old service's 0.7 / 70 threshold survives only where it wrote it into the rules: the
 * Correct or Incorrect a record answer carries where the grader wrote no feedback.
 */
import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import { externalApiReply, frqGraderReply } from "#processing/alpha/operators/grader-replies.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import { censusOperators } from "#processing/alpha/operators/outside-graders.census.ts";
import {
  graderScale,
  onScale,
  outsideGrader,
  outsideGraders,
} from "#processing/alpha/operators/outside-graders.ts";
import { timeBackSummary } from "#processing/alpha/timeback.ts";
import { timeBackTree } from "#processing/alpha/timeback/stored-tree.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorIn, definitionDigest, registered } from "#processing/registry.ts";
import type { Demand } from "#processing/run.ts";
import { candidateOutcomes, summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * No outside grader's feedback: an item no grader has answered yet.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * A grader that writes no feedback text.
 */
const noText: string | undefined = undefined;

/**
 * A record grader's URL of the test's own, keyed as the family keys its instances.
 */
const essayUrl = "https://grader.example/essay-scale";

/**
 * A score grader's URL of the test's own.
 */
const scoreUrl = "https://grader.example/score-scale";

/**
 * The registry and the test's two graders, out of 1 as every ExternalApiScore member is.
 */
const lookup = customOperatorIn([
  ...registered,
  outsideGrader(definitionDigest(essayUrl), "test-essay-scale", { cardinality: "record" }),
  outsideGrader(definitionDigest(scoreUrl), "test-score-scale", {
    base: "float",
    cardinality: "single",
  }),
]);

/**
 * The record grader, written as an operator.
 */
const essay = `<qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${essayUrl}"/>`;

/**
 * The score grader, written as an operator.
 */
const scorer = `<qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${scoreUrl}"/>`;

/**
 * The free-response grader, written as an operator.
 */
const frq = `<qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/>`;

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
 * SCORE's declaration, out of `maximum`, writing the attributes given after its normal-maximum.
 *
 * @param maximum - Its normal-maximum.
 * @param attributes - Its further attributes, each with its leading space, or empty.
 * @returns The declaration.
 */
const scoreDeclaration = (maximum: number, attributes: string): string =>
  `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="${String(maximum)}"${attributes}/>`;

/**
 * SCORE's declaration, out of `maximum`, with no mastery-value.
 *
 * @param maximum - Its normal-maximum.
 * @returns The declaration.
 */
const scoreOutOf = (maximum: number): string => scoreDeclaration(maximum, "");

/**
 * SCORE's declaration, out of `maximum`, mastered at `mastery`.
 *
 * @param maximum - Its normal-maximum.
 * @param mastery - Its mastery-value.
 * @returns The declaration.
 */
const scoreMasteredOutOf = (maximum: number, mastery: number): string =>
  scoreDeclaration(maximum, ` mastery-value="${String(mastery)}"`);

/**
 * SCORE set straight from an operator.
 *
 * @param operator - The operator.
 * @returns The rule.
 */
const scoreFrom = (operator: string): string =>
  `<qti-set-outcome-value identifier="SCORE">${operator}</qti-set-outcome-value>`;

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
    noRubrics,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * A grade to its end: every demand answered, in the order it came, by the reply its turn gives, and
 * summarised as TimeBack's service summarises it.
 */
interface Graded {
  readonly asked: readonly number[];
  readonly kind: string;
  readonly shown: ReadonlyMap<string, Value> | undefined;
  readonly summary: Summary;
}

/**
 * Grade an item to its end.
 *
 * @param item - The item.
 * @param reply - The reply the grader asked at each turn gives, decoded.
 * @returns The grade.
 */
const gradedThrough = (
  item: CompiledItem,
  reply: (demand: Demand, turn: number) => GraderReply,
): Graded => {
  const evaluations = new Map<number, GraderReply["answer"]>();
  const replies = new Map<number, GraderReply>();
  const asked: number[] = [];
  for (;;) {
    const grade = gradedOnce(
      item,
      new Map([["RESPONSE", textValue("string", "an essay")]]),
      evaluations,
    );
    const result = "failure" in grade ? grade : grade.result;
    if (result.kind !== "pending") {
      return {
        asked,
        kind: result.kind,
        shown: result.kind === "done" ? candidateOutcomes(item, result) : undefined,
        summary: timeBackSummary(item, result, replies),
      };
    }

    for (const demand of result.demands) {
      const answered = reply(demand, asked.length);
      asked.push(demand.place);

      evaluations.set(demand.place, answered.answer);
      replies.set(demand.place, answered);
    }
  }
};

/**
 * A reply's score, full marks, correctness and feedback text, or the summary's kind where it is no
 * grade.
 */
type Reply = readonly [number, number | undefined, boolean, string] | Summary["kind"];

/**
 * A grade's reply, as its score, full marks, correctness and feedback.
 *
 * @param graded - The grade.
 * @returns Its reply's parts, or the summary's kind.
 */
const replied = ({ summary }: Graded): Reply =>
  summary.kind === "graded"
    ? [summary.score, summary.fullMarks, summary.correct, summary.feedback.value]
    : summary.kind;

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
      mastery === undefined ? scoreOutOf(maximum) : scoreMasteredOutOf(maximum, mastery),
      `<qti-set-outcome-value identifier="SCORE"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value>`,
    ),
  );

describe("the outside graders' scales", () => {
  it("state each grader's scale as GRADER-FAMILY's registry has it: every ExternalApiScore out of 1, the free-response grader out of 100", () => {
    const external = censusOperators.filter(
      (row) => row.class === "com.alpha-1edtech.ExternalApiScore",
    );
    assert.isNotEmpty(external, "the census lists ExternalApiScore instances");
    assert.deepStrictEqual(
      external.filter((row) => row.scale !== 1),
      [],
      "every ExternalApiScore is out of 1",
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

  it.effect("hold a score to its grader's scale for the rules, never rescaled", (ctx) =>
    everyMember<readonly [number, 1 | 100, number]>(
      ctx,
      {
        box: "both old thresholds and their neighbours, the scales' ends, past 100, below 0, NaN and Infinity, for a grader out of 1 and one out of 100",
        members: [
          [Number.NaN, 1, 0],
          [Number.NEGATIVE_INFINITY, 1, 0],
          [-3, 1, 0],
          [0, 1, 0],
          [0.69, 1, 0.69],
          [0.7, 1, 0.7],
          [1, 1, 1],
          [1.5, 1, 1],
          [85, 1, 1],
          [100.5, 1, 1],
          [Number.POSITIVE_INFINITY, 1, 1],
          [0.75, 100, 0.75],
          [69, 100, 69],
          [70, 100, 70],
          [100, 100, 100],
          [150, 100, 100],
        ],
        oracle:
          "GRADER-FAMILY registry scale; reading census-retired-timeback-fallbacks (outside-grader-held-score)",
        suite: "processing/alpha/timeback-grader-on-scale",
      },
      ([score, scale, read]) => {
        assert.strictEqual(onScale(score, scale), read);
      },
    ),
  );
});

describe("an outside-graded item's reply, by the one reply rule", () => {
  it("replies an AP item out of 7 points 7 of 7 for the grader's full credit, the vendored content rule grader-points scaling the grader's verdict", () => {
    /**
     * The rules as stored: the grader's verdict straight into SCORE; STORE-DECLARE's grader-points,
     * in the vendored codemod, scales it to the item's 7 points.
     */
    const stored = scoreFrom(scorer);
    const item = timeBack(
      itemXml(
        "string",
        `${scoreOutOf(7)}<qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>7</qti-value></qti-default-value></qti-outcome-declaration>`,
        stored,
      ),
    );
    const scored = (score: number): Reply =>
      replied(
        gradedThrough(item, (demand) => externalApiReply({ outcomes: { SCORE: score } }, demand)),
      );
    assert.deepStrictEqual(scored(1), [7, 7, true, "Correct"]);
    assert.deepStrictEqual(scored(0.5), [3.5, 7, false, "Incorrect"]);
    assert.deepStrictEqual(
      scored(0.7),
      [(0.7 * 7) / 1, 7, true, "Correct"],
      "the vendored outside-grader-mastery states the old 0.7 in the item's points by the scaling's own arithmetic, so a grader's 0.7 lands on it exactly and is mastered",
    );
    assert.deepStrictEqual(scored(0.69), [(0.69 * 7) / 1, 7, false, "Incorrect"], "0.69 is not");
    assert.deepStrictEqual(
      scored(85),
      [7, 7, true, "Correct"],
      "a reply past the grader's contract is held to it: never a score-bound failure, never 422",
    );
  });

  it("replies a grader's 0.5 on an item out of 1 as 0.5 of 1, short of full credit", () => {
    const item = timeBack(itemXml("string", scoreOutOf(1), scoreFrom(scorer)));
    const got = gradedThrough(item, (demand) =>
      externalApiReply({ outcomes: { SCORE: 0.5 } }, demand),
    );
    assert.deepStrictEqual(replied(got), [0.5, 1, false, "Incorrect"]);
    assert.deepStrictEqual(got.shown?.get("SCORE"), single("float", 0.5));
    assert.deepStrictEqual(got.shown?.get("MAXSCORE"), single("float", 1));
  });

  it.effect(
    "replies a free-response grader's score on an item out of 100 as that many of 100",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "70's neighbours, a fraction, the scale's ends, and past 100",
          members: [0, 0.9, 69, 70, 75, 100, 150],
          oracle:
            "main's binding ruling 2026-11-29: an FRQ 75 on an item declaring 100 replies 75 of 100",
          suite: "processing/alpha/timeback-frq-reply",
        },
        (score) => {
          const item = timeBack(itemXml("string", scoreOutOf(100), scoreFrom(frq)));
          const got = gradedThrough(item, (demand) => frqGraderReply({ score }, demand));
          const read = Math.min(score, 100);
          assert.strictEqual(got.kind, "done");
          assert.deepStrictEqual(replied(got), [
            read,
            100,
            read >= 70,
            read >= 70 ? "Correct" : "Incorrect",
          ]);
        },
      ),
  );

  it.effect(
    "is correct at the grader's own verdict where the item says so: SCORE's mastery-value",
    (ctx) =>
      everyMember<readonly [number, boolean]>(
        ctx,
        {
          box: "0.7's neighbours, full credit, and past the grader's contract",
          members: [
            [0.69, false],
            [0.7, true],
            [1, true],
            [85, true],
          ],
          oracle: "QTI 3.0.1 §4.5.9 mastery-value; main's binding ruling 2026-11-29",
          suite: "processing/alpha/timeback-grader-mastery",
        },
        ([score, correct]) => {
          const item = timeBack(itemXml("string", scoreMasteredOutOf(1, 0.7), scoreFrom(scorer)));
          const got = gradedThrough(item, (demand) =>
            externalApiReply({ outcomes: { SCORE: score } }, demand),
          );
          assert.deepStrictEqual(replied(got), [
            Math.min(score, 1),
            1,
            correct,
            correct ? "Correct" : "Incorrect",
          ]);
        },
      ),
  );
});

describe("a grader's score that is no JSON number", () => {
  it.effect(
    "reaches the rules as the old service's Number read it, held to the grader's scale",
    (ctx) =>
      everyMember<readonly [unknown, number]>(
        ctx,
        {
          box: "a numeral in each scale, text that is no numeral, the empty text, both booleans, an array of one numeral, an object, Infinity's spelling",
          members: [
            ["0.85", 0.85],
            ["85", 1],
            ["abc", 0],
            ["", 0],
            [true, 1],
            [false, 0],
            [["0.9"], 0.9],
            [{ value: 1 }, 0],
            ["Infinity", 1],
          ],
          oracle: "external-api-score.ts:186-191: Number(outcomeScore)",
          suite: "processing/alpha/timeback-grader-score-coercion",
        },
        ([written, read]) => {
          const item = timeBack(itemXml("string", scoreOutOf(1), scoreFrom(scorer)));
          const got = gradedThrough(item, (demand) =>
            externalApiReply({ outcomes: { SCORE: written } }, demand),
          );
          assert.strictEqual(got.kind, "done");
          assert.deepStrictEqual(got.shown?.get("SCORE"), single("float", read));
          assert.deepStrictEqual(replied(got), [
            read,
            1,
            read >= 0.7,
            read >= 0.7 ? "Correct" : "Incorrect",
          ]);
        },
      ),
  );
});

describe("a record answer's feedback, which the rules read", () => {
  it.effect(
    "is the grader's own text alone, so no Correct or Incorrect of the host's contradicts the item's verdict",
    (ctx) =>
      everyMember<readonly [number, string | undefined]>(
        ctx,
        {
          box: "both old thresholds and their neighbours on both scales, a partial score the old 0.7 passed, a score past the scale, and a grader's own text",
          members: [
            [0.69, undefined],
            [0.7, undefined],
            [0.8, undefined],
            [1, undefined],
            [1.5, undefined],
            [69, undefined],
            [70, undefined],
            [0.2, "Keep going."],
          ],
          oracle: "main's binding ruling 2026-11-29: one reply rule, the item's verdict alone",
          suite: "processing/alpha/timeback-record-feedback",
        },
        ([score, text]) => {
          const item = timeBack(
            itemXml(
              "string",
              `<qti-outcome-declaration identifier="API" cardinality="record"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="string"/>${scoreOutOf(1)}`,
              `<qti-set-outcome-value identifier="API">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="FEEDBACK"><qti-field-value field-identifier="FEEDBACK"><qti-variable identifier="API"/></qti-field-value></qti-set-outcome-value>`,
            ),
          );
          const got = gradedThrough(item, (demand) =>
            externalApiReply({ outcomes: { FEEDBACK: text, SCORE: score } }, demand),
          );
          const read = Math.min(score, 1);
          assert.deepStrictEqual(
            got.shown?.get("FEEDBACK"),
            text === undefined ? undefined : textValue("string", text),
          );
          assert.deepStrictEqual(replied(got), [
            read,
            1,
            read >= 0.7,
            text ?? (read >= 0.7 ? "Correct" : "Incorrect"),
          ]);
        },
      ),
  );
});

describe("the reply's feedback from several graders", () => {
  /**
   * An item asking two graders, its SCORE the second's.
   */
  const twice = itemXml(
    "string",
    `<qti-outcome-declaration identifier="FIRST" cardinality="record"/><qti-outcome-declaration identifier="SECOND" cardinality="record"/>${scoreOutOf(1)}`,
    `<qti-set-outcome-value identifier="FIRST">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SECOND">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="SECOND"/></qti-field-value></qti-set-outcome-value>`,
  );

  it("is the text of the last grader, by place, that wrote one", () => {
    const item = timeBack(twice);
    const texts = (first: string | undefined, second: string | undefined): string => {
      const got = gradedThrough(item, (demand, turn) =>
        externalApiReply({ outcomes: { FEEDBACK: turn === 0 ? first : second, SCORE: 1 } }, demand),
      );
      assert.isBelow(got.asked[0] ?? -1, got.asked[1] ?? -1, "asked in place order");

      return got.summary.kind === "graded" ? got.summary.feedback.value : got.summary.kind;
    };
    assert.strictEqual(texts("First.", "Second."), "Second.");
    assert.strictEqual(texts("First.", noText), "First.");
    assert.strictEqual(texts(noText, noText), "Correct");
  });

  it("is the later place's, however the host orders the replies it hands in", () => {
    const item = timeBack(twice);
    const evaluations = new Map<number, GraderReply["answer"]>();
    const replies: (readonly [number, GraderReply])[] = [];
    for (;;) {
      const grade = gradedOnce(
        item,
        new Map([["RESPONSE", textValue("string", "an essay")]]),
        evaluations,
      );
      const result = "failure" in grade ? grade : grade.result;
      if (result.kind !== "pending") {
        const [first, second] = replies;
        const later =
          first !== undefined && second !== undefined ? [second, first] : assert.fail("two");
        const summary = timeBackSummary(item, result, new Map(later));
        assert.deepStrictEqual(
          summary.kind === "graded" ? summary.feedback.value : summary.kind,
          "Second.",
        );

        return;
      }

      for (const demand of result.demands) {
        const reply = externalApiReply(
          { outcomes: { FEEDBACK: replies.length === 0 ? "First." : "Second.", SCORE: 1 } },
          demand,
        );
        evaluations.set(demand.place, reply.answer);
        replies.push([demand.place, reply]);
      }
    }
  });

  it("is never a grader's on a branch the rules did not take: it was never asked", () => {
    const item = timeBack(
      itemXml(
        "string",
        `<qti-outcome-declaration identifier="API" cardinality="record"/>${scoreOutOf(1)}`,
        `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-set-outcome-value identifier="API">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API"/></qti-field-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
      ),
    );
    const got = gradedThrough(item, () => assert.fail("no grader is asked"));
    assert.deepStrictEqual(got.asked, []);
    assert.deepStrictEqual(replied(got), [1, 1, true, "Correct"]);
  });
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
            new Map([["RESPONSE", textValue("string", String(score))]]),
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

describe("a SCORE the rules leave NULL (QPR-09 R9-B7)", () => {
  it.effect(
    "replies 0, never a failure the service answers 422, on every item, graded or not",
    (ctx) =>
      everyMember<readonly [string, string]>(
        ctx,
        {
          box: "an item no grader scores and a graded one, each setting SCORE from an outcome nothing sets (NULL whatever SCORE's default)",
          members: [
            [
              `<qti-outcome-declaration identifier="SPARE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
              `<qti-set-outcome-value identifier="SCORE"><qti-variable identifier="SPARE"/></qti-set-outcome-value>`,
            ],
            [
              `<qti-outcome-declaration identifier="API" cardinality="record"/><qti-outcome-declaration identifier="SPARE" cardinality="single" base-type="float"/>${scoreOutOf(1)}`,
              `<qti-set-outcome-value identifier="API">${essay}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="SPARE"/></qti-set-outcome-value>`,
            ],
          ],
          oracle: "process.ts summarize: toNumberOrNull(SCORE) ?? 0, a 200 on every item",
          suite: "processing/alpha/timeback-null-score",
        },
        ([declarations, rules]) => {
          const item = timeBack(itemXml("string", declarations, rules));
          const got = gradedThrough(item, (demand) =>
            externalApiReply({ outcomes: { SCORE: 1 } }, demand),
          );
          assert.strictEqual(got.kind, "done");
          assert.deepStrictEqual(replied(got), [0, 1, false, "Incorrect"]);
        },
      ),
  );
});
