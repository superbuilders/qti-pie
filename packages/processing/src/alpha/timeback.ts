/**
 * `@qti-pie/processing/alpha/timeback.ts`: TimeBack's QTI service's entry point. beyond-qti-2
 * compiles every item it grades here, and nothing else does: AlphaTest compiles through the core's
 * `compileItem`, so nothing below reaches its path.
 *
 * {@link compileTimeBackItem} compiles an item as the core compiles it, after the dated TimeBack
 * fallbacks (docs/spec-readings.md, reading `dated-timeback-fallbacks`): readings of what
 * TimeBack's store holds that the old service tolerated and QTI 3.0.1 does not say, each applied in
 * memory to the item's tree, the stored item never written. They stand until
 * {@link removeLegacyMaximumBy}, when a test fails until they are removed and the store's content is
 * fixed in their place. The core stays strictly QTI 3.0.1: every fallback lives in `alpha/`,
 * applied here.
 *
 * Each is a pure function of the tree, so a host caches the compiled item by its document's
 * identifier, version and digest, one compile per item version.
 *
 * @module
 */
import { inferredMaximum } from "#processing/alpha/legacy-maximum.ts";
import { timeBackNumberOperator } from "#processing/alpha/operators/timeback-number.ts";
import { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
import {
  outsideGraderNullScore,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
} from "#processing/alpha/timeback/outside-grader-outcomes.ts";
import { repeatedChoiceInInteraction } from "#processing/alpha/timeback/choice-scope.ts";
import { valueLiterals } from "#processing/alpha/value-literals.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { customOperatorIn, registered } from "#processing/registry.ts";
import type { Digest } from "#processing/graded.ts";
import type { Checked, RefusalCode } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import { qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import type { Refused } from "#processing/grade.ts";
import type { Failed, ItemResult } from "#processing/session.ts";
import { candidateOutcomes, summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";
import { single } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

export {
  algebraicallyEquivalent,
  algebraicEquivalenceClass,
} from "#processing/alpha/operators/algebraic-equivalence.ts";

export type { GraderReply, GraderVerdict } from "#processing/alpha/operators/grader-replies.ts";

export { externalApiReply, frqGraderReply } from "#processing/alpha/operators/grader-replies.ts";

export { timeBackXml } from "#processing/alpha/timeback-xml.ts";

export {
  textEntryNormal,
  timeBackResponses,
  typedNumber,
} from "#processing/alpha/timeback-responses.ts";

export {
  asyncScoreClass,
  frqGraderScoreClass,
} from "#processing/alpha/operators/outside-graders.ts";

/**
 * The day the dated TimeBack fallbacks must be gone (Bjorn, 2026-11-29: two weeks, the constant
 * REMOVE_LEGACY_MAXIMUM_BY). No test of this package reads the clock (the toolchain's
 * `no-wall-clock-verdict`, and the gate keeps a verdict by its inputs), so the host's own suite,
 * which runs on its every build, holds the service to it with {@link legacyFallbacksExpired}.
 */
export const removeLegacyMaximumBy = "2026-12-13";

/**
 * Whether the dated fallbacks are past their day: true from {@link removeLegacyMaximumBy} on, when
 * every fallback of this module must be gone. The instant is the caller's argument, so a host's
 * suite reads it from its clock and fails once this is true.
 *
 * @param today - The day, as `YYYY-MM-DD` in UTC.
 * @returns Whether they are past it.
 */
export const legacyFallbacksExpired = (today: string): boolean => today >= removeLegacyMaximumBy;

/**
 * ExternalApiScore's class, which its items write beside its URL.
 */
const externalApiScoreClass = "com.alpha-1edtech.ExternalApiScore";

/**
 * The classes of the operators whose value a web service computes.
 */
const outsideClasses: ReadonlySet<string> = new Set([
  externalApiScoreClass,
  "com.alpha-1edtech.FRQGraderScore",
  "com.alpha-1edtech.AsyncScore",
]);

/**
 * The value of an element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @returns Its value, as written.
 */
const attribute = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

/**
 * An element with an attribute in no namespace set: its value replaced where it writes one, else
 * added after its others.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @param value - Its value.
 * @returns The element.
 */
const withAttribute = (element: XmlElement, name: string, value: string): XmlElement => {
  const set: XmlAttribute = { local: name, namespace: "", value };
  const at = element.attributes.findIndex((each) => each.namespace === "" && each.local === name);

  return {
    ...element,
    attributes: at === -1 ? [...element.attributes, set] : element.attributes.with(at, set),
  };
};

/**
 * A tree with every element a function maps mapped, children first.
 *
 * @param element - The tree's root.
 * @param map - The function: the element, its children mapped, or the element as it is.
 * @returns The tree.
 */
const mapped = (element: XmlElement, map: (element: XmlElement) => XmlElement): XmlElement =>
  map({
    ...element,
    children: element.children.map((child): XmlNode =>
      child.kind === "element" ? mapped(child, map) : child,
    ),
  });

/**
 * Whether an element is a QTI `qti-custom-operator` of one of some classes.
 *
 * @param element - The element.
 * @param classes - The classes.
 * @returns Whether it is.
 */
const isOperatorOf = (element: XmlElement, classes: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace &&
  element.local === "qti-custom-operator" &&
  classes.has(attribute(element, "class") ?? "");

/**
 * Whether a tree holds an element a test passes.
 *
 * @param element - The tree's root.
 * @param test - The test.
 * @returns Whether it does.
 */
const holds = (element: XmlElement, test: (element: XmlElement) => boolean): boolean =>
  test(element) || element.children.some((child) => child.kind === "element" && holds(child, test));

/**
 * Fallback `outside-grader-operands`: an ExternalApiScore's operands are dropped. Its items write
 * the grader's prompt as an operand for the grader to read in the item's XML, which the host posts
 * it; the old service never evaluated them (custom-operator.ts:52-61, `graderOperands`, reads the
 * operator's parent and item, never its children), and the family's operators take no operands.
 *
 * @param root - The item.
 * @returns The item, its ExternalApiScore operators without operands.
 */
const outsideGraderOperands = (root: XmlElement): XmlElement =>
  mapped(root, (element) =>
    isOperatorOf(element, new Set([externalApiScoreClass]))
      ? { ...element, children: [] }
      : element,
  );

/**
 * A single numeric declaration's default as a number: its one `qti-value`'s.
 *
 * @param declaration - The declaration.
 * @returns The number, where it writes one.
 */
const declaredNumber = (declaration: XmlElement): number | undefined => {
  const [value] = qtiChildren(declaration)
    .filter((child) => child.local === "qti-default-value")
    .flatMap((written) => qtiChildren(written));
  const text = value?.children.map((node) => (node.kind === "text" ? node.value : "")).join("");
  const number = text === undefined || text.trim() === "" ? Number.NaN : Number(text);

  return Number.isFinite(number) ? number : undefined;
};

/**
 * Fallback `outside-grader-scale`: an item an outside grader scores whose SCORE declares no
 * `normal-maximum`, and whose MAXSCORE declares no default above 0, declares SCORE out of 100, the
 * widest scale the old service read a grader's score on (a score in (1, 100] is out of 100, any
 * other out of 1: `external-api-score.ts:188-205`), so no grader's score is past the item's maximum
 * and the attempt is graded, never refused; {@link timeBackSummary} then gives the grader's own
 * verdict on its own scale.
 *
 * @param root - The item.
 * @returns The item, SCORE declared out of 100 where an outside grader scores it and it gives no
 *   maximum.
 */
const outsideGraderScale = (root: XmlElement): XmlElement => {
  const score = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "SCORE",
  );
  const maxscore = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "MAXSCORE",
  );
  const declared = maxscore === undefined ? undefined : declaredNumber(maxscore);
  const scale =
    score === undefined ||
    attribute(score, "normal-maximum") !== undefined ||
    (declared !== undefined && declared > 0) ||
    !holds(root, (element) => isOperatorOf(element, outsideClasses))
      ? undefined
      : score;

  return scale === undefined
    ? root
    : {
        ...root,
        children: root.children.map((child) =>
          child === scale ? withAttribute(scale, "normal-maximum", "100") : child,
        ),
      };
};

/**
 * The full marks an item declares no `normal-maximum` for, as the old service read them where the
 * item gives them (process.ts:317-385, `summarize` and `fullMarks`): MAXSCORE's declared default,
 * where it is above 0; else 1, where an outside grader scores the item (the old service let the
 * grader's own verdict stand; its score is read against 1, the scale of the graders TimeBack's
 * items name).
 *
 * @param root - The item.
 * @returns The full marks, where the item gives them.
 */
const legacyFullMarks = (root: XmlElement): number | undefined => {
  const maxscore = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "MAXSCORE",
  );
  const declared = maxscore === undefined ? undefined : declaredNumber(maxscore);
  if (declared !== undefined && declared > 0) {
    return declared;
  }

  return holds(root, (element) => isOperatorOf(element, outsideClasses)) ? 1 : undefined;
};

/**
 * Whether SCORE declares a usable `normal-maximum`: a number above 0.
 *
 * @param score - SCORE's declaration.
 * @returns Whether it does.
 */
const declaresMaximum = (score: XmlElement): boolean => {
  const written = attribute(score, "normal-maximum")?.trim();
  const value = written === undefined || written === "" ? Number.NaN : Number(written);

  return Number.isFinite(value) && value > 0;
};

/**
 * Fallback `legacy-maximum`: SCORE's `normal-maximum` declared where the item declares none usable,
 * as the old service read its full marks: {@link legacyFullMarks}'s where the item gives them
 * (MAXSCORE's default, an outside grader's scale), else the ceiling RULE-FULL-MARKS's analysis
 * infers from the program (`#processing/alpha/legacy-maximum.ts`), so the core's scoring law, which
 * reads declarations alone, gives the credit the old service gave.
 *
 * @param root - The item.
 * @returns The item, SCORE's full marks declared where it declared none and they can be read.
 */
const legacyMaximum = (root: XmlElement): XmlElement => {
  const score = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "SCORE",
  );
  if (score !== undefined && declaresMaximum(score)) {
    return root;
  }

  const fullMarks = legacyFullMarks(root);
  if (score !== undefined && fullMarks !== undefined) {
    return {
      ...root,
      children: root.children.map((child) =>
        child === score ? withAttribute(score, "normal-maximum", String(fullMarks)) : child,
      ),
    };
  }

  return inferredMaximum(root) ?? root;
};

/**
 * Every dated TimeBack fallback, in the order applied.
 */
const fallbacks: readonly ((root: XmlElement) => XmlElement)[] = [
  valueLiterals,
  outsideGraderOperands,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
  outsideGraderNullScore,
  outsideGraderScale,
  legacyMaximum,
  stringNumberComparison,
];

/**
 * An item's tree after every dated fallback.
 *
 * @param root - The item's `qti-assessment-item`, as the store holds it.
 * @returns The tree the core compiles.
 */
export const timeBackTree = (root: XmlElement): XmlElement => {
  let tree = root;
  for (const fallback of fallbacks) {
    tree = fallback(tree);
  }

  return tree;
};

/**
 * The custom operators TimeBack's items compile against: the core's registry and the dated
 * fallbacks' own operator, `timeback-number`, which nothing else reaches (the core's registry does
 * not list it, so every other compile refuses it as an unknown operator).
 */
const timeBackOperator = customOperatorIn([...registered, timeBackNumberOperator]);

/**
 * Compile an item TimeBack's service grades: the core's compile, after the dated fallbacks, its
 * choice identifiers held to their interaction's law in place of the core entry's document-wide
 * one (`choice-identity-per-interaction`, `#processing/alpha/timeback/choice-scope.ts`).
 *
 * @param root - The item's `qti-assessment-item`, as the store holds it.
 * @param digest - The stored document's digest.
 * @returns The compiled item, or the first refusal.
 */
export const compileTimeBackItem = (root: XmlElement, digest: Digest): Checked<CompiledItem> => {
  const tree = timeBackTree(root);
  const repeated = repeatedChoiceInInteraction(tree);

  return repeated === undefined
    ? compileItemOver(tree, digest, operatorTable, timeBackOperator)
    : { ok: false, refusal: repeated };
};

/**
 * The HTTP status the service answers a refused item with: 501 where the item is valid QTI the
 * package does not grade (an operator its registry lists none of, a template it does not hold or
 * would fetch), as the old service's `UnsupportedQti`; 422 for every other refusal, the item's own
 * fault, as its `UngradableItem`.
 *
 * @param code - The refusal's code.
 * @returns The status.
 */
export const refusalStatus = (code: RefusalCode): 422 | 501 =>
  code === "unknown-operator" || code === "unknown-template" || code === "template-location"
    ? 501
    : 422;

/**
 * The reply whose verdict stands: the last, by place, of the outside graders that gave a score.
 *
 * @param replies - Each outside grader's reply, by the place of the operator it answered.
 * @returns The reply, where any grader gave a score.
 */
const deciding = (replies: ReadonlyMap<number, GraderReply>): GraderReply | undefined =>
  [...replies]
    .filter(([, reply]) => reply.verdict !== undefined)
    .toSorted(([left], [right]) => left - right)
    .at(-1)?.[1];

/**
 * The reply summary of an answer TimeBack's service grades: the core's `summaryOf`, but where an
 * outside grader gave a score, the dated fallback `outside-grader-verdict`: its verdict stands, as
 * the old service let it stand (`context.ts:136-153`, `scoredBy`; `external-api-score.ts:188-205`):
 * the score as the grader sent it, out of its scale (100 for a score in (1, 100] and for the
 * free-response grader, else 1), correct at 70 of 100 or 0.7 of 1, and the grader's feedback where
 * FEEDBACK holds no text. The last grader by place that gave a score decides, as the last the old
 * service's walk reached did. An item no grader scored is the core's summary.
 *
 * @param item - The item.
 * @param result - Its result, or the failure grading it gave.
 * @param replies - Each outside grader's reply, by the place of the operator it answered.
 * @returns The summary.
 */
export const timeBackSummary = (
  item: CompiledItem,
  result: Failed | ItemResult | Refused,
  replies: ReadonlyMap<number, GraderReply>,
): Summary => {
  const decided = deciding(replies);
  const summary = summaryOf(item, result, decided?.feedback);
  const verdict = decided?.verdict;
  if (verdict === undefined || summary.kind !== "graded") {
    return summary;
  }

  const feedback =
    summary.feedback.identifier === "FEEDBACK"
      ? summary.feedback
      : {
          identifier: verdict.correct ? "correct" : "incorrect",
          value: decided?.feedback ?? (verdict.correct ? "Correct" : "Incorrect"),
        };

  return {
    correct: verdict.correct,
    feedback,
    fullMarks: verdict.scale,
    kind: "graded",
    score: verdict.score,
  };
};

/**
 * The outcomes a done grade of an item TimeBack's service grades shows its candidate: the core's
 * `candidateOutcomes`; where an outside grader gave a score, SCORE its score as it sent it and
 * MAXSCORE its scale ({@link timeBackSummary}'s score and full marks), as the old service showed
 * them, whatever scale the item's rules read the score on (`onScale`).
 *
 * @param item - The item.
 * @param result - The done result.
 * @param replies - Each outside grader's reply, by the place of the operator it answered.
 * @returns The outcomes, by identifier.
 */
export const timeBackOutcomes = (
  item: CompiledItem,
  result: Extract<ItemResult, { readonly kind: "done" }>,
  replies: ReadonlyMap<number, GraderReply>,
): ReadonlyMap<string, Value> => {
  const shown = new Map(candidateOutcomes(item, result));
  const verdict = deciding(replies)?.verdict;
  if (verdict !== undefined) {
    shown.set("SCORE", single("float", verdict.score));
    shown.set("MAXSCORE", single("float", verdict.scale));
  }

  return shown;
};
