/**
 * The converter of TimeBack's repeated gap identifiers (`repeatedGaps`, `repeatedGapAnswers`): an
 * item of the store's shape (two blanks of a sentence, each `<qti-gap identifier="id"/>`, keyed
 * `Kinetic id`, `Potential id`, graded by match_correct), and the oracle is the old service's
 * grading (beyond-qti-2 0f3d7b96: the body never read, so a card in either blank posts the same
 * pair, and the key's multiset is credited whichever blank holds which card), written out as a
 * plain function of the cards placed and searched over every placement a player can post. The items
 * are synthetic: their shape is the store's, their text made up.
 */
import { assert, describe, it } from "@effect/vitest";
import { repeatedGapAnswers, repeatedGaps } from "#processing/alpha/timeback/repeated-gaps.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { compileItem } from "#processing/entries.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { Single } from "#processing/value.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * Two blanks sharing the identifier `id`, three cards, the key Kinetic and Potential.
 */
const energy = `<qti-assessment-item xmlns="${ns}" identifier="e" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>K id</qti-value><qti-value>P id</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE" shuffle="true"><qti-gap-text identifier="K" match-max="1">Kinetic</qti-gap-text><qti-gap-text identifier="P" match-max="1">Potential</qti-gap-text><qti-gap-text identifier="H" match-max="1">Heat</qti-gap-text><p>A rock at the top of a hill has <qti-gap identifier="id"/> energy. A rolling ball has <qti-gap identifier="id"/> energy.</p></qti-gap-match-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * A placement a player can post: each blank empty or holding one card, no card twice.
 */
type Placement = readonly [string, string];

/**
 * Every placement of the three cards in the two blanks.
 */
const placements = ((): readonly [Placement, ...Placement[]] => {
  const cards = ["", "K", "P", "H"];
  const [first, ...rest] = cards.flatMap((one) =>
    cards.filter((two) => two === "" || two !== one).map((two): Placement => [one, two]),
  );

  return first === undefined ? assert.fail("placements") : [first, ...rest];
})();

/**
 * The old service's score of a placement: the posted pairs (each `card id`) match the key's
 * multiset, Kinetic and Potential, whichever blank holds which.
 *
 * @param placement - The placement.
 * @returns The score.
 */
const oldScore = (placement: Placement): number => {
  const cards = placement.filter((card) => card !== "").toSorted();

  return cards.length === 2 && cards[0] === "K" && cards[1] === "P" ? 1 : 0;
};

/**
 * An answer's score on the core.
 *
 * @param item - The item.
 * @param pairs - The posted pairs.
 * @returns The score.
 */
const scored = (item: CompiledItem, pairs: readonly string[]): number => {
  const read = pairs.flatMap((pair): readonly Single[] => {
    const value = readValue("directedPair", pair);

    return value.kind === "read" && value.value.kind === "single" ? [value.value] : [];
  });
  const graded = gradedOnce(
    item,
    new Map([["RESPONSE", containerOfSingles("multiple", "directedPair", read)]]),
    new Map(),
  );
  if ("failure" in graded) {
    return assert.fail("the answer is graded");
  }

  if (graded.result.kind === "refused") {
    return assert.fail(graded.result.admission.reasons.map((reason) => reason.code).join(","));
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);

  return summary.kind === "graded" ? summary.score : assert.fail(summary.kind);
};

describe("repeatedGaps: TimeBack's repeated gap identifiers written apart", () => {
  it("the core refuses the item as stored", () => {
    const item = compiledFrom(energy);
    assert.strictEqual(item.ok ? undefined : item.refusal.code, "duplicate-identifier");
  });

  it.effect("grades every placement a player can post as the old service did", (ctx) => {
    const done = repeatedGaps(rootOf(energy));
    assert.deepStrictEqual(done.renames, [
      {
        display: "document-order",
        gaps: ["id", "tb_g_1_2_id"],
        identifier: "id",
        response: "RESPONSE",
      },
    ]);
    const compiled = compileItem(done.root, { sha256: "9".repeat(64) }, noRubrics);
    const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const gaps = done.renames[0]?.gaps ?? assert.fail("renames");

    return everyMember(
      ctx,
      {
        box: "every placement of three cards in two blanks, no card twice",
        members: placements,
        oracle:
          "the old service: the key's multiset of card id pairs, whichever blank holds which card",
        suite: "processing/alpha/repeated-gaps-energy",
      },
      (placement) => {
        const pairs = placement.flatMap((card, at) =>
          card === "" ? [] : [`${card} ${gaps[at] ?? ""}`],
        );
        assert.strictEqual(scored(item, pairs), oldScore(placement));
      },
    );
  });

  it("maps a recorded answer's pairs onto the gaps in turn, so it grades as it did", () => {
    const done = repeatedGaps(rootOf(energy));
    const compiled = compileItem(done.root, { sha256: "9".repeat(64) }, noRubrics);
    const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const posted = Object.freeze({ RESPONSE: ["P id", "K id"] });
    const renamed = repeatedGapAnswers(done.renames, posted);
    assert.deepStrictEqual(renamed, { RESPONSE: ["P id", "K tb_g_1_2_id"] });
    assert.strictEqual(scored(item, [renamed["RESPONSE"] ?? []].flat()), 1);
    assert.deepStrictEqual(posted, { RESPONSE: ["P id", "K id"] });
  });

  it("leaves an item with distinct gap identifiers itself, and lists one it cannot grade as before", () => {
    const distinct = rootOf(
      energy.replace(
        `<qti-gap identifier="id"/> energy.</p>`,
        `<qti-gap identifier="id2"/> energy.</p>`,
      ),
    );
    const untouched = repeatedGaps(distinct);
    assert.strictEqual(untouched.root, distinct);

    const mapped = rootOf(
      energy
        .replace(
          "</qti-correct-response>",
          `</qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="K id" mapped-value="1"/></qti-mapping>`,
        )
        .replace("rptemplates/match_correct", "rptemplates/map_response"),
    );
    const listed = repeatedGaps(mapped);
    assert.strictEqual(listed.root, mapped);
    assert.strictEqual(listed.listed.length, 1);
  });

  it("leaves gaps that write no identifier to the core, renaming and recording none", () => {
    const unnamed = rootOf(energy.replaceAll(`<qti-gap identifier="id"/>`, "<qti-gap/>"));
    assert.deepStrictEqual(repeatedGaps(unnamed), { listed: [], renames: [], root: unnamed });
  });
});
