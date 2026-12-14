/**
 * Plate's reading of an essay's XHTML back into lines (`#plate/rich-text/xhtml.ts`), held to the
 * invariant `isWritten` states: a value it reads as plate's writing reads back exactly, written
 * again to the same text, over every short run of the tags and text an essay's value holds; and an
 * empty value is the one empty line an empty editor holds.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { isWritten, linesOfXhtml, plainLine, xhtmlOfLines } from "#plate/rich-text/xhtml.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * The pieces a drawn value is made of: a paragraph's and a list's tags, a list item's, two
 * inline formats' in either nesting, a letter, a bare ampersand and an escaped one.
 */
const pieces = [
  "<p>",
  "</p>",
  "<ol>",
  "</ol>",
  "<li>",
  "</li>",
  "<em>",
  "</em>",
  "<strong>",
  "</strong>",
  "a",
  "&",
  "&amp;",
] as const;

/**
 * The most pieces a drawn value joins.
 */
const longest = 3;

/**
 * A value of 0 to {@link longest} of {@link pieces}.
 */
const drawnValue: Gen<string> = (source) =>
  source.draw(array(element(pieces), { max: longest, min: 0 })).join("");

/**
 * How many values {@link drawnValue} draws: every length from 0 to {@link longest}.
 */
const VALUES = Array.from({ length: longest + 1 }, (_, length) => pieces.length ** length).reduce(
  (sum, count) => sum + count,
  0,
);

describe("linesOfXhtml", () => {
  it("reads the empty value as the one empty line an empty editor holds", () => {
    assert.deepStrictEqual(
      linesOfXhtml("").map((line) => line.format),
      [plainLine],
      "linesOfXhtml's doc: an empty value is one empty line",
    );
    assert.isFalse(isWritten(""), "no editor writes the empty value: an empty editor is <p></p>");
  });

  it.effect(
    `takes a value as plate's writing only where it writes it back to the same text: ${String(VALUES)} values`,
    (ctx) =>
      Effect.andThen(
        boxHolds(drawnValue, VALUES),
        searched(
          ctx,
          exhaust(
            {
              box: "every run of 0 to 3 of <p>, </p>, <ol>, </ol>, <li>, </li>, <em>, </em>, <strong>, </strong>, a letter, a bare & and &amp;",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<"plate's writing" | "another value">([
                "plate's writing",
                "another value",
              ]),
              generator: drawnValue,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "isWritten's contract: plate's writing of a document reads back exactly, so a value it takes as written is the text xhtmlOfLines writes of its lines",
              },
              suite: "plate/rich-text/written",
            },
            (value, c) =>
              Effect.sync(() => {
                const written = isWritten(value);
                c.note(written ? "plate's writing" : "another value");

                if (written) {
                  assert.strictEqual(xhtmlOfLines(linesOfXhtml(value)), value);
                }
              }),
          ),
        ),
      ),
  );
});
