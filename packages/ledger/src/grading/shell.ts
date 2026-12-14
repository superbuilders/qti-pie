/**
 * The shell around the pure grader (D15): every effect a TypeScript grade needs, outside the
 * effect-free `@qti-pie/processing`. A graded write is one read, the pure grade of what it read,
 * and one write built only from the grade (G5 §3), each of an application's own served members,
 * which it binds to its own guard and composes with its own facts, so this module holds no Db and
 * no login: an application passes its read and its write, and the shell sequences them, once.
 *
 * Between the read and the write the state can move: a save can commit, an answer can be graded, a
 * CAT registration can end. The write's laws refuse a grade made on a state that moved ("Graded its
 * latest save", L1; "Graded on its predecessor", L4; "Saved on its session's latest attempt";
 * "Nothing after a registration's end", an engine's call whose registration ended after the read,
 * `#ledger/cat-writes.ts`), the keys a CAT 1.0 step claims at what its read found free refuse the
 * second of two writes graded on one read, and the database refuses a write that met a concurrent
 * one (`transient`). Either way the shell answers {@link Stale}, its own arm of the driver's result,
 * naming what judged it, and never reads, grades or writes again: qti-pie retries nothing (Bjorn's
 * hard rule of 2026-11-21: only den and a queue's redelivery retry). The caller decides: a den step
 * retries through den, a live request is sent again by its client, and either reads the moved state
 * afresh.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect } from "effect";
import { catClaims, sittingClaims } from "#ledger/cat-writes.ts";
import type { LedgerLawName } from "#ledger/laws.ts";

/**
 * The laws whose refusal says the grade read a state that has since moved, so a fresh call grades
 * it again.
 */
const staleLaws = [
  "Graded its latest save",
  "Graded on its predecessor",
  "Nothing after a registration's end",
  "Saved on its session's latest attempt",
] as const satisfies readonly LedgerLawName[];

/**
 * A law whose refusal says the grade's read is stale.
 */
export type StaleLaw = (typeof staleLaws)[number];

/**
 * The relations whose rows a graded write claims at keys its read found free: a CAT 1.0 step's
 * claims of its sessions and its sitting's, the places and ranks of the members it presents
 * (`#ledger/cat-writes.ts` catClaims, sittingClaims, every relation the CAT strata write but those
 * keyed by the write's own instant). Two writes graded on one read claim the same keys, so the
 * database refuses the later one's row at one of them, whichever its statements reach first, by
 * that relation's primary key or another of its keys (`MemberPlace`'s place and prior), and that
 * refusal says its read is stale as a stale law's does. A claim the step made twice in one write
 * is refused alike, every time it is sent, which its laws' tests catch.
 */
const claimed = [...catClaims, ...sittingClaims] as const;

/**
 * A relation whose key's refusal says the grade's read is stale.
 */
export type ClaimedRelation = (typeof claimed)[number];

/**
 * A graded write refused because the state moved under its grade, the arm every graded driver
 * answers it by (`_tag: "stale"`): `laws`, the stale laws that refused it ({@link StaleLaw}),
 * `keys`, the relations whose claimed keys refused it ({@link ClaimedRelation}), or neither where
 * the database refused it as meeting a concurrent write (`transient`). Nothing was written; the
 * caller sends the call again, which reads the state afresh.
 */
export interface Stale {
  readonly _tag: "stale";
  readonly keys: readonly ClaimedRelation[];
  readonly laws: readonly StaleLaw[];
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
 * The stale laws a refusal names.
 *
 * @param refused - The refusal's broken laws.
 * @returns Each stale law it names, none where it names none.
 */
const staleLawsOf = (refused: g.BrokenLaws): readonly StaleLaw[] =>
  refused.kind === "above" || refused.kind === "missing"
    ? []
    : staleLaws.filter((name) => refused.laws.some(({ law }) => law.entry.name === name));

/**
 * The relation a law is a key of: a primary key's, or a key statement's side's.
 *
 * @param law - The law.
 * @returns Its relation, none where it is no key.
 */
const keyRelationOf = (law: g.OwnLaw): readonly string[] => {
  if (law.kind === "primaryKey") {
    return [law.relation];
  }
  if (law.kind === "key") {
    return [law.side.relation];
  }

  return [];
};

/**
 * The claimed relations a refusal names a key of.
 *
 * @param refused - The refusal's broken laws.
 * @returns Each claimed relation one of whose keys it names, none where it names none.
 */
const staleKeysOf = (refused: g.BrokenLaws): readonly ClaimedRelation[] =>
  refused.kind === "above" || refused.kind === "missing"
    ? []
    : claimed.filter((relation) =>
        refused.laws.some(({ law }) => keyRelationOf(law).includes(relation)),
      );

/**
 * A write's failure as the stale arm, where it says its grade read a state that moved: a stale
 * law's refusal, a claimed key's, or a serialization failure.
 *
 * @param failure - The write's failure, a call's `CallError`.
 * @returns The arm, or none where the failure is no stale one.
 */
const staleOf = (failure: gRuntime.CallError): readonly [Stale] | readonly [] => {
  switch (failure._tag) {
    case "transient": {
      return [{ _tag: "stale", keys: [], laws: [] }];
    }
    case "refused": {
      const keys = staleKeysOf(failure.refused);
      const laws = staleLawsOf(failure.refused);

      return keys.length + laws.length > 0 ? [{ _tag: "stale", keys, laws }] : [];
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
