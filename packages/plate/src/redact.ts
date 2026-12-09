/**
 * The redaction an author calls: {@link redact}, which copies an accepted item into the form a
 * page may know. The server shell (`<Item>`, `@qti-pie/plate/ui`) calls it itself, so a host
 * passes it the accepted item and never a `Redacted`, and `startingResponses` reads an accepted
 * item's response bindings without printing it.
 *
 * @module
 */
import type { Showing } from "#plate/model/record.ts";
import { redactItem } from "#plate/redact/walk.ts";
import type { Redacted, RedactOptions, Unprinted } from "#plate/redact/walk.ts";
import type { Result } from "effect";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * Copy an accepted document's item into the form the page may know: its body, title and language,
 * shown as the record's template values and outcome values say, without its correct responses,
 * mappings, processing or template rules. A response keeps its default where an interaction the
 * page shows starts at it, the value the candidate sees as the attempt starts (spec reading
 * `response-default`), which `startingResponses` gives as the value a fresh attempt starts from.
 *
 * A printed variable prints the value `record` holds for it, a template value else an outcome
 * value, formatted as its attributes say; NULL prints nothing, and one whose value `record` does
 * not hold shows the notice `qti-printed-variable`. A template block or inline, and a choice with
 * a `template-identifier`, is shown or hidden by the template value `record` holds: a hidden choice
 * is absent from its interaction. A `param` whose `value` names a `param-variable` template
 * variable passes that variable's value. One whose template value `record` does not hold is
 * withheld: a block, an inline or a `param` shows its notice, and a choice is absent.
 *
 * Whether feedback shows at all is the host's to say, as `showing.showFeedback`, the item session
 * control's `show-feedback` the test states (information model 7.19.2): where it is `false`, no
 * feedback block, inline or modal feedback reaches the page. Where it is `true`, `showing.record`
 * is required, and feedback is shown as the information model says (FeedbackBlock 5.49,
 * FeedbackInline 5.52, ModalFeedback 5.93): a feedback element shows when its outcome variable's
 * value matches, or contains, its `identifier` under `show-hide="show"`, and when it does not under
 * `hide`. Once response processing has run in the record's attempt (`attempt` `submitted`), the
 * record's outcomes decide it, and each modal feedback they show follows the body; before, the page
 * is the body as the attempt starts, its block and inline feedback decided by the outcomes'
 * starting values (section 7.19.3), and no modal feedback shows. A feedback block or inline the
 * values show leaves its content in its place and one they hide nothing, so hidden feedback never
 * reaches the page, and an interaction inside hidden feedback posts nothing. So after `score`,
 * `restore` the record it returned and redact with it and `showFeedback: true`: the page then shows
 * the feedback the attempt's outcomes set, in any mode.
 *
 * A printed variable or a parameter on content the page sees whose text would pass 1,000,000
 * characters (a conversion wider than that, or a whole text longer) prints nothing, and `redact`
 * fails with it ({@link Unprinted}), with that bound and the limit `"text"`, since the page would
 * show its slot blank (`<Item>` throws `OutputTooLarge` for it). Content the page does not see is
 * never printed, so it never fails a page.
 *
 * The printed text is held to the configuration's `outputBudget`, which `configure` holds to 1 to
 * 536,870,888: `redact` counts the characters each printed variable and parameter on content the
 * page sees prints, in document order, and fails at the first whose text would pass what remains,
 * with the budget as its bound and the limit `"budget"`. It prints nothing after the first text
 * that fails, so it never builds more printed text than the budget, however much the item would
 * print.
 *
 * With no record, which only a page that shows no feedback may have, an item withholds every
 * printed variable, template block, template inline, `param-variable` parameter and choice with a
 * template visibility. It never copies a template value or an outcome value it does not print or
 * pass, the record's seed or an override template processing set. `redactItem` in
 * `#plate/redact/walk.ts` lists what it copies.
 *
 * It takes only an `Accepted` that `checkAdmitted` made from content the database admitted, so a
 * hand-built item never reaches a page unsecured: securing drops a `javascript:` href, and the
 * database refuses an `onclick` on every element the Schematron's extension-attribute lists cover
 * (reading `extension-attribute-lists`). A value the record does not hold shows as a notice; a
 * text past its bound fails the redaction ({@link Unprinted}).
 *
 * @example
 *   const { record } = restore(accepted, recordTheDatabaseReturned);
 *   const shown = redact(
 *     accepted,
 *     { configuration, supports, view },
 *     { record, showFeedback: true },
 *   );
 *   // Result.succeed of the redacted item, its feedback by record.outcomes
 *
 * @param document The document `checkAdmitted` accepted.
 * @param options The configuration, whose `outputBudget` the printed text is held to, the supports
 *   the host enabled for the candidate, which decide what catalog content the redacted item holds,
 *   and the view the item is shown to, which decides which rubric blocks it holds
 *   ({@link RedactOptions}).
 * @param showing Whether the page shows the item's feedback, the test's `show-feedback` for it, and
 *   the record of the attempt the page shows, such as `Restored["record"]` or a test item view's
 *   `page`: its template values, its outcome values, the defaults its template processing set, and
 *   whether response processing has run in it; required where the page shows feedback
 *   ({@link Showing}).
 * @returns The redacted item, or the first printed text on content the page sees that passed its
 *   bound ({@link Unprinted}).
 */
export const redact = (
  document: Accepted,
  options: RedactOptions,
  showing: Showing,
): Result.Result<Redacted, Unprinted> => redactItem(document, options, showing);
