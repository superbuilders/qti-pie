/**
 * The drivers of the sitting moves no grade precedes (`#ledger/sitting-programs.schema.ts`): an
 * entry ({@link enterTest}), a suspension ({@link suspendTest}) and a beacon ({@link beaconTest}),
 * each around the application's own write, which binds its guard and composes its own facts. Each
 * reads what the move did off the read-back its transition proves it by, required in the write's
 * outcome's type, so no application answers a move that wrote nothing as one that committed
 * (`#ledger/grading/shell.ts` committedOf): every row a move writes is gated on the state it acts
 * on, a sitting suspended or untaken for an entry, an open candidate session for a suspension and a
 * beacon, so a move that lost that state to a concurrent move commits, writes nothing and reads
 * back nothing, and its driver answers it closed. A move has no grade, so it has no stale arm: its
 * write's failure is the caller's.
 *
 * @module
 */
import { Effect } from "effect";
import type { Moved } from "#ledger/grading/end.ts";
import { closed, committedOf } from "#ledger/grading/shell.ts";
import type { Closed, Committed } from "#ledger/grading/shell.ts";

/**
 * A row of a suspension's read-back `suspended`: the candidate session the call suspended.
 */
export interface SuspendedVisit {
  readonly k: bigint;
  readonly stage: bigint;
}

/**
 * What an application's suspension write answers: at least its read-back `suspended`.
 */
export interface VisitSuspended {
  readonly suspended: readonly SuspendedVisit[];
}

/**
 * A row of a beacon's read-back `presence`: the presence window the sign put, half-open, in
 * microseconds on the database's clock.
 */
export interface PresenceWindow {
  readonly end: bigint;
  readonly stage: bigint;
  readonly start: bigint;
}

/**
 * What an application's beacon write answers: at least its read-backs `presence`, the window the
 * sign put, and `standing`, its sitting's standing after it (`#ledger/sittings.schema.ts`
 * SittingStanding).
 */
export interface PresenceSigned {
  readonly presence: readonly PresenceWindow[];
  readonly standing: readonly { readonly standing: string }[];
}

/**
 * A beacon whose sitting's candidate session is open and whose reading its latest window already
 * reaches (`_tag: "reached"`): a call that read the database's clock before a later sign committed
 * adds nothing, so the windows are the signs' in the order they commit. The candidate is there;
 * nothing was written.
 */
export interface Reached {
  readonly _tag: "reached";
}

/**
 * The reached arm.
 */
const reached: Reached = { _tag: "reached" };

/**
 * An entry, a start or a resumption (`enterTest`, or a page's show of a suspended sitting): the
 * application's write, read by its read-back `moved`, the moment the entry added. A resumption into
 * a part whose time ran out presents nothing and still opens the candidate session, so the member
 * presented (`entered`) proves no entry: its moment does. An entry that lost to a concurrent entry,
 * its sitting open by then, writes nothing, its sign of presence among it, and answers closed.
 *
 * @param write - The application's entry write, answering at least `moved`.
 * @returns The committed entry, its one moment beside the write's outcome; or the closed arm.
 */
export const enterTest = <Outcome extends Moved, W, R>(write: Effect.Effect<Outcome, W, R>) =>
  Effect.flatMap(write, (outcome) => committedOf(outcome, outcome.moved));

/**
 * A suspension (`suspendTest`): the application's write, read by its read-back `suspended`, the
 * candidate session it suspended. A suspension that lost to a concurrent suspension or to the end
 * of the sitting's last part writes nothing and answers closed.
 *
 * @param write - The application's suspension write, answering at least `suspended`.
 * @returns The committed suspension, its one row beside the write's outcome; or the closed arm.
 */
export const suspendTest = <Outcome extends VisitSuspended, W, R>(
  write: Effect.Effect<Outcome, W, R>,
) => Effect.flatMap(write, (outcome) => committedOf(outcome, outcome.suspended));

/**
 * A beacon (`beaconTest`): the application's write, read by its read-backs. The window it put is
 * committed; with none, the sitting's standing after it decides: an open candidate session is a
 * sign its latest window already reached ({@link Reached}), anything else, suspended, ended or
 * never entered, closed. A beacon's every row is gated on its sitting's open candidate session, so
 * a beacon after a suspension or an end writes nothing.
 *
 * @param write - The application's beacon write, answering at least `presence` and `standing`.
 * @returns The committed beacon, its window beside the write's outcome; the reached arm; or the
 *   closed arm.
 */
export const beaconTest = <Outcome extends PresenceSigned, W, R>(
  write: Effect.Effect<Outcome, W, R>,
): Effect.Effect<Committed<Outcome["presence"][number], Outcome> | Reached | Closed, W, R> =>
  Effect.flatMap(write, (outcome) =>
    Effect.map(committedOf(outcome, outcome.presence), (signed) =>
      signed._tag === "committed"
        ? signed
        : outcome.standing.some(({ standing }) => standing === "open")
          ? reached
          : closed,
    ),
  );
