/**
 * The IR's written-out languages (`regex/words.ts`), each over drawn bounds and drawn digit strings
 * near them, every text read whole:
 *
 * - Naturals(lo, hi) holds exactly the canonical decimal spellings (no leading zero but in 0 itself)
 *   of the naturals from lo to hi, and naturals(lo, "unbounded") those from lo on.
 * - DigitRange(from, to) holds exactly the digit strings of their length from `from` to `to`, leading
 *   zeros digits like any other.
 * - Literal(text) holds exactly the text, and runsOf(spec) exactly the code points its runs hold.
 *
 * Oracle: ECMAScript's RegExp test (`test/regex.ts` jsMatcher) of each language printed in the
 * engine's grammar (`regex/print.ts` printSource), against the definitions restated in bigint
 * arithmetic over the text.
 *
 * Features: a text held and refused by each; an unbounded interval; an interval of one length and
 * one across lengths whose lengths between are whole; a text past every bound's length; an empty
 * interval.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { array, boolean, element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Formatter, String as Str } from "effect";
import { end, seq, set, start } from "#crust/regex/ir.ts";
import type { RegexNode } from "#crust/regex/ir.ts";
import { printSource } from "#crust/regex/print.ts";
import { digitRange, literal, naturals, runsOf } from "#crust/regex/words.ts";
import { unplanted } from "#crust/test/kills.ts";
import type { Kill } from "#crust/test/kills.ts";
import { jsMatcher } from "#crust/test/regex.ts";
import { caseHang } from "#crust/test/trees.ts";

type WordsFeature =
  | "naturals held"
  | "naturals refused"
  | "an unbounded interval"
  | "an interval of one length"
  | "an interval across three lengths or more"
  | "an empty interval"
  | "a text longer than every bound"
  | "a whole length one run"
  | "digitRange held"
  | "digitRange refused"
  | "literal held"
  | "runsOf held"
  | "runsOf refused";

/**
 * A spelling of runs and the code points it holds, stated by hand.
 */
interface RunsCase {
  readonly holds: (point: string) => boolean;
  readonly spec: string;
}

interface WordsCase {
  readonly hi: bigint | "unbounded";
  readonly literal: string;
  readonly lo: bigint;
  readonly points: readonly string[];
  readonly range: { readonly from: string; readonly to: string };
  readonly rangeTexts: readonly string[];
  readonly runs: RunsCase;
  readonly texts: readonly string[];
}

const between =
  (lo: string, hi: string) =>
  (point: string): boolean =>
    point >= lo && point <= hi;

/**
 * Spellings of runs, each with its code points stated apart from runsOf's reading: a hyphen at an
 * end is itself.
 */
const runsCases: Arr.NonEmptyReadonlyArray<RunsCase> = [
  { holds: between("0", "9"), spec: "0-9" },
  {
    holds: (p) =>
      between("a", "z")(p) ||
      between("A", "Z")(p) ||
      between("0", "9")(p) ||
      p === "+" ||
      p === "/",
    spec: "a-zA-Z0-9+/",
  },
  { holds: (p) => p === "+" || p === "-", spec: "+-" },
  { holds: (p) => p === "-" || p === "a", spec: "-a" },
  { holds: (p) => p === "a" || p === "-", spec: "a-" },
  { holds: (p) => p === "x", spec: "x" },
];

/**
 * A digit string of 1 to `most` digits, its first digit any.
 */
const digitStringGen =
  (most: number): Gen<string> =>
  (source) => {
    const length = source.draw(int(1, most));
    return Arr.join(
      Array.from({ length }, () => String(source.draw(int(0, 9)))),
      "",
    );
  };

/**
 * A natural of 0 to 12 digits, drawn by its digit count first, so small and large bounds both
 * appear.
 */
const naturalGen: Gen<bigint> = (source) =>
  source.draw(boolean) ? BigInt(source.draw(int(0, 120))) : BigInt(source.draw(digitStringGen(12)));

/**
 * A text near `n`: its spelling, it plus or minus one, with a leading zero, a sign or a ninth digit
 * more.
 */
const nearGen =
  (n: bigint): Gen<string> =>
  (source) => {
    const shown = n.toString();
    return source.draw(
      element([
        shown,
        (n + 1n).toString(),
        n > 0n ? (n - 1n).toString() : "0",
        `0${shown}`,
        `-${shown}`,
        `${shown}9`,
        Str.slice(1)(shown),
        `${shown}x`,
      ]),
    );
  };

const wordsCaseGen: Gen<WordsCase> = (source) => {
  const a = source.draw(naturalGen);
  const b = source.draw(naturalGen);
  const [small, big] = a <= b ? [a, b] : [b, a];
  const empty = small < big && source.draw(int(0, 9)) === 0;
  const lo = empty ? big : small;
  const hi = empty ? small : source.draw(int(0, 4)) === 0 ? "unbounded" : big;
  const near = [lo, ...(hi === "unbounded" ? [] : [hi])];
  const texts = [
    ...Arr.map(near, (n) => source.draw(nearGen(n))),
    ...source.draw(array(digitStringGen(14), { max: 8, min: 3 })),
  ];
  const width = source.draw(int(1, 6));
  const pad = (s: string): string => Str.slice(-width)(Str.padStart(width, "0")(s));
  const x = pad(source.draw(digitStringGen(width)));
  const y = pad(source.draw(digitStringGen(width)));
  const [from, to] = x <= y ? [x, y] : [y, x];
  const rangeTexts = [
    from,
    to,
    ...Arr.map(source.draw(array(digitStringGen(width), { max: 8, min: 3 })), pad),
    source.draw(digitStringGen(width + 1)),
  ];
  const literalText = source.draw(element(["", "0", "a-b", "é", "\u{1F600}x"]));
  const runs = source.draw(element(runsCases));
  const points = source.draw(
    array(element(["0", "5", "a", "z", "Q", "+", "/", "-", "x", "_"]), { max: 6, min: 3 }),
  );
  return {
    hi,
    literal: literalText,
    lo,
    points,
    range: { from, to },
    rangeTexts,
    runs,
    texts,
  };
};

/**
 * Whether a node holds a whole text, by ECMAScript's test of the node printed in the engine's
 * grammar.
 */
const holds = (node: RegexNode): ((text: string) => boolean) => {
  const whole = seq([start, node, end]);
  return whole.kind === "never"
    ? () => false
    : jsMatcher(
        printSource(whole, (s) => s),
        "u",
      );
};

/**
 * Whether every character of a text is a decimal digit.
 */
const isDigits = (text: string): boolean => Arr.every(Str.split(text, ""), between("0", "9"));

/**
 * Whether a text is a natural's canonical decimal spelling: digits, no leading zero but in 0
 * itself.
 */
const isCanonical = (text: string): boolean =>
  text.length > 0 && isDigits(text) && (text === "0" || !Str.startsWith("0")(text));

/**
 * The floor stream's cases: the witness budget the property stated before it was a Vitest suite,
 * with no steered phase, so the floor alone reaches every situation.
 */
const FLOOR = 100;

/**
 * The bugs the property must catch.
 */
const kills: readonly Kill[] = [
  {
    file: "packages/crust/src/regex/words.ts",
    original: "          ...(d < 9 ? [seq([digitsFrom(d + 1, 9), anyDigits(b, rest)])] : []),",
    replacement: "          ...(d < 8 ? [seq([digitsFrom(d + 2, 9), anyDigits(b, rest)])] : []),",
    why: "atLeast skips the digit after a bound's own: a natural one place up at that digit is refused.",
  },
  {
    file: "packages/crust/src/regex/words.ts",
    original: '    return b.alt([...zeroArm, ...lower, lengths(firstRun, "unbounded")]);',
    replacement: '    return b.alt([...zeroArm, ...lower, lengths(firstRun + 1, "unbounded")]);',
    why: "An unbounded interval skips the length after its least's: every natural one digit longer is refused.",
  },
  {
    file: "packages/crust/src/regex/words.ts",
    original: "    ...(firstRun <= lastRun ? [lengths(firstRun, lastRun)] : []),",
    replacement: "    ...(firstRun < lastRun ? [lengths(firstRun, lastRun)] : []),",
    why: "An interval drops its one length all of whose naturals it holds: a natural of that length is refused.",
  },
  {
    file: "packages/crust/src/regex/words.ts",
    original: '  const leastWhole = allOf(least.slice(1), 0) && least.startsWith("1");',
    replacement: '  const leastWhole = allOf(least.slice(1), 0) && least.startsWith("1") && false;',
    why: "A least that is its length's least natural keeps a range of its own beside the run of the lengths above it: the naturals from a power of ten print as an alternation.",
  },
];

describe("the IR's written-out languages", () => {
  it.effect("hold exactly the naturals, digit ranges, texts and runs they name", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang,
          coverage: required<WordsFeature>(
            [
              "naturals held",
              "naturals refused",
              "an unbounded interval",
              "an interval of one length",
              "an interval across three lengths or more",
              "an empty interval",
              "a text longer than every bound",
              "a whole length one run",
              "digitRange held",
              "digitRange refused",
              "literal held",
              "runsOf held",
              "runsOf refused",
            ],
            { cases: 0, sense: notesOnly },
          ),
          draw: drawn(wordsCaseGen),
          floor: FLOOR,
          kept: [],
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "ECMAScript's RegExp test of each language printed in the engine's grammar, against bigint and string comparisons over the text",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "crust/regex/words",
        },
        (k, c) =>
          Effect.sync(() => {
            const shown = `naturals(${k.lo}, ${k.hi})`;
            const ofNaturals = holds(naturals(k.lo, k.hi));
            if (k.hi === "unbounded") {
              c.note("an unbounded interval");
            } else if (k.hi < k.lo) {
              c.note("an empty interval");
            } else if (k.lo.toString().length === k.hi.toString().length) {
              c.note("an interval of one length");
            } else if (k.hi.toString().length - k.lo.toString().length >= 2) {
              c.note("an interval across three lengths or more");
            }
            for (const text of k.texts) {
              const value = isCanonical(text) ? BigInt(text) : undefined;
              const held =
                value !== undefined && value >= k.lo && (k.hi === "unbounded" || value <= k.hi);
              assert.strictEqual(ofNaturals(text), held, `${shown} over ${Formatter.format(text)}`);
              c.note(held ? "naturals held" : "naturals refused");
              if (
                k.hi !== "unbounded" &&
                text.length > k.hi.toString().length &&
                text.length > k.lo.toString().length
              ) {
                c.note("a text longer than every bound");
              }
            }
            const power = 10n ** BigInt(k.range.from.length - 1);
            const run = naturals(power, "unbounded");
            assert.isTrue(run.kind !== "never", "the naturals from a power of ten hold a natural");
            assert.isFalse(
              Str.includes("|")(printSource(run, (s) => s)),
              `naturals(${power}, "unbounded") is one run of a nonzero digit and any digits, no alternation`,
            );
            c.note("a whole length one run");
            const ofRange = holds(digitRange(k.range.from, k.range.to));
            for (const text of k.rangeTexts) {
              const held =
                isDigits(text) &&
                text.length === k.range.from.length &&
                text >= k.range.from &&
                text <= k.range.to;
              assert.strictEqual(
                ofRange(text),
                held,
                `digitRange(${k.range.from}, ${k.range.to}) over ${Formatter.format(text)}`,
              );
              c.note(held ? "digitRange held" : "digitRange refused");
            }
            assert.isTrue(
              holds(literal(k.literal))(k.literal),
              `literal(${Formatter.format(k.literal)})`,
            );
            assert.isFalse(
              holds(literal(k.literal))(`${k.literal}x`),
              "literal holds its text alone",
            );
            c.note("literal held");
            const ofRuns = holds(set(runsOf(k.runs.spec)));
            for (const point of k.points) {
              const held = k.runs.holds(point);
              assert.strictEqual(
                ofRuns(point),
                held,
                `runsOf(${Formatter.format(k.runs.spec)}) over ${point}`,
              );
              c.note(held ? "runsOf held" : "runsOf refused");
            }
          }),
      ),
    ),
  );

  it("names, for each kill, an original its file holds exactly once", () => {
    assert.deepStrictEqual(unplanted(kills), []);
  });
});
