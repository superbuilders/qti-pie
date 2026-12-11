/**
 * A part's end is graded in the write that stores it (`#ledger/grading/end.ts` endParamsOf), and
 * the test's outcome processing runs once, at the sitting's end, its last part's (QTI 3.0.1
 * §5.159.5: a simultaneous part's responses "are all submitted together at the end of the
 * testPart"; §5.102: outcome processing "happens after any (item level) response processing
 * triggered by the submission", "Run after the end").
 *
 * The oracle is that statement and `match_correct`'s, apart from the code, over a test of two
 * simultaneous parts, `p1` holding `q1` and `p2` holding `q2`, each a choice whose correct response
 * is `A`, scored by `match_correct` (SCORE 1 where the response matches, else 0, a NULL response
 * matching nothing), the test's `TOTAL` the sum of its members' SCOREs. For every pair of what the
 * candidate left in each member (`A` saved, `B` saved, nothing saved), the end of `p1` alone reads
 * one end, `p1`'s, grades `q1` alone on its save or its defaults, and runs no outcome processing;
 * the forced end through `p2` reads one end a part, grades both, and runs it once, `TOTAL` the
 * count of members left at `A`.
 *
 * @module
 */
import { standInName } from "#ledger/test/package-name.ts";
import { noRubrics } from "@qti-pie/processing";
import type { Source } from "@bjornpagen/testing/source";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { numbered } from "@qti-pie/processing/testing.ts";
import { single, textValue } from "@qti-pie/processing/value.ts";
import { Duration, Effect, Schema } from "effect";
import { endParamsOf } from "#ledger/grading/end.ts";
import { digestOf, programCache } from "#ledger/grading/programs.ts";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import type { SubmitRows } from "#ledger/grading/sitting-input.ts";
import { toSittingKey } from "#ledger/keys.ts";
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
 * A choice whose correct response is `A`, scored by `match_correct`.
 *
 * @param identifier - The item's identifier.
 * @returns Its document.
 */
const itemSource = (identifier: string) =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="Choice" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>
  <qti-item-body>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="A">A</qti-simple-choice>
      <qti-simple-choice identifier="B">B</qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>`;

/**
 * The test: two simultaneous parts, `p1` over `q1` and `p2` over `q2`, its `TOTAL` the sum of its
 * members' SCOREs.
 */
const testSource = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="test" title="Test">
  <qti-outcome-declaration identifier="TOTAL" cardinality="single" base-type="float"/>
  <qti-test-part identifier="p1" navigation-mode="nonlinear" submission-mode="simultaneous">
    <qti-assessment-section identifier="s1" title="One" visible="true">
      <qti-assessment-item-ref identifier="q1" href="q1.xml"/>
    </qti-assessment-section>
  </qti-test-part>
  <qti-test-part identifier="p2" navigation-mode="nonlinear" submission-mode="simultaneous">
    <qti-assessment-section identifier="s2" title="Two" visible="true">
      <qti-assessment-item-ref identifier="q2" href="q2.xml"/>
    </qti-assessment-section>
  </qti-test-part>
  <qti-outcome-processing>
    <qti-set-outcome-value identifier="TOTAL"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value>
  </qti-outcome-processing>
</qti-assessment-test>`;

/**
 * The documents by path.
 */
const sources: ReadonlyMap<string, string> = new Map([
  ["q1.xml", itemSource("q1")],
  ["q2.xml", itemSource("q2")],
  ["test.xml", testSource],
]);

/**
 * The programs, each element numbered as pantry numbers a stored document's nodes.
 */
const programs = programCache().over(({ path }: DocumentKey) => {
  const text = sources.get(path);
  if (text === undefined) {
    return Effect.die(new Unheld({ path }));
  }

  const bytes = new TextEncoder().encode(text);

  return Effect.map(Effect.orDie(readXml(bytes)), (document) => ({
    bytes,
    digest: digestOf(bytes),
    root: numbered(document.root),
    rubrics: noRubrics,
  }));
});

/**
 * What the candidate left in a member: a save of `A`, a save of `B`, or nothing saved.
 */
type Left = "A" | "B" | "unsaved";

/**
 * A case: what each member holds, and whether the end is `p1`'s alone or the forced end through
 * `p2`.
 */
interface Case {
  readonly forced: boolean;
  readonly q1: Left;
  readonly q2: Left;
}

/**
 * The situations a case reaches.
 */
type Situation = "part's end" | "sitting's end" | "right" | "wrong" | "unsaved";

/**
 * Every case: every pair of what the members hold, under either end.
 */
const cases = (source: Source): Case => ({
  forced: boolean(source),
  q1: element<Left>(["unsaved", "A", "B"])(source),
  q2: element<Left>(["unsaved", "A", "B"])(source),
});

/**
 * The parts by place: `p1` at 1, `p2` at 2.
 */
const parts = [
  { part: "p1", start: 1n },
  { part: "p2", start: 2n },
] as const;

/**
 * The end's read of a sitting both of whose members were presented and neither attempted, each
 * holding what the case left in it.
 *
 * @param each - The case.
 * @returns The read's row.
 */
const rowsOfCase = (each: Case) =>
  Effect.gen(function* rowsFor() {
    const saves: SubmitRows["saves"][number][] = [];
    for (const [path, left] of [
      ["q1.xml", each.q1],
      ["q2.xml", each.q2],
    ] as const) {
      if (left !== "unsaved") {
        const cells = yield* rowsOf(new Map([["RESPONSE", textValue("identifier", left)]]));
        saves.push({
          at: 5n,
          multiple: cells.multiples,
          ordered: cells.ordereds,
          package: STAND_IN,
          path,
          record: cells.fields,
          single: cells.singles,
        });
      }
    }

    return {
      attempts: [],
      child: "child",
      closing: each.forced
        ? [
            { package: STAND_IN, path: "q1.xml" },
            { package: STAND_IN, path: "q2.xml" },
          ]
        : [{ package: STAND_IN, path: "q1.xml" }],
      contexts: [],
      counts: [],
      durations: [],
      ending: each.forced ? [{ part: 1n }, { part: 2n }] : [{ part: 1n }],
      fedItems: [],
      fedTest: [],
      members: [
        { item: "q1", package: STAND_IN, path: "q1.xml", start: 10n },
        { item: "q2", package: STAND_IN, path: "q2.xml", start: 20n },
      ],
      package: STAND_IN,
      parts,
      pending: [],
      readAt: 9n,
      saves,
      seed: "seed",
      stage: toSittingKey(1n),
      started: 1n,
      test: "test.xml",
      unselected: [],
    } satisfies SubmitRows;
  });

/**
 * A member's SCORE as `match_correct` gives it: 1 for `A`, else 0.
 *
 * @param left - What the member holds.
 * @returns Its SCORE.
 */
const scoreOf = (left: Left) => (left === "A" ? 1 : 0);

/**
 * The situation a member's case reaches.
 *
 * @param left - What the member holds.
 * @returns Unsaved, right or wrong.
 */
const situationOf = (left: Left): Situation => {
  if (left === "unsaved") {
    return "unsaved";
  }

  return left === "A" ? "right" : "wrong";
};

describe("a part's end", () => {
  it.effect(
    "grades its own members in the write that stores it, and the sitting's end runs the test's outcome processing once",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every pair of A saved, B saved or nothing saved in a test of two simultaneous parts, under p1's end and the forced end through p2",
            caseHang: Duration.minutes(1),
            coverage: requiredInSpace<Situation>([
              "part's end",
              "sitting's end",
              "right",
              "wrong",
              "unsaved",
            ]),
            generator: cases,
            literal: ({ forced, q1, q2 }) => `${forced ? "forced" : "p1"} end, q1 ${q1}, q2 ${q2}`,
            oracle: {
              kind: "specification",
              name: "QTI 3.0.1 §5.159.5 and §5.102, and match_correct, by hand",
            },
            suite: "ledger/part-end",
          },
          (each, c) =>
            Effect.gen(function* holds() {
              c.note(each.forced ? "sitting's end" : "part's end");
              const graded = each.forced ? [each.q1, each.q2] : [each.q1];
              for (const left of graded) {
                c.note(situationOf(left));
              }

              const params = yield* endParamsOf(yield* rowsOfCase(each), programs);
              const paths = each.forced ? ["q1.xml", "q2.xml"] : ["q1.xml"];
              const lefts = new Map([
                ["q1.xml", each.q1],
                ["q2.xml", each.q2],
              ]);
              assert.deepStrictEqual(
                params.endReads.map(({ part }) => part),
                each.forced ? [1n, 2n] : [1n],
                "one read an ended part",
              );
              assertThat(
                params.processed.map(({ path }) => path),
                multisetOf(paths),
                "the ended parts' members graded, done",
              );
              assertThat(
                params.closedDefaults.map(({ path }) => path),
                multisetOf(paths.filter((path) => lefts.get(path) === "unsaved")),
                "a member left unsaved submitted at its defaults",
              );
              assertThat(
                params.closedSaves.map(({ path }) => path),
                multisetOf(paths.filter((path) => lefts.get(path) !== "unsaved")),
                "a member left saved submitted on its save",
              );
              const scores = yield* Effect.forEach(paths, (path) =>
                Effect.map(
                  rowsOf(
                    new Map([["SCORE", single("float", scoreOf(lefts.get(path) ?? "unsaved"))]]),
                  ),
                  (cells) => cells.singles.map((row) => ({ ...row, package: STAND_IN, path })),
                ),
              );
              assert.deepStrictEqual(
                params.outcomeSingles.filter(({ variable }) => variable === "SCORE"),
                scores.flat(),
                "each member's SCORE match_correct's",
              );
              const total = yield* rowsOf(
                new Map([["TOTAL", single("float", scoreOf(each.q1) + scoreOf(each.q2))]]),
              );
              assert.deepStrictEqual(
                { run: params.run.length, total: params.runSingles },
                each.forced ? { run: 1, total: total.singles } : { run: 0, total: [] },
                "the test's outcome processing once, at the sitting's end",
              );
            }),
        ),
      ),
  );
});
