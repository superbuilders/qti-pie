import * as g from "@bjornpagen/grizzle/schema"
import type { RefusalCode } from "@qti-pie/processing"
import type { compiledOutcomeOf } from "./ledger.ts"

/**
 * QTI's built-in `completionStatus` outcome, which no item declares (QTI 3.0 information model,
 * 4.4.2), by its four values.
 */
/**
 * A mark of a response's value against the correct response in force (D5): right, wrong, or a
 * correct value the response missed.
 */
export const MarkKind = g.enumeration("MarkKind", ["missed", "right", "wrong"]);

export const CompletionStatus = g.enumeration("CompletionStatus", [
  "completed",
  "incomplete",
  "not_attempted",
  "unknown",
]);

/**
 * The compile's refusals, every `RefusalCode` of `@qti-pie/processing` once: `compiledOutcomeOf`
 * returns a refusal's code as one of these, so a code processing adds and this omits is a type
 * error there.
 */
export const refusalCodes = [
  "arity",
  "attribute",
  "element",
  "operand-type",
  "unknown-identifier",
  "unknown-operator",
  "template-location",
  "unknown-template",
  "duplicate-identifier",
  "response-binding",
  "set-type",
  "value-cardinality",
  "no-response-processing",
  "undeclared-scoring",
  "unenterable-key",
  "unmodelled-interaction",
] as const satisfies readonly RefusalCode[];

/**
 * What compiling a published document gave: `compiled`, its program, or the refusal the compiler
 * gave first ({@link refusalCodes}), a construct the package holds that the evaluator does not
 * take, so the document is stored as written and never served for credit.
 */
export const CompileOutcome = g.enumeration("CompileOutcome", ["compiled", ...refusalCodes]);

/**
 * What a response snapshot is: an attempt, whose response processing ran and ended with the values
 * it holds, or a save, the response values a session holds pending or suspended (QTI's
 * pendingSubmission and suspended states), with no response processing run.
 */
export const SnapshotKind = g.enumeration("SnapshotKind", ["attempt", "save"]);
