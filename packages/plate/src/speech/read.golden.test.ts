/**
 * The read-aloud golden: every pinned case of the read-aloud bench read by {@link read} and held
 * to its floor, as `src/test/read-golden.ts` states the cases, their pin and their grading.
 *
 * A case's floor is its reading when it was frozen: its lock and what it got wrong. Readings are
 * ordered right, then a refusal, then wrong (worseOf): wrong audio is the harm, a refusal costs
 * only a recording, so a wrong case that read now refuses is no worse, and a right one is. Today's
 * reading must equal it exactly, so any change to any case's reading fails: a right one's words,
 * marks, letter case or extra material, and a pending one's, better or worse. A change that is
 * meant is accepted only by a new freeze (`pnpm run read-golden freeze`), which refuses a dropped
 * case, an unnamed key change and any case that reads worse than its floor, and lists every change;
 * the commit then pins its three digests, the cases', their keys' and their secret's, and carries
 * its list. The
 * pinned keys' digest makes every key change show in the commit. A script's ellipsis is read's
 * pause and is graded as one, like a comma or a colon. Each case's needed reading passes its own
 * key and read's form.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { array, boolean, constant, int, oneOf, string } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect } from "effect";
import { read } from "#plate/speech/read.ts";
import { boxHolds } from "#plate/test/box.ts";
import {
  formMissesOf,
  casesOf,
  isSourced,
  keyMissesOf,
  keysDigestOf,
  pinnedCases,
  readGoldenKeysDigest,
  readGoldenSecretDigest,
  readingOf,
  worseOf,
} from "#plate/test/read-golden.ts";

/**
 * What a reading gets wrong, by kind: nothing (right), a refusal (principled), or misses (wrong).
 */
const ranks = ["right", "refused", "wrong"] as const;

/**
 * A {@link ranks} member.
 */
type Rank = (typeof ranks)[number];

/**
 * The code points a refusal of the order's box names: U+0031 to U+0041, the digits one to nine and
 * the signs between them and the capital A.
 */
const refusedPoints = { hi: 0x41, lo: 0x31 } as const;

/**
 * A refusal's misses, as `readingOf` writes them: `refused U+…` by the code point it names, then
 * `unsourced` where no text holds it.
 */
const refusal: Gen<readonly string[]> = (source) => {
  const point = source.draw(int(refusedPoints.lo, refusedPoints.hi));
  const refused = `refused U+${point.toString(16).toUpperCase().padStart(4, "0")}`;

  return source.draw(boolean) ? [refused, "unsourced"] : [refused];
};

/**
 * A key's misses: each of the critical spans `c0` and `c1` and the absent span `a0` missed or not,
 * in that order.
 */
const keyMisses: Gen<readonly string[]> = (source) =>
  ["c0", "c1", "a0"].filter(() => source.draw(boolean));

/**
 * Every shape a reading's misses take in the order's box: right; a refusal of each of
 * {@link refusedPoints}, principled or unsourced; and key misses of critical and absent spans,
 * alone and together, none of them among them.
 */
const shapes: Gen<readonly string[]> = oneOf<readonly string[]>([constant([]), refusal, keyMisses]);

/**
 * How many shapes {@link shapes} draws: one right, two refusals of each code point, and each
 * subset of the three spans.
 */
const shapeCount = 1 + 2 * (refusedPoints.hi - refusedPoints.lo + 1) + 2 ** 3;

/**
 * The rank of a reading's misses, stated apart from the order's code: none is right, exactly one
 * `refused` miss is a principled refusal, anything else is wrong.
 *
 * @param misses The misses.
 * @returns Its rank.
 */
const rankOf = (misses: readonly string[]): Rank =>
  misses.length === 0
    ? "right"
    : misses.length === 1 && misses[0]?.startsWith("refused") === true
      ? "refused"
      : "wrong";

/**
 * The transitions of the order's box, a floor's rank to today's, each a situation the box must
 * reach.
 */
const transitions = [
  "right to right",
  "right to refused",
  "right to wrong",
  "refused to right",
  "refused to refused",
  "refused to wrong",
  "wrong to right",
  "wrong to refused",
  "wrong to wrong",
] as const;

/**
 * A {@link transitions} member.
 */
type Transition = (typeof transitions)[number];

/**
 * The order's box: today's misses and a floor's, each of {@link shapes}.
 */
const pairs: Gen<{ readonly floor: readonly string[]; readonly today: readonly string[] }> = (
  source,
) => ({ floor: source.draw(shapes), today: source.draw(shapes) });

/**
 * The pinned cases and their secret, read once.
 */
const pinned = Effect.runSync(Effect.cached(pinnedCases));

describe("the order of a case's readings", () => {
  it.effect(
    `is right, then a principled refusal, then wrong, a wrong reading worse by each miss its floor lacks: ${String(shapeCount ** 2)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(pairs, shapeCount ** 2),
        searched(
          ctx,
          exhaust(
            {
              box: "every pair of a floor's misses and today's, each right, a principled or unsourced refusal of each code point from U+0031 to U+0041, or key misses of two critical spans and an absent one, each subset",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<Transition>(transitions),
              generator: pairs,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "a principled refusal ranks above a wrong reading and below a right one: wrong audio is the harm, a refusal costs only a recording",
              },
              suite: "plate/speech/read-golden/order",
            },
            ({ floor, today }, c) =>
              Effect.sync(() => {
                const from = rankOf(floor);
                const to = rankOf(today);
                c.note(`${from} to ${to}` satisfies Transition);
                const worse = worseOf(today, floor);
                const lower = ranks.indexOf(to) > ranks.indexOf(from);
                const newMisses = today.filter((miss) => !floor.includes(miss));
                if (from === "wrong" && to === "wrong") {
                  assert.deepStrictEqual(
                    worse,
                    newMisses,
                    "a wrong reading is worse by each miss its floor lacks",
                  );
                } else {
                  assert.strictEqual(
                    worse.length > 0,
                    lower,
                    `${from} to ${to} is worse exactly when it ranks lower`,
                  );
                }
              }),
          ),
        ),
      ),
  );
});

/**
 * The hyphen, the dashes and the minus sign, each by its code point: U+002D, U+2010 to U+2015,
 * U+2212.
 */
const DASH_SIGNS: ReadonlySet<string> = new Set(
  [0x2d, 0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2015, 0x2212].map((point) =>
    String.fromCodePoint(point),
  ),
);

/**
 * A text's signs by a second rule, written apart from the module's: each grapheme in turn, a dash
 * sign as the hyphen, any other as written.
 *
 * @param text The text.
 * @returns Its signs.
 */
const dashesApart = (text: string): string =>
  Array.from(new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text), ({ segment }) =>
    DASH_SIGNS.has(segment) ? "-" : segment,
  ).join("");

/**
 * A text's compatibility signs by the second rule: each grapheme in turn, a dash sign as the
 * hyphen, any other as its own compatibility form.
 *
 * @param text The text.
 * @returns Its signs.
 */
const signsApart = (text: string): string =>
  Array.from(new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text), ({ segment }) =>
    Array.from(segment.normalize("NFKC"), (sign) => (DASH_SIGNS.has(sign) ? "-" : sign)).join(""),
  ).join("");

/**
 * The characters a refusal of the sourcing box names, the signs the fold branches on: none, each of
 * the eight dash signs (the hyphen-minus, U+2010 to U+2015, the minus sign), a fullwidth
 * hyphen-minus (no dash sign of the fold), the letters "fi" and their ligature, a letter, a
 * subscript two and a circled one.
 */
const named = dictionary([
  "",
  "-",
  "‐",
  "‑",
  "‒",
  "–",
  "—",
  "―",
  "−",
  "－",
  "fi",
  "ﬁ",
  "x",
  "₂",
  "①",
] as const);

/**
 * The texts of the sourcing box written whole: with a hyphen, a minus sign, an en dash; with the
 * ligature and the letters; with none of them; empty; with a subscript two; with the digits one and
 * two; with a superscript minus, whose compatibility form is the minus sign.
 */
const held = dictionary([
  "a-b",
  "a−b",
  "a–b",
  "ﬁne",
  "fine",
  "xyz",
  "abc",
  "",
  "H₂O",
  "1 or 2",
  "x⁻¹",
] as const);

/**
 * The signs a drawn text of the sourcing box is made of: each sign of {@link named} but none, and
 * the superscript minus and one, whose compatibility forms are the minus sign and the digit one.
 */
const signs = dictionary(
  Arr.appendAll(
    named.filter((character) => character.length > 0),
    ["⁻", "¹", "1"] as const,
  ),
);

/**
 * A text of the sourcing box: one of {@link held}, or any text of up to two of {@link signs}.
 */
const texts: Gen<string> = oneOf([word(held), string(word(signs), { max: 2, min: 0 })]);

/**
 * How many texts {@link texts} draws: each of {@link held}, then each text of none, one or two
 * signs.
 */
const textCount = held.length + 1 + signs.length + signs.length ** 2;

/**
 * How a text holds a refused character, each a situation the sourcing box must reach.
 */
const holdings = ["as written", "by compatibility", "by its dash", "not at all"] as const;

/**
 * A {@link holdings} member.
 */
type Holding = (typeof holdings)[number];

/**
 * The sourcing box: each refused character with each text.
 */
const sourcings: Gen<{ readonly character: string; readonly text: string }> = (source) => ({
  character: source.draw(word(named)),
  text: source.draw(texts),
});

describe("a principled refusal", () => {
  it.effect(
    `names a character its text holds, up to compatibility and with every dash sign one: ${String(named.length * textCount)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(sourcings, named.length * textCount),
        searched(
          ctx,
          exhaust(
            {
              box: "each of no character, the eight dash signs, a fullwidth hyphen-minus, the letters fi, their ligature, a letter, a subscript two and a circled one, in each of eleven texts holding them as written, by compatibility, by a dash sign, or not at all, and in each text of up to two of those signs, a superscript minus, a superscript one and the digit one",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<Holding>(holdings),
              generator: sourcings,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "second-implementation",
                name: "the named character as named, a dash sign (U+002D, U+2010 to U+2015, U+2212) as the hyphen, found in the text as written or in each grapheme's NFKC form, its dash signs folded after",
              },
              suite: "plate/speech/read-golden/sourced",
            },
            ({ character, text }, c) =>
              Effect.sync(() => {
                const holds =
                  dashesApart(text).includes(dashesApart(character)) ||
                  signsApart(text).includes(dashesApart(character));
                c.note(
                  (text.includes(character)
                    ? "as written"
                    : !holds
                      ? "not at all"
                      : text.normalize("NFKC").includes(character)
                        ? "by compatibility"
                        : "by its dash") satisfies Holding,
                );
                assert.strictEqual(
                  isSourced(character, [text]),
                  holds,
                  `${JSON.stringify(character)} in ${JSON.stringify(text)}`,
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * The kinds of line a cases file's box is made of, each by what it holds, the kinds
 * {@link lineOf} writes.
 */
const lineKinds = dictionary(["case", "empty", "spaces", "invisible", "no case"] as const);

/**
 * A {@link lineKinds} member.
 */
type LineKind = (typeof lineKinds)[number];

/**
 * A line of each kind: one case of the bench's shape, an empty line, spaces, a zero-width space,
 * and a line that is no JSON case.
 */
const lineOf: Readonly<Record<LineKind, string>> = {
  case: JSON.stringify({
    absent: [],
    cls: "fraction",
    critical: ["one half"],
    group: "corner",
    id: "c999",
    needed: "One half.",
    texts: ["1/2"],
  }),
  empty: "",
  invisible: "\u200B",
  "no case": "{}",
  spaces: "  ",
};

/**
 * Every file of one to three lines of {@link lineKinds}, each line ended by a newline.
 */
const files: Gen<readonly LineKind[]> = array(word(lineKinds), { max: 3, min: 1 });

/**
 * What a file of the box holds, each a situation the box must reach.
 */
const fileSituations = [
  "only cases",
  "an empty line",
  "a line of spaces",
  "an invisible line",
  "a line that is no case",
] as const;

/**
 * A {@link fileSituations} member.
 */
type FileSituation = (typeof fileSituations)[number];

describe("a case's reading", () => {
  it.effect(
    `ranks a refusal wrong when no text holds what it names, through readingOf: ${String(named.length * textCount)} cases`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each named character of the sourcing box refused by a reader, in each of its texts",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"sourced" | "unsourced">(["sourced", "unsourced"]),
            generator: sourcings,
            literal: (drawn) => JSON.stringify(drawn),
            oracle: {
              kind: "second-implementation",
              name: "the sourcing box's own rule: a refusal is principled exactly when its text holds what it names",
            },
            suite: "plate/speech/read-golden/reading-refusal",
          },
          ({ character, text }, c) =>
            Effect.sync(() => {
              const holds =
                dashesApart(text).includes(dashesApart(character)) ||
                signsApart(text).includes(dashesApart(character));
              c.note(holds ? "sourced" : "unsourced");
              const { misses } = readingOf(
                { absent: [], critical: [], id: "c999", texts: [text] },
                "secret",
                () => ({ character, ok: false, shown: text }),
              );
              assert.strictEqual(
                worseOf(misses, ["c0"]).length > 0,
                !holds,
                "an unsourced refusal ranks wrong, a sourced one does not",
              );
            }),
        ),
      ),
  );
});

describe("a cases file", () => {
  it.effect(
    "is a case on every line, or is refused naming exactly each physical line that is none",
    (ctx) =>
      Effect.andThen(
        boxHolds(files, lineKinds.length + lineKinds.length ** 2 + lineKinds.length ** 3),
        searched(
          ctx,
          exhaust(
            {
              box: "every file of one to three lines, each a case, empty, spaces, a zero-width space, or a line that is no case",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<FileSituation>(fileSituations),
              generator: files,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "a cases file holds one case on each of its lines, and a refusal names each line that holds none, by its number counted from one",
              },
              suite: "plate/speech/read-golden/cases-file",
            },
            (kinds, c) =>
              Effect.sync(() => {
                const situation: Record<LineKind, FileSituation> = {
                  case: "only cases",
                  empty: "an empty line",
                  invisible: "an invisible line",
                  "no case": "a line that is no case",
                  spaces: "a line of spaces",
                };
                for (const kind of kinds) {
                  c.note(situation[kind]);
                }
                const found = casesOf(kinds.map((kind) => `${lineOf[kind]}\n`).join(""));
                const none = kinds.flatMap((kind, at) => (kind === "case" ? [] : [at + 1]));
                if (none.length === 0) {
                  assert.isTrue(
                    found.ok && found.cases.length === kinds.length,
                    "every line is read as its case",
                  );
                } else {
                  assert.deepStrictEqual(
                    found.ok ? [] : found.lines,
                    none,
                    "the refusal names exactly the lines that are no case",
                  );
                }
              }),
          ),
        ),
      ),
  );
});

describe("the read-aloud golden", { tags: ["read-aloud-golden"] }, () => {
  it.effect("is the pinned freeze with the pinned keys, and each needed reading is sound", () =>
    Effect.gen(function* () {
      const { cases, secretDigest } = yield* pinned;
      assert.isAbove(cases.length, 0);
      assert.strictEqual(
        new Set(cases.map((c) => c.id)).size,
        cases.length,
        "each case's id is its own",
      );
      assert.strictEqual(
        secretDigest,
        readGoldenSecretDigest,
        "the freeze's secret is not the pinned one",
      );
      assert.strictEqual(
        keysDigestOf(cases),
        readGoldenKeysDigest,
        "the cases' keys are not the pinned keys",
      );
      for (const c of cases) {
        assert.deepStrictEqual(
          [...keyMissesOf(c, c.needed), ...formMissesOf(c.needed)],
          [],
          `${c.id}'s needed reading fails its own key or read's form`,
        );
      }
    }),
  );

  it.effect("reads every case exactly as its floor", () =>
    Effect.gen(function* () {
      const { cases, secret } = yield* pinned;
      const worse: string[] = [];
      const changed: string[] = [];
      for (const c of cases) {
        const { lock, misses, script } = readingOf(c, secret, read);
        const added = worseOf(misses, c.floor.misses);
        const same =
          lock === c.floor.lock &&
          misses.length === c.floor.misses.length &&
          misses.every((miss, at) => miss === c.floor.misses[at]);
        if (added.length > 0) {
          worse.push(
            `${c.id} (${c.group} ${c.cls}) reads worse than its floor ${JSON.stringify(c.floor.misses)}, it misses ${JSON.stringify(added)}: ${JSON.stringify(script)}`,
          );
        } else if (!same) {
          changed.push(
            `${c.id} (${c.group} ${c.cls}) misses ${JSON.stringify(misses)}, its floor ${JSON.stringify(c.floor.misses)}: ${JSON.stringify(script)}`,
          );
        }
      }
      assert.deepStrictEqual(worse, [], "regressions: fix the reading; no freeze accepts them");
      assert.deepStrictEqual(
        changed,
        [],
        "readings that differ from their floor: if the change is meant, re-freeze with pnpm run read-golden freeze, review the changes it lists, and pin its digest",
      );
    }),
  );
});
