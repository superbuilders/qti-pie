/**
 * A response snapshot's instant, stamped under its child's lock: the one stamp a snapshot write
 * gives every snapshot it adds and every fact and value of one, and the advance of the child's
 * clock to it.
 *
 * A snapshot write holds its child's lock (`#ledger/ledger.schema.ts` learnerUnit) for its whole
 * call, so it reads the clock its child's last committed snapshot write left (`SnapshotClock`), and
 * stamps `greatest(transaction_timestamp(), clock + 1 ms)` ({@link snapshotStampOf}), or
 * `transaction_timestamp()` for a child with no snapshot yet: an instant past every instant the
 * child's snapshots hold, so a child's snapshot instants increase strictly in the order their
 * writes commit. Two writes of one child, each graded on one read, never stamp one instant, and the
 * second always stamps after the first: on a session the first left open, the second's grade is
 * refused "Graded on its predecessor" (stale); on one it closed, the second adds no snapshot
 * (closed). The step is a millisecond because grizzle's one timestamp step is `plusMillis`. The
 * transaction's own timestamp alone is no such stamp: it is the instant the transaction began,
 * before it took the lock, so a write that began first and locked second stamped earlier, or the
 * same microsecond.
 *
 * Every insert of a snapshot or of a fact or value keyed by one projects its `at` from the stamp,
 * in the snapshot's own stratum, so each child holds exactly its snapshot's instant; the stratum
 * after it advances the clock to the stamp ({@link snapshotClockOf}), from the snapshots the call
 * added. "Snapshot instant" holds the clock to them: every snapshot's child has a clock, at or past
 * its instant.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import { learnerPinOf } from "#ledger/ledger.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";

/**
 * The stamp of a snapshot write of the session's learner: one row, the child and the instant every
 * snapshot the write adds holds, past the child's clock where it has one.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The Delivery level.
 * @returns The read, `snapshotStamp` (child, at).
 */
export const snapshotStampOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const pin = learnerPinOf(delivery.learner);
  const stamp = g
    .query("snapshotStamp", delivery.layer)
    .rule((r) => {
      const { bindings, child } = pin.of(r.vars({ clockedLearner: pin.mapping }).clockedLearner);
      const { at: clock } = r.vars({ clock: f.SnapshotClock }).clock;

      return r
        .atom(pin.mapping, bindings)
        .atom(f.SnapshotClock, { at: clock, child })
        .project({ at: g.greatest(g.transactionTimestamp, g.plusMillis(clock, 1n)), child });
    })
    .rule((r) => {
      const { bindings, child } = pin.of(
        r.vars({ unclockedLearner: pin.mapping }).unclockedLearner,
      );

      return r
        .atom(pin.mapping, bindings)
        .select(r.antijoin(f.SnapshotClock, { child }))
        .project({ at: g.transactionTimestamp, child });
    });

  return declaring(stamp, [stamp]);
});

/**
 * The advance of the child's snapshot clock to the instant a write stamped, from the snapshots it
 * added: one stratum after the snapshots, so it reads them as added. A write that added none
 * advances nothing.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The Delivery level.
 * @returns The transition, over no parameters.
 */
export const snapshotClockOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const advance = g.transition(delivery.layer).changes((u) => [
    u.put(f.SnapshotClock, (r) => {
      const { at, child } = r.vars({ stamped: g.added(f.ResponseSnapshot) }).stamped;

      return r.atom(g.added(f.ResponseSnapshot), { at, child }).project({ at, child });
    }),
  ]);

  return declaring(advance, []);
});
