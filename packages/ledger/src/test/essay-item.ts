/**
 * The essay item the ledger's suites and its work budget grade: an extended-text response its own
 * rule finds empty, NULL or nothing but whitespace and markup (`is-null(normalize-space(markup-text
 * (RESPONSE)))`, the converter's), scoring SCORE 0 and reaching no draw, else scored by two draws
 * of the registry's `rubric-score` (#ledger/test/result-level.ts `grader`), SCORE the better reply;
 * its scorer rubric block, `RUBRIC`, is the group both draws name and a person's value scores.
 *
 * @module
 */
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import { rubricUse } from "#ledger/test/result-level.ts";

/**
 * QTI 3.0.1's assessment namespace.
 */
export const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The `rubric-score` operator's definition, as an item names its class's tag.
 */
export const rubricScore = `${operatorTagPrefix}rubric-score`;

/**
 * The application's draws of the essay, each its own `rubric-score` operator.
 */
export const essayDraws = 2;

/**
 * The essay's MAXSCORE default, its draws' `maximum` operand.
 */
export const essayMaximum = 2;

/**
 * The essay's rubric group: the `id` of its scorer rubric block, which both draws name.
 */
export const RUBRIC = "RUBRIC";

/**
 * A draw of `rubric-score` over the response, the rubric group, MAXSCORE and its own number.
 *
 * @param n - The draw's number.
 * @returns Its `qti-set-outcome-value`.
 */
export const draw = (n: number) =>
  `<qti-set-outcome-value identifier="DRAW_${String(n)}"><qti-custom-operator class="rubric-score" definition="${rubricScore}"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${RUBRIC}</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">${String(n)}</qti-base-value></qti-custom-operator></qti-set-outcome-value>`;

/**
 * The essay's document.
 */
export const essayXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="essay" title="essay" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(essayMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="${rubricUse}" view="scorer" id="${RUBRIC}"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator class="normalize-space" definition="${operatorTagPrefix}normalize-space"><qti-custom-operator class="markup-text" definition="${operatorTagPrefix}markup-text"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else>${draw(1)}${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-max><qti-multiple><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-multiple></qti-max></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;
