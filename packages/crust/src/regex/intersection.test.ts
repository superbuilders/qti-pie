/**
 * The intersection of two languages of whole texts as one node (`regex/intersection.ts`), over
 * drawn pairs of nodes of no assertion over a small alphabet and drawn texts, random ones and words
 * of either language: the intersection holds a text exactly when both languages do, or is refused
 * only where the second's DFA passes its bound.
 *
 * Oracle: ECMAScript's RegExp test (`test/regex.ts` jsMatcher) of each language and of the
 * intersection printed in the engine's grammar (`regex/print.ts` printSource).
 *
 * Where one language strictly includes the other over the same alphabet (the first's alternation
 * with the second narrowed to the first's code points includes the first, and a drawn text the
 * first lacks shows it strictly), the intersection is the included node as it stands, the same
 * canonical IR, never a product of it read through the other.
 *
 * Every language's texts of an even length are its intersection with the texts of an even length,
 * whose DFA of two states moves on every code point, so one side is read through the other's and
 * each repetition's closure is drawn from both states, each side read through the other's and the
 * smaller reading kept; and its nonempty texts its intersection with the repetition of one or more,
 * whose accepting state loops on every code point, so a repetition read there is kept whole.
 *
 * Features: a text both hold, one only the first holds, one only the second holds, one neither
 * holds, an empty intersection, and an included side.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Formatter } from "effect";
import { charSet, intersection } from "#crust/regex/charset.ts";
import { alphabetOf, mapSets } from "#crust/regex/folds.ts";
import { intersect } from "#crust/regex/intersection.ts";
import { canonicalText, end, RegexBuilder, seq, set, start } from "#crust/regex/ir.ts";
import type { RegexNode } from "#crust/regex/ir.ts";
import { regexDfaMaxStates, regexDfaMaxWork } from "#crust/regex/limits.ts";
import { parsePattern } from "#crust/regex/parse.ts";
import { printSource } from "#crust/regex/print.ts";
import { unplanted } from "#crust/test/kills.ts";
import type { Kill } from "#crust/test/kills.ts";
import { jsMatcher } from "#crust/test/regex.ts";
import { stringsOver, wholeLanguageGen, wordOf } from "#crust/test/text-generators.ts";
import { caseHang } from "#crust/test/trees.ts";
import { codePoints, codePointsText } from "#crust/text.ts";

type IntersectionFeature =
  | "both hold"
  | "only the first holds"
  | "only the second holds"
  | "neither holds"
  | "an empty intersection"
  | "an included side";

/**
 * The alphabet a case draws its languages and texts over.
 */
const alphabet: Arr.NonEmptyReadonlyArray<number> = [0x61, 0x62, 0x63];

interface IntersectionCase {
  readonly left: RegexNode;
  readonly right: RegexNode;
  readonly texts: readonly string[];
}

const intersectionCaseGen: Gen<IntersectionCase> = (source) => {
  const left = source.draw(wholeLanguageGen(alphabet, 3));
  const right = source.draw(wholeLanguageGen(alphabet, 3));
  const words = [
    ...source.draw(array(wordOf(left), { max: 6, min: 3 })),
    ...source.draw(array(wordOf(right), { max: 6, min: 3 })),
  ];
  const texts = source.draw(array(stringsOver(element(alphabet), 6), { max: 10, min: 4 }));
  return { left, right, texts: [...texts, ...Arr.map(words, (word) => codePointsText(word))] };
};

/**
 * The node a pattern of no assertion reads as under the u flag: a kept case's languages, written
 * as the case prints them.
 */
const patternNode = (source: string): RegexNode => {
  const parsed = parsePattern(source, "u");
  assert(parsed.ok, `/${source}/u parses`);
  return parsed.value;
};

/**
 * A case as source a kept case can paste: each language as the pattern it prints as, which reads
 * back as the same canonical node, `never` for the empty language.
 */
const literal = ({ left, right, texts }: IntersectionCase): string => {
  const node = (n: RegexNode): string =>
    n.kind === "never" ? "never" : `patternNode(${JSON.stringify(printSource(n, (s) => s))})`;
  return `{ left: ${node(left)}, right: ${node(right)}, texts: ${JSON.stringify(texts)} }`;
};

/**
 * Whether a node holds a whole text, by ECMAScript's test of `^(?:node)$` printed in the engine's
 * grammar.
 */
const holds = (node: RegexNode): ((text: string) => boolean) => {
  const whole = seq([start, node, end]);
  return whole.kind === "never"
    ? () => false
    : jsMatcher(
        printSource(whole, (s) => s),
        "u",
      );
};

/**
 * The bound of the second language's DFA: the text analysis' own.
 */
/**
 * A pair in both orders, as given and swapped: intersection is commutative, so each law over a pair
 * is judged with its operands either way round.
 *
 * @param a - The first.
 * @param b - The second.
 * @returns The pair, then the pair swapped.
 */
const bothOrders = <A>(a: A, b: A): readonly (readonly [A, A])[] => [
  [a, b],
  [b, a],
];

/**
 * The languages over an alphabet that a text's length alone decides, each with the length rule
 * that decides it and its name: the texts of an even length, and those of one code point or more.
 *
 * @param any - Any one code point of the alphabet.
 * @returns The languages, each with its rule and name.
 */
const lengthLanguages = (
  any: RegexNode,
): readonly (readonly [RegexNode, (n: number) => boolean, string])[] => {
  const builder = new RegexBuilder();
  return [
    [builder.repeat(seq([any, any]), 0, "unbounded"), (n) => n % 2 === 0, "of an even length"],
    [builder.repeat(any, 1, "unbounded"), (n) => n > 0, "of one code point or more"],
  ];
};

const limits = Object.freeze({ maxStates: regexDfaMaxStates, maxWork: regexDfaMaxWork });

/**
 * The floor stream's cases: the witness budget the property stated before it was a Vitest suite,
 * with no steered phase, so the floor alone reaches every situation.
 */
const FLOOR = 100;

/**
 * The bugs the property must catch.
 */
const kills: readonly Kill[] = [
  {
    file: "packages/crust/src/regex/intersection.ts",
    original: "new Map([[from, builder.repeat(n.body, 0, more)]])",
    replacement: "new Map([[from, builder.repeat(n.body, 1, more)]])",
    why: "A repetition's rest kept whole at a state it loops at must run at least once: the words that stop at its least count are dropped.",
  },
  {
    file: "packages/crust/src/regex/intersection.ts",
    original: "  if (mineInTheirs || theirsInMine) {",
    replacement: "  if (false) {",
    why: "An included side is read through the other's DFA as a product: the intersection is the same language and no longer the included node.",
  },
  {
    file: "packages/crust/src/regex/intersection.ts",
    original: "    if (keepsWhere(n, state)) {",
    replacement: "    if (true) {",
    why: "Every subtree stays whole at every state, as if every code point kept the automaton where it is: the intersection is the first language.",
  },
  {
    file: "packages/crust/src/regex/intersection.ts",
    original: "(dfa.states[state]?.accept === true ? [words] : [])",
    replacement: "[words]",
    why: "The first language's words read to any state count, accepting or not: the intersection holds a text only the first holds.",
  },
  {
    file: "packages/crust/src/regex/intersection.ts",
    original: '  const returns = builder.repeat(cell(fromState, 0), 0, "unbounded");',
    replacement: '  const returns = builder.repeat(cell(fromState, 0), 1, "unbounded");',
    why: "An unbounded repetition's closure loses its empty word: a word that iterates it no time is dropped.",
  },
  {
    file: "packages/crust/src/regex/intersection.ts",
    original: "    ofThroughMine < ofThroughTheirs ||",
    replacement: "    false ||",
    why: "Each side is read through the DFA of fewer states whatever the reading's size: ((([ab]){2,}){2,}){2,}'s texts of an even length are 64,198 bytes of nested repetitions read through the two states, which ECMAScript's backtracking does not decide within the case's hang limit on an odd text, where the even texts read through its own DFA are 92 bytes.",
  },
];

describe("the intersection of two languages of whole texts", () => {
  it.effect("holds a text exactly when both do", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang,
          coverage: required<IntersectionFeature>(
            [
              "both hold",
              "only the first holds",
              "only the second holds",
              "neither holds",
              "an empty intersection",
              "an included side",
            ],
            { cases: 0, sense: notesOnly },
          ),
          draw: drawn(intersectionCaseGen),
          floor: FLOOR,
          kept: [
            {
              draws: "",
              note: "nested unbounded repetitions, ((([ab]){2,}){2,}){2,}, whose texts of an even length read through the two states are exponential in the nesting (kept 2026-11-21)",
              reaches: ["neither holds", "only the first holds", "only the second holds"],
              sketch: {
                left: patternNode("(?:(?:[ab]{2,}){2,}){2,}"),
                right: patternNode("(?:ac)*|[a-c]c|a"),
                texts: [
                  "cacc",
                  "໕裯a",
                  "caa",
                  "cbac",
                  "cb놤\u{108e9}a",
                  "ab\u{f2b5d}bcb",
                  "abbbaaaabbabbaabbbabbbaabbbaa",
                  "ababbbbbabbabaa",
                  "bbbbaaabbbbabaaaabbaaab",
                  "bbbbbabaababbbbabbbabaabaabbaaaabbbabaabaabab",
                  "aabbbabaaaaaaaabaaaaba",
                  "",
                  "",
                  "ac",
                ],
              },
            },
          ],
          literal,
          oracle: {
            kind: "second-implementation",
            name: "ECMAScript's RegExp test of each language and of the intersection",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "crust/regex/intersection",
        },
        (k, c) =>
          Effect.sync(() => {
            const met = intersect(k.left, k.right, limits);
            assert(met.ok, "a small pair's intersection is within the DFA's bound");
            if (met.value.kind === "never") {
              c.note("an empty intersection");
            }
            const ofLeft = holds(k.left);
            const ofRight = holds(k.right);
            const swapped = intersect(k.right, k.left, limits);
            assert(swapped.ok, "a small pair's intersection is within the DFA's bound");
            const ofBoth = holds(met.value);
            const ofSwapped = holds(swapped.value);
            for (const text of k.texts) {
              const l = ofLeft(text);
              const r = ofRight(text);
              c.note(
                l && r
                  ? "both hold"
                  : l
                    ? "only the first holds"
                    : r
                      ? "only the second holds"
                      : "neither holds",
              );
              assert.strictEqual(
                ofBoth(text),
                l && r,
                `${Formatter.format(text)}: the intersection`,
              );
              assert.strictEqual(
                ofSwapped(text),
                l && r,
                `${Formatter.format(text)}: the intersection, its sides swapped`,
              );
            }
            const any = set(
              charSet(Arr.map(alphabet, (cp): readonly [number, number] => [cp, cp])),
            );
            for (const [other, lengthHolds, what] of lengthLanguages(any)) {
              for (const [a, b] of bothOrders(k.left, other)) {
                const read = intersect(a, b, limits);
                assert(read.ok, "a small pair's intersection is within the DFA's bound");
                const ofRead = holds(read.value);
                for (const text of k.texts) {
                  assert.strictEqual(
                    ofRead(text),
                    ofLeft(text) && lengthHolds(codePoints(text).length),
                    `${Formatter.format(text)}: the first language's texts ${what}`,
                  );
                }
              }
            }
            const within = alphabetOf(k.left);
            const wider = new RegexBuilder().alt([
              k.left,
              mapSets(k.right, (s) => set(intersection(s, within))),
            ]);
            const ofWider = holds(wider);
            if (Arr.some(k.texts, (text) => ofWider(text) && !ofLeft(text))) {
              for (const [a, b] of bothOrders(k.left, wider)) {
                const kept = intersect(a, b, limits);
                assert(kept.ok, "a small pair's intersection is within the DFA's bound");
                assert.strictEqual(
                  canonicalText(kept.value),
                  canonicalText(k.left),
                  "the intersection of a language and one that strictly includes it is the included one as it stands",
                );
              }
              c.note("an included side");
            }
          }),
      ),
    ),
  );

  it("names, for each kill, an original its file holds exactly once", () => {
    assert.deepStrictEqual(unplanted(kills), []);
  });
});
