/**
 * The shell around the pure grader (D15): every effect a TypeScript grade needs, outside the
 * effect-free `@qti-pie/processing`. A graded write is one read, the pure grade of what it read,
 * and one write built only from the grade (G5 §3), each of an application's own served members,
 * which it binds to its own guard and composes with its own facts, so this module holds no Db and
 * no login: an application passes its read and its write, and the shell sequences them, once.
 *
 * Between the read and the write the state can move: a save can commit, an answer can be graded, a
 * CAT registration can end. The write's constraints refuse a grade made on a state that moved
 * ("Graded its latest save", L1; "Graded on its predecessor", L4; "Saved on its session's latest
 * attempt"; "Nothing after a registration's end", an engine's call whose registration ended after
 * the read), and the keys a CAT 1.0 step claims at what its read found free refuse the second of
 * two writes graded on one read. grizzle Next names the one constraint that refused (`R.Refused`),
 * and `#ledger/stale.ts` says which of them are stale. Next has no other moved-state failure:
 * writes run READ COMMITTED under a lock order proved free of deadlock, so v1's `transient` arm has
 * no counterpart. The shell answers {@link Stale}, its own arm of the driver's result, naming the
 * constraint that judged it, and never reads, grades or writes again: qti-pie retries nothing
 * (Bjorn's hard rule of 2026-11-21: only den and a queue's redelivery retry). The caller decides: a
 * den step retries through den, a live request is sent again by its client, and either reads the
 * moved state afresh.
 *
 * @module
 */
import type * as gRun from "@bjornpagen/grizzle/run";
import { Effect, Schema } from "effect";
import { isStaleConstraint } from "#ledger/stale.ts";

/**
 * Every failure a graded write's call can answer, whatever constraints its program can be refused
 * for: grizzle Next's `WriteError` of any constraint ids.
 */
export type WriteFailure = gRun.WriteError<gRun.RefusalKeys>;

/**
 * A graded write refused because the state moved under its grade, the arm every graded driver
 * answers it by (`_tag: "stale"`): `constraint`, the id of the constraint that refused it
 * (`constraint <schema>.<name>` or `key <schema>.<Relation>`), one `#ledger/stale.ts` names.
 * Nothing was written; the caller sends the call again, which reads the state afresh.
 */
export interface Stale {
  readonly _tag: "stale";
  readonly constraint: string;
}

/**
 * What an application's read of one row gives a graded write: `found`, the row, or `absent`, the
 * read found none. Each read that may find none says what its absence means (an item session no
 * longer open, a test with no adaptive section, a move that ends no part), and the write it feeds
 * decides what follows: an application decides it where it reads, never as an optional.
 */
export type Found<Rows> =
  | { readonly kind: "found"; readonly rows: Rows }
  | { readonly kind: "absent" };

/**
 * A read that found its row.
 *
 * @param rows - The row.
 * @returns What the read found.
 */
export const foundRow = <Rows>(rows: Rows): Found<Rows> => ({ kind: "found", rows });

/**
 * A read that found no row.
 */
export const absent: Found<never> = { kind: "absent" };

/**
 * A read of at most one row as a graded write takes it: its first row `found`, or `absent` where
 * it read none.
 *
 * @param rows - The read's rows.
 * @returns What the read found.
 */
export const foundFirst = <Rows>(rows: Iterable<Rows>): Found<Rows> => {
  for (const row of rows) {
    return foundRow(row);
  }

  return absent;
};

/**
 * A row of a snapshot write's read-back (`attempt` of `#ledger/grading/writes.schema.ts`
 * itemAnswerGradedOf, `snapshot` of `#ledger/sitting-programs.schema.ts` answerAttempt and
 * saveTestItem): the response snapshot the call added, by its instant and its item session.
 */
export interface WrittenSnapshot {
  readonly at: bigint;
  readonly path: string;
}

/**
 * The mark only {@link committedOf} gives a {@link Committed}, so no application builds one.
 */
const committedMark: unique symbol = Symbol("committed");

/**
 * A snapshot write that committed its snapshot (`_tag: "committed"`): exactly the one row its
 * read-back named (`snapshot`), never a list, and the application's outcome beside it. Only
 * {@link committedOf} makes one, from a read-back that holds a row, so an application's write whose
 * read-back is empty can never stand for a committed answer or save.
 */
export interface Committed<Row extends WrittenSnapshot, Outcome> {
  readonly _tag: "committed";
  readonly [committedMark]: true;
  readonly outcome: Outcome;
  readonly snapshot: Row;
}

/**
 * A write to an item session that took no other attempt by the time it wrote (`_tag: "closed"`),
 * or a read that found no open session: nothing was written. A session closes only by its last
 * attempt, so a fresh read of it answers closed too.
 */
export interface Closed {
  readonly _tag: "closed";
}

/**
 * The closed arm.
 */
export const closed: Closed = { _tag: "closed" };

/**
 * A snapshot write that read back more than one snapshot of its item session: each such write adds
 * at most one (its item session's, at its one stamp), so more is a defect of the write's program or
 * of the application's binding of it (two stages of one item in its `sittings`), never the
 * candidate's.
 */
class SnapshotsWritten extends Schema.TaggedError<SnapshotsWritten>()("SnapshotsWritten", {
  count: Schema.Number,
}) {}

/**
 * What a snapshot write did, by its read-back of the snapshot it added to its item session:
 * committed, with that one row, or closed, where it added none. A snapshot write's every row is
 * gated on its item session taking another attempt when it writes (`ItemSessionOpen`,
 * `responseTarget`), so a write that commits and adds no snapshot met no open item session: one a
 * concurrent attempt closed after the read, or one whose part or sitting ended since, as a read
 * then answers absent too. A write graded on a moved state while the session stayed open is
 * refused instead ("Graded on its predecessor", "Saved on its session's latest attempt") and
 * answered {@link Stale}. A read-back of more than one row dies ({@link SnapshotsWritten}).
 *
 * @param outcome - The application's outcome of the write.
 * @param readBack - The write's read-back of the snapshot it added to its item session.
 * @returns Committed, or closed.
 */
export const committedOf = <Row extends WrittenSnapshot, Outcome>(
  outcome: Outcome,
  readBack: readonly Row[],
): Effect.Effect<Committed<Row, Outcome> | Closed> => {
  const [written, ...more] = readBack;
  if (more.length > 0) {
    return Effect.die(new SnapshotsWritten({ count: readBack.length }));
  }

  return Effect.succeed(
    written === undefined
      ? closed
      : { _tag: "committed", [committedMark]: true, outcome, snapshot: written },
  );
};

/**
 * A write's failure as the stale arm, where it says its grade read a state that moved: a refusal by
 * a stale constraint (`#ledger/stale.ts`).
 *
 * @param failure - The write's failure.
 * @returns The arm, or none where the failure is no stale one.
 */
const staleOf = (failure: WriteFailure): Stale | undefined =>
  failure._tag === "Refused" && isStaleConstraint(failure.constraint)
    ? { _tag: "stale", constraint: failure.constraint }
    : undefined;

/**
 * Run a graded write once: read, grade the rows into the write's parameters, write; a stale
 * failure is answered as {@link Stale}, never retried.
 *
 * @param call - The application's read and its write, each a call of its own served members.
 * @param call.read - The read the grade reads, bound to the application's guard.
 * @param call.write - The write, given the parameters the grade built; its failure is the call's
 *   `WriteError`, the one failure the stale arm reads (a read's or a grade's failure is the
 *   caller's).
 * @param paramsOf - The grade of the rows into the write's parameters, the pure grader between
 *   the reads of the programs it compiles (each a call of the application's, failing as its calls
 *   do): a ledger `…ParamsOf`, the only builder of a graded write's parameters.
 * @returns The write's outcome, or the stale arm.
 */
export const gradedWrite = <Rows, Params, Outcome, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Rows, E, RR>;
    readonly write: (params: Params) => Effect.Effect<Outcome, W, WR>;
  },
  paramsOf: (rows: Rows) => Effect.Effect<Params, E, PR>,
): Effect.Effect<Outcome | Stale, E | W, RR | WR | PR> =>
  call.read.pipe(
    Effect.flatMap(paramsOf),
    Effect.flatMap((params) =>
      call.write(params).pipe(
        Effect.catchIf(
          (failure: W) => staleOf(failure) !== undefined,
          (failure) => {
            const stale = staleOf(failure);

            return stale === undefined ? Effect.fail(failure) : Effect.succeed(stale);
          },
        ),
      ),
    ),
  );
