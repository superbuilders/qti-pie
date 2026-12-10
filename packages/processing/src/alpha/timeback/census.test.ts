/**
 * The census of the TimeBack fallbacks (`#processing/alpha/timeback/census.ts`, reading
 * `census-retired-timeback-fallbacks`) has one row for each fallback TimeBack's entry applies and
 * none besides: a lane that deletes a fallback deletes its row, and a fallback added without a
 * count fails here, so each deletion cites a count of zero and no fallback stands uncounted.
 */
import { assert, describe, it } from "@effect/vitest";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { RULES } from "#processing/alpha/timeback-codemod.js";
import { censusItems, fallbackCensus } from "#processing/alpha/timeback/census.ts";
import { treeFallbacks } from "#processing/alpha/timeback/stored-tree.ts";

/**
 * The readings TimeBack's entry applies outside the text's rules and the tree's fallbacks: a
 * choice's identifier scoped to its interaction (`repeatedChoiceInInteraction`, at compile), a
 * typed text's normalisation and a number's reading (`timeBackResponses`, as a response is bound),
 * and an outside grader's score held to its scale (`onScale`, as its reply is decoded).
 */
const appliedElsewhere = [
  "choice-identity-per-interaction",
  "outside-grader-held-score",
  "text-entry-normalise",
  "typed-number-reading",
] as const;

describe("the census of the TimeBack fallbacks", () => {
  it("counts each fallback the entry applies, once, and nothing else", () => {
    assertThat(
      Object.keys(fallbackCensus),
      multisetOf([
        ...RULES.map((rule) => rule.id),
        ...treeFallbacks.map(({ id }) => id),
        ...appliedElsewhere,
      ]),
    );
  });

  it("counts within the store, no more items needing a fallback than it changes", () => {
    for (const [id, { changes, needed }] of Object.entries(fallbackCensus)) {
      assert.isAtMost(changes, censusItems, id);
      assert.isTrue(needed === "unmeasured" || needed <= changes, id);
    }
  });
});
