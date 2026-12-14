/**
 * TimeBack's stray hottexts and gaps repaired (`#processing/alpha/timeback/stray-choices.ts`), on
 * synthetic look-alikes of the store's two shapes: a hottext inside a hottext of its own
 * identifier, and a copy of the interaction's sentence written above it. The oracle is QTI 3.0.1's
 * choice law, as the core applies it: the item as stored is refused, the repaired one compiles; and
 * every answer grades as it did, the answers and the key being untouched.
 */
import { assert, describe, it } from "@effect/vitest";
import { strayChoices } from "#processing/alpha/timeback/stray-choices.ts";
import { compileItem } from "#processing/entries.ts";
import { noRubrics } from "#processing/rubric.ts";
import { compiledFrom, rootOf } from "#processing/test/xml.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A hottext item: a sentence of words A to C before its interaction, and the interaction's
 * content, keyed B.
 *
 * @param before - What stands before the interaction.
 * @param words - The interaction's content.
 * @returns The item's text.
 */
const item = (before: string, words: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="h" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>B</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${before}<qti-hottext-interaction response-identifier="RESPONSE" max-choices="1"><p>${words}</p></qti-hottext-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * A word, a hottext.
 *
 * @param id - Its identifier.
 * @param word - Its text.
 * @returns It.
 */
const hot = (id: string, word: string): string =>
  `<qti-hottext identifier="${id}">${word}</qti-hottext>`;

/**
 * The sentence, each word its hottext.
 */
const sentence = `${hot("A", "We")} ${hot("B", "ran")} ${hot("C", "home")}`;

describe("strayChoices", () => {
  it("unwraps a hottext inside one of its own identifier, and the core compiles the item", () => {
    const stored = item(
      "",
      `${hot("A", hot("A", "We"))} ${hot("B", hot("B", "ran"))} ${hot("C", hot("C", "home"))}`,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = strayChoices(rootOf(stored));
    assert.deepStrictEqual(
      done.repaired.map(({ identifier, repair }) => [identifier, repair]),
      [
        ["A", "nested-hottext"],
        ["B", "nested-hottext"],
        ["C", "nested-hottext"],
      ],
    );
    const compiled = compileItem(done.root, { sha256: "6".repeat(64) }, noRubrics);
    assert.isTrue(compiled.ok, compiled.ok ? "" : compiled.refusal.detail);
  });

  it("unwraps the hottexts of a sentence written outside the interaction", () => {
    const stored = item(`<p>${sentence}</p>`, sentence);
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = strayChoices(rootOf(stored));
    assert.deepStrictEqual(
      done.repaired.map(({ identifier, repair }) => [identifier, repair]),
      [
        ["A", "outside-hottext"],
        ["B", "outside-hottext"],
        ["C", "outside-hottext"],
      ],
    );
    const compiled = compileItem(done.root, { sha256: "6".repeat(64) }, noRubrics);
    assert.isTrue(compiled.ok, compiled.ok ? "" : compiled.refusal.detail);
  });

  it("returns an item no hottext of which is stray itself", () => {
    const root = rootOf(item("<p>Read.</p>", sentence));
    const done = strayChoices(root);
    assert.strictEqual(done.root, root);
    assert.deepStrictEqual(done.repaired, []);
  });

  it("writes a gap outside every gap match as a blank, and the core compiles the item", () => {
    const gapItem = (before: string): string =>
      `<qti-assessment-item xmlns="${ns}" identifier="g" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>W G1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${before}<qti-gap-match-interaction response-identifier="RESPONSE"><qti-gap-text identifier="W" match-max="1">,</qti-gap-text><p>One<qti-gap identifier="G1"/> two</p></qti-gap-match-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;
    const stored = gapItem(`<p>One<qti-gap identifier="G1"/> two</p>`);
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = strayChoices(rootOf(stored));
    assert.deepStrictEqual(
      done.repaired.map(({ identifier, repair }) => [identifier, repair]),
      [["G1", "blank-gap"]],
    );
    const compiled = compileItem(done.root, { sha256: "6".repeat(64) }, noRubrics);
    assert.isTrue(compiled.ok, compiled.ok ? "" : compiled.refusal.detail);
    const blank = done.root.children
      .filter((child) => child.kind === "element" && child.local === "qti-item-body")
      .flatMap((body) => (body.kind === "element" ? body.children : []))
      .flatMap((p) => (p.kind === "element" ? p.children : []))
      .find((node) => node.kind === "element" && node.local === "span");
    assert.deepStrictEqual(blank?.kind === "element" ? blank.children : [], [
      { kind: "text", value: "____" },
    ]);
  });
});
