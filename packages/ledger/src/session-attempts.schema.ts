import * as g from "@bjornpagen/grizzle/schema"
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { QtiValue } from "#ledger/scalars.schema.ts"

/**
 * The responses an End Attempt binds whose `count-attempt` is false, by their item's package and
 * document and the response's identifier: the item's `qti-end-attempt-interaction` binds it
 * (`response-identifier`, Table 5.45.1, pantry's `Interaction`) and its `count-attempt` spells
 * false (pantry's `UncountingEndAttempt`, a row only there, xs:boolean's `false` or `0` read by
 * the extractor). An attempt that holds such a response `true` is one the candidate ended through
 * that button, which `numAttempts` does not count; grading reads this query beside the attempt it
 * is given, and {@link countedAttemptsOf} beside the stored ones.
 *
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const uncountingResponsesOf = (queryName: string, ledger: SessionsLevel<string>) => {
  const { Interaction, UncountingEndAttempt } = ledger.relations;

  return g.query(queryName, ledger.layer).rule((r) => {
    const { package: pkg, path, start, responseIdentifier } = r.vars({ endAttempt: Interaction }).endAttempt;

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
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const countedAttemptsOf = (ledger: SessionsLevel<string>) => {
  const { ResponseSnapshot, SnapshotSingle } = ledger.relations;
  const uncountingResponses = uncountingResponsesOf("uncountingResponses", ledger);

  const uncountedAttempts = g.query("uncountedAttempts", ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ uncounted: ResponseSnapshot }).uncounted;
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
        value: QtiValue.make("boolean", { value: true }),
        variable: identifier,
      })
      .project({ at, child, package: pkg, path, stage });
  });

  return g.query(__v1_query_name__awaits_query_name(), ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ counted: ResponseSnapshot }).counted;

    return r
      .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .select(r.antijoin(uncountedAttempts.bind({}), { at, child, package: pkg, path, stage }))
      .project({ at, child, package: pkg, path, stage });
  });
};

/**
 * Each item session of an adaptive item one of whose attempts' response processing set
 * `completionStatus` to `completed` (the ledger's `ProcessedAttempt`), as a plain query.
 *
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const completedSessionsOf = (ledger: SessionsLevel<string>) => {
  const { ItemMode, ProcessedAttempt } = ledger.relations;

  return g.query(__v1_query_name__awaits_query_name(), ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage } = r.vars({ completing: ProcessedAttempt }).completing;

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
 * @returns The derived relations.
 */
export const sessionAttemptsOf = (ledger: SessionsLevel<string>) => {
  /**
   * Each attempt the built-in `numAttempts` counts: every attempt but those ended through a hint
   * that counts none.
   */
  const CountedAttempt = __v1_g_derived__awaits_derivedRelation_by_name(/* v1: g.derived("CountedAttempt", countedAttemptsOf(ledger)) */);

  /**
   * Each item session of an adaptive item one of whose attempts' response processing set
   * `completionStatus` to `completed` (the ledger's `ProcessedAttempt`).
   */
  const CompletedSession = __v1_g_derived__awaits_derivedRelation_by_name(/* v1: g.derived("CompletedSession", completedSessionsOf(ledger)) */);

  return [CountedAttempt, CompletedSession] as const;
};
