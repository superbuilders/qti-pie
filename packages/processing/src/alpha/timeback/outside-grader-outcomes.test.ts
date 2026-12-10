/**
 * The TimeBack fallbacks for the outcomes an outside grader's answer reaches
 * (`outside-grader-outcomes.ts`), through TimeBack's whole path: an item written as XML, its
 * fallbacks applied, compiled, its grader's demand answered by the reply decoder as the host
 * answers it, graded and summarised. The items are synthetic look-alikes of TimeBack's AP essays
 * (no live grader URL, no stored item), each expectation the old service's (beyond-qti-2 0f3d7b96,
 * `external-api-score.ts`, `context.ts`'s `scoredBy`, `process.ts`'s `summarize`).
 */
import { noRubrics } from "#processing/rubric.ts";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { constant, element, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { externalApiReply } from "#processing/alpha/operators/grader-replies.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import { outsideGrader } from "#processing/alpha/operators/outside-graders.ts";
import {
  outsideGraderNullScore,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
} from "#processing/alpha/timeback/outside-grader-outcomes.ts";
import { timeBackSummary } from "#processing/alpha/timeback.ts";
import { timeBackTree } from "#processing/alpha/timeback/stored-tree.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorIn, definitionDigest, registered } from "#processing/registry.ts";
import type { Demand } from "#processing/run.ts";
import { summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { nullOf, textValue } from "#processing/value.ts";
import { qtiChildren } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A synthetic essay grader whose answer is a record, made up: no live endpoint appears here.
 */
const essayUrl = "https://grader.example/ap-essay";

/**
 * The registry, with the synthetic grader an instance of the outside-grader family.
 */
const lookup = customOperatorIn([
  ...registered,
  outsideGrader(definitionDigest(essayUrl), "test-ap-essay", { cardinality: "record" }),
]);

/**
 * An extended-text item's text: one string response `RESPONSE`, the declarations and rules given.
 *
 * @param declarations - Its outcome declarations.
 * @param rules - Its response processing's rules.
 * @returns The item's text.
 */
const itemXml = (declarations: string, rules: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="essay-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>${declarations}<qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing>${rules}</qti-response-processing></qti-assessment-item>`;

/**
 * The grader's operator, setting API_RESPONSE.
 */
const askGrader = `<qti-set-outcome-value identifier="API_RESPONSE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="${essayUrl}"/></qti-set-outcome-value>`;

/**
 * An AP essay as the first form writes it: the record's default a `qti-value` naming no field,
 * FEEDBACK_VISIBILITY's an identifier with no text, SCORE set to the record's field `score`, which
 * the grader's record never holds.
 */
const lowercaseItem = itemXml(
  `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record" base-type="string"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK_VISIBILITY" cardinality="single" base-type="identifier"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="GENERATED_FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="1.0"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
  `${askGrader}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="GENERATED_FEEDBACK"><qti-field-value field-identifier="feedback"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="FEEDBACK_VISIBILITY"><qti-base-value base-type="identifier">VISIBLE</qti-base-value></qti-set-outcome-value>`,
);

/**
 * An AP essay as the second form writes it: the record's default float field with no text,
 * SCORE's default no number at all, SCORE set to the record's field `SCORE` under a guard.
 */
const emptyFieldItem = itemXml(
  `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record" base-type="string"><qti-default-value><qti-value base-type="string" field-identifier="feedback"/><qti-value base-type="float" field-identifier="SCORE"/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="1.0"><qti-default-value><qti-value>(a) a prompt left in the default</qti-value></qti-default-value></qti-outcome-declaration>`,
  `${askGrader}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value>`,
);

/**
 * An AP essay as the third form writes it: SCORE set from `<qti-variable ... field="SCORE"/>` (no
 * QTI attribute) where the record is not NULL, FEEDBACK_VISIBILITY set in both branches.
 */
const fieldAttributeItem = itemXml(
  `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record" base-type="string"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK_VISIBILITY" cardinality="single" base-type="identifier"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="GENERATED_FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="1.0"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
  `${askGrader}<qti-response-condition><qti-response-if><qti-not><qti-is-null><qti-variable identifier="API_RESPONSE"/></qti-is-null></qti-not><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="API_RESPONSE" field="SCORE"/></qti-set-outcome-value><qti-set-outcome-value identifier="GENERATED_FEEDBACK"><qti-variable identifier="API_RESPONSE" field="feedback"/></qti-set-outcome-value><qti-set-outcome-value identifier="FEEDBACK_VISIBILITY"><qti-base-value base-type="identifier">VISIBLE</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="FEEDBACK_VISIBILITY"><qti-base-value base-type="identifier">VISIBLE</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
);

/**
 * A compile's outcome: the item, or the refusal's code.
 */
type Compiled =
  | { readonly item: CompiledItem; readonly kind: "compiled" }
  | { readonly code: string; readonly kind: "refused" };

/**
 * Compile an item over the registry and the synthetic grader, after a tree function.
 *
 * @param xml - The item's text.
 * @param tree - The text's tree: as TimeBack's entry reads it, or as the core reads it, with or
 *   without one fallback.
 * @returns The compiled item, or the refusal's code.
 */
const compiled = (xml: string, tree: (xml: string) => XmlElement): Compiled => {
  const item = compileItemOver(
    tree(xml),
    { sha256: "5".repeat(64) },
    operatorTable,
    lookup,
    noRubrics,
  );

  return item.ok
    ? { item: item.value, kind: "compiled" }
    : { code: item.refusal.code, kind: "refused" };
};

/**
 * The code a compile was refused with; none where it compiled.
 *
 * @param outcome - The compile's outcome.
 * @returns The code.
 */
const refusalOf = (outcome: Compiled): string | undefined =>
  outcome.kind === "refused" ? outcome.code : undefined;

/**
 * The body of a grader's 2xx reply as JSON parses it, or none.
 */
type GraderBody =
  | { readonly outcomes: Readonly<Record<string, number | string | null>> }
  | undefined;

/**
 * The reply summary TimeBack's service gives an answer to an item: its one demand answered by the
 * grader's reply as the decoder reads it, graded, summarised by `timeBackSummary`; or the failure.
 *
 * @param item - The item.
 * @param reply - The grader's parsed 2xx body, or `undefined` for no reply.
 * @returns The summary, or the failure's kind.
 */
const replied = (item: CompiledItem, reply: GraderBody): Summary | string => {
  const responses = new Map([["RESPONSE", textValue("string", "an essay")]]);
  const first = gradedOnce(item, responses, new Map());
  if ("failure" in first || first.result.kind !== "pending") {
    return assert.fail("the grader is demanded first");
  }

  const demand: Demand = first.result.demands[0] ?? assert.fail("one demand");
  const read: GraderReply = externalApiReply(reply, demand);
  const grade = gradedOnce(item, responses, new Map([[demand.place, read.answer]]));
  if ("failure" in grade) {
    return grade.failure.kind;
  }

  return timeBackSummary(item, grade.result, new Map([[demand.place, read]]));
};

/**
 * The reply TimeBack's service gives, by the one reply rule (main's binding ruling of 2026-11-29):
 * the item's SCORE, the grader's score held to its scale of 1, out of the item's 1, correct at full
 * credit, the grader's own text as feedback, else Correct or Incorrect.
 *
 * @param score - The grader's score, none where it gave none.
 * @param feedback - The grader's text, none where it wrote none.
 * @returns The summary.
 */
const oneRuleSummary = (score: number | undefined, feedback: string | undefined): Summary => {
  const read = Math.min(Math.max(score ?? 0, 0), 1);
  /**
   * Mastered at the old service's passing mark, which outside-grader-mastery declares: 0.7 of 1.
   */
  const correct = read >= 0.7;

  return {
    correct,
    feedback: {
      identifier: correct ? "correct" : "incorrect",
      value: feedback ?? (correct ? "Correct" : "Incorrect"),
    },
    fullMarks: 1,
    kind: "graded",
    score: read,
  };
};

/**
 * One answer of the box: the grader's reply, and the score and feedback the old service read in it.
 */
interface Answer {
  readonly feedback: string | undefined;
  readonly reply: GraderBody;
  readonly score: number | undefined;
}

/**
 * The grader's answers the box tries on each form.
 */
const answers: readonly Answer[] = [
  { feedback: undefined, reply: undefined, score: undefined },
  { feedback: undefined, reply: { outcomes: { API_RESPONSE: null } }, score: undefined },
  { feedback: undefined, reply: { outcomes: { API_RESPONSE: 0 } }, score: 0 },
  { feedback: undefined, reply: { outcomes: { API_RESPONSE: 0.69 } }, score: 0.69 },
  { feedback: undefined, reply: { outcomes: { API_RESPONSE: 0.7 } }, score: 0.7 },
  { feedback: undefined, reply: { outcomes: { SCORE: 1 } }, score: 1 },
  { feedback: undefined, reply: { outcomes: { score: 0.8 } }, score: 0.8 },
  {
    feedback: "Cite the passage.",
    reply: { outcomes: { API_RESPONSE: 0.5, feedback: "Cite the passage." } },
    score: 0.5,
  },
];

/**
 * A grader's scores out of 100, which the forms that leave SCORE NULL or a record take as the old
 * service took them: its verdict stands, whatever SCORE's maximum.
 */
const hundreds: readonly Answer[] = [69, 70, 85, 100].map((score) => ({
  feedback: undefined,
  reply: { outcomes: { API_RESPONSE: score } },
  score,
}));

/**
 * Every form under every answer it takes as the old service did.
 */
const formCases: readonly (Answer & { readonly xml: string })[] = [
  ...[lowercaseItem, fieldAttributeItem].flatMap((xml) =>
    [...answers, ...hundreds].map((answer) => ({ ...answer, xml })),
  ),
  ...answers.map((answer) => ({ ...answer, xml: emptyFieldItem })),
];

describe("TimeBack's AP essays, through the outside-grader outcome fallbacks", () => {
  it("are refused, or fail on every answer, without them", () => {
    assert.strictEqual(refusalOf(compiled(lowercaseItem, rootOf)), "attribute");
    assert.strictEqual(refusalOf(compiled(emptyFieldItem, rootOf)), "attribute");
    assert.strictEqual(refusalOf(compiled(fieldAttributeItem, rootOf)), "attribute");

    const nullScoreOnly = compiled(lowercaseItem, (text) =>
      outsideGraderUnreadDefault(rootOf(text)),
    );
    assert.strictEqual(
      nullScoreOnly.kind === "compiled"
        ? replied(nullScoreOnly.item, { outcomes: { API_RESPONSE: 0.8 } })
        : nullScoreOnly.code,
      "score-bound",
    );
  });

  it.effect("reply by the one reply rule, whatever the grader answers", (ctx) =>
    everyMember(
      ctx,
      {
        box: "each form × no reply, no score, both sides of 0.7, the scale's ends, a score under SCORE and under score, feedback, and (where SCORE is left NULL) scores out of 100",
        members: [formCases[0] ?? assert.fail("a case"), ...formCases.slice(1)],
        oracle:
          "main's binding ruling 2026-11-29 (reading reply-summary); the grader's reply read as beyond-qti-2 0f3d7b96's external-api-score.ts read it",
        suite: "processing/alpha/timeback-ap-essays",
      },
      ({ feedback, reply, score, xml }) => {
        const item = compiled(xml, (text) => timeBackTree(text, rootOf));
        assert.deepStrictEqual(
          item.kind === "compiled" ? replied(item.item, reply) : item.code,
          oneRuleSummary(score, feedback),
        );
      },
    ),
  );
});

/**
 * A SCORE declaration of the null-score box: none, or one of a cardinality (empty for none written)
 * and a base type.
 */
const scoreDeclarations: Gen<
  Option.Option<{ readonly base: string; readonly cardinality: string }>
> = oneOf([
  constant(Option.none()),
  (source) =>
    Option.some({
      base: source.draw(
        element(["float", "integer", "string", "identifier", "boolean", "duration"]),
      ),
      cardinality: source.draw(element(["", "single", "multiple", "ordered"])),
    }),
]);

/**
 * An item with no outside grader, its defaults and rules like the essays'.
 */
const noGraderItem = itemXml(
  `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
  `<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value>`,
);

/**
 * The identifiers of the outcome declarations of a tree that keep a default.
 *
 * @param root - The item.
 * @returns Them.
 */
const defaulted = (root: XmlElement): readonly string[] =>
  qtiChildren(root)
    .filter(
      (child) =>
        child.local === "qti-outcome-declaration" &&
        qtiChildren(child).some((inner) => inner.local === "qti-default-value"),
    )
    .map(
      (declaration) =>
        declaration.attributes.find((each) => each.local === "identifier")?.value ?? "",
    );

describe("outside-grader-unread-default", () => {
  it("keeps a default a rule may read by any attribute, or that an earlier exit leaves standing", () => {
    const xml = itemXml(
      `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="LIMIT" cardinality="single" base-type="float"><qti-default-value><qti-value>0.7</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="string"><qti-default-value><qti-value>Answer the prompt.</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
      `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-exit-response/></qti-response-if></qti-response-condition>${askGrader}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="string">graded</qti-base-value></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-equal tolerance-mode="absolute" tolerance="LIMIT"><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-equal><qti-set-outcome-value identifier="LIMIT"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="LIMIT"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
    );
    assert.deepStrictEqual(defaulted(outsideGraderUnreadDefault(rootOf(xml))), [
      "API_RESPONSE",
      "LIMIT",
      "FEEDBACK",
      "SCORE",
    ]);

    const noExit = xml.replace(
      `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-exit-response/></qti-response-if></qti-response-condition>`,
      "",
    );
    assert.notStrictEqual(noExit, xml);
    assert.deepStrictEqual(defaulted(outsideGraderUnreadDefault(rootOf(noExit))), ["LIMIT"]);
  });

  it("drops only the defaults no grade reads", () => {
    const xml = itemXml(
      `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="EARLY" cardinality="single" base-type="float"><qti-default-value><qti-value>2</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DEFAULTED" cardinality="single" base-type="float"><qti-default-value><qti-value>3</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="HALF" cardinality="single" base-type="float"><qti-default-value><qti-value>4</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
      `<qti-set-outcome-value identifier="SCORE"><qti-variable identifier="EARLY"/></qti-set-outcome-value>${askGrader}<qti-set-outcome-value identifier="EARLY"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="DEFAULTED"><qti-default identifier="DEFAULTED"/></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-set-outcome-value identifier="HALF"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition><qti-set-outcome-value identifier="MAXSCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value>`,
    );
    assert.deepStrictEqual(defaulted(outsideGraderUnreadDefault(rootOf(xml))), [
      "EARLY",
      "DEFAULTED",
      "HALF",
      "MAXSCORE",
    ]);
    assert.strictEqual(
      outsideGraderUnreadDefault(rootOf(noGraderItem)).children.length,
      rootOf(noGraderItem).children.length,
    );
    assert.deepStrictEqual(defaulted(outsideGraderUnreadDefault(rootOf(noGraderItem))), ["SCORE"]);
  });
});

describe("outside-grader-record-field", () => {
  it("reads the whole record where the old service did, NULL only where a single outcome is set straight to it", () => {
    const xml = itemXml(
      `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/><qti-outcome-declaration identifier="COPY" cardinality="record"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
      `${askGrader}<qti-set-outcome-value identifier="COPY"><qti-variable identifier="API_RESPONSE" field="SCORE"/></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-variable identifier="API_RESPONSE" field="SCORE"/></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="API_RESPONSE" field="score"/></qti-is-null><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="string">Grader failed</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="string">Graded</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`,
    );
    const outcome = compiled(xml, (text) => timeBackTree(text, rootOf));
    const item = outcome.kind === "compiled" ? outcome.item : assert.fail(outcome.code);
    const responses = new Map([["RESPONSE", textValue("string", "an essay")]]);
    const first = gradedOnce(item, responses, new Map());
    if ("failure" in first || first.result.kind !== "pending") {
      return assert.fail("the grader is demanded first");
    }

    const demand: Demand = first.result.demands[0] ?? assert.fail("one demand");
    const read = externalApiReply({ outcomes: { API_RESPONSE: 0.9 } }, demand);
    const grade = gradedOnce(item, responses, new Map([[demand.place, read.answer]]));
    if ("failure" in grade || grade.result.kind !== "done") {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(
      grade.result.outcomes.get("COPY"),
      grade.result.outcomes.get("API_RESPONSE"),
    );
    assert.deepStrictEqual(grade.result.outcomes.get("FEEDBACK"), textValue("string", "Graded"));
    assert.deepStrictEqual(timeBackSummary(item, grade.result, new Map([[demand.place, read]])), {
      correct: true,
      feedback: { identifier: "FEEDBACK", value: "Graded" },
      fullMarks: 1,
      kind: "graded",
      score: 0.9,
    });
  });
});

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * The declarations of an essay whose grader's record SCORE is read from by `field`.
 */
const essayDeclarations = `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;

/**
 * SCORE set from the grader's record by `field`.
 */
const scoreByField = `<qti-set-outcome-value identifier="SCORE"><qti-variable identifier="API_RESPONSE" field="SCORE"/></qti-set-outcome-value>`;

/**
 * A rule ending the processing where the response is NULL.
 */
const exitWhenEmpty = `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-exit-response/></qti-response-if></qti-response-condition>`;

/**
 * The exits the box tries, each under no score, both sides of 0.7, and 85.
 */
const [firstExit, ...otherExits] = [
  `${askGrader}${scoreByField}<qti-exit-response/>`,
  `${askGrader}${scoreByField}<qti-response-condition><qti-response-if><qti-not><qti-is-null><qti-variable identifier="API_RESPONSE"/></qti-is-null></qti-not><qti-exit-response/></qti-response-if></qti-response-condition>`,
  `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="SCORE"/></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>${askGrader}${scoreByField}`,
  `${askGrader}${scoreByField}<qti-response-processing-fragment><qti-exit-response/></qti-response-processing-fragment>`,
  `${askGrader}${scoreByField}<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null><qti-exit-response/></qti-response-if><qti-response-else><qti-response-processing-fragment><qti-exit-response/></qti-response-processing-fragment></qti-response-else></qti-response-condition>`,
].flatMap((rules) => [undefined, 0.69, 0.7, 85].map((score) => ({ rules, score })));

describe("outside-grader-null-score and outside-grader-record-field on every path", () => {
  it.effect("reply by the one reply rule where the processing exits after SCORE is set", (ctx) =>
    everyMember(
      ctx,
      {
        box: "an exit last, inside a condition, after an authored NULL-to-0 rule, and inside a fragment (at the top and in a branch) × no score, both sides of 0.7, and 85",
        members: [firstExit ?? assert.fail("a case"), ...otherExits],
        oracle:
          "beyond-qti-2 0f3d7b96: process.ts summarize runs whichever way the processing ends",
        suite: "processing/alpha/timeback-ap-essay-exits",
      },
      ({ rules, score }) => {
        const outcome = compiled(itemXml(essayDeclarations, rules), (text) =>
          timeBackTree(text, rootOf),
        );
        assert.deepStrictEqual(
          outcome.kind === "compiled"
            ? replied(
                outcome.item,
                score === undefined ? undefined : { outcomes: { API_RESPONSE: score } },
              )
            : outcome.code,
          oneRuleSummary(score, noGraderFeedback),
        );
      },
    ),
  );

  it("compiles an item a later rule of which reads the outcome a field read sets, the read written as QTI's field value (content rule grader-points)", () => {
    const xml = itemXml(
      essayDeclarations,
      `${askGrader}${scoreByField}<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="SCORE"/></qti-is-null><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="string">No score</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
    );
    assert.isUndefined(refusalOf(compiled(xml, (text) => timeBackTree(text, rootOf))));
  });

  it("sets SCORE to 0 before an exit only once its response is read", () => {
    const xml = itemXml(essayDeclarations, `${exitWhenEmpty}${askGrader}${scoreByField}`);
    const outcome = compiled(xml, (text) => timeBackTree(text, rootOf));
    const item = outcome.kind === "compiled" ? outcome.item : assert.fail(outcome.code);
    const empty = gradedOnce(
      item,
      new Map([["RESPONSE", nullOf({ base: "string", cardinality: "single" })]]),
      new Map(),
    );
    if ("failure" in empty || empty.result.kind !== "done") {
      return assert.fail("an unanswered essay ends before its grader");
    }

    assert.deepStrictEqual(summaryOf(item, empty.result, noGraderFeedback), {
      correct: false,
      feedback: { identifier: "incorrect", value: "Incorrect" },
      fullMarks: 1,
      kind: "graded",
      score: 0,
    });
  });

  it.effect(
    "adds its rule to an item whose SCORE is a single number, and none to any other",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "SCORE undeclared, or declared with no cardinality or each of single, multiple and ordered, and each base type of float, integer, string, identifier, boolean and duration",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"added" | "left">(["added", "left"]),
            generator: scoreDeclarations,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "reading census-retired-timeback-fallbacks (outside-grader-null-score): the rule is added only where SCORE is declared a single float or integer, a declaration with no cardinality single (QTI 3.0.1 outcome declaration, cardinality single by default)",
            },
            suite: "processing/alpha/timeback-null-score-declarations",
          },
          (declaration, c) =>
            Effect.sync(() => {
              const root = rootOf(
                itemXml(
                  `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/>${Option.match(
                    declaration,
                    {
                      onNone: () => "",
                      onSome: ({ base, cardinality }) =>
                        `<qti-outcome-declaration identifier="SCORE"${cardinality === "" ? "" : ` cardinality="${cardinality}"`} base-type="${base}"/>`,
                    },
                  )}`,
                  askGrader,
                ),
              );
              const numberScore = Option.exists(
                declaration,
                ({ base, cardinality }) =>
                  (cardinality === "" || cardinality === "single") &&
                  (base === "float" || base === "integer"),
              );
              c.note(numberScore ? "added" : "left");
              assert.strictEqual(outsideGraderNullScore(root) === root, !numberScore);
            }),
        ),
      ),
  );
});

describe("outside-grader-unread-default and a later qti-default", () => {
  it("keeps the default a rule after the set reads", () => {
    const xml = itemXml(
      `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/><qti-outcome-declaration identifier="LATER" cardinality="single" base-type="float"><qti-default-value><qti-value>0.5</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
      `${askGrader}<qti-set-outcome-value identifier="LATER"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-default identifier="LATER"/></qti-set-outcome-value>`,
    );
    assert.deepStrictEqual(defaulted(outsideGraderUnreadDefault(rootOf(xml))), ["LATER"]);
  });
});

/**
 * Hold that the outside grader's fallbacks read an item once: applied to TimeBack's tree of it,
 * which they have already read, they change nothing.
 *
 * @param xml - The item.
 * @param form - Its form, for the failure's message.
 */
const appliedOnce = (xml: string, form: string): void => {
  const once = timeBackTree(xml, rootOf);
  assert.deepStrictEqual(
    outsideGraderNullScore(outsideGraderUnreadDefault(outsideGraderRecordField(once))),
    once,
    form,
  );
};

describe("the outside grader's fallbacks", () => {
  it("read an item once: a second application changes nothing", () => {
    appliedOnce(lowercaseItem, "the first form, SCORE set to the field `score`");
    appliedOnce(emptyFieldItem, "the second form, its defaults empty");
    appliedOnce(fieldAttributeItem, "the third form, SCORE read by a `field` attribute");
  });
});

describe("outside-grader-null-score and outside-grader-record-field", () => {
  it("leave an item no outside grader scores as it is", () => {
    const root = rootOf(noGraderItem);
    assert.strictEqual(outsideGraderNullScore(root), root);
    assert.strictEqual(outsideGraderRecordField(root), root);
  });

  it("place what they add past the document's last place, MathML's among them, each place once", () => {
    const root = rootOf(
      fieldAttributeItem.replace(
        "</qti-assessment-item>",
        `<qti-modal-feedback outcome-identifier="FEEDBACK_VISIBILITY" identifier="VISIBLE" show-hide="show"><math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mn>1</mn><mo>+</mo><mn>1</mn></mrow></math></qti-modal-feedback></qti-assessment-item>`,
      ),
    );
    const places = (tree: XmlElement): readonly number[] => [
      tree.start,
      ...tree.children.flatMap((child) => (child.kind === "element" ? places(child) : [])),
    ];
    const before = places(root).reduce((last, place) => Math.max(last, place));
    const after = places(
      outsideGraderNullScore(outsideGraderUnreadDefault(outsideGraderRecordField(root))),
    );
    assert.strictEqual(new Set(after).size, after.length);
    assertThat(
      after.filter((place) => place > before),
      multisetOf([1, 2, 3, 4, 5, 6].map((step) => before + step)),
    );
  });
});
