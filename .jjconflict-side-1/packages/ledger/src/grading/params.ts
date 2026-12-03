/**
 * The rows a TypeScript grade writes of each attempt it graded (`#ledger/grading/writes.ts`
 * gradesOf), built from the grade alone ({@link gradeParamsOf}), the one function that turns a
 * member's result into rows, so no other value reaches the write (G5 §4): its processing or its
 * demands, the processed attempt it followed (L4), the read it was computed from (D4), its credit,
 * its marks and its outcomes' cells.
 *
 * @module
 */
import type { ItemResult, MemberGrade } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import * as g from "@bjornpagen/grizzle";
import { Effect, Schema } from "effect";
import { CompletionStatus } from "#ledger/ledger.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import { builtInStatus } from "#ledger/grading/sitting-input.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import type { CellRows } from "#ledger/value-cells.ts";

/**
 * A grade of a member its sitting's test does not hold, or a completion status outside QTI's
 * four: a grade of another sitting, or a broken grade, either a bug.
 */
export class GradeMismatch extends Schema.TaggedError<GradeMismatch>()("GradeMismatch", {
  identifier: Schema.String,
  reason: Schema.String,
}) {}

/**
 * A completion status as the ledger holds it.
 */
type Status = (typeof CompletionStatus.handles)[number];

/**
 * A row of a value list, with the item document of the attempt it is of.
 */
type AtPath<T> = T & { readonly path: string };

/**
 * The grade stratum's parameters: each graded attempt's rows, by its item document.
 */
export interface GradeParams {
  readonly credits: readonly AtPath<{
    readonly earned: number;
    readonly kind: "full" | "none" | "partial";
    readonly maximum: number;
  }>[];
  readonly demands: readonly AtPath<{ readonly operator: bigint }>[];
  readonly gradedFirst: readonly AtPath<object>[];
  readonly maximums: readonly AtPath<{ readonly maximum: number; readonly operator: bigint }>[];
  readonly gradedOn: readonly AtPath<{ readonly prior: bigint }>[];
  readonly marks: readonly AtPath<{
    readonly copies: bigint;
    readonly mark: "missed" | "right" | "wrong";
    readonly place: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }>[];
  readonly outcomeFields: readonly AtPath<CellRows["fields"][number]>[];
  readonly outcomeMultiples: readonly AtPath<CellRows["multiples"][number]>[];
  readonly outcomeOrdereds: readonly AtPath<CellRows["ordereds"][number]>[];
  readonly outcomeSingles: readonly AtPath<CellRows["singles"][number]>[];
  readonly processed: readonly AtPath<{ readonly completionStatus: Status }>[];
  readonly unscored: readonly AtPath<object>[];
  readonly reads: readonly AtPath<{
    readonly duration: bigint;
    readonly inputDigest: g.Sha256;
    readonly readAt: bigint;
  }>[];
}

/**
 * One graded attempt: its item document, the processed attempt its grade followed and its result.
 */
export interface GradedAttempt {
  /**
   * The presented time of its item session the grade read, in microseconds.
   */
  readonly duration: bigint;
  readonly identifier: string;
  /**
   * The digest of the grade's whole input (its proof's `inputDigest`).
   */
  readonly inputDigest: g.Sha256;
  readonly path: string;
  readonly prior: MemberGrade["prior"];
  /**
   * The instant of the read the grade was computed from, in microseconds.
   */
  readonly readAt: bigint;
  readonly result: ItemResult;
}

/**
 * A grade's digest as the ledger stores it, from the 64 lowercase hex digits processing gives.
 *
 * @param digest - The digest.
 * @returns Its bytes, or the mismatch, a defect.
 */
export const digestOf = (digest: { readonly sha256: string }): Effect.Effect<g.Sha256> => {
  const read = g.Sha256.fromHex(digest.sha256);

  return read.ok
    ? Effect.succeed(read.value)
    : Effect.die(new GradeMismatch({ identifier: digest.sha256, reason: "digest not hex" }));
};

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
 * The grade stratum's parameters from the attempts a grade graded.
 *
 * @param attempts - Each graded attempt.
 * @returns The parameters.
 */
export const gradeParamsOf = Effect.fnUntraced(function* gradeParamsOf(
  attempts: readonly GradedAttempt[],
) {
  const done = attempts.flatMap(({ identifier, path, result }) =>
    result.kind === "done" || result.kind === "unscored" ? [{ identifier, path, result }] : [],
  );
  const processed = yield* Effect.all(
    done.map(({ identifier, path, result }) =>
      Effect.map(statusOf(identifier, result.completionStatus), (completionStatus) => ({
        completionStatus,
        path,
      })),
    ),
  );
  const outcomes = yield* Effect.all(
    done.map(({ path, result }) =>
      Effect.map(
        rowsOf(new Map([...result.outcomes].filter(([variable]) => variable !== builtInStatus))),
        (rows) => ({ path, rows }),
      ),
    ),
  );
  const marks = yield* Effect.all(
    done
      .flatMap(({ path, result }) =>
        [...result.marks].flatMap(([variable, each]) =>
          each.map((mark) => ({ mark, path, variable })),
        ),
      )
      .map(({ mark, path, variable }) =>
        Effect.map(rowsOf(new Map([[variable, mark.value]])), (rows) =>
          rows.singles.map(({ value }) => ({
            copies: BigInt(mark.copies),
            mark: mark.mark,
            path,
            place: BigInt(mark.place),
            value,
            variable,
          })),
        ),
      ),
  );
  const withPath = <T>(pick: (rows: CellRows) => readonly T[]) =>
    outcomes.flatMap(({ path, rows }) => pick(rows).map((row) => ({ ...row, path })));

  return {
    credits: done.flatMap(({ path, result }) =>
      result.kind === "done" && result.credit !== undefined ? [{ ...result.credit, path }] : [],
    ),
    demands: attempts.flatMap(({ path, result }) =>
      result.kind === "pending"
        ? result.demands.map((demand) => ({ operator: BigInt(demand.place), path }))
        : [],
    ),
    gradedFirst: attempts.flatMap(({ path, prior }) => (prior.kind === "none" ? [{ path }] : [])),
    gradedOn: attempts.flatMap(({ path, prior }) =>
      prior.kind === "processed" ? [{ path, prior: prior.at.microseconds }] : [],
    ),
    marks: marks.flat(),
    maximums: attempts.flatMap(({ path, result }) =>
      result.kind === "pending"
        ? result.demands.flatMap(({ maximum, place }) =>
            maximum?.kind === "single" && (maximum.base === "float" || maximum.base === "integer")
              ? [{ maximum: Number(maximum.value), operator: BigInt(place), path }]
              : [],
          )
        : [],
    ),
    outcomeFields: withPath((rows) => rows.fields),
    outcomeMultiples: withPath((rows) => rows.multiples),
    outcomeOrdereds: withPath((rows) => rows.ordereds),
    outcomeSingles: withPath((rows) => rows.singles),
    processed,
    reads: attempts.map(({ duration, inputDigest, path, readAt }) => ({
      duration,
      inputDigest,
      path,
      readAt,
    })),
    unscored: done.flatMap(({ path, result }) => (result.kind === "unscored" ? [{ path }] : [])),
  } satisfies GradeParams;
});

/**
 * Two grades' stratum parameters as one write takes them: each list the one's then the other's, the
 * attempts of each graded once (an answer's, and those the ends its move made wrote).
 *
 * @param first - One grade's parameters.
 * @param second - The other's.
 * @returns Both.
 */
export const bothGrades = (first: GradeParams, second: GradeParams): GradeParams => ({
  credits: [...first.credits, ...second.credits],
  demands: [...first.demands, ...second.demands],
  gradedFirst: [...first.gradedFirst, ...second.gradedFirst],
  gradedOn: [...first.gradedOn, ...second.gradedOn],
  marks: [...first.marks, ...second.marks],
  maximums: [...first.maximums, ...second.maximums],
  outcomeFields: [...first.outcomeFields, ...second.outcomeFields],
  outcomeMultiples: [...first.outcomeMultiples, ...second.outcomeMultiples],
  outcomeOrdereds: [...first.outcomeOrdereds, ...second.outcomeOrdereds],
  outcomeSingles: [...first.outcomeSingles, ...second.outcomeSingles],
  processed: [...first.processed, ...second.processed],
  reads: [...first.reads, ...second.reads],
  unscored: [...first.unscored, ...second.unscored],
});
