/**
 * XML Schema's whiteSpace facets read backwards over the regex IR (`regex/preimage.ts`), over drawn
 * languages of whole texts, nodes of no assertion built from sets of an alphabet with the space and
 * the breaks, and drawn texts over that alphabet:
 *
 * - ReplacePreimage holds exactly the texts whose `replace`d form the language holds.
 * - CollapsePreimage holds exactly the texts whose `collapse`d form the language holds, or is refused
 *   where merging two spaces may leave the language, a refusal its proof never gives where every
 *   two spaces a word holds merge.
 * - TokenOf holds exactly the language's nonempty texts of no whitespace.
 *
 * Oracle: ECMAScript's RegExp test (`test/regex.ts` jsMatcher) of the language and of each
 * pre-image printed in the engine's grammar (`regex/print.ts` printSource), against crust's own
 * `replaced` and `collapsed` of each text (`text.ts`), XML Schema's definitions by code points.
 *
 * Features: a text held and refused by each pre-image; a collapse refused; a language whose words
 * begin or end with a space and one whose words hold two together.
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Formatter } from "effect";
import { end, seq, start } from "#crust/regex/ir.ts";
import type { RegexNode } from "#crust/regex/ir.ts";
import { collapsePreimage, replacePreimage, tokenOf } from "#crust/regex/preimage.ts";
import { printSource } from "#crust/regex/print.ts";
import { unplanted } from "#crust/test/kills.ts";
import type { Kill } from "#crust/test/kills.ts";
import { jsMatcher } from "#crust/test/regex.ts";
import { stringsOver, wholeLanguageGen, wordOf } from "#crust/test/text-generators.ts";
import { caseHang } from "#crust/test/trees.ts";
import { codePoints, codePointsText, collapsed, replaced, xmlWhitespace } from "#crust/text.ts";

type PreimageFeature =
  | "replace held"
  | "replace refused"
  | "collapse held"
  | "collapse refused"
  | "collapse unmerged"
  | "a run of whitespace read as one space"
  | "token held"
  | "token refused";

/**
 * The alphabet a case draws its sets and texts from: two letters, the space and the three breaks.
 */
const alphabet: Arr.NonEmptyReadonlyArray<number> = [0x61, 0x62, 0x20, 0x09, 0x0a, 0x0d];

interface PreimageCase {
  readonly node: RegexNode;
  readonly texts: readonly string[];
}

/**
 * A text with each of its spaces written as a run of one to four whitespace code points, as a value
 * may be written.
 */
const spacesWritten =
  (text: string): Gen<string> =>
  (source) =>
    codePointsText(
      Arr.flatMap(codePoints(text), (cp) =>
        cp === 0x20
          ? source.draw(array(element([0x20, 0x09, 0x0a, 0x0d]), { max: 4, min: 1 }))
          : [cp],
      ),
    );

const preimageCaseGen: Gen<PreimageCase> = (source) => {
  const node = source.draw(wholeLanguageGen(alphabet, 3));
  const texts = source.draw(array(stringsOver(element(alphabet), 6), { max: 16, min: 6 }));
  const members = source.draw(array(wordOf(node), { max: 8, min: 4 }));
  return {
    node,
    texts: [
      ...texts,
      ...Arr.map(members, (member) => source.draw(spacesWritten(codePointsText(member)))),
    ],
  };
};

/**
 * A run of two or more whitespace code points between two that are not whitespace.
 */
const innerRun = regex("\\S[\\t\\n\\r ]{2,}\\S", "u");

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
 * The floor stream's cases: the witness budget the property stated before it was a Vitest suite,
 * with no steered phase, so the floor alone reaches every situation.
 */
const FLOOR = 150;

/**
 * The bugs the property must catch.
 */
const kills: readonly Kill[] = [
  {
    file: "packages/crust/src/regex/preimage.ts",
    original: "    set(has(s, space) ? union([s, breaks]) : intersection(s, complement(breaks))),",
    replacement: "    set(union([s, breaks])),",
    why: "replace's pre-image lets a break stand where the language holds no space, so a text whose replaced form the language refuses is held.",
  },
  {
    file: "packages/crust/src/regex/preimage.ts",
    original: "  const bare = mapSets(node, (s) => set(intersection(s, complement(whitespace))));",
    replacement: "  const bare = mapSets(node, (s) => set(s));",
    why: "A list item's tokens keep whitespace, so a word that holds a space is a token.",
  },
  {
    file: "packages/crust/src/regex/preimage.ts",
    original: "  from.space &&\n  to.space &&",
    replacement: "  false &&\n  to.space &&",
    why: "mergeSafe proves every two spaces merge, so a language whose words hold two spaces that do not merge gets a pre-image that holds texts its collapse leaves outside the language.",
  },
  {
    file: "packages/crust/src/regex/preimage.ts",
    original: "  const core = builder.firstIn(lastIn(runs, solid), solid);",
    replacement: "  const core = runs;",
    why: "collapse's pre-image keeps a core that begins or ends with whitespace, which no collapsed text holds at an edge, so a text the collapse trims out of the language is held.",
  },
];

describe("the whiteSpace pre-images of a language", () => {
  it.effect("hold exactly the texts their facet sends into it", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang,
          coverage: required<PreimageFeature>(
            [
              "replace held",
              "replace refused",
              "collapse held",
              "collapse refused",
              "collapse unmerged",
              "a run of whitespace read as one space",
              "token held",
              "token refused",
            ],
            { cases: 0, sense: notesOnly },
          ),
          draw: drawn(preimageCaseGen),
          floor: FLOOR,
          kept: [],
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "ECMAScript's RegExp test of the language and of each pre-image, against crust's replaced and collapsed of each text",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "crust/regex/preimage",
        },
        (k, c) =>
          Effect.sync(() => {
            const language = holds(k.node);
            const ofReplace = holds(replacePreimage(k.node));
            const ofToken = holds(tokenOf(k.node));
            const collapse = collapsePreimage(k.node);
            if (!collapse.ok) {
              assert.strictEqual(
                collapse.error.kind,
                "unmerged",
                "a node of no assertion is refused only unmerged",
              );
              c.note("collapse unmerged");
            }
            const ofCollapse = collapse.ok ? holds(collapse.value) : undefined;
            const wholeNode = seq([start, k.node, end]);
            const written =
              wholeNode.kind === "never" ? "the empty language" : printSource(wholeNode, (s) => s);
            for (const text of k.texts) {
              const shown = `${Formatter.format(written)} over ${Formatter.format(text)}`;
              const replacedHeld = language(replaced(text));
              assert.strictEqual(ofReplace(text), replacedHeld, `${shown}: replacePreimage`);
              c.note(replacedHeld ? "replace held" : "replace refused");
              const tokenHeld =
                language(text) &&
                text.length > 0 &&
                Arr.every(codePoints(text), (cp) => !xmlWhitespace.has(cp));
              assert.strictEqual(ofToken(text), tokenHeld, `${shown}: tokenOf`);
              c.note(tokenHeld ? "token held" : "token refused");
              if (ofCollapse === undefined) {
                continue;
              }
              const collapsedHeld = language(collapsed(text));
              assert.strictEqual(ofCollapse(text), collapsedHeld, `${shown}: collapsePreimage`);
              c.note(collapsedHeld ? "collapse held" : "collapse refused");
              if (collapsedHeld && innerRun.test(text)) {
                c.note("a run of whitespace read as one space");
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
