/**
 * An answer or a skip in an individual part, or of an item stage's item ({@link answerStageItem}),
 * graded in TypeScript (D14): its read (`#ledger/grading/reads.schema.ts` answerInputsOf) as the
 * pure grader's input ({@link answerInputOf}), the grade (`@qti-pie/processing` gradeAnswer), and
 * the parameters of its graded write (`#ledger/grading/writes.schema.ts` answerGradedOf), built
 * from the `Graded<AnswerGrade>` alone ({@link answerParamsOf}). A grade that refuses the answer
 * (§7.19.7) writes nothing: the shell answers the refusal and never calls the write. A move on
 * (`next`) into a later part ends every part it leaves, so the answer reads that move too
 * (`#ledger/grading/reads.schema.ts` moveInputsOf), and its write carries the grades of those
 * parts' ends (`#ledger/grading/end.ts` endParamsOf), the answered member left out of them, since
 * its answer is its attempt. In a test with an adaptive section a CAT 1.0 step may decide the move
 * instead of the candidate (`#ledger/cat-step.ts` catAnswerStep), between the grade and the move's
 * read, so the move read is of the member the step presents, and the ends the move makes grade the
 * variables the step's engines fed at the values the write leaves them (`#ledger/cat-step.ts`
 * withFed; reading `cat-processing-order`).
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import { gradeAnswer, processingSeed, proofOf } from "@qti-pie/processing";
import type {
  AnswerGrade,
  AnswerInput,
  CompiledItem,
  Graded,
  ItemSession,
  Prior,
  Seed,
  Take,
} from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import {
  catAnswerStep,
  finishParamsOf,
  nextRowsOf,
  noFinish,
  undecided,
  withFed,
} from "#ledger/cat-step.ts";
import type { CatEnv, CatRows, CatStep, FinishParams, NextMember } from "#ledger/cat-step.ts";
import type { CatParams } from "#ledger/cat-writes.ts";
import type { CatEngineUnbound } from "#ledger/cat/registrations.ts";
import type { CatEngines } from "#ledger/cat/seam.ts";
import { endParamsOf, noEnd } from "#ledger/grading/end.ts";
import type { EndParams } from "#ledger/grading/end.ts";
import { bothGrades, digestOf, gradeParamsOf } from "#ledger/grading/params.ts";
import type { GradeParams } from "#ledger/grading/params.ts";
import {
  absent,
  closed,
  committedOf,
  gradedWrite,
  type WriteFailure,
} from "#ledger/grading/shell.ts";
import type { Closed, Committed, Found, WrittenSnapshot } from "#ledger/grading/shell.ts";
import {
  contextOf,
  declaredOf,
  everyResponse,
  outcomesOf,
  sittingProgramsFor,
  stageTakeOf,
  takeOf,
} from "#ledger/grading/sitting-input.ts";
import type { CurrentValues, Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { rowsOf, valuesOf } from "#ledger/value-cells.ts";
import type { CellRows, ValueRows } from "#ledger/value-cells.ts";
import type { AttemptProcessingValue } from "#ledger/ledger.ts";
import { sameItem } from "#ledger/item-of.ts";
import type { ItemOf } from "#ledger/item-of.ts";

/**
 * The answer read's row, as `answerInputsOf` gives it.
 */
export interface AnswerRows extends Pick<
  SubmitRows,
  "child" | "contexts" | "members" | "readAt" | "seed" | "stage" | "test"
> {
  readonly attempts: readonly (ValueRows & {
    readonly at: bigint;
    readonly path: string;
    readonly processing: AttemptProcessingValue;
  })[];
  readonly count: { readonly count: bigint };
  readonly duration: readonly { readonly micros: bigint }[];
  readonly item: string;
  /**
   * The answered item's package, the test's or the one a `qti-package:` item ref names (spec
   * reading `package-item-ref`).
   */
  readonly package: g.Sha256;
  readonly path: string;
  /**
   * The sitting's test's package.
   */
  readonly testPackage: g.Sha256;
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
  readonly submittedDefaults: readonly ItemOf[];
}

/**
 * The write's parameters of an answer whose move a CAT 1.0 step decided
 * (`#ledger/grading/writes.schema.ts` catAnswerGradedOf): the answer's, the step's CAT strata's,
 * the member it presents next (`next`), the engine's choice, which stands for the candidate's, and,
 * where the step finished the test, the section past which nothing follows (`finish`) and the
 * answer's own attempt where the finish's grade read it as pending (`finishPending`), the finish's
 * grade the answer's ends' (`#ledger/cat-step.ts` FinishParams).
 */
export interface CatAnswerParams extends AnswerParams, CatParams {
  readonly finish: FinishParams["finish"];
  readonly finishPending: FinishParams["finishPending"];
  readonly next: readonly { readonly item: string }[];
}

/**
 * An item stage's answer write's parameters (`#ledger/grading/writes.schema.ts`
 * itemAnswerGradedOf): the grade's of its attempt, the responses it graded as the snapshot's value
 * lists, and the session's item document where it graded its defaults.
 */
export interface ItemAnswerParams extends GradeParams, CellRows {
  readonly submittedDefaults: readonly ItemOf[];
}

/**
 * The rows of an item session an answer read gives, a member's and an item stage's alike: its
 * latest attempt (at most one row), its attempts counted and its presented time.
 */
type SessionRows = Pick<AnswerRows, "attempts" | "count" | "duration">;

/**
 * An item session as an answer to it reads it, given its item's program, its take and its seed:
 * its presented time and attempts, and the attempt its values in force follow, with that attempt's
 * values. The one reading of a session's rows, a member's and an item stage's alike.
 *
 * @param item - The item's program.
 * @param take - The session's take.
 * @param seed - The session's seed.
 * @param rows - The session's rows.
 * @returns The latest attempt's values (none before the first) and the session.
 */
const sessionOf = Effect.fnUntraced(function* sessionOf(
  item: CompiledItem,
  take: Take,
  seed: Seed,
  rows: SessionRows,
) {
  const latest = Option.fromNullishOr(rows.attempts[0]);
  const values = yield* Option.match(latest, {
    onNone: () => Effect.succeed(new Map<string, Value>()),
    onSome: (attempt) => valuesOf(declaredOf(item, ["response", "outcome"]), attempt),
  });
  const prior: Prior = Option.match(latest, {
    onNone: () => ({ kind: "none" }),
    onSome: ({ at, processing }) =>
      processing.tag === "processed"
        ? {
            at: { microseconds: at },
            kind: "processed",
            outcomes: outcomesOf(item, values, processing.completionStatus),
          }
        : { kind: "none" },
  });

  return {
    current: Option.match(latest, {
      onNone: (): CurrentValues => ({ kind: "unattempted" }),
      onSome: (): CurrentValues => ({ kind: "attempted", values }),
    }),
    session: {
      duration: Number(rows.duration[0]?.micros ?? 0n) / 1_000_000,
      numAttempts: rows.count.count,
      prior,
      seed,
      take,
    } satisfies ItemSession,
  } as const;
});

/**
 * A member's item session as an answer to it and a save of it read it: its item's program, the
 * sitting's context, its take under its seed ({@link sessionOf}).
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
  const { test } = yield* sittingProgramsFor(
    { members: rows.members, package: rows.testPackage, test: rows.test },
    programs,
  );
  const item = yield* programs.item({ package: rows.package, path: rows.path });
  const context = yield* contextOf(test, rows.contexts);
  const seed = processingSeed(rows.seed, nameHexOf(rows.package), rows.item);
  const take = yield* takeOf(test, item, rows.item, context, seed);
  const { current, session } = yield* sessionOf(item, take, seed, rows);

  return { context, current, item, session, test } as const;
});

/**
 * The item-stage answer read's row, as `itemAnswerInputsOf` gives it: the stage's key, the item's
 * package and document, the stage's decision seed, the read's instant, the session's rows and the
 * stage's context rows.
 */
export interface ItemAnswerRows
  extends
    Pick<AnswerRows, "child" | "contexts" | "package" | "path" | "readAt" | "seed" | "stage">,
    SessionRows {}

/**
 * An item stage's item session as an answer to it reads it: its item's program, the stage's
 * context by the item's context declarations, its take under its seed (`processingSeed` of the
 * stage's decision seed, its package and the item's identifier, as its opening draws it,
 * `#ledger/served-item.ts` openSessionItem) with no test's template defaults
 * ({@link sessionOf}).
 *
 * @param rows - The item-stage answer read's row.
 * @param programs - The compiled programs.
 * @returns The item, the context, the latest attempt's values and the session.
 */
export const stageSessionOf = Effect.fnUntraced(function* stageSessionOf<E, R>(
  rows: ItemAnswerRows,
  programs: Programs<E, R>,
) {
  const item = yield* programs.item({ package: rows.package, path: rows.path });
  const context = yield* contextOf(item, rows.contexts);
  const seed = processingSeed(rows.seed, nameHexOf(rows.package), item.identifier);
  const take = yield* stageTakeOf(item, context, seed);
  const { current, session } = yield* sessionOf(item, take, seed, rows);

  return { context, current, item, session } as const;
});

/**
 * What an answer submits as the grader reads it: the posted values, every response named
 * (`everyResponse`), or the default submission.
 *
 * @param posted - What the candidate submitted.
 * @param item - The item's program.
 * @param current - The session's current values.
 * @param take - The session's take.
 * @returns The responses.
 */
const responsesOf = (
  posted: Posted,
  item: CompiledItem,
  current: CurrentValues,
  take: Take,
): AnswerInput["responses"] =>
  posted.kind === "posted"
    ? { kind: "posted", values: everyResponse(item, posted.values, current, take) }
    : posted;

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
    responses: responsesOf(posted, item, current, session.take),
    session,
  } satisfies AnswerInput;
});

/**
 * An item stage's answer as the pure grader's input: its item answered alone, in no test part, so
 * no validation holds it back (`@qti-pie/processing` Answered `item`).
 *
 * @param rows - The item-stage answer read's row.
 * @param posted - What the candidate submitted.
 * @param programs - The compiled programs.
 * @returns The grader's input.
 */
export const itemAnswerInputOf = Effect.fnUntraced(function* itemAnswerInputOf<E, R>(
  rows: ItemAnswerRows,
  posted: Posted,
  programs: Programs<E, R>,
) {
  const { context, current, item, session } = yield* stageSessionOf(rows, programs);

  return {
    answered: { item, kind: "item" } as const,
    context,
    evaluations: new Map(),
    readAt: { microseconds: rows.readAt },
    responses: responsesOf(posted, item, current, session.take),
    session,
  } satisfies AnswerInput;
});

/**
 * An attempt's write's parameters from its answer's grade, a member's and an item stage's alike:
 * the grade's of its attempt, the responses it graded as the snapshot's value lists, and the
 * session's item document where it graded its defaults.
 *
 * @param grade - The answer's grade.
 * @param result - Its result, admitted.
 * @param rows - The session's item document, the identifier it is answered by and its presented
 *   time.
 * @returns The parameters.
 */
export const attemptParamsOf = Effect.fnUntraced(function* attemptParamsOf(
  grade: Graded<AnswerGrade>,
  result: Exclude<AnswerGrade["result"], Refused>,
  rows: Pick<AnswerRows, "duration" | "package" | "path"> & { readonly identifier: string },
) {
  const proof = proofOf(grade);
  const graded = yield* gradeParamsOf([
    {
      duration: rows.duration[0]?.micros ?? 0n,
      identifier: rows.identifier,
      inputDigest: yield* digestOf(proof.inputDigest),
      package: rows.package,
      path: rows.path,
      prior: proof.prior,
      readAt: proof.readAt.microseconds,
      result,
    },
  ]);
  const responses = yield* rowsOf(grade.responses);

  return {
    ...graded,
    ...responses,
    submittedDefaults: proof.responses.some(({ saved }) => saved.kind === "default")
      ? [{ package: rows.package, path: rows.path }]
      : [],
  } satisfies ItemAnswerParams;
});

/**
 * The answer write's parameters from its grade: its attempt's ({@link attemptParamsOf}) and the
 * end strata's of the parts its move ends, their grades beside its own.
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
  rows: Pick<AnswerRows, "duration" | "item" | "package" | "path">,
  ends: EndParams,
) {
  const attempt = yield* attemptParamsOf(grade, result, {
    duration: rows.duration,
    identifier: rows.item,
    package: rows.package,
    path: rows.path,
  });

  return { ...ends, ...attempt, ...bothGrades(attempt, ends) } satisfies AnswerParams;
});

/**
 * An answer the pure grader could not grade: a stated limit reached or a value no variable may
 * hold (`Failed`), never the candidate's, so the answer dies on it.
 */
class AnswerFailed extends Schema.TaggedError<AnswerFailed>()("AnswerFailed", {
  reason: Schema.String,
}) {}

/**
 * What an application's answer write and save write answer: at least their read-back `snapshot`
 * (`#ledger/sitting-programs.schema.ts` answerAttempt, saveTestItem), the snapshot the call added,
 * which the driver reads as committed or closed (`committedOf`), so no application's write stands
 * for a committed answer without its row.
 */
export interface SnapshotWritten {
  readonly snapshot: readonly WrittenSnapshot[];
}

/**
 * What an application's item-stage answer write answers: at least its read-back `attempt`
 * (`#ledger/grading/writes.schema.ts` itemAnswerGradedOf), the attempt the call added, which the
 * driver reads as committed or closed (`committedOf`).
 */
export interface AttemptWritten {
  readonly attempt: readonly WrittenSnapshot[];
}

/**
 * A move's read with the answered member left out: its answer is its attempt, written beside the
 * ends its move makes, so no end closes or grades it.
 *
 * @param rows - The move's read's row.
 * @param answered - The answered member's item.
 * @returns The row, the member left out of its closing, attempts and pending rows.
 */
const withoutMember = (rows: SubmitRows, answered: ItemOf): SubmitRows => ({
  ...rows,
  attempts: rows.attempts.filter((each) => !sameItem(each, answered)),
  closing: rows.closing.filter((each) => !sameItem(each, answered)),
  pending: rows.pending.filter((each) => !sameItem(each, answered)),
});

/**
 * The parameters an answer's grade builds: its write's, the answer's alone or with a CAT step's
 * ({@link CatAnswerParams}, `cat`), or its refusal or its closed session, which write nothing.
 */
type AnswerBuilt =
  | { readonly _tag: "answer"; readonly params: AnswerParams }
  | { readonly _tag: "cat"; readonly params: CatAnswerParams }
  | AnswerRefused
  | Closed;

/**
 * An answer graded in TypeScript and written in one statement: read, pure grade, write, once, a
 * stale read answered as its own arm ({@link gradedWrite}, `Stale`). Where its sitting's test has
 * an adaptive section, the answer also reads the sitting's CAT rows (`#ledger/cat-reads.schema.ts`
 * catInputsOf), and after the grade a CAT 1.0 step may decide the move, calling its engine
 * (`#ledger/cat-step.ts` catAnswerStep): the member the write presents then is the step's, and the
 * write the answer's with the step's strata (`#ledger/grading/writes.schema.ts` catAnswerGradedOf).
 * The move's read, of the parts it ends, is made at the member the move presents, the step's or the
 * candidate's, once that is decided. Where the step finished the test (`#ledger/cat-step.ts`
 * CatFinish) nothing is presented and no move is read: the write's ends are the finish's, graded
 * over the step's read with the answered member as the answer graded it (`finishParamsOf`).
 *
 * @param call - The application's reads and writes, each a call of its own served members: its
 *   read of the answer (served clocked, its `readAt` the database's), its one row `found`, or
 *   `absent` where no item session is open; its CAT read of the sitting, its one row `found`, or
 *   `absent` where its test has no adaptive section; the member the candidate named next
 *   (`NextMember`: `next`, or `last` where the candidate named none); its read
 *   of the move to a member (`moveInputsOf` at the member, behind the parts it would end), `absent`
 *   where it ends none; and its writes, the answer's and the answer's with a CAT step's, over the
 *   grade's parameters.
 * @param posted - What the candidate submitted.
 * @param env - The compiled programs and what a CAT step reads beside its row.
 * @returns The committed attempt, its one read-back row beside the write's outcome; or the
 *   refusal, or the closed session, at the read or at the write (its read-back empty), which wrote
 *   nothing; or the stale arm.
 */
export const answerItem = <Outcome extends SnapshotWritten, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly cat: Effect.Effect<Found<CatRows>, E, RR>;
    readonly catWrite: (params: CatAnswerParams) => Effect.Effect<Outcome, W, WR>;
    readonly move: (item: string) => Effect.Effect<Found<SubmitRows>, E, PR>;
    readonly next: NextMember;
    readonly read: Effect.Effect<Found<AnswerRows>, E, RR>;
    readonly write: (params: AnswerParams) => Effect.Effect<Outcome, W, WR>;
  },
  posted: Posted,
  env: CatEnv<E, PR>,
) =>
  gradedWrite<
    { readonly answer: Found<AnswerRows>; readonly cat: Found<CatRows> },
    AnswerBuilt,
    AnswerRefused | Closed | Committed<Outcome["snapshot"][number], Outcome>,
    E | CatEngineUnbound,
    W,
    RR,
    WR,
    PR | CatEngines
  >(
    {
      read: Effect.all({ answer: call.read, cat: call.cat }),
      write: (built) => {
        switch (built._tag) {
          case "answer": {
            return Effect.flatMap(call.write(built.params), (outcome) =>
              committedOf(outcome, outcome.snapshot),
            );
          }
          case "cat": {
            return Effect.flatMap(call.catWrite(built.params), (outcome) =>
              committedOf(outcome, outcome.snapshot),
            );
          }
          case "closed":
          case "refused": {
            return Effect.succeed(built);
          }
        }
      },
    },
    ({ answer, cat }) =>
      answer.kind === "absent"
        ? Effect.succeed(closed)
        : Effect.gen(function* answerGrade() {
            const { rows } = answer;
            const input = yield* answerInputOf(rows, posted, env.programs);
            const grade = gradeAnswer(input);
            if ("failure" in grade) {
              return yield* Effect.die(new AnswerFailed({ reason: grade.failure.kind }));
            }

            const { result } = grade;
            if (result.kind === "refused") {
              return { _tag: "refused", admission: result.admission } as const;
            }

            const step: CatStep =
              cat.kind === "found"
                ? yield* catAnswerStep(env, cat.rows, {
                    duration: rows.duration[0]?.micros ?? 0n,
                    next: call.next,
                    package: rows.package,
                    path: rows.path,
                    readAt: rows.readAt,
                    responses: grade.responses,
                    result,
                    submitted: posted.kind,
                  })
                : undecided;
            if (step.kind === "decided" && step.move.finish.kind === "finished") {
              const item = yield* env.programs.item({ package: rows.package, path: rows.path });
              const finished = yield* finishParamsOf(env.programs, step.move.finish.finish, [
                {
                  member: {
                    evaluations: new Map(),
                    item,
                    ref: { identifier: rows.item, occurrence: 1n },
                    responses: input.responses,
                    session: input.session,
                  },
                  package: rows.package,
                  path: rows.path,
                  result,
                },
              ]);
              const params = yield* answerParamsOf(grade, result, rows, finished.ends);

              return {
                _tag: "cat",
                params: {
                  ...params,
                  ...step.move.params,
                  finish: finished.finish.finish,
                  finishPending: finished.finish.finishPending,
                  next: nextRowsOf(step.move.next),
                },
              } as const;
            }

            const next = step.kind === "decided" ? step.move.next : call.next;
            const moved: Found<SubmitRows> =
              next.kind === "last" ? absent : yield* call.move(next.item);
            const ends =
              moved.kind === "absent"
                ? noEnd
                : yield* endParamsOf(
                    step.kind === "decided"
                      ? withFed(withoutMember(moved.rows, rows), step.move.params)
                      : withoutMember(moved.rows, rows),
                    env.programs,
                  );
            const params = yield* answerParamsOf(grade, result, rows, ends);

            return step.kind === "decided"
              ? ({
                  _tag: "cat",
                  params: {
                    ...params,
                    ...step.move.params,
                    finish: noFinish.finish,
                    finishPending: noFinish.finishPending,
                    next: nextRowsOf(next),
                  },
                } as const)
              : ({ _tag: "answer", params } as const);
          }),
  );

/**
 * An answer or a skip of an item stage's item, graded in TypeScript and written in one statement:
 * the item-stage answer read (`#ledger/grading/reads.schema.ts` itemAnswerInputsOf), the pure grade
 * of the item answered alone (`gradeAnswer`, the sitting's member's one grader), and the item-stage
 * graded write (`#ledger/grading/writes.schema.ts` itemAnswerGradedOf), its grade rows the sitting
 * writes' one stratum, once, a stale read answered as its own arm ({@link gradedWrite}). A grade
 * that refuses the answer writes nothing.
 *
 * @param call - The application's item-stage answer read (served clocked, its `readAt` the
 *   database's), its one row `found`, or `absent` where no item session is open, and its write,
 *   over the grade's parameters.
 * @param posted - What the candidate submitted.
 * @param programs - The compiled programs.
 * @returns The committed attempt, its one read-back row beside the write's outcome; or the
 *   refusal, or the closed session, at the read or at the write (its read-back empty), which wrote
 *   nothing; or the stale arm.
 */
export const answerStageItem = <
  Outcome extends AttemptWritten,
  E,
  W extends WriteFailure,
  RR,
  WR,
  PR,
>(
  call: {
    readonly read: Effect.Effect<Found<ItemAnswerRows>, E, RR>;
    readonly write: (params: ItemAnswerParams) => Effect.Effect<Outcome, W, WR>;
  },
  posted: Posted,
  programs: Programs<E, PR>,
) =>
  gradedWrite<
    Found<ItemAnswerRows>,
    ItemAnswerParams | AnswerRefused | Closed,
    AnswerRefused | Closed | Committed<Outcome["attempt"][number], Outcome>,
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
          : Effect.flatMap(call.write(params), (outcome) => committedOf(outcome, outcome.attempt)),
    },
    (found) =>
      found.kind === "absent"
        ? Effect.succeed(closed)
        : Effect.gen(function* stageGrade() {
            const { rows } = found;
            const input = yield* itemAnswerInputOf(rows, posted, programs);
            const grade = gradeAnswer(input);
            if ("failure" in grade) {
              return yield* Effect.die(new AnswerFailed({ reason: grade.failure.kind }));
            }

            const { result } = grade;
            if (result.kind === "refused") {
              return { _tag: "refused", admission: result.admission } as const;
            }

            return yield* attemptParamsOf(grade, result, {
              duration: rows.duration,
              identifier: input.answered.item.identifier,
              package: rows.package,
              path: rows.path,
            });
          }),
  );
