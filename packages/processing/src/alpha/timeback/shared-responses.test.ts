/**
 * TimeBack's responses several interactions are bound to, bound apart
 * (`#processing/alpha/timeback/shared-responses.ts`), on synthetic look-alikes of the store's two
 * shapes. The oracle is QTI-service's ruling, stated by hand for every answer: a text entry beside
 * the choice it shares a response with is scored by nothing, so the choice alone decides; two boxes
 * of one response with one key are credited when both are correct (their repeated choices then
 * written apart by `choiceIdentity`, as the converter runs it next). The core refuses each item as
 * stored and compiles it repaired. A posting TimeBack recorded, one value under the one identifier
 * every box was bound to, is graded as the old service graded it: matched once against the key
 * (`apartAnswers`, then `renamedAnswers`, as a grading service binds it). Every kind of rebinding
 * the converter records, a split, a text entry's unscored copy and a rename by rule alone, grades a
 * recorded posting as the old service graded the item as written, and posts only to responses the
 * converted item declares.
 */
import { assert, describe, it } from "@effect/vitest";
import { choiceIdentity, renamedAnswers } from "#processing/alpha/timeback/choice-identity.ts";
import { apartAnswers, sharedResponses } from "#processing/alpha/timeback/shared-responses.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An item: R a single identifier keyed `o0`, the body given, SCORE 1 where R matches its key.
 *
 * @param body - The item body.
 * @returns The item's text.
 */
const item = (body: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="s" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>o0</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${body}</qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="R"/><qti-correct identifier="R"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`;

/**
 * An inline choice bound to a response, offering `o0` and `o1`.
 *
 * @param response - The response.
 * @returns The interaction.
 */
const box = (response: string): string =>
  `<qti-inline-choice-interaction response-identifier="${response}"><qti-inline-choice identifier="o0">4</qti-inline-choice><qti-inline-choice identifier="o1">2</qti-inline-choice></qti-inline-choice-interaction>`;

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
 * The SCORE an answer leaves.
 *
 * @param compiled - The item.
 * @param posted - Each response's text, by identifier.
 * @returns The score.
 */
const scoreOf = (compiled: CompiledItem, posted: Readonly<Record<string, string>>): number => {
  const values = new Map(
    [...compiled.declarations.values()]
      .filter((declaration) => declaration.role === "response")
      .map((declaration) => {
        const text = posted[declaration.identifier] ?? "";
        const base = declaration.identifier.endsWith("_typed") ? "string" : "identifier";

        return [declaration.identifier, textValue(base, text)] as const;
      }),
  );
  const grade = gradedOnce(compiled, values, new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  const score = grade.result.outcomes.get("SCORE");

  return score?.kind === "single" && score.base === "float" ? score.value : Number.NaN;
};

describe("sharedResponses", () => {
  it("credits two boxes of one response with one key when both are correct", () => {
    const stored = item(`<p>Has ${box("R")} angles, so ${box("R")} pairs.</p>`);
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = sharedResponses(rootOf(stored));
    assert.deepStrictEqual(done.apart, [{ kind: "split", response: "R", to: ["R_2"] }]);
    const renamed = choiceIdentity(done.root);
    const compiled = core(renamed.kind === "renamed" ? renamed.root : assert.fail(renamed.detail));
    assert.deepStrictEqual(
      [
        { R: "o0", R_2: "tb_c_2_o0" },
        { R: "o0", R_2: "tb_c_2_o1" },
        { R: "o1", R_2: "tb_c_2_o0" },
        { R: "o1", R_2: "tb_c_2_o1" },
      ].map((answer) => scoreOf(compiled, answer)),
      [1, 0, 0, 0],
    );
  });

  it.effect(
    "grades a posting of one value under the shared identifier as the old service did, once against the key",
    (ctx) => {
      const stored = item(`<p>Has ${box("R")} angles, so ${box("R")} pairs.</p>`);
      const done = sharedResponses(rootOf(stored));
      const renamed = choiceIdentity(done.root);
      if (renamed.kind !== "renamed") {
        return assert.fail(renamed.detail);
      }

      const compiled = core(renamed.root);

      return everyMember(
        ctx,
        {
          box: "each value TimeBack's player posts under R",
          members: ["o0", "o1"],
          oracle:
            "the old service (beyond-qti-2 0f3d7b96 process-response.ts): one value per identifier, matched once with R's key o0",
          suite: "processing/alpha/shared-responses-posting",
        },
        (value) => {
          const posted = renamedAnswers(renamed.renames, apartAnswers(done.apart, { R: value }));
          const texts = Object.fromEntries(
            Object.entries(posted).map(([response, given]) => [
              response,
              typeof given === "string" ? given : assert.fail("one text"),
            ]),
          );
          assert.strictEqual(scoreOf(compiled, texts), value === "o0" ? 1 : 0);
        },
      );
    },
  );

  it("picks what a literal picks only when every box holds it", () => {
    const stored = item(`<p>Has ${box("R")} angles, so ${box("R")} pairs.</p>`)
      .replace(
        `<qti-correct identifier="R"/>`,
        `<qti-base-value base-type="identifier">o1</qti-base-value>`,
      )
      .replace(`<qti-value>o0</qti-value>`, `<qti-value>o1</qti-value>`);
    const done = sharedResponses(rootOf(stored));
    assert.deepStrictEqual(done.apart, [{ kind: "split", response: "R", to: ["R_2"] }]);
    const renamed = choiceIdentity(done.root);
    const compiled = core(renamed.kind === "renamed" ? renamed.root : assert.fail(renamed.detail));
    assert.deepStrictEqual(
      [
        { R: "o1", R_2: "tb_c_2_o1" },
        { R: "o1", R_2: "tb_c_2_o0" },
        { R: "o0", R_2: "tb_c_2_o1" },
      ].map((answer) => scoreOf(compiled, answer)),
      [1, 0, 0],
    );
  });

  it("binds a text entry beside the choice it shares a response with to a response nothing scores", () => {
    const stored = item(
      `<p>The left side is <qti-text-entry-interaction response-identifier="R"/> reactions.</p>${box("R")}`,
    );
    assert.isFalse(compiledFrom(stored).ok, "the core refuses the item as stored");
    const done = sharedResponses(rootOf(stored));
    assert.deepStrictEqual(done.apart, [{ kind: "unscored-text", response: "R", to: ["R_typed"] }]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      [
        { R: "o0", R_typed: "light" },
        { R: "o1", R_typed: "o0" },
        { R: "o0", R_typed: "" },
      ].map((answer) => scoreOf(compiled, answer)),
      [1, 0, 1],
      "the choice alone decides",
    );
  });

  it("writes a template out to bind a text entry apart, the choice alone deciding", () => {
    const written = item(
      `<p>The left side is <qti-text-entry-interaction response-identifier="R"/> reactions.</p>${box("R")}`,
    ).replaceAll(`identifier="R"`, `identifier="RESPONSE"`);
    const stored = `${written.slice(0, written.indexOf("<qti-response-processing>"))}<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;
    const done = sharedResponses(rootOf(stored));
    assert.deepStrictEqual(done.apart, [
      { kind: "unscored-text", response: "RESPONSE", to: ["RESPONSE_typed"] },
    ]);
    const compiled = core(done.root);
    assert.deepStrictEqual(
      [
        { RESPONSE: "o0", RESPONSE_typed: "light" },
        { RESPONSE: "o1", RESPONSE_typed: "o0" },
      ].map((answer) => scoreOf(compiled, answer)),
      [1, 0],
    );
  });

  it.effect(
    "grades a recorded posting through every kind of rebinding as the old service graded the item as written",
    (ctx) => {
      const twoBoxes = item(`<p>Has ${box("R")} angles, so ${box("R")} pairs.</p>`);
      const split = sharedResponses(rootOf(twoBoxes));
      const splitRenamed = choiceIdentity(split.root);
      if (splitRenamed.kind !== "renamed") {
        return assert.fail(splitRenamed.detail);
      }
      const typed = sharedResponses(
        rootOf(
          item(
            `<p>The left side is <qti-text-entry-interaction response-identifier="R"/> reactions.</p>${box("R")}`,
          ),
        ),
      );
      const kinds = {
        renamed: {
          compiled: core(rootOf(item(`<p>${box("R")}</p>`).replaceAll(`"R"`, `"R_ncname"`))),
          translated: (value: string) =>
            apartAnswers([{ kind: "renamed", response: "R", to: ["R_ncname"] }], { R: value }),
        },
        split: {
          compiled: core(splitRenamed.root),
          translated: (value: string) =>
            renamedAnswers(splitRenamed.renames, apartAnswers(split.apart, { R: value })),
        },
        "unscored-text": {
          compiled: core(typed.root),
          translated: (value: string) => apartAnswers(typed.apart, { R: value }),
        },
      } as const;
      const [first, ...rest] = (["renamed", "split", "unscored-text"] as const).flatMap((kind) =>
        (["o0", "o1"] as const).map((value) => ({ kind, value })),
      );
      if (first === undefined) {
        return assert.fail("the space has members");
      }

      return everyMember(
        ctx,
        {
          box: "each kind of rebinding a converted item records, each value TimeBack's player posts under R",
          members: [first, ...rest],
          oracle:
            "the old service (beyond-qti-2 0f3d7b96 process-response.ts) on the item as written: one value per identifier, matched once with R's key o0",
          suite: "processing/alpha/shared-responses-kinds",
        },
        ({ kind, value }) => {
          const { compiled, translated } = kinds[kind];
          const posted = translated(value);
          const declared = new Set(
            [...compiled.declarations.values()]
              .filter((declaration) => declaration.role === "response")
              .map((declaration) => declaration.identifier),
          );
          assert.isTrue(
            Object.keys(posted).every((response) => declared.has(response)),
            `${kind}: posts only to responses the converted item declares`,
          );
          const texts = Object.fromEntries(
            Object.entries(posted).map(([response, given]) => [
              response,
              typeof given === "string" ? given : assert.fail("one text"),
            ]),
          );
          assert.strictEqual(scoreOf(compiled, texts), value === "o0" ? 1 : 0, kind);
        },
      );
    },
  );

  it("posts a list under a text entry's shared response to no response nothing scores", () => {
    assert.deepStrictEqual(
      apartAnswers([{ kind: "unscored-text", response: "R", to: ["R_typed"] }], {
        R: ["o0", "o1"],
      }),
      { R: ["o0", "o1"] },
    );
  });

  it("trades two renamed responses' values when their identifiers trade", () => {
    assert.deepStrictEqual(
      apartAnswers(
        [
          { kind: "renamed", response: "A", to: ["B"] },
          { kind: "renamed", response: "B", to: ["A"] },
        ],
        { A: "a", B: "b", C: "c" },
      ),
      { A: "b", B: "a", C: "c" },
    );
  });

  it("returns an item no response of which is bound twice itself", () => {
    const root = rootOf(item(`<p>${box("R")}</p>`));
    const done = sharedResponses(root);
    assert.strictEqual(done.root, root);
    assert.deepStrictEqual([done.apart, done.listed], [[], []]);
  });

  it.effect(
    "splits only boxes that offer the same choices, so no copy names a choice its box lacks",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "two inline choices bound to R, the second offering the first's choices, a superset, a subset, or others",
          members: [
            { offered: ["o0", "o1"], split: true },
            { offered: ["o0", "o1", "o2"], split: false },
            { offered: ["o0"], split: false },
            { offered: ["p0", "p1"], split: false },
          ],
          oracle:
            "QTI-service's ruling (grading 1b): a copy posted to a box that does not offer it refuses the whole answer, so only boxes offering the same choices are split; upstream credited no differing pair (6 store items, each 200 and 0)",
          suite: "processing/alpha/shared-responses-offered",
        },
        ({ offered, split }) => {
          const second = `<qti-inline-choice-interaction response-identifier="R">${offered.map((id) => `<qti-inline-choice identifier="${id}">${id}</qti-inline-choice>`).join("")}</qti-inline-choice-interaction>`;
          const done = sharedResponses(
            rootOf(item(`<p>Has ${box("R")} angles, so ${second} pairs.</p>`)),
          );
          assert.strictEqual(done.apart.length, split ? 1 : 0);
          assert.strictEqual(done.listed.length, split ? 0 : 1);
          assert.deepStrictEqual(
            apartAnswers(done.apart, { R: "o0" }),
            split ? { R: "o0", R_2: "o0" } : { R: "o0" },
          );
        },
      ),
  );
});
