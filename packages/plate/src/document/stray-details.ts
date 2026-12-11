/**
 * `@qti-pie/plate/stray-details`: plate's disclosure pair law, as admission reads it. A document
 * whose every use of the pair's classes is a lawful pair is read with each pair as HTML's own
 * `details` (`foldedDetails` in `#plate/document/details.ts`); any other use is a stray, and
 * `checkAdmitted` leaves the document unchecked (reason `plate-details`), so plate renders nothing
 * of it. pantry's admission refuses a document with a stray through {@link strayDetailsOf}, which
 * folds the same tree with the same law, so no document admission keeps is one plate leaves
 * unrendered for its pairs.
 *
 * @module
 */
import type { Element } from "@qti-pie/crust/tree.ts";
import { straysIn } from "#plate/document/details.ts";
import type { StrayDetails } from "#plate/document/details.ts";
import { sourceRootOf } from "#plate/document/read.ts";

export type { DetailsBreach, StrayDetails } from "#plate/document/details.ts";

/**
 * List the strays of plate's disclosure pair in a document, read from crust's tree of its text by
 * the step `readSource` reads it by (`sourceRootOf`): each element that still carries a class of
 * the pair once the pairs are folded. Folding is all or nothing, so where one pair breaks a rule,
 * every pair of the document is listed, a lawful one with no breach.
 *
 * @example
 *   strayDetailsOf(document.root).length === 0; // plate reads every pair of the document
 *
 * @param root The document's root, as crust's reader gives it.
 * @returns The strays, in document order; none where plate reads every pair.
 */
export const strayDetailsOf = (root: Element): readonly StrayDetails[] =>
  straysIn(sourceRootOf(root));
