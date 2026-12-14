/**
 * The regex IR's folds (`regex/folds.ts`, `regex/ir.ts` RegexBuilder.firstIn), over admitted
 * patterns of each family's alphabet, each read as a whole text, `^(?:pattern)$`, with a drawn set
 * of code points and drawn texts:
 *
 * - FirstIn narrows the pattern to exactly its nonempty texts whose first code point lies in the set,
 *   and lastIn to those whose last does.
 * - Reversed holds exactly the pattern's texts read backwards.
 * - AlphabetOf holds every code point of every text the pattern holds.
 * - MapSets, each set narrowed to the drawn set, holds exactly the pattern's texts whose every code
 *   point lies in it.
 *
 * Oracle: ECMAScript's RegExp test (`test/regex.ts` jsMatcher) of the pattern as written and of
 * each fold printed in the engine's grammar (`regex/print.ts` printSource), against the definitions
 * restated over the text's code points.
 *
 * - FirstIn of a node every match of which consumes, over the node's own alphabet, is the node
 *   itself, as it stands.
 *
 * Features: a text held and refused by each fold; a fold that keeps every text and one that keeps
 * none; a node its own firstIn.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { array, boolean, element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Formatter } from "effect";
import { charSet, has, intersection } from "#crust/regex/charset.ts";
import { alphabetOf, lastIn, mapSets, reversed } from "#crust/regex/folds.ts";
import { end, RegexBuilder, seq, set, start } from "#crust/regex/ir.ts";
import type { RegexNode } from "#crust/regex/ir.ts";
import { parsePattern } from "#crust/regex/parse.ts";
import { printSource } from "#crust/regex/print.ts";
import { unplanted } from "#crust/test/kills.ts";
import type { Kill } from "#crust/test/kills.ts";
import { jsMatcher } from "#crust/test/regex.ts";
import { admittedPatternOver, families, stringsOver } from "#crust/test/text-generators.ts";
import { caseHang } from "#crust/test/trees.ts";
import { codePoints, codePointsText } from "#crust/text.ts";

type FoldFeature =
  | "firstIn held"
  | "firstIn refused"
  | "lastIn held"
  | "lastIn refused"
  | "reversed held"
  | "mapSets held"
  | "mapSets refused"
  | "a fold of no text"
  | "a node its own firstIn";

interface FoldCase {
  readonly pattern: string;
  readonly texts: readonly string[];
  readonly within: readonly number[];
}

/**
 * An admitted pattern over a family's alphabet, a subset of that alphabet, and texts over it.
 */
const foldCaseGen: Gen<FoldCase> = (source) => {
  const { alphabet } = source.draw(element(families));
  const pattern = source.draw(admittedPatternOver(alphabet));
  const within = Arr.filter(alphabet, () => source.draw(boolean));
  const texts = source.draw(array(stringsOver(element(alphabet), 6), { max: 12, min: 4 }));
  const last = source.draw(stringsOver(element(alphabet), source.draw(int(1, 3))));
  return { pattern, texts: [...texts, last], within };
};

/**
 * Whether a node holds a whole text, by ECMAScript's test of the node printed in the engine's
 * grammar.
 */
const holds = (node: RegexNode): ((text: string) => boolean) =>
  node.kind === "never"
    ? () => false
    : jsMatcher(
        printSource(node, (s) => s),
        "u",
      );

/**
 * The whole-text reading of a node: `^(?:node)$`.
 */
const whole = (node: RegexNode): RegexNode => seq([start, node, end]);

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
    file: "packages/crust/src/regex/ir.ts",
    original:
      '        this.zeroPart(n).kind === "never" &&\n        size(intersection(firsts, within)) === size(firsts)',
    replacement: "        false &&\n        size(intersection(firsts, within)) === size(firsts)",
    why: "firstIn rebuilds a node it narrows nothing of: the node is no longer itself, and every collapse and token fold over it grows.",
  },
  {
    file: "packages/crust/src/regex/ir.ts",
    original: "          const kept = intersection(n.set, within);",
    replacement: "          const kept = n.set;",
    why: "firstIn keeps a set whole: a text whose first code point lies outside the set is kept.",
  },
  {
    file: "packages/crust/src/regex/folds.ts",
    original: "        return seq(n.items.map((item) => of(item)).toReversed());",
    replacement: "        return seq(n.items.map((item) => of(item)));",
    why: "reversed keeps a sequence's order: a text of two parts reads backwards as the parts in their own order, and lastIn narrows the first code point.",
  },
  {
    file: "packages/crust/src/regex/folds.ts",
    original: '      case "start":\n        return end;\n      case "end":\n        return start;',
    replacement:
      '      case "start":\n        return start;\n      case "end":\n        return end;',
    why: "reversed keeps each assertion where it stands, so a whole text's mirror is anchored at no end it reads.",
  },
  {
    file: "packages/crust/src/regex/folds.ts",
    original:
      '      case "repeat":\n        return of(n.body);\n      case "empty":\n      case "start":\n      case "end":\n      case "never":\n        return [];',
    replacement:
      '      case "repeat":\n        return [];\n      case "empty":\n      case "start":\n      case "end":\n      case "never":\n        return [];',
    why: "alphabetOf drops a repetition's code points.",
  },
  {
    file: "packages/crust/src/regex/folds.ts",
    original: '      case "set":\n        return map(n.set);',
    replacement: '      case "set":\n        return n;',
    why: "mapSets leaves a set unmapped, so a text of a code point outside the drawn set is kept.",
  },
];

describe("the regex IR's folds", () => {
  it.effect(
    "narrow, reverse and map a pattern exactly as their definitions read its texts",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<FoldFeature>(
              [
                "firstIn held",
                "firstIn refused",
                "lastIn held",
                "lastIn refused",
                "reversed held",
                "mapSets held",
                "mapSets refused",
                "a fold of no text",
                "a node its own firstIn",
              ],
              { cases: 0, sense: notesOnly },
            ),
            draw: drawn(foldCaseGen),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "ECMAScript's RegExp test of the pattern and of each fold, against each fold's definition over the text's code points",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/regex/folds",
          },
          (k, c) =>
            Effect.sync(() => {
              const parsed = parsePattern(k.pattern, "u");
              assert(parsed.ok, `/${k.pattern}/u parses`);
              const node = whole(parsed.value);
              const within = charSet(
                Arr.map(k.within, (cp): readonly [number, number] => [cp, cp]),
              );
              const builder = new RegexBuilder();
              const first = builder.firstIn(node, within);
              const last = lastIn(node, within);
              const mirror = reversed(node);
              const narrowed = mapSets(node, (s) => set(intersection(s, within)));
              const alphabet = alphabetOf(node);
              if (builder.zeroPart(node).kind === "never") {
                assert.strictEqual(
                  builder.firstIn(node, alphabet),
                  node,
                  `/${k.pattern}/u: a node every match of which consumes is its own firstIn over its alphabet`,
                );
                c.note("a node its own firstIn");
              }
              if (first.kind === "never" || last.kind === "never" || narrowed.kind === "never") {
                c.note("a fold of no text");
              }
              const original = holds(node);
              const ofFirst = holds(first);
              const ofLast = holds(last);
              const ofMirror = holds(mirror);
              const ofNarrowed = holds(narrowed);
              for (const text of k.texts) {
                const points = codePoints(text);
                const shown = `/${k.pattern}/u over ${Formatter.format(text)}, within ${Formatter.format(k.within)}`;
                const member = original(text);
                const head = points[0];
                const tail = points.at(-1);
                const firstHeld = member && head !== undefined && has(within, head);
                assert.strictEqual(ofFirst(text), firstHeld, `${shown}: firstIn`);
                c.note(firstHeld ? "firstIn held" : "firstIn refused");
                const lastHeld = member && tail !== undefined && has(within, tail);
                assert.strictEqual(ofLast(text), lastHeld, `${shown}: lastIn`);
                c.note(lastHeld ? "lastIn held" : "lastIn refused");
                assert.strictEqual(
                  ofMirror(codePointsText(Arr.reverse(points))),
                  member,
                  `${shown}: reversed`,
                );
                if (member) {
                  c.note("reversed held");
                  for (const cp of points) {
                    assert.isTrue(has(alphabet, cp), `${shown}: alphabetOf holds ${cp}`);
                  }
                }
                const mapped = member && Arr.every(points, (cp) => has(within, cp));
                assert.strictEqual(ofNarrowed(text), mapped, `${shown}: mapSets`);
                c.note(mapped ? "mapSets held" : "mapSets refused");
              }
            }),
        ),
      ),
  );

  it("names, for each kill, an original its file holds exactly once", () => {
    assert.deepStrictEqual(unplanted(kills), []);
  });
});
