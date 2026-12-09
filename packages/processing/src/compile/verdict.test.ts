import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import {
  compileItemOver,
  compileItemWith,
  publishedTemplate,
} from "#processing/compile/document.ts";
import { inlineOperator, keyName } from "#processing/operator.ts";
import { customOperatorIn } from "#processing/registry.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { element, text } from "#processing/test/run.ts";
import { publishedTemplates } from "#processing/templates.generated.ts";
import { single } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

const digest = Object.freeze({ sha256: "2".repeat(64) });

/**
 * What the compile verdict is checked against.
 */
const oracle =
  "QTI 3.0.1 ASI §2.5.1 and reading `built-in-templates` (the published templates' names), §5.130 and §5.130.2 (a set's type is its target's)";

/**
 * The two prefixes QTI 3.0.1 publishes its templates under, written out here rather than read from
 * the compiler, so a prefix the compiler adds is a failure.
 */
const prefixes = [
  "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/",
  "https://www.imsglobal.org/question/qti_v3p0/rptemplates/",
] as const;

/**
 * Each published template's name.
 */
const names = Object.keys(publishedTemplates);

/**
 * A `template` URI and whether it names a published template: each name under each published
 * prefix, with and without `.xml`; the same under each prefix's `http://` form; the bare name; and
 * an `http://` prefix written before a published URI.
 */
const spellings: readonly { readonly names: boolean; readonly uri: string }[] = names.flatMap(
  (name) => [
    ...prefixes.flatMap((prefix) => [
      { names: true, uri: `${prefix}${name}` },
      { names: true, uri: `${prefix}${name}.xml` },
      { names: false, uri: `${prefix.replace("https://", "http://")}${name}` },
      { names: false, uri: `${prefix.replace("https://", "http://")}${name}.xml` },
    ]),
    { names: false, uri: name },
    { names: false, uri: `${name}.xml` },
    {
      names: false,
      uri: `${prefixes[1].replace("https://", "http://")}${prefixes[0]}${name}`,
    },
  ],
);

/**
 * A `qti-value`.
 *
 * @param written - Its text.
 * @returns The element.
 */
const value = (written: string): XmlElement => element("qti-value", {}, [text(written)]);

/**
 * An outcome declaration.
 *
 * @param identifier - Its identifier.
 * @param cardinality - Its cardinality.
 * @param base - Its base type.
 * @returns The element.
 */
const outcome = (identifier: string, cardinality: string, base: string): XmlElement =>
  element(
    "qti-outcome-declaration",
    { "base-type": base, cardinality, identifier, "normal-maximum": "1" },
    [],
  );

/**
 * The response every template reads: a point with an area mapping for `map_response_point`, else an
 * identifier with a correct response and a mapping, each bounded by 1.
 *
 * @param name - The template.
 * @returns The response declaration.
 */
const responseFor = (name: string): XmlElement =>
  name === "map_response_point"
    ? element(
        "qti-response-declaration",
        { "base-type": "point", cardinality: "single", identifier: "RESPONSE" },
        [
          element("qti-area-mapping", { "default-value": "0", "upper-bound": "1" }, [
            element(
              "qti-area-map-entry",
              Object.fromEntries([
                ["coords", "5,5,3"],
                ["mapped-value", "1"],
                ["shape", "circle"],
              ]),
              [],
            ),
          ]),
        ],
      )
    : element(
        "qti-response-declaration",
        { "base-type": "identifier", cardinality: "single", identifier: "RESPONSE" },
        [
          element("qti-correct-response", {}, [value("A")]),
          element("qti-mapping", { "default-value": "0", "upper-bound": "1" }, [
            element("qti-map-entry", { "map-key": "A", "mapped-value": "1" }, []),
          ]),
        ],
      );

/**
 * An item that names a template, its SCORE and MAXSCORE declared as written and every other
 * outcome a CC2 template sets declared as it needs.
 *
 * @param name - The template's name.
 * @param score - SCORE's cardinality and base type.
 * @param maximum - MAXSCORE's base type.
 * @returns The compile's result.
 */
const templated = (
  name: string,
  score: { readonly base: string; readonly cardinality: string },
  maximum: string,
) =>
  compileItemWith(
    element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
      responseFor(name),
      outcome("SCORE", score.cardinality, score.base),
      element(
        "qti-outcome-declaration",
        { "base-type": maximum, cardinality: "single", identifier: "MAXSCORE" },
        [element("qti-default-value", {}, [value("1")])],
      ),
      outcome("FEEDBACK", "single", "identifier"),
      outcome("FEEDBACKBASIC", "single", "identifier"),
      element("qti-response-processing", { template: `${prefixes[0]}${name}` }, []),
    ]),
    digest,
    operatorTable,
    noRubrics,
  );

/**
 * SCORE's declared types: the one every template sets, and three it cannot (a float set into a
 * container or an integer, §5.130).
 */
const scoreTypes = [
  { base: "float", cardinality: "single" },
  { base: "float", cardinality: "multiple" },
  { base: "float", cardinality: "ordered" },
  { base: "integer", cardinality: "single" },
] as const;

/**
 * An inline operator of the tests' whose declared result is a single boolean.
 */
const holds = inlineOperator({
  apply: ([written]) => single("boolean", written.value.length > 0),
  definition: "urn:test:holds",
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "boolean", cardinality: "single" },
});

describe("the compile verdict", () => {
  it.effect(
    "names a published template exactly under QTI 3.0.1's two https prefixes, and refuses every other spelling as an unknown template (G1, G2)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "each published name under each prefix, its http form, bare, and doubled",
          members: [spellings[0] ?? assert.fail("a template is published"), ...spellings.slice(1)],
          oracle,
          suite: "processing/compile/template-spellings",
        },
        ({ names: published, uri }) => {
          assert.strictEqual(publishedTemplate(uri) !== undefined, published, uri);

          const compiled = compileItemWith(
            element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
              outcome("SCORE", "single", "float"),
              element("qti-response-processing", { template: uri }, []),
            ]),
            digest,
            operatorTable,
            noRubrics,
          );
          if (!published) {
            assert.strictEqual(compiled.ok ? undefined : compiled.refusal.code, "unknown-template");
          }
        },
      ),
  );

  it.effect(
    "refuses a published template whose float SCORE set meets a SCORE declared a container or an integer, and compiles it into a single float (G64, §5.130)",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "each published template by each SCORE type, MAXSCORE a float",
          members: [
            { name: names[0] ?? assert.fail("a template is published"), score: scoreTypes[0] },
            ...names.flatMap((name) => scoreTypes.map((score) => ({ name, score }))).slice(1),
          ],
          oracle,
          suite: "processing/compile/template-score-type",
        },
        ({ name, score }) => {
          const compiled = templated(name, score, "float");
          const expected =
            score.base === "float" && score.cardinality === "single" ? undefined : "set-type";
          assert.strictEqual(
            compiled.ok ? undefined : compiled.refusal.code,
            expected,
            `${name} into SCORE ${score.cardinality} ${score.base}`,
          );
        },
      ),
  );

  it("refuses CC2_match_basic's set of an integer MAXSCORE into a float SCORE (G64, §5.130)", () => {
    const compiled = templated("CC2_match_basic", scoreTypes[0], "integer");
    assert.strictEqual(compiled.ok ? undefined : compiled.refusal.code, "set-type");
  });

  it("refuses a set of a registered operator's boolean result into a float SCORE, the operator's declared type its call's static type (G10, §5.130.2, D10)", () => {
    const compiled = compileItemOver(
      element("qti-assessment-item", { adaptive: "false", identifier: "q1" }, [
        outcome("SCORE", "single", "float"),
        element("qti-response-processing", {}, [
          element("qti-set-outcome-value", { identifier: "SCORE" }, [
            element("qti-custom-operator", { definition: keyName(holds.key) }, [
              element("qti-base-value", { "base-type": "string" }, [text("x")]),
            ]),
          ]),
        ]),
      ]),
      digest,
      operatorTable,
      customOperatorIn([holds]),
      noRubrics,
    );
    assert.strictEqual(compiled.ok ? undefined : compiled.refusal.code, "set-type");
  });
});
