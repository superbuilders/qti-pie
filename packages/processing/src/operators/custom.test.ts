import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import {
  alphaDefinitionPrefix,
  asked,
  inlineOperator,
  recordedOperator,
} from "#processing/operator.ts";
import { readSingle, writeValue } from "#processing/lexical.ts";
import type { LiteralType, OperandSpec } from "#processing/operator.ts";
import { customOperators, writtenLiteral } from "#processing/operators/custom.ts";
import { ofBase } from "#processing/operators/containers.ts";
import { registered } from "#processing/registry.ts";
import { valuesOperators } from "#processing/operators/values.ts";
import {
  element,
  floatReply,
  literal,
  nodeOf,
  testContext,
  testRun,
  text,
} from "#processing/test/run.ts";
import { baseTypes, container, nullOf, single, singlesOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * An inline operator of the tests': its text repeated as often as its literal count says, a NULL
 * count read as once.
 */
const repeated = inlineOperator({
  apply: ([written, times]) => textValue("string", written.value.repeat(times)),
  definition: "urn:test:repeat",
  operands: [
    { form: "expression", name: "text", type: { base: "string", cardinality: "single" } },
    {
      form: "literal",
      name: "times",
      parse: (value: Value) => {
        if (value.kind === "null") {
          return 1;
        }

        return value.kind === "single" && value.base === "integer" && value.value > 0n
          ? Number(value.value)
          : undefined;
      },
      type: { base: "integer", cardinality: "single" },
    },
  ],
  result: { base: "string", cardinality: "single" },
});

/**
 * A recorded operator of the tests': an essay's score, out of its maximum.
 */
const scored = recordedOperator({
  essay: { at: 0, kind: "operand" },
  handoff: false,
  key: { definition: `${alphaDefinitionPrefix}test-score`, kind: "uri" },
  operands: [
    { form: "expression", name: "essay", type: { base: "string", cardinality: "single" } },
    { form: "expression", name: "maximum", type: { base: "float", cardinality: "single" } },
  ],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => asked,
});

/**
 * A recorded operator of the tests' written with no operands, as an outside grader is: it declares
 * no essay operand.
 */
const graded = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { definition: "urn:test:graded", kind: "uri" },
  operands: [],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => asked,
});

const context = testContext({
  declared: {},
  essays: ["ESSAY"],
  operators: [repeated, scored, graded],
});

const operators = Object.freeze({ ...customOperators, ...valuesOperators });

/**
 * Read a custom operator element.
 *
 * @param definition - Its `definition`.
 * @param children - Its operand elements.
 * @returns What the family reads.
 */
const read = (definition: string, children: Parameters<typeof element>[2]) =>
  customOperators["custom-operator"].read(
    element("qti-custom-operator", { definition }, children),
    context,
    9,
  );

const word = element("qti-base-value", { "base-type": "string" }, [text("ab")]);

/**
 * A read of `ESSAY`, the test context's one essay response.
 */
const essayRead = element("qti-variable", { identifier: "ESSAY" }, []);

describe("the custom-operator family", () => {
  it("refuses a definition the registry does not list, and a wrong operand count (D10)", () => {
    const unknown = read("urn:test:missing", []);
    assert.strictEqual(unknown.ok ? undefined : unknown.refusal.code, "unknown-operator");

    const short = read("urn:test:repeat", [word]);
    assert.strictEqual(short.ok ? undefined : short.refusal.code, "arity");
  });

  it("refuses an operator named by its class alone, with no definition, whatever its operands (G4, §5.37: the registry looks an operator up by its definition)", () => {
    const classed = customOperators["custom-operator"].read(
      element("qti-custom-operator", { class: "math.equal" }, [word, word]),
      context,
      9,
    );
    assert.strictEqual(classed.ok ? undefined : classed.refusal.code, "attribute");
  });

  it("refuses an outside scorer's definition the registry does not list, at any operand count (G62, D10)", () => {
    const outside = [[], [word], [word, word]].map((operands) =>
      read("urn:example:vendor:ExternalApiScore", operands),
    );
    assert.deepStrictEqual(
      outside.map((each) => (each.ok ? undefined : each.refusal.code)),
      ["unknown-operator", "unknown-operator", "unknown-operator"],
    );
  });

  it("binds a literal operand at compile time, NULL by the module's reading, and refuses one its parse refuses", () => {
    const three = read("urn:test:repeat", [
      word,
      element("qti-base-value", { "base-type": "integer" }, [text("3")]),
    ]);
    assert.isTrue(three.ok);

    const node = nodeOf(
      "custom-operator",
      [literal(textValue("string", "ab")), literal(single("integer", 3n))],
      three.value,
      {
        kind: "typed",
        type: { base: "string", cardinality: "single" },
      },
    );

    const { run } = testRun(operators, {}, {});
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(node, run),
      textValue("string", "ababab"),
    );

    assert.isTrue(read("urn:test:repeat", [word, element("qti-null", {}, [])]).ok);

    const zero = read("urn:test:repeat", [
      word,
      element("qti-base-value", { "base-type": "integer" }, [text("0")]),
    ]);
    assert.strictEqual(zero.ok ? undefined : zero.refusal.code, "attribute");
  });

  it("demands a recorded answer that is not in, gives NULL meanwhile, and asks nothing for a NULL operand (D7, D8)", () => {
    const call = read(`${alphaDefinitionPrefix}test-score`, [essayRead, word]);
    assert.isTrue(call.ok);

    const floatType = { kind: "typed", type: { base: "float", cardinality: "single" } } as const;
    const essay = nodeOf(
      "custom-operator",
      [literal(textValue("string", "ab")), literal(single("float", 4))],
      call.value,
      floatType,
    );

    const pending = testRun(operators, {}, {});
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(essay, pending.run),
      nullOf({ base: "float", cardinality: "single" }),
    );
    assert.deepStrictEqual(pending.recorder.demands, [
      {
        operands: [textValue("string", "ab"), single("float", 4)],
        operator: `${alphaDefinitionPrefix}test-score`,
        place: 0,
        result: { base: "float", cardinality: "single" },
        rubric: undefined,
        site: {
          definition: `${alphaDefinitionPrefix}test-score`,
          outcome: undefined,
          response: undefined,
        },
      },
    ]);

    const answered = testRun(
      operators,
      {},
      { recorded: new Map([[0, { kind: "answered", value: single("float", 3) }]]) },
    );
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(essay, answered.run),
      single("float", 3),
    );
    assert.deepStrictEqual(answered.recorder.demands, []);
    assert.deepStrictEqual(answered.recorder.declined, []);

    const declined = testRun(operators, {}, { recorded: new Map([[0, { kind: "declined" }]]) });
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(essay, declined.run),
      nullOf({ base: "float", cardinality: "single" }),
    );
    assert.deepStrictEqual(declined.recorder.demands, []);
    assert.deepStrictEqual(declined.recorder.declined, [0]);

    const empty = nodeOf(
      "custom-operator",
      [literal(textValue("string", "")), literal(single("float", 4))],
      call.value,
      floatType,
    );

    const blank = testRun(operators, {}, {});
    assert.deepStrictEqual(
      customOperators["custom-operator"].evaluate(empty, blank.run),
      nullOf({ base: "float", cardinality: "single" }),
    );
    assert.deepStrictEqual(blank.recorder.demands, []);
  });
});

describe("a recorded operator's essay operand (G40)", () => {
  it("is checked where its entry declares one: an essay read and a computed read of one compile; a literal, a text entry's response, or a container of one of each are refused", () => {
    const codes = [
      essayRead,
      element("qti-custom-operator", { definition: "urn:test:repeat" }, [
        essayRead,
        element("qti-null", {}, []),
      ]),
      word,
      element("qti-variable", { identifier: "ENTRY" }, []),
      element("qti-member", {}, [essayRead, element("qti-variable", { identifier: "ENTRY" }, [])]),
    ].map((operand) => {
      const essay = read(`${alphaDefinitionPrefix}test-score`, [operand, word]);

      return essay.ok ? undefined : essay.refusal.code;
    });
    assert.deepStrictEqual(codes, [
      undefined,
      undefined,
      "operand-type",
      "operand-type",
      "operand-type",
    ]);
  });

  it("is not checked where its entry declares none: an operator written with no operands compiles", () => {
    const call = read("urn:test:graded", []);
    assert.isTrue(call.ok, call.ok ? "" : call.refusal.detail);
  });
});

/**
 * Every base type a literal may be declared in: all but `file`, which has no lexical form.
 */
const literalBases: readonly LiteralType["base"][] = [
  "boolean",
  "directedPair",
  "duration",
  "float",
  "identifier",
  "integer",
  "pair",
  "point",
  "string",
  "uri",
];

/**
 * Members of each literal base type, as their lexical forms, each in its base type's lexical space;
 * `interval` is also `equivalent`'s parameterless response domain.
 */
const lexicalPool: Readonly<Record<LiteralType["base"], readonly string[]>> = {
  boolean: ["true", "false"],
  directedPair: ["A B", "B A"],
  duration: ["1.5", "60"],
  float: ["2.5", "-1e+21", "0"],
  identifier: ["essay", "A_1"],
  integer: ["1", "42", "-7"],
  pair: ["A B", "C D"],
  point: ["3 4", "0 10"],
  string: ["cup servings", "out of", "how many", "café au lait", "interval"],
  uri: ["https://example.org/rubric", "urn:example:a"],
};

/**
 * The cardinalities a literal may be declared in.
 */
const literalCardinalities: readonly LiteralType["cardinality"][] = [
  "single",
  "multiple",
  "ordered",
];

/**
 * The present values of a literal type the pool spells: each member alone as a single; for a
 * container, each member alone, and all of them in order and reversed.
 *
 * @param type - The literal type.
 * @returns The values.
 */
const poolValues = ({ base, cardinality }: LiteralType): readonly Value[] => {
  const members = lexicalPool[base].flatMap((lexical) => {
    const member = readSingle(base, lexical);

    return member?.kind === "single" ? [member] : [];
  });
  if (cardinality === "single") {
    return members;
  }

  const build = (picked: readonly (typeof members)[number][]): Value =>
    ofBase(base).container(
      cardinality,
      picked.flatMap((member) =>
        singlesOf(member).flatMap((each) => (each.base === base ? [each.value] : [])),
      ),
    );

  return [
    ...members.map((member) => build([member])),
    build(members),
    build([...members].reverse()),
  ];
};

/**
 * A present value written as the document writes a literal of its type, by QTI's own grammar and
 * independent of the reader: a single as a `qti-base-value` of its canonical lexical form, a
 * container as a `qti-multiple` or `qti-ordered` of them.
 *
 * @param value - The value.
 * @returns The element.
 */
const spelled = (value: Value): XmlElement => {
  const baseValues = singlesOf(value).map((member) =>
    member.base === "file"
      ? assert.fail("a file has no lexical form")
      : element("qti-base-value", { "base-type": member.base }, [text(writeValue(member))]),
  );
  switch (value.kind) {
    case "single": {
      return baseValues[0] ?? assert.fail("a single has its member");
    }
    case "multiple":
    case "ordered": {
      return element(`qti-${value.kind}`, {}, baseValues);
    }
    case "null":
    case "record": {
      return assert.fail("only a present single or container is spelled");
    }
  }
};

/**
 * A literal operand of a type, parsing any value.
 *
 * @param type - Its type.
 * @returns The operand.
 */
const literalOperand = (type: LiteralType): OperandSpec => ({
  form: "literal",
  name: "literal",
  parse: (value: Value) => value,
  type,
});

/**
 * Every literal type.
 */
const literalTypes: readonly LiteralType[] = literalBases.flatMap((base) =>
  literalCardinalities.map((cardinality) => ({ base, cardinality })),
);

describe("a literal operand's spelling follows its declared cardinality", () => {
  it("is declared only in a base type that has a lexical form", () => {
    assertThat(literalBases, multisetOf(baseTypes.filter((base) => base !== "file")));
  });

  it("reads back every present value of every literal type from its one spelling, and refuses the spelling of every other cardinality", () => {
    for (const type of literalTypes) {
      const operand = literalOperand(type);
      for (const other of literalTypes) {
        for (const value of poolValues(other)) {
          const back = writtenLiteral(spelled(value), operand);
          const label = `${type.cardinality} ${type.base} reading ${other.cardinality} ${other.base}`;
          if (other.base === type.base && other.cardinality === type.cardinality) {
            assert.deepStrictEqual(back, value, label);
          } else {
            assert.isUndefined(back, label);
          }
        }
      }
    }
  });

  it("reads a qti-null as the NULL of the declared type, and a container as QTI does: NULL members ignored, NULL where none is present (§2.11.3.8)", () => {
    const words = literalOperand({ base: "string", cardinality: "multiple" });
    const empty = element("qti-base-value", { "base-type": "string" }, []);
    const ab = textValue("string", "ab");
    assert.deepStrictEqual(
      writtenLiteral(element("qti-null", {}, []), words),
      nullOf({ base: "string", cardinality: "multiple" }),
    );
    assert.deepStrictEqual(
      writtenLiteral(element("qti-multiple", {}, []), words),
      nullOf({ base: "string", cardinality: "multiple" }),
    );
    assert.deepStrictEqual(
      writtenLiteral(element("qti-multiple", {}, [empty, word, empty]), words),
      ab.kind === "single" ? container("multiple", "string", [ab.value]) : assert.fail("ab"),
    );
    assert.isUndefined(
      writtenLiteral(element("qti-multiple", {}, [word, element("qti-null", {}, [])]), words),
    );
  });

  it("gives every literal operand of the registry, Alpha's included, a nonempty spelling its operator admits", () => {
    const operands = registered.flatMap((entry) =>
      entry.operands.flatMap((operand) =>
        operand.form === "literal" ? [{ name: `${entry.name} ${operand.name}`, operand }] : [],
      ),
    );
    assert.isAbove(operands.length, 0);
    for (const { name, operand } of operands) {
      const admitted = poolValues(operand.type).filter((value) => {
        const back = writtenLiteral(spelled(value), operand);
        assert.deepStrictEqual(back, value, name);

        return back !== undefined && operand.parse(back) !== undefined;
      });
      assert.isAbove(admitted.length, 0, name);
    }
  });
});
