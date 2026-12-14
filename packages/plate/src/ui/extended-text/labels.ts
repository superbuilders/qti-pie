/**
 * The words an Extended Text says: the names of its boxes and the hint for an answer in the wrong
 * form. The server fills them from plate's message catalog, or from the author's own attributes
 * (`labelsOf` in `#plate/ui/item/interactions/labels.ts`), and passes them to the island as plain
 * strings, so no wording ships in the client's code. The name of its one box, or of its group of
 * boxes, is the island's `naming`, which the server resolves.
 *
 * @module
 */
import type { LabelKeys } from "#plate/ui/item/interactions/labels.ts";

/**
 * The catalog's message for each text an Extended Text writes for the child.
 */
export const extendedTextKeys = {
  /**
   * Each box's accessible name when there are several, with `{n}` for its place among them, from
   * 1, and `{count}` for how many there are, which the island fills.
   */
  box: "answerOf",
  /**
   * The hint shown, and announced, beside a box once it loses focus holding text that fails the
   * `pattern-mask`, until the text matches: the author's `data-patternmask-message` when the
   * interaction has one (QTI 3.0 information model 5.48.10), so the hint reads as the server's
   * refusal does.
   */
  pattern: "patternMismatch",
  /**
   * What an empty rich-text editor shows where the author wrote no `placeholder-text` (5.48.5):
   * AlphaTest's player's words (`ExtendedTextInteraction.tsx` line 313).
   */
  placeholder: "typeYourAnswer",
  /**
   * What a rich-text essay says in place of its editor when the editor did not load, or gave a
   * document plate cannot read.
   */
  unloaded: "richTextUnloaded",
  /**
   * What a rich-text essay says under its editor when its answer holds one word.
   */
  wordOne: "wordCountOne",
  /**
   * What a rich-text essay says under its editor of how many words its answer holds, with `{n}` for
   * the count, which the island fills; at a count of 1, `wordOne`.
   */
  words: "wordCount",
} as const satisfies LabelKeys<
  "box" | "pattern" | "placeholder" | "unloaded" | "wordOne" | "words"
>;
