/**
 * What an attempt's and a sitting's results are, derived and never stored, at the Delivery level
 * over the ledger: which recorded applications an attempt's response processing still waits for,
 * the Results Reporting status of each attempt, which sittings are final, and which of a sitting's
 * outcome processing runs is in force. The values themselves are the ledger's, each its grade's: an
 * attempt's values its snapshot's, its credit `AttemptCredit`, and a sitting's outcomes are its
 * run's own rows (`TestOutcome<Single|Multiple|Ordered|Record>` beside `TestOutcomeRun`), matched
 * on the run this module names in force, so no value is restated here.
 *
 * Results Reporting, Table 2.7.7 (SessionStatusEnum), the statuses of the item variables at the end
 * of an attempt this delivery gives:
 *
 * - `pendingResponseProcessing`: "The value to use when the item variables represent the values of
 *   the response variables after submission but before response processing has taken place. Again,
 *   the outcomes are those assigned at the end of the previous attempt as they are awaiting
 *   response processing." An attempt is pending until the statement that runs its response
 *   processing records it (the ledger's `ProcessedAttempt`), which its grade does only once no
 *   recorded application of the attempt waits for its evaluation (`PendingApplication`).
 * - `final`: "The value to use when the item variables represent the values at the end of an attempt
 *   after response processing has taken place."
 *
 * The enumeration's `initial` and `pendingSubmission` are an item session's before an attempt and a
 * save's: no attempt has them. `pendingExternalScoring` is an external-scored outcome's, which no
 * item this delivery serves holds. So {@link AttemptStatus} holds neither.
 */





export * from "#ledger/results.schema.ts"
