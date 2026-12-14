/**
 * Where an attempt's evaluation stands, read from the rows of its read ({@link evaluationOf}): the host side of the
 * attempt rows, whose reads are `#ledger/attempt-rows.schema.ts`'s, re-exported here.
 *
 * @module
 */
import { Effect, Schema } from "effect";
import type { AttemptProcessingValue } from "#ledger/ledger.ts";
export * from "#ledger/attempt-rows.schema.ts";

/**
 * A draw of an essay's evaluation: an application of a recorded operator (`rubric-score`) the
 * attempt's grade demanded, by its attempt's item document and instant and its place, pantry's
 * `start`.
 */
export interface Draw {
  readonly at: bigint;
  readonly operator: bigint;
  readonly path: string;
}

/**
 * A draw every request of which declined, with why.
 */
export interface DrawDecline extends Draw {
  readonly reason: string;
}

/**
 * Where an attempt's evaluation stands: `pending` while a draw has neither a reply nor a decline
 * (never with none left: the completion that records a draw's last answer grades the attempt in the
 * same write); `scored`, its grade done; `unscored`, every draw it reached declined, no points and
 * never a default 0 (`AttemptUnscored`, processing's verdict).
 */
export type AttemptEvaluation =
  | { readonly _tag: "pending"; readonly remaining: readonly [Draw, ...Draw[]] }
  | { readonly _tag: "scored" }
  | { readonly _tag: "unscored"; readonly declines: readonly DrawDecline[] };

/**
 * An attempt's rows as they stand with an evaluation, a defect where its rows break the ledger's
 * laws: an unprocessed attempt with no draw open.
 */
export class EvaluationDefect extends Schema.TaggedError<EvaluationDefect>()("EvaluationDefect", {
  path: Schema.String,
}) {}

/**
 * Where an attempt's evaluation stands, from its rows (`unscored`, `processed`, `demands`,
 * `replies`, `declines`).
 *
 * @param row - The attempt's rows.
 * @returns Its evaluation; an unprocessed attempt with no open draw dies, a defect.
 */
export const evaluationOf = (row: {
  readonly at: bigint;
  readonly declines: readonly { readonly operator: bigint; readonly reason: string }[];
  readonly demands: readonly { readonly operator: bigint }[];
  readonly path: string;
  readonly processing: AttemptProcessingValue;
  readonly replies: readonly { readonly operator: bigint }[];
  readonly unscored: readonly unknown[];
}): Effect.Effect<AttemptEvaluation> => {
  const draw = (operator: bigint): Draw => ({ at: row.at, operator, path: row.path });
  if (row.unscored.length > 0) {
    return Effect.succeed({
      _tag: "unscored",
      declines: row.declines.map(({ operator, reason }) => ({ ...draw(operator), reason })),
    });
  }

  if (row.processing.tag === "processed") {
    return Effect.succeed({ _tag: "scored" });
  }

  const resolved = new Set([
    ...row.replies.map(({ operator }) => operator),
    ...row.declines.map(({ operator }) => operator),
  ]);
  const [first, ...rest] = row.demands
    .filter(({ operator }) => !resolved.has(operator))
    .map(({ operator }) => draw(operator));

  return first === undefined
    ? Effect.die(new EvaluationDefect({ path: row.path }))
    : Effect.succeed({ _tag: "pending", remaining: [first, ...rest] });
};
