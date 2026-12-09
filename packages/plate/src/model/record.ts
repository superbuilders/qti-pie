/**
 * The session record: the values the QTI database returns for the attempt a page shows, which
 * plate renders and derives nothing from.
 *
 * @module
 */
import type { Option } from "effect";
import type { Value } from "@qti-pie/processing/value.ts";

/**
 * One item session's values as the QTI database returned them for the attempt a page shows, each
 * value of base type integer an exact `bigint`, by the identifier of the variable it belongs to.
 *
 * `attempt` is `none` before any response processing of the attempt shown and `submitted` once the
 * database's has run in it. `responses` and `outcomes` hold the attempt's values (before the first
 * attempt, each at the start the database gives it, the built-in `completionStatus` among the
 * outcomes), a record response's record or NULL record among the responses. `templates` holds the
 * item session's template values, and `correct` and `defaults` the correct responses and defaults
 * its template processing set, which the database ran at the take.
 *
 * The record is server data. Its template values and correct responses can give the answers away,
 * so keep it where only the server reads it, never in the page.
 */
export interface ItemRecord {
  readonly attempt: "none" | "submitted";
  readonly correct: { readonly [identifier: string]: Value };
  readonly defaults: { readonly [identifier: string]: Value };
  readonly outcomes: { readonly [identifier: string]: Value };
  readonly responses: { readonly [identifier: string]: Value };
  readonly templates: { readonly [identifier: string]: Value };
}

/**
 * The part of an {@link ItemRecord} `redact` reads: what the page shows an item by. It holds no
 * seed, so nothing redacted can redraw the values.
 *
 * `templates` show or hide template content and choices, and `outcomes` give the printed
 * variables their values. `attempt` says whether response processing has run in the attempt the
 * page shows: once it has (`submitted`), the item's feedback follows `outcomes`, and its modal
 * feedback may show, since modal feedback "is shown to the candidate directly following response
 * processing" (the information model's ModalFeedback, section 5.93). Before it has (`none`), the
 * page is the item body as the attempt starts (section 7.19.3, `allow-review`: "the visibility of
 * any integrated feedback determined by the default values of the outcome variables"), so its
 * integrated feedback follows the outcomes' start values, which the database's record holds in
 * `outcomes`, and no modal feedback shows.
 */
export type RedactRecord = Pick<ItemRecord, "attempt" | "defaults" | "outcomes" | "templates">;

/**
 * What a page shows an item by, which the host hands `<Item>`, `redact` and `startingResponses`
 * alike, so the page and the responses it posts agree: whether the page shows the item's feedback,
 * and the record of the attempt it shows.
 *
 * `showFeedback` is the item session control's `show-feedback` that the test states for the item
 * (information model 7.19.2), and the host passes it as the test states it: "If it is 'false' then
 * feedback is not shown. This includes both Modal Feedback and Integrated Feedback even if the
 * candidate has access to the review state." So where it is `false`, no feedback block, feedback
 * inline or modal feedback shows, whatever the record holds, and an interaction inside feedback
 * posts nothing. Where it is `true`, each one shows as the record's outcome values say (redact's
 * `feedbackShownBy`), so a page that shows feedback is always handed the record whose outcomes
 * decide it: omitting `showFeedback`, or the record where it is `true`, is a type error, and no
 * page leaves its feedback undecided.
 *
 * `record` gives the printed variables their text and shows or hides template content and choices
 * by its template values; a page that hides feedback may have none (`Option.none()`), and then
 * shows the item as it reads with no record.
 */
export type Showing =
  | { readonly record: RedactRecord; readonly showFeedback: true }
  | { readonly record: Option.Option<RedactRecord>; readonly showFeedback: false };

/**
 * A value of the built-in outcome `completionStatus`, which `ItemRecord.outcomes` holds among an
 * item session's outcomes: "There are four permitted values" (the information model's section
 * 2.2.2.3), `completed`, `incomplete`, `not_attempted` and `unknown`. A rule that sets it to any
 * other fails its run, and the database refuses a literal outside them (reading
 * `completion-status-values`).
 */
export type CompletionStatus = "completed" | "incomplete" | "not_attempted" | "unknown";

/**
 * The part of an {@link ItemRecord} `solution` reads: the correct responses template processing
 * set. It holds no seed.
 */
export type SolutionRecord = Pick<ItemRecord, "correct">;
