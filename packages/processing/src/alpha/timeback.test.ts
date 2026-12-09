/**
 * TimeBack's entry point, through the package's whole path: an item written as XML, its dated
 * fallbacks applied, compiled, graded as a stateless service grades an answer, its demands answered
 * by the reply decoders as the host answers them, and summarised. Each expectation is TimeBack's
 * QTI service's own behaviour (beyond-qti-2 0f3d7b96, `custom-operators/`, `process.ts`), or main's
 * score contract of 2026-11-29 where it supersedes it. No grader URL of a live service appears
 * here: the outside graders are a synthetic instance of the family, in a test table.
 */
import { noRubrics } from "#processing/rubric.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, constant, element, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import {
  externalApiReply,
  frqGraderReply,
  replyFeedback,
} from "#processing/alpha/operators/grader-replies.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import { outsideGrader } from "#processing/alpha/operators/outside-graders.ts";
import { valueLiterals } from "#processing/alpha/value-literals.ts";
import {
  compileTimeBackItem,
  legacyFallbacksExpired,
  refusalStatus,
  removeLegacyMaximumBy,
  timeBackSummary,
} from "#processing/alpha/timeback.ts";
import { timeBackTree } from "#processing/alpha/timeback/stored-tree.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { Checked } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorIn, definitionDigest, registered } from "#processing/registry.ts";
import type { Demand, Evaluation } from "#processing/run.ts";
import { candidateOutcomes, summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { container, isText, nullOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A synthetic grader's URL, made up: no live endpoint appears in this repository.
 */
const graderUrl = "https://grader.example/grade-legacy";

/**
 * A synthetic grader whose answer is a record, made up.
 */
const recordUrl = "https://grader.example/essay";

/**
 * The registry, with the synthetic graders as instances of the outside-grader family.
 */
const lookup = customOperatorIn([
  ...registered,
  outsideGrader(definitionDigest(graderUrl), "test-grade-legacy", {
    base: "float",
    cardinality: "single",
  }),
  outsideGrader(definitionDigest(recordUrl), "test-essay", { cardinality: "record" }),
]);

/**
 * The grader hosts the tests' service hands attempts off to: made up, no live endpoint.
 *
 * @param host - A host name.
 * @returns Whether it is one.
 */
const graderHosts = (host: string): boolean =>
  host === "grader.example" || host.endsWith(".grader-host.example");

/**
 * A text-entry item's text: one string response `RESPONSE`, the declarations and rules given.
 *
 * @param declarations - Its outcome declarations.
 * @param rules - Its response processing's rules.
 * @returns The item's text.
 */
const itemXml = (declarations: string, rules: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>${declarations}<qti-item-body><p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing>${rules}</qti-response-processing></qti-assessment-item>`;

/**
 * An item like TimeBack's grade-legacy items: SCORE, declared with no maximum, set to
 * ExternalApiScore's score, its operand a prompt for the grader, FEEDBACK an identifier by whether
 * SCORE reached 1.
 */
const legacyItem = itemXml(
  `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>`,
  `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${graderUrl}"><qti-base-value base-type="string">a prompt the grader reads</qti-base-value></qti-custom-operator></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-gte><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-gte><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">correct</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">incorrect</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
);

/**
 * An item like TimeBack's AP essays: the grader's reply set into a record outcome, SCORE and the
 * feedback read from it, SCORE declared out of 1.
 */
const recordItem = itemXml(
  `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/><qti-outcome-declaration identifier="GENERATED_FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1.0" normal-minimum="0"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
  `<qti-set-outcome-value identifier="API_RESPONSE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${recordUrl}"/></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="GENERATED_FEEDBACK"><qti-field-value field-identifier="feedback"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value>`,
);

/**
 * An item TimeBack's service compiles, its dated fallbacks applied, against the registry and the
 * synthetic graders; the test fails with its refusal.
 *
 * @param xml - The item's text.
 * @returns The item.
 */
const timeBack = (xml: string): CompiledItem => {
  const item = compileItemOver(
    timeBackTree(xml, rootOf),
    { sha256: "3".repeat(64) },
    operatorTable,
    lookup,
    noRubrics,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * A grade's summary, and its outcomes where it is done.
 */
interface Summarised {
  readonly outcomes: ReadonlyMap<string, Value> | undefined;
  readonly summary: Summary;
}

/**
 * Grade an answer and summarise the grade.
 *
 * @param item - The item.
 * @param evaluations - What is in.
 * @returns The summary and the grade's outcomes, where done.
 */
const summarised = (
  item: CompiledItem,
  evaluations: ReadonlyMap<number, Evaluation>,
  graderFeedback: string | undefined,
): Summarised => {
  const grade = gradedOnce(
    item,
    new Map([["RESPONSE", textValue("string", "an answer")]]),
    evaluations,
  );
  if ("failure" in grade) {
    return assert.fail(`failed: ${grade.failure.kind}`);
  }

  return {
    outcomes: grade.result.kind === "done" ? grade.result.outcomes : undefined,
    summary: summaryOf(item, grade.result, graderFeedback),
  };
};

/**
 * A pending grade's one demand.
 *
 * @param item - The item.
 * @returns The demand.
 */
const onlyDemand = (item: CompiledItem): Demand => {
  const { summary } = summarised(item, new Map(), noGraderFeedback);
  const [demand, ...rest] = summary.kind === "pending" ? summary.demands : [];

  return demand !== undefined && rest.length === 0 ? demand : assert.fail("one demand");
};

/**
 * A text-entry item whose rules write each literal as a `qti-value` with the attributes given, as
 * some of TimeBack's stored items do: SCORE 1 where the answer is 4.6, else 0.
 *
 * @param attributes - The attributes each `qti-value` writes.
 * @param maximum - SCORE's `normal-maximum` attribute, written with its leading space, or empty.
 * @returns The item's text.
 */
const valued = (attributes: string, maximum: string): string =>
  itemXml(
    `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"${maximum}/>`,
    `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-value${attributes}>4.6</qti-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-value${attributes.replace("string", "float")}>1</qti-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-value${attributes.replace("string", "float")}>0</qti-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
  );

/**
 * A branch choosing a feedback by the bitmask a response maps to.
 *
 * @param sum - The mapped sum.
 * @param feedback - The feedback's identifier.
 * @returns The branch's text.
 */
const chosen = (sum: string, feedback: string): string =>
  `<qti-response-else-if><qti-equal><qti-map-response identifier="RESPONSE"/><qti-base-value base-type="float">${sum}</qti-base-value></qti-equal><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">${feedback}</qti-base-value></qti-set-outcome-value></qti-response-else-if>`;

describe("the dated TimeBack fallbacks", () => {
  it.effect("expire on their day and after, never before", (ctx) =>
    everyMember(
      ctx,
      {
        box: "the days around the removal day, and a year either side",
        members: [
          "2025-12-31",
          "2026-11-29",
          "2026-12-13",
          "2026-12-30",
          "2026-12-31",
          "2027-01-01",
          "2027-12-31",
        ],
        oracle:
          "Bjorn's rulings of 2026-11-29 and 2026-12-04: the fallbacks go on 2026-12-31, choice-identity-per-interaction (repeatedChoiceInInteraction) among them",
        suite: "processing/alpha/timeback-expiry",
      },
      (day) => {
        assert.strictEqual(
          legacyFallbacksExpired(Date.parse(`${day}T12:00:00Z`)),
          day >= "2026-12-31",
        );
      },
    ),
  );

  it("expire at the removal day's first UTC instant, whatever the offset the instant was written in", () => {
    assert.isTrue(legacyFallbacksExpired(Date.parse(`${removeLegacyMaximumBy}T00:00:00Z`)));
    assert.isFalse(legacyFallbacksExpired(Date.parse("2026-12-30T23:59:59.999Z")));
    assert.isTrue(legacyFallbacksExpired(Date.parse("2026-12-31T00:00:00.000Z")));
    assert.isTrue(legacyFallbacksExpired(Date.parse("2026-12-30T20:00:00-05:00")));
    assert.isFalse(legacyFallbacksExpired(Date.parse("2026-12-31T00:30:00+01:00")));
  });

  it("grade an item that declares its maximum by MAXSCORE's default alone out of it, as the core compiles it (reading `declared-maximum`)", () => {
    const xml = itemXml(
      `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>2</qti-value></qti-default-value></qti-outcome-declaration>`,
      `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">ab</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="MAXSCORE"/></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
    );
    const core = compiledFrom(xml);
    assert.strictEqual(core.ok ? core.value.maximum : core.refusal.code, 2);

    const item = compileTimeBackItem(xml, rootOf, { sha256: "4".repeat(64) }, graderHosts);
    const compiled = item.ok ? item.value : assert.fail(item.refusal.detail);
    const right = gradedOnce(
      compiled,
      new Map([["RESPONSE", textValue("string", "ab")]]),
      new Map(),
    );
    if ("failure" in right) {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(summaryOf(compiled, right.result, noGraderFeedback), {
      correct: true,
      feedback: { identifier: "correct", value: "Correct" },
      fullMarks: 2,
      kind: "graded",
      score: 2,
    });
  });

  it("grade an all-or-nothing item that declares no maximum out of the one constant it awards", () => {
    const item = compileTimeBackItem(
      `<qti-assessment-item xmlns="${ns}" identifier="choice" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`,
      rootOf,
      { sha256: "6".repeat(64) },
      graderHosts,
    );
    const compiled = item.ok ? item.value : assert.fail(item.refusal.detail);
    const graded = (choice: string) => {
      const grade = gradedOnce(
        compiled,
        new Map([["RESPONSE", textValue("identifier", choice)]]),
        new Map(),
      );

      return "failure" in grade
        ? assert.fail("graded")
        : summaryOf(compiled, grade.result, noGraderFeedback);
    };
    assert.deepStrictEqual(graded("A"), {
      correct: true,
      feedback: { identifier: "correct", value: "Correct" },
      fullMarks: 1,
      kind: "graded",
      score: 1,
    });
    assert.deepStrictEqual(graded("B"), {
      correct: false,
      feedback: { identifier: "incorrect", value: "Incorrect" },
      fullMarks: 1,
      kind: "graded",
      score: 0,
    });
  });

  it("grade an item whose mapping is a feedback bitmask out of MAXSCORE's default, its feedback chosen by the mapped sum (reading `score-read-mappings`)", () => {
    const item = compileTimeBackItem(
      `<qti-assessment-item xmlns="${ns}" identifier="bitmask" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response><qti-value>C</qti-value><qti-value>D</qti-value></qti-correct-response><qti-mapping default-value="0" lower-bound="0" upper-bound="15"><qti-map-entry map-key="A" mapped-value="1"/><qti-map-entry map-key="B" mapped-value="2"/><qti-map-entry map-key="C" mapped-value="4"/><qti-map-entry map-key="D" mapped-value="8"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="0"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice><qti-simple-choice identifier="C">C</qti-simple-choice><qti-simple-choice identifier="D">D</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-equal><qti-map-response identifier="RESPONSE"/><qti-base-value base-type="float">1</qti-base-value></qti-equal><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">FB_A</qti-base-value></qti-set-outcome-value></qti-response-if>${chosen("12", "FB_C_D")}${chosen("5", "FB_A_C")}</qti-response-condition><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`,
      rootOf,
      { sha256: "8".repeat(64) },
      graderHosts,
    );
    const compiled = item.ok ? item.value : assert.fail(item.refusal.detail);
    const graded = (choices: readonly string[]) => {
      const grade = gradedOnce(
        compiled,
        new Map([["RESPONSE", container("multiple", "identifier", choices.filter(isText))]]),
        new Map(),
      );
      if ("failure" in grade || grade.result.kind !== "done") {
        return assert.fail("graded");
      }

      return {
        feedback: grade.result.outcomes.get("FEEDBACK"),
        summary: summaryOf(compiled, grade.result, noGraderFeedback),
      };
    };
    const right = graded(["C", "D"]);
    assert.deepStrictEqual(
      [
        right.summary.kind === "graded" && right.summary.score,
        right.summary.kind === "graded" && right.summary.correct,
      ],
      [1, true],
    );
    assert.deepStrictEqual(right.feedback, textValue("identifier", "FB_C_D"));

    const wrong = graded(["A", "C"]);
    assert.deepStrictEqual(
      [
        wrong.summary.kind === "graded" && wrong.summary.score,
        wrong.summary.kind === "graded" && wrong.summary.correct,
      ],
      [0, false],
    );
    assert.deepStrictEqual(wrong.feedback, textValue("identifier", "FB_A_C"));
  });

  it("read a qti-value written where an expression stands as the qti-base-value it spells, one without a base-type left refused", () => {
    const core = compiledFrom(valued(' base-type="string"', ' normal-maximum="1"'));
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "element");

    const item = compileTimeBackItem(
      valued(' base-type="string"', ""),
      rootOf,
      {
        sha256: "5".repeat(64),
      },
      graderHosts,
    );
    const compiled = item.ok ? item.value : assert.fail(item.refusal.detail);
    const graded = (answer: string) => {
      const grade = gradedOnce(
        compiled,
        new Map([["RESPONSE", textValue("string", answer)]]),
        new Map(),
      );

      return "failure" in grade
        ? assert.fail("graded")
        : summaryOf(compiled, grade.result, noGraderFeedback);
    };
    assert.deepStrictEqual(graded("4.6"), {
      correct: true,
      feedback: { identifier: "correct", value: "Correct" },
      fullMarks: 1,
      kind: "graded",
      score: 1,
    });
    assert.deepStrictEqual(graded("4.7"), {
      correct: false,
      feedback: { identifier: "incorrect", value: "Incorrect" },
      fullMarks: 1,
      kind: "graded",
      score: 0,
    });

    const untyped = compileTimeBackItem(
      valued("", ""),
      rootOf,
      { sha256: "5".repeat(64) },
      graderHosts,
    );
    assert.isFalse(untyped.ok);

    const declared = JSON.stringify(
      valueLiterals(
        rootOf(
          itemXml(
            `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value base-type="float">0</qti-value></qti-default-value></qti-outcome-declaration>`,
            `<qti-set-outcome-value identifier="SCORE"><qti-value base-type="float">1</qti-value></qti-set-outcome-value>`,
          ),
        ),
      ),
    );
    assert.strictEqual(declared.split('"local":"qti-value"').length, 2);
    assert.strictEqual(declared.split('"local":"qti-base-value"').length, 2);

    const plain = rootOf(legacyItem);
    assert.strictEqual(
      valueLiterals(plain),
      plain,
      "an item with no value literal is shared whole",
    );
  });

  it("drop an ExternalApiScore's operands and declare its item's SCORE out of 1, its graders' scale", () => {
    const tree = timeBackTree(legacyItem, rootOf);
    const text = JSON.stringify(tree);
    assert.notInclude(text, "a prompt the grader reads");
    assert.include(text, '"local":"normal-maximum","namespace":"","value":"1"');
  });
});

describe("com.alpha-1edtech.ExternalApiScore", () => {
  it("demands its grader's answer with its URL, the outcome it sets and the item's response", () => {
    const item = timeBack(legacyItem);
    const demand = onlyDemand(item);
    assert.deepStrictEqual(
      { ...demand, place: 0 },
      {
        operands: [],
        operator: "test-grade-legacy",
        place: 0,
        result: { base: "float", cardinality: "single" },
        rubric: undefined,
        site: { definition: graderUrl, outcome: "SCORE", response: "RESPONSE" },
      },
    );
  });

  it.effect(
    "replies the item's SCORE out of its full marks, its grader's score held to the grader's scale, never the grader's own verdict",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "no score, both old thresholds and their neighbours on both scales, the scales' ends, and past 100",
          members: [undefined, 0, 0.69, 0.7, 0.85, 1, 1.5, 69, 69.99, 70, 85, 100, 100.5],
          oracle:
            "main's binding ruling 2026-11-29 (one reply rule: SCORE in points, the item's full marks, full credit); reading reply-summary",
          suite: "processing/alpha/timeback-external-api",
        },
        (score) => {
          const item = timeBack(legacyItem);
          const demand = onlyDemand(item);
          const reply = externalApiReply(
            score === undefined ? undefined : { outcomes: { SCORE: score } },
            demand,
          );
          const grade = gradedOnce(
            item,
            new Map([["RESPONSE", textValue("string", "an answer")]]),
            new Map([[demand.place, reply.answer]]),
          );
          const result = "failure" in grade ? grade : grade.result;
          /**
           * The score the rules read, held to the grader's scale, [0, 1]; the item is out of 1.
           */
          const read = Math.min(score ?? 0, 1);
          assert.strictEqual(result.kind, "done");
          assert.deepStrictEqual(timeBackSummary(item, result, new Map([[demand.place, reply]])), {
            correct: read >= 0.7,
            feedback: { identifier: "FEEDBACK", value: read >= 1 ? "correct" : "incorrect" },
            fullMarks: 1,
            kind: "graded",
            score: read,
          });
        },
      ),
  );

  it("sets a record outcome to a record of its score and feedback, and 0 alone where it gave none", () => {
    const item = timeBack(recordItem);
    const demand = onlyDemand(item);
    const reply = externalApiReply({ outcomes: { API_RESPONSE: 1, FEEDBACK: "Strong." } }, demand);
    const scored = summarised(item, new Map([[demand.place, reply.answer]]), replyFeedback(reply));
    assert.deepStrictEqual(
      scored.outcomes?.get("GENERATED_FEEDBACK"),
      textValue("string", "Strong."),
    );
    assert.deepStrictEqual(
      scored.summary.kind === "graded" ? scored.summary.correct : undefined,
      true,
    );

    const failed = externalApiReply(undefined, demand);
    const none = summarised(item, new Map([[demand.place, failed.answer]]), replyFeedback(failed));
    assert.deepStrictEqual(none.summary, {
      correct: false,
      feedback: { identifier: "incorrect", value: "Incorrect" },
      fullMarks: 1,
      kind: "graded",
      score: 0,
    });
  });

  it("grades a free-response grader's 75 as 75 of the item's 100, mastered at the old service's 70", () => {
    const item = timeBack(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
        `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></qti-set-outcome-value>`,
      ),
    );
    const demand = onlyDemand(item);
    const reply = frqGraderReply({ score: 75 }, demand);
    const grade = gradedOnce(
      item,
      new Map([["RESPONSE", textValue("string", "an essay")]]),
      new Map([[demand.place, reply.answer]]),
    );
    assert.deepStrictEqual(
      timeBackSummary(
        item,
        "failure" in grade ? grade : grade.result,
        new Map([[demand.place, reply]]),
      ),
      {
        correct: true,
        feedback: { identifier: "correct", value: "Correct" },
        fullMarks: 100,
        kind: "graded",
        score: 75,
      },
    );
  });

  it("compiles a multi-blank item whose rules read no blank, since its grader is posted every response", () => {
    const xml = `<qti-assessment-item xmlns="${ns}" identifier="blanks-graded" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE_BLANK_1" cardinality="single" base-type="string"/><qti-response-declaration identifier="RESPONSE_BLANK_2" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE_BLANK_1"/> and <qti-text-entry-interaction response-identifier="RESPONSE_BLANK_2"/></p></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${graderUrl}"/></qti-set-outcome-value></qti-response-processing></qti-assessment-item>`;
    const item = timeBack(xml);
    const grade = gradedOnce(
      item,
      new Map([
        ["RESPONSE_BLANK_1", textValue("string", "a")],
        ["RESPONSE_BLANK_2", textValue("string", "b")],
      ]),
      new Map(),
    );
    const summary = summaryOf(item, "failure" in grade ? grade : grade.result, noGraderFeedback);
    const [demand] = summary.kind === "pending" ? summary.demands : [];
    assert.deepStrictEqual(demand?.site, {
      definition: graderUrl,
      outcome: "SCORE",
      response: "RESPONSE_BLANK_1",
    });
  });

  it("is refused where its definition is no instance of the family", () => {
    const unknown = compiledFrom(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://grader.example/unregistered"/></qti-set-outcome-value>`,
      ),
    );
    assert.strictEqual(unknown.ok ? undefined : unknown.refusal.code, "unknown-operator");
    assert.strictEqual(unknown.ok ? undefined : refusalStatus(unknown.refusal.code), 501);
  });
});

describe("TimeBack's refusal status", () => {
  it("is 501 for an interaction the package does not model, valid QTI it does not grade", () => {
    const item = compileTimeBackItem(
      `<qti-assessment-item xmlns="${ns}" identifier="p" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="point"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-select-point-interaction response-identifier="RESPONSE"><img xmlns="http://www.w3.org/1999/xhtml" src="a.png" alt="a"/></qti-select-point-interaction></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-processing></qti-assessment-item>`,
      rootOf,
      { sha256: "6".repeat(64) },
      graderHosts,
    );
    assert.strictEqual(item.ok ? undefined : item.refusal.code, "unmodelled-interaction");
    assert.strictEqual(item.ok ? undefined : refusalStatus(item.refusal.code), 501);
  });
});

/**
 * The value a grader's reply hands in.
 *
 * @param reply - The reply.
 * @returns Its value, where it answers.
 */
const scoreOf = ({ answer }: GraderReply): Value | undefined =>
  answer.kind === "answered" ? answer.value : undefined;

/**
 * One reply of the arms' box: its body, the arm the service read it as, and its feedback text.
 */
interface Arm {
  readonly kind: GraderReply["kind"];
  readonly reply:
    | { readonly outcomes: Readonly<Record<string, boolean | number | string | null>> }
    | { readonly result: number }
    | undefined;
  readonly said: string | undefined;
}

/**
 * The replies the arms' box tries.
 */
const [firstArm, ...otherArms]: readonly Arm[] = [
  { kind: "scored", reply: { outcomes: { API: 0.5 } }, said: undefined },
  { kind: "scored", reply: { outcomes: { API: null, SCORE: 0 } }, said: undefined },
  { kind: "scored", reply: { outcomes: { score: "0.8" } }, said: undefined },
  { kind: "scored", reply: { outcomes: { API: false } }, said: undefined },
  { kind: "scored", reply: { outcomes: { API: 1, feedback: "Clear." } }, said: "Clear." },
  { kind: "scored", reply: { outcomes: { API: 1, FEEDBACK: "" } }, said: undefined },
  { kind: "unscored", reply: undefined, said: undefined },
  { kind: "unscored", reply: { outcomes: {} }, said: undefined },
  {
    kind: "unscored",
    reply: { outcomes: { API: null, feedback: "Clear." } },
    said: undefined,
  },
  { kind: "unscored", reply: { result: 1 }, said: undefined },
];

describe("the reply decoders", () => {
  const floatDemand: Demand = {
    operands: [],
    operator: "test",
    place: 7,
    result: { base: "float", cardinality: "single" },
    rubric: undefined,
    site: { definition: graderUrl, outcome: "API", response: "RESPONSE" },
  };
  const recordDemand: Demand = { ...floatDemand, result: { cardinality: "record" } };

  it.effect("answer 0 for every reply that holds no number for the score", (ctx) =>
    everyMember(
      ctx,
      {
        box: "no reply, JSON null, an object without outcomes, outcomes not an object, and a score that is null at the named outcome, SCORE and score",
        members: [
          undefined,
          null,
          {},
          { outcomes: [] },
          { outcomes: "1" },
          { outcomes: { API: null, SCORE: null, score: null } },
        ],
        oracle: "TimeBack's service: external-api-score.ts, a reply with no score is 0",
        suite: "processing/alpha/external-api-no-score",
      },
      (reply) => {
        const read = externalApiReply(reply, floatDemand);
        assert.deepStrictEqual(scoreOf(read), { base: "float", kind: "single", value: 0 });
        assert.strictEqual(read.kind, "unscored");
        assert.isUndefined(replyFeedback(read));
      },
    ),
  );

  it.effect(
    "tell a reply that carried a score from one that carried none, as the service told them",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "a score at the named outcome, at SCORE, at score, 0, a text, false, with and without feedback; and each way of carrying none",
          members: [firstArm ?? assert.fail("an arm"), ...otherArms],
          oracle:
            "TimeBack's service: external-api-score.ts, outcomes[outcome] ?? SCORE ?? score, not null",
          suite: "processing/alpha/external-api-arms",
        },
        ({ kind, reply, said }) => {
          const read = externalApiReply(reply, floatDemand);
          assert.strictEqual(read.kind, kind);
          assert.strictEqual(replyFeedback(read), said);
        },
      ),
  );

  it("read an ExternalApiScore reply as the service reads it", () => {
    assert.deepStrictEqual(
      scoreOf(externalApiReply({ outcomes: { API: 80, SCORE: 1 } }, floatDemand)),
      {
        base: "float",
        kind: "single",
        value: 1,
      },
    );
    assert.deepStrictEqual(
      scoreOf(externalApiReply({ outcomes: { API: null, score: 0.2 } }, floatDemand)),
      {
        base: "float",
        kind: "single",
        value: 0.2,
      },
    );

    const record = scoreOf(externalApiReply({ outcomes: { SCORE: 85 } }, recordDemand));
    assert.deepStrictEqual(
      record?.kind === "record"
        ? record.fields.map(({ name, value }) => [name, value.value])
        : undefined,
      [["SCORE", 1]],
    );
  });

  it("read the free-response grader's reply, its rationales one a line", () => {
    const record = scoreOf(
      frqGraderReply(
        { outcomes: [{ rationale: "a" }, {}, { rationale: "b" }], score: 72 },
        recordDemand,
      ),
    );
    const feedback =
      record?.kind === "record" ? record.fields.find(({ name }) => name === "feedback") : undefined;
    assert.deepStrictEqual<unknown>(feedback?.value, textValue("string", "a\n\nb"));
    assert.isUndefined(
      replyFeedback(frqGraderReply({ outcomes: [{}, { rationale: "" }], score: 72 }, floatDemand)),
      "rationales that join to no text are no feedback",
    );
    assert.deepStrictEqual(scoreOf(frqGraderReply({ score: "40" }, floatDemand)), {
      base: "float",
      kind: "single",
      value: 0,
    });
  });
});

describe("the class-keyed operators", () => {
  it("demand FRQGraderScore's answer for the item's first response", () => {
    const item = timeBack(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="100"/>`,
        `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"/></qti-set-outcome-value>`,
      ),
    );
    const demand = onlyDemand(item);
    assert.deepStrictEqual(demand.site, {
      definition: undefined,
      outcome: "SCORE",
      response: "RESPONSE",
    });
    assert.strictEqual(demand.operator, "com.alpha-1edtech.FRQGraderScore");
  });

  it("hand every attempt of an AsyncScore item off before any rule, wherever it stands", () => {
    const url = "https://grader.example/async";
    const item = timeBack(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="${url}"/></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
      ),
    );
    const demand = onlyDemand(item);
    assert.deepStrictEqual(demand, item.handoff);
    assert.strictEqual(demand.site.definition, url);
  });

  it("compare by AlgebraicEquivalence, and refuse a class that disagrees with a registered definition", () => {
    const item = timeBack(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-response-condition><qti-response-if><qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">3m+21</qti-base-value></qti-custom-operator><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
      ),
    );
    const right = gradedOnce(
      item,
      new Map([["RESPONSE", textValue("string", "3(m+7)")]]),
      new Map(),
    );
    if ("failure" in right) {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(summaryOf(item, right.result, noGraderFeedback), {
      correct: true,
      feedback: { identifier: "correct", value: "Correct" },
      fullMarks: 1,
      kind: "graded",
      score: 1,
    });

    const conflict = compiledFrom(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
        `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence" definition="tag:superbuilders.school,2026:qti/custom-operator/normalize-space"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-set-outcome-value>`,
      ),
    );
    assert.strictEqual(conflict.ok ? undefined : conflict.refusal.code, "unknown-operator");
  });
});

/**
 * SCORE out of 1, as an AlgebraicEquivalence item declares it.
 */
const scoreOutOfOne = `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`;

/**
 * SCORE 1 where a condition holds, else 0.
 *
 * @param condition - The condition.
 * @returns The rules.
 */
const oneWhere = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`;

/**
 * An AlgebraicEquivalence operator over some operands.
 *
 * @param operands - Its operands, as written.
 * @returns The operator.
 */
const equivalence = (operands: string): string =>
  `<qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence">${operands}</qti-custom-operator>`;

/**
 * The SCORE an item's grade leaves for a response.
 *
 * @param item - The item.
 * @param response - The response's value.
 * @returns SCORE.
 */
const scoreOfResponse = (item: CompiledItem, response: Value): number | undefined => {
  const grade = gradedOnce(item, new Map([["RESPONSE", response]]), new Map());
  if ("failure" in grade) {
    return assert.fail(`failed: ${grade.failure.kind}`);
  }

  const summary = summaryOf(item, grade.result, noGraderFeedback);

  return summary.kind === "graded" ? summary.score : undefined;
};

/**
 * The SCORE an item's grade leaves for an answer.
 *
 * @param item - The item.
 * @param answer - The response's text.
 * @returns SCORE.
 */
const scoreFor = (item: CompiledItem, answer: string): number | undefined =>
  scoreOfResponse(item, textValue("string", answer));

/**
 * The SCORE an item's grade leaves where its response is unanswered.
 *
 * @param item - The item.
 * @returns SCORE.
 */
const unansweredScore = (item: CompiledItem): number | undefined =>
  scoreOfResponse(item, nullOf({ base: "string", cardinality: "single" }));

/**
 * An item handed off to the grader at a definition (none where it writes none), a second AsyncScore
 * after it, compiled as TimeBack's service compiles it.
 *
 * @param definition - The first AsyncScore's definition, as written.
 * @param hosts - The grader hosts the service hands off to.
 * @returns The compiled item, or its refusal.
 */
const handingOff = (
  definition: Option.Option<string>,
  hosts: (host: string) => boolean,
): Checked<CompiledItem> =>
  compileTimeBackItem(
    itemXml(
      scoreOutOfOne,
      `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AsyncScore"${Option.match(definition, { onNone: () => "", onSome: (written) => ` definition="${written}"` })}/></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://grader.example/second"/></qti-set-outcome-value>`,
    ),
    rootOf,
    { sha256: "6".repeat(64) },
    hosts,
  );

/**
 * A SCORE declaration of the hand-off box: none, or one of a cardinality and a base type.
 */
const scoreDeclarations: Gen<
  Option.Option<{ readonly base: string; readonly cardinality: string }>
> = oneOf([
  constant(Option.none()),
  (source) =>
    Option.some({
      base: source.draw(element(["float", "integer", "string", "identifier", "boolean"])),
      cardinality: source.draw(element(["single", "multiple", "ordered"])),
    }),
]);

/**
 * A case of the grader-URL box: the first AsyncScore's definition, and whether the service hands
 * off to every host, so a refusal there is the URL's own, never the host list's.
 */
interface GraderCase {
  readonly definition: Option.Option<string>;
  readonly everyHost: boolean;
}

/**
 * A definition of the grader-URL box: none, an empty one, a text that is no URL, or a scheme,
 * credentials, a host, a port and a path.
 */
const graderDefinitions: Gen<Option.Option<string>> = oneOf([
  constant(Option.none()),
  constant(Option.some("")),
  constant(Option.some("no url")),
  (source) =>
    Option.some(
      [
        source.draw(element(["https", "HTTPS", "http"])),
        "://",
        source.draw(element(["", "user@"])),
        source.draw(
          element([
            "grader.example",
            "a.grader-host.example",
            "unlisted.example",
            "grader",
            "10.0.0.1",
            "127.1",
            "0x7f.0.0.1",
            "[::1]",
            "LocalHost",
            " grader.example",
          ]),
        ),
        source.draw(element(["", ":443", ":99999"])),
        source.draw(element(["/async", ""])),
      ].join(""),
    ),
]);

/**
 * Draw a case of the grader-URL box.
 */
const graderCases: Gen<GraderCase> = (source) => ({
  definition: source.draw(graderDefinitions),
  everyHost: source.draw(boolean),
});

/**
 * Whether a label is a decimal number, as the WHATWG URL parser writes each label of an IPv4
 * address.
 *
 * @param label - The label.
 * @returns Whether it is.
 */
const isDecimal = (label: string): boolean => label !== "" && Number.isSafeInteger(Number(label));

/**
 * Whether the old service handed an attempt off to a definition's grader, the rule read from its
 * grader-urls.ts apart from the code under test: the definition is a URL by the WHATWG parser
 * (which refuses a space in the host and a port past 65535, lower-cases the host and writes every
 * IPv4 spelling in decimal), https, with no credentials, its host no IP address (no IPv6 literal,
 * not every label a decimal), not localhost, of two labels or more, and one the service hands off
 * to.
 *
 * @param written - The definition, none where the operator writes none.
 * @param hosts - The hosts the service hands off to.
 * @returns Whether it is handed off.
 */
const handedOff = (written: Option.Option<string>, hosts: (host: string) => boolean): boolean => {
  const definition = Option.getOrElse(written, () => "");
  if (!URL.canParse(definition)) {
    return false;
  }

  const { hostname, password, protocol, username } = new URL(definition);

  return (
    protocol === "https:" &&
    username === "" &&
    password === "" &&
    !hostname.startsWith("[") &&
    !hostname.split(".").every(isDecimal) &&
    hostname !== "localhost" &&
    hostname.includes(".") &&
    hosts(hostname)
  );
};

describe("the old service's reading of its own operators", () => {
  it("drops AsyncScore's and FRQGraderScore's operands, which the old service never read", () => {
    const url = "https://grader.example/async";
    const asyncItem = timeBack(
      itemXml(
        scoreOutOfOne,
        `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="${url}"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-set-outcome-value>`,
      ),
    );
    assert.strictEqual(onlyDemand(asyncItem).site.definition, url);

    const frqItem = timeBack(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="100"/>`,
        `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.FRQGraderScore"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">a rubric</qti-base-value></qti-custom-operator></qti-set-outcome-value>`,
      ),
    );
    assert.strictEqual(onlyDemand(frqItem).operator, "com.alpha-1edtech.FRQGraderScore");
  });

  it("hands an AsyncScore item off to its first AsyncScore's grader, whatever else it holds", () => {
    const first = "https://grader.example/first";
    /**
     * Rules the core refuses (no SCORE above 0 is ever set: undeclared-scoring), a second grader,
     * and the hand-off unreachable: the old service handed off before it read any of them.
     */
    const xml = itemXml(
      `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
      `<qti-response-condition><qti-response-if><qti-is-null><qti-base-value base-type="string">x</qti-base-value></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="${first}"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-set-outcome-value></qti-response-if></qti-response-condition><qti-response-condition><qti-response-if><qti-not><qti-match><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="https://grader.example/second"/><qti-variable identifier="UNDECLARED"/></qti-match></qti-not><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
    );
    const item = timeBack(xml);
    const demand = onlyDemand(item);
    assert.deepStrictEqual(demand, item.handoff);
    assert.strictEqual(demand.site.definition, first);
    assert.strictEqual(demand.operator, "com.alpha-1edtech.AsyncScore");
  });

  it.effect("hands off whatever SCORE the item declares, or none", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "SCORE undeclared, or declared of each cardinality (single, multiple, ordered) and each base type (float, integer, string, identifier, boolean)",
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          generator: scoreDeclarations,
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "beyond-qti-2 async-score.ts `asyncScoreHandoff`: the old service handed off before it read any declaration, so every item holding an AsyncScore is handed off to its first AsyncScore's grader",
          },
          suite: "processing/alpha/timeback-handoff-declarations",
        },
        (declaration) =>
          Effect.sync(() => {
            const url = "https://grader.example/async";
            const rules = `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.AsyncScore" definition="${url}"/></qti-set-outcome-value>`;
            const declarations = Option.match(declaration, {
              onNone: () => "",
              onSome: ({ base, cardinality }) =>
                `<qti-outcome-declaration identifier="SCORE" cardinality="${cardinality}" base-type="${base}"/>`,
            });
            const demand = onlyDemand(timeBack(itemXml(declarations, rules)));
            assert.strictEqual(demand.site.definition, url);
          }),
      ),
    ),
  );

  it.effect(
    "refuses at compile each grader URL the old service refused before it handed off, and hands off to every other",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "no definition, an empty one, no URL, and every URL of a scheme (https, HTTPS, http), credentials or none, a host (two listed, one unlisted, one label, three IPv4 spellings, an IPv6 literal, localhost in capitals, a space before the name), no port, 443 or 99999, and /async or no path; each under the service's host list and under every host allowed",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"handed off" | "refused">(["handed off", "refused"]),
            generator: graderCases,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "beyond-qti-2 grader-urls.ts `graderUrlRefusal`, read through the WHATWG URL parser: refused where there is no URL, it is not https, or its host is an IP address, localhost or off the host list; and the odd forms no grader writes refused too (credentials, white space, one label); a refusal is a 422",
            },
            suite: "processing/alpha/timeback-grader-urls",
          },
          ({ definition, everyHost }, c) =>
            Effect.sync(() => {
              const hosts = everyHost ? () => true : graderHosts;
              const item = handingOff(definition, hosts);
              if (handedOff(definition, hosts)) {
                c.note("handed off");
                assert.strictEqual(
                  item.ok ? item.value.handoff?.site.definition : item.refusal.code,
                  Option.getOrElse(definition, () => assert.fail("a handed-off case writes a URL")),
                );
              } else {
                c.note("refused");
                assert.strictEqual(item.ok ? "compiled" : item.refusal.code, "attribute");
                assert.strictEqual(item.ok ? undefined : refusalStatus(item.refusal.code), 422);
              }
            }),
        ),
      ),
  );

  it("is false, never NULL, where an AlgebraicEquivalence operand is NULL", () => {
    const not = timeBack(
      itemXml(
        scoreOutOfOne,
        oneWhere(
          `<qti-not>${equivalence(`<qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">3m+21</qti-base-value>`)}</qti-not>`,
        ),
      ),
    );
    assert.strictEqual(
      unansweredScore(not),
      1,
      "unanswered: not equivalent, so its negation holds, as the old service graded it",
    );
    assert.strictEqual(scoreFor(not, "3(m+7)"), 0);
    assert.strictEqual(scoreFor(not, "3m+7"), 1);

    const plain = timeBack(
      itemXml(
        scoreOutOfOne,
        oneWhere(
          equivalence(
            `<qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">3m+21</qti-base-value>`,
          ),
        ),
      ),
    );
    assert.strictEqual(unansweredScore(plain), 0);
    assert.strictEqual(scoreFor(plain, "3(m+7)"), 1);

    const second = timeBack(
      itemXml(
        scoreOutOfOne,
        oneWhere(
          `<qti-not>${equivalence(`<qti-base-value base-type="string">3m+21</qti-base-value><qti-variable identifier="RESPONSE"/>`)}</qti-not>`,
        ),
      ),
    );
    assert.strictEqual(unansweredScore(second), 1);
    assert.strictEqual(scoreFor(second, "3(m+7)"), 0);
  });

  it("demands an outside grader inside an AlgebraicEquivalence operand once", () => {
    const item = timeBack(
      itemXml(
        scoreOutOfOne,
        oneWhere(
          equivalence(
            `<qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${graderUrl}"/><qti-base-value base-type="string">1</qti-base-value>`,
          ),
        ),
      ),
    );
    assert.strictEqual(onlyDemand(item).site.definition, graderUrl);
  });

  it("reads AlgebraicEquivalence's first two operands, and is false with fewer", () => {
    const three = timeBack(
      itemXml(
        scoreOutOfOne,
        oneWhere(
          equivalence(
            `<qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">x^2+2x+1</qti-base-value><qti-base-value base-type="string">ignored</qti-base-value>`,
          ),
        ),
      ),
    );
    assert.strictEqual(scoreFor(three, "(x+1)^2"), 1);
    assert.strictEqual(scoreFor(three, "ignored"), 0);

    const one = timeBack(
      itemXml(
        scoreOutOfOne,
        oneWhere(`<qti-not>${equivalence(`<qti-variable identifier="RESPONSE"/>`)}</qti-not>`),
      ),
    );
    assert.strictEqual(scoreFor(one, "x"), 1);
  });
});

/**
 * Three blanks, a point each, full marks declared 3, as AlphaTest's rewrite writes them; FEEDBACK
 * unset, and a working outcome only an author may see.
 *
 * @returns The item.
 */
const blanks = (): CompiledItem => {
  const parts = ["A", "B", "C"];
  const declarations = parts
    .map(
      (part) =>
        `<qti-response-declaration identifier="${part}" cardinality="single" base-type="string"><qti-correct-response><qti-value>${part.toLowerCase()}</qti-value></qti-correct-response></qti-response-declaration>`,
    )
    .join("");
  const entries = parts
    .map((part) => `<qti-text-entry-interaction response-identifier="${part}"/>`)
    .join(" ");
  const points = parts
    .map(
      (part) =>
        `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="${part}"/><qti-correct identifier="${part}"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
    )
    .join("");
  const item = compileTimeBackItem(
    `<qti-assessment-item xmlns="${ns}" identifier="blanks" title="T" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="3"/><qti-outcome-declaration identifier="KEY_WORK" cardinality="single" base-type="string" view="author tutor"/><qti-item-body><p>${entries}</p></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="KEY_WORK"><qti-correct identifier="A"/></qti-set-outcome-value>${points}</qti-response-processing></qti-assessment-item>`,
    rootOf,
    { sha256: "5".repeat(64) },
    graderHosts,
  );

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

describe("the summary of a grade", () => {
  it.effect(
    "is correct at full marks alone, its score SCORE in points, keys an author's work never shown",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every pattern of right and wrong over three one-point blanks",
          members: [0, 1, 2, 3, 4, 5, 6, 7],
          oracle:
            "main's score contract of 2026-11-29: score = SCORE, MAXSCORE = full marks, isCorrect = SCORE equals full marks",
          suite: "processing/summary/partial-credit",
        },
        (pattern) => {
          const item = blanks();
          const bits = [0, 1, 2].map((bit) => Math.floor(pattern / 2 ** bit) % 2 === 1);
          const values = new Map(
            ["A", "B", "C"].map((part, index) => [
              part,
              textValue("string", bits[index] === true ? part.toLowerCase() : "wrong"),
            ]),
          );
          const grade = gradedOnce(item, values, new Map());
          if ("failure" in grade || grade.result.kind !== "done") {
            return assert.fail("done");
          }

          const right = bits.filter(Boolean).length;
          assert.deepStrictEqual(summaryOf(item, grade.result, noGraderFeedback), {
            correct: right === 3,
            feedback:
              right === 3
                ? { identifier: "correct", value: "Correct" }
                : { identifier: "incorrect", value: "Incorrect" },
            fullMarks: 3,
            kind: "graded",
            score: right,
          });

          const shown = candidateOutcomes(item, grade.result);
          assert.isFalse(shown.has("KEY_WORK"));
          assert.deepStrictEqual(shown.get("MAXSCORE"), {
            base: "float",
            kind: "single",
            value: 3,
          });
        },
      ),
  );

  it("is correct at full credit, never by exact float equality", () => {
    const item = compileTimeBackItem(
      itemXml(
        `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="0.3"/>`,
        `<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-base-value base-type="float">0.1</qti-base-value><qti-base-value base-type="float">0.2</qti-base-value></qti-sum></qti-set-outcome-value>`,
      ),
      rootOf,
      { sha256: "7".repeat(64) },
      graderHosts,
    );
    const compiled = item.ok ? item.value : assert.fail(item.refusal.detail);
    const grade = gradedOnce(
      compiled,
      new Map([["RESPONSE", textValue("string", "an answer")]]),
      new Map(),
    );
    const summary = summaryOf(
      compiled,
      "failure" in grade ? grade : grade.result,
      noGraderFeedback,
    );
    assert.strictEqual(summary.kind === "graded" ? summary.correct : undefined, true);
  });

  it("answers each refusal with the old service's status", () => {
    assert.strictEqual(refusalStatus("unknown-operator"), 501);
    assert.strictEqual(refusalStatus("template-location"), 501);
    assert.strictEqual(refusalStatus("undeclared-scoring"), 422);
    assert.strictEqual(refusalStatus("attribute"), 422);
  });
});
