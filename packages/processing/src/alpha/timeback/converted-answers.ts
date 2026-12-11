/**
 * A recorded answer as the converted item reads it: the one composition of the converter's answer
 * translators, so their order is stated here and nowhere else (the coordinator's ruling,
 * 2026-12-11). Each reads what the one before it made: the responses bound apart first, since every
 * later translator is keyed by the converted item's identifiers (a split copy `R_2` has renames of
 * its own); the shifted values next, on those identifiers; the repeated gaps' pairs, by their order
 * as posted; and the choices' renames last.
 *
 * @module
 */
import { renamedAnswers } from "#processing/alpha/timeback/choice-identity.ts";
import type { ResponseRenames } from "#processing/alpha/timeback/choice-identity.ts";
import { repeatedGapAnswers } from "#processing/alpha/timeback/repeated-gaps.ts";
import type { GapRenames } from "#processing/alpha/timeback/repeated-gaps.ts";
import { apartAnswers } from "#processing/alpha/timeback/shared-responses.ts";
import type { ResponseApart } from "#processing/alpha/timeback/shared-responses.ts";
import { shiftedAnswers } from "#processing/alpha/timeback/shifted-answers.ts";
import type { ResponseShift } from "#processing/alpha/timeback/shifted-answers.ts";

/**
 * What the converter recorded of an item that a recorded answer is read through.
 */
export interface AnswerTranslation {
  readonly choiceRenames: readonly ResponseRenames[];
  readonly gapRenames: readonly GapRenames[];
  readonly responsesApart: readonly ResponseApart[];
  readonly shifts: readonly ResponseShift[];
}

/**
 * A recorded answer as the converted item reads it: bound apart, shifted, its repeated gaps' pairs
 * placed and its choices renamed, in that order. The answer given is not changed.
 *
 * @param translation - What the converter recorded of the item.
 * @param posted - Each response's text, or texts, by identifier, as recorded.
 * @returns The answer the converted item grades.
 */
export const convertedAnswers = (
  translation: AnswerTranslation,
  posted: Readonly<Record<string, string | readonly string[]>>,
): Readonly<Record<string, string | readonly string[]>> =>
  renamedAnswers(
    translation.choiceRenames,
    repeatedGapAnswers(
      translation.gapRenames,
      shiftedAnswers(translation.shifts, apartAnswers(translation.responsesApart, posted)),
    ),
  );
