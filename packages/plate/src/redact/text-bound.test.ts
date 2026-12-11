/**
 * `printedTextBound` bounds every text `formatPrinted` writes: over every conversion letter, every
 * set of flags, widths, precisions, `power-form` and `base` (a literal, or none for a variable's),
 * and the doubles and integers that write the most digits under each (the largest and smallest
 * finite doubles, subnormal and normal, the switch points of `String`'s exponential form, an
 * infinity, NaN, and integers of every bit length the cases name), the formatter's own text is
 * never longer than the bound. The oracle is the formatter: the bound is derived from IEEE 754's
 * and ECMA-262's facts, and each case measures the text it guards.
 *
 * @module
 */
import { describe, it } from "@effect/vitest";
import { assert } from "@effect/vitest";
import { Option, Result } from "effect";
import { layoutOf } from "#plate/model/print-format.ts";
import { formatPrinted, plainPrinting, printedTextBound, textBound } from "#plate/redact/format.ts";
import { single } from "@qti-pie/processing/value.ts";
import type { Single } from "@qti-pie/processing/value.ts";

/**
 * The doubles that write the most under some conversion: the extremes of the finite range, both
 * signs, the boundaries of `String`'s fixed form, values that round up a digit, and the non-finite.
 */
const doubles: readonly number[] = [
  Number.MAX_VALUE,
  -Number.MAX_VALUE,
  Number.MIN_VALUE,
  -Number.MIN_VALUE,
  2.2250738585072014e-308,
  -1e-7 / 3,
  -1e-5 / 3,
  -123456789012345680000,
  1e21,
  9.999999999999999e22,
  0.5,
  -0,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  Number.NaN,
];

/**
 * The bit lengths of the integers the cases print, `2^bits − 1` and its negation each.
 */
const integerBits: readonly number[] = [0, 1, 3, 64, 333, 1000];

/**
 * The formats the cases print under: none, a literal, and each conversion letter under every
 * subset of the flags with a width and precisions around the defaults and past a double's digits.
 */
const formats: readonly (string | undefined)[] = [
  undefined,
  "points",
  ...["E", "e", "f", "G", "g", "r", "R", "i", "o", "X", "x"].flatMap((code) =>
    Array.from({ length: 32 }, (_, mask) =>
      ["#", "0", " ", "+", "-"].filter((_flag, bit) => (mask & (1 << bit)) !== 0).join(""),
    ).flatMap((flags) =>
      ["", "30"].flatMap((width) =>
        ["", ".", ".1", ".17", ".400"].map(
          (precision) => `a %${flags}${width}${precision}${code} b`,
        ),
      ),
    ),
  ),
];

/**
 * The radices a case prints `i` in: literals, and none for a `base` a variable names.
 */
const bases: readonly Option.Option<bigint>[] = [
  Option.none(),
  Option.some(2n),
  Option.some(10n),
  Option.some(36n),
];

/**
 * Write a case's member for its failure message.
 *
 * @param value The member, an integer or a float.
 * @returns Its digits.
 */
const shownOf = (value: Single): string => {
  if (value.base === "integer") {
    return value.value.toString();
  }

  return value.base === "float" ? String(value.value) : value.base;
};

/**
 * Check every case of one kind of member against its bound.
 *
 * @param members The members, each with the bits its size states.
 */
const holds = (members: readonly { readonly bits: number; readonly value: Single }[]): void => {
  for (const format of formats) {
    for (const powerForm of [false, true]) {
      for (const base of bases) {
        for (const { bits, value } of members) {
          const options = {
            ...plainPrinting,
            format: Option.map(Option.fromUndefinedOr(format), layoutOf),
            powerForm,
          };
          const type = { base: value.base, cardinality: "single" } as const;
          const bound = printedTextBound(
            type,
            { bits, chars: 0, members: 1 },
            { ...options, base },
          );
          const written = formatPrinted(
            value,
            { ...options, base: Option.getOrElse(base, () => 2n) },
            textBound,
          );
          const length = Result.getOrThrow(written).length;
          if (length > bound) {
            assert.fail(
              `${String(format)} of ${shownOf(value)} (power-form ${String(powerForm)}) writes ${String(length)} characters, past its bound ${String(bound)}`,
            );
          }
        }
      }
    }
  }
};

describe("printedTextBound", () => {
  it("bounds every double's text under every format", () => {
    holds(doubles.map((value) => ({ bits: 0, value: single("float", value) })));
  });

  it("bounds every integer's text under every format", () => {
    holds(
      integerBits.flatMap((bits) => {
        const magnitude = (1n << BigInt(bits)) - 1n;

        return [
          { bits, value: single("integer", magnitude) },
          { bits, value: single("integer", -magnitude) },
        ];
      }),
    );
  });
});

describe("printedTextBound over members that each print nothing", () => {
  it("is past every budget where unboundedly many are joined by a delimiter, and nothing where none joins them", () => {
    const options = { ...plainPrinting, base: Option.none(), format: Option.some(layoutOf("")) };
    const type = { base: "integer", cardinality: "multiple" } as const;
    const unbounded = { bits: 8, chars: 0, members: Number.POSITIVE_INFINITY };

    assert.strictEqual(printedTextBound(type, unbounded, options), Number.POSITIVE_INFINITY);
    assert.strictEqual(printedTextBound(type, unbounded, { ...options, delimiter: "" }), 0);
  });
});
