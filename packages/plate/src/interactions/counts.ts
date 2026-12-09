/**
 * The counts the interactions judge a response by: how often each identifier, or each pair's key,
 * occurs in a bag of them, an associable choice's `match-max` and `match-min`, and the bounds an
 * Order's or a Graphic Order's response is held to.
 *
 * @module
 */
import { Option } from "effect";
import type { SourceElement } from "#plate/document/source.ts";
import type { AttributeReaders } from "#plate/model/reader.ts";

/**
 * Count how often each identifier occurs: the count of any identifier, 0 for one the bag lacks. The
 * counts are numbers, as a `Limit` holds its bound (`#plate/placement/limit.ts`), so a count meets
 * its limit with no conversion.
 *
 * @param identifiers The identifiers, with repeats.
 * @returns How often a given identifier occurs among them.
 */
export const countsOf =
  (identifiers: readonly string[]): ((identifier: string) => number) =>
  (identifier) =>
    identifiers.filter((each) => each === identifier).length;

/**
 * Read an associable choice's `match-max`, which the XSD requires of every one (`GapTextDType`,
 * `GapImgDType`, `SimpleAssociableChoiceDType`, `AssociableHotspotDType`): the most associations it
 * may take part in, 0 for no bound. The database refuses a choice without it before any item is
 * built, so a missing one is refused here as the document's, never read as a default.
 *
 * @param read The reader kit.
 * @param choice The choice element.
 * @returns The count.
 * @throws {InadmissibleDocument} When the choice carries none.
 */
export const matchMaxOf = (read: AttributeReaders, choice: SourceElement): bigint =>
  Option.getOrElse(read.countAttribute(choice, "match-max"), () =>
    read.inadmissible("missing-attribute", read.pathOf(choice), {
      attribute: "match-max",
      element: read.nameOf(choice),
    }),
  );

/**
 * Read an associable choice's `match-min`: the fewest associations it must take part in, 0 when
 * absent, the XSD's default.
 *
 * @param read The reader kit.
 * @param choice The choice element.
 * @returns The count.
 */
export const matchMinOf = (read: AttributeReaders, choice: SourceElement): bigint =>
  Option.getOrElse(read.countAttribute(choice, "match-min"), () => 0n);

/**
 * The fewest and the most choices an Order's or a Graphic Order's response places (reading
 * `order-min-choices`): each from 0 to the number of its choices, the most not below the fewest.
 * Each is a number, as the number of choices is, which it never exceeds.
 */
export interface OrderBounds {
  readonly least: number;
  readonly most: number;
}

/**
 * Read the bounds an Order or a Graphic Order holds its response to, from its `min-choices` and
 * `max-choices` and the number of its choices (reading `order-min-choices`): without `min-choices`
 * every choice must be ordered and `max-choices` is ignored, so both are the number of choices;
 * with it, the least is `min-choices` and the most `max-choices`, the number of choices when it is
 * not written, neither above the number of choices nor the most below the least, which the
 * database already requires.
 *
 * @param read The reader kit.
 * @param interaction The interaction element.
 * @param choices How many choices, or hotspots, it orders.
 * @returns The bounds.
 */
export const orderBoundsOf = (
  read: AttributeReaders,
  interaction: SourceElement,
  choices: number,
): OrderBounds => {
  const atMostTotal = (written: bigint): number =>
    written < BigInt(choices) ? Number(written) : choices;
  const minChoices = read.countAttribute(interaction, "min-choices");
  const maxChoices = read.countAttribute(interaction, "max-choices");

  return Option.match(minChoices, {
    onNone: () => ({ least: choices, most: choices }),
    onSome: (written) => {
      const least = atMostTotal(written);
      const most = Option.match(maxChoices, { onNone: () => choices, onSome: atMostTotal });

      return { least, most: most < least ? least : most };
    },
  });
};
