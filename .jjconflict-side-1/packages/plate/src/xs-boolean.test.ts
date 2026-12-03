/**
 * Plate's xs:boolean leaf (`#plate/xs-boolean.ts`): its trim is grizzle-text's `trimmed` (through
 * crust, the one implementation the rest of plate uses), over every short string of XML's four
 * whitespace characters, a no-break space and a letter.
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
import { trimmed } from "@qti-pie/crust/text.ts";
import { boxHolds } from "#plate/test/box.ts";
import { trimmedXmlSpace } from "#plate/xs-boolean.ts";

/**
 * The characters a drawn string is made of: XML 1.0's four whitespace characters, a no-break space,
 * which is none of them, and a letter.
 */
const alphabet = [" ", "\t", "\r", "\n", " ", "a"] as const;

/**
 * The longest string drawn.
 */
const longest = 4;

/**
 * A string of 0 to {@link longest} characters of {@link alphabet}.
 */
const drawnText: Gen<string> = (source) =>
  source.draw(array(element(alphabet), { max: longest, min: 0 })).join("");

/**
 * The strings {@link drawnText} draws: every length from 0 to {@link longest}.
 */
const TEXT_CASES = Array.from(
  { length: longest + 1 },
  (_, length) => alphabet.length ** length,
).reduce((sum, count) => sum + count, 0);

/**
 * What a drawn string reaches.
 */
const textSituations = ["trimmed", "kept"] as const;

/**
 * A {@link textSituations} member.
 */
type TextSituation = (typeof textSituations)[number];

describe("the xs:boolean leaf's trim", () => {
  it.effect(`is grizzle-text's trimmed: ${String(TEXT_CASES)} strings`, (ctx) =>
    Effect.andThen(
      boxHolds(drawnText, TEXT_CASES),
      searched(
        ctx,
        exhaust(
          {
            box: "every string of 0 to 4 characters of space, tab, carriage return, line feed, a no-break space and a letter",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<TextSituation>(textSituations),
            generator: drawnText,
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "grizzle-text's trimmed, as crust re-exports it",
            },
            suite: "plate/xs-boolean/trim",
          },
          (drawn, c) =>
            Effect.sync(() => {
              const expected = trimmed(drawn);

              c.note(expected === drawn ? "kept" : "trimmed");

              assert.strictEqual(trimmedXmlSpace(drawn), expected);
            }),
        ),
      ),
    ),
  );
});
