/**
 * A fold's bytes (`folded` of `#qti-history/fold.ts`) are at most `foldGrowth` times its text's,
 * held over every code point by each step of the bound's proof (`foldGrowth`'s doc), and each
 * column that holds a fold is bounded by its source's bound times that factor, the factor computed
 * here over every code point rather than read from the constant. Beside the proof, a property draws
 * texts of the code points a fold lengthens most, alone and mixed, at each source's greatest length
 * in whole code points, and holds each fold within its column's bound.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { auroraLower, folded, TitleTooLong, titleBoundBreachOf } from "#qti-history/fold.ts";
import { PromptTooLong, promptBoundBreachOf } from "#qti-history/list-facts.ts";
import {
  foldGrowth,
  nfcTextMaxBytes,
  titleMaxBytes,
} from "#qti-history/bounds.schema.ts";
import {
  identifierFoldMaxBytes,
  identifierMaxBytes,
  listFoldMaxBytes,
  promptFoldMaxBytes,
  promptMaxBytes,
} from "#qti-history/relations.schema.ts";

/**
 * A text's UTF-8 bytes.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const bytesOf = (text: string) => Buffer.byteLength(text);

/**
 * Every Unicode scalar value but U+0000, as a text of one code point.
 *
 * @yields Each.
 */
const everyCodePoint = function* everyCodePoint() {
  for (let c = 1; c <= 0x10ffff; c += 1) {
    if (c < 0xd800 || c > 0xdfff) {
      yield String.fromCodePoint(c);
    }
  }
};

/**
 * What the proof's steps find over every code point: the characters in NFC longer than their
 * decomposition, those whose lowercase decomposed is longer than their decomposition's lowercases
 * decomposed, the greatest factor of a code point's decomposition's lowercases decomposed over its
 * own bytes, and the code points whose own fold lengthens them by the greatest factor any does.
 */
const measured = (() => {
  const longerComposed: string[] = [];
  const longerLowered: string[] = [];
  let growth = 0;
  let steepest: string[] = [];
  let steepestGrowth = 0;
  for (const character of everyCodePoint()) {
    const decomposed = character.normalize("NFD");
    if (character.normalize("NFC") === character && bytesOf(character) > bytesOf(decomposed)) {
      longerComposed.push(character);
    }
    const partsLowered = Array.from(decomposed, (part) => auroraLower(part).normalize("NFD")).join(
      "",
    );
    if (bytesOf(auroraLower(character).normalize("NFD")) > bytesOf(partsLowered)) {
      longerLowered.push(character);
    }
    growth = Math.max(growth, bytesOf(partsLowered) / bytesOf(character));
    const own = bytesOf(folded(character)) / bytesOf(character);
    if (own > steepestGrowth) {
      steepestGrowth = own;
      steepest = [character];
    } else if (own === steepestGrowth) {
      steepest.push(character);
    }
  }

  return { growth, longerComposed, longerLowered, steepest, steepestGrowth };
})();

/**
 * Each source of a fold, its bound in bytes, and its fold's column's bound.
 */
const sources = [
  { column: identifierFoldMaxBytes, name: "identifier", source: identifierMaxBytes },
  { column: listFoldMaxBytes, name: "title", source: titleMaxBytes },
  { column: promptFoldMaxBytes, name: "prompt", source: promptMaxBytes },
] as const;

/**
 * The texts a source's greatest length is filled with: each of the steepest code points alone,
 * and the first three in turn.
 */
const fillings: readonly [readonly string[], ...(readonly string[])[]] = [
  measured.steepest.slice(0, 3),
  ...measured.steepest.map((character) => [character]),
];

/**
 * A text of `fill`'s code points in turn, as many whole ones as `bytes` holds.
 *
 * @param fill - The code points.
 * @param bytes - The most bytes.
 * @returns The text.
 */
const filled = (fill: readonly string[], bytes: number) => {
  const cycle = fill.join("");
  const whole = cycle.repeat(Math.floor(bytes / bytesOf(cycle)));
  let text = whole;
  for (const character of fill) {
    if (bytesOf(text) + bytesOf(character) > bytes) {
      break;
    }
    text += character;
  }

  return text;
};

describe("a fold's bytes", () => {
  it("are at most foldGrowth times its text's, by each step of the bound's proof", () => {
    assert.deepStrictEqual(
      measured.longerComposed,
      [],
      "no character in NFC outgrows its decomposition",
    );
    assert.deepStrictEqual(
      measured.longerLowered,
      [],
      "no character's lowercase decomposed outgrows its decomposition's lowercases decomposed",
    );
    assert.strictEqual(measured.growth, foldGrowth, "the greatest growth any code point reaches");
    assert.isAtMost(measured.steepestGrowth, foldGrowth, "no code point's own fold grows more");
    assert.isAtMost(
      promptFoldMaxBytes,
      nfcTextMaxBytes,
      "a prompt's fold is a text the store holds",
    );
  });

  it.effect(
    "fit their column, bounded by its source's bound times the growth, at each source's greatest length",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each source at its bound in whole code points of the steepest growth, alone and mixed",
            caseHang: Duration.minutes(2),
            coverage: requiredInSpace<(typeof sources)[number]["name"]>([
              "identifier",
              "title",
              "prompt",
            ]),
            generator: (source) => ({
              fill: source.draw(element(fillings)),
              of: source.draw(element(sources)),
            }),
            literal: ({ fill, of }) =>
              Formatter.format({ fill: fill.map((c) => c.codePointAt(0)), source: of.name }),
            oracle: {
              kind: "specification",
              name: "each column's byte bound (schema.ts) against the fold's UTF-8 bytes",
            },
            suite: "timeback/fold/bytes",
          },
          ({ fill, of }, c) =>
            Effect.sync(() => {
              c.note(of.name);
              assert.isAtLeast(
                of.column,
                of.source * measured.growth,
                `${of.name}: its fold's column holds its source's bound times the growth`,
              );
              const text = filled(fill, of.source);
              assert.isAtMost(
                bytesOf(text),
                of.source,
                `${of.name}: the text is within its source's bound`,
              );
              assert.isAtMost(
                bytesOf(folded(text)),
                of.column,
                `${of.name}: its fold fits its column`,
              );
              const over = text + (fill[0] ?? "");
              if (of.name === "identifier") {
                return;
              }
              const [admitted, refused]: readonly [
                Option.Option<PromptTooLong | TitleTooLong>,
                Option.Option<PromptTooLong | TitleTooLong>,
              ] =
                of.name === "prompt"
                  ? [
                      promptBoundBreachOf("p", { "qti-prompt-text": text }),
                      promptBoundBreachOf("p", { "qti-prompt-text": over }),
                    ]
                  : [
                      titleBoundBreachOf("t", Buffer.from(text)),
                      titleBoundBreachOf("t", Buffer.from(over)),
                    ];
              assert.isTrue(Option.isNone(admitted), `${of.name}: at its bound, admitted`);
              assert.isTrue(
                Option.exists(
                  refused,
                  (breach) =>
                    (breach instanceof PromptTooLong || breach instanceof TitleTooLong) &&
                    breach.bytes === bytesOf(over) &&
                    breach.bound === of.source,
                ),
                `${of.name}: one code point over its bound, refused naming its bytes and the bound`,
              );
            }),
        ),
      ),
  );
});
