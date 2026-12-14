/**
 * A sitting's pending grades completed in TypeScript once replies to their demands are recorded
 * (D7, D8): the completion read (`#ledger/grading/reads.ts` evaluationInputsOf), the rebuild of
 * each grade's input as of the read its pending grade was computed from ("Graded on a read",
 * "Ended on a read"), the grade again with the replies in, and the parameters of the graded
 * evaluation write (`#ledger/grading/writes.ts` evaluationGradedOf), built from the grades alone.
 *
 * - **An ended sitting** (its last part's end, `SittingEnd`): its end's grade rebuilt whole, as of
 *   that end's `EndRead` (the members its end closed, those it read as pending, those an earlier
 *   part's end at its instant closed pending, those carried and those never presented, each session
 *   as of that read, and what its CAT 1.0 engines fed, as the end's write left it, since every
 *   candidate session ends with its part), and graded again (`gradeSitting`), every recorded reply
 *   in.
 * - **A sitting not ended**: each ended part's grade still waiting on a demand rebuilt as of its
 *   end's `EndRead` (the members its end closed and those it read as pending) and graded again
 *   (`gradePart`); and each answer waiting on a demand no part's grade holds rebuilt as its grade
 *   read it, and graded again (`gradeAnswer`), every recorded reply in.
 *
 * A rebuilt input whose digest is not the one the ledger stored of its pending grade is a drift the
 * ledger's own record refuses: the write dies, never grading on inputs the pending grade never
 * read. A decline is no input (2026-11-26), so a grade with an application still unanswered stays
 * pending and writes nothing of it.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import { cellOf, feedbackOf } from "#ledger/evaluation-programs.ts";
import type { RubricReply } from "#ledger/evaluation-programs.ts";
import type { SittingKeyValue } from "#ledger/keys.ts";
import { gradeAnswer, gradePart, gradeSitting, processingSeed, proofOf } from "@qti-pie/processing";
import type {
  CarriedMember,
  ClosingMember,
  MemberGrade,
  MemberRef,
  SittingInput,
} from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import { digestOf, gradeParamsOf } from "#ledger/grading/params.ts";
import type { GradedAttempt, GradeParams } from "#ledger/grading/params.ts";
import { gradedWrite } from "#ledger/grading/shell.ts";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import {
  carriedResponsesOf,
  contextOf,
  declaredOf,
  fedOf,
  outcomesOf,
  pendingMemberOf,
  sittingProgramsFor,
  takeOf,
} from "#ledger/grading/sitting-input.ts";
import type {
  PendingRows,
  Programs,
  SubmissionRows,
  SubmitRows,
} from "#ledger/grading/sitting-input.ts";
import { rowsOf, valuesOf } from "#ledger/value-cells.ts";
import type { CellRows, ValueRows } from "#ledger/value-cells.ts";
import { itemKeyOf, sameItem } from "#ledger/item-of.ts";
import type { ItemOf } from "#ledger/item-of.ts";

/**
 * The completion read's row, as `evaluationInputsOf` gives it.
 */
export interface CompletionRows extends Pick<
  SubmitRows,
  | "child"
  | "contexts"
  | "fedItems"
  | "fedTest"
  | "members"
  | "package"
  | "parts"
  | "pending"
  | "seed"
  | "stage"
  | "started"
  | "test"
  | "unselected"
> {
  readonly carried: readonly (ValueRows &
    SubmissionRows & {
      readonly at: bigint;
      readonly completionStatus: string;
      readonly count: { readonly count: bigint };
      readonly package: g.Sha256;
      readonly path: string;
    })[];
  readonly endDurations: readonly (ItemOf & { readonly micros: bigint })[];
  readonly ends: readonly {
    readonly at: bigint;
    readonly inputDigest: Uint8Array;
    readonly part: bigint;
    readonly readAt: bigint;
  }[];
}

/**
 * A reply the call records: its attempt by its item document and instant, its operator's place, and
 * the grader's reply as processing reads it (`RecordedReply`: a levels reply with its levels, or a
 * zero-check, each with its feedback, empty for none), as its rows record it
 * (`#ledger/evaluation-programs.ts` evaluationRowsOf).
 */
export interface Reply {
  readonly at: bigint;
  readonly operator: bigint;
  readonly package: g.Sha256;
  readonly path: string;
  readonly reply: RubricReply;
}

/**
 * A decline the call records: its attempt by its item document and instant, and its operator's
 * place. A place declined and never replied is a declined place to its grade: every draw of it
 * declined, so no reply is left to wait for.
 */
export interface Decline {
  readonly at: bigint;
  readonly operator: bigint;
  readonly package: g.Sha256;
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
  | "reads"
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
  scope: Schema.String,
}) {}

/**
 * A completion the pure grader could not grade: a stated limit, never the candidate's.
 */
class CompletionFailed extends Schema.TaggedError<CompletionFailed>()("CompletionFailed", {
  reason: Schema.String,
}) {}

/**
 * A pending attempt's rows with the call's replies and declines to it joined to the recorded ones,
 * as the evaluator's write records them (`#ledger/evaluation-programs.ts` record): a reply or a
 * decline of an operator only while it has no reply recorded (`PendingApplication`), so a
 * recorded reply stands and the call's of the same operator records nothing; a reply the call
 * records is later than every one recorded.
 *
 * @param pending - The attempt's rows.
 * @param replies - The call's replies.
 * @param declines - The call's declines.
 * @returns The rows, every reply and decline the call records in.
 */
export const withReplies = (
  pending: PendingRows,
  replies: readonly Reply[],
  declines: readonly Decline[],
): PendingRows => {
  const recorded = new Set(pending.evaluations.map(({ operator }) => operator));
  const ownOf = <T extends ItemOf & { readonly at: bigint; readonly operator: bigint }>(
    rows: readonly T[],
  ) =>
    rows.filter(
      (row) => sameItem(row, pending) && row.at === pending.at && !recorded.has(row.operator),
    );
  const own = ownOf(replies);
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
      ...pending.evaluations,
      ...own.map(({ operator, reply }) => ({
        evaluated: later,
        operator,
        reply: cellOf(reply),
      })),
    ],
    feedbacks: [
      ...pending.feedbacks,
      ...own.flatMap(({ operator, reply }) => {
        const feedback = feedbackOf(reply);

        return feedback === undefined ? [] : [{ evaluated: later, feedback, operator }];
      }),
    ],
    levels: [
      ...pending.levels,
      ...own.flatMap(({ operator, reply }) =>
        reply.kind === "levels"
          ? reply.levels.map(({ criterion, level }) => ({
              criterion,
              evaluated: later,
              level: BigInt(level),
              operator,
            }))
          : [],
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
 * An item as a completion's defect names it: its package and its document.
 *
 * @param item - The item.
 * @returns Its name.
 */
const scopeOf = (item: ItemOf) => `${nameHexOf(item.package)} ${item.path}`;

/**
 * Whether a grade's digest is the one the ledger stored of it.
 *
 * @param scope - What it grades: an item, by its package and document, a part, or the
 *   sitting's test.
 * @param digest - The rebuilt input's digest.
 * @param stored - The ledger's.
 * @returns Nothing; a mismatch dies ({@link CompletionDrift}).
 */
const sameDigest = (scope: string, digest: { readonly sha256: string }, stored: Uint8Array) =>
  Effect.flatMap(digestOf(digest), (rebuilt) =>
    sameBytes(rebuilt, stored) ? Effect.void : Effect.die(new CompletionDrift({ scope })),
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
    reads: graded.reads,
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
  const memberOf = (each: ItemOf) =>
    Option.fromNullishOr(rows.members.find((member) => sameItem(member, each)));
  const sessionOf = (member: SubmitRows["members"][number]) => {
    const identifier = member.item;
    const seed = processingSeed(rows.seed, nameHexOf(member.package), identifier);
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
    Option.match(memberOf(each), {
      onNone: () => Effect.die(new CompletionFailed({ reason: `no member at ${scopeOf(each)}` })),
      onSome: (member) =>
        Effect.flatMap(sessionOf(member), ({ item, seed, take }) => {
          const ref: MemberRef = { identifier: member.item, occurrence: 1n };

          return Effect.map(
            pendingMemberOf(item, ref, take, seed, each, { context, test }),
            (built) => ({
              built,
              each,
              item,
              ref,
            }),
          );
        }),
    });

  let last = 0n;
  for (const { start } of rows.parts) {
    if (start > last) {
      last = start;
    }
  }

  const endOf = (part: bigint) => Option.fromNullishOr(rows.ends.find((end) => end.part === part));
  const readBy = (each: PendingRows, end: CompletionRows["ends"][number]) =>
    sameBytes(each.inputDigest, end.inputDigest);
  const endedBy = (each: PendingRows, part: bigint) => each.ends.some((end) => end.part === part);
  const pendingIn = (each: PendingRows, part: bigint) =>
    each.pendingIn.some((end) => end.part === part);
  const keyOf = (each: ItemOf & { readonly at: bigint }) =>
    `${itemKeyOf(each)}@${each.at.toString(10)}`;
  /**
   * The attempts an end's grade closed, each its attempt there, and those it read as pending, as
   * the grade's members: what a rebuild of that grade grades.
   *
   * @param end - The end.
   * @returns The closing and the pending members, and the rows they are of.
   */
  const endMembersOf = Effect.fnUntraced(function* endMembersOf(
    end: CompletionRows["ends"][number],
  ) {
    const closing: ClosingMember[] = [];
    const pendingMembers: ClosingMember[] = [];
    const read: PendingRows[] = [];
    for (const each of pending) {
      if (endedBy(each, end.part) && readBy(each, end)) {
        closing.push((yield* rebuilt(each)).built);
        read.push(each);
      } else if (pendingIn(each, end.part)) {
        pendingMembers.push((yield* rebuilt(each)).built);
        read.push(each);
      }
    }

    return { closing, pending: pendingMembers, rows: read } as const;
  });
  const gradedOfEnd = Effect.fnUntraced(function* gradedOfEnd(
    members: readonly MemberGrade[],
    end: CompletionRows["ends"][number],
    inputDigest: { readonly sha256: string },
  ) {
    const digest = yield* digestOf(inputDigest);
    const graded: GradedAttempt[] = [];
    for (const member of members) {
      const { package: pkg, path } = yield* Option.match(
        Option.fromNullishOr(rows.members.find(({ item }) => item === member.ref.identifier)),
        {
          onNone: () =>
            Effect.die(new CompletionFailed({ reason: `no member ${member.ref.identifier}` })),
          onSome: Effect.succeed,
        },
      );
      graded.push({
        duration: 0n,
        identifier: member.ref.identifier,
        inputDigest: digest,
        package: pkg,
        path,
        prior: member.prior,
        readAt: end.readAt,
        result: member.result,
      });
    }

    return graded;
  });

  return yield* Option.match(endOf(last), {
    onNone: () =>
      Effect.gen(function* parts() {
        const graded: GradedAttempt[] = [];
        const covered = new Set<string>();
        for (const end of rows.ends) {
          const members = yield* endMembersOf(end);
          if (members.rows.every((each) => each.processing.tag === "processed")) {
            continue;
          }

          const part = yield* Option.match(
            Option.fromNullishOr(rows.parts.find(({ start }) => start === end.part)),
            {
              onNone: () => Effect.die(new CompletionFailed({ reason: "no part of an end" })),
              onSome: (found) => Effect.succeed(found.part),
            },
          );
          const grade = gradePart({
            closing: members.closing,
            context,
            part,
            pending: members.pending,
            readAt: { microseconds: end.readAt },
            test,
          });
          if (grade.kind === "failed") {
            return yield* Effect.die(new CompletionFailed({ reason: grade.failure.kind }));
          }

          const { inputDigest } = proofOf(grade);
          yield* sameDigest(part, inputDigest, end.inputDigest);
          for (const attempt of yield* gradedOfEnd(grade.members, end, inputDigest)) {
            graded.push(attempt);
          }
          for (const each of members.rows) {
            covered.add(keyOf(each));
          }
        }

        for (const each of pending) {
          if (each.processing.tag === "processed" || covered.has(keyOf(each))) {
            continue;
          }

          const { built, ref } = yield* rebuilt(each);
          const grade = gradeAnswer({
            answered: { kind: "member", ref: ref.identifier, test },
            context,
            evaluations: built.evaluations,
            readAt: { microseconds: each.readAt },
            responses: built.responses,
            session: built.session,
          });
          if ("failure" in grade) {
            return yield* Effect.die(new CompletionFailed({ reason: grade.failure.kind }));
          }

          const proof = proofOf(grade);
          yield* sameDigest(scopeOf(each), proof.inputDigest, each.inputDigest);
          if (grade.result.kind !== "refused") {
            graded.push({
              duration: each.duration,
              identifier: ref.identifier,
              inputDigest: yield* digestOf(proof.inputDigest),
              package: each.package,
              path: each.path,
              prior: proof.prior,
              readAt: each.readAt,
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
        /**
         * Whether an attempt an earlier part's end at the sitting's end's instant closed waits on
         * a demand there: the sitting's end read it as pending.
         */
        const closedPendingHere = (each: PendingRows) =>
          each.demands.length > 0 &&
          rows.ends.some(
            (other) =>
              other.part !== last &&
              other.at === end.at &&
              endedBy(each, other.part) &&
              readBy(each, other),
          );
        for (const each of pending) {
          if (endedBy(each, last) && readBy(each, end)) {
            closing.push((yield* rebuilt(each)).built);
            placed.add(itemKeyOf(each));
          } else if (pendingIn(each, last) || closedPendingHere(each)) {
            pendingMembers.push((yield* rebuilt(each)).built);
            placed.add(itemKeyOf(each));
          }
        }
        const carried: CarriedMember[] = [];
        for (const each of rows.carried.filter((one) => !placed.has(itemKeyOf(one)))) {
          const member = yield* Option.match(memberOf(each), {
            onNone: () =>
              Effect.die(new CompletionFailed({ reason: `no member at ${scopeOf(each)}` })),
            onSome: Effect.succeed,
          });
          const { item, take } = yield* sessionOf(member);
          const values = yield* valuesOf(declaredOf(item, ["response", "outcome"]), each);
          placed.add(itemKeyOf(each));
          carried.push({
            duration:
              Number(rows.endDurations.find((one) => sameItem(one, each))?.micros ?? 0n) /
              1_000_000,
            item,
            numAttempts: each.count.count,
            outcomes: outcomesOf(item, values, each.completionStatus),
            ref: { identifier: member.item, occurrence: 1n },
            responses: yield* carriedResponsesOf(item, each, values, take),
            take,
          });
        }
        const unselected = new Set(rows.unselected.map(itemKeyOf));
        const unpresented = rows.members.flatMap((member) => {
          const item = items.get(member.item);

          return placed.has(itemKeyOf(member)) ||
            unselected.has(itemKeyOf(member)) ||
            item === undefined
            ? []
            : [{ item, ref: { identifier: member.item, occurrence: 1n } }];
        });
        const input = {
          carried,
          closing,
          context,
          fed: yield* fedOf(rows, items, test),
          pending: pendingMembers,
          readAt: { microseconds: end.readAt },
          startedAt: { microseconds: rows.started },
          test,
          testSeed: processingSeed(rows.seed, nameHexOf(rows.package), test.identifier),
          unpresented,
        } satisfies SittingInput;
        const grade = gradeSitting(input);
        if (grade.kind === "failed") {
          return yield* Effect.die(new CompletionFailed({ reason: grade.failure.kind }));
        }

        const proof = proofOf(grade);
        yield* sameDigest(rows.test, proof.inputDigest, end.inputDigest);

        return yield* completionParamsOf(
          yield* gradedOfEnd(grade.members, end, proof.inputDigest),
          grade.kind === "done"
            ? Option.some({ stage: rows.stage, test: grade.test })
            : Option.none(),
        );
      }),
  });
});

/**
 * A sitting's completion graded in TypeScript and written in one statement with the call's
 * evaluations: read, pure grade, write, once, a stale read answered as stale
 * ({@link gradedWrite}).
 *
 * @param call - The application's completion read of the sitting, its one row, and its write over
 *   the completion's parameters (the call's own rows bound beside them).
 * @param replies - The call's replies to the sitting's attempts.
 * @param declines - The call's declines of them.
 * @param programs - The compiled programs.
 * @returns The write's outcome.
 */
export const completeSitting = <Outcome, E, W extends gRuntime.CallError, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<CompletionRows, E, RR>;
    readonly write: (params: CompletionParams) => Effect.Effect<Outcome, W, WR>;
  },
  replies: readonly Reply[],
  declines: readonly Decline[],
  programs: Programs<E, PR>,
) => gradedWrite(call, (rows) => completionOf(rows, replies, declines, programs));
