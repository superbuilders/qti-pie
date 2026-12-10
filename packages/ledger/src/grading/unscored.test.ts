/**
 * An essay whose every draw declined is terminal, unscored: no points, never a default 0, and its
 * completion finalizes with it; a draw still open waits; a mix of replies and declines scores from
 * the replies (metis main's ruling, 2026-11-28). The ledger states each place's fact from its rows
 * (`#ledger/grading/sitting-input.ts` pendingMemberOf: a reply answered, a place declined and never
 * replied declined, neither absent) and processing decides the result; the ledger stores
 * `AttemptUnscored` from that verdict alone (`#ledger/grading/params.ts` gradeParamsOf).
 *
 * The oracle is the ruling's table, apart from the code, over an essay of two `rubric-score` draws
 * scored as the best: both declined → unscored, processed and stored unscored, no credit; one
 * replied and one declined → done, SCORE the reply's; one declined and one open → pending. A mutant
 * ledger that reads no decline leaves the all-declined essay pending forever, and is killed.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { gradeAnswer, processingSeed } from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, ItemResult } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Effect, Schema } from "effect";
import { digestOf as gradeDigestOf, gradeParamsOf } from "#ledger/grading/params.ts";
import { digestOf, programCache } from "#ledger/grading/programs.ts";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import { pendingMemberOf, takeOf } from "#ledger/grading/sitting-input.ts";
import type { PendingRows } from "#ledger/grading/sitting-input.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import { rowsOf } from "#ledger/value-cells.ts";

/**
 * A document the suite's programs read that it does not hold: the suite's defect.
 */
class Unheld extends Schema.TaggedError<Unheld>()("Unheld", { path: Schema.String }) {}

/**
 * A draw of the essay: its `DRAW_n` record set to `rubric-score` over the response.
 *
 * @param n - The draw's number.
 * @returns Its rule.
 */
const draw = (n: number) =>
  `<qti-set-outcome-value identifier="DRAW_${String(n)}"><qti-custom-operator class="rubric-score" definition="${operatorTagPrefix}rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">RUBRIC</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">${String(n)}</qti-base-value></qti-custom-operator></qti-set-outcome-value>`;

/**
 * The essay: two draws, SCORE the best of them, against MAXSCORE 2.
 */
const itemSource = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="essay" title="Essay" adaptive="false" time-dependent="false">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>2</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="ext:criteria" view="scorer" id="RUBRIC"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing>${draw(1)}${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-max><qti-multiple><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-multiple></qti-max></qti-set-outcome-value></qti-response-processing>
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
  }));
});

/**
 * The essay's attempt as the completion read gives it, with no reply, decline or maximum yet.
 */
const attemptRows = Effect.map(
  rowsOf(new Map([["RESPONSE", textValue("string", "Gravity pulls it down.")]])),
  (cells): PendingRows => ({
    at: 10n,
    count: [],
    declines: [],
    demands: [],
    duration: 0n,
    ends: [],
    evaluations: [],
    feedbacks: [],
    inputDigest: new Uint8Array(32),
    maximums: [],
    multiple: cells.multiples,
    ordered: cells.ordereds,
    package: "package",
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
    const seed = processingSeed("seed", "package", "essay");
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

describe("an essay every draw of which declined", () => {
  it.effect("is unscored and final; a mix scores from its replies; an open draw waits", () =>
    Effect.gen(function* holds() {
      const item = yield* programs.item({ package: "package", path: "essay.xml" });
      const test = yield* programs.test(
        { package: "package", path: "test.xml" },
        new Map([["essay", item]]),
      );
      const base = yield* attemptRows;
      const waiting = yield* gradedOf(item, test, base);
      const demands =
        waiting.result.kind === "pending" ? waiting.result.demands : assert.fail("the essay waits");
      const [first, second] = demands.map(({ operator, place }) => ({
        definition: operator,
        maximum: 2,
        operator: BigInt(place),
      }));
      if (first === undefined || second === undefined) {
        return assert.fail("two draws demanded");
      }

      const rows = (over: Partial<PendingRows>): PendingRows => ({
        ...base,
        maximums: [first, second],
        ...over,
      });

      const unscored = yield* gradedOf(
        item,
        test,
        rows({ declines: declined(first.operator, second.operator) }),
      );
      assert.deepStrictEqual(
        verdictOf(unscored.result),
        { kind: "unscored" },
        "every draw declined",
      );

      const result =
        unscored.result.kind === "refused" ? assert.fail("the essay is admitted") : unscored.result;
      const stored = yield* gradeParamsOf([
        {
          duration: 0n,
          identifier: "essay",
          inputDigest: yield* gradeDigestOf({ sha256: "0".repeat(64) }),
          package: "package",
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
          processed: [{ completionStatus: "completed", package: "package", path: "essay.xml" }],
          unscored: [{ package: "package", path: "essay.xml" }],
        },
        "stored processed and unscored, with no credit",
      );

      const mixed = yield* gradedOf(
        item,
        test,
        rows({
          declines: declined(second.operator),
          evaluations: [{ evaluated: 1n, operator: first.operator, score: 1.5 }],
        }),
      );
      assert.deepStrictEqual(verdictOf(mixed.result), { kind: "done", score: 1.5 }, "a mix");

      const open = yield* gradedOf(item, test, rows({ declines: declined(first.operator) }));
      assert.deepStrictEqual(verdictOf(open.result), { kind: "pending" }, "an open draw");

      const mutant = yield* gradedOf(item, test, rows({ declines: [] }));
      assert.notDeepEqual(
        verdictOf(mutant.result),
        verdictOf(unscored.result),
        "the mutant that reads no decline leaves it pending, and is killed",
      );
    }),
  );
});
