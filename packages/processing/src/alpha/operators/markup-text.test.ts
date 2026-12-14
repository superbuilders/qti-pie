/**
 * `markup-text` against AlphaTest's stripHtmlAndCleanText (gradebook.service.ts:6931-6950 at
 * beyond-masterytrack-be 3a2119e9), the reading the children are graded by today: its tag step
 * deletes each `<` through the next `>`, then the five references are decoded in its order. The
 * oracle is a second implementation of that rule, a scan rather than a pattern, and the essay
 * operand's NULL is held to AlphaTest's empty-answer rule (:1941-1979), as metis's
 * alphatest-operators properties hold them.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, element, oneOf } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Duration, Effect } from "effect";
import { markupText } from "#processing/alpha/operators/markup-text.ts";
import { normalizeSpace } from "#processing/alpha/operators/normalize-space.ts";
import { whenPresent } from "#processing/alpha/operators/when-present.ts";
import { textValue } from "#processing/value.ts";

/**
 * The work one case may do.
 */
const caseHang = Duration.seconds(30);

/**
 * The floor stream's cases each search compares beside its steered witnesses and its rotating
 * stream.
 */
const FLOOR = 250;

/**
 * An answer as Quill and a child write one: tags, references, twice-escaped references, lone
 * brackets, white space (ECMAScript's and Unicode's, U+0085 among them), format characters and
 * words, run together (metis's alphatest-operators answer generator).
 */
const answerGen = array(
  oneOf([
    element([
      "<p>",
      "</p>",
      "<br/>",
      "<br>",
      '<span class="ql-size">',
      "</span>",
      "<p><br></p>",
      "<a<b>",
    ] as const),
    element(["&quot;", "&apos;", "&lt;", "&gt;", "&amp;", "&nbsp;", "&#39;"] as const),
    element(["&amp;lt;", "&amp;quot;", "&amp;amp;", "&lt;p&gt;"] as const),
    element(["<", ">", "a < b", "2 > 1", "3<5", "x <= 4"] as const),
    element([" ", "  ", "\n", "\t", "\u{a0}", "\u{2028}", "\u{3000}", "\u{85}"] as const),
    element(["\u{feff}", "\u{200b}", "\u{2060}"] as const),
    element(["The fox", "ran", "$5", "é", "x"] as const),
  ]),
  { max: 8, min: 0 },
);

/**
 * AlphaTest's tag step, `/<[^>]*>/g`, as a scan: from each `<` that has a `>` after it, through
 * that first `>`, deleted. A `<` with no `>` after it is kept, and so is the rest, since no later
 * `<` has one either.
 *
 * @param text - The answer.
 * @returns It without its tags.
 */
const withoutTags = (text: string): string => {
  let kept = "";
  let from = 0;
  for (;;) {
    const open = text.indexOf("<", from);
    const close = open === -1 ? -1 : text.indexOf(">", open + 1);
    if (close === -1) {
      return kept + text.slice(from);
    }
    kept += text.slice(from, open);
    from = close + 1;
  }
};

/**
 * AlphaTest's five references, in the order it decodes them, each over the whole text.
 */
const references = [
  ["&quot;", '"'],
  ["&apos;", "'"],
  ["&lt;", "<"],
  ["&gt;", ">"],
  ["&amp;", "&"],
] as const;

/**
 * AlphaTest's markup reading before its white-space step: tags deleted, then the five references
 * decoded in order.
 *
 * @param text - The answer.
 * @returns AlphaTest's text of it.
 */
const alphaTestsText = (text: string): string =>
  references.reduce(
    (decoded, [reference, character]) => decoded.split(reference).join(character),
    withoutTags(text),
  );

/**
 * A run of ECMAScript white space, AlphaTest's `\s+`.
 */
const ecmaSpaces = regex("\\s+", "g");

/**
 * AlphaTest's stripHtmlAndCleanText: its markup reading, then every run of ECMAScript white space
 * one space and the ends trimmed.
 *
 * @param text - The answer.
 * @returns AlphaTest's cleaned text, empty where it found the answer empty.
 */
const stripHtmlAndCleanText = (text: string): string =>
  alphaTestsText(text).replace(ecmaSpaces, " ").trim();

/**
 * Whether rubric-score's essay operand, `when-present(normalize-space(markup-text(R)), R)`, is
 * NULL for an answer.
 *
 * @param answer - The answer.
 * @returns Whether it is NULL.
 */
const essayIsNull = (answer: string): boolean =>
  whenPresent(textValue("string", normalizeSpace(markupText(answer))), textValue("string", answer))
    .kind === "null";

/**
 * An answer with the two white-space sets aligned: normalize-space reads Unicode's White_Space and
 * AlphaTest's `\s` ECMAScript's, which differ only on U+FEFF (space to ECMAScript alone, so read
 * here as a character) and U+0085 (space to Unicode alone, so read here as a space).
 *
 * @param answer - The answer.
 * @returns It as both sets read it alike.
 */
const aligned = (answer: string): string =>
  answer.replaceAll("\u{feff}", "x").replaceAll("\u{85}", " ");

describe("markup-text", () => {
  it("is AlphaTest's reading of `<` then `<p>`: both deleted, so the essay is NULL (metis witnesses)", () => {
    assert.strictEqual(markupText("<<p>"), "");
    assert.strictEqual(essayIsNull("<<p>"), true);
    assert.strictEqual(stripHtmlAndCleanText("<<p>"), "");
  });

  it("deletes each `<` through the next `>`, as AlphaTest did, whatever follows the `<`", () => {
    assert.strictEqual(markupText("a < b and c > d"), "a  d");
    assert.strictEqual(markupText("x<!-- note -->y<?pi?>z"), "xyz");
    assert.strictEqual(markupText("2 < 3"), "2 < 3");
  });

  it.effect(
    "is AlphaTest's stripHtmlAndCleanText before its white-space step, on every answer",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: noCoverage,
            draw: drawn(answerGen),
            floor: FLOOR,
            kept: [],
            literal: (pieces) => JSON.stringify(pieces.join("")),
            oracle: {
              kind: "second-implementation",
              name: "AlphaTest's stripHtmlAndCleanText (gradebook.service.ts:6931-6950 at beyond-masterytrack-be 3a2119e9), as a scan",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/alpha/markup-text/alphatest-reading",
          },
          (pieces) =>
            Effect.sync(() => {
              const answer = pieces.join("");
              assert.strictEqual(markupText(answer), alphaTestsText(answer));
            }),
        ),
      ),
  );

  it.effect(
    "leaves the essay operand NULL exactly where AlphaTest found the answer empty, U+FEFF and U+0085 aligned",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: noCoverage,
            draw: drawn(answerGen),
            floor: FLOOR,
            kept: [],
            literal: (pieces) => JSON.stringify(pieces.join("")),
            oracle: {
              kind: "second-implementation",
              name: "AlphaTest's stripHtmlAndCleanText and its empty-answer rule (gradebook.service.ts:1941-1979) at beyond-masterytrack-be 3a2119e9",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/alpha/markup-text/essay-emptiness",
          },
          (pieces) =>
            Effect.sync(() => {
              const answer = pieces.join("");
              assert.strictEqual(
                essayIsNull(answer),
                stripHtmlAndCleanText(aligned(answer)) === "",
              );
            }),
        ),
      ),
  );
});
