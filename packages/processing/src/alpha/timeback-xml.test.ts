/**
 * TimeBack's dated content readings at the text of a stored item, over generated synthetic items of
 * each class: the core refuses each as stored, and compiles it as `timeBackXml` reads it; each
 * reading is idempotent, never its own input, and keeps every byte outside its edits. The oracle of
 * each reading's output is its STORE-DECLARE content rule itself: the differential over every
 * census item of TimeBack's store runs outside this public repository (lane QP-TB-OPS, car 4),
 * since the census is real content.
 */
import { assert, describe, it } from "@effect/vitest";
import { identifiers } from "#processing/alpha/timeback-xml/identifiers.ts";
import { multiCorrectSingle } from "#processing/alpha/timeback-xml/multi-correct-single.ts";
import { scoreDecl } from "#processing/alpha/timeback-xml/score-decl.ts";
import { templateUrl } from "#processing/alpha/timeback-xml/template-url.ts";
import { timeBackXml } from "#processing/alpha/timeback-xml.ts";
import { compileTimeBackItem } from "#processing/alpha/timeback.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { summaryOf } from "#processing/summary.ts";
import { textValue } from "#processing/value.ts";
import type { CompiledItem } from "#processing/program.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * An item of one text-entry response, its declarations and processing given.
 *
 * @param declarations - Its declarations, the response's among them.
 * @param body - Its body's interactions.
 * @param processing - Its response processing element.
 * @returns The item's text.
 */
const item = (declarations: string, body: string, processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false">\r\n  ${declarations}\r\n  <qti-item-body><p>${body}</p></qti-item-body>\r\n  ${processing}\r\n</qti-assessment-item>`;

/**
 * A single identifier choice response keyed A.
 */
const choiceResponse = `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`;

/**
 * A choice interaction of A and B.
 */
const choiceBody = `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice><qti-simple-choice identifier="C">C</qti-simple-choice></qti-choice-interaction>`;

/**
 * A float SCORE.
 */
const floatScore = `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`;

/**
 * The spellings of a published template the old service read and the core does not.
 */
const spellings = (name: string): readonly string[] => [
  `http://www.imsglobal.org/question/qti_v2p2/rptemplates/${name}`,
  `http://www.imsglobal.org/question/qti_v3p0/rptemplates/${name}.xml`,
  name,
  `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/rptemplates/${name}.xml`,
];

/**
 * The generated items: each a case of one class, the reading it falls to, and the refusal the core
 * gives it as stored.
 */
const cases: readonly {
  readonly code: string;
  readonly name: string;
  readonly xml: string;
}[] = [
  ...spellings("match_correct").map((uri) => ({
    code: "unknown-template",
    name: `template ${uri}`,
    xml: item(
      `${choiceResponse}${floatScore}`,
      choiceBody,
      `<qti-response-processing template="${uri}"/>`,
    ),
  })),
  ...["single", "multiple"].flatMap((cardinality) =>
    [
      ["A", "B"],
      ["A", "B", "A"],
    ].map((keys) => ({
      code: "value-cardinality",
      name: `several keys ${keys.join(",")} under max-choices ${cardinality === "single" ? "1" : "2"}`,
      xml: item(
        `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response>${keys
          .map((key) => `<qti-value>${key}</qti-value>`)
          .join("\r\n")}</qti-correct-response></qti-response-declaration>${floatScore}`,
        choiceBody.replace(
          'max-choices="1"',
          `max-choices="${cardinality === "single" ? "1" : "2"}"`,
        ),
        `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
      ),
    })),
  ),
  ...["integer", "missing"].map((score) => ({
    code: score === "missing" ? "undeclared-scoring" : "set-type",
    name: `SCORE ${score}`,
    xml: item(
      `${choiceResponse}${score === "missing" ? "" : `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="integer"/>`}`,
      choiceBody,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    ),
  })),
  {
    code: "response-binding",
    name: "a text entry bound to an identifier response",
    xml: item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value base-type="identifier">ab</qti-value></qti-correct-response></qti-response-declaration>${floatScore}`,
      `<qti-text-entry-interaction response-identifier="RESPONSE"/>`,
      `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
    ),
  },
];

/**
 * The longest common prefix and suffix of two texts: what an edit kept.
 *
 * @param before - One text.
 * @param after - The other.
 * @returns The kept prefix's and suffix's lengths.
 */
const kept = (before: string, after: string): readonly [number, number] => {
  let prefix = 0;
  while (prefix < before.length && before[prefix] === after[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < before.length - prefix &&
    before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  return [prefix, suffix];
};

/**
 * A compiled item, or the test fails.
 *
 * @param xml - The item's text, as the store holds it.
 * @returns The item TimeBack's entry compiles.
 */
const timeBack = (xml: string): CompiledItem => {
  const compiled = compileTimeBackItem(rootOf(timeBackXml(xml)), { sha256: "7".repeat(64) });

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * The generated items as a non-empty list.
 */
const [first = assert.fail("cases"), ...rest] = cases;

describe("TimeBack's dated content readings", () => {
  it.effect(
    "compile every generated item of their classes, which the core refuses as stored",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every generated item of the four classes: template spellings, several keys under one and two choices, SCORE integer and undeclared, a text entry bound to an identifier",
          members: [first, ...rest],
          oracle: "STORE-DECLARE's content rules: the item as written compiles on qti-pie",
          suite: "processing/alpha/timeback-xml-compiles",
        },
        (each) => {
          const core = compiledFrom(each.xml);
          assert.strictEqual(core.ok ? "compiled" : core.refusal.code, each.code, each.name);
          assert.strictEqual(timeBack(each.xml).kind, "item", each.name);
        },
      ),
  );

  it.effect("are idempotent, never their own input, and keep the item's head and end", (ctx) =>
    everyMember(
      ctx,
      {
        box: "every generated item through each reading",
        members: [
          { name: "identifiers", reading: identifiers, xml: first.xml },
          ...cases.flatMap((each) =>
            [
              { name: "identifiers", reading: identifiers },
              { name: "template-url", reading: templateUrl },
              { name: "multi-correct-single", reading: multiCorrectSingle },
              { name: "score-decl", reading: scoreDecl },
            ].map((reading) => ({ ...reading, xml: each.xml })),
          ),
        ],
        oracle: "STORE-DECLARE's rule interface: idempotent, byte-minimal, CR bytes kept",
        suite: "processing/alpha/timeback-xml-idempotent",
      },
      ({ name, reading, xml }) => {
        const once = reading(xml) ?? xml;
        assert.isUndefined(reading(once), name);
        assert.strictEqual(timeBackXml(timeBackXml(xml)), timeBackXml(xml), name);

        const [prefix, suffix] = once === xml ? [xml.length, xml.length] : kept(xml, once);
        assert.isAtLeast(
          prefix,
          Math.min(once.length, xml.indexOf("<qti-response-declaration")),
          name,
        );
        assert.isAtLeast(suffix, Math.min(once.length, "\r\n</qti-assessment-item>".length), name);
      },
    ),
  );

  it("grade a key the old service listed among several as right, and another as wrong", () => {
    const compiled = timeBack(
      cases.find((each) => each.name.startsWith("several keys A,B under max-choices 1"))?.xml ?? "",
    );
    const grade = (choice: string) => {
      const graded = gradedOnce(
        compiled,
        new Map([["RESPONSE", textValue("identifier", choice)]]),
        new Map(),
      );

      return "failure" in graded
        ? assert.fail("graded")
        : summaryOf(compiled, graded.result, noGraderFeedback);
    };
    const right = grade("B");
    assert.strictEqual(right.kind === "graded" ? right.correct : undefined, true);

    const wrong = grade("C");
    assert.strictEqual(wrong.kind === "graded" ? wrong.correct : undefined, false);
  });
});
