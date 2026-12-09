/**
 * Dated TimeBack fallback `gap-capacity`: a sorting item written as a Gap Match whose gaps are bins
 * (`<qti-gap match-max="2"/>`, the key filling each twice), as TimeBack's store holds it, grades on
 * TimeBack's entry as the old service (beyond-qti-2 0f3d7b96) graded it, while the core refuses
 * the item at compile, since its key puts a second choice in one gap (`unenterable-key`, its
 * admission `gapMatchGapFull`: QTI 3.0.1 fills a gap with one choice).
 * The entry reads such a gap as one-choice slots, the posted answer bound to them by
 * `timeBackResponses`; the core holds every gap to one choice. The items here are synthetic: their
 * shape is the store's, their text made up.
 */
import { assert, describe, it } from "@effect/vitest";
import { compileTimeBackItem, timeBackResponses } from "#processing/alpha/timeback.ts";
import { timeBackTree } from "#processing/alpha/timeback/stored-tree.ts";
import type { CompiledItem } from "#processing/program.ts";
import { summaryOf } from "#processing/summary.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * No grader host: these items hand off to none.
 *
 * @returns Never one.
 */
const noGraderHost = (): boolean => false;

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The published templates' prefix.
 */
const templates = "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/";

/**
 * A sorting item's words offered, each word's `match-max`, and its scoring.
 */
interface SortingOptions {
  readonly mapping: string;
  readonly processing: string;
  readonly wordMax: string;
  readonly words: readonly string[];
}

/**
 * The plain sorting item's options: four words W1 to W4, each placed once, scored by
 * `match_correct`, with no mapping.
 */
const plainSorting: SortingOptions = {
  mapping: "",
  processing: `<qti-response-processing template="${templates}match_correct"/>`,
  wordMax: "1",
  words: ["W1", "W2", "W3", "W4"],
};

/**
 * A sorting item: words into bins g1 and g2, each bin writing a `match-max`.
 *
 * @param keys - The key's pairs, `word bin`.
 * @param capacities - Each bin's written `match-max`, g1's then g2's (empty for none written).
 * @param options - The words offered, each word's `match-max`, and the scoring: a response
 *   processing element, and a mapping in the declaration; {@link plainSorting} for the plain item.
 * @param options.words - The words offered.
 * @param options.wordMax - Each word's `match-max`.
 * @param options.processing - The response processing element.
 * @param options.mapping - The declaration's mapping, or empty.
 * @returns Its text.
 */
const sorting = (
  keys: readonly string[],
  capacities: readonly [string, string],
  { mapping, processing, wordMax, words }: SortingOptions,
): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="sort" title="T" adaptive="false" time-dependent="false">` +
  `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response>${keys
    .map((key) => `<qti-value>${key}</qti-value>`)
    .join(
      "",
    )}</qti-correct-response>${mapping}</qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>` +
  `<qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE" max-associations="10">${words
    .map(
      (word) => `<qti-gap-text identifier="${word}" match-max="${wordMax}">${word}</qti-gap-text>`,
    )
    .join("")}<p>Bin one: ${capacities
    .map(
      (capacity, index) =>
        `<qti-gap identifier="g${index + 1}"${capacity === "" ? "" : ` match-max="${capacity}"`}/>`,
    )
    .join(
      " Bin two: ",
    )}</p></qti-gap-match-interaction></qti-item-body>${processing}</qti-assessment-item>`;

/**
 * The bins sort W1 and W4 into g1, W2 and W3 into g2.
 */
const binKey = ["W1 g1", "W4 g1", "W2 g2", "W3 g2"] as const;

/**
 * Compiled, or the test fails.
 *
 * @param compiled - A compile's result.
 * @returns The item.
 */
const itemOf = (compiled: ReturnType<typeof compiledFrom>): CompiledItem =>
  compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);

/**
 * Compiled on TimeBack's entry, or the test fails.
 *
 * @param xml - The item's text, as the store holds it.
 * @returns The item.
 */
const timeBack = (xml: string): CompiledItem =>
  itemOf(compileTimeBackItem(xml, rootOf, { sha256: "7".repeat(64) }, noGraderHost));

/**
 * An answer posted as TimeBack posts it, bound by `timeBackResponses` and graded: right, wrong, the
 * score where asked, or the codes admission refused it with.
 *
 * @param item - The item.
 * @param pairs - The answer's pairs, `word bin`.
 * @param reading - What to give: the verdict, or the score instead.
 * @returns The verdict, or the score.
 */
const verdict = (
  item: CompiledItem,
  pairs: readonly string[],
  reading: "score" | "verdict",
): string => {
  const bound = timeBackResponses(item, { RESPONSE: pairs });
  if (bound.kind === "refused") {
    return bound.refused.map((each) => each.code).join(",");
  }

  const graded = gradedOnce(item, bound.values, new Map());
  if ("failure" in graded) {
    return assert.fail("graded");
  }

  if (graded.result.kind === "refused") {
    return graded.result.admission.reasons.map((each) => each.code).join(",");
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);
  if (summary.kind !== "graded") {
    return summary.kind;
  }

  if (reading === "score") {
    return String(summary.score);
  }

  return summary.correct ? "right" : "wrong";
};

/**
 * Rules that credit a third for exactly three of one sandwich in each of three plates (one source,
 * placed many times), as the store's own-rules sorting items score.
 */
const exactlyThree = `<qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value>${[
  "g1",
  "g2",
]
  .map(
    (gap) =>
      `<qti-response-condition><qti-response-if><qti-and><qti-contains><qti-variable identifier="RESPONSE"/><qti-multiple>${'<qti-base-value base-type="directedPair">S GAP</qti-base-value>'
        .repeat(3)
        .replaceAll(
          "GAP",
          gap,
        )}</qti-multiple></qti-contains><qti-not><qti-contains><qti-variable identifier="RESPONSE"/><qti-multiple>${'<qti-base-value base-type="directedPair">S GAP</qti-base-value>'
        .repeat(4)
        .replaceAll(
          "GAP",
          gap,
        )}</qti-multiple></qti-contains></qti-not></qti-and><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">0.5</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
  )
  .join("")}</qti-response-processing>`;

/**
 * One sandwich placed on two plates.
 *
 * @param one - How many on g1.
 * @param two - How many on g2.
 * @returns The answer's pairs.
 */
const placed = (one: number, two: number): readonly string[] => [
  ...Array.from({ length: one }, () => "S g1"),
  ...Array.from({ length: two }, () => "S g2"),
];

/**
 * Every element's place in a tree, in document order.
 *
 * @param element - The tree's root.
 * @returns The places.
 */
const placesOf = (element: XmlElement): readonly number[] => [
  element.start,
  ...element.children.flatMap((child) => (child.kind === "element" ? placesOf(child) : [])),
];

describe("gap-capacity", () => {
  it("grades a bin key right on TimeBack's entry, which the core refuses as overfilling a gap", () => {
    const xml = sorting(binKey, ["2", "2"], plainSorting);
    const core = compiledFrom(xml);
    assert.strictEqual(core.ok ? undefined : core.refusal.code, "unenterable-key");

    const item = timeBack(xml);
    assert.strictEqual(verdict(item, binKey, "verdict"), "right");
    assert.strictEqual(
      verdict(item, ["W4 g1", "W3 g2", "W1 g1", "W2 g2"], "verdict"),
      "right",
      "any order",
    );
    assert.strictEqual(verdict(item, ["W2 g1", "W4 g1", "W1 g2", "W3 g2"], "verdict"), "wrong");
    assert.strictEqual(
      verdict(item, ["W1 g1", "W2 g1", "W3 g1", "W4 g2"], "verdict"),
      "gapMatchGapFull",
    );
  });

  it("reads match-max 0 as bounded by max-associations alone", () => {
    const item = timeBack(sorting(binKey, ["0", "0"], plainSorting));
    assert.strictEqual(verdict(item, binKey, "verdict"), "right");
    assert.strictEqual(verdict(item, ["W1 g1", "W2 g1", "W3 g1", "W4 g1"], "verdict"), "wrong");

    const padded = timeBack(sorting(binKey, ["00", "+0"], plainSorting));
    assert.strictEqual(
      verdict(padded, binKey, "verdict"),
      "right",
      "00 and +0 are xs:nonNegativeInteger's 0 (XSD 1.1 Part 2 §3.4.20)",
    );
  });

  it("reads the item's declarations and its interaction's sources in QTI's namespace alone", () => {
    const xml = sorting(binKey, ["2", "2"], plainSorting).replace(
      "<qti-outcome-declaration ",
      '<x:qti-response-declaration xmlns:x="urn:example:foreign" identifier="RESPONSE"><x:qti-correct-response/></x:qti-response-declaration><qti-outcome-declaration ',
    );
    assert.include(
      JSON.stringify(timeBackTree(xml, rootOf)),
      '"value":"tbcap.g1.',
      "the QTI declaration's key, not the foreign element's, fills the bins",
    );
  });

  it("holds one choice in a gap the key fills once, whatever match-max it writes", () => {
    const item = timeBack(sorting(["W1 g1", "W4 g1", "W2 g2"], ["2", "2"], plainSorting));
    assert.strictEqual(verdict(item, ["W1 g1", "W4 g1", "W2 g2"], "verdict"), "right");
    assert.strictEqual(
      verdict(item, ["W1 g1", "W4 g1", "W2 g2", "W3 g2"], "verdict"),
      "gapMatchGapFull",
    );
  });

  it("holds one choice in a gap that writes no match-max, even where the key fills it twice", () => {
    const item = timeBack(sorting(binKey, ["2", ""], plainSorting));
    assert.strictEqual(verdict(item, binKey, "verdict"), "gapMatchGapFull");
  });

  it("maps each pair of a map_response item, the bins' slots mapped alike", () => {
    const mapping = `<qti-mapping default-value="0" lower-bound="0">${binKey
      .map((key) => `<qti-map-entry map-key="${key}" mapped-value="0.25"/>`)
      .join("")}</qti-mapping>`;
    const item = timeBack(
      sorting(binKey, ["2", "2"], {
        ...plainSorting,
        mapping,
        processing: `<qti-response-processing template="${templates}map_response"/>`,
      }),
    );
    assert.strictEqual(verdict(item, binKey, "score"), "1");
    assert.strictEqual(verdict(item, ["W4 g1", "W3 g1", "W2 g2", "W1 g2"], "score"), "0.5");
  });

  it("grades an item's own rules over one source placed many times", () => {
    const item = timeBack(
      sorting(["S g1", "S g1", "S g1", "S g2", "S g2", "S g2"], ["7", "7"], {
        ...plainSorting,
        processing: exactlyThree,
        wordMax: "0",
        words: ["S"],
      }),
    );
    assert.strictEqual(verdict(item, placed(3, 3), "verdict"), "right");
    assert.strictEqual(verdict(item, placed(3, 4), "score"), "0.5");
    assert.strictEqual(verdict(item, placed(2, 3), "score"), "0.5");
  });

  it("places every slot it adds past each place of the tree, after an earlier fallback dropped nodes from it", () => {
    const graderCall = `<qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore">${'<qti-base-value base-type="string">prompt</qti-base-value>'.repeat(8)}</qti-custom-operator></qti-set-outcome-value>`;
    const xml = sorting(["S g1", "S g1", "S g1", "S g2", "S g2", "S g2"], ["7", "7"], {
      ...plainSorting,
      processing: exactlyThree.replace(
        "<qti-response-processing>",
        `<qti-response-processing>${graderCall}`,
      ),
      wordMax: "0",
      words: ["S"],
    });
    const places = placesOf(timeBackTree(xml, rootOf));
    assert.deepStrictEqual(
      places.filter((place, index) => places.indexOf(place) !== index),
      [],
      "no two elements share a place",
    );
  });

  it("leaves an item whose own rules read several sources as written", () => {
    const item = timeBack(
      sorting(binKey, ["2", "2"], { ...plainSorting, processing: exactlyThree }),
    );
    assert.strictEqual(verdict(item, binKey, "verdict"), "gapMatchGapFull,gapMatchGapFull");
  });
});
