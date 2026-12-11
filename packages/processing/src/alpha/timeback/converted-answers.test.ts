/**
 * The one composition of the converter's answer translators (`convertedAnswers`) on recorded shapes
 * with known answers: a response bound apart whose copy's choices were renamed (QTISVC-GRADE's case
 * `_c0e473d2`, which upstream credited), a slider bound apart and shifted, each copy by its own
 * offset, and a repeated gap whose second posted pair names its second gap before the choices are
 * renamed. Each holds only in the order the composition states.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { convertedAnswers } from "#processing/alpha/timeback/converted-answers.ts";

/**
 * A translation of nothing.
 */
const none = { choiceRenames: [], gapRenames: [], responsesApart: [], shifts: [] } as const;

describe("convertedAnswers", () => {
  it("feeds a split response to its copy, which reads it through its own choice renames", () => {
    const answer = convertedAnswers(
      {
        ...none,
        choiceRenames: [
          {
            pool: [{ from: "_d1_o0", to: "tb_c_1_d1_o0" }],
            response: "_d1_2",
            shape: "identifier",
          },
        ],
        responsesApart: [{ kind: "split", response: "_d1", to: ["_d1_2"] }],
      },
      { _d0: "_d0_o0", _d1: "_d1_o0" },
    );

    assert.deepStrictEqual(answer, { _d0: "_d0_o0", _d1: "_d1_o0", _d1_2: "tb_c_1_d1_o0" });
  });

  it("shifts each copy of a split slider by its own offset", () => {
    const answer = convertedAnswers(
      {
        ...none,
        responsesApart: [{ kind: "split", response: "S", to: ["S_2"] }],
        shifts: [
          { offset: "5", response: "S" },
          { offset: "2.5", response: "S_2" },
        ],
      },
      { S: "-3" },
    );

    assert.deepStrictEqual(answer, { S: "2", S_2: "-0.5" });
  });

  it("places a repeated gap's second pair in its second gap before renaming the choices", () => {
    const answer = convertedAnswers(
      {
        ...none,
        choiceRenames: [
          {
            response: "G",
            shape: "directed-pair",
            source: [{ from: "c2", to: "tb_c_0_c2" }],
            target: [],
          },
        ],
        gapRenames: [
          {
            display: "document-order",
            gaps: ["g1", "tb_g_0_1_g1"],
            identifier: "g1",
            response: "G",
          },
        ],
      },
      { G: ["c1 g1", "c2 g1"] },
    );

    assert.deepStrictEqual(answer, { G: ["c1 g1", "tb_c_0_c2 tb_g_0_1_g1"] });
  });
});
