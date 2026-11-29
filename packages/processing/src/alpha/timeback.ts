/**
 * `@qti-pie/processing/alpha/timeback.ts`: TimeBack's QTI service's entry point. beyond-qti-2
 * compiles every item it grades here, and nothing else does: AlphaTest compiles through the core's
 * `compileItem`, so nothing below reaches its path.
 *
 * {@link compileTimeBackItem} compiles an item as the core compiles it, after the dated TimeBack
 * fallbacks (docs/spec-readings.md, reading `dated-timeback-fallbacks`): readings of what
 * TimeBack's store holds that the old service tolerated and QTI 3.0.1 does not say, each applied in
 * memory to the item's text or tree, the stored item never written. They stand until
 * {@link removeLegacyMaximumBy}, when a test fails until they are removed and the store's content is
 * fixed in their place. The core stays strictly QTI 3.0.1: every fallback lives in `alpha/`,
 * applied here.
 *
 * Each is a pure function of the stored text, so a host caches the compiled item by its
 * document's identifier, version and digest, one compile per item version.
 *
 * @module
 */
import { timeBackNumberOperator } from "#processing/alpha/operators/timeback-number.ts";
import { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
import {
  outsideGraderNullScore,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
} from "#processing/alpha/timeback/outside-grader-outcomes.ts";
import { repeatedChoiceInInteraction } from "#processing/alpha/timeback/choice-scope.ts";
import { textEntryKeys } from "#processing/alpha/timeback/text-entry-keys.ts";
import {
  algebraicEquivalenceOperands,
  asyncScoreHandoff,
  handoffRefusal,
} from "#processing/alpha/timeback/class-keyed-operators.ts";
import type { GraderHosts } from "#processing/alpha/timeback/class-keyed-operators.ts";
import { valueLiterals } from "#processing/alpha/value-literals.ts";
import { timeBackXml } from "#processing/alpha/timeback-xml.ts";
import { timeBackGapCapacity } from "#processing/alpha/timeback/gap-capacity.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { customOperatorIn, registered } from "#processing/registry.ts";
import type { Digest } from "#processing/graded.ts";
import type { Checked, RefusalCode } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import { qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";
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

export {
  textEntryNormal,
  timeBackResponses,
  typedNumber,
} from "#processing/alpha/timeback-responses.ts";

export {
  asyncScoreClass,
  frqGraderScoreClass,
} from "#processing/alpha/operators/outside-graders.ts";

export { handoffRefusal } from "#processing/alpha/timeback/class-keyed-operators.ts";

export type { GraderHosts } from "#processing/alpha/timeback/class-keyed-operators.ts";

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
 * The value of an element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @returns Its value, as written.
 */
const attribute = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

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
 * The classes of the operators whose value a web service computes.
 */
const outsideClasses: ReadonlySet<string> = new Set([
  externalApiScoreClass,
  "com.alpha-1edtech.FRQGraderScore",
  "com.alpha-1edtech.AsyncScore",
]);

/**
 * Fallback `outside-grader-operands`: an outside grader's operands are dropped, ExternalApiScore's,
 * FRQGraderScore's and AsyncScore's alike. Their items write the grader's prompt, or the response
 * it grades, as an operand for the grader to read in the item's XML, which the host posts it; the
 * old service never evaluated them (custom-operator.ts:52-61, `graderOperands`, reads the
 * operator's parent and item, never its children; async-score.ts hands the attempt off reading only
 * the operator's `class` and `definition`), and the three take no operands.
 *
 * @param root - The item.
 * @returns The item, its outside graders' operators without operands.
 */
const outsideGraderOperands = (root: XmlElement): XmlElement =>
  mapped(root, (element) =>
    isOperatorOf(element, outsideClasses) ? { ...element, children: [] } : element,
  );

/**
 * Every dated TimeBack fallback, in the order applied.
 */
const fallbacks: readonly ((root: XmlElement) => XmlElement)[] = [
  asyncScoreHandoff,
  valueLiterals,
  outsideGraderOperands,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
  outsideGraderNullScore,
  algebraicEquivalenceOperands,
  stringNumberComparison,
  textEntryKeys,
];

/**
 * An item's tree as TimeBack's entry compiles it, from the text its store holds: the dated readings
 * of the text first (`timeBackXml`: STORE-DECLARE's content rules, then its shims, full marks the
 * last), so no host can reach the tree without them; then the host's reading of that text into a
 * tree, and every dated fallback of the tree, in order. Full marks have one reading on this path:
 * the shim's, at the text.
 *
 * @param stored - The item's text, as the store holds it.
 * @param read - The host's reading of a text into its `qti-assessment-item`, numbered; it throws
 *   where the text is no XML document, as the host's parser does.
 * @returns The tree the core compiles.
 */
export const timeBackTree = (stored: string, read: (xml: string) => XmlElement): XmlElement => {
  let tree = read(timeBackXml(stored));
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
 * Compile an item TimeBack's service grades, from the text its store holds: the core's compile of
 * {@link timeBackTree}, its
 * choice identifiers held to their interaction's law in place of the core entry's document-wide
 * one (`choice-identity-per-interaction`, `#processing/alpha/timeback/choice-scope.ts`); an item
 * whose hand-off names a grader URL the service does not hand off to is refused
 * ({@link handoffRefusal}); and each gap its key fills more than once holds its written `match-max`
 * (`gap-capacity`, `#processing/alpha/timeback/gap-capacity.ts`).
 *
 * @param stored - The item's text, as the store holds it.
 * @param read - The host's reading of a text into its `qti-assessment-item`, numbered.
 * @param digest - The stored document's digest.
 * @param graderHosts - The grader hosts the service hands attempts off to.
 * @returns The compiled item, or the first refusal.
 */
export const compileTimeBackItem = (
  stored: string,
  read: (xml: string) => XmlElement,
  digest: Digest,
  graderHosts: GraderHosts,
): Checked<CompiledItem> => {
  const tree = timeBackTree(stored, read);
  const handoff = handoffRefusal(tree, graderHosts);
  if (handoff !== undefined) {
    return { ok: false, refusal: handoff };
  }

  const repeated = repeatedChoiceInInteraction(tree);

  if (repeated !== undefined) {
    return { ok: false, refusal: repeated };
  }

  const compiled = compileItemOver(tree, digest, operatorTable, timeBackOperator);

  return compiled.ok ? { ...compiled, value: timeBackGapCapacity(tree, compiled.value) } : compiled;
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
