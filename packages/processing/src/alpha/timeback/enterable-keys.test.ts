/**
 * The converter of TimeBack's keys no child can enter (`enterableKeys`, QTI-service's ruling of
 * 2026-12-11 by the mom test): each item here has a key the core refuses (`unenterable-key`), and
 * the oracle is the old service's grading of the item as written, which no child's answer ever
 * matched, against the repaired item's: a mechanically repeated key value is dropped so the key the
 * author meant credits its answer; any other key already unenterable as written is dropped, and
 * every answer grades as before; a key the converter's repairs made unenterable, or a mapping
 * dropping would empty, is left, and the core refuses the item as upstream did. The items are
 * synthetic: their shape is the store's, their text made up.
 */
import { assert, describe, it } from "@effect/vitest";
import { enterableKeys } from "#processing/alpha/timeback/enterable-keys.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { compileItem } from "#processing/entries.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { BaseType, Single } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * A choice item: one multiple identifier response over choices A to D, the declaration's children
 * given, scored by the template given.
 *
 * @param declaration - The response declaration's children.
 * @param template - The template's name.
 * @returns The text.
 */
const choiceItem = (declaration: string, template: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="c" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier">${declaration}</qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="0">${["A", "B", "C", "D"].map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${template}"/></qti-assessment-item>`;

/**
 * The item compiled on the core, the test failing on a refusal.
 *
 * @param root - The item.
 * @returns The compiled item.
 */
const core = (root: XmlElement): CompiledItem => {
  const item = compileItem(root, { sha256: "c".repeat(64) }, noRubrics);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * An answer's score on the core.
 *
 * @param item - The item.
 * @param base - The response's base type.
 * @param texts - The posted texts.
 * @returns The score.
 */
const scored = (item: CompiledItem, base: BaseType, texts: readonly string[]): number => {
  const read = texts.flatMap((text): readonly Single[] => {
    const value = readValue(base, text);

    return value.kind === "read" && value.value.kind === "single" ? [value.value] : [];
  });
  const graded = gradedOnce(
    item,
    new Map([["RESPONSE", containerOfSingles("multiple", base, read)]]),
    new Map(),
  );
  if ("failure" in graded) {
    return assert.fail("the answer is graded");
  }

  if (graded.result.kind === "refused") {
    return 0;
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);

  return summary.kind === "graded" ? summary.score : assert.fail(summary.kind);
};

/**
 * Every subset of the four choices.
 */
const choiceAnswers = ((): readonly [readonly string[], ...(readonly string[])[]] => {
  const all = ["A", "B", "C", "D"].reduce<readonly (readonly string[])[]>(
    (subsets, choice) => subsets.flatMap((subset) => [subset, [...subset, choice]]),
    [[]],
  );
  const [first, ...rest] = all;

  return first === undefined ? assert.fail("answers") : [first, ...rest];
})();

describe("enterableKeys: TimeBack's keys no child can enter", () => {
  it.effect("drops a repeated key value, so the key the author meant credits its answer", (ctx) => {
    const xml = choiceItem(
      `<qti-correct-response><qti-value>A</qti-value><qti-value>B</qti-value><qti-value>A</qti-value></qti-correct-response>`,
      "match_correct",
    );
    const stored = compiledFrom(xml);
    assert.strictEqual(stored.ok ? undefined : stored.refusal.code, "unenterable-key");
    const done = enterableKeys(rootOf(xml), rootOf(xml));
    assert.deepStrictEqual(done.fates, [
      { kind: "deduplicated", removed: ["A"], response: "RESPONSE" },
    ]);
    const item = core(done.root);

    return everyMember(
      ctx,
      {
        box: "every subset of the four choices",
        members: choiceAnswers,
        oracle:
          "the key the author meant, A and B, credited whole by match_correct (a recorded fate)",
        suite: "processing/alpha/enterable-keys-repeat",
      },
      (answer) => {
        const want = answer.length === 2 && answer.includes("A") && answer.includes("B") ? 1 : 0;
        assert.strictEqual(scored(item, "identifier", answer), want);
      },
    );
  });

  it.effect(
    "drops a correct response no child can enter, and every answer grades as before",
    (ctx) => {
      const xml = choiceItem(
        `<qti-correct-response><qti-value>A</qti-value><qti-value>Z</qti-value></qti-correct-response>`,
        "match_correct",
      );
      const done = enterableKeys(rootOf(xml), rootOf(xml));
      assert.deepStrictEqual(
        done.fates.map((fate) => (fate.kind === "dropped" ? [fate.part, fate.values] : [])),
        [["correct-response", ["A", "Z"]]],
      );
      const item = core(done.root);

      return everyMember(
        ctx,
        {
          box: "every subset of the four choices",
          members: choiceAnswers,
          oracle:
            "the old service: a key holding Z, which no choice offers, matched no answer, so every answer scored 0",
          suite: "processing/alpha/enterable-keys-correct",
        },
        (answer) => {
          assert.strictEqual(scored(item, "identifier", answer), 0);
        },
      );
    },
  );

  it.effect(
    "drops a map entry crediting a value no child can post, and every answer grades as before",
    (ctx) => {
      const xml = choiceItem(
        `<qti-mapping default-value="0" lower-bound="0" upper-bound="1"><qti-map-entry map-key="A" mapped-value="0.5"/><qti-map-entry map-key="B" mapped-value="0.5"/><qti-map-entry map-key="Z" mapped-value="1"/></qti-mapping>`,
        "map_response",
      );
      const done = enterableKeys(rootOf(xml), rootOf(xml));
      assert.deepStrictEqual(
        done.fates.map((fate) => (fate.kind === "dropped" ? [fate.part, fate.values] : [])),
        [["map-entry", ["Z"]]],
      );
      const item = core(done.root);

      return everyMember(
        ctx,
        {
          box: "every subset of the four choices",
          members: choiceAnswers,
          oracle: "the old service's map_response: half a point for A and for B, Z never posted",
          suite: "processing/alpha/enterable-keys-mapping",
        },
        (answer) => {
          const want = (answer.includes("A") ? 0.5 : 0) + (answer.includes("B") ? 0.5 : 0);
          assert.strictEqual(scored(item, "identifier", answer), want);
        },
      );
    },
  );

  it("drops a gap match's duplicated key entry, as the incept items write it", () => {
    const xml = `<qti-assessment-item xmlns="${ns}" identifier="p" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>comma P1</qti-value><qti-value>comma P1</qti-value><qti-value>colon P2</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE" max-associations="5"><qti-gap-text identifier="comma" match-max="5">,</qti-gap-text><qti-gap-text identifier="colon" match-max="5">:</qti-gap-text><p>One<qti-gap identifier="P1"/> two<qti-gap identifier="P2"/> three</p></qti-gap-match-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;
    const done = enterableKeys(rootOf(xml), rootOf(xml));
    assert.deepStrictEqual(done.fates, [
      { kind: "deduplicated", removed: ["comma P1"], response: "RESPONSE" },
    ]);
    assert.strictEqual(scored(core(done.root), "directedPair", ["comma P1", "colon P2"]), 1);
  });

  it("returns an item whose keys are enterable itself", () => {
    const root = rootOf(
      choiceItem(
        `<qti-correct-response><qti-value>A</qti-value></qti-correct-response>`,
        "match_correct",
      ),
    );
    assert.deepStrictEqual(enterableKeys(root, root), { fates: [], root });
  });

  it("leaves an unenterable key of an item the old service refused for a repeated choice, so the core refuses it", () => {
    const key = `<qti-correct-response><qti-value>C</qti-value></qti-correct-response>`;
    const written = rootOf(
      choiceItem(key, "match_correct").replace(`identifier="C">C<`, `identifier="B">C<`),
    );
    const repaired = rootOf(
      choiceItem(key, "match_correct").replace(`identifier="C">C<`, `identifier="B_2">C<`),
    );
    const done = enterableKeys(written, repaired);
    assert.deepStrictEqual(
      done.fates.map((fate) => [fate.kind, "part" in fate ? fate.part : "", fate.response]),
      [["left", "correct-response", "RESPONSE"]],
    );
    assert.strictEqual(done.root, repaired);
    const compiled = compileItem(done.root, { sha256: "c".repeat(64) }, noRubrics);
    assert.strictEqual(compiled.ok ? undefined : compiled.refusal.code, "unenterable-key");
  });

  it.effect(
    "keeps a mapping its processing reads whose every entry no child can post, each mapping to the default, never empty",
    (ctx) => {
      const root = rootOf(
        choiceItem(
          `<qti-mapping default-value="0"><qti-map-entry map-key="Y" mapped-value="0.5"/><qti-map-entry map-key="Z" mapped-value="0.5"/></qti-mapping>`,
          "map_response",
        ),
      );
      const done = enterableKeys(root, root);
      assert.deepStrictEqual(
        done.fates.map((fate) => [fate.kind, fate.response]),
        [["defaulted", "RESPONSE"]],
      );
      const item = core(done.root);

      return everyMember(
        ctx,
        {
          box: "every subset of the four choices",
          members: choiceAnswers,
          oracle:
            "the old service's map_response: no answer posts Y or Z, so every answer maps to the default, 0",
          suite: "processing/alpha/enterable-keys-defaulted",
        },
        (answer) => {
          assert.strictEqual(scored(item, "identifier", answer), 0);
        },
      );
    },
  );

  it.effect(
    "drops whole a mapping no processing reads whose every entry no child can post",
    (ctx) => {
      const root = rootOf(
        choiceItem(
          `<qti-correct-response><qti-value>A</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="Z" mapped-value="1"/></qti-mapping>`,
          "match_correct",
        ),
      );
      const done = enterableKeys(root, root);
      assert.deepStrictEqual(
        done.fates.map((fate) => [fate.kind, fate.response]),
        [["dropped", "RESPONSE"]],
      );
      const item = core(done.root);

      return everyMember(
        ctx,
        {
          box: "every subset of the four choices",
          members: choiceAnswers,
          oracle: "the old service's match_correct: A alone credited, the mapping never read",
          suite: "processing/alpha/enterable-keys-unread-mapping",
        },
        (answer) => {
          assert.strictEqual(
            scored(item, "identifier", answer),
            answer.length === 1 && answer[0] === "A" ? 1 : 0,
          );
        },
      );
    },
  );
});
