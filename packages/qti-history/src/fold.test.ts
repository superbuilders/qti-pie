/**
 * A title's order key (`titleOrderOf` of `#qti-history/fold.ts`) orders titles as TimeBack's
 * `title COLLATE "C"` did, by their UTF-8 bytes, a prefix first, over every pair of short titles
 * built from code points at each boundary the key's code turns on: bytes kept as themselves and
 * bytes escaped, `~` itself, a code point of each UTF-8 length, and a title in no NFC beside its
 * composed form. Each key is ASCII, so in NFC, as every stored text must be. Past the key's bound,
 * titles at its edge in ASCII and in two-byte characters keep the order wherever their keys differ,
 * and share every byte their keys hold wherever their keys are one (fate `title-order-prefix`).
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { listOrderMaxBytes } from "#qti-history/bounds.schema.ts";
import { titleOrderOf } from "#qti-history/fold.ts";

/**
 * The code points a title is built from: the lowest a text holds, ASCII on each side of `~`, `~`
 * and DEL, a decomposed `e` and its accent beside the composed `é`, and a code point of three and
 * of four UTF-8 bytes, the greatest among them.
 */
const pieces: readonly string[] = [
  "\u0001",
  "A",
  "a",
  "}",
  "~",
  "\u007f",
  "e",
  "́",
  "é",
  "€",
  "\u{10ffff}",
];

/**
 * Every title of at most two pieces.
 */
const titles: readonly [string, ...string[]] = [
  "",
  ...pieces,
  ...pieces.flatMap((first) => pieces.map((second) => `${first}${second}`)),
];

/**
 * What a pair of titles reaches.
 */
type Situation = "equal" | "a prefix" | "both escape" | "an escape beside a kept byte";

/**
 * The situations the space must hold.
 */
const situations = [
  "equal",
  "a prefix",
  "both escape",
  "an escape beside a kept byte",
] as const satisfies readonly Situation[];

/**
 * The sign of a comparison.
 *
 * @param n - The comparison.
 * @returns -1, 0 or 1.
 */
const signOf = (n: number) => Math.sign(n);

describe("titleOrderOf", () => {
  it.effect("orders every pair of titles as their UTF-8 bytes do, in ASCII", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every pair of titles of at most two pieces at the code's boundaries",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace<Situation>(situations),
          generator: (source) => ({
            a: source.draw(element(titles)),
            b: source.draw(element(titles)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "PostgreSQL's COLLATE \"C\" order: the titles' UTF-8 bytes compared by memcmp, a prefix first (Node's Buffer.compare)",
          },
          suite: "timeback/title-order",
        },
        ({ a, b }, c) =>
          Effect.sync(() => {
            const bytesA = Buffer.from(a);
            const bytesB = Buffer.from(b);
            const keyA = titleOrderOf(bytesA);
            const keyB = titleOrderOf(bytesB);
            const escapes = (bytes: Buffer) => bytes.some((byte) => byte >= 0x7e);
            if (a === b) {
              c.note("equal");
            } else if (a.startsWith(b) || b.startsWith(a)) {
              c.note("a prefix");
            }
            if (escapes(bytesA) && escapes(bytesB)) {
              c.note("both escape");
            } else if (escapes(bytesA) !== escapes(bytesB)) {
              c.note("an escape beside a kept byte");
            }
            assert.strictEqual(
              signOf(Buffer.compare(Buffer.from(keyA), Buffer.from(keyB))),
              signOf(Buffer.compare(bytesA, bytesB)),
              `${JSON.stringify(a)} and ${JSON.stringify(b)}: their keys compare as their bytes`,
            );
            assert.isTrue(
              Buffer.from(keyA).every((byte) => byte >= 0x01 && byte < 0x7f),
              "the key is ASCII below DEL",
            );
          }),
      ),
    ),
  );
});

/**
 * Titles at the key's bound: ASCII at the bound, one under and one over it, two that differ past
 * it, and two-byte characters whose codes fill the key but for a part of one.
 */
const longTitles: readonly [string, ...string[]] = [
  "a".repeat(listOrderMaxBytes - 1),
  "a".repeat(listOrderMaxBytes),
  "a".repeat(listOrderMaxBytes + 1),
  `${"a".repeat(listOrderMaxBytes)}b`,
  `${"a".repeat(listOrderMaxBytes)}c`,
  "é".repeat(listOrderMaxBytes / 6),
  "é".repeat(listOrderMaxBytes / 6 + 1),
  `${"é".repeat(listOrderMaxBytes / 6 + 1)}a`,
];

/**
 * The bytes of a title a key holds: one for each character of the key outside an escape's two.
 *
 * @param key - The key.
 * @returns The bytes it holds.
 */
const heldBytesOf = (key: string) => key.length - 2 * key.split("~").slice(1).length;

describe("titleOrderOf past its bound", () => {
  it.effect(
    "orders titles as their bytes wherever their keys differ, and gives one key only to titles sharing its bytes",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every pair of titles at and past the key's bound",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"one key" | "keys differ">(["one key", "keys differ"]),
            generator: (source) => ({
              a: source.draw(element(longTitles)),
              b: source.draw(element(longTitles)),
            }),
            literal: ({ a, b }) => Formatter.format({ a: a.length, b: b.length }),
            oracle: {
              kind: "specification",
              name: "PostgreSQL's COLLATE \"C\" order of the titles' UTF-8 bytes, up to the bytes the key holds",
            },
            suite: "timeback/title-order/prefix",
          },
          ({ a, b }, c) =>
            Effect.sync(() => {
              const bytesA = Buffer.from(a);
              const bytesB = Buffer.from(b);
              const keyA = titleOrderOf(bytesA);
              const keyB = titleOrderOf(bytesB);
              assert.isAtMost(keyA.length, listOrderMaxBytes, "the key is within its bound");
              if (keyA === keyB) {
                c.note("one key");
                const held = heldBytesOf(keyA);
                assert.strictEqual(
                  Buffer.compare(bytesA.subarray(0, held), bytesB.subarray(0, held)),
                  0,
                  "titles of one key share every byte it holds",
                );
                return;
              }
              c.note("keys differ");
              assert.strictEqual(
                signOf(Buffer.compare(Buffer.from(keyA), Buffer.from(keyB))),
                signOf(Buffer.compare(bytesA, bytesB)),
                "titles of two keys compare as their bytes",
              );
            }),
        ),
      ),
  );
});
