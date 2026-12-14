/**
 * An item session's attempts as QTI counts them, derived and never written, at the Delivery level
 * over the ledger: which attempts the built-in `numAttempts` counts, and which adaptive item
 * sessions are complete. Whether a session takes another attempt reads these two, under the control
 * it is delivered under (`#ledger/session-control.ts`).
 *
 * - **CountedAttempt**: each attempt `numAttempts` counts. "All Delivery Engines must maintain the
 *   value of numAttempts. This is a single integer that records the number of attempts at each item
 *   the candidate has taken. The value defaults to '0' initially and then increases by '1' at the
 *   start of each attempt" (§2.2.2.1, info:4702), but for an attempt the candidate ended through an
 *   End Attempt whose `count-attempt` is false: the attribute "Defines the number of attempts that
 *   a user can make using the 'endAttemptInteraction' mechanism (this can be used to limit the
 *   number of hints, etc.)" (Table 5.45.3), a boolean (spec readings `count-attempt-boolean` and
 *   `end-attempt-count`: false leaves `numAttempts` unchanged for the attempt ended through that
 *   button), and "If the candidate invokes response processing using an endAttemptInteraction then
 *   the associated response variable is set to 'true'" (Table 5.45), so the attempt's value of that
 *   response is `true` exactly when the candidate ended it there.
 * - **CompletedSession**: each item session of an adaptive item one of whose attempts' response
 *   processing set the built-in `completionStatus` to `completed`: "For adaptive items, the value
 *   of max-attempts is ignored as the number of attempts is limited by the value of the
 *   completion-status built-in outcome variable" (Table 7.19.1).
 */












export * from "#ledger/session-attempts.schema.ts"
