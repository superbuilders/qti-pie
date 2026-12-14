/**
 * The reader's and the scan login's workloads: the reads whose cost the call's input bounds
 * (`readerReads`), and the list reads whose cost the store's data bounds (`scanReads`). The
 * programs are `#qti-history/reads-keys.schema.ts`'s (keyed GETs),
 * `#qti-history/reads-lists.schema.ts`'s (live lists), `#qti-history/reads-facets.schema.ts`'s (one
 * index range a page) and `#qti-history/reads-filters.schema.ts`'s (filters).
 *
 * The queries a member reads bound (`bind`) beside its own are listed apart (`readerBoundReads`,
 * `scanBoundReads`): no caller calls them, and each is a declaration of its own, which its
 * principal reads.
 *
 * @module
 */

import { facetedOf, facetPageMembers, facetScanMembers } from "#qti-history/reads-facets.schema.ts";
import {
  allFails,
  anyHolds,
  countEquals,
  countEqualsFact,
  countHolds,
  countMeets,
  createdInDrivenOf,
  filterPageMembers,
  filterScanMembers,
  gradeEquals,
  gradeMeets,
  identifiersDrivenOf,
  itemFacetDrivenOf,
  itemFacetHeldBy,
  matching,
  metadataDrivenOf,
  metaEquals,
  metaHeld,
  metaHolds,
  metaMatches,
  metaPatternDrivenOf,
  modeMeets,
  ownerDrivenOf,
  ownerEquals,
  ownerMeets,
  ownerSinceDrivenOf,
  promptDrivenOf,
  promptMeets,
  sourceHeld,
  sourceMatches,
  subjectEquals,
  subjectMeets,
  textEquals,
  textHeld,
  textHolds,
  textMatches,
  timeEquals,
  timeHolds,
  titledDrivenOf,
  typeEquals,
  typeMeets,
  updatedInDrivenOf,
} from "#qti-history/reads-filters.schema.ts";
import {
  choiceRenamesOf,
  contentNameKeysOf,
  documentsOf,
  feedbackOf,
  gradingReadAt,
  gradingReadOf,
  itemReplyOf,
  keyReads,
  keysOfKind,
  mediaAbsentOf,
  mediaExtensionsOf,
  mediaUrlsOf,
  modulePathsOf,
  replyAt,
  sourceOf,
  standingsOf,
  stimulusReplyOf,
  testEditOf,
  testItemListingsOf,
  testItemsOf,
  testReplyOf,
  versionsOf,
} from "#qti-history/reads-keys.schema.ts";
import {
  listPageMembers,
  listScanMembers,
  patternMatchesOf,
  searchMatchesOf,
} from "#qti-history/reads-lists.schema.ts";

/**
 * The reader's members: every read whose cost the call's input bounds. By key, O(k log n) for the k
 * keys it names (a key's reply, history, texts and facts; a test's refs); or by page, O(log n +
 * size), one index range in the window's order whose every entry read is a row of the window. No
 * member here reads a range the store's data sizes: each such read is {@link scanReads}'.
 */
export const readerReads = [
  ...filterPageMembers,
  ...facetPageMembers,
  ...listPageMembers,
  choiceRenamesOf,
  contentNameKeysOf,
  documentsOf,
  feedbackOf,
  gradingReadAt,
  gradingReadOf,
  itemReplyOf,
  keysOfKind,
  mediaAbsentOf,
  mediaExtensionsOf,
  mediaUrlsOf,
  modulePathsOf,
  replyAt,
  sourceOf,
  standingsOf,
  stimulusReplyOf,
  testEditOf,
  testItemListingsOf,
  testItemsOf,
  testReplyOf,
  versionsOf,
  ...keyReads,
] as const;

/**
 * The scan login's members: every list read whose cost the store's data bounds, up to the kind's
 * live keys: the facet and range counts and the exporter's walk, every filter, and the live count,
 * search and pattern lists.
 */
export const scanReads = [...facetScanMembers, ...filterScanMembers, ...listScanMembers] as const;

/**
 * The filters' helpers every filtered member reads bound: the clause tests and their one
 * composition point.
 */
const filterHelpers = [
  textHolds,
  textEquals,
  timeHolds,
  timeEquals,
  countHolds,
  countEquals,
  metaHolds,
  metaEquals,
  itemFacetHeldBy,
  ownerMeets,
  ownerEquals,
  typeMeets,
  typeEquals,
  subjectMeets,
  subjectEquals,
  gradeMeets,
  gradeEquals,
  countMeets,
  countEqualsFact,
  modeMeets,
  promptMeets,
  textMatches,
  metaMatches,
  sourceMatches,
  allFails,
  textHeld,
  metaHeld,
  sourceHeld,
  anyHolds,
  matching,
] as const;

/**
 * The queries the reader's members read bound: the filters' helpers and the `identifier=` driver
 * its count binds.
 */
export const readerBoundReads = [...filterHelpers, identifiersDrivenOf] as const;

/**
 * The queries the scan login's members read bound: each count's unordered listing (`facetedOf`,
 * `searchMatchesOf`, `patternMatchesOf`, each driver's), and the filters' helpers.
 */
export const scanBoundReads = [
  facetedOf,
  searchMatchesOf,
  patternMatchesOf,
  ...filterHelpers,
  ownerDrivenOf,
  itemFacetDrivenOf,
  ownerSinceDrivenOf,
  updatedInDrivenOf,
  createdInDrivenOf,
  promptDrivenOf,
  titledDrivenOf,
  metadataDrivenOf,
  metaPatternDrivenOf,
] as const;
