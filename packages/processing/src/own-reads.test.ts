/**
 * What an item's response processing reads of each response on its own
 * (`#processing/own-reads.ts`), over items written for it: each response's pieces by their kinds,
 * as the rules written read them, the outcomes kept of a response alone and its walk, and whether a
 * value is alike to its key over walks that give the value they are given (edu-maintenance #3519,
 * rounds 5, 7 and 8).
 */
import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import { compileItemOver } from "#processing/compile/document.ts";
import { steppedOver } from "#processing/engine.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import type {
  AttributesOf,
  Expression,
  ExpressionKind,
  LiteralOr,
  VariableRef,
} from "#processing/ir.ts";
import { readSingle } from "#processing/lexical.ts";
import { asked, inlineOperator, recordedOperator } from "#processing/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { alikeIn, ownReadsOf, sameToEveryReader } from "#processing/own-reads.ts";
import type { OwnReads, Step, Walker } from "#processing/own-reads.ts";
import type { CompiledItem } from "#processing/program.ts";
import { customOperatorIn, registered } from "#processing/registry.ts";
import { floatReply, literal } from "#processing/test/run.ts";
import { rootOf } from "#processing/test/xml.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { BaseType, Single, Value } from "#processing/value.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The base types of the responses an item may declare that are no string: F and G floats, I an
 * integer, P a point.
 */
const bases: ReadonlyMap<string, BaseType> = new Map([
  ["F", "float"],
  ["G", "float"],
  ["I", "integer"],
  ["P", "point"],
]);

/**
 * The responses' mappings' text: R1's a to 1, P's a circle about (5, 5) to 1; no other response is
 * mapped.
 */
const mappings: ReadonlyMap<string, string> = new Map([
  [
    "P",
    `<qti-area-mapping default-value="0"><qti-area-map-entry shape="circle" coords="5,5,5" mapped-value="1"/></qti-area-mapping>`,
  ],
  [
    "R1",
    `<qti-mapping default-value="0"><qti-map-entry map-key="a" mapped-value="1"/></qti-mapping>`,
  ],
]);

/**
 * A response's declaration: F and G floats, I an integer, P a point, every other a string; R1
 * mapped a to 1, P a circle about (5, 5) to 1.
 *
 * @param response - The response.
 * @returns The declaration's text.
 */
const declarationXml = (response: string): string =>
  `<qti-response-declaration identifier="${response}" cardinality="single" base-type="${bases.get(response) ?? "string"}">${mappings.get(response) ?? ""}</qti-response-declaration>`;

/**
 * A response's interaction: P's a select point over an image, every other's a text entry.
 *
 * @param response - The response.
 * @returns The interaction's text.
 */
const interactionXml = (response: string): string =>
  response === "P"
    ? `<qti-select-point-interaction response-identifier="P" max-choices="1"><img src="a.png" alt="" width="100" height="100"/></qti-select-point-interaction>`
    : `<p><qti-text-entry-interaction response-identifier="${response}"/></p>`;

/**
 * A recorded operator of the tests' own: a grader's float for a string.
 */
const graded = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { definition: "urn:test:own-reads-graded", kind: "uri" },
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => asked,
});

/**
 * An inline operator of the tests' own: a string's length in UTF-16 code units.
 */
const length = inlineOperator({
  apply: ([text]) => single("integer", BigInt(text.value.length)),
  definition: "urn:test:own-reads-length",
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "integer", cardinality: "single" },
});

/**
 * An item of responses, each a text entry but P a select point; SCORE, a boolean SEEN, a float TOL
 * of 0.5, a string PAT of a.*, a string NORM and a float HIT; a string template T of a; and
 * response processing of its own, which reads every response it declares (an item whose rules read
 * no part of a response is refused).
 *
 * @param responses - The responses.
 * @param processing - The response processing's rules.
 * @returns The item's text.
 */
const itemXml = (responses: readonly string[], processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="own-reads" title="own reads" adaptive="false" time-dependent="false">${responses.map((response) => declarationXml(response)).join("")}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-outcome-declaration identifier="SEEN" cardinality="single" base-type="boolean"/><qti-outcome-declaration identifier="TOL" cardinality="single" base-type="float"><qti-default-value><qti-value>0.5</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="PAT" cardinality="single" base-type="string"><qti-default-value><qti-value>a.*</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="NORM" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="HIT" cardinality="single" base-type="float"/><qti-template-declaration identifier="T" cardinality="single" base-type="string"><qti-default-value><qti-value>a</qti-value></qti-default-value></qti-template-declaration><qti-item-body>${responses.map((response) => interactionXml(response)).join("")}</qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * An item of responses and rules of its own (`itemXml`), compiled with the tests' own operators.
 *
 * @param responses - The responses it declares.
 * @param processing - The response processing's rules.
 * @returns The item.
 */
const itemOf = (responses: readonly string[], processing: string): CompiledItem => {
  const checked = compileItemOver(
    rootOf(itemXml(responses, processing)),
    { sha256: "5".repeat(64) },
    operatorTable,
    customOperatorIn([...registered, graded, length]),
    noRubrics,
  );

  return checked.ok
    ? checked.value
    : assert.fail(`${checked.refusal.code}: ${checked.refusal.detail}`);
};

/**
 * What an item's rules read of each response on its own, the item compiled with the tests' own
 * operators.
 *
 * @param responses - The responses it declares.
 * @param processing - The response processing's rules.
 * @returns What they read.
 */
const readsOf = (responses: readonly string[], processing: string): OwnReads =>
  ownReadsOf(itemOf(responses, processing).responseProcessing);

/**
 * A map that counts the times it is copied (each copy iterates it once).
 */
class CountedMap<K, V> extends Map<K, V> {
  /**
   * The times it has been copied.
   */
  copies = 0;

  override [Symbol.iterator](): MapIterator<[K, V]> {
    this.copies += 1;

    return super[Symbol.iterator]();
  }
}

/**
 * Each response's pieces by their kinds, or `opaque`.
 *
 * @param reads - What the rules read.
 * @returns The kinds, by response.
 */
const pieceKinds = (reads: OwnReads): ReadonlyMap<string, readonly string[] | "opaque"> =>
  new Map(
    [...reads.pieces].map(([response, pieces]): readonly [string, readonly string[] | "opaque"] => [
      response,
      pieces === "opaque" ? "opaque" : pieces.map((piece) => piece.kind),
    ]),
  );

/**
 * A walk's step as the tests read it: a look by its pieces' kinds, a run by the outcome it sets, a
 * choice by its branches' tests' kinds (none where undecided) and steps.
 */
type Shape =
  | string
  | {
      readonly branches: readonly {
        readonly steps: readonly Shape[];
        readonly when: string | undefined;
      }[];
      readonly otherwise: readonly Shape[];
    };

/**
 * A walk's steps as the tests read them.
 *
 * @param steps - The steps.
 * @returns Their shapes.
 */
const shapesOf = (steps: readonly Step[]): readonly Shape[] => steps.map(shapeOf);

/**
 * A walk's step as the tests read it.
 *
 * @param step - The step.
 * @returns Its shape.
 */
const shapeOf = (step: Step): Shape => {
  switch (step.kind) {
    case "choose": {
      return {
        branches: step.branches.map((branch) => ({
          steps: shapesOf(branch.steps),
          when: branch.when?.kind,
        })),
        otherwise: shapesOf(step.otherwise),
      };
    }
    case "look": {
      return ["look", ...step.pieces.map((piece) => piece.kind)].join(" ");
    }
    case "run": {
      const { target } = step.rule;

      return `run ${target.scope === "own" ? target.identifier : target.variable}`;
    }
  }
};

/**
 * Each response's walk as the tests read it, or `opaque`.
 *
 * @param reads - What the rules read.
 * @returns The shapes, by response.
 */
const walkShapes = (reads: OwnReads): ReadonlyMap<string, readonly Shape[] | "opaque"> =>
  new Map(
    [...reads.walks].map(([response, steps]): readonly [string, readonly Shape[] | "opaque"] => [
      response,
      steps === "opaque" ? "opaque" : shapesOf(steps),
    ]),
  );

/**
 * A walker over a response's value alone: every expression gives what a function of it and the
 * value gives, every set runs and changes nothing.
 *
 * @param evaluate - An expression's value over the response's, or `undefined` where it fails.
 * @returns The walker.
 */
const walkerGiving = (
  evaluate: (expression: Expression, value: Value) => Value | undefined,
): Walker => ({
  start: (_identifier, value) => ({
    evaluate: (expression) => evaluate(expression, value),
    run: () => true,
  }),
});

/**
 * A walker over a response's value alone: every expression gives the value, every set leaves it.
 */
const givingWalker = walkerGiving((_expression, value) => value);

/**
 * A read of a variable.
 *
 * @param identifier - The variable.
 * @returns The expression's text.
 */
const variableXml = (identifier: string): string => `<qti-variable identifier="${identifier}"/>`;

/**
 * A string literal.
 *
 * @param text - The text.
 * @returns The expression's text.
 */
const textXml = (text: string): string =>
  `<qti-base-value base-type="string">${text}</qti-base-value>`;

/**
 * A `qti-match` of a string response with a text.
 *
 * @param response - The response.
 * @param text - The text.
 * @returns The expression's text.
 */
const matchXml = (response: string, text: string): string =>
  `<qti-match>${variableXml(response)}${textXml(text)}</qti-match>`;

/**
 * A rule setting an outcome to an expression.
 *
 * @param outcome - The outcome.
 * @param expression - The expression's text.
 * @returns The rule's text.
 */
const setXml = (outcome: string, expression: string): string =>
  `<qti-set-outcome-value identifier="${outcome}">${expression}</qti-set-outcome-value>`;

/**
 * A `qti-equal` of F with 1.5 at an absolute tolerance a variable names.
 *
 * @param tolerance - The variable.
 * @returns The expression's text.
 */
const nearXml = (tolerance: string): string =>
  `<qti-equal tolerance-mode="absolute" tolerance="${tolerance}">${variableXml("F")}<qti-base-value base-type="float">1.5</qti-base-value></qti-equal>`;

/**
 * A string, as a single.
 *
 * @param text - The text.
 * @returns The value.
 */
const textOf = (text: string): Value => textValue("string", text);

/**
 * Strings in order, as an ordered string value.
 *
 * @param members - The strings.
 * @returns The value.
 */
const orderedOf = (members: readonly string[]): Value =>
  containerOfSingles(
    "ordered",
    "string",
    members.flatMap((member) => {
      const value = textValue("string", member);

      return value.kind === "single" ? [value] : [];
    }),
  );

describe("what an item's response processing reads of each response on its own (edu-maintenance #3519, round 5)", () => {
  it("reads a response through its largest pieces that read nothing a run changes or draws: a match against a literal or a template variable whole, an inline operator's call within its comparison, a float compared within the tolerance of an outcome no rule sets (fixed at its default) whole, and alone a mapping SCORE is summed with, a match against a draw and a recorded operator's operand", () => {
    const responses = ["F", "R1", "R2", "R3", "R4", "R5"];
    const reads = readsOf(
      responses,
      setXml(
        "SCORE",
        `<qti-sum>${variableXml("SCORE")}<qti-map-response identifier="R1"/></qti-sum>`,
      ) +
        setXml("SEEN", `<qti-match>${variableXml("R2")}${variableXml("T")}</qti-match>`) +
        setXml(
          "SEEN",
          `<qti-match>${variableXml("R3")}<qti-random><qti-multiple>${textXml("a")}${textXml("b")}</qti-multiple></qti-random></qti-match>`,
        ) +
        setXml("SEEN", nearXml("TOL")) +
        setXml(
          "SCORE",
          `<qti-custom-operator definition="urn:test:own-reads-graded">${variableXml("R4")}</qti-custom-operator>`,
        ) +
        setXml(
          "SEEN",
          `<qti-gt><qti-custom-operator definition="urn:test:own-reads-length">${variableXml("R5")}</qti-custom-operator><qti-base-value base-type="integer">0</qti-base-value></qti-gt>`,
        ),
    );
    assert.deepStrictEqual(
      pieceKinds(reads),
      new Map<string, readonly string[] | "opaque">([
        ["F", ["equal"]],
        ["R1", ["map-response"]],
        ["R2", ["match"]],
        ["R3", ["variable"]],
        ["R4", ["variable"]],
        ["R5", ["gt"]],
      ]),
    );
  });

  it("holds a response opaque where an attribute names it on an expression that reads more: qti-equal's tolerance naming G as it compares F, though a piece reads G elsewhere (the compiler wants a read of every response, which an attribute is not); G alike to its key at no value, not even the key's", () => {
    const reads = readsOf(
      ["F", "G"],
      setXml("SEEN", nearXml("G")) +
        setXml("SEEN", `<qti-is-null>${variableXml("G")}</qti-is-null>`),
    );
    assert.deepStrictEqual(
      pieceKinds(reads),
      new Map<string, readonly string[] | "opaque">([
        ["F", ["variable"]],
        ["G", "opaque"],
      ]),
    );
    const alike = alikeIn(reads, givingWalker);
    assert.isFalse(alike("G", single("float", 0.5))(single("float", 0.5)), "G alike to no value");
    assert.isTrue(alike("F", single("float", 1.5))(single("float", 1.5)), "F alike to its key");
  });

  it("reads a response a condition tests through its piece there, wherever the condition stands: a branch's, one nested in it, an else-if's, an else's and an exit's guard", () => {
    const responses = ["R1", "R2", "R3", "R4", "R5", "R6"];
    const reads = readsOf(
      responses,
      `<qti-response-condition><qti-response-if>${matchXml("R1", "a")}<qti-response-condition><qti-response-if>${matchXml("R2", "b")}${setXml("SCORE", `<qti-base-value base-type="float">1</qti-base-value>`)}</qti-response-if></qti-response-condition></qti-response-if><qti-response-else-if>${matchXml("R3", "c")}${setXml("SEEN", matchXml("R4", "d"))}</qti-response-else-if><qti-response-else>${setXml("SEEN", matchXml("R5", "e"))}</qti-response-else></qti-response-condition><qti-response-condition><qti-response-if>${matchXml("R6", "f")}<qti-exit-response/></qti-response-if></qti-response-condition>`,
    );
    assert.deepStrictEqual(
      pieceKinds(reads),
      new Map(responses.map((response) => [response, ["match"]])),
    );
  });

  it("holds a value alike to its key where its walk gives every piece the same for both, over pieces giving the value they are given: NULL with NULL alone, a float's −0 apart from its 0, a container's members the same in number and order and of its cardinality; any value of a response the rules never read, and none where a piece fails over either; the key walked once however many values are asked of it", () => {
    const reads = readsOf(
      ["F", "R1"],
      setXml("SEEN", matchXml("R1", "a")) + setXml("SEEN", nearXml("TOL")),
    );
    const alike = alikeIn(reads, givingWalker);
    const nothing = nullOf({ base: "string", cardinality: "single" });
    assert.isFalse(alike("F", single("float", 0))(single("float", -0)), "−0 is not 0");
    assert.isTrue(alike("F", single("float", 0))(single("float", 0)), "0 is 0");
    assert.isFalse(alike("R1", orderedOf(["a", "b"]))(orderedOf(["a"])), "one member, not two");
    assert.isFalse(alike("R1", orderedOf(["a"]))(orderedOf(["a", "b"])), "two members, not one");
    assert.isFalse(alike("R1", orderedOf(["b", "a"]))(orderedOf(["a", "b"])), "another order");
    assert.isTrue(alike("R1", orderedOf(["a", "b"]))(orderedOf(["a", "b"])), "the same order");
    assert.isTrue(alike("R1", nothing)(nothing), "NULL is NULL");
    assert.isFalse(alike("R1", textOf("a"))(nothing), "NULL is not a");
    assert.isFalse(alike("R1", orderedOf(["a"]))(textOf("a")), "a single, not an order");
    assert.isTrue(alike("R6", textOf("f"))(textOf("x")), "R6 is never read");
    const failing = alikeIn(
      reads,
      walkerGiving((_expression, value) => (value.kind === "null" ? undefined : value)),
    );
    assert.isFalse(failing("R1", nothing)(nothing), "a piece fails over NULL");
    const started: Value[] = [];
    const counting = alikeIn(reads, {
      start: (identifier, value) => {
        started.push(value);

        return givingWalker.start(identifier, value);
      },
    })("R1", textOf("a"));
    assert.isTrue(counting(textOf("a")), "a is a");
    assert.isFalse(counting(textOf("b")), "b is not a");
    assert.deepStrictEqual(started, [textOf("a"), textOf("a"), textOf("b")], "the key walked once");
  });

  it("reads a pattern-match SCORE's condition tests, whose pattern names an outcome, as the outcome reads: one no rule sets fixed, so the match a piece whole; one set from R2 kept of R2, so R1 read through its variable and R2 opaque (the attribute names it on an expression that reads R1 too); one set from a draw changing, so R1 read through its variable", () => {
    const patterned = `<qti-response-condition><qti-response-if><qti-pattern-match pattern="{PAT}">${variableXml("R1")}</qti-pattern-match>${setXml("SCORE", `<qti-base-value base-type="float">1</qti-base-value>`)}</qti-response-if></qti-response-condition>`;
    assert.deepStrictEqual(
      pieceKinds(readsOf(["R1"], patterned)),
      new Map<string, readonly string[] | "opaque">([["R1", ["pattern-match"]]]),
    );
    assert.deepStrictEqual(
      pieceKinds(readsOf(["R1", "R2"], setXml("PAT", variableXml("R2")) + patterned)),
      new Map<string, readonly string[] | "opaque">([
        ["R1", ["variable"]],
        ["R2", "opaque"],
      ]),
    );
    assert.deepStrictEqual(
      pieceKinds(
        readsOf(
          ["R1"],
          setXml(
            "PAT",
            `<qti-random><qti-multiple>${textXml("a.*")}${textXml("b.*")}</qti-multiple></qti-random>`,
          ) + patterned,
        ),
      ),
      new Map<string, readonly string[] | "opaque">([["R1", ["variable"]]]),
    );
  });

  it("keeps an outcome of a response alone where every set of it and every condition guarding one reads that response and outcomes kept of it, and walks it: NORM set to R1 and normalised under a test of itself, HIT set under a case-blind match of NORM, so R1's walk runs both, decides both conditions and reads HIT where SCORE sums it; SCORE, though set from HIT alone, is kept of none", () => {
    const reads = readsOf(
      ["R1"],
      `${setXml("NORM", variableXml("R1"))}<qti-response-condition><qti-response-if>${matchXml("NORM", "A")}${setXml("NORM", textXml("a"))}</qti-response-if></qti-response-condition><qti-response-condition><qti-response-if><qti-string-match case-sensitive="false">${variableXml("NORM")}${textXml("a")}</qti-string-match>${setXml("HIT", `<qti-base-value base-type="float">1</qti-base-value>`)}</qti-response-if></qti-response-condition>${setXml("SCORE", variableXml("HIT"))}`,
    );
    assert.deepStrictEqual(
      walkShapes(reads),
      new Map([
        [
          "R1",
          [
            "run NORM",
            { branches: [{ steps: ["run NORM"], when: "match" }], otherwise: [] },
            { branches: [{ steps: ["run HIT"], when: "string-match" }], otherwise: [] },
            "look variable",
          ],
        ],
      ]),
    );
  });

  it("keeps no outcome a condition guards with a test of two responses, nor one set from a draw, and walks every branch of a condition its walk cannot decide: HIT set where R1 and R2 both match reads the test as a site; SEEN set from a draw under a test of R2 leaves R1's walk past it undecided, so it walks the else too, where a piece alone may tell a value from its key", () => {
    const reads = readsOf(
      ["R1", "R2"],
      `<qti-response-condition><qti-response-if><qti-and>${matchXml("R1", "a")}${matchXml("R2", "b")}</qti-and>${setXml("HIT", `<qti-base-value base-type="float">1</qti-base-value>`)}</qti-response-if></qti-response-condition><qti-response-condition><qti-response-if>${matchXml("R2", "c")}${setXml("SEEN", `<qti-random><qti-multiple><qti-base-value base-type="boolean">true</qti-base-value></qti-multiple></qti-random>`)}</qti-response-if><qti-response-else>${setXml("SEEN", matchXml("R1", "d"))}</qti-response-else></qti-response-condition>${setXml("SCORE", variableXml("HIT"))}`,
    );
    assert.deepStrictEqual(
      walkShapes(reads),
      new Map<string, readonly Shape[] | "opaque">([
        [
          "R1",
          ["look match", { branches: [{ steps: [], when: undefined }], otherwise: ["look match"] }],
        ],
        ["R2", ["look match", "look match"]],
      ]),
    );
    const steps = reads.walks.get("R1");
    const guard =
      steps !== undefined && steps !== "opaque" && steps[0]?.kind === "look"
        ? steps[0].pieces[0]
        : assert.fail("R1's walk reads HIT's guard first");
    const alike = alikeIn(
      reads,
      walkerGiving((expression, value) => (expression === guard ? textOf("a") : value)),
    );
    assert.isFalse(alike("R1", textOf("d"))(textOf("x")), "x is told from d under the else alone");
    assert.isTrue(alike("R1", textOf("d"))(textOf("d")), "d is d");
  });
});

/**
 * A single of a base type, read from its text.
 *
 * @param base - The base type.
 * @param text - The text.
 * @returns The single.
 */
const singleOf = (base: BaseType, text: string): Single => {
  const value = readSingle(base, text);

  return value?.kind === "single" ? value : assert.fail(`${text} is no ${base}`);
};

/**
 * A float literal.
 *
 * @param written - Its text.
 * @returns The expression's text.
 */
const floatXml = (written: string): string =>
  `<qti-base-value base-type="float">${written}</qti-base-value>`;

/**
 * An integer literal.
 *
 * @param written - Its text.
 * @returns The expression's text.
 */
const integerXml = (written: string): string =>
  `<qti-base-value base-type="integer">${written}</qti-base-value>`;

/**
 * The boolean literal true.
 */
const trueXml = `<qti-base-value base-type="boolean">true</qti-base-value>`;

/**
 * The attributes of a kind that may name a variable: a literal or a reference, a reference, or a
 * tolerance's two.
 */
type NamingOf<K extends ExpressionKind> = {
  readonly [P in keyof AttributesOf[K]]-?: NonNullable<AttributesOf[K][P]> extends
    | LiteralOr<unknown>
    | VariableRef
    | readonly [LiteralOr<unknown>, LiteralOr<unknown>]
    ? P
    : never;
}[keyof AttributesOf[K]];

/**
 * A rule whose expression names a response through an attribute, and the response's pieces' kinds
 * through it, or `opaque`.
 */
interface Naming {
  readonly pieces: readonly string[] | "opaque";
  readonly response: string;
  readonly rule: string;
}

/**
 * Each kind with an attribute that may name a variable, and each such attribute's rule: the type
 * holds every one, so an attribute a kind gains is read by choice.
 */
type Namings = {
  readonly [K in ExpressionKind as [NamingOf<K>] extends [never] ? never : K]: {
    readonly [P in NamingOf<K>]: Naming;
  };
};

/**
 * Every attribute that may name a variable, naming a response: a piece where the expression reads
 * nothing else, opaque where it reads more (another response, a draw); a correct response and a
 * default no read of it. A pattern names no response (reading `pattern-variable-kinds`), so it
 * reads one through a string outcome set from it.
 */
const namings: Namings = {
  "any-n": {
    max: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-any-n min="0" max="I">${matchXml("R2", "a")}${trueXml}</qti-any-n>`,
      ),
    },
    min: {
      pieces: ["any-n"],
      response: "I",
      rule: setXml("SEEN", `<qti-any-n min="I" max="2">${trueXml}${trueXml}</qti-any-n>`),
    },
  },
  correct: {
    variable: {
      pieces: [],
      response: "R1",
      rule: setXml(
        "SEEN",
        `<qti-match><qti-correct identifier="R1"/>${variableXml("R2")}</qti-match>`,
      ),
    },
  },
  default: {
    variable: {
      pieces: [],
      response: "R1",
      rule: setXml(
        "SEEN",
        `<qti-match><qti-default identifier="R1"/>${variableXml("R2")}</qti-match>`,
      ),
    },
  },
  equal: {
    tolerance: { pieces: "opaque", response: "G", rule: setXml("SEEN", nearXml("G")) },
  },
  "equal-rounded": {
    figures: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-equal-rounded rounding-mode="decimalPlaces" figures="I">${variableXml("F")}${floatXml("1.5")}</qti-equal-rounded>`,
      ),
    },
  },
  index: {
    n: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-match><qti-index n="I"><qti-ordered>${variableXml("R2")}${textXml("b")}</qti-ordered></qti-index>${textXml("b")}</qti-match>`,
      ),
    },
  },
  "map-response": {
    response: {
      pieces: ["map-response"],
      response: "R1",
      rule: setXml(
        "SCORE",
        `<qti-sum>${variableXml("SCORE")}<qti-map-response identifier="R1"/></qti-sum>`,
      ),
    },
  },
  "map-response-point": {
    response: {
      pieces: ["map-response-point"],
      response: "P",
      rule: setXml(
        "SCORE",
        `<qti-sum>${variableXml("SCORE")}<qti-map-response-point identifier="P"/></qti-sum>`,
      ),
    },
  },
  "pattern-match": {
    pattern: {
      pieces: "opaque",
      response: "R1",
      rule:
        setXml("PAT", variableXml("R1")) +
        setXml(
          "SEEN",
          `<qti-pattern-match pattern="{PAT}">${variableXml("R2")}</qti-pattern-match>`,
        ),
    },
  },
  "random-float": {
    max: {
      pieces: "opaque",
      response: "F",
      rule: setXml("SEEN", `<qti-gt><qti-random-float min="0" max="F"/>${floatXml("0")}</qti-gt>`),
    },
    min: {
      pieces: "opaque",
      response: "F",
      rule: setXml("SEEN", `<qti-gt><qti-random-float min="F" max="2"/>${floatXml("0")}</qti-gt>`),
    },
  },
  "random-integer": {
    max: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-gt><qti-random-integer min="0" max="I"/>${integerXml("0")}</qti-gt>`,
      ),
    },
    min: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-gt><qti-random-integer min="I" max="10"/>${integerXml("0")}</qti-gt>`,
      ),
    },
    step: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-gt><qti-random-integer min="0" max="10" step="I"/>${integerXml("0")}</qti-gt>`,
      ),
    },
  },
  repeat: {
    numberRepeats: {
      pieces: "opaque",
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-gt><qti-container-size><qti-repeat number-repeats="I">${variableXml("R2")}</qti-repeat></qti-container-size>${integerXml("0")}</qti-gt>`,
      ),
    },
  },
  "round-to": {
    figures: {
      pieces: ["gt"],
      response: "I",
      rule: setXml(
        "SEEN",
        `<qti-gt><qti-round-to rounding-mode="decimalPlaces" figures="I">${floatXml("1.25")}</qti-round-to>${floatXml("0")}</qti-gt>`,
      ),
    },
  },
  variable: {
    variable: {
      pieces: ["variable"],
      response: "R1",
      rule: setXml("SEEN", `<qti-match>${variableXml("R1")}${variableXml("R2")}</qti-match>`),
    },
  },
};

describe("what an item's response processing reads of each response on its own (edu-maintenance #3519, round 8)", () => {
  it("holds two values the same to every reader only where each member is identical: a pair in its order, a directed pair, a duration's −0 not its 0, NaN the same as nothing, a container of pairs member by member; so a walk tells a pair reversed from its key", () => {
    assert.isFalse(
      sameToEveryReader(singleOf("pair", "a b"), singleOf("pair", "b a")),
      "a pair reversed",
    );
    assert.isTrue(
      sameToEveryReader(singleOf("pair", "a b"), singleOf("pair", "a b")),
      "a pair in its order",
    );
    assert.isFalse(
      sameToEveryReader(singleOf("directedPair", "a b"), singleOf("directedPair", "b a")),
      "a directed pair reversed",
    );
    assert.isFalse(
      sameToEveryReader(single("duration", -0), single("duration", 0)),
      "a duration's −0 is not 0",
    );
    assert.isTrue(sameToEveryReader(single("duration", 0), single("duration", 0)), "0 is 0");
    assert.isFalse(
      sameToEveryReader(single("float", Number.NaN), single("float", Number.NaN)),
      "NaN is nothing",
    );
    const pairs = (texts: readonly string[]): Value =>
      containerOfSingles(
        "multiple",
        "pair",
        texts.map((text) => singleOf("pair", text)),
      );
    assert.isFalse(
      sameToEveryReader(pairs(["a b", "c d"]), pairs(["b a", "c d"])),
      "a member reversed",
    );
    assert.isTrue(sameToEveryReader(pairs(["a b", "c d"]), pairs(["a b", "c d"])), "every member");
    const alike = alikeIn(
      readsOf(
        ["R1"],
        `<qti-response-condition><qti-response-if><qti-is-null>${variableXml("R1")}</qti-is-null>${setXml("SCORE", floatXml("1"))}</qti-response-if></qti-response-condition>`,
      ),
      givingWalker,
    );
    assert.isFalse(alike("R1", singleOf("pair", "a b"))(singleOf("pair", "b a")), "reversed");
    assert.isTrue(alike("R1", singleOf("pair", "a b"))(singleOf("pair", "a b")), "in order");
  });

  it("reads every attribute that may name a variable as a read of what it names, where the attribute stands: a piece where its expression reads nothing else, opaque where it reads another response or draws (a draw's bounds and step too, as the draw is no piece); a correct response and a default read nothing a run changes", () => {
    const responses = ["F", "G", "I", "P", "R1", "R2"];
    const isNull = responses
      .map((response) => setXml("SEEN", `<qti-is-null>${variableXml(response)}</qti-is-null>`))
      .join("");
    for (const [kind, attributes] of Object.entries(namings)) {
      for (const [attribute, naming] of Object.entries<Naming>(attributes)) {
        const reads = readsOf(responses, naming.rule + isNull);
        assert.deepStrictEqual(
          pieceKinds(reads).get(naming.response),
          naming.pieces === "opaque" ? "opaque" : [...naming.pieces, "is-null"],
          `${kind}'s ${attribute} naming ${naming.response}`,
        );
      }
    }
  });

  it("decides no test that reads what a run changes, though it reads one response alone besides: a case-blind match of R1 under SCORE or numAttempts at least 1 is walked through, its branch's piece read whatever the test gives", () => {
    const gated = (gate: string): ReadonlyMap<string, readonly Shape[] | "opaque"> =>
      walkShapes(
        readsOf(
          ["R1"],
          `<qti-response-condition><qti-response-if><qti-and><qti-string-match case-sensitive="false">${variableXml("R1")}${textXml("a")}</qti-string-match><qti-gte>${variableXml(gate)}${floatXml("1")}</qti-gte></qti-and>${setXml("SCORE", floatXml("1"))}${setXml("SEEN", matchXml("R1", "b"))}</qti-response-if></qti-response-condition>`,
        ),
      );
    const walkedThrough = new Map<string, readonly Shape[] | "opaque">([
      [
        "R1",
        [
          "look string-match",
          { branches: [{ steps: ["look match"], when: undefined }], otherwise: [] },
        ],
      ],
    ]);
    assert.deepStrictEqual(gated("SCORE"), walkedThrough, "under SCORE");
    assert.deepStrictEqual(gated("numAttempts"), walkedThrough, "under numAttempts");
  });

  it("decides no condition nested under a branch its walk does not decide, though its test reads the response alone: R1's match under a test of R2 is walked through", () => {
    const reads = readsOf(
      ["R1", "R2"],
      `<qti-response-condition><qti-response-if>${matchXml("R2", "a")}<qti-response-condition><qti-response-if>${matchXml("R1", "b")}${setXml("SCORE", floatXml("1"))}${setXml("SEEN", matchXml("R1", "c"))}</qti-response-if></qti-response-condition></qti-response-if></qti-response-condition>`,
    );
    assert.deepStrictEqual(
      walkShapes(reads),
      new Map<string, readonly Shape[] | "opaque">([
        [
          "R1",
          [
            {
              branches: [
                {
                  steps: [
                    "look match",
                    { branches: [{ steps: ["look match"], when: undefined }], otherwise: [] },
                  ],
                  when: undefined,
                },
              ],
              otherwise: [],
            },
          ],
        ],
        ["R2", ["look match"]],
      ]),
    );
  });

  it("walks the sets of a fixed outcome a walk needs, and only those: R1's matches against PAT run PAT's sets where they stand, and SEEN's, which guards one, the guard decided; NORM and HIT, which nothing R1 reads reads, are not run, nor anything in R2's walk", () => {
    const reads = readsOf(
      ["R1", "R2"],
      `${setXml("SEEN", trueXml)}<qti-response-condition><qti-response-if>${variableXml("SEEN")}${setXml("PAT", textXml("b"))}</qti-response-if></qti-response-condition>${setXml("NORM", textXml("x"))}<qti-response-condition><qti-response-if><qti-match>${variableXml("R1")}${variableXml("PAT")}</qti-match>${setXml("SCORE", floatXml("1"))}</qti-response-if></qti-response-condition>${setXml("PAT", textXml("c"))}<qti-response-condition><qti-response-if><qti-match>${variableXml("R1")}${variableXml("PAT")}</qti-match>${setXml("SCORE", floatXml("2"))}</qti-response-if></qti-response-condition>${setXml("HIT", floatXml("1.5"))}<qti-response-condition><qti-response-if>${matchXml("R2", "d")}${setXml("SCORE", floatXml("0"))}</qti-response-if></qti-response-condition>`,
    );
    assert.deepStrictEqual(
      walkShapes(reads),
      new Map<string, readonly Shape[] | "opaque">([
        [
          "R1",
          [
            "run SEEN",
            { branches: [{ steps: ["run PAT"], when: "variable" }], otherwise: [] },
            "look match",
            "run PAT",
            "look match",
          ],
        ],
        ["R2", ["look match"]],
      ]),
    );
  });

  it("finds what an item's rules read once for their list, however many attempts ask: the same reads for the same list, found anew for another list of the same rules", () => {
    const item = itemOf(
      ["R1"],
      `<qti-response-condition><qti-response-if>${matchXml("R1", "a")}${setXml("SCORE", floatXml("1"))}</qti-response-if></qti-response-condition>`,
    );
    const reads = ownReadsOf(item.responseProcessing);
    assert.strictEqual(ownReadsOf(item.responseProcessing), reads);
    const again = ownReadsOf([...item.responseProcessing]);
    assert.notStrictEqual(again, reads);
    assert.deepStrictEqual(walkShapes(again), walkShapes(reads));
  });

  it("copies the attempt's variables once a walk, however many steps it takes: R1 kept through NORM set six times before SCORE's match, each walk six runs and a look over one copy, the key's walk taken once for every value asked", () => {
    const item = itemOf(
      ["R1"],
      `${setXml("NORM", variableXml("R1"))}${Array.from({ length: 5 }, () => setXml("NORM", variableXml("NORM"))).join("")}<qti-response-condition><qti-response-if>${matchXml("NORM", "a")}${setXml("SCORE", floatXml("1"))}</qti-response-if></qti-response-condition>`,
    );
    const reads = ownReadsOf(item.responseProcessing);
    assert.deepStrictEqual(walkShapes(reads).get("R1"), [
      ...Array.from({ length: 6 }, () => "run NORM"),
      "look match",
    ]);
    const correct = new CountedMap<string, Value>();
    const defaults = new CountedMap<string, Value>();
    const started: CountedMap<string, Value>[] = [];
    const walker: Walker = {
      start: (identifier, value) => {
        const values = new CountedMap<string, Value>([[identifier, value]]);
        started.push(values);

        return steppedOver(operatorTable, {
          declarations: item.declarations,
          draw: () => 0,
          members: [],
          recorded: new Map(),
          variables: { correct, defaults, values },
        });
      },
    };
    const alike = alikeIn(reads, walker)("R1", textOf("a"));
    assert.isTrue(alike(textOf("a")));
    assert.isFalse(alike(textOf("A")));
    assert.isFalse(alike(textOf("b")));
    assert.strictEqual(started.length, 4, "the key's walk once, and one a value");
    assert.deepStrictEqual(
      started.map((values) => values.copies),
      [1, 1, 1, 1],
    );
    assert.strictEqual(correct.copies, 4);
    assert.strictEqual(defaults.copies, 4);
  });

  it("tells a value from its key where its walk reads fewer pieces, though each it reads is the key's: a choice its walk decides, whose branch reads a piece on the key's path alone", () => {
    const test = literal(single("boolean", true));
    const piece = literal(textValue("string", "p"));
    const reads: OwnReads = {
      pieces: new Map([["R1", [piece]]]),
      walks: new Map<string, readonly Step[] | "opaque">([
        [
          "R1",
          [
            {
              branches: [{ steps: [{ kind: "look", pieces: [piece] }], when: test }],
              kind: "choose",
              otherwise: [],
            },
          ],
        ],
      ]),
    };
    const alike = alikeIn(
      reads,
      walkerGiving((expression, value) =>
        expression === test ? single("boolean", sameToEveryReader(value, textOf("a"))) : value,
      ),
    )("R1", textOf("a"));
    assert.isFalse(alike(textOf("b")), "b reads no piece where a reads one");
    assert.isTrue(alike(textOf("a")), "a is a");
  });
});
