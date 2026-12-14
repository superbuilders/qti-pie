/**
 * The store census of the TimeBack fallbacks (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`): for each fallback, now a repair a converter writes, how
 * many items of TimeBack's store it changes and how many need it. A fallback goes only when a lane
 * shows a count of the store it serves in which no item needs it (Bjorn, 2026-12-10); that lane
 * deletes its fallback and its row here together, citing its own count, and no clock or date
 * decides one.
 *
 * The counts are lane DEC31's census of 2026-12-09 (alphatest, `tb-summary.txt`): 3,474,328 items
 * of TimeBack's store, each compiled on TimeBack's entry (since deleted) at this package's vendored
 * codemod (`codemodSha256`), then once more with each fallback skipped alone. An item needs a
 * fallback where the entry compiled it with every fallback and refused it with that one skipped:
 * without it, the item's answers go ungradable.
 *
 * @module
 */

/**
 * One fallback's count in the census.
 */
export interface FallbackCount {
  /**
   * The items whose text, tree or bound responses the fallback changes.
   */
  readonly changes: number;
  /**
   * The items the entry refuses with the fallback skipped alone and compiles with it, or
   * `"unmeasured"` where the census never skipped it (a reading applied as a response is bound or
   * graded, not to the item, so skipping it refuses no item: its count is of grades, which the
   * census did not take).
   */
  readonly needed: number | "unmeasured";
}

/**
 * The day the census was taken.
 */
export const censusTaken = "2026-12-09";

/**
 * The items of TimeBack's store the census counted.
 */
export const censusItems = 3_474_328;

/**
 * Each fallback, by its id, with its count: STORE-DECLARE's rules (`RULES`,
 * `#processing/alpha/timeback-codemod.js`), the tree's fallbacks
 * (`#processing/alpha/timeback/stored-tree.ts`, `text-entry-normalise` and `typed-number-reading`
 * among them, which the binding applied before they were written into the content), and the
 * readings applied as an item is checked or graded (`choice-identity-per-interaction`,
 * `outside-grader-held-score`). `text-entry-keys` (13,218 items changed, none needing it) is part
 * of `text-entry-normalise`, which writes its keys. `rubric-essays` was counted after the census,
 * by lane PARETO-RUBRIC over the same store (2026-12-12): its 198 items are the store's every item
 * that calls `rubric-score`, each refused at compile without it, and each compiled with it against
 * the version it derives.
 */
export const fallbackCensus = {
  "algebraic-equivalence-operands": { changes: 1601, needed: 0 },
  "body-close": { changes: 58, needed: 0 },
  "case-sensitive-explicit": { changes: 5750, needed: 203 },
  "choice-identity-per-interaction": { changes: 6000, needed: 5405 },
  "condition-and": { changes: 982, needed: 982 },
  "dup-choice-within": { changes: 93, needed: 93 },
  "empty-default": { changes: 165_414, needed: 164_923 },
  entities: { changes: 6059, needed: 6024 },
  "fractional-point": { changes: 90, needed: 87 },
  "full-marks": { changes: 2_999_592, needed: 208_321 },
  "ggm-image": { changes: 750, needed: 720 },
  "grader-points": { changes: 8, needed: 0 },
  identifiers: { changes: 753, needed: 711 },
  "integer-lexical": { changes: 44, needed: 44 },
  "later-response-if": { changes: 3, needed: 3 },
  "map-no-mapping": { changes: 3556, needed: 3432 },
  "match-container-member": { changes: 8, needed: 7 },
  "match-value-list": { changes: 160, needed: 160 },
  "math-equal": { changes: 1601, needed: 1386 },
  "max-associations": { changes: 30_911, needed: 0 },
  "member-single-container": { changes: 23, needed: 23 },
  "multi-correct-outside": { changes: 26_738, needed: 26_734 },
  "multi-correct-single": { changes: 28_186, needed: 0 },
  "null-not-correct": { changes: 20, needed: 0 },
  "numeric-match-literal": { changes: 45, needed: 44 },
  "outside-grader-held-score": { changes: 156_255, needed: "unmeasured" },
  "outside-grader-mastery": { changes: 55_506, needed: 0 },
  "outside-grader-null-score": { changes: 156_217, needed: 0 },
  "outside-grader-operands": { changes: 2814, needed: 2813 },
  "outside-grader-unread-default": { changes: 30_052, needed: 1617 },
  "part-read": { changes: 348, needed: 348 },
  "qti2-attribute-names": { changes: 150_067, needed: 149_829 },
  "rp-declare": { changes: 185_559, needed: 171_719 },
  "rp-placement": { changes: 3103, needed: 3101 },
  "rubric-essays": { changes: 198, needed: 198 },
  "score-decl": { changes: 1_342_510, needed: 1_333_976 },
  "score-from-verdict": { changes: 935, needed: 1 },
  "single-into-container-outcome": { changes: 3244, needed: 3233 },
  "string-number-comparison": { changes: 1527, needed: 1520 },
  "string-numeric": { changes: 99, needed: 0 },
  "template-url": { changes: 54_679, needed: 54_281 },
  "text-entry-normalise": { changes: 637_798, needed: "unmeasured" },
  "text-entry-single": { changes: 222, needed: 105 },
  "typed-number-reading": { changes: 43_327, needed: "unmeasured" },
  "unreadable-number-literal": { changes: 1, needed: 1 },
  "value-literal": { changes: 19, needed: 19 },
} as const satisfies Readonly<Record<string, FallbackCount>>;

/**
 * A fallback's id: a row of {@link fallbackCensus}, so no fallback stands without its count.
 */
export type FallbackId = keyof typeof fallbackCensus;
