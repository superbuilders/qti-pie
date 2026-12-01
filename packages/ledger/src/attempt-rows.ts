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
import * as g from "@bjornpagen/grizzle";
import { Effect, Option, Schema } from "effect";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import type { SittingKey } from "#ledger/keys.ts";

/**
 * A text field as a parent row carries it to the reads attached to it, an input of theirs: a read
 * that matches a relation's whole key at inputs holds at most one row of it, which an `"option"`
 * attachment needs proved.
 */
type TextTerm = g.Term<string, unknown, g.InputOrigin, "text", unknown, g.Facts, unknown>;

/**
 * A sitting's stage as a parent row carries it.
 */
type SittingKeyTerm = g.Term<
  g.DomainOf<typeof SittingKey>,
  unknown,
  g.InputOrigin,
  "int8",
  unknown,
  g.Facts,
  unknown
>;

/**
 * An instant as a parent row carries it.
 */
type InstantTerm = g.Term<
  g.InstantDomain,
  unknown,
  g.InputOrigin,
  "int8",
  unknown,
  g.Facts,
  unknown
>;

/**
 * An attempt's key as a parent row carries it: its item session's and its instant.
 */
export type AttemptKey = Readonly<{
  at: InstantTerm;
  child: TextTerm;
  package: TextTerm;
  path: TextTerm;
  stage: SittingKeyTerm;
}>;

/**
 * An item session's key as a parent row carries it.
 */
export type SessionTerms = Readonly<{
  child: TextTerm;
  package: TextTerm;
  path: TextTerm;
  stage: SittingKeyTerm;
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
 * Give the reads of an attempt's rows over the Delivery level: `attempt`, each a read to attach
 * under a row that carries an attempt's key and its sitting's stage, by its attachment's name (the
 * completion status its processing left, every value it holds as it stands by cardinality, its
 * credit and its marks), which every reader of an attempt's rows attaches as they stand; and
 * `sitting`, a read to attach under an application's read of a sitting, by the sitting's key its
 * parent row carries: each item session of it that has an attempt, by its key, at its latest
 * attempt, with those reads attached.
 *
 * @param delivery The Delivery level.
 * @returns `attempt`, the reads of one attempt's rows, and `sitting`, the sitting's attempts, an
 *   `"array"` attachment, each row's `single`, `multiple`, `ordered` and `record` its value rows,
 *   `processed` its completion status where its response processing has run (an `"option"`),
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
    ProcessedAttempt,
    SnapshotMultiple,
    SnapshotOrdered,
    SnapshotRecord,
    SnapshotSingle,
  } = delivery.relations;

  const singlesOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { value, variable } = g.v(SnapshotSingle, "value");

      return r
        .match(SnapshotSingle, { ...keyOf(attempt), value, variable })
        .find({ value, variable });
    });

  const multiplesOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { count, value, variable } = g.v(SnapshotMultiple, "value");

      return r
        .match(SnapshotMultiple, { ...keyOf(attempt), count, value, variable })
        .find({ count, value, variable });
    });

  const orderedsOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { place, value, variable } = g.v(SnapshotOrdered, "value");

      return r
        .match(SnapshotOrdered, { ...keyOf(attempt), place, value, variable })
        .find({ place, value, variable });
    });

  const recordsOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { field, value, variable } = g.v(SnapshotRecord, "value");

      return r
        .match(SnapshotRecord, { ...keyOf(attempt), field, value, variable })
        .find({ field, value, variable });
    });

  const processedOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { completionStatus } = g.v(ProcessedAttempt, "processed");

      return r
        .match(ProcessedAttempt, { ...keyOf(attempt), completionStatus })
        .find({ completionStatus });
    });

  const creditOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { earned, kind, maximum } = g.v(AttemptCredit, "credit");

      return r
        .match(AttemptCredit, { ...keyOf(attempt), earned, kind, maximum })
        .find({ earned, kind, maximum });
    });

  const marksOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { copies, mark, place, value, variable } = g.v(AttemptMark, "mark");

      return r
        .match(AttemptMark, { ...keyOf(attempt), copies, mark, place, value, variable })
        .find({ copies, mark, place, value, variable });
    });

  const unscoredOf = (attempt: AttemptKey) =>
    g
      .query(delivery)
      .rule((r) =>
        r.match(AttemptUnscored, keyOf(attempt)).find({ unscored: g.Type.literal(g.bool, true) }),
      );

  const demandsOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { operator } = g.v(ApplicationDemand, "demand");

      return r.match(ApplicationDemand, { ...keyOf(attempt), operator }).find({ operator });
    });

  const repliesOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { operator } = g.v(OperatorEvaluation, "reply");

      return r.match(OperatorEvaluation, { ...keyOf(attempt), operator }).find({ operator });
    });

  const declinesOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { operator, reason } = g.v(OperatorDecline, "decline");

      return r
        .match(OperatorDecline, { ...keyOf(attempt), operator, reason })
        .find({ operator, reason });
    });

  const attempt = {
    credit: creditOf,
    declines: declinesOf,
    demands: demandsOf,
    marks: marksOf,
    multiple: multiplesOf,
    ordered: orderedsOf,
    processed: processedOf,
    record: recordsOf,
    replies: repliesOf,
    single: singlesOf,
    unscored: unscoredOf,
  } as const;

  return {
    attempt,
    evaluations: (sitting: SittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "evaluated");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
            .find({ at, child, package: pkg, path, stage });
        })
        .attach("processed", attempt.processed, "option")
        .attach("unscored", attempt.unscored, "array")
        .attach("demands", attempt.demands, "array")
        .attach("replies", attempt.replies, "array")
        .attach("declines", attempt.declines, "array"),
    session: (session: SessionTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "latest");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .where(
              r.eq(child, session.child),
              r.eq(stage, session.stage),
              r.eq(pkg, session.package),
              r.eq(path, session.path),
            )
            .find({ at, child, package: pkg, path, stage });
        })
        .attach("processed", attempt.processed, "option")
        .attach("single", attempt.single, "array")
        .attach("multiple", attempt.multiple, "array")
        .attach("ordered", attempt.ordered, "array")
        .attach("record", attempt.record, "array")
        .attach("credit", attempt.credit, "array")
        .attach("marks", attempt.marks, "array"),
    sitting: (sitting: SittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { at, child, package: pkg, path, stage } = g.v(LatestAttempt, "latest");

          return r
            .match(LatestAttempt, { at, child, package: pkg, path, stage })
            .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
            .find({ at, child, package: pkg, path, stage });
        })
        .attach("processed", attempt.processed, "option")
        .attach("single", attempt.single, "array")
        .attach("multiple", attempt.multiple, "array")
        .attach("ordered", attempt.ordered, "array")
        .attach("record", attempt.record, "array")
        .attach("credit", attempt.credit, "array")
        .attach("marks", attempt.marks, "array"),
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
  readonly processed: Option.Option<unknown>;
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

  if (Option.isSome(row.processed)) {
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
