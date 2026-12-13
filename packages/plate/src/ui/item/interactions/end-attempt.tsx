/**
 * End Attempt (Q-4) in the server shell: what renders a `qti-end-attempt-interaction`'s payload
 * node, its island in `answering` (`#plate/ui/end-attempt/end-attempt.tsx`) and its server markup
 * in `review` and `solution`. It stands where phrasing content does, inside the author's sentence.
 *
 * Its island takes the button's text and names, and its response's declaration, from the payload
 * node alone, and the instance its button's field is named for: the response holds nothing an
 * island could be handed, and how the attempt counts (`count-attempt`) is the QTI database's.
 * A review or a solution shows the button's title where it stood, as words and no button, with no
 * mark (ruling R4): the response says only how the attempt ended, so there is no answer to mark,
 * and the attempt is over, so there is nothing to press. QTI's `title` is "displayed to the
 * candidate as a prompt for ending the attempt", in a graphical environment "the label on a button
 * that, when pressed, ends the attempt" (information model 5.45.2), and QTI says nothing of a
 * review; a button a review drew would be one that never works, which a screen reader announces as
 * dimmed and a pointer over it treats as a control.
 *
 * @module
 */
import { Option } from "effect";
import type { ReactNode } from "react";
import { messageText } from "#plate/messages.ts";
import { collapsedText } from "#plate/model/whitespace.ts";
import type { Paired } from "#plate/payload.ts";
import { EndAttempt } from "#plate/ui/end-attempt/end-attempt.tsx";
import type { Face } from "#plate/ui/end-attempt/end-attempt.tsx";
import type { IslandContext, ReviewContext } from "#plate/ui/item/context.ts";
import { rootOf } from "#plate/ui/item/interactions/labels.ts";

/**
 * Give an End Attempt's button its face, the text it shows and is named by, never blank: its
 * `title` where the title shows text; where it is blank, the author's `aria-label` that is not
 * blank, else the catalog's own name for the button, shown, so no button is blank to the eye and
 * named only to a screen reader. An `aria-labelledby` the author wrote names no face: a name read
 * from elsewhere would rename the button away from what it shows (WCAG 2.5.3).
 *
 * @param payload The End Attempt's payload: its `title` and the author's names.
 * @param context What the shell knows: the locale.
 * @returns The face.
 */
const faceOf = (
  payload: Paired<"end-attempt">["payload"],
  context: Pick<IslandContext, "locale">,
): Face => {
  const title = collapsedText(payload.title);
  const label = collapsedText(Option.getOrElse(payload.ariaLabel, () => ""));

  return {
    text:
      title !== ""
        ? payload.title
        : label !== ""
          ? label
          : messageText(context.locale, "endAttempt"),
  };
};

/**
 * Render an End Attempt's island.
 *
 * @param paired The End Attempt.
 * @param paired.model Its model node: the author's `data-*`.
 * @param paired.payload Its payload node, as its module's `redact` gave it: the `title`, the
 *   author's names and the declaration of its response.
 * @param context What the page may know of the render.
 * @returns The island.
 */
export const island = (
  { model, payload }: Paired<"end-attempt">,
  context: IslandContext,
): ReactNode => (
  <EndAttempt
    face={faceOf(payload, context)}
    instance={context.instance}
    response={payload.declared}
    root={rootOf(model, context)}
  />
);

/**
 * Render an End Attempt's review or solution: the island's root, holding the button's title as
 * words in a `plate-end-attempt-title` part, and no button, so nothing a review shows can end an
 * attempt, post its response or be taken for a control: the text the button showed
 * ({@link faceOf}). Neither mode marks it.
 *
 * @param paired The End Attempt.
 * @param paired.model Its model node: the author's `data-*`.
 * @param paired.payload Its payload node, as its module's `redact` gave it.
 * @param context What the shell knows.
 * @returns The markup.
 */
export const review = (
  { model, payload }: Paired<"end-attempt">,
  context: ReviewContext,
): ReactNode => {
  return (
    <span {...rootOf(model, context)} data-slot="plate-end-attempt">
      <span data-slot="plate-end-attempt-title">{faceOf(payload, context).text}</span>
    </span>
  );
};
