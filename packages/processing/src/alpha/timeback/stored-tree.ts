/**
 * An item's tree as TimeBack's entry (`#processing/alpha/timeback.ts`) compiles it: the dated
 * fallbacks, in the order applied. Not in the package's exports map: a host reaches the tree only
 * through `compileTimeBackItem`, which refuses a hand-off to a grader the service does not know.
 *
 * @module
 */
import { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
import {
  outsideGraderNullScore,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
} from "#processing/alpha/timeback/outside-grader-outcomes.ts";
import { textEntryKeys } from "#processing/alpha/timeback/text-entry-keys.ts";
import {
  algebraicEquivalenceOperands,
  asyncScoreHandoff,
} from "#processing/alpha/timeback/class-keyed-operators.ts";
import { valueLiterals } from "#processing/alpha/value-literals.ts";
import { timeBackXml } from "#processing/alpha/timeback-xml.ts";
import { gapCapacity } from "#processing/alpha/timeback/gap-capacity.ts";
import { isOperatorOf, mapped } from "#processing/alpha/timeback/tree.ts";
import {
  asyncScoreClass,
  externalApiScoreClass,
  frqGraderScoreClass,
} from "#processing/alpha/operators/outside-graders.ts";
import {
  fractionalPoint,
  laterResponseIf,
  matchContainerMember,
  matchOperandRun,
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
    isOperatorOf(element, outsideClasses) ? { ...element, children: [] } : element,
  );

/**
 * Every dated TimeBack fallback, in the order applied.
 */
const fallbacks: readonly ((root: XmlElement) => XmlElement)[] = [
  asyncScoreHandoff,
  valueLiterals,
  laterResponseIf,
  fractionalPoint,
  matchOperandRun,
  numericMatchLiteral,
  unreadableNumberLiteral,
  matchContainerMember,
  memberSingleContainer,
  singleIntoContainerOutcome,
  outsideGraderOperands,
  outsideGraderRecordField,
  outsideGraderUnreadDefault,
  outsideGraderNullScore,
  algebraicEquivalenceOperands,
  stringNumberComparison,
  textEntryKeys,
  gapCapacity,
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
