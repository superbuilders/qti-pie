/**
 * The name an Upload gives a file value (`#plate/interactions/upload-files.ts`, `fileNameOf`):
 * the File API names a file "without path information", and a file value's name is the name the
 * candidate's file had, never invented (`QtiFile` in `@qti-pie/processing/value.ts`). Over every
 * name of up to three pieces of a few kinds, the oracle reads the name by hand: its last segment
 * after any `/` or `\`, as a folder path of either kind of machine writes it, in Unicode
 * Normalization Form C (UAX #15); a name where that segment is empty or holds a character outside
 * XML 1.0's `Char` is none.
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
import { fileNameOf } from "#plate/interactions/upload-files.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * The pieces a name is written with: a plain name, each folder separator, a dot, a space, a NUL,
 * a lone surrogate, an accent written e then U+0301, and an astral character.
 */
const PIECES = ["a.pdf", "/", "\\", ".", " ", "\u0000", "\uD800", "é", "\u{1F600}"] as const;

/**
 * Draw a name: every sequence of up to three {@link PIECES}.
 */
const names: Gen<string> = (source) =>
  source.draw(array(element(PIECES), { max: 3, min: 0 })).join("");

/**
 * How many names the box holds: one empty, 9, 81 and 729 of one, two and three pieces, some of
 * them the same text.
 */
const NAMES = 1 + 9 + 9 ** 2 + 9 ** 3;

/**
 * Read a name by hand: the characters after its last separator, none where they are none or one is
 * a NUL or a lone surrogate, the two of the pieces XML cannot carry, else their NFC.
 *
 * @param written The name.
 * @returns The value's name, or undefined.
 */
const nameByHand = (written: string): string | undefined => {
  let last = "";

  for (const character of written) {
    last = character === "/" || character === "\\" ? "" : last + character;
  }

  return last === "" || last.includes("\u0000") || last.includes("\uD800")
    ? undefined
    : last.normalize("NFC");
};

describe("an Upload's file name", () => {
  it.effect(
    `is the name's last segment in NFC, none where it is empty or XML cannot carry it: ${String(NAMES)} names`,
    (ctx) =>
      Effect.andThen(
        boxHolds(names, NAMES),
        searched(
          ctx,
          exhaust(
            {
              box: "every name of up to three pieces: a plain name, a slash, a backslash, a dot, a space, a NUL, a lone surrogate, a decomposed accent and an astral character",
              caseHang,
              coverage: requiredInSpace<"named" | "none">(["named", "none"]),
              generator: names,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the File API's name 'without path information' read as the segment after the last / or \\, in NFC (UAX #15), every character an XML 1.0 Char, and none where no such segment is",
              },
              suite: "plate/interactions/upload-file-name",
            },
            (written, c) =>
              Effect.sync(() => {
                const expected = nameByHand(written);

                c.note(expected === undefined ? "none" : "named");
                assert.strictEqual(fileNameOf(written), expected);
              }),
          ),
        ),
      ),
  );
});
