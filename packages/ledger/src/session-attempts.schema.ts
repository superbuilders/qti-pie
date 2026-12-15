/**
 * An item session's attempts as QTI counts them, derived and never written, at the Delivery level
 * over the ledger: which attempts the built-in `numAttempts` counts, and which adaptive item
 * sessions are complete. Whether a session takes another attempt reads these two, under the control
 * it is delivered under (`#ledger/session-control.schema.ts`).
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
import * as g from "@bjornpagen/grizzle/schema";
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { QtiValue } from "#ledger/scalars.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The responses an End Attempt binds whose `count-attempt` is false, by their item's package and
 * document and the response's identifier: the item's `qti-end-attempt-interaction` binds it
 * (`response-identifier`, Table 5.45.1, pantry's `Interaction`) and its `count-attempt` spells
 * false (pantry's `UncountingEndAttempt`, a row only there, xs:boolean's `false` or `0` read by
 * the extractor). An attempt that holds such a response `true` is one the candidate ended through
 * that button, which `numAttempts` does not count; grading reads this query beside the attempt it
 * is given, and {@link countedAttemptsOf} beside the stored ones.
 *
 * @param queryName - The query's name.
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const uncountingResponsesOf = (
  queryName: string,
  ledger: SessionsLevel<string, AnyLearnerBinding>,
) => {
  const { Interaction, UncountingEndAttempt } = ledger.relations;

  return g.query(queryName, ledger.layer).rule((r) => {
    const {
      package: pkg,
      path,
      start,
      responseIdentifier,
    } = r.vars({ endAttempt: Interaction }).endAttempt;

    return r
      .atom(UncountingEndAttempt, { package: pkg, path, start })
      .atom(Interaction, { package: pkg, path, responseIdentifier, start })
      .project({ identifier: responseIdentifier, package: pkg, path });
  });
};

/**
 * Each stored attempt the built-in `numAttempts` counts, as a plain query: every attempt but one
 * the candidate ended through an End Attempt whose `count-attempt` is false ({@link
 * uncountingResponsesOf}).
 *
 * @param queryName - The query's name, which prefixes the names of the queries it reads.
 * @param ledger - The ledger level.
 * @returns The query (`query`), and it with every query it reads (`declarations`).
 */
export const countedAttemptsOf = (
  queryName: string,
  ledger: SessionsLevel<string, AnyLearnerBinding>,
) => {
  const { ResponseSnapshot, SnapshotSingle } = ledger.relations;
  const uncountingQuery = uncountingResponsesOf(`${queryName}Uncounting`, ledger);
  const uncountingResponses = uncountingQuery.bind({});

  const uncountedAttempts = g.query(`${queryName}Uncounted`, ledger.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ uncounted: ResponseSnapshot }).uncounted;
    const { identifier } = r.vars({ uncounting: uncountingResponses }).uncounting;

    return r
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .atom(uncountingResponses, { identifier, package: pkg, path })
      .atom(SnapshotSingle, {
        at,
        child,
        package: pkg,
        path,
        stage,
        value: QtiValue.make.boolean({ value: g.bool.of(true) }),
        variable: identifier,
      })
      .project({ at, child, package: pkg, path, stage });
  });

  const query = g.query(queryName, ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ counted: ResponseSnapshot }).counted;

    return r
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .select(r.antijoin(uncountedAttempts.bind({}), { at, child, package: pkg, path, stage }))
      .project({ at, child, package: pkg, path, stage });
  });
  const declarations: ReadonlyArray<Declaration> = [uncountingQuery, uncountedAttempts, query];

  return { declarations, query } as const;
};

/**
 * Each item session of an adaptive item one of whose attempts' response processing set
 * `completionStatus` to `completed` (the ledger's `ProcessedAttempt`), as a plain query.
 *
 * @param queryName - The query's name.
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const completedSessionsOf = (
  queryName: string,
  ledger: SessionsLevel<string, AnyLearnerBinding>,
) => {
  const { ItemMode, ProcessedAttempt } = ledger.relations;

  return g.query(queryName, ledger.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
    } = r.vars({ completing: ProcessedAttempt }).completing;

    return r
      .atom(ProcessedAttempt, { child, completionStatus: "completed", package: pkg, path, stage })
      .atom(ItemMode, { adaptive: true, package: pkg, path })
      .project({ child, package: pkg, path, stage });
  });
};

/**
 * The Delivery level's relations of an item session's attempts over the ledger `ledger`, for the
 * level to spread.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations, and every query built here (`declarations`).
 */
export const sessionAttemptsOf = (ledger: SessionsLevel<string, AnyLearnerBinding>) => {
  /**
   * Each attempt the built-in `numAttempts` counts: every attempt but those ended through a hint
   * that counts none.
   */
  const countedAttempts = countedAttemptsOf("countedAttempts", ledger);
  const CountedAttempt = g.derivedRelation("CountedAttempt", (r) => {
    const source = countedAttempts.query.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, {
        at: row.at,
        child: row.child,
        package: row.package,
        path: row.path,
        stage: row.stage,
      })
      .project({
        at: row.at,
        child: row.child,
        package: row.package,
        path: row.path,
        stage: row.stage,
      });
  });

  /**
   * Each item session of an adaptive item one of whose attempts' response processing set
   * `completionStatus` to `completed` (the ledger's `ProcessedAttempt`).
   */
  const completedSessions = completedSessionsOf("completedSessions", ledger);
  const CompletedSession = g.derivedRelation("CompletedSession", (r) => {
    const source = completedSessions.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    ...countedAttempts.declarations,
    completedSessions,
  ];

  return { declarations, relations: [CountedAttempt, CompletedSession] } as const;
};
