/**
 * The counts the interactions that associate choices judge a response by: how often each
 * identifier, or each pair's key, occurs in a bag of them.
 *
 * @module
 */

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
