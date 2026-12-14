/**
 * The four defects of STORE-DECLARE's codemod that changed a score or wrote malformed XML, fixed in
 * the vendored build qti-pie now owns (QTI-service, 2026-12-11; PROVED in the ETL review's
 * etl-review-1211 t01, t02 and t04 verdicts), each held by the case that proved it:
 *
 * - `full-marks` narrowed a mapping to the old full marks where the program read SCORE in a
 *   condition, so an answer the old service scored 0 scored 2.
 * - `grader-points` wrote a second `normal-maximum` where SCORE declared a non-positive one.
 * - `full-marks` never wrote the old service's verdict rule into an item that declares
 *   `normal-maximum`, so such an item kept no SCORE rule.
 * - A character reference past U+10FFFF made the rules throw a `RangeError`.
 * - `identifiers` rebound an interaction to the one unbound declared response but left the program
 *   reading the old, undeclared identifier (the codemod defect census: 8 stored items).
 * - `score-decl` declared SCORE but not an outcome set from it, which a second pass then declared, so
 *   a converter's re-run wrote again (FALLBACK-EXPORT's store run: 16 items).
 *
 * The oracle is the old service's reading (beyond-qti-2 0f3d7b96: the verdict, the program run on
 * the declared mapping) and XML 1.0's well-formedness.
 */
import { assert, describe, it } from "@effect/vitest";
import { codemodContent, RULES } from "#processing/alpha/timeback-codemod.js";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * An item's text from its content.
 *
 * @param content - The content.
 * @returns The text.
 */
const item = (content: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="t">${content}</qti-assessment-item>`;

/**
 * A rule of the build, by id.
 *
 * @param id - The rule's id.
 * @returns Its apply.
 */
const rule = (id: string): ((xml: string) => string | null) =>
  RULES.find((each) => each.id === id)?.apply ?? assert.fail(`no rule ${id}`);

describe("STORE-DECLARE's codemod, as qti-pie owns it", () => {
  it("leaves a mapping its program reads through SCORE in a condition as written", () => {
    const xml = item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response><qti-value>A</qti-value><qti-value>B</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/><qti-map-entry map-key="B" mapped-value="1"/><qti-map-entry map-key="C" mapped-value="1"/><qti-map-entry map-key="D" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>2</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="4">${["A", "B", "C", "D"].map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-choice-interaction></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="RESPONSE"/></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-gt><qti-variable identifier="SCORE"/><qti-base-value base-type="float">2</qti-base-value></qti-gt><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    );
    const written = rule("full-marks")(xml) ?? xml;
    const mapping = qtiChildren(
      qtiChildren(rootOf(written)).find((child) => child.local === "qti-response-declaration") ??
        assert.fail("a declaration"),
    ).find((part) => part.local === "qti-mapping");
    assert.isUndefined(mapping === undefined ? undefined : attributeOf(mapping, "upper-bound"));
  });

  it("writes one normal-maximum where SCORE declares a non-positive one beside MAXSCORE", () => {
    const written =
      rule("grader-points")(
        item(
          `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="0"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>4</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://grader.example/x"/></qti-set-outcome-value></qti-response-processing>`,
        ),
      ) ?? assert.fail("grader-points rescales SCORE");
    const score =
      qtiChildren(rootOf(written)).find(
        (child) =>
          child.local === "qti-outcome-declaration" && attributeOf(child, "identifier") === "SCORE",
      ) ?? assert.fail("SCORE");
    assert.deepStrictEqual(
      score.attributes
        .filter((attribute) => attribute.local === "normal-maximum")
        .map(({ value }) => value),
      ["4"],
    );
  });

  it.effect(
    "writes the verdict rule into an item that declares normal-maximum, so it grades as the old service did",
    (ctx) => {
      const written =
        rule("full-marks")(
          item(
            `<qti-response-declaration identifier="A" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>x</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="B" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>y</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-item-body><qti-choice-interaction response-identifier="A"><qti-simple-choice identifier="x">x</qti-simple-choice><qti-simple-choice identifier="w">w</qti-simple-choice></qti-choice-interaction><qti-choice-interaction response-identifier="B"><qti-simple-choice identifier="y">y</qti-simple-choice><qti-simple-choice identifier="z">z</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-and><qti-match><qti-variable identifier="A"/><qti-correct identifier="A"/></qti-match><qti-match><qti-variable identifier="B"/><qti-correct identifier="B"/></qti-match></qti-and><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">ok</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
          ),
        ) ?? assert.fail("full-marks writes the verdict");
      const compiled = compiledFrom(written);
      const graded = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);

      return everyMember(
        ctx,
        {
          box: "every answer to the two choices",
          members: [
            { a: "x", b: "y" },
            { a: "x", b: "z" },
            { a: "w", b: "y" },
            { a: "w", b: "z" },
          ],
          oracle: "the old service: correct iff both responses match their keys, its verdict",
          suite: "processing/alpha/codemod-declared-verdict",
        },
        ({ a, b }) => {
          const grade = gradedOnce(
            graded,
            new Map([
              ["A", textValue("identifier", a)],
              ["B", textValue("identifier", b)],
            ]),
            new Map(),
          );
          const summary = summaryOf(
            graded,
            "failure" in grade ? grade : grade.result,
            noGraderFeedback,
          );
          assert.strictEqual(
            summary.kind === "graded" ? summary.correct : undefined,
            a === "x" && b === "y",
          );
        },
      );
    },
  );

  it("declares an outcome set from SCORE in the pass that declares SCORE, so a second pass fires nothing", () => {
    const xml = item(
      `<qti-response-declaration identifier="R" cardinality="single" base-type="string"><qti-correct-response><qti-value>6.0s</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><p><qti-text-entry-interaction response-identifier="R"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="R"/><qti-correct identifier="R"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1.0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0.0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition><qti-set-outcome-value identifier="FEEDBACK-INLINE"><qti-variable identifier="SCORE"/></qti-set-outcome-value></qti-response-processing>`,
    );
    const once = rule("score-decl")(xml) ?? assert.fail("score-decl declares SCORE");
    assert.include(once, `identifier="FEEDBACK-INLINE" cardinality="single" base-type="float"`);
    assert.isNull(rule("score-decl")(once));
  });

  it("renames every read of an interaction's undeclared response where identifiers rebinds it", () => {
    const written =
      rule("identifiers")(
        item(
          `<qti-response-declaration identifier="RESPONSE4" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE1" max-choices="1"><qti-simple-choice identifier="A">a</qti-simple-choice><qti-simple-choice identifier="B">b</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE1"/><qti-correct identifier="RESPONSE1"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
        ),
      ) ?? assert.fail("identifiers rebinds the interaction");
    assert.notInclude(written, "RESPONSE1");
    const compiled = compiledFrom(written);
    const graded = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const grade = gradedOnce(
      graded,
      new Map([["RESPONSE4", textValue("identifier", "A")]]),
      new Map(),
    );
    const summary = summaryOf(graded, "failure" in grade ? grade : grade.result, noGraderFeedback);
    assert.strictEqual(summary.kind === "graded" ? summary.correct : undefined, true);
  });

  it("leaves an interaction's undeclared response unbound where rebinding it would merge two responses the processing reads apart", () => {
    const xml = item(
      `<qti-response-declaration identifier="RESPONSE4" cardinality="single" base-type="string"><qti-correct-response><qti-value>7</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE1"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-and><qti-match><qti-variable identifier="RESPONSE1"/><qti-base-value base-type="string">2</qti-base-value></qti-match><qti-match><qti-variable identifier="RESPONSE4"/><qti-base-value base-type="string">7</qti-base-value></qti-match></qti-and><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    );
    const written = rule("identifiers")(xml) ?? xml;
    assert.include(written, `response-identifier="RESPONSE1"`);
    const compiled = compiledFrom(written);
    assert.strictEqual(compiled.ok ? "compiled" : compiled.refusal.code, "unknown-identifier");
  });

  it("gives an item whose response rules stand outside any processing the program the old service ran, its rules dropped", () => {
    const written =
      rule("rp-declare")(
        item(
          `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>Carbon</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">Carbon</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
        ),
      ) ?? assert.fail("rp-declare writes the processing");
    const root = rootOf(written);
    assert.deepStrictEqual(
      qtiChildren(root).map((child) => child.local),
      [
        "qti-response-declaration",
        "qti-outcome-declaration",
        "qti-item-body",
        "qti-response-processing",
      ],
    );
    const processing = qtiChildren(root).at(-1);
    assert.deepStrictEqual(
      [
        processing === undefined ? undefined : attributeOf(processing, "template"),
        processing?.children.length,
      ],
      ["https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml", 0],
    );
    const compiled = compiledFrom(written);
    const graded = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const grade = gradedOnce(
      graded,
      new Map([["RESPONSE", textValue("string", "Carbon")]]),
      new Map(),
    );
    const summary = summaryOf(graded, "failure" in grade ? grade : grade.result, noGraderFeedback);
    assert.deepStrictEqual(
      summary.kind === "graded" ? [summary.score, summary.correct] : summary.kind,
      [1, true],
    );
  });

  it("reads a text holding a character reference past U+10FFFF without throwing", () => {
    assert.doesNotThrow(() =>
      codemodContent(
        item(
          `<qti-response-declaration identifier="R" cardinality="single" base-type="identifier"/><qti-item-body><p title="&#99999999;">x</p></qti-item-body>`,
        ),
      ),
    );
  });
});
