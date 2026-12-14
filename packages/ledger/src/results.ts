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
import * as g from "@bjornpagen/grizzle/schema";
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";





export * from "./results.schema.ts"

/**
 * Each recorded application of an attempt that waits for its evaluation, as a plain query, with its
 * item session's stage (`ItemSession`'s, a dependent attribute of the attempt): a demand of the
 * attempt (`ApplicationDemand`, what the grader's run reached and could not evaluate) with no
 * `OperatorEvaluation` of it yet. Until none waits, the attempt's response processing does not run
 * again: the operator's value is an input of it ("The custom operator provides an extension
 * mechanism for defining operations which are currently not supported by this specification", ASI
 * Table 5.37). Which applications are requested is the processing's own decision, so an essay its
 * own rule finds empty is never requested, and a NULL response is never demanded ("NULL iff the
 * response is NULL (no request is made)", `rubric-score`'s contract). An attempt whose response
 * processing has run (`ProcessedAttempt`) waits for nothing. What the Delivery level's
 * `PendingApplication` holds, and what grading's guard negates.
 *
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const pendingApplicationsOf = (ledger: SessionsLevel<string>) => {
  const { ApplicationDemand, OperatorEvaluation, ProcessedAttempt } = ledger.relations;

  return g.query(__v1_query_name__awaits_query_name(), ledger.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
      operator,
    } = r.vars({ pendingDemand: ApplicationDemand }).pendingDemand;

    return r
      .atom(ApplicationDemand, { at, child, operator, package: pkg, path, stage })
      .select(
        g.and(r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }),
        r.antijoin(OperatorEvaluation, { at, child, operator, package: pkg, path, stage })),
      )
      .project({ at, child, operator, package: pkg, path, stage });
  });
};


