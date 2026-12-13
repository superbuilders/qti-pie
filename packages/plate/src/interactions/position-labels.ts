/**
 * The label an Order's position shows, as QTI's shared vocabulary asks for one on the Order's root.
 * Safe to import on the server.
 *
 * Order Target Labels (1.2.9.1) and Order Target Label Suffixes (1.2.9.2): "For explicit labeling
 * of order target elements, use the same classes as for choice interaction". So a position takes
 * the label a Choice's choice at the same place takes (`choiceLabel`, one reading of those classes
 * for both): under a labeling class (`qti-labels-decimal`, `qti-labels-lower-alpha`,
 * `qti-labels-upper-alpha`, and the Choice's `qti-labels-cjk-ideographic`), the place in the last
 * one's counter style, then the last suffix class's text (`qti-labels-suffix-none`, `-period`,
 * `-parenthesis`), a period by default; under `qti-labels-none`, no label.
 *
 * The vocabulary's table marks `qti-labels-none` "(default)", and its text leaves the default to
 * the platform: "In the absence of order target labeling, delivery systems should render platform
 * defaults", and "In the absence of order target suffix labeling, delivery systems should render
 * platform defaults". plate's default is the position's number, as it numbered every position
 * before it read these classes, so an Order whose author named no label keeps the numbers its
 * children and its screens have shown, and an author who wants none writes `qti-labels-none`. A
 * suffix class without a labeling class suffixes that default ("A right parenthesis ")" character
 * is displayed after the order target label"); with neither, the number stands alone.
 *
 * The label is what the eye reads, and a position that shows one is named by it, to a screen reader
 * and in every announcement, so a voice-control user says what they see (WCAG 2.5.3, Label in
 * Name): "a." is named "a.", never "1". A position that shows no label, under `qti-labels-none`, is
 * named by its number.
 *
 * @module
 */
import { Option } from "effect";
import { asksForLabels, choiceLabel, labelSuffix } from "#plate/interactions/option-names.ts";
import { numeral } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";

/**
 * One position of an Order as the island shows it, a plain prop: `label-part`, a position showing
 * its `label`, named by that label part (the primitive names a target by its label's text), so its
 * name is its label and no other; or `aria-label`, a position showing no label, named by an
 * `aria-label` of its `name`, its number as plate's catalog writes numbers.
 */
export type Position =
  | { readonly by: "aria-label"; readonly label?: never; readonly name: string }
  | { readonly by: "label-part"; readonly label: string };

/**
 * Give the name a position is known by: its label where it shows one, else its number.
 *
 * @param position The position.
 * @returns Its name.
 */
export const positionName = (position: Position): string =>
  position.by === "label-part" ? position.label : position.name;

/**
 * Give an Order's positions, each its name and the label its root's classes ask for.
 *
 * @param classes The `class` on the Order's root, as the page writes it, none where it has none.
 * @param count How many positions the Order shows.
 * @param locale The locale of plate's own text.
 * @returns The positions, the first position's first.
 */
export const positionsOf = (
  classes: Option.Option<string>,
  count: number,
  locale: Locale,
): readonly Position[] => {
  const asked = asksForLabels(classes);
  const suffix = Option.getOrElse(labelSuffix(classes), () => "");

  return Array.from({ length: count }, (_, index): Position => {
    const name = numeral(locale, index + 1);
    const label = asked
      ? Option.getOrUndefined(choiceLabel(classes, index + 1))
      : `${name}${suffix}`;

    return label === undefined ? { by: "aria-label", name } : { by: "label-part", label };
  });
};
