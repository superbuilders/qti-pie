/**
 * `tokenize`'s separators against V8's own regular expressions, a second implementation that shares
 * nothing with the program `tokenize` reads (a backtracking matcher, ECMAScript's leftmost and
 * first-alternative semantics, which are F&O 3.1's), on patterns over three letters drawn from
 * Appendix F's grammar (groups, branches, every quantifier); and its work, counted in state visits,
 * held to `3(n + 1)m + n` for a text of `n` code points and a program of `m` states, on those
 * patterns and on the pattern and text that took a backtracking matcher seconds.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { constant, element, int, string, weighted } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Duration, Effect } from "effect";
import { programBound, separatorOf, tokenized } from "#processing/alpha/operators/tokenize.ts";
import type { Separator } from "#processing/alpha/operators/tokenize.ts";

/**
 * The visits a text's reading may cost: `3(n + 1)m + n`.
 *
 * @param text - The text.
 * @param separator - The separator.
 * @returns The bound.
 */
const visitBound = (text: string, separator: Separator): number => {
  const n = Array.from(text).length;

  return 3 * (n + 1) * separator.kinds.length + n;
};

/**
 * A quantifier as Appendix F writes one, or none, three times in ten.
 */
const quantifierOf: Gen<string> = weighted([
  [3, constant("")],
  [7, element(["?", "*", "+", "{2}", "{0,2}", "{1,3}", "{2,}"] as const)],
]);

/**
 * A pattern of Appendix F over `a`, `b` and `c`: branches of pieces, a piece an atom (a letter, an
 * escaped metacharacter, a class, a class escape or a group) and a quantifier. Its texts hold the
 * escaped characters, a space and a digit, which `\s` and `\d` read alike in both languages.
 *
 * @param depth - How many groups may still nest.
 * @returns The pattern.
 */
const patternOf =
  (depth: number): Gen<string> =>
  (source) =>
    Array.from({ length: int(1, 2)(source) }, () =>
      Array.from({ length: int(1, 3)(source) }, () => {
        const pick = int(0, depth > 0 ? 5 : 3)(source);
        const atom =
          pick === 4 || pick === 5
            ? `(${patternOf(depth - 1)(source)})`
            : pick === 3
              ? element(["[ab]", "[^a]", ".", "[a-c]", "[^\\s]", "\\s", "\\d"] as const)(source)
              : element(["a", "b", "c", "\\(", "\\.", "\\|", "\\{", "\\*"] as const)(source);

        return `${atom}${quantifierOf(source)}`;
      }).join(""),
    ).join("|");

/**
 * A text over the pattern's letters.
 */
const textOf: Gen<string> = string(
  element(["a", "b", "c", "(", ".", "|", "{", "*", " ", "1"] as const),
  { max: 14, min: 0 },
);

/**
 * The pieces V8 finds between a pattern's matches: every match, left to right, as `matchAll` reads
 * them. Its groups capture, which moves no match.
 *
 * @param text - The text.
 * @param pattern - The pattern, which is also an ECMAScript pattern.
 * @returns The pieces.
 */
const v8Pieces = (text: string, pattern: string): readonly string[] => {
  const pieces: string[] = [];
  let at = 0;
  for (const match of text.matchAll(regex.as(pattern, "gu"))) {
    pieces.push(text.slice(at, match.index));
    at = match.index + match[0].length;
  }
  pieces.push(text.slice(at));

  return pieces;
};

describe("tokenize's separators", () => {
  it.effect("split where V8's backtracking matcher splits, within 3(n + 1)m + n visits", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          draw: drawn((source) => [patternOf(2)(source), textOf(source)] as const),
          floor: 2000,
          kept: [],
          literal: (row) => JSON.stringify(row),
          oracle: {
            kind: "second-implementation",
            name: "V8's backtracking RegExp, ECMAScript's leftmost first-alternative matching",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "processing/alpha/tokenize/v8",
        },
        ([pattern, text]) =>
          Effect.sync(() => {
            const separator = separatorOf(pattern);
            if (separator === undefined) {
              return;
            }

            const { pieces, visits } = tokenized(text, separator);
            assert.deepStrictEqual(
              pieces,
              v8Pieces(text, pattern),
              JSON.stringify([pattern, text]),
            );
            assert.isAtMost(visits, visitBound(text, separator), pattern);
          }),
      ),
    ),
  );

  it.effect(
    "read `a…ac` against `(a+)+b`, which took a backtracking matcher seconds, in visits linear in it",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            draw: drawn(int(1, 50_000)),
            floor: 40,
            kept: [],
            literal: (n) => String(n),
            oracle: { kind: "specification", name: "F&O 3.1 fn:tokenize: no b, so no separator" },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/alpha/tokenize/redos",
          },
          (n) =>
            Effect.sync(() => {
              const separator = separatorOf("(a+)+b") ?? assert.fail("(a+)+b");
              const text = `${"a".repeat(n)}c`;
              const { pieces, visits } = tokenized(text, separator);
              assert.deepStrictEqual(pieces, [text]);
              assert.isAtMost(visits, visitBound(text, separator));
            }),
        ),
      ),
  );

  it("admit a repetition of a body that matches nothing only where its count is fixed", () => {
    assert.isUndefined(separatorOf("b(a?)*"));
    assert.isUndefined(separatorOf("b(a*){0,2}"));
    assert.isUndefined(separatorOf("b(|a)?"));
    assert.isDefined(separatorOf("b(a?){2}"));
    assert.isDefined(separatorOf("(a+)+b"));
  });

  it("refuse a program past its bound, its counts never expanded", () => {
    assert.isUndefined(separatorOf("a{1,2147483648}"));
    assert.isUndefined(separatorOf(`(a{${String(programBound)}}){2}`));
    assert.isDefined(separatorOf(`a{${String(programBound - 1)}}`));
  });
});
