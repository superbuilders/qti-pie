/**
 * Tex-normal's linear computation against the pass-by-pass fixpoint it replaced
 * (`#processing/alpha/test/tex-normal-fixpoint.ts`, the SQL grader's port, each pass over the whole
 * text): the same text on every input. The draws are the texts FX-MISC's differential drew (up to
 * 14 pieces of TeX a child or a key writes, 300,000 cases, and up to 60 pieces, 40,000), the same
 * pieces with the junk whose deletion joins neighbours into new sites (`\lef` and `t`, half
 * commands, escapes, the synonyms), TeX built as a tree (fractions, roots with indices, text
 * commands, scripts, groups, sized brackets) and then mutated, and the adversarial runs the work
 * budget reads (a run of `\frac12`, nested fractions, vulgar fractions, white space, braces,
 * punctuation, backslashes, `\left` chains, text commands, roots) with pieces strewn through them.
 */
import { explore, drawn } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, element, int, map, oneOf, recursive, string } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { boundedShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { texNormal } from "#processing/alpha/operators/tex-normal.ts";
import { texNormalFixpoint } from "#processing/alpha/test/tex-normal-fixpoint.ts";
import { charsOf } from "#processing/alpha/text.ts";

/**
 * The pieces FX-MISC's differential drew texts from.
 */
const pieces = [
  "\\frac",
  "\\sqrt",
  "{",
  "}",
  "[",
  "]",
  "1",
  "2",
  "0",
  "3",
  " ",
  "  ",
  ",",
  ".",
  "/",
  "÷",
  "½",
  "¾",
  "x",
  "-",
  "+",
  "=",
  "\\le",
  "\\ge",
  "^",
  "_",
  "(",
  ")",
  "\\",
  "a",
  "\\left",
  "√",
  "²",
  "\\alpha",
  "<",
  "%",
  "!",
  "*",
  "\u{1F600}",
  "\u00a0",
  "\\,",
  "{}",
  "\\frac12",
  "1,000",
  "e.g.",
  "\n",
] as const;

/**
 * Pieces whose deletion or rewriting joins neighbours into a new site: halves of commands, the
 * synonyms every rule names, escapes and the punctuation T-8 strips.
 */
const junk = [
  "\\lef",
  "t",
  "ft",
  "\\pri",
  "me",
  "\\tex",
  "\\:",
  "\\!",
  "\\;",
  "\\ ",
  "~",
  "\u200b",
  "\\dfrac",
  "\\tfrac",
  "\\cdot",
  "\\times",
  "×",
  "·",
  "\\div",
  "\\geq",
  "\\geqslant",
  "\\leq",
  "\\neq",
  "\\lbrack",
  "\\rbrack",
  "−",
  "–",
  "=>",
  "=<",
  "\\gt",
  "\\lt",
  "≥",
  ">=",
  "≤",
  "<=",
  "≠",
  "!=",
  "π",
  "³",
  "\\circ",
  "^\\circ",
  "^{\\circ}",
  "\\degree",
  "º",
  "\\prime",
  "''",
  "'",
  "”",
  "’",
  "\\text",
  "\\mathrm",
  "\\mbox",
  "\\operatorname",
  "\\sqrt[",
  "\\right",
  "\\quad",
  "\\qquad",
  "$",
  "\\$",
  "\\%",
  "e.g.,",
  "(e.g.",
  ";",
  "⅓",
  "⅒",
  "\t",
  "\u3000",
  "b",
  "\\pi",
  "\\beta",
  "\\fraction",
  "\\sqrtx",
  "\\\\",
  "\\{",
  "\\}",
  "ac",
  "\\fr",
  "q",
  "rt",
  "\\s",
  "\\ne",
  "\\varepsilon",
  "α",
  "5",
  ":",
  "?",
  "#",
  "^{",
  "_{",
  "\\textrm",
  "e",
  "g",
] as const;

/**
 * Optional white space, as an argument or a piece may have before it.
 */
const space = element(["", " ", "  ", "\u00a0", "\n"]);

/**
 * TeX built as a tree, up to four levels deep: a sequence of pieces, fractions, roots with an
 * optional index, text commands, scripts, groups and sized brackets, each argument braced or one
 * token.
 */
const tree: Gen<string> = recursive(
  map(array(element([...pieces, ...junk]), { max: 4, min: 1 }), (each) => each.join("")),
  (inner) => {
    const argument = oneOf([
      map(
        array(oneOf([space, element(["1", "x", "\\alpha", "2", "\\pi", "a", "\\{", "½"])]), {
          max: 2,
          min: 1,
        }),
        (each) => each.join(""),
      ),
      map(inner, (each) => `{${each}}`),
    ]);
    const item = oneOf([
      map(array(argument, { max: 2, min: 2 }), ([a = "", b = ""]) => `\\frac${a}${b}`),
      map(array(argument, { max: 2, min: 2 }), ([a = "", b = ""]) => `\\dfrac${a}${b}`),
      map(array(inner, { max: 2, min: 1 }), ([body = "", index]) =>
        index === undefined ? `\\sqrt{${body}}` : `\\sqrt [${index}]${body}`,
      ),
      map(inner, (each) => `\\text {${each}}`),
      map(inner, (each) => `^{${each}}`),
      map(inner, (each) => `{${each}}`),
      map(inner, (each) => `\\left(${each}\\right)`),
      element([...pieces, ...junk]),
    ]);

    return map(array(item, { max: 4, min: 1 }), (each) => each.join(""));
  },
  4,
);

/**
 * Up to four edits of a text, each its kind (a character removed, or one of the text's characters
 * repeated at a place) and two places, read modulo the text's length.
 */
const edits = array(array(int(0, 1_000_000), { max: 3, min: 3 }), { max: 4, min: 0 });

/**
 * A tree with edits applied, so its braces and commands are broken as a child breaks them.
 */
const brokenTree: Gen<string> = (source) => {
  const chars = [...charsOf(tree(source))];
  for (const [kind = 0, at = 0, from = 0] of edits(source)) {
    if (chars.length === 0) {
      break;
    }

    if (kind % 2 === 0) {
      chars.splice(at % chars.length, 1);
    } else {
      chars.splice(at % chars.length, 0, chars[from % chars.length] ?? "");
    }
  }

  return chars.join("");
};

/**
 * The adversarial runs the work budget reads, each of `count` repetitions.
 */
const runs: readonly ((count: number) => string)[] = [
  (count) => "\\frac12".repeat(count),
  (count) => "\\frac{1}{2}+".repeat(count),
  (count) => `${"\\frac{".repeat(count)}1${"}{2}".repeat(count)}`,
  (count) => `${"\\frac{1}{".repeat(count)}2${"}".repeat(count)}`,
  (count) => "½".repeat(count),
  (count) => "1½ ".repeat(count),
  (count) => `${"{".repeat(count)}${"}".repeat(count)}`,
  (count) => `x${".".repeat(count)}`,
  (count) => `${"=".repeat(count)}x`,
  (count) => `${"\\".repeat(count)}x`,
  (count) => `${"\\lef".repeat(count)}\\left ${"t ".repeat(count)}`,
  (count) => `${"\\text{".repeat(count)}x${"}".repeat(count)}`,
  (count) => `\\text{${"\\frac12".repeat(count)}{x}}`,
  (count) => "\\sqrt12".repeat(count),
  (count) => "\\sqrt[3]2".repeat(count),
  (count) => "x^{2}".repeat(count),
  (count) => `${"e.g.".repeat(count)}1`,
  (count) => `${"(e.g.".repeat(count)}1${")".repeat(count)}`,
  (count) => `${"1 ".repeat(count)}\\frac12`,
  (count) => "\\prime".repeat(count),
  (count) => "'".repeat(count),
  (count) => `\\alpha${"\\,".repeat(count)}x`,
  (count) => `${"\\sqrt[".repeat(count)}x`,
  (count) => `\\fr${"\\frac{}{}".repeat(count)}ac12`,
  (count) => `${"\\^{".repeat(count)}${"}".repeat(count)}{x}`,
  (count) => `${"\\".repeat(count)}{x}`,
  (count) => `\\frac{\\\\${"}".repeat(count)}{x}`,
];

/**
 * An adversarial run of up to 25 repetitions with up to four pieces strewn through it.
 */
const strewn: Gen<string> = (source) => {
  const run = int(0, runs.length - 1)(source);
  const count = int(1, 25)(source);
  const chars = [...charsOf(runs[run]?.(count) ?? "")];
  const extra = array(
    element([
      "{",
      "}",
      "\\",
      " ",
      "1",
      "x",
      "\\frac",
      "^",
      "=",
      ".",
      "½",
      "\\left",
      "\\text{",
      "[",
      "]",
      "\\sqrt",
      "e.g.",
      "(",
      ")",
      ",",
      "-",
    ]),
    { max: 4, min: 0 },
  )(source);
  for (const piece of extra) {
    chars.splice(int(0, chars.length)(source), 0, piece);
  }

  return chars.join("");
};

/**
 * Check that tex-normal and the fixpoint agree over a draw.
 *
 * @param ctx - The test's context.
 * @param suite - The suite's name.
 * @param texts - The draw.
 * @param floor - The floor stream's cases.
 * @returns The search.
 */
const agrees = (
  ctx: Parameters<typeof searched>[0],
  suite: string,
  texts: Gen<string>,
  floor: number,
) =>
  Effect.asVoid(
    searched(
      ctx,
      explore(
        {
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          draw: drawn(texts),
          floor,
          kept: [],
          literal: (text) => JSON.stringify(text),
          oracle: {
            kind: "second-implementation",
            name: "the pass-by-pass fixpoint of the SQL grader's port (test/tex-normal-fixpoint.ts)",
          },
          shrink: boundedShrink(256),
          steerEvery: 16,
          suite,
        },
        (text) =>
          Effect.sync(() => {
            assert.strictEqual(texNormal(text), texNormalFixpoint(text), JSON.stringify(text));
          }),
      ),
    ),
  );

describe("tex-normal", () => {
  it.effect("agrees with the fixpoint on texts of up to 14 pieces", (ctx) =>
    agrees(
      ctx,
      "processing/alpha/tex-normal-short",
      string(element(pieces), { max: 14, min: 1 }),
      300_000,
    ),
  );

  it.effect("agrees with the fixpoint on texts of up to 60 pieces", (ctx) =>
    agrees(
      ctx,
      "processing/alpha/tex-normal-long",
      string(element(pieces), { max: 60, min: 1 }),
      40_000,
    ),
  );

  it.effect("agrees with the fixpoint on texts strewn with junk", (ctx) =>
    agrees(
      ctx,
      "processing/alpha/tex-normal-junk",
      string(element([...pieces, ...junk]), { max: 40, min: 1 }),
      50_000,
    ),
  );

  it.effect("agrees with the fixpoint on TeX trees, broken", (ctx) =>
    agrees(ctx, "processing/alpha/tex-normal-trees", brokenTree, 50_000),
  );

  it.effect("agrees with the fixpoint on adversarial runs", (ctx) =>
    agrees(ctx, "processing/alpha/tex-normal-runs", strewn, 30_000),
  );
});
