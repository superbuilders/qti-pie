/**
 * An answer or a skip in an individual part, graded in TypeScript (D14): its read
 * (`#ledger/grading/reads.ts` answerInputsOf) as the pure grader's input ({@link answerInputOf}),
 * the grade (`@qti-pie/processing` gradeAnswer), and the parameters of its graded write
 * (`#ledger/grading/writes.ts` answerGradedOf), built from the `Graded<AnswerGrade>` alone
 * ({@link answerParamsOf}). A grade that refuses the answer (§7.19.7) writes nothing: the shell
 * answers the refusal and never calls the write. A move on (`next`) into a later part ends every
 * part it leaves, so the answer reads that move too (`#ledger/grading/reads.ts` moveInputsOf), and
 * its write carries the grades of those parts' ends (`#ledger/grading/end.ts` endParamsOf), the
 * answered member left out of them, since its answer is its attempt.
 *
 * @module
 */
import { gradeAnswer, processingSeed, proofOf } from "@qti-pie/processing";
import type { AnswerGrade, AnswerInput, Graded, Prior } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import { endParamsOf, noEnd } from "#ledger/grading/end.ts";
import type { EndParams } from "#ledger/grading/end.ts";
import { bothGrades, digestOf, gradeParamsOf } from "#ledger/grading/params.ts";
import { gradedWrite } from "#ledger/grading/shell.ts";
import type { CallFailure } from "#ledger/grading/shell.ts";
import {
  contextOf,
  declaredOf,
  everyResponse,
  outcomesOf,
  sittingProgramsFor,
  takeOf,
} from "#ledger/grading/sitting-input.ts";
import type { Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { rowsOf, valuesOf } from "#ledger/value-cells.ts";
import type { CellRows, ValueRows } from "#ledger/value-cells.ts";

/**
 * The answer read's row, as `answerInputsOf` gives it.
 */
export interface AnswerRows extends Pick<
  SubmitRows,
  "child" | "contexts" | "members" | "package" | "readAt" | "seed" | "stage" | "test"
> {
  readonly attempts: readonly (ValueRows & {
    readonly at: bigint;
    readonly path: string;
    readonly processed: Option.Option<{ readonly completionStatus: string }>;
  })[];
  readonly count: readonly { readonly count: bigint }[];
  readonly duration: readonly { readonly micros: bigint }[];
  readonly item: string;
  readonly path: string;
}

/**
 * An answer's refusal (§7.19.7, reading `response-limits`): its reasons, which wrote nothing.
 */
type Refused = Extract<AnswerGrade["result"], { readonly kind: "refused" }>;

/**
 * An answer its admission refused, as the shell answers it: the admission's reasons. It wrote
 * nothing.
 */
export interface AnswerRefused {
  readonly _tag: "refused";
  readonly admission: Refused["admission"];
}

/**
 * What the candidate submitted: an answer's posted values, or a skip, every response at its
 * default (Table 7.19.6). The ledger holds no NULL (no row is NULL), so a posted answer names every
 * response it submits, and one it omits is submitted at its current value (`everyResponse`): the
 * grade reads exactly what the attempt's snapshot holds, and a completion rebuilt from it reads the
 * same.
 */
export type Posted =
  | { readonly kind: "posted"; readonly values: ReadonlyMap<string, Value> }
  | { readonly kind: "default" };

/**
 * The answer write's parameters: the grade's of its attempt, the responses it graded as the
 * snapshot's value lists, the session's item document where it graded its defaults, and the end
 * strata's of the parts its move ends, their grades' beside its own.
 */
export interface AnswerParams extends EndParams, CellRows {
  readonly submittedDefaults: readonly { readonly path: string }[];
}

/**
 * A member's item session as an answer to it and a save of it read it: its item's program, the
 * sitting's context, its take under its seed, its presented time and attempts, and the attempt its
 * values in force follow, with that attempt's values.
 *
 * @param rows - The answer read's row (a save reads the same row).
 * @param programs - The compiled programs.
 * @returns The item, the context, the latest attempt's values (none before the first) and the
 *   session.
 */
export const memberSessionOf = Effect.fnUntraced(function* memberSessionOf<E, R>(
  rows: AnswerRows,
  programs: Programs<E, R>,
) {
  const { test } = yield* sittingProgramsFor(rows, programs);
  const item = yield* programs.item({ package: rows.package, path: rows.path });
  const context = yield* contextOf(test, rows.contexts);
  const seed = processingSeed(rows.seed, rows.package, rows.item);
  const take = yield* takeOf(test, item, rows.item, context, seed);
  const latest = Option.fromNullishOr(rows.attempts[0]);
  const values = yield* Option.match(latest, {
    onNone: () => Effect.succeed(new Map<string, Value>()),
    onSome: (attempt) => valuesOf(declaredOf(item, ["response", "outcome"]), attempt),
  });
  const prior: Prior = Option.match(latest, {
    onNone: () => ({ kind: "none" }),
    onSome: (attempt) =>
      Option.isSome(attempt.processed)
        ? {
            at: { microseconds: attempt.at },
            kind: "processed",
            outcomes: outcomesOf(item, values, attempt.processed),
          }
        : { kind: "none" },
  });

  return {
    context,
    current: Option.as(latest, values),
    item,
    session: {
      duration: Number(rows.duration[0]?.micros ?? 0n) / 1_000_000,
      numAttempts: rows.count[0]?.count ?? 0n,
      prior,
      seed,
      take,
    },
    test,
  } as const;
});

/**
 * The answer as the pure grader's input.
 *
 * @param rows - The answer read's row.
 * @param posted - What the candidate submitted.
 * @param programs - The compiled programs.
 * @returns The grader's input.
 */
export const answerInputOf = Effect.fnUntraced(function* answerInputOf<E, R>(
  rows: AnswerRows,
  posted: Posted,
  programs: Programs<E, R>,
) {
  const { context, current, item, session, test } = yield* memberSessionOf(rows, programs);

  return {
    answered: { kind: "member", ref: rows.item, test },
    context,
    evaluations: new Map(),
    readAt: { microseconds: rows.readAt },
    responses:
      posted.kind === "posted"
        ? {
            kind: "posted",
            values: everyResponse(item, posted.values, current, session.take),
          }
        : posted,
    session,
  } satisfies AnswerInput;
});

/**
 * The answer write's parameters from its grade.
 *
 * @param grade - The answer's grade.
 * @param result - Its result, admitted.
 * @param rows - The answer read's row: the session's item document, item ref and presented time.
 * @param ends - The end strata's parameters of the parts its move ends.
 * @returns The parameters.
 */
export const answerParamsOf = Effect.fnUntraced(function* answerParamsOf(
  grade: Graded<AnswerGrade>,
  result: Exclude<AnswerGrade["result"], Refused>,
  rows: Pick<AnswerRows, "duration" | "item" | "path">,
  ends: EndParams,
) {
  const proof = proofOf(grade);
  const graded = yield* gradeParamsOf([
    {
      duration: rows.duration[0]?.micros ?? 0n,
      identifier: rows.item,
      inputDigest: yield* digestOf(proof.inputDigest),
      path: rows.path,
      prior: proof.prior,
      readAt: proof.readAt.microseconds,
      result,
    },
  ]);
  const responses = yield* rowsOf(grade.responses);

  return {
    ...ends,
    ...bothGrades(graded, ends),
    ...responses,
    submittedDefaults: proof.responses.some(({ saved }) => saved.kind === "default")
      ? [{ path: rows.path }]
      : [],
  } satisfies AnswerParams;
});

/**
 * An answer the pure grader could not grade: a stated limit reached or a value no variable may
 * hold (`Failed`), never the candidate's, so the answer dies on it.
 */
class AnswerFailed extends Schema.TaggedError<AnswerFailed>()("AnswerFailed", {
  reason: Schema.String,
}) {}

/**
 * An answer to a member whose item session takes no other attempt (Table 7.19.1), or in a sitting
 * with no open candidate session: the read found no session, so nothing is graded or written.
 */
export interface Closed {
  readonly _tag: "closed";
}

/**
 * A move's read with the answered member left out: its answer is its attempt, written beside the
 * ends its move makes, so no end closes or grades it.
 *
 * @param rows - The move's read's row.
 * @param path - The answered member's item document.
 * @returns The row, the member left out of its closing, attempts and pending rows.
 */
const withoutMember = (rows: SubmitRows, path: string): SubmitRows => ({
  ...rows,
  attempts: rows.attempts.filter((each) => each.path !== path),
  closing: rows.closing.filter((each) => each.path !== path),
  pending: rows.pending.filter((each) => each.path !== path),
});

/**
 * An answer graded in TypeScript and written in one statement: read, pure grade, write, under the
 * shell's one retry of a stale read ({@link gradedWrite}).
 *
 * @param call - The application's read of the answer (served clocked, its `readAt` the database's),
 *   its one row or none; its read of the move on (`moveInputsOf` at the answer's `next`), none
 *   where it names no next member; and its write, over the grade's parameters.
 * @param posted - What the candidate submitted.
 * @param programs - The compiled programs.
 * @returns The write's outcome, or the refusal or the closed session, which wrote nothing.
 */
export const answerItem = <Outcome, E extends CallFailure, RR, WR, PR>(
  call: {
    readonly move: Effect.Effect<Option.Option<SubmitRows>, E, RR>;
    readonly read: Effect.Effect<Option.Option<AnswerRows>, E, RR>;
    readonly write: (params: AnswerParams) => Effect.Effect<Outcome, E, WR>;
  },
  posted: Posted,
  programs: Programs<E, PR>,
) =>
  gradedWrite<
    { readonly answer: Option.Option<AnswerRows>; readonly move: Option.Option<SubmitRows> },
    AnswerParams | AnswerRefused | Closed,
    AnswerRefused | Closed | Outcome,
    E,
    RR,
    WR,
    PR
  >(
    {
      read: Effect.all({ answer: call.read, move: call.move }),
      write: (params) => ("_tag" in params ? Effect.succeed(params) : call.write(params)),
    },
    ({ answer, move }) =>
      Option.match(answer, {
        onNone: (): Effect.Effect<Closed> => Effect.succeed({ _tag: "closed" }),
        onSome: (rows) =>
          Effect.gen(function* answerGrade() {
            const grade = gradeAnswer(yield* answerInputOf(rows, posted, programs));
            if ("failure" in grade) {
              return yield* Effect.die(new AnswerFailed({ reason: grade.failure.kind }));
            }

            const { result } = grade;
            if (result.kind === "refused") {
              return { _tag: "refused", admission: result.admission } as const;
            }

            const ends = yield* Option.match(move, {
              onNone: () => Effect.succeed(noEnd),
              onSome: (moved) => endParamsOf(withoutMember(moved, rows.path), programs),
            });

            return yield* answerParamsOf(grade, result, rows, ends);
          }),
      }),
  );
