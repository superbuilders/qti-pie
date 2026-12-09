import * as g from "@bjornpagen/grizzle";
import { graderChecks } from "@qti-pie/processing";
import { named } from "#ledger/laws.ts";

/**
 * Why a completed reply holds no value: the model refused to answer, its reply failed the class's
 * contract (not JSON, a field missing, a criterion missing, unknown or twice, a level outside its
 * range), which is never clamped or repaired, or the provider cut the reply off at its output
 * limit (`incomplete`). A decline is no value: its application stays pending and the evaluator asks
 * again (`OperatorDecline`). A blank essay and the given sentence typed back are no reason: the
 * operator settles them with no request (`@qti-pie/processing`'s zero-checks), so they are never
 * requested (`ApplicationDemand`). Appended, since codes are history.
 */
export const DeclineReason = g.closed.ordered("DeclineReason", [
  "refused",
  "unreadable",
  "incomplete",
]);

/**
 * A reply's feedback: some text, since an empty string is QTI's NULL (ASI §2.11) and is no row.
 */
export const Feedback = named("Nonempty text", g.str.regex("^.+$", "su"));

/**
 * The zero-checks a grader replies (`@qti-pie/processing`'s `graderChecks`): the student refused
 * or did not try the task, typed the passage back, or edited a sentence other than the one given.
 * Appended, since codes are history.
 */
export const GraderCheck = g.closed.ordered("GraderCheck", graderChecks);

/**
 * What a grader's reply is (`@qti-pie/processing`'s `RecordedReply` for `rubric-score`): a level
 * for each criterion of its application's rubric version, `OperatorLevel`'s rows, or a zero-check
 * it found failed. Appended, since codes are history.
 */
export const ReplyKind = g.closed.ordered("ReplyKind", ["levels", "zero-check"]);

/**
 * A grader's reply as one cell: its kind, and a zero-check's check, so a reply is one or the other,
 * never both.
 */
export const GraderReply = g.variant("GraderReply", ReplyKind, {
  levels: {},
  "zero-check": { check: g.closedId(GraderCheck) },
});

/**
 * A grader's reply as the ledger holds it, a `GraderReply` cell's value.
 */
export type GraderReplyValue = g.VariantValueOf<typeof GraderReply.arms>;
