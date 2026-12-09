import { noRubrics } from "#processing/rubric.ts";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { compileItemWith, compileTestWith } from "#processing/compile/document.ts";
import { gradePartWith, gradeSittingWith, noFed } from "#processing/grade.ts";
import type { ClosingMember, ItemSession, SittingInput } from "#processing/grade.ts";
import { BrokenContractError } from "#processing/invariant.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem, CompiledTest } from "#processing/program.ts";
import type { Take } from "#processing/session.ts";
import { processingSeed } from "#processing/stream.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { element, text } from "#processing/test/run.ts";
import { single } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

const table = operatorTable;

const digest = Object.freeze({ sha256: "1".repeat(64) });

const seed = processingSeed("decision", "package", "t");

const noTake: Take = Object.freeze({
  correct: new Map(),
  defaults: new Map(),
  templates: new Map(),
});

/**
 * An item of a boolean `RESPONSE` whose correct response is true, its `SCORE` (out of 1) by
 * `match_correct`.
 *
 * @returns The compiled item.
 */
const matchItem = (): CompiledItem => {
  const compiled = compileItemWith(
    element("qti-assessment-item", { adaptive: "false", identifier: "q" }, [
      element(
        "qti-response-declaration",
        { "base-type": "boolean", cardinality: "single", identifier: "RESPONSE" },
        [element("qti-correct-response", {}, [element("qti-value", {}, [text("true")])])],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
        [],
      ),
      element(
        "qti-response-processing",
        { template: "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct" },
        [],
      ),
    ]),
    digest,
    table,
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * A test of two parts, `p1` holding `q1` and `p2` holding `q2`, its `TOTAL` the sum of its
 * members' `SCORE`s.
 *
 * @returns The compiled test.
 */
const twoPartTest = (): CompiledTest => {
  const item = matchItem();
  const compiled = compileTestWith(
    element("qti-assessment-test", { identifier: "t" }, [
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "TOTAL" },
        [],
      ),
      element("qti-test-part", { identifier: "p1", "submission-mode": "simultaneous" }, [
        element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
      ]),
      element("qti-test-part", { identifier: "p2", "submission-mode": "individual" }, [
        element("qti-assessment-section", { identifier: "s" }, [
          element("qti-assessment-item-ref", { href: "q2.xml", identifier: "q2" }, []),
        ]),
      ]),
      element("qti-outcome-processing", {}, [
        element("qti-set-outcome-value", { identifier: "TOTAL" }, [
          element("qti-sum", {}, [
            element("qti-test-variables", { "variable-identifier": "SCORE" }, []),
          ]),
        ]),
      ]),
    ]),
    digest,
    new Map([
      ["q1", item],
      ["q2", item],
    ]),
    table,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * A session before its first attempt.
 */
const fresh: ItemSession = {
  duration: 12,
  numAttempts: 0n,
  prior: { kind: "none" },
  seed,
  take: noTake,
};

/**
 * A member closing with its response.
 *
 * @param test - The test.
 * @param identifier - Its item ref.
 * @param response - Its response.
 * @returns The member.
 */
const memberOf = (test: CompiledTest, identifier: string, response: boolean): ClosingMember => ({
  evaluations: new Map(),
  item: test.itemRefs.find((ref) => ref.identifier === identifier)?.item ?? assert.fail("ref"),
  ref: { identifier, occurrence: 1n },
  responses: {
    kind: "posted",
    values: new Map<string, Value>([["RESPONSE", single("boolean", response)]]),
  },
  session: fresh,
});

/**
 * The sitting's end with the given closing and carried members.
 *
 * @param test - The test.
 * @param closing - The members its end closes.
 * @param carried - The members earlier parts' ends graded.
 * @returns The sitting.
 */
const sittingOf = (
  test: CompiledTest,
  closing: readonly ClosingMember[],
  carried: SittingInput["carried"],
): SittingInput => ({
  carried,
  closing,
  context: new Map(),
  fed: noFed,
  pending: [],
  readAt: { microseconds: 3_000_000n },
  startedAt: { microseconds: 1_000_000n },
  test,
  testSeed: seed,
  unpresented: [],
});

/**
 * Every pair of responses to the two items, right or wrong.
 */
const responsePairs: readonly [readonly [boolean, boolean], ...(readonly [boolean, boolean])[]] = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
];

describe("a test part's end", () => {
  it("knows each item ref's test part, through its sections", () => {
    assert.deepStrictEqual(
      twoPartTest().itemRefs.map((ref) => [ref.identifier, ref.part]),
      [
        ["q1", "p1"],
        ["q2", "p2"],
      ],
    );
  });

  it.effect(
    "grades its own members with no test outcome processing, and the sitting's end over them carried gives the outcomes one sitting grade gives (§5.159.5)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every pair of responses, right or wrong, to a two-part test's two items",
          members: responsePairs,
          oracle:
            "gradeSitting over every member at once: a part's end moves when a member is graded, never what it is",
          suite: "processing/grade/part-ends",
        },
        ([first, second]) => {
          const test = twoPartTest();
          const q1 = memberOf(test, "q1", first);
          const q2 = memberOf(test, "q2", second);
          const part = gradePartWith(table, {
            closing: [q1],
            context: new Map(),
            part: "p1",
            pending: [],
            readAt: { microseconds: 2_000_000n },
            test,
          });
          if ("failure" in part || part.kind !== "done") {
            return assert.fail("the part's grade");
          }

          assertThat(Object.keys(part), multisetOf(["kind", "members", "unscored"]));
          const [graded] = part.members;
          const result = graded?.result.kind === "done" ? graded.result : assert.fail("done");
          const ended = gradeSittingWith(
            table,
            sittingOf(
              test,
              [q2],
              [
                {
                  duration: fresh.duration,
                  item: q1.item,
                  numAttempts: result.numAttempts,
                  outcomes: result.outcomes,
                  ref: q1.ref,
                  responses: new Map([["RESPONSE", single("boolean", first)]]),
                  take: noTake,
                },
              ],
            ),
          );
          const whole = gradeSittingWith(table, sittingOf(test, [q1, q2], []));
          if (
            "failure" in ended ||
            ended.kind !== "done" ||
            "failure" in whole ||
            whole.kind !== "done"
          ) {
            return assert.fail("the sitting's grades");
          }

          assert.deepStrictEqual(ended.test, whole.test);
          assert.deepStrictEqual(
            ended.test.get("TOTAL"),
            single("float", Number(first) + Number(second)),
          );
          assert.deepStrictEqual(graded?.result, whole.members[0]?.result);
        },
      ),
  );

  it("closes its own part's members alone: another part's member, or a part the test holds no item in, is a broken contract", () => {
    const test = twoPartTest();
    const partOf = (part: string, members: readonly ClosingMember[]) => () => {
      gradePartWith(table, {
        closing: members,
        context: new Map(),
        part,
        pending: [],
        readAt: { microseconds: 2_000_000n },
        test,
      });
    };
    assert.throws(partOf("p1", [memberOf(test, "q2", true)]), BrokenContractError);
    assert.throws(partOf("p3", []), BrokenContractError);
    assert.doesNotThrow(partOf("p2", [memberOf(test, "q2", true)]));
  });
});
