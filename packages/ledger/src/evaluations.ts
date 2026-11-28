import * as g from "@bjornpagen/grizzle";
import { named } from "#ledger/laws.ts";

/**
 * Why a completed reply holds no value: the model refused, its reply failed the class's contract
 * (not JSON, a field missing, a score outside [0, maximum]), which is never clamped or repaired, or
 * the provider cut the reply off at its output limit (`incomplete`).
 * A decline is no value: its application stays pending and the evaluator asks again
 * (`OperatorDecline`). An essay its item's own rule finds empty is no reason: the processing never
 * reaches its draws, so it is never requested (`ApplicationDemand`). Appended, since codes are
 * history.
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
 * A replied evaluation's score, `rubric-score`'s `score`: a finite float of zero or more, which the
 * evaluator records as the model replied it once its class's contract admitted it (spec
 * custom-operators.md §5.3: "A reply outside that range is a decline, never clamped"). NaN is no
 * score: PostgreSQL orders it above every number, so it is no float below infinity.
 */
const replyScoreKey = Symbol("ReplyScore");

export const ReplyScore = named(
  "Reply score",
  g.contract<typeof replyScoreKey>()("ReplyScore", g.pg["double precision"], (score) =>
    g.Logic.and([g.Logic.ge(score, 0), g.Logic.lt(score, Number.POSITIVE_INFINITY)]),
  ),
);

/**
 * A reply's score as the evaluator records it: the model's score, which its class's contract
 * admitted.
 */
export const toReplyScore = g.mintOf(replyScoreKey);

/**
 * A reply's score as a value: a number minted under its contract.
 */
export type ReplyScoreValue = g.Marked<number, typeof replyScoreKey>;
