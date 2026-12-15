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
import { named } from "#ledger/laws.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import type { partEndsOf } from "#ledger/part-ends.schema.ts";
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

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
 * @param queryName - The query's name.
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const pendingApplicationsOf = (
  queryName: string,
  ledger: SessionsLevel<string, AnyLearnerBinding>,
) => {
  const { ApplicationDemand, OperatorEvaluation, ProcessedAttempt } = ledger.relations;

  return g.query(queryName, ledger.layer).rule((r) => {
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
        g.and(
          r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          r.antijoin(OperatorEvaluation, { at, child, operator, package: pkg, path, stage }),
        ),
      )
      .project({ at, child, operator, package: pkg, path, stage });
  });
};

/**
 * The status of an attempt's item variables (Results Reporting, Table 2.7.7, SessionStatusEnum),
 * each token as the enumeration spells it: the two an attempt takes.
 */
export const AttemptStatus = g.unorderedEnumeration("AttemptStatus", [
  "pendingResponseProcessing",
  "final",
]);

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
 * @param sittingEnds - Each sitting's end, its last part's (`#ledger/part-ends.schema.ts` sittingEnds), the
 *   query the level states once and passes on, since a relation of a level reads no derived
 *   relation of its own level.
 * @returns The roster, the derived relations, SittingFinal's laws, and every query built here
 *   (`declarations`).
 */
export const resultRelationsOf = (
  ledger: SessionsLevel<string, AnyLearnerBinding>,
  sittingEnds: ReturnType<typeof partEndsOf>["sittingEnds"],
) => {
  const { ProcessedAttempt, ResponseSnapshot, SittingFinal, TestOutcomeRun, TestSession } =
    ledger.relations;

  const pendingApplications = pendingApplicationsOf("pendingApplications", ledger);
  const PendingApplication = g.derivedRelation("PendingApplication", (r) => {
    const source = pendingApplications.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, {
        at: row.at,
        child: row.child,
        operator: row.operator,
        package: row.package,
        path: row.path,
        stage: row.stage,
      })
      .project({
        at: row.at,
        child: row.child,
        operator: row.operator,
        package: row.package,
        path: row.path,
        stage: row.stage,
      });
  });

  /**
   * Each attempt whose response processing has not run, which the ledger's `ProcessedAttempt`
   * records (with the `completionStatus` it left) in the statement that runs it, with its item
   * session's stage.
   */
  const unprocessedAttempts = g.query("unprocessedAttempts", ledger.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ unprocessed: ResponseSnapshot }).unprocessed;

    return r
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .select(r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }))
      .project({ at, child, package: pkg, path, stage });
  });

  /**
   * Each item session's latest attempt, processed or not, with its item session's stage: its
   * greatest instant, an attempt's instant being a clock of its item session (`ResponseSnapshot`'s
   * key), so the latest is the last committed. The attempt a review of the session shows and the
   * one a reader of a sitting's attempts as they stand reads, its values, credit and marks
   * (`#ledger/attempt-rows.ts`) and the prior attempt a grade reads
   * (`#ledger/grading/reads.schema.ts`). A fold, which grizzle computes at the keys of the sites
   * that read it: read at two in one statement, as the review's sitting and the marks' evaluation
   * read it, at the union of their keys (grizzle 46dd3d8a, whose reproduction is this review's),
   * never derived whole.
   */
  const LatestAttempt = g.derivedRelation("LatestAttempt", (r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ latest: ResponseSnapshot }).latest;

    return r
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .project({ at: r.max(at), child, package: pkg, path, stage });
  });

  /**
   * Each item session's latest processed attempt, with its item session's stage: the greatest
   * instant of its `ProcessedAttempt` rows, read as {@link LatestAttempt} is. What a part's end
   * carries of a member it does not close or rebuild (`#ledger/grading/reads.schema.ts`'s
   * `carried`), whose latest attempt may still be pending.
   */
  const LatestProcessed = g.derivedRelation("LatestProcessed", (r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ latestProcessed: ProcessedAttempt }).latestProcessed;

    return r
      .atom(ProcessedAttempt, { at, child, package: pkg, path, stage })
      .project({ at: r.max(at), child, package: pkg, path, stage });
  });

  /**
   * The rules of ItemSessionStatus, one per arm of its union.
   */
  const ItemSessionStatusRules = g
    .query("ItemSessionStatusRules", ledger.layer)
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        at,
        stage,
      } = r.vars({ unprocessed: unprocessedAttempts.bind({}) }).unprocessed;

      return r
        .atom(unprocessedAttempts.bind({}), { at, child, package: pkg, path, stage })
        .project({
          at,
          child,
          package: pkg,
          path,
          stage,
          status: AttemptStatus.value.pendingResponseProcessing,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage, at } = r.vars({ final: ProcessedAttempt }).final;

      return r
        .atom(ProcessedAttempt, { at, child, package: pkg, path, stage })
        .project({ at, child, package: pkg, path, stage, status: AttemptStatus.value.final });
    });

  /**
   * Each attempt's status (Results Reporting, Table 2.7.7), exactly one:
   * `pendingResponseProcessing` until its response processing has run, which its grade runs once no
   * application waits for its evaluation ({@link PendingApplication}); else `final`.
   */
  const ItemSessionStatus = g.derivedRelation("ItemSessionStatus", (r) => {
    const source = ItemSessionStatusRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        at: row.at,
        child: row.child,
        package: row.package,
        path: row.path,
        stage: row.stage,
        status: row.status,
      })
      .project({
        at: row.at,
        child: row.child,
        package: row.package,
        path: row.path,
        stage: row.stage,
        status: row.status,
      });
  });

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
   * (`#ledger/sitting-queries.schema.ts` unendedSittingsOf reads this relation) and which the key
   * makes unrepresentable for any writer.
   */
  const UnendedSitting = g.derivedRelation("UnendedSitting", (r) => {
    const {
      child,
      stage,
      package: pkg,
      path,
    } = r.vars({ unendedSitting: TestSession }).unendedSitting;

    return r
      .atom(TestSession, { child, package: pkg, path, stage })
      .select(r.antijoin(sittingEnds.bind({}), { child, stage }))
      .project({ child, package: pkg, path, stage });
  });

  const SettledSitting = g.derivedRelation("SettledSitting", (r) => {
    const { child, stage } = r.vars({ end: sittingEnds.bind({}) }).end;

    return r
      .atom(sittingEnds.bind({}), { child, stage })
      .select(r.antijoin(unprocessedAttempts.bind({}), { child, stage }))
      .project({ child, stage });
  });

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
  const AwaitingEvaluation = g.derivedRelation("AwaitingEvaluation", (r) => {
    const { child, stage } = r.vars({ awaitingEnd: sittingEnds.bind({}) }).awaitingEnd;

    return r
      .atom(sittingEnds.bind({}), { child, stage })
      .select(r.antijoin(SittingFinal, { child, stage }))
      .project({ child, stage });
  });

  /**
   * Each sitting's outcome processing run in force: its latest (`TestOutcomeRun`, whose instant is
   * a clock of the sitting, so the latest is the last committed). Outcome processing "takes place
   * each time the candidate submits the responses" and its outcomes "are always reset to their
   * defaults prior to carrying out the instructions" (ASI Table 5.102), so a run states every test
   * outcome it leaves, and the latest run's rows are the sitting's outcomes; a sitting with no run
   * has none yet.
   */
  const runsInForce = g.query("runsInForce", ledger.layer).rule((r) => {
    const { child, stage, at } = r.vars({ run: TestOutcomeRun }).run;

    return r.atom(TestOutcomeRun, { at, child, stage }).project({ at: r.max(at), child, stage });
  });

  const TestRunInForce = g.derivedRelation("TestRunInForce", (r) => {
    const source = runsInForce.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { at: row.at, child: row.child, stage: row.stage })
      .project({ at: row.at, child: row.child, stage: row.stage });
  });

  /**
   * Each final sitting beside its run in force, as the instants each was stamped at: the sitting's
   * one clock, so a run in the call that made it final shares that call's instant (grizzle's "One
   * instant per scope key per call"), an earlier run's is below it and a later one's above it.
   * "Final at its run" holds them equal: the write that makes a sitting final runs its outcome
   * processing after every attempt's response processing it completes ("It happens after any (item
   * level) response processing triggered by the submission", ASI Table 5.102), so its outcomes are
   * the final ones, and no run follows it.
   */
  const FinalRun = g.derivedRelation("FinalRun", (r) => {
    const { child, stage, at: final } = r.vars({ finalSitting: SittingFinal }).finalSitting;
    const { at: run } = r.vars({ finalRun: runsInForce.bind({}) }).finalRun;

    return r
      .atom(SittingFinal, { at: final, child, stage })
      .atom(runsInForce.bind({}), { at: run, child, stage })
      .project({ child, final: final, run: run, stage });
  });

  const relations = [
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
      g.inclusion(
        "SittingFinal_child_stage_in_SettledSitting_child_stage",
        g.hidden,
        g.on(SittingFinal, (x) => [x.child, x.stage]),
        g.on(SettledSitting, (x) => [x.child, x.stage]),
      ),
    ),
    named(
      "Unfinal ended",
      g.inclusion(
        "SettledSitting_child_stage_in_SittingFinal_child_stage",
        g.hidden,
        g.on(SettledSitting, (x) => [x.child, x.stage]),
        g.on(SittingFinal, (x) => [x.child, x.stage]),
      ),
    ),
    named(
      "Unended sitting key",
      g.key(
        "UnendedSitting_child_package_path_key",
        g.hidden,
        g.on(UnendedSitting, (x) => [x.child, x.package, x.path]),
      ),
    ),
    named(
      "Final at its run",
      g.tupleConstraint("Final_at_its_run", g.hidden, FinalRun, (f) => g.eq(f.run, f.final)),
    ),
  ] as const;

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    pendingApplications,
    unprocessedAttempts,
    ItemSessionStatusRules,
    runsInForce,
  ];

  return { declarations, laws, relations } as const;
};
