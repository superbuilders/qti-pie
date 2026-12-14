/**
 * TimeBack's choices repeated within one interaction, written apart
 * (`#processing/alpha/timeback/repeated-pool-choices.ts`), on synthetic look-alikes of the store's
 * shapes. The oracle is the old service's grade, stated by hand for every answer: an identifier
 * the item names nowhere else credited no answer and credits none; a keyed identifier credited an
 * answer naming it once, whichever copy the child chose, and none naming it twice; and the core
 * compiles each repaired item, where it refuses it as stored.
 */
import { assert, describe, it } from "@effect/vitest";
import { repeatedPoolChoices } from "#processing/alpha/timeback/repeated-pool-choices.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { compileItem } from "#processing/entries.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { nullOf } from "#processing/value.ts";
import type { Single, Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The published match_correct template.
 */
const matchCorrect = `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`;

/**
 * An item: RESPONSE declared, keyed, an interaction bound to it, graded as given.
 *
 * @param declared - RESPONSE's cardinality and base type, as attributes.
 * @param key - Its correct values.
 * @param interaction - The interaction.
 * @param processing - The response processing.
 * @returns The item's text.
 */
const item = (
  declared: string,
  key: readonly string[],
  interaction: string,
  processing: string,
): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="h" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" ${declared}><qti-correct-response>${key.map((value) => `<qti-value>${value}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${interaction}</qti-item-body>${processing}</qti-assessment-item>`;

/**
 * A hottext interaction whose words bear the identifiers given.
 *
 * @param ids - Each word's identifier.
 * @param most - Its max-choices.
 * @returns The interaction.
 */
const hottexts = (ids: readonly string[], most: number): string =>
  `<qti-hottext-interaction response-identifier="RESPONSE" max-choices="${most}"><p>${ids.map((id, at) => `<qti-hottext identifier="${id}">w${at}</qti-hottext>`).join(" ")}</p></qti-hottext-interaction>`;

/**
 * An item compiled on the core's entry, the test failing on a refusal.
 *
 * @param root - The item.
 * @returns It compiled.
 */
const core = (root: XmlElement): CompiledItem => {
  const compiled = compileItem(root, { sha256: "6".repeat(64) }, noRubrics);

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * The SCORE an answer leaves: RESPONSE's texts bound by its declared type.
 *
 * @param compiled - The item.
 * @param posted - RESPONSE's text or texts.
 * @returns The score.
 */
const scoreOf = (compiled: CompiledItem, posted: string | readonly string[]): number => {
  const declaration = compiled.declarations.get("RESPONSE");
  if (declaration === undefined || declaration.type.cardinality === "record") {
    return assert.fail("RESPONSE declared");
  }

  const { base, cardinality } = declaration.type;
  const read = [posted].flat().flatMap((text): readonly Single[] => {
    const value = readValue(base, text);

    return value.kind === "read" && value.value.kind === "single" ? [value.value] : [];
  });
  const value: Value =
    cardinality === "single"
      ? (read[0] ?? nullOf(declaration.type))
      : containerOfSingles(cardinality, base, read);
  const grade = gradedOnce(compiled, new Map([["RESPONSE", value]]), new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  const score = grade.result.outcomes.get("SCORE");

  return score?.kind === "single" && score.base === "float" ? score.value : Number.NaN;
};

describe("repeatedPoolChoices", () => {
  it("renames apart an identifier the item names nowhere else, and changes nothing else", () => {
    const stored = item(
      `cardinality="single" base-type="identifier"`,
      ["B"],
      hottexts(["A", "B", "A"], 1),
      matchCorrect,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = repeatedPoolChoices(rootOf(stored));
    assert.deepStrictEqual(done.apart, [
      { equivalence: "unnamed", from: "A", response: "RESPONSE", to: ["A_1", "A_2"] },
    ]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      ["A_1", "B", "A_2"].map((answer) => scoreOf(compiled, answer)),
      [0, 1, 0],
      "old: B credited, either A not",
    );
  });

  it("credits every copy of a single response's keyed identifier", () => {
    const stored = item(
      `cardinality="single" base-type="identifier"`,
      ["A"],
      hottexts(["A", "B", "A"], 1),
      matchCorrect,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = repeatedPoolChoices(rootOf(stored));
    assert.deepStrictEqual(done.apart, [
      { equivalence: "keyed", from: "A", response: "RESPONSE", to: ["A_1", "A_2"] },
    ]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      ["A_1", "B", "A_2"].map((answer) => scoreOf(compiled, answer)),
      [1, 0, 1],
      "old: either A credited, B not",
    );
  });

  it("counts a multiple response's copy class once, as the identifier counted once", () => {
    const stored = item(
      `cardinality="multiple" base-type="identifier"`,
      ["A", "B"],
      hottexts(["A", "B", "A", "C"], 4),
      matchCorrect,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = repeatedPoolChoices(rootOf(stored));
    const compiled = core(done.root);
    assert.deepStrictEqual(
      [["A_1", "B"], ["B", "A_2"], ["A_1", "A_2", "B"], ["A_1", "B", "C"], ["B"], ["A_2"], []].map(
        (answer) => scoreOf(compiled, answer),
      ),
      [1, 1, 0, 0, 0, 0, 0],
      "old: A and B credited, as A once whichever copy; A twice, an extra, or a missing one not",
    );
  });

  it("counts a directed pair with a repeated gap once, whichever gap it fills", () => {
    const stored = item(
      `cardinality="multiple" base-type="directedPair"`,
      ["W1 G", "W2 H"],
      `<qti-gap-match-interaction response-identifier="RESPONSE" max-associations="3"><qti-gap-text identifier="W1" match-max="2">a</qti-gap-text><qti-gap-text identifier="W2" match-max="1">b</qti-gap-text><p><qti-gap identifier="G"/> <qti-gap identifier="H"/> <qti-gap identifier="G"/></p></qti-gap-match-interaction>`,
      matchCorrect,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = repeatedPoolChoices(rootOf(stored));
    assert.deepStrictEqual(done.apart, [
      { equivalence: "keyed", from: "G", response: "RESPONSE", to: ["G_1", "G_2"] },
    ]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      [
        ["W1 G_1", "W2 H"],
        ["W1 G_2", "W2 H"],
        ["W1 G_1", "W2 H", "W1 G_2"],
        ["W2 G_1", "W1 H"],
        ["W1 G_1"],
      ].map((answer) => scoreOf(compiled, answer)),
      [1, 1, 0, 0, 0],
      "old: W1 in G and W2 in H credited, whichever G; W1 in both Gs, a swap, or a missing pair not",
    );
  });

  it("takes as many copies as the key holds a value, as the identifier was counted", () => {
    const stored = item(
      `cardinality="multiple" base-type="identifier"`,
      ["A", "B", "B"],
      hottexts(["A", "B", "B", "B"], 4),
      matchCorrect,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const compiled = core(repeatedPoolChoices(rootOf(stored)).root);
    assert.deepStrictEqual(
      [
        ["A", "B_1", "B_2"],
        ["A", "B_2", "B_3"],
        ["A", "B_1", "B_2", "B_3"],
        ["A", "B_1"],
        ["B_1", "B_2", "B_3"],
      ].map((answer) => scoreOf(compiled, answer)),
      [1, 1, 0, 0, 0],
      "old: A and B twice credited; B thrice, B once, or no A not",
    );
  });

  it("writes feedback shown by a repeated identifier once per copy, so it shows for every copy", () => {
    const stored = item(
      `cardinality="single" base-type="identifier"`,
      ["C"],
      hottexts(["C", "C", "C"], 1),
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition><qti-set-outcome-value identifier="FEEDBACK"><qti-variable identifier="RESPONSE"/></qti-set-outcome-value></qti-response-processing>`,
    )
      .replace(
        `<qti-outcome-declaration identifier="SCORE"`,
        `<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-outcome-declaration identifier="SCORE"`,
      )
      .replace(
        `</qti-item-body>`,
        `</qti-item-body><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="C" show-hide="show"><p>One.</p></qti-modal-feedback><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="C" show-hide="show"><p>Two.</p></qti-modal-feedback>`,
      );
    const done = repeatedPoolChoices(rootOf(stored));
    const compiled = core(done.root);
    assert.deepStrictEqual(
      ["C_1", "C_2", "C_3"].map((answer) => scoreOf(compiled, answer)),
      [1, 1, 1],
      "old: every tile bore the key",
    );
    const shownBy = done.root.children
      .filter((child) => child.kind === "element" && child.local === "qti-modal-feedback")
      .map((child) =>
        child.kind === "element"
          ? child.attributes.find((each) => each.local === "identifier")?.value
          : undefined,
      );
    assert.deepStrictEqual(
      shownBy,
      ["C_1", "C_2", "C_3", "C_1", "C_2", "C_3"],
      "both shown for each copy",
    );
  });

  it("lists a multiple response's mapping and leaves the item", () => {
    const stored = item(
      `cardinality="multiple" base-type="identifier"`,
      ["A"],
      hottexts(["A", "B", "A"], 3),
      matchCorrect,
    ).replace(
      `</qti-correct-response>`,
      `</qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping>`,
    );
    const root = rootOf(stored);
    const done = repeatedPoolChoices(root);
    assert.strictEqual(done.root, root);
    assert.deepStrictEqual(
      done.listed.map(({ identifier, response }) => [identifier, response]),
      [["A", "RESPONSE"]],
    );
  });

  it("returns an item no choice of which repeats in its interaction itself", () => {
    const root = rootOf(
      item(
        `cardinality="single" base-type="identifier"`,
        ["A"],
        hottexts(["A", "B"], 1),
        matchCorrect,
      ),
    );
    const done = repeatedPoolChoices(root);
    assert.strictEqual(done.root, root);
    assert.deepStrictEqual([done.apart, done.listed], [[], []]);
  });
});
