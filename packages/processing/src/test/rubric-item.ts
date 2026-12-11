/**
 * Test support: an essay graded by `rubric-score` against a rubric version, in the one form the
 * rubric law admits (`#processing/compile/document.ts`): the judgment set once into `GRADE`, SCORE
 * its `score` once, `FEEDBACK` its feedback. Each part a case varies is a parameter.
 *
 * @module
 */
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { rubricsOf } from "#processing/rubric.ts";
import type { Rubric, Rubrics } from "#processing/rubric.ts";

/**
 * QTI 3.0.1's assessment item namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The rubric version the essay is graded against: ideas (top 2, weight 1) and conventions (top 1,
 * weight 2), conventions at most 0 whenever ideas is at most 0; its maximum 4.
 */
export const essayRubric: Rubric = {
  caps: [{ atMost: 0, by: "ideas", capped: "conventions", whenByAtMost: 0 }],
  combine: {
    kind: "weighted",
    weights: new Map([
      ["conventions", 2],
      ["ideas", 1],
    ]),
  },
  criteria: [
    { criterion: "ideas", top: 2 },
    { criterion: "conventions", top: 1 },
  ],
  family: "essay",
  text: { body: "Judge the ideas and the conventions.", form: "criteria" },
  version: 1n,
};

/**
 * The rubric versions the essay's publication carries.
 */
export const essayRubrics: Rubrics = rubricsOf([essayRubric]);

/**
 * A `rubric-score` call over a response against a rubric version of the essay family, with the
 * given sentence, if any.
 *
 * @param response - The response it grades.
 * @param given - The sentence the question gives, if any.
 * @param version - The version it names.
 * @returns The call.
 */
export const rubricCall = (response: string, given: string | undefined, version: string): string =>
  `<qti-custom-operator class="rubric-score" definition="${alphaDefinitionPrefix}rubric-score"><qti-variable identifier="${response}"/><qti-base-value base-type="identifier">essay</qti-base-value><qti-base-value base-type="integer">${version}</qti-base-value>${given === undefined ? "<qti-null/>" : `<qti-base-value base-type="string">${given}</qti-base-value>`}</qti-custom-operator>`;

/**
 * The rules the law admits: the call into `GRADE`, SCORE its `score`, `FEEDBACK` its feedback.
 *
 * @param given - The sentence the question gives, if any.
 * @returns The rules.
 */
export const gradedRules = (given: string | undefined): string =>
  `<qti-set-outcome-value identifier="GRADE">${rubricCall("RESPONSE", given, "1")}</qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="GRADE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="FEEDBACK"><qti-field-value field-identifier="feedback"><qti-variable identifier="GRADE"/></qti-field-value></qti-set-outcome-value>`;

/**
 * The essay item: its declarations, an Extended Text interaction, and the rules given.
 *
 * @param rules - Its response processing's rules.
 * @param normalMaximum - SCORE's `normal-maximum`, none where `undefined`.
 * @param blocks - The rubric blocks its body holds before its interactions, as written.
 * @returns The item's text.
 */
export const rubricItemXml = (
  rules: string,
  normalMaximum: string | undefined,
  blocks: string,
): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="essay" title="essay" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-response-declaration identifier="OTHER" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"${normalMaximum === undefined ? "" : ` normal-maximum="${normalMaximum}"`}/><qti-outcome-declaration identifier="GRADE" cardinality="record"/><qti-outcome-declaration identifier="SECOND" cardinality="record"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="string"/><qti-item-body>${blocks}<qti-extended-text-interaction response-identifier="RESPONSE"/><qti-extended-text-interaction response-identifier="OTHER"/></qti-item-body><qti-response-processing>${rules}</qti-response-processing>
</qti-assessment-item>`;
