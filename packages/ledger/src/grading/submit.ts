/**
 * A sitting's submit graded in TypeScript: the parameters of its graded write
 * (`#ledger/grading/writes.ts` submitGradedOf), built from a `Graded<SittingGrade>` alone
 * ({@link submitParamsOf}), the one function that turns the pure grade into rows, so no other value
 * reaches the write (G5 §4).
 *
 * @module
 */
import type { Graded, MemberGrade, SittingGrade, Value } from "@qti-pie/processing";
import { Effect, Schema } from "effect";
import { CompletionStatus } from "#ledger/ledger.ts";

/**
 * A grade of a member its sitting's test does not hold, or a completion status outside QTI's
 * four: a grade of another sitting, or a broken grade, either a bug.
 */
class GradeMismatch extends Schema.TaggedError<GradeMismatch>()("GradeMismatch", {
  identifier: Schema.String,
  reason: Schema.String,
}) {}

/**
 * A completion status as the ledger holds it.
 */
type Status = (typeof CompletionStatus.handles)[number];

/**
 * The submit write's parameters, its value-independent arms: the members graded on a save, by item
 * document, with the save's instant in microseconds; those graded on their defaults; each processed
 * member's completion status; each demand by its operator's place; and the run, one row where the
 * grade is done.
 */
export interface SubmitParams {
  readonly demands: readonly { readonly operator: bigint; readonly path: string }[];
  readonly processed: readonly { readonly completionStatus: Status; readonly path: string }[];
  readonly run: readonly { readonly stage: bigint }[];
  readonly submittedDefaults: readonly { readonly path: string }[];
  readonly submittedSaves: readonly { readonly path: string; readonly saved: bigint }[];
}

/**
 * A completion status as the ledger holds it, from the identifier the grade set (QTI 3.0.1
 * §2.2.2.3: one of four).
 *
 * @param identifier - The member's item ref.
 * @param status - The `completionStatus` the grade left.
 * @returns The status, or the mismatch, a defect.
 */
const statusOf = (identifier: string, status: Value): Effect.Effect<Status> => {
  const handle =
    status.kind === "single" && status.base === "identifier"
      ? CompletionStatus.handles.find((each) => each === status.value)
      : undefined;

  return handle === undefined
    ? Effect.die(new GradeMismatch({ identifier, reason: "completionStatus outside QTI's four" }))
    : Effect.succeed(handle);
};

/**
 * A member's item document, by its item ref.
 *
 * @param documents - The sitting's test's members' item documents, by item ref.
 * @param member - The member's item ref.
 * @returns The document, or the mismatch, a defect.
 */
const documentOf = (documents: ReadonlyMap<string, string>, member: string) => {
  const path = documents.get(member);

  return path === undefined
    ? Effect.die(new GradeMismatch({ identifier: member, reason: "no member of the test" }))
    : Effect.succeed(path);
};

/**
 * The submit write's parameters from the sitting's grade.
 *
 * @param grade - The sitting's grade, the evaluator's alone.
 * @param documents - The sitting's test's members' item documents, by item ref.
 * @param stage - The sitting's stage, the run's.
 * @returns The parameters.
 */
export const submitParamsOf = Effect.fnUntraced(function* submitParamsOf(
  grade: Graded<SittingGrade>,
  documents: ReadonlyMap<string, string>,
  stage: bigint,
) {
  const members = yield* Effect.forEach(grade.members, (member: MemberGrade) =>
    Effect.map(documentOf(documents, member.ref.identifier), (path) => ({ member, path })),
  );
  const processed = yield* Effect.forEach(
    members.flatMap(({ member, path }) =>
      member.result.kind === "done"
        ? [{ path, ref: member.ref, status: member.result.completionStatus }]
        : [],
    ),
    ({ path, ref, status }) =>
      Effect.map(statusOf(ref.identifier, status), (completionStatus) => ({
        completionStatus,
        path,
      })),
  );
  const demands =
    grade.kind === "pending"
      ? yield* Effect.forEach(grade.demands, (demand) =>
          Effect.map(documentOf(documents, demand.ref.identifier), (path) => ({
            operator: BigInt(demand.place),
            path,
          })),
        )
      : [];

  return {
    demands,
    processed,
    run: grade.kind === "done" ? [{ stage }] : [],
    submittedDefaults: members.flatMap(({ member, path }) =>
      member.read.saved.kind === "default" ? [{ path }] : [],
    ),
    submittedSaves: members.flatMap(({ member, path }) =>
      member.read.saved.kind === "save" ? [{ path, saved: member.read.saved.at.microseconds }] : [],
    ),
  } satisfies SubmitParams;
});
