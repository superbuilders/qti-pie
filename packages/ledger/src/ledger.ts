import type { RefusalCode } from "@qti-pie/processing";

import type { SumValueOf } from "#ledger/scalars.ts";
import type { CompileOutcome } from "#ledger/ledger.schema.ts"
import type { AttemptProcessing, PriorGrade, Submission } from "#ledger/ledger.schema.ts"
export * from "#ledger/ledger.schema.ts"





/**
 * An {@link AttemptProcessing} as a read gives it: `{ tag: "pending" }` or `{ tag: "processed",
 * completionStatus }`.
 */
export type AttemptProcessingValue = SumValueOf<typeof AttemptProcessing.arms>;

/**
 * A {@link Submission} as a read gives it.
 */
export type SubmissionValue = SumValueOf<typeof Submission.arms>;

/**
 * A {@link PriorGrade} as a read gives it.
 */
export type PriorGradeValue = SumValueOf<typeof PriorGrade.arms>;

/**
 * The outcome a compile gave, as {@link CompileOutcome} names it: its refusal's code, or
 * `compiled`.
 *
 * @param checked - The compile's result.
 * @returns Its outcome.
 */
export const compiledOutcomeOf = (
  checked:
    | { readonly ok: true }
    | { readonly ok: false; readonly refusal: { readonly code: RefusalCode } },
): keyof typeof CompileOutcome.value => (checked.ok ? "compiled" : checked.refusal.code);



/**
 * The relations of a learner's item sessions, by name and by the mode a role writes each by: an
 * item stage (`ItemStage`) and the control its decision states beside it (`StageControl`), each
 * closed, so a role's insert list names it. An item session and its seed are derived, never
 * written; a snapshot and an attempt are a graded write's alone (`#ledger/grading/writes.ts`
 * gradeWrites), so no attempt is stored ungraded.
 */
export const sessionWrites = {
  ItemStage: "insert",
  StageControl: "insert",
} as const;

/**
 * The relations of an item session's context values, by name and by the mode a role writes each
 * by: what an application states of the session its processing reads (`SessionContext`), each
 * closed, so a role's insert list names it.
 */
export const sessionContextWrites = {
  SessionContext: "insert",
} as const;
