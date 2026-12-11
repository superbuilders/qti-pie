/**
 * The scoring law `score-above-maximum` (`#processing/compile/score-laws.ts`) over TimeBack's
 * converted content: items upstream refused that QTICONVERT's repairs make valid QTI, whose
 * processing then sets SCORE past the item's maximum, refuse at compile `undeclared-scoring`
 * (QTI-service's ruling for LOAD); an item whose ninths reach the maximum only through float
 * addition compiles, and an item whose processing tests only its key's correct response compiles
 * with its key-short warning, refused where its version's record says a repair of its shape wrote
 * that processing (`key-short-under-repair`: upstream could not read it, and refused it). The
 * oracle is real fixtures with known answers: QTICONVERT's converted text of each item and the
 * grade its key got there (`alpha/fixtures/score-laws/converted.tsv`), a run that set SCORE past
 * the maximum or a key earning 0, beside the exact sums of the literals each processing adds.
 * Synthetic items pin the arithmetic, each literal read as any real its double rounds from: nine
 * ninths written `0.1111111111111111`, five fifths written `0.2` and thirteen thirteenths written
 * `0.07692307692307693` stay within 1, and one share more exceeds it.
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { everyMember } from "#processing/test/exhausted.ts";
import { keyGradedUnderRepair } from "#processing/compile/score-laws.ts";
import { compiledFrom } from "#processing/test/xml.ts";

/**
 * One fixture: the item, its class, its grade under QTICONVERT, and the compile it must get.
 */
interface Fixture {
  readonly compile: string;
  readonly converted: string;
  readonly item: string;
  readonly law: string;
}

/**
 * A fixture file's text.
 *
 * @param name - The file, in `alpha/fixtures/score-laws/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/score-laws/${name}`, import.meta.url), "utf8");

/**
 * The manifest's fixtures, at least one.
 *
 * @returns Them.
 */
const members = (): readonly [Fixture, ...Fixture[]] => {
  const [first, ...rest] = fixture("converted.tsv")
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line): Fixture => {
      const [item = "", law = "", converted = "", compile = ""] = line.split("\t");

      return { compile, converted, item, law };
    });

  return first === undefined ? assert.fail("no fixtures") : [first, ...rest];
};

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A synthetic item of one choice response whose processing adds a share to SCORE once for each of
 * some choices the answer holds, SCORE's maximum 1.
 *
 * @param count - How many choices add a share.
 * @param share - The share's literal.
 * @returns The item's XML.
 */
const shares = (count: number, share: string): string => {
  const choices = Array.from({ length: count }, (_, index) => `C${String(index)}`);

  return `<qti-assessment-item xmlns="${ns}" identifier="shares" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response>${choices.map((choice) => `<qti-value>${choice}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="0">${choices.map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-choice-interaction></qti-item-body><qti-response-processing>${choices.map((choice) => `<qti-response-condition><qti-response-if><qti-member><qti-base-value base-type="identifier">${choice}</qti-base-value><qti-variable identifier="RESPONSE"/></qti-member><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">${share}</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`).join("")}</qti-response-processing></qti-assessment-item>`;
};

describe("the scoring law score-above-maximum over converted content", () => {
  it.effect("refuses an item that sets SCORE past its maximum, and compiles the rest", (ctx) =>
    everyMember(
      ctx,
      {
        box: "QTICONVERT's converted text of TimeBack items of both classes: sums past the maximum by 1.0 and by 0.5, a reset then a sum, ninths that reach the maximum only in float addition, a bare qti-correct test and a normalized correct response tested alone, which compile",
        members: members(),
        oracle:
          "QTICONVERT's grade of each converted item (sub8-compile-laws: SCORE past normal-maximum, or a key earning 0), and the exact sum of the literals its processing adds",
        suite: "processing/alpha/score-laws-converted",
      },
      ({ compile, converted, item, law }) => {
        const compiled = compiledFrom(fixture(`${item}.xml`));
        assert.strictEqual(
          compiled.ok ? "compiled" : compiled.refusal.code,
          compile,
          `${item} (${law}; converted grade ${converted})`,
        );
      },
    ),
  );

  it("refuses an item whose shape-repaired processing grades its own key short, and only that", () => {
    for (const { item, law } of members().filter((member) => member.law === "unkeyed-scoring")) {
      const compiled = compiledFrom(fixture(`${item}.xml`));
      const value = compiled.ok
        ? compiled.value
        : assert.fail(`${item}: ${compiled.refusal.detail}`);
      assert.deepStrictEqual(
        value.warnings.map(({ code }) => code),
        ["key-short"],
        `${item} (${law})`,
      );
      const repaired = keyGradedUnderRepair(value, true);
      assert.strictEqual(repaired.ok ? "compiled" : repaired.refusal.code, "undeclared-scoring");
      assert.isTrue(keyGradedUnderRepair(value, false).ok, item);
    }
  });

  it("bounds SCORE in exact arithmetic: ninths, fifths and thirteenths sum within 1, one more exceeds it", () => {
    const outcome = (count: number, share: string): string => {
      const compiled = compiledFrom(shares(count, share));

      return compiled.ok ? "compiled" : compiled.refusal.code;
    };
    assert.deepStrictEqual(
      [outcome(9, "0.1111111111111111"), outcome(10, "0.1111111111111111")],
      ["compiled", "undeclared-scoring"],
    );
    assert.deepStrictEqual(
      [outcome(5, "0.2"), outcome(6, "0.2")],
      ["compiled", "undeclared-scoring"],
    );
    assert.deepStrictEqual(
      [outcome(13, "0.07692307692307693"), outcome(14, "0.07692307692307693")],
      ["compiled", "undeclared-scoring"],
    );
  });
});
