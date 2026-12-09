/**
 * The grade credits exactly what an item's own rules compare, through the public entries
 * (`compileItem`, `gradeAnswer`) over compiled synthetic items, never an operator alone:
 *
 * - `qti-match` of strings, identifiers and directed pairs, and `qti-string-match`
 *   `case-sensitive="true"`, are equality code point by code point; `case-sensitive="false"` is
 *   equality of the case folds. No case, outer white space, final point, thousands comma, `x=` or
 *   TeX spelling is forgiven unless the item's own rules say so (G35; QTI 3.0.1 ASI §5.80 match,
 *   §5.141 stringMatch).
 * - An answer holding a character no Alpha operator names earns nothing where the key without it
 *   earns full credit, through each box program a text entry is scored by (G31; the ruling of
 *   2026-11-28).
 * - An attribute no operator reads changes nothing: a `data-*` attribute on any element of the
 *   processing or the declarations leaves every outcome as it was (G42; each operator reads its
 *   named attributes, `#processing/operators/attributes.ts`).
 */
import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { compileItem, gradeAnswer } from "#processing/entries.ts";
import type { ItemSession } from "#processing/grade.ts";
import { readSingle } from "#processing/lexical.ts";
import { processingSeed } from "#processing/stream.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { element, text } from "#processing/test/run.ts";
import { single, textValue } from "#processing/value.ts";
import type { BaseType, Value } from "#processing/value.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

const digest = Object.freeze({ sha256: "3".repeat(64) });

const session: ItemSession = Object.freeze({
  duration: 3,
  numAttempts: 0n,
  prior: { kind: "none" } as const,
  seed: processingSeed("decision", "package", "strict"),
  take: {
    correct: new Map<string, Value>(),
    defaults: new Map<string, Value>(),
    templates: new Map<string, Value>(),
  },
});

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
 * The response, `RESPONSE`.
 */
const response = element("qti-variable", { identifier: "RESPONSE" }, []);

/**
 * An Alpha operator's call.
 *
 * @param name - The operator's name under Alpha's prefix.
 * @param operands - Its operands.
 * @returns The element.
 */
const alpha = (name: string, operands: readonly XmlElement[]): XmlElement =>
  element("qti-custom-operator", { definition: `${alphaDefinitionPrefix}${name}` }, operands);

/**
 * Rules that set SCORE to 1 where a condition holds, else 0.
 *
 * @param condition - The condition.
 * @returns The response processing.
 */
const scoredWhen = (condition: XmlElement): XmlElement =>
  element("qti-response-processing", {}, [
    element("qti-response-condition", {}, [
      element("qti-response-if", {}, [
        condition,
        element("qti-set-outcome-value", { identifier: "SCORE" }, [literal("float", "1")]),
      ]),
      element("qti-response-else", {}, [
        element("qti-set-outcome-value", { identifier: "SCORE" }, [literal("float", "0")]),
      ]),
    ]),
  ]);

/**
 * An item of one single response of a base type, a single float SCORE out of 1, and its rules.
 *
 * @param base - The response's base type.
 * @param processing - Its response processing.
 * @returns The item's root.
 */
const itemOf = (base: BaseType, processing: XmlElement): XmlElement =>
  element("qti-assessment-item", { adaptive: "false", identifier: "strict" }, [
    element(
      "qti-response-declaration",
      { "base-type": base, cardinality: "single", identifier: "RESPONSE" },
      [],
    ),
    element(
      "qti-outcome-declaration",
      { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": "1" },
      [],
    ),
    processing,
  ]);

/**
 * The SCORE an answer earns under an item.
 *
 * @param root - The item.
 * @param answer - The response's value.
 * @returns SCORE.
 */
const scoreOf = (root: XmlElement, answer: Value): Value => {
  const compiled = compileItem(root, digest, noRubrics);
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const graded = gradeAnswer({
    answered: { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 2n },
    responses: {
      at: { microseconds: 1n },
      kind: "save",
      values: new Map([["RESPONSE", answer]]),
    },
    session,
  });

  return "result" in graded && graded.result.kind === "done"
    ? (graded.result.outcomes.get("SCORE") ?? assert.fail("SCORE is declared"))
    : assert.fail("the answer is graded to a done item result");
};

/**
 * A comparison of the response with a key.
 */
type Comparison = "match" | "string-match case-insensitive" | "string-match case-sensitive";

/**
 * The condition a comparison writes.
 *
 * @param comparison - The comparison.
 * @param base - The key's base type.
 * @param key - The key.
 * @returns The condition.
 */
const conditionOf = (comparison: Comparison, base: BaseType, key: string): XmlElement => {
  switch (comparison) {
    case "match": {
      return element("qti-match", {}, [response, literal(base, key)]);
    }
    case "string-match case-sensitive": {
      return element("qti-string-match", { "case-sensitive": "true" }, [
        response,
        literal(base, key),
      ]);
    }
    case "string-match case-insensitive": {
      return element("qti-string-match", { "case-sensitive": "false" }, [
        response,
        literal(base, key),
      ]);
    }
  }
};

/**
 * Keys and the answers drawn beside each: case variants, outer and inner white space, a final
 * point, a trailing zero, a thousands comma, an `x=` and a TeX fraction.
 */
const strings = [
  { answers: ["Paris", "paris", "PARIS", " Paris", "Paris ", "Paris.", "Par is"], key: "Paris" },
  { answers: ["12", "12.", "12.0", " 12", "x=12", "012"], key: "12" },
  { answers: ["1200", "1,200", "1 200"], key: "1200" },
  { answers: ["1/2", "\\frac{1}{2}", "\\frac12", "1 / 2"], key: "1/2" },
] as const;

/**
 * Every (comparison, key, answer) of {@link strings}, each comparison over strings.
 */
const stringCases = (
  ["match", "string-match case-sensitive", "string-match case-insensitive"] as const
).flatMap((comparison) =>
  strings.flatMap(({ answers, key }) => answers.map((answer) => ({ answer, comparison, key }))),
);

/**
 * A directed pair as an answer posts it.
 *
 * @param written - Its source and target, space separated.
 * @returns The value.
 */
const pairOf = (written: string): Value =>
  readSingle("directedPair", written) ?? assert.fail(`a directed pair: ${written}`);

/**
 * Identifier and directed pair keys under `qti-match`, with answers that differ in case or order:
 * the key as written, the answer as posted, and whether they are identical.
 */
const typedCases: readonly {
  readonly answer: Value;
  readonly base: BaseType;
  readonly key: string;
  readonly same: boolean;
}[] = [
  { answer: textValue("identifier", "A1"), base: "identifier", key: "A1", same: true },
  { answer: textValue("identifier", "a1"), base: "identifier", key: "A1", same: false },
  {
    answer: pairOf("G1 T1"),
    base: "directedPair",
    key: "G1 T1",
    same: true,
  },
  {
    answer: pairOf("T1 G1"),
    base: "directedPair",
    key: "G1 T1",
    same: false,
  },
  {
    answer: pairOf("g1 T1"),
    base: "directedPair",
    key: "G1 T1",
    same: false,
  },
];

/**
 * What a strict comparison is checked against.
 */
const oracle =
  "QTI 3.0.1 ASI §5.80 (match: the two values are identical) and §5.141 (stringMatch: case-sensitive equality, or equality ignoring case), code points compared as written";

/**
 * The box programs a text entry keyed 12 is scored by, each the item's own rules.
 */
const boxes: readonly { readonly name: string; readonly program: XmlElement }[] = [
  {
    name: "numeral-normal matched",
    program: element("qti-match", {}, [
      alpha("numeral-normal", [response]),
      literal("string", "12"),
    ]),
  },
  {
    name: "read-number of numeral-normal equal",
    program: element("qti-equal", { "tolerance-mode": "exact" }, [
      alpha("read-number", [alpha("numeral-normal", [response])]),
      literal("float", "12"),
    ]),
  },
  {
    name: "math-canonical of tex-normal matched",
    program: element("qti-match", {}, [
      alpha("math-canonical", [alpha("tex-normal", [response]), literal("boolean", "true")]),
      literal("string", "12"),
    ]),
  },
];

/**
 * Answers to the key 12 holding a character no operator names.
 */
const junk = ["1#2", "12#", "#12", "12@", "1 2#", "12?", "&12"] as const;

/**
 * An element with a `data-*` attribute added to it and to every element under it.
 *
 * @param node - The node.
 * @param name - The attribute's name after `data-`.
 * @returns The node, every element of it carrying the attribute.
 */
const withData = (node: XmlNode, name: string): XmlNode =>
  node.kind === "element"
    ? {
        ...node,
        attributes: [...node.attributes, { local: `data-${name}`, namespace: "", value: "5" }],
        children: node.children.map((child) => withData(child, name)),
      }
    : node;

/**
 * A float key 50 under `qti-equal`, exact or within 2 either way.
 */
const tolerances = [
  { attributes: { "tolerance-mode": "exact" }, credited: [50] },
  {
    attributes: { tolerance: "2 2", "tolerance-mode": "absolute" },
    credited: [48, 49, 50, 51, 52],
  },
] as const;

describe("the grade's comparisons", () => {
  it.effect(
    "credit a string key exactly where the answer is it code point by code point, or its case fold where the item says case-insensitive (G35)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "each comparison by each key and answer of the strictness table",
          members: [stringCases[0] ?? assert.fail("a case"), ...stringCases.slice(1)],
          oracle,
          suite: "processing/grade/strict-strings",
        },
        ({ answer, comparison, key }) => {
          const same =
            comparison === "string-match case-insensitive"
              ? answer.toLowerCase() === key.toLowerCase()
              : answer === key;
          assert.deepStrictEqual(
            scoreOf(
              itemOf("string", scoredWhen(conditionOf(comparison, "string", key))),
              textValue("string", answer),
            ),
            single("float", same ? 1 : 0),
            `${comparison} of ${JSON.stringify(answer)} with ${JSON.stringify(key)}`,
          );
        },
      ),
  );

  it.effect(
    "credit an identifier or directed pair key under match exactly where the answer is it (G35)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "an identifier and a directed pair key, each by its case and order variants",
          members: [typedCases[0] ?? assert.fail("a case"), ...typedCases.slice(1)],
          oracle,
          suite: "processing/grade/strict-typed",
        },
        ({ answer, base, key, same }) => {
          assert.deepStrictEqual(
            scoreOf(itemOf(base, scoredWhen(conditionOf("match", base, key))), answer),
            single("float", same ? 1 : 0),
            `${base} ${JSON.stringify(answer)} against ${JSON.stringify(key)}`,
          );
        },
      ),
  );

  it.effect(
    "credit nothing for an answer holding a character no operator names, through every box program a key of 12 is scored by, and full credit for 12 (G31)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "each box program by 12 and each answer with an unnamed character",
          members: [
            { answer: "12", box: boxes[0] ?? assert.fail("a box") },
            ...boxes.flatMap((box) => ["12", ...junk].map((answer) => ({ answer, box }))).slice(1),
          ],
          oracle: "the ruling of 2026-11-28: no unknown character is dropped",
          suite: "processing/grade/unknown-characters",
        },
        ({ answer, box }) => {
          assert.deepStrictEqual(
            scoreOf(itemOf("string", scoredWhen(box.program)), textValue("string", answer)),
            single("float", answer === "12" ? 1 : 0),
            `${box.name}: ${JSON.stringify(answer)}`,
          );
        },
      ),
  );

  it.effect(
    "read no data-* attribute: one on every element of the item leaves each tolerance's credit as written (G42)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "exact and absolute 2 tolerances, with no data-* attribute or data-tolerance or data-x on every element, by answers 47 to 53",
          members: [
            { answer: 47, data: undefined, tolerance: tolerances[0] },
            ...tolerances
              .flatMap((tolerance) =>
                [undefined, "tolerance", "x"].flatMap((data) =>
                  [47, 48, 49, 50, 51, 52, 53].map((answer) => ({ answer, data, tolerance })),
                ),
              )
              .slice(1),
          ],
          oracle:
            "QTI 3.0.1 ASI §5.39 (equal: tolerance-mode and tolerance decide), and no attribute outside an operator's own",
          suite: "processing/grade/data-attributes",
        },
        ({ answer, data, tolerance }) => {
          const root = itemOf(
            "float",
            scoredWhen(
              element("qti-equal", tolerance.attributes, [response, literal("float", "50")]),
            ),
          );
          const marked = data === undefined ? root : withData(root, data);
          assert.deepStrictEqual(
            scoreOf(marked.kind === "element" ? marked : root, single("float", answer)),
            single("float", tolerance.credited.some((each) => each === answer) ? 1 : 0),
            `${JSON.stringify(tolerance.attributes)} data-${data ?? "none"}: ${String(answer)}`,
          );
        },
      ),
  );
});
