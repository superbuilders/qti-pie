/**
 * The counts the interactions that associate choices judge a response by: how often each
 * identifier, or each pair's key, occurs in a bag of them.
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
