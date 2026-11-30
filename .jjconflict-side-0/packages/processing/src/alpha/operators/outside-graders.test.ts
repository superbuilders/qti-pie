import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { recordedOperator } from "#processing/operator.ts";
import { customOperators } from "#processing/operators/custom.ts";
import {
  customOperatorIn,
  customOperatorOf,
  definitionDigest,
  registered,
} from "#processing/registry.ts";
import { element, nodeOf, testContext, testRun } from "#processing/test/run.ts";
import { nullOf, single } from "#processing/value.ts";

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
  maximum: undefined,
  operands: [],
  result: { base: "float", cardinality: "single" },
});

/**
 * The tests' URI-keyed operator, beside it in one table.
 */
const byUri = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { definition: "urn:test:essay", kind: "uri" },
  maximum: undefined,
  operands: [],
  result: { cardinality: "record" },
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
        maximum: undefined,
        operands: [],
        operator: "test-essay-grader",
        place: 0,
        result: { base: "float", cardinality: "single" },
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
