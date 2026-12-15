/**
 * Fallback `rubric-essays`: TimeBack's AI-rubric essays (lane PARETO-RUBRIC, the fate
 * RUBRIC-ESSAY-UNCOMPILED; QTI-service's rubric option (B) with ruling (c)) written as the rubric
 * law reads an essay (`#processing/compile/document.ts` rubricScoringOf), against a rubric version
 * the item's own scorer rubric derives, so a TimeBack store can hold that version beside the item
 * and its grading compile the item.
 *
 * TimeBack's store holds 198 essay items (DEC31, lane QTISVC-GRADE's compile census) in one shape,
 * `rubric-score`'s older one (qti-pie a1683aa7, `(response, rubric, max, try)`: the essay, the
 * identifier of the item's rubric block, `<qti-default identifier="MAXSCORE"/>`, a try's number),
 * under a blank guard:
 *
 * ```xml
 * <qti-response-condition>
 *   <qti-response-if>
 *     <qti-is-null>normalize-space(markup-text(RESPONSE))</qti-is-null>
 *     <qti-set-outcome-value identifier="SCORE">0</qti-set-outcome-value>
 *   </qti-response-if>
 *   <qti-response-else>
 *     DRAW := rubric-score(RESPONSE, AI_RUBRIC, MAXSCORE, 1); SCORE := DRAW.score;
 *     GRADER_FEEDBACK := DRAW.feedback; SCORE := 0 where it is NULL
 *   </qti-response-else>
 * </qti-response-condition>
 * ```
 *
 * The old service (beyond-qti-2 9d08345) answered a blank essay 200 with SCORE 0 by the guard, its
 * binding having read the posted essay through `normalize-text` first, and refused any other 422,
 * since it never called `rubric-score`. The fallback writes the shape as the law's three rules:
 * the call, in its current shape (`(response, family, version, given)`, `given` a `qti-null`), set
 * whole into the draw's record outcome; SCORE its `score` field; the feedback outcome its
 * `feedback` field. The guard goes, and the NULL check after the draw with it: `rubric-score`'s own
 * blank zero-check reads an essay as the binding and the guard did (`normalize-text`, then
 * `markup-text` and `normalize-space`, `#processing/alpha/operators/rubric-score.ts`), scoring it
 * 0 with no request, so the essays answered 0 are those the guard answered 0, and every other
 * essay asks the grader, whose score is never NULL.
 *
 * The version is derived whole from the item, by construction the one its blocks show: its text the
 * body its scorer rubric blocks show (`rubricBodyOf`, read as the compile reads them,
 * `rubricBlocksOf`), in the form their `use` names; one criterion, `holistic`, whose top is the
 * item's maximum (MAXSCORE's default, a whole number of 1 or more, which SCORE's `normal-maximum`
 * declares too), weighted 1, no cap; its model {@link timebackGradingModel}; version 1 of a family
 * named by the SHA-256 of that content ({@link timebackRubricFamilyOf}), so a content is one family
 * and a family one content, and no converter or store numbers a version. An item of any other
 * shape, or whose blocks are no version (`rubricMisfit`: a grading prompt that names no response,
 * a body not canonical), is left as it is, and stays refused at compile.
 *
 * @module
 */
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { rubricBlocksOf } from "#processing/compile/document.ts";
import {
  qtiElement,
  placesPast,
  processingOf,
  withProcessing,
} from "#processing/alpha/timeback/response-reads.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { isQti } from "#processing/alpha/timeback/tree.ts";
import { rubricBodyOf, rubricMisfit } from "#processing/rubric.ts";
import { rubricForms } from "#processing/rubric.schema.ts";
import type { Rubric, RubricForm } from "#processing/rubric.ts";
import { hexOf, sha256, utf8Bytes } from "#processing/sha256.ts";
import { attributeOf, qtiChildren, textOf } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The model a TimeBack essay's rubric version names: AlphaTest's grading model, which wrote these
 * essays' rubrics and graded its own essays, by the name metis routes it under (metis
 * `@metis/alphatest-operators/roster` ALPHATEST_GRADING_MODEL, `openai/gpt-6-astra`, AlphaTest's
 * BE services/llm/llm.service.ts:6-11 at 3a2119e). The old service called no model.
 */
export const timebackGradingModel = "openai/gpt-6-astra";

/**
 * What every TimeBack essay's rubric family is named with, before its content's digest.
 */
export const timebackRubricPrefix = "timeback-rubric-";

/**
 * A rubric version a TimeBack essay applies, with the model it is graded by: what a store publishes
 * beside the item (`@qti-pie/ledger` rubrics.ts `PublishedRubric`).
 */
export interface TimebackRubric extends Rubric {
  readonly model: string;
}

/**
 * The one criterion of a version derived from a TimeBack essay, the essay judged whole.
 */
const holistic = "holistic";

/**
 * A custom operator's definition, by its Alpha name.
 *
 * @param name - The operator's name.
 * @returns Its definition.
 */
const definitionOf = (name: string): string => `${alphaDefinitionPrefix}${name}`;

/**
 * Whether an element is the Alpha custom operator of a name.
 *
 * @param element - The element.
 * @param name - The operator's name.
 * @returns Whether it is.
 */
const isOperator = (element: XmlElement | undefined, name: string): element is XmlElement =>
  element !== undefined &&
  isQti(element, "qti-custom-operator") &&
  attributeOf(element, "definition") === definitionOf(name);

/**
 * An element's one QTI child, where it has exactly one.
 *
 * @param element - The element.
 * @returns The child, or `undefined`.
 */
const onlyChild = (element: XmlElement | undefined): XmlElement | undefined => {
  const [child, ...rest] = element === undefined ? [] : qtiChildren(element);

  return rest.length === 0 ? child : undefined;
};

/**
 * The identifier an element names, where it is a QTI element of a name.
 *
 * @param element - The element.
 * @param local - The name.
 * @returns The identifier, or `undefined`.
 */
const identifierOf = (element: XmlElement | undefined, local: string): string | undefined =>
  element !== undefined && isQti(element, local) ? attributeOf(element, "identifier") : undefined;

/**
 * A literal's text, where an element is a `qti-base-value` of a base type.
 *
 * @param element - The element.
 * @param base - The base type.
 * @returns Its text, or `undefined`.
 */
const literalOf = (element: XmlElement | undefined, base: string): string | undefined =>
  element !== undefined &&
  isQti(element, "qti-base-value") &&
  attributeOf(element, "base-type") === base
    ? textOf(element)
    : undefined;

/**
 * Whether a rule sets an outcome to the float 0.
 *
 * @param rule - The rule.
 * @param outcome - The outcome.
 * @returns Whether it does.
 */
const setsZero = (rule: XmlElement | undefined, outcome: string): boolean =>
  identifierOf(rule, "qti-set-outcome-value") === outcome &&
  literalOf(onlyChild(rule), "float") === "0";

/**
 * Whether a rule sets an outcome to a field of a record outcome.
 *
 * @param rule - The rule.
 * @param outcome - The outcome it sets.
 * @param field - The field.
 * @param record - The record outcome.
 * @returns Whether it does.
 */
const setsField = (
  rule: XmlElement | undefined,
  outcome: string | undefined,
  field: string,
  record: string,
): boolean => {
  const read = onlyChild(rule);

  return (
    outcome !== undefined &&
    identifierOf(rule, "qti-set-outcome-value") === outcome &&
    read !== undefined &&
    isQti(read, "qti-field-value") &&
    attributeOf(read, "field-identifier") === field &&
    identifierOf(onlyChild(read), "qti-variable") === record
  );
};

/**
 * The response a blank guard reads, where an expression is `normalize-space(markup-text(R))`, `R`
 * a response read plainly or through `normalize-text` (as `text-entry-normalise` writes it).
 *
 * @param guard - The expression under the guard's `qti-is-null`.
 * @returns The response, or `undefined`.
 */
const guardedResponse = (guard: XmlElement | undefined): string | undefined => {
  if (!isOperator(guard, "normalize-space")) {
    return undefined;
  }

  const markup = onlyChild(guard);
  if (!isOperator(markup, "markup-text")) {
    return undefined;
  }

  const read = onlyChild(markup);

  return identifierOf(isOperator(read, "normalize-text") ? onlyChild(read) : read, "qti-variable");
};

/**
 * A TimeBack essay's processing as the fallback reads it: its essay response, its draw's outcome,
 * the rules it keeps, and its call.
 */
interface EssayShape {
  readonly call: XmlElement;
  readonly draw: XmlElement;
  readonly feedback: XmlElement;
  readonly response: XmlElement;
  readonly score: XmlElement;
}

/**
 * A processing of the TimeBack essay shape, read; `undefined` for any other.
 *
 * @param processing - The `qti-response-processing`.
 * @returns The shape, or `undefined`.
 */
const essayShapeOf = (processing: XmlElement): EssayShape | undefined => {
  const condition = onlyChild(processing);
  const [then, otherwise, ...more] =
    condition !== undefined && isQti(condition, "qti-response-condition")
      ? qtiChildren(condition)
      : [];
  if (
    then === undefined ||
    otherwise === undefined ||
    more.length > 0 ||
    !isQti(then, "qti-response-if") ||
    !isQti(otherwise, "qti-response-else")
  ) {
    return undefined;
  }

  const [blank, zero, ...thenMore] = qtiChildren(then);
  const guarded =
    blank !== undefined && isQti(blank, "qti-is-null")
      ? guardedResponse(onlyChild(blank))
      : undefined;
  if (guarded === undefined || !setsZero(zero, "SCORE") || thenMore.length > 0) {
    return undefined;
  }

  const [draw, score, feedback, nullCheck, ...elseMore] = qtiChildren(otherwise);
  const drawn = identifierOf(draw, "qti-set-outcome-value");
  const call = onlyChild(draw);
  const [response, rubric, maximum, attempt, ...operands] =
    call !== undefined && isOperator(call, "rubric-score") ? qtiChildren(call) : [];
  const [nullIf, ...checkMore] =
    nullCheck !== undefined && isQti(nullCheck, "qti-response-condition")
      ? qtiChildren(nullCheck)
      : [];
  const [isNull, nullZero, ...ifMore] =
    nullIf !== undefined && isQti(nullIf, "qti-response-if") ? qtiChildren(nullIf) : [];
  const shaped =
    draw !== undefined &&
    drawn !== undefined &&
    call !== undefined &&
    response !== undefined &&
    feedback !== undefined &&
    score !== undefined &&
    identifierOf(response, "qti-variable") === guarded &&
    literalOf(rubric, "identifier") !== undefined &&
    identifierOf(maximum, "qti-default") === "MAXSCORE" &&
    literalOf(attempt, "integer") !== undefined &&
    operands.length === 0 &&
    setsField(score, "SCORE", "score", drawn) &&
    setsField(feedback, identifierOf(feedback, "qti-set-outcome-value"), "feedback", drawn) &&
    elseMore.length === 0 &&
    checkMore.length === 0 &&
    ifMore.length === 0 &&
    isNull !== undefined &&
    isQti(isNull, "qti-is-null") &&
    identifierOf(onlyChild(isNull), "qti-variable") === "SCORE" &&
    setsZero(nullZero, "SCORE");

  return shaped ? { call, draw, feedback, response, score } : undefined;
};

/**
 * An outcome's declaration.
 *
 * @param root - The item.
 * @param identifier - The outcome.
 * @returns Its `qti-outcome-declaration`, or `undefined`.
 */
const outcomeDeclaration = (root: XmlElement, identifier: string): XmlElement | undefined =>
  qtiChildren(root).find(
    (child) =>
      isQti(child, "qti-outcome-declaration") && attributeOf(child, "identifier") === identifier,
  );

/**
 * An item's maximum as a TimeBack essay states it: MAXSCORE's default, one value of a whole number
 * of 1 or more, which SCORE's `normal-maximum` states too.
 *
 * @param root - The item.
 * @returns The maximum, or `undefined`.
 */
const maximumOf = (root: XmlElement): number | undefined => {
  const maxScore = outcomeDeclaration(root, "MAXSCORE");
  const score = outcomeDeclaration(root, "SCORE");
  const defaults =
    maxScore === undefined
      ? []
      : qtiChildren(maxScore).filter((child) => isQti(child, "qti-default-value"));
  const [values] = defaults.map((each) =>
    qtiChildren(each).filter((child) => isQti(child, "qti-value")),
  );
  const [value, ...more] = values ?? [];
  const top = value === undefined || more.length > 0 ? Number.NaN : Number(textOf(value).trim());
  const normal = score === undefined ? undefined : attributeOf(score, "normal-maximum");

  return defaults.length === 1 &&
    Number.isSafeInteger(top) &&
    top >= 1 &&
    normal !== undefined &&
    Number(normal.trim()) === top
    ? top
    : undefined;
};

/**
 * The family of a TimeBack essay's rubric content: {@link timebackRubricPrefix} and the SHA-256, in
 * hexadecimal, of the content's JSON (its model, its text's form and body, its holistic top), so
 * one content is one family, whose one version is 1.
 *
 * @param model - The model.
 * @param form - The text's form.
 * @param body - The text's body.
 * @param top - The holistic criterion's top.
 * @returns The family.
 */
export const timebackRubricFamilyOf = (
  model: string,
  form: RubricForm,
  body: string,
  top: number,
): string =>
  `${timebackRubricPrefix}${hexOf(sha256(utf8Bytes(JSON.stringify([model, form, body, top]))))}`;

/**
 * The rubric version an item's scorer rubric blocks and maximum derive, where they derive one that
 * fits: its blocks all of one text form, shown to the scorer alone, and the version
 * `rubricMisfit` judges whole.
 *
 * @param root - The item.
 * @returns The version, or `undefined`.
 */
const derivedRubricOf = (root: XmlElement): TimebackRubric | undefined => {
  const top = maximumOf(root);
  const [first, ...rest] = rubricBlocksOf(root).map(({ block }) => block);
  const form = rubricForms.find((each) => first?.use === `ext:${each}`);
  if (
    top === undefined ||
    first === undefined ||
    form === undefined ||
    rest.some((block) => block.use !== first.use) ||
    [first, ...rest].some(({ view }) => !view.includes("scorer") || view.includes("candidate"))
  ) {
    return undefined;
  }

  const body = rubricBodyOf([first, ...rest]);
  const rubric: TimebackRubric = {
    caps: [],
    combine: { kind: "weighted", weights: new Map([[holistic, 1]]) },
    criteria: [{ criterion: holistic, top }],
    family: timebackRubricFamilyOf(timebackGradingModel, form, body, top),
    model: timebackGradingModel,
    text: { body, form },
    version: 1n,
  };

  return rubricMisfit(rubric) === undefined ? rubric : undefined;
};

/**
 * A `rubric-score` call in its current shape: the essay as read, the version's family and number,
 * and a `qti-null` for the sentence the question gives, which no TimeBack essay states.
 *
 * @param places - The places.
 * @param response - The essay's read, as the older call wrote it.
 * @param rubric - The version.
 * @returns The call.
 */
const callOf = (places: Places, response: XmlElement, rubric: Rubric): XmlElement =>
  qtiElement(
    places,
    "qti-custom-operator",
    { class: "rubric-score", definition: definitionOf("rubric-score") },
    [
      response,
      qtiElement(places, "qti-base-value", { "base-type": "identifier" }, [
        { kind: "text", value: rubric.family },
      ]),
      qtiElement(places, "qti-base-value", { "base-type": "integer" }, [
        { kind: "text", value: String(rubric.version) },
      ]),
      qtiElement(places, "qti-null", {}, []),
    ],
  );

/**
 * Fallback `rubric-essays`: a TimeBack essay of the older shape written as the rubric law's three
 * rules against the version its blocks derive; any other item, or one whose blocks derive none, as
 * it is.
 *
 * @param root - The item.
 * @returns The item.
 */
export const rubricEssays = (root: XmlElement): XmlElement => {
  const processing = processingOf(root);
  const shape = processing === undefined ? undefined : essayShapeOf(processing);
  const rubric = shape === undefined ? undefined : derivedRubricOf(root);
  if (processing === undefined || shape === undefined || rubric === undefined) {
    return root;
  }

  const places = placesPast(root);
  const draw: XmlElement = { ...shape.draw, children: [callOf(places, shape.response, rubric)] };
  const children: readonly XmlNode[] = [draw, shape.score, shape.feedback];

  return withProcessing(root, processing, { ...processing, children });
};

/**
 * The rubric versions a converted TimeBack item applies, each with its model: for each
 * `rubric-score` call naming a family of {@link timebackRubricPrefix}, the version its blocks and
 * maximum derive, where that is the version the call names; none for an item that names none. A
 * store publishes them beside the item, the one source of its rubric versions.
 *
 * @param root - The converted item.
 * @returns The versions.
 */
export const timebackRubricsOf = (root: XmlElement): readonly TimebackRubric[] => {
  const named = new Set<string>();
  const pending = [root];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (isOperator(next, "rubric-score")) {
      const [, family, version] = qtiChildren(next);
      const name = literalOf(family, "identifier");
      if (name?.startsWith(timebackRubricPrefix) === true) {
        named.add(`${name} ${literalOf(version, "integer") ?? ""}`);
      }
    }

    for (const child of qtiChildren(next)) {
      pending.push(child);
    }
  }

  const rubric = named.size === 0 ? undefined : derivedRubricOf(root);

  return rubric !== undefined &&
    named.size === 1 &&
    named.has(`${rubric.family} ${String(rubric.version)}`)
    ? [rubric]
    : [];
};
