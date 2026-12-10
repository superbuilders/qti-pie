import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, int } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import type { Expression, VariableRef, VariableRole } from "#processing/ir.ts";
import { singleBoolean } from "#processing/operators/operator.ts";
import { WholeMatcher } from "@bjornpagen/grizzle-text/regex/whole";
import { foldCase, stringsOperators } from "#processing/operators/strings.ts";
import { patternRead } from "#processing/pattern.ts";
import { valuesOperators } from "#processing/operators/values.ts";
import {
  element,
  literal,
  nodeOf,
  ownVariable,
  testContext,
  testRun,
} from "#processing/test/run.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

const operators = Object.freeze({ ...stringsOperators, ...valuesOperators });

/**
 * The work one case may do.
 */
const caseHang = Duration.seconds(30);

/**
 * The floor stream's cases each search compares beside its steered witnesses and its rotating
 * stream, a quarter of the 1000 rotating cases it stated before its rotating stream ran to its
 * bound.
 */
const FLOOR = 250;

const booleanNull = nullOf({ base: "boolean", cardinality: "single" });

const { run } = testRun(
  operators,
  {
    broken: { value: textValue("string", "a{") },
    digits: { value: textValue("string", "[0-9]+") },
    exhausting: { value: textValue("string", String.raw`((\S+\s+){1,50}){1,50}`) },
  },
  {},
);

/**
 * A string's literal, NULL for the empty string.
 *
 * @param text - The string.
 * @returns The `qti-base-value`.
 */
const string = (text: string): Expression => literal(textValue("string", text));

/**
 * A `qti-string-match`'s value.
 *
 * @param caseSensitive - Whether case counts.
 * @param substring - The deprecated substring attribute.
 * @param left - The first string.
 * @param right - The second string.
 * @returns Its value.
 */
const stringMatch = (
  caseSensitive: boolean,
  substring: boolean,
  left: string,
  right: string,
): Value =>
  run.evaluate(
    nodeOf(
      "string-match",
      [string(left), string(right)],
      { caseSensitive, substring },
      singleBoolean,
    ),
  );

/**
 * A `qti-substring`'s value.
 *
 * @param caseSensitive - Whether case counts.
 * @param left - The first string, the part.
 * @param right - The second string, the whole.
 * @returns Its value.
 */
const substring = (caseSensitive: boolean, left: string, right: string): Value =>
  run.evaluate(
    nodeOf("substring", [string(left), string(right)], { caseSensitive }, singleBoolean),
  );

/**
 * A pattern's matcher, where the pattern is admitted.
 *
 * @param pattern - The pattern.
 * @returns Its matcher.
 */
const admitted = (pattern: string): WholeMatcher => {
  const read = patternRead(pattern);

  return read.kind === "admitted" ? read.matcher : assert.fail(`${pattern}: ${read.kind}`);
};

/**
 * A `qti-pattern-match`'s value over a literal pattern.
 *
 * @param pattern - The pattern.
 * @param text - The string.
 * @returns Its value.
 */
const patternMatch = (pattern: string, text: string): Value =>
  run.evaluate(
    nodeOf(
      "pattern-match",
      [string(text)],
      { pattern: { kind: "literal", value: admitted(pattern) } },
      singleBoolean,
    ),
  );

/**
 * Strings over letters whose case maps differ in length or locale: ß, SS, ſ, s, K and the Kelvin
 * sign, i and İ.
 */
const strings = array(
  (source): string => ["a", "A", "ß", "S", "s", "ſ", "K", "K", "i", "İ"][int(0, 9)(source)] ?? "a",
  { max: 4, min: 1 },
);

/**
 * A `qti-pattern-match`'s value over a pattern a variable holds.
 *
 * @param variable - The variable.
 * @param text - The string.
 * @returns Its value.
 */
const named = (variable: string, text: string): Value =>
  run.evaluate(
    nodeOf(
      "pattern-match",
      [string(text)],
      {
        pattern: {
          kind: "variable",
          variable: ownVariable(variable, { base: "string", cardinality: "single" }),
        },
      },
      singleBoolean,
    ),
  );

describe("the strings family's laws", () => {
  it.effect(
    "substring(a, b) is string-match(b, a) with substring true, and case-insensitive matching is equality of folds (§2.11.3.45, §2.11.3.46)",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: noCoverage,
            draw: drawn((source): readonly [string, string, boolean] => [
              strings(source).join(""),
              strings(source).join(""),
              int(0, 1)(source) === 1,
            ]),
            floor: FLOOR,
            kept: [],
            literal: (row) => Formatter.format(row),
            oracle: { kind: "specification", name: "the two operators' directions, and the fold" },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/strings/directions",
          },
          ([a, b, caseSensitive]) =>
            Effect.sync(() => {
              assert.deepStrictEqual(
                substring(caseSensitive, a, b),
                stringMatch(caseSensitive, true, b, a),
              );
              assert.deepStrictEqual(
                stringMatch(false, false, a, b),
                single("boolean", foldCase(a) === foldCase(b)),
              );
              assert.deepStrictEqual(
                stringMatch(false, false, a, b),
                stringMatch(false, false, b, a),
              );
            }),
        ),
      ),
  );
});

describe("the strings family's stated values", () => {
  it("case-insensitive string-match reads each fold in NFC, so ΐ (U+0390) matches its own upper case Ϊ́ (U+03AA U+0301), both texts in NFC (§2.11.3.45; Unicode's SpecialCasing uppers U+0390 to U+0399 U+0308 U+0301, whose NFC is U+03AA U+0301, UAX #15)", () => {
    assert.deepStrictEqual(
      stringMatch(false, false, "\u0390", "\u03AA\u0301"),
      single("boolean", true),
    );
  });

  it("string-match's deprecated substring holds the second in the first, substring the first in the second (§5.138.2, §2.11.3.46)", () => {
    assert.deepStrictEqual(
      stringMatch(true, true, "hello world", "world"),
      single("boolean", true),
    );
    assert.deepStrictEqual(
      stringMatch(true, true, "world", "hello world"),
      single("boolean", false),
    );
    assert.deepStrictEqual(substring(true, "world", "hello world"), single("boolean", true));
    assert.deepStrictEqual(substring(true, "hello world", "world"), single("boolean", false));
    assert.deepStrictEqual(stringMatch(true, false, "Straße", "STRASSE"), single("boolean", false));
    assert.deepStrictEqual(stringMatch(false, false, "Straße", "STRASSE"), single("boolean", true));
    assert.deepStrictEqual(
      stringMatch(true, false, "", "a"),
      booleanNull,
      "an empty string is NULL",
    );
  });

  it("pattern-match is XML Schema's regular expression, anchored at both ends (§5.104.1, reading `pattern-mask-braces`)", () => {
    assert.deepStrictEqual(patternMatch("b", "abc"), single("boolean", false));
    assert.deepStrictEqual(patternMatch(".b.", "abc"), single("boolean", true));
    assert.deepStrictEqual(patternMatch("[a-z-[aeiou]]+", "bcd"), single("boolean", true));
    assert.deepStrictEqual(patternMatch("[a-z-[aeiou]]+", "bad"), single("boolean", false));
    assert.deepStrictEqual(patternMatch("\\d{3}", "123"), single("boolean", true));
    assert.deepStrictEqual(
      patternMatch("^a$", "a"),
      single("boolean", false),
      "^ and $ are literal characters",
    );
    assert.deepStrictEqual(patternMatch("a", ""), booleanNull);
  });

  it("pattern-match grades over a 1,961-byte alternation, the longest literal pattern of the served AlphaTest items (§5.104.1)", () => {
    const word = "because";
    const letters = Array.from({ length: 26 }, (_, k) => String.fromCodePoint(0x61 + k));
    const edits = [
      ...Array.from(
        { length: word.length - 1 },
        (_, i) => `${word.slice(0, i)}${word[i + 1]}${word[i]}${word.slice(i + 2)}`,
      ),
      ...Array.from({ length: word.length }, (_, i) => `${word.slice(0, i)}${word.slice(i + 1)}`),
      ...Array.from({ length: word.length }, (_, i) =>
        letters.map((letter) => `${word.slice(0, i)}${letter}${word.slice(i + 1)}`),
      ).flat(),
      ...Array.from({ length: word.length + 1 }, (_, i) =>
        letters.map((letter) => `${word.slice(0, i)}${letter}${word.slice(i)}`),
      ).flat(),
    ].filter((edit, i, all) => edit !== word && all.indexOf(edit) === i);
    const fitted = edits.reduce((pattern, edit) =>
      pattern.length + edit.length + 1 <= 1959 ? `${pattern}|${edit}` : pattern,
    );
    const pattern = `${fitted}|${"z".repeat(1960 - fitted.length)}`;

    assert.strictEqual(pattern.length, 1961);
    assert.deepStrictEqual(
      patternMatch(pattern, "becuase"),
      single("boolean", true),
      "a transposition it lists",
    );
    assert.deepStrictEqual(
      patternMatch(pattern, "bxcause"),
      single("boolean", true),
      "a substitution it lists",
    );
    assert.deepStrictEqual(
      patternMatch(pattern, "because"),
      single("boolean", false),
      "the word itself, in no alternative",
    );
    assert.deepStrictEqual(
      patternMatch(pattern, "becuasebecuase"),
      single("boolean", false),
      "anchored at both ends",
    );
  });

  it("pattern-match reads a {NAME} pattern at run time, and gives NULL where it is no XML Schema pattern (reading `pattern-mask-braces`)", () => {
    assert.deepStrictEqual(named("digits", "2026"), single("boolean", true));
    assert.deepStrictEqual(named("broken", "a{"), booleanNull);
    assert.deepStrictEqual(named("missing", "a"), booleanNull);
  });

  it("pattern-match gives NULL for a {NAME} pattern past the matcher's bound, whose automaton nested overlapping counts multiply, however long the answer: QTI's outcome for a pattern that is none", () => {
    assert.deepStrictEqual(named("exhausting", "word ".repeat(1000)), booleanNull);
  });
});

describe("the strings family's attributes", () => {
  const context = testContext({ declared: { digits: { base: "string", cardinality: "single" } } });

  it("requires case-sensitive, defaults substring to false, and refuses a literal pattern outside Appendix F (§5.138.1, reading `pattern-mask-braces`)", () => {
    assert.isFalse(
      stringsOperators["string-match"].read(element("qti-string-match", {}, []), context, 0).ok,
    );
    assert.deepStrictEqual(
      stringsOperators["string-match"].read(
        element("qti-string-match", { "case-sensitive": "false" }, []),
        context,
        0,
      ),
      { ok: true, value: { caseSensitive: false, substring: false } },
    );
    assert.isFalse(
      stringsOperators.substring.read(element("qti-substring", {}, []), context, 0).ok,
    );
    assert.isFalse(
      stringsOperators["pattern-match"].read(
        element("qti-pattern-match", { pattern: "a{" }, []),
        context,
        0,
      ).ok,
    );
    const bounded = stringsOperators["pattern-match"].read(
      element("qti-pattern-match", { pattern: String.raw`((\S+\s+){1,50}){1,50}` }, []),
      context,
      0,
    );
    assert.isTrue(
      !bounded.ok && bounded.refusal.detail.includes("within the matcher's bound"),
      "a literal pattern past the matcher's bound is refused at compile, naming the bound",
    );

    const compiled = stringsOperators["pattern-match"].read(
      element("qti-pattern-match", { pattern: "[0-9]+" }, []),
      context,
      0,
    );
    assert.isTrue(
      compiled.ok &&
        compiled.value.pattern.kind === "literal" &&
        compiled.value.pattern.value instanceof WholeMatcher,
      "a literal pattern's matcher is built once, when the document is compiled, never at a grading",
    );

    assert.deepStrictEqual(
      stringsOperators["pattern-match"].read(
        element("qti-pattern-match", { pattern: "{digits}" }, []),
        context,
        0,
      ),
      {
        ok: true,
        value: {
          pattern: {
            kind: "variable",
            variable: ownVariable("digits", { base: "string", cardinality: "single" }),
          },
        },
      },
    );
  });

  it("reads a braced pattern as a reference only to a template or outcome variable of base type string and single cardinality, a member item's only where it is an outcome; any other variable's name, a response's among them, is literal text, refused as no Appendix F pattern (IM §9.3.4, reading `pattern-variable-kinds`)", () => {
    const roles: readonly VariableRole[] = [
      "built-in",
      "completion-status",
      "context",
      "outcome",
      "response",
      "template",
    ];
    const types = [
      { base: "string", cardinality: "single" },
      { base: "string", cardinality: "multiple" },
      { base: "identifier", cardinality: "single" },
      { base: "integer", cardinality: "single" },
    ] as const;
    const own = roles.flatMap((role) =>
      types.map((type) => ({
        referable:
          (role === "template" || role === "outcome") &&
          type.base === "string" &&
          type.cardinality === "single",
        variable: { identifier: "NAMED", role, scope: "own", type } satisfies VariableRef,
      })),
    );
    const member = roles.flatMap((role) =>
      types.map((type) => ({
        referable: role === "outcome" && type.base === "string" && type.cardinality === "single",
        variable: {
          item: "ITEM",
          occurrence: undefined,
          role,
          scope: "member",
          type,
          variable: "NAMED",
          weight: undefined,
        } satisfies VariableRef,
      })),
    );
    const cases = [...own, ...member];
    const misread = cases.flatMap(({ referable, variable }) => {
      const read = stringsOperators["pattern-match"].read(
        element("qti-pattern-match", { pattern: "{NAMED}" }, []),
        { ...context, variable: (identifier) => (identifier === "NAMED" ? variable : undefined) },
        0,
      );
      const asReference = read.ok && read.value.pattern.kind === "variable";
      const refused = !read.ok;

      return (referable ? asReference : refused)
        ? []
        : [
            `${variable.scope} ${variable.role} ${Formatter.format(variable.type)}: ${Formatter.format(read)}`,
          ];
    });

    assert.strictEqual(cases.length, 48, "six roles by four types, own and a member item's");
    assert.deepStrictEqual(misread, []);
  });
});
