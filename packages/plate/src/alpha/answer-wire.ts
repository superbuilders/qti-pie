/**
 * AlphaTest's answer wire: which posted answer is no response (QTI's NULL), one rule for every
 * reader of an answer the AlphaTest player posts or the backend stores. No response is absent,
 * `null`, a text holding only white space and empty math boxes (U+25A2, what the player's math
 * entry sends for a box left empty), or an array, at any depth, holding only those. Anything else
 * is a response: a text with another character, a number, an object.
 *
 * It imports nothing, so the player and the backend load it alone
 * (`@qti-pie/plate/alpha/answer-wire`).
 *
 * @module
 */

/**
 * The box AlphaTest's math entry sends for a box left empty.
 */
const emptyBox = "▢";

/**
 * Whether a posted text is no answer: it holds only white space (JavaScript's, as `trim` reads it)
 * and empty math boxes.
 *
 * @param text - The text.
 * @returns Whether it is no answer.
 */
export const isNoAnswerText = (text: string): boolean =>
  text.replaceAll(emptyBox, "").trim() === "";

/**
 * Whether a stored or posted answer value is a response.
 *
 * @param value - The value.
 * @returns Whether it is a response.
 */
export const hasResponse = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return false;
  }
  if (typeof value === "string") {
    return !isNoAnswerText(value);
  }
  if (Array.isArray(value)) {
    return value.some((member: unknown) => hasResponse(member));
  }
  return true;
};
