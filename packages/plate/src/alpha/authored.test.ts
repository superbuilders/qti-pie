/**
 * Alpha's authored-item laws over one item (`#plate/alpha/authored.ts`, spec reading
 * `response-domain`): the item whose keyed text entry is graded by its declared arm holds the
 * profile, and the item AlphaTest's backend graded by its `data-grading-mode` and a template is
 * refused for each: its unarmed entry and its attribute. Oracle: the reading's laws.
 */
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { armedProcessingXml, domainOf } from "@qti-pie/processing/alpha/response-domain.ts";
import { noRubrics } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { Effect } from "effect";
import { authoredItemRefusalsOf } from "#plate/alpha/authored.ts";

/**
 * A one-entry item keyed `B=100(2)^(t/30)`.
 *
 * @param entry - Its text entry's extra attributes.
 * @param processing - Its response processing.
 * @returns Its text.
 */
const itemXml = (entry: string, processing: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="q21" title="Q21" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>B=100\\left(2\\right)^{\\frac{t}{30}}</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p>Write an equation for B in terms of t: <qti-text-entry-interaction response-identifier="RESPONSE"${entry}/></p></qti-item-body>${processing}</qti-assessment-item>`;

/**
 * The laws an item's refusals name, read both ways from its text.
 *
 * @param xml - The item's text.
 * @returns The laws, in order.
 */
const lawsOf = (xml: string) =>
  Effect.gen(function* lawsOfItem() {
    const bytes = new TextEncoder().encode(xml);
    const { root } = yield* readXml(bytes);
    const refusals = yield* authoredItemRefusalsOf({
      bytes,
      digest: { sha256: "2".repeat(64) },
      location: "items/q21.xml",
      root: numbered(root),
      rubrics: noRubrics,
    });

    return refusals.map((refusal) =>
      refusal.kind === "item" ? refusal.refusal.law : refusal.kind,
    );
  });

describe("an authored item", () => {
  it.effect(
    "passes graded by its declared arm, and is refused for its grading mode and unarmed entry",
    () =>
      Effect.gen(function* armedAndLegacy() {
        const domain =
          domainOf("equation B|b either optional e-variable") ?? assert.fail("Q21's arm");
        assert.deepStrictEqual(
          yield* lawsOf(
            itemXml("", armedProcessingXml([{ domain, response: "RESPONSE" }], "SCORE")),
          ),
          [],
        );
        assert.deepStrictEqual(
          yield* lawsOf(
            itemXml(
              ' data-grading-mode="math-equivalence"',
              '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>',
            ),
          ),
          ["unarmed-entry", "non-qti-attribute"],
        );
      }),
  );
});
