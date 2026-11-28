/**
 * A save admits what it stores: a response given and not submitted (QTI's suspended values,
 * §2.2.4) is judged by `@qti-pie/processing`'s tier (a) admission (`admitSave`, the limits an
 * answer is refused under whatever `validate-responses` says) under its session's values in force,
 * and only an admitted map's rows reach the save's write. So a stored value never meets admission
 * at its submit, and a sitting whose saves the ledger holds can always end: its submit and its
 * answers are refused for tier (b) alone, where `validate-responses` asks.
 *
 * Its read is the answer's (`#ledger/grading/reads.ts` answerInputsOf: the member's item
 * session, its attempts, take and context), and its write the save's (`saveTestItem`), fed only by
 * {@link saveParamsOf}. History's carry of a draft is a save the carry makes, through this shell
 * over its own handles.
 *
 * @module
 */
import { admitSave } from "@qti-pie/processing";
import type { Admission } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option } from "effect";
import { memberSessionOf } from "#ledger/grading/answer.ts";
import type { AnswerRows } from "#ledger/grading/answer.ts";
import type { Programs } from "#ledger/grading/sitting-input.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import type { CellRows } from "#ledger/value-cells.ts";

/**
 * What a save did: stored, with its write's outcome; refused by its tier (a) admission, which
 * wrote nothing; or found no open item session of the member, which wrote nothing.
 */
export type SaveOutcome<Outcome> =
  | { readonly _tag: "saved"; readonly outcome: Outcome }
  | { readonly _tag: "refused"; readonly admission: Admission }
  | { readonly _tag: "closed" };

/**
 * The save write's value lists, built from an admitted map alone.
 */
export type SaveParams = CellRows;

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

  return admission.reasons.length > 0
    ? ({ _tag: "refused", admission } as const)
    : ({ _tag: "admitted", params: yield* rowsOf(values) } as const);
});

/**
 * A save, admitted then written in one statement: its read, processing's tier (a) admission, and
 * the save's write of the admitted map's rows. A refused save and a save of no open session write
 * nothing.
 *
 * @param call - The application's read of the member's item session (the answer read, its one row
 *   or none) and its save write, over the admitted map's rows.
 * @param values - The responses saved, by identifier.
 * @param programs - The compiled programs.
 * @returns What the save did.
 */
export const saveSitting = <Outcome, E, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Option.Option<AnswerRows>, E, RR>;
    readonly write: (params: SaveParams) => Effect.Effect<Outcome, E, WR>;
  },
  values: ReadonlyMap<string, Value>,
  programs: Programs<E, PR>,
): Effect.Effect<SaveOutcome<Outcome>, E, PR | RR | WR> =>
  call.read.pipe(
    Effect.flatMap((found) =>
      Option.isNone(found)
        ? Effect.succeed<SaveOutcome<Outcome>>({ _tag: "closed" })
        : Effect.flatMap(saveParamsOf(found.value, values, programs), (judged) =>
            judged._tag === "refused"
              ? Effect.succeed<SaveOutcome<Outcome>>(judged)
              : Effect.map(call.write(judged.params), (outcome): SaveOutcome<Outcome> => ({
                  _tag: "saved",
                  outcome,
                })),
          ),
    ),
  );
