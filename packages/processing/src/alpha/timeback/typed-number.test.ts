/**
 * The converter `typed-number-reading` (`#processing/alpha/timeback/typed-number.ts`) against
 * TimeBack's grading it replaces, answer by answer. The oracle is the old path, run apart from the
 * converter: the item as written (its number responses declared integer or float), compiled by the
 * core, graded on DR-F2's binding of each posted text (`typedNumber`, the old service's
 * `canonicalNumeric`; a blank text no value; any other text that is no number refusing the whole
 * answer, score 0 and incorrect). The converted item, its number responses declared string, is
 * compiled by the core and graded on the plain binding of the same texts, each as posted. Where the
 * old path graded, every outcome the item declares must come out the same; where it refused, the
 * converted item must score 0, incorrect. The base type changes only because this replay proves the
 * verdicts unchanged. The answers are the old service's own vectors (STORE-DECLARE's
 * string-number handoff) and DEV-RULINGS §2's slack: groups, all-zero fractions, exponents,
 * typographic minus signs, zero-width characters, blanks, xs:int's bounds and overflow.
 */
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { typedNumber } from "#processing/alpha/operators/read-number.ts";
import { typedNumberReading } from "#processing/alpha/timeback/typed-number.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { compileItem } from "#processing/entries.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { customOperatorOf } from "#processing/registry.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { stringNumberVectors } from "#processing/test/string-number.dictionary.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { comparedText } from "#processing/alpha/compared-text.ts";
import { nullOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An item of text-entry responses, outcomes SCORE (float, out of 1) and FEEDBACK (identifier, a
 * default the rules may leave standing).
 *
 * @param declarations - The response declarations.
 * @param processing - The response processing, element and all.
 * @param responses - The responses the text entries bind.
 * @returns The item's XML.
 */
const itemOf = (declarations: string, processing: string, responses: readonly string[]): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="n" title="T" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"><qti-default-value><qti-value>seen</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p>${responses.map((each) => `<qti-text-entry-interaction response-identifier="${each}"/>`).join(" ")}</p></qti-item-body>${processing}</qti-assessment-item>`;

/**
 * A single number response's declaration.
 *
 * @param identifier - The response.
 * @param base - Its base type.
 * @param children - Its children.
 * @returns Its XML.
 */
const declaration = (identifier: string, base: string, children: string): string =>
  `<qti-response-declaration identifier="${identifier}" cardinality="single" base-type="${base}">${children}</qti-response-declaration>`;

/**
 * A correct response of one value.
 *
 * @param value - The value.
 * @returns Its XML.
 */
const correct = (value: string): string =>
  `<qti-correct-response><qti-value>${value}</qti-value></qti-correct-response>`;

/**
 * A published template's response processing.
 *
 * @param name - The template's name.
 * @returns Its XML.
 */
const template = (name: string): string =>
  `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${name}.xml"/>`;

/**
 * A rule setting an outcome to a literal.
 *
 * @param identifier - The outcome.
 * @param base - The literal's base type.
 * @param value - The literal.
 * @returns Its XML.
 */
const set = (identifier: string, base: string, value: string): string =>
  `<qti-set-outcome-value identifier="${identifier}"><qti-base-value base-type="${base}">${value}</qti-base-value></qti-set-outcome-value>`;

/**
 * A response's value.
 *
 * @param identifier - The response.
 * @returns Its XML.
 */
const variable = (identifier: string): string => `<qti-variable identifier="${identifier}"/>`;

/**
 * The items, by what each stands for in the store: each template; comparisons with literals; a
 * null guard; a negated match, which a NULL would satisfy; two responses, one refused; a mapping
 * read inside an expression; an operator of integers.
 */
const items: Readonly<
  Record<
    string,
    {
      readonly responses: readonly string[];
      readonly xml: string;
    }
  >
> = {
  "a float, map_response": {
    responses: ["RESPONSE"],
    xml: itemOf(
      declaration(
        "RESPONSE",
        "float",
        `${correct("0.5")}<qti-mapping default-value="0.125" lower-bound="0" upper-bound="1"><qti-map-entry map-key="0.5" mapped-value="1"/><qti-map-entry map-key="1000" mapped-value="0.5"/><qti-map-entry map-key="-5" mapped-value="0.25"/></qti-mapping>`,
      ),
      template("map_response"),
      ["RESPONSE"],
    ),
  },
  "a float, match_correct": {
    responses: ["RESPONSE"],
    xml: itemOf(declaration("RESPONSE", "float", correct("1200.5")), template("match_correct"), [
      "RESPONSE",
    ]),
  },
  "an integer, a mapping inside a sum and an integer operator": {
    responses: ["RESPONSE"],
    xml: itemOf(
      declaration(
        "RESPONSE",
        "integer",
        `<qti-mapping default-value="0"><qti-map-entry map-key="7" mapped-value="0.5"/></qti-mapping>`,
      ),
      `<qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-map-response identifier="RESPONSE"/><qti-base-value base-type="float">0.25</qti-base-value></qti-sum></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-match><qti-integer-modulus>${variable("RESPONSE")}<qti-base-value base-type="integer">2</qti-base-value></qti-integer-modulus><qti-base-value base-type="integer">1</qti-base-value></qti-match>${set("FEEDBACK", "identifier", "odd")}</qti-response-if></qti-response-condition></qti-response-processing>`,
      ["RESPONSE"],
    ),
  },
  "an integer, comparisons and a null guard": {
    responses: ["RESPONSE"],
    xml: itemOf(
      declaration("RESPONSE", "integer", correct("12")),
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-is-null>${variable("RESPONSE")}</qti-is-null>${set("FEEDBACK", "identifier", "blank")}</qti-response-if><qti-response-else-if><qti-gte>${variable("RESPONSE")}<qti-base-value base-type="integer">1000</qti-base-value></qti-gte>${set("FEEDBACK", "identifier", "big")}${set("SCORE", "float", "0.5")}</qti-response-else-if><qti-response-else-if><qti-equal tolerance-mode="absolute" tolerance="1">${variable("RESPONSE")}<qti-correct identifier="RESPONSE"/></qti-equal>${set("FEEDBACK", "identifier", "near")}${set("SCORE", "float", "1")}</qti-response-else-if><qti-response-else-if><qti-lt>${variable("RESPONSE")}<qti-base-value base-type="float">-2147483647.5</qti-base-value></qti-lt>${set("FEEDBACK", "identifier", "least")}</qti-response-else-if></qti-response-condition></qti-response-processing>`,
      ["RESPONSE"],
    ),
  },
  "an integer, match_correct": {
    responses: ["RESPONSE"],
    xml: itemOf(declaration("RESPONSE", "integer", correct("1331")), template("match_correct"), [
      "RESPONSE",
    ]),
  },
  "two integers, a negated match": {
    responses: ["R_HOUR", "R_MIN"],
    xml: itemOf(
      `${declaration("R_HOUR", "integer", correct("12"))}${declaration("R_MIN", "integer", correct("40"))}`,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-not><qti-and><qti-match>${variable("R_HOUR")}<qti-correct identifier="R_HOUR"/></qti-match><qti-match>${variable("R_MIN")}<qti-correct identifier="R_MIN"/></qti-match></qti-and></qti-not>${set("SCORE", "float", "0")}</qti-response-if><qti-response-else>${set("SCORE", "float", "1")}</qti-response-else></qti-response-condition></qti-response-processing>`,
      ["R_HOUR", "R_MIN"],
    ),
  },
};

/**
 * DEV-RULINGS §2's slack and xs:int's and binary64's edges, beside the handoff's vectors.
 */
const slack = [
  "",
  " ",
  "\u25A2",
  "\u200B",
  "1331",
  "1,331",
  " 1,331 ",
  "1,331.0",
  "1331.",
  "+1331",
  "001331",
  "1331.5",
  "1.331e3",
  "1,33,1",
  "12",
  "12.0",
  "12.",
  "11",
  "13",
  "\u22125",
  "\u2013 5",
  "- 5",
  "-5",
  "\u200B-5\u200B",
  "\u00A0-5",
  "1,200.5",
  "1200.50",
  "1.2005e3",
  "0.5",
  ".5",
  ".0",
  "1000",
  "1,000",
  "1e3",
  "1e400",
  "-1e400",
  "2147483647",
  "2147483648",
  "-2147483648",
  "-2147483649",
  "7",
  "40",
  "40.00",
  "abc",
  "$39",
  "INF",
] as const;

/**
 * Every answer text: the slack above, and each handoff vector's text.
 */
const texts: readonly string[] = [
  ...new Set([...slack, ...stringNumberVectors.map(({ text }) => text)]),
];

/**
 * An item compiled by the core, its gates aside (each judged apart, by {@link gated}), or the test
 * failed.
 *
 * @param root - The item's tree.
 * @returns The compiled item.
 */
const compiled = (root: XmlElement): CompiledItem => {
  const item = compileItemOver(
    root,
    { sha256: "4".repeat(64) },
    operatorTable,
    customOperatorOf,
    noRubrics,
  );

  return item.ok ? item.value : assert.fail(`${item.refusal.code}: ${item.refusal.detail}`);
};

/**
 * The core's entry's verdict on an item, its gates (the key earns full marks, the maximum is
 * declared, every mapping is bounded) among it: `compiles`, or the refusal's code.
 *
 * @param root - The item's tree.
 * @returns The verdict.
 */
const gated = (root: XmlElement): string => {
  const item = compileItem(root, { sha256: "4".repeat(64) }, noRubrics);

  return item.ok ? "compiles" : item.refusal.code;
};

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * A compared text of white space and empty math boxes alone.
 */
const noAnswer = regex("^[\\s\\u25A2]*$", "u");

/**
 * A compared text posted for nothing, as the binding read it: blank, or empty math boxes alone.
 *
 * @param text - The text.
 * @returns Whether it is.
 */
const blank = (text: string): boolean => noAnswer.test(comparedText(text));

/**
 * What an answer comes to: the outcomes shown, or `refused` (score 0, incorrect).
 *
 * @param item - The item.
 * @param values - Each response's value.
 * @returns The outcomes, SCORE and FEEDBACK, with the reply's correctness; or a refusal's.
 */
const outcomesOf = (item: CompiledItem, values: ReadonlyMap<string, Value>): string => {
  const grade = gradedOnce(item, values, new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return "failed";
  }

  const summary = summaryOf(item, grade.result, noGraderFeedback);
  const show = (value: Value | undefined): string =>
    JSON.stringify(value ?? null, (_, each: unknown) =>
      typeof each === "bigint" ? `${each}n` : each,
    );

  return summary.kind === "graded" && summary.score === 0 && !summary.correct
    ? `score 0, incorrect; FEEDBACK ${grade.result.outcomes.get("FEEDBACK")?.kind === "null" ? "none" : show(grade.result.outcomes.get("FEEDBACK"))}`
    : `SCORE ${show(grade.result.outcomes.get("SCORE"))}; FEEDBACK ${show(grade.result.outcomes.get("FEEDBACK"))}; ${summary.kind === "graded" ? String(summary.correct) : summary.kind}`;
};

/**
 * A space's members, at least one.
 *
 * @param members - The members.
 * @returns Them, or the test failed where there are none.
 */
const nonEmpty = <A>(members: readonly A[]): readonly [A, ...A[]] => {
  const [first, ...rest] = members;

  return first === undefined ? assert.fail("a space of no members") : [first, ...rest];
};

describe("the converter typed-number-reading", () => {
  it.effect("grades every answer as DR-F2's binding did, a refusal score 0 and incorrect", (ctx) =>
    everyMember<{
      readonly name: string;
      readonly posted: Readonly<Record<string, string>>;
      readonly xml: string;
    }>(
      ctx,
      {
        box: "each number item of the store's classes by each text of the old service's handoff vectors and DEV-RULINGS §2's slack, posted to one response with the others' keys",
        members: nonEmpty(
          Object.entries(items).flatMap(([name, { responses, xml }]) =>
            texts.flatMap((text) =>
              responses.map((target) => ({
                name,
                posted: Object.fromEntries(
                  responses.map((each) => [
                    each,
                    each === target ? text : each === "R_HOUR" ? "12" : "40",
                  ]),
                ),
                xml,
              })),
            ),
          ),
        ),
        oracle:
          "TimeBack's old path: DR-F2's binding (canonicalNumeric; a blank text no value; another text that is no number refusing the answer, score 0 and incorrect), graded by the core on the item as written",
        suite: "processing/alpha/typed-number-reading-replay",
      },
      ({ name, posted, xml }) => {
        const root = rootOf(xml);
        const old = compiled(root);
        const bases = new Map(
          root.children.flatMap((child) =>
            child.kind === "element" && child.local === "qti-response-declaration"
              ? [
                  [
                    child.attributes.find((a) => a.local === "identifier")?.value ?? "",
                    child.attributes.find((a) => a.local === "base-type")?.value === "integer"
                      ? ("integer" as const)
                      : ("float" as const),
                  ] as const,
                ]
              : [],
          ),
        );
        const oldValues = new Map<string, Value | "refused">(
          Object.entries(posted).map(([identifier, text]) => {
            const base = bases.get(identifier) ?? "float";
            if (blank(text)) {
              return [identifier, nullOf({ base, cardinality: "single" })];
            }

            return [identifier, typedNumber(base, text) ?? "refused"];
          }),
        );
        const oldOutcome = [...oldValues.values()].includes("refused")
          ? "score 0, incorrect; FEEDBACK none"
          : outcomesOf(
              old,
              new Map<string, Value>(
                [...oldValues].flatMap(([id, value]) =>
                  value === "refused" ? [] : [[id, value] as const],
                ),
              ),
            );
        const converted = outcomesOf(
          compiled(typedNumberReading(root)),
          new Map<string, Value>(
            Object.entries(posted).map(
              ([identifier, text]) => [identifier, textValue("string", text)] as const,
            ),
          ),
        );
        assert.strictEqual(converted, oldOutcome, `${name}: ${JSON.stringify(posted)}`);
      },
    ),
  );

  it("leaves an item it cannot add a rule to as written: a template scoring RESPONSE alone beside a number box", () => {
    const root = rootOf(
      `<qti-assessment-item xmlns="${ns}" identifier="n" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>${declaration("R2", "integer", correct("12"))}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction><p><qti-text-entry-interaction response-identifier="R2"/></p></qti-item-body>${template("match_correct")}</qti-assessment-item>`,
    );
    assert.strictEqual(typedNumberReading(root), root);
    assert.strictEqual(gated(root), "undeclared-scoring");
  });

  it.effect("leaves the core's gates judging each item as they judged it before", (ctx) =>
    everyMember(
      ctx,
      {
        box: "every item of the replay",
        members: nonEmpty(Object.values(items).map(({ xml }) => xml)),
        oracle: "the core's entry on the item as written: compiled, or refused with the same code",
        suite: "processing/alpha/typed-number-reading-gates",
      },
      (xml) => {
        const root = rootOf(xml);
        assert.strictEqual(gated(typedNumberReading(root)), gated(root));
      },
    ),
  );

  it("declares each converted response string, leaves its answer key as written, and changes nothing it wrote", () => {
    for (const { xml } of Object.values(items)) {
      const root = rootOf(xml);
      const converted = typedNumberReading(root);
      const declarations = (tree: XmlElement) =>
        tree.children.filter(
          (child) => child.kind === "element" && child.local === "qti-response-declaration",
        );
      for (const each of declarations(converted)) {
        assert.isTrue(
          each.kind === "element" &&
            each.attributes.some((a) => a.local === "base-type" && a.value === "string"),
        );
      }
      const keys = (tree: XmlElement) =>
        JSON.stringify(
          declarations(tree).map((each) =>
            each.kind === "element"
              ? each.children.filter(
                  (child) => child.kind === "element" && child.local === "qti-correct-response",
                )
              : [],
          ),
          (key, value: unknown) => (key === "start" ? undefined : value),
        );
      assert.strictEqual(keys(converted), keys(root));
      assert.strictEqual(typedNumberReading(converted), converted);
    }
  });
});
