import { assert, describe, it } from "@effect/vitest";
import { compileTestWith } from "#processing/compile/document.ts";
import { declaredOutcomes } from "#processing/declared-outcomes.ts";
import type { Over } from "#processing/declared-outcomes.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem, CompiledTest } from "#processing/program.ts";
import { compiledFrom, rootOf } from "#processing/test/xml.ts";

const namespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A single-choice item keyed A and scored by match_correct.
 */
const keyed = ((): CompiledItem => {
  const compiled = compiledFrom(
    `<qti-assessment-item xmlns="${namespace}" identifier="q" title="q" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
      <qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">a</qti-simple-choice><qti-simple-choice identifier="B">b</qti-simple-choice></qti-choice-interaction></qti-item-body>
      <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
    </qti-assessment-item>`,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
})();

/**
 * The three item refs of a section, named after it.
 *
 * @param section - The section's identifier.
 * @returns The refs' identifiers.
 */
const refsIn = (section: string): readonly string[] =>
  [1, 2, 3].map((at) => `${section}-q${String(at)}`);

/**
 * A section of three keyed item refs, and sections inside it.
 *
 * @param identifier - The section.
 * @param category - Its refs' category.
 * @param inner - The markup of the sections inside it.
 * @returns The markup.
 */
const section = (identifier: string, category: string, inner: string): string =>
  `<qti-assessment-section identifier="${identifier}" title="${identifier}" visible="true">${refsIn(
    identifier,
  )
    .map(
      (ref) =>
        `<qti-assessment-item-ref identifier="${ref}" href="${ref}.xml"${category === "" ? "" : ` category="${category}"`}/>`,
    )
    .join("")}${inner}</qti-assessment-section>`;

/**
 * An integer outcome declaration.
 *
 * @param identifier - The outcome.
 * @param attributes - Its attributes beyond identifier, cardinality and base type.
 * @returns The markup.
 */
const integer = (identifier: string, attributes: string): string =>
  `<qti-outcome-declaration identifier="${identifier}" cardinality="single" base-type="integer" ${attributes}><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`;

/**
 * A read of a test variable.
 *
 * @param identifier - The variable.
 * @returns The markup.
 */
const read = (identifier: string): string => `<qti-variable identifier="${identifier}"/>`;

/**
 * A set of an outcome to an expression.
 *
 * @param identifier - The outcome.
 * @param expression - The expression's markup.
 * @returns The markup.
 */
const set = (identifier: string, expression: string): string =>
  `<qti-set-outcome-value identifier="${identifier}">${expression}</qti-set-outcome-value>`;

/**
 * The four parts, each one section of three items, part 2's with a section inside it and part 3's
 * with an empty one, as a four-section exam is: its parts in order, each with its section.
 */
const parts = [1, 2, 3, 4].map((at) => ({ part: `p${String(at)}`, section: `s${String(at)}` }));

/**
 * A chain of outcomes each the sum of the one before it twice, from part 3's count: a walk that
 * revisits a shared read would take twice as long at each link.
 */
const chain = Array.from({ length: 41 }, (_, at) => `CHAIN_${String(at)}`);

/**
 * A count of a section's items answered right.
 *
 * @param name - The section.
 * @returns The markup.
 */
const count = (name: string): string => `<qti-number-correct section-identifier="${name}"/>`;

/**
 * A test that a count is at least a number.
 *
 * @param name - The section counted.
 * @param least - The number.
 * @returns The markup.
 */
const atLeast = (name: string, least: number): string =>
  `<qti-gte>${count(name)}<qti-base-value base-type="integer">${String(least)}</qti-base-value></qti-gte>`;

/**
 * What each outcome is over, as the rule gives it for the test this file builds: a part's raw count
 * and its stanine, whose lookup reads the count, over the part; a count of the section inside part
 * 2 and a sum with part 2's count over part 2; a sum of every part's count, a count with no
 * section, a count by category alone, and an outcome set under a condition on another part's count
 * over the test; an outcome no rule sets over the test; two outcomes that read each other and part
 * 4's count over part 4; and a rounding whose figures a variable of part 3 gives, over part 3.
 * Then: an if's setting over its own when's part, an else-if's and an else's over the test, as an
 * earlier when on another part decides them; an outcome-maximum and a test-variables over part 4's
 * section, over part 4; an outcome set once from each of two parts over the test; a sum of part 4's
 * two sections over part 4; a count of a section three deep in part 1 over part 1; an item's
 * variable read through its ref, which names no section, over the test; a repeat whose count part 2
 * gives over part 2; the chain over part 3; and a setting before an exit that a count of part 2
 * decides over part 1, the same setting after it over the test.
 */
const expected: readonly (readonly [string, Over])[] = [
  ...parts.map(({ part, section: name }): readonly [string, Over] => [`RAW_${name}`, { part }]),
  ...parts.map(({ part, section: name }): readonly [string, Over] => [`STANINE_${name}`, { part }]),
  ["INNER", { part: "p2" }],
  ["PAIR", { part: "p2" }],
  ["EMPTY", { part: "p3" }],
  ["TOTAL", "test"],
  ["ALL", "test"],
  ["TAGGED", "test"],
  ["GATED", "test"],
  ["GUARDED", { part: "p1" }],
  ["UNSET", "test"],
  ["CYCLE_A", { part: "p4" }],
  ["CYCLE_B", { part: "p4" }],
  ["ROUNDED", { part: "p3" }],
  ["FIRST", { part: "p1" }],
  ["SECOND", "test"],
  ["OTHERWISE", "test"],
  ["MOST", { part: "p4" }],
  ["VARIABLES", { part: "p4" }],
  ["TWICE", "test"],
  ["BOTH4", { part: "p4" }],
  ["DEEP", { part: "p1" }],
  ["ITEMREAD", "test"],
  ["REPEATED", { part: "p2" }],
  ...chain.map((name): readonly [string, Over] => [name, { part: "p3" }]),
  ["BEFORE", { part: "p1" }],
  ["AFTER", "test"],
];

/**
 * The test.
 */
const test = ((): CompiledTest => {
  const body = parts
    .map(({ part, section: name }) => {
      const inner =
        part === "p1"
          ? section("s1-a", "", section("s1-b", "", section("s1-c", "", "")))
          : part === "p2"
            ? section("s2-inner", "", "")
            : part === "p3"
              ? `<qti-assessment-section identifier="s3-empty" title="e" visible="true"/>`
              : "";
      const beside = part === "p4" ? section("s4-b", "", "") : "";

      return `<qti-test-part identifier="${part}" navigation-mode="linear" submission-mode="simultaneous">${section(name, part === "p1" ? "tagged" : "", inner)}${beside}</qti-test-part>`;
    })
    .join("");
  const stanines = parts
    .map(
      ({ section: name }) =>
        `<qti-outcome-declaration identifier="STANINE_${name}" cardinality="single" base-type="integer"><qti-default-value><qti-value>1</qti-value></qti-default-value><qti-interpolation-table default-value="1"><qti-interpolation-table-entry source-value="2" target-value="9"/><qti-interpolation-table-entry source-value="1" target-value="5"/></qti-interpolation-table></qti-outcome-declaration>`,
    )
    .join("");
  const declarations = [
    ...parts.map(({ part, section: name }) =>
      integer(
        `RAW_${name}`,
        `normal-minimum="0" normal-maximum="${part === "p1" ? "12" : part === "p2" ? "6" : "3"}"`,
      ),
    ),
    stanines,
    integer("INNER", `normal-minimum="0" normal-maximum="3"`),
    integer("PAIR", ""),
    integer("EMPTY", ""),
    integer("TOTAL", ""),
    integer("ALL", ""),
    integer("TAGGED", ""),
    integer("GATED", ""),
    integer("GUARDED", ""),
    integer("UNSET", ""),
    integer("CYCLE_A", ""),
    integer("CYCLE_B", ""),
    `<qti-outcome-declaration identifier="ROUNDED" cardinality="single" base-type="float"/>`,
    ...["FIRST", "SECOND", "OTHERWISE"].map((name) => integer(name, "")),
    `<qti-outcome-declaration identifier="MOST" cardinality="single" base-type="float"/>`,
    `<qti-outcome-declaration identifier="VARIABLES" cardinality="single" base-type="float"/>`,
    ...["TWICE", "BOTH4", "DEEP"].map((name) => integer(name, "")),
    `<qti-outcome-declaration identifier="ITEMREAD" cardinality="single" base-type="float"/>`,
    `<qti-outcome-declaration identifier="REPEATED" cardinality="ordered" base-type="integer"/>`,
    ...chain.map((name) => integer(name, "")),
    ...["BEFORE", "AFTER"].map((name) => integer(name, "")),
  ].join("");
  const rules = [
    ...parts.map(({ section: name }) =>
      set(`RAW_${name}`, `<qti-number-correct section-identifier="${name}"/>`),
    ),
    ...parts.map(
      ({ section: name }) =>
        `<qti-lookup-outcome-value identifier="STANINE_${name}">${read(`RAW_${name}`)}</qti-lookup-outcome-value>`,
    ),
    set("INNER", `<qti-number-correct section-identifier="s2-inner"/>`),
    set("PAIR", `<qti-sum>${read("RAW_s2")}${read("INNER")}</qti-sum>`),
    set("EMPTY", `<qti-number-presented section-identifier="s3-empty"/>`),
    set(
      "TOTAL",
      `<qti-sum>${parts.map(({ section: name }) => read(`RAW_${name}`)).join("")}</qti-sum>`,
    ),
    set("ALL", `<qti-number-responded/>`),
    set("TAGGED", `<qti-number-correct include-category="tagged"/>`),
    `<qti-outcome-condition><qti-outcome-if><qti-gte>${read("RAW_s3")}<qti-base-value base-type="integer">1</qti-base-value></qti-gte>${set("GATED", read("RAW_s2"))}</qti-outcome-if></qti-outcome-condition>`,
    `<qti-outcome-condition><qti-outcome-if><qti-gte>${read("RAW_s1")}<qti-base-value base-type="integer">1</qti-base-value></qti-gte>${set("GUARDED", `<qti-base-value base-type="integer">1</qti-base-value>`)}</qti-outcome-if></qti-outcome-condition>`,
    set("CYCLE_A", `<qti-sum>${read("RAW_s4")}${read("CYCLE_B")}</qti-sum>`),
    set("CYCLE_B", read("CYCLE_A")),
    set(
      "ROUNDED",
      `<qti-round-to rounding-mode="significantFigures" figures="RAW_s3"><qti-base-value base-type="float">1.5</qti-base-value></qti-round-to>`,
    ),
    `<qti-outcome-condition><qti-outcome-if>${atLeast("s1", 0)}${set("FIRST", count("s1"))}</qti-outcome-if><qti-outcome-else-if>${atLeast("s2", 0)}${set("SECOND", count("s1"))}</qti-outcome-else-if><qti-outcome-else>${set("OTHERWISE", count("s1"))}</qti-outcome-else></qti-outcome-condition>`,
    set(
      "MOST",
      `<qti-max><qti-outcome-maximum section-identifier="s4" outcome-identifier="SCORE"/></qti-max>`,
    ),
    set(
      "VARIABLES",
      `<qti-sum><qti-test-variables section-identifier="s4" variable-identifier="SCORE" base-type="float"/></qti-sum>`,
    ),
    set("TWICE", count("s1")),
    set("TWICE", count("s2")),
    set("BOTH4", `<qti-sum>${count("s4")}${count("s4-b")}</qti-sum>`),
    set("DEEP", count("s1-c")),
    set("ITEMREAD", read("s1-q1.SCORE")),
    set(
      "REPEATED",
      `<qti-repeat number-repeats="RAW_s2"><qti-base-value base-type="integer">1</qti-base-value></qti-repeat>`,
    ),
    set("CHAIN_0", count("s3")),
    ...chain
      .slice(1)
      .map((name, at) =>
        set(name, `<qti-sum>${read(chain[at] ?? "")}${read(chain[at] ?? "")}</qti-sum>`),
      ),
    set("BEFORE", count("s1")),
    `<qti-outcome-condition><qti-outcome-if>${atLeast("s2", 1)}<qti-exit-test/></qti-outcome-if></qti-outcome-condition>`,
    set("AFTER", count("s1")),
  ].join("");
  const items = new Map(
    [...parts.map(({ section: name }) => name), "s1-a", "s1-b", "s1-c", "s2-inner", "s4-b"].flatMap(
      (name) => refsIn(name).map((ref): [string, CompiledItem] => [ref, keyed]),
    ),
  );
  const compiled = compileTestWith(
    rootOf(
      `<qti-assessment-test xmlns="${namespace}" identifier="t" title="t">${declarations}${body}<qti-outcome-processing>${rules}</qti-outcome-processing></qti-assessment-test>`,
    ),
    { sha256: "5".repeat(64) },
    items,
    operatorTable,
  );

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
})();

describe("what a test's outcome is over", () => {
  it("is the one part every item-subset filter it depends on names a section of, through the variables and conditions it reads, else the test", () => {
    assert.deepStrictEqual(
      declaredOutcomes(test).map(({ identifier, over }): readonly [string, Over] => [
        identifier,
        over,
      ]),
      expected,
    );
  });

  it("knows each section's part, an empty or nested one's among them", () => {
    assert.deepStrictEqual(
      [...test.sectionParts],
      [
        ["s1", "p1"],
        ["s1-a", "p1"],
        ["s1-b", "p1"],
        ["s1-c", "p1"],
        ["s2", "p2"],
        ["s2-inner", "p2"],
        ["s3", "p3"],
        ["s3-empty", "p3"],
        ["s4", "p4"],
        ["s4-b", "p4"],
      ],
    );
  });
});
