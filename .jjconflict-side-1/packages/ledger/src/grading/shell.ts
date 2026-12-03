/**
 * The shell around the pure grader (D15): every effect a TypeScript grade needs, outside the
 * effect-free `@qti-pie/processing`. A graded write is one read, the pure grade of what it read,
 * and one write built only from the grade (G5 §3), each of an application's own served members,
 * which it binds to its own guard and composes with its own facts, so this module holds no Db and
 * no login: an application passes its read and its write, and the shell sequences them, once.
 *
 * Between the read and the write the state can move: a save can commit, an answer can be graded.
 * The write's laws refuse a grade made on a state that moved ("Graded its latest save", L1; "Graded
 * on its predecessor", L4; "Saved on its session's latest attempt"), and the database refuses a
 * write that met a concurrent one (`transient`). Either way the shell answers {@link Stale}, its own
 * arm of the driver's result, naming what judged it, and never reads, grades or writes again:
 * qti-pie retries nothing (Bjorn's hard rule of 2026-11-21: only den and a queue's redelivery
 * retry). The caller decides: a den step retries through den, a live request is sent again by its
 * client, and either reads the moved state afresh.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect } from "effect";
import type { LedgerLawName } from "#ledger/laws.ts";

/**
 * The laws whose refusal says the grade read a state that has since moved, so a fresh call grades
 * it again.
 */
const staleLaws = [
  "Graded its latest save",
  "Graded on its predecessor",
  "Saved on its session's latest attempt",
] as const satisfies readonly LedgerLawName[];

/**
 * A law whose refusal says the grade's read is stale.
 */
export type StaleLaw = (typeof staleLaws)[number];

/**
 * A graded write refused because the state moved under its grade, the arm every graded driver
 * answers it by (`_tag: "stale"`): `laws`, the stale laws that refused it ({@link StaleLaw}), or
 * none where the database refused it as meeting a concurrent write (`transient`). Nothing was
 * written; the caller sends the call again, which reads the state afresh.
 */
export interface Stale {
  readonly _tag: "stale";
  readonly laws: readonly StaleLaw[];
}

/**
 * The stale laws a refusal names.
 *
 * @param refused - The refusal's broken laws.
 * @returns Each stale law it names, none where it names none.
 */
const staleLawsOf = (refused: g.BrokenLaws): readonly StaleLaw[] =>
  refused.kind === "above"
    ? []
    : staleLaws.filter((name) => refused.laws.some(({ law }) => law.entry.name === name));

/**
 * A write's failure as the stale arm, where it says its grade read a state that moved: a stale
 * law's refusal, or a serialization failure.
 *
 * @param failure - The write's failure, a call's `CallError`.
 * @returns The arm, or none where the failure is no stale one.
 */
const staleOf = (failure: gRuntime.CallError): readonly [Stale] | readonly [] => {
  switch (failure._tag) {
    case "transient": {
      return [{ _tag: "stale", laws: [] }];
    }
    case "refused": {
      const laws = staleLawsOf(failure.refused);

      return laws.length > 0 ? [{ _tag: "stale", laws }] : [];
    }
    case "commitUnknown":
    case "credentialRefused":
    case "failed":
    case "input":
    case "outsideWorld":
    case "paramRejected":
    case "route":
    case "stale":
    case "tokenExpired":
    case "tokenRefused":
    case "transport":
    case "unavailable": {
      return [];
    }
  }
};

/**
 * Run a graded write once: read, grade the rows into the write's parameters, write; a stale
 * failure is answered as {@link Stale}, never retried.
 *
 * @param call - The application's read and its write, each a call of its own served members.
 * @param call.read - The read the grade reads, bound to the application's guard.
 * @param call.write - The write, given the parameters the grade built; its failure is a call's
 *   `CallError`, the one failure the stale arm reads (a read's or a grade's failure is the
 *   caller's).
 * @param paramsOf - The grade of the rows into the write's parameters, the pure grader between
 *   the reads of the programs it compiles (each a call of the application's, failing as its calls
 *   do): a ledger `…ParamsOf`, the only builder of a graded write's parameters.
 * @returns The write's outcome, or the stale arm.
 */
export const gradedWrite = <Rows, Params, Outcome, E, W extends gRuntime.CallError, RR, WR, PR>(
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
          (failure: W) => staleOf(failure).length > 0,
          (failure) => {
            const [stale] = staleOf(failure);

            return stale === undefined ? Effect.fail(failure) : Effect.succeed(stale);
          },
        ),
      ),
    ),
  );
