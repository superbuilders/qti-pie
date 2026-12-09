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
 * Each is a pure function of the stored text, and the compile refuses a hand-off by the grader
 * hosts the service passes, so a host caches the compiled item by its document's identifier,
 * version and digest together with its grader hosts and this package's version (which pins the
 * vendored codemod, `#processing/alpha/timeback-xml.ts`): one compile per item version while
 * neither changes.
 *
 * @module
 */
import { noRubrics } from "#processing/rubric.ts";
import { timeBackNumberOperator } from "#processing/alpha/operators/timeback-number.ts";
import { repeatedChoiceInInteraction } from "#processing/alpha/timeback/choice-scope.ts";
import { handoffRefusal } from "#processing/alpha/timeback/class-keyed-operators.ts";
import type { GraderHosts } from "#processing/alpha/timeback/class-keyed-operators.ts";
import { timeBackTree } from "#processing/alpha/timeback/stored-tree.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { customOperatorIn, registered } from "#processing/registry.ts";
import type { Digest } from "#processing/graded.ts";
import type { Checked, RefusalCode } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { XmlElement } from "#processing/xml.ts";
import { replyFeedback } from "#processing/alpha/operators/grader-replies.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import type { Refused } from "#processing/grade.ts";
import type { Failed, ItemResult } from "#processing/session.ts";
import { summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";

export {
  algebraicallyEquivalent,
  algebraicEquivalenceClass,
} from "#processing/alpha/operators/algebraic-equivalence.ts";

export type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";

export {
  externalApiReply,
  frqGraderReply,
  replyFeedback,
} from "#processing/alpha/operators/grader-replies.ts";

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
export const removeLegacyMaximumBy = "2026-12-31";

/**
 * The first instant of {@link removeLegacyMaximumBy}, UTC, in milliseconds since the epoch
 * (`Date.UTC(2026, 11, 31)`; this package reads no clock or calendar).
 */
const removalInstant = 1_798_675_200_000;

/**
 * Whether the dated fallbacks are past their day: true from the first UTC instant of
 * {@link removeLegacyMaximumBy} on, when every fallback of this module must be gone. The instant is
 * the caller's argument, so a host's suite reads it from its clock and fails once this is true.
 *
 * @param now - The instant, in milliseconds since the epoch (`Date.now()`'s).
 * @returns Whether they are past it.
 */
export const legacyFallbacksExpired = (now: number): boolean => now >= removalInstant;

/**
 * The custom operators TimeBack's items compile against: the core's registry and the dated
 * fallbacks' own operator, `timeback-number`, which nothing else reaches (the core's registry does
 * not list it, so every other compile refuses it as an unknown operator).
 */
const timeBackOperator = customOperatorIn([...registered, timeBackNumberOperator]);

/**
 * Compile an item TimeBack's service grades, from the text its store holds: the core's compile of
 * its tree with every dated fallback applied (`timeBackTree`), its
 * choice identifiers held to their interaction's law in place of the core entry's document-wide
 * one (`choice-identity-per-interaction`, `#processing/alpha/timeback/choice-scope.ts`); an item
 * whose hand-off names a grader URL the service does not hand off to is refused
 * ({@link handoffRefusal}).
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

  return repeated === undefined
    ? compileItemOver(tree, digest, operatorTable, timeBackOperator, noRubrics)
    : { ok: false, refusal: repeated };
};

/**
 * The HTTP status the service answers a refused item with: 501 where the item is valid QTI the
 * package does not grade (an operator its registry lists none of, a template it does not hold or
 * would fetch, an interaction whose response it does not model), as the old service's
 * `UnsupportedQti`; 422 for every other refusal, the item's own fault, as its `UngradableItem`.
 *
 * @param code - The refusal's code.
 * @returns The status.
 */
export const refusalStatus = (code: RefusalCode): 422 | 501 => refusalStatuses[code];

/**
 * Each refusal's status, by {@link refusalStatus}'s rule: a new code is a type error until it is
 * given one.
 */
const refusalStatuses: Readonly<Record<RefusalCode, 422 | 501>> = {
  arity: 422,
  attribute: 422,
  "duplicate-identifier": 422,
  element: 422,
  "key-short": 422,
  "no-response-processing": 422,
  "operand-type": 422,
  "response-binding": 422,
  "set-type": 422,
  "template-location": 501,
  "undeclared-scoring": 422,
  "unenterable-key": 422,
  "unknown-identifier": 422,
  "unknown-operator": 501,
  "unknown-template": 501,
  "unmodelled-interaction": 501,
  "value-cardinality": 422,
};

/**
 * The feedback text of the outside graders that answered: the last, by place, that wrote one, as
 * the last grader the old service's walk reached wrote the reply's feedback (`context.ts`,
 * `scoredBy`).
 *
 * @param replies - Each outside grader's reply, by the place of the operator it answered.
 * @returns Its text, where any grader wrote one.
 */
const graderFeedback = (replies: ReadonlyMap<number, GraderReply>): string | undefined =>
  [...replies]
    .flatMap(([place, reply]) => {
      const text = replyFeedback(reply);

      return text === undefined ? [] : [{ place, text }];
    })
    .toSorted((left, right) => left.place - right.place)
    .at(-1)?.text;

/**
 * The reply summary of an answer TimeBack's service grades: the core's `summaryOf`, one rule for
 * every item (main's binding ruling, 2026-11-29): the score the item's SCORE in points, its full
 * marks the item's own in the same unit, correct at SCORE's `mastery-value` where it declares one,
 * else at full credit; and where FEEDBACK holds no text, the feedback text the last outside grader
 * wrote. An outside grader's score reaches the reply only through the SCORE the item's rules set
 * from it (an item that scores a grader's verdict out of N points says so in its rules: content
 * rule `grader-points`).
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
): Summary => summaryOf(item, result, graderFeedback(replies));
