/**
 * An item's tree as TimeBack's entry (`#processing/alpha/timeback.ts`) compiles it: the TimeBack
 * fallbacks of the tree (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`), each
 * by its id and its census row (`#processing/alpha/timeback/census.ts`), in the order applied. A
 * grading host reaches the tree only through `compileTimeBackItem`, which refuses a hand-off to a
 * grader the service does not know; a converter reaches the fallbacks, to write them into the
 * content, through `#processing/alpha/timeback-repairs.ts`.
 *
 * @module
 */
import { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
import {
  outsideGraderNullScore,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
} from "#processing/alpha/timeback/outside-grader-outcomes.ts";
import { textEntryNormalise } from "#processing/alpha/timeback/text-entry.ts";
import { typedNumberReading } from "#processing/alpha/timeback/typed-number.ts";
import { algebraicEquivalenceOperands } from "#processing/alpha/timeback/class-keyed-operators.ts";
import type { FallbackId } from "#processing/alpha/timeback/census.ts";
import { valueLiterals } from "#processing/alpha/value-literals.ts";
import { timeBackXml } from "#processing/alpha/timeback-xml.ts";
import { gapCapacity } from "#processing/alpha/timeback/gap-capacity.ts";
import { isOperatorOf, mapped, withChildren } from "#processing/alpha/timeback/tree.ts";
import {
  asyncScoreClass,
  externalApiScoreClass,
  frqGraderScoreClass,
} from "#processing/alpha/operators/outside-graders.ts";
import {
  fractionalPoint,
  laterResponseIf,
  matchContainerMember,
  memberSingleContainer,
  numericMatchLiteral,
  singleIntoContainerOutcome,
  unreadableNumberLiteral,
} from "#processing/alpha/timeback/operand-readings.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * The classes of the operators whose value a web service computes.
 */
const outsideClasses: ReadonlySet<string> = new Set([
  externalApiScoreClass,
  frqGraderScoreClass,
  asyncScoreClass,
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
    isOperatorOf(element, outsideClasses) ? withChildren(element, []) : element,
  );

/**
 * A fallback of the tree: its id, its census row's, and its reading of the tree.
 */
export interface TreeFallback {
  /**
   * Its reading of an item's tree: the tree itself, the same object, where it changes nothing, so
   * a fallback changed an item exactly where its result is another object.
   */
  readonly apply: (root: XmlElement) => XmlElement;
  /**
   * Its id, the census row that counts the items it changes and the items that need it.
   */
  readonly id: FallbackId;
}

/**
 * Every TimeBack fallback of the tree, in the order applied.
 */
export const treeFallbacks = [
  { apply: valueLiterals, id: "value-literal" },
  { apply: laterResponseIf, id: "later-response-if" },
  { apply: fractionalPoint, id: "fractional-point" },
  { apply: numericMatchLiteral, id: "numeric-match-literal" },
  { apply: unreadableNumberLiteral, id: "unreadable-number-literal" },
  { apply: matchContainerMember, id: "match-container-member" },
  { apply: memberSingleContainer, id: "member-single-container" },
  { apply: singleIntoContainerOutcome, id: "single-into-container-outcome" },
  { apply: outsideGraderOperands, id: "outside-grader-operands" },
  { apply: outsideGraderRecordField, id: "outside-grader-record-field" },
  { apply: outsideGraderUnreadDefault, id: "outside-grader-unread-default" },
  { apply: outsideGraderNullScore, id: "outside-grader-null-score" },
  { apply: algebraicEquivalenceOperands, id: "algebraic-equivalence-operands" },
  { apply: textEntryNormalise, id: "text-entry-normalise" },
  { apply: stringNumberComparison, id: "string-number-comparison" },
  { apply: typedNumberReading, id: "typed-number-reading" },
  { apply: gapCapacity, id: "gap-capacity" },
] as const satisfies readonly TreeFallback[];

/**
 * The id of a fallback of the tree.
 */
export type TreeFallbackId = (typeof treeFallbacks)[number]["id"];

/**
 * An item's tree as TimeBack's entry compiles it, from the text its store holds: the readings of
 * the text first (`timeBackXml`: STORE-DECLARE's content rules, then its shims, full marks the
 * last), so no host can reach the tree without them; then the host's reading of that text into a
 * tree, and every fallback of the tree, in order. Full marks have one reading on this path: the
 * shim's, at the text.
 *
 * @param stored - The item's text, as the store holds it.
 * @param read - The host's reading of a text into its `qti-assessment-item`, numbered; it throws
 *   where the text is no XML document, as the host's parser does.
 * @returns The tree the core compiles.
 */
export const timeBackTree = (stored: string, read: (xml: string) => XmlElement): XmlElement => {
  let tree = read(timeBackXml(stored));
  for (const fallback of treeFallbacks) {
    tree = fallback.apply(tree);
  }

  return tree;
};
