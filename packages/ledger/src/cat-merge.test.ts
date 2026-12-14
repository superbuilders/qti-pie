/**
 * How a CAT 1.0 engine's reported outcome merges into its scope (`#ledger/cat-merge.ts`), against
 * this file's own statement of CAT 1.0's feed rules, apart from the code: each variable a report
 * may set, judged one at a time from the IG's sentences (IG §4.3.2), the IM's (§7.1.9.2) and the
 * causes docs/cat/resources.md names, never the merge's order of rules.
 *
 * - A declaration takes a report of a name where it expects an engine's value (an outcome with
 *   `external-scored="externalMachine"`) under that name: the text of its
 *   `variable-identifier-ref`, or, with none, its own identifier, where no declaration of its scope
 *   maps the name (reading `cat-outcome-merge`). A report reaches each declaration that takes it
 *   and is of its type, or, where none takes it and no variable of the scope bears the name, the
 *   name itself, an undeclared outcome. It feeds each variable it reaches that no other engine owns
 *   (at test level), and every such variable: none it does not reach, and none twice.
 * - A report that feeds nothing says why: an item-level report of an item the sitting had not
 *   presented `notMember`; where no declaration takes it and a variable bears the name `collision`;
 *   where every declaration that takes it is of another type `typeMismatch`; where every variable
 *   it reaches is another engine's `otherEngine`.
 * - An engine owns each test-level variable its report fed first; the variable's latest feed is the
 *   last report to feed it, in the order of sections, submissions and outcomes (reading
 *   `cat-engine-value-in-force`), and an answer's facts name it so.
 *
 * Over every scope of at most three declarations, of the identifiers `A` and `B`, the names an
 * engine reports and a declaration maps, and `C`, which only a mapping feeds: each a built-in,
 * context, response or template variable, or an outcome mapping no name, `A` or `B`, scored by an
 * engine, of one of two types, or by a human or neither, of the first (no report reaches its type
 * unless its scorer is ignored). Each scope meets, at item level, every report of either name, of
 * the two types, another cardinality's and a record's, of a presented item and of one not
 * presented, and every answer of two reports of the presented item; at test level, an engine's
 * section answering no report or one, then the next section's answering one, by the same engine
 * or another.
 *
 * @module
 */
import { standInName } from "#ledger/test/package-name.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Duration, Effect } from "effect";
import { views } from "@qti-pie/processing";
import type { Declaration, OutcomeDeclaration } from "@qti-pie/processing";
import { nullOf } from "@qti-pie/processing/value.ts";
import type { ValueType } from "@qti-pie/processing/value.ts";
import type { CatOutcomeIgnoreCauseTerm } from "#ledger/cat/rosters.ts";
import { mergedOf, mergedRowsOf } from "#ledger/cat-merge.ts";
import type { Merged, MergedRows, MergeScope, Reported } from "#ledger/cat-merge.ts";

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN = standInName("p");

/**
 * The names an engine reports and a declaration maps.
 */
const names = ["A", "B"] as const;

/**
 * A name an engine reports.
 */
type Name = (typeof names)[number];

/**
 * The identifiers a scope declares: the names, and one no engine reports.
 */
const identifiers = ["A", "B", "C"] as const;

/**
 * The types a declaration is declared with.
 */
const declaredTypes = [
  { base: "float", cardinality: "single" },
  { base: "integer", cardinality: "single" },
] as const satisfies readonly ValueType[];

/**
 * The types an engine reports with: the declared ones, one of another cardinality, and a record.
 */
const reportedTypes = [
  ...declaredTypes,
  { base: "float", cardinality: "multiple" },
  { cardinality: "record" },
] as const satisfies readonly ValueType[];

/**
 * What a scope declares under one identifier: nothing, a variable of another role, or an outcome,
 * with its scorer, the name it maps and its type.
 */
type Shape =
  | { readonly role: "absent" }
  | { readonly role: "built-in" | "context" | "response" | "template" }
  | {
      readonly externalScored: "externalMachine" | "human" | undefined;
      readonly ref: Name | undefined;
      readonly role: "outcome";
      readonly type: ValueType;
    };

/**
 * Every shape: an engine's outcome of each type, and a human's or nobody's of the first, a type
 * no report could reach unless its scorer were ignored.
 */
const shapes: readonly [Shape, ...Shape[]] = [
  { role: "absent" },
  { role: "built-in" },
  { role: "context" },
  { role: "response" },
  { role: "template" },
  ...[undefined, ...names].flatMap((ref) => [
    ...declaredTypes.map((type): Shape => ({
      externalScored: "externalMachine",
      ref,
      role: "outcome",
      type,
    })),
    ...(["human", undefined] as const).map((externalScored): Shape => ({
      externalScored,
      ref,
      role: "outcome",
      type: declaredTypes[0],
    })),
  ]),
];

/**
 * A scope: its shape under each identifier.
 */
interface Scope {
  readonly A: Shape;
  readonly B: Shape;
  readonly C: Shape;
}

/**
 * A shape.
 */
const shape = element(shapes);

/**
 * A type, as text.
 *
 * @param type - The type.
 * @returns Its text.
 */
const typeText = (type: ValueType): string =>
  type.cardinality === "record" ? "record" : `${type.cardinality} ${type.base}`;

/**
 * A shape, as text.
 *
 * @param each - The shape.
 * @returns Its text.
 */
const shapeText = (each: Shape): string =>
  each.role === "outcome"
    ? `outcome ${each.externalScored ?? "unscored"}${each.ref === undefined ? "" : ` ref ${each.ref}`} ${typeText(each.type)}`
    : each.role;

/**
 * A scope, as text.
 *
 * @param each - The scope.
 * @returns Its text.
 */
const scopeText = (each: Scope): string =>
  identifiers.map((identifier) => `${identifier}: ${shapeText(each[identifier])}`).join("; ");

/**
 * The declaration of a shape under an identifier, none where it is absent.
 *
 * @param identifier - The identifier.
 * @param each - The shape.
 * @returns The declaration.
 */
const declarationOf = (identifier: string, each: Shape): readonly Declaration[] => {
  if (each.role === "absent") {
    return [];
  }

  const type: ValueType = each.role === "outcome" ? each.type : declaredTypes[0];

  return [
    {
      areaMapping: undefined,
      correct: nullOf(type),
      default: nullOf(type),
      externalScored: each.role === "outcome" ? each.externalScored : undefined,
      identifier,
      interpretation: undefined,
      lookup: undefined,
      mapping: undefined,
      masteryValue: undefined,
      normalMaximum: undefined,
      normalMinimum: undefined,
      role: each.role,
      type,
      variableIdentifierRef: each.role === "outcome" ? each.ref : undefined,
      views,
    },
  ];
};

/**
 * A space's cases, none of them a defect of this file.
 *
 * @param cases - The cases.
 * @returns Them, as a space of at least one.
 */
const nonEmpty = <A>(cases: ReadonlyArray<A>): Arr.NonEmptyReadonlyArray<A> =>
  Arr.isReadonlyArrayNonEmpty(cases) ? cases : assert.fail("a space of no case");

/**
 * Every report: each name, of each reported type.
 */
const reports = nonEmpty(
  names.flatMap((identifier) => reportedTypes.map((type): Reported => ({ identifier, type }))),
);

/**
 * A report.
 */
const report = element(reports);

/**
 * A report of a declared type, which an answer of two reports holds.
 */
const declaredReport = element(
  nonEmpty(
    names.flatMap((identifier) => declaredTypes.map((type): Reported => ({ identifier, type }))),
  ),
);

/**
 * What a section's engine answered before another's: no report, or a report.
 */
const priorReport = element(nonEmpty([undefined, ...reports]));

/**
 * A report text.
 *
 * @param reported - The report.
 * @returns Its text.
 */
const reportText = (reported: Reported): string =>
  `${reported.identifier} ${typeText(reported.type)}`;

/**
 * What a scope meets: one report of an item, presented or not; an answer of two reports of a
 * presented item; or at test level a section's answer of no report or one, by engine `x`, then the
 * next section's answer of one, by `x` again or by `y`.
 */
type Scenario =
  | { readonly kind: "item"; readonly presented: boolean; readonly reported: Reported }
  | { readonly first: Reported; readonly kind: "item answer"; readonly second: Reported }
  | {
      readonly engine: "x" | "y";
      readonly first: Reported | undefined;
      readonly kind: "test";
      readonly second: Reported;
    };

/**
 * Every scenario.
 */
const scenarios: Gen<Scenario> = oneOf<Scenario>([
  (source) => ({ kind: "item", presented: boolean(source), reported: report(source) }),
  (source) => ({
    first: declaredReport(source),
    kind: "item answer",
    second: declaredReport(source),
  }),
  (source) => ({
    engine: element(["x", "y"])(source),
    first: priorReport(source),
    kind: "test",
    second: report(source),
  }),
]);

/**
 * A scenario, as text.
 *
 * @param scenario - The scenario.
 * @returns Its text.
 */
const scenarioText = (scenario: Scenario): string => {
  switch (scenario.kind) {
    case "item": {
      return `item ${scenario.presented ? "presented" : "not presented"} reports ${reportText(scenario.reported)}`;
    }
    case "item answer": {
      return `item answer of ${reportText(scenario.first)} then ${reportText(scenario.second)}`;
    }
    case "test": {
      return `test answers ${scenario.first === undefined ? "nothing" : reportText(scenario.first)} by x, then ${reportText(scenario.second)} by ${scenario.engine}`;
    }
  }
};

/**
 * A case: a scope and what it meets.
 */
interface Case {
  readonly scenario: Scenario;
  readonly scope: Scope;
}

/**
 * Every case.
 */
const cases: Gen<Case> = (source) => {
  const scope = { A: shape(source), B: shape(source), C: shape(source) };

  return { scenario: scenarios(source), scope };
};

/**
 * What decides a report beside its scope: at item level whether the sitting presented the item,
 * at test level the reporting engine and each variable's owner.
 */
type Context =
  | { readonly level: "item"; readonly presented: boolean }
  | {
      readonly engine: string;
      readonly level: "test";
      readonly owners: ReadonlyMap<string, string>;
    };

/**
 * Whether a declaration expects an engine's value: an outcome declaration with "the attribute
 * external-scored ... with a value of externalMachine" (IG §4.3.2).
 *
 * @param declaration - The declaration.
 * @returns Whether it does.
 */
const expectsEngine = (
  declaration: Declaration,
): declaration is OutcomeDeclaration & { readonly externalScored: "externalMachine" } =>
  declaration.role === "outcome" && declaration.externalScored === "externalMachine";

/**
 * Whether a declaration maps a name: it expects an engine's value by the name its
 * `variable-identifier-ref`'s text gives, "to map a variable reported by a CAT engine with a
 * different name to the declared outcome variable" (IG §4.3.2; reading
 * `cat-variable-identifier-ref`).
 *
 * @param declaration - The declaration.
 * @param name - The name.
 * @returns Whether it does.
 */
const mapsName = (declaration: Declaration, name: string): boolean =>
  expectsEngine(declaration) && declaration.variableIdentifierRef === name;

/**
 * Whether a declaration takes a report of a name: it maps the name, or it expects an engine's
 * value by its own identifier, the name, mapping none, and no declaration of its scope maps the
 * name (reading `cat-outcome-merge`: a mapping is fed before a declaration of the name).
 *
 * @param scope - The scope's declarations.
 * @param declaration - The declaration.
 * @param name - The name.
 * @returns Whether it does.
 */
const takes = (scope: readonly Declaration[], declaration: Declaration, name: string): boolean =>
  mapsName(declaration, name) ||
  (expectsEngine(declaration) &&
    declaration.variableIdentifierRef === undefined &&
    declaration.identifier === name &&
    !scope.some((other) => mapsName(other, name)));

/**
 * Whether a variable of the scope bears a name: any variable, "a context, template, or response
 * variable, or a declared outcome variable" (IG §4.3.2), a built-in among them.
 *
 * @param scope - The scope's declarations.
 * @param name - The name.
 * @returns Whether one does.
 */
const bears = (scope: readonly Declaration[], name: string): boolean =>
  scope.some((declaration) => declaration.identifier === name);

/**
 * Whether two types are one: one cardinality, and one base type where it is not `record`, the
 * report's taken "from the corresponding declaration" (IM §7.1.9.2).
 *
 * @param a - The one.
 * @param b - The other.
 * @returns Whether they are.
 */
const oneType = (a: ValueType, b: ValueType): boolean => typeText(a) === typeText(b);

/**
 * The variables a report reaches: each declaration that takes it and is of its type, or, where none
 * takes it and no variable bears its name, the name, an undeclared outcome, which "should be
 * accepted and handled by delivery engines as if there were an outcome declaration" (IG §4.3.2).
 *
 * @param scope - The scope's declarations.
 * @param reported - The report.
 * @returns The variables, by identifier.
 */
const reachedOf = (scope: readonly Declaration[], reported: Reported): readonly string[] => {
  const taking = scope.filter((declaration) => takes(scope, declaration, reported.identifier));
  if (taking.length === 0) {
    return bears(scope, reported.identifier) ? [] : [reported.identifier];
  }

  return taking
    .filter((declaration) => oneType(declaration.type, reported.type))
    .map(({ identifier }) => identifier);
};

/**
 * Whether a report's engine may set a variable: at test level, no other engine set it first,
 * "outcome variables which have already been set by one CAT engine may not be overwritten by a
 * different CAT engine" (IG §4.3.2).
 *
 * @param context - The report's context.
 * @param target - The variable.
 * @returns Whether it may.
 */
const mayFeed = (context: Context, target: string): boolean => {
  if (context.level === "item") {
    return true;
  }

  const owner = context.owners.get(target);

  return owner === undefined || owner === context.engine;
};

/**
 * What a report should do: the variables it feeds, or why it feeds none.
 *
 * @param scope - The scope's declarations.
 * @param context - Its context.
 * @param reported - The report.
 * @returns The variables, or the cause.
 */
const expectedOf = (
  scope: readonly Declaration[],
  context: Context,
  reported: Reported,
): { readonly fed: readonly string[] } | { readonly cause: CatOutcomeIgnoreCauseTerm } => {
  if (context.level === "item" && !context.presented) {
    return { cause: "notMember" };
  }

  const reached = reachedOf(scope, reported);
  const fed = reached.filter((target) => mayFeed(context, target));
  if (fed.length > 0) {
    return { fed };
  }

  if (reached.length > 0) {
    return { cause: "otherEngine" };
  }

  return scope.some((declaration) => takes(scope, declaration, reported.identifier))
    ? { cause: "typeMismatch" }
    : { cause: "collision" };
};

/**
 * The situations the space must reach.
 */
const situations = [
  "fed by a mapping",
  "fed by its own name",
  "a mapping fed before its own name",
  "several fed by one name",
  "undeclared",
  "notMember",
  "collision",
  "typeMismatch",
  "otherEngine",
  "the owner's later report",
  "an item's latest the later of two",
] as const;

type Situation = (typeof situations)[number];

/**
 * A note's recorder.
 */
interface Notes {
  readonly note: (situation: Situation) => void;
}

/**
 * Hold one report's merge to what it should do, and note its situations.
 *
 * @param scope - The scope's declarations.
 * @param context - Its context.
 * @param reported - The report.
 * @param c - The case's notes.
 * @returns The merge.
 */
const checked = (
  scope: readonly Declaration[],
  context: Context,
  reported: Reported,
  c: Notes,
): Merged => {
  const merging: MergeScope =
    context.level === "item"
      ? {
          declarations: new Map(scope.map((each) => [each.identifier, each])),
          level: "item",
          presented: context.presented,
        }
      : {
          declarations: new Map(scope.map((each) => [each.identifier, each])),
          engine: context.engine,
          level: "test",
          owners: context.owners,
        };
  const merged = mergedOf(merging, reported);
  const expected = expectedOf(scope, context, reported);
  const at = `${context.level} report ${reported.identifier} ${typeText(reported.type)}`;
  if ("cause" in expected) {
    c.note(expected.cause);
    assert.deepStrictEqual(merged, { _tag: "ignored", cause: expected.cause }, at);
    return merged;
  }

  assert.strictEqual(merged._tag, "fed", at);
  assertThat(merged._tag === "fed" ? merged.targets : [], setOf(expected.fed), at);
  const name = reported.identifier;
  for (const target of expected.fed) {
    const declaration = scope.find((each) => each.identifier === target);
    if (declaration === undefined) {
      c.note("undeclared");
    } else if (declaration.role === "outcome" && declaration.variableIdentifierRef === name) {
      c.note("fed by a mapping");
    } else {
      c.note("fed by its own name");
    }
  }

  if (expected.fed.length > 1) {
    c.note("several fed by one name");
  }

  if (
    scope.some((each) => mapsName(each, name)) &&
    scope.some(
      (each) =>
        each.identifier === name && expectsEngine(each) && each.variableIdentifierRef === undefined,
    )
  ) {
    c.note("a mapping fed before its own name");
  }

  if (
    context.level === "test" &&
    expected.fed.some((target) => context.owners.get(target) === context.engine)
  ) {
    c.note("the owner's later report");
  }

  return merged;
};

/**
 * A variable's latest feed: its section, submission and outcome numbers.
 */
interface Feed {
  readonly o: bigint;
  readonly s: bigint;
  readonly section: bigint;
}

/**
 * Whether a feed comes after another: by section, then submission, then outcome.
 *
 * @param a - The one.
 * @param b - The other.
 * @returns Whether it does.
 */
const later = (a: Feed, b: Feed): boolean =>
  a.section !== b.section ? a.section > b.section : a.s !== b.s ? a.s > b.s : a.o > b.o;

/**
 * Hold an item's answer of two reports to its merges: each report's merge, the answer's feeds and
 * causes its merges', and each variable's latest feed the later report to feed it.
 *
 * @param scope - The item's declarations.
 * @param first - The first report.
 * @param second - The second.
 * @param c - The case's notes.
 */
const itemAnswerHolds = (
  scope: readonly Declaration[],
  first: Reported,
  second: Reported,
  c: Notes,
): void => {
  const item = { level: "item", presented: true } as const;
  const outcomes = [first, second].map((reported, index) => ({
    merged: checked(scope, item, reported, c),
    o: BigInt(index + 1),
    owner: { item: { package: STAND_IN, path: "q.xml" }, kind: "item" } as const,
  }));
  const rows = mergedRowsOf(outcomes);
  const expected = new Map<string, bigint>();
  for (const [index, reported] of [first, second].entries()) {
    const outcome = expectedOf(scope, item, reported);
    for (const target of "fed" in outcome ? outcome.fed : []) {
      if (expected.has(target)) {
        c.note("an item's latest the later of two");
      }

      expected.set(target, BigInt(index + 1));
    }
  }

  const latest: MergedRows["latest"] = [...expected].map(([target, o]) => ({
    o,
    owner: { item: { package: STAND_IN, path: "q.xml" }, kind: "item" },
    target,
  }));
  assertThat(rows.latest, setOf(latest), "each variable's latest feed");
  assertThat(
    rows.feeds,
    setOf(
      outcomes.flatMap(({ merged, o }) =>
        merged._tag === "fed" ? merged.targets.map((target) => ({ o, target })) : [],
      ),
    ),
    "an answer's feeds its merges'",
  );
  assertThat(
    rows.ignored,
    setOf(
      outcomes.flatMap(({ merged, o }) =>
        merged._tag === "ignored" ? [{ cause: merged.cause, o }] : [],
      ),
    ),
    "an answer's ignored outcomes its merges'",
  );
};

/**
 * Hold two sections' answers at test level to their merges: the first section's, by engine `x`,
 * owning what it fed, then the next's, by `engine`, and each variable's latest feed, the latest
 * section's to feed it, as the answers' facts put it.
 *
 * @param scope - The test's declarations.
 * @param scenario - The answers.
 * @param c - The case's notes.
 */
const testAnswersHold = (
  scope: readonly Declaration[],
  scenario: Extract<Scenario, { readonly kind: "test" }>,
  c: Notes,
): void => {
  const opening = { engine: "x", level: "test", owners: new Map<string, string>() } as const;
  const answered =
    scenario.first === undefined ? undefined : checked(scope, opening, scenario.first, c);
  const expectedFirst =
    scenario.first === undefined ? { fed: [] } : expectedOf(scope, opening, scenario.first);
  const firstFed = "fed" in expectedFirst ? expectedFirst.fed : [];
  const context = {
    engine: scenario.engine,
    level: "test",
    owners: new Map(firstFed.map((target) => [target, "x"])),
  } as const;
  const merged = checked(scope, context, scenario.second, c);
  const expectedSecond = expectedOf(scope, context, scenario.second);

  const stored = new Map<string, Feed>();
  const put = (section: bigint, outcome: Merged | undefined): void => {
    const rows = mergedRowsOf(
      outcome === undefined ? [] : [{ merged: outcome, o: 1n, owner: { kind: "test" } }],
    );
    for (const row of rows.latest) {
      assert.deepStrictEqual(row.owner, { kind: "test" }, "a test-level feed is the test's");
      stored.set(row.target, { o: row.o, s: 1n, section });
    }
  };
  put(1n, answered);
  put(2n, merged);

  const expected = new Map<string, Feed>();
  const fed = (section: bigint, targets: readonly string[]): void => {
    for (const target of targets) {
      const feed = { o: 1n, s: 1n, section };
      const prior = expected.get(target);
      if (prior === undefined || later(feed, prior)) {
        expected.set(target, feed);
      }
    }
  };
  fed(1n, firstFed);
  fed(2n, "fed" in expectedSecond ? expectedSecond.fed : []);

  assertThat(stored, setOf([...expected]), "each variable's latest feed");
};

describe("an engine's reported outcome", () => {
  it.effect(
    "feeds every variable of its scope it reaches that no other engine owns, and no other, or names why it feeds none, its answer's facts naming each variable's latest feed",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every scope of at most three declarations over A, B and C, each a built-in, context, response or template variable or an outcome scored by an engine, of single float or single integer, or by a human or neither, of single float, mapping no name, A or B, under each of: at item level a report of A or B, of either type, multiple float or a record, presented or not, or an answer of two reports of the declared types; at test level no report or one by one engine's section, then one by the next section's, the same engine or another",
            caseHang: Duration.minutes(1),
            coverage: requiredInSpace<Situation>(situations),
            generator: cases,
            literal: (each) => `${scopeText(each.scope)} | ${scenarioText(each.scenario)}`,
            oracle: {
              kind: "specification",
              name: "IG §4.3.2's merge sentences, IM §7.1.9.2 and docs/cat/resources.md's causes, judged per variable by hand (takes, reachedOf, mayFeed, expectedOf)",
            },
            suite: "ledger/cat-merge",
          },
          (each, c) =>
            Effect.sync(() => {
              const scope = identifiers.flatMap((identifier) =>
                declarationOf(identifier, each.scope[identifier]),
              );
              const { scenario } = each;
              switch (scenario.kind) {
                case "item": {
                  checked(
                    scope,
                    { level: "item", presented: scenario.presented },
                    scenario.reported,
                    c,
                  );
                  return;
                }
                case "item answer": {
                  itemAnswerHolds(scope, scenario.first, scenario.second, c);
                  return;
                }
                case "test": {
                  testAnswersHold(scope, scenario, c);
                  return;
                }
              }
            }),
        ),
      ),
  );
});
