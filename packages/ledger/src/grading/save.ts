/**
 * A save admits what it stores: a response given and not submitted (QTI's suspended values,
 * §2.2.4) is judged by `@qti-pie/processing`'s tier (a) admission (`admitSave`, the limits an
 * answer is refused under whatever `validate-responses` says) under its session's values in force,
 * and only an admitted map's rows reach the save's write. So a stored value never meets admission
 * at its submit, and a sitting whose saves the ledger holds can always end: its submit and its
 * answers are refused for tier (b) alone, where `validate-responses` asks.
 *
 * Its read is the answer's (`#ledger/grading/reads.schema.ts` answerInputsOf: the member's item
 * session, its attempts, take and context), and its write the save's (`saveTestItem`), fed only by
 * {@link saveParamsOf}. History's carry of a draft is a save the carry makes, through this shell
 * over its own handles.
 *
 * @module
 */
import { admitSave } from "@qti-pie/processing";
import type { Admission } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect } from "effect";
import { memberSessionOf } from "#ledger/grading/answer.ts";
import type { AnswerRows, SnapshotWritten } from "#ledger/grading/answer.ts";
import type { Programs } from "#ledger/grading/sitting-input.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import type { CellRows } from "#ledger/value-cells.ts";
import { closed, committedOf, gradedWrite, type WriteFailure } from "#ledger/grading/shell.ts";
import type { Closed, Committed, Found } from "#ledger/grading/shell.ts";

/**
 * What a save did: committed, its one read-back row (`snapshot`) beside its write's outcome
 * (`committedOf`); refused by its tier (a) admission, which wrote nothing; or closed, its read
 * finding no open item session of the member or its write adding no snapshot, since an attempt
 * closed the session after the read, which wrote nothing.
 */
export type SaveOutcome<Outcome extends SnapshotWritten> =
  | Committed<Outcome["snapshot"][number], Outcome>
  | { readonly _tag: "refused"; readonly admission: Admission }
  | Closed;

/**
 * The save write's parameters, built from an admitted map alone: its value lists, and the attempt
 * its admission read its session at (`savedOn`, the latest attempt's instant in microseconds), or
 * none (`savedFirst`), which the write stores beside the save, so a session that took an attempt
 * since is refused as stale ("Saved on its session's latest attempt"), answered as such.
 */
export interface SaveParams extends CellRows {
  readonly savedFirst: readonly { readonly first: true }[];
  readonly savedOn: readonly { readonly prior: bigint }[];
}

/**
 * A save's admission and, where it admits the map, the write's value lists.
 *
 * @param rows - The save's read: the member's item session as an answer reads it.
 * @param values - The responses saved, by identifier.
 * @param programs - The compiled programs.
 * @returns The refusal, or the parameters.
 */
export const saveParamsOf = Effect.fnUntraced(function* saveParamsOf<E, R>(
  rows: AnswerRows,
  values: ReadonlyMap<string, Value>,
  programs: Programs<E, R>,
) {
  const { item, session } = yield* memberSessionOf(rows, programs);
  const admission = admitSave(item, session, values);
  if (admission.reasons.length > 0) {
    return { _tag: "refused", admission } as const;
  }

  const [latest] = rows.attempts;
  const params: SaveParams = {
    ...(yield* rowsOf(values)),
    savedFirst: latest === undefined ? [{ first: true }] : [],
    savedOn: latest === undefined ? [] : [{ prior: latest.at }],
  };

  return { _tag: "admitted", params } as const;
});

/**
 * A save, admitted then written in one statement: its read, processing's tier (a) admission, and
 * the save's write of the admitted map's rows with the attempt it was admitted under, once
 * ({@link gradedWrite}): a save whose session took an attempt since its read is refused by "Saved
 * on its session's latest attempt" and answered as stale (`Stale`), never admitted again here. A
 * refused save and a save of no open session write nothing.
 *
 * @param call - The application's read of the member's item session (the answer read: its one row
 *   `found`, or `absent` where no item session is open) and its save write, over the admitted map's
 *   rows.
 * @param values - The responses saved, by identifier.
 * @param programs - The compiled programs.
 * @returns What the save did.
 */
export const saveSitting = <Outcome extends SnapshotWritten, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Found<AnswerRows>, E, RR>;
    readonly write: (params: SaveParams) => Effect.Effect<Outcome, W, WR>;
  },
  values: ReadonlyMap<string, Value>,
  programs: Programs<E, PR>,
) =>
  gradedWrite<
    Found<AnswerRows>,
    SaveParams | Exclude<SaveOutcome<Outcome>, Committed<Outcome["snapshot"][number], Outcome>>,
    SaveOutcome<Outcome>,
    E,
    W,
    RR,
    WR,
    PR
  >(
    {
      read: call.read,
      write: (params) =>
        "_tag" in params
          ? Effect.succeed(params)
          : Effect.flatMap(call.write(params), (outcome) => committedOf(outcome, outcome.snapshot)),
    },
    (found) =>
      found.kind === "absent"
        ? Effect.succeed(closed)
        : Effect.map(saveParamsOf(found.rows, values, programs), (judged) =>
            judged._tag === "refused" ? judged : judged.params,
          ),
  );
