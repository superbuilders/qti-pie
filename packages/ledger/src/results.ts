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
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";
import type { partEndsOf } from "#ledger/part-ends.ts";

/**
 * The status of an attempt's item variables (Results Reporting, Table 2.7.7, SessionStatusEnum),
 * each token as the enumeration spells it: the two an attempt takes.
 */
export const AttemptStatus = g.closed.unordered("AttemptStatus", [
  "pendingResponseProcessing",
  "final",
]);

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
export const pendingApplicationsOf = (ledger: LedgerLevel) => {
  const { ApplicationDemand, OperatorEvaluation, ProcessedAttempt } = ledger.relations;

  return g.query(ledger).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
      operator,
    } = g.v(ApplicationDemand, "pendingDemand");

    return r
      .match(ApplicationDemand, { at, child, operator, package: pkg, path, stage })
      .where(
        r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
        r.not(OperatorEvaluation, { at, child, operator, package: pkg, path, stage }),
      )
      .find({ at, child, operator, package: pkg, path, stage });
  });
};

/**
 * The Delivery level's result relations over the ledger `ledger`, for the level to spread. Each
 * attempt's row carries its item session's `stage`, a dependent attribute of its key, so a reader
 * of a sitting's attempts matches it there.
 *
 * - **PendingApplication** `(child, stage, package, path, at, operator)`:
 *   {@link pendingApplicationsOf}.
 * - **ItemSessionStatus** `(child, stage, package, path, at) → status`: each attempt's status,
 *   exactly one.
 * - **LatestAttempt** `(child, package, path, n) → stage, at`: each item session's latest attempt,
 *   processed or not, the one its review shows.
 * - **SettledSitting** `(child, stage)`: each sitting that has ended with no attempt pending,
 *   derived.
 * - The laws of the ledger's stored **SittingFinal** `(child, stage, at)` (`#sittings.ts`), keyed by
 *   `(child, stage)` too, the same sittings as SettledSitting, `at` its insert's stamp: its laws
 *   hold it to SettledSitting both ways, each a containment of one in the other ("Final settled",
 *   "Unfinal ended"), grizzle reading a law over a negation that negates in turn (grizzle
 *   834b1f78).
 * - **AwaitingEvaluation** `(child, stage)`: each sitting awaiting evaluation, ended (`SittingEnd`)
 *   and not final (no `SittingFinal`), the one statement of it every screen reads.
 * - **TestRunInForce** `(child, stage) → at`: each sitting's outcome processing run in force.
 * - **FinalRun** `(child, stage) → final, run`: each final sitting's instant beside its run in
 *   force's, which "Final at its run" holds equal, and the ledger's "Final has its run" present
 *   (`#ledger/ledger.ts`): a final sitting's outcomes are a run of the write that made it final,
 *   after every response processing that write completed, and no run follows it.
 *
 * @param ledger - The ledger level.
 * @param sittingEnds - Each sitting's end, its last part's (`#ledger/part-ends.ts` sittingEnds), the
 *   query the level states once and passes on, since a relation of a level reads no derived
 *   relation of its own level.
 * @returns The roster, the derived relations, and SittingFinal's laws.
 */
export const resultRelationsOf = (
  ledger: LedgerLevel,
  sittingEnds: ReturnType<typeof partEndsOf>["sittingEnds"],
) => {
  const { ProcessedAttempt, ResponseSnapshot, SittingFinal, TestOutcomeRun, TestSession } =
    ledger.relations;

  const PendingApplication = g.derived("PendingApplication", pendingApplicationsOf(ledger));

  /**
   * Each attempt whose response processing has not run, which the ledger's `ProcessedAttempt`
   * records (with the `completionStatus` it left) in the statement that runs it, with its item
   * session's stage.
   */
  const unprocessedAttempts = g.query(ledger).rule((r) => {
    const { child, package: pkg, path, stage, at } = g.v(ResponseSnapshot, "unprocessed");

    return r
      .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .where(r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }))
      .find({ at, child, package: pkg, path, stage });
  });

  /**
   * Each item session's latest attempt, processed or not, with its item session's stage: its
   * greatest instant, an attempt's instant being a clock of its item session (`ResponseSnapshot`'s
   * key), so the latest is the last committed. The attempt a review of the session shows and the
   * one a reader of a sitting's attempts as they stand reads, its values, credit and marks
   * (`#ledger/attempt-rows.ts`) and the prior attempt a grade reads (`#ledger/grading/reads.ts`).
   * A fold, which grizzle computes at the keys of the sites that read it: read at two in one
   * statement, as the review's sitting and the marks' evaluation read it, at the union of their
   * keys (grizzle 46dd3d8a, whose reproduction is this review's), never derived whole.
   */
  const LatestAttempt = g.derived(
    "LatestAttempt",
    g.query(ledger).rule((r) => {
      const { child, package: pkg, path, stage, at } = g.v(ResponseSnapshot, "latest");

      return r
        .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .find({ at: r.max(at), child, package: pkg, path, stage });
    }),
  );

  /**
   * Each item session's latest processed attempt, with its item session's stage: the greatest
   * instant of its `ProcessedAttempt` rows, read as {@link LatestAttempt} is. What a part's end
   * carries of a member it does not close or rebuild (`#ledger/grading/reads.ts`'s `carried`),
   * whose latest attempt may still be pending.
   */
  const LatestProcessed = g.derived(
    "LatestProcessed",
    g.query(ledger).rule((r) => {
      const { child, package: pkg, path, stage, at } = g.v(ProcessedAttempt, "latestProcessed");

      return r
        .match(ProcessedAttempt, { at, child, package: pkg, path, stage })
        .find({ at: r.max(at), child, package: pkg, path, stage });
    }),
  );

  /**
   * Each attempt's status (Results Reporting, Table 2.7.7), exactly one:
   * `pendingResponseProcessing` until its response processing has run, which its grade runs once no
   * application waits for its evaluation ({@link PendingApplication}); else `final`.
   */
  const ItemSessionStatus = g.derived(
    "ItemSessionStatus",
    g
      .query(ledger)
      .rule((r) => {
        const { child, package: pkg, path, at, stage } = g.v(unprocessedAttempts, "unprocessed");

        return r.match(unprocessedAttempts, { at, child, package: pkg, path, stage }).find({
          at,
          child,
          package: pkg,
          path,
          stage,
          status: AttemptStatus.handle("pendingResponseProcessing"),
        });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage, at } = g.v(ProcessedAttempt, "final");

        return r
          .match(ProcessedAttempt, { at, child, package: pkg, path, stage })
          .find({ at, child, package: pkg, path, stage, status: AttemptStatus.handle("final") });
      }),
  );

  /**
   * Each sitting that has ended (`SittingEnd`) with no attempt of its item sessions pending,
   * neither its response processing nor an external score (Results Reporting, Table 2.7.7): the
   * condition the ledger's `SittingFinal` holds, derived. Its outcomes are its run in force's
   * ({@link TestRunInForce}): outcome processing "happens after any (item level) response
   * processing triggered by the submission" (ASI Table 5.102), so the run after its last attempt's
   * processing and its last assertion is the final one.
   */
  /**
   * Each test session not yet ended (no `SittingEnd`), with its test: the sitting a take of that
   * test meets. At most one per child and test (its key, below): a second take while one stands
   * unended is a fact that did not happen, which the take's guard makes write nothing
   * (`#ledger/sitting-queries.ts` unendedSittingsOf reads this relation) and which the key makes
   * unrepresentable for any writer.
   */
  const UnendedSitting = g.derived(
    "UnendedSitting",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path } = g.v(TestSession, "unendedSitting");

      return r
        .match(TestSession, { child, package: pkg, path, stage })
        .where(r.not(sittingEnds, { child, stage }))
        .find({ child, package: pkg, path, stage });
    }),
  );

  const SettledSitting = g.derived(
    "SettledSitting",
    g.query(ledger).rule((r) => {
      const { child, stage } = g.v(sittingEnds, "end");

      return r
        .match(sittingEnds, { child, stage })
        .where(r.not(unprocessedAttempts, { child, stage }))
        .find({ child, stage });
    }),
  );

  /**
   * Each sitting awaiting evaluation: ended (`SittingEnd`) with no SittingFinal row. By the two
   * laws below these are exactly the ended sittings that hold an attempt not final, its response
   * processing or an external score pending (Results Reporting, Table 2.7.7,
   * `pendingResponseProcessing` and `pendingExternalScoring`): SittingFinal is
   * {@link SettledSitting}, both ways. So a screen reads it by the sitting's key, two stored keyed
   * facts, and never derives which attempts are pending: every relation it reads leads with the
   * learner and its negation is correlated at the sitting, so grizzle stores it (README, "Derived
   * tables").
   */
  const AwaitingEvaluation = g.derived(
    "AwaitingEvaluation",
    g.query(ledger).rule((r) => {
      const { child, stage } = g.v(sittingEnds, "awaitingEnd");

      return r
        .match(sittingEnds, { child, stage })
        .where(r.not(SittingFinal, { child, stage }))
        .find({ child, stage });
    }),
  );

  /**
   * Each sitting's outcome processing run in force: its latest (`TestOutcomeRun`, whose instant is
   * a clock of the sitting, so the latest is the last committed). Outcome processing "takes place
   * each time the candidate submits the responses" and its outcomes "are always reset to their
   * defaults prior to carrying out the instructions" (ASI Table 5.102), so a run states every test
   * outcome it leaves, and the latest run's rows are the sitting's outcomes; a sitting with no run
   * has none yet.
   */
  const runsInForce = g.query(ledger).rule((r) => {
    const { child, stage, at } = g.v(TestOutcomeRun, "run");

    return r.match(TestOutcomeRun, { at, child, stage }).find({ at: r.max(at), child, stage });
  });

  const TestRunInForce = g.derived("TestRunInForce", runsInForce);

  /**
   * Each final sitting beside its run in force, as the instants each was stamped at: the sitting's
   * one clock, so a run in the call that made it final shares that call's instant (grizzle's "One
   * instant per scope key per call"), an earlier run's is below it and a later one's above it.
   * "Final at its run" holds them equal: the write that makes a sitting final runs its outcome
   * processing after every attempt's response processing it completes ("It happens after any (item
   * level) response processing triggered by the submission", ASI Table 5.102), so its outcomes are
   * the final ones, and no run follows it.
   */
  const FinalRun = g.derived(
    "FinalRun",
    g.query(ledger).rule((r) => {
      const { child, stage, at: final } = g.v(SittingFinal, "finalSitting");
      const { at: run } = g.v(runsInForce, "finalRun");

      return r
        .match(SittingFinal, { at: final, child, stage })
        .match(runsInForce, { at: run, child, stage })
        .find({ child, final: g.Type.base(final), run: g.Type.base(run), stage });
    }),
  );

  const relations = [
    AttemptStatus,
    PendingApplication,
    ItemSessionStatus,
    LatestAttempt,
    LatestProcessed,
    SettledSitting,
    AwaitingEvaluation,
    TestRunInForce,
    FinalRun,
    UnendedSitting,
  ] as const;

  const laws = [
    named(
      "Final settled",
      g.contained(g.on(SittingFinal, "child", "stage"), g.on(SettledSitting, "child", "stage")),
    ),
    named(
      "Unfinal ended",
      g.contained(g.on(SettledSitting, "child", "stage"), g.on(SittingFinal, "child", "stage")),
    ),
    named("Unended sitting key", g.key(g.on(UnendedSitting, "child", "package", "path"))),
    named(
      "Final at its run",
      g.check("Final_at_its_run", FinalRun, (f) => g.Logic.eq(f.run, f.final)),
    ),
  ] as const;

  return { laws, relations } as const;
};
