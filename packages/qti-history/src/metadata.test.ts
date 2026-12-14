/**
 * A metadata value stored as sent (`metadataTextOf` and `metadataFactsOf` of
 * `#qti-history/metadata.ts`, fate metadata-nfc-at-write) against oracles independent of its walk:
 * RFC 8259's parse of the stored text, which must give back the value sent, and the value with
 * every string and member name its NFC, for the facts a filter reads; where two member names of one
 * object have one NFC, that value would merge them, so the facts' oracle is the union over each way
 * of keeping one member of each such pair.
 *
 * - **Every value of the space**, of texts in NFC and not (a decomposed letter, a singleton,
 *   conjoining jamo, marks out of canonical order, a leading mark, a line feed before a mark its
 *   escape's letter composes with) as strings, and of names in NFC and not as member names, two of
 *   them one NFC apart: its stored text is in NFC, parses back to the value sent, and is one
 *   spelling whatever order the value's members were written in; its facts are the oracle's, every
 *   stored string and path in NFC.
 * - **The canonical text's growth** over any JSON source (`canonicalGrowth`), by token class,
 *   exhaustively: every JSON number of at most five bytes, whose canonical form grows at most 21/4
 *   and exactly that for `1e20`; and every Unicode scalar value, whose stored bytes, raw in a text
 *   in NFC or escaped in one in no NFC, are at most three times the bytes of the shortest spelling
 *   a source can give it, raw or escaped.
 * - **The canonical bound**: a value whose canonical text is exactly `metadataTextMaxBytes` is
 *   stored, one a byte longer refused as {@link MetadataTooLong}; and the source bound is the floor
 *   of the canonical bound over the growth.
 * - **TimeBack's T0 census** (sub21's full scan, 2026-12-12): the 255 strings in no NFC of the
 *   metadata of 254 item versions (254 identifiers), by path and by the combining sequences that
 *   were not NFC (no other text of them), each stored as sent and found by its NFC.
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
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Result } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";
import {
  canonicalGrowth,
  metadataFactsOf,
  metadataSourceBytesMax,
  metadataTextMaxBytes,
  metadataTextOf,
  MetadataTooLong,
} from "#qti-history/metadata.ts";

/**
 * The key and change every case's facts are written at: a test's, so its facets are built too.
 */
const change = { identifier: "test-1", kind: "test", seq: 0n } as const;

/**
 * Texts in NFC and not: `é` decomposed and composed, `Å` as the Angstrom sign (a singleton), as
 * `A` and a ring, and composed, a Hangul syllable as conjoining jamo, two marks out of canonical
 * order, a leading combining mark (in NFC, with no starter to compose with), a line feed and a
 * combining acute (in NFC, but `JSON.stringify` escapes the line feed as `\n`, whose `n` the acute
 * composes with; Neon, PARETO-SENT r1 Q2), and plain `x`.
 */
const texts = dictionary([
  "e\u0301",
  "\n\u0301",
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
 * The ways of keeping one member of each set of members of one object whose names have one NFC:
 * each a value with no two such names, the value itself where it holds none.
 *
 * @param value - The value as sent.
 * @returns The values.
 */
const keptOf = (value: MetadataValue): readonly MetadataValue[] => {
  if (value === null || typeof value !== "object") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.reduce<readonly MetadataValue[][]>(
      (prefixes, item: MetadataValue) =>
        prefixes.flatMap((prefix) => keptOf(item).map((kept) => [...prefix, kept])),
      [[]],
    );
  }
  const groups = new Map<string, (readonly [string, MetadataValue])[]>();
  for (const [name, each] of Object.entries(value)) {
    groups.set(name.normalize("NFC"), [...(groups.get(name.normalize("NFC")) ?? []), [name, each]]);
  }

  return [...groups.values()]
    .reduce<readonly (readonly (readonly [string, MetadataValue])[])[]>(
      (prefixes, group) =>
        prefixes.flatMap((prefix) =>
          group.flatMap(([name, each]) =>
            keptOf(each).map((kept) => [...prefix, [name, kept] as const]),
          ),
        ),
      [[]],
    )
    .map((members) => Object.fromEntries(members));
};

/**
 * The oracle of a value's facts: the value with each string and each member name its NFC (UAX
 * #15).
 *
 * @param value - A value no object of which holds two member names of one NFC.
 * @returns The value in NFC.
 */
const nfcOracle = (value: MetadataValue): MetadataValue =>
  typeof value === "string"
    ? value.normalize("NFC")
    : value === null || typeof value !== "object"
      ? value
      : Array.isArray(value)
        ? value.map(nfcOracle)
        : Object.fromEntries(
            Object.entries(value).map(([name, each]) => [name.normalize("NFC"), nfcOracle(each)]),
          );

/**
 * A value with every object's members in the reverse of their order, the same JSON value written
 * otherwise.
 *
 * @param value - The value.
 * @returns The value, reordered.
 */
const reversedOf = (value: MetadataValue): MetadataValue =>
  value === null || typeof value !== "object"
    ? value
    : Array.isArray(value)
      ? value.map(reversedOf)
      : Object.fromEntries(
          Object.entries(value)
            .toReversed()
            .map(([name, each]) => [name, reversedOf(each)]),
        );

/**
 * A change's string rows, each its depth, path and string.
 *
 * @param rows - The rows.
 * @returns Each row's depth, path and string, as JSON.
 */
const rowSetOf = (
  rows: readonly { readonly depth: bigint; readonly path: string; readonly value: string }[],
): readonly string[] => rows.map((row) => JSON.stringify([Number(row.depth), row.path, row.value]));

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

describe("metadataFactsOf as sent", () => {
  it.effect(
    "stores every value as sent in one NFC text, and its strings and member names each in NFC",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every value built from one of ten texts (NFC and not) by up to two steps: an array beside a text, an object naming it by one of four names (two pairs one NFC apart), beside a second member so named, or a test's subject beside its grade",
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
              name: "RFC 8259's parse of the stored text, and UAX #15's NFC of each string and member name, over each way of keeping one of two members whose names have one NFC",
            },
            suite: "timeback/metadata/sent",
          },
          (value, c) =>
            Effect.sync(() => {
              const kept = keptOf(value);
              c.note(
                kept.length > 1
                  ? "collides"
                  : isDeepStrictEqual(nfcOracle(value), value)
                    ? "unchanged"
                    : "normalized",
              );
              const facts = metadataFactsOf(change, value);
              assert.isTrue(Result.isSuccess(facts), JSON.stringify(value));
              if (Result.isFailure(facts)) {
                return;
              }
              const text = facts.success.DocumentMetadata[0]?.value ?? "";
              assert.isTrue(isNfc(text), `the stored text is in NFC: ${text}`);
              assert.deepStrictEqual(JSON.parse(text), value, `${text} reads back as sent`);
              assert.strictEqual(text, metadataTextOf(value));
              assert.strictEqual(text, metadataTextOf(reversedOf(value)), "one spelling");
              const expected = kept.map((each) =>
                Result.getOrThrow(metadataFactsOf(change, nfcOracle(each))),
              );
              assertThat(
                rowSetOf(facts.success.MetadataString),
                setOf([...new Set(expected.flatMap((each) => rowSetOf(each.MetadataString)))]),
              );
              assert.deepStrictEqual(
                facts.success.MetadataString.map((row) => [row.place, row.strings]),
                facts.success.MetadataString.map((_, place) => [
                  BigInt(place),
                  BigInt(facts.success.MetadataString.length),
                ]),
              );
              assert.deepStrictEqual(facts.success.MetadataFacet, expected[0]?.MetadataFacet);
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

  it.effect("stores T0's 255 metadata strings in no NFC as sent, found by their NFC", (ctx) =>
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
            oracle: {
              kind: "specification",
              name: "RFC 8259's parse of the stored text, and UAX #15's NFC of each string",
            },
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
              const text = facts.success.DocumentMetadata[0]?.value ?? "";
              assert.isTrue(isNfc(text));
              assert.deepStrictEqual(JSON.parse(text), { [shape.path]: sent });
            }),
        ),
      );
    }),
  );

  it("keeps both of an object's two member names one NFC apart, their strings under that NFC", () => {
    const sent = { a: { "e\u0301": "1", "\u00e9": "2" } };
    const facts = Result.getOrThrow(metadataFactsOf(change, sent));
    const text = facts.DocumentMetadata[0]?.value ?? "";
    assert.strictEqual(text, '{"a":{"e\\u0301":"1","\u00e9":"2"}}');
    assert.deepStrictEqual(JSON.parse(text), sent);
    assert.deepStrictEqual(
      facts.MetadataString.map((row) => [row.depth, row.path, row.value]),
      [
        [2n, "a.\u00e9", "1"],
        [2n, "a.\u00e9", "2"],
      ],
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

  it("grows a string's character at most threefold over its shortest source spelling, raw or escaped", () => {
    const singleton = "\u212b";
    const escapedBase = bytesOf(metadataTextOf(singleton));
    for (let point = 1; point <= 0x10ffff; point += 1) {
      if (point >= 0xd800 && point <= 0xdfff) {
        continue;
      }
      const character = String.fromCodePoint(point);
      const source = sourceBytesOf(character);
      const raw = bytesOf(JSON.stringify(character)) - 2;
      assert.isAtMost(raw, 3 * source, `U+${point.toString(16)} raw`);
      const escaped = bytesOf(metadataTextOf(singleton + character)) - escapedBase;
      assert.isAtMost(escaped, 3 * source, `U+${point.toString(16)} escaped`);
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
