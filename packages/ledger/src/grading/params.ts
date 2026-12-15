/**
 * The rows a TypeScript grade writes of each attempt it graded (`#ledger/grading/writes.schema.ts`
 * gradesOf), built from the grade alone ({@link gradeParamsOf}), the one function that turns a
 * member's result into rows, so no other value reaches the write (G5 §4): its processing or its
 * demands, the processed attempt it followed (L4), the read it was computed from (D4), its credit,
 * its marks and its outcomes' cells.
 *
 * @module
 */
import type { ItemResult, MemberGrade } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import * as gRun from "@bjornpagen/grizzle/run";
import { Effect, Schema } from "effect";
import { CompletionStatus } from "#ledger/ledger.schema.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import { builtInStatus } from "#ledger/grading/sitting-input.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import type { CellRows } from "#ledger/value-cells.ts";
import type { ItemOf } from "#ledger/item-of.ts";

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
type Status = keyof typeof CompletionStatus.value;

/**
 * Whether a text is one of the four completion statuses the ledger holds.
 *
 * @param text - The text.
 * @returns Whether it names a value of `CompletionStatus`.
 */
const isStatus = (text: string): text is Status => Object.hasOwn(CompletionStatus.value, text);

/**
 * A row of a value list, with the item document of the attempt it is of.
 */
type AtItem<T> = T & ItemOf;

/**
 * The grade stratum's parameters: each graded attempt's rows, by its item document.
 */
export interface GradeParams {
  readonly credits: readonly AtItem<{
    readonly earned: number;
    readonly kind: "full" | "none" | "partial";
    readonly maximum: number;
  }>[];
  readonly demands: readonly AtItem<{ readonly operator: bigint }>[];
  readonly gradedFirst: readonly AtItem<object>[];
  readonly rubrics: readonly AtItem<{
    readonly family: string;
    readonly operator: bigint;
    readonly version: bigint;
  }>[];
  readonly gradedOn: readonly AtItem<{ readonly prior: bigint }>[];
  readonly marks: readonly AtItem<{
    readonly copies: bigint;
    readonly mark: "missed" | "right" | "wrong";
    readonly place: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }>[];
  readonly outcomeFields: readonly AtItem<CellRows["fields"][number]>[];
  readonly outcomeMultiples: readonly AtItem<CellRows["multiples"][number]>[];
  readonly outcomeOrdereds: readonly AtItem<CellRows["ordereds"][number]>[];
  readonly outcomeSingles: readonly AtItem<CellRows["singles"][number]>[];
  readonly processed: readonly AtItem<{ readonly completionStatus: Status }>[];
  readonly unscored: readonly AtItem<object>[];
  readonly reads: readonly AtItem<{
    readonly duration: bigint;
    readonly inputDigest: gRun.Sha256;
    readonly readAt: bigint;
  }>[];
}

/**
 * One graded attempt: its item, its package and its document, the processed attempt its grade
 * followed and its result.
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
  readonly inputDigest: gRun.Sha256;
  readonly package: gRun.Sha256;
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
export const digestOf = (digest: { readonly sha256: string }): Effect.Effect<gRun.Sha256> => {
  const read = gRun.Sha256.fromHex(digest.sha256);

  return read.tag === "Read"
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
    status.kind === "single" && status.base === "identifier" && isStatus(status.value)
      ? status.value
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
  const itemOf = ({ package: pkg, path }: ItemOf): ItemOf => ({ package: pkg, path });
  const done = attempts.flatMap((attempt) =>
    attempt.result.kind === "done" || attempt.result.kind === "unscored"
      ? [{ identifier: attempt.identifier, item: itemOf(attempt), result: attempt.result }]
      : [],
  );
  const processed = yield* Effect.all(
    done.map(({ identifier, item, result }) =>
      Effect.map(statusOf(identifier, result.completionStatus), (completionStatus) => ({
        completionStatus,
        ...item,
      })),
    ),
  );
  const outcomes = yield* Effect.all(
    done.map(({ item, result }) =>
      Effect.map(
        rowsOf(new Map([...result.outcomes].filter(([variable]) => variable !== builtInStatus))),
        (rows) => ({ item, rows }),
      ),
    ),
  );
  const marks = yield* Effect.all(
    done
      .flatMap(({ item, result }) =>
        [...result.marks].flatMap(([variable, each]) =>
          each.map((mark) => ({ item, mark, variable })),
        ),
      )
      .map(({ item, mark, variable }) =>
        Effect.map(rowsOf(new Map([[variable, mark.value]])), (rows) =>
          rows.singles.map(({ value }) => ({
            copies: BigInt(mark.copies),
            mark: mark.mark,
            ...item,
            place: BigInt(mark.place),
            value,
            variable,
          })),
        ),
      ),
  );
  const withItem = <T>(pick: (rows: CellRows) => readonly T[]) =>
    outcomes.flatMap(({ item, rows }) => pick(rows).map((row) => ({ ...row, ...item })));

  return {
    credits: done.flatMap(({ item, result }) =>
      result.kind === "done" && result.credit !== undefined ? [{ ...result.credit, ...item }] : [],
    ),
    demands: attempts.flatMap((attempt) =>
      attempt.result.kind === "pending"
        ? attempt.result.demands.map((demand) => ({
            operator: BigInt(demand.place),
            ...itemOf(attempt),
          }))
        : [],
    ),
    gradedFirst: attempts.flatMap((attempt) =>
      attempt.prior.kind === "none" ? [itemOf(attempt)] : [],
    ),
    gradedOn: attempts.flatMap((attempt) =>
      attempt.prior.kind === "processed"
        ? [{ ...itemOf(attempt), prior: attempt.prior.at.microseconds }]
        : [],
    ),
    marks: marks.flat(),
    outcomeFields: withItem((rows) => rows.fields),
    outcomeMultiples: withItem((rows) => rows.multiples),
    outcomeOrdereds: withItem((rows) => rows.ordereds),
    outcomeSingles: withItem((rows) => rows.singles),
    processed,
    reads: attempts.map((attempt) => ({
      duration: attempt.duration,
      inputDigest: attempt.inputDigest,
      ...itemOf(attempt),
      readAt: attempt.readAt,
    })),
    rubrics: attempts.flatMap((attempt) =>
      attempt.result.kind === "pending"
        ? attempt.result.demands.flatMap(({ place, rubric }) =>
            rubric === undefined
              ? []
              : [
                  {
                    family: rubric.family,
                    operator: BigInt(place),
                    version: rubric.version,
                    ...itemOf(attempt),
                  },
                ],
          )
        : [],
    ),
    unscored: done.flatMap(({ item, result }) => (result.kind === "unscored" ? [item] : [])),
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
  outcomeFields: [...first.outcomeFields, ...second.outcomeFields],
  outcomeMultiples: [...first.outcomeMultiples, ...second.outcomeMultiples],
  outcomeOrdereds: [...first.outcomeOrdereds, ...second.outcomeOrdereds],
  outcomeSingles: [...first.outcomeSingles, ...second.outcomeSingles],
  processed: [...first.processed, ...second.processed],
  reads: [...first.reads, ...second.reads],
  rubrics: [...first.rubrics, ...second.rubrics],
  unscored: [...first.unscored, ...second.unscored],
});
