/**
 * TimeBack's graph widgets on its entry, end to end: an item as the store holds it, read by
 * `codemodTimeBack` (STORE-DECLARE's codemod, whose shim `ggm-image` gives a graphic gap match the
 * image and gap choices QTI 3.0.1 requires where the widget's renderer draws them from data-*
 * attributes), compiled by the core's compile (`repairedItem`, `#processing/test/timeback.ts`), and
 * a posted answer bound by `timeBackResponses` as TimeBack posts it: each association a plain
 * directed pair, `source target`, as one text or a list of them. The old service graded the key
 * literally (it never read the body), so the key is right, another declared hotspot is wrong, and a
 * hotspot the item does not declare is refused. The differential over every real request to
 * TimeBack's graph widgets runs outside this public repository (lane QPW-11), since that content is
 * real.
 */
import { repairedItem, repairedText } from "#processing/alpha/test/timeback.ts";
import { assert, describe, it } from "@effect/vitest";
import { codemodTimeBack } from "#processing/alpha/timeback-codemod.js";
import { timeBackResponses, timeBackSummary } from "#processing/alpha/service.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import type { CompiledItem } from "#processing/program.ts";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A graph widget item: a graphic gap match whose key places each source on a hotspot, scored by
 * match_correct.
 *
 * @param keys - The key's pairs, `source hotspot`.
 * @param inside - The interaction's children before its hotspots: an image, gap choices, or none.
 * @param hotspots - The hotspots it declares.
 * @returns The item's text.
 */
const widget = (keys: readonly string[], inside: string, hotspots: readonly string[]): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="g" title="G" adaptive="false" time-dependent="false">\r\n` +
  `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair">${
    keys.length === 0
      ? ""
      : `<qti-correct-response>${keys.map((key) => `<qti-value>${key}</qti-value>`).join("")}</qti-correct-response>`
  }</qti-response-declaration>\r\n` +
  `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>\r\n` +
  `<qti-item-body><qti-graphic-gap-match-interaction response-identifier="RESPONSE" max-associations="${keys.length || 1}" data-graph-type="quadrants" data-layout-width="480" data-layout-height="480"><qti-prompt>Plot the point.</qti-prompt>${inside}${hotspots
    .map(
      (hotspot, index) =>
        `<qti-associable-hotspot identifier="${hotspot}" shape="circle" coords="${10 + index * 20},10,5" match-max="1"/>`,
    )
    .join(
      "",
    )}</qti-graphic-gap-match-interaction></qti-item-body>\r\n<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>\r\n</qti-assessment-item>`;

/**
 * A point widget: one point keyed to the hotspot at (4, -2), no image, no gap choice.
 */
const point = widget(["_answer-point-A _hotspot_4_-2"], "", ["_hotspot_4_-2", "_hotspot_1_1"]);

/**
 * A line widget: one line keyed to two hotspots, no image, no gap choice.
 */
const line = widget(["_line_L1 _hotspot_0_0", "_line_L1 _hotspot_2_6"], "", [
  "_hotspot_0_0",
  "_hotspot_2_6",
  "_hotspot_1_1",
]);

/**
 * The item the core compiles from TimeBack's repaired content, or the test fails.
 *
 * @param xml - The item's text, as the store holds it.
 * @returns The compiled item.
 */
const timeBack = (xml: string): CompiledItem => {
  const compiled = repairedItem(repairedText(xml), { sha256: "7".repeat(64) }, noGraderHost);

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * An answer as TimeBack posts it, graded on TimeBack's repaired content: whether it is right, or
 * why it was refused.
 *
 * @param compiled - The item.
 * @param posted - The posted response: one pair, or a list of pairs.
 * @returns `right`, `wrong`, or the first refusal's code.
 */
const verdict = (compiled: CompiledItem, posted: string | readonly string[]): string => {
  const bound = timeBackResponses(compiled, { RESPONSE: posted });
  if (bound.kind === "refused") {
    return bound.refused.map((each) => each.code).join(",");
  }

  const graded = gradedOnce(compiled, bound.values, new Map());
  if ("failure" in graded) {
    return assert.fail("graded");
  }

  if (graded.result.kind === "refused") {
    return graded.result.admission.reasons.map((each) => each.code).join(",");
  }

  const summary = timeBackSummary(compiled, graded.result, new Map());

  if (summary.kind !== "graded") {
    return summary.kind;
  }

  return summary.correct ? "right" : "wrong";
};

/**
 * Hold that a graph widget the core refuses for want of an image compiles on TimeBack's repaired
 * content, where the codemod's `ggm-image` gives it one.
 *
 * @param xml - The widget's item.
 * @param name - The widget, for the failure's message.
 */
const imagedOnTimeBack = (xml: string, name: string): void => {
  const core = compiledFrom(xml);
  assert.strictEqual(core.ok ? "compiled" : core.refusal.code, "element", name);
  assert.strictEqual(timeBack(xml).kind, "item", name);
  assert.include(codemodTimeBack(xml)?.fired ?? [], "ggm-image", name);
};

describe("TimeBack's graph widgets", () => {
  it("compile on TimeBack's repaired content where the core refuses them for want of an image", () => {
    imagedOnTimeBack(point, "the point widget");
    imagedOnTimeBack(line, "the line widget");
  });

  it("grade the key right as one pair and as a list, another hotspot wrong, an undeclared one refused", () => {
    const compiled = timeBack(point);
    assert.strictEqual(verdict(compiled, "_answer-point-A _hotspot_4_-2"), "right");
    assert.strictEqual(verdict(compiled, ["_answer-point-A _hotspot_4_-2"]), "right");
    assert.strictEqual(verdict(compiled, "_answer-point-A  _hotspot_4_-2 "), "right");
    assert.strictEqual(verdict(compiled, "_answer-point-A _hotspot_1_1"), "wrong");
    assert.notInclude(["right", "wrong"], verdict(compiled, "_answer-point-A _hotspot_9_9"));
  });

  it("admit a line's key that places one source on two hotspots", () => {
    const compiled = timeBack(line);
    assert.strictEqual(
      verdict(compiled, ["_line_L1 _hotspot_0_0", "_line_L1 _hotspot_2_6"]),
      "right",
    );
    assert.strictEqual(
      verdict(compiled, ["_line_L1 _hotspot_0_0", "_line_L1 _hotspot_1_1"]),
      "wrong",
    );
  });

  it("leave a whole widget as written, and refuse one nothing names a gap choice for", () => {
    const whole = widget(
      ["_answer-point-A _hotspot_4_-2"],
      `<img src="grid.png" alt="A grid" width="480" height="480"/><qti-gap-text identifier="_answer-point-A" match-max="1">A</qti-gap-text>`,
      ["_hotspot_4_-2"],
    );
    assert.notInclude(codemodTimeBack(whole)?.fired ?? [], "ggm-image");
    assert.strictEqual(verdict(timeBack(whole), "_answer-point-A _hotspot_4_-2"), "right");

    const unkeyed = widget([], "", ["_hotspot_4_-2"]);
    const read = repairedItem(repairedText(unkeyed), { sha256: "7".repeat(64) }, noGraderHost);
    assert.strictEqual(read.ok ? "compiled" : read.refusal.code, "element");
  });

  it("takes a plain object as the background and gives its gap choices, no second image", () => {
    const xml = widget(
      ["_answer-point-A _hotspot_4_-2"],
      `<object data="grid.png" type="image/png" width="480" height="480"/>`,
      ["_hotspot_4_-2"],
    );
    const written = codemodTimeBack(xml)?.xml ?? xml;
    assert.notInclude(written, "data:image/gif", "no image beside the background");
    assert.include(
      written,
      `<object data="grid.png" type="image/png" width="480" height="480"/><qti-gap-text identifier="_answer-point-A" match-max="1">`,
    );
    assert.strictEqual(verdict(timeBack(xml), "_answer-point-A _hotspot_4_-2"), "right");
    assert.notInclude(
      codemodTimeBack(written)?.fired ?? [],
      "ggm-image",
      "a second pass changes nothing",
    );
  });

  it.effect(
    "write a qti-object background an object only beside written gap choices and no repeated choice, as the old service compiled it",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "a graph widget with a qti-object background: with its gap choice written, without one, and with a hotspot written twice",
          members: [
            {
              choices: `<qti-gap-text identifier="_answer-point-A" match-max="1">A</qti-gap-text>`,
              compiles: true,
              hotspots: ["_hotspot_4_-2"],
            },
            { choices: "", compiles: false, hotspots: ["_hotspot_4_-2"] },
            {
              choices: `<qti-gap-text identifier="_answer-point-A" match-max="1">A</qti-gap-text>`,
              compiles: false,
              hotspots: ["_hotspot_4_-2", "_hotspot_4_-2"],
            },
          ],
          oracle:
            "the old service (qti-pie 9b4f7067 under beyond-qti-2 9d08345), QTI-service's census over the 197 such items: it compiled one whose gap choices are written and no choice repeats, the key right (113 items, 200), and refused one with no gap choice (57, element) or a repeated hotspot (29, duplicate-identifier)",
          suite: "processing/alpha/ggm-qti-object",
        },
        ({ choices, compiles, hotspots }) => {
          const xml = widget(
            ["_answer-point-A _hotspot_4_-2"],
            `<qti-object data="grid.png" type="image/png" width="480" height="480"/>${choices}`,
            hotspots,
          );
          const written = codemodTimeBack(xml)?.xml ?? xml;
          assert.notInclude(written, "data:image/gif", "no image beside the background");
          const read = repairedItem(repairedText(xml), { sha256: "7".repeat(64) }, noGraderHost);
          if (compiles) {
            assert.include(
              written,
              `<object data="grid.png" type="image/png" width="480" height="480"/>`,
            );
            assert.notInclude(written, "qti-object");
            assert.strictEqual(verdict(timeBack(xml), "_answer-point-A _hotspot_4_-2"), "right");
          } else {
            assert.include(written, "<qti-object", "left as written");
            assert.strictEqual(
              written.includes("<qti-gap-text"),
              choices !== "",
              "no gap choice invented",
            );
            assert.isFalse(read.ok, "the core refuses it");
          }
        },
      ),
  );

  it("writes a qti-object background with content an object, its close tag too", () => {
    const xml = widget(
      ["_answer-point-A _hotspot_4_-2"],
      `<qti-object data="grid.svg" type="image/svg+xml" width="480" height="480">A grid</qti-object><qti-gap-text identifier="_answer-point-A" match-max="1">A</qti-gap-text>`,
      ["_hotspot_4_-2"],
    );
    const written = codemodTimeBack(xml)?.xml ?? xml;
    assert.include(
      written,
      `<object data="grid.svg" type="image/svg+xml" width="480" height="480">A grid</object>`,
    );
    assert.strictEqual(verdict(timeBack(xml), "_answer-point-A _hotspot_4_-2"), "right");
  });
});
