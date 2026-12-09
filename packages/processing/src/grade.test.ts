import { noRubrics } from "#processing/rubric.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { validatingMember } from "#processing/test/members.ts";
import { noCoverage } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { compileItemOver, compileItemWith, compileTestWith } from "#processing/compile/document.ts";
import { valuesDigest } from "#processing/digest.ts";
import { restartBudget } from "#processing/engine.ts";
import { BrokenContractError } from "#processing/invariant.ts";
import {
  admitSave,
  completePendingWith,
  gradeAnswerWith,
  gradeSittingWith,
  noFed,
  proofOf,
  templateDefaultsWith,
} from "#processing/grade.ts";
import type { ClosingMember, ItemSession, SittingInput, Submitted } from "#processing/grade.ts";
import {
  alphaDefinitionPrefix,
  asked as askedAlways,
  recordedOperator,
} from "#processing/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import { takeWith } from "#processing/session.ts";
import type { Take } from "#processing/session.ts";
import { processingSeed } from "#processing/stream.ts";
import { element, floatReply, text } from "#processing/test/run.ts";
import { container, isText, nullOf, single, textValue } from "#processing/value.ts";
import type { Text, Value } from "#processing/value.ts";
import type { Evaluation } from "#processing/run.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import type { XmlElement } from "#processing/xml.ts";

const table = operatorTable;

const digest = Object.freeze({ sha256: "1".repeat(64) });

const seed = processingSeed("decision", "package", "q1");

const noTake: Take = Object.freeze({
  correct: new Map(),
  defaults: new Map(),
  templates: new Map(),
});

/**
 * A `qti-value`.
 *
 * @param written - Its text.
 * @returns The element.
 */
const value = (written: string): XmlElement => element("qti-value", {}, [text(written)]);

/**
 * A `qti-base-value`.
 *
 * @param base - Its base type.
 * @param written - Its text.
 * @returns The element.
 */
const literal = (base: string, written: string): XmlElement =>
  element("qti-base-value", { "base-type": base }, [text(written)]);

/**
 * A `qti-variable`.
 *
 * @param identifier - The variable.
 * @returns The element.
 */
const variable = (identifier: string): XmlElement => element("qti-variable", { identifier }, []);

/**
 * A `qti-set-outcome-value`.
 *
 * @param identifier - The outcome.
 * @param expression - Its expression.
 * @returns The element.
 */
const setOutcome = (identifier: string, expression: XmlElement): XmlElement =>
  element("qti-set-outcome-value", { identifier }, [expression]);

/**
 * Compile an item of a boolean response `RESPONSE`, a float `SCORE`, an integer `COUNT`, an
 * identifier `GRADE` with an interpolation table, and the given processing.
 *
 * @param key - The response's correct response, none for no key.
 * @param adaptive - Whether the item is adaptive.
 * @param children - Its processing elements.
 * @returns The compiled item.
 */
const itemWith = (
  key: readonly XmlElement[],
  adaptive: boolean,
  children: readonly XmlElement[],
): CompiledItem => {
  const compiled = compileItemWith(
    element("qti-assessment-item", { adaptive: String(adaptive), identifier: "q1" }, [
      element(
        "qti-response-declaration",
        { "base-type": "boolean", cardinality: "single", identifier: "RESPONSE" },
        key,
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "2" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "integer", cardinality: "single", identifier: "COUNT" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "identifier", cardinality: "single", identifier: "GRADE" },
        [
          element("qti-interpolation-table", { "default-value": "F" }, [
            element(
              "qti-interpolation-table-entry",
              { "source-value": "1.5", "target-value": "A" },
              [],
            ),
            element(
              "qti-interpolation-table-entry",
              { "source-value": "0.5", "target-value": "C" },
              [],
            ),
          ]),
        ],
      ),
      element(
        "qti-template-declaration",
        { "base-type": "boolean", cardinality: "single", identifier: "FLAG" },
        [element("qti-default-value", {}, [value("false")])],
      ),
      ...children,
      ...(children.some((child) => child.local === "qti-response-processing")
        ? []
        : [
            element(
              "qti-response-processing",
              { template: "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct" },
              [],
            ),
          ]),
    ]),
    digest,
    table,
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * An item of {@link itemWith}'s declarations whose response's correct response is true.
 *
 * @param adaptive - Whether the item is adaptive.
 * @param children - Its processing elements.
 * @returns The compiled item.
 */
const itemOf = (adaptive: boolean, children: readonly XmlElement[]): CompiledItem =>
  itemWith([element("qti-correct-response", {}, [value("true")])], adaptive, children);

/**
 * An item of {@link itemWith}'s declarations that declares no key, for a case whose rules credit
 * no key and so never earn SCORE's maximum (`key-short` judges only a keyed item, G17).
 *
 * @param adaptive - Whether the item is adaptive.
 * @param children - Its processing elements.
 * @returns The compiled item.
 */
const unkeyedItemOf = (adaptive: boolean, children: readonly XmlElement[]): CompiledItem =>
  itemWith([], adaptive, children);

/**
 * Response processing that scores a true response 2, a false one 0.5, and sets GRADE from SCORE.
 */
const scoring = element("qti-response-processing", {}, [
  element("qti-response-condition", {}, [
    element("qti-response-if", {}, [
      variable("RESPONSE"),
      setOutcome("SCORE", literal("float", "2")),
    ]),
    element("qti-response-else", {}, [setOutcome("SCORE", literal("float", "0.5"))]),
  ]),
  element("qti-lookup-outcome-value", { identifier: "GRADE" }, [variable("SCORE")]),
]);

/**
 * A session before its first attempt.
 *
 * @param take - Its take.
 * @returns The session.
 */
const fresh = (take: Take): ItemSession => ({
  duration: 12,
  numAttempts: 0n,
  prior: { kind: "none" },
  seed,
  take,
});

/**
 * Grade an answer of a boolean response.
 *
 * @param item - The item.
 * @param response - The response's value.
 * @param session - The session.
 * @returns The grade or the failure.
 */
const answer = (item: CompiledItem, response: Value, session: ItemSession) =>
  gradeAnswerWith(table, {
    answered: { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 5n },
    responses: {
      at: { microseconds: 4n },
      kind: "save",
      values: new Map([["RESPONSE", response]]),
    },
    session,
  });

/**
 * An item whose processing sets its completionStatus to incomplete.
 *
 * @param adaptive - Whether it is adaptive.
 * @returns The item.
 */
const counting = (adaptive: boolean): CompiledItem =>
  unkeyedItemOf(adaptive, [
    element("qti-response-processing", {}, [
      setOutcome("completionStatus", literal("identifier", "incomplete")),
    ]),
  ]);

describe("response processing", () => {
  it("runs rules in order: a condition's first true branch, a lookup's first entry at most its value (§5.72), credit against SCORE's maximum, and no marks where the rules read the response itself, never against its correct response (D5, G60)", () => {
    const item = itemOf(false, [scoring]);

    const right = answer(item, single("boolean", true), fresh(noTake));
    if (!("result" in right) || right.result.kind !== "done") {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(right.result.outcomes.get("SCORE"), single("float", 2));
    assert.deepStrictEqual(right.result.outcomes.get("GRADE"), textValue("identifier", "A"));
    assert.deepStrictEqual(right.result.outcomes.get("COUNT"), single("integer", 0n));
    assert.deepStrictEqual(right.result.credit, { earned: 2, kind: "full", maximum: 2 });
    assert.deepStrictEqual(right.result.marks.get("RESPONSE"), []);
    assert.strictEqual(right.result.numAttempts, 1n);
    assert.deepStrictEqual(right.result.completionStatus, textValue("identifier", "unknown"));

    const wrong = answer(item, single("boolean", false), fresh(noTake));
    if (!("result" in wrong) || wrong.result.kind !== "done") {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(wrong.result.outcomes.get("GRADE"), textValue("identifier", "C"));
    assert.deepStrictEqual(wrong.result.credit, { earned: 0.5, kind: "partial", maximum: 2 });
    assert.deepStrictEqual(wrong.result.marks.get("RESPONSE"), []);
  });

  it("proves what it graded: the item's program, the save's instant and its values' digest, the read's instant (G5 §4)", () => {
    const item = itemOf(false, [scoring]);

    const graded = answer(item, single("boolean", true), fresh(noTake));
    if (!("result" in graded)) {
      return assert.fail("graded");
    }

    const { inputDigest, ...proof } = proofOf(graded);
    assert.strictEqual(inputDigest.sha256.length, 64);
    assert.deepStrictEqual(proof, {
      prior: { kind: "none" },
      program: digest,
      readAt: { microseconds: 5n },
      responses: [
        {
          digest: valuesDigest(new Map([["RESPONSE", single("boolean", true)]])),
          saved: { at: { microseconds: 4n }, kind: "save" },
        },
      ],
    });
  });

  it("refuses at compile a set whose expression's type is not its target's (§5.130.2), and fails the run on a set of completionStatus outside its four values, NULL included (reading `completion-status-values`)", () => {
    const mistyped = compileItemWith(
      element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
        element(
          "qti-outcome-declaration",
          { "base-type": "float", cardinality: "single", identifier: "SCORE" },
          [],
        ),
        element("qti-response-processing", {}, [setOutcome("SCORE", literal("integer", "1"))]),
      ]),
      digest,
      table,
      noRubrics,
    );
    assert.strictEqual(mistyped.ok ? undefined : mistyped.refusal.code, "set-type");

    const status = itemOf(false, [
      element("qti-response-processing", {}, [
        setOutcome("completionStatus", element("qti-null", {}, [])),
      ]),
    ]);

    const statusFailed = answer(status, single("boolean", true), fresh(noTake));
    assert.deepStrictEqual(
      "failure" in statusFailed ? statusFailed.failure.kind : undefined,
      "completion-status",
    );
  });

  it("ends the whole run at qti-exit-response, inside a condition too (§4.6)", () => {
    const item = unkeyedItemOf(false, [
      element("qti-response-processing", {}, [
        setOutcome("SCORE", literal("float", "1")),
        element("qti-response-condition", {}, [
          element("qti-response-if", {}, [
            literal("boolean", "true"),
            element("qti-exit-response", {}, []),
          ]),
        ]),
        setOutcome("SCORE", literal("float", "9")),
      ]),
    ]);

    const graded = answer(item, single("boolean", true), fresh(noTake));
    assert.deepStrictEqual(
      "result" in graded && graded.result.kind === "done"
        ? graded.result.outcomes.get("SCORE")
        : undefined,
      single("float", 1),
    );
  });

  it("carries an adaptive item's outcomes from its last processed attempt, and resets a non-adaptive item's (§5.7)", () => {
    const prior = {
      at: { microseconds: 1n },
      kind: "processed",
      outcomes: new Map<string, Value>([
        ["SCORE", single("float", 1.5)],
        ["completionStatus", textValue("identifier", "incomplete")],
      ]),
    } as const;
    const second: ItemSession = { ...fresh(noTake), numAttempts: 1n, prior };
    const adaptive = answer(counting(true), single("boolean", true), second);

    const reset = answer(counting(false), single("boolean", true), second);
    assert.deepStrictEqual(
      "result" in adaptive && adaptive.result.kind === "done"
        ? adaptive.result.outcomes.get("SCORE")
        : undefined,
      single("float", 1.5),
    );
    assert.deepStrictEqual(
      "result" in reset && reset.result.kind === "done"
        ? reset.result.outcomes.get("SCORE")
        : undefined,
      single("float", 0),
    );
    assert.strictEqual(
      "result" in adaptive && adaptive.result.kind === "done"
        ? adaptive.result.numAttempts
        : undefined,
      2n,
    );
  });
});

describe("template processing", () => {
  it("sets template values at the take, and after spending 100 restarts on a false constraint uses the declared values and continues (reading `null-results` item 7)", () => {
    const item = itemOf(false, [
      element("qti-template-processing", {}, [
        element("qti-set-template-value", { identifier: "FLAG" }, [literal("boolean", "true")]),
        element("qti-template-constraint", {}, [literal("boolean", "false")]),
        element("qti-set-correct-response", { identifier: "RESPONSE" }, [
          literal("boolean", "false"),
        ]),
      ]),
    ]);
    assert.strictEqual(restartBudget, 100);

    const take = takeWith(table, item, seed, new Map(), new Map());
    assert.isFalse("failure" in take);
    if ("failure" in take) {
      return;
    }

    assert.deepStrictEqual(take.templates.get("FLAG"), single("boolean", false));
    assert.deepStrictEqual(take.correct.get("RESPONSE"), single("boolean", false));
  });

  it("starts a template variable at the test's template default (§5.152)", () => {
    const item = unkeyedItemOf(false, []);

    const take = takeWith(
      table,
      item,
      seed,
      new Map([["FLAG", single("boolean", true)]]),
      new Map(),
    );
    assert.deepStrictEqual(
      "templates" in take ? take.templates.get("FLAG") : undefined,
      single("boolean", true),
    );
  });
});

describe("a sitting", () => {
  it("grades a default submission on the responses' defaults, then the test's outcome processing over them from its defaults, reading a member's weighted outcome (§5.102, §7.47.2)", () => {
    const item = itemOf(false, [scoring]);

    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        element(
          "qti-outcome-declaration",
          { "base-type": "float", cardinality: "single", identifier: "TOTAL" },
          [],
        ),
        element("qti-test-part", { identifier: "p" }, [
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, [
            element("qti-weight", { identifier: "W", value: "3" }, []),
          ]),
        ]),
        element("qti-outcome-processing", {}, [
          setOutcome(
            "TOTAL",
            element("qti-variable", { identifier: "q1.SCORE", "weight-identifier": "W" }, []),
          ),
        ]),
      ]),
      digest,
      new Map([["q1", item]]),
      table,
    );

    const test = compiled.ok ? compiled.value : assert.fail("compiled");

    const graded = gradeSittingWith(table, {
      carried: [],
      closing: [
        {
          evaluations: new Map(),
          item,
          ref: { identifier: "q1", occurrence: 1n },
          responses: { kind: "default" },
          session: fresh(noTake),
        },
      ],
      context: new Map(),
      fed: noFed,
      pending: [],
      readAt: { microseconds: 3_000_000n },
      startedAt: { microseconds: 1_000_000n },
      test,
      testSeed: seed,
      unpresented: [],
    });
    if (!("kind" in graded) || graded.kind !== "done") {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(graded.test.get("TOTAL"), single("float", 1.5));
    assert.deepStrictEqual(graded.members[0]?.read.saved, { kind: "default" });
  });

  it("starts a fed test outcome at the engine's value and reads a fed item outcome at the engine's value, the item's own result its own processing's (reading `cat-engine-value-in-force`)", () => {
    const item = itemOf(false, [scoring]);
    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        outcome("THETA", "float", "single"),
        outcome("SEEN", "float", "single"),
        element("qti-test-part", { identifier: "p" }, [
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
        ]),
        element("qti-outcome-processing", {}, [
          setOutcome("THETA", element("qti-sum", {}, [variable("THETA"), literal("float", "1")])),
          setOutcome("SEEN", variable("q1.SCORE")),
        ]),
      ]),
      digest,
      new Map([["q1", item]]),
      table,
    );
    const test = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);

    const graded = gradeSittingWith(table, {
      carried: [],
      closing: [
        {
          evaluations: new Map(),
          item,
          ref: { identifier: "q1", occurrence: 1n },
          responses: { kind: "default" },
          session: fresh(noTake),
        },
      ],
      context: new Map(),
      fed: {
        items: new Map([["q1", new Map([["SCORE", single("float", 0.75)]])]]),
        test: new Map([["THETA", single("float", 2.5)]]),
      },
      pending: [],
      readAt: { microseconds: 3_000_000n },
      startedAt: { microseconds: 1_000_000n },
      test,
      testSeed: seed,
      unpresented: [],
    });
    if (!("kind" in graded) || graded.kind !== "done") {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(
      graded.test.get("THETA"),
      single("float", 3.5),
      "the run adds 1 to the engine's value, not to THETA's default",
    );
    assert.deepStrictEqual(
      graded.test.get("SEEN"),
      single("float", 0.75),
      "the test reads q1's SCORE at the engine's value",
    );
    const result = graded.members[0]?.result;
    assert.deepStrictEqual(
      result !== undefined && "outcomes" in result ? result.outcomes.get("SCORE") : undefined,
      single("float", 0.5),
      "q1's own response processing never reads the engine's value",
    );
  });
});

/**
 * A test's outcome declaration.
 *
 * @param identifier - The outcome.
 * @param base - Its base type.
 * @param cardinality - Its cardinality.
 * @returns The element.
 */
const outcome = (identifier: string, base: string, cardinality: string): XmlElement =>
  element("qti-outcome-declaration", { "base-type": base, cardinality, identifier }, []);

/**
 * A closing member of the input-digest sitting.
 *
 * @param identifier - Its item ref.
 * @param session - Its session.
 * @param evaluations - The recorded answers in.
 * @returns The member.
 */
const closingOf = (
  identifier: string,
  session: ItemSession,
  evaluations: ReadonlyMap<number, Evaluation>,
): ClosingMember => ({
  evaluations,
  item: itemOf(false, [scoring]),
  ref: { identifier, occurrence: 1n },
  responses: { kind: "default" },
  session,
});

/**
 * A sitting of two default submissions, q1 and q2, over a test of the two.
 *
 * @returns The sitting.
 */
const twoMemberSitting = (): SittingInput => {
  const item = itemOf(false, [scoring]);
  const compiled = compileTestWith(
    element("qti-assessment-test", { identifier: "t" }, [
      element("qti-test-part", { identifier: "p" }, [
        element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
        element("qti-assessment-item-ref", { href: "q2.xml", identifier: "q2" }, []),
      ]),
    ]),
    digest,
    new Map([
      ["q1", item],
      ["q2", item],
    ]),
    table,
  );

  return {
    carried: [],
    closing: [closingOf("q1", fresh(noTake), new Map()), closingOf("q2", fresh(noTake), new Map())],
    context: new Map(),
    fed: noFed,
    pending: [],
    readAt: { microseconds: 3_000_000n },
    startedAt: { microseconds: 1_000_000n },
    test: compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail),
    testSeed: seed,
    unpresented: [],
  };
};

/**
 * The input digest a sitting's grade proves.
 *
 * @param input - The sitting.
 * @returns The digest's hex, or `undefined` where the grade failed.
 */
const inputDigestOf = (input: SittingInput): string | undefined => {
  const graded = gradeSittingWith(table, input);

  return "failure" in graded ? undefined : proofOf(graded).inputDigest.sha256;
};

/**
 * How a sitting departs from {@link twoMemberSitting}: each field a completion may not drift, and
 * the two it may (the recorded answers in, the order the members come in).
 */
interface Departure {
  readonly context: boolean;
  readonly duration: boolean;
  readonly evaluations: boolean;
  readonly fedItems: boolean;
  readonly fedTest: boolean;
  readonly numAttempts: boolean;
  readonly pending: boolean;
  readonly readAt: boolean;
  readonly reordered: boolean;
  readonly startedAt: boolean;
  readonly testSeed: boolean;
  readonly unpresented: boolean;
}

/**
 * Every departure: each of its twelve fields either way.
 */
const departures: Gen<Departure> = (source) => {
  const bit = (): boolean => int(0, 1)(source) === 1;

  return {
    context: bit(),
    duration: bit(),
    evaluations: bit(),
    fedItems: bit(),
    fedTest: bit(),
    numAttempts: bit(),
    pending: bit(),
    readAt: bit(),
    reordered: bit(),
    startedAt: bit(),
    testSeed: bit(),
    unpresented: bit(),
  };
};

/**
 * The sitting a departure makes of a base sitting.
 *
 * @param base - The sitting.
 * @param departure - How it departs.
 * @returns The departed sitting.
 */
const departed = (base: SittingInput, departure: Departure): SittingInput => {
  const q1 = closingOf(
    "q1",
    departure.duration ? { ...fresh(noTake), duration: 13 } : fresh(noTake),
    departure.evaluations
      ? new Map<number, Evaluation>([[7, { kind: "answered", value: single("float", 1) }]])
      : new Map(),
  );
  const q2 = closingOf(
    "q2",
    departure.numAttempts ? { ...fresh(noTake), numAttempts: 1n } : fresh(noTake),
    new Map(),
  );
  const pendingQ2 = departure.pending && !departure.unpresented;
  const members = departure.unpresented || pendingQ2 ? [q1] : [q1, q2];

  return {
    ...base,
    closing: departure.reordered ? members.toReversed() : members,
    context: departure.context ? new Map([["C", single("integer", 1n)]]) : base.context,
    fed: {
      items: departure.fedItems
        ? new Map([["q1", new Map([["SCORE", single("float", 1)]])]])
        : base.fed.items,
      test: departure.fedTest ? new Map([["T", single("float", 1)]]) : base.fed.test,
    },
    pending: pendingQ2 ? [q2] : [],
    readAt: departure.readAt ? { microseconds: 3_000_001n } : base.readAt,
    startedAt: departure.startedAt ? { microseconds: 0n } : base.startedAt,
    testSeed: departure.testSeed ? { key: `${seed.key}0` } : base.testSeed,
    unpresented: departure.unpresented
      ? [{ item: itemOf(false, [scoring]), ref: { identifier: "q2", occurrence: 1n } }]
      : [],
  };
};

describe("a sitting's input digest (completePending's check)", () => {
  it.effect(
    "is the base's exactly when the sitting departs from it in nothing but its recorded answers and its members' order",
    (ctx) => {
      const base = twoMemberSitting();
      const at = inputDigestOf(base);

      return searched(
        ctx,
        exhaust(
          {
            box: "each of twelve fields of a two-member sitting either way",
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            generator: departures,
            literal: (departure) => JSON.stringify(departure),
            oracle: { kind: "specification", name: "the digest names every field but evaluations" },
            suite: "processing/grade/input-digest",
          },
          (departure) =>
            Effect.sync(() => {
              const drifted =
                departure.context ||
                departure.duration ||
                departure.fedItems ||
                departure.fedTest ||
                departure.numAttempts ||
                (departure.pending && !departure.unpresented) ||
                departure.readAt ||
                departure.startedAt ||
                departure.testSeed ||
                departure.unpresented;
              assert.strictEqual(inputDigestOf(departed(base, departure)) === at, !drifted);
            }),
        ),
      );
    },
  );
});

/**
 * The `definition` of the tests' recorded operator.
 */
const essayScoreUri = `${alphaDefinitionPrefix}test-essay-score`;

/**
 * A recorded operator of the tests': an essay's score, out of its maximum.
 */
const essayScore = recordedOperator({
  essay: { at: 0, kind: "operand" },
  handoff: false,
  key: { definition: essayScoreUri, kind: "uri" },
  operands: [
    { form: "expression", name: "essay", type: { base: "string", cardinality: "single" } },
    { form: "expression", name: "maximum", type: { base: "float", cardinality: "single" } },
  ],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => askedAlways,
});

/**
 * An essay item: its `SCORE` the recorded score of its `ESSAY`, out of 1, and a choice `PICK` in a
 * feedback block its `FB` closes until it names the block, so admission hides `PICK`.
 *
 * @returns The compiled item.
 */
const essayItem = (): CompiledItem => {
  const compiled = compileItemOver(
    element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
      element(
        "qti-response-declaration",
        { "base-type": "identifier", cardinality: "single", identifier: "PICK" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "identifier", cardinality: "single", identifier: "FB" },
        [],
      ),
      element(
        "qti-response-declaration",
        { "base-type": "string", cardinality: "single", identifier: "ESSAY" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
        [],
      ),
      element("qti-response-processing", {}, [
        setOutcome(
          "SCORE",
          element("qti-custom-operator", { definition: essayScoreUri }, [
            variable("ESSAY"),
            literal("float", "1"),
          ]),
        ),
      ]),
      element("qti-item-body", {}, [
        element("qti-extended-text-interaction", { "response-identifier": "ESSAY" }, []),
        element(
          "qti-feedback-block",
          { identifier: "open", "outcome-identifier": "FB", "show-hide": "show" },
          [
            element("qti-choice-interaction", { "response-identifier": "PICK" }, [
              element("qti-simple-choice", { identifier: "A" }, []),
            ]),
          ],
        ),
      ]),
    ]),
    digest,
    table,
    ({ definition }) => (definition === essayScoreUri ? essayScore : undefined),
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

describe("a sitting with a pending member", () => {
  it("grades Pending while an essay's evaluation is not in, and completes to the outcomes the essay answered after its evaluation gives (D7)", () => {
    const item = essayItem();
    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        outcome("TOTAL", "float", "single"),
        element("qti-test-part", { identifier: "p" }, [
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
        ]),
        element("qti-outcome-processing", {}, [setOutcome("TOTAL", variable("q1.SCORE"))]),
      ]),
      digest,
      new Map([["q1", item]]),
      table,
    );
    const test = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const essay: Submitted = {
      kind: "posted",
      values: new Map<string, Value>([
        ["ESSAY", textValue("string", "An essay.")],
        ["PICK", nullOf({ base: "identifier", cardinality: "single" })],
      ]),
    };
    const ref = { identifier: "q1", occurrence: 1n };
    const member = (evaluations: ReadonlyMap<number, Evaluation>): ClosingMember => ({
      evaluations,
      item,
      ref,
      responses: essay,
      session: fresh(noTake),
    });
    const sitting: SittingInput = {
      carried: [],
      closing: [],
      context: new Map(),
      fed: noFed,
      pending: [member(new Map())],
      readAt: { microseconds: 3_000_000n },
      startedAt: { microseconds: 1_000_000n },
      test,
      testSeed: seed,
      unpresented: [],
    };

    const pendingGrade = gradeSittingWith(table, sitting);
    if ("failure" in pendingGrade || pendingGrade.kind !== "pending") {
      return assert.fail("pending");
    }

    const [demand, ...others] = pendingGrade.demands;
    if (demand === undefined) {
      return assert.fail("a demand");
    }

    assert.deepStrictEqual(others, []);
    assert.deepStrictEqual(demand.ref, ref);
    assert.strictEqual(demand.operator, essayScoreUri);

    const evaluations = new Map<number, Evaluation>([
      [demand.place, { kind: "answered", value: single("float", 0.75) }],
    ]);
    const completed = completePendingWith(table, {
      ...sitting,
      pending: [member(evaluations)],
      pendingGrade,
    });
    if ("failure" in completed || completed.kind !== "done") {
      return assert.fail("completed");
    }

    const answered = gradeAnswerWith(table, {
      answered: { item, kind: "item" },
      context: new Map(),
      evaluations,
      readAt: { microseconds: 2_000_000n },
      responses: essay,
      session: fresh(noTake),
    });
    if ("failure" in answered || answered.result.kind !== "done") {
      return assert.fail("answered");
    }

    const carried = gradeSittingWith(table, {
      ...sitting,
      carried: [
        {
          duration: fresh(noTake).duration,
          item,
          numAttempts: answered.result.numAttempts,
          outcomes: answered.result.outcomes,
          ref,
          responses: answered.responses,
          take: noTake,
        },
      ],
      pending: [],
    });
    if ("failure" in carried || carried.kind !== "done") {
      return assert.fail("carried");
    }

    assert.deepStrictEqual(completed.test.get("TOTAL"), single("float", 0.75));
    assert.deepStrictEqual(completed.test, carried.test);

    const drifted = completePendingWith(table, {
      ...sitting,
      pending: [member(evaluations)],
      pendingGrade,
      readAt: { microseconds: 3_000_001n },
    });
    assert.strictEqual(
      "failure" in drifted ? drifted.failure.kind : undefined,
      "completion-mismatch",
    );
  });
});

/**
 * An essay item of three draws out of 1, SCORE's `normal-maximum`: its `SCORE` the best replied
 * draw's, `qti-max` over `qti-multiple` (which drops a NULL member), as the converter writes an
 * essay graded over its replies; where `present` is true, set only where the essay is present, so
 * a NULL essay keeps SCORE's default, 0.
 *
 * @param present - Whether SCORE is set only where the essay is present.
 * @returns The compiled item.
 */
const threeDrawItem = (present: boolean): CompiledItem => {
  const draw = element("qti-custom-operator", { definition: essayScoreUri }, [
    variable("ESSAY"),
    literal("float", "1"),
  ]);
  const scored = setOutcome(
    "SCORE",
    element("qti-max", {}, [element("qti-multiple", {}, [draw, draw, draw])]),
  );
  const compiled = compileItemOver(
    element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
      element(
        "qti-response-declaration",
        { "base-type": "string", cardinality: "single", identifier: "ESSAY" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
        [],
      ),
      element("qti-item-body", {}, [
        element("qti-extended-text-interaction", { "response-identifier": "ESSAY" }, []),
      ]),
      element("qti-response-processing", {}, [
        present
          ? element("qti-response-condition", {}, [
              element("qti-response-if", {}, [
                element("qti-not", {}, [element("qti-is-null", {}, [variable("ESSAY")])]),
                scored,
              ]),
            ])
          : scored,
      ]),
    ]),
    digest,
    table,
    ({ definition }) => (definition === essayScoreUri ? essayScore : undefined),
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * What is in for one draw: nothing, its decline, or its reply.
 */
type DrawState = "absent" | "declined" | "replied";

/**
 * Every combination of what is in for three draws.
 */
const drawStates: readonly [DrawState[], ...DrawState[][]] = [
  ["absent", "absent", "absent"],
  ...(["absent", "declined", "replied"] as const)
    .flatMap((first) =>
      (["absent", "declined", "replied"] as const).flatMap((second) =>
        (["absent", "declined", "replied"] as const).map((third) => [first, second, third]),
      ),
    )
    .slice(1),
];

describe("an attempt whose draws decline", () => {
  it.effect(
    "waits while any draw is open, is unscored (every outcome NULL, completed) where every draw declined, and else scores its best reply, a declined draw NULL",
    (ctx) => {
      const item = threeDrawItem(false);
      const essay: Submitted = {
        kind: "posted",
        values: new Map([["ESSAY", textValue("string", "An essay.")]]),
      };
      const answerWith = (evaluations: ReadonlyMap<number, Evaluation>) =>
        gradeAnswerWith(table, {
          answered: { item, kind: "item" },
          context: new Map(),
          evaluations,
          readAt: { microseconds: 2_000_000n },
          responses: essay,
          session: fresh(noTake),
        });
      const asked = answerWith(new Map());
      const places =
        "failure" in asked || asked.result.kind !== "pending"
          ? assert.fail("three demands")
          : asked.result.demands.map((demand) => demand.place);

      return everyMember(
        ctx,
        {
          box: "every combination of absent, declined and replied over an essay's three draws",
          members: drawStates,
          oracle:
            "metis main's ruling of 2026-11-28: unscored only where every draw declined; QTI's qti-multiple drops NULL",
          suite: "processing/grade/declined-draws",
        },
        (states) => {
          const evaluations = new Map<number, Evaluation>();
          let best: number | undefined;
          for (const [index, state] of states.entries()) {
            const place = places[index] ?? assert.fail("a place a draw");
            if (state === "declined") {
              evaluations.set(place, { kind: "declined" });
            } else if (state === "replied") {
              const score = (index + 1) / 4;
              best = Math.max(best ?? 0, score);
              evaluations.set(place, { kind: "answered", value: single("float", score) });
            }
          }

          const graded = answerWith(evaluations);
          if ("failure" in graded) {
            return assert.fail("graded");
          }

          const { result } = graded;
          if (states.includes("absent")) {
            assert.strictEqual(result.kind, "pending");
          } else if (best === undefined) {
            assert.deepStrictEqual(result, {
              completionStatus: textValue("identifier", "completed"),
              declined: places,
              kind: "unscored",
              marks: result.kind === "unscored" ? result.marks : new Map(),
              numAttempts: 1n,
              outcomes: new Map<string, Value>([
                ["SCORE", nullOf({ base: "float", cardinality: "single" })],
                ["completionStatus", textValue("identifier", "completed")],
              ]),
            });
          } else {
            assert.strictEqual(result.kind, "done");
            assert.deepStrictEqual(
              result.kind === "done" ? result.outcomes.get("SCORE") : undefined,
              single("float", best),
            );
          }
        },
      );
    },
  );

  it("asks nothing of an empty essay: a NULL operand makes no demand, so its attempt is done, not pending and not unscored, and scores what its document's rule gives (here SCORE's default, 0, as its rule asks only of a present essay)", () => {
    const graded = gradeAnswerWith(table, {
      answered: { item: threeDrawItem(true), kind: "item" },
      context: new Map(),
      evaluations: new Map(),
      readAt: { microseconds: 2_000_000n },
      responses: {
        kind: "posted",
        values: new Map([["ESSAY", nullOf({ base: "string", cardinality: "single" })]]),
      },
      session: fresh(noTake),
    });
    if ("failure" in graded || graded.result.kind !== "done") {
      return assert.fail("done");
    }

    assert.deepStrictEqual(graded.result.outcomes.get("SCORE"), single("float", 0));
  });

  it("finalizes a sitting whose pending member's every draw declined: done, the member unscored, the test's outcomes as its outcome processing reads the NULL, and the completion matching its pending grade", () => {
    const item = threeDrawItem(false);
    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        outcome("TOTAL", "float", "single"),
        outcome("COUNTED", "float", "single"),
        element("qti-test-part", { identifier: "p" }, [
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
        ]),
        element("qti-outcome-processing", {}, [
          setOutcome("TOTAL", element("qti-sum", {}, [variable("q1.SCORE")])),
          setOutcome(
            "COUNTED",
            element("qti-sum", {}, [
              element("qti-test-variables", { "variable-identifier": "SCORE" }, []),
            ]),
          ),
        ]),
      ]),
      digest,
      new Map([["q1", item]]),
      table,
    );
    const test = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const ref = { identifier: "q1", occurrence: 1n };
    const member = (evaluations: ReadonlyMap<number, Evaluation>): ClosingMember => ({
      evaluations,
      item,
      ref,
      responses: { kind: "posted", values: new Map([["ESSAY", textValue("string", "An essay.")]]) },
      session: fresh(noTake),
    });
    const sitting: SittingInput = {
      carried: [],
      closing: [],
      context: new Map(),
      fed: noFed,
      pending: [member(new Map())],
      readAt: { microseconds: 3_000_000n },
      startedAt: { microseconds: 1_000_000n },
      test,
      testSeed: seed,
      unpresented: [],
    };
    const pendingGrade = gradeSittingWith(table, sitting);
    if ("failure" in pendingGrade || pendingGrade.kind !== "pending") {
      return assert.fail("pending");
    }

    const declined = new Map<number, Evaluation>(
      pendingGrade.demands.map((demand) => [demand.place, { kind: "declined" }]),
    );
    const completed = completePendingWith(table, {
      ...sitting,
      pending: [member(declined)],
      pendingGrade,
    });
    if ("failure" in completed || completed.kind !== "done") {
      return assert.fail("done");
    }

    assert.deepStrictEqual(completed.unscored, [ref]);
    assert.strictEqual(completed.members[0]?.result.kind, "unscored");
    assert.deepStrictEqual(
      completed.test.get("TOTAL"),
      nullOf({ base: "float", cardinality: "single" }),
    );
    assert.deepStrictEqual(
      completed.test.get("COUNTED"),
      nullOf({ base: "float", cardinality: "single" }),
    );
  });
});

describe("a pending answer with a hidden response", () => {
  it("proves the responses as graded, so the answer rebuilt from the map its write stored (every declared response, the hidden one NULL) digests alike and completes without mismatch", () => {
    const item = essayItem();
    const answerOf = (
      values: ReadonlyMap<string, Value>,
      evaluations: ReadonlyMap<number, Evaluation>,
    ) =>
      gradeAnswerWith(table, {
        answered: { item, kind: "item" },
        context: new Map(),
        evaluations,
        readAt: { microseconds: 2_000_000n },
        responses: { kind: "posted", values },
        session: fresh(noTake),
      });

    const first = answerOf(
      new Map<string, Value>([
        ["ESSAY", textValue("string", "An essay.")],
        ["PICK", textValue("identifier", "A")],
      ]),
      new Map(),
    );
    if ("failure" in first || first.result.kind !== "pending") {
      return assert.fail("pending");
    }

    assert.deepStrictEqual(
      first.responses.get("PICK"),
      nullOf({ base: "identifier", cardinality: "single" }),
    );

    const [demand] = first.result.demands;
    if (demand === undefined) {
      return assert.fail("a demand");
    }

    const rebuilt = answerOf(
      first.responses,
      new Map<number, Evaluation>([
        [demand.place, { kind: "answered", value: single("float", 0.5) }],
      ]),
    );
    if ("failure" in rebuilt || rebuilt.result.kind !== "done") {
      return assert.fail("completed");
    }

    assert.deepStrictEqual(proofOf(rebuilt).inputDigest, proofOf(first).inputDigest);
    assert.deepStrictEqual(proofOf(rebuilt).responses, proofOf(first).responses);
    assert.deepStrictEqual(rebuilt.result.outcomes.get("SCORE"), single("float", 0.5));
  });
});

/**
 * A text, which must not be empty.
 *
 * @param written - The text.
 * @returns It, as a Text.
 */
const word = (written: string): Text => (isText(written) ? written : assert.fail("empty text"));

/**
 * An item of a required choice `PICK` (min-choices 1) and a choice `HIDDEN` in a feedback block its
 * `FB` closes, so admission hides `HIDDEN`; `SEEN` is whether `HIDDEN` reached processing.
 *
 * @returns The compiled item.
 */
const requiredItem = (): CompiledItem => {
  const compiled = compileItemWith(
    element("qti-assessment-item", { adaptive: "false", identifier: "q" }, [
      element(
        "qti-response-declaration",
        { "base-type": "identifier", cardinality: "single", identifier: "HIDDEN" },
        [],
      ),
      element(
        "qti-response-declaration",
        { "base-type": "identifier", cardinality: "multiple", identifier: "PICK" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "identifier", cardinality: "single", identifier: "FB" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "boolean", cardinality: "single", identifier: "SEEN" },
        [],
      ),
      element("qti-item-body", {}, [
        element(
          "qti-choice-interaction",
          { "max-choices": "1", "min-choices": "1", "response-identifier": "PICK" },
          [element("qti-simple-choice", { identifier: "A" }, [])],
        ),
        element(
          "qti-feedback-block",
          { identifier: "open", "outcome-identifier": "FB", "show-hide": "show" },
          [
            element("qti-choice-interaction", { "response-identifier": "HIDDEN" }, [
              element("qti-simple-choice", { identifier: "B" }, []),
            ]),
          ],
        ),
      ]),
      element("qti-response-processing", {}, [
        setOutcome(
          "SEEN",
          element("qti-not", {}, [element("qti-is-null", {}, [variable("HIDDEN")])]),
        ),
        element("qti-response-condition", {}, [
          element("qti-response-if", {}, [
            element("qti-is-null", {}, [variable("PICK")]),
            setOutcome("SCORE", literal("float", "0")),
          ]),
          element("qti-response-else", {}, [setOutcome("SCORE", literal("float", "1"))]),
        ]),
      ]),
    ]),
    digest,
    table,
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * A sitting of two closing members of {@link requiredItem}, its individual part validating
 * responses (§7.19.7): q1 posts `HIDDEN` and no `PICK`, which validation would refuse of an
 * answer; q2 posts its `PICK`.
 *
 * @returns The sitting.
 */
const requiredSitting = (): SittingInput => {
  const item = requiredItem();
  const compiled = compileTestWith(
    element("qti-assessment-test", { identifier: "t" }, [
      element(
        "qti-test-part",
        { identifier: "p", "navigation-mode": "linear", "submission-mode": "individual" },
        [
          element("qti-item-session-control", { "validate-responses": "true" }, []),
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
          element("qti-assessment-item-ref", { href: "q2.xml", identifier: "q2" }, []),
        ],
      ),
    ]),
    digest,
    new Map([
      ["q1", item],
      ["q2", item],
    ]),
    table,
  );
  const member = (identifier: string, values: ReadonlyMap<string, Value>): ClosingMember => ({
    evaluations: new Map(),
    item,
    ref: { identifier, occurrence: 1n },
    responses: { kind: "posted", values },
    session: fresh(noTake),
  });

  return {
    carried: [],
    closing: [
      member(
        "q1",
        new Map<string, Value>([
          ["HIDDEN", textValue("identifier", "B")],
          ["PICK", nullOf({ base: "identifier", cardinality: "multiple" })],
        ]),
      ),
      member(
        "q2",
        new Map<string, Value>([
          ["HIDDEN", nullOf({ base: "identifier", cardinality: "single" })],
          ["PICK", container("multiple", "identifier", [word("A")])],
        ]),
      ),
    ],
    context: new Map(),
    fed: noFed,
    pending: [],
    readAt: { microseconds: 3_000_000n },
    startedAt: { microseconds: 1_000_000n },
    test: compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail),
    testSeed: seed,
    unpresented: [],
  };
};

describe("a sitting's admission", () => {
  it("hides a response in a sitting as in an answer: HIDDEN reaches processing as NULL (§5.148)", () => {
    const graded = gradeSittingWith(table, requiredSitting());
    if ("failure" in graded || graded.kind !== "done") {
      return assert.fail("graded");
    }

    const [q1] = graded.members;
    assert.deepStrictEqual(
      q1?.result.kind === "done" ? q1.result.outcomes.get("SEEN") : undefined,
      single("boolean", false),
    );
    assert.deepStrictEqual(
      q1?.read.digest,
      valuesDigest(
        new Map<string, Value>([
          ["HIDDEN", nullOf({ base: "identifier", cardinality: "single" })],
          ["PICK", nullOf({ base: "identifier", cardinality: "multiple" })],
        ]),
      ),
    );
  });

  it("never refuses at the sitting's end, validate-responses governing an answer alone (§7.19.7): the member validation would refuse is graded as it stands", () => {
    const sitting = requiredSitting();
    const graded = gradeSittingWith(table, sitting);
    if ("failure" in graded || graded.kind !== "done") {
      return assert.fail("done");
    }

    assert.deepStrictEqual(
      graded.members.map((member) => member.result.kind),
      ["done", "done"],
    );

    const [q1] = sitting.closing;
    const { test } = sitting;
    const answered = gradeAnswerWith(table, {
      answered: { kind: "member", ref: "q1", test },
      context: new Map(),
      evaluations: new Map(),
      readAt: { microseconds: 2n },
      responses: q1?.responses ?? assert.fail("q1"),
      session: fresh(noTake),
    });
    assert.isTrue(
      !("failure" in answered) && answered.result.kind === "refused",
      "the same responses as the candidate's answer are refused, so the end's grade is no accident",
    );
  });

  it("ends a sitting with a 3-word essay its 50-word pattern-mask would refuse of an answer under validate-responses: never refused, its demand made and its rubric's score its SCORE", () => {
    const compiledItem = compileItemOver(
      element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
        element(
          "qti-response-declaration",
          { "base-type": "string", cardinality: "single", identifier: "ESSAY" },
          [],
        ),
        element(
          "qti-outcome-declaration",
          {
            "base-type": "float",
            cardinality: "single",
            identifier: "SCORE",
            "normal-maximum": "1",
          },
          [],
        ),
        element("qti-item-body", {}, [
          element(
            "qti-extended-text-interaction",
            {
              "pattern-mask": String.raw`(\S+\s+){49}\S+(\s+\S+)*`,
              "response-identifier": "ESSAY",
            },
            [],
          ),
        ]),
        element("qti-response-processing", {}, [
          setOutcome(
            "SCORE",
            element("qti-custom-operator", { definition: essayScoreUri }, [
              variable("ESSAY"),
              literal("float", "1"),
            ]),
          ),
        ]),
      ]),
      digest,
      table,
      ({ definition }) => (definition === essayScoreUri ? essayScore : undefined),
      noRubrics,
    );
    const item = compiledItem.ok ? compiledItem.value : assert.fail(compiledItem.refusal.detail);
    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        element(
          "qti-test-part",
          { identifier: "p", "navigation-mode": "linear", "submission-mode": "individual" },
          [
            element("qti-item-session-control", { "validate-responses": "true" }, []),
            element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
          ],
        ),
      ]),
      digest,
      new Map([["q1", item]]),
      table,
    );
    const test = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const responses: Submitted = {
      kind: "posted",
      values: new Map([["ESSAY", textValue("string", "Three short words")]]),
    };
    const answered = gradeAnswerWith(table, {
      answered: { kind: "member", ref: "q1", test },
      context: new Map(),
      evaluations: new Map(),
      readAt: { microseconds: 2n },
      responses,
      session: fresh(noTake),
    });
    assert.deepStrictEqual(
      "failure" in answered || answered.result.kind !== "refused"
        ? undefined
        : answered.result.admission.reasons.map((reason) => reason.code),
      ["patternMismatch"],
    );

    const member = (evaluations: ReadonlyMap<number, Evaluation>): ClosingMember => ({
      evaluations,
      item,
      ref: { identifier: "q1", occurrence: 1n },
      responses,
      session: fresh(noTake),
    });
    const sitting: SittingInput = {
      carried: [],
      closing: [member(new Map())],
      context: new Map(),
      fed: noFed,
      pending: [],
      readAt: { microseconds: 3_000_000n },
      startedAt: { microseconds: 1_000_000n },
      test,
      testSeed: seed,
      unpresented: [],
    };
    const pendingGrade = gradeSittingWith(table, sitting);
    if ("failure" in pendingGrade || pendingGrade.kind !== "pending") {
      return assert.fail("pending");
    }

    const completed = completePendingWith(table, {
      ...sitting,
      closing: [
        member(
          new Map<number, Evaluation>(
            pendingGrade.demands.map((demand) => [
              demand.place,
              { kind: "answered", value: single("float", 0.4) },
            ]),
          ),
        ),
      ],
      pendingGrade,
    });
    if ("failure" in completed || completed.kind !== "done") {
      return assert.fail("done");
    }

    const [graded] = completed.members;
    assert.deepStrictEqual(
      graded?.result.kind === "done" ? graded.result.outcomes.get("SCORE") : undefined,
      single("float", 0.4),
    );
  });

  it("holds a posted map to every declared response: a map missing one is a broken contract and dies, and one naming it NULL grades it as NULL", () => {
    const item = requiredItem();
    const answerOf = (values: ReadonlyMap<string, Value>) =>
      gradeAnswerWith(table, {
        answered: { item, kind: "item" },
        context: new Map(),
        evaluations: new Map(),
        readAt: { microseconds: 2n },
        responses: { kind: "posted", values },
        session: fresh(noTake),
      });

    const missing = new Map([["PICK", nullOf({ base: "identifier", cardinality: "multiple" })]]);
    assert.throws(() => {
      answerOf(missing);
    }, BrokenContractError);

    const graded = answerOf(
      new Map<string, Value>([
        ["HIDDEN", nullOf({ base: "identifier", cardinality: "single" })],
        ["PICK", nullOf({ base: "identifier", cardinality: "multiple" })],
      ]),
    );
    assert.deepStrictEqual(
      "result" in graded && graded.result.kind === "done"
        ? graded.result.outcomes.get("SEEN")
        : undefined,
      single("boolean", false),
    );
  });

  it("validates nothing in a simultaneous part, a candidate's submission there graded as it stands (§7.19.7: only applicable in an individual part)", () => {
    const sitting = requiredSitting();
    const simultaneous = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        element(
          "qti-test-part",
          { identifier: "p", "navigation-mode": "linear", "submission-mode": "simultaneous" },
          [
            element("qti-item-session-control", { "validate-responses": "true" }, []),
            element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
            element("qti-assessment-item-ref", { href: "q2.xml", identifier: "q2" }, []),
          ],
        ),
      ]),
      digest,
      new Map([
        ["q1", requiredItem()],
        ["q2", requiredItem()],
      ]),
      table,
    );
    const graded = gradeSittingWith(table, {
      ...sitting,
      test: simultaneous.ok ? simultaneous.value : assert.fail(simultaneous.refusal.detail),
    });
    assert.isTrue(!("failure" in graded) && graded.kind === "done");
  });
});

describe("a save's admission", () => {
  it("refuses a save for tier (a) alone (reading `response-limits`): a choice the interaction lists none of, and more than its max-choices, but never a min-choices under validate-responses' tier (b), which an answer of the same values meets", () => {
    const item = requiredItem();
    const saved = (pick: Value) =>
      admitSave(
        item,
        fresh(noTake),
        new Map<string, Value>([
          ["HIDDEN", nullOf({ base: "identifier", cardinality: "single" })],
          ["PICK", pick],
        ]),
      );
    const codes = (pick: Value) => saved(pick).reasons.map((reason) => reason.code);

    assert.deepStrictEqual(codes(container("multiple", "identifier", [word("A")])), []);
    assert.deepStrictEqual(codes(container("multiple", "identifier", [word("Z")])), [
      "unknownChoice",
    ]);
    assert.deepStrictEqual(codes(container("multiple", "identifier", [word("A"), word("Z")])), [
      "unknownChoice",
      "atMost",
    ]);

    const none = nullOf({ base: "identifier", cardinality: "multiple" });
    assert.deepStrictEqual(codes(none), []);
    const answered = gradeAnswerWith(table, {
      answered: validatingMember(item),
      context: new Map(),
      evaluations: new Map(),
      readAt: { microseconds: 2n },
      responses: {
        kind: "posted",
        values: new Map<string, Value>([
          ["HIDDEN", nullOf({ base: "identifier", cardinality: "single" })],
          ["PICK", none],
        ]),
      },
      session: fresh(noTake),
    });
    assert.deepStrictEqual(
      "failure" in answered || answered.result.kind !== "refused"
        ? undefined
        : answered.result.admission.reasons.map((reason) => reason.code),
      ["atLeast"],
    );
  });

  it("reads its session's values in force, as an answer does: HIDDEN is hidden while FB is NULL and shown once the last processed attempt left FB open (§5.148)", () => {
    const item = requiredItem();
    const values = new Map<string, Value>([
      ["HIDDEN", textValue("identifier", "B")],
      ["PICK", container("multiple", "identifier", [word("A")])],
    ]);

    assert.deepStrictEqual(admitSave(item, fresh(noTake), values).hidden, ["HIDDEN"]);
    assert.deepStrictEqual(
      admitSave(
        item,
        {
          ...fresh(noTake),
          prior: {
            at: { microseconds: 1n },
            kind: "processed",
            outcomes: new Map([["FB", textValue("identifier", "open")]]),
          },
        },
        values,
      ).hidden,
      [],
    );
  });

  it("holds a saved map to every declared response, as a posted one: a map missing one is a broken contract", () => {
    assert.throws(() => {
      admitSave(
        requiredItem(),
        fresh(noTake),
        new Map([["PICK", nullOf({ base: "identifier", cardinality: "multiple" })]]),
      );
    }, BrokenContractError);
  });
});

describe("a sitting's members", () => {
  it("reads a member's built-ins and counts a selected, unpresented member at its declared start, in the test's order (§2.2.2, §2.11.2)", () => {
    const item = itemOf(false, [scoring]);
    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        outcome("AATT", "integer", "single"),
        outcome("ADUR", "float", "single"),
        outcome("STATUS", "identifier", "single"),
        outcome("SELECTED", "integer", "single"),
        outcome("SCORES", "float", "multiple"),
        outcome("MAXTOTAL", "float", "single"),
        element("qti-test-part", { identifier: "p" }, [
          element("qti-assessment-item-ref", { href: "q2.xml", identifier: "q2" }, []),
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, []),
        ]),
        element("qti-outcome-processing", {}, [
          setOutcome("AATT", variable("q1.numAttempts")),
          setOutcome("ADUR", variable("q1.duration")),
          setOutcome("STATUS", variable("q2.completionStatus")),
          setOutcome("SELECTED", element("qti-number-selected", {}, [])),
          setOutcome(
            "SCORES",
            element("qti-test-variables", { "variable-identifier": "SCORE" }, []),
          ),
          setOutcome(
            "MAXTOTAL",
            element("qti-sum", {}, [
              element("qti-outcome-maximum", { "outcome-identifier": "SCORE" }, []),
            ]),
          ),
        ]),
      ]),
      digest,
      new Map([
        ["q1", item],
        ["q2", item],
      ]),
      table,
    );
    const test = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);

    const graded = gradeSittingWith(table, {
      carried: [],
      closing: [
        {
          evaluations: new Map(),
          item,
          ref: { identifier: "q1", occurrence: 1n },
          responses: { kind: "default" },
          session: fresh(noTake),
        },
      ],
      context: new Map(),
      fed: noFed,
      pending: [],
      readAt: { microseconds: 3_000_000n },
      startedAt: { microseconds: 1_000_000n },
      test,
      testSeed: seed,
      unpresented: [{ item, ref: { identifier: "q2", occurrence: 1n } }],
    });
    if (!("kind" in graded) || graded.kind !== "done") {
      return assert.fail("graded");
    }

    assert.deepStrictEqual(graded.test.get("AATT"), single("integer", 1n));
    assert.deepStrictEqual(graded.test.get("ADUR"), single("float", 12));
    assert.deepStrictEqual(graded.test.get("STATUS"), textValue("identifier", "not_attempted"));
    assert.deepStrictEqual(graded.test.get("SELECTED"), single("integer", 2n));
    assert.deepStrictEqual(graded.test.get("SCORES"), container("multiple", "float", [0, 0.5]));
    assert.deepStrictEqual(graded.test.get("MAXTOTAL"), single("float", 4));
  });
});

describe("a test's template defaults", () => {
  it("evaluates each item ref's template default in the test's scope before the item's take (§5.152)", () => {
    const item = unkeyedItemOf(false, []);
    const compiled = compileTestWith(
      element("qti-assessment-test", { identifier: "t" }, [
        element("qti-test-part", { identifier: "p" }, [
          element("qti-assessment-item-ref", { href: "q1.xml", identifier: "q1" }, [
            element("qti-template-default", { "template-identifier": "FLAG" }, [
              literal("boolean", "true"),
            ]),
          ]),
        ]),
      ]),
      digest,
      new Map([["q1", item]]),
      table,
    );
    const test = compiled.ok ? compiled.value : assert.fail("compiled");
    const defaults = templateDefaultsWith(table, test, "q1", new Map(), seed);
    assert.deepStrictEqual(
      "failure" in defaults ? undefined : defaults.get("FLAG"),
      single("boolean", true),
    );
  });
});

/**
 * An item with a hint button: an End Attempt bound to `HINT`, writing `count-attempt`.
 *
 * @param countAttempt - The attribute as written.
 * @returns The compiled item.
 */
const hinted = (countAttempt: string): CompiledItem => {
  const compiled = compileItemWith(
    element("qti-assessment-item", { adaptive: "true", identifier: "q1" }, [
      element(
        "qti-response-declaration",
        { "base-type": "boolean", cardinality: "single", identifier: "HINT" },
        [],
      ),
      element(
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
        [],
      ),
      element(
        "qti-response-declaration",
        { "base-type": "identifier", cardinality: "multiple", identifier: "PICK" },
        [],
      ),
      element("qti-item-body", {}, [
        element(
          "qti-choice-interaction",
          { "max-choices": "1", "min-choices": "1", "response-identifier": "PICK" },
          [element("qti-simple-choice", { identifier: "A" }, [])],
        ),
        element(
          "qti-end-attempt-interaction",
          { "count-attempt": countAttempt, "response-identifier": "HINT", title: "Hint" },
          [],
        ),
      ]),
      element("qti-response-processing", {}, [setOutcome("SCORE", literal("float", "1"))]),
    ]),
    digest,
    table,
    noRubrics,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * What a press of the hint leaves, nothing picked.
 *
 * @param countAttempt - The End Attempt's `count-attempt`.
 * @param validate - The session's `validate-responses`.
 * @returns `numAttempts` after the press, or `refused`.
 */
const pressed = (countAttempt: string, validate: boolean): bigint | "failed" | "refused" => {
  const item = hinted(countAttempt);
  const graded = gradeAnswerWith(table, {
    answered: validate ? validatingMember(item) : { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 2n },
    responses: {
      at: { microseconds: 1n },
      kind: "save",
      values: new Map<string, Value>([
        ["HINT", single("boolean", true)],
        ["PICK", nullOf({ base: "identifier", cardinality: "multiple" })],
      ]),
    },
    session: fresh(noTake),
  });
  if (!("result" in graded)) {
    return "failed";
  }

  return graded.result.kind === "done" ? graded.result.numAttempts : "refused";
};

describe("an End Attempt's count-attempt", () => {
  it("leaves numAttempts where it was for an attempt ended through one written false, and counts one written true (reading `end-attempt-count`)", () => {
    assert.strictEqual(pressed("false", false), 0n);
    assert.strictEqual(pressed("true", false), 1n);
  });

  it("validates no attempt ended through one written false, under validate-responses too, but one written true (reading `end-attempt-validation`)", () => {
    assert.strictEqual(pressed("false", true), 0n);
    assert.strictEqual(pressed("true", true), "refused");
  });
});
