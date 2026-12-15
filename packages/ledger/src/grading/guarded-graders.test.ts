/**
 * A pending attempt's answers in are found by grading to a fixed point over its stored demands
 * (`#ledger/grading/sitting-input.ts` answersInOf): a grade reaches a place only once the answers
 * it is guarded on are in, so a chain of `k` places each behind the last is answered whole in
 * `k + 1` gradings, never more, and every recorded reply is kept. NEON-T's witness (its
 * SUMMARY.md #2) is this shape at `k = 2`: one grading with no answer in demanded the first place
 * alone, so the second place's reply was dropped and the attempt waited forever.
 *
 * The grade is the test's model of a guarded chain, apart from the code: given the answers in, it
 * demands the first place of the chain that has none. Each demand is the real one a `rubric-score`
 * call makes (its operator, its rubric version), at the chain's place, so the ledger's reply rule
 * reads it as it reads any; every place has its demand stored and a reply recorded. A single
 * grading with no answer in keeps the first reply alone: the mutant the fixed point kills.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Source } from "@bjornpagen/testing/source";
import { searched } from "@bjornpagen/testing/vitest";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import * as gRun from "@bjornpagen/grizzle/run";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { gradeAnswer, processingSeed, rubricsOf } from "@qti-pie/processing";
import type { Demand } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Duration, Effect, Schema } from "effect";
import { digestOf, programCache } from "#ledger/grading/programs.ts";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import { answersInOf, pendingMemberOf, takeOf } from "#ledger/grading/sitting-input.ts";
import type { PendingRows } from "#ledger/grading/sitting-input.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.schema.ts";
import { rowsOf } from "#ledger/value-cells.ts";

/**
 * The essay's package, named as every package is, by the SHA-256 of its content (here of a fixed
 * text: the grader reads the name as a key and never the bytes it digests).
 */
const packageName = gRun.Sha256.ofBytes(new TextEncoder().encode("package"));

/**
 * A document the suite's programs read that it does not hold: the suite's defect.
 */
class Unheld extends Schema.TaggedError<Unheld>()("Unheld", { path: Schema.String }) {}

/**
 * The longest chain a case grades.
 */
const longest = 5;

/**
 * The rubric version the essay's grader judges against: ideas, top 2, weight 1.
 */
const rubrics = rubricsOf([
  {
    caps: [],
    combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
    criteria: [{ criterion: "ideas", top: 2 }],
    family: "essay",
    text: { body: "Judge the ideas.", form: "criteria" },
    version: 1n,
  },
]);

const itemSource = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="essay" title="Essay" adaptive="false" time-dependent="false">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/><qti-outcome-declaration identifier="GRADE" cardinality="record" view="author"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="GRADE"><qti-custom-operator class="rubric-score" definition="${operatorTagPrefix}rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">essay</qti-base-value><qti-base-value base-type="integer">1</qti-base-value><qti-null/></qti-custom-operator></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="GRADE"/></qti-field-value></qti-set-outcome-value></qti-response-processing>
</qti-assessment-item>`;

const testSource = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="test" title="Test"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="section" title="Section" visible="true"><qti-assessment-item-ref identifier="essay" href="essay.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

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
 * The attempt's rows with a stored demand and a recorded reply, its rubric's top level, at each
 * place given.
 *
 * @param places - The places.
 * @returns Its rows.
 */
const rowsAt = (places: readonly bigint[]) =>
  Effect.map(
    rowsOf(new Map([["RESPONSE", textValue("string", "Gravity pulls it down.")]])),
    (cells): PendingRows => ({
      at: 10n,
      count: { count: 0n },
      declines: [],
      demands: places.map((operator) => ({ operator })),
      duration: 0n,
      ends: [],
      evaluations: places.map((operator) => ({
        evaluated: 1n,
        operator,
        reply: { tag: "levels" },
      })),
      feedbacks: [],
      inputDigest: new Uint8Array(32),
      levels: places.map((operator) => ({
        criterion: "ideas",
        evaluated: 1n,
        level: 2n,
        operator,
      })),
      multiple: cells.multiples,
      ordered: cells.ordereds,
      package: packageName,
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
 * The demand the essay's one `rubric-score` call makes, as its grade makes it.
 */
const essayDemand = Effect.gen(function* demand() {
  const item = yield* programs.item({ package: packageName, path: "essay.xml" });
  const test = yield* programs.test(
    { package: packageName, path: "test.xml" },
    new Map([["essay", item]]),
  );
  const seed = processingSeed("seed", packageName.toHex(), "essay");
  const take = yield* takeOf(test, item, "essay", new Map(), seed);
  const built = yield* pendingMemberOf(
    item,
    { identifier: "essay", occurrence: 1n },
    take,
    seed,
    yield* rowsAt([]),
    { context: new Map(), test },
  );
  const essay = gradeAnswer({
    answered: { kind: "member", ref: "essay", test },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 10n },
    responses: built.responses,
    session: built.session,
  });
  const [found] =
    !("failure" in essay) && essay.result.kind === "pending" ? essay.result.demands : [];

  return found ?? assert.fail("the essay demands its grader");
});

/**
 * A chain of `k` places, each the essay's demand moved to its place, every place but the first
 * guarded on the one before it: the model grade demands the first place with no answer in, and
 * nothing once every place is answered.
 *
 * @param demand - The essay's demand.
 * @param k - The chain's length.
 * @returns Its places and its grade.
 */
const chainOf = (demand: Demand, k: number) => {
  const places = Array.from({ length: k }, (_, i) => demand.place + i);
  const demandsOf = (evaluations: ReadonlyMap<number, unknown>): readonly Demand[] => {
    const next = places.find((place) => !evaluations.has(place));

    return next === undefined ? [] : [{ ...demand, place: next }];
  };

  return { demandsOf, places } as const;
};

/**
 * A chain's length, 1 to {@link longest}.
 *
 * @param draw - The source.
 * @returns The length.
 */
const lengths = (draw: Source) => int(1, longest)(draw);

describe("a pending attempt's answers in", () => {
  it.effect(
    "keep every recorded reply of a chain of guarded places, in one grading more than the chain is long",
    (ctx) =>
      Effect.flatMap(essayDemand, (demand) =>
        searched(
          ctx,
          exhaust(
            {
              box: `every chain of 1 to ${String(longest)} places, each guarded on the one before it, every one replied`,
              caseHang: Duration.minutes(1),
              coverage: requiredInSpace<"a chain of one" | "a chain behind a guard">([
                "a chain of one",
                "a chain behind a guard",
              ]),
              generator: lengths,
              literal: (k) => `a chain of ${String(k)}`,
              oracle: {
                kind: "specification",
                name: "a guarded chain: a place is demanded once every place before it is answered",
              },
              suite: "ledger/guarded-graders",
            },
            (k, c) =>
              Effect.gen(function* holds() {
                c.note(k === 1 ? "a chain of one" : "a chain behind a guard");
                const { demandsOf, places } = chainOf(demand, k);
                const rows = yield* rowsAt(places.map(BigInt));
                let gradings = 0;
                const found = answersInOf(rows, (evaluations) => {
                  gradings += 1;

                  return demandsOf(evaluations);
                });
                assertThat(
                  found.evaluations.keys(),
                  setOf(places),
                  `a chain of ${String(k)}: every place answered`,
                );
                assert.isTrue(
                  [...found.evaluations.values()].every((answer) => answer.kind === "answered"),
                  `a chain of ${String(k)}: each place answered by its reply`,
                );
                assert.deepStrictEqual(
                  { gradings, passes: found.passes },
                  { gradings: k + 1, passes: k + 1 },
                  `a chain of ${String(k)}: answered whole in ${String(k + 1)} gradings`,
                );

                const single = answersInOf(rows, (evaluations) =>
                  evaluations.size === 0 ? demandsOf(evaluations) : [],
                );
                assertThat(
                  single.evaluations.keys(),
                  setOf(places.slice(0, 1)),
                  "one grading with no answer in keeps the first reply alone: the mutant the fixed point kills",
                );
              }),
          ),
        ),
      ),
  );
});
