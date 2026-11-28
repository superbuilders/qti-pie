/**
 * Each item session of a sitting at its latest attempt, as it stands, with every value it holds, by
 * its shape (`#ledger/served-values.ts` `AttemptRows`), its credit and its marks: what a review of
 * the sitting shows of each of its questions, `#ledger/served-values.ts` `recordOfRows` and
 * `judgedOfRows` reading it into the record after the attempt and what the database judged of it.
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
 * - **Its values**: each single as it stands, response processing's value or, where an
 *   external-scored outcome is asserted, its latest assertion's (`OutcomeInForceSingle`), and each
 *   multiple, ordered and record value as its snapshot holds it, a value of those cardinalities
 *   being never asserted; each value a cell (`QtiValue`).
 * - **`credit`**: its credit (`AttemptCredit`, the owner's rule), none while its score is pending or
 *   where its scores say none.
 * - **`marks`**: the database's marks on its responses' parts, `#ledger/mark-reads.ts` `markReadsOf`,
 *   bound to its sitting, one evaluation of `attemptMarksOf` for the statement.
 *
 * The latest attempt is the one derivation every reader of it shares, the Delivery level's
 * `LatestAttempt`, the marks' own among them.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { markReadsOf } from "#ledger/mark-reads.ts";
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
  "bigint",
  unknown,
  g.Facts,
  unknown
>;

/**
 * An item session's place as a parent row carries it.
 */
type NaturalTerm = g.Term<
  g.NaturalDomain,
  unknown,
  g.InputOrigin,
  "bigint",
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
  "bigint",
  unknown,
  g.Facts,
  unknown
>;

/**
 * An attempt's key as a parent row carries it: its item session's and its instant.
 */
type AttemptKey = Readonly<{
  at: InstantTerm;
  child: TextTerm;
  n: NaturalTerm;
  package: TextTerm;
  path: TextTerm;
}>;

/**
 * An attempt's key with its sitting's stage, as the attempt's row carries it to its marks.
 */
type MarkedKey = AttemptKey & Readonly<{ stage: SittingKeyTerm }>;

/**
 * An attempt's key alone, out of a row that carries it.
 *
 * @param key The row.
 * @returns Its child, item, place and instant.
 */
const keyOf = (key: AttemptKey) => ({
  at: key.at,
  child: key.child,
  n: key.n,
  package: key.package,
  path: key.path,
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
    AttemptCredit,
    ItemSession,
    LatestAttempt,
    OutcomeInForceSingle,
    ProcessedAttempt,
    SnapshotMultiple,
    SnapshotOrdered,
    SnapshotRecord,
  } = delivery.relations;
  const marks = markReadsOf(delivery);

  const singlesOf = (attempt: AttemptKey) =>
    g.query(delivery).rule((r) => {
      const { value, variable } = g.v(OutcomeInForceSingle, "value");

      return r
        .match(OutcomeInForceSingle, { ...keyOf(attempt), value, variable })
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

  const sittingAt = g.query(delivery).rule((r) => {
    const child = r.param("child", ItemSession.fields.child);
    const stage = r.param("stage", ItemSession.fields.stage);

    return r.match(ItemSession, { child, stage }).find({ child, stage });
  });

  const marksOf = (attempt: MarkedKey) =>
    g.query(delivery).rule((r) => {
      const read = marks.bind({
        sittings: sittingAt.bind({ child: attempt.child, stage: attempt.stage }),
      });
      const { copies, mark, place, value, variable } = g.v(read, "mark");

      return r
        .match(read, { ...keyOf(attempt), copies, mark, place, value, variable })
        .find({ copies, mark, place, value, variable });
    });

  const attempt = {
    credit: creditOf,
    marks: marksOf,
    multiple: multiplesOf,
    ordered: orderedsOf,
    processed: processedOf,
    record: recordsOf,
    single: singlesOf,
  } as const;

  return {
    attempt,
    sitting: (sitting: SittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { at, child, n, package: pkg, path, stage } = g.v(LatestAttempt, "latest");

          return r
            .match(LatestAttempt, { at, child, n, package: pkg, path, stage })
            .where(r.eq(child, sitting.child), r.eq(stage, sitting.stage))
            .find({ at, child, n, package: pkg, path, stage });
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
