/**
 * Alpha's authored-item laws and grading proof (spec reading `response-domain`): an item each arm
 * compiles into holds every law and its proof, Regents Q21 re-expressed as an equation arm grades
 * the plan's forms through its own processing, and each law refuses its planted violation. Oracle:
 * the reading's laws, each a statement of what an item may hold, and the grade QTI 3.0.1's
 * processing gives each answer.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { authoredRefusalsOf, probesOf, responseDomainsOf } from "#processing/alpha/authored.ts";
import type { AuthoredRefusal } from "#processing/alpha/authored.ts";
import {
  armedProcessingXml,
  armOperatorXml,
  domainOf,
  equivalentDefinition,
} from "#processing/alpha/response-domain.ts";
import type { ResponseDomain } from "#processing/alpha/response-domain.ts";
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { noRubrics } from "#processing/rubric.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * QTI 3.0.1's namespace declaration.
 */
const QTI = 'xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"';

/**
 * A domain from its spelling, which the test states.
 *
 * @param literal - The spelling.
 * @returns The domain.
 */
const arm = (literal: string): ResponseDomain => domainOf(literal) ?? assert.fail(literal);

/**
 * Escape a text for XML character data.
 *
 * @param text - The text.
 * @returns It, escaped.
 */
const escaped = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/**
 * The parts of a one-entry item a test varies.
 */
interface ItemParts {
  /**
   * The response declaration's children after its correct response.
   */
  readonly declared?: string;
  /**
   * The response declaration's attributes.
   */
  readonly declaration?: string;
  /**
   * The correct response's values.
   */
  readonly keys: readonly string[];
  /**
   * The response processing element.
   */
  readonly processing: string;
}

/**
 * A one-text-entry item, its response RESPONSE and its SCORE worth 1.
 *
 * @param parts - What the test varies.
 * @returns The item's text.
 */
const itemXml = (parts: ItemParts): string =>
  `<qti-assessment-item ${QTI} identifier="entry" title="entry" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" ${parts.declaration ?? 'cardinality="single" base-type="string"'}><qti-correct-response>${parts.keys.map((key) => `<qti-value>${escaped(key)}</qti-value>`).join("")}</qti-correct-response>${parts.declared ?? ""}</qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p>Answer: <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>${parts.processing}</qti-assessment-item>`;

/**
 * An item keyed by one value and graded by its one arm.
 *
 * @param key - The key.
 * @param literal - The arm's spelling.
 * @returns The item's text.
 */
const armedItem = (key: string, literal: string): string =>
  itemXml({
    keys: [key],
    processing: armedProcessingXml([{ domain: arm(literal), response: "RESPONSE" }], "SCORE"),
  });

/**
 * An item's authored refusals.
 *
 * @param xml - The item's text.
 * @returns Its refusals.
 */
const refusalsOf = (xml: string): readonly AuthoredRefusal[] =>
  authoredRefusalsOf(rootOf(xml), { sha256: "2".repeat(64) }, noRubrics);

/**
 * The laws an item's refusals name.
 *
 * @param xml - The item's text.
 * @returns The laws, in order.
 */
const lawsOf = (xml: string): readonly string[] => refusalsOf(xml).map(({ law }) => law);

/**
 * The SCORE an item gives one answer to RESPONSE, through its own compiled processing.
 *
 * @param xml - The item's text.
 * @param answer - The answer, empty for a blank.
 * @returns The SCORE.
 */
const scoreOf = (xml: string, answer: string): Value | undefined => {
  const compiled = compiledFrom(xml);
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const grade = gradedOnce(item, new Map([["RESPONSE", textValue("string", answer)]]), new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  return grade.result.outcomes.get("SCORE");
};

/**
 * Each arm with a key in its domain, as content states them.
 */
const armedCases: readonly [readonly [string, string], ...(readonly [string, string])[]] = [
  ["number any 0", "\\frac{1}{2}"],
  ["number integer 0", "12"],
  ["number decimal 0.01", "3.14"],
  ["number fraction 0", "3/4"],
  ["number mixed-number 0", "3\\frac{1}{2}"],
  ["expression e-variable", "2x+1"],
  ["expression e-euler", "Pe^{rt}"],
  ["equation A either required e-euler", "A=P\\exp\\left(rt\\right)"],
  ["equation B|b either optional e-variable", "B=100\\left(2\\right)^{\\frac{t}{30}}"],
  ["equation y as-keyed required e-variable", "y=2x-5"],
  ["equation y either required e-variable", "2x-5=y"],
  ["solutions", "|x - 72| = 8"],
  ["expression e-variable", "P\\cos\\theta-Q\\sin\\phi"],
  ["tuple", "(3,-2)"],
  ["interval", "[1,5)"],
  ["quantity 0", "5 cm"],
  ["exact-text case-sensitive", "Paris"],
  ["exact-text case-insensitive", "photosynthesis"],
];

describe("the grading proof", () => {
  it.effect(
    "holds for an item each arm compiles into: its key and equivalents earn full marks, and its wrong forms do not",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every arm, each with a key of its domain",
          members: armedCases,
          oracle: "reading response-domain's arms and its grading-proof law",
          suite: "processing/alpha/authored-proof",
        },
        ([literal, key]) => {
          const xml = armedItem(key, literal);
          assert.deepStrictEqual(refusalsOf(xml), [], `${literal} keyed ${key}`);
          const probes = probesOf(arm(literal), key);
          assert.isTrue(
            probes.some(({ credit }) => credit) && probes.some(({ credit }) => !credit),
            `${literal}: the proof probes both ways`,
          );
          for (const probe of probes) {
            assert.deepStrictEqual(
              scoreOf(xml, probe.text),
              { base: "float", kind: "single", value: probe.credit ? 1 : 0 },
              `${literal}: ${probe.probes} ${probe.text}`,
            );
          }
        },
      ),
  );

  it("probes an equation with a wrong base, a wrong variable, the sides swapped where its arm keeps them, and a blank", () => {
    const probed = probesOf(arm("equation y as-keyed required e-variable"), "y=2x-5")
      .filter(({ credit }) => !credit)
      .map(({ probes }) => probes);
    assert.includeMembers(probed, [
      "a wrong base",
      "a wrong variable",
      "the sides reversed",
      "a blank",
    ]);
  });

  it("refuses an item whose processing credits a wrong form beside its arm", () => {
    const xml = itemXml({
      keys: ["2x+1"],
      processing: `<qti-response-processing>${armedProcessingXml([{ domain: arm("expression e-variable"), response: "RESPONSE" }], "SCORE").slice("<qti-response-processing>".length, -"</qti-response-processing>".length)}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-processing>`,
    });
    const refused = refusalsOf(xml).filter(
      (refusal) => refusal.law === "grading-proof" && refusal.why === "credited",
    );
    assert.isNotEmpty(refused);
  });

  it("refuses an item that declares e wrongly: its own key earns nothing", () => {
    assert.include(lawsOf(armedItem("Pe^{rt}", "expression e-variable")), "uncompiled");
    assert.include(lawsOf(armedItem("2e+1", "expression e-euler")), "uncompiled");
  });

  it("probes an arm reading e as Euler's number with e's other spelling, and with e read as a variable", () => {
    const probes = probesOf(arm("expression e-euler"), "Pe^{rt}");
    assert.includeMembers(
      probes.filter(({ credit }) => credit).map(({ probes: probed }) => probed),
      ["e's powers written as \\exp", "\\exp written as e's powers"],
    );
    assert.includeMembers(
      probes.filter(({ credit }) => !credit).map(({ probes: probed }) => probed),
      ["e read as a variable", "e as a decimal"],
    );
  });

  it("refuses an equation item whose key is no equation of its dependent variable", () => {
    assert.include(
      lawsOf(armedItem("100(2)^{t/30}", "equation B|b either optional e-variable")),
      "uncompiled",
    );
  });
});

/**
 * The six live AlphaTest keys C1-DOMAIN refused at publish (metis's census of 93,858 items, lane
 * EQUIV-CLASSES's brief): each with the arm it is armed by, the answers due full marks (its own
 * key, its reorderings and its equivalent forms) and the answers not due them.
 */
const censusKeys: readonly {
  readonly credited: readonly string[];
  readonly key: string;
  readonly literal: string;
  readonly refused: readonly string[];
}[] = [
  {
    credited: [
      "|x - 72| = 8",
      "|x-72|=8",
      "8=|x-72|",
      "|72-x|=8",
      "\\left|x-72\\right|=8",
      "|2x-144|=16",
      "\\frac{\\left|x-72\\right|}{2}=4",
      "|x-72|-8=0",
      "|-x+72|=8",
    ],
    key: "|x - 72| = 8",
    literal: "solutions",
    refused: [
      "",
      "|x-72|=9",
      "|x+72|=8",
      "|x-72|=-8",
      "x=64",
      "x=80",
      "|y-72|=8",
      "|x-72|",
      "x-72=8",
      "|x-80|=8",
    ],
  },
  ...(["expression e-variable", "expression e-euler"] as const).map((literal) => ({
    credited: [
      "P\\cos\\theta-Q\\sin\\phi",
      "-Q\\sin\\phi+P\\cos\\theta",
      "\\cos\\theta P-\\sin\\phi Q",
      "P\\cos(\\theta)-Q\\sin(\\phi)",
      "P\\cos\\left(\\theta\\right)-Q\\sin\\left(\\phi\\right)",
      "-(Q\\sin\\phi-P\\cos\\theta)",
      "P\\cos\\theta-Q\\tan\\phi\\cos\\phi",
    ],
    key: "P\\cos\\theta-Q\\sin\\phi",
    literal,
    refused: [
      "",
      "P\\cos\\theta+Q\\sin\\phi",
      "P\\sin\\theta-Q\\cos\\phi",
      "P\\cos\\phi-Q\\sin\\theta",
      "Q\\cos\\theta-P\\sin\\phi",
      "P\\cos\\theta-Q\\sin\\theta",
      "P\\cos\\theta",
      "P\\cos(2\\theta)-Q\\sin\\phi",
    ],
  })),
];

/**
 * Every answer the census's keys are probed with: the key, its arm, the answer and whether it is
 * due full marks.
 */
const censusAnswers = censusKeys.flatMap(({ credited, key, literal, refused }) => [
  ...credited.map((answer) => [literal, key, answer, true] as const),
  ...refused.map((answer) => [literal, key, answer, false] as const),
]);

describe("the census's six refused keys", () => {
  it.effect(
    "each admits, grades its key, its reorderings and its equivalent forms 1, and its wrong forms 0",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "|x - 72| = 8 under solutions, P\\cos\\theta-Q\\sin\\phi under either reading of e, each with its answers",
          members: [censusAnswers[0] ?? assert.fail("an answer"), ...censusAnswers.slice(1)],
          oracle:
            "the solution set {64, 80} and the identity of functions of P, Q, θ and φ, worked by hand",
          suite: "processing/alpha/authored-census-keys",
        },
        ([literal, key, answer, credit]) => {
          const xml = armedItem(key, literal);
          assert.deepStrictEqual(refusalsOf(xml), [], `${literal} keyed ${key}`);
          assert.deepStrictEqual(
            scoreOf(xml, answer),
            { base: "float", kind: "single", value: credit ? 1 : 0 },
            `${literal}: ${answer}`,
          );
        },
      ),
  );
});

/**
 * Regents Q21, re-expressed as its plan states: one canonical key and the equation arm.
 */
const q21 = armedItem(
  "B=100\\left(2\\right)^{\\frac{t}{30}}",
  "equation B|b either optional e-variable",
);

/**
 * The nine forms production refused on 2026-12-09.
 */
const q21Refused: readonly [string, ...string[]] = [
  "B(t)=100(2)^(t/30)",
  "B\\left(t\\right)=100\\left(2\\right)^{\\frac{t}{30}}",
  "B(t)=100\\cdot2^{t/30}",
  "100(2)^{t/30}=B",
  "b(t)=100(2)^{t/30}",
  "B=100\\left(2^{\\frac{t}{30}}\\right)",
  "B=2^{t/30}\\cdot100",
  "B=100\\times2^{\\frac{t}{30}}",
  "100\\cdot 2^{t/30}",
];

describe("Regents Q21", () => {
  it.effect(
    "holds to every law and grades the nine refused forms and the two the plan names 1",
    (ctx) =>
      Effect.gen(function* q21Credits() {
        assert.deepStrictEqual(refusalsOf(q21), []);
        yield* everyMember(
          ctx,
          {
            box: "Regents Q21's nine refused forms and the plan's two",
            members: [...q21Refused, "100(2)^{t/30}=b", "B=100(2^{1/30})^t"],
            oracle: "the content-cutover plan's Regents Q21 cases",
            suite: "processing/alpha/regents-q21-credited",
          },
          (answer) => {
            assert.deepStrictEqual(
              scoreOf(q21, answer),
              { base: "float", kind: "single", value: 1 },
              answer,
            );
          },
        );
      }),
  );

  it.effect("grades a wrong base, a wrong variable and a blank 0", (ctx) =>
    everyMember(
      ctx,
      {
        box: "Regents Q21's wrong base, wrong variable and blank",
        members: ["B=100(3)^{t/30}", "B=100\\left(2\\right)^{\\frac{x}{30}}", ""],
        oracle: "the content-cutover plan's Regents Q21 cases",
        suite: "processing/alpha/regents-q21-refused",
      },
      (answer) => {
        assert.deepStrictEqual(
          scoreOf(q21, answer),
          { base: "float", kind: "single", value: 0 },
          answer,
        );
      },
    ),
  );

  it.effect("is refused keyed by its string list, which grades the nine forms 0", (ctx) => {
    const listed = itemXml({
      declared: `<qti-mapping default-value="0" lower-bound="0" upper-bound="1">${["B=100\\left(2\\right)^{\\frac{t}{30}}", "100\\left(2\\right)^{\\frac{t}{30}}", "B=100(2)^(t/30)"].map((key) => `<qti-map-entry map-key="${escaped(key)}" mapped-value="1" case-sensitive="false"/>`).join("")}</qti-mapping>`,
      keys: ["B=100\\left(2\\right)^{\\frac{t}{30}}"],
      processing:
        '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response.xml"/>',
    });
    assert.deepStrictEqual(lawsOf(listed), ["unarmed-entry"]);

    return everyMember(
      ctx,
      {
        box: "Regents Q21's nine refused forms",
        members: q21Refused,
        oracle: "QTI 3.0.1's map_response template over the item's own string list",
        suite: "processing/alpha/regents-q21-string-list",
      },
      (answer) => {
        assert.deepStrictEqual(
          scoreOf(listed, answer),
          { base: "float", kind: "single", value: 0 },
          answer,
        );
      },
    );
  });
});

/**
 * An arm's operator call with its operands as a test writes them.
 *
 * @param operands - The operands' elements.
 * @returns The response processing that adds 1 to SCORE where the call is true.
 */
const callProcessing = (operands: string): string =>
  `<qti-response-processing><qti-response-condition><qti-response-if><qti-custom-operator class="equivalent" definition="${equivalentDefinition}">${operands}</qti-custom-operator><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`;

/**
 * A rule that adds 1 to SCORE where a condition holds.
 *
 * @param condition - The condition's element.
 * @returns The rule.
 */
const creditWhere = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

describe("the authored laws", () => {
  it("exposes each entry's arm, by its response, as the item states it", () => {
    assert.deepStrictEqual(
      [...responseDomainsOf(rootOf(q21))],
      [["RESPONSE", arm("equation B|b either optional e-variable")]],
    );
  });

  it("refuses math-canonical and AlgebraicEquivalence, wherever the item calls them", () => {
    const canonical = itemXml({
      keys: ["2x"],
      processing: `<qti-response-processing>${creditWhere(`<qti-match><qti-custom-operator definition="${alphaDefinitionPrefix}math-canonical"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="boolean">true</qti-base-value></qti-custom-operator><qti-base-value base-type="string">(* 2 x)</qti-base-value></qti-match>`)}</qti-response-processing>`,
    });
    const algebraic = itemXml({
      keys: ["2x"],
      processing: `<qti-response-processing>${creditWhere('<qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence"><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-custom-operator>')}</qti-response-processing>`,
    });
    assert.includeMembers([...lawsOf(canonical)], ["legacy-equivalence", "unarmed-entry"]);
    assert.includeMembers([...lawsOf(algebraic)], ["legacy-equivalence", "unarmed-entry"]);
  });

  it("refuses a keyed text entry with no arm, keyed by its declaration or read by its processing", () => {
    assert.deepStrictEqual(
      lawsOf(
        itemXml({
          keys: ["cat"],
          processing:
            '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>',
        }),
      ),
      ["unarmed-entry"],
    );
  });

  it("refuses an arm not of its response, its key and its domain, and a response two arms name", () => {
    const domain = '<qti-base-value base-type="string">expression e-variable</qti-base-value>';
    const shapes = (xml: string): readonly string[] =>
      refusalsOf(xml).flatMap((refusal) => (refusal.law === "arm-shape" ? [refusal.shape] : []));
    assert.deepStrictEqual(
      shapes(
        itemXml({
          keys: ["2x"],
          processing: callProcessing(
            `<qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">2x</qti-base-value>${domain}`,
          ),
        }),
      ),
      ["key-operand"],
    );
    assert.deepStrictEqual(
      shapes(
        itemXml({
          keys: ["2x"],
          processing: callProcessing(
            `<qti-base-value base-type="string">2x</qti-base-value><qti-correct identifier="RESPONSE"/>${domain}`,
          ),
        }),
      ),
      ["response-operand"],
    );
    assert.deepStrictEqual(
      shapes(
        itemXml({
          declaration: 'cardinality="single" base-type="identifier"',
          keys: ["x"],
          processing: callProcessing(
            `<qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/>${domain}`,
          ),
        }),
      ),
      ["declaration"],
    );
    const call = armOperatorXml({ domain: arm("expression e-variable"), response: "RESPONSE" });
    assert.deepStrictEqual(
      shapes(
        itemXml({
          keys: ["2x"],
          processing: `<qti-response-processing>${creditWhere(call)}${creditWhere(call)}</qti-response-processing>`,
        }),
      ),
      ["two-arms"],
    );
  });

  it("refuses a math arm with a string list beside it: a mapping, several keys, or another read", () => {
    const lists = (xml: string): readonly string[] =>
      refusalsOf(xml).flatMap((refusal) =>
        refusal.law === "math-string-list" ? [refusal.list] : [],
      );
    const processing = armedProcessingXml(
      [{ domain: arm("expression e-variable"), response: "RESPONSE" }],
      "SCORE",
    );
    assert.deepStrictEqual(
      lists(
        itemXml({
          declared:
            '<qti-mapping default-value="0"><qti-map-entry map-key="2x" mapped-value="1"/><qti-map-entry map-key="x+x" mapped-value="1"/></qti-mapping>',
          keys: ["2x"],
          processing,
        }),
      ),
      ["mapping"],
    );
    assert.deepStrictEqual(lists(itemXml({ keys: ["2x", "x+x"], processing })), ["values"]);
    const call = armOperatorXml({ domain: arm("expression e-variable"), response: "RESPONSE" });
    assert.deepStrictEqual(
      lists(
        itemXml({
          keys: ["2x"],
          processing: `<qti-response-processing>${creditWhere(call)}${creditWhere('<qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">x+x</qti-base-value></qti-match>')}</qti-response-processing>`,
        }),
      ),
      ["read"],
    );
  });

  it("lets exact text keep a mapping, since exact text is no math arm", () => {
    const xml = itemXml({
      declared:
        '<qti-mapping default-value="0"><qti-map-entry map-key="gray" mapped-value="1"/><qti-map-entry map-key="grey" mapped-value="1"/></qti-mapping>',
      keys: ["gray"],
      processing: armedProcessingXml(
        [{ domain: arm("exact-text case-insensitive"), response: "RESPONSE" }],
        "SCORE",
      ),
    });
    assert.notInclude(lawsOf(xml), "math-string-list");
  });
});
