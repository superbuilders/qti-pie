/**
 * A sitting's pending grades completed in TypeScript once replies to their demands are recorded
 * (D7, D8): the completion read (`#ledger/grading/reads.ts` evaluationInputsOf), the rebuild of
 * each grade's input as of the read its pending grade was computed from ("Graded on a read",
 * "Ended on a read"), the grade again with the replies in, and the parameters of the graded
 * evaluation write (`#ledger/grading/writes.ts` evaluationGradedOf), built from the grades alone.
 *
 * - **An ended sitting**: its end's grade rebuilt whole, as of its `EndRead` (the members its end
 *   closed, those it read as pending, those carried and those never presented, each session as of
 *   that read), and graded again (`gradeSitting`), every recorded reply in.
 * - **A sitting not ended**: each answer waiting on a demand rebuilt as its grade read it, and graded
 *   again (`gradeAnswer`), every recorded reply in.
 *
 * A rebuilt input whose digest is not the one the ledger stored of its pending grade is a drift the
 * ledger's own record refuses: the write dies, never grading on inputs the pending grade never
 * read. A decline is no input (2026-11-26), so a grade with an application still unanswered stays
 * pending and writes nothing of it.
 *
 * @module
 */
import type { SittingKeyValue } from "#ledger/keys.ts";
import { gradeAnswer, gradeSitting, processingSeed, proofOf } from "@qti-pie/processing";
import type { CarriedMember, ClosingMember, MemberRef, SittingInput } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import { digestOf, gradeParamsOf } from "#ledger/grading/params.ts";
import type { GradedAttempt, GradeParams } from "#ledger/grading/params.ts";
import { gradedWrite } from "#ledger/grading/shell.ts";
import type { CallFailure } from "#ledger/grading/shell.ts";
import {
  contextOf,
  declaredOf,
  outcomesOf,
  pendingMemberOf,
  sittingProgramsFor,
  takeOf,
} from "#ledger/grading/sitting-input.ts";
import type { PendingRows, Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { rowsOf, valuesOf } from "#ledger/value-cells.ts";
import type { CellRows, ValueRows } from "#ledger/value-cells.ts";

/**
 * The completion read's row, as `evaluationInputsOf` gives it.
 */
export interface CompletionRows extends Pick<
  SubmitRows,
  "child" | "contexts" | "members" | "package" | "pending" | "seed" | "stage" | "started" | "test"
> {
  readonly carried: readonly (ValueRows & {
    readonly at: bigint;
    readonly processed: Option.Option<{ readonly completionStatus: string }>;
    readonly count: readonly { readonly count: bigint }[];
    readonly path: string;
  })[];
  readonly endDurations: readonly { readonly micros: bigint; readonly path: string }[];
  readonly ended: Option.Option<{
    readonly by: SittingInput["endedBy"];
    readonly inputDigest: Uint8Array;
    readonly readAt: bigint;
  }>;
}

/**
 * A reply the call records: its attempt by its item document and instant, its operator's place, its
 * score and its feedback (empty for none).
 */
export interface Reply {
  readonly at: bigint;
  readonly feedback: string;
  readonly operator: bigint;
  readonly path: string;
  readonly score: number;
}

/**
 * A decline the call records: its attempt by its item document and instant, and its operator's
 * place. A place declined and never replied is a declined place to its grade: every draw of it
 * declined, so no reply is left to wait for.
 */
export interface Decline {
  readonly at: bigint;
  readonly operator: bigint;
  readonly path: string;
}

/**
 * The evaluation write's parameters beside the call's own rows: each attempt's result the
 * completion graded, and, where the sitting's grade is done, its run and the test's outcomes.
 */
export interface CompletionParams extends Pick<
  GradeParams,
  | "credits"
  | "marks"
  | "outcomeFields"
  | "outcomeMultiples"
  | "outcomeOrdereds"
  | "outcomeSingles"
  | "processed"
  | "unscored"
> {
  readonly run: readonly { readonly stage: SittingKeyValue }[];
  readonly runFields: CellRows["fields"];
  readonly runMultiples: CellRows["multiples"];
  readonly runOrdereds: CellRows["ordereds"];
  readonly runSingles: CellRows["singles"];
}

/**
 * A completion whose rebuilt input is not the one its pending grade read: the ledger's read records
 * and the rebuild disagree, a defect.
 */
class CompletionDrift extends Schema.TaggedError<CompletionDrift>()("CompletionDrift", {
  path: Schema.String,
}) {}

/**
 * A completion the pure grader could not grade: a stated limit, never the candidate's.
 */
class CompletionFailed extends Schema.TaggedError<CompletionFailed>()("CompletionFailed", {
  reason: Schema.String,
}) {}

/**
 * A pending attempt's rows with the call's replies and declines to it laid over the recorded ones:
 * a reply the call makes to an operator replaces every recorded reply of it and its feedback, and
 * is later than every one recorded, as its write records it; a decline joins the recorded ones.
 *
 * @param pending - The attempt's rows.
 * @param replies - The call's replies.
 * @param declines - The call's declines.
 * @returns The rows, every reply and decline in.
 */
export const withReplies = (
  pending: PendingRows,
  replies: readonly Reply[],
  declines: readonly Decline[],
): PendingRows => {
  const ownOf = <T extends { readonly at: bigint; readonly path: string }>(rows: readonly T[]) =>
    rows.filter(({ at, path }) => path === pending.path && at === pending.at);
  const own = ownOf(replies);
  const replied = new Set(own.map(({ operator }) => operator));
  let later = 1n;
  for (const { evaluated } of pending.evaluations) {
    if (evaluated >= later) {
      later = evaluated + 1n;
    }
  }

  return {
    ...pending,
    declines: [...pending.declines, ...ownOf(declines).map(({ operator }) => ({ operator }))],
    evaluations: [
      ...pending.evaluations.filter(({ operator }) => !replied.has(operator)),
      ...own.map(({ operator, score }) => ({ evaluated: later, operator, score })),
    ],
    feedbacks: [
      ...pending.feedbacks.filter(({ operator }) => !replied.has(operator)),
      ...own.flatMap(({ feedback, operator }) =>
        feedback === "" ? [] : [{ evaluated: later, feedback, operator }],
      ),
    ],
  };
};

/**
 * Whether two byte arrays are one.
 *
 * @param a - One.
 * @param b - The other.
 * @returns Whether every byte is the same.
 */
const sameBytes = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((byte, index) => byte === b[index]);

/**
 * Whether a grade's digest is the one the ledger stored of it.
 *
 * @param path - The item document it names, or the sitting's test.
 * @param digest - The rebuilt input's digest.
 * @param stored - The ledger's.
 * @returns Nothing; a mismatch dies ({@link CompletionDrift}).
 */
const sameDigest = (path: string, digest: { readonly sha256: string }, stored: Uint8Array) =>
  Effect.flatMap(digestOf(digest), (rebuilt) =>
    sameBytes(rebuilt, stored) ? Effect.void : Effect.die(new CompletionDrift({ path })),
  );

/**
 * The completion's parameters from the attempts it graded and, for an ended sitting, the test's
 * outcomes where its grade is done.
 *
 * @param attempts - Each graded attempt.
 * @param run - The sitting's stage and test outcomes, where its grade is done.
 * @returns The parameters.
 */
const completionParamsOf = Effect.fnUntraced(function* completionParamsOf(
  attempts: readonly GradedAttempt[],
  run: Option.Option<{
    readonly stage: SittingKeyValue;
    readonly test: ReadonlyMap<string, Value>;
  }>,
) {
  const graded = yield* gradeParamsOf(attempts);
  const outcomes = yield* rowsOf(
    Option.match(run, { onNone: () => new Map<string, Value>(), onSome: ({ test }) => test }),
  );

  return {
    credits: graded.credits,
    marks: graded.marks,
    outcomeFields: graded.outcomeFields,
    outcomeMultiples: graded.outcomeMultiples,
    outcomeOrdereds: graded.outcomeOrdereds,
    outcomeSingles: graded.outcomeSingles,
    processed: graded.processed,
    run: Option.match(run, { onNone: () => [], onSome: ({ stage }) => [{ stage }] }),
    runFields: outcomes.fields,
    runMultiples: outcomes.multiples,
    runOrdereds: outcomes.ordereds,
    runSingles: outcomes.singles,
    unscored: graded.unscored,
  } satisfies CompletionParams;
});

/**
 * The parameters of a sitting's completion from its read and the call's replies.
 *
 * @param rows - The completion read's row.
 * @param replies - The call's replies to the sitting's attempts.
 * @param declines - The call's declines of them.
 * @param programs - The compiled programs.
 * @returns The parameters.
 */
export const completionOf = Effect.fnUntraced(function* completionOf<E, R>(
  rows: CompletionRows,
  replies: readonly Reply[],
  declines: readonly Decline[],
  programs: Programs<E, R>,
) {
  const { items, test } = yield* sittingProgramsFor(rows, programs);
  const context = yield* contextOf(test, rows.contexts);
  const pending = rows.pending.map((each) => withReplies(each, replies, declines));
  const memberOf = (path: string) =>
    Option.fromNullishOr(rows.members.find((member) => member.path === path));
  const sessionOf = (identifier: string) => {
    const seed = processingSeed(rows.seed, rows.package, identifier);
    const item = items.get(identifier);

    return item === undefined
      ? Effect.die(new CompletionFailed({ reason: `no program of ${identifier}` }))
      : Effect.map(takeOf(test, item, identifier, context, seed), (take) => ({
          item,
          seed,
          take,
        }));
  };
  const rebuilt = (each: PendingRows) =>
    Option.match(memberOf(each.path), {
      onNone: () => Effect.die(new CompletionFailed({ reason: `no member at ${each.path}` })),
      onSome: (member) =>
        Effect.flatMap(sessionOf(member.item), ({ item, seed, take }) => {
          const ref: MemberRef = { identifier: member.item, occurrence: 1n };

          return Effect.map(pendingMemberOf(item, ref, take, seed, each), (built) => ({
            built,
            each,
            item,
            ref,
          }));
        }),
    });

  return yield* Option.match(rows.ended, {
    onNone: () =>
      Effect.gen(function* answers() {
        const graded: GradedAttempt[] = [];
        for (const each of pending) {
          const { built, ref } = yield* rebuilt(each);
          const read = yield* Option.match(each.read, {
            onNone: () => Effect.die(new CompletionDrift({ path: each.path })),
            onSome: Effect.succeed,
          });
          const grade = gradeAnswer({
            answered: { kind: "member", ref: ref.identifier, test },
            context,
            evaluations: built.evaluations,
            readAt: { microseconds: read.readAt },
            responses: built.responses,
            session: built.session,
          });
          if ("failure" in grade) {
            return yield* Effect.die(new CompletionFailed({ reason: grade.failure.kind }));
          }

          const proof = proofOf(grade);
          yield* sameDigest(each.path, proof.inputDigest, read.inputDigest);
          if (grade.result.kind !== "refused") {
            graded.push({
              duration: read.duration,
              identifier: ref.identifier,
              inputDigest: yield* digestOf(proof.inputDigest),
              path: each.path,
              prior: proof.prior,
              readAt: read.readAt,
              result: grade.result,
            });
          }
        }

        return yield* completionParamsOf(graded, Option.none());
      }),
    onSome: (end) =>
      Effect.gen(function* sitting() {
        const closing: ClosingMember[] = [];
        const pendingMembers: ClosingMember[] = [];
        const placed = new Set<string>();
        for (const each of pending) {
          const { built } = yield* rebuilt(each);
          (each.atEnd ? closing : pendingMembers).push(built);
          placed.add(each.path);
        }
        const carried: CarriedMember[] = [];
        for (const each of rows.carried.filter(({ path }) => !placed.has(path))) {
          const member = yield* Option.match(memberOf(each.path), {
            onNone: () => Effect.die(new CompletionFailed({ reason: `no member at ${each.path}` })),
            onSome: Effect.succeed,
          });
          const { item, take } = yield* sessionOf(member.item);
          const values = yield* valuesOf(declaredOf(item, ["response", "outcome"]), each);
          placed.add(each.path);
          carried.push({
            duration:
              Number(rows.endDurations.find(({ path }) => path === each.path)?.micros ?? 0n) /
              1_000_000,
            item,
            numAttempts: each.count[0]?.count ?? 0n,
            outcomes: outcomesOf(item, values, each.processed),
            ref: { identifier: member.item, occurrence: 1n },
            responses: new Map(
              [...values].filter(
                ([variable]) => item.declarations.get(variable)?.role === "response",
              ),
            ),
            take,
          });
        }
        const unpresented = rows.members.flatMap((member) => {
          const item = items.get(member.item);

          return placed.has(member.path) || item === undefined
            ? []
            : [{ item, ref: { identifier: member.item, occurrence: 1n } }];
        });
        const input = {
          carried,
          closing,
          context,
          endedBy: end.by,
          pending: pendingMembers,
          readAt: { microseconds: end.readAt },
          startedAt: { microseconds: rows.started },
          test,
          testSeed: processingSeed(rows.seed, rows.package, test.identifier),
          unpresented,
        } satisfies SittingInput;
        const grade = gradeSitting(input);
        if (grade.kind === "failed") {
          return yield* Effect.die(new CompletionFailed({ reason: grade.failure.kind }));
        }

        if (grade.kind === "refused") {
          return yield* Effect.die(new CompletionDrift({ path: rows.test }));
        }

        const proof = proofOf(grade);
        yield* sameDigest(rows.test, proof.inputDigest, end.inputDigest);

        const inputDigest = yield* digestOf(proof.inputDigest);
        const graded = yield* Effect.all(
          grade.members.map((member) =>
            Option.match(
              Option.fromNullishOr(rows.members.find(({ item }) => item === member.ref.identifier)),
              {
                onNone: () =>
                  Effect.die(
                    new CompletionFailed({ reason: `no member ${member.ref.identifier}` }),
                  ),
                onSome: ({ path }) =>
                  Effect.succeed<GradedAttempt>({
                    duration: 0n,
                    identifier: member.ref.identifier,
                    inputDigest,
                    path,
                    prior: member.prior,
                    readAt: end.readAt,
                    result: member.result,
                  }),
              },
            ),
          ),
        );

        return yield* completionParamsOf(
          graded,
          grade.kind === "done"
            ? Option.some({ stage: rows.stage, test: grade.test })
            : Option.none(),
        );
      }),
  });
});

/**
 * A sitting's completion graded in TypeScript and written in one statement with the call's
 * evaluations: read, pure grade, write, under the shell's one retry of a stale read
 * ({@link gradedWrite}).
 *
 * @param call - The application's completion read of the sitting, its one row, and its write over
 *   the completion's parameters (the call's own rows bound beside them).
 * @param replies - The call's replies to the sitting's attempts.
 * @param declines - The call's declines of them.
 * @param programs - The compiled programs.
 * @returns The write's outcome.
 */
export const completeSitting = <Outcome, E extends CallFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<CompletionRows, E, RR>;
    readonly write: (params: CompletionParams) => Effect.Effect<Outcome, E, WR>;
  },
  replies: readonly Reply[],
  declines: readonly Decline[],
  programs: Programs<E, PR>,
) => gradedWrite(call, (rows) => completionOf(rows, replies, declines, programs));
