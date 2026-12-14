import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element, int } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { compileTestWith } from "#processing/compile/document.ts";
import { declaredOutcomes } from "#processing/declared-outcomes.ts";
import { gradeSittingWith, noFed } from "#processing/grade.ts";
import type { ClosingMember } from "#processing/grade.ts";
import type { Checked } from "#processing/operators/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem, CompiledTest } from "#processing/program.ts";
import { views } from "#processing/program.ts";
import { processingSeed } from "#processing/stream.ts";
import { compiledFrom, rootOf } from "#processing/test/xml.ts";
import { single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

const namespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

const matchCorrect = "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct";

const seed = processingSeed("test-laws", "package", "t");

/**
 * A single-choice item scored by match_correct: keyed A where `declared`, with the given template
 * processing.
 *
 * @param declared - Whether its response declares its correct response A.
 * @param template - Its template processing's rules.
 * @returns The compiled item.
 */
const choiceItem = (declared: boolean, template: string): CompiledItem => {
  const correct = declared
    ? "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>"
    : "";
  const processing =
    template === "" ? "" : `<qti-template-processing>${template}</qti-template-processing>`;
  const compiled = compiledFrom(
    `<qti-assessment-item xmlns="${namespace}" identifier="q" title="q" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">${correct}</qti-response-declaration>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
      <qti-template-declaration identifier="FLAG" cardinality="single" base-type="boolean"/>
      ${processing}
      <qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">a</qti-simple-choice><qti-simple-choice identifier="B">b</qti-simple-choice></qti-choice-interaction></qti-item-body>
      <qti-response-processing template="${matchCorrect}"/>
    </qti-assessment-item>`,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * An item that declares no response: a page of text, scoring nothing.
 */
const unresponsive = ((): CompiledItem => {
  const compiled = compiledFrom(
    `<qti-assessment-item xmlns="${namespace}" identifier="q" title="q" adaptive="false" time-dependent="false">
      <qti-item-body><p>Read this.</p></qti-item-body>
    </qti-assessment-item>`,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
})();

const keyed = choiceItem(true, "");

/**
 * The single integer type.
 */
const integerType = { base: "integer", cardinality: "single" } as const;

/**
 * The sections of the generic four-section shape: each one's identifier, item count and cut
 * points, highest first, the raw count at or above which each level from 9 down to 2 starts.
 */
const sections = [
  { cuts: [37, 35, 32, 30, 26, 23, 19, 14], identifier: "s1", size: 40 },
  { cuts: [36, 33, 29, 25, 21, 18, 16, 10], identifier: "s2", size: 37 },
  { cuts: [34, 31, 29, 27, 24, 20, 17, 9], identifier: "s3", size: 36 },
  { cuts: [46, 42, 37, 31, 26, 22, 19, 16], identifier: "s4", size: 47 },
] as const;

/**
 * The item ref identifiers of a section, in order.
 *
 * @param section - The section's identifier.
 * @param size - Its item count.
 * @returns The identifiers.
 */
const refsOf = (section: string, size: number): readonly string[] =>
  Array.from({ length: size }, (_, index) => `${section}-q${index + 1}`);

/**
 * How a test departs from the four-section shape, to break one law at a time.
 */
interface Shape {
  /**
   * The test part's identifier.
   */
  readonly part?: string;
  /**
   * The first section's raw outcome's declared attributes, replacing its bounds.
   */
  readonly raw?: string;
  /**
   * The first section's level table, replacing its interpolation table.
   */
  readonly table?: string;
  /**
   * The first section's count, replacing its `qti-number-correct` over its section.
   */
  readonly count?: string;
  /**
   * Whether the first section's count is set inside a condition alone: in its if, or in its if and
   * its else.
   */
  readonly conditioned?: "both" | "if";
  /**
   * Declarations after the shape's.
   */
  readonly declarations?: string;
  /**
   * Outcome rules after the shape's.
   */
  readonly rules?: string;
  /**
   * Markup in the test part after the sections.
   */
  readonly after?: string;
  /**
   * The first item ref's category.
   */
  readonly category?: string;
  /**
   * What the first section holds before its item refs.
   */
  readonly selection?: string;
  /**
   * The first section's level lookup's expression.
   */
  readonly looked?: string;
  /**
   * The first item ref's identifier.
   */
  readonly firstRef?: string;
}

/**
 * The interpolation table of a section's level: its cut points, highest first, mapped to 9 down
 * to 2, and 1 where none matches.
 *
 * @param cuts - The cut points.
 * @returns The table's markup.
 */
const levelTable = (cuts: readonly number[]): string =>
  `<qti-interpolation-table default-value="1">${cuts
    .map(
      (cut, index) =>
        `<qti-interpolation-table-entry source-value="${cut}" target-value="${9 - index}"/>`,
    )
    .join("")}</qti-interpolation-table>`;

/**
 * The four-section test's text: per section a right-answers count and a level looked up from it,
 * both for candidate, tutor and scorer; a working count only the test constructor sees; and an
 * unlabelled count with no view.
 *
 * @param shape - How it departs from the shape.
 * @returns The test's text.
 */
const testXml = (shape: Shape): string => {
  const declarations = sections
    .map(({ cuts, identifier, size }, index) => {
      const first = index === 0;
      const raw =
        first && shape.raw !== undefined
          ? shape.raw
          : `normal-minimum="0" normal-maximum="${size}"`;
      const table = first && shape.table !== undefined ? shape.table : levelTable(cuts);

      return `<qti-outcome-declaration identifier="${identifier.toUpperCase()}_RAW" cardinality="single" base-type="integer" view="candidate tutor scorer" ${raw} interpretation="Section ${index + 1}: right answers"/>
        <qti-outcome-declaration identifier="${identifier.toUpperCase()}_LEVEL" cardinality="single" base-type="integer" view="scorer tutor candidate" normal-minimum="1" normal-maximum="9" interpretation="Section ${index + 1}: level">${table}</qti-outcome-declaration>`;
    })
    .join("");
  const body = sections
    .map(({ identifier, size }, index) => {
      const refs = refsOf(identifier, size).map((ref, at) =>
        index === 0 && at === 0
          ? `<qti-assessment-item-ref identifier="${shape.firstRef ?? ref}" href="${ref}.xml"${shape.category === undefined ? "" : ` category="${shape.category}"`}/>`
          : `<qti-assessment-item-ref identifier="${ref}" href="${ref}.xml"/>`,
      );

      return `<qti-assessment-section identifier="${identifier}" title="${identifier}" visible="true">${index === 0 ? (shape.selection ?? "") : ""}${refs.join("")}</qti-assessment-section>`;
    })
    .join("");
  const processing = sections
    .map(({ identifier }, index) => {
      const count =
        index === 0 && shape.count !== undefined
          ? shape.count
          : `<qti-number-correct section-identifier="${identifier}"/>`;
      const set = `<qti-set-outcome-value identifier="${identifier.toUpperCase()}_RAW">${count}</qti-set-outcome-value>`;
      const otherwise =
        shape.conditioned === "both" ? `<qti-outcome-else>${set}</qti-outcome-else>` : "";
      const setting =
        index === 0 && shape.conditioned !== undefined
          ? `<qti-outcome-condition><qti-outcome-if><qti-gte><qti-number-presented/><qti-base-value base-type="integer">1</qti-base-value></qti-gte>${set}</qti-outcome-if>${otherwise}</qti-outcome-condition>`
          : set;
      const looked =
        index === 0 && shape.looked !== undefined
          ? shape.looked
          : `<qti-variable identifier="${identifier.toUpperCase()}_RAW"/>`;

      return `${setting}
        <qti-lookup-outcome-value identifier="${identifier.toUpperCase()}_LEVEL">${looked}</qti-lookup-outcome-value>`;
    })
    .join("");

  return `<qti-assessment-test xmlns="${namespace}" identifier="t" title="t">
    ${declarations}
    <qti-outcome-declaration identifier="WORK" cardinality="single" base-type="integer" view="testConstructor"/>
    <qti-outcome-declaration identifier="ANSWERED" cardinality="single" base-type="integer"/>
    ${shape.declarations ?? ""}
    <qti-test-part identifier="${shape.part ?? "p"}" navigation-mode="linear" submission-mode="individual">${body}${shape.after ?? ""}</qti-test-part>
    <qti-outcome-processing>
      ${processing}
      ${shape.rules ?? ""}
      <qti-set-outcome-value identifier="WORK"><qti-number-selected/></qti-set-outcome-value>
      <qti-set-outcome-value identifier="ANSWERED"><qti-number-responded/></qti-set-outcome-value>
    </qti-outcome-processing>
  </qti-assessment-test>`;
};

/**
 * Every item ref of the shape, each naming the keyed item, or the given item for the first.
 *
 * @param first - The first item ref's item.
 * @param firstRef - The first item ref's identifier.
 * @returns The items by ref.
 */
const itemsOf = (first: CompiledItem, firstRef: string): ReadonlyMap<string, CompiledItem> =>
  new Map(
    sections.flatMap(({ identifier, size }, index) =>
      refsOf(identifier, size).map((ref, at): [string, CompiledItem] =>
        index === 0 && at === 0 ? [firstRef, first] : [ref, keyed],
      ),
    ),
  );

/**
 * The shape compiled.
 *
 * @param shape - How it departs from the shape.
 * @param first - The first item ref's item.
 * @returns The compiled test, or its refusal.
 */
const compiled = (shape: Shape, first: CompiledItem): Checked<CompiledTest> =>
  compileTestWith(
    rootOf(testXml(shape)),
    { sha256: "4".repeat(64) },
    itemsOf(first, shape.firstRef ?? "s1-q1"),
    operatorTable,
  );

const shapeTest = ((): CompiledTest => {
  const test = compiled({}, keyed);

  return test.ok ? test.value : assert.fail(test.refusal.detail);
})();

/**
 * The level the cut points give a raw count: 1, and one more for each cut point at or below it.
 *
 * @param cuts - The cut points.
 * @param raw - The count.
 * @returns The level.
 */
const levelOf = (cuts: readonly number[], raw: number): number =>
  1 + cuts.filter((cut) => cut <= raw).length;

/**
 * A sitting of the shape where each section has its first `rightIn` items right (all where it has
 * fewer), the rest answered B, or, where `unreached`, never presented.
 *
 * @param test - The compiled shape.
 * @param rightIn - How many right in a section, by its identifier.
 * @param unreached - Whether the rest are unpresented.
 * @returns The sitting's grade, or its failure.
 */
const gradedOf = (
  test: CompiledTest,
  rightIn: (section: string) => number,
  unreached: boolean,
): ReturnType<typeof gradeSittingWith> => {
  const closing: ClosingMember[] = [];
  const unpresented: { item: CompiledItem; ref: { identifier: string; occurrence: bigint } }[] = [];
  for (const { identifier, size } of sections) {
    const right = rightIn(identifier);
    for (const [at, ref] of refsOf(identifier, size).entries()) {
      if (at >= right && unreached) {
        unpresented.push({ item: keyed, ref: { identifier: ref, occurrence: 1n } });
        continue;
      }

      closing.push({
        evaluations: new Map(),
        item: keyed,
        ref: { identifier: ref, occurrence: 1n },
        responses: {
          kind: "posted",
          values: new Map([["RESPONSE", textValue("identifier", at < right ? "A" : "B")]]),
        },
        session: {
          duration: 1,
          numAttempts: 0n,
          prior: { kind: "none" },
          seed,
          take: { correct: new Map(), defaults: new Map(), templates: new Map() },
        },
      });
    }
  }

  return gradeSittingWith(operatorTable, {
    carried: [],
    closing,
    context: new Map(),
    fed: noFed,
    pending: [],
    readAt: { microseconds: 2_000_000n },
    startedAt: { microseconds: 1_000_000n },
    test,
    testSeed: seed,
    unpresented,
  });
};

/**
 * The shape's outcomes for a sitting of {@link gradedOf}.
 *
 * @param rightIn - How many right in a section, by its identifier.
 * @param unreached - Whether the rest are unpresented.
 * @returns The test's outcomes.
 */
const sittingOf = (
  rightIn: (section: string) => number,
  unreached: boolean,
): ReadonlyMap<string, Value> => {
  const graded = gradedOf(shapeTest, rightIn, unreached);

  return "failure" in graded || graded.kind !== "done"
    ? assert.fail("the sitting is graded")
    : graded.test;
};

describe("a four-section test's right answers and levels (§2.11.2.1, §5.78, §5.87)", () => {
  it.effect(
    "counts each section's right answers, unanswered and unreached items not right, and looks every count from 0 to its section's size up in its table",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every section of four (40, 37, 36 and 47 items) by every raw count from 0 to its size, the rest answered wrong or never reached, the other sections at other counts",
            caseHang: Duration.seconds(60),
            coverage: noCoverage,
            generator: (source) => {
              const section = source.draw(element(sections));

              return {
                right: source.draw(int(0, section.size)),
                section,
                unreached: source.draw(int(0, 1)) === 1,
              };
            },
            literal: ({ right, section, unreached }) =>
              JSON.stringify({ right, section: section.identifier, unreached }),
            oracle: {
              kind: "specification",
              name: "number-correct counts the items whose responses match their correct responses (§2.11.2.1, §7.27.1: items of the named section); an interpolation table maps a count to the first entry whose source-value is at most it, else its default (§5.78), so a level is 1 plus the cut points at or below the count",
            },
            suite: "processing/test-laws/four-sections",
          },
          ({ right, section, unreached }) =>
            Effect.sync(() => {
              const outcomes = sittingOf(
                (other) =>
                  other === section.identifier ? right : Math.max(0, section.size - right),
                unreached,
              );
              const name = section.identifier.toUpperCase();
              assert.deepStrictEqual(outcomes.get(`${name}_RAW`), single("integer", BigInt(right)));
              assert.deepStrictEqual(
                outcomes.get(`${name}_LEVEL`),
                single("integer", BigInt(levelOf(section.cuts, right))),
              );
            }),
        ),
      ),
  );

  it("reports every declared outcome in document order with its views, label and normal range, an outcome with no view every view's (§4.5.4)", () => {
    const declared = declaredOutcomes(shapeTest);
    const audience = ["candidate", "scorer", "tutor"] as const;
    assert.deepStrictEqual(declared, [
      ...sections.flatMap(({ identifier, size }, index) => [
        {
          identifier: `${identifier.toUpperCase()}_RAW`,
          interpretation: `Section ${index + 1}: right answers`,
          normalMaximum: size,
          normalMinimum: 0,
          over: { part: "p" },
          type: integerType,
          views: audience,
        },
        {
          identifier: `${identifier.toUpperCase()}_LEVEL`,
          interpretation: `Section ${index + 1}: level`,
          normalMaximum: 9,
          normalMinimum: 1,
          over: { part: "p" },
          type: integerType,
          views: audience,
        },
      ]),
      {
        identifier: "WORK",
        interpretation: undefined,
        normalMaximum: undefined,
        normalMinimum: undefined,
        over: "test",
        type: integerType,
        views: ["testConstructor"],
      },
      {
        identifier: "ANSWERED",
        interpretation: undefined,
        normalMaximum: undefined,
        normalMinimum: undefined,
        over: "test",
        type: integerType,
        views,
      },
    ]);
    assert.deepStrictEqual(
      declared.filter((outcome) => outcome.views.includes("candidate")).length,
      9,
    );
  });
});

/**
 * The refusal code of a shape, or `undefined` where it compiles.
 *
 * @param shape - How it departs.
 * @param first - The first item ref's item.
 * @returns The code.
 */
const refusalOf = (shape: Shape, first: CompiledItem): string | undefined => {
  const test = compiled(shape, first);

  return test.ok ? undefined : test.refusal.code;
};

/**
 * An integer outcome declaration with the given attributes and default.
 *
 * @param identifier - The outcome.
 * @param attributes - Its attributes beyond identifier, cardinality and base type.
 * @param start - Its default, or none.
 * @returns The markup.
 */
const declared = (identifier: string, attributes: string, start: string): string =>
  `<qti-outcome-declaration identifier="${identifier}" cardinality="single" base-type="integer" ${attributes}>${start === "" ? "" : `<qti-default-value><qti-value>${start}</qti-value></qti-default-value>`}</qti-outcome-declaration>`;

/**
 * A set of an outcome to an expression.
 *
 * @param identifier - The outcome.
 * @param expression - The expression's markup.
 * @returns The markup.
 */
const setTo = (identifier: string, expression: string): string =>
  `<qti-set-outcome-value identifier="${identifier}">${expression}</qti-set-outcome-value>`;

describe("a test's scoring laws", () => {
  it("refuses a section filter that names no qti-assessment-section of the test, on every item-subset expression, compared collapsed (§7.27.1, §7.28.1, §7.39.1)", () => {
    const count = (section: string): string =>
      `<qti-number-correct section-identifier="${section}"/>`;
    assert.strictEqual(refusalOf({ count: count("s9") }, keyed), "unknown-identifier");
    assert.strictEqual(refusalOf({ count: count("p") }, keyed), "unknown-identifier");
    assert.strictEqual(refusalOf({ count: count("s1-q2") }, keyed), "unknown-identifier");
    assert.strictEqual(refusalOf({ count: count(" s1 ") }, keyed), undefined);
    assert.strictEqual(
      refusalOf(
        {
          after: '<qti-assessment-section-ref identifier="sr" href="sr.xml"/>',
          count: count("sr"),
        },
        keyed,
      ),
      "unknown-identifier",
    );
  });

  it.effect(
    "refuses a section filter naming no section on each of the eight item-subset expressions (§7.27.1, §7.28.1, §7.39.1)",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each item-subset expression, its section-identifier a section or none of the test",
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            generator: (source) => ({
              kind: source.draw(
                element([
                  "qti-number-correct",
                  "qti-number-incorrect",
                  "qti-number-presented",
                  "qti-number-responded",
                  "qti-number-selected",
                  "qti-outcome-maximum",
                  "qti-outcome-minimum",
                  "qti-test-variables",
                ]),
              ),
              section: source.draw(element(["s2", "s9"])),
            }),
            literal: (choice) => JSON.stringify(choice),
            oracle: {
              kind: "specification",
              name: "only variables from items in the qti-assessment-section with matching identifier are matched (§7.27.1, §7.28.1, §7.39.1): a filter naming none counts nothing",
            },
            suite: "processing/test-laws/section-filters",
          },
          ({ kind, section }) =>
            Effect.sync(() => {
              const floats =
                kind === "qti-outcome-maximum" ||
                kind === "qti-outcome-minimum" ||
                kind === "qti-test-variables";
              const extra = floats
                ? ` outcome-identifier="SCORE" variable-identifier="SCORE"${kind === "qti-test-variables" ? ' base-type="float"' : ""}`
                : "";
              const shape: Shape = {
                declarations: floats
                  ? '<qti-outcome-declaration identifier="X" cardinality="multiple" base-type="float"/>'
                  : declared("X", "", ""),
                rules: setTo("X", `<${kind} section-identifier="${section}"${extra}/>`),
              };
              assert.strictEqual(
                refusalOf(shape, keyed),
                section === "s9" ? "unknown-identifier" : undefined,
              );
            }),
        ),
      ),
  );

  it("refuses a test part, section, section ref or item ref named as another of the test is, compared collapsed (§5.159.1, §4.2.1)", () => {
    assert.strictEqual(refusalOf({ part: "s1" }, keyed), "duplicate-identifier");
    assert.strictEqual(refusalOf({ part: " s1 " }, keyed), "duplicate-identifier");
    assert.strictEqual(refusalOf({ firstRef: "s2" }, keyed), "duplicate-identifier");
    assert.strictEqual(refusalOf({ firstRef: "s1-q2" }, keyed), "duplicate-identifier");
    assert.strictEqual(refusalOf({ part: "s1-q1" }, keyed), "duplicate-identifier");
    assert.strictEqual(
      refusalOf({ after: '<qti-assessment-section-ref identifier="s2" href="s.xml"/>' }, keyed),
      "duplicate-identifier",
    );
    assert.strictEqual(
      refusalOf({ after: '<qti-assessment-section-ref identifier="sr" href="s.xml"/>' }, keyed),
      undefined,
    );
  });

  it("refuses a count over an item without its own declared key for every response: none declared, none at all, or one its template processing sets at any depth (§2.11.2.1, §2.11.2.2)", () => {
    const setKey =
      '<qti-set-correct-response identifier="RESPONSE"><qti-base-value base-type="identifier">A</qti-base-value></qti-set-correct-response>';
    const branched = (inIf: string, inElse: string): string =>
      `<qti-template-condition><qti-template-if><qti-variable identifier="FLAG"/>${inIf}</qti-template-if><qti-template-else>${inElse}</qti-template-else></qti-template-condition>`;
    assert.strictEqual(refusalOf({}, choiceItem(false, "")), "undeclared-scoring");
    assert.strictEqual(refusalOf({}, choiceItem(false, setKey)), "undeclared-scoring");
    assert.strictEqual(refusalOf({}, choiceItem(true, setKey)), "undeclared-scoring");
    assert.strictEqual(refusalOf({}, choiceItem(true, branched(setKey, ""))), "undeclared-scoring");
    assert.strictEqual(refusalOf({}, choiceItem(true, branched("", setKey))), "undeclared-scoring");
    assert.strictEqual(refusalOf({}, unresponsive), "undeclared-scoring");
    const incorrect = {
      count: '<qti-number-incorrect section-identifier="s1"/>',
      raw: "",
    };
    assert.strictEqual(refusalOf(incorrect, keyed), undefined);
    assert.strictEqual(refusalOf(incorrect, choiceItem(false, "")), "undeclared-scoring");
    assert.strictEqual(
      refusalOf(
        {
          category: "page",
          count: '<qti-number-correct section-identifier="s1" exclude-category="page"/>',
          raw: "",
        },
        choiceItem(false, ""),
      ),
      undefined,
    );
    assert.strictEqual(
      refusalOf(
        {
          category: "page",
          count: '<qti-number-correct section-identifier="s2" include-category="page"/>',
          raw: "",
        },
        choiceItem(false, ""),
      ),
      undefined,
    );
    assert.strictEqual(
      refusalOf(
        {
          category: "page",
          count: '<qti-number-correct include-category="page"/>',
          raw: "",
        },
        choiceItem(false, ""),
      ),
      "undeclared-scoring",
    );
  });

  it("holds a count's normal-maximum to the most items one of its setters counts, its normal-minimum and its default to its range, and refuses either bound over a selection (§4.5.7, §4.5.8)", () => {
    assert.strictEqual(refusalOf({ raw: 'normal-maximum="40"' }, keyed), undefined);
    assert.strictEqual(refusalOf({ raw: "" }, keyed), undefined);
    assert.strictEqual(refusalOf({ raw: 'normal-maximum="41"' }, keyed), "attribute");
    assert.strictEqual(refusalOf({ raw: 'normal-maximum="39"' }, keyed), "attribute");
    assert.strictEqual(
      refusalOf({ raw: 'normal-minimum="1" normal-maximum="40"' }, keyed),
      "attribute",
    );
    assert.strictEqual(
      refusalOf({ raw: 'normal-minimum="-1" normal-maximum="40"' }, keyed),
      "attribute",
    );
    assert.strictEqual(
      refusalOf({ conditioned: "both", raw: 'normal-maximum="41"' }, keyed),
      "attribute",
    );
    assert.strictEqual(
      refusalOf({ conditioned: "if", raw: 'normal-maximum="99"' }, keyed),
      "attribute",
    );
    assert.strictEqual(refusalOf({ conditioned: "both" }, keyed), undefined);
    assert.strictEqual(refusalOf({ conditioned: "if" }, keyed), undefined);
    assert.strictEqual(
      refusalOf(
        {
          raw: 'normal-maximum="99"',
          rules:
            '<qti-outcome-condition><qti-outcome-if><qti-base-value base-type="boolean">true</qti-base-value><qti-set-outcome-value identifier="S1_RAW"><qti-number-correct section-identifier="s1"/></qti-set-outcome-value></qti-outcome-if><qti-outcome-else><qti-set-outcome-value identifier="S1_RAW"><qti-base-value base-type="integer">5</qti-base-value></qti-set-outcome-value></qti-outcome-else></qti-outcome-condition>',
        },
        keyed,
      ),
      undefined,
    );
    assert.strictEqual(refusalOf({ rules: "<qti-exit-test/>" }, keyed), undefined);
    const incorrect = (maximum: string): Shape => ({
      count: '<qti-number-incorrect section-identifier="s1"/>',
      raw: `normal-minimum="0" normal-maximum="${maximum}"`,
    });
    assert.strictEqual(refusalOf(incorrect("40"), keyed), undefined);
    assert.strictEqual(refusalOf(incorrect("7"), keyed), "attribute");
    const selection = '<qti-selection select="30"/>';
    assert.strictEqual(refusalOf({ selection }, keyed), "attribute");
    assert.strictEqual(refusalOf({ raw: "", selection }, keyed), undefined);
    const twice = (maximum: string): Shape => ({
      raw: `normal-maximum="${maximum}"`,
      rules: setTo("S1_RAW", '<qti-number-correct section-identifier="s2"/>'),
    });
    assert.strictEqual(refusalOf(twice("40"), keyed), undefined);
    assert.strictEqual(refusalOf(twice("77"), keyed), "attribute");
    assert.strictEqual(
      refusalOf(
        {
          raw: 'normal-maximum="40"',
          rules: setTo("S1_RAW", '<qti-base-value base-type="integer">50</qti-base-value>'),
        },
        keyed,
      ),
      undefined,
    );
    const categorized = (maximum: string): Shape => ({
      category: "c",
      count: '<qti-number-correct section-identifier="s1" include-category="c"/>',
      raw: `normal-maximum="${maximum}"`,
    });
    assert.strictEqual(refusalOf(categorized("1"), keyed), undefined);
    assert.strictEqual(refusalOf(categorized("40"), keyed), "attribute");
    const started = (start: string): Shape => ({
      declarations: declared("X", 'normal-maximum="40"', start),
      rules: setTo("X", '<qti-number-correct section-identifier="s1"/>'),
    });
    assert.strictEqual(refusalOf(started("5"), keyed), undefined);
    assert.strictEqual(refusalOf(started("-1"), keyed), "attribute");
    assert.strictEqual(refusalOf(started("41"), keyed), "attribute");
    assert.strictEqual(
      refusalOf(
        {
          declarations: declared("X", 'normal-maximum="1"', ""),
          rules: setTo("X", '<qti-number-correct include-category="none"/>'),
        },
        keyed,
      ),
      "attribute",
    );
    const empty = (maximum: string): Shape => ({
      declarations: declared("Z", `normal-maximum="${maximum}"`, ""),
      rules: setTo("Z", '<qti-number-correct include-category="zz"/>'),
    });
    assert.strictEqual(refusalOf(empty("0"), keyed), "attribute");
    assert.strictEqual(refusalOf(empty("1"), keyed), "attribute");

    assert.strictEqual(
      refusalOf(
        {
          declarations: declared("Z", 'normal-minimum="0"', ""),
          rules: setTo("Z", '<qti-number-correct include-category="zz"/>'),
        },
        keyed,
      ),
      undefined,
    );
  });

  it("refuses an interpolation table whose entries do not strictly descend, one with a NaN source, one with no default, and one whose target is not of the outcome's base type (§5.78)", () => {
    const entry = (source: string, target: string, boundary: string): string =>
      `<qti-interpolation-table-entry source-value="${source}" target-value="${target}" include-boundary="${boundary}"/>`;
    const tableOf = (entries: string, written: string): string =>
      `<qti-interpolation-table${written}>${entries}</qti-interpolation-table>`;
    const withDefault = ' default-value="1"';
    const refusal = (entries: string, written: string): string | undefined =>
      refusalOf({ table: tableOf(entries, written) }, keyed);
    assert.strictEqual(
      refusal(entry("30", "3", "true") + entry("20", "2", "true"), withDefault),
      undefined,
    );
    assert.strictEqual(
      refusal(entry("20", "2", "true") + entry("30", "3", "true"), withDefault),
      "attribute",
    );
    assert.strictEqual(
      refusal(entry("20", "3", "true") + entry("20", "2", "true"), withDefault),
      "attribute",
    );
    assert.strictEqual(
      refusal(entry("20", "3", "true") + entry("20", "2", "false"), withDefault),
      "attribute",
    );
    assert.strictEqual(
      refusal(entry("20", "3", "false") + entry("20", "2", "false"), withDefault),
      "attribute",
    );
    assert.strictEqual(
      refusal(entry("20", "3", "false") + entry("20", "2", "true"), withDefault),
      undefined,
    );
    assert.strictEqual(refusal(entry("NaN", "3", "true"), withDefault), "attribute");
    assert.strictEqual(refusal(entry("INF", "3", "false"), withDefault), "attribute");
    assert.strictEqual(refusal(entry("INF", "3", "true"), withDefault), undefined);
    assert.strictEqual(
      refusal(entry("INF", "3", "true") + entry("-INF", "2", "true"), withDefault),
      undefined,
    );
    assert.strictEqual(refusal(entry("30", "3", "true"), ""), "attribute");
    assert.strictEqual(refusal(entry("30", "seven", "true"), withDefault), "attribute");
    assert.strictEqual(refusal(entry("30", "3", "true"), ' default-value="1.5"'), "attribute");
  });

  it("maps a value equal to an excluding entry's source-value to the next entry that includes it (§7.18.2)", () => {
    const test = compiled(
      {
        table:
          '<qti-interpolation-table default-value="1"><qti-interpolation-table-entry source-value="20" target-value="3" include-boundary="false"/><qti-interpolation-table-entry source-value="20" target-value="2"/></qti-interpolation-table>',
      },
      keyed,
    );
    const graded = gradedOf(
      test.ok ? test.value : assert.fail(test.refusal.detail),
      (section) => (section === "s1" ? 20 : 0),
      false,
    );
    assert.deepStrictEqual(
      "failure" in graded || graded.kind !== "done" ? undefined : graded.test.get("S1_LEVEL"),
      single("integer", 2n),
    );
  });

  it("refuses a match table that repeats a source-value or gives no default (§5.90)", () => {
    const entry = (source: string, target: string): string =>
      `<qti-match-table-entry source-value="${source}" target-value="${target}"/>`;
    const refusal = (entries: string, written: string): string | undefined =>
      refusalOf({ table: `<qti-match-table${written}>${entries}</qti-match-table>` }, keyed);
    assert.strictEqual(refusal(entry("3", "2") + entry("4", "3"), ' default-value="1"'), undefined);
    assert.strictEqual(
      refusal(entry("3", "2") + entry("3", "3"), ' default-value="1"'),
      "attribute",
    );
    assert.strictEqual(
      refusal(entry("3", "2") + entry("+3", "3"), ' default-value="1"'),
      "attribute",
    );
    assert.strictEqual(refusal(entry("3", "2"), ""), "attribute");
  });

  it("refuses a lookup of a value no table looks up, NULL among them, and fails a run whose value is of another type, never defaulting (reading `lookup-operand`)", () => {
    const value = (base: string, written: string): string =>
      `<qti-base-value base-type="${base}">${written}</qti-base-value>`;
    const match =
      '<qti-match-table default-value="1"><qti-match-table-entry source-value="3" target-value="2"/></qti-match-table>';
    assert.strictEqual(refusalOf({ looked: value("string", "7") }, keyed), "set-type");
    assert.strictEqual(refusalOf({ looked: "<qti-null/>" }, keyed), "set-type");
    assert.strictEqual(
      refusalOf({ looked: `<qti-multiple>${value("integer", "7")}</qti-multiple>` }, keyed),
      "set-type",
    );
    assert.strictEqual(refusalOf({ looked: value("float", "7.5") }, keyed), undefined);
    assert.strictEqual(refusalOf({ looked: value("duration", "7.5") }, keyed), undefined);
    assert.strictEqual(refusalOf({ looked: value("integer", "7") }, keyed), undefined);
    assert.strictEqual(
      refusalOf({ looked: value("float", "7.5"), table: match }, keyed),
      "set-type",
    );
    assert.strictEqual(
      refusalOf({ looked: value("integer", "3"), table: match }, keyed),
      undefined,
    );
    const test = compiled({ looked: '<qti-test-variables variable-identifier="SCORE"/>' }, keyed);
    const graded = gradedOf(
      test.ok ? test.value : assert.fail(test.refusal.detail),
      () => 0,
      false,
    );
    assert.strictEqual("failure" in graded ? graded.failure.kind : undefined, "set-type");
    const field = (name: string, table: string): Shape => ({
      declarations:
        '<qti-outcome-declaration identifier="REC" cardinality="record"><qti-default-value><qti-value field-identifier="f" base-type="float">2.5</qti-value></qti-default-value></qti-outcome-declaration>',
      looked: `<qti-field-value field-identifier="${name}"><qti-variable identifier="REC"/></qti-field-value>`,
      table,
    });
    const run = (shape: Shape): ReturnType<typeof gradedOf> => {
      const fielded = compiled(shape, keyed);

      return gradedOf(
        fielded.ok ? fielded.value : assert.fail(fielded.refusal.detail),
        () => 0,
        false,
      );
    };
    const floatInMatch = run(field("f", match));
    assert.strictEqual(
      "failure" in floatInMatch ? floatInMatch.failure.kind : undefined,
      "set-type",
    );
    const floatInTable = run(field("f", levelTable([2, 1])));
    assert.deepStrictEqual(
      "failure" in floatInTable || floatInTable.kind !== "done"
        ? undefined
        : floatInTable.test.get("S1_LEVEL"),
      single("integer", 9n),
    );
    const missing = run(field("g", match));
    assert.deepStrictEqual(
      "failure" in missing || missing.kind !== "done" ? undefined : missing.test.get("S1_LEVEL"),
      single("integer", 1n),
    );
  });

  it("keeps an outcome's interpretation as written (§4.5.5)", () => {
    const test = compiled(
      {
        declarations:
          '<qti-outcome-declaration identifier="LABELLED" cardinality="single" base-type="float" interpretation="  two  spaces "/>',
      },
      keyed,
    );
    assert.strictEqual(
      test.ok
        ? declaredOutcomes(test.value).find((outcome) => outcome.identifier === "LABELLED")
            ?.interpretation
        : undefined,
      "  two  spaces ",
    );
  });
});
