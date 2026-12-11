/**
 * A title's order key (`titleOrderOf` of `#timeback/fold.ts`) orders titles as TimeBack's
 * `title COLLATE "C"` did, by their UTF-8 bytes, a prefix first, over every pair of short titles
 * built from code points at each boundary the key's code turns on: bytes kept as themselves and
 * bytes escaped, `~` itself, a code point of each UTF-8 length, and a title in no NFC beside its
 * composed form. Each key is ASCII, so in NFC, as every stored text must be.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { titleOrderOf } from "#timeback/fold.ts";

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
