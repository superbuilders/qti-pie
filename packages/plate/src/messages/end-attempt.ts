/**
 * The English texts of the End Attempt interaction's island and review (Q-4,
 * `#plate/ui/end-attempt/`). One area of the catalog (`#plate/messages.ts`).
 *
 * @module
 */

/**
 * End Attempt's texts, keyed by the role each plays: `endAttempt` is the button's text and name
 * where its `title` shows no text and the author named it nothing else, and `endAttemptMany` says
 * why an answer that pressed more than one such button was not taken (admission's
 * `endAttemptMany`).
 */
export const endAttemptMessages = {
  endAttempt: "End attempt",
  endAttemptMany: "Press only one button to finish your answer.",
  endAttemptNotRecognised: "The {label} button was not recognised. Press it again.",
} as const;
