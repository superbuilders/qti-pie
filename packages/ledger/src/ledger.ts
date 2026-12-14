import * as g from "@bjornpagen/grizzle/schema";
import type { RefusalCode } from "@qti-pie/processing";

import type { SumValueOf } from "#ledger/scalars.ts";
import { CompileOutcome, CompletionStatus } from "#ledger/ledger.schema.ts"
export * from "#ledger/ledger.schema.ts"





/**
 * Where an attempt's response processing stands, the arms of {@link AttemptProcessing}: pending, or
 * processed.
 */
export const ProcessingKind = g.unorderedEnumeration("ProcessingKind", ["pending", "processed"]);

/**
 * Where an attempt's response processing stands, made in a read's head by two rules apart by a
 * negation, never stored: `pending` where no `ProcessedAttempt` holds its key (QTI Results
 * Reporting, Table 2.7.7, `pendingResponseProcessing`: a custom operator awaits its evaluation, or
 * a rubric group a person's value), `processed` with the completion status its processing left
 * (QTI 3.0.1 §2.2.2.3) where one does.
 */
export const AttemptProcessing = g.sum("AttemptProcessing", ProcessingKind, {
  pending: {},
  processed: { completionStatus: CompletionStatus.one },
}, { pending: g.noCheck, processed: g.noCheck });

/**
 * An {@link AttemptProcessing} as a read gives it: `{ tag: "pending" }` or `{ tag: "processed",
 * completionStatus }`.
 */
export type AttemptProcessingValue = SumValueOf<typeof AttemptProcessing.arms>;

/**
 * What an attempt submitted, the arms of {@link Submission}: a save, every response at its
 * default, or the values posted with it.
 */
export const SubmissionKind = g.unorderedEnumeration("SubmissionKind", ["default", "posted", "save"]);

/**
 * What an attempt submitted, made in a read's head by three rules, never stored: `save`, the
 * instant of the save it submitted (`SubmittedSave`), whose values are its responses; `default`, a
 * default submission (`DefaultSubmission`, QTI 3.0.1 Table 7.19.6); `posted`, neither, its own
 * snapshot holding the responses posted with it.
 */
export const Submission = g.sum("Submission", SubmissionKind, {
  default: {},
  posted: {},
  save: { at: g.timestamp },
}, { default: g.noCheck, posted: g.noCheck, save: g.noCheck });

/**
 * A {@link Submission} as a read gives it.
 */
export type SubmissionValue = SumValueOf<typeof Submission.arms>;

/**
 * The processed attempt an attempt's grade followed, the arms of {@link PriorGrade}: none, its
 * first, or a processed predecessor.
 */
export const PriorKind = g.unorderedEnumeration("PriorKind", ["after", "first"]);

/**
 * The processed attempt an attempt's grade followed, made in a read's head by two rules, never
 * stored: `first` where `GradedFirst` holds its key, `after` with the predecessor's instant
 * (`GradedOn`'s `prior`) and the completion status its processing left where `GradedOn` does
 * ("One prior an attempt" holds exactly one of the two at a graded attempt).
 */
export const PriorGrade = g.sum("PriorGrade", PriorKind, {
  after: { at: g.timestamp, completionStatus: CompletionStatus.one },
  first: {},
}, { after: g.noCheck, first: g.noCheck });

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
