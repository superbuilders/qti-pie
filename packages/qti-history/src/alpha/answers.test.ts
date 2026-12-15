/**
 * How a stored answer reaches the converted item (`answersOf` of `#qti-history/alpha/answers.ts`),
 * against QTISVC-GRADE's recorded replies (2026-12-11): upstream graded six split items byte for
 * byte as the converted item does when the stored value feeds every copy of a split response, each
 * copy reading it through its own choice renames; a text entry's unscored copy is fed nothing, and
 * a response renamed by rule has its value moved (QTICONVERT's three kinds, 2026-12-11). One
 * recorded case is the fixture; over every split and choice rename of a small finite space, each
 * converted response's value is the stored value of the source response it answers, its identifiers
 * its own renames' fresh choices.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { compileItem, noRubrics } from "@qti-pie/processing";
import { timeBackResponses } from "@qti-pie/processing/alpha/service.ts";
import { sharedResponses } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import { numbered } from "@qti-pie/processing/testing.ts";
import { answersOf } from "#qti-history/alpha/answers.ts";
import type { GradingRenames } from "#qti-history/alpha/answers.ts";

/**
 * An item whose choice interaction and text entry share RESPONSE, as TimeBack stored it
 * (RULINGS-VERIFY's witness, 2026-12-11): RESPONSE an identifier of the cardinality given, keyed
 * `A` (and `B` where multiple), scored by the match_correct template.
 *
 * @param cardinality - RESPONSE's cardinality.
 * @returns The item's text.
 */
const sharedTextEntry = (cardinality: "multiple" | "single") =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="w" title="W" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="identifier"><qti-correct-response><qti-value>A</qti-value>${cardinality === "multiple" ? "<qti-value>B</qti-value>" : ""}</qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p>Why? <qti-text-entry-interaction response-identifier="RESPONSE"/></p><qti-choice-interaction response-identifier="RESPONSE" max-choices="${cardinality === "multiple" ? "2" : "1"}"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice><qti-simple-choice identifier="C">C</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * An item converted as the converter converts it: its shared responses bound apart
 * (`sharedResponses`), compiled, with the response renames munge records of it.
 *
 * @param text - The item as stored.
 * @returns The converted item and its renames.
 */
const converted = (text: string) => {
  const done = sharedResponses(
    numbered(Effect.runSync(readXml(new TextEncoder().encode(text))).root),
  );
  const compiled = compileItem(done.root, { sha256: "7".repeat(64) }, noRubrics);
  const renames: GradingRenames = {
    choiceRenames: [],
    gapRenames: [],
    responseRenames: done.apart.flatMap(({ kind, response, to }) =>
      to.map((fresh, copy) => ({ copy: BigInt(copy), fresh, old: response, renameKind: kind })),
    ),
    responseShifts: [],
  };

  return {
    compiled: compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail),
    renames,
  };
};

/**
 * A choice rename of one response's only set, forward, as a choice interaction's renames are.
 *
 * @param response - The converted response.
 * @param old - The source's choice identifier.
 * @param fresh - The converted one.
 * @returns The rename.
 */
const renamed = (response: string, old: string, fresh: string) =>
  ({ forward: true, fresh, old, response, set: "only", shape: "identifier" }) as const;

/**
 * A shape of the finite space, by its label: how many copies the source response `R` split into,
 * whether the kept response's and the copies' choices were renamed, and whether the stored value is
 * one identifier or a list of two.
 */
type Label =
  `${0 | 1 | 2} copies, kept renamed ${boolean}, copies renamed ${boolean}, listed ${boolean}`;

/**
 * A shape's label.
 *
 * @param copies - How many copies.
 * @param keptRenamed - Whether the kept response's choices were renamed.
 * @param copiesRenamed - Whether the copies' choices were.
 * @param listed - Whether the value is a list.
 * @returns The label.
 */
const labelOf = (
  copies: 0 | 1 | 2,
  keptRenamed: boolean,
  copiesRenamed: boolean,
  listed: boolean,
): Label =>
  `${copies} copies, kept renamed ${keptRenamed}, copies renamed ${copiesRenamed}, listed ${listed}`;

/**
 * Every shape of the finite space, by its label.
 */
const space: ReadonlyMap<
  Label,
  {
    readonly copies: 0 | 1 | 2;
    readonly copiesRenamed: boolean;
    readonly keptRenamed: boolean;
    readonly listed: boolean;
  }
> = new Map(
  ([0, 1, 2] as const).flatMap((copies) =>
    [false, true].flatMap((keptRenamed) =>
      [false, true].flatMap((copiesRenamed) =>
        [false, true].map(
          (listed) =>
            [
              labelOf(copies, keptRenamed, copiesRenamed, listed),
              { copies, copiesRenamed, keptRenamed, listed },
            ] as const,
        ),
      ),
    ),
  ),
);

/**
 * The space's labels, each a situation its case reaches.
 */
const [firstLabel = labelOf(0, false, false, false), ...labels] = Object.freeze([...space.keys()]);

describe("answersOf", () => {
  it("feeds case _c0e473d2's split response to both copies, the copy through its own choice renames", () => {
    const renames: GradingRenames = {
      choiceRenames: [renamed("_d1_2", "_d1_o0", "tb_c_1_d1_o0")],
      gapRenames: [],
      responseRenames: [{ copy: 0n, fresh: "_d1_2", old: "_d1", renameKind: "split" }],
      responseShifts: [],
    };
    const answer = answersOf(renames, { _d0: "_d0_o0", _d1: "_d1_o0" });

    assert.deepStrictEqual(answer, { _d0: "_d0_o0", _d1: "_d1_o0", _d1_2: "tb_c_1_d1_o0" });
    assert.notStrictEqual(answer["_d1_2"], "_d1_o0", "the copy never reads the raw identifier");
  });

  it("places a repeated gap's second pair in its stored second gap, then renames its choices", () => {
    const answer = answersOf(
      {
        choiceRenames: [
          {
            forward: true,
            fresh: "tb_c_0_c2",
            old: "c2",
            response: "G",
            set: "first",
            shape: "pair",
          },
        ],
        gapRenames: [
          { copy: "g1", gap: "g1", place: 0n, response: "G" },
          { copy: "tb_g_0_1_g1", gap: "g1", place: 1n, response: "G" },
        ],
        responseRenames: [],
        responseShifts: [],
      },
      { G: ["c1 g1", "c2 g1"] },
    );

    assert.deepStrictEqual(answer, { G: ["c1 g1", "tb_c_0_c2 tb_g_0_1_g1"] });
  });

  it("reads case 01168143's directed pairs through each set's renames, and a C-ID-NCNAME original under its new name", () => {
    const pair = (set: "first" | "second", old: string, fresh: string) =>
      ({ forward: true, fresh, old, response: "RESPONSE", set, shape: "pair" }) as const;
    const renames: GradingRenames = {
      choiceRenames: [
        pair("first", "c1", "tb_c_0_c1"),
        pair("second", "t1", "tb_c_1_t1"),
        pair("first", "c2", "tb_c_0_c2"),
      ],
      gapRenames: [],
      responseRenames: [
        {
          copy: 0n,
          fresh: "Count_dots_-_up_to_10_1",
          old: "Count dots - up to 10_1",
          renameKind: "renamed",
        },
      ],
      responseShifts: [],
    };
    const answer = answersOf(renames, {
      "Count dots - up to 10_1": "4",
      RESPONSE: ["c1 t1", "c2 t2", "c3 t3"],
    });

    assert.deepStrictEqual(answer["RESPONSE"], ["tb_c_0_c1 tb_c_1_t1", "tb_c_0_c2 t2", "c3 t3"]);
    assert.strictEqual(answer["Count_dots_-_up_to_10_1"], "4", "the original's answer, renamed");
    assert.notProperty(answer, "Count dots - up to 10_1", "moved, not copied: the old key is gone");
  });

  it("posts nothing to a text entry's unscored copy, a listed value included, and moves a rule's rename", () => {
    const renames: GradingRenames = {
      choiceRenames: [],
      gapRenames: [],
      responseRenames: [
        { copy: 0n, fresh: "R_typed", old: "R", renameKind: "unscored-text" },
        { copy: 0n, fresh: "S_ncname", old: "S x", renameKind: "renamed" },
      ],
      responseShifts: [],
    };

    assert.deepStrictEqual(answersOf(renames, { R: ["o0", "o1"], "S x": "s" }), {
      R: ["o0", "o1"],
      S_ncname: "s",
    });
  });

  it("binds a listed answer to a choice whose response a text entry shared, never refusing it as overfull", () => {
    const { compiled, renames } = converted(sharedTextEntry("multiple"));
    assert.deepStrictEqual(
      renames.responseRenames.map((rename) => rename.renameKind),
      ["unscored-text"],
    );
    const answer = answersOf(renames, { RESPONSE: ["A", "B"] });

    assert.deepStrictEqual(
      answer,
      { RESPONSE: ["A", "B"] },
      "the text entry's response is fed nothing",
    );
    assert.strictEqual(
      timeBackResponses(compiled, answer).kind,
      "responses",
      "the posting binds: no single response is posted two texts",
    );
  });

  it("keeps a text entry's own posted text beside the choice it shared a response with", () => {
    const { renames } = converted(sharedTextEntry("single"));
    const typed = renames.responseRenames[0]?.fresh ?? assert.fail("a text entry bound apart");

    assert.deepStrictEqual(answersOf(renames, { RESPONSE: "A", [typed]: "because" }), {
      RESPONSE: "A",
      [typed]: "because",
    });
  });

  it.effect(
    "gives every copy of a split response the stored value through its own renames",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every split of one response into 0 to 2 copies, its kept and copied responses' choices renamed or not, its value one identifier or two",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<Label>([firstLabel, ...labels]),
            generator: (source) => ({ label: source.draw(element([firstLabel, ...labels])) }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "QTISVC-GRADE's six recorded split items: every copy fed, each through its own choice renames",
            },
            suite: "timeback/answers",
          },
          ({ label }, c) =>
            Effect.sync(() => {
              c.note(label);
              const shape = space.get(label) ?? {
                copies: 0,
                copiesRenamed: false,
                keptRenamed: false,
                listed: false,
              };
              const copies = Array.from({ length: shape.copies }, (_, k) => `R_${String(k + 2)}`);
              const own = (response: string, choice: string) =>
                (response === "R" ? shape.keptRenamed : shape.copiesRenamed)
                  ? `${response}-${choice}`
                  : choice;
              const renames: GradingRenames = {
                choiceRenames: ["R", ...copies].flatMap((response) =>
                  ["a", "b"].flatMap((choice) =>
                    own(response, choice) === choice
                      ? []
                      : [renamed(response, choice, own(response, choice))],
                  ),
                ),
                gapRenames: [],
                responseRenames: copies.map((fresh, k) => ({
                  copy: BigInt(k),
                  fresh,
                  old: "R",
                  renameKind: "split" as const,
                })),
                responseShifts: [],
              };
              const answer = answersOf(renames, {
                R: shape.listed ? ["a", "b"] : "a",
                T: "free text",
              });

              assert.strictEqual(answer["T"], "free text", "an unrenamed response stands");
              for (const response of renames.responseRenames
                .map((rename) => rename.fresh)
                .concat("R")) {
                assert.deepStrictEqual(
                  answer[response],
                  shape.listed ? [own(response, "a"), own(response, "b")] : own(response, "a"),
                  response,
                );
              }
            }),
        ),
      ),
  );

  it.effect(
    "adds a shifted response's offset to a posted decimal exactly, and leaves other text",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every posted value and nonzero offset of a set of thousandths, each written plain, signed and zero-padded",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"negative" | "positive" | "zero">([
              "negative",
              "positive",
              "zero",
            ]),
            generator: (source) => ({
              offset: source.draw(element([-2500, -1, 500, 1500, 3000] as const)),
              posted: source.draw(element([-15_000, -1500, -1, 0, 1, 1500, 2500, 12_345] as const)),
              written: source.draw(element(["plain", "signed", "padded"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "XML Schema's xs:decimal value of the integer sum of thousandths, compared as grizzle's exact Decimal",
            },
            suite: "timeback/answers-shift",
          },
          ({ offset, posted, written }, c) =>
            Effect.sync(() => {
              const sum = posted + offset;
              c.note(sum < 0 ? "negative" : sum === 0 ? "zero" : "positive");
              const thousandths = (value: number) => {
                const digits = String(Math.abs(value)).padStart(4, "0");
                const text = `${digits.slice(0, -3)}.${digits.slice(-3)}`;

                return value < 0 ? `-${text}` : text;
              };
              const write = (value: number) =>
                written === "plain"
                  ? thousandths(value)
                  : written === "signed"
                    ? value < 0
                      ? thousandths(value)
                      : `+${thousandths(value)}`
                    : `${thousandths(value)}000`;
              const renames: GradingRenames = {
                choiceRenames: [],
                gapRenames: [],
                responseRenames: [],
                responseShifts: [{ offset: thousandths(offset), response: "SLIDER" }],
              };
              const answer = answersOf(renames, { OTHER: "1.5", SLIDER: write(posted) });
              const got = gSchema.Decimal.fromText(String(answer["SLIDER"]));
              const expected = gSchema.Decimal.fromText(thousandths(sum));

              assert.strictEqual(answer["OTHER"], "1.5", "an unshifted response stands");
              assert.isTrue(
                got.tag === "Read" &&
                  expected.tag === "Read" &&
                  gSchema.Decimal.equals(got.value, expected.value),
                String(answer["SLIDER"]),
              );
              assert.strictEqual(
                answersOf(renames, { SLIDER: "about three" })["SLIDER"],
                "about three",
                "a value that is no decimal stands",
              );
            }),
        ),
      ),
  );
});
