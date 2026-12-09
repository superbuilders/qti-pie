/**
 * Slider (Q-19) in the server shell: what renders a `qti-slider-interaction`'s payload node, its
 * island in `answering` (`#plate/ui/slider/slider.tsx`) and its server markup in `review` and
 * `solution`, both from the payload node alone, as the core's `redact` gave it.
 *
 * The scale both show runs from the lower bound to the payload's `upper`, the scale's end, which
 * the core worked out above the lower bound (`rangeOf` in `#plate/interactions/slider.ts`): the
 * highest value the steps reach, where a child's thumb stops and the bound's label stands.
 *
 * @module
 */
import { Array as Arr, Option } from "effect";
import type { ReactNode } from "react";
import { message, messageText } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import { writeValue } from "@qti-pie/processing/lexical.ts";
import type { PayloadOf } from "#plate/model/interactions.ts";
import type { Paired } from "#plate/payload.ts";
import { flag } from "#plate/ui/attributes.ts";
import type { Named } from "#plate/ui/attributes.ts";
import type { IslandContext, ReviewContext } from "#plate/ui/item/context.ts";
import { controlMarkOf, controlParts } from "#plate/ui/item/interactions/control-mark.tsx";
import type { ControlMark } from "#plate/ui/item/interactions/control-mark.tsx";
import {
  controlNameOf,
  labelsOf,
  ownName,
  promptAt,
  rootOf,
} from "#plate/ui/item/interactions/labels.ts";
import { markingOf } from "#plate/ui/item/interactions/marks.ts";
import type { Marking } from "#plate/ui/item/interactions/marks.ts";
import { markPart } from "#plate/ui/item/interactions/words.tsx";
import { PromptPart } from "#plate/ui/prompt.tsx";
import type { Prompt } from "#plate/ui/prompt.tsx";
import { sliderKeys } from "#plate/ui/slider/labels.ts";
import { Slider } from "#plate/ui/slider/slider.tsx";
import { carriesRendererClass } from "#plate/vocabulary.ts";

/**
 * A Slider's payload node, as its module's `redact` gave it.
 */
type SliderNode = PayloadOf<"slider">;

/**
 * Give the values `step-label` labels along a Slider's scale: a stepped scale's labels, none for a
 * continuous one.
 *
 * @param node The Slider's payload.
 * @returns The values.
 */
const labelsOfScale = (node: Pick<SliderNode, "binding">): readonly number[] =>
  node.binding.scale.kind === "stepped" ? node.binding.scale.labels : [];

/**
 * Give the scale's `dir`: right to left for a reversed horizontal slider, whose lower bound stands
 * at the right; none otherwise, a vertical one's reverse being drawn by its own scale.
 *
 * @param node The Slider's payload.
 * @returns The `dir` attribute, undefined for none.
 */
const scaleDir = (node: Pick<SliderNode, "orientation" | "reverse">): "rtl" | undefined =>
  node.reverse && node.orientation === "horizontal" ? "rtl" : undefined;

/**
 * Give where a value stands along the scale: its share of the scale from the lower bound, 0 at the
 * lower bound and 1 at the scale's end, a value past either end at that end. The core gives no
 * scale whose end is not above its lower bound.
 *
 * @param value The value.
 * @param node The Slider's payload: its lower bound and its scale's end.
 * @returns The share.
 */
const fractionOf = (value: number, node: Pick<SliderNode, "lower" | "upper">): number =>
  Math.min(1, Math.max(0, (value - node.lower) / (node.upper - node.lower)));

/**
 * Mark the value a Slider's review shows, by the marks the host handed for its response
 * ({@link controlMarkOf}): the right answer it writes for a wrong or missing value is the value
 * handed `missed`, as the payload writes a number; `unanswered` where the Slider shows no value,
 * a NULL or a value its thumb has no place for, such as NaN.
 *
 * @param given The value shown, none for none.
 * @param marking The marks handed for the Slider's response.
 * @returns The mark.
 */
const valueMarkOf = (given: Option.Option<number>, marking: Marking): ControlMark =>
  controlMarkOf(marking, Option.isSome(given), (missed) =>
    Option.map(Arr.head(missed), writeValue),
  );

/**
 * Write the correct value after a value a review marks as not right.
 *
 * @param shown The value's mark.
 * @param locale The locale of plate's own text.
 * @returns The `plate-slider-answer` part, `data-mark="missed"`, or nothing where the value is
 *   right or unmarked.
 */
const answerPart = (shown: ControlMark, locale: Locale): ReactNode => {
  switch (shown.kind) {
    case "unanswered":
    case "wrong": {
      return Option.match(shown.answer, {
        onNone: () => null,
        onSome: (answer) => (
          <span data-mark="missed" data-slot="plate-slider-answer">
            {message(locale, "markMissedAnswer", { answer })}
          </span>
        ),
      });
    }
    case "right":
    case "unmarked": {
      return null;
    }
  }
};

/**
 * Give what names a Slider's thumb, in its island and its review alike: its prompt, else the
 * author's `aria-labelledby` or `aria-label`, else plate's own name, numbered among the item's
 * unnamed controls.
 *
 * @param paired The Slider and its payload node.
 * @param prompt The Slider's prompt, undefined where it has none.
 * @param context What the shell knows: the redacted body, the instance and the locale.
 * @returns The attribute to spread on the thumb.
 */
const namingOf = (
  { model, payload: node }: Paired<"slider">,
  prompt: Prompt | undefined,
  context: IslandContext,
): Named => controlNameOf(prompt, node, ownName(model, context), context);

/**
 * Render a Slider's island. The value it shows is the one its response holds in the host's
 * `<Responses>`: its default as the attempt starts (the server's start, spec reading
 * `response-default`), else nothing until the child sets it. The payload node's `start` is the
 * value a review shows.
 *
 * @param paired The Slider and its payload node.
 * @param paired.model The redacted model node the payload node was given for.
 * @param paired.payload Its payload node: the range worked out, the steps to label, the hints and
 *   the names.
 * @param context What the page may know of the render.
 * @returns The island.
 */
export const island = (paired: Paired<"slider">, context: IslandContext): ReactNode => {
  const { model, payload: node } = paired;
  const prompt = promptAt(node.prompt, node.response, context);

  return (
    <Slider
      binding={node.binding}
      labels={labelsOf(sliderKeys, context.locale, {})}
      lower={node.lower}
      naming={namingOf(paired, prompt, context)}
      orientation={node.orientation}
      prompt={prompt}
      reverse={node.reverse}
      root={rootOf(model, context)}
      upper={node.upper}
      valueHidden={carriesRendererClass(model.class, "plate-slider-value-hidden")}
    />
  );
};

/**
 * Render a Slider's review or solution: the scale's bounds and step labels as the island shows
 * them, and in place of its thumb the value shown, in UI SDK's `slider-value` part, named as the
 * island names its thumb. The value carries `data-fraction`, where it stands along the scale
 * ({@link fractionOf}), so a theme can stand it at its place on the track as the island's thumb
 * stood: the server's markup carries no `style`, which the page's content security policy refuses,
 * and a theme reads the number with a typed `attr()`.
 *
 * In a review by the host's marks ({@link valueMarkOf}), the value carries `data-mark`:
 * `right` where it is the correct value, as `qti-match` compares two numbers, else `wrong`; and
 * where it is not right, the correct value follows in a `plate-slider-answer` part,
 * `data-mark="missed"`, as a Text Entry's does. A response left NULL shows the `empty` label,
 * `data-empty` on the root, no place along the scale and no mark, the correct value after it all
 * the same.
 *
 * @param paired The Slider and its payload node.
 * @param paired.model The redacted model node the payload node was given for.
 * @param paired.payload Its payload node: the value the view shows, the candidate's in `review` and the
 *   correct one in `solution`.
 * @param context What the shell knows of the item and the render.
 * @returns The markup.
 */
export const review = (paired: Paired<"slider">, context: ReviewContext): ReactNode => {
  const { model, payload: node } = paired;
  const { locale } = context;
  const prompt = promptAt(node.prompt, node.response, context);
  const shown = valueMarkOf(node.start, markingOf(node.response, context));
  const parts = controlParts[shown.kind];

  return (
    <>
      <div
        {...rootOf(model, context)}
        data-empty={flag(Option.isNone(node.start))}
        data-orientation={node.orientation}
        data-reverse={flag(node.reverse)}
        data-slot="plate-slider"
      >
        <PromptPart prompt={prompt} />
        <div data-slot="plate-slider-scale" dir={scaleDir(node)}>
          <span data-bound="lower" data-slot="plate-slider-bound">
            {String(node.lower)}
          </span>
          <output
            {...namingOf(paired, prompt, context)}
            data-fraction={node.start.pipe(
              Option.map((value) => String(fractionOf(value, node))),
              Option.getOrUndefined,
            )}
            data-mark={parts.mark}
            data-slot="slider-value"
          >
            {Option.match(node.start, {
              onNone: () => messageText(locale, sliderKeys.empty),
              onSome: String,
            })}
            {markPart(parts.words, locale)}
          </output>
          <span data-bound="upper" data-slot="plate-slider-bound">
            {String(node.upper)}
          </span>
          {labelsOfScale(node).length > 0 ? (
            <ol aria-hidden="true" data-slot="plate-slider-steps">
              {labelsOfScale(node).map((value) => (
                <li key={value} data-slot="plate-slider-step">
                  {String(value)}
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
      {answerPart(shown, locale)}
    </>
  );
};
