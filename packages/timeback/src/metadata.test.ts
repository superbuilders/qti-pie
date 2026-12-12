/**
 * A metadata value's normalization at write (`metadataNfcOf` and `metadataFactsOf` of
 * `#timeback/metadata.ts`, fate metadata-nfc-at-write) against an oracle independent of its walk:
 * the NFC of the value's whole JSON text, parsed again. JSON's structural characters are ASCII
 * starters no character composes with, so the NFC of the text is the text of the value with every
 * string and member name in NFC, and parsing it merges exactly the members whose names have one
 * NFC, which the store refuses rather than merges.
 *
 * - **Every value of the space**, of texts in NFC and not (a decomposed letter, a singleton,
 *   conjoining jamo, marks out of canonical order, a leading mark) as strings, and of names in NFC
 *   and not as member names: its facts are the facts of the oracle's value, every stored string and
 *   path is in NFC, and a value whose oracle merges members is refused as
 *   {@link MetadataNamesCollide}.
 * - **The canonical text's growth** over any JSON source (`canonicalGrowth`), by token class,
 *   exhaustively: every JSON number of at most five bytes, whose canonical form grows at most 21/4
 *   and exactly that for `1e20`; and every Unicode scalar value, whose canonical bytes in NFC are
 *   at most three times the bytes of the shortest spelling a source can give it, raw or escaped.
 * - **The canonical bound**: a value whose canonical text is exactly `metadataTextMaxBytes` is
 *   stored, one a byte longer refused as {@link MetadataTooLong}; and the source bound is the floor
 *   of the canonical bound over the growth.
 * - **TimeBack's T0 census** (sub21's full scan, 2026-12-12): the 255 strings in no NFC of the
 *   metadata of 254 item versions (254 identifiers), by path and by the combining sequences that
 *   were not NFC (no other text of them), each stored as its NFC.
 *
 * @module
 */
import { isDeepStrictEqual } from "node:util";
import { regex } from "arkregex";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Result } from "effect";
import type { MetadataValue } from "#timeback/metadata.ts";
import {
  canonicalGrowth,
  metadataFactsOf,
  MetadataNamesCollide,
  metadataSourceBytesMax,
  metadataTextMaxBytes,
  metadataTextOf,
  MetadataTooLong,
} from "#timeback/metadata.ts";

/**
 * The key and change every case's facts are written at: a test's, so its facets are built too.
 */
const change = { identifier: "test-1", kind: "test", seq: 0n } as const;

/**
 * Texts in NFC and not: `é` decomposed and composed, `Å` as the Angstrom sign (a singleton), as
 * `A` and a ring, and composed, a Hangul syllable as conjoining jamo, two marks out of canonical
 * order, a leading combining mark (in NFC, with no starter to compose with), and plain `x`.
 */
const texts = dictionary([
  "e\u0301",
  "\u00e9",
  "\u212b",
  "A\u030a",
  "\u00c5",
  "\u1100\u1161",
  "q\u0307\u0323",
  "\u0301",
  "x",
]);

/**
 * The member names steps draw: `é` decomposed and composed, `Å` as the Angstrom sign and composed,
 * so two of them collide in NFC and two do not.
 */
const names = dictionary(["e\u0301", "\u00e9", "\u212b", "\u00c5"]);

/**
 * Each step that builds a value around another, drawing only what it uses: an array of it beside a
 * text, an object naming it, an object naming it beside a second member, or a test's subject
 * beside its grade.
 */
const stepSpace: Gen<(value: MetadataValue) => MetadataValue> = (source) => {
  switch (source.draw(int(0, 3))) {
    case 0: {
      const other = source.draw(word(texts));

      return (value) => [value, other];
    }
    case 1: {
      const name = source.draw(word(names));

      return (value) => ({ [name]: value });
    }
    case 2: {
      const name = source.draw(word(names));
      const other = source.draw(word(names));

      return (value) => ({ [name]: value, [other]: "y" });
    }
    default: {
      const grade = source.draw(word(texts));

      return (value) => ({ grade, subject: value });
    }
  }
};

/**
 * Every value built from a drawn text by up to two drawn steps.
 */
const valueSpace: Gen<MetadataValue> = (source) => {
  let value: MetadataValue = source.draw(word(texts));
  for (let step = source.draw(int(0, 2)); step > 0; step -= 1) {
    value = source.draw(stepSpace)(value);
  }

  return value;
};

/**
 * The members of every object a value holds, counted.
 *
 * @param value - The value.
 * @returns The count.
 */
const membersOf = (value: unknown): number =>
  Array.isArray(value)
    ? value.reduce((sum: number, each: unknown) => sum + membersOf(each), 0)
    : value !== null && typeof value === "object"
      ? Object.values(value).reduce((sum: number, each: unknown) => sum + 1 + membersOf(each), 0)
      : 0;

/**
 * The oracle: the value's JSON text in NFC, parsed again.
 *
 * @param value - The value as sent.
 * @returns The value in NFC, members whose names share one NFC merged.
 */
const nfcOracle = (value: MetadataValue): MetadataValue => {
  const parsed: unknown = JSON.parse(JSON.stringify(value).normalize("NFC"));

  return isMetadataValue(parsed) ? parsed : null;
};

/**
 * Whether a parsed JSON value is one a metadata value is.
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isMetadataValue = (value: unknown): value is MetadataValue =>
  value === null ||
  typeof value === "boolean" ||
  typeof value === "number" ||
  typeof value === "string" ||
  (Array.isArray(value) && value.every(isMetadataValue)) ||
  (typeof value === "object" && Object.values(value).every(isMetadataValue));

/**
 * Whether a text is in NFC.
 *
 * @param text - The text.
 * @returns Whether it is.
 */
const isNfc = (text: string) => text.normalize("NFC") === text;

/**
 * The 255 strings in no NFC of T0's item metadata (254 versions, 254 identifiers), by the path each
 * was at and the combining sequences in it that were not NFC (sub21's full scan,
 * `bounds-over.json`, 2026-12-12): how many strings had each shape.
 */
const census = [
  { path: "explanation", segments: ["y\u0302"], strings: 5 },
  { path: "explanation", segments: ["y\u0302", "y\u0304"], strings: 2 },
  { path: "explanation", segments: ["y\u0304"], strings: 9 },
  { path: "old-xml", segments: ["u\u0308"], strings: 2 },
  { path: "title", segments: ["o\u0304"], strings: 236 },
  { path: "xml-from-2026-03-02", segments: ["u\u0308"], strings: 1 },
] as const;

describe("metadataFactsOf in NFC", () => {
  it.effect(
    "stores every value's strings and member names as its JSON text's NFC, and refuses a value whose names collide in NFC",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every value built from one of nine texts (NFC and not) by up to two steps: an array beside a text, an object naming it by one of four names (two pairs one NFC apart), beside a second member so named, or a test's subject beside its grade",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"collides" | "normalized" | "unchanged">([
              "collides",
              "normalized",
              "unchanged",
            ]),
            generator: valueSpace,
            literal: (value) => JSON.stringify(value),
            oracle: {
              kind: "specification",
              name: "UAX #15's NFC of the value's JSON text (RFC 8259), parsed again",
            },
            suite: "timeback/metadata/nfc",
          },
          (value, c) =>
            Effect.sync(() => {
              const oracle = nfcOracle(value);
              const facts = metadataFactsOf(change, value);
              if (membersOf(oracle) !== membersOf(value)) {
                c.note("collides");
                assert.isTrue(
                  Result.isFailure(facts) && facts.failure instanceof MetadataNamesCollide,
                  JSON.stringify(value),
                );

                return;
              }
              c.note(isDeepStrictEqual(oracle, value) ? "unchanged" : "normalized");
              const expected = metadataFactsOf(change, oracle);
              assert.isTrue(Result.isSuccess(facts) && Result.isSuccess(expected));
              if (Result.isFailure(facts) || Result.isFailure(expected)) {
                return;
              }
              assert.deepStrictEqual(facts.success, expected.success, JSON.stringify(value));
              assert.strictEqual(facts.success.DocumentMetadata[0]?.value, metadataTextOf(oracle));
              for (const row of facts.success.MetadataString) {
                assert.isTrue(isNfc(row.value) && isNfc(row.path), `${row.path}: ${row.value}`);
              }
              for (const row of facts.success.MetadataFacet) {
                assert.isTrue(isNfc(row.value), `${row.facet}: ${row.value}`);
              }
            }),
        ),
      ),
  );

  it.effect("stores T0's 255 metadata strings in no NFC as their NFC", (ctx) =>
    Effect.gen(function* t0Census() {
      assert.strictEqual(
        census.reduce((sum, shape) => sum + shape.strings, 0),
        255,
        "the census counts T0's 255 strings",
      );
      yield* searched(
        ctx,
        exhaust(
          {
            box: "every shape of T0's 255 metadata strings in no NFC: its path and its combining sequences",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<(typeof census)[number]["path"]>([
              "explanation",
              "old-xml",
              "title",
              "xml-from-2026-03-02",
            ]),
            generator: (source) => source.draw(element(census)),
            literal: (shape) => JSON.stringify(shape),
            oracle: { kind: "specification", name: "UAX #15's NFC of each string" },
            suite: "timeback/metadata/t0-census",
          },
          (shape, c) =>
            Effect.sync(() => {
              c.note(shape.path);
              const sent = shape.segments.join(" ");
              assert.isFalse(isNfc(sent), `${shape.path}: the census string is in no NFC`);
              const facts = metadataFactsOf(
                { identifier: "item-1", kind: "item", seq: 0n },
                { [shape.path]: sent },
              );
              assert.strictEqual(Result.isSuccess(facts) ? "stored" : "refused", "stored");
              if (Result.isFailure(facts)) {
                return;
              }
              assert.deepStrictEqual(
                facts.success.MetadataString.map((row) => [row.path, row.value]),
                [[shape.path, sent.normalize("NFC")]],
              );
              const value: unknown = JSON.parse(facts.success.DocumentMetadata[0]?.value ?? "");
              assert.deepStrictEqual(value, { [shape.path]: sent.normalize("NFC") });
            }),
        ),
      );
    }),
  );

  it("refuses an object whose two member names have one NFC, naming the object and the name", () => {
    const facts = metadataFactsOf(change, { a: { "e\u0301": "1", "\u00e9": "2" } });
    assert.deepStrictEqual(
      Result.isFailure(facts) && facts.failure instanceof MetadataNamesCollide
        ? { at: facts.failure.at, name: facts.failure.name }
        : "not refused as MetadataNamesCollide",
      { at: "a", name: "\u00e9" },
    );
  });
});

/**
 * The UTF-8 bytes of a text.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const bytesOf = (text: string) => new TextEncoder().encode(text).length;

/**
 * Every JSON number token (RFC 8259 §6) of at most `most` bytes, over its alphabet.
 *
 * @param most - The most bytes.
 * @returns The tokens.
 */
const numberTokens = (most: number): readonly string[] => {
  const grammar = regex("^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$", "u");
  const alphabet = ["-", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "e", "E", "+"];
  const tokens: string[] = [];
  let layer = [""];
  for (let length = 1; length <= most; length += 1) {
    layer = layer.flatMap((prefix) => alphabet.map((symbol) => prefix + symbol));
    for (const token of layer) {
      if (grammar.test(token)) {
        tokens.push(token);
      }
    }
  }

  return tokens;
};

/**
 * The fewest bytes a JSON source spells a scalar value with inside a string: its UTF-8 where a
 * source may hold it raw (no control character, `"` or `\`), else its shortest escape.
 *
 * @param character - The scalar value.
 * @returns The bytes.
 */
const sourceBytesOf = (character: string): number => {
  const point = character.codePointAt(0) ?? 0;
  const short = new Set([0x08, 0x09, 0x0a, 0x0c, 0x0d, 0x22, 0x5c]);
  if (short.has(point)) {
    return 2;
  }

  return point < 0x20 ? 6 : bytesOf(character);
};

describe("the canonical text's bound", () => {
  it("grows a number at most 21/4, exactly at 1e20, over every number of at most five bytes", () => {
    const growth = canonicalGrowth.numerator / canonicalGrowth.denominator;
    let most = 0;
    for (const token of numberTokens(5)) {
      const parsed: unknown = JSON.parse(token);
      const ratio =
        bytesOf(metadataTextOf(typeof parsed === "number" ? parsed : null)) / token.length;
      assert.isAtMost(ratio, growth, token);
      most = Math.max(most, ratio);
    }
    assert.strictEqual(most, growth, "1e20 attains the growth");
    assert.strictEqual(growth, 21 / 4);
  });

  it("grows a string's character at most threefold over its shortest source spelling, NFC included", () => {
    for (let point = 1; point <= 0x10ffff; point += 1) {
      if (point >= 0xd800 && point <= 0xdfff) {
        continue;
      }
      const character = String.fromCodePoint(point);
      const decomposed = character.normalize("NFD");
      const canonical = bytesOf(JSON.stringify(decomposed)) - 2;
      assert.isAtMost(canonical, 3 * sourceBytesOf(character), `U+${point.toString(16)}`);
      if (character.normalize("NFC") === character) {
        assert.isAtMost(
          bytesOf(character),
          bytesOf(decomposed),
          `U+${point.toString(16)} composes`,
        );
      }
    }
  });

  it("stores a value whose canonical text is exactly the bound and refuses one a byte longer", () => {
    assert.strictEqual(
      metadataSourceBytesMax,
      Math.floor((metadataTextMaxBytes * 4) / 21),
      "the source bound is the canonical bound over 21/4",
    );
    const at = metadataFactsOf(change, "a".repeat(metadataTextMaxBytes - 2));
    assert.strictEqual(Result.isSuccess(at) ? "stored" : at.failure._tag, "stored");
    const over = metadataFactsOf(change, "a".repeat(metadataTextMaxBytes - 1));
    assert.deepStrictEqual(
      Result.isFailure(over) && over.failure instanceof MetadataTooLong
        ? {
            canonicalBytes: over.failure.canonicalBytes,
            canonicalBytesMax: over.failure.canonicalBytesMax,
            sourceBytesMax: over.failure.sourceBytesMax,
          }
        : "not refused as MetadataTooLong",
      {
        canonicalBytes: metadataTextMaxBytes + 1,
        canonicalBytesMax: metadataTextMaxBytes,
        sourceBytesMax: metadataSourceBytesMax,
      },
    );
  });
});
