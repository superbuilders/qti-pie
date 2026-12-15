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
 * The mark only {@link committedOf} and {@link endsCommittedOf} give a {@link Committed}, so no
 * application builds one.
 */
const committedMark: unique symbol = Symbol("committed");

/**
 * A write that committed what its transition writes (`_tag: "committed"`): exactly what its
 * read-back named (`written`: the one row of a snapshot, a presentation, an entry or a suspension,
 * or every part an end ended, never none), and the application's outcome beside it. Only
 * {@link committedOf} and {@link endsCommittedOf} make one, from a read-back that holds a row, so a
 * write whose read-back is empty can never stand for a committed one.
 */
export interface Committed<Written, Outcome> {
  readonly _tag: "committed";
  readonly [committedMark]: true;
  readonly outcome: Outcome;
  readonly written: Written;
}

/**
 * A write that met no state its transition acts on by the time it wrote (`_tag: "closed"`), or a
 * read that found none: nothing was written. Each driver says what it acts on: an item session
 * taking another attempt (an answer, a save), an open candidate session (a presentation, a
 * suspension, a beacon), a suspended or untaken sitting (an entry), a part not yet ended (an end).
 * Every row such a write adds is gated on that state, so a write that commits and reads back
 * nothing met it gone: a concurrent write closed it after the read, and a fresh read answers the
 * same.
 */
export interface Closed {
  readonly _tag: "closed";
}

/**
 * The closed arm.
 */
export const closed: Closed = { _tag: "closed" };

/**
 * A read-back of more than one row where its transition adds at most one per call: a snapshot
 * write's of its item session (its one stamp), a presentation's, an entry's or a suspension's of
 * its sitting (the call's one moment). More is a defect of the write's program or of the
 * application's binding of it (more than one sitting in its `sittings`, two stages of one item),
 * never the candidate's.
 */
class ReadBackRows extends Schema.TaggedError<ReadBackRows>()("ReadBackRows", {
  count: Schema.Number,
}) {
  override get message(): string {
    return `A write read back ${this.count} rows where its transition adds at most one per call: its program or its binding acts on more than one item session or sitting. Bind the write's \`sittings\` to the one sitting the call names.`;
  }
}

/**
 * What a write did, by its read-back of the one row its transition adds: committed, with that row,
 * or closed, where it added none ({@link Closed}: every row it adds is gated on the state it acts
 * on). A write graded on a moved state while that state stayed is refused instead ("Graded on its
 * predecessor", "Saved on its session's latest attempt") and answered {@link Stale}. A read-back of
 * more than one row dies ({@link ReadBackRows}).
 *
 * @param outcome - The application's outcome of the write.
 * @param readBack - The write's read-back of the row it added.
 * @returns Committed, or closed.
 */
export const committedOf = <Row, Outcome>(
  outcome: Outcome,
  readBack: readonly Row[],
): Effect.Effect<Committed<Row, Outcome> | Closed> => {
  const [written, ...more] = readBack;
  if (more.length > 0) {
    return Effect.die(new ReadBackRows({ count: readBack.length }));
  }

  return Effect.succeed(
    written === undefined ? closed : { _tag: "committed", [committedMark]: true, outcome, written },
  );
};

/**
 * What an end did, by its read-back `ended` of the parts it ended
 * (`#ledger/sitting-programs.schema.ts` endPart): committed, with every one of them, or closed,
 * where it ended none: the end's every row is gated on an unended part through the one it names in
 * an open candidate session, so an end that commits and ends nothing met them ended, by a
 * concurrent end, a move across them or the sitting's suspension.
 *
 * @param outcome - The application's outcome of the end.
 * @param ended - The end's read-back of the parts it ended.
 * @returns Committed, or closed.
 */
export const endsCommittedOf = <Row, Outcome>(
  outcome: Outcome,
  ended: readonly Row[],
): Effect.Effect<Committed<readonly [Row, ...Row[]], Outcome> | Closed> => {
  const [first, ...rest] = ended;

  return Effect.succeed(
    first === undefined
      ? closed
      : { _tag: "committed", [committedMark]: true, outcome, written: [first, ...rest] },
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
