/**
 * A repetition whose counts pass 255, as a builder or a source makes one (a facet's lengths,
 * `regex/words.ts`, or a count in braces), printed in the engine's grammar and as an ARE
 * (`regex/print.ts` quantified): the engine's grammar reads any count, so its source spells the
 * repetition, and the ARE prints as pieces whose every count is at most PostgreSQL's RE_DUP_MAX
 * (`regex/print.ts` areMaxRepeat); each, read back, holds exactly the texts of the repetition's
 * counts.
 *
 * Oracle: the engine's parse of the printed source and of the ARE read back into the engine's
 * grammar (`test/regex.ts` areSource), membership by `regex/match.ts` Matcher, against the counts
 * restated over the text's length.
 *
 * A repetition whose least count passes its most is the empty language, whatever its most, 0 among
 * them.
 *
 * Features: a least count past 255, a greatest past it, an unbounded greatest, counts within it,
 * and counts crossed.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { boolean, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Formatter, String as Str } from "effect";
import { charSet } from "#crust/regex/charset.ts";
import { end, RegexBuilder, seq, set, start } from "#crust/regex/ir.ts";
import type { RegexNode } from "#crust/regex/ir.ts";
import { Matcher } from "#crust/regex/match.ts";
import { buildNfa } from "#crust/regex/nfa.ts";
import { parsePattern } from "#crust/regex/parse.ts";
import { areMaxRepeat, printSource, toAre } from "#crust/regex/print.ts";
import { unplanted } from "#crust/test/kills.ts";
import type { Kill } from "#crust/test/kills.ts";
import { areSource } from "#crust/test/regex.ts";
import { caseHang } from "#crust/test/trees.ts";

type CountsFeature =
  | "a least count past 255"
  | "a greatest count past 255"
  | "an unbounded greatest"
  | "counts within 255"
  | "counts crossed";

interface CountsCase {
  readonly max: number | "unbounded";
  readonly min: number;
}

const countsCaseGen: Gen<CountsCase> = (source) => {
  const min = source.draw(int(0, 700));
  const max = source.draw(boolean) ? "unbounded" : min + source.draw(int(0, 700));
  return { max, min };
};

/**
 * Every count a braced quantifier of a text states.
 */
const countsOf = (text: string): readonly number[] =>
  Arr.flatMap(Str.split(text, "{"), (part, at) =>
    at === 0
      ? []
      : Arr.map(Str.split(Str.split(part, "}")[0], ","), (n) => (n === "" ? 0 : Number(n))),
  );

/**
 * The floor stream's cases: the witness budget the property stated before it was a Vitest suite,
 * with no steered phase, so the floor alone reaches every situation.
 */
const FLOOR = 50;

/**
 * The lengths a repetition's matcher is judged at: none, and each length beside its least count and
 * beside the top it reaches (its greatest count, or its least where it is unbounded), the places a
 * count printed one off would move; a negative one is dropped.
 *
 * @param k - The counts.
 * @returns The lengths, each at least 0.
 */
const lengthsAround = (k: CountsCase): readonly number[] => {
  const top = (k.max === "unbounded" ? k.min : k.max) + 2;
  return Arr.filter(
    [0, k.min - 1, k.min, k.min + 1, top - 2, top - 1, top],
    (length) => length >= 0,
  );
};

/**
 * The two sources a node's counts are read back from: the engine's own print and the ARE read back.
 *
 * @param node - The node.
 * @param readBack - The ARE, read back into the engine's grammar.
 * @returns The sources.
 */
const sourcesOf = (node: RegexNode, readBack: string): readonly string[] => [
  printSource(node, (s) => s),
  readBack,
];

/**
 * The bugs the property must catch.
 */
const kills: readonly Kill[] = [
  {
    file: "packages/crust/src/regex/ir.ts",
    original: '    if (max !== "unbounded" && max < min) {\n      return never;\n    }\n',
    replacement: "",
    why: "A repetition of crossed counts whose most is 0 is the empty string: a facet's minLength 1 and maxLength 0 admit the empty text.",
  },
  {
    file: "packages/crust/src/regex/print.ts",
    original: "  intervals: printableIntervals,\n  mostCount: areMaxRepeat,",
    replacement: '  intervals: printableIntervals,\n  mostCount: "unbounded",',
    why: "The ARE prints a count past 255 in braces, which PostgreSQL's regex compiler refuses.",
  },
  {
    file: "packages/crust/src/regex/print.ts",
    original: "    least -= most;\n",
    replacement: "    least -= most + 1;\n",
    why: "A least count past 255 loses one copy for each piece of 255 the ARE spells: read back, a text of the least length is refused.",
  },
];

describe("a repetition past 255", () => {
  it.effect(
    "prints as it stands in the engine's grammar and as pieces of at most 255 in the ARE, each read back as its counts",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<CountsFeature>(
              [
                "a least count past 255",
                "a greatest count past 255",
                "an unbounded greatest",
                "counts within 255",
                "counts crossed",
              ],
              { cases: 0, sense: notesOnly },
            ),
            draw: drawn(countsCaseGen),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "the engine's parse of the printed source and of the ARE read back, matched over texts of the counts' lengths, against the counts",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/regex/print-counts",
          },
          (k, c) =>
            Effect.sync(() => {
              const crossed = new RegexBuilder().repeat(
                set(charSet([[0x61, 0x61]])),
                k.min + 1,
                Math.min(k.min, k.max === "unbounded" ? k.min : k.max),
              );
              assert.strictEqual(
                crossed.kind,
                "never",
                "a repetition whose least count passes its most is the empty language",
              );
              c.note("counts crossed");
              c.note(k.min > areMaxRepeat ? "a least count past 255" : "counts within 255");
              c.note(
                k.max === "unbounded"
                  ? "an unbounded greatest"
                  : k.max > areMaxRepeat
                    ? "a greatest count past 255"
                    : "counts within 255",
              );
              const node = seq([
                start,
                new RegexBuilder().repeat(set(charSet([[0x61, 0x61]])), k.min, k.max),
                end,
              ]);
              assert.isTrue(node.kind !== "never", "a repetition of a code point holds a text");
              const are = toAre(node);
              for (const count of countsOf(are)) {
                assert.isTrue(count <= areMaxRepeat, `${are}: a count of at most ${areMaxRepeat}`);
              }
              const readBack = areSource(are);
              assert(readBack !== undefined, `${are} reads back into the engine's grammar`);
              for (const source of sourcesOf(node, readBack)) {
                const parsed = parsePattern(source, "u");
                assert(parsed.ok, `${source} parses`);
                const matcher = Matcher.of(buildNfa(parsed.value));
                for (const length of lengthsAround(k)) {
                  const held = length >= k.min && (k.max === "unbounded" || length <= k.max);
                  assert.strictEqual(
                    matcher.matches(Str.repeat(length)("a")),
                    held,
                    `${source}: a text of ${length} code points`,
                  );
                }
              }
            }),
        ),
      ),
  );

  it("names, for each kill, an original its file holds exactly once", () => {
    assert.deepStrictEqual(unplanted(kills), []);
  });
});
