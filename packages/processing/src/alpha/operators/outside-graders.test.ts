import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { alphaDefinitionPrefix, asked, recordedOperator } from "#processing/operator.ts";
import type { RecordedReply } from "#processing/operator.ts";
import { customOperators } from "#processing/operators/custom.ts";
import {
  customOperatorIn,
  customOperatorOf,
  definitionDigest,
  recordedReply,
  recordedReplyIn,
  registered,
} from "#processing/registry.ts";
import { BrokenContractError } from "#processing/invariant.ts";
import { rubricReply } from "#processing/alpha/operators/rubric-score.ts";
import type { Demand } from "#processing/run.ts";
import { essayRubric } from "#processing/test/rubric-item.ts";
import {
  element,
  floatReply,
  nodeOf,
  recordReply,
  testContext,
  testRun,
} from "#processing/test/run.ts";
import { nullOf, recordOf, single, textValue } from "#processing/value.ts";
import type { ValueType } from "#processing/value.ts";

/**
 * A synthetic external grader's endpoint: what a live essay writes as its `definition`, made up,
 * since no live endpoint may appear in this repository.
 */
const graderUri = "https://grader.example/essay/submit";

/**
 * The tests' digest-keyed grader: no operands, its score a float, keyed by {@link graderUri}'s
 * SHA-256.
 */
const grader = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { digest: definitionDigest(graderUri), kind: "sha256", name: "test-essay-grader" },
  operands: [],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => asked,
});

/**
 * The tests' URI-keyed operator, beside it in one table.
 */
const byUri = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { definition: "urn:test:essay", kind: "uri" },
  operands: [],
  reply: recordReply,
  result: { cardinality: "record" },
  rubric: undefined,
  settle: () => asked,
});

const table = [grader, byUri] as const;

const byNames = customOperatorIn(table);

/**
 * The table's operator a `definition` names, written with no class.
 *
 * @param definition - The definition.
 * @returns The operator.
 */
const lookup = (definition: string) => byNames({ class: undefined, definition });

/**
 * A digest as a key holds it: 64 lowercase hex digits.
 */
const lowercaseDigest = regex("^[0-9a-f]{64}$", "u");

/**
 * An outside grader's generic name: an essay grader's, or its host's kind and its digest's first
 * twelve digits.
 */
const graderName = regex("^(?:alpha-essay-[a-z-]+|[a-z-]+-[0-9a-f]{12})$", "u");

/**
 * Any URL a module could write.
 */
const anyUrl = regex("https?://", "u");

const floatType = { kind: "typed", type: { base: "float", cardinality: "single" } } as const;

describe("an operator keyed by the SHA-256 of its definition", () => {
  it("is found by the URI a document writes, its digest computed, beside an operator keyed by its URI", () => {
    assert.strictEqual(
      definitionDigest("abc"),
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    assert.strictEqual(lookup(graderUri), grader);
    assert.strictEqual(lookup("urn:test:essay"), byUri);
    assert.strictEqual(grader.name, "test-essay-grader");
  });

  it("is missed by a URI one byte away, and by its digest written as the definition", () => {
    assert.isUndefined(lookup(`${graderUri}/`));
    assert.isUndefined(lookup(graderUri.replace("submit", "submiT")));
    assert.isUndefined(lookup(definitionDigest(graderUri)));
  });

  it("compiles, demands its answer by its name with no maximum, gives NULL meanwhile and its recorded answer once in (D7, D8)", () => {
    const call = customOperators["custom-operator"].read(
      element("qti-custom-operator", { class: "com.example.Grader", definition: graderUri }, []),
      testContext({ declared: {}, operators: table }),
      0,
    );
    const node = nodeOf(
      "custom-operator",
      [],
      call.ok ? call.value : assert.fail(call.refusal.detail),
      floatType,
    );

    const pending = testRun(customOperators, {}, {});
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(node, pending.run),
      nullOf({ base: "float", cardinality: "single" }),
    );
    assert.deepStrictEqual(pending.recorder.demands, [
      {
        operands: [],
        operator: "test-essay-grader",
        place: 0,
        result: { base: "float", cardinality: "single" },
        rubric: undefined,
        site: { definition: graderUri, outcome: undefined, response: undefined },
      },
    ]);

    const answered = testRun(
      customOperators,
      {},
      { recorded: new Map([[0, { kind: "answered", value: single("float", 0.5) }]]) },
    );
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(node, answered.run),
      single("float", 0.5),
    );
    assert.deepStrictEqual(answered.recorder.demands, []);
  });

  it("refuses an operand it does not take by its name, never the URI", () => {
    const refused = customOperators["custom-operator"].read(
      element("qti-custom-operator", { definition: graderUri }, [element("qti-null", {}, [])]),
      testContext({ declared: {}, operators: table }),
      0,
    );
    const refusal = refused.ok ? assert.fail("the operand was taken") : refused.refusal;
    assert.strictEqual(refusal.code, "arity");
    assert.include(refusal.detail, "test-essay-grader");
    assert.notInclude(refusal.detail, graderUri);
  });
});

describe("the registry's external essay graders", () => {
  const keyed = registered.flatMap(({ key }) => (key.kind === "sha256" ? [key] : []));

  it("keys each by a distinct SHA-256 in lowercase hex, named generically, and records each", () => {
    assert.strictEqual(keyed.length, 115);
    assert.strictEqual(new Set(keyed.map((key) => key.digest)).size, keyed.length);
    for (const key of keyed) {
      assert.match(key.digest, lowercaseDigest);
      assert.match(key.name, graderName);
    }

    assert.includeMembers(
      keyed.map((key) => key.name),
      [
        "alpha-essay-submit",
        "alpha-essay-ai-grading",
        "alpha-essay-ap-grade",
        "alpha-essay-cs-autograde",
      ],
    );
    for (const operator of registered) {
      if (operator.key.kind === "sha256") {
        assert.strictEqual(operator.kind, "recorded");
        assert.deepStrictEqual(operator.kind === "recorded" ? operator.operands : undefined, []);
      }
    }
  });

  it("lists no endpoint a synthetic one would find, and keeps the production lookup the table's", () => {
    assert.isUndefined(customOperatorOf({ class: undefined, definition: graderUri }));
    assert.isUndefined(
      customOperatorOf({ class: undefined, definition: definitionDigest(graderUri) }),
    );
  });

  it("writes no URL into a module of the registry", () => {
    const sources = path.join(import.meta.dirname);
    const modules = [
      path.join(sources, "..", "..", "registry.ts"),
      ...readdirSync(sources)
        .filter((file) => file.endsWith(".ts"))
        .map((file) => path.join(sources, file)),
    ];
    const urls = modules.filter(
      (file) => !file.endsWith(".test.ts") && anyUrl.test(readFileSync(file, "utf8")),
    );

    assert.isAbove(modules.length, 10);
    assert.deepStrictEqual(urls, []);
  });
});

/**
 * A demand of an operator with no operands, as a grade makes it.
 *
 * @param operator - The operator's name, as the demand carries it.
 * @param result - The answer's type.
 * @returns The demand.
 */
const demandOf = (operator: string, result: ValueType): Demand => ({
  operands: [],
  operator,
  place: 0,
  result,
  rubric: undefined,
  site: { definition: undefined, outcome: "SCORE", response: undefined },
});

const floatResult = { base: "float", cardinality: "single" } as const;

const recordResult = { cardinality: "record" } as const;

describe("a grader's reply to a demand", () => {
  it("is the value the demand's operator takes by its own rule, named as the demand names it: an outside grader's score held to its scale (1 for the essay graders), and a record grader's SCORE with its feedback under both feedback and FEEDBACK as the live items read it, never a decline", () => {
    const written = textValue("string", "Strong.");
    const strong = written.kind === "single" ? written : assert.fail("text");
    const reply = (operator: string, result: ValueType, given: RecordedReply) =>
      recordedReply(demandOf(operator, result), given);

    assert.deepStrictEqual(
      reply("alpha-essay-submit", floatResult, { feedback: "ok", kind: "score", score: 0.75 }),
      { kind: "reply", value: single("float", 0.75) },
    );
    assert.deepStrictEqual(
      reply("alpha-essay-submit", floatResult, { feedback: "", kind: "score", score: 7 }),
      {
        kind: "reply",
        value: single("float", 1),
      },
    );
    assert.deepStrictEqual(
      reply("alpha-essay-ai-grading", floatResult, { feedback: "", kind: "score", score: -1 }),
      { kind: "reply", value: single("float", 0) },
    );
    assert.deepStrictEqual(
      reply("alpha-essay-ap-grade", recordResult, {
        feedback: "Strong.",
        kind: "score",
        score: 0.5,
      }),
      {
        kind: "reply",
        value: {
          fields: [
            { name: "FEEDBACK", value: strong },
            { name: "SCORE", value: single("float", 0.5) },
            { name: "feedback", value: strong },
          ],
          kind: "record",
        },
      },
    );
    assert.deepStrictEqual(
      reply("alpha-essay-cs-autograde", recordResult, {
        feedback: "",
        kind: "score",
        score: Number.NaN,
      }),
      { kind: "reply", value: recordOf([{ name: "SCORE", value: single("float", 0) }]) },
    );
    assert.deepStrictEqual(
      reply("com.alpha-1edtech.FRQGraderScore", floatResult, {
        feedback: "",
        kind: "score",
        score: 70,
      }),
      { kind: "reply", value: single("float", 70) },
    );
  });

  it("takes a target-typed grader's answer type from its demand: a float where its outcome is one, a record where it is", () => {
    const name = "timeback-grade-legacy-da093733b40c";
    assert.deepStrictEqual(
      recordedReply(demandOf(name, floatResult), { feedback: "", kind: "score", score: 1 }),
      {
        kind: "reply",
        value: single("float", 1),
      },
    );
    assert.deepStrictEqual(
      recordedReply(demandOf(name, recordResult), { feedback: "", kind: "score", score: 1 }),
      { kind: "reply", value: recordOf([{ name: "SCORE", value: single("float", 1) }]) },
    );
  });

  it("is rubric-score's rule for a rubric-score demand: a level for each of its rubric's criteria a record of their score, a level past its top a decline", () => {
    const rubric = (ideas: number) =>
      recordedReply(
        {
          ...demandOf(`${alphaDefinitionPrefix}rubric-score`, recordResult),
          rubric: essayRubric,
        },
        {
          feedback: "",
          kind: "levels",
          levels: [
            { criterion: "ideas", level: ideas },
            { criterion: "conventions", level: 1 },
          ],
        },
      );

    assert.deepStrictEqual(
      rubric(1),
      rubricReply(essayRubric, {
        feedback: "",
        kind: "levels",
        levels: [
          { criterion: "ideas", level: 1 },
          { criterion: "conventions", level: 1 },
        ],
      }),
    );
    assert.strictEqual(rubric(1).kind, "reply");
    assert.deepStrictEqual(rubric(3), { kind: "decline", reason: "out-of-range" });
    assert.deepStrictEqual(rubric(Number.NaN), { kind: "decline", reason: "not-finite" });
  });

  it("finds no rule by an endpoint's URI or a name the registry lists no recorded operator under, a broken contract", () => {
    assert.throws(() => {
      recordedReply(demandOf(graderUri, floatResult), { feedback: "", kind: "score", score: 1 });
    }, BrokenContractError);
    assert.throws(() => {
      recordedReply(demandOf(`${alphaDefinitionPrefix}markup-text`, floatResult), {
        feedback: "",
        kind: "score",
        score: 1,
      });
    }, BrokenContractError);
  });

  it("refuses a table whose recorded operators share a name but not a reply rule, and answers by the table's own", () => {
    const twin = recordedOperator({
      essay: { kind: "none" },
      handoff: false,
      key: {
        digest: definitionDigest(`${graderUri}/2`),
        kind: "sha256",
        name: "test-essay-grader",
      },
      operands: [],
      reply: () => ({ kind: "decline", reason: "not-finite" }),
      result: { base: "float", cardinality: "single" },
      rubric: undefined,
      settle: () => asked,
    });
    assert.throws(() => {
      recordedReplyIn([grader, twin]);
    }, BrokenContractError);
    assert.deepStrictEqual(
      recordedReplyIn(table)(demandOf("test-essay-grader", floatResult), {
        feedback: "",
        kind: "score",
        score: 2,
      }),
      { kind: "reply", value: single("float", 2) },
    );
  });
});
