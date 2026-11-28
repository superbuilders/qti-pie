/**
 * A sitting's submit graded in TypeScript: the parameters of its graded write
 * (`#ledger/grading/writes.ts` submitGradedOf), built from a `Graded<SittingGrade>` alone
 * ({@link submitParamsOf}), the one function that turns the pure grade into rows, so no other value
 * reaches the write (G5 §4).
 *
 * @module
 */
import type { SittingKeyValue } from "#ledger/keys.ts";
import type * as g from "@bjornpagen/grizzle";
import { gradeSitting, proofOf } from "@qti-pie/processing";
import type { Graded, MemberGrade, SittingGrade } from "@qti-pie/processing";
import { Effect, Schema } from "effect";
import { digestOf, GradeMismatch, gradeParamsOf } from "#ledger/grading/params.ts";
import type { GradeParams } from "#ledger/grading/params.ts";
import { gradedWrite } from "#ledger/grading/shell.ts";
import type { CallFailure } from "#ledger/grading/shell.ts";
import { sittingInputOf } from "#ledger/grading/sitting-input.ts";
import type { Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import type { CellRows } from "#ledger/value-cells.ts";

/**
 * The submit write's parameters: the grade's of each attempt the end writes; the members graded on
 * a save, by item document, with the save's instant in microseconds, and those graded on their
 * defaults; each item session's presented time the grade read; and, where the grade is done, the
 * run, one row, and the test's outcomes' cells.
 */
export interface SubmitParams extends GradeParams {
  readonly endDurations: SubmitRows["durations"];
  readonly endPending: readonly { readonly at: bigint; readonly path: string }[];
  readonly endRead: readonly { readonly inputDigest: g.Sha256; readonly readAt: bigint }[];
  readonly run: readonly { readonly stage: SittingKeyValue }[];
  readonly runFields: CellRows["fields"];
  readonly runMultiples: CellRows["multiples"];
  readonly runOrdereds: CellRows["ordereds"];
  readonly runSingles: CellRows["singles"];
  readonly submittedDefaults: readonly { readonly path: string }[];
  readonly submittedSaves: readonly { readonly path: string; readonly saved: bigint }[];
}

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
 * @param rows - The submit read's row it was computed from: the sitting's stage, the run's, its
 *   test's members' item documents and each item session's presented time.
 * @returns The parameters.
 */
export const submitParamsOf = Effect.fnUntraced(function* submitParamsOf(
  grade: Graded<SittingGrade>,
  rows: Pick<SubmitRows, "durations" | "members" | "pending" | "stage">,
) {
  const { stage } = rows;
  const documents = new Map(rows.members.map(({ item, path }) => [item, path]));
  const { inputDigest: digest, readAt } = proofOf(grade);
  const inputDigest = yield* digestOf(digest);
  const durationOf = (path: string) =>
    rows.durations.find((duration) => duration.path === path)?.micros ?? 0n;
  const members = yield* Effect.all(
    grade.members.map((member: MemberGrade) =>
      Effect.map(documentOf(documents, member.ref.identifier), (path) => ({ member, path })),
    ),
  );
  const graded = yield* gradeParamsOf(
    members.map(({ member, path }) => ({
      duration: durationOf(path),
      identifier: member.ref.identifier,
      inputDigest,
      path,
      prior: member.prior,
      readAt: readAt.microseconds,
      result: member.result,
    })),
  );
  const run = yield* rowsOf(grade.kind === "done" ? grade.test : new Map());

  return {
    ...graded,
    endDurations: rows.durations,
    endPending: rows.pending.map(({ at, path }) => ({ at, path })),
    endRead: [{ inputDigest, readAt: readAt.microseconds }],
    run: grade.kind === "done" ? [{ stage }] : [],
    runFields: run.fields,
    runMultiples: run.multiples,
    runOrdereds: run.ordereds,
    runSingles: run.singles,
    submittedDefaults: members.flatMap(({ member, path }) =>
      member.read.saved.kind === "default" ? [{ path }] : [],
    ),
    submittedSaves: members.flatMap(({ member, path }) =>
      member.read.saved.kind === "save" ? [{ path, saved: member.read.saved.at.microseconds }] : [],
    ),
  } satisfies SubmitParams;
});

/**
 * A sitting the pure grader could not grade: a stated limit reached or a value no variable may
 * hold (`Failed`), never a grade and never the candidate's, so the submit dies on it.
 */
class GradeFailed extends Schema.TaggedError<GradeFailed>()("GradeFailed", {
  reason: Schema.String,
}) {}

/**
 * A sitting's submit, graded in TypeScript: the application's submit read, the pure grade of it,
 * and the application's submit write (`#ledger/grading/writes.ts` submitGradedOf), built from the
 * grade alone, once more where the state moved under the grade (`#ledger/grading/shell.ts`). The
 * end submits every member without validation (QTI 3.0.1 §2.2.4: validate-responses governs an
 * individual part's per-item submission alone), and a stored value passed tier (a) at its save
 * (`#ledger/grading/save.ts`), so an end is never refused: its grade has no refused arm.
 *
 * @param call - The application's read and write.
 * @param call.read - Its submit read (`#ledger/grading/reads.ts` submitInputsOf), served clocked.
 * @param call.write - Its submit write, given the grade's parameters.
 * @param programs - The compiled programs (`#ledger/grading/programs.ts` programCache).
 * @returns The write's outcome.
 */
export const submitSitting = <Outcome, E extends CallFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<SubmitRows, E, RR>;
    readonly write: (params: SubmitParams) => Effect.Effect<Outcome, E, WR>;
  },
  programs: Programs<E, PR>,
) =>
  gradedWrite<SubmitRows, SubmitParams, Outcome, E, RR, WR, PR>(call, (rows) =>
    Effect.gen(function* submitGrade() {
      const grade = gradeSitting(yield* sittingInputOf(rows, programs));
      if (grade.kind === "failed") {
        return yield* Effect.die(new GradeFailed({ reason: grade.failure.kind }));
      }

      return yield* submitParamsOf(grade, rows);
    }),
  );
