/**
 * Each item session of a sitting at its latest attempt, as it stands, with every value it holds, by
 * its shape (`#ledger/value-cells.ts` `ValueRows`), its credit and its marks: what a review of the
 * sitting shows of each of its questions, `#ledger/served-item.ts` `recordAfterOf` and `judgedOf`
 * reading it into the record after the attempt and what the database judged of it.
 * An application attaches it under its own read of the sitting, so every member's attempt is part
 * of that read's one statement.
 *
 * - **The attempts**: each item session of the sitting at its latest attempt, processed or not (the
 *   Delivery level's `LatestAttempt`), by its key.
 * - **`processed`**: the completion status its response processing left (`ProcessedAttempt`), none
 *   while it is pending response processing (Results Reporting, Table 2.7.7,
 *   `pendingResponseProcessing`: "the item variables represent the values of the response variables
 *   after submission but before response processing has taken place"), such as an essay waiting for
 *   a person's value.
 * - **Its values**: each value as its snapshot holds it, by cardinality, each a cell (`QtiValue`):
 *   the responses it graded and the outcomes its grade wrote.
 * - **`credit`**: its credit (`AttemptCredit`, the owner's rule, written by its grade), none while
 *   its score is pending or where its scores say none.
 * - **`marks`**: its grade's marks on its responses' parts (`AttemptMark`). The latest attempt is the
 *   one derivation every reader of it shares, the Delivery level's `LatestAttempt`.
 * - **Its evaluation** (`evaluations`, a read of its own beside `sitting`): `unscored`
 *   (`AttemptUnscored`, a row where its grade found it unscored), the applications it `demands` and
 *   the `replies` and `declines` recorded of them, which {@link evaluationOf} reads as an
 *   {@link AttemptEvaluation}, as a delivery shows it.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { Effect, Schema } from "effect";
import { AttemptProcessing } from "#ledger/ledger.ts";
import type { AttemptProcessingValue } from "#ledger/ledger.ts";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import type { LearnerId, SittingKey } from "#ledger/keys.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.ts";

/**
 * An attempt's key as a parent row carries it: its item session's and its instant.
 */
export type AttemptKey = Readonly<{
  at: g.TermOf<typeof g.instant, unknown, g.InputOrigin>;
  child: g.TermOf<typeof LearnerId, unknown, g.InputOrigin>;
  package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
  path: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
  stage: g.TermOf<typeof SittingKey, unknown, g.InputOrigin>;
}>;

/**
 * An item session's key as a parent row carries it.
 */
export type SessionTerms = Readonly<{
  child: g.TermOf<typeof LearnerId, unknown, g.InputOrigin>;
  package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
  path: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
  stage: g.TermOf<typeof SittingKey, unknown, g.InputOrigin>;
}>;

/**
 * An attempt's key alone, out of a row that carries it.
 *
 * @param key The row.
 * @returns Its child, sitting, item and instant.
 */
const keyOf = (key: AttemptKey) => ({
  at: key.at,
  child: key.child,
  package: key.package,
  path: key.path,
  stage: key.stage,
});

/**
 * Where each attempt's response processing stands (`AttemptProcessing`, `#ledger/ledger.ts`), one
 * row an attempt, by its key, its two rules apart by a negation: `pending` where no
 * `ProcessedAttempt` holds the attempt's key, `processed` with its completion status where one
 * does. A read of an attempt matches it at the attempt's key and puts `state` in its head, so no
 * attempt's processing is a maybe.
 *
 * @param delivery The Delivery level.
 * @returns The read, its fields the attempt's key and `state`.
 */
export const processingOf = (queryName: string, delivery: DeliveryLevel) => {
  const { ProcessedAttempt, ResponseSnapshot } = delivery.relations;

  return g
    .query(queryName, delivery)
    .rule((r) => {
      const { at, child, package: pkg, path, stage } = r.vars({ pendingAttempt: ResponseSnapshot }).pendingAttempt;

      return r
        .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .select(r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }))
        .project({
          at,
          child,
          package: pkg,
          path,
          stage,
          state: AttemptProcessing.make("pending", {}),
        });
    })
    .rule((r) => {
      const {
        at,
        child,
        completionStatus,
        package: pkg,
        path,
        stage,
      } = r.vars({ processedAttempt: ProcessedAttempt }).processedAttempt;

      return r
        .atom(ProcessedAttempt, { at, child, completionStatus, package: pkg, path, stage })
        .project({
          at,
          child,
          package: pkg,
          path,
          stage,
          state: AttemptProcessing.make("processed", { completionStatus }),
        });
    });
};

/**
 * Give the reads of an attempt's rows over the Delivery level: `attempt`, each a read to attach
 * under a row that carries an attempt's key and its sitting's stage, by its attachment's name (the
 * every value it holds as it stands by cardinality, its
 * credit and its marks), which every reader of an attempt's rows attaches as they stand; and
 * `sitting`, a read to attach under an application's read of a sitting, by the sitting's key its
 * parent row carries: each item session of it that has an attempt, by its key, at its latest
 * attempt, with those reads attached.
 *
 * @param delivery The Delivery level.
 * @returns `attempt`, the reads of one attempt's rows, and `sitting`, the sitting's attempts, an
 *   `"array"` attachment, each row's `single`, `multiple`, `ordered` and `record` its value rows,
 *   `processing` where its response processing stands ({@link processingOf}, in the head),
 *   `credit` its credit and `marks` its mark rows.
 */
export const attemptRowsOf = (delivery: DeliveryLevel) => {
  const {
    ApplicationDemand,
    AttemptCredit,
    AttemptMark,
    AttemptUnscored,
    LatestAttempt,
    OperatorDecline,
    OperatorEvaluation,
    SnapshotMultiple,
    SnapshotOrdered,
    SnapshotRecord,
    SnapshotSingle,
  } = delivery.relations;

  const singlesOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { value, variable } = r.vars({ value: SnapshotSingle }).value;

      return r
        .atom(SnapshotSingle, { ...keyOf(attempt), value, variable })
        .project({ value, variable });
    });

  const multiplesOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { count, value, variable } = r.vars({ value: SnapshotMultiple }).value;

      return r
        .atom(SnapshotMultiple, { ...keyOf(attempt), count, value, variable })
        .project({ count, value, variable });
    });

  const orderedsOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { place, value, variable } = r.vars({ value: SnapshotOrdered }).value;

      return r
        .atom(SnapshotOrdered, { ...keyOf(attempt), place, value, variable })
        .project({ place, value, variable });
    });

  const recordsOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { field, value, variable } = r.vars({ value: SnapshotRecord }).value;

      return r
        .atom(SnapshotRecord, { ...keyOf(attempt), field, value, variable })
        .project({ field, value, variable });
    });

  const creditOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { earned, kind, maximum } = r.vars({ credit: AttemptCredit }).credit;

      return r
        .atom(AttemptCredit, { ...keyOf(attempt), earned, kind, maximum })
        .project({ earned, kind, maximum });
    });

  const marksOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { copies, mark, place, value, variable } = r.vars({ mark: AttemptMark }).mark;

      return r
        .atom(AttemptMark, { ...keyOf(attempt), copies, mark, place, value, variable })
        .project({ copies, mark, place, value, variable });
    });

  const unscoredOf = (attempt: AttemptKey) =>
    g
      .query(__v1_query_name__awaits_query_name(), delivery)
      .rule((r) =>
        r.atom(AttemptUnscored, keyOf(attempt)).project({ unscored: g.bool.of(true) }),
      );

  const demandsOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { operator } = r.vars({ demand: ApplicationDemand }).demand;

      return r.atom(ApplicationDemand, { ...keyOf(attempt), operator }).project({ operator });
    });

  const repliesOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { operator } = r.vars({ reply: OperatorEvaluation }).reply;

      return r.atom(OperatorEvaluation, { ...keyOf(attempt), operator }).project({ operator });
    });

  const declinesOf = (attempt: AttemptKey) =>
    g.query(__v1_query_name__awaits_query_name(), delivery).rule((r) => {
      const { operator, reason } = r.vars({ decline: OperatorDecline }).decline;

      return r
        .atom(OperatorDecline, { ...keyOf(attempt), operator, reason })
        .project({ operator, reason });
    });

  const processing = processingOf("processing", delivery);

  const attempt = {
    credit: creditOf,
    declines: declinesOf,
    demands: demandsOf,
    marks: marksOf,
    multiple: multiplesOf,
    ordered: orderedsOf,
    record: recordsOf,
    replies: repliesOf,
    single: singlesOf,
    unscored: unscoredOf,
  } as const;

  return {
    attempt,
    evaluations: (sitting: SittingTerms) =>
      __v1_query_attach__awaits_nest_child_read(/* v1: g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "evaluated");
          const { state } = g.v(processing, "evaluatedProcessing");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .match(processing, { at, child, package: pkg, path, stage, state })
            .where(g.Logic.eq(child, sitting.child), g.Logic.eq(stage, sitting.stage))
            .find({ at, child, package: pkg, path, processing: state, stage });
        })
        .attach("unscored", attempt.unscored, "array")
        .attach("demands", attempt.demands, "array")
        .attach("replies", attempt.replies, "array")
        .attach("declines", attempt.declines, "array") */),
    session: (session: SessionTerms) =>
      __v1_query_attach__awaits_nest_child_read(/* v1: g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "latest");
          const { state } = g.v(processing, "latestProcessing");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .match(processing, { at, child, package: pkg, path, stage, state })
            .where(
              g.Logic.eq(child, session.child),
              g.Logic.eq(stage, session.stage),
              g.Logic.eq(pkg, session.package),
              g.Logic.eq(path, session.path),
            )
            .find({ at, child, package: pkg, path, processing: state, stage });
        })
        .attach("single", attempt.single, "array")
        .attach("multiple", attempt.multiple, "array")
        .attach("ordered", attempt.ordered, "array")
        .attach("record", attempt.record, "array")
        .attach("credit", attempt.credit, "array")
        .attach("marks", attempt.marks, "array") */),
    sitting: (sitting: SittingTerms) =>
      __v1_query_attach__awaits_nest_child_read(/* v1: g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "latest");
          const { state } = g.v(processing, "latestProcessing");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .match(processing, { at, child, package: pkg, path, stage, state })
            .where(g.Logic.eq(child, sitting.child), g.Logic.eq(stage, sitting.stage))
            .find({ at, child, package: pkg, path, processing: state, stage });
        })
        .attach("single", attempt.single, "array")
        .attach("multiple", attempt.multiple, "array")
        .attach("ordered", attempt.ordered, "array")
        .attach("record", attempt.record, "array")
        .attach("credit", attempt.credit, "array")
        .attach("marks", attempt.marks, "array") */),
  } as const;
};

/**
 * A draw of an essay's evaluation: an application of a recorded operator (`rubric-score`) the
 * attempt's grade demanded, by its attempt's item document and instant and its place, pantry's
 * `start`.
 */
export interface Draw {
  readonly at: bigint;
  readonly operator: bigint;
  readonly path: string;
}

/**
 * A draw every request of which declined, with why.
 */
export interface DrawDecline extends Draw {
  readonly reason: string;
}

/**
 * Where an attempt's evaluation stands: `pending` while a draw has neither a reply nor a decline
 * (never with none left: the completion that records a draw's last answer grades the attempt in the
 * same write); `scored`, its grade done; `unscored`, every draw it reached declined, no points and
 * never a default 0 (`AttemptUnscored`, processing's verdict).
 */
export type AttemptEvaluation =
  | { readonly _tag: "pending"; readonly remaining: readonly [Draw, ...Draw[]] }
  | { readonly _tag: "scored" }
  | { readonly _tag: "unscored"; readonly declines: readonly DrawDecline[] };

/**
 * An attempt's rows as they stand with an evaluation, a defect where its rows break the ledger's
 * laws: an unprocessed attempt with no draw open.
 */
export class EvaluationDefect extends Schema.TaggedError<EvaluationDefect>()("EvaluationDefect", {
  path: Schema.String,
}) {}

/**
 * Where an attempt's evaluation stands, from its rows (`unscored`, `processed`, `demands`,
 * `replies`, `declines`).
 *
 * @param row - The attempt's rows.
 * @returns Its evaluation; an unprocessed attempt with no open draw dies, a defect.
 */
export const evaluationOf = (row: {
  readonly at: bigint;
  readonly declines: readonly { readonly operator: bigint; readonly reason: string }[];
  readonly demands: readonly { readonly operator: bigint }[];
  readonly path: string;
  readonly processing: AttemptProcessingValue;
  readonly replies: readonly { readonly operator: bigint }[];
  readonly unscored: readonly unknown[];
}): Effect.Effect<AttemptEvaluation> => {
  const draw = (operator: bigint): Draw => ({ at: row.at, operator, path: row.path });
  if (row.unscored.length > 0) {
    return Effect.succeed({
      _tag: "unscored",
      declines: row.declines.map(({ operator, reason }) => ({ ...draw(operator), reason })),
    });
  }

  if (row.processing.tag === "processed") {
    return Effect.succeed({ _tag: "scored" });
  }

  const resolved = new Set([
    ...row.replies.map(({ operator }) => operator),
    ...row.declines.map(({ operator }) => operator),
  ]);
  const [first, ...rest] = row.demands
    .filter(({ operator }) => !resolved.has(operator))
    .map(({ operator }) => draw(operator));

  return first === undefined
    ? Effect.die(new EvaluationDefect({ path: row.path }))
    : Effect.succeed({ _tag: "pending", remaining: [first, ...rest] });
};
