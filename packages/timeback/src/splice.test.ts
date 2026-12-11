/**
 * The splice against an oracle that counts nothing in bytes: the same characters replaced in the
 * text's UTF-16 string, at the indices that start them. Over a text of every UTF-8 length (1 to 4
 * bytes) and U+FEFF, first and after a slot, every slot between two character boundaries is
 * spliced as the oracle splices it, and every slot with an end inside a character is refused.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { spliced } from "#timeback/splice.ts";

/**
 * A text whose characters take 1, 2, 3 and 4 UTF-8 bytes, with U+FEFF, which a decoder drops at
 * the start of a piece unless told to keep it, first and between the others.
 */
const characters = ["﻿", "a", "×", "﻿", "€", "𝑥", "b"] as const;
const text = characters.join("");

/**
 * Where each character after the first starts, in UTF-8 bytes and in UTF-16 units, and the text's
 * end; with the text's start, every character boundary.
 */
const boundaries: readonly { readonly byte: number; readonly unit: number }[] = characters.map(
  (_, k) => {
    const before = characters.slice(0, k + 1).join("");

    return { byte: Buffer.byteLength(before, "utf8"), unit: before.length };
  },
);

/**
 * The value every slot is filled with, as an XML attribute writes it.
 */
const value = "x&y";

describe("spliced", () => {
  it("replaces every slot between character boundaries as a splice of its characters does", () => {
    const all = [{ byte: 0, unit: 0 }, ...boundaries];
    for (const [i, start] of all.entries()) {
      for (const end of all.slice(i + 1)) {
        const served = spliced(text, [
          {
            slot: { encoding: "xmlAttribute", from: BigInt(start.byte), to: BigInt(end.byte) },
            value,
          },
        ]);

        assert.strictEqual(
          served,
          `${text.slice(0, start.unit)}x&amp;y${text.slice(end.unit)}`,
          `[${start.byte}, ${end.byte})`,
        );
      }
    }
  });

  it("refuses every slot that starts or ends inside a character", () => {
    const starts = new Set([0, ...boundaries.map((at) => at.byte)]);
    const size = Buffer.byteLength(text, "utf8");

    for (let from = 0; from < size; from += 1) {
      for (let to = from + 1; to <= size; to += 1) {
        if (starts.has(from) && starts.has(to)) {
          continue;
        }

        assert.throws(
          () =>
            spliced(text, [
              { slot: { encoding: "xmlAttribute", from: BigInt(from), to: BigInt(to) }, value },
            ]),
          RangeError,
          undefined,
          `[${from}, ${to})`,
        );
      }
    }
  });

  it("refuses a text holding a lone surrogate", () => {
    assert.throws(
      () => spliced("a\uD800", [{ slot: { encoding: "xmlAttribute", from: 0n, to: 1n }, value }]),
      RangeError,
    );
  });
});
