/**
 * `read-number` and `read-integer` (`#processing/alpha/operators/read-number.ts`) against the
 * definition they implement, the old service's `canonicalNumeric` (beyond-qti-2 0f3d7b96,
 * `values.ts:294-315`, after `normalize-text.ts`'s compared text) and XML Schema's `xs:double` and
 * `xs:int` (XML Schema 1.1 §3.3.5, §3.4.17). Each property's expected value is computed apart from
 * the reader: a decimal's double is IEEE 754's correctly rounded quotient of its digits by a power
 * of ten (each exact below 2^53 and 10^22), an integer's value its `bigint`, and the text's slack
 * (white space, zero-width characters, typographic minus signs, thousands groups) is added to a
 * text whose reading is known.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { boolean, element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { readInteger, readNumber } from "#processing/alpha/operators/read-number.ts";
import { everyMember } from "#processing/test/exhausted.ts";

/**
 * A decimal drawn with its value: digits below 2^53, a point placed at most 22 digits from the
 * right, a sign, leading and trailing zeros, its whole part in thousands groups or not.
 */
interface Decimal {
  readonly text: string;
  readonly value: number;
}

/**
 * A whole part written in thousands groups: `1234567` as `1,234,567`.
 *
 * @param digits - The whole part's digits, without leading zeros.
 * @returns It, grouped.
 */
const grouped = (digits: string): string => {
  const head = digits.length % 3 === 0 ? 3 : digits.length % 3;
  const groups = [digits.slice(0, head)];
  for (let at = head; at < digits.length; at += 3) {
    groups.push(digits.slice(at, at + 3));
  }

  return groups.join(",");
};

/**
 * Draw a decimal and its value, IEEE 754's correctly rounded quotient of its digits by a power of
 * ten (both exact as doubles), negated for a minus sign.
 */
const decimals: Gen<Decimal> = (source) => {
  const digits =
    BigInt(int(0, 2 ** 26)(source)) * BigInt(2 ** 26) + BigInt(int(0, 2 ** 26)(source));
  const scale = int(0, 22)(source);
  const sign = source.draw(element(["", "+", "-"]));
  const written = digits.toString(10).padStart(scale + 1, "0");
  const whole = (digits / 10n ** BigInt(scale)).toString(10);
  const fraction = written.slice(written.length - scale);
  const zeros = "0".repeat(int(0, 2)(source));
  const wholeText = boolean(source) && whole.length > 3 ? grouped(whole) : `${zeros}${whole}`;
  const text =
    scale === 0
      ? `${sign}${wholeText}${boolean(source) ? "." : ""}`
      : `${sign}${wholeText}.${fraction}${zeros}`;
  const magnitude = Number(digits) / 10 ** scale;

  return { text, value: sign === "-" ? -magnitude : magnitude };
};

/**
 * White space and zero-width characters a child's text may carry: XML's, the no-break space, an em
 * space, the line separator, the zero-width space, joiner and non-joiner, and the byte order mark.
 */
const slack = [
  " ",
  "\t",
  "\n",
  "\u00A0",
  "\u2003",
  "\u2028",
  "\u200B",
  "\u200C",
  "\u200D",
  "\uFEFF",
] as const;

/**
 * The typographic minus signs and dashes a child's minus may be typed as.
 */
const minuses = ["\u2212", "\u2010", "\u2011", "\u2012", "\u2013", "\u2014", "\u2015"] as const;

/**
 * Draw a decimal with slack: edge white space, a zero-width character anywhere, its minus sign
 * typed as a dash.
 */
const slackened: Gen<Decimal> = (source) => {
  const { text, value } = decimals(source);
  const edge = (): string => (boolean(source) ? source.draw(element(slack)) : "");
  const at = int(0, text.length)(source);
  const zeroWidth = source.draw(element(["\u200B", "\uFEFF", "\u200C", "\u200D"] as const));
  const inner = boolean(source) ? `${text.slice(0, at)}${zeroWidth}${text.slice(at)}` : text;
  const dashed = inner.startsWith("-")
    ? `${source.draw(element(minuses))}${inner.slice(1)}`
    : inner;

  return { text: `${edge()}${dashed}${edge()}`, value };
};

/**
 * Draw an integer inside xs:int and a text of it: its digits, an all-zero fraction or a bare point
 * after them or not, in thousands groups or not, with slack.
 */
const integers: Gen<{ readonly text: string; readonly value: bigint }> = (source) => {
  const value = BigInt(int(-(2 ** 31), 2 ** 31 - 1)(source));
  const digits = (value < 0n ? -value : value).toString(10);
  const whole = boolean(source) ? grouped(digits) : digits;
  const fraction = source.draw(element(["", ".", ".0", ".000"] as const));
  const sign = value < 0n ? source.draw(element(["-", ...minuses])) : boolean(source) ? "+" : "";

  return {
    text: `${source.draw(element(slack))}${sign}${whole}${fraction}${boolean(source) ? " " : ""}`,
    value,
  };
};

/**
 * The search's options but its draw, suite and oracle.
 */
const searchOptions = {
  caseHang: Duration.seconds(30),
  coverage: noCoverage,
  floor: 400,
  kept: [],
  literal: Formatter.format,
  shrink: completeShrink,
  steerEvery: 16,
} as const;

describe("read-number", () => {
  it.effect("reads a decimal as the nearest double, in thousands groups or not", (ctx) =>
    searched(
      ctx,
      explore(
        {
          ...searchOptions,
          draw: drawn(decimals),
          oracle: {
            kind: "specification",
            name: "XML Schema 1.1 §3.3.5 (xs:double's lexical mapping, the nearest double) and canonicalNumeric's thousands groups, the value IEEE 754's correctly rounded quotient",
          },
          suite: "processing/alpha/read-number-decimals",
        },
        ({ text, value }) =>
          Effect.sync(() => {
            assert.isTrue(Object.is(readNumber(text), value), JSON.stringify(text));
          }),
      ),
    ),
  );

  it.effect(
    "reads a text with white space, zero-width characters and a dash for its minus as the text without them",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            ...searchOptions,
            draw: drawn(slackened),
            oracle: {
              kind: "specification",
              name: "beyond-qti-2 normalize-text.ts:18-40 (normalizeTextForComparison, which canonicalNumeric reads after): zero-width characters deleted, white space trimmed, dashes and the minus sign `-`",
            },
            suite: "processing/alpha/read-number-slack",
          },
          ({ text, value }) =>
            Effect.sync(() => {
              assert.isTrue(Object.is(readNumber(text), value), JSON.stringify(text));
            }),
        ),
      ),
  );

  it("reads the greatest finite double, and none past it, as the old service's Number.isFinite", () => {
    assert.strictEqual(readNumber("1.7976931348623157e308"), Number.MAX_VALUE);
    assert.isUndefined(readNumber("1e309"));
    assert.isUndefined(readNumber("-1e400"));
    assert.isTrue(Object.is(readNumber("-1e-400"), -0));
    assert.strictEqual(readNumber("1.5e3"), 1500);
    assert.strictEqual(readNumber("+.5E-1"), 0.05);
  });

  it.effect("reads no number from any text outside a decimal numeral", (ctx) =>
    everyMember(
      ctx,
      {
        box: "the special values, other radixes, inner white space, a sign apart from its digits, a lone point or exponent, a misplaced group, a unit or currency, blanks and an empty math box",
        members: [
          "INF",
          "-INF",
          "NaN",
          "Infinity",
          "0x10",
          "0b101",
          "1 2",
          "1 000",
          "- 5",
          "",
          " ",
          "\u25A2",
          ".",
          "e5",
          "1e",
          "1,23",
          "12,3456",
          ",123",
          "1,,234",
          "1,234,56",
          "1,234e3",
          "$39",
          "5 cm",
          "1/2",
        ],
        oracle:
          "XML Schema 1.1 §3.3.5 (xs:double's lexical space, INF and NaN excluded as the old service's decimal numeral excludes them) and canonicalNumeric's whole thousands groups",
        suite: "processing/alpha/read-number-refused",
      },
      (text) => {
        assert.isUndefined(readNumber(text), JSON.stringify(text));
      },
    ),
  );
});

describe("read-integer", () => {
  it.effect(
    "reads every integer of xs:int, an all-zero fraction, a group or slack beside it",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            ...searchOptions,
            draw: drawn(integers),
            oracle: {
              kind: "specification",
              name: "XML Schema 1.1 §3.4.17 (xs:int, -2147483648 to 2147483647) and canonicalNumeric's integer with an all-zero fraction, after normalizeTextForComparison",
            },
            suite: "processing/alpha/read-integer-values",
          },
          ({ text, value }) =>
            Effect.sync(() => {
              assert.strictEqual(readInteger(text), value, JSON.stringify(text));
            }),
        ),
      ),
  );

  it.effect(
    "reads no integer outside xs:int, from a fraction, an exponent, a bare point or no numeral",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "xs:int's neighbours past each bound, a non-zero fraction however small, exponents, a point with no digit before it, and the decimal refusals",
          members: [
            "2147483648",
            "-2147483649",
            "99999999999",
            "5.5",
            "1.0000000000000000001",
            "1e2",
            "1E0",
            ".0",
            "-.0",
            "0x10",
            "- 5",
            "",
            " ",
            "\u25A2",
            "1,23",
            "INF",
          ],
          oracle:
            "XML Schema 1.1 §3.4.17 (xs:int's lexical space and bounds) and canonicalNumeric's integer numeral: digits, an all-zero fraction allowed",
          suite: "processing/alpha/read-integer-refused",
        },
        (text) => {
          assert.isUndefined(readInteger(text), JSON.stringify(text));
        },
      ),
  );

  it("reads each bound of xs:int, and -0 as 0", () => {
    assert.strictEqual(readInteger("2147483647"), 2_147_483_647n);
    assert.strictEqual(readInteger("-2147483648"), -2_147_483_648n);
    assert.strictEqual(readInteger("-0"), 0n);
    assert.strictEqual(readInteger("0012.00"), 12n);
  });
});
