/**
 * The summary of an answer's grade that a grading service replies with, and the outcomes it may
 * show the candidate: one function each, so a host (TimeBack's QTI service) applies no rule of its
 * own. The service reports facts and its callers derive the rest (main's score contract of
 * 2026-11-29 11:05Z).
 *
 * - **Score**: SCORE as the attempt left it, in points, 0 where it is NULL.
 * - **Full marks**: what SCORE is out of, the scoring law's maximum: an all-or-nothing item's one
 *   positive SCORE constant read from the document, else SCORE's `normal-maximum`, else the
 *   constant above 0 MAXSCORE states, by its default or its response processing (reading
 *   `declared-maximum`); none where the item gives none (TimeBack's entry point declares its old
 *   service's full marks where it wrote none, the `full-marks` shim).
 * - **Correct**: SCORE at or above SCORE's `mastery-value` where it declares one (QTI 3.0.1 §4.5.9,
 *   the value "above which" the candidate has mastered it, read as at or above; main's approval of
 *   2026-11-29); else SCORE at or above full marks, as TimeBack's old service read it (main's
 *   ruling of 2026-11-29, from REV-SWAP: full credit, never exact float equality, so 0.1 + 0.2
 *   against 0.3 is correct); a SCORE above the item's maximum, which the core refuses as no grade
 *   (`score-bound`), is summarised as such, correct.
 * - **Feedback**: FEEDBACK's text where it holds one (a number or a boolean as ECMAScript's `String`
 *   writes it, 0 and false none), identified `FEEDBACK`; else the text an outside grader wrote,
 *   where one wrote some (TimeBack's callers key on it); else Correct or Incorrect, identified
 *   `correct` or `incorrect` (as the grader's is).
 *
 * @module
 */
import type { Admission } from "#processing/admission.ts";
import type { Refused } from "#processing/grade.ts";
import { declarationOf } from "#processing/program.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { Demand, ProcessingFailure } from "#processing/run.ts";
import type { Failed, ItemResult } from "#processing/session.ts";
import { single } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * A grade's feedback: its identifier and its text.
 */
export interface Feedback {
  readonly identifier: string;
  readonly value: string;
}

/**
 * An answer's grade, summarised.
 *
 * - `graded`: `score` SCORE in points, `fullMarks` what it is out of (none where the item declares
 *   neither SCORE's normal-maximum nor MAXSCORE), `correct`, `feedback`.
 * - `pending`: what the grade waits for (an outside grader's answer, an AsyncScore's handoff).
 * - `unscored`: every recorded operator it reached declined (qti-pie's own essay graders).
 * - `refused`: the response was refused at admission.
 * - `failed`: processing failed (a stated bound reached, a value no variable may hold): no grade.
 */
export type Summary =
  | {
      readonly correct: boolean;
      readonly feedback: Feedback;
      readonly fullMarks: number | undefined;
      readonly kind: "graded";
      readonly score: number;
    }
  | { readonly admission: Admission; readonly kind: "refused" }
  | { readonly failure: ProcessingFailure; readonly kind: "failed" }
  | { readonly demands: readonly Demand[]; readonly kind: "pending" }
  | { readonly kind: "unscored" };

/**
 * A numeric single's number, else `undefined`.
 *
 * @param value - The value.
 * @returns Its number.
 */
const numberOf = (value: Value | undefined): number | undefined =>
  value?.kind === "single" && (value.base === "float" || value.base === "integer")
    ? Number(value.value)
    : undefined;

/**
 * FEEDBACK's text: a text single as written, a number or a boolean as ECMAScript's `String` writes
 * it; none for 0, false, NULL and any other value.
 *
 * @param value - FEEDBACK's value.
 * @returns Its text.
 */
const feedbackText = (value: Value | undefined): string | undefined => {
  if (value?.kind !== "single") {
    return undefined;
  }

  switch (value.base) {
    case "identifier":
    case "string":
    case "uri": {
      return value.value;
    }
    case "float":
    case "integer": {
      return Number(value.value) === 0 ? undefined : String(value.value);
    }
    case "boolean": {
      return value.value ? "true" : undefined;
    }
    case "directedPair":
    case "duration":
    case "file":
    case "pair":
    case "point": {
      return undefined;
    }
  }
};

/**
 * A grade's feedback: FEEDBACK's text where it holds one, else the outside grader's, else Correct
 * or Incorrect.
 *
 * @param outcomes - The outcomes.
 * @param correct - Whether the answer is correct.
 * @param graderFeedback - The text an outside grader wrote, where one wrote some.
 * @returns The feedback.
 */
const feedbackOf = (
  outcomes: ReadonlyMap<string, Value>,
  correct: boolean,
  graderFeedback: string | undefined,
): Feedback => {
  const text = feedbackText(outcomes.get("FEEDBACK"));
  if (text !== undefined) {
    return { identifier: "FEEDBACK", value: text };
  }

  const identifier = correct ? "correct" : "incorrect";

  return { identifier, value: graderFeedback ?? (correct ? "Correct" : "Incorrect") };
};

/**
 * An item's full marks: the maximum the scoring law fixed (`CompiledItem.maximum`): an
 * all-or-nothing item's one positive SCORE constant read from the document, which a declared
 * `normal-maximum` equals and a MAXSCORE does not move; else its declared maximum, SCORE's
 * `normal-maximum`, else the constant MAXSCORE states (reading `declared-maximum`).
 *
 * @param item - The item.
 * @returns Its full marks, or `undefined` where it gives none.
 */
export const fullMarksOf = (item: CompiledItem): number | undefined => item.maximum;

/**
 * Summarise an answer's grade.
 *
 * @param item - The item it answers.
 * @param result - Its result (`AnswerGrade`'s), or the failure grading it gave.
 * @param graderFeedback - The text the last outside grader that wrote some wrote
 *   (`replyFeedback`), or `undefined` where none did.
 * @returns The summary.
 */
export const summaryOf = (
  item: CompiledItem,
  result: Failed | ItemResult | Refused,
  graderFeedback: string | undefined,
): Summary => {
  switch (result.kind) {
    case "failed": {
      const { failure } = result;
      if (failure.kind !== "score-bound") {
        return { failure, kind: "failed" };
      }

      const mastery = declarationOf(item.declarations, "SCORE", "outcome")?.masteryValue;
      const correct = failure.score >= (mastery ?? failure.maximum);

      return {
        correct,
        feedback: correct
          ? { identifier: "correct", value: graderFeedback ?? "Correct" }
          : { identifier: "incorrect", value: graderFeedback ?? "Incorrect" },
        fullMarks: failure.maximum,
        kind: "graded",
        score: failure.score,
      };
    }
    case "refused": {
      return { admission: result.admission, kind: "refused" };
    }
    case "pending": {
      return { demands: result.demands, kind: "pending" };
    }
    case "unscored": {
      return { kind: "unscored" };
    }
    case "done": {
      const score = numberOf(result.outcomes.get("SCORE")) ?? 0;
      const fullMarks = fullMarksOf(item);
      const mastery = declarationOf(item.declarations, "SCORE", "outcome")?.masteryValue;
      const correct =
        mastery === undefined ? fullMarks !== undefined && score >= fullMarks : score >= mastery;

      return {
        correct,
        feedback: feedbackOf(result.outcomes, correct, graderFeedback),
        fullMarks,
        kind: "graded",
        score,
      };
    }
  }
};

/**
 * The outcomes a done grade may show its candidate: every outcome whose declaration a candidate may
 * see (its `Declaration.views` hold `candidate`: it writes no `view`, or one that lists it), NULLs
 * left out, `completionStatus` where the attempt left it other than `unknown`, and MAXSCORE, full
 * marks, where the item declares them.
 *
 * @param item - The item.
 * @param result - The done result.
 * @returns The outcomes, by identifier.
 */
export const candidateOutcomes = (
  item: CompiledItem,
  result: Extract<ItemResult, { readonly kind: "done" }>,
): ReadonlyMap<string, Value> => {
  const shown = new Map(
    [...result.outcomes].filter(([identifier, value]) => {
      if (value.kind === "null") {
        return false;
      }

      if (identifier === "completionStatus") {
        return !(
          value.kind === "single" &&
          value.base === "identifier" &&
          value.value === "unknown"
        );
      }

      const declaration = item.declarations.get(identifier);

      return declaration?.role === "outcome" && declaration.views.includes("candidate");
    }),
  );
  const fullMarks = fullMarksOf(item);
  if (fullMarks !== undefined) {
    shown.set("MAXSCORE", single("float", fullMarks));
  }

  return shown;
};
