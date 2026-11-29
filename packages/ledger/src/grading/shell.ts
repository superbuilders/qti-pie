/**
 * The shell around the pure grader (D15): every effect a TypeScript grade needs, outside the
 * effect-free `@qti-pie/processing`. A graded write is one read, the pure grade of what it read,
 * and one write built only from the grade (G5 §3), each of an application's own served members,
 * which it binds to its own guard and composes with its own facts, so this module holds no Db and
 * no login: an application passes its read and its write, and the shell sequences them.
 *
 * Between the read and the write the state can move: a save can commit, an answer can be graded.
 * The write's laws refuse a grade made on a state that moved ("Graded its latest save", L1; "Graded
 * on its predecessor", L4), and SERIALIZABLE refuses a write that met a concurrent one
 * (`transient`). Either way the shell reads and grades once more, and a second refusal is a bug, so
 * it dies (D13): no save follows an end ("Inside a candidate session") and one answer is graded on
 * one predecessor, so the second read sees the state the write meets.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { Effect, Schema } from "effect";
import type { LedgerLawName } from "#ledger/laws.ts";

/**
 * The laws whose refusal says the grade read a state that has since moved, so a fresh read grades
 * it again.
 */
const staleLaws: readonly LedgerLawName[] = [
  "Graded its latest save",
  "Graded on its predecessor",
  "Saved on its session's latest attempt",
];

/**
 * A call's failure as the shell reads it: its kind, and a refusal's broken laws.
 */
export type CallFailure =
  | { readonly _tag: "refused"; readonly refused: g.BrokenLaws }
  | { readonly _tag: Exclude<string, "refused"> };

/**
 * Whether a refusal names one of the stale laws.
 *
 * @param refused - The refusal's broken laws.
 * @returns Whether a fresh read would grade it again.
 */
const namesStaleLaw = (refused: g.BrokenLaws): boolean =>
  refused.kind !== "above" &&
  refused.laws.some(({ law }) => staleLaws.some((name) => law.entry.name === name));

/**
 * Whether a write's failure says its grade read a state that moved: a stale law's refusal, or a
 * serialization failure.
 *
 * @param failure - The write's failure.
 * @returns Whether the shell reads and grades again.
 */
const isStale = (failure: CallFailure): boolean =>
  failure._tag === "transient" || ("refused" in failure && namesStaleLaw(failure.refused));

/**
 * A second stale failure of a graded write: the state moved under its second read too, which no
 * law admits (D13), so the write dies with both failures' kinds.
 */
class StaleTwice extends Schema.TaggedError<StaleTwice>()("StaleTwice", {
  first: Schema.String,
  second: Schema.String,
}) {}

/**
 * Run a graded write: read, grade the rows into the write's parameters, write; on a stale failure
 * do it once more, and die on a second (D13).
 *
 * @param call - The application's read and its write, each a call of its own served members.
 * @param call.read - The read the grade reads, bound to the application's guard.
 * @param call.write - The write, given the parameters the grade built.
 * @param paramsOf - The grade of the rows into the write's parameters, the pure grader between
 *   the reads of the programs it compiles (each a call of the application's, failing as its calls
 *   do): a ledger `…ParamsOf`, the only builder of a graded write's parameters.
 * @returns The write's outcome.
 */
export const gradedWrite = <Rows, Params, Outcome, E extends CallFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Rows, E, RR>;
    readonly write: (params: Params) => Effect.Effect<Outcome, E, WR>;
  },
  paramsOf: (rows: Rows) => Effect.Effect<Params, E, PR>,
): Effect.Effect<Outcome, E, RR | WR | PR> => {
  const attempt = call.read.pipe(Effect.flatMap(paramsOf), Effect.flatMap(call.write));

  return Effect.catchIf(attempt, isStale, (first) =>
    Effect.catchIf(attempt, isStale, (second) =>
      Effect.die(new StaleTwice({ first: first._tag, second: second._tag })),
    ),
  );
};
