import { standInName } from "#ledger/test/package-name.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { Sha256 } from "@bjornpagen/grizzle/run";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element, map, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Rubrics } from "#ledger/rubrics.ts";
import { Duration, Effect, Formatter, Result } from "effect";
import { GraderCheck } from "#ledger/evaluations.ts";
import type { GraderReplyValue } from "#ledger/evaluations.ts";
import { toSittingKey } from "#ledger/keys.ts";
import { ledgerOf } from "#ledger/ledger.ts";
import type { GraderVersion } from "#ledger/registry/contract.ts";
import { registryOf } from "#ledger/registry/levels.ts";
import { customOperators } from "#ledger/registry/operators.ts";

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN = standInName("registry");

/**
 * A grader version of `rubric-score`, which the composition below registers: the installation's own
 * registers none, and a fact names one.
 */
const grader: GraderVersion = {
  class: "rubric-score",
  criteria: "{{rubric}} {{response}}",
  effort: "high",
  endpoint: "https://grader.invalid/v1",
  instructions: "Score from 0 to {{maximum}}.",
  maxOutputTokens: 1,
  vendor: "grader",
  version: "rubric-score-1",
};

/**
 * The ledger over a registry of the general-purpose operators and that one grader version.
 */
const Ledger = ledgerOf(
  registryOf(Rubrics, {
    catEngines: [],
    graders: [grader],
    operators: customOperators,
  }).Registry,
);

/**
 * Grizzle's evaluator of the ledger's rows, the one evaluator it judges a refused write's rows by.
 */
// PENDING(Bjorn: host law eval): v1's gCompile.rowEvaluator has no Next form, and grizzle writes no hand evaluator
// (a second semantics); admission refusals come from the database's witnesses until Bjorn rules.
const evaluator = Result.getOrThrow(gCompile.rowEvaluator(Ledger));
const { OperatorDecline, OperatorEvaluation } = Ledger.relations;


/**
 * A request's SHA-256: the empty body's, 32 raw bytes, the form the ledger stores.
 */
const emptyDigest = Sha256.ofBytes(new Uint8Array(0));

/**
 * The attempt and application every row below names: a child's attempt of an item, and its
 * operator's place.
 */
const application = {
  at: 1_763_600_000_000_000n,
  child: "user_registry",
  evaluated: 1_763_600_000_000_001n,
  operator: 7n,
  package: STAND_IN,
  path: "items/essay.xml",
  stage: toSittingKey(0n),
} as const;

/**
 * Read a check's verdict as the database gives it.
 *
 * @param verdict - The check's verdict, as grizzle's evaluator gives it.
 * @param what - The check and the row, for a failure's words.
 * @returns Whether the row holds the check; the case fails where the host does not evaluate it.
 */
const holds = (
  verdict: Result.Result<gCompile.CheckVerdict, gCompile.Unevaluated>,
  what: string,
): boolean =>
  Result.isSuccess(verdict)
    ? verdict.success === "holds"
    : assert.fail(`${what}: the host evaluates it`);

/**
 * A case: an evaluation of a class by the grader version, or a reply of a kind.
 */
type Row =
  | Readonly<{ kind: "evaluation"; class: (typeof customOperators)[number]["class"] }>
  | Readonly<{ kind: "reply"; reply: GraderReplyValue }>;

/**
 * Every reply a cell holds: a levels reply, and each zero-check a grader replies.
 */
const replies: readonly [GraderReplyValue, ...GraderReplyValue[]] = [
  { tag: "levels" },
  ...GraderCheck.handles.map((check): GraderReplyValue => ({ check, tag: "zero-check" })),
];

/**
 * Every case: each class beside the grader version, and each reply.
 */
const rows: Gen<Row> = oneOf([
  map(element(customOperators), (operator): Row => ({ class: operator.class, kind: "evaluation" })),
  map(element(replies), (reply): Row => ({ kind: "reply", reply })),
]);

/**
 * What a case reaches: a check held, and one broken; a reply of each kind admitted.
 */
type Situation = "grader agrees" | "grader disagrees" | "levels admitted" | "zero-check admitted";

/**
 * Hold a case's row to its check.
 *
 * @param row - The case.
 * @param note - Records the situation the case reaches.
 */
const holdRow = (row: Row, note: (situation: Situation) => void) => {
  if (row.kind === "evaluation") {
    const expected = grader.class === row.class;
    note(expected ? "grader agrees" : "grader disagrees");

    const admitted = Result.getOrThrow(
      evaluator.admit(OperatorEvaluation, {
        ...application,
        class: row.class,
        grader: grader.version,
        reply: { tag: "levels" },
        request: emptyDigest,
      }),
    );
    assert.strictEqual(
      holds(evaluator(OperatorEvaluation, admitted).checks.Evaluation_grader, row.class),
      expected,
      `${row.class} by ${grader.version}`,
    );

    const declined = Result.getOrThrow(
      evaluator.admit(OperatorDecline, {
        ...application,
        class: row.class,
        grader: grader.version,
        reason: "refused",
        request: emptyDigest,
      }),
    );
    assert.strictEqual(
      holds(evaluator(OperatorDecline, declined).checks.Decline_grader, row.class),
      expected,
      `a decline of ${row.class} by ${grader.version}`,
    );

    return;
  }

  note(row.reply.tag === "levels" ? "levels admitted" : "zero-check admitted");

  const reply = evaluator.admit(OperatorEvaluation, {
    ...application,
    class: grader.class,
    grader: grader.version,
    reply: row.reply,
    request: emptyDigest,
  });
  assert.isTrue(Result.isSuccess(reply), `a reply ${JSON.stringify(row.reply)}`);
};

describe("an operator's ledger fact", () => {
  it.effect(
    "names a grader version of its own class, a reply's and a decline's alike, and holds a reply of each kind, a levels reply or a grader's zero-check",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every registered class beside a grader version of rubric-score; every reply a cell holds",
            caseHang: Duration.minutes(1),
            coverage: requiredInSpace<Situation>([
              "grader agrees",
              "grader disagrees",
              "levels admitted",
              "zero-check admitted",
            ]),
            generator: rows,
            literal: (row) => Formatter.format(row),
            oracle: {
              kind: "specification",
              name: "the grader version's class, and the reply's tagged union (the rubric design of 2026-12-09), by hand",
            },
            suite: "ledger/operator-facts",
          },
          (row, c) =>
            Effect.sync(() => {
              holdRow(row, (situation) => {
                c.note(situation);
              });
            }),
        ),
      ),
  );
});
