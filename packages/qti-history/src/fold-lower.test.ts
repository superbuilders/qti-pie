/**
 * A list's fold (`folded` of `#qti-history/fold.ts`) is TimeBack's `lower(… COLLATE "en_US.utf8")`
 * as Aurora computed it, held against that server's own answers: Aurora's `lower(chr(c))` of every
 * code point, dumped on the T0 clone under upstream's collation (glibc 2.26-59.amzn2, PostgreSQL
 * 18.4, libc provider) by QTI-service's `ctype/classes2.sql`, the dump grizzle's
 * `scripts/gen/ctype/generate.py` derives `~*`'s cases from. The dump is pinned by its SHA-256 in
 * `~/.cache/qti-pie/aurora-ctype/` (copied from `~/.cache/grizzle/inbox/`, where grizzle's
 * generation reads it); a run without it fails, naming the path.
 *
 * Beside the table: texts whose fold turns on what no code point alone shows (a final `Σ`, `İ`,
 * a Georgian Mtavruli letter glibc 2.26 does not case), and the code points whose lowering can
 * leave NFC beside a following mark, where the fold's NFC departs from Aurora's lowercase (fate
 * fold-nfc-1, `docs/spec-readings.md`), found by an exhaustive search over every combining mark.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { enUs } from "@bjornpagen/grizzle-text/regex/ctype";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { regex } from "arkregex";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, FileSystem, Formatter } from "effect";
import { auroraLower, folded } from "#qti-history/fold.ts";

/**
 * Where the dump is pinned, and its SHA-256.
 */
const dumpPath = path.join(homedir(), ".cache/qti-pie/aurora-ctype/aurora-2-3-ctype-enUS.tsv");
const dumpDigest = "92c265660696e7b7474327f0961b0ab25880784d2a0c3253519d3e955e8c92e7";

/**
 * Every Unicode scalar value but U+0000, which no text holds: 0x10FFFF less the 2,048 surrogates.
 */
const scalarValues = 0x10ffff - 0x800;

/**
 * The noncharacters past the BMP, U+nFFFE and U+nFFFF, whose `lower()` the dump holds empty (psql
 * writes no text for them): each is its own lowercase.
 */
const isNoncharacterPastBmp = (c: number) => c > 0xffff && (c & 0xfffe) === 0xfffe;

/**
 * Each code point's lowercase as the dump states it: a header, then per code point `c`, a tab,
 * `lower(chr(c))` (one code point written raw, a tab or a newline among them, or nothing for a
 * noncharacter past the BMP), a tab, and the rest of its row. Any other shape is a defect.
 *
 * @param text - The dump.
 * @returns Each code point's lowercase.
 */
const lowercasesOf = (text: string): ReadonlyMap<number, number> => {
  const lower = new Map<number, number>();
  let at = text.indexOf("\n") + 1;
  while (at < text.length) {
    const tab = text.indexOf("\t", at);
    const c = Number(text.slice(at, tab));
    assert.isTrue(
      Number.isSafeInteger(c) && tab > at,
      `a row at offset ${String(at)} opens with c`,
    );
    at = tab + 1;
    if (isNoncharacterPastBmp(c)) {
      lower.set(c, c);
    } else {
      const image = text.codePointAt(at) ?? -1;
      lower.set(c, image);
      at += image > 0xffff ? 2 : 1;
    }
    assert.strictEqual(text[at], "\t", `row ${String(c)}: lower(chr(c)) is one code point`);
    const end = text.indexOf("\n", at + 2);
    at = end === -1 ? text.length : end + 1;
  }

  return lower;
};

/**
 * The code points whose lowercase can leave NFC beside a mark that follows: each, in NFC with some
 * combining mark after it, lowers to a letter that composes with that mark. A fold of a text
 * holding one such pair is its lowercase composed, where Aurora's was not (fold-nfc-1).
 */
const leavesNfc = [
  0x48, 0x4a, 0x54, 0x57, 0x59, 0x124, 0x130, 0x21e, 0x386, 0x389, 0x38f, 0x391, 0x397, 0x399,
  0x3a1, 0x3a5, 0x3a9, 0x3aa, 0x3ab, 0x1e22, 0x1e26, 0x1fba, 0x1fbc, 0x1fca, 0x1fcc, 0x1ffa, 0x1ffc,
] as const;

/**
 * Texts whose fold turns on what a code point alone does not show: a final, a medial and a lone
 * `Σ`, a final `ς`, `İ` before more letters, `ß`, a Georgian Mtavruli letter glibc 2.26 does not
 * case, a precomposed `É`, and the Kelvin sign, whose NFC is `K`.
 */
const texts = [
  "ΛΌΓΟΣ",
  "ΟΔΟΣ ΚΑΙ",
  "Σ",
  "ΣΊΓΜΑ",
  "Σίγμα λόγος",
  "İstanbul",
  "Straße",
  "Ა",
  "CAFÉ Fractions",
  "Kelvin 300K",
] as const;

/**
 * A combining mark, of any of Unicode's three mark categories.
 */
const combiningMark = regex("^\\p{M}$", "u");

/**
 * A capital sigma that ends a word, which JavaScript's lowercase writes as `ς`.
 */
const finalSigma = regex("\u03a3(?!\\p{L})", "u");

/**
 * What a text of the fold's cases reaches.
 */
type TextSituation =
  | "a final capital sigma"
  | "a dotted capital I"
  | "a text NFC changes"
  | "a letter Aurora lowers otherwise than Unicode does";
const textSituations = [
  "a final capital sigma",
  "a dotted capital I",
  "a text NFC changes",
  "a letter Aurora lowers otherwise than Unicode does",
] as const satisfies readonly TextSituation[];

/**
 * The pinned dump's lowercases, its digest checked first.
 */
const dumpLowercases = Effect.gen(function* dumpLowercases() {
  const fs = yield* FileSystem.FileSystem;
  const exists = yield* fs.exists(dumpPath);
  assert.isTrue(
    exists,
    `Aurora's ctype dump is pinned at ${dumpPath}: copy it from ~/.cache/grizzle/inbox/aurora-2-3-ctype-enUS.tsv, or dump it again on the T0 clone with QTI-service's ctype/classes2.sql`,
  );
  const bytes = yield* fs.readFile(dumpPath);
  assert.strictEqual(
    createHash("sha256").update(bytes).digest("hex"),
    dumpDigest,
    `${dumpPath} is the pinned dump`,
  );

  return lowercasesOf(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
});

describe("folded", () => {
  it.effect("lowers every code point as Aurora's lower(chr(c)) under en_US.utf8 did", () =>
    Effect.gen(function* everyCodePoint() {
      const lower = yield* dumpLowercases;
      assert.strictEqual(lower.size, scalarValues, "the dump holds every scalar value but U+0000");
      const wrong: string[] = [];
      for (const [c, image] of lower) {
        if (auroraLower(String.fromCodePoint(c)) !== String.fromCodePoint(image)) {
          wrong.push(c.toString(16));
        }
      }
      assert.deepStrictEqual(wrong, [], "the code points the fold lowers otherwise than Aurora");
    }).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect("folds a text's NFC code point by code point, with no context rule", (ctx) =>
    Effect.gen(function* everyText() {
      const lower = yield* dumpLowercases;
      yield* searched(
        ctx,
        exhaust(
          {
            box: "texts whose fold turns on what a code point alone does not show",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<TextSituation>(textSituations),
            generator: (source) => source.draw(element(texts)),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "Aurora's lower(chr(c)) under en_US.utf8 of each code point of the text's NFC (the pinned dump), in NFC",
            },
            suite: "timeback/fold/texts",
          },
          (text, c) =>
            Effect.sync(() => {
              if (finalSigma.test(text)) {
                c.note("a final capital sigma");
              }
              if (text.includes("\u0130")) {
                c.note("a dotted capital I");
              }
              if (text.normalize("NFC") !== text) {
                c.note("a text NFC changes");
              }
              if (
                Array.from(text).some(
                  (character) => character.toLowerCase() !== auroraLower(character),
                )
              ) {
                c.note("a letter Aurora lowers otherwise than Unicode does");
              }
              assert.strictEqual(
                folded(text),
                Array.from(text.normalize("NFC"), (character) =>
                  String.fromCodePoint(lower.get(character.codePointAt(0) ?? 0) ?? -1),
                )
                  .join("")
                  .normalize("NFC"),
                `${JSON.stringify(text)}: its NFC lowered by Aurora's table, code point by code point, in NFC`,
              );
            }),
        ),
      );
    }).pipe(Effect.provide(NodeServices.layer)),
  );

  it("departs from Aurora's lowercase only at the recorded code points, each before a mark its lowercase composes with", () => {
    const marks: number[] = [];
    for (let c = 0x300; c <= 0x10ffff; c += 1) {
      if ((c < 0xd800 || c > 0xdfff) && combiningMark.test(String.fromCodePoint(c))) {
        marks.push(c);
      }
    }
    const found = [...enUs.lower]
      .filter(([c, image]) => {
        const letter = String.fromCodePoint(c);
        const lowered = String.fromCodePoint(image);
        if (letter.normalize("NFC") !== letter) {
          return false;
        }

        return (
          lowered.normalize("NFC") !== lowered ||
          marks.some((mark) => {
            const before = letter + String.fromCodePoint(mark);
            const after = lowered + String.fromCodePoint(mark);

            return before.normalize("NFC") === before && after.normalize("NFC") !== after;
          })
        );
      })
      .map(([c]) => c);
    assertThat(found, setOf<number>([...leavesNfc]));
    assert.deepStrictEqual(
      [auroraLower("T\u0308"), folded("T\u0308")],
      ["t\u0308", "\u1e97"],
      "T and U+0308: Aurora's lowercase t and U+0308, the fold its NFC",
    );
  });
});
