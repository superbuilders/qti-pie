/**
 * An essay whose grading declined is terminal, unscored: no points, never a default 0, and its
 * completion finalizes with it; a grading still open waits; a reply scores by its rubric version
 * (metis main's ruling, 2026-11-28; the rubric design of 2026-12-09). The ledger states each
 * place's fact from its rows (`#ledger/grading/sitting-input.ts` pendingMemberOf: a reply answered,
 * a place declined and never replied declined, neither absent) and processing decides the result;
 * the ledger stores `AttemptUnscored` from that verdict alone (`#ledger/grading/params.ts`
 * gradeParamsOf).
 *
 * The oracle is the ruling's table, apart from the code, over an essay of one `rubric-score` call
 * against a rubric version of one criterion (ideas, top 2, weight 1): declined → unscored,
 * processed and stored unscored, no credit; a levels reply → done, SCORE its level times its
 * weight; a grader's zero-check → done, SCORE 0; neither → pending. A mutant ledger that reads no
 * decline leaves the declined essay pending forever, and is killed.
 *
 * @module
 */
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import { standInName } from "#ledger/test/package-name.ts";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { gradeAnswer, processingSeed, rubricsOf } from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, ItemResult } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Effect, Schema } from "effect";
import { digestOf as gradeDigestOf, gradeParamsOf } from "#ledger/grading/params.ts";
import { digestOf, programCache } from "#ledger/grading/programs.ts";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import { pendingMemberOf, takeOf } from "#ledger/grading/sitting-input.ts";
import type { PendingRows } from "#ledger/grading/sitting-input.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.schema.ts";
import { rowsOf } from "#ledger/value-cells.ts";

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN = standInName("package");

/**
 * A document the suite's programs read that it does not hold: the suite's defect.
 */
class Unheld extends Schema.TaggedError<Unheld>()("Unheld", { path: Schema.String }) {}

/**
 * The rubric version the essay is graded against: ideas, top 2, weight 1, its maximum 2.
 */
const rubrics = rubricsOf([
  {
    caps: [],
    combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
    criteria: [{ criterion: "ideas", top: 2 }],
    family: "essay",
    text: { body: "Judge the ideas and the conventions.", form: "criteria" },
    version: 1n,
  },
]);

/**
 * The essay: one call into GRADE, SCORE its score, against its normal-maximum, the rubric's 2.
 */
const itemSource = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="essay" title="Essay" adaptive="false" time-dependent="false">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/><qti-outcome-declaration identifier="GRADE" cardinality="record" view="author"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="GRADE"><qti-custom-operator class="rubric-score" definition="${operatorTagPrefix}rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">essay</qti-base-value><qti-base-value base-type="integer">1</qti-base-value><qti-null/></qti-custom-operator></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="GRADE"/></qti-field-value></qti-set-outcome-value></qti-response-processing>
</qti-assessment-item>`;

/**
 * The test: one individual part over the essay.
 */
const testSource = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="test" title="Test">
  <qti-test-part identifier="part" navigation-mode="linear" submission-mode="individual">
    <qti-assessment-section identifier="section" title="Section" visible="true">
      <qti-assessment-item-ref identifier="essay" href="essay.xml"/>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

/**
 * The programs, each element numbered as pantry numbers a stored document's nodes.
 */
const programs = programCache().over(({ path }: DocumentKey) => {
  const text = new Map([
    ["essay.xml", itemSource],
    ["test.xml", testSource],
  ]).get(path);
  if (text === undefined) {
    return Effect.die(new Unheld({ path }));
  }

  const bytes = new TextEncoder().encode(text);

  return Effect.map(Effect.orDie(readXml(bytes)), (document) => ({
    bytes,
    digest: digestOf(bytes),
    root: numbered(document.root),
    rubrics,
  }));
});

/**
 * The essay's attempt as the completion read gives it, with no reply or decline yet.
 */
const attemptRows = Effect.map(
  rowsOf(new Map([["RESPONSE", textValue("string", "Gravity pulls it down.")]])),
  (cells): PendingRows => ({
    at: 10n,
    count: { count: 0n },
    declines: [],
    demands: [],
    duration: 0n,
    ends: [],
    evaluations: [],
    feedbacks: [],
    inputDigest: new Uint8Array(32),
    levels: [],
    multiple: cells.multiples,
    ordered: cells.ordereds,
    package: STAND_IN,
    path: "essay.xml",
    pendingIn: [],
    prior: { tag: "first" },
    priorMultiple: [],
    priorOrdered: [],
    priorRecord: [],
    priorSingle: [],
    processing: { tag: "pending" },
    readAt: 10n,
    record: [],
    savedMultiple: [],
    savedOrdered: [],
    savedRecord: [],
    savedSingle: [],
    single: cells.singles,
    submission: { tag: "posted" },
  }),
);

/**
 * The attempt graded as a completion grades it, its places' facts as the rows state them.
 *
 * @param item - The essay.
 * @param test - The test.
 * @param rows - The attempt's rows.
 * @returns Its result.
 */
const gradedOf = (item: CompiledItem, test: CompiledTest, rows: PendingRows) =>
  Effect.gen(function* graded() {
    const seed = processingSeed("seed", nameHexOf(STAND_IN), "essay");
    const take = yield* takeOf(test, item, "essay", new Map(), seed);
    const built = yield* pendingMemberOf(
      item,
      { identifier: "essay", occurrence: 1n },
      take,
      seed,
      rows,
      { context: new Map(), test },
    );
    const grade = gradeAnswer({
      answered: { kind: "member", ref: "essay", test },
      context: new Map(),
      evaluations: built.evaluations,
      readAt: { microseconds: 10n },
      responses: built.responses,
      session: built.session,
    });

    return "failure" in grade ? assert.fail(grade.failure.kind) : grade;
  });

/**
 * The decline rows of places.
 *
 * @param operators - The places.
 * @returns Their decline rows.
 */
const declined = (...operators: bigint[]) => operators.map((operator) => ({ operator }));

/**
 * A result's kind and SCORE, as the ruling's table states them.
 *
 * @param result - The result.
 * @returns Its kind, and its SCORE where done.
 */
const verdictOf = (result: ItemResult | { readonly kind: "refused" }) => {
  if (result.kind !== "done") {
    return { kind: result.kind };
  }

  const score = result.outcomes.get("SCORE");

  return {
    kind: result.kind,
    score: score?.kind === "single" && score.base === "float" ? score.value : undefined,
  };
};

describe("an essay whose grading declined", () => {
  it.effect(
    "is unscored and final; a reply scores by its rubric version; an open grading waits",
    () =>
      Effect.gen(function* holds() {
        const item = yield* programs.item({ package: STAND_IN, path: "essay.xml" });
        const test = yield* programs.test(
          { package: STAND_IN, path: "test.xml" },
          new Map([["essay", item]]),
        );
        const base = yield* attemptRows;
        const waiting = yield* gradedOf(item, test, base);
        const [demand, ...more] =
          waiting.result.kind === "pending"
            ? waiting.result.demands
            : assert.fail("the essay waits");
        if (demand === undefined || more.length > 0) {
          return assert.fail("one grading demanded");
        }

        const operator = BigInt(demand.place);
        const rows = (over: Partial<PendingRows>): PendingRows => ({
          ...base,
          demands: [{ operator }],
          ...over,
        });

        const unscored = yield* gradedOf(item, test, rows({ declines: declined(operator) }));
        assert.deepStrictEqual(verdictOf(unscored.result), { kind: "unscored" }, "declined");

        const result =
          unscored.result.kind === "refused"
            ? assert.fail("the essay is admitted")
            : unscored.result;
        const stored = yield* gradeParamsOf([
          {
            duration: 0n,
            identifier: "essay",
            inputDigest: yield* gradeDigestOf({ sha256: "0".repeat(64) }),
            package: STAND_IN,
            path: "essay.xml",
            prior: { kind: "none" },
            readAt: 10n,
            result,
          },
        ]);
        assert.deepStrictEqual(
          { credits: stored.credits, processed: stored.processed, unscored: stored.unscored },
          {
            credits: [],
            processed: [{ completionStatus: "completed", package: STAND_IN, path: "essay.xml" }],
            unscored: [{ package: STAND_IN, path: "essay.xml" }],
          },
          "stored processed and unscored, with no credit",
        );

        const replied = yield* gradedOf(
          item,
          test,
          rows({
            evaluations: [{ evaluated: 1n, operator, reply: { tag: "levels" } }],
            levels: [{ criterion: "ideas", evaluated: 1n, level: 1n, operator }],
          }),
        );
        assert.deepStrictEqual(verdictOf(replied.result), { kind: "done", score: 1 }, "a reply");

        const checked = yield* gradedOf(
          item,
          test,
          rows({
            evaluations: [
              { evaluated: 1n, operator, reply: { check: "copied", tag: "zero-check" } },
            ],
          }),
        );
        assert.deepStrictEqual(
          verdictOf(checked.result),
          { kind: "done", score: 0 },
          "a zero-check",
        );

        const open = yield* gradedOf(item, test, rows({}));
        assert.deepStrictEqual(verdictOf(open.result), { kind: "pending" }, "an open grading");

        const mutant = yield* gradedOf(item, test, rows({ declines: [] }));
        assert.notDeepEqual(
          verdictOf(mutant.result),
          verdictOf(unscored.result),
          "the mutant that reads no decline leaves it pending, and is killed",
        );
      }),
  );
});
