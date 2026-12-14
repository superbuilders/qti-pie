import type { asked } from "#processing/operator.ts"

/**
 * The zero-checks a grader replies, beside those its operator computes with no request
 * (`rubric-score`'s blank and repeat): the student refused the task or did not try it, an unfilled
 * template placeholder among the non-attempts (`refusal`); typed the passage back beyond a short
 * quotation used as evidence (`copied`); edited a sentence other than the one the question gives
 * (`wrong-sentence`); or answered beside the task asked, off its topic, a joke, missing the
 * question, or a sentence of the wrong type (`off-prompt`). Each scores 0; a later check appends.
 */
export const graderChecks = ["refusal", "copied", "wrong-sentence", "off-prompt"] as const;
