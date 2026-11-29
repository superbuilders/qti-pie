import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { alphaDefinitionPrefix, declineOf, recordedOperator } from "#processing/operator.ts";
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
import { element, nodeOf, testContext, testRun } from "#processing/test/run.ts";
import { nullOf, single, textValue } from "#processing/value.ts";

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
  key: { digest: definitionDigest(graderUri), kind: "sha256", name: "test-essay-grader" },
  maximum: undefined,
  operands: [],
  reply: (reply) => declineOf(reply) ?? { kind: "reply", value: single("float", reply.score) },
  result: { base: "float", cardinality: "single" },
});

/**
 * The tests' URI-keyed operator, beside it in one table.
 */
const byUri = recordedOperator({
  key: { definition: "urn:test:essay", kind: "uri" },
  maximum: undefined,
  operands: [],
  reply: () => ({ kind: "decline", reason: "not-finite" }),
  result: { cardinality: "record" },
});

const table = [grader, byUri] as const;

const lookup = customOperatorIn(table);

/**
 * A digest as a key holds it: 64 lowercase hex digits.
 */
const lowercaseDigest = regex("^[0-9a-f]{64}$", "u");

/**
 * A generic essay grader's name.
 */
const essayName = regex("^alpha-essay-[a-z-]+$", "u");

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
      { maximum: undefined, operands: [], operator: "test-essay-grader", place: 0 },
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
    assert.strictEqual(keyed.length, 5);
    assert.strictEqual(new Set(keyed.map((key) => key.digest)).size, keyed.length);
    for (const key of keyed) {
      assert.match(key.digest, lowercaseDigest);
      assert.match(key.name, essayName);
    }

    assert.deepStrictEqual(
      new Set(keyed.map((key) => key.name)),
      new Set([
        "alpha-essay-submit",
        "alpha-essay-ai-grading",
        "alpha-essay-ap-grade",
        "alpha-essay-cs-autograde",
      ]),
    );
    for (const operator of registered) {
      if (operator.key.kind === "sha256") {
        assert.strictEqual(operator.kind, "recorded");
        assert.deepStrictEqual(operator.operands, []);
      }
    }
  });

  it("lists no endpoint a synthetic one would find, and keeps the production lookup the table's", () => {
    assert.isUndefined(customOperatorOf(graderUri));
    assert.isUndefined(customOperatorOf(definitionDigest(graderUri)));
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

describe("a grader's reply to a demand", () => {
  it("is the recorded value by the operator the demand names (Demand.operator), by its URI or its generic name, a record grader's feedback under both feedback and FEEDBACK as the live items read it, and a decline with its reason", () => {
    assert.deepStrictEqual(
      recordedReply(`${alphaDefinitionPrefix}rubric-score`, { feedback: "", maximum: 4, score: 3 }),
      {
        kind: "reply",
        value: { fields: [{ name: "score", value: single("float", 3) }], kind: "record" },
      },
    );
    assert.deepStrictEqual(
      recordedReply(`${alphaDefinitionPrefix}rubric-score`, { feedback: "", maximum: 4, score: 5 }),
      { kind: "decline", reason: "out-of-range" },
    );
    assert.deepStrictEqual(
      recordedReply("alpha-essay-submit", { feedback: "ok", maximum: 1, score: 0.75 }),
      { kind: "reply", value: single("float", 0.75) },
    );
    assert.deepStrictEqual(
      recordedReply("alpha-essay-submit", { feedback: "", maximum: undefined, score: 7 }),
      { kind: "reply", value: single("float", 7) },
    );
    assert.deepStrictEqual(
      recordedReply("alpha-essay-ai-grading", { feedback: "", maximum: undefined, score: -1 }),
      { kind: "decline", reason: "out-of-range" },
    );

    const strong = textValue("string", "Strong.");
    const strongField = strong.kind === "single" ? strong : assert.fail("text");

    assert.deepStrictEqual(
      recordedReply("alpha-essay-ap-grade", { feedback: "Strong.", maximum: 6, score: 5 }),
      {
        kind: "reply",
        value: {
          fields: [
            { name: "FEEDBACK", value: strongField },
            { name: "SCORE", value: single("float", 5) },
            { name: "feedback", value: strongField },
          ],
          kind: "record",
        },
      },
    );
    assert.deepStrictEqual(
      recordedReply("alpha-essay-cs-autograde", { feedback: "", maximum: 6, score: 4 }),
      {
        kind: "reply",
        value: { fields: [{ name: "SCORE", value: single("float", 4) }], kind: "record" },
      },
    );
    assert.deepStrictEqual(
      recordedReply("alpha-essay-cs-autograde", { feedback: "", maximum: 6, score: Number.NaN }),
      { kind: "decline", reason: "not-finite" },
    );
  });

  it("finds no rule by an endpoint's URI or a name the registry lists no recorded operator under, a broken contract", () => {
    assert.throws(() => {
      recordedReply(graderUri, { feedback: "", maximum: 1, score: 1 });
    }, BrokenContractError);
    assert.throws(() => {
      recordedReply(`${alphaDefinitionPrefix}markup-text`, { feedback: "", maximum: 1, score: 1 });
    }, BrokenContractError);
  });

  it("refuses a table whose recorded operators share a name but not a reply rule", () => {
    const twin = recordedOperator({
      key: {
        digest: definitionDigest(`${graderUri}/2`),
        kind: "sha256",
        name: "test-essay-grader",
      },
      maximum: undefined,
      operands: [],
      reply: () => ({ kind: "decline", reason: "not-finite" }),
      result: { base: "float", cardinality: "single" },
    });
    assert.throws(() => {
      recordedReplyIn([grader, twin]);
    }, BrokenContractError);
    assert.deepStrictEqual(
      recordedReplyIn(table)("test-essay-grader", { feedback: "", maximum: 1, score: 1 }),
      { kind: "reply", value: single("float", 1) },
    );
  });
});
