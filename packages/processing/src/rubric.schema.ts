import type { qti, layout } from "#processing/rubric.ts"

/**
 * The forms a version's text takes, each the `use` its item's rubric block carries after `ext:`:
 * `criteria`, the rubric's criteria and instructions, which the grader's own prompt holds where it
 * names the rubric; `grading-prompt`, the whole prompt, which names the passage, the question and
 * the response it is filled with. Appended, since a form is published history.
 */
export const rubricForms = ["criteria", "grading-prompt"] as const;

/**
 * A canonical body's language, which the ledger's column holds too (`@qti-pie/ledger` rubrics.ts
 * `RubricBody`), one source: XML 1.0 `Char`s but the carriage return, so it is valid UTF-8 with no
 * NUL and has a well-formed block that shows it, starting and ending with no XML white space
 * (#x20, #x9, #xA), so its block's layout is no part of it.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-Char | XML 1.0, Char}
 */
export const rubricBodySource =
  "^[\\u{21}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}](?:[\\t\\n\\u{20}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}]*[\\u{21}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}])?$";
